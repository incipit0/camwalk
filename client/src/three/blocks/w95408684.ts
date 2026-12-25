import type { Kit } from '../kit'
import { creeper, onWall, pitch, wall, type Point2, type Point3 } from '../regional/emmanuelPlanes'
import type { BuildingDetail } from './types'

// Table Tennis Room, in the boundary of the Fellows’ Garden. A search excerpt
// from the college site, seen on 25 December 2026, says that part of a walled
// tennis court of the early 17th century survives here, with a table tennis
// room and a garden store. The page itself, /about/discover, returned an error,
// so that history is unconfirmed. No photograph was found either.
// Heights of 3.0 to 3.2 m and the two open yards follow the airborne survey,
// https://environment.data.gov.uk/survey. The whole appearance is an estimate:
// brick, tiles, coping, door, roof lights and creeper.
const brick = 'stock:#dc9f83',
  coping = 'stone:#a59a89',
  tiles = 'slate:#c0a48f',
  joinery = '#e9e5da'
const foot = -0.4,
  top = 3.1,
  low = 2.52,
  yard = 2.2
const origin: Point2 = [507.5, -41],
  yaw = Math.atan2(-6.3, -6.9)
// Local X runs along the garden wall on the north-west side, left to right.
export const corners: Point2[] = [
  [0, 0],
  [9.34, 0],
  [9.44, -10.34],
  [-0.46, -10.17],
]
// Inner edges of the two ranges, and the sides of the block between them.
const near = -3.7,
  far = -6.7,
  left = 3.2,
  right = 6.3

const side = (from: Point2, to: Point2, z: number): Point2 => {
  const t = (z - from[1]) / (to[1] - from[1])
  return [from[0] + t * (to[0] - from[0]), z]
}

function range(k: Kit, a: Point2, b: Point2, c: Point2, d: Point2) {
  // `a` to `b` is the tall outer wall. `c` and `d` lie on the low yard side.
  onWall(k, a, b, (w) => {
    k.box(0, (top + foot) / 2, -0.15, w, top - foot, 0.3, brick)
    k.box(0, top + 0.05, -0.15, w + 0.06, 0.1, 0.4, coping)
  })
  wall(k, b, c, foot, top - 0.04, brick, low - 0.04)
  wall(k, c, d, foot, low - 0.04, brick)
  wall(k, d, a, foot, low - 0.04, brick, top - 0.04)
  const out = (p: Point2, q: Point2, t: number): Point2 => [p[0] + (p[0] - q[0]) * t, p[1] + (p[1] - q[1]) * t]
  const [cc, dd] = [out(c, b, 0.05), out(d, a, 0.05)]
  const face: Point3[] = [
    [cc[0], low - 0.03, cc[1]],
    [dd[0], low - 0.03, dd[1]],
    [a[0], top, a[1]],
    [b[0], top, b[1]],
  ]
  pitch(k, face, tiles)
  onWall(k, cc, dd, (w) => k.box(0, low - 0.07, 0, w + 0.04, 0.1, 0.1, 'metal:#4a4f4f'))
}

function rooflight(k: Kit, x: number, z: number, slope: number) {
  k.at(x, 0, z, 0, () => {
    k.box(0, (top + low) / 2 + 0.03, 0, 0.98, 0.1, 1.28, '#4c5354', slope)
    k.box(0, (top + low) / 2 + 0.07, 0, 0.82, 0.05, 1.12, 'glass:#5a6a72', slope)
  })
}

const model: BuildingDetail = {
  id: 'w95408684',
  name: 'Table Tennis Room, Emmanuel College',
  view: [492, -44, 502.5, -36.4, 2],
  wall: brick,
  roof: tiles,
  eaves: low,
  roofRise: top - low,
  mass(k) {
    k.at(origin[0], 0, origin[1], yaw, () => {
      const [p, q, r, s] = corners
      const west = (z: number) => side(q, r, z),
        east = (z: number) => side(p, s, z)
      range(k, p, q, west(near), east(near))
      range(k, r, s, east(far), west(far))
      // Flat lead between the ranges, with a yard on each side of it.
      wall(k, [right, near], [right, far], foot, low - 0.05, brick)
      wall(k, [left, far], [left, near], foot, low - 0.05, brick)
      pitch(
        k,
        [
          [left - 0.06, low - 0.04, near],
          [right + 0.06, low - 0.04, near],
          [right + 0.06, low - 0.04, far],
          [left - 0.06, low - 0.04, far],
        ],
        'metal:#7c8286'
      )
      // Lower brick walls close both yards.
      for (const [a, b] of [
        [west(near), west(far)],
        [east(far), east(near)],
      ])
        onWall(k, a, b, (w) => {
          k.box(0, (yard + foot) / 2, -0.12, w, yard - foot, 0.24, brick)
          k.box(0, yard + 0.04, -0.12, w, 0.08, 0.32, coping)
        })
      // One plain door to the garden, under a stone head.
      onWall(k, p, q, () => {
        k.box(0.9, 1.04, 0.01, 1.06, 2.1, 0.06, joinery)
        k.box(0.9, 1.01, 0.035, 0.9, 1.98, 0.05, '#4d5f50')
        for (let i = -2; i <= 2; i++) k.box(0.9 + i * 0.18, 1.01, 0.062, 0.012, 1.94, 0.008, '#3d4c40')
        k.box(1.24, 1.02, 0.08, 0.04, 0.12, 0.05, '#2d2f2e')
        k.box(0.9, 2.17, 0.01, 1.3, 0.2, 0.06, coping)
        k.at(-3.4, 0, 0.02, 0, () => creeper(k, 1.7, 0.05, 2.7, 84, 0.5))
      })
      const slope = Math.atan2(top - low, -near)
      for (const x of [2.4, 6.6]) rooflight(k, x, near / 2, -slope)
      rooflight(k, 4.6, (far + r[1]) / 2, slope)
    })
    return true
  },
}
export default model
