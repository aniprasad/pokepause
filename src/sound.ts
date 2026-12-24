import { seededRandom } from './random'

// 100 BPM, with a two-sixteenth pickup before the color reveal.
const STEP = 0.15
const SWING = 0.01
export const ACCENT_MS = Math.round(2 * STEP * 1000)
export const REVEAL_MS = 1750

export type Cue = 'on' | 'question' | 'tick' | 'answer' | 'miss' | 'hint'

type VoiceSlot = { dry: GainNode; wet: GainNode }

function midiToHz(midi: number) {
  return 440 * 2 ** ((midi - 69) / 12)
}

function createNoiseBuffer(audio: BaseAudioContext, seconds: number, seed: number) {
  const length = Math.ceil(audio.sampleRate * seconds)
  const buffer = audio.createBuffer(2, length, audio.sampleRate)
  const rand = seededRandom(seed)
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch)
    for (let i = 0; i < length; i++) data[i] = rand() * 2 - 1
  }
  return buffer
}

// Short, warm wood-paneled studio room IR with early reflections and damped high-frequency decay.
function createRoomImpulse(audio: BaseAudioContext) {
  const sr = audio.sampleRate
  const seconds = 0.56
  const length = Math.ceil(sr * seconds)
  const buffer = audio.createBuffer(2, length, sr)
  const rand = seededRandom(0x90b0cafe)
  const preDelay = Math.floor(sr * 0.012)

  const earlyTaps: Array<[number, number, number]> = [
    [0.013, 0.34, 0.16],
    [0.019, 0.14, 0.30],
    [0.026, 0.24, 0.18],
    [0.034, 0.13, 0.21],
    [0.043, 0.16, 0.11],
  ]

  const left = buffer.getChannelData(0)
  const right = buffer.getChannelData(1)

  for (const [sec, gL, gR] of earlyTaps) {
    const idx = Math.floor(sec * sr)
    if (idx < length) {
      left[idx] += gL
      right[idx] += gR
    }
  }

  for (let ch = 0; ch < 2; ch++) {
    const data = ch === 0 ? left : right
    let lp = 0
    for (let i = preDelay; i < length; i++) {
      const progress = (i - preDelay) / (length - preDelay)
      const env = Math.exp(-progress * 6.4) * Math.min(1, (i - preDelay) / (sr * 0.016))
      const alpha = 0.42 - progress * 0.26
      lp += alpha * ((rand() * 2 - 1) - lp)
      data[i] += lp * env * 0.26
    }
  }

  // Normalize total stereo impulse energy to unit RMS (||h||_2 = 1) so wet send levels stay exact.
  let sumSq = 0
  for (let i = 0; i < length; i++) sumSq += left[i] * left[i] + right[i] * right[i]
  const scale = 1 / Math.max(1e-6, Math.sqrt(sumSq / 2))
  for (let i = 0; i < length; i++) {
    left[i] *= scale
    right[i] *= scale
  }
  return buffer
}

// Linear up to 0.80, smoothly asymptotic below 0.95 to guarantee zero digital clipping.
function createSoftCeilingCurve() {
  const n = 2048
  const curve = new Float32Array(n)
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * 2 - 1
    const ax = Math.abs(x)
    const y = ax <= 0.8 ? ax : 0.8 + 0.15 * Math.tanh((ax - 0.8) / 0.15)
    curve[i] = x < 0 ? -y : y
  }
  return curve
}

function makePeriodicWave(audio: BaseAudioContext, harmonics: readonly number[]) {
  const imag = new Float32Array(harmonics.length + 1)
  for (let i = 0; i < harmonics.length; i++) imag[i + 1] = harmonics[i]
  return audio.createPeriodicWave(new Float32Array(imag.length), imag)
}

export function createSoundtrack(audio: BaseAudioContext): (cue: Cue) => void {
  const guitarWave = makePeriodicWave(audio, [1.0, 0.78, 0.56, 0.34, 0.28, 0.16, 0.11, 0.07, 0.045, 0.025])
  const rhodesWave = makePeriodicWave(audio, [1.0, 0.34, 0.11, 0.045, 0.02])
  const bassWave = makePeriodicWave(audio, [1.0, 0.64, 0.28, 0.11, 0.05, 0.02])
  const fluteWave = makePeriodicWave(audio, [1.0, 0.22, 0.085, 0.025, 0.01])

  const noise = createNoiseBuffer(audio, 1.0, 0x19980721)
  const roomIR = createRoomImpulse(audio)

  // Persistent broadcast master bus: subsonic HPF -> gentle analog tilt -> transparent soft ceiling.
  const dryBus = audio.createGain()
  const wetBus = audio.createGain()
  const masterIn = audio.createGain()

  const convolver = audio.createConvolver()
  convolver.normalize = false
  convolver.buffer = roomIR
  const reverbTone = audio.createBiquadFilter()
  reverbTone.type = 'lowpass'
  reverbTone.frequency.value = 4200
  const reverbReturn = audio.createGain()
  reverbReturn.gain.value = 0.36

  const dcBlock = audio.createBiquadFilter()
  dcBlock.type = 'highpass'
  dcBlock.frequency.value = 28
  dcBlock.Q.value = 0.7

  const warmthShelf = audio.createBiquadFilter()
  warmthShelf.type = 'highshelf'
  warmthShelf.frequency.value = 7800
  warmthShelf.gain.value = -1.5

  const ceiling = audio.createWaveShaper()
  ceiling.curve = createSoftCeilingCurve()
  ceiling.oversample = '2x'

  const masterOut = audio.createGain()
  masterOut.gain.value = 0.92

  dryBus.connect(masterIn)
  wetBus.connect(reverbTone).connect(convolver).connect(reverbReturn).connect(masterIn)
  masterIn.connect(dcBlock).connect(warmthShelf).connect(ceiling).connect(masterOut).connect(audio.destination)

  const hasPanner = typeof audio.createStereoPanner === 'function'

  let activePhrase: VoiceSlot | undefined
  let activeMiss: VoiceSlot | undefined
  let activeTick: VoiceSlot | undefined
  let activeHint: VoiceSlot | undefined

  function fadeSlot(slot: VoiceSlot | undefined, at: number, tau: number) {
    if (!slot) return
    slot.dry.gain.setTargetAtTime(0, at, tau)
    slot.wet.gain.setTargetAtTime(0, at, tau)
  }

  return (cue: Cue) => {
    if (audio.state === 'closed') return
    const start = audio.currentTime + 0.005
    const dry = audio.createGain()
    const wet = audio.createGain()
    dry.connect(dryBus)
    wet.connect(wetBus)
    const slot: VoiceSlot = { dry, wet }

    if (cue === 'on' || cue === 'question' || cue === 'answer') {
      fadeSlot(activePhrase, start, 0.016)
      if (cue !== 'on') {
        fadeSlot(activeHint, start, 0.016)
        fadeSlot(activeTick, start, 0.012)
        fadeSlot(activeMiss, start, 0.012)
      }
      activePhrase = slot
    } else if (cue === 'miss') {
      fadeSlot(activeMiss, start, 0.009)
      activeMiss = slot
    } else if (cue === 'tick') {
      fadeSlot(activeTick, start, 0.009)
      activeTick = slot
    } else if (cue === 'hint') {
      fadeSlot(activeHint, start, 0.016)
      activeHint = slot
    }

    let longestStop = 0
    let sentinel: AudioScheduledSourceNode | undefined

    function track(source: AudioScheduledSourceNode, stopAt: number) {
      if (stopAt >= longestStop) {
        longestStop = stopAt
        sentinel = source
      }
    }

    function send(node: AudioNode, pan: number, reverbAmount: number) {
      let out: AudioNode = node
      if (hasPanner && pan !== 0) {
        const panner = audio.createStereoPanner()
        panner.pan.value = pan
        node.connect(panner)
        out = panner
      }
      out.connect(dry)
      if (reverbAmount > 0) {
        const rv = audio.createGain()
        rv.gain.value = reverbAmount
        out.connect(rv).connect(wet)
      }
    }

    function t(beatStep: number) {
      const whole = Math.floor(beatStep)
      const swingOffset = whole % 2 === 1 && beatStep === whole ? SWING : 0
      return start + beatStep * STEP + swingOffset
    }

    // Smooth click-free exponential decay that finishes at exact 0 before source stop.
    function decayToZero(param: AudioParam, peak: number, attackEnd: number, endAt: number) {
      const tailHold = Math.min(endAt - 0.003, Math.max(attackEnd + 0.002, endAt - 0.01))
      param.exponentialRampToValueAtTime(Math.max(0.0004, peak * 0.004), tailHold)
      param.linearRampToValueAtTime(0, endAt)
    }

    function noiseBurst(
      at: number,
      length: number,
      level: number,
      filterType: BiquadFilterType,
      freq: number,
      q: number,
      attack: number,
      pan: number,
      reverbAmount: number,
      offset = 0,
    ) {
      const src = audio.createBufferSource()
      src.buffer = noise
      const filter = audio.createBiquadFilter()
      filter.type = filterType
      filter.frequency.value = freq
      filter.Q.value = q

      const gain = audio.createGain()
      gain.gain.setValueAtTime(0, at)
      gain.gain.linearRampToValueAtTime(level, at + attack)
      decayToZero(gain.gain, level, at + attack, at + length)

      src.connect(filter).connect(gain)
      send(gain, pan, reverbAmount)
      const stopAt = at + length + 0.01
      src.start(at, offset % 0.65, length + 0.02)
      src.stop(stopAt)
      track(src, stopAt)
    }

    // Acoustic guitar string with natural initial pitch tension, dynamic low-pass pluck decay, and stereo strum spread.
    function guitarStrum(
      at: number,
      pitches: readonly number[],
      length: number,
      level: number,
      spread = 0.011,
      direction: 'down' | 'up' = 'down',
      pan = -0.36,
    ) {
      const ordered = direction === 'down' ? pitches : [...pitches].reverse()
      const perString = level / Math.sqrt(ordered.length)

      ordered.forEach((midi, idx) => {
        const noteAt = at + idx * spread
        const hz = midiToHz(midi)
        const osc = audio.createOscillator()
        osc.setPeriodicWave(guitarWave)
        const detune = ((idx % 3) - 1) * 2.4
        osc.detune.value = detune
        osc.frequency.setValueAtTime(hz * 1.005, noteAt)
        osc.frequency.exponentialRampToValueAtTime(hz, noteAt + 0.026)

        const filter = audio.createBiquadFilter()
        filter.type = 'lowpass'
        filter.Q.value = 1.05
        const bright = Math.min(5600, Math.max(2000, hz * 7.5))
        const warm = Math.min(1750, Math.max(760, hz * 2.4))
        filter.frequency.setValueAtTime(bright, noteAt)
        filter.frequency.exponentialRampToValueAtTime(warm, noteAt + Math.min(0.24, length * 0.55))

        const gain = audio.createGain()
        const accent = perString * (direction === 'down' ? 0.92 + idx * 0.035 : 0.88 + idx * 0.025)
        gain.gain.setValueAtTime(0, noteAt)
        gain.gain.linearRampToValueAtTime(accent, noteAt + 0.005)
        decayToZero(gain.gain, accent, noteAt + 0.005, noteAt + length)

        osc.connect(filter).connect(gain)
        send(gain, pan + (idx - ordered.length / 2) * 0.035, 0.28)
        const stopAt = noteAt + length + 0.01
        osc.start(noteAt)
        osc.stop(stopAt)
        track(osc, stopAt)
      })

      // Crisp acoustic pick transient across the strings.
      noiseBurst(at, 0.024, level * 0.26, 'bandpass', 3000, 1.4, 0.003, pan, 0.14, at * 0.37)
    }

    // Palm-muted percussive acoustic guitar chuck for coastal afternoon rhythmic bounce.
    function guitarChuck(at: number, level: number, pan = -0.34) {
      noiseBurst(at, 0.038, level * 0.82, 'bandpass', 1650, 1.7, 0.003, pan, 0.12, at * 0.53)
      const body = audio.createOscillator()
      body.type = 'triangle'
      body.frequency.setValueAtTime(340, at)
      body.frequency.exponentialRampToValueAtTime(195, at + 0.028)
      const gain = audio.createGain()
      gain.gain.setValueAtTime(0, at)
      gain.gain.linearRampToValueAtTime(level * 0.34, at + 0.003)
      decayToZero(gain.gain, level * 0.34, at + 0.003, at + 0.035)
      body.connect(gain)
      send(gain, pan, 0.08)
      body.start(at)
      body.stop(at + 0.042)
      track(body, at + 0.042)
    }

    // Warm Fender Rhodes electric piano: velvety body + brief glassy tine bell harmonic.
    function rhodesNote(at: number, midi: number, length: number, level: number, pan = 0.34, reverbAmount = 0.34) {
      const hz = midiToHz(midi)

      const body = audio.createOscillator()
      body.setPeriodicWave(rhodesWave)
      body.frequency.value = hz

      const filter = audio.createBiquadFilter()
      filter.type = 'lowpass'
      filter.frequency.setValueAtTime(Math.min(4000, hz * 5.2), at)
      filter.frequency.exponentialRampToValueAtTime(Math.min(2100, Math.max(820, hz * 2.3)), at + Math.min(0.26, length * 0.6))

      const gain = audio.createGain()
      gain.gain.setValueAtTime(0, at)
      gain.gain.linearRampToValueAtTime(level, at + 0.007)
      gain.gain.exponentialRampToValueAtTime(Math.max(0.001, level * 0.55), at + Math.min(0.14, length * 0.35))
      decayToZero(gain.gain, level * 0.55, at + Math.min(0.14, length * 0.35), at + length)

      body.connect(filter).connect(gain)
      send(gain, pan, reverbAmount)
      const stopAt = at + length + 0.012
      body.start(at)
      body.stop(stopAt)
      track(body, stopAt)

      // Subtle electro-mechanical tine chime on attack.
      const tine = audio.createOscillator()
      tine.type = 'sine'
      tine.frequency.value = hz * 3
      const tineGain = audio.createGain()
      const tineLevel = level * 0.17
      const tineLen = Math.min(0.09, length * 0.45)
      tineGain.gain.setValueAtTime(0, at)
      tineGain.gain.linearRampToValueAtTime(tineLevel, at + 0.004)
      decayToZero(tineGain.gain, tineLevel, at + 0.004, at + tineLen)
      tine.connect(tineGain)
      send(tineGain, pan, reverbAmount * 1.15)
      tine.start(at)
      tine.stop(at + tineLen + 0.01)
      track(tine, at + tineLen + 0.01)
    }

    function rhodesChord(at: number, pitches: readonly number[], length: number, level: number, roll = 0.006, pan = 0.34) {
      const perVoice = level / Math.sqrt(pitches.length)
      pitches.forEach((midi, idx) => {
        rhodesNote(at + idx * roll, midi, length, perVoice, pan + (idx - pitches.length / 2) * 0.04, 0.34)
      })
    }

    // Round fingerstyle bass with warm pluck filter and subtle finger-scoop intonation.
    function bassNote(at: number, midi: number, length: number, level: number, scoop = false) {
      const hz = midiToHz(midi)
      const osc = audio.createOscillator()
      osc.setPeriodicWave(bassWave)
      if (scoop) {
        osc.frequency.setValueAtTime(hz * 0.985, at)
        osc.frequency.exponentialRampToValueAtTime(hz, at + 0.024)
      } else {
        osc.frequency.value = hz
      }

      const filter = audio.createBiquadFilter()
      filter.type = 'lowpass'
      filter.Q.value = 0.85
      filter.frequency.setValueAtTime(880, at)
      filter.frequency.exponentialRampToValueAtTime(340, at + Math.min(0.11, length * 0.5))

      const gain = audio.createGain()
      gain.gain.setValueAtTime(0, at)
      gain.gain.linearRampToValueAtTime(level, at + 0.008)
      gain.gain.linearRampToValueAtTime(level * 0.78, at + length * 0.65)
      decayToZero(gain.gain, level * 0.78, at + length * 0.65, at + length)

      osc.connect(filter).connect(gain)
      send(gain, 0, 0.08)
      const stopAt = at + length + 0.012
      osc.start(at)
      osc.stop(stopAt)
      track(osc, stopAt)
    }

    // Airy wooden flute / coastal whistle lead with breath chiff and delayed warm vibrato.
    function whistleNote(at: number, midi: number, length: number, level: number, vibrato = false, pan = 0.06) {
      const hz = midiToHz(midi)
      const osc = audio.createOscillator()
      osc.setPeriodicWave(fluteWave)
      osc.frequency.setValueAtTime(hz * 0.984, at)
      osc.frequency.exponentialRampToValueAtTime(hz, at + 0.03)

      if (vibrato && length >= 0.25) {
        const lfo = audio.createOscillator()
        lfo.type = 'sine'
        lfo.frequency.value = 5.4
        const lfoGain = audio.createGain()
        lfoGain.gain.setValueAtTime(0, at)
        lfoGain.gain.setValueAtTime(0, at + 0.11)
        lfoGain.gain.linearRampToValueAtTime(hz * 0.0042, at + Math.min(0.32, length * 0.65))
        lfo.connect(lfoGain).connect(osc.frequency)
        lfo.start(at)
        lfo.stop(at + length + 0.02)
        track(lfo, at + length + 0.02)
      }

      const toneFilter = audio.createBiquadFilter()
      toneFilter.type = 'lowpass'
      toneFilter.frequency.value = Math.min(3600, hz * 3.8)

      const gain = audio.createGain()
      const attack = Math.min(0.032, length * 0.22)
      const sustainAt = at + Math.max(attack + 0.01, length * 0.68)
      gain.gain.setValueAtTime(0, at)
      gain.gain.linearRampToValueAtTime(level, at + attack)
      gain.gain.linearRampToValueAtTime(level * 0.86, sustainAt)
      decayToZero(gain.gain, level * 0.86, sustainAt, at + length)

      osc.connect(toneFilter).connect(gain)
      send(gain, pan, 0.36)
      const stopAt = at + length + 0.015
      osc.start(at)
      osc.stop(stopAt)
      track(osc, stopAt)

      // Airy embouchure chiff + subtle coastal breath whisper.
      const breathFreq = Math.min(3400, Math.max(1650, hz * 2.5))
      noiseBurst(at, Math.min(0.11, length * 0.6), level * 0.20, 'bandpass', breathFreq, 2.8, 0.014, pan, 0.34, at * 0.41)
    }

    // Soft jazz/pop studio kick.
    function brushKick(at: number, level: number) {
      const osc = audio.createOscillator()
      osc.type = 'sine'
      osc.frequency.setValueAtTime(118, at)
      osc.frequency.exponentialRampToValueAtTime(52, at + 0.052)

      const gain = audio.createGain()
      gain.gain.setValueAtTime(0, at)
      gain.gain.linearRampToValueAtTime(level, at + 0.005)
      decayToZero(gain.gain, level, at + 0.005, at + 0.16)

      osc.connect(gain)
      send(gain, 0, 0.06)
      osc.start(at)
      osc.stop(at + 0.17)
      track(osc, at + 0.17)
    }

    // Silky brushed snare swish.
    function brushSnare(at: number, level: number, length = 0.11) {
      noiseBurst(at, length, level * 1.15, 'bandpass', 3800, 0.85, 0.010, -0.10, 0.28, at * 0.67)
      const shell = audio.createOscillator()
      shell.type = 'triangle'
      shell.frequency.setValueAtTime(220, at)
      shell.frequency.exponentialRampToValueAtTime(165, at + 0.04)
      const gain = audio.createGain()
      gain.gain.setValueAtTime(0, at)
      gain.gain.linearRampToValueAtTime(level * 0.25, at + 0.004)
      decayToZero(gain.gain, level * 0.25, at + 0.004, at + 0.05)
      shell.connect(gain)
      send(gain, -0.10, 0.14)
      shell.start(at)
      shell.stop(at + 0.058)
      track(shell, at + 0.058)
    }

    function shaker(at: number, level: number) {
      noiseBurst(at, 0.046, level * 1.35, 'bandpass', 5800, 1.5, 0.008, 0.40, 0.18, at * 0.89)
    }

    // Warm palm-muted woody pluck for subtle non-scolding miss feedback.
    function mutedTap(at: number, midi: number, length: number, level: number) {
      const hz = midiToHz(midi)
      const osc = audio.createOscillator()
      osc.setPeriodicWave(guitarWave)
      osc.frequency.setValueAtTime(hz * 1.004, at)
      osc.frequency.exponentialRampToValueAtTime(hz, at + 0.018)

      const filter = audio.createBiquadFilter()
      filter.type = 'lowpass'
      filter.Q.value = 0.9
      filter.frequency.setValueAtTime(720, at)
      filter.frequency.exponentialRampToValueAtTime(320, at + length * 0.7)

      const gain = audio.createGain()
      gain.gain.setValueAtTime(0, at)
      gain.gain.linearRampToValueAtTime(level, at + 0.006)
      decayToZero(gain.gain, level, at + 0.006, at + length)

      osc.connect(filter).connect(gain)
      send(gain, -0.12, 0.12)
      osc.start(at)
      osc.stop(at + length + 0.01)
      track(osc, at + length + 0.01)

      noiseBurst(at, 0.024, level * 0.36, 'bandpass', 380, 1.4, 0.004, -0.12, 0.06, at * 0.29)
    }

    // Warm marimba-woodblock pulse for gentle 3-2-1 countdown ticks.
    function woodTick(at: number) {
      const hz = midiToHz(74) // D5
      const bar = audio.createOscillator()
      bar.type = 'sine'
      bar.frequency.value = hz
      const barGain = audio.createGain()
      barGain.gain.setValueAtTime(0, at)
      barGain.gain.linearRampToValueAtTime(0.24, at + 0.004)
      decayToZero(barGain.gain, 0.24, at + 0.004, at + 0.12)
      bar.connect(barGain)
      send(barGain, 0.12, 0.22)
      bar.start(at)
      bar.stop(at + 0.13)
      track(bar, at + 0.13)

      const overtone = audio.createOscillator()
      overtone.type = 'sine'
      overtone.frequency.value = hz * 2.76
      const otGain = audio.createGain()
      otGain.gain.setValueAtTime(0, at)
      otGain.gain.linearRampToValueAtTime(0.044, at + 0.003)
      decayToZero(otGain.gain, 0.044, at + 0.003, at + 0.03)
      overtone.connect(otGain)
      send(otGain, 0.12, 0.20)
      overtone.start(at)
      overtone.stop(at + 0.038)
      track(overtone, at + 0.038)

      noiseBurst(at, 0.02, 0.085, 'bandpass', 1800, 2.0, 0.003, 0.12, 0.12, 0.12)
      bassNote(at, 55, 0.075, 0.08)
    }

    if (cue === 'on') {
      bassNote(start, 43, 0.36, 0.18)
      guitarStrum(start, [59, 62, 67, 71], 0.48, 0.15, 0.012, 'down', -0.28)
      rhodesNote(start, 74, 0.34, 0.14, 0.24, 0.34)
      rhodesNote(start + 0.11, 79, 0.44, 0.16, 0.30, 0.38)
      whistleNote(start + 0.11, 79, 0.28, 0.18, false, 0.06)
      rhodesNote(start + 0.21, 83, 0.46, 0.095, 0.34, 0.42)
    } else if (cue === 'tick') {
      woodTick(start)
    } else if (cue === 'miss') {
      mutedTap(start, 62, 0.105, 0.22)
      mutedTap(start + 0.072, 60, 0.125, 0.18)
    } else if (cue === 'hint') {
      // Soft sunbeam-through-clouds Gmaj9 shimmer hovering brightly on the 9th (A5).
      rhodesChord(start, [55, 62], 0.78, 0.11, 0.01, -0.22)
      guitarStrum(start, [71], 0.50, 0.14, 0, 'up', -0.26)
      rhodesNote(start + 0.105, 74, 0.54, 0.155, 0.14, 0.38)
      rhodesNote(start + 0.21, 78, 0.58, 0.165, 0.26, 0.40)
      rhodesNote(start + 0.32, 81, 0.68, 0.145, 0.34, 0.44)
      whistleNote(start + 0.32, 81, 0.44, 0.165, true, 0.08)
      noiseBurst(start + 0.06, 0.22, 0.032, 'bandpass', 4400, 1.9, 0.08, 0.20, 0.38, 0.21)
    } else if (cue === 'question') {
      // Shared breezy pickup -> downbeat Gmaj9 at ACCENT_MS (300 ms) -> Bm7(11) -> Cmaj9 -> open D9sus4.
      whistleNote(t(0), 71, 0.15, 0.21)
      guitarStrum(t(0), [67, 71, 74], 0.17, 0.09, 0.008, 'up')
      shaker(t(0), 0.048)

      whistleNote(t(1), 74, 0.14, 0.24)
      bassNote(t(1), 50, 0.12, 0.16)
      guitarChuck(t(1), 0.095)
      brushSnare(t(1), 0.06, 0.07)

      // Beat 2 = ACCENT_MS (300 ms): Gmaj9
      brushKick(t(2), 0.22)
      brushSnare(t(2), 0.08, 0.09)
      shaker(t(2), 0.056)
      bassNote(t(2), 43, 0.30, 0.25, true)
      guitarStrum(t(2), [55, 59, 62, 66, 69], 0.46, 0.16, 0.011, 'down')
      rhodesChord(t(2), [59, 62, 66, 69], 0.46, 0.125)
      whistleNote(t(2), 79, 0.29, 0.28)

      guitarChuck(t(3), 0.10)
      shaker(t(3), 0.052)

      // Beat 4 (600 ms): Bm7(11)
      brushSnare(t(4), 0.11, 0.10)
      shaker(t(4), 0.05)
      bassNote(t(4), 47, 0.29, 0.23)
      guitarStrum(t(4), [59, 62, 66, 69], 0.34, 0.14, 0.010, 'down')
      rhodesChord(t(4), [57, 62, 66], 0.35, 0.105)
      whistleNote(t(4), 76, 0.16, 0.25)

      whistleNote(t(5), 74, 0.15, 0.22)
      guitarStrum(t(5), [62, 66, 69], 0.16, 0.09, 0.008, 'up')
      bassNote(t(5), 47, 0.11, 0.13)
      shaker(t(5), 0.048)

      // Beat 6 (900 ms): Cmaj9
      brushKick(t(6), 0.20)
      shaker(t(6), 0.054)
      bassNote(t(6), 48, 0.29, 0.24, true)
      guitarStrum(t(6), [60, 64, 67, 71, 74], 0.34, 0.145, 0.010, 'down')
      rhodesChord(t(6), [60, 64, 67, 71], 0.36, 0.115)
      whistleNote(t(6), 76, 0.16, 0.26)

      whistleNote(t(7), 79, 0.15, 0.28)
      guitarChuck(t(7), 0.09)
      brushSnare(t(7), 0.075, 0.08)

      // Beat 8 (1200 ms): Open hovering D9sus4 question!
      brushKick(t(8), 0.19)
      brushSnare(t(8), 0.11, 0.18)
      bassNote(t(8), 50, 0.62, 0.24, true)
      guitarStrum(t(8), [62, 67, 69, 72, 76], 0.78, 0.155, 0.013, 'down')
      rhodesChord(t(8), [60, 64, 67, 69], 0.80, 0.125)
      whistleNote(t(8), 81, 0.58, 0.27, true)
      rhodesNote(t(8) + 0.16, 79, 0.42, 0.062, 0.34, 0.42)
      rhodesNote(t(8) + 0.27, 81, 0.48, 0.056, 0.38, 0.44)
    } else {
      // 'answer': Same pickup -> radiant Cmaj9 lift at ACCENT_MS -> Bm7 -> Am9 -> D9 -> tonic Gmaj9(6) home!
      whistleNote(t(0), 71, 0.15, 0.21)
      guitarStrum(t(0), [67, 71, 74], 0.17, 0.09, 0.008, 'up')
      shaker(t(0), 0.05)

      whistleNote(t(1), 74, 0.14, 0.24)
      bassNote(t(1), 50, 0.12, 0.17)
      guitarChuck(t(1), 0.095)
      brushSnare(t(1), 0.065, 0.075)

      // Beat 2 = ACCENT_MS (300 ms): Radiant Cmaj9 reveal lift
      brushKick(t(2), 0.23)
      brushSnare(t(2), 0.09, 0.095)
      shaker(t(2), 0.058)
      bassNote(t(2), 48, 0.30, 0.25, true)
      guitarStrum(t(2), [60, 64, 67, 71, 74], 0.45, 0.16, 0.011, 'down')
      rhodesChord(t(2), [60, 64, 67, 71], 0.46, 0.125)
      whistleNote(t(2), 79, 0.29, 0.28)

      guitarChuck(t(3), 0.10)
      shaker(t(3), 0.052)

      // Beat 4 (600 ms): Bm7 descending cascade
      brushSnare(t(4), 0.115, 0.105)
      shaker(t(4), 0.05)
      bassNote(t(4), 47, 0.29, 0.23)
      guitarStrum(t(4), [59, 62, 66, 69], 0.33, 0.145, 0.010, 'down')
      rhodesChord(t(4), [59, 62, 66, 69], 0.35, 0.11)
      whistleNote(t(4), 78, 0.16, 0.25)

      whistleNote(t(5), 74, 0.15, 0.22)
      guitarStrum(t(5), [62, 66, 69], 0.15, 0.09, 0.008, 'up')
      shaker(t(5), 0.048)

      // Beat 6 (900 ms): Am9 turnaround
      brushKick(t(6), 0.20)
      shaker(t(6), 0.054)
      bassNote(t(6), 45, 0.17, 0.23)
      guitarStrum(t(6), [57, 60, 64, 67, 71], 0.22, 0.14, 0.009, 'down')
      rhodesChord(t(6), [57, 60, 64, 67], 0.24, 0.11)
      whistleNote(t(6), 76, 0.16, 0.25)

      // Beat 7 (1060 ms): D9 launch home
      bassNote(t(7), 50, 0.15, 0.24)
      rhodesChord(t(7), [60, 64, 66, 69], 0.16, 0.105, 0.004)
      whistleNote(t(7), 78, 0.14, 0.26)
      brushSnare(t(7), 0.095, 0.085)

      // Beat 8 (1200 ms): Lush tonic Gmaj9(6) resolution blooming across REVEAL_MS (1750 ms)
      brushKick(t(8), 0.24)
      brushSnare(t(8), 0.12, 0.26)
      bassNote(t(8), 43, 0.72, 0.27, true)
      guitarStrum(t(8), [55, 59, 62, 66, 69, 74], 0.85, 0.165, 0.013, 'down')
      rhodesChord(t(8), [59, 62, 64, 66, 69], 0.86, 0.135, 0.007)
      whistleNote(t(8), 79, 0.62, 0.29, true)
      rhodesNote(t(8) + 0.09, 83, 0.50, 0.082, 0.34, 0.42)
      rhodesNote(t(8) + 0.19, 86, 0.54, 0.068, 0.38, 0.46)
    }

    if (sentinel) {
      sentinel.onended = () => {
        dry.disconnect()
        wet.disconnect()
      }
    }
  }
}
