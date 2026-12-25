import type { Vec2 } from '../../geo'
import { plainSash } from '../blocks/sashWindow'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'
import { glazed, sheet, type P3 } from './placeParts'

// One pair of the Mortimer Road villas. X runs along the front from its middle,
// Y from the ground floor of the outline. V is the depth from the mapped front.
// The houses stand 2.2 m behind that line, which leaves room for the gardens.
export type Villa = {
  brick: string
  door: string
  /** Distance from the mapped front to the garden wall beside the footway. */
  yard: number
  /** White rendered basement under the bays, or plain brick. */
  white?: boolean
  /** Tops of the stacks: left front, left rear, right front, right rear. */
  stacks: [number, number, number, number]
}

const tile = 'slate:#d0c4b6',
  stone = 'stone:#f6eedd',
  white = '#e9e6dc',
  black = 'metal:#2b2c2d',
  lead = 'metal:#77746d',
  dark = 'stock:#8e938a',
  pale = 'stock:#bcc0b8',
  glass = 'glass:#39434d',
  curtain = 'glass:#8b9296'
const eaves = 8.5,
  apex = 12.3,
  outer = 7.45,
  inner = 2.05,
  middle = 4.75
const front = 2.2,
  recess = 4.2,
  ridge = 7.3,
  rear = 11.8,
  back = 14
const pitch = (apex - eaves) / (middle - inner)
const step = 0.175,
  threshold = 8 * step

type Hole = [left: number, right: number, sill: number, head: number]
type Look = (x: number) => number

function panel(k: Kit, l: number, r: number, low: number, high: number, finish: string, z = 0) {
  k.tri([l, low, z], [r, low, z], [r, high, z], finish)
  k.tri([l, low, z], [r, high, z], [l, high, z], finish)
}

/** Wall with real openings under a level or gabled top. A hole at the foot leaves out what a bay hides. */
function pierced(k: Kit, l: number, r: number, low: number, top: Look, holes: Hole[], finish: string) {
  const cuts = [...new Set([l, 0, r, ...holes.flatMap(([a, b]) => [a, b])])].sort((a, b) => a - b)
  cuts.slice(1).forEach((b, i) => {
    const a = cuts[i],
      mid = (a + b) / 2
    let from = low
    for (const [, , sill, head] of holes.filter(([p, q]) => p < mid && q > mid).sort((p, q) => p[2] - q[2])) {
      if (sill > from) panel(k, a, b, from, sill, finish)
      from = head
    }
    k.tri([a, from, 0], [b, from, 0], [b, top(b), 0], finish)
    k.tri([a, from, 0], [b, top(b), 0], [a, top(a), 0], finish)
  })
}

const arc = 8
/** Points round a half circle from right to left. */
const round = (x: number, y: number, r: number, limit = r): Vec2[] =>
  Array.from({ length: arc + 1 }, (_, i) => {
    const a = (Math.PI * i) / arc
    return [x + Math.max(-limit, Math.min(limit, r * Math.cos(a))), y + r * Math.sin(a)]
  })

/**
 * Round-headed opening in a pierced wall: its reveal, the corners beside the
 * curve and a ring of light and dark bricks on edge. Rings of a group meet at `reach`.
 */
function archway(k: Kit, x: number, [, , sill, head]: Hole, r: number, deep: number, brick: string, reach = 9) {
  const spring = head - r,
    curve = round(x, spring, r),
    ring = round(x, spring, r + 0.27, reach)
  for (let i = 0; i < arc; i++) {
    const [[a, b], [c, d]] = [curve[i], curve[i + 1]]
    sheet(
      k,
      [
        [c, d, 0],
        [c, d, -deep],
        [a, b, -deep],
        [a, b, 0],
      ],
      brick
    )
    k.tri([x + (i < arc / 2 ? r : -r), head, 0], [c, d, 0], [a, b, 0], brick)
    const at = ([u, v]: Vec2): P3 => [u, v, 0.014],
      finish = i % 2 ? pale : dark
    k.tri(at(curve[i]), at(ring[i]), at(ring[i + 1]), finish)
    k.tri(at(curve[i]), at(ring[i + 1]), at(curve[i + 1]), finish)
  }
  for (const s of [-1, 1]) {
    const [a, b] = s > 0 ? [-deep, 0] : [0, -deep],
      u = x + s * r
    sheet(
      k,
      [
        [u, sill, a],
        [u, sill, b],
        [u, spring, b],
        [u, spring, a],
      ],
      brick
    )
  }
  return curve
}
function lunette(k: Kit, x: number, curve: Vec2[], z: number, finish: string) {
  const y = curve[0][1]
  for (let i = 0; i < arc; i++)
    k.tri([x, y, z], [curve[i][0], curve[i][1], z], [curve[i + 1][0], curve[i + 1][1], z], finish)
}

/** One over one sash with its white frame, behind the face of a wall. */
function sashes(k: Kit, x: number, sill: number, w: number, h: number, z: number, lower = glass) {
  const half = sill + h / 2
  panel(k, x - w / 2, x + w / 2, half, sill + h, glass, z)
  panel(k, x - w / 2, x + w / 2, sill, half, lower, z)
  for (const s of [-1, 1]) k.box(x + s * (w / 2 - 0.03), half, z + 0.035, 0.06, h, 0.07, white)
  for (const [y, t] of [
    [sill + 0.045, 0.09],
    [half, 0.055],
    [sill + h - 0.03, 0.06],
  ])
    k.box(x, y, z + 0.03, w - 0.12, t, 0.06, white)
}

const light = (x: number, w: number, sill: number, head: number): Hole => [x - w / 2, x + w / 2, sill, head]
/** The heads of these sashes are boarded and painted white. */
function archedSash(k: Kit, x: number, hole: Hole, brick: string, reach?: number) {
  const w = hole[1] - hole[0],
    curve = archway(k, x, hole, w / 2, 0.12, brick, reach)
  lunette(k, x, curve, -0.07, white)
  sashes(k, x, hole[2], w, hole[3] - w / 2 - hole[2], -0.12)
}

const bayPlan: Vec2[] = [
  [-1.9, 0],
  [-1, 0.9],
  [1, 0.9],
  [1.9, 0],
]
/** Stone bay on a brick base. +Z faces the street. */
function bay(k: Kit, { brick, white: rendered }: Villa) {
  bayPlan.slice(1).forEach((b, i) => {
    const a = bayPlan[i],
      w = Math.hypot(b[0] - a[0], b[1] - a[1]),
      half = w / 2,
      wide = i === 1 ? 1.6 : 0.78
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      panel(k, -half, half, -0.3, 0.86, rendered ? 'plaster:#e8e5dc' : brick)
      if (!rendered) k.box(0, 0.98, 0.01, w, 0.24, 0.05, 'stone:#f3e6d0')
      panel(k, -half, half, 0.86, 1.66, brick)
      k.box(0, 1.73, 0.03, w + 0.06, 0.14, 0.12, stone)
      pierced(k, -half, half, 1.8, () => 4.42, [light(0, wide, 1.8, 4.08)], stone)
      for (const s of [-1, 1]) {
        const [p, q] = s > 0 ? [-0.13, 0] : [0, -0.13]
        sheet(
          k,
          [
            [(s * wide) / 2, 1.8, p],
            [(s * wide) / 2, 1.8, q],
            [(s * wide) / 2, 4.08, q],
            [(s * wide) / 2, 4.08, p],
          ],
          stone
        )
      }
      sashes(k, 0, 1.8, wide, 2.28, -0.12, curtain)
      k.box(0, 4.55, 0.02, w + 0.05, 0.28, 0.14, stone)
      k.box(0, 4.72, 0.06, w + 0.12, 0.08, 0.26, stone)
      if (i !== 1) return
      k.box(0, 0.46, 0.012, 1.1, 0.56, 0.05, white)
      k.box(0, 0.46, 0.04, 0.96, 0.44, 0.02, glass)
    })
  })
  const rim = (s: number): P3[] => [
    [s * 2.02, 4.76, 0],
    [s * 1.07, 4.76, 1.05],
    [s * 0.85, 4.98, 0],
  ]
  k.tri(rim(-1)[0], rim(-1)[1], rim(-1)[2], lead)
  k.tri(rim(1)[1], rim(1)[0], rim(1)[2], lead)
  sheet(k, [rim(-1)[1], rim(1)[1], rim(1)[2], rim(-1)[2]], lead)
}

/** Roof plane that starts with its eaves edge, turned to face the sky. */
function slope(k: Kit, points: P3[]) {
  const [a, b, c] = points,
    up = (b[2] - a[2]) * (c[0] - a[0]) > (b[0] - a[0]) * (c[2] - a[2])
  sheet(k, up ? points : [b, a, ...points.slice(2).reverse()], tile)
}

/** Tiled edge and brick corbels along the slopes of a gable whose wall is at z = 0. */
function verge(k: Kit, brick: string, corbels: boolean) {
  const turn = Math.atan(pitch),
    [c, s] = [Math.cos(turn), Math.sin(turn)]
  for (const side of [-1, 1]) {
    // Metres down the slope from the apex, then below the tiles.
    const along = (run: number, under: number): Vec2 => [
      side * (run * c - under * s),
      apex - run * s - under * c,
    ]
    const piece = (
      from: number,
      to: number,
      under: number,
      high: number,
      z: number,
      deep: number,
      finish: string
    ) => {
      const [x, y] = along((from + to) / 2, under)
      k.box(x, y, z, to - from, high, deep, finish, 0, 0, -side * turn)
    }
    const run = (middle - inner) / c
    piece(-0.04, run + 0.25, 0.065, 0.09, 0.1, 0.24, 'matte:#4b443e')
    if (!corbels) continue
    piece(0, run, 0.17, 0.16, 0.06, 0.16, brick)
    for (let i = 0; i < 12; i++) piece(0.22 + i * 0.37, 0.4 + i * 0.37, 0.32, 0.15, 0.035, 0.09, brick)
  }
}

function doorway(k: Kit, x: number, hole: Hole, paint: string, brick: string) {
  const curve = archway(k, x, hole, 0.65, 0.24, brick)
  lunette(k, x, curve, -0.2, white)
  // Stone hood over the brick ring.
  const [low, high] = [0.92, 1].map((r) => round(x, 3.4, r))
  for (let i = 0; i < arc; i++) {
    const at = ([u, v]: Vec2): P3 => [u, v, 0.05]
    k.tri(at(low[i]), at(high[i]), at(high[i + 1]), stone)
    k.tri(at(low[i]), at(high[i + 1]), at(low[i + 1]), stone)
  }
  // Three pointed lights in the fanlight.
  for (const u of [-0.32, 0, 0.32]) {
    const h = u ? 0.24 : 0.36
    panel(k, x + u - 0.12, x + u + 0.12, 3.5, 3.5 + h, 'glass:#2c343b', -0.19)
    k.tri(
      [x + u - 0.12, 3.5 + h, -0.19],
      [x + u + 0.12, 3.5 + h, -0.19],
      [x + u, 3.65 + h, -0.19],
      'glass:#2c343b'
    )
  }
  panel(k, x - 0.65, x + 0.65, threshold, 3.4, white, -0.24)
  k.box(x, 3.41, -0.17, 1.3, 0.1, 0.1, white)
  for (const s of [-1, 1]) {
    k.box(x + s * 0.285, 2.38, -0.2, 0.55, 1.94, 0.06, paint)
    for (const [y, h] of [
      [1.9, 0.72],
      [2.83, 0.8],
    ])
      k.box(x + s * 0.285, y, -0.165, 0.33, h, 0.03, paint)
  }
  k.box(x + 0.09, 2.4, -0.15, 0.05, 0.07, 0.06, 'metal:#b39a5c')
}

function dormer(k: Kit, x: number) {
  const z = -recess - 0.12
  k.at(x, 0, z, 0, () => {
    glazed(k, 0, 8.84, 1.06, 0.92, { sill: '', frame: white })
    k.tri([-0.6, 9.74, 0.01], [0.6, 9.74, 0.01], [0, 10.58, 0.01], 'matte:#a39a8c')
    for (const s of [-1, 1]) {
      const cheek: P3[] = [
        [s * 0.54, 8.72, 0],
        [s * 0.54, 9.8, 0],
        [s * 0.54, 9.8, -0.94],
      ]
      k.tri(cheek[0], cheek[s > 0 ? 2 : 1], cheek[s > 0 ? 1 : 2], tile, [
        [0, 0],
        [1, 1],
        [0, 1],
      ])
      slope(k, [
        [s * 0.76, 9.56, 0.3],
        [s * 0.76, 9.56, -0.72],
        [0, 10.72, -1.74],
        [0, 10.72, 0.3],
      ])
      k.box(s * 0.38, 10.1, 0.28, 1.4, 0.15, 0.06, 'matte:#3a3632', 0, 0, -s * Math.atan(1.16 / 0.76))
    }
  })
}

function chimney(k: Kit, x: number, z: number, side: number, top: number, brick: string) {
  // The breast stands out from the flank and draws in at the eaves.
  k.box(x - side * 0.02, 3.6, z, 0.42, 7.8, 1.66, brick)
  k.box(x - side * 0.05, 8, z, 0.36, 1.1, 1.4, brick)
  const w = top > 12 ? 1.1 : 1.5
  k.box(x - side * 0.14, (8 + top) / 2, z, 0.64, top - 8, w, brick)
  for (const [y, out] of [
    [top - 0.42, 0.1],
    [top - 0.08, 0.16],
  ])
    k.box(x - side * 0.14, y, z, 0.64 + out, 0.16, w + out, brick)
  if (top > 12)
    for (const u of [-0.32, 0, 0.32])
      k.cyl(x - side * 0.14, top + 0.24, z + u, 0.1, 0.13, 0.5, u ? '#b3694a' : '#c9a578', 6)
}

/** The whole pair in the frame of its mapped front, +Z towards the street. */
export function villas(k: Kit, villa: Villa) {
  const { brick, door, yard, stacks } = villa
  const level = () => eaves,
    gable: Look = (x) => apex - pitch * Math.abs(x)

  // Two gabled wings towards the street.
  for (const s of [-1, 1])
    k.at(s * middle, 0, -front, 0, () => {
      const three = [-0.96, 0, 0.96].map((x) => light(x, 0.74, 5.4, 7.55)),
        two = [-0.5, 0.5].map((x) => light(x, 0.64, 8.22, 9.68)),
        half = middle - inner
      pierced(k, -half, half, -0.3, gable, [[-1.88, 1.88, -0.3, 4.74], ...three, ...two], brick)
      three.forEach((hole, i) => archedSash(k, (i - 1) * 0.96, hole, brick, 0.48))
      two.forEach((hole, i) => archedSash(k, i - 0.5, hole, brick, 0.5))
      for (const x of [-0.48, 0.48]) k.box(x, 6.29, -0.04, 0.22, 1.78, 0.1, stone)
      k.box(0, 5.34, 0.03, 2.9, 0.12, 0.14, stone)
      k.box(0, 8.17, 0.03, 1.85, 0.1, 0.14, stone)
      k.box(0, 10.95, 0.012, 0.36, 0.26, 0.04, stone)
      for (const x of [-half + 0.13, half - 0.13]) {
        k.box(x, 8.26, 0.07, 0.3, 0.42, 0.18, brick)
        k.box(x, 7.98, 0.035, 0.22, 0.16, 0.1, brick)
      }
      verge(k, brick, true)
      bay(k, villa)
      k.rod(s * 2.12, 0, 0.07, s * 2.12, 4.9, 0.07, 0.045, black, 6)
    })

  // Recessed middle with both front doors.
  k.at(0, 0, -recess, 0, () => {
    const doors = [-1.07, 1.07].map((x) => light(x, 1.3, threshold, 4.05)),
      sash = [-1.07, 1.07].map((x) => light(x, 0.68, 5.1, 7.25))
    pierced(k, -inner, inner, threshold - 0.05, level, [...doors, ...sash], brick)
    for (const [i, x] of [-1.07, 1.07].entries()) {
      doorway(k, x, doors[i], door, brick)
      archedSash(k, x, sash[i], brick)
      k.box(x, 5.05, 0.03, 0.9, 0.1, 0.14, stone)
    }
    k.box(0, 8.36, 0.05, 2 * inner, 0.12, 0.14, brick)
    for (let i = 0; i < 11; i++) k.box((i - 5) * 0.37, 8.22, 0.035, 0.18, 0.16, 0.09, brick)
    k.box(0, 8.42, 0.24, 2 * inner, 0.1, 0.12, black)
  })
  for (const s of [-1, 1]) {
    k.at(s * inner, 0, -(front + recess) / 2, (-s * Math.PI) / 2, () => panel(k, -1, 1, -0.2, eaves, brick))
    for (let i = 0; i < 8; i++) {
      const high = (i + 1) * step,
        from = 3.75 - (7 - i) * 0.3,
        to = i === 7 ? recess : from + 0.34
      k.box(s * 1.115, high / 2 - 0.05, -(from + to) / 2, 1.87, high + 0.1, to - from, 'stone:#d3cfc6')
    }
  }
  // A stepped wall between the two flights, with a pier beside the footway.
  for (const [from, to, high] of [
    [-yard, 2.3, 1.45],
    [2.3, 3.25, 1.9],
    [3.25, recess, 2.3],
  ]) {
    k.box(0, high / 2 - 0.15, -(from + to) / 2, 0.36, high + 0.3, to - from, brick)
    k.box(0, high + 0.04, -(from + to) / 2, 0.42, 0.08, to - from + 0.03, dark)
  }
  k.box(0, 0.65, yard, 0.64, 1.9, 0.64, brick)
  k.box(0, 1.22, yard, 0.67, 0.26, 0.67, stone)
  k.box(0, 1.64, yard, 0.7, 0.1, 0.7, dark)
  if (villa.white)
    for (const s of [-1, 1]) {
      // Tubular rail in front of each basement window.
      const [a, b] = [s * 2.35, s * 7.2],
        z = -front + 1.15
      for (const x of [a, (a + b) / 2, b]) k.rod(x, -0.1, z, x, 0.95, z, 0.02, black, 4)
      k.rod(a, 0.95, z, b, 0.95, z, 0.022, black, 4)
    }

  // Roofs. The ridges of the wings run through to the rear gables.
  const from = front - 0.22,
    to = rear + 0.2,
    top = 12.2,
    meet = inner + (top - eaves) / pitch
  for (const s of [-1, 1]) {
    const edge = outer + 0.3,
      low = eaves - 0.3 * pitch
    slope(k, [
      [s * edge, low, -from],
      [s * edge, low, -to],
      [s * middle, apex, -to],
      [s * middle, apex, -from],
    ])
    slope(k, [
      [s * inner, eaves, -4.114],
      [s * inner, eaves, -from],
      [s * middle, apex, -from],
      [s * middle, apex, -ridge],
      [s * meet, top, -ridge],
    ])
    slope(k, [
      [s * inner, eaves, -to],
      [s * inner, eaves, -11.925],
      [s * meet, top, -ridge],
      [s * middle, apex, -ridge],
      [s * middle, apex, -to],
    ])
    k.rod(s * middle, apex + 0.02, -from, s * middle, apex + 0.02, -to, 0.09, tile, 6)
    k.box(s * (edge - 0.17), low - 0.02, -(from + to) / 2, 0.34, 0.05, to - from, 'matte:#4b443e')
    k.box(s * (edge + 0.03), low + 0.02, -(from + to) / 2, 0.11, 0.1, to - from, black)
    // Rooflight on the slope towards the middle.
    if (s > 0) rooflight(k, s, -3.35, 1.45, -1)
  }
  slope(k, [
    [-inner, 8.31, -3.95],
    [inner, 8.31, -3.95],
    [inner, eaves, -4.114],
    [-inner, eaves, -4.114],
  ])
  slope(k, [
    [-inner, eaves, -4.114],
    [inner, eaves, -4.114],
    [meet, top, -ridge],
    [-meet, top, -ridge],
  ])
  slope(k, [
    [inner, eaves, -11.925],
    [-inner, eaves, -11.925],
    [-meet, top, -ridge],
    [meet, top, -ridge],
  ])
  k.rod(-meet, top + 0.02, -ridge, meet, top + 0.02, -ridge, 0.09, tile, 6)
  for (const x of [-1.07, 1.07]) dormer(k, x)
  k.box(0, 12.2, -7.75, 2.3, 1.7, 0.58, brick)
  k.box(0, 13, -7.75, 2.42, 0.14, 0.7, brick)
  for (let i = 0; i < 6; i++)
    k.cyl((i - 2.5) * 0.36, 13.3, -7.75, 0.1, 0.13, 0.5, i % 3 ? '#b3694a' : '#c9a578', 6)

  // Plain flanks with projecting stacks.
  for (const s of [-1, 1]) {
    const [nearTop, farTop] = s < 0 ? stacks : stacks.slice(2)
    k.at(s * outer, 0, -(front + rear) / 2, (s * Math.PI) / 2, () => {
      const deep = (rear - front) / 2,
        along = s > 0 ? 1 : -1
      panel(k, -deep, deep, -0.3, eaves, brick)
      for (const y of [2.7, 6.2]) plainSash(k, along * 3.75, y, 0.01, 0.8, 1.5)
      k.rod(0, 0, 0.07, 0, 8.1, 0.07, 0.05, black, 6)
    })
    chimney(k, s * (outer + 0.16), -4.5, s, nearTop, brick)
    chimney(k, s * (outer + 0.16), -9, s, farTop, brick)
    if (nearTop < 12) for (const v of [6.3, 7.3]) rooflight(k, s, -v, 1.2, 1)
  }

  // Garden side: gables, and a lower hipped wing between them.
  k.at(0, 0, -rear, Math.PI, () => {
    for (const s of [-1, 1])
      k.at(s * middle, 0, 0, 0, () => {
        pierced(k, inner - middle, middle - inner, -0.3, gable, [], brick)
        verge(k, brick, false)
        for (const [y, h] of [
          [2.4, 1.8],
          [5.7, 1.7],
          [8.7, 1.3],
        ])
          plainSash(k, s * 0.75, y, 0.01, 1, h)
      })
    const w = 3.15,
      deep = back - rear
    k.at(0, 0, deep, 0, () => {
      panel(k, -w, w, -0.3, 8, brick)
      for (const x of [-1.5, 1.5]) for (const y of [2.3, 5.7]) plainSash(k, x, y, 0.01, 1, 1.6)
      k.box(0, 1.1, 0.03, 0.95, 2.2, 0.06, door)
      k.box(0, 7.72, 0.27, 2 * w + 0.5, 0.1, 0.1, black)
    })
    for (const s of [-1, 1])
      k.at(s * w, 0, deep / 2, (s * Math.PI) / 2, () => panel(k, -deep / 2, deep / 2, -0.3, 8, brick))
  })
  const [w, low] = [3.4, 7.84]
  for (const s of [-1, 1])
    slope(k, [
      [s * w, low, -back - 0.25],
      [s * w, low, -rear],
      [s * 2.2, 8.6, -rear],
      [0, 10, -10.05],
      [0, 10, -12.4],
    ])
  slope(k, [
    [w, low, -back - 0.25],
    [-w, low, -back - 0.25],
    [0, 10, -12.4],
  ])
}

/** Rooflight on a slope of a wing, this far down from its ridge. `out` picks the outer slope. */
function rooflight(k: Kit, s: number, z: number, down: number, out: number) {
  const turn = -s * out * Math.atan(pitch),
    x = s * (middle + out * down)
  k.box(x, apex - pitch * down + 0.05, z, 1.15, 0.09, 0.78, '#d9d6cc', 0, 0, turn)
  k.box(x + s * out * 0.012, apex - pitch * down + 0.062, z, 0.99, 0.09, 0.62, 'glass:#6b7c88', 0, 0, turn)
}
