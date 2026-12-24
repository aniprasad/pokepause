import shoreline from './audio/shoreline.mp3'

export const ACCENT_MS = 300
export const REVEAL_MS = 1750

// Start and duration in seconds. The two picked notes before the reveal take 300 ms.
const clips = {
  question: [0, 2.3],
  answer: [2.5, 2.2],
  hint: [5, 1],
  on: [6.2, 0.6],
  tick: [7, 0.23],
  miss: [7.4, 0.2],
} as const
type Cue = keyof typeof clips

export function createSoundtrack(audio: BaseAudioContext) {
  let buffer: AudioBuffer | undefined
  let pending: { cue: Cue; at: number } | undefined
  let active: { source: AudioBufferSourceNode; gain: GainNode } | undefined

  async function load() {
    const response = await fetch(shoreline)
    if (!response.ok) throw new DOMException(`Soundtrack request failed (${response.status})`, 'NetworkError')
    buffer = await audio.decodeAudioData(await response.arrayBuffer())
    if (pending) {
      const { cue, at } = pending
      pending = undefined
      play(cue, at)
    }
  }

  function stop() {
    pending = undefined
    if (!active) return
    const { source, gain } = active
    active = undefined
    gain.gain.setTargetAtTime(0, audio.currentTime, 0.008)
    source.stop(audio.currentTime + 0.05)
    return source
  }

  async function fadeOut() {
    const source = stop()
    if (source && audio.state === 'running') {
      await new Promise<void>(resolve => source.addEventListener('ended', () => resolve(), { once: true }))
    }
  }

  function play(cue: Cue, at = audio.currentTime) {
    if (audio.state === 'closed') return
    if (cue === 'miss' && (active || pending)) return
    if (!buffer) {
      pending = { cue, at }
      return
    }

    // A quick Play tap can race the first decode. Stay in sync instead of replaying old cues.
    stop()
    const [offset, duration] = clips[cue]
    const elapsed = audio.currentTime - at
    if (elapsed >= duration) return

    const source = audio.createBufferSource()
    const gain = audio.createGain()
    source.buffer = buffer
    source.connect(gain).connect(audio.destination)
    gain.gain.value = 0
    gain.gain.setTargetAtTime(1, audio.currentTime, 0.004)
    source.onended = () => {
      source.disconnect()
      gain.disconnect()
      if (active?.source === source) active = undefined
    }
    active = { source, gain }
    source.start(audio.currentTime, offset + elapsed, duration - elapsed)
  }

  return { ready: load(), play, fadeOut }
}
