export function chime(audio: AudioContext | undefined, notes: number[]) {
  if (!audio) return
  const start = audio.currentTime
  notes.forEach((frequency, i) => {
    const at = start + i * .09
    const oscillator = audio.createOscillator()
    const gain = audio.createGain()
    oscillator.type = 'triangle'
    oscillator.frequency.value = frequency
    gain.gain.setValueAtTime(0, at)
    gain.gain.linearRampToValueAtTime(.12, at + .01)
    gain.gain.exponentialRampToValueAtTime(.001, at + .18)
    oscillator.connect(gain).connect(audio.destination)
    oscillator.start(at)
    oscillator.stop(at + .2)
  })
}
