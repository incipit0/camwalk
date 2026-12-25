import type { Kit } from '../kit'
import { band, casement, lining, panel, pierced, wall, type Hole } from '../regional/libraryParts'
import { sheet, type P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Flats over the community centre, with its public entrance on Hazell Street.
// Plan, section and views of September 2023:
//   https://www.rocktownsend.co.uk/community-projects/mill-road-community-centre-cambridge
// Openings follow the ground plan and the section. Heights are scaled from the
// section, to about 0.5 m. The upper windows on the street are partly estimated.
const buff = 'stock:#f6e8c6',
  brown = 'stock:#d6c1a2',
  cap = 'metal:#aeb2b1',
  frame = 'metal:#d2d3cf',
  rail = 'metal:#c0c3c1'
const low = 10.7, // Parapets of the west and east parts
  high = 11.5,
  course = 3.4,
  split = 8.1 // Length of the east part

/** Wall with a browner ground storey of recessed courses. */
function brickwork(k: Kit, [l, r]: [number, number], top: number, holes: Hole[], foot = -0.35) {
  pierced(k, [l, r], [foot, course], holes, brown)
  pierced(k, [l, r], [course, top], holes, buff)
  for (let y = 0.45; y < course; y += 0.6) {
    let from = l
    for (const [a, b, s, t] of [...holes].sort((p, q) => p[0] - q[0]))
      if (s < y && t > y) {
        if (a > from + 0.02) k.box((from + a) / 2, y, 0.002, a - from, 0.03, 0.012, 'matte:#8b7a64')
        from = b
      }
    if (r > from + 0.02) k.box((from + r) / 2, y, 0.002, r - from, 0.03, 0.012, 'matte:#8b7a64')
  }
  band(k, l, r, top - 0.02, top + 0.08, 0.05, cap)
}
/** Tall window with a fixed lower pane, 0.1 m behind the brick. */
function tall(k: Kit, hole: Hole, lights = 1) {
  lining(k, hole, 0, -0.1, buff)
  casement(k, hole, { frame, back: -0.1, lights, rail: 0.7, glass: 'glass:#55636b' })
}
/** Bar balustrade facing +Z. */
function bars(k: Kit, l: number, r: number, y: number, z: number) {
  const n = Math.max(1, Math.round((r - l) / 0.14))
  for (const h of [0.06, 1.1]) k.box((l + r) / 2, y + h, z, r - l, 0.05, 0.04, rail)
  for (let i = 0; i <= n; i++) k.box(l + ((r - l) * i) / n, y + 0.58, z, 0.016, 1.04, 0.016, rail)
}
const pipe = (k: Kit, x: number, top: number) => {
  k.box(x, top / 2 - 0.3, 0.07, 0.09, top - 0.5, 0.09, rail)
  k.box(x, top - 0.5, 0.09, 0.24, 0.26, 0.16, rail)
}

function south(k: Kit, w: number) {
  const n = w / 2,
    at = (x: number) => x - n
  const windows = [3.7, 6.75].flatMap((s): Hole[] => [
    [at(3.1), at(4.2), s, s + 2],
    [at(8.6), at(9.4), s, s + 2],
  ])
  const recesses = [3.55, 6.6].map((s): Hole => [at(5.4), at(7.5), s, s + 2.4])
  const lobby: Hole = [at(10.7), at(11.9), 0, 2.3]
  brickwork(k, [-n, n], low, [...windows, ...recesses, lobby])
  for (const hole of windows) tall(k, hole)
  for (const [l, r, s, t] of recesses) {
    lining(k, [l, r, s, t], 0, -1.3, 'stock:#e6d6b2')
    casement(k, [l, r, s + 0.05, t], { frame, back: -1.3, lights: 3 })
    bars(k, l, r, s, -0.05)
  }
  casement(k, lobby, { frame, back: -0.06, lights: 1, rail: 1.95 })
  // Two louvred panels beside the taller part
  for (const s of [3.9, 6.95]) {
    k.box(at(12.05), s + 0.9, 0.01, 0.95, 1.8, 0.04, 'stock:#c9b294')
    for (let i = 0; i < 8; i++) k.box(at(12.05), s + 0.15 + i * 0.21, 0.03, 0.9, 0.03, 0.03, 'matte:#8b7a64')
  }
  pipe(k, at(0.35), low)
}

/** Taller part, with a balcony at each upper floor. */
function southEast(k: Kit, w: number) {
  const n = w / 2,
    at = (x: number) => x - n
  const windows = [3.95, 7].map((s): Hole => [at(2.5), at(3.75), s, s + 1.8])
  const doors = [3.6, 6.65].map((s): Hole => [at(4.7), at(7.2), s, s + 2.3])
  const entry: Hole = [at(2.5), at(3.9), 0, 2.75]
  brickwork(k, [-n, n], high, [...windows, ...doors, entry])
  for (const hole of windows) tall(k, hole)
  lining(k, entry, 0, -0.12, brown)
  casement(k, entry, { frame, back: -0.12, lights: 2, rail: 2.05 })
  for (const hole of doors) {
    const [l, r, s] = hole
    lining(k, hole, 0, -0.1, buff)
    casement(k, hole, { frame, back: -0.1, lights: 2, glass: 'glass:#8b9793' })
    k.box((l + r) / 2, s - 0.16, 0.7, r - l + 0.5, 0.28, 1.4, rail)
    bars(k, l - 0.22, r + 0.22, s, 1.36)
    for (const x of [l - 0.22, r + 0.22]) k.at(x, 0, 0.7, Math.PI / 2, () => bars(k, -0.66, 0.66, s, 0))
  }
  k.cyl(at(5.9), 2.35, 0.05, 0.16, 0.16, 0.1, '#e9ebe6', 12, Math.PI / 2)
  pipe(k, at(7.75), high)
}

/** Street side. The distances run from its west end, on the right. */
function north(k: Kit, w: number) {
  const n = w / 2,
    at = (d: number): number => n - d
  const hole = (d: number, D: number, s: number, t: number): Hole => [at(D), at(d), s, t]
  const lobby = hole(0.35, 7, 0, 2.75),
    meeting = hole(7.55, 11.35, 0.5, 2.75),
    flats = hole(14.8, 16.5, 0, 2.6)
  const upper = [3.7, 6.75].flatMap((s) =>
    [1.5, 2.9, 5.4, 6.8, 9.3, 10.7].map((d) => hole(d, d + 0.9, s, s + 1.9))
  )
  const east = [3.95, 7].flatMap((s) => [15.2, 16.6].map((d) => hole(d, d + 0.9, s, s + 1.9)))
  const seam = at(w - split)
  brickwork(k, [seam, n], low, [lobby, meeting, ...upper])
  brickwork(k, [-n, seam], high, [flats, ...east])
  for (const o of [...upper, ...east]) tall(k, o)

  // A glazed corner turns in to the public doors, 2 m behind the street.
  const pane = (a: [number, number], b: [number, number], lights: number) => {
    const [x, z] = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
    k.at(x, 0, z, Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
      const half = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2
      casement(k, [-half, half, 0, 2.75], { frame: 'metal:#aeb1ae', lights, rail: 2.2 })
    })
  }
  pane([at(2.85), -0.12], [at(0.35), -0.12], 3)
  pane([at(4.8), -2], [at(2.85), -0.12], 3)
  pane([at(7), -2], [at(4.8), -2], 2)
  k.at(at(7), 0, -1, Math.PI / 2, () => panel(k, -1, 1, 0, 2.75, brown))
  sheet(
    k,
    [
      [at(7), 2.74, -2.05],
      [at(0.35), 2.74, -2.05],
      [at(0.35), 2.74, 0],
      [at(7), 2.74, 0],
    ],
    '#dcd9d0'
  )
  sheet(
    k,
    [
      [at(7), 0.03, 0],
      [at(0.35), 0.03, 0],
      [at(0.35), 0.03, -2.05],
      [at(7), 0.03, -2.05],
    ],
    'herringbone:#dbe3e2'
  )
  k.sign(at(3.9), 3.1, 0.02, 5, 0.27, 'MILL ROAD COMMUNITY CENTRE', 'transparent', '#c6cac8', 0, {
    font: 'Arial,sans-serif',
    weight: 600,
    height: 0.92,
    border: false,
  })
  lining(k, meeting, 0, -0.12, brown)
  casement(k, meeting, { frame: 'metal:#aeb1ae', back: -0.12, lights: 4, rail: 1.75 })
  lining(k, flats, 0, -1.2, brown)
  casement(k, flats, { frame: 'metal:#7c8183', back: -1.2, lights: 2, rail: 2.05 })
  pipe(k, at(12.6), low)
  pipe(k, at(w - 0.3), high)
}

const model: BuildingDetail = {
  id: 'w1005422080',
  name: 'Mill Road Community Centre, Hazell Street entrance and flats',
  partOf: 'w1005422081',
  view: [1571.5, 485.3, 1570.5, 494.4, 4.5],
  wall: buff,
  eaves: low,
  roofRise: 0,
  mass(k, { points }) {
    if (points.length !== 6) return false
    const [, step, southEastEnd, northEast, northWest, southWest] = points
    const inner = points[0]
    wall(k, southWest, inner, (w) => south(k, w))
    wall(k, step, southEastEnd, (w) => southEast(k, w))
    wall(k, northEast, northWest, (w) => north(k, w))
    wall(k, inner, step, (w) => brickwork(k, [-w / 2, w / 2], high, []))
    wall(k, northWest, southWest, (w) => {
      const n = w / 2,
        slots = [3.7, 6.75].map((s): Hole => [n - 1.5, n - 0.8, s, s + 2])
      brickwork(k, [-n, n], low, slots)
      for (const slot of slots) tall(k, slot)
    })
    wall(k, southEastEnd, northEast, (w) => {
      const n = w / 2,
        slot: Hole[] = [3.95, 7].map((s) => [-0.4, 0.4, s, s + 1.9])
      brickwork(k, [-n, n], high, slot)
      for (const o of slot) tall(k, o)
      // Louvred stores
      for (const [x, wide] of [
        [n - 2.7, 1.15],
        [n - 5.5, 1.05],
      ]) {
        k.box(x, 1.12, 0.01, wide, 2.24, 0.05, 'metal:#5d6264')
        for (let j = 0; j < 9; j++)
          k.box(x, 0.25 + j * 0.225, 0.04, wide - 0.16, 0.05, 0.04, 'metal:#7c8183', 0.5)
      }
    })
    // Flat roofs behind the parapets, and the step between them
    const along = (d: number, back: number, y: number): P3 => {
      const u = [(northWest[0] - northEast[0]) / 20.92, (northWest[1] - northEast[1]) / 20.92]
      return [northEast[0] + u[0] * d - u[1] * back, y, northEast[1] + u[1] * d + u[0] * back]
    }
    const flat = (ring: P3[], finish = '#8b8d89') => sheet(k, ring, finish)
    flat([
      along(split, 0, low - 0.3),
      along(20.92, 0, low - 0.3),
      along(20.92, -6.9, low - 0.3),
      along(split, -6.9, low - 0.3),
    ])
    flat([
      along(0, 0, high - 0.3),
      along(split, 0, high - 0.3),
      along(split, -8.6, high - 0.3),
      along(0, -8.6, high - 0.3),
    ])
    const [p, q] = [along(split, 0, 0), along(split, -6.9, 0)]
    wall(k, [p[0], p[2]], [q[0], q[2]], (w) => {
      panel(k, -w / 2, w / 2, low - 0.3, high, buff)
      band(k, -w / 2, w / 2, high - 0.02, high + 0.08, 0.05, cap)
    })
    return true
  },
}
export default model
