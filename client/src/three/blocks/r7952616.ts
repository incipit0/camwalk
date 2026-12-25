import type { Vec2 } from '../../geo'
import { sheet } from '../regional/placeParts'
import { coping, deck, fronted, lattice, ledge, wall } from '../regional/regentShopParts'
import { opening, panel } from './botolphMasonry'
import type { BuildingDetail } from './types'

// Butterfield Café and Bar, Downing College. A single storey of 1987 by Quinlan
// Terry, refitted in 2012. A replacement by Caruso St John was approved in 2021,
// but the last source does not show it built.
// Outline: OpenStreetMap. Eaves, parapet and ridge: Environment Agency 1 m lidar.
// No photograph was found. The pale stone, the pilasters and the openings are
// estimated to match the college ranges.
// https://carusostjohn.com/projects/downing-college-student-centre/
const stone = 'portland:#efe5d1',
  dressed = 'portland:#e2d6b8',
  joinery = '#eeebe0'
const model: BuildingDetail = {
  id: 'r7952616',
  name: 'Butterfield Café and Bar',
  view: [459.4, 266.6, 455, 260.5, 2.4],
  wall: stone,
  eaves: 4.5,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 4) return false
    fronted(k, site, 0, (r, foot) => {
      const w = r[1][0],
        pitch = (w - 0.5) / 5
      r.forEach((p, i) => {
        const q = r[(i + 1) % 4],
          long = i % 2 === 0,
          run = Math.hypot(q[0] - p[0], q[1] - p[1])
        const centres = long ? [0, 1, 2, 3, 4].map((j) => 0.25 + (j + 0.5) * pitch) : [run / 2]
        const holes = centres.map((x, j) =>
          i === 0 && j === 2 ? opening(x, 1.9, foot, 2.95, 0.2) : opening(x, 1.4, 0.7, 2.95, 0.16)
        )
        wall(k, p, q, [foot, 4.5], stone, {
          holes,
          lining: '#c9bd9c',
          trim: () => {
            for (const o of holes) {
              const door = o.sill < 0
              for (const s of [-1, 1])
                k.box(
                  o.x + s * (o.w / 2 + 0.1),
                  (o.head + o.sill) / 2,
                  0.03,
                  0.2,
                  o.head - o.sill,
                  0.1,
                  dressed
                )
              k.box(o.x, o.head + 0.13, 0.04, o.w + 0.5, 0.26, 0.13, dressed)
              if (!door) {
                lattice(k, o, 3, 4, joinery)
                ledge(k, o.x, o.sill, o.w + 0.2, dressed)
                continue
              }
              lattice(k, { ...o, sill: 2.3 }, 4, 1, joinery)
              for (const s of [-1, 1]) {
                k.box(o.x + s * 0.48, 1.05, -0.16, 0.92, 2.5, 0.06, '#3d4a45')
                panel(k, o.x + s * 0.48, 1.45, -0.12, 0.6, 1.2, 'glass:#4b565c')
              }
              k.box(o.x, (foot + 0.08) / 2, -0.03, o.w, 0.08 - foot, 0.34, dressed)
            }
            // The plinth stops at the door case
            const door = holes.find((o) => o.sill < 0),
              ends = door ? [door.x - door.w / 2 - 0.2, door.x + door.w / 2 + 0.2] : []
            for (const [a, b] of door
              ? [
                  [-0.05, ends[0]],
                  [ends[1], run + 0.05],
                ]
              : [[-0.05, run + 0.05]])
              k.box((a + b) / 2, (foot + 0.33) / 2, 0.04, b - a, 0.33 - foot, 0.12, dressed)
            k.box(run / 2, 3.72, 0.08, run + 0.16, 0.16, 0.2, dressed)
            if (!long) return
            for (let j = 0; j <= 5; j++) {
              const x = 0.25 + j * pitch
              k.box(x, 1.95, 0.04, 0.42, 3.4, 0.12, dressed)
              k.box(x, 3.52, 0.07, 0.54, 0.2, 0.18, dressed)
            }
          },
        })
        coping(k, p, q, 4.5, dressed, 0.4)
      })
      deck(k, r, 4.15)
      // Low slate roof, hipped behind the parapet
      const [l, e, n, f] = [0.5, w - 0.5, -0.5, -6.45],
        mid = (n + f) / 2,
        ridge: Vec2 = [l + 3, e - 3]
      const slopes: [Vec2, Vec2, Vec2[]][] = [
        [
          [l, n],
          [e, n],
          [
            [ridge[1], mid],
            [ridge[0], mid],
          ],
        ],
        [[e, n], [e, f], [[ridge[1], mid]]],
        [
          [e, f],
          [l, f],
          [
            [ridge[0], mid],
            [ridge[1], mid],
          ],
        ],
        [[l, f], [l, n], [[ridge[0], mid]]],
      ]
      for (const [p, q, crest] of slopes)
        sheet(
          k,
          [
            [p[0], 4.2, p[1]],
            [q[0], 4.2, q[1]],
            ...crest.map(([x, z]): [number, number, number] => [x, 5.7, z]),
          ],
          'slate:#8a9098'
        )
    })
    return true
  },
}
export default model
