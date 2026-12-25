import type { Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'
import { sheet, type P3 } from './placeParts'
import { cheek, face, ledge, pierced, type Opening } from './stPetersFront'

// The Sanger Building and the Gurdon Institute are one design in two blocks. Both draw
// their share of a common outline, in the frame of the Gurdon entrance front: U runs
// north along it and V out towards Tennis Court Road. Heights are above the Gurdon floor.
const brick = 'stock:#fff6e6',
  stone = 'portland:#fffdf6',
  pale = 'portland:#e6dfd0',
  panel = 'metal:#a2a8ac',
  seam = 'metal:#6f767c',
  dark = 'metal:#41474d',
  frame = 'metal:#565d63',
  glass = 'glass:#3f4d57',
  slate = 'slate:#7d858e',
  plant = 'metal:#9ba2a6',
  steel = 'metal:#c3c6c4',
  leaf = 'glass:#6d8a80'
const low = -0.9,
  base = 1.05,
  /** Top of the brick storeys, where the grey one stands back. */
  parapet = 8.9,
  setback = 1.2,
  /** The eaves reach beyond the brick, then the roofs rise at 27 degrees for nine metres. */
  tip = 1.2,
  eaves = 10.6,
  pitch = 0.5,
  run = 9,
  thick = 0.25

type Kind = 'range' | 'gable' | 'front' | 'plain' | 'party'
type Wall = { kind: Kind; groups?: number; door?: boolean }
const wall = (kind: Kind, groups = 0, door = false): Wall => ({ kind, groups, door })

const gurdon = region.buildings.find((b) => b.id === 'w134022598')!,
  sanger = region.buildings.find((b) => b.id === 'w134121284')!
export const mapped = gurdon.points.length === 22 && sanger.points.length === 19
const [corner, far] = gurdon.points.slice(15),
  turn = yawOf(corner, far)
export const entranceYaw = turn
/** Map point of the entrance front: metres north of its south corner, then out. */
export const court = (u: number, v: number): Vec2 => [
  corner[0] + u * Math.cos(turn) + v * Math.sin(turn),
  corner[1] - u * Math.sin(turn) + v * Math.cos(turn),
]
const plan = ([x, z]: Vec2): Vec2 => [
  (x - corner[0]) * Math.cos(turn) - (z - corner[1]) * Math.sin(turn),
  (x - corner[0]) * Math.sin(turn) + (z - corner[1]) * Math.cos(turn),
]
// Once round both buildings. The wall that they share is left out.
const outline = [
  ...gurdon.points.slice(19),
  ...gurdon.points.slice(0, 19),
  ...sanger.points.slice(4),
  ...sanger.points.slice(0, 2),
].map(plan)
const gurdonWalls = [
    wall('plain'),
    wall('range', 1),
    wall('gable'),
    wall('range', 1),
    wall('range', 2),
    wall('plain', 1),
    wall('plain'),
    wall('range', 2),
    wall('plain'),
    wall('range', 3),
    wall('plain'),
    wall('plain'),
    wall('gable'),
    wall('plain'),
    wall('plain'),
    wall('range', 2),
    wall('plain'),
    wall('plain'),
    wall('front'),
    wall('plain'),
    wall('plain'),
  ],
  sangerWalls = [
    wall('range', 2),
    wall('plain'),
    wall('plain'),
    wall('gable'),
    wall('range', 2),
    wall('plain'),
    wall('plain'),
    wall('gable', 0, true),
    wall('range', 2),
    wall('plain'),
    wall('plain'),
    wall('plain'),
    wall('party'),
    wall('plain'),
    wall('plain', 1),
    wall('gable'),
    wall('range', 1),
    wall('range', 2),
  ]
const shares = {
  gurdon: gurdonWalls.map((w, i) => [i, w] as const),
  sanger: sangerWalls.map((w, i) => [i + gurdonWalls.length, w] as const),
}

/** A roof along U or V between two eaves. Each gives the metres in from its eaves at a point. */
type Roof = { along: 0 | 1; eaves: Vec2; from: number; to: number; hip?: number }
const spine: Vec2 = [-31.8, 1.2]
const roofs: Roof[] = [
  { along: 0, eaves: spine, from: -9.6, to: 49.8 },
  { along: 1, eaves: [-6, 18.9], from: -40.8, to: -7.8 },
  { along: 1, eaves: [-23.1, -0.6], from: -31.8, to: 16.4, hip: -31.8 },
  { along: 1, eaves: [21.9, 44.6], from: -7.8, to: 16.95 },
  { along: 1, eaves: [40.8, 65.8], from: -39.9, to: 0.75 },
]
/** Height of the top of the roofs over a point of the plan. */
function over(p: Vec2) {
  let t = 0
  for (const {
    along,
    eaves: [lo, hi],
    from,
    to,
    hip,
  } of roofs) {
    if (p[along] < from - 1.5 || p[along] > to + 1.5) continue
    const across = p[1 - along]
    t = Math.max(t, Math.min(across - lo, hi - across, run, hip === undefined ? run : p[along] - hip))
  }
  return eaves + pitch * t
}

type Corner = [u: number, v: number, inside: number]
/** One face of a roof, from its eaves up. The last number is the distance in from the eaves. */
function slope(k: Kit, corners: Corner[]) {
  const at = ([u, v, t]: Corner, drop = 0): P3 => [u, eaves + pitch * t - drop, v]
  const [a, b, c] = corners.map((p) => at(p)),
    up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0,
    ring = up ? corners : [...corners].reverse()
  // Start each face with its lowest level edge, so that the courses run level.
  const next = (i: number) => ring[(i + 1) % ring.length][2],
    level = ring.map((_, i) => i).filter((i) => ring[i][2] === next(i)),
    first = level.reduce((m, i) => (ring[i][2] < ring[m][2] ? i : m), level[0]),
    turned = [...ring.slice(first), ...ring.slice(0, first)]
  sheet(
    k,
    turned.map((p) => at(p)),
    slate
  )
}
/** Dark soffit and fascia along a line of eaves. The soffit meets the next one at each corner. */
function eave(k: Kit, a: Vec2, b: Vec2) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
    [x, y] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d],
    m = 2.55
  const [l, r] = [
    [a, -1],
    [b, 1],
  ].map(([p, s]) => {
    const [u, v] = p as Vec2,
      e = s as number
    if (over([u + x * e, v + y * e]) > eaves + 0.1) return m
    return over([u - x * e * 0.5 + y * 2, v - y * e * 0.5 - x * 2]) < eaves + pitch ? -m : 0
  })
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
    k.box(0, eaves - thick / 2 + 0.02, 0.02, d, thick + 0.05, 0.1, dark)
    k.box(0, eaves + 0.03, 0.12, d, 0.1, 0.13, frame)
    const low = eaves - thick,
      p: P3 = [-d / 2 - l, low + pitch * m, -m],
      q: P3 = [d / 2 + r, low + pitch * m, -m]
    k.tri(p, q, [d / 2, low, 0], dark)
    k.tri(p, [d / 2, low, 0], [-d / 2, low, 0], dark)
  })
}
/** Open end of a roof: the barge board and the underside behind it. */
function verge(k: Kit, { along, eaves: [lo, hi], from, to }: Roof, end: number) {
  const s = end === to ? 1 : -1,
    mid = (lo + hi) / 2,
    half = (hi - lo) / 2,
    flat = half - run
  // Every open end faces along V.
  if (along !== 1 || (end !== from && end !== to)) return
  k.at(mid, 0, end, s > 0 ? 0 : Math.PI, () => {
    const top = eaves + pitch * run,
      deep = setback + 0.4
    const line: Vec2[] = [
      [-half, eaves],
      [-flat, top],
      [flat, top],
      [half, eaves],
    ]
    line.slice(1).forEach(([x, y], i) => {
      const [u, v] = line[i]
      k.tri([u, v - thick - 0.05, 0.02], [x, y - thick - 0.05, 0.02], [x, y + 0.03, 0.02], dark)
      k.tri([u, v - thick - 0.05, 0.02], [x, y + 0.03, 0.02], [u, v + 0.03, 0.02], dark)
      k.tri([u, v - thick, -deep], [x, y - thick, -deep], [x, y - thick, 0], dark)
      k.tri([u, v - thick, -deep], [x, y - thick, 0], [u, v - thick, 0], dark)
    })
  })
}

/** Grey plant room with a shallow curved top, along U or V. */
function plantRoom(k: Kit, along: 0 | 1, across: number, from: number, to: number, w = 4.4) {
  const y = 14.6,
    side = 16.3,
    rise = 0.55,
    d = to - from,
    n = 6
  const mid: Vec2 = along ? [across, (from + to) / 2] : [(from + to) / 2, across]
  k.at(mid[0], 0, mid[1], along ? Math.PI / 2 : 0, () => {
    const arc = Array.from({ length: n + 1 }, (_, i): Vec2 => {
      const t = i / n - 0.5
      return [t * (w + 0.5), side + rise * (1 - 4 * t * t)]
    })
    for (const s of [-1, 1])
      k.at(0, 0, 0, s > 0 ? 0 : Math.PI, () => {
        face(k, -d / 2, d / 2, y, side + 0.02, w / 2, plant)
        for (let x = -d / 2 + 1.2; x < d / 2; x += 1.2) face(k, x, x + 0.05, y, side, w / 2 + 0.012, seam)
      })
    arc.slice(1).forEach(([z, h], i) => {
      const [a, b] = arc[i],
        e = d / 2 + 0.2
      k.tri([-e, b, a], [-e, h, z], [e, h, z], seam)
      k.tri([-e, b, a], [e, h, z], [e, b, a], seam)
    })
    for (const s of [-1, 1])
      k.at((s * d) / 2, 0, 0, (s * Math.PI) / 2, () => {
        face(k, -w / 2, w / 2, y, side, 0, plant)
        arc.slice(1).forEach(([x, h], i) => {
          const [a, b] = arc[i]
          k.tri([a, side - 0.05, 0], [x, side - 0.05, 0], [x, h - 0.02, 0], plant)
          if (b > side) k.tri([a, side - 0.05, 0], [x, h - 0.02, 0], [a, b - 0.02, 0], plant)
        })
        for (let x = -w / 2 + 0.6; x < w / 2 - 0.1; x += 0.6) face(k, x, x + 0.04, y, side + 0.15, 0.012, seam)
      })
  })
}

/** Two lights with a grey panel over them, between the walls of an opening. */
function pair(k: Kit, x: number, w: number, y: number, h: number, z: number) {
  const head = y + h * 0.6
  face(k, x - w / 2, x + w / 2, y, head, z, glass)
  face(k, x - w / 2, x + w / 2, head, y + h, z + 0.02, panel)
  k.box(x, y + h * 0.3, z + 0.03, 0.07, h * 0.6, 0.06, frame)
  for (const v of [y + 0.04, head]) k.box(x, v, z + 0.03, w, 0.08, 0.07, frame)
  for (const s of [-1, 1])
    face(k, x + s * (w / 2 - 0.035) - 0.035, x + s * (w / 2 - 0.035) + 0.035, y, head, z + 0.05, frame)
  face(k, x - 0.02, x + 0.02, head + 0.05, y + h, z + 0.032, seam)
}

/** Stone courses that run across every brick wall. */
function courses(k: Kit, w: number) {
  k.box(0, (low + base) / 2, 0.02, w + 0.1, base - low, 0.14, pale)
  k.box(0, 4.62, 0.02, w + 0.08, 0.34, 0.12, stone)
  k.box(0, 8.42, 0.03, w + 0.14, 0.86, 0.2, stone)
  k.box(0, 8.93, 0.02, w + 0.3, 0.16, 0.38, pale)
}

const storeys: [y: number, h: number][] = [
  [1.45, 2.95],
  [5.1, 2.8],
]
/** Middle of each group of windows along a wall. */
const spread = (w: number, n: number) => Array.from({ length: n }, (_, i) => ((i + 0.5) / n - 0.5) * (w - 0.8))

/** Brick storeys with groups of four lights, each split by a round stone column. */
function range(k: Kit, w: number, groups: number[], wide = 5) {
  const edges = [-w / 2, ...groups.slice(1).map((x, i) => (x + groups[i]) / 2), w / 2]
  groups.forEach((x, i) => {
    let from = low
    for (const [j, [y, h]] of storeys.entries()) {
      const o: Opening = { x, y, w: wide, h },
        to = j ? parapet : 4.7
      pierced(k, edges[i], edges[i + 1], from, to, [o], brick, { depth: 0.24, lining: pale, sill: pale })
      const half = wide / 2 - 0.2
      for (const s of [-1, 1]) pair(k, x + s * (half / 2 + 0.2), half, y, h, -0.22)
      k.cyl(x, y + h / 2, -0.06, 0.17, 0.17, h, stone, 10)
      k.box(x, y - 0.09, 0.08, wide + 0.3, 0.18, 0.34, stone)
      from = to
    }
  })
}

/** Grey storey behind the parapet, up to the underside of the roof. */
function upper(k: Kit, a: Vec2, b: Vec2, windows: number[], from: Vec2) {
  const w = Math.hypot(b[0] - a[0], b[1] - a[1])
  if (w < 0.05) return
  const on = (x: number): Vec2 => [a[0] + ((b[0] - a[0]) * x) / w, a[1] + ((b[1] - a[1]) * x) / w],
    n = Math.max(1, Math.ceil(w / 0.8))
  const tops = Array.from(
    { length: n + 1 },
    (_, i): Vec2 => [(i / n) * w, over(on((i / n) * w)) - thick - 0.01]
  )
  // Merge the samples along each straight piece.
  const line = tops.filter(
    ([, y], i) => !i || i === n || Math.abs(2 * y - tops[i - 1][1] - tops[i + 1][1]) > 1e-3
  )
  k.at(a[0], 0, a[1], yawOf(a, b), () => {
    line.slice(1).forEach(([X, Y], i) => {
      const [x, y] = line[i]
      k.tri([x, parapet, 0], [X, parapet, 0], [X, Y, 0], panel)
      k.tri([x, parapet, 0], [X, Y, 0], [x, y, 0], panel)
    })
    for (let x = 1.2; x < w - 0.4; x += 1.2) face(k, x, x + 0.03, parapet, over(on(x)) - thick, 0.012, seam)
    const shift = (a[0] - from[0]) * ((b[0] - a[0]) / w) + (a[1] - from[1]) * ((b[1] - a[1]) / w)
    for (const at of windows) {
      const x = at - shift
      if (x < 1.1 || x > w - 1.1) continue
      face(k, x - 1.05, x + 1.05, 9.45, 10.95, 0.025, glass)
      k.box(x, 10.2, 0.045, 0.06, 1.5, 0.05, frame)
      for (const y of [9.43, 10.97]) k.box(x, y, 0.045, 2.16, 0.07, 0.06, frame)
    }
  })
}

/** End of a pavilion: a grey stair bay between stone pylons, with blank brick beside them. */
function gable(k: Kit, w: number, middle: number, door: boolean) {
  const half = 2.75,
    pylon = 1.5,
    top = eaves + pitch * run
  // The stone courses stop at the stair bay.
  for (const [l, r] of [
    [-w / 2, middle - half],
    [middle + half, w / 2],
  ])
    k.at((l + r) / 2, 0, 0, 0, () => courses(k, r - l - 0.06))
  face(k, -w / 2, middle - half, low, parapet, 0, brick)
  face(k, middle + half, w / 2, low, parapet, 0, brick)
  for (const s of [-1, 1]) {
    k.box(middle + s * (half + pylon / 2), (low + top) / 2, -0.55, pylon, top - low, 1.9, stone)
    for (let y = 1.2; y < top; y += 1.25)
      k.box(middle + s * (half + pylon / 2), y, -0.55, pylon + 0.012, 0.03, 1.912, '#c9bd9c')
    k.box(middle + s * (half + pylon / 2), top + 0.05, -0.55, pylon + 0.14, 0.12, 2.04, pale)
  }
  k.at(middle, 0, 0.12, 0, () => {
    face(k, -half, half, door ? 4 : low, top - 0.1, 0, panel)
    for (const x of [-1.38, 0, 1.38]) face(k, x - 0.02, x + 0.02, door ? 4 : low, top - 0.1, 0.012, seam)
    for (const y of [4.5, 8.1, 12.2]) face(k, -half, half, y, y + 0.05, 0.014, seam)
    const rows = door ? [5.35, 9.1] : [1.75, 5.35, 9.1]
    for (const y of rows)
      for (const s of [-1, 1]) {
        face(k, s * 1.38 - 1.2, s * 1.38 + 1.2, y, y + 1.5, 0.02, glass)
        for (const x of [-0.6, 0, 0.6]) k.box(s * 1.38 + x * 2, y + 0.75, 0.04, 0.06, 1.5, 0.05, frame)
        for (const v of [0, 1.5]) k.box(s * 1.38, y + v, 0.04, 2.46, 0.07, 0.06, frame)
      }
    // Louvred shade over the top storey
    k.box(0, 12.05, 0.5, 2 * half + 2.2, 0.1, 1.2, dark)
    for (const s of [-1, 1]) k.box(s * (half + 0.6), 11.9, 0.45, 0.07, 0.3, 1, dark)
    if (door) {
      const sill = 0.35 + low * 0.5
      glazedDoors(k, 0, sill, 2 * half, 4 - sill)
      k.box(0, 4.06, 0.66, 2 * half - 0.2, 0.06, 1.3, leaf)
      k.box(0, 4, 1.28, 2 * half - 0.2, 0.1, 0.08, frame)
    }
  })
  // Pale steel arms from the corner piers to the open verge
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 1.7)
    k.box(x, 9.3, -0.3, 0.3, 0.75, 0.3, stone)
    for (const t of [-1, 1]) {
      const u = x + t * 1.15,
        from = eaves + pitch * Math.min(run, Math.max(0, w / 2 + tip - Math.abs(u))) - thick
      k.rod(x, 9.55, -0.3, u, Math.max(9.9, from), -0.12, 0.075, steel, 8)
    }
  }
}

/** Glazed doors in a wide screen, with their floor at y. */
export function glazedDoors(k: Kit, x: number, y: number, w: number, h: number) {
  face(k, x - w / 2, x + w / 2, y, y + h, 0.01, glass)
  for (const u of [-w / 2 + 0.05, -1, 0, 1, w / 2 - 0.05]) k.box(x + u, y + h / 2, 0.04, 0.09, h, 0.08, frame)
  for (const v of [0.04, 2.3, h - 0.05]) k.box(x, y + v, 0.04, w, 0.09, 0.08, frame)
  for (const s of [-1, 1]) k.rod(x + s * 0.12, y + 0.8, 0.13, x + s * 0.12, y + 1.6, 0.13, 0.018, steel, 6)
}

/** Entrance front of the Gurdon Institute, with its doors up a flight of steps. */
export const entrance = { floor: 1, middle: 10.4, half: 3, landing: 1.25, out: 3.45 }
function front(k: Kit, w: number) {
  const { floor, middle } = entrance,
    x = middle - w / 2,
    half = 2.6
  const sides = [-w / 2 + 4.05, w / 2 - 4.25]
  for (const [i, u] of sides.entries()) {
    const [l, r] = i ? [x + half, w / 2] : [-w / 2, x - half]
    k.at((l + r) / 2, 0, 0, 0, () => range(k, r - l, [u - (l + r) / 2], 5.1))
    // The bands stop at the middle bay.
    k.at((l + r) / 2, 0, 0, 0, () => courses(k, r - l - 0.1))
  }
  k.at(x, 0, 0.02, 0, () => {
    face(k, -half, half, 4.6, parapet, 0, panel)
    face(k, -half, half, low, floor, 0, pale)
    glazedDoors(k, 0, floor, 2 * half, 3.6)
    for (const s of [-1, 1]) {
      k.at(s * 1.3, 0, 0, 0, () => {
        face(k, -1.05, 1.05, 5.5, 7.2, 0.02, glass)
        k.box(0, 6.35, 0.04, 0.06, 1.7, 0.05, frame)
        for (const v of [5.5, 7.2]) k.box(0, v, 0.04, 2.16, 0.07, 0.06, frame)
      })
      face(k, s * 1.3 - 0.02, s * 1.3 + 0.02, 7.3, 8.3, 0.012, seam)
    }
    k.box(0, 8.42, 0.03, 2 * half + 0.1, 0.5, 0.16, stone)
    k.box(0, 8.93, 0, 2 * half + 0.3, 0.16, 0.34, pale)
    // Green glass canopy on steel posts
    k.box(0, 4.52, 1.35, 5.3, 0.05, 2.5, leaf)
    for (const u of [-2.1, -0.7, 0.7, 2.1]) k.box(u, 4.44, 1.35, 0.07, 0.12, 2.5, frame)
    k.box(0, 4.42, 2.5, 5.3, 0.1, 0.1, frame)
    for (const s of [-1, 1]) k.cyl(s * 1.45, (floor + 4.4) / 2, 1.1, 0.07, 0.07, 4.4 - floor, frame, 10)
  })
}

/** Broad flight up to the doors between two brick parapets, with a ramp to the north. */
function steps(k: Kit, w: number, ground: number) {
  const { floor, middle, half, landing, out } = entrance,
    x = middle - w / 2,
    n = Math.round((floor - ground) / 0.165),
    going = (out - 0.15 - landing) / (n - 1)
  for (let i = 0; i < n; i++) {
    const y = floor - 0.01 - (i * (floor - ground)) / n,
      z = landing + i * going
    face(k, x - half, x + half, y - (floor - ground) / n - 0.02, y, z, 'portland:#e3d5b8')
    ledge(k, x - half, x + half, i ? z - going : 0, z, y, 'portland:#f6ead2')
  }
  for (const s of [-1, 1]) {
    const c = x + s * (half + 0.24),
      tall = floor + 0.95,
      short = ground + 0.95
    // A level piece at the top, the slope, then a pier at the foot
    k.box(c, (tall + ground - 0.3) / 2, landing / 2, 0.44, tall - ground + 0.3, landing, brick)
    k.box(c, tall + 0.05, landing / 2, 0.52, 0.1, landing, stone)
    for (const t of [-1, 1]) {
      const ring: P3[] = [
        [c + t * 0.22, ground - 0.3, landing],
        [c + t * 0.22, ground - 0.3, out - 0.5],
        [c + t * 0.22, short, out - 0.5],
        [c + t * 0.22, tall, landing],
      ]
      sheet(k, t > 0 ? [ring[1], ring[0], ring[3], ring[2]] : ring, brick)
    }
    sheet(
      k,
      [
        [c - 0.26, short + 0.1, out - 0.5],
        [c + 0.26, short + 0.1, out - 0.5],
        [c + 0.26, tall + 0.1, landing],
        [c - 0.26, tall + 0.1, landing],
      ],
      stone
    )
    k.box(c, (short + ground - 0.3) / 2, out - 0.25, 0.48, short - ground + 0.3, 0.5, brick)
    k.box(c, short + 0.12, out - 0.25, 0.6, 0.26, 0.6, stone)
    k.rod(c - s * 0.32, tall - 0.05, landing, c - s * 0.32, short - 0.02, out - 0.4, 0.025, steel, 6)
  }
  // Ramp along the wall, with stainless rails
  const [l, r] = [x + half + 0.48, w / 2 - 0.6],
    foot = ground + 0.02
  sheet(
    k,
    [
      [l, floor - 0.02, 1.6],
      [r, foot, 1.6],
      [r, foot, 0],
      [l, floor - 0.02, 0],
    ],
    pale
  )
  k.tri([l, ground - 0.3, 1.6], [r, ground - 0.3, 1.6], [l, floor - 0.02, 1.6], brick)
  k.tri([r, ground - 0.3, 1.6], [r, foot, 1.6], [l, floor - 0.02, 1.6], brick)
  for (const v of [0.55, 1]) k.rod(l, floor + v, 1.52, r, foot + v, 1.52, 0.022, steel, 6)
  for (let i = 0; i <= 5; i++) {
    const t = i / 5,
      y = floor + (foot - floor) * t
    k.rod(l + (r - l) * t, y - 0.03, 1.52, l + (r - l) * t, y + 1, 1.52, 0.022, steel, 6)
  }
  // The terrace on the other side of the flight
  const [a, b] = [-w / 2 + 0.3, x - half - 0.48]
  face(k, a, b, ground - 0.3, floor - 0.02, 1.6, brick)
  ledge(k, a, b, 0, 1.6, floor - 0.02, pale)
  cheek(k, a, ground - 0.3, floor - 0.02, 0, 1.6, -1, brick)
  for (const v of [0.55, 1]) k.rod(a, floor + v, 1.52, b, floor + v, 1.52, 0.022, steel, 6)
  for (let i = 0; i <= 4; i++)
    k.rod(a + ((b - a) * i) / 4, floor - 0.03, 1.52, a + ((b - a) * i) / 4, floor + 1, 1.52, 0.022, steel, 6)
}

/** Points of the outline moved indoors, with a mitre at each corner. */
const inner = outline.map((p, i): Vec2 => {
  const n = outline.length,
    [a, b] = [outline[(i + n - 1) % n], outline[(i + 1) % n]]
  const out = (p: Vec2, q: Vec2): Vec2 => {
    const d = Math.hypot(q[0] - p[0], q[1] - p[1])
    return [(p[1] - q[1]) / d, (q[0] - p[0]) / d]
  }
  const m = out(a, p),
    o = out(p, b),
    fit = setback / (1 + m[0] * o[0] + m[1] * o[1])
  return [p[0] - (m[0] + o[0]) * fit, p[1] - (m[1] + o[1]) * fit]
})

function walls(k: Kit, which: keyof typeof shares) {
  for (const [i, { kind, groups = 0, door = false }] of shares[which]) {
    const a = outline[i],
      b = outline[(i + 1) % outline.length],
      w = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (kind === 'party') {
      // The next building stands against this one.
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () =>
        face(k, -w / 2, w / 2, low, 12, 0, brick)
      )
      continue
    }
    const xs = kind === 'front' ? [4.05, entrance.middle, w - 4.25] : spread(w, groups).map((x) => x + w / 2)
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      if (kind === 'gable') {
        // The stair stands below the middle of the roof, not of the wall.
        const [u] = [(a[0] + b[0]) / 2],
          ridge = roofs
            .filter((r) => r.along === 1)
            .map((r) => (r.eaves[0] + r.eaves[1]) / 2)
            .sort((p, q) => Math.abs(p - u) - Math.abs(q - u))[0]
        gable(k, w, (ridge - u) * Math.sign(b[0] - a[0]), door)
      } else if (kind === 'front') front(k, w)
      else {
        if (groups && w > 7) range(k, w, spread(w, groups))
        else if (groups)
          for (const [j, [y, h]] of storeys.entries()) {
            const [from, to] = j ? [4.7, parapet] : [low, 4.7]
            pierced(k, -w / 2, w / 2, from, to, [{ x: 0, y, w: 2.2, h }], brick, {
              depth: 0.24,
              lining: pale,
              sill: pale,
            })
            pair(k, 0, 2.2, y, h, -0.22)
            k.box(0, y - 0.09, 0.08, 2.4, 0.18, 0.3, stone)
          }
        else face(k, -w / 2, w / 2, low, parapet, 0, brick)
        courses(k, w)
      }
    })
    // Flat stone top of the brick storeys, then the grey one
    const [p, q] = [inner[i], inner[(i + 1) % inner.length]]
    k.tri([a[0], parapet + 0.1, a[1]], [b[0], parapet + 0.1, b[1]], [q[0], parapet + 0.1, q[1]], pale)
    k.tri([a[0], parapet + 0.1, a[1]], [q[0], parapet + 0.1, q[1]], [p[0], parapet + 0.1, p[1]], pale)
    const pairs = kind === 'gable' ? [] : xs.flatMap((x) => [x - 1.3, x + 1.3])
    upper(k, p, q, pairs, a)
  }
}

/** Where the wings of the Sanger Building meet, 1.9 m in from the eaves of both. */
const valley = 42.7
type Line = [Vec2, Vec2]

function gurdonRoofs(k: Kit) {
  const [w, e] = spine,
    [a, b] = [w + run, e - run],
    party = 23.5
  // Each face stops at the valley where the next roof rises through it.
  const faces: Corner[][] = [
    [
      [-9.6, w, 0],
      [-6, w, 0],
      [3, a, run],
      [-9.6, a, run],
    ],
    [
      [18.9, w, 0],
      [party, w, 0],
      [party, a, run],
      [9.9, a, run],
    ],
    [
      [-0.6, e, 0],
      [21.9, e, 0],
      [party, e - 1.6, 1.6],
      [party, b, run],
      [-9.6, b, run],
    ],
    [
      [-9.6, a, run],
      [party, a, run],
      [party, b, run],
      [-9.6, b, run],
    ],
    // West wing
    [
      [-6, -40.8, 0],
      [-6, w, 0],
      [3, a, run],
      [3, -40.8, run],
    ],
    [
      [18.9, -40.8, 0],
      [18.9, w, 0],
      [9.9, a, run],
      [9.9, -40.8, run],
    ],
    [
      [3, -40.8, run],
      [3, a, run],
      [9.9, a, run],
      [9.9, -40.8, run],
    ],
    // East wing, with a hip at its west end beside the spine
    [
      [-23.1, w, 0],
      [-23.1, 16.4, 0],
      [-14.1, 16.4, run],
      [-14.1, a, run],
    ],
    [
      [-23.1, w, 0],
      [-9.6, w, 0],
      [-9.6, a, run],
      [-14.1, a, run],
    ],
    [
      [-0.6, e, 0],
      [-0.6, 16.4, 0],
      [-9.6, 16.4, run],
      [-9.6, b, run],
    ],
    [
      [-14.1, a, run],
      [-14.1, 16.4, run],
      [-9.6, 16.4, run],
      [-9.6, a, run],
    ],
  ]
  for (const face of faces) slope(k, face)
  const lines: Line[] = [
    [
      [-23.1, w],
      [-6, w],
    ],
    [
      [18.9, w],
      [party, w],
    ],
    [
      [-6, -40.8],
      [-6, w],
    ],
    [
      [18.9, w],
      [18.9, -40.8],
    ],
    [
      [-23.1, 16.4],
      [-23.1, w],
    ],
    [
      [-0.6, e],
      [-0.6, 16.4],
    ],
    [
      [21.9, e],
      [-0.6, e],
    ],
  ]
  for (const [p, q] of lines) outward(k, p, q)
  verge(k, roofs[1], -40.8)
  verge(k, roofs[2], 16.4)
  plantRoom(k, 0, -14.5, -7, party)
  plantRoom(k, 1, 6.45, -40, -34)
  plantRoom(k, 1, -11.85, -11, 14.8)
  // Raised roof over the entrance, with its own flat lid
  k.box(entrance.middle, 13.7, -4.2, 5, 2.6, 3.4, panel)
  k.box(entrance.middle, 15.1, -4, 5.9, 0.2, 4.4, dark)
  for (const x of [-1.6, 0, 1.6]) k.box(entrance.middle + x, 13.9, -2.49, 0.04, 2.2, 0.02, seam)
}
/** Eaves in either order. Their outside is the side away from the middle of both buildings. */
function outward(k: Kit, a: Vec2, b: Vec2) {
  // Along the ring, outdoors lies to the left of the walk from a to b.
  const [x, y] = [a[1] - b[1], b[0] - a[0]],
    inside = over([(a[0] + b[0]) / 2 - Math.sign(x) * 0.5, (a[1] + b[1]) / 2 - Math.sign(y) * 0.5])
  if (inside > eaves + 0.1) eave(k, a, b)
  else eave(k, b, a)
}

function sangerRoofs(k: Kit) {
  const [w, e] = spine,
    [a, b] = [w + run, e - run],
    from = 23.5,
    to = 49.8
  const faces: Corner[][] = [
    [
      [from, w, 0],
      [40.8, w, 0],
      [to, a, run],
      [from, a, run],
    ],
    [
      [30.9, b, run],
      [from, b, run],
      [from, e - 1.6, 1.6],
    ],
    [
      [to, b, run],
      [35.6, b, run],
      [valley, -0.7, 1.9],
    ],
    [
      [from, a, run],
      [to, a, run],
      [to, b, run],
      [from, b, run],
    ],
    // East wing. Its north slope meets that of the north wing.
    [
      [21.9, e, 0],
      [21.9, 16.95, 0],
      [30.9, 16.95, run],
      [30.9, b, run],
    ],
    [
      [44.6, 0.75, 0],
      [44.6, 16.95, 0],
      [35.6, 16.95, run],
      [35.6, 0.75, run],
    ],
    [
      [valley, -0.7, 1.9],
      [valley, 0.75, 1.9],
      [35.6, 0.75, run],
      [35.6, b, run],
    ],
    [
      [30.9, b, run],
      [30.9, 16.95, run],
      [35.6, 16.95, run],
      [35.6, b, run],
    ],
    // North wing, across the spine
    [
      [40.8, -39.9, 0],
      [40.8, w, 0],
      [to, a, run],
      [to, -39.9, run],
    ],
    [
      [valley, -0.7, 1.9],
      [valley, 0.75, 1.9],
      [to, 0.75, run],
      [to, b, run],
    ],
    [
      [65.8, -39.9, 0],
      [65.8, 0.75, 0],
      [56.8, 0.75, run],
      [56.8, -39.9, run],
    ],
    [
      [to, -39.9, run],
      [to, 0.75, run],
      [56.8, 0.75, run],
      [56.8, -39.9, run],
    ],
  ]
  for (const face of faces) slope(k, face)
  const lines: Line[] = [
    [
      [from, w],
      [40.8, w],
    ],
    [
      [40.8, w],
      [40.8, -39.9],
    ],
    [
      [65.8, -39.9],
      [65.8, 0.75],
    ],
    [
      [44.6, 0.75],
      [44.6, 16.95],
    ],
    [
      [21.9, 16.95],
      [21.9, e],
    ],
  ]
  for (const [p, q] of lines) outward(k, p, q)
  verge(k, roofs[3], 16.95)
  verge(k, roofs[4], 0.75)
  verge(k, roofs[4], -39.9)
  plantRoom(k, 0, -14.5, from, 42)
  plantRoom(k, 1, 33.25, -11, 15.3)
  plantRoom(k, 1, 53.3, -39, -31)
  plantRoom(k, 1, 53.3, -16, -5)
  // Flat link against the building to the north
  sheet(
    k,
    [
      [64.4, 12, -19.1],
      [69.5, 12, -19.1],
      [69.5, 12, -33.1],
      [64.4, 12, -33.1],
    ],
    'matte:#6d706f'
  )
}

/** Paint one of the two buildings from the frame of its block. */
export function laboratory(k: Kit, which: keyof typeof shares) {
  const lift = foundationLevel(gurdon) - foundationLevel(which === 'gurdon' ? gurdon : sanger)
  k.at(corner[0], lift, corner[1], turn, () => {
    walls(k, which)
    if (which === 'sanger') return sangerRoofs(k)
    gurdonRoofs(k)
    const w = Math.hypot(far[0] - corner[0], far[1] - corner[1])
    k.at(w / 2, 0, 0, 0, () => steps(k, w, -0.36))
  })
}
