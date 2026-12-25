import type { Vec2 } from '../../geo'
import type { BlockOptions } from './homeBlocks'

// Finishes and measures shared by the street files of lower Barton Road, St Mark's
// Court and Clare Road. Navigation reads them too, so there is no painting here.

export const red = 'brick:#935f4b'
export const tiles = 'plain:#6b4a3e'
export const gault = 'gault:#a8946f'
export const slates = 'slate:#5f6165'
export const white = '#eceae2'
export const black = '#2b2d2e'
export const roughcast = 'dash:#ddd5c2'
export const courses = 'brick:#a4573f'
/** Brick of the St Mark's Court terraces and of the walls round them. */
export const plum = 'brick:#8b5b49'
export const boards = '#6f5c48'

/** Map metres to the metres of a front which runs from A to B. */
export const on =
  ([ax, az]: Vec2, [bx, bz]: Vec2) =>
  (x: number, z: number): Vec2 => {
    const d = Math.hypot(bx - ax, bz - az)
    const [dx, dz] = [(bx - ax) / d, (bz - az) / d]
    return [(x - ax) * dx + (z - az) * dz, (x - ax) * dz - (z - az) * dx]
  }

/** Just behind the shared path on the north side of Barton Road, at map X. */
export const north = (x: number): Vec2 => [x, 785.1 + (x + 866) * (x < -866 ? 0.127 : 0.0928)]

type Fences = NonNullable<BlockOptions['fences']>
/** Boundary along a street from one map position to the next, open for each path across it. */
export function boundary(
  place: (at: number) => Vec2,
  frame: (x: number, z: number) => Vec2,
  [kind, high, colour]: [kind: Fences[number][0], high: number, colour?: string],
  from: number,
  to: number,
  ...gaps: [middle: number, wide?: number][]
): Fences {
  const pieces: Fences = []
  let start = from
  const add = (end: number) => {
    if (end - start > 0.6) pieces.push([kind, frame(...place(start)), frame(...place(end)), high, colour])
  }
  for (const [middle, wide = 2.2] of gaps) {
    add(middle - wide / 2)
    start = middle + wide / 2
  }
  add(to)
  return pieces
}
