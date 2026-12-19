import notes from '../../audio/music/after-the-rain.json'
export { saxCorner } from '@camwalk/shared'

// The music carries on between visits, including while game sound is off.
// 24 bars of 4/4 at 75 bpm. The score uses centiseconds and concert pitch.
export const songSeconds = 76.8
export const songOffset = (ms: number) => (ms % (songSeconds * 1000)) / 1000

export function saxCue(seconds: number) {
  const t = seconds * 100
  let lo = 0,
    hi = notes.length
  while (lo < hi) {
    const mid = (lo + hi) >>> 1
    if (notes[mid][0] <= t) lo = mid + 1
    else hi = mid
  }
  if (!lo) return { note: 0, breath: 0 }
  const [start, note, duration] = notes[lo - 1]
  const left = start + duration - t
  // Keep breathing through runs of connected notes. Lower the horn in rests.
  const prev = notes[lo - 2]
  const attack = prev && prev[0] + prev[2] >= start - 5 ? 1 : (t - start) / 9
  const release = Math.max(0, 1 + left / 16)
  return { note: left > 0 ? note : 0, breath: Math.min(1, attack, release) }
}
