import type { Feature, Vec2 } from '../../geo'
import { fill, openWall, plane, quad, seams, slab, upright } from './clareHallParts'
import type { Kit } from '../kit'
import { surveyFrame, type Plan } from './surveyFrame'
import { hole, type Hole } from './wychfieldParts'

// Brian Pippard Building, Clare Hall. Nicholas Ray Associates, 1997 to 1998.
//   North side, June 2000: https://www.cambridge2000.com/cambridge2000/html/0006/P6271538.html
//   Architects' Journal, "Cambridge geometry": a wedge of red brick under one aluminium slope, silver-grey
//   tiles with balconies and sunshades on the south front, steel channels over the openings, a
//   louvred opening for the plant at the top of the west end, and an outside stair cut into the
//   north wall. https://www.architectsjournal.co.uk/archive/cambridge-geometry
// Seen: the north side. Measured in the height survey of December 2019: 12.4 m at the west end and
// 4.2 m at the east, the garden room 3.7 to 3 m. Estimates: the places of the openings to
// the south and west, which follow the description. The outside stair is a shallow recess.
// Families live on the upper floors, so it stays a home of the place and out of search.
const brick = 'brick:#ecc4b4',
  metal = 'metal:#aab0b2',
  tile = 'metal:#b3b8ba',
  steel = 'metal:#4d565c',
  frame = '#3f474d'
const top = (u: number) => 12.5 - 0.283 * u

export function brianPippard(k: Kit, site: Feature) {
  surveyFrame(k, site, 11, (wall) => {
    /** Brick below the slope. Openings are placed by u. The wall may run either way. */
    const wedge = (a: Plan, b: Plan, level: number, holes: Hole[], frames = true) =>
      wall(a, b, (w, base) => {
        const s = b[0] > a[0] ? 1 : -1,
          x = (u: number) => s * (u - (a[0] + b[0]) / 2)
        const local = holes.map((h) => {
          const [p, q] = [x(h.l), x(h.r)]
          return { ...h, l: Math.min(p, q), r: Math.max(p, q) }
        })
        const crown: Vec2[] = [
          [w / 2, top(b[0])],
          [-w / 2, top(a[0])],
        ]
        openWall(k, w, base, level, local, brick, crown)
        if (!frames) return
        fill(k, local, { frame, lights: 2 })
        for (const h of local) k.box((h.l + h.r) / 2, h.Y + 0.08, 0.01, h.r - h.l + 0.02, 0.16, 0.06, steel)
      })
    const north = 10.5

    // North side from the outside stair to the high end.
    wedge([29, north], [21, north], 4.2, [hole(26.4, 1.5, 0.8, 1.3)])
    wedge([21, north], [12.6, north], 6.4, [
      hole(18.8, 0.8, 5.3, 0.85),
      hole(13.4, 1.4, 3.2, 1.45),
      hole(13.4, 1.4, 5, 1.3),
    ])
    wedge(
      [12.6, north],
      [0, north],
      7.25,
      [{ l: 0.7, r: 11.7, y: 3.4, Y: 7.1, deep: 0.6 }, hole(9.7, 2.2, 0.08, 2.4)],
      false
    )
    // The recess: a long window over a metal box, and tall glass turned towards the path.
    k.at(0, 0, -north, Math.PI, () => {
      const x = (u: number) => -u
      k.at(0, 0, -0.55, 0, () => {
        quad(k, x(8.4), x(0.7), 3.4, 5.75, 0, metal)
        fill(k, [{ l: x(8.4), r: x(0.7), y: 5.75, Y: 7.1 }], { frame, lights: 5, deep: 0 })
        k.box(x(6.2), 7.16, 0.55, 11, 0.12, 0.12, steel)
      })
      k.at(x(10), 0, -0.6, 0.18, () =>
        fill(k, [{ l: -1.75, r: 1.75, y: 3.4, Y: 7.1 }], {
          frame,
          lights: 3,
          bars: [0.3, 0.72],
          deep: 0,
          tint: 'glass:#8fa0a4',
        })
      )
      // First-floor box in sheet metal under a thin roof.
      k.box(x(4.6), 4.45, 0.95, 7.2, 1.9, 1.9, metal)
      seams(k, x(8.1), x(1.1), 3.5, 5.4, 1.9, metal, 0.45)
      k.box(x(6.9), 4.5, 1.88, 1.7, 1.3, 0.1, frame)
      k.box(x(6.9), 4.5, 1.92, 1.5, 1.12, 0.06, 'glass:#4a565d')
      k.box(x(1.35), 4.5, 1.6, 0.9, 1.3, 0.75, 'glass:#4a565d')
      k.box(x(4.6), 5.48, 1.05, 7.8, 0.1, 2.5, metal)
      // Outside stair to the family flats. The map puts its foot at the end of the garden path.
      const climb: Vec2[] = [
        [x(23.4), 0.9],
        [x(16), 3.75],
        [x(14.6), 3.75],
      ]
      upright(
        k,
        [climb[0], climb[1], climb[2], [x(14.6), 5.5], [x(16), 5.5], [x(20.6), 3.75], [x(23.4), 2.7]],
        '#77493c',
        0.012
      )
      climb.slice(1).forEach((b, i) => {
        const a = climb[i]
        k.rod(a[0], a[1], 0.04, b[0], b[1], 0.04, 0.05, metal, 6)
        k.rod(a[0], a[1] + 0.22, 0.05, b[0], b[1] + 0.22, 0.05, 0.03, metal, 6)
      })
      // Way in beside the garden room.
      const way = hole(x(9.7), 2.2, 0.08, 2.4)
      fill(k, [way], { frame, lights: 2, bars: [0.85], deep: 0.16 })
      k.box(x(9.7), 2.62, 0.6, 2.6, 0.08, 1.2, metal)
    })

    // Low east end.
    wedge([34.7, 10.35], [29, 10.35], 3.6, [hole(31.6, 1.4, 0.9, 1.2)])
    wall([34.6, 5], [34.7, 10.35], (w, base) => {
      const door = hole(0.6, 1, 0.1, 2.1)
      openWall(k, w, base, 2.68, [door], brick)
      fill(k, [door], { frame, lights: 1 })
    })
    wall([29, 0.9], [29, 5.05], (w, base) => {
      const lights = [hole(0, 1.4, 0.9, 1.3)]
      openWall(k, w, base, top(29), lights, brick)
      fill(k, lights, { frame })
    })
    wedge([29, 5.05], [34.6, 5], 2.7, [hole(31.8, 1.6, 0.9, 1.3)])
    wall([24.6, 0], [24.6, 0.85], (w, base) => quad(k, -w / 2, w / 2, base, top(24.6), 0, brick))
    wedge([24.6, 0.85], [29, 0.9], 4.2, [hole(26.8, 1.5, 0.9, 1.3)])

    // South front: plain openings in brick beside a bay of silver tiles with balconies.
    wedge([13, 0], [24.6, 0], 5.4, [
      hole(15.2, 1.5, 0.9, 1.3),
      hole(18.2, 1.5, 0.9, 1.3),
      hole(21.8, 1.5, 0.9, 1.3),
      hole(15.2, 1.5, 3.6, 1.3),
      hole(19.4, 1.5, 3.6, 1.3),
    ])
    wall([3.4, 0], [13, 0], (w, base) => {
      const doors = [0.15, 2.95, 5.75].flatMap((y) => [-3.2, 0, 3.2].map((x) => hole(x, 1.7, y, 2.1)))
      openWall(k, w, base, 8.75, doors, tile)
      fill(k, doors, { frame, lights: 2 })
      upright(
        k,
        [
          [-w / 2, 8.75],
          [w / 2, 8.75],
          [w / 2, top(13)],
          [-w / 2, top(3.4)],
        ],
        brick
      )
      // Joints of the tiles, which stop at the doors.
      for (let y = 0.3; y < 8.7; y += 0.9) {
        const cuts = doors.filter((d) => y > d.y && y < d.Y).flatMap((d) => [d.l, d.r]),
          ends = [-w / 2, ...cuts, w / 2]
        for (let i = 0; i < ends.length; i += 2)
          quad(k, ends[i], ends[i + 1], y - 0.01, y + 0.01, 0.008, '#969c9f')
      }
      for (const y of [2.85, 5.65]) {
        k.box(0, y, 0.55, w, 0.14, 1.1, metal)
        k.box(0, y + 1.08, 1.06, w, 0.06, 0.06, metal)
        for (const t of [0.3, 0.55, 0.8]) k.box(0, y + t, 1.06, w, 0.025, 0.025, metal)
        for (let i = 0; i <= 6; i++) k.box((i / 6 - 0.5) * w, y + 0.55, 1.06, 0.05, 1.1, 0.05, metal)
      }
      for (const z of [0.2, 0.45, 0.7, 0.95]) k.box(0, 8.35, z, w, 0.05, 0.16, metal)
      for (const x of [-w / 2, 0, w / 2]) k.box(x, 8.42, 0.55, 0.06, 0.08, 1.1, steel)
    })
    wedge([0, 0], [3.4, 0], 9, [hole(1.7, 1, 0.9, 1.3), hole(1.7, 1, 3.6, 1.3), hole(1.7, 1, 6.4, 1.3)])

    // High west end, open to the plant room at the top.
    wall([0, north], [0, 0], (w, base) => {
      const lights = [-2.6, 2.4].flatMap((x) => [0.9, 3.6, 6.4].map((y) => hole(x, 1, y, 1.3))),
        vent = hole(0, 4.2, 9.2, 2.1)
      openWall(k, w, base, 12.5, [...lights, vent], brick)
      fill(k, lights, { frame })
      for (let y = 9.35; y < 11.3; y += 0.24) k.box(0, y, -0.08, 4.2, 0.05, 0.16, metal, 0.6)
      quad(k, -2.1, 2.1, 9.2, 11.3, -0.13, '#2e3439')
    })

    // One slope, with the lantern over the hall. The gutter hangs at its foot.
    const over = 0.25
    plane(
      k,
      [
        [29.3, 10.75, top(29.3) + 0.06],
        [29.3, 0.6, top(29.3) + 0.06],
        [24.9, -over, top(24.9) + 0.06],
        [-over, -over, top(-over) + 0.06],
        [-over, 10.75, top(-over) + 0.06],
      ],
      'zinc:#b4b9ba'
    )
    plane(
      k,
      [
        [34.95, 10.6, top(34.95) + 0.06],
        [34.85, 4.8, top(34.85) + 0.06],
        [29.3, 4.8, top(29.3) + 0.06],
        [29.3, 10.6, top(29.3) + 0.06],
      ],
      'zinc:#b4b9ba'
    )
    const edge = (u: number, U: number, d: number) => k.rod(u, top(u), -d, U, top(U), -d, 0.09, metal, 4)
    edge(-over, 29.3, 10.75)
    edge(-over, 24.9, -over)
    edge(29.3, 34.95, 10.6)
    slab(k, -over, 5.25, 12.38, 12.66, 0.06, 11, metal)
    for (let u = 2; u < 29; u += 2.4)
      k.rod(u, top(u) + 0.09, over - 0.4, u, top(u) + 0.09, -10.7, 0.025, metal, 4)
    k.at(11.2, 0, -7.6, 0.2, () => {
      k.box(0, 10.05, 0, 3.4, 1.5, 2.2, '#d4d9d8')
      k.box(0, 10.45, 1.12, 3, 0.5, 0.06, 'glass:#9db0b3')
      k.box(0, 10.45, -1.12, 3, 0.5, 0.06, 'glass:#9db0b3')
      k.box(0, 10.84, 0, 3.6, 0.1, 2.5, metal)
    })

    // Garden room: glass on a brick foot, below a wide metal roof.
    const glazed = (a: Plan, b: Plan, n: number) =>
      wall(a, b, (w, base) => {
        quad(k, -w / 2, w / 2, base, 0.55, 0, brick)
        k.box(0, 0.58, 0.03, w, 0.07, 0.14, frame)
        fill(k, [{ l: -w / 2, r: w / 2, y: 0.6, Y: 2.75 }], {
          frame,
          lights: n,
          bars: [0.86],
          deep: 0,
          tint: 'glass:#73807f',
        })
      })
    glazed([7.8, north], [11.3, 18.2], 5)
    glazed([11.3, 18.2], [-0.4, 18.2], 8)
    wall([-0.4, 18.2], [0, north], (w, base) => {
      const lights = [hole(-1.6, 1.8, 0.9, 1.5)]
      openWall(k, w, base, 3.2, lights, brick)
      fill(k, lights, { frame })
    })
    plane(
      k,
      [
        [12.4, 18.9, 2.85],
        [-0.9, 18.9, 2.85],
        [-0.9, north, 3.75],
        [8.4, north, 3.75],
      ],
      'zinc:#aeb4b5'
    )
    k.tri([12.4, 2.82, -18.9], [8.4, 3.7, -north], [-0.9, 3.7, -north], '#e4e6e2')
    k.tri([12.4, 2.82, -18.9], [-0.9, 3.7, -north], [-0.9, 2.82, -18.9], '#e4e6e2')
    slab(k, 5.75, 18.9, 2.74, 2.9, 13.3, 0.08, metal)
    for (let i = 0; i <= 14; i++)
      k.rod(-0.7 + i * 0.92, 2.9, -18.85, -0.7 + i * 0.64, 3.78, -north, 0.02, metal, 4)
    k.cyl(-0.7, 1.35, -18.7, 0.05, 0.05, 2.9, '#d9dcda', 8)
    k.cyl(11.9, 1.35, -18.7, 0.05, 0.05, 2.9, '#d9dcda', 8)
  })
}
