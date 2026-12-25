import type { Kit } from '../kit'
import { dark, glass, lead, stone } from './burrellsParts'
import { level, quad } from './wychfieldParts'

// The two lodges beside the gate of Burrell's Field, 1995. A photograph of 4 March 2007 shows
// brick below a stone course, a dark glazed storey and a deep flat roof on both sides:
//   https://commons.wikimedia.org/wiki/File:Burrell's_Field_main_entrance.jpg
// The 1 m lidar of December 2019 gives 5.3 m for both. Estimated: windows and doors.
const brick = 'stock:#e6b498'

/**
 * A lodge whose front runs from X zero to w, with its depth behind. `open` leaves a passage
 * between two points of the front.
 */
export function lodge(k: Kit, w: number, d: number, low: number, open?: [from: number, to: number]) {
  const walls: [x: number, z: number, yaw: number, w: number][] = [
    [0, 0, 0, w],
    [w, 0, Math.PI / 2, d],
    [w, -d, Math.PI, w],
    [0, -d, -Math.PI / 2, d],
  ]
  walls.forEach(([x, z, yaw, wide], i) =>
    k.at(x, 0, z, yaw, () => {
      const gap = open && i % 2 === 0 ? (i ? [w - open[1], w - open[0]] : open) : undefined
      const parts = gap
        ? [
            [0, gap[0]],
            [gap[1], wide],
          ]
        : [[0, wide]]
      for (const [l, r] of parts) {
        quad(k, l, r, low, 2.65, 0, brick)
        const n = Math.floor((r - l) / 3)
        for (let j = 0; j < n; j++) {
          const at = l + ((j + 0.5) / n) * (r - l)
          k.box(at, 1.65, 0.02, 1.5, 1.2, 0.08, dark)
          quad(k, at - 0.67, at + 0.67, 1.12, 2.18, 0.07, glass)
        }
      }
      k.box(wide / 2, 2.72, 0.03, wide + 0.12, 0.24, 0.12, stone)
      quad(k, 0, wide, 2.84, 5, -0.06, dark)
      const n = Math.round(wide / 1.7)
      for (let j = 0; j < n; j++) {
        const at = ((j + 0.5) / n) * wide
        quad(k, at - 0.66, at + 0.66, 3.3, 4.8, -0.03, glass)
      }
    })
  )
  if (open) {
    const [l, r] = open
    k.at(l, 0, 0, Math.PI / 2, () => quad(k, 0, d, low, 2.65, 0, brick))
    k.at(r, 0, -d, -Math.PI / 2, () => quad(k, 0, d, low, 2.65, 0, brick))
    k.box((l + r) / 2, 2.62, -d / 2, r - l, 0.06, d, dark)
  }
  k.box(w / 2, 5.12, -d / 2, w + 1.7, 0.24, d + 1.7, dark)
  level(
    k,
    [
      [-0.85, 0.85],
      [w + 0.85, 0.85],
      [w + 0.85, -d - 0.85],
      [-0.85, -d - 0.85],
    ],
    5.26,
    lead
  )
}
