const cues = {
  on: [523, 784],
  tune: [392, 659, 587, 880],
  solved: [523, 659, 784, 1047, 988, 1319],
  missed: [494, 440, 330],
  tick: [740],
}

export function chime(audio: AudioContext | undefined, cue: keyof typeof cues) {
  if (!audio) return
  const start = audio.currentTime
  const notes = cues[cue]
  if (cue === 'tune') {
    // A brief burst of static as the channel changes.
    const buffer = audio.createBuffer(1, Math.floor(audio.sampleRate * .08), audio.sampleRate)
    const samples = buffer.getChannelData(0)
    for (let i = 0; i < samples.length; i++) {
      samples[i] = (Math.random() - .5) * .09 * (1 - i / samples.length)
    }
    const noise = audio.createBufferSource()
    noise.buffer = buffer
    noise.connect(audio.destination)
    noise.start(start)
  }
  notes.forEach((frequency, i) => {
    const at = start + i * (cue === 'tune' ? .065 : .09)
    const length = cue === 'tick' ? .085 : i === notes.length - 1 ? .32 : .17
    const oscillator = audio.createOscillator()
    const gain = audio.createGain()
    oscillator.type = cue === 'tick' ? 'sine' : 'triangle'
    oscillator.frequency.value = frequency
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(cue === 'tick' ? .05 : .12, at + .01)
    gain.gain.exponentialRampToValueAtTime(.001, at + length)
    oscillator.connect(gain).connect(audio.destination)
    oscillator.start(at)
    oscillator.stop(at + length)
  })
}
