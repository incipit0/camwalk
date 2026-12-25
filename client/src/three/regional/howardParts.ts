import type { Feature, Vec2 } from '../../geo'
import { masonry, panel, stroke } from '../blocks/botolphMasonry'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import {
  course,
  doorSteps,
  eared,
  georgian,
  greyed,
  iron,
  ketton,
  ledge,
  oakDoors,
  patches,
  stained,
  wall as ashlarWall,
  weathered,
  type Hole,
} from './downingEast'
import { sheet, type P3 } from './placeParts'

// Shared by the buildings of Howard Court at Downing College and by the hotel and
// the three old houses beside it on Trumpington Street. Sizes are metres. Unless
// noted, parts are in the frame of one wall: X from its left end as seen from
// outdoors, +Z outdoors and Y above the building's own ground.
export const terry = 'portland:#efe5d1',
  dressing = 'portland:#efeadf',
  slate = 'slate:#7f8692',
  lead = 'metal:#b4b8bb',
  felt = 'matte:#6d6f6e',
  white = '#efece4',
  cream = '#e2d9c3',
  black = 'metal:#1d1f20',
  joinery = 'matte:#1f2122'
const glass = ['glass:#354153', 'glass:#2e3643', 'glass:#3d4958', 'glass:#354153']

/** Depth of the walls below the building's own ground, so that none stands clear of a slope. */
export const foot = -0.35

/** The corners of a site in the frame of one edge, with the ground outside it above the floor. */
export function framed(
  k: Kit,
  site: Feature,
  edge: number,
  paint: (ring: Vec2[], grade: (x: number, z?: number) => number) => void
) {
  const { points } = site,
    [a, b] = [points[edge], points[(edge + 1) % points.length]],
    w = length(a, b),
    [c, s] = [(b[0] - a[0]) / w, (b[1] - a[1]) / w],
    level = foundationLevel(site)
  const ring = points.map(([x, z]): Vec2 => {
    const [u, v] = [x - a[0], z - a[1]]
    return [u * c + v * s, v * c - u * s]
  })
  k.at(a[0], 0, a[1], yawOf(a, b), () =>
    paint(ring, (x, z = 0.3) => (k.scope === 'building' ? 0 : k.ground(x, z) - level))
  )
}

/** Work in the frame of a wall between two points of the present one. */
export const onWall = (k: Kit, p: Vec2, q: Vec2, paint: (w: number) => void) =>
  k.at(p[0], 0, p[1], yawOf(p, q), () => paint(length(p, q)))

/** Wall between two points of the present frame, with real openings. `paint` runs in its own frame. */
export function wall(
  k: Kit,
  p: Vec2,
  q: Vec2,
  [low, high]: Vec2,
  finish: string,
  holes: Hole[] = [],
  paint?: (w: number) => void,
  lining = finish
) {
  // Rounded, so that two equal heights never leave a sliver between them
  const mm = (n: number) => Math.round(n * 1000) / 1000
  onWall(k, p, q, (w) => {
    if (!holes.length && high - low < 1) panel(k, w / 2, (low + high) / 2, 0, w, high - low, finish)
    else
      k.at(w / 2, 0, 0, 0, () =>
        masonry(
          k,
          w,
          low,
          high,
          finish,
          holes.map((o) => ({ depth: 0.13, ...o, x: o.x - w / 2, sill: mm(o.sill), head: mm(o.head) })),
          lining
        )
      )
    paint?.(w)
  })
}

/** Flat outline facing +Z, convex and anticlockwise. Corners that meet are dropped. */
export function plate(k: Kit, outline: Vec2[], z: number, finish: string) {
  const ring = outline.filter((p, i) => length(p, outline[(i || outline.length) - 1]) > 1e-3)
  for (let i = 2; i < ring.length; i++) k.tri([...ring[0], z], [...ring[i - 1], z], [...ring[i], z], finish)
}

/** Points along a round or elliptical head, from left to right. */
export const curve = (x: number, half: number, spring: number, rise: number, n = 10): Vec2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const t = Math.PI * (1 - i / n)
    return [x + half * Math.cos(t), spring + rise * Math.sin(t)]
  })

/** Closes the corners of a square opening to leave an arched head, and lines the arch. */
export function archTop(
  k: Kit,
  { x, w, head, depth = 0.13 }: Hole,
  rise: number,
  finish: string,
  lining = finish
) {
  const line = curve(x, w / 2, head - rise, rise)
  let run = 0
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      next = run + length(a, b)
    plate(k, [a, b, [b[0], head], [a[0], head]], 0, finish)
    const uv: Vec2[] = [
      [run, 0],
      [next, 0],
      [next, depth],
      [run, depth],
    ]
    k.tri([...a, -depth], [...b, -depth], [...b, 0], lining, [uv[0], uv[1], uv[2]])
    k.tri([...a, -depth], [...b, 0], [...a, 0], lining, [uv[0], uv[2], uv[3]])
    run = next
  })
}

/** A ring of voussoirs round an arched head, just in front of the wall. */
export function archRing(
  k: Kit,
  x: number,
  half: number,
  spring: number,
  rise: number,
  high: number,
  finish: string
) {
  const [low, top] = [curve(x, half, spring, rise), curve(x, half + high, spring, rise + high)]
  for (let i = 1; i < low.length; i++) plate(k, [low[i - 1], low[i], top[i], top[i - 1]], 0.012, finish)
}

type Panes = {
  across?: number
  up?: number
  kind?: 'sash' | 'casement' | 'fixed'
  frame?: string
  tint?: string
}
/** Glass, frame and thin bars in an opening. A sash has a meeting rail and a casement a middle stile. */
export function light(k: Kit, { x, w, sill, head, depth = 0.13 }: Hole, look: Panes = {}) {
  const {
    across = 3,
    up = 4,
    kind = 'sash',
    frame = white,
    tint = glass[Math.abs(Math.round(x * 7 + sill * 3)) % glass.length],
  } = look
  const h = head - sill,
    y = (sill + head) / 2,
    z = -depth
  panel(k, x, y, z, w, h, tint)
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - 0.035), y, z + 0.03, 0.07, h, 0.06, frame)
    panel(k, x, y + s * (h / 2 - 0.035), z + 0.05, w - 0.14, 0.07, frame)
  }
  if (kind === 'sash') k.box(x, y, z + 0.035, w - 0.12, 0.06, 0.07, frame)
  if (kind === 'casement') k.box(x, y, z + 0.035, 0.09, h - 0.12, 0.07, frame)
  for (let i = 1; i < across; i++)
    if (kind !== 'casement' || 2 * i !== across)
      panel(k, x + (i / across - 0.5) * (w - 0.06), y, z + 0.03, 0.028, h - 0.1, frame)
  for (let i = 1; i < up; i++)
    if (kind !== 'sash' || 2 * i !== up) panel(k, x, sill + (i * h) / up, z + 0.032, w - 0.1, 0.028, frame)
}

/** Projecting sill below an opening. */
export const shelf = (k: Kit, { x, w, sill }: Hole, finish: string, out = 0.09, high = 0.11) =>
  k.box(x, sill - high / 2, out / 2 - 0.03, w + 0.2, high, out + 0.06, finish)

/** Square corner blocks, long and short by turns, seen on both faces of an outer corner at (x, z). */
export function quoins(k: Kit, x: number, z: number, [low, high]: Vec2, right: boolean, finish = dressing) {
  const n = Math.round((high - low) / 0.36),
    rise = (high - low) / n,
    out = 0.025
  for (let i = 0; i < n; i++) {
    const [w, d] = i % 2 ? [0.56, 0.36] : [0.36, 0.56]
    k.box(
      x + (right ? out - w / 2 : w / 2 - out),
      low + (i + 0.5) * rise,
      z + out - d / 2,
      w,
      rise - 0.012,
      d,
      finish
    )
  }
}

/** Plain Tuscan column on a square base. */
export function tuscan(k: Kit, x: number, z: number, top: number, r: number, finish: string, base = -0.1) {
  const wide = 2.5 * r
  k.box(x, (base + 0.12) / 2, z, wide, 0.12 - base, wide, finish)
  k.cyl(x, 0.17, z, 1.06 * r, 1.22 * r, 0.1, finish, 16)
  k.cyl(x, (top - 0.02) / 2, z, 0.86 * r, r, top - 0.46, finish, 16)
  k.cyl(x, top - 0.35, z, 0.96 * r, 0.96 * r, 0.045, finish, 16)
  k.cyl(x, top - 0.14, z, 1.2 * r, 0.88 * r, 0.12, finish, 16)
  k.box(x, top - 0.04, z, wide, 0.08, wide, finish)
}

/** Square lantern on a short bracket, with frosted glass between four corner bars. */
export function wallLantern(k: Kit, x: number, y: number, w: number, metal: string) {
  const z = 0.15 + w / 2,
    h = 1.6 * w,
    edge = w / 2
  k.box(x, y + h / 2 + 0.06, z / 2, 0.03, 0.03, z, joinery)
  k.box(x, y, z, w - 0.03, h, w - 0.03, 'matte:#cfc6ad')
  for (const s of [-1, 1]) for (const t of [-1, 1]) k.box(x + s * edge, y, z + t * edge, 0.022, h, 0.022, metal)
  k.cyl(x, y + h / 2 + 0.07, z, 0.02, 0.92 * w, 0.14, metal, 4, 0, Math.PI / 4)
  k.box(x, y - h / 2 - 0.015, z, w + 0.03, 0.035, w + 0.03, metal)
}

/**
 * Roof slope from its eaves edge to its top edge or top corner. It is laid in lifts below
 * the 2.72 m at which `sheet` would cut it, because that cut can drop the upper part.
 */
export function slope(k: Kit, [a, b, q, p = q]: P3[], finish = slate) {
  const tall = Math.max(
      ...[a[0] - p[0], b[0] - q[0]].map((x, i) => Math.hypot(x, [a, b][i][1] - q[1], [a, b][i][2] - q[2]))
    ),
    n = Math.ceil(tall / 2.6)
  const at = (from: P3, to: P3, t: number) => from.map((v, i) => v + (to[i] - v) * t) as P3
  for (let i = 0; i < n; i++) {
    const [low, high] = [i / n, (i + 1) / n]
    sheet(k, [at(a, p, low), at(b, q, low), at(b, q, high), at(a, p, high)], finish)
  }
}

type Plan = { x: Vec2; z: Vec2 }
/** Hipped slates over a rectangle, from the outer edge of the eaves. Lead covers the ridge and hips. */
export function hips(
  k: Kit,
  { x: [l, r], z: [back, front] }: Plan,
  [eaves, ridge]: Vec2,
  [near, far]: Vec2,
  finish = slate
) {
  const mid = (back + front) / 2
  const [a, b, c, d]: P3[] = [
      [l, eaves, front],
      [r, eaves, front],
      [r, eaves, back],
      [l, eaves, back],
    ],
    [p, q]: P3[] = [
      [l + near, ridge, mid],
      [r - far, ridge, mid],
    ]
  for (const face of [
    [a, b, q, p],
    [c, d, p, q],
    [b, c, q],
    [d, a, p],
  ])
    slope(k, face, finish)
  for (const [u, v] of [
    [p, q],
    [a, p],
    [d, p],
    [b, q],
    [c, q],
  ])
    k.rod(...u, ...v, 0.07, lead, 5)
}

/** White boxed eaves on all four sides of a rectangle, with a row of blocks below them. */
export function boxedEaves(
  k: Kit,
  { x: [l, r], z: [back, front] }: Plan,
  y: number,
  over: number,
  pitch: number
) {
  const [mid, deep] = [(l + r) / 2, (back + front) / 2],
    [w, d] = [r - l, front - back]
  for (const s of [-1, 1]) {
    k.box(mid, y + 0.07, (s > 0 ? front : back) + (s * over) / 2, w + 2 * over, 0.14, over, white)
    k.box((s > 0 ? r : l) + (s * over) / 2, y + 0.07, deep, over, 0.14, d, white)
  }
  const n = Math.round(w / pitch),
    m = Math.round(d / pitch)
  for (const s of [-1, 1]) {
    for (let i = 0; i <= n; i++)
      k.box(
        l + 0.1 + (i * (w - 0.2)) / n,
        y - 0.07,
        (s > 0 ? front : back) + s * 0.36 * over,
        0.15,
        0.14,
        0.72 * over,
        white
      )
    for (let i = 1; i < m; i++)
      k.box((s > 0 ? r : l) + s * 0.36 * over, y - 0.07, back + (i * d) / m, 0.72 * over, 0.14, 0.15, white)
  }
}

/** Level surface facing up. */
export const deck = (k: Kit, { x: [l, r], z: [back, front] }: Plan, y: number, finish: string) =>
  sheet(
    k,
    [
      [l, y, front],
      [r, y, front],
      [r, y, back],
      [l, y, back],
    ],
    finish
  )

/** Round pipe on a wall, with a square head. */
export function downpipe(k: Kit, x: number, [low, high]: Vec2, finish = black) {
  k.rod(x, low, 0.09, x, high - 0.2, 0.09, 0.05, finish, 6)
  k.box(x, high - 0.12, 0.11, 0.26, 0.24, 0.2, finish)
}

/** Spear-topped railing on a stone kerb, along a line on the ground. */
export function railing(k: Kit, line: Vec2[], high = 1.2, kerb = 0.25) {
  line.slice(1).forEach((q, j) => {
    const p = line[j],
      n = Math.max(1, Math.round(length(p, q) / 0.14))
    onWall(k, p, q, (w) => {
      k.box(w / 2, kerb / 2 - 0.1, 0, w + 0.05, kerb + 0.2, 0.26, 'stone:#a39a89')
      for (const y of [kerb + 0.09, high - 0.15]) k.box(w / 2, y, 0, w, 0.035, 0.03, iron)
      for (let i = 0; i < n; i++) {
        const x = ((i + 0.5) * w) / n
        k.box(x, (kerb + high) / 2 - 0.05, 0, 0.02, high - kerb - 0.08, 0.02, iron)
        k.cyl(x, high - 0.045, 0, 0, 0.024, 0.11, iron, 4)
      }
    })
  })
}

/** Iron balconette with a lattice of crossed bars. The opening stands behind it. */
export function balconette(k: Kit, x: number, y: number, w: number) {
  const [h, out] = [0.92, 0.34]
  k.box(x, y - 0.05, out / 2, w, 0.07, out, 'stone:#8c8474')
  const grid = (wide: number) => {
    for (const v of [0.03, h]) panel(k, 0, y + v, 0, wide, 0.04, iron)
    const n = Math.max(1, Math.round(wide / 0.42)),
      step = wide / n
    for (let i = 0; i < n; i++)
      for (const s of [-1, 1])
        stroke(
          k,
          (i + 0.5 - s / 2) * step - wide / 2,
          y,
          (i + 0.5 + s / 2) * step - wide / 2,
          y + h,
          0.004,
          0.026,
          iron
        )
    for (const s of [-1, 1]) panel(k, (s * wide) / 2, y + h / 2, 0.003, 0.035, h, iron)
  }
  k.at(x, 0, out, 0, () => grid(w))
  for (const s of [-1, 1]) k.at(x + (s * w) / 2, 0, out / 2, (s * Math.PI) / 2, () => grid(out))
}

/** Tall square stack with a banded head and clay pots along X or along Z. */
export function stack(
  k: Kit,
  [x, z]: Vec2,
  [low, top]: Vec2,
  [w, d]: Vec2,
  finish: string,
  { cap = finish, pots = 0, pot = '#b0683f' } = {}
) {
  k.box(x, (low + top) / 2, z, w, top - low, d, finish)
  k.box(x, top - 0.24, z, w + 0.1, 0.12, d + 0.1, cap)
  k.box(x, top - 0.05, z, w + 0.16, 0.1, d + 0.16, cap)
  for (let i = 0; i < pots; i++) {
    const t = (i - (pots - 1) / 2) * 0.36
    k.cyl(x + (w > d ? t : 0), top + 0.2, z + (w > d ? 0 : t), 0.1, 0.13, 0.4, pot, 8)
  }
}

/** Tall tapered planter with a clipped box ball. */
export function boxTub(k: Kit, x: number, z: number, y = 0, high = 0.78) {
  k.cyl(x, y + high / 2 - 0.02, z, 0.4, 0.29, high + 0.04, joinery, 4, 0, Math.PI / 4)
  k.ball(x, y + high + 0.17, z, 0.28, 0.27, 0.28, 'foliage:#5a7a3a')
}

/** Middle of a bay. A door has the height of its sill, and `step` where no other file draws its steps. */
export type Bay = { x: number; door?: number; step?: boolean }
export const bays = (
  first: number,
  pitch: number,
  n: number,
  doors: Record<number, Omit<Bay, 'x'>> = {}
): Bay[] => Array.from({ length: n }, (_, i) => ({ x: first + i * pitch, ...doors[i] }))
/**
 * One front of the West Range in Ketton stone: two storeys of six over six sashes
 * below a full entablature, drawn as on the East Range across the quad.
 */
export function quadFront(
  k: Kit,
  p: Vec2,
  q: Vec2,
  top: number,
  at: Bay[],
  { ends = [1, 1] as Vec2, seed = 1, pilasters = [] as number[] } = {}
) {
  const lower = at.map(
      ({ x, door }): Hole =>
        door === undefined
          ? { x, w: 1.15, sill: 0.95, head: 3.3 }
          : { x, w: 1.35, sill: door, head: 3.36, depth: 0.24 }
    ),
    upper = at.map(({ x }): Hole => ({ x, w: 1.15, sill: top - 3.85, head: top - 1.75 })),
    holes = [...lower, ...upper]
  ashlarWall(k, p, q, [foot, top - 0.1], ketton, holes, (w) => {
    let left = -ends[0] * 0.05
    const doors = at.filter((b) => b.door !== undefined).map((b) => b.x)
    for (const right of [...doors, w + ends[1] * 0.05 + 0.92]) {
      k.box((left + right - 0.92) / 2, (foot + 0.75) / 2, 0, right - 0.92 - left, 0.75 - foot, 0.1, stained)
      left = right + 0.92
    }
    at.forEach(({ door, step }, i) => {
      georgian(k, upper[i])
      ledge(k, upper[i])
      if (door === undefined) return georgian(k, lower[i])
      oakDoors(k, lower[i])
      eared(k, lower[i])
      eared(k, upper[i], upper[i].sill, 0.17)
      if (step) doorSteps(k, lower[i].x, door, 1)
    })
    for (const x of pilasters) {
      k.box(x, (0.75 + top - 1.55) / 2, 0.03, 0.55, top - 2.3, 0.1, ketton)
      k.box(x, top - 1.62, 0.05, 0.65, 0.14, 0.16, greyed)
    }
    for (const [low, high, out, finish] of [
      [1.5, 1.27, 0.03, ketton],
      [1.27, 1.03, 0.05, ketton],
      [1.03, 0.8, 0.07, ketton],
      [0.8, 0.73, 0.13, greyed],
      [0.38, 0.28, 0.13, ketton],
      [0.28, 0.08, 0.42, ketton],
      [0.08, 0, 0.48, weathered],
    ] as const)
      course(k, w, [top - low, top - high], out, finish, [ends[0] * out, ends[1] * out])
    patches(k, w, [0.8, top - 1.7], holes, Math.round(w * 1.5), seed)
  })
}
