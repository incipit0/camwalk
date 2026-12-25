import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import { terrain, type Kit } from '../kit'
import { bush } from '../regional/castleEndGround'
import { coat, flat, sheet, type Coat, type Point } from '../regional/homeFinish'
import { casement, paintWall, type Hole } from '../regional/homeFronts'
import { planters } from '../regional/lichfieldPlan'
import { along, cover, strip } from '../regional/wallFrame'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// The Dumpling Tree, 59 Perne Road, opened in 1959 as the Weathervane.
// X runs north along the front from the south-east corner of the outline,
// +Z faces Perne Road and is negative inside. The outline includes a strip
// of forecourt. The walls below follow the 2022 surface, and the openings
// are scaled from the only photograph found.
// https://www.pubsgalore.co.uk/pubs/2651/ (south and east fronts, November 2019)
// https://camra.org.uk/pubs/dumpling-tree-cambridge-131218
// https://www.geograph.org.uk/photo/8204365 (car park, September 2021)
const brick = coat('brick:#7f5c4c')
const render = coat('render:#e9e5d8')
const cream = '#e6e2d5'
const plinth = '#26282a',
  post = '#34383c',
  grey = '#4b5157',
  white = '#eeeeea'
const deck = ['#7d7265', '#71675b', '#857a6b']
const tile = coat('concrete:#47423f')
const felt = [flat('#62665f'), flat('#6a6d68')]

const south = 5.85,
  north = 20.95,
  front = -2.7,
  back = -10.9,
  crest = -6.35
// Eaves in front and at the back, and the ridge.
const [high, low, top] = [5.9, 5.2, 7.9]

type Wall = {
  a: Vec2
  b: Vec2
  roof: Vec2[]
  paint: Coat
  holes?: Hole[]
  base?: number
}

const hole = (x: number, w: number, bottom: number, head: number, lights: number): Hole => ({
  kind: 'window',
  x,
  w,
  low: bottom,
  top: head,
  deep: 0.09,
  lights,
})

function planter(k: Kit, x: number, z: number, w: number, yaw: number, seed: number) {
  k.at(x, 0, z, yaw, () => {
    for (let i = 0; i < 4; i++) {
      const tint = deck[(i + seed) % 3]
      for (const s of [-1, 1]) k.box(0, 0.1 + i * 0.19, s * 0.27, w, 0.178, 0.06, tint)
      for (const s of [-1, 1]) k.box(s * (w / 2 - 0.03), 0.1 + i * 0.19, 0, 0.06, 0.178, 0.54, tint)
    }
    for (const s of [-1, 1]) k.box(s * (w / 2 - 0.05), 0.4, 0.31, 0.09, 0.8, 0.04, deck[1])
    k.box(0, 0.68, 0, w - 0.1, 0.06, 0.5, '#40362c')
    const n = Math.round(w / 0.5)
    for (let i = 0; i < n; i++)
      k.at(0, 0.66, 0, 0, () =>
        bush(k, ((i + 0.5) / n - 0.5) * (w - 0.2), 0, 0.24, 0.3 + 0.05 * (i % 3), seed * 9 + i, [
          '#66804a',
          '#577141',
          i % 2 ? '#c97b8b' : '#7a8f52',
        ])
      )
  })
}

// A basket on a bracket at the top of a post.
function basket(k: Kit, x: number, seed: number) {
  k.box(x, 2.16, 0.18, 0.03, 0.03, 0.36, plinth)
  for (const s of [-1, 1]) k.rod(x, 2.15, 0.32, x + s * 0.17, 1.82, 0.32, 0.008, plinth, 4)
  k.cyl(x, 1.7, 0.32, 0.2, 0.07, 0.24, '#5d4a35', 10)
  k.at(x, 1.66, 0.32, 0, () =>
    bush(k, 0, 0, 0.27, 0.36, seed, ['#5e7844', '#6b8449', seed % 2 ? '#c4567a' : '#d9b24a'])
  )
}

function lantern(k: Kit, x: number, z: number) {
  k.cyl(x, 0.3, z, 0.06, 0.09, 0.6, plinth, 10)
  k.cyl(x, 1.55, z, 0.035, 0.045, 2, plinth, 8)
  k.cyl(x, 2.62, z, 0.05, 0.03, 0.14, plinth, 8)
  k.cyl(x, 2.86, z, 0.17, 0.11, 0.36, '#cfd2c4', 6)
  k.cyl(x, 3.1, z, 0.05, 0.21, 0.14, plinth, 6)
  k.ball(x, 3.2, z, 0.035, 0.05, 0.035, plinth)
  for (let i = 0; i < 6; i++) {
    const [s, c] = [Math.sin((i * Math.PI) / 3), Math.cos((i * Math.PI) / 3)]
    k.rod(x + 0.11 * s, 2.68, z + 0.11 * c, x + 0.17 * s, 3.04, z + 0.17 * c, 0.01, plinth, 4)
  }
}

// White panels between dark posts under a deep fascia, with the timber rail
// of a roof deck above it.
function panelled(k: Kit, w: number, posts: number[], dark: [from: number, to: number], panes: number[] = []) {
  k.box(w / 2, 0.13, 0.02, w, 0.3, 0.05, plinth)
  for (const x of posts) k.box(x, 1.32, 0.04, 0.11, 2.1, 0.08, post)
  const [from, to] = dark
  k.box((from + to) / 2, 1.3, 0.03, to - from, 2.12, 0.05, grey)
  k.box((from + to) / 2, 1.18, 0.065, Math.min(0.86, to - from - 0.16), 1.9, 0.03, post)
  k.box((from + to) / 2, 1.62, 0.085, Math.min(0.5, to - from - 0.4), 0.8, 0.012, 'glass:#4a5256')
  for (const x of panes) {
    k.box(x, 1.72, 0.03, 0.56, 0.72, 0.05, white)
    sheet(k, x - 0.23, x + 0.23, 1.41, 2.03, 0.058, 'glass:#46505a')
  }
  k.box(w / 2, 2.6, 0.06, w + 0.12, 0.5, 0.12, grey)
  k.box(w / 2, 2.87, 0.05, w + 0.16, 0.05, 0.18, post)
  // Deck rail
  for (let i = 0; i < 3; i++) k.box(w / 2, 2.98 + i * 0.13, -0.1, w - 0.1, 0.118, 0.025, deck[i])
  const n = Math.round(w / 1.7)
  for (let i = 0; i <= n; i++) k.box(0.06 + (i * (w - 0.12)) / n, 3.13, -0.07, 0.08, 0.58, 0.07, '#5d5145')
}

// The projecting bar front on its row of posts.
function barFront(k: Kit) {
  const [from, to, face, out] = [6.8, 20.05, front - 0.02, -1.95]
  const mid = (from + to) / 2,
    long = to - from
  k.box(mid, 3.0, (front + out) / 2, long, 0.7, out - front, grey)
  k.box(mid, 3.37, (front + out) / 2, long + 0.06, 0.05, out - front + 0.06, post)
  k.box(mid, 2.68, out + 0.012, long, 0.05, 0.03, post)
  // White boards on the soffit show between the posts.
  k.box(mid, 2.64, (front + out) / 2, long - 0.1, 0.02, out - front - 0.1, '#d8d6cc')
  k.box(mid, 0.6, face + 0.12, long - 0.1, 0.56, 0.24, grey)
  k.box(mid, 0.17, face + 0.06, long - 0.1, 0.36, 0.12, plinth)
  k.box(mid, 0.9, face + 0.16, long - 0.1, 0.06, 0.32, post)
  const bays = 3,
    pitch = long / bays
  for (let i = 0; i < bays; i++) {
    const x = from + (i + 0.5) * pitch
    k.at(x, 0, face + 0.08, 0, () => casement(k, 0, 0.93, pitch - 0.62, 1.68, 0, 3, 'plain', white, i * 3 + 1))
  }
  for (let i = 0; i <= bays; i++) {
    const x = Math.min(to - 0.07, Math.max(from + 0.07, from + i * pitch))
    k.box(x, 1.34, face + 0.1, i % bays ? 0.62 : 0.32, 2.62, 0.2, grey)
    k.box(x, 1.33, out - 0.09, 0.13, 2.64, 0.13, post)
  }
}

// Satellite dish on a short arm.
function dish(k: Kit, y: number) {
  k.rod(north, y, front - 0.35, north + 0.3, y + 0.05, front - 0.1, 0.02, '#85898a', 6)
  k.cyl(north + 0.34, y + 0.1, front - 0.02, 0.3, 0.24, 0.05, '#83878a', 14, 1.35, -0.5, 0)
}

function paint(k: Kit, site: Feature) {
  const inStreet = k.scope !== 'building'
  const level = foundationLevel(site)
  const depth = inStreet
    ? Math.min(
        ...site.points.map(
          (a, i) => wallProfile(a, site.points[(i + 1) % site.points.length], level, -0.12).base
        )
      )
    : -0.12
  const wall = ({ a, b, roof, paint: coat, holes = [], base = depth }: Wall) =>
    along(k, a, b, (w) => {
      paintWall(k, { w, base, tops: roof, holes, paint: () => coat, phase: a[0] + a[1] })
      holes.forEach((o, i) => {
        casement(k, o.x, o.low, o.w, o.top - o.low, -o.deep, o.lights, 'mixed', white, i + Math.round(a[0]))
        k.box(o.x, o.low - 0.03, 0, o.w + 0.1, 0.06, 0.18, '#dad8ce')
      })
    })
  const level2 = (h: number, w: number): Vec2[] => [
    [0, h],
    [w, h],
  ]

  // Two-storey range. The front slope is a little shorter than the back one.
  const long = north - south,
    deep = front - back
  const ridge = crest - back
  wall({
    a: [south, front],
    b: [north, front],
    roof: level2(high, long),
    paint: brick,
    holes: [hole(2.9, 3.5, 4.3, 5.5, 4), hole(7.05, 2.8, 4.3, 5.5, 3), hole(11.05, 2.9, 4.3, 5.5, 2)],
  })
  wall({
    a: [south, back],
    b: [south, front],
    roof: [
      [0, low],
      [ridge, top],
      [deep, high],
    ],
    paint: brick,
    holes: [hole(5.35, 0.95, 4.35, 5.4, 1)],
  })
  wall({
    a: [north, front],
    b: [north, back],
    roof: [
      [0, high],
      [deep - ridge, top],
      [deep, low],
    ],
    paint: brick,
  })
  wall({
    a: [north, back],
    b: [south, back],
    roof: level2(low, long),
    paint: brick,
    holes: [2.4, 6.4, 11.6].map((x) => hole(x, 1.5, 3.95, 4.95, 2)),
  })
  // Rendered panel round the first window.
  const panel = 4.9
  for (const [x, y, w, h] of [
    [0.575, 4.62, 1.15, 2.5],
    [panel - 0.125, 4.62, 0.25, 2.5],
    [2.9, 3.83, 3.5, 0.94],
    [2.9, 5.685, 3.5, 0.37],
  ])
    k.at(south, 0, front, 0, () => {
      const [l, r] = [x - w / 2, x + w / 2]
      k.box(x, y, 0.012, w, h, 0.03, cream)
      if (l < 0.01) k.box(-0.012, y, -0.02, 0.03, h, 0.06, cream)
      if (r > panel - 0.01) k.box(r, y, 0.014, 0.03, h, 0.034, white)
    })
  // Tiles, barge boards and gutters.
  const over = 0.32,
    end = 0.2
  const rise = (z: number): number =>
    z > crest
      ? top - ((z - crest) * (top - high)) / (front - crest)
      : top - ((crest - z) * (top - low)) / (crest - back)
  const [l, r] = [south - end, north + end]
  for (const eave of [front + over, back - over]) {
    const near: Point = [l, rise(eave) + 0.06, eave],
      far: Point = [r, rise(eave) + 0.06, eave]
    const crown = (x: number): Point => [x, top + 0.06, crest]
    cover(k, [near, far, crown(r), crown(l)], tile)
    for (const x of [l, r]) {
      strip(k, [x, rise(eave) - 0.05, eave], [x, top - 0.05, crest], 0.21, 0.045, white)
      strip(k, [x, rise(eave) + 0.07, eave], [x, top + 0.07, crest], 0.05, 0.09, '#3f3b39')
    }
    // Soffit, fascia and gutter
    const wallLine = eave > crest ? front : back
    k.box((l + r) / 2, rise(eave) - 0.06, (eave + wallLine) / 2, r - l, 0.03, over, white)
    k.box((l + r) / 2, rise(eave) - 0.02, eave - Math.sign(eave - crest) * 0.02, r - l, 0.16, 0.03, white)
    k.box((l + r) / 2, rise(eave) + 0.02, eave + Math.sign(eave - crest) * 0.05, r - l, 0.09, 0.1, '#e2e2dc')
  }
  k.rod(l, top + 0.09, crest, r, top + 0.09, crest, 0.11, '#46413e', 6)
  // Chimney on the back slope
  k.box(16, 7.75, -10.1, 0.72, 3.9, 0.72, brick.tint)
  k.box(16, 9.66, -10.1, 0.84, 0.12, 0.84, '#75655a')
  for (const s of [-1, 1]) k.cyl(16 + s * 0.17, 9.84, -10.1, 0.11, 0.13, 0.32, '#9a5b41', 8)
  dish(k, 5.35)
  dish(k, 4.55)
  k.cyl(north - 0.14, (high - 0.3 + depth) / 2, front + 0.07, 0.04, 0.04, high - 0.3 - depth, '#d8d8d2', 7)

  // Flat-roofed parts. The wall on the south side of the deck carries the
  // same panels as the front.
  type Part = { ring: Vec2[]; h: number; paint: Coat; holes?: Record<number, Hole[]> }
  const parts: Part[] = [
    {
      ring: [
        [0.6, -9.6],
        [0.6, -2.6],
        [south, -2.6],
        [south, -9.6],
      ],
      h: 2.8,
      paint: render,
    },
    {
      ring: [
        [north, front],
        [25.6, front],
        [25.6, -8.6],
        [north, -8.6],
      ],
      h: 2.9,
      paint: render,
      holes: { 0: [hole(2.3, 1.5, 1, 2.1, 2)] },
    },
    {
      ring: [
        [1.6, -15.6],
        [1.6, -9.6],
        [south, -9.6],
        [south, back],
        [12, back],
        [12, -15.6],
      ],
      h: 3.6,
      paint: brick,
    },
    {
      ring: [
        [-1.5, -20.4],
        [-1.5, -12.1],
        [1.6, -12.1],
        [1.6, -15.6],
        [9.8, -15.6],
        [9.8, -20.4],
      ],
      h: 3.1,
      paint: brick,
      holes: {
        0: [hole(2.4, 1.2, 1, 2.1, 2), hole(5.9, 1.2, 1, 2.1, 2)],
        5: [hole(3.2, 1.6, 1, 2.1, 2), hole(8, 1.6, 1, 2.1, 2)],
      },
    },
    {
      ring: [
        [12, -18.9],
        [12, back],
        [21, back],
        [21, -18.9],
      ],
      h: 2.95,
      paint: brick,
      holes: { 2: [hole(3.4, 1.3, 1, 2.1, 2)] },
    },
  ]
  parts.forEach(({ ring, h, paint: coat, holes = {} }, n) => {
    ring.forEach((a, i) => {
      const b = ring[(i + 1) % ring.length]
      wall({ a, b, roof: level2(h, Math.hypot(b[0] - a[0], b[1] - a[1])), paint: coat, holes: holes[i] })
      const trim = n < 2 ? grey : '#d9d8d0'
      strip(k, [a[0], h - 0.04, a[1]], [b[0], h - 0.04, b[1]], n < 2 ? 0.34 : 0.2, 0.1, trim)
    })
    // Two convex halves for the angled plans.
    const lid = (corners: Vec2[]) =>
      cover(
        k,
        corners.map(([x, z]): Point => [x, h, z]),
        felt[n % 2]
      )
    if (ring.length === 4) lid(ring)
    else if (n === 2) {
      lid([ring[0], ring[1], ring[2], [south, -15.6]])
      lid([[south, -15.6], [south, back], ring[4], ring[5]])
    } else {
      lid([ring[0], [-1.5, -15.6], ring[4], ring[5]])
      lid([[-1.5, -15.6], ring[1], ring[2], ring[3]])
    }
  })
  along(k, [0.6, -9.6], [0.6, -2.6], (w) => {
    panelled(k, w, [1.2, 2.05, 3.25, 4.85, 6.35], [1.2, 2.05], [2.6, 3.75])
    ;[3.25, 4.85, 6.35].forEach((x, i) => basket(k, x, i + 1))
  })
  along(k, [0.6, -2.6], [south + 0.9, -2.6], (w) => {
    panelled(k, w, [0.67, 2.27, 3.73, 4.81], [3.73, 4.81])
    ;[0.67, 2.27, 5.5].forEach((x, i) => basket(k, x, i + 5))
  })
  // White pipe at the corner of the panelled part
  k.cyl(0.52, 1.32, -2.52, 0.04, 0.04, 2.7, '#dededa', 7)
  barFront(k)
}

const model: BuildingDetail = {
  id: 'w172791781',
  name: 'The Dumpling Tree',
  aliases: ['59 Perne Road'],
  view: [2448.6, 1656.4, 2435.6, 1645.8, 3.1],
  mass(k, site) {
    const [a, b] = [site.points[2], site.points[3]]
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      paint(k, site)
      if (k.scope === 'building') return
      terrain(k, () => {
        // Pale paving along the walls, then the tarmac of the car park up to
        // the mapped service ways.
        const lay = (x0: number, x1: number, z0: number, z1: number, y: number, tint: string) =>
          k.convexGround(
            [
              [x0, z0],
              [x0, z1],
              [x1, z1],
              [x1, z0],
            ],
            y,
            tint
          )
        lay(-8.6, 0.2, -11, 3.8, -0.02, 'asphalt:#c6c1b7')
        lay(0.2, 25.4, -2.8, 3.8, -0.02, 'asphalt:#c6c1b7')
        lay(-0.7, 0.7, -9.6, -1.2, 0, 'flags:#cfc8ba')
        lay(0.7, 25.4, -2.8, -1.2, 0, 'flags:#cfc8ba')
        for (const [i, { at, long, across }] of planters.entries())
          planter(k, ...at, long, across ? Math.PI / 2 : 0, i + 1)
        lantern(k, 5.7, -1.5)
        lantern(k, 21.6, -1.7)
      })
    })
    return true
  },
}
export default model
