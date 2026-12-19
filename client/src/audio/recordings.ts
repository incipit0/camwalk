import { sampleRate } from './synthesis'

// Three equal-length, individually faded takes per file. See field/README.md.
export const recordings = {
  market: new URL('./field/market.mp3', import.meta.url),
  parade: new URL('./field/parade.mp3', import.meta.url),
  square: new URL('./field/station.mp3', import.meta.url),
  ducks: new URL('./field/ducks.mp3', import.meta.url),
}
export type Recording = keyof typeof recordings

// Keep mono PCM at source rate even on 48/96 kHz devices. All four locations
// combined need about 5.2 MiB. The decoder never connects to the speakers.
let decoder: OfflineAudioContext | undefined
export async function decode(url: URL) {
  const response = await fetch(url)
  if (!response.ok) throw new Error('Street recording unavailable')
  decoder ??= new OfflineAudioContext(1, 1, sampleRate)
  return decoder.decodeAudioData(await response.arrayBuffer())
}

export function recordingBank(load = decode) {
  const buffers = new Map<Recording, AudioBuffer>()
  const retry = new Map<Recording, number>()
  return (name: Recording, now: number) => {
    const buffer = buffers.get(name)
    if (!buffer && now >= (retry.get(name) ?? 0)) {
      retry.set(name, Infinity)
      // A later audio tick checks proximity again. Completing a fetch after
      // a mute or teleport must never start a sound by itself.
      load(recordings[name]).then(
        (value) => buffers.set(name, value),
        () => retry.set(name, now + 30)
      )
    }
    return buffer
  }
}

export const recorded = recordingBank()

export function nextTake(previous?: number) {
  return previous === undefined
    ? Math.floor(Math.random() * 3)
    : (previous + 1 + Math.floor(Math.random() * 2)) % 3
}
