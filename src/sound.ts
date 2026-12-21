// Three sixteenths at 150 bpm. The second line of the title lands on this hit.
const step = .1
export const ACCENT_MS = Math.round(3 * step * 1000)
const lastBeat = 12
const bellTail = .55
export const REVEAL_MS = Math.round((lastBeat * step + bellTail) * 1000)

type Cue = 'on' | 'question' | 'tick' | 'answer'

export function createSoundtrack(audio: BaseAudioContext) {
  const partials = Float32Array.of(0, 1, .72, .48, .45, .31, .18, .12, .04)
  const brass = audio.createPeriodicWave(new Float32Array(partials.length), partials)
  const noise = audio.createBuffer(1, Math.ceil(audio.sampleRate * .4), audio.sampleRate)
  const samples = noise.getChannelData(0)
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1

  let previous: GainNode | undefined

  return (cue: Cue) => {
    const start = audio.currentTime
    // Cut the tail of the last phrase if the player answers or moves on early.
    previous?.gain.setTargetAtTime(0, start, .007)
    const mix = audio.createGain()
    mix.connect(audio.destination)
    previous = mix

    function note(beat: number, pitch: number, length: number, level: number, voice: 'brass' | 'bass' | 'bell' | 'drum') {
      const at = start + beat * step
      const hz = 440 * 2 ** ((pitch - 69) / 12)
      const wave = audio.createOscillator()
      if (voice === 'brass') wave.setPeriodicWave(brass)
      else wave.type = voice === 'bass' ? 'triangle' : 'sine'

      const bend = voice === 'drum' ? 3.8 : voice === 'brass' ? .96 : 1
      wave.frequency.setValueAtTime(hz * bend, at)
      wave.frequency.exponentialRampToValueAtTime(hz, at + .035)
      const gain = audio.createGain()
      gain.gain.setValueAtTime(0, at)
      gain.gain.linearRampToValueAtTime(level, at + (voice === 'brass' ? .016 : .004))
      if (voice === 'brass' || voice === 'bass') {
        gain.gain.linearRampToValueAtTime(level * .72, at + length * .76)
      }
      gain.gain.exponentialRampToValueAtTime(.0001, at + length)
      wave.connect(gain).connect(mix)
      wave.start(at)
      wave.stop(at + length)
    }

    function brush(beat: number, length: number, level: number) {
      const at = start + beat * step
      const drum = audio.createBufferSource()
      drum.buffer = noise
      const filter = audio.createBiquadFilter()
      filter.type = 'highpass'
      filter.frequency.value = 3600
      const gain = audio.createGain()
      gain.gain.setValueAtTime(level, at)
      gain.gain.exponentialRampToValueAtTime(.0001, at + length)
      drum.connect(filter).connect(gain).connect(mix)
      drum.start(at, 0, length)
    }

    function hit(beat: number, beats: number, bass: number, ...chord: number[]) {
      const length = beats * step
      note(beat, bass, length, .16, 'bass')
      chord.forEach((pitch, i) => {
        note(beat, pitch, length, i === chord.length - 1 ? .14 : .075, 'brass')
      })
    }

    if (cue === 'on') {
      note(0, 74, .16, .11, 'bell')
      note(1, 81, .3, .08, 'bell')
      return
    }
    if (cue === 'tick') {
      note(0, 78, .095, .07, 'bell')
      return
    }

    // Shared pickup, then either a hanging A7 or a resolution in D major.
    note(0, 34, .22, .19, 'drum')
    brush(0, .13, .08)
    hit(0, 1.7, 38, 62, 66, 69)
    hit(2, .84, 45, 64, 67)
    note(3, 34, .24, .19, 'drum')
    brush(3, .37, .11)
    if (cue === 'question') {
      hit(3, 2.5, 47, 62, 66, 71)
      hit(6, .84, 42, 61, 66, 69)
      hit(7, 4.1, 45, 64, 67, 73)
      brush(7, .2, .09)
      note(8, 83, .35, .05, 'bell')
      note(9, 88, .41, .04, 'bell')
    } else {
      hit(3, 3.1, 38, 66, 69, 74)
      hit(7, 1.25, 43, 62, 67, 71)
      brush(7, .16, .12)
      hit(9, 1.35, 45, 67, 69, 73)
      note(11, 34, .24, .22, 'drum')
      brush(11, .4, .13)
      hit(11, 4.6, 38, 66, 69, 74)
      note(11, 81, .42, .06, 'bell')
      note(lastBeat, 86, bellTail, .055, 'bell')
    }
  }
}
