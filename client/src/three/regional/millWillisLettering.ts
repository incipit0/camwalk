import type { Kit } from '../kit'
import { stripe } from './millWillisJoinery'

// Small painted capitals on the Willis Road plate, grocer's panels and
// restaurant transfers. Keep these with the painted faces of the buildings
// so every short line of secondary text doesn't need its own canvas and draw.
// Each path is a pen stroke from the baseline to a cap height of nine units.
const oval = [2, 0, 0, 2, 0, 7, 2, 9, 4, 9, 6, 7, 6, 2, 4, 0, 2, 0]
const strokes: Record<string, number[][]> = {
  A: [
    [0, 0, 3, 9, 6, 0],
    [1, 3, 5, 3],
  ],
  C: [[6, 7.6, 4.5, 9, 2, 9, 0, 7, 0, 2, 2, 0, 4.5, 0, 6, 1.4]],
  D: [[0, 0, 0, 9, 4, 9, 6, 7, 6, 2, 4, 0, 0, 0]],
  E: [
    [6, 9, 0, 9, 0, 0, 6, 0],
    [0, 4.6, 5, 4.6],
  ],
  F: [
    [6, 9, 0, 9, 0, 0],
    [0, 4.6, 5, 4.6],
  ],
  G: [[6, 7.6, 4.5, 9, 2, 9, 0, 7, 0, 2, 2, 0, 4.5, 0, 6, 1.4, 6, 4, 3.5, 4]],
  I: [[0, 0, 0, 9]],
  K: [
    [0, 0, 0, 9],
    [0, 3, 6, 9],
    [2, 5, 6, 0],
  ],
  L: [[0, 9, 0, 0, 6, 0]],
  N: [[0, 0, 0, 9, 6, 0, 6, 9]],
  O: [oval],
  P: [[0, 0, 0, 9, 4.5, 9, 6, 7.5, 6, 5.5, 4.5, 4, 0, 4]],
  R: [
    [0, 0, 0, 9, 4.5, 9, 6, 7.5, 6, 5.5, 4.5, 4, 0, 4],
    [3, 4, 6, 0],
  ],
  S: [[6, 8.1, 4.4, 9, 1.5, 9, 0, 7.7, 0, 6.3, 1.6, 5, 4.5, 4, 6, 2.7, 6, 1.4, 4.3, 0, 1.4, 0, 0, 1]],
  T: [
    [0, 9, 6, 9],
    [3, 9, 3, 0],
  ],
  U: [[0, 9, 0, 2, 2, 0, 4, 0, 6, 2, 6, 9]],
  V: [[0, 9, 3, 0, 6, 9]],
  W: [[0, 9, 2, 0, 4, 6, 6, 0, 8, 9]],
  '0': [oval],
  '1': [
    [0, 7, 2.5, 9, 2.5, 0],
    [0, 0, 5, 0],
  ],
  '’': [[0.8, 9, 0, 6.5]],
  '-': [[0, 4, 4, 4]],
  '%': [
    [0, 0, 8, 9],
    [0, 6, 0, 9, 2.4, 9, 2.4, 6, 0, 6],
    [5.6, 0, 5.6, 3, 8, 3, 8, 0, 5.6, 0],
  ],
  '&': [[7, 0, 1, 6.6, 1, 8, 2, 9, 4, 9, 5, 8, 5, 6.6, 0, 3, 0, 1.6, 1.6, 0, 4, 0, 7, 4]],
}
const widths: Record<string, number> = { I: 0, W: 8, '1': 5, '’': 1, '-': 4, '%': 8, '&': 7, ' ': 2 }
const advance = (c: string) => (widths[c] ?? 6) + 3.7

export function paintedLine(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  text: string,
  ink: string,
  weight = 0.148
) {
  const letters = [...text]
  const u = w / (letters.reduce((n, c) => n + advance(c), 0) - 3.7)
  const v = h / 9
  let left = x - w / 2
  const thickness = Math.min(h * weight, u * 1.75)
  for (const ch of letters) {
    for (const path of strokes[ch] ?? []) {
      for (let i = 2; i < path.length; i += 2) {
        const dx = (path[i] - path[i - 2]) * u
        const dy = (path[i + 1] - path[i - 1]) * v
        const x0 = left + path[i - 2] * u
        const y0 = y + (path[i - 1] - 4.5) * v
        // Let the strokes meet at the outer corners.
        const pad = (thickness * 0.396) / Math.hypot(dx, dy)
        stripe(k, x0 - dx * pad, y0 - dy * pad, x0 + dx * (1 + pad), y0 + dy * (1 + pad), z, thickness, ink)
      }
    }
    left += advance(ch) * u
  }
}
