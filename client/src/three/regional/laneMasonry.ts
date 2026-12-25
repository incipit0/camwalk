import type { Vec2 } from '../../geo'
import { rigid, type Kit } from '../kit'

type Point = [number, number, number]

/** Both upright faces of a boundary wall centred on local z = 0. Each end
 * follows its own ground. `start` is the distance already built along the
 * line, so the bond and the courses run on through every joint. */
export function wallFaces(
  k: Kit,
  w: number,
  low: number,
  high: number,
  depth: number,
  tint: string,
  start = 0
) {
  rigid(k, 0, () => {
    const l = -w / 2,
      r = w / 2
    const a = k.ground(l, 0),
      b = k.ground(r, 0)
    for (const s of [1, -1]) {
      const z = (s * depth) / 2
      const [p, q] = s > 0 ? [l, r] : [r, l]
      const [g, h] = s > 0 ? [a, b] : [b, a]
      // Bricks read left to right on either face.
      const u = (x: number) => s * (start + x - l)
      const ring: [Point, Vec2][] = [
        [
          [p, g + low, z],
          [u(p), low],
        ],
        [
          [q, h + low, z],
          [u(q), low],
        ],
        [
          [q, h + high, z],
          [u(q), high],
        ],
        [
          [p, g + high, z],
          [u(p), high],
        ],
      ]
      for (const [i, j, m] of [
        [0, 1, 2],
        [0, 2, 3],
      ])
        k.tri(ring[i][0], ring[j][0], ring[m][0], tint, [ring[i][1], ring[j][1], ring[m][1]])
    }
  })
}
