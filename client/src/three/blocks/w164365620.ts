import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { aboveCam, chalk, concrete, dark, floor, footOf, lid, red, side } from '../regional/forumFrame'
import { course, courseTop, forumColumns, forumTints, forumWall } from '../regional/hauserCladding'
import type { BuildingDetail } from './types'

// Entrepreneurship Centre, the main range of the Hauser Forum (WilkinsonEyre, 2010).
// https://www.geograph.org.uk/photo/6480940 21 May 2020, north end and square
// https://www.geograph.org.uk/photo/6004320 9 November 2018, north end, plant and west corner
// https://wilkinsoneyre.com/projects/university-of-cambridge-hauser-forum entrance front, about 2010
// Measured: floor, roof and plant levels from the Environment Agency 1 m survey.
// Seen: the entrance bay, window grid and accent panels on the square and the
// north end. Estimated: tints, and the west side beyond its north corner.
const top = 23.06,
  hall = 19.3,
  bays = 34,
  ends: [number, number] = [0.55, 0.55]
const { orange, frame } = forumTints

/** Rails in each module of the entrance glass, counted in courses below its head. */
const rails = [
  [1, 4, 5, 6, 8, 9, 11, 12, 14, 15, 16, 17, 20],
  [1, 3, 4, 5, 7, 8, 9, 10, 11, 12, 13, 14],
  [3, 4, 5, 6, 8, 9, 11, 12, 13, 14, 15],
  [1, 4, 5, 7, 8, 9, 11, 12, 14],
  [1, 2, 4, 6, 8, 9, 11, 12, 13, 14, 15, 16, 19, 20],
]
/** Pale obscured panes as [module, first course, last course]. */
const screens = [
  [0, 5, 6],
  [0, 12, 14],
  [1, 7, 8],
  [2, 6, 8],
  [2, 15, 16],
  [3, 14, 16],
  [4, 4, 6],
  [4, 15, 16],
]

/** Three-storey entrance glass, with the red wall of the lobby behind it. */
function entrance(k: Kit, xs: number[]) {
  const head = courseTop(top, 3),
    l = xs[0],
    r = xs[5],
    w = r - l,
    x = (l + r) / 2,
    size = w / 5,
    h = head - floor,
    mid = (head + floor) / 2,
    depth = 4.6
  // Both slabs stop behind the face of the panels around the glass.
  k.box(x, floor - 0.06, -depth / 2 - 0.02, w, 0.12, depth - 0.04, 'stone:#c9c4ba')
  k.box(x, head + 0.06, -depth / 2 - 0.03, w, 0.12, depth - 0.06, 'matte:#f3f6fb')
  for (const s of [-1, 1]) k.box(x + s * (w / 2 + 0.04), mid, -depth / 2 - 0.08, 0.08, h, depth - 0.16, chalk)
  k.box(x, mid, -depth, w, h, 0.1, red)
  k.box(x, head - 0.9, -depth + 0.07, w, 1.8, 0.06, chalk)
  // Two landings cross the back of the lobby, with a pale door on each floor.
  for (const y of [floor, floor + course * 8, floor + course * 16]) {
    if (y > floor) {
      k.box(x, y - 0.16, -depth + 0.8, w, 0.32, 1.5, chalk)
      k.box(x, y + 1.02, -depth + 1.52, w, 0.05, 0.05, frame)
    }
    k.box(x + 1.7, y + 1.05, -depth + 0.08, 0.95, 2.1, 0.08, 'matte:#cfccc4')
    k.box(x, y + 2.9, -depth + 1.6, w - 1.4, 0.05, 0.12, '!#fff0d2')
  }
  k.box(x, mid, -0.075, w, h, 0.012, 'plateGlass:#9fb3b8')
  for (let i = 0; i <= 5; i++) k.box(xs[i], mid, -0.03, 0.07, h, 0.14, frame)
  k.box(x, head - 0.03, -0.03, w, 0.08, 0.15, frame)
  rails.forEach((levels, i) => {
    for (const n of levels) k.box((xs[i] + xs[i + 1]) / 2, head - n * course, -0.035, size, 0.05, 0.11, frame)
  })
  for (const [i, from, to] of screens)
    k.box(
      (xs[i] + xs[i + 1]) / 2,
      head - ((from + to) / 2) * course,
      -0.09,
      size - 0.05,
      (to - from) * course,
      0.01,
      'glass:#a3b8b4'
    )
  // The revolving door stands half outside the glass, under a flat drum.
  const at = xs[2] - 0.06,
    doorway = 2.62
  k.at(at, floor, 0, 0, () => {
    const radius = 1.02
    k.cyl(0, doorway - 0.1, 0, radius + 0.05, radius + 0.05, 0.24, frame, 20)
    k.cyl(0, 0.02, 0, radius, radius, 0.05, 'metal:#6d7273', 20)
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const turn = (Math.PI / 2) * s + (i - 1.5) * 0.36
        k.at(radius * Math.sin(turn), 0, radius * Math.cos(turn), turn, () => {
          k.box(0, doorway / 2 - 0.1, 0, 0.37, doorway - 0.24, 0.012, 'plateGlass:#9fb3b8')
          if (i % 3 === 0) k.box((i ? 1 : -1) * 0.17, doorway / 2 - 0.1, 0, 0.06, doorway - 0.2, 0.06, frame)
        })
      }
    for (const turn of [0.4, 0.4 + Math.PI / 2])
      k.at(0, 0, 0, turn, () => {
        k.box(0, doorway / 2 - 0.1, 0, 1.86, doorway - 0.3, 0.012, 'plateGlass:#9fb3b8')
        for (const u of [-0.92, 0, 0.92]) k.box(u, doorway / 2 - 0.1, 0, 0.05, doorway - 0.26, 0.05, frame)
        for (const u of [-0.6, 0.6]) k.box(u, 1.05, 0.04, 0.03, 0.9, 0.04, 'metal:#d5d8d7')
      })
  })
  // Pass door in the next module.
  const pass = (xs[3] + xs[4]) / 2 - 0.14
  k.box(pass, floor + doorway / 2, 0, 1.02, doorway, 0.13, 'metal:#8d9293')
  k.box(pass, floor + doorway / 2 - 0.02, 0.05, 0.8, doorway - 0.26, 0.06, 'glass:#5d6b6e')
  k.box(pass - 0.34, floor + 1.05, 0.11, 0.03, 0.7, 0.04, 'metal:#d5d8d7')
}

const vent = (storey: number, column: number) => (storey * 5 + column * 3) % 7 < 3

const model: BuildingDetail = {
  id: 'w164365620',
  name: 'Entrepreneurship Centre',
  aliases: ['Hauser Forum'],
  view: [-1858.2, -563.2, -1875.4, -565.2, 5],
  wall: forumTints.mid[0],
  eaves: 11.3,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 4) return false
    const [se, ne, nw, sw] = site.points
    const foot = (a: Vec2, b: Vec2) => (k.scope === 'building' ? floor - 0.12 : footOf([a, b]))
    aboveCam(k, site, () => {
      // Square front. The glass hall of the south wing hides the two lower
      // floors as far as column 17, so only the top floor is clad there.
      side(k, se, ne, (w) => {
        const xs = forumColumns({ w, bays, ends }),
          base = foot(se, ne)
        forumWall(k, {
          w,
          top,
          base,
          storeys: 3,
          bays,
          ends,
          seed: 407,
          accent: orange,
          // One band beside the entrance is framed on each side, below the top one.
          lines: (storey, column) => storey === (column > 29 ? 1 : 2) || storey === 0,
          spots: [
            [21, 8],
            [23, 17],
            [32, 9],
          ],
          solid: (storey, column) => storey === 2 && column === 18,
          open: (column, row) => (column < 18 ? row >= 8 : column >= 25 && column < 30 && row >= 3),
          transoms: true,
          vent,
        })
        k.box((xs[0] + xs[18]) / 2, (hall + base) / 2, -0.12, xs[18] - xs[0], hall - base + 0.3, 0.2, chalk)
        k.box(
          (xs[25] + xs[30]) / 2,
          (floor + base) / 2 - 0.005,
          -0.1,
          xs[30] - xs[25],
          floor - base - 0.01,
          0.2,
          concrete
        )
        entrance(k, xs.slice(25, 31))
      })
      // North end. The glass turns both corners above the ground floor.
      side(k, ne, nw, (w) =>
        forumWall(k, {
          w,
          top,
          base: foot(ne, nw),
          storeys: 3,
          bays: 10,
          ends,
          seed: 512,
          accent: orange,
          lines: (storey) => storey === 0,
          spots: [
            [6, 9],
            [2, 16],
          ],
          solid: (storey, column) => storey === 2 && column > 7,
          transoms: true,
          vent,
        })
      )
      // West side. A panelled core stands below the roof plant.
      side(k, nw, sw, (w) => {
        const xs = forumColumns({ w, bays, ends }),
          base = foot(nw, sw)
        forumWall(k, {
          w,
          top,
          base,
          storeys: 3,
          bays,
          ends,
          seed: 623,
          accent: orange,
          lines: (storey) => storey === 1,
          spots: [
            [7, 8],
            [15, 17],
            [24, 9],
          ],
          solid: (storey, column) =>
            (column > 4 && column < 9) || column === 21 || (storey === 2 && (column === 0 || column === 22)),
          open: (column, row) => column > 29 && row >= 8,
          transoms: true,
          vent,
        })
        k.box((xs[30] + xs[36]) / 2, (hall + base) / 2, -0.12, xs[36] - xs[30], hall - base + 0.3, 0.2, chalk)
        for (const i of [6, 7]) {
          k.box(xs[i] + 0.7, floor + 1.3, 0.02, 1.3, 2.3, 0.05, dark)
          k.box(xs[i] + 0.7, floor + 1.26, 0.05, 1.16, 2.16, 0.03, 'metal:#7d8284')
        }
      })
      // South end above the hall and the roof terrace.
      side(k, sw, se, (w) => {
        forumWall(k, {
          w,
          top,
          base: hall - 0.2,
          storeys: 1,
          bays: 10,
          ends,
          seed: 734,
          accent: orange,
          lines: (storey) => storey === 0,
          transoms: true,
          vent,
        })
        const base = foot(sw, se)
        k.box(0, (hall + base) / 2, -0.12, w, hall - base, 0.2, chalk)
      })
      lid(k, site.points, top - 0.01, 'matte:#6c6e6e')
      // Louvred plant room, 3 m high, over the west half of the roof.
      side(k, se, ne, () =>
        k.at(8.6, 0, -10.7, 0, () => {
          k.box(0, 24.35, 0, 16, 3.4, 5.6, 'metal:#83888a')
          for (let y = 22.95; y < 26; y += 0.26) k.box(0, y, 0, 16.09, 0.12, 5.69, 'metal:#a3a7a8')
          k.box(0, 26.07, 0, 16.16, 0.08, 5.76, 'metal:#74797b')
        })
      )
    })
    return true
  },
}
export default model
