import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { cheek, pane, shelf } from './lasdunRange'
import { pitched, sheet, type P3 } from './placeParts'

// Nos 68 to 80 Huntingdon Road, one mapped footprint of seven houses. X runs along
// the fronts from No. 80 at the north-west end and Z out towards the road.
// ./places/prioryTerrace.ts lists the evidence.
const gault = 'stock:#c0c3b5',
  darker = 'stock:#94968f',
  stone = 'plaster:#efece3',
  slate = 'slate:#7a808a',
  lead = '#c9ccca',
  black = 'metal:#1c1e20',
  frame = '#f0eee7',
  glass = 'glass:#3f4a54'
const eaves = 6.5,
  ridge = 8.7,
  back = -5.2, // The main ridge lies this far behind the fronts.
  slope = (ridge - eaves) / -back

type House = {
  to: number
  bay: number
  door: number
  /** Ground along the front, above the lowest house. */
  lift: number
  paint: string
  bayWall?: string
  roofLight?: number
}
const houses: House[] = [
  { to: 6.05, bay: 2.45, door: 5.02, lift: 0.1, paint: '#26343c' },
  { to: 12.25, bay: 8.05, door: 11.5, lift: 0.16, paint: '#5b2f36', bayWall: 'plaster:#ece4d0' },
  { to: 18.7, bay: 16.6, door: 13, lift: 0.19, paint: '#2f4a5c', roofLight: 15 },
  { to: 24.8, bay: 20.65, door: 24.05, lift: 0.27, paint: '#3b4a3a', bayWall: 'plaster:#e4e3dd' },
  { to: 30.75, bay: 28.85, door: 25.55, lift: 0.31, paint: '#642823' },
  { to: 36.85, bay: 32.6, door: 36.1, lift: 0.4, paint: '#1b1c1d', roofLight: 33.2 },
  { to: 43.64, bay: 41.35, door: 37.6, lift: 0.44, paint: '#1b1c1d' },
]

/** Centre, width, foot and head of an opening. */
type Hole = [x: number, w: number, y: number, Y: number]
/** Wall in the local plane with rectangular openings, and the sides of each. */
function pierced(
  k: Kit,
  x: number,
  X: number,
  y: number,
  Y: number,
  holes: Hole[],
  finish: string,
  depth = 0.11
) {
  let from = x
  for (const [mid, w, low, high] of holes) {
    const a = mid - w / 2,
      b = mid + w / 2
    pane(k, from, a, y, Y, 0, finish)
    pane(k, a, b, y, low, 0, finish)
    pane(k, a, b, high, Y, 0, finish)
    cheek(k, a, low, high, 0, -depth, 1, finish)
    cheek(k, b, low, high, 0, -depth, -1, finish)
    shelf(k, a, b, high, 0, -depth, -1, finish)
    from = b
  }
  pane(k, from, X, y, Y, 0, finish)
}

/** One-over-one sash in flat layers at the back of an opening. */
function sash(k: Kit, x: number, w: number, y: number, Y: number, z = -0.11) {
  const mid = (y + Y) / 2,
    r = 0.055
  pane(k, x - w / 2, x + w / 2, y, Y, z, frame)
  pane(k, x - w / 2 + r, x + w / 2 - r, y + 0.08, mid - 0.025, z + 0.012, glass)
  pane(k, x - w / 2 + r, x + w / 2 - r, mid + 0.025, Y - r, z + 0.012, glass)
}

const plan: Vec2[] = [
  [-1.28, 0],
  [-0.72, 0.6],
  [0.72, 0.6],
  [1.28, 0],
]
/** White canted bay of two storeys under its own hipped slates. */
function bay(k: Kit, { bay: x, lift, bayWall = stone }: House, gabled: boolean) {
  const top = 6.3
  k.at(x, 0, 0, 0, () => {
    plan.slice(1).forEach((b, i) => {
      const a = plan[i],
        w = length(a, b),
        half = w / 2,
        wide = i === 1 ? 0.98 : 0.5
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
        const [low, high] = [0.92 + lift, 4 + lift]
        pane(k, -half, half, -0.3, 0.3 + lift, 0, darker)
        pierced(k, -half, half, 0.3 + lift, 3 + lift, [[0, wide, low, low + 1.72]], bayWall, 0.09)
        pane(k, -half, half, 3 + lift, 3.52 + lift, 0, darker)
        pierced(k, -half, half, 3.52 + lift, top, [[0, wide, high, high + 1.62]], bayWall, 0.09)
        sash(k, 0, wide, low, low + 1.72, -0.09)
        sash(k, 0, wide, high, high + 1.62, -0.09)
        for (const y of [3 + lift, 3.52 + lift]) k.box(0, y, 0.01, w + 0.05, 0.07, 0.1, bayWall)
        k.box(0, top + 0.05, 0.07, w + 0.13, 0.11, 0.14, black)
      })
    })
    // The apex meets the main slope, or the gable wall of No. 80.
    const y = top + 0.1
    const apex: P3 = gabled ? [0, 7.05, 0.01] : [0, eaves + slope * 1.8, -1.8]
    const rim = [
      [-1.42, 0.02],
      [-0.79, 0.74],
      [0.79, 0.74],
      [1.42, 0.02],
    ].map(([u, v]): P3 => [u, y, v])
    rim.slice(1).forEach((b, i) => sheet(k, [rim[i], b, apex], slate))
    for (const [u, v, w] of rim.slice(1, 3))
      k.rod(u, v + 0.02, w, apex[0], apex[1] + 0.02, apex[2], 0.045, lead, 5)
  })
}

function door(k: Kit, { door: x, lift, paint }: House) {
  const y = lift + 0.06,
    z = -0.11
  pane(k, x - 0.5, x + 0.5, y, y + 2.56, z, frame)
  k.box(x, y + 1.02, z + 0.02, 0.88, 2.02, 0.05, paint)
  for (const [u, v, w, h] of [
    [-0.2, 1.42, 0.27, 0.86],
    [0.2, 1.42, 0.27, 0.86],
    [0, 0.48, 0.66, 0.55],
  ])
    pane(k, x + u - w / 2, x + u + w / 2, y + v - h / 2, y + v + h / 2, z + 0.052, '#33363a')
  k.box(x, y + 1, z + 0.055, 0.24, 0.05, 0.02, '#c8a650')
  pane(k, x - 0.42, x + 0.42, y + 2.12, y + 2.5, z + 0.012, glass)
  k.box(x, y + 2.68, 0.012, 1.24, 0.24, 0.05, stone)
  k.box(x, y - 0.1, 0.12, 1.1, 0.2, 0.42, 'stone:#bcb4a5')
}

/** Gault stack along the party wall with a corbelled head and buff pots. */
function chimney(k: Kit, x: number, top: number, from = 7.9) {
  k.box(x, (from + top) / 2, back, 0.62, top - from, 1.12, gault)
  k.box(x, top - 0.3, back, 0.72, 0.1, 1.22, darker)
  k.box(x, top - 0.1, back, 0.78, 0.2, 1.28, gault)
  for (const z of [-0.39, -0.13, 0.13, 0.39]) k.cyl(x, top + 0.26, back + z, 0.085, 0.11, 0.56, '#cdb083', 7)
}

/** Openings at the back: edge of the outline, then position, width, sill and head. */
const rear: Record<number, Hole[]> = {
  1: [[0, 0.8, 4, 5.4]],
  3: [
    [-1.7, 0.95, 0.95, 2.35],
    [1.7, 0.95, 0.95, 2.35],
    [-1.7, 0.85, 3.4, 4.6],
    [1.7, 0.85, 3.4, 4.6],
  ],
  4: [[2, 0.9, 1, 2.3]],
  5: [
    [-1.2, 0.95, 1, 2.6],
    [1.3, 0.95, 1, 2.6],
    [-1.2, 0.85, 4, 5.5],
    [1.3, 0.85, 4, 5.5],
  ],
  7: [
    [-2, 1, 0.95, 2.35],
    [2, 1, 0.95, 2.35],
    [-2, 0.85, 3.4, 4.6],
    [2, 0.85, 3.4, 4.6],
  ],
  9: [
    [-1.2, 0.95, 1, 2.6],
    [1.2, 0.95, 1, 2.6],
    [-1.2, 0.85, 4, 5.5],
    [1.2, 0.85, 4, 5.5],
  ],
  11: [[0, 1.4, 0.9, 2.3]],
  13: [[0, 0.8, 4, 5.5]],
  15: [
    [-1.6, 1.2, 0.9, 2.3],
    [1.6, 1.2, 0.9, 2.3],
  ],
  17: [
    [0, 1, 0.9, 2.5],
    [0, 0.9, 4, 5.5],
  ],
  18: [[-1.5, 0.7, 4.1, 5.3]],
}
/** Wings: left and right walls, rear wall, eaves and ridge. */
const wings: [number, number, number, number, number][] = [
  [33.3, 40.45, -18.39, 5, 7.2],
  [20.7, 28.42, -18.48, 5, 7.2],
  [12.17, 15.74, -16.02, 3.5, 5],
  [3.12, 9.66, -15.52, 3.5, 5.3],
]

function fronts(k: Kit) {
  let from = 0
  // The wall runs on from one bay to the next, so each piece holds two half houses.
  for (let i = 0; i <= houses.length; i++) {
    const to = i < houses.length ? houses[i].bay - 1.28 : 43.64
    const doors = houses.filter((h) => h.door > from && h.door < to)
    const lift = (doors[0] ?? houses[Math.min(i, 6)]).lift
    const seam = 3.2 + lift
    pierced(
      k,
      from,
      to,
      -0.35,
      seam,
      doors.map((h) => [h.door, 1, h.lift + 0.02, h.lift + 2.62]),
      gault
    )
    const upper = doors.map(
      (h): Hole => [h.door + (h.door > h.bay ? -0.12 : 0.12), 0.9, 4.05 + lift, 5.62 + lift]
    )
    pierced(k, from, to, seam, eaves, upper, gault)
    for (const [x, w, y, Y] of upper) {
      sash(k, x, w, y, Y)
      k.box(x, y - 0.05, 0.02, w + 0.2, 0.1, 0.14, stone)
      k.box(x, Y + 0.11, 0.012, w + 0.26, 0.22, 0.05, stone)
    }
    if (i && i < houses.length) k.box((from + to) / 2, eaves - 0.09, 0.27, to - from + 0.1, 0.1, 0.12, black)
    if (i) k.cyl(from + 0.22, 3.1, 0.07, 0.04, 0.04, 6.5, black, 6)
    from = to + 2.56
  }
  houses.forEach((h, i) => {
    bay(k, h, !i)
    door(k, h)
  })
}

function roofs(k: Kit, corners: Vec2[]) {
  // No. 80 stands under its own gable, across the end of the row.
  k.at(3.02, 0, -4.3, Math.PI / 2, () =>
    pitched(k, {
      w: 4.3,
      d: 3.02,
      eaves,
      ridge: 9.3,
      finish: slate,
      wall: gault,
      over: 0.22,
      verge: 0.14,
      trim: frame,
    })
  )
  const right = 43.72
  const face = (u: number, v: number): P3 => [u, eaves + slope * v, -v]
  sheet(k, [face(3.5, -0.26), face(right, -0.26), [right - 0.32, ridge, back], [3.5, ridge, back]], slate)
  // The rear walls step in and out, so the back slope meets each in turn.
  const line = [1, 2, 5, 6, 9, 10, 13, 14].map((i): Vec2 => [corners[i][0], corners[i][1] - 0.22])
  line[0][0] = right - 0.66
  line.push([3.5, -8.95])
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      p: P3 = [a[0], eaves - 0.08, a[1]],
      q: P3 = [b[0], eaves - 0.08, b[1]]
    const r: P3 = [b[0], ridge, back],
      s: P3 = [a[0] > 43 ? right - 0.32 : a[0], ridge, back]
    sheet(k, [p, q, r], slate)
    sheet(k, [p, r, s], slate)
  })
  k.rod(3.7, ridge + 0.02, back, right - 0.32, ridge + 0.02, back, 0.08, 'stone:#8d8c8b', 6)
  for (const [l, r, end, low, high] of wings) {
    // The tall wings run into the main roof, the low ones stop at the wall.
    const inner = high > eaves ? -5.3 - (ridge - high) / slope : l < 10 ? -8.7 : -9.4,
      w = (inner - end) / 2
    k.at((l + r) / 2, 0, (inner + end) / 2, Math.PI / 2, () =>
      pitched(k, {
        w,
        d: (r - l) / 2,
        eaves: low,
        ridge: high,
        finish: slate,
        wall: gault,
        over: 0.12,
        verge: 0.06,
        trim: '#3a3b3a',
      })
    )
  }
  for (const { roofLight } of houses)
    if (roofLight)
      k.at(roofLight, eaves + slope * 3 + 0.03, -3, 0, () => {
        k.box(0, 0, 0, 0.8, 0.07, 1.05, '#33363a', Math.atan(slope))
        k.box(0, 0.045, 0.01, 0.66, 0.02, 0.9, 'glass:#6d7f8c', Math.atan(slope))
      })
}

export function prioryTerrace(k: Kit, site: Feature) {
  const p = site.points
  if (p.length !== 20) return
  const [a, b] = [p[19], p[0]],
    w = length(a, b),
    u: Vec2 = [(b[0] - a[0]) / w, (b[1] - a[1]) / w]
  // The outline in the frame of the fronts
  const local = p.map(
    ([x, z]): Vec2 => [(x - a[0]) * u[0] + (z - a[1]) * u[1], (z - a[1]) * u[0] - (x - a[0]) * u[1]]
  )
  k.at(a[0], 0, a[1], yawOf(a, b), () => {
    fronts(k)
    const wall = (i: number, j: number, paint: (w: number) => void) => {
      const [p, q] = [local[i], local[j]]
      k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, yawOf(p, q), () => paint(length(p, q)))
    }
    // Rear and side walls, with the main wall above each wing
    const tops: Record<number, number> = { 1: 6.5, 5: 6.5, 9: 6.5, 13: 6.5, 17: 6.5, 18: 6.5 }
    for (let i = 1; i < 19; i++)
      wall(i, i + 1, (w) => {
        const top = tops[i] ?? (i < 9 ? 5 : 3.5)
        pane(k, -w / 2, w / 2, -0.5, top, 0, gault)
        for (const [x, wide, y, Y] of rear[i] ?? []) {
          sash(k, x, wide, y, Y, 0.02)
          k.box(x, y - 0.05, 0.05, wide + 0.14, 0.09, 0.12, 'stone:#d6d0c2')
        }
      })
    for (const [i, j, from] of [
      [2, 5, 5],
      [6, 9, 5],
      [10, 13, 3.5],
      [14, 17, 3.5],
    ])
      wall(i, j, (w) => pane(k, -w / 2, w / 2, from, eaves, 0, gault))
    // Blank gable towards Priory Street
    wall(0, 1, (w) => {
      const l = -w / 2
      sheet(
        k,
        [
          [l, -0.3, 0],
          [w / 2, -0.3, 0],
          [w / 2, eaves, 0],
          [l - back, ridge - 0.04, 0],
          [l, eaves, 0],
        ],
        gault
      )
      k.sign(l + 1.5, 3.55, 0.02, 1.5, 0.17, 'PRIORY STREET', '#f1efe8', '#1c1d1f', 0, {
        font: 'Arial,sans-serif',
        weight: 600,
        height: 0.72,
        border: false,
      })
    })
    roofs(k, local)
    // The survey shows stacks between the outer sides of the pairs.
    for (const x of [6.05, 18.7, 30.75]) chimney(k, x, 10.1)
    chimney(k, 42.98, 10.35, 7.6)
  })
}
