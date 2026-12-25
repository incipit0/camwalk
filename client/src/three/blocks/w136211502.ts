import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import {
  band,
  bays,
  brick,
  copper,
  flatRoof,
  glassDoor,
  sideSteps,
  steel,
  steelWindow,
  storeys,
  type Row,
} from '../regional/bakerWindows'
import { block, deck, face, grow, onSide, rect, sweep } from '../regional/judgeParts'
import type { P3 } from '../regional/placeParts'
import { bandAt } from '../regional/scroopeFront'
import { yawOf } from '../streetPlan'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// The Baker Building of the Department of Engineering, by J. Murray Easton,
// opened in November 1952. Cambridge 2000 P7201729 (20 July 2002, from Fen
// Causeway) shows the south block, its attic and the long east range. A 2009
// photograph on Wikimedia Commons gives the sign, the lower windows and the
// stone bands. Views of the Mole studio (published 11 March 2008) and of the
// Wilson extension (30 January 2013) show the east front from the car park.
// Geograph 4224675 (2014) shows the entrance drum and the glazed top storey.
// Outlines are mapped. Heights come from the 1 m survey. Bay counts are scaled
// from the photographs. The sides to the inner courts are estimates.
// https://www.cambridge2000.com/cambridge2000/html/2002/P7201729.html
// https://commons.wikimedia.org/wiki/File:Cambridge_university_dept_of_engineering.jpg
// https://www.geograph.org.uk/photo/4224675
const top = 21.45,
  middle = 15.4,
  pale = '#e6e1d3',
  third = [1 / 3, 2 / 3]

/** The six storeys of the main fronts. */
const front = (at: number[], w: number, low = true): Row[] => [
  ...(low ? [{ y: 4.15, h: 1.75, w: w + 0.12, at, posts: [0.25, 0.5, 0.75], rails: [0.72] }] : []),
  { y: 7.5, h: 2.05, w, at, posts: third, rails: [0.76] },
  { y: 10.95, h: 2.05, w, at, posts: third, rails: [0.76] },
  { y: 14.55, h: 1.4, w: w * 0.36, at: at.flatMap((c) => [c - w * 0.27, c + w * 0.27]), rails: [0.72] },
  { y: 18.45, h: 1.5, w: w * 0.92, at, posts: third },
]
/** Plainer storeys to the courts, from the first floor above a neighbour's roof. */
const plain = (w: number, from: number, to: number, pitch = 3.9): Row[] => {
  const at = bays(0.6, w - 0.6, Math.max(1, Math.round((w - 1.2) / pitch)))
  return [1.25, 4.2, 7.6, 11, 14.4, 18.4]
    .filter((y) => y > from && y + 1.8 < to)
    .map((y) => ({ y, h: 1.75, w: Math.min(2.2, w - 1), at, posts: [0.5], rails: [0.72] }))
}
const strings = (k: Kit, x: number, X: number) => {
  sweep(k, x, X, bandAt(17.3, 0.3, 0.08), pale)
  sweep(k, x, X, bandAt(6.35, 0.14, 0.28), pale)
}

/** Corner of the tower above the entrance, which stands forward of it. */
const northEast = (r: Vec2[]): Vec2 => [36.22, r[30][1]]

function eastRange(k: Kit, r: Vec2[], level: number) {
  onSide(k, r[18], r[19], (w) => {
    storeys(k, [0, w], [3.6, top], front(bays(0.8, w - 0.8, 20), 2.05), 3)
    strings(k, 0, w)
    // Open bays for deliveries behind concrete posts
    const a = 3.2,
      b = w - 3.6,
      n = 9,
      deep = -2.4,
      concrete = 'portland:#c4bfb3'
    const floor = (x: number) => k.ground(x, 0.3) - level - 0.01
    rect(k, 0, a, -0.3, 3.6, 0, brick)
    rect(k, b, w, -0.3, 3.6, 0, brick)
    block(k, [0, w], [3.42, 3.72], [0, 0.75], copper, 'flrtu')
    face(
      k,
      [
        [a, 3.42, deep],
        [b, 3.42, deep],
        [b, 3.42, 0],
        [a, 3.42, 0],
      ],
      '#c4beb1'
    )
    rect(k, a, b, -0.3, 3.42, deep, brick)
    k.tri([a, floor(a), 0], [b, floor(b), 0], [b, floor(b), deep], 'asphalt:#b4b0a7')
    k.tri([a, floor(a), 0], [b, floor(b), deep], [a, floor(a), deep], 'asphalt:#b4b0a7')
    for (const [x, s] of [
      [a, 1],
      [b, -1],
    ])
      k.at(x, 0, s > 0 ? 0 : deep, (s * Math.PI) / 2, () => rect(k, 0, -deep, -0.3, 3.42, 0, brick))
    for (let i = 0; i <= n; i++) {
      const x = a + ((b - a) * i) / n
      if (i && i < n) block(k, [x - 0.2, x + 0.2], [-0.3, 3.42], [-0.4, 0], concrete, 'flrb')
      if (i === n) continue
      const c = x + (b - a) / n / 2,
        z = deep + 0.03
      if (i % 3 === 2)
        steelWindow(k, [c - 1.8, c + 1.8], [1.1, 2.9], z, { posts: [0.25, 0.5, 0.75], rails: [0.7] }, i)
      else {
        rect(k, c - 1.7, c + 1.7, 0, 2.8, z, i % 2 ? 'matte:#8b7a5a' : 'matte:#59646a')
        for (const t of [-0.85, 0, 0.85]) rect(k, c + t - 0.02, c + t + 0.02, 0, 2.8, z + 0.012, '#3c4142')
      }
    }
  })
  // The front turns a little beside the tower, then steps back.
  onSide(k, r[19], r[20], (w) => {
    storeys(k, [0, w], [-0.3, top], front(bays(0.5, w - 0.5, 3), 1.6), 11)
    strings(k, 0, w)
  })
  onSide(k, r[20], r[21], (w) => rect(k, 0, w, -0.3, top, 0, brick))
  // The upper floors run on over the entrance to meet the north front.
  onSide(k, r[21], northEast(r), (w) => {
    storeys(k, [0, w], [-0.3, top], front(bays(0.3, w - 1.8, 3), 1.5), 5)
    strings(k, 0, w + 0.1)
  })
}

function northRange(k: Kit, r: Vec2[], level: number) {
  const corner = northEast(r)
  onSide(k, corner, r[31], (w) => {
    const at = bays(0.4, w - 0.4, 13),
      doors = [corner[0] - 24.5, corner[0] - 0.95]
    const rows = front(at, 2.05)
    // The entrance covers the first bays.
    rows[0] = { ...rows[0], at: at.slice(2) }
    const ground = at.slice(2).filter((c) => doors.every((x) => Math.abs(c - x) > 2.1))
    storeys(
      k,
      [0, w],
      [-0.4, top],
      [{ y: 1.3, h: 1.65, w: 2.05, at: ground, posts: third, rails: [0.72] }, ...rows],
      8
    )
    strings(k, 0, w)
    for (const [i, x] of doors.entries()) {
      const y = i ? 1 : 1.2,
        ground = k.ground(x, 1) - level
      glassDoor(k, x, y)
      sideSteps(k, x + 0.95, x - 0.95, x - 3.6, y, ground)
    }
  })
  onSide(k, r[31], r[0], (w) => storeys(k, [0, w], [-0.3, top], plain(w, 11, top), 2))
  // Sides to the court, with the stair that stands out from them
  for (const [i, j, high] of [
    [0, 1, top],
    [4, 5, top],
    [6, 7, top],
  ])
    onSide(k, r[i], r[j], (w) => storeys(k, [0, w], [-0.3, high], plain(w, i === 4 ? 3 : 0, high), i))
  onSide(k, r[5], r[6], (w) => rect(k, 0, w, -0.3, top, 0, brick))
  onSide(k, r[1], r[4], (w) => rect(k, 0, w, 16.4, top, 0, brick))
  onSide(k, r[1], r[2], (w) => rect(k, 0, w, -0.3, 16.4, 0, brick))
  onSide(k, r[3], r[4], (w) => rect(k, 0, w, -0.3, 16.4, 0, brick))
  onSide(k, r[2], r[3], (w) =>
    storeys(
      k,
      [0, w],
      [-0.3, 16.4],
      [{ y: 2.6, h: 12, w: 1.5, at: [w / 2], posts: [0.5], rails: bays(0, 1, 8) }],
      4
    )
  )
  flatRoof(k, r.slice(1, 5), 16.4, 0.15)
  onSide(k, r[4], r[5], () => {
    const y = 1.1
    glassDoor(k, 8, y, 1.4, 2.25, false)
    sideSteps(k, 7.1, 8.9, 11.4, y, k.ground(9, 1) - level, 1.3)
  })
}

function courts(k: Kit, r: Vec2[]) {
  const inner: Vec2 = [r[11][0], r[8][1]]
  onSide(k, r[7], r[8], (w) => storeys(k, [0, w], [-0.3, top], plain(w, 0, top), 6))
  // The middle wing, and the main range over its roof
  onSide(k, r[8], r[9], (w) => storeys(k, [0, w], [-0.3, middle], plain(w, 0, middle), 1))
  onSide(k, r[9], r[10], (w) => storeys(k, [0, w], [-0.3, middle], plain(w, 0, middle), 9))
  onSide(k, r[10], r[11], (w) => storeys(k, [0, w], [-0.3, middle], plain(w, 8, middle), 3))
  onSide(k, r[8], inner, (w) => rect(k, 0, w, middle, top, 0, brick))
  onSide(k, inner, r[11], (w) => storeys(k, [0, w], [middle, top], plain(w, middle, top), 7))
  flatRoof(k, [inner, r[8], r[9], r[10], r[11]], middle, 0.25)
  onSide(k, r[11], r[12], (w) => storeys(k, [0, w], [-0.3, top], plain(w, 8, top), 5))
  onSide(k, r[12], r[13], (w) => rect(k, 0, w, -0.3, top, 0, brick))
}

function southBlock(k: Kit, r: Vec2[]) {
  onSide(k, r[15], r[16], (w) => {
    const at = bays(3.3, w - 0.8, 10)
    storeys(
      k,
      [0, w],
      [-0.4, top],
      [
        { y: 0.3, h: 1.45, w: 2.3, at, posts: third, rails: [0.74] },
        { y: 3.1, h: 2, w: 2.3, at: at.slice(0, 8), posts: third, rails: [0.5, 0.84] },
        {
          y: 6.3,
          h: 13,
          w: 2.36,
          at,
          posts: [0.2, 0.8],
          wide: [0.5],
          rails: bays(0, 1, 8)
            .map((t) => t + 0.0625)
            .slice(0, 7),
        },
      ],
      1
    )
    for (const [y, h] of [
      [2.2, 0.26],
      [5.6, 0.2],
    ])
      sweep(k, 0, w, bandAt(y, h, 0.07), band)
    for (const y of [7.4, 13, 17.6])
      steelWindow(k, [1, 1.9], [y, y + 1.3], 0.012, { posts: [0.5] }, Math.round(y))
    for (const [y, size, text] of [
      [4.5, 3.6, 'CAMBRIDGE UNIVERSITY'],
      [3.95, 5, 'DEPARTMENT OF ENGINEERING'],
    ] as const)
      k.sign(w - 3.6, y, 0.05, size, 0.36, text, 'transparent', '#d5d0c4', 0, {
        font: 'Arial,sans-serif',
        height: 0.74,
        border: false,
        raised: true,
        pixelsPerMetre: 200,
      })
  })
  // The Dyson building stands against most of the east end.
  onSide(k, r[16], r[17], (w) => {
    rect(k, 0, w, -0.4, top, 0, brick)
    for (const y of [2.4, 7.4, 13, 18.4])
      steelWindow(k, [1, 1.9], [y, y + 1.3], 0.012, { posts: [0.5] }, Math.round(y))
    sweep(k, 0, w, bandAt(5.6, 0.2, 0.07), band)
  })
  onSide(k, r[17], r[18], (w) => rect(k, 0, w, -0.4, top, 0, brick))
  onSide(k, r[13], r[14], (w) => storeys(k, [0, w], [-0.4, top], plain(w, 0, top), 4))
  onSide(k, r[14], r[15], (w) => {
    storeys(k, [0, w], [-0.4, top], plain(w, 0, top), 12)
    sweep(k, 0, w, bandAt(5.6, 0.2, 0.07), band)
  })
  // Pale green attic with a curved back, set behind the eaves
  const metal = 'metal:#b6cbb1',
    base = top + 0.24,
    x = 3,
    X = 33.2
  const line: Vec2[] = [
    [-1.4, base],
    [-1.4, 25.7],
    [-2.2, 26],
    [-6, 25.7],
    [-9.4, 24.6],
    [-11.8, 23.1],
    [-12.4, base],
  ]
  line.slice(1).forEach(([z, y], i) => {
    const [w, v] = line[i]
    face(
      k,
      [
        [x, v, w],
        [X, v, w],
        [X, y, z],
        [x, y, z],
      ],
      metal
    )
  })
  for (const [q, s] of [
    [X, 1],
    [x, -1],
  ]) {
    const end = line.map(([z, y]): P3 => [q, y, z])
    face(k, s > 0 ? end : end.reverse(), metal)
    for (let z = -2; z > -12; z -= 0.75) {
      const y = z > -6 ? 25.8 : z > -9.4 ? 25.7 + (z + 6) * 0.32 : 24.6 + (z + 9.4) * 0.62
      k.box(q + s * 0.03, (base + y) / 2, z, 0.06, y - base - 0.1, 0.09, 'metal:#a4b8a0')
    }
  }
  k.at(0, 0, -1.4, 0, () => {
    for (const [i, c] of bays(x + 1.6, X - 6.4, 6).entries()) {
      steelWindow(k, [c - 1.35, c + 1.35], [base + 0.35, 25.2], 0.03, { posts: third, rails: [0.36] }, i * 4)
      rect(k, c - 1.28, c + 1.28, base + 0.42, base + 1.55, 0.05, 'enamel:#a9c6d2')
    }
  })
  // Brick lift house with its own copper roof
  const lift: Vec2[] = [
    [25.5, -13.2],
    [35.4, -13.2],
    [35.4, -17.6],
    [25.5, -17.6],
  ]
  lift.forEach((a, i) => onSide(k, a, lift[(i + 1) % 4], (w) => rect(k, 0, w, base, 24.1, 0, brick)))
  flatRoof(k, lift, 24.1, 0.5, copper, copper)
}

/** Glazed top storeys over the north-east corner, behind a glass balustrade. */
function tower(k: Kit) {
  const base = top + 0.24
  const box = (u: number, U: number, v: number, V: number): Vec2[] => [
    [u, V],
    [U, V],
    [U, v],
    [u, v],
  ]
  const glazed = (ring: Vec2[], y: number, Y: number, pitch: number, tint: string) =>
    ring.forEach((a, i) =>
      onSide(k, a, ring[(i + 1) % 4], (w) => {
        rect(k, 0, w, y, Y, 0, tint)
        const n = Math.max(1, Math.round(w / pitch))
        for (let j = 0; j <= n; j++) rect(k, (w * j) / n - 0.04, (w * j) / n + 0.04, y, Y, 0.03, '#dfe3e2')
        rect(k, 0, w, Y - (Y - y) * 0.32, Y - (Y - y) * 0.32 + 0.07, 0.035, '#dfe3e2')
      })
    )
  const lower = box(24.8, 34.8, -91.2, -75.5),
    upper = box(26.4, 32.4, -88.5, -79.5)
  glazed(lower, base, 25.1, 1.6, 'glass:#8fb0bf')
  flatRoof(k, lower, 25.1, 0.35, '#dfe3e2', '#a9b0b1')
  glazed(upper, 25.34, 27.4, 1.5, 'glass:#a3c0cc')
  flatRoof(k, upper, 27.4, 0.25, '#dfe3e2', '#a9b0b1')
  const plant = box(25.4, 34.6, -75.4, -66.2)
  plant.forEach((a, i) =>
    onSide(k, a, plant[(i + 1) % 4], (w) => rect(k, 0, w, base, 25.2, 0, 'metal:#a7adac'))
  )
  deck(k, plant, 25.2, 'metal:#959b9b')
  onSide(k, [36.1, -82], [36.1, -92.8], (w) => rect(k, 0, w, base, base + 0.95, 0, 'glass:#b9d0d6'))
  onSide(k, [36.1, -92.8], [24.6, -92.8], (w) => rect(k, 0, w, base, base + 0.95, 0, 'glass:#b9d0d6'))
}

/** Rounded entrance at the end of the lane: glass below a deep pale fascia. */
function entrance(k: Kit, r: Vec2[]) {
  const high = 4.1,
    curve = r.slice(22, 29)
  onSide(k, r[28], r[29], (w) => {
    storeys(k, [0, w], [-0.3, high], [{ y: 1.45, h: 1.4, w: 2.6, at: [w / 2], posts: third, rails: [0.7] }], 6)
  })
  onSide(k, r[29], r[30], (w) => rect(k, 0, w, -0.3, high, 0, brick))
  curve.slice(1).forEach((b, i) =>
    onSide(k, curve[i], b, (w) => {
      rect(k, 0, w, -0.2, 2.75, 0, 'glass:#5d7078')
      for (const x of [0, w]) rect(k, x - 0.035, x + 0.035, -0.2, 2.75, 0.03, '#d5d8d5')
      rect(k, 0, w, 2.1, 2.17, 0.035, '#d5d8d5')
      if (i === 3) rect(k, 0.12, w - 0.12, 0, 2.05, 0.02, 'glass:#2b3338')
    })
  )
  const wide = grow([...curve, [35.1, -94.88], [35.1, -91.51]], 0.35)
  wide.forEach((b, i) => onSide(k, wide.at(i - 1)!, b, (w) => rect(k, 0, w, 2.7, 4, 0, 'metal:#c3c8c8')))
  deck(k, wide, 4, 'metal:#a9afaf')
  const under = ([u, v]: Vec2): P3 => [u, 2.7, v]
  wide.slice(2).forEach((b, i) => k.tri(under(wide[0]), under(b), under(wide[i + 1]), '#d9d8d0'))
  deck(k, r.slice(21, 31), high, 'matte:#8d8e8a')
  k.cyl(36.3, 4.6, -93.1, 1.45, 1.45, 1, 'glass:#8ba4ad', 16)
  k.cyl(36.3, 5.14, -93.1, 1.65, 1.65, 0.12, 'metal:#c3c8c8', 16)
}
const model: BuildingDetail = {
  id: 'w136211502',
  name: 'Baker Building',
  view: [247, 606.5, 224, 617, 8],
  wall: brick,
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 32 || !near(p[15], 209.2, 716.6)) return false
    const yaw = yawOf(p[15], p[16]),
      level = foundationLevel(site),
      c = Math.cos(yaw),
      s = Math.sin(yaw)
    // X runs east along the south front and +Z faces Fen Causeway.
    const r = p.map(([x, z]): Vec2 => {
      const u = x - p[15][0],
        v = z - p[15][1]
      return [u * c - v * s, u * s + v * c]
    })
    k.at(p[15][0], 0, p[15][1], yaw, () => {
      eastRange(k, r, level)
      northRange(k, r, level)
      courts(k, r)
      southBlock(k, r)
      tower(k)
      entrance(k, r)
      flatRoof(
        k,
        [
          r[0],
          r[1],
          r[4],
          r[5],
          r[6],
          r[7],
          r[8],
          [r[11][0], r[8][1]],
          ...r.slice(11, 22),
          northEast(r),
          r[31],
        ],
        top
      )
    })
    return true
  },
}
export default model
