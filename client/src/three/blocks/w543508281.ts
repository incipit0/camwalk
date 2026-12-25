import { foundationLevel } from '../foundations'
import {
  brick,
  coping,
  felt,
  ground,
  light,
  onPlan,
  opening,
  pipe,
  plinth,
  toPlan,
  wall,
  white,
  type Spot,
} from '../regional/coleridgeSchool'
import type { BuildingDetail } from './types'

// Tall hall beside the west wing of Coleridge Community College. The 2022
// survey gives one flat roof, 8.1 m at the west eaves and 8.65 m at the east.
// No open photograph shows it. The brick follows the school. The openings
// and the use of the hall are not verified.
const west = 8.1,
  east = 8.65

const model: BuildingDetail = {
  id: 'w543508281',
  name: 'Coleridge Community College hall',
  partOf: 'w44023552',
  view: [2305.6, 1290.8, 2305.3, 1246, 4],
  mass(k, site) {
    const level = foundationLevel(site)
    // The outline runs from the south-east corner round by the north.
    const [se, ne, nw, sw] = site.points.map((p) => toPlan(p)) as [Spot, Spot, Spot, Spot]
    const paint = (y: number) => (y < 0.5 ? plinth : brick)
    onPlan(k, () => {
      const top = Math.min(west, east) - 0.1
      const sides: [Spot, Spot, number, number][] = [
        [sw, se, west, east],
        [se, ne, east, east],
        [ne, nw, east, west],
        [nw, sw, west, west],
      ]
      sides.forEach(([p, q, a, b], i) => {
        const w = Math.hypot(q[0] - p[0], q[1] - p[1])
        const long = i % 2 === 1
        // A strip of high lights along both sides keeps the sun off the floor.
        const n = 5,
          each = (w - 1.6) / n
        const strip = long ? Array.from({ length: n }, (_, j) => 0.8 + (j + 0.5) * each) : []
        const door =
          i === 0 ? [opening(w - 2.4, 1.9, ground(k, se, level) - 0.03, ground(k, se, level) + 2.2, 0.1)] : []
        wall(k, level, p, q, top, {
          paint,
          holes: [...strip.map((x) => opening(x, each - 0.7, 5.7, 7)), ...door],
          draw: () => {
            strip.forEach((x, j) => {
              light(k, x, 5.7, each - 0.7, 1.3, -0.1, 4, [0, 1], j)
              k.box(x, 5.64, 0.01, each - 0.6, 0.09, 0.16, white)
            })
            for (const o of door) {
              for (const s of [-1, 1]) {
                k.box(o.x + s * 0.47, (o.low + o.top) / 2, -0.07, 0.92, o.top - o.low, 0.05, '#40525c')
                k.box(o.x + s * 0.47, o.low + 1.5, -0.04, 0.5, 0.7, 0.02, 'glass:#39454f')
                k.box(o.x + s * 0.12, o.low + 1.02, -0.03, 0.05, 0.3, 0.05, 'metal:#b7babb')
              }
              k.box(o.x, o.top + 0.08, 0.02, 2.2, 0.16, 0.12, white)
            }
            // Shallow piers divide the walls into bays.
            const bays = long ? n : 4
            for (let j = 0; j <= bays; j++) {
              const x = long ? 0.8 + j * each : (j * (w - 0.44)) / bays + 0.22
              const roof = a + ((b - a) * x) / w
              k.box(
                Math.min(w - 0.22, Math.max(0.22, x)),
                (roof - 0.3 - 0.4) / 2,
                0.04,
                0.44,
                roof - 0.3 + 0.4,
                0.13,
                brick.tint
              )
            }
            if (long) {
              coping(k, -0.1, w + 0.1, a)
              for (const x of [0.5, w - 0.5])
                pipe(k, x, a - 0.5, ground(k, i === 1 ? se : sw, level) - 0.1, 0.16)
            }
          },
        })
        if (a !== b || !long) {
          // Wedge under the fall of the roof, then its edge.
          const yaw = Math.atan2(q[1] - p[1], q[0] - p[0])
          k.at(p[0], 0, -p[1], yaw, () => {
            const points: [number, number, number][] = [
              [0, top, 0],
              [w, top, 0],
              [w, b - 0.1, 0],
              [0, a - 0.1, 0],
            ]
            for (const f of [1, 2]) {
              const face = [points[0], points[f], points[f + 1]]
              k.tri(
                face[0],
                face[1],
                face[2],
                brick.tint,
                face.map(([x, y]) => [x + p[0], y]) as [number, number][],
                [brick.gain, brick.gain, brick.gain]
              )
            }
            const tilt = Math.atan2(b - a, w)
            for (const [y, h, d, z, tint] of [
              [0.19, 0.2, 0.33, -0.11, 'stone:#aaa587'],
              [0.04, 0.08, 0.39, -0.095, 'metal:#74787a'],
            ] as const)
              k.box(w / 2, (a + b) / 2 - y, z, Math.hypot(w, b - a) + 0.2, h, d, tint, 0, 0, tilt)
          })
        }
      })
      const y = (s: Spot, h: number): [number, number, number] => [s[0], h - 0.06, -s[1]]
      k.tri(y(sw, west), y(se, east), y(ne, east), felt)
      k.tri(y(sw, west), y(ne, east), y(nw, west), felt)
    })
    return true
  },
}
export default model
