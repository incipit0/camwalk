import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import type { Hole } from '../regional/homeFronts'
import { davison as edges } from '../regional/millVineryEdges'
import { slatBench } from '../regional/newnhamPlanting'
import { vineryRoadside } from '../regional/vineryRoadside'
import {
  alongEdge,
  box,
  brickStack,
  coat,
  eavesBoard,
  flat,
  groundAt,
  hole,
  inPlan,
  light,
  paintRoofs,
  panel,
  pitched,
  placeOn,
  sheetOf,
  wall,
  type Place,
  type Roof,
} from '../regional/vineryWork'
import type { BuildingDetail } from './types'

// Davison House, on the Brookfields hospital site. Late 20th-century blocks in
// orange brick with dark bands, brown joinery and brown tiles: a low range
// behind the trees on Vinery Road and two-storey blocks round a court.
// https://www.geograph.org.uk/photo/4891935 (26 March 2016, court front)
// https://www.geograph.org.uk/photo/4891937 (26 March 2016, court front and south gable)
// https://www.geograph.org.uk/photo/6626270 (19 September 2020, north side of the court)
// The front of the long block, its bay, canopy and store, the link and the
// south gable follow these three views. Heights come from the Environment
// Agency 1 m LiDAR flown on 11 December 2019. No photograph of the low range or
// of the middle block was found, so their windows and doors only repeat the
// same family.
const brick = coat('gault:#b98757'),
  plinth = coat('brick:#60483e'),
  band = coat('brick:#5b443a')
const tiles = 'concrete:#5a4538',
  crest = '#4f3d32',
  brown = '#6b564a',
  metal = '#6a584d',
  black = '#28231f'
const base = 1.0

// Plan with U towards the east along the south front and V towards the north.
const low = 2.95,
  high = 6.85,
  middle = 6.4,
  slope = 0.452
const common = { cover: tiles, crest }
const long = pitched({
  ...common,
  u: [81.7, 95.86],
  v: [-26.46, 21.8],
  along: 'v',
  eaves: high,
  ridge: high + 7.08 * slope,
  hips: [undefined, 0.4217],
  out: 0.5,
  verge: 0.12,
})
const north = pitched({
  ...common,
  u: [70.5, 88.78],
  v: [6.86, 21.8],
  along: 'u',
  eaves: high,
  ridge: high + 7.47 * 0.4217,
  hips: [0.5],
  out: 0.5,
  verge: 0,
})
const bay = pitched({
  ...common,
  u: [80, 88.78],
  v: [-20.6, -8.2],
  along: 'u',
  eaves: high,
  ridge: high + 6.2 * slope,
  hips: [slope],
  out: 0.5,
  verge: 0,
})
// The ridges of the two hips run on to small upright gables.
const gablets = [
  { roof: bay, u: 84.3, v: -14.4 },
  { roof: north, u: 75.2, v: 14.33 },
]
const lowerSlope = 0.352
const arm = pitched({
  ...common,
  u: [20.56, 36.5],
  v: [0, 9],
  along: 'v',
  eaves: low,
  ridge: low + 8.8 * lowerSlope,
  out: 0.45,
  verge: [0.12, 0],
})
const roofs: Roof[] = [
  long,
  north,
  bay,
  ...gablets.map(
    ({ roof, u, v }): Roof => ({
      ...roof,
      ring: box([u - 0.12, u + 4], [v - 2.6, v + 2.6]),
      planes: roof.planes.slice(0, 2),
    })
  ),
  pitched({
    ...common,
    u: [70.46, 79.05],
    v: [16, 25.68],
    along: 'v',
    eaves: high,
    ridge: 8.65,
    hips: [undefined, 0.42],
    out: 0.5,
  }),
  // Middle block, with the link between the two.
  pitched({
    ...common,
    u: [48.35, 61.95],
    v: [-8.5, 21.13],
    along: 'v',
    eaves: middle,
    ridge: 8.95,
    hips: [0.37, 0.37],
    out: 0.5,
  }),
  pitched({
    ...common,
    u: [60, 73],
    v: [11.4, 15.6],
    along: 'u',
    eaves: middle,
    ridge: 7.3,
    out: 0.4,
    verge: 0,
  }),
  {
    ring: box([61.5, 70.54], [8.75, 11.4]),
    planes: [[0, 0.58, 2.83 - 0.58 * 9.12]],
    cover: 'concrete:#7a4a3f',
  },
  // Low cross-shaped range.
  pitched({
    ...common,
    u: [0, 28.53],
    v: [0, 17.6],
    along: 'u',
    eaves: low,
    ridge: low + 8.8 * lowerSlope,
    hips: [0.38],
    out: 0.45,
    verge: 0,
  }),
  arm,
  pitched({
    ...common,
    u: [19.58, 37.47],
    v: [8.6, 30.3],
    along: 'v',
    eaves: low,
    ridge: low + 8.8 * lowerSlope,
    hips: [undefined, 0.36],
    out: 0.45,
    verge: 0,
  }),
  pitched({
    ...common,
    u: [36, 50],
    v: [2.8, 17.66],
    along: 'u',
    eaves: low,
    ridge: 5.55,
    out: 0.45,
    verge: 0,
  }),
]
const store: Roof = {
  ring: box([79.72, 81.7], [-26.5, -23.0]),
  planes: [[0.55, 0, 2.78 - 0.55 * 80]],
  cover: tiles,
}

const glasses = [
  'glass:#3b4853',
  'glass:#54606a',
  'glass:#2f3a45',
  'glass:#6d7678',
  'glass:#46535f',
  'glass:#7f8786',
]
/** Brown window at X: width, sill and head, with a dark brick panel below on the upper floor. */
type Slot = [x: number, w: number, sill: number, head: number, style?: 'plain' | 'white']
const slots = (xs: number[], w: number, sill: number, head: number): Slot[] => xs.map((x) => [x, w, sill, head])
function slot(k: Kit, [x, w, sill, head, style]: Slot, seed: number) {
  const z = -0.09
  const pale = style === 'white'
  const frame = pale ? '#e4e2da' : brown
  const glass = glasses[Math.abs(Math.floor(x * 5.3 + seed)) % glasses.length]
  if (w > 1.4) {
    const n = Math.round(w / 0.88)
    for (let i = 0; i < n; i++)
      light(k, x + ((i + 0.5) / n - 0.5) * w, [sill, head], w / n, z, {
        frame,
        glass,
        transom: head - sill > 1.5 ? 0.46 : 0,
      })
  } else
    light(k, x, [sill, head], w, z, {
      frame,
      glass,
      transom: style || head - sill < 0.75 ? 0 : (head - sill) * 0.48,
    })
  if (sill > 4.2 && head - sill > 0.75 && !style)
    panel(k, x - w / 2, x + w / 2, sill - 0.38, sill - 0.02, 0.006, plinth)
  k.box(x, sill - 0.02, 0.0, w + 0.04, 0.04, 0.2, pale ? frame : '#3f3129')
}

type Face = {
  p: Vec2
  q: Vec2
  top: number
  windows?: Slot[]
  under?: Roof
  /** Other openings, painted by the caller. */
  holes?: Hole[]
  foot?: number
  bands?: number[]
}
const bands = [2.93, 4.1]
function elevation(k: Kit, place: Place, f: Face, more?: (w: number, foot: number) => void) {
  const { windows = [], holes = [] } = f
  const cut = windows.map(([x, w, sill, head]) => hole(x, w, sill, head, 0.09))
  wall(
    k,
    place,
    f.p,
    f.q,
    {
      paint: (y) => (y < base ? plinth : brick),
      top: f.top,
      under: f.under?.planes,
      base: f.foot,
      holes: [...cut, ...holes],
    },
    (w, foot) => {
      windows.forEach((s, i) => slot(k, s, i))
      // Dark courses, broken by the taller openings.
      for (const y of f.bands ?? (f.top > 5 ? bands : [2.32])) {
        const across = [...cut, ...holes].filter((h) => h.low < y + 0.08 && h.top > y).sort((a, b) => a.x - b.x)
        let from = 0
        for (const h of [...across, undefined]) {
          const to = h ? h.x - h.w / 2 : w
          if (to - from > 0.05) panel(k, from, to, y, y + 0.075, 0.008, band, f.p[0])
          if (h) from = h.x + h.w / 2
        }
      }
      more?.(w, foot)
    }
  )
}
const pipe = (k: Kit, x: number, top: number, foot = 0) =>
  k.box(x, (top + foot) / 2, 0.06, 0.075, top - foot, 0.075, black)

/** Projecting window over a sloping apron clad in brown metal. */
function oriel(
  k: Kit,
  x: number,
  w: number,
  out: number,
  foot: number,
  sill: number,
  head: number,
  cols: number
) {
  const front = glasses[1]
  k.at(x, 0, out, 0, () => {
    for (let i = 0; i < cols; i++) {
      const each = w / cols
      light(k, (i - (cols - 1) / 2) * each, [sill, head], each, -0.05, {
        frame: brown,
        glass: front,
        rows: 1,
        transom: 0.42,
        edge: 0.06,
      })
      k.box((i - (cols - 1) / 2) * each, sill + 0.42, -0.01, each - 0.1, 0.06, 0.06, brown)
    }
  })
  for (const s of [-1, 1])
    k.at(x + (s * w) / 2, 0, out / 2, (s * Math.PI) / 2, () =>
      light(k, 0, [sill, head], out, -0.05, { frame: brown, glass: front, transom: 0.42, edge: 0.06 })
    )
  k.box(x, head + 0.05, out / 2, w + 0.04, 0.12, out + 0.02, brown)
  // Upright band of the apron and the splay back to the wall.
  const knee = foot + (sill - foot) * 0.42,
    r = w / 2 + 0.05,
    z = out + 0.05
  k.box(x, (knee + sill) / 2, z / 2, 2 * r, sill - knee, z, metal)
  const quad = (p: [number, number, number][], tint: string) => {
    k.tri(p[0], p[1], p[2], tint)
    k.tri(p[0], p[2], p[3], tint)
  }
  const inner = 0.12
  quad(
    [
      [x - r, foot, inner],
      [x + r, foot, inner],
      [x + r, knee, z],
      [x - r, knee, z],
    ],
    '#3f342e'
  )
  quad(
    [
      [x - r, foot, 0],
      [x + r, foot, 0],
      [x + r, foot, inner],
      [x - r, foot, inner],
    ],
    '#352b26'
  )
  quad(
    [
      [x - r, foot, 0],
      [x - r, foot, inner],
      [x - r, knee, z],
      [x - r, knee, 0],
    ],
    '#43372f'
  )
  quad(
    [
      [x + r, foot, inner],
      [x + r, foot, 0],
      [x + r, knee, 0],
      [x + r, knee, z],
    ],
    '#43372f'
  )
  // Seams of the cladding.
  const n = Math.max(2, Math.round(w / 0.62))
  for (let i = 1; i < n; i++)
    k.box(x - r + (2 * r * i) / n, (knee + sill) / 2, z + 0.006, 0.02, sill - knee, 0.014, '#5c4d45')
  k.box(x, sill - 0.02, z / 2 + 0.02, 2 * r + 0.03, 0.05, z + 0.03, '#5c4d45')
}
/** Part-glazed double door in a dark frame. */
function glazedDoors(k: Kit, x: number, step: number, w: number, top: number, z: number, frame = brown) {
  const leafTop = step + 2.1
  for (const s of [-1, 1]) {
    light(k, x + (s * w) / 4, [step, leafTop], w / 2, z, { frame, glass: 'glass:#39444c', edge: 0.085 })
    k.box(x + s * 0.12, step + 1.02, z + 0.08, 0.03, 0.4, 0.04, 'metal:#a7a49b')
  }
  if (top - leafTop > 0.2) light(k, x, [leafTop, top], w, z, { frame, glass: 'glass:#46525a', cols: 2 })
}
function louvres(k: Kit, x: number, low: number, top: number, w: number, z = 0.0) {
  k.box(x, (low + top) / 2, z + 0.02, w, top - low, 0.05, brown)
  const n = Math.round((top - low - 0.12) / 0.09)
  for (let i = 0; i < n; i++)
    k.box(x, low + 0.09 + (i * (top - low - 0.14)) / n, z + 0.05, w - 0.12, 0.05, 0.03, '#5b483d', 0.5)
}

const eavesStyle = { board: '#665247', gutter: black, high: 0.2 }
function gutters(k: Kit) {
  const line = (points: Vec2[], y: number, out: number) => {
    for (let i = 1; i < points.length; i++)
      eavesBoard(k, points[i - 1], points[i], y, { ...eavesStyle, soffit: out })
  }
  // The line runs against the clock with the building on its left.
  const e = high - 0.5 * 0.44
  line(
    [
      [70, 6.36],
      [81.2, 6.36],
      [81.2, -7.7],
      [79.5, -7.7],
      [79.5, -21.1],
      [81.2, -21.1],
      [81.2, -26.58],
    ],
    e,
    0.5
  )
  line(
    [
      [96.36, -26.58],
      [96.36, 22.3],
      [79.55, 22.3],
      [79.55, 26.18],
      [69.96, 26.18],
      [69.96, 15.9],
    ],
    e,
    0.5
  )
  line(
    [
      [70, 9.0],
      [70, 6.36],
    ],
    e,
    0.5
  )
  const m = middle - 0.5 * 0.37
  line(
    [
      [47.85, 21.63],
      [47.85, -9.0],
      [62.45, -9.0],
      [62.45, 10.8],
    ],
    m,
    0.5
  )
  line(
    [
      [62.45, 16],
      [62.45, 21.63],
      [47.85, 21.63],
    ],
    m,
    0.5
  )
  line(
    [
      [62.3, 11.0],
      [70.2, 11.0],
    ],
    middle - 0.17,
    0.4
  )
  line(
    [
      [70.2, 16.0],
      [62.3, 16.0],
    ],
    middle - 0.17,
    0.4
  )
  line(
    [
      [61.7, 8.77],
      [70.5, 8.77],
    ],
    2.62,
    0.3
  )
  const l = low - 0.45 * lowerSlope
  line(
    [
      [-0.45, 18.05],
      [-0.45, -0.45],
      [20.1, -0.45],
    ],
    l,
    0.45
  )
  line(
    [
      [36.95, 2.3],
      [48.8, 2.3],
    ],
    l,
    0.45
  )
  line(
    [
      [47.9, 18.1],
      [37.92, 18.1],
      [37.92, 30.75],
      [19.13, 30.75],
      [19.13, 18.05],
      [-0.45, 18.05],
    ],
    l,
    0.45
  )
  line(
    [
      [36.95, -0.1],
      [36.95, 2.4],
    ],
    l,
    0.45
  )
  // Boards on the slopes of the two plain gables.
  const verge = (roof: Roof, u0: number, u1: number, v: number, eaves: number, out: number) => {
    const mid = (u0 + u1) / 2,
      half = (u1 - u0) / 2 + out
    const s = Math.abs(roof.planes[0][0]),
      ridge = eaves + s * (half - out)
    for (const d of [-1, 1])
      k.box(
        mid + (d * half) / 2,
        ridge - (s * half) / 2 - 0.12,
        -v + 0.09,
        Math.hypot(half, s * half),
        0.2,
        0.05,
        '#4b3a31',
        0,
        0,
        -d * Math.atan(s)
      )
  }
  verge(long, 81.7, 95.86, -26.46, high, 0.5)
  verge(arm, 20.56, 36.5, 0, low, 0.45)
}

function longBlock(k: Kit, place: Place) {
  const upper = [4.52, 5.5],
    lower = [1.2, 2.25]
  const both = (xs: number[], w = 0.55): Slot[] => [
    ...slots(xs, w, upper[0], upper[1]),
    ...slots(xs, w, lower[0], lower[1]),
  ]
  // North side of the court.
  elevation(
    k,
    place,
    {
      p: [70.5, 6.86],
      q: [81.7, 6.86],
      top: high,
      windows: [...both([1.2], 1.15), ...both([3.0, 6.6, 8.2, 9.8])],
    },
    () => pipe(k, 5.0, 6.45)
  )
  // Court front as far as the bay, with the smaller oriel.
  const at = 8.5
  elevation(
    k,
    place,
    {
      p: [81.7, 6.86],
      q: [81.7, -8.2],
      top: high,
      windows: [...both([1.0, 2.4, 4.9, 6.4, 10.85, 12.3, 14.3]), [at, 1.3, 0.76, 2.85, 'plain']],
    },
    () => {
      oriel(k, at, 2.0, 0.7, 2.95, 4.4, 6.35, 2)
      pipe(k, 0.3, 6.45)
    }
  )
  // The bay under the red gablet.
  const { u, v } = edges.bay
  elevation(k, place, { p: [u[1], v[1]], q: [u[0], v[1]], top: high })
  const entry = groundAt(place, 79.4, -18.8) + 0.05
  elevation(
    k,
    place,
    {
      p: [u[0], v[1]],
      q: [u[0], v[0]],
      top: high,
      windows: [
        [2.8, 2.65, 0.76, 2.85, 'plain'],
        ...slots([7.4, 8.8, 10.2], 0.66, 5.26, 5.94),
        ...slots([7.35, 8.8], 0.68, 1.6, 2.27),
      ],
      holes: [hole(10.68, 1.65, entry, 2.75, 0.9)],
    },
    () => {
      oriel(k, 2.8, 2.8, 0.42, 2.9, 4.4, 6.4, 3)
      glazedDoors(k, 10.68, entry, 1.6, 2.75, -0.9)
      pipe(k, 4.95, 6.45)
      canopy(k)
    }
  )
  elevation(k, place, { p: [u[0], v[0]], q: [u[1], v[0]], top: high })
  // Set-back end with the second door and the store against it.
  const step = groundAt(place, 81, -21.8) + 0.05
  elevation(
    k,
    place,
    {
      p: [81.7, -20.6],
      q: [81.7, -26.46],
      top: high,
      windows: [[0.75, 1.0, 4.45, 5.5]],
      holes: [hole(1.05, 1.7, step, 2.75, 0.12)],
    },
    () => {
      glazedDoors(k, 1.05, step, 1.66, 2.75, -0.12)
      pipe(k, 5.7, 6.45, 3.4)
    }
  )
  // South gable.
  elevation(
    k,
    place,
    {
      p: [81.7, -26.46],
      q: [95.86, -26.46],
      top: high,
      under: long,
      windows: [
        [2.6, 0.95, 3.55, 5.2, 'plain'],
        ...slots([8.1, 9.7], 0.62, 4.75, 5.75),
        ...slots([7.9, 9.5], 0.66, 1.2, 2.3),
      ],
      holes: [hole(12.2, 1.7, 0, 2.15, 0.1)],
    },
    () => {
      pipe(k, 0.12, 6.4)
      louvres(k, 6.6, 4.5, 7.1, 0.62)
      louvres(k, 2.9, 0.25, 1.75, 1.35)
      for (const s of [-1, 1]) {
        k.box(12.2 + s * 0.42, 1.05, -0.07, 0.8, 2.1, 0.05, brown)
        louvres(k, 12.2 + s * 0.42, 0.3, 0.9, 0.5, -0.05)
      }
      k.box(11.1, 7.45, 0.06, 0.12, 0.16, 0.14, '#d8d6ce')
      for (const x of [0.35, 0.85]) k.box(x, 5.05 + x * 0.1, 0.22, 0.16, 0.14, 0.34, '#e2e0d8')
    }
  )
  // East and north sides face the rest of the hospital.
  const even = (w: number, every: number) => {
    const n = Math.floor((w - 1.6) / every)
    return Array.from(
      { length: n * 2 },
      (_, i) => w / 2 + (Math.floor(i / 2) - (n - 1) / 2) * every + (i % 2 ? 0.55 : -0.55)
    )
  }
  elevation(k, place, { p: [95.86, -26.46], q: [95.86, 21.8], top: high, windows: both(even(48.26, 4.4), 0.6) })
  elevation(k, place, { p: [95.86, 21.8], q: [79.05, 21.8], top: high, windows: both(even(16.8, 4.4), 0.6) })
  elevation(k, place, { p: [79.05, 21.8], q: [79.05, 25.68], top: high })
  elevation(k, place, { p: [79.05, 25.68], q: [70.46, 25.68], top: high, windows: both(even(8.6, 3.4), 0.6) })
  elevation(k, place, { p: [70.46, 25.68], q: [70.5, 15.6], top: high, windows: both(even(10, 4), 0.6) })
  elevation(k, place, { p: [70.5, 9.12], q: [70.5, 6.86], top: high })
  elevation(k, place, { p: [70.5, 11.4], q: [70.5, 9.12], top: high, foot: 2.6, bands: [] })
}

/** Deep brown canopy over both doors, with a sloping underside. */
function canopy(k: Kit) {
  const from = 9.5,
    to = 14.75,
    out = 1.35,
    y = 3.35
  const quad = (p: [number, number, number][], tint: string) => {
    k.tri(p[0], p[1], p[2], tint)
    k.tri(p[0], p[2], p[3], tint)
  }
  // Over the set-back part the box runs back to the wall behind.
  k.box((from + to) / 2, (y + 4.05) / 2, out / 2, to - from, 4.05 - y, out, metal)
  k.box((12.4 + to) / 2, (y + 4.05) / 2, -0.85, to - 12.4, 4.05 - y, 1.7, metal)
  const [l, r, b] = [from + 0.12, to - 0.12, 2.8]
  quad(
    [
      [l, b, out - 0.42],
      [r, b, out - 0.42],
      [to, y, out],
      [from, y, out],
    ],
    '#3f342e'
  )
  quad(
    [
      [l, b, 0],
      [l, b, out - 0.42],
      [from, y, out],
      [from, y, 0],
    ],
    '#43372f'
  )
  quad(
    [
      [r, b, out - 0.42],
      [r, b, -1.7],
      [to, y, -1.7],
      [to, y, out],
    ],
    '#43372f'
  )
  quad(
    [
      [l, b, 0],
      [r, b, 0],
      [r, b, out - 0.42],
      [l, b, out - 0.42],
    ],
    '#2f2723'
  )
  quad(
    [
      [12.4, b, -1.7],
      [r, b, -1.7],
      [r, b, 0],
      [12.4, b, 0],
    ],
    '#2f2723'
  )
  for (let x = from + 0.66; x < to - 0.2; x += 0.66)
    k.box(x, (y + 4.05) / 2, out + 0.006, 0.02, 4.05 - y, 0.014, '#5c4d45')
  k.box((from + to) / 2, 4.07, out / 2, to - from + 0.05, 0.05, out + 0.05, '#6a5a50')
  k.box(to - 0.2, 1.35, 0.55, 0.1, 2.9, 0.1, brown)
}

function binStore(k: Kit, place: Place) {
  const {
    u: [front, back],
    v: [south, north],
    high: top,
  } = edges.store
  const step = groundAt(place, 79.5, -24.7) + 0.03
  elevation(
    k,
    place,
    {
      p: [front, north],
      q: [front, south],
      top,
      bands: [2.32],
      holes: [hole(0.85, 0.9, step, 2.12, 0.07), hole(2.35, 1.5, step, 2.12, 0.07)],
    },
    () => {
      louvres(k, 0.85, step, 2.12, 0.86, -0.08)
      for (const s of [-1, 1]) louvres(k, 2.35 + s * 0.37, step, 2.12, 0.72, -0.08)
      for (const x of [1.42, 3.22]) k.box(x, 2.36, 0.05, 0.2, 0.16, 0.1, '#d9cfa8')
    }
  )
  elevation(k, place, { p: [back, north], q: [front, north], top, under: store, bands: [2.32] })
  elevation(k, place, { p: [front, south], q: [back, south], top, under: store, bands: [2.32] })
  eavesBoard(k, [79.72, -23.0], [79.72, -26.55], 2.62, { ...eavesStyle, high: 0.14, soffit: 0.25 })
}

function middleBlock(k: Kit, place: Place) {
  const upper = [4.3, 5.3],
    lower = [1.2, 2.25]
  const both = (xs: number[], w = 0.6): Slot[] => [
    ...slots(xs, w, upper[0], upper[1]),
    ...slots(xs, w, lower[0], lower[1]),
  ]
  elevation(k, place, {
    p: [48.9, 2.8],
    q: [48.9, -8.5],
    top: middle,
    windows: both([1.3, 2.6, 5.0, 6.3, 8.7, 10.0]),
  })
  elevation(
    k,
    place,
    {
      p: [48.9, -8.5],
      q: [61.72, -8.5],
      top: middle,
      windows: [...both([1.4, 2.7, 10.1, 11.4]), [6.4, 1.5, 0.76, 2.8, 'plain']],
    },
    () => oriel(k, 6.4, 2.2, 0.6, 2.9, 4.2, 5.95, 2)
  )
  elevation(
    k,
    place,
    {
      p: [61.72, -8.5],
      q: [61.72, 9.12],
      top: middle,
      windows: both([1.4, 2.7, 5.4, 6.7, 9.4, 10.7, 13.4, 14.7]),
    },
    () => pipe(k, 0.3, 6.1)
  )
  elevation(k, place, { p: [61.72, 9.12], q: [61.72, 11.4], top: middle, foot: 2.6, bands: [] })
  elevation(k, place, { p: [62.17, 15.6], q: [62.17, 21.13], top: middle, windows: both([2.1, 3.4]) })
  elevation(k, place, {
    p: [62.17, 21.13],
    q: [47.9, 21.13],
    top: middle,
    windows: both([1.5, 2.8, 6.5, 7.8, 11.5, 12.8]),
  })
  elevation(k, place, { p: [47.9, 21.13], q: [47.9, 17.66], top: middle })
  elevation(k, place, { p: [48.88, 17.66], q: [48.88, 2.8], top: middle, foot: 2.6, bands: [] })
  // Link: garden doors below a lean-to roof and white windows above it.
  const sill = groundAt(place, 66, 8.7) + 0.05
  const bay = (x: number): Slot => [x, 1.95, sill, 2.3, 'white']
  elevation(k, place, {
    p: [61.72, 9.12],
    q: [70.5, 9.12],
    top: 2.83,
    windows: [1.55, 4.4, 7.2].map(bay),
    bands: [],
  })
  elevation(k, place, {
    p: [61.72, 11.4],
    q: [70.5, 11.4],
    top: middle,
    foot: 3.6,
    bands: [],
    windows: [1.5, 4.35, 7.2].map((x): Slot => [x, 2.3, 4.5, 5.65, 'white']),
  })
  elevation(k, place, { p: [70.5, 15.6], q: [62.17, 15.6], top: middle, windows: both([1.4, 2.7, 5.4, 6.7]) })
  // Lead at the head of the lean-to and the boiler flue beside the link.
  alongEdge(k, [61.72, 11.4], [70.5, 11.4], (w) => k.box(w / 2, 4.2, 0.08, w, 0.05, 0.2, '#9a9c9b'))
  brickStack(k, 62.6, 14.1, [6.2, 8.35], [0.95, 0.95], brick, [[8.23, 0.12, 0.03]], [])
  k.cyl(62.6, 8.62, -14.1, 0.2, 0.2, 0.55, 'metal:#c3c7c8', 14)
  k.cyl(62.6, 8.95, -14.1, 0.27, 0.27, 0.12, 'metal:#aeb3b5', 14)
}

function lowRange(k: Kit, place: Place) {
  const pair = (centres: number[], w = 0.75): Slot[] =>
    centres.flatMap((x) => slots([x - w / 2 - 0.02, x + w / 2 + 0.02], w, 1.15, 2.24))
  const top = low
  elevation(k, place, { p: [0, 0], q: [20.56, 0], top, windows: pair([2.2, 5.6, 9, 12.4, 15.8, 18.9]) }, () => {
    for (const x of [7.3, 17.4]) pipe(k, x, 2.7)
  })
  // The south arm ends in a broad gable with a door to the path.
  const step = groundAt(place, 28.53, -0.4) + 0.05
  elevation(
    k,
    place,
    {
      p: [20.56, 0],
      q: [36.5, 0],
      top,
      under: arm,
      bands: [2.32, 3.4],
      windows: pair([2.4, 5.1, 10.9, 13.5]),
      holes: [hole(7.97, 1.7, step, 2.24, 0.12)],
    },
    () => {
      glazedDoors(k, 7.97, step, 1.66, 2.24, -0.12)
      louvres(k, 7.97, 4.35, 5.1, 0.9)
      // Small canopy of the same family as the one in the court.
      k.box(7.97, 2.62, 0.5, 2.6, 0.42, 1.0, metal)
      k.box(7.97, 2.38, 0.42, 2.36, 0.1, 0.8, '#3f342e')
      k.box(7.97, 2.84, 0.5, 2.66, 0.04, 1.05, '#6a5a50')
    }
  )
  elevation(k, place, { p: [36.5, 0], q: [36.5, 2.8], top })
  elevation(k, place, { p: [36.5, 2.8], q: [48.9, 2.8], top, windows: pair([2.2, 5.6, 9]) }, () =>
    pipe(k, 11.6, 2.7)
  )
  elevation(k, place, { p: [47.88, 17.66], q: [37.47, 17.66], top, windows: pair([2.4, 5.6, 8.4]) })
  elevation(k, place, { p: [37.47, 17.66], q: [37.47, 30.3], top, windows: pair([2.4, 6.3, 10.2]) })
  elevation(k, place, { p: [37.47, 30.3], q: [19.58, 30.3], top, windows: pair([2.6, 6.8, 11.1, 15.3]) })
  elevation(k, place, { p: [19.58, 30.3], q: [19.58, 17.6], top, windows: pair([2.4, 6.3, 10.2]) })
  elevation(k, place, { p: [19.58, 17.6], q: [0, 17.6], top, windows: pair([2.4, 6, 9.8, 13.4, 17]) })
  elevation(k, place, { p: [0, 17.6], q: [0, 0], top, windows: pair([2.6, 6.8, 10.8, 15]) })
  // Louvred ventilator over the crossing of the ridges.
  const [u, v, y] = [28.53, 8.8, low + 8.8 * lowerSlope]
  k.at(u, 0, -v, 0, () => {
    k.box(0, y + 0.3, 0, 1.15, 0.95, 1.15, brown)
    for (let i = 0; i < 4; i++)
      k.at(0, 0, 0, (i * Math.PI) / 2, () => {
        for (let j = 0; j < 5; j++) k.box(0, y + 0.18 + j * 0.12, 0.59, 1.0, 0.05, 0.06, '#5b483d', 0.5)
      })
    k.cyl(0, y + 0.98, 0, 0.05, 1.0, 0.42, '#4b3a33', 4, 0, Math.PI / 4)
  })
}

function roofWork(k: Kit) {
  for (const { roof, u, v } of gablets) {
    // Red boarding in the small gable over the hip.
    const [front, , hip] = roof.planes
    const foot = hip[0] * u + hip[2]
    const apex = front[1] * v + front[2]
    const half = (apex - foot) / front[1]
    k.at(u, 0, -v, -Math.PI / 2, () => {
      sheetOf(
        k,
        [
          [-half, foot - 0.02],
          [half, foot - 0.02],
          [0, apex],
        ],
        0,
        flat('#c23b33')
      )
      for (const s of [-1, 1])
        k.box(
          (s * half) / 2,
          (foot + apex) / 2 - 0.02,
          0.1,
          Math.hypot(half, apex - foot) + 0.2,
          0.1,
          0.05,
          '#8a7a66',
          0,
          0,
          -s * Math.atan2(apex - foot, half)
        )
      k.box(0, foot - 0.01, 0.05, 2 * half + 0.1, 0.05, 0.14, '#a5a7a5')
    })
  }
  // Roof lights, a cowl and two flues near the south gable.
  const pitch = Math.atan(slope)
  for (const [u, v, w, h, tint] of [
    [86.4, -23.2, 0.9, 1.3, 'glass:#8b9aa4'],
    [86.4, -21.9, 0.9, 1.3, 'glass:#8b9aa4'],
  ] as [number, number, number, number, string][])
    k.at(u, high + (u - 81.7) * slope, -v, 0, () => {
      k.box(0, 0.05, 0, h, 0.1, w, '#55585a', 0, 0, pitch)
      k.box(0, 0.08, 0, h - 0.14, 0.08, w - 0.14, tint, 0, 0, pitch)
    })
  k.box(86.9, 9.42, 20.1, 0.7, 0.3, 1.2, '#b59a66', 0, 0, pitch)
  for (const v of [-19.2, -18.8]) k.cyl(88.3, 10.15, -v, 0.07, 0.07, 0.6, 'metal:#3a3b3c', 8)
  k.rod(88.9, 9.9, 25.4, 88.9, 11.5, 25.4, 0.02, 'metal:#8b8f90', 5)
}

/** Tarmac of the court with its bays, the stands by the oriel and the benches. */
function court(k: Kit) {
  const lay = (u: Vec2, v: Vec2, y: number, tint: string) =>
    k.convexGround(
      box(u, v).map(([x, z]): Vec2 => [x, -z]),
      y,
      tint
    )
  lay([61.9, 81.6], [-34, 6.7], -0.013, 'asphalt:#8d8a86')
  lay([81.6, 96], [-29.6, -26.6], -0.013, 'asphalt:#8d8a86')
  lay([78.2, 79.9], [-26.4, 6.6], -0.009, 'flags:#a39c90')
  for (let i = 0; i < 9; i++) k.box(75.6, 0.004, 5.4 + i * 2.5 - 10.8, 4.6, 0.006, 0.09, 'marking:#d8d5cc')
  for (let i = 0; i < 5; i++) {
    const v = -9.3 - i * 0.85
    for (const d of [-0.32, 0.32]) k.box(78.6 + d, 0.38, -v, 0.045, 0.76, 0.045, 'metal:#a9adae')
    k.box(78.6, 0.76, -v, 0.68, 0.045, 0.045, 'metal:#a9adae')
  }
  for (const u of [84.6, 91.2]) slatBench(k, u, 27.1, 0, 1.7)
  k.box(81.1, 0.42, 27.3, 1.0, 0.78, 0.7, '#d9b51f')
  k.box(81.1, 0.85, 27.3, 1.06, 0.14, 0.76, '#e6c42c')
}

const davison: BuildingDetail = {
  id: 'w134013026',
  name: 'Davison House',
  aliases: ['Brookfields Hospital'],
  view: [2425.6, 672.4, 2433.5, 667.6, 3.4],
  wall: 'stock:#d8a062',
  roof: tiles,
  eaves: high,
  mass(k, b) {
    const place = placeOn(k, b, ...edges.front(b.points))
    inPlan(k, place, () => {
      paintRoofs(k, place, roofs, 0.1)
      paintRoofs(k, place, [store], 0.1)
      gutters(k)
      longBlock(k, place)
      binStore(k, place)
      middleBlock(k, place)
      lowRange(k, place)
      roofWork(k)
      if (place.inStreet) terrain(k, () => court(k))
    })
    // The wall and the trees towards Vinery Road, with the pavement beside them.
    if (place.inStreet) vineryRoadside(k)
    return true
  },
}
export default davison
