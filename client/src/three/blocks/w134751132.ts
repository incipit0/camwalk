import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { casements, coping, face, gable, masonry, slope, stone, timberDoors } from '../regional/barnabasChurch'
import { houseDoor, threshold } from '../regional/placeParts'
import { length, yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// The former Institute of St Barnabas Church, two storeys, gable to St Barnabas Road.
// North wall, white casements, glazed doors under the dark fascia and the tall
// stack: photograph of 27 December 2000.
// https://www.cambridge2000.com/cambridge2000/html/0012/PC272964.html
// Heights: Environment Agency 1 m lidar. The street gable and south wall are estimated.
const brick = 'stock:#bdb4a2',
  slate = 'slate:#adb1b6',
  gutter = '#e6e3d9'
const eaves = 7.3,
  ridge = 11,
  middle = -4.75

const model: BuildingDetail = {
  id: 'w134751132',
  name: 'St Barnabas Institute',
  partOf: 'w134923858',
  view: [1416.5, 512.5, 1408.3, 509.5, 4.6],
  wall: brick,
  roof: slate,
  eaves,
  mass(k, site) {
    const p = site.points
    if (p.length !== 6) return false
    // X follows the south wall from its west end. The church and foyer adjoin the north side.
    const yaw = yawOf(p[5], p[0])
    const local = ([x, z]: Vec2): Vec2 => {
      const dx = x - p[5][0],
        dz = z - p[5][1]
      return [dx * Math.cos(yaw) - dz * Math.sin(yaw), dx * Math.sin(yaw) + dz * Math.cos(yaw)]
    }
    const [street, corner, foyer, vestry, bend, yard] = p.map(local)
    const top = (z: number) =>
      z < middle
        ? eaves + ((ridge - eaves) * (z - corner[1])) / (middle - corner[1])
        : ridge - ((ridge - eaves) * (z - middle)) / -middle
    const wall = (a: Vec2, b: Vec2, outline: Vec2[], more?: (w: number) => void) =>
      face(k, a, b, (w) => {
        masonry(k, outline, [], brick)
        more?.(w)
      })
    const rect = (w: number, from: number): Vec2[] => [
      [0, from],
      [w, from],
      [w, eaves],
      [0, eaves],
    ]
    const window = (x: number, y: number, w = 1.4, h = 2.1, cols = 2) => casements(k, x, y, w, h, cols, 4)
    k.at(p[5][0], 0, p[5][1], yaw, () => {
      wall(yard, street, rect(length(yard, street), -0.4), () => {
        for (const x of [2, 5.3, 8.6, 11.9]) for (const y of [1.05, 4.7]) window(x, y)
      })
      const wide = length(street, corner)
      wall(
        street,
        corner,
        [
          [0, -0.4],
          [wide, -0.4],
          [wide, eaves],
          [-middle, ridge],
          [0, eaves],
        ],
        () => {
          for (const x of [1.5, 4, 6.5]) window(x, 1.05)
          for (const x of [1.9, 4.75, 7.6]) window(x, 4.7)
          casements(k, 4.75, 8.55, 0.95, 1, 2, 2)
          k.box(wide / 2, 3.95, 0.01, wide, 0.24, 0.05, stone)
          const [a, b] = [p[0], p[1]]
          const y = threshold(
            k,
            site,
            { a, b, w: wide, h: eaves, x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, yaw: yawOf(a, b) },
            8.45 - wide / 2
          )
          houseDoor(k, 8.45, y, '#3d4a3f')
          k.box(8.45, y + 2.25, 0.012, 1.4, 0.26, 0.045, stone)
          gable(k, [
            [0, eaves],
            [-middle, ridge],
            [wide, eaves],
          ])
        }
      )
      wall(corner, foyer, rect(length(corner, foyer), -0.4), (w) => {
        timberDoors(k, w / 2 + 0.2, 5.4, 2.75, 5)
        k.box(w / 2, 3.08, 0.09, w - 0.1, 0.46, 0.22, 'matte:#2b3347')
        k.box(w / 2, 3.33, 0.11, w - 0.1, 0.05, 0.28, '#e2e1da')
        window(3.2, 4.5, 3, 2.2, 4)
      })
      wall(foyer, vestry, rect(length(foyer, vestry), 3), () => window(1.5, 5, 0.95, 1.6))
      const north = length(vestry, bend),
        apex = (north * (middle - vestry[1])) / (bend[1] - vestry[1])
      wall(
        vestry,
        bend,
        [
          [0, 3],
          [north, 3],
          [north, top(bend[1])],
          [apex, ridge],
          [0, eaves],
        ],
        () => {
          gable(
            k,
            [
              [0, eaves],
              [apex, ridge],
              [north, top(bend[1])],
            ],
            { kneelers: false }
          )
          stack(k, apex - 1.5)
        }
      )
      const south = length(bend, yard)
      wall(
        bend,
        yard,
        [
          [0, -0.4],
          [south, -0.4],
          [south, eaves],
          [0, top(bend[1])],
        ],
        () =>
          gable(
            k,
            [
              [0, top(bend[1])],
              [south, eaves],
            ],
            { kneelers: false }
          )
      )
      const drop = eaves - 0.18
      for (const [a, b, z] of [
        [yard, street, 0.24],
        [vestry, corner, corner[1] - 0.24],
      ] as const) {
        slope(
          k,
          [
            [a[0], drop, z],
            [b[0] - 0.05, drop, z],
            [street[0] - 0.1, ridge, middle],
            [bend[0] + 0.1, ridge, middle],
          ],
          slate
        )
        k.box((a[0] + b[0]) / 2, drop - 0.03, z + Math.sign(z + 1) * 0.05, b[0] - a[0], 0.12, 0.12, gutter)
      }
      k.rod(bend[0] + 0.1, ridge + 0.03, middle, street[0] - 0.1, ridge + 0.03, middle, 0.1, 'matte:#a4634a', 6)
    })
    return true
  },
}

/** Tall stack on the west gable, north of the ridge, with two string courses. */
function stack(k: Kit, x: number) {
  const from = 9,
    to = 13.7
  k.box(x, (from + to) / 2, -0.42, 1.25, to - from, 0.85, brick)
  k.box(x, 11.2, -0.42, 1.42, 0.26, 1.02, coping)
  for (const [y, grow] of [
    [to - 0.75, 0.12],
    [to - 0.2, 0.18],
    [to - 0.05, 0.3],
  ])
    k.box(x, y, -0.42, 1.25 + grow, 0.16, 0.85 + grow, 'stock:#938b7d')
  for (const d of [-0.36, 0, 0.36]) k.cyl(x + d, to + 0.25, -0.42, 0.1, 0.13, 0.5, '#a5644a', 8)
}
export default model
