import { ShapeUtils, Vector2 } from 'three'
import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { sheet, type P3 } from './placeParts'

// Walls with real openings, roofs and ironwork for the buildings east of Hills
// Road. A wall lies in the local XY plane and faces +Z. Sizes are metres.
export const white = '#e9e7df',
  black = 'matte:#24272a',
  iron = 'metal:#1f2326',
  gutter = 'metal:#33363a',
  pane = 'glass:#3d4a54',
  gravel = 'aggregate:#c6b79a'

/** Upright rectangle facing +Z: left, right, bottom, top, depth. */
export function flat(k: Kit, l: number, r: number, b: number, t: number, z: number, finish: string) {
  k.tri([l, b, z], [r, b, z], [r, t, z], finish)
  k.tri([l, b, z], [r, t, z], [l, t, z], finish)
}
/** Level rectangle facing down, such as a soffit. */
export function soffit(k: Kit, l: number, r: number, back: number, front: number, y: number, finish: string) {
  k.tri([l, y, front], [l, y, back], [r, y, back], finish)
  k.tri([l, y, front], [r, y, back], [r, y, front], finish)
}

/** Outlines run counter-clockwise from the lower left. X is the centre and Y the sill. */
export const rect = (x: number, y: number, w: number, h: number): Vec2[] => [
  [x - w / 2, y],
  [x + w / 2, y],
  [x + w / 2, y + h],
  [x - w / 2, y + h],
]
/** A segmental or round head of this rise. The height includes it. */
export function arched(x: number, y: number, w: number, h: number, rise = w / 2, n = 10): Vec2[] {
  const r = (w * w * 0.25 + rise * rise) / (2 * rise),
    half = Math.asin(Math.min(1, w / 2 / r))
  return [
    [x - w / 2, y],
    [x + w / 2, y],
    ...Array.from({ length: n + 1 }, (_, i): Vec2 => {
      const a = half * (1 - (2 * i) / n)
      return [x + r * Math.sin(a), y + h - r + r * Math.cos(a)]
    }),
  ]
}
/** Corners cut at 45 degrees: lower left, lower right, upper right, upper left. */
export function chamfered(x: number, y: number, w: number, h: number, cuts: number[]): Vec2[] {
  const [a, b, c, d] = cuts,
    [l, r, t] = [x - w / 2, x + w / 2, y + h]
  const corner = (p: Vec2[], size: number) => (size ? p : [p[2]])
  return [
    corner(
      [
        [l, y + a],
        [l + a, y],
        [l, y],
      ],
      a
    ),
    corner(
      [
        [r - b, y],
        [r, y + b],
        [r, y],
      ],
      b
    ),
    corner(
      [
        [r, t - c],
        [r - c, t],
        [r, t],
      ],
      c
    ),
    corner(
      [
        [l + d, t],
        [l, t - d],
        [l, t],
      ],
      d
    ),
  ].flatMap((p) => (p.length > 1 ? p.slice(0, 2) : p))
}

/** Move each side of a convex outline outwards, or inwards when negative. */
export function offset(ring: Vec2[], d: number): Vec2[] {
  const n = ring.length
  const area = ring.reduce((s, [x, z], i) => s + x * ring[(i + 1) % n][1] - z * ring[(i + 1) % n][0], 0)
  const s = (Math.sign(area) || 1) * d
  const out = ring.map((a, i): Vec2 => {
    const b = ring[(i + 1) % n],
      e = length(a, b)
    return [((b[1] - a[1]) / e) * s, ((a[0] - b[0]) / e) * s]
  })
  return ring.map(([x, z], i): Vec2 => {
    const u = out[(i + n - 1) % n],
      v = out[i]
    const scale = (d * d) / (d * d + u[0] * v[0] + u[1] * v[1])
    return [x + (u[0] + v[0]) * scale, z + (u[1] + v[1]) * scale]
  })
}

/** A plate with holes in the plane z. */
export function plate(k: Kit, ring: Vec2[], holes: Vec2[][], z: number, finish: string) {
  const points = [...ring, ...holes.flat()],
    turn = (line: Vec2[]) => line.map(([x, y]) => new Vector2(x, y))
  for (const [i, j, l] of ShapeUtils.triangulateShape(turn(ring), holes.map(turn))) {
    const [a, b, c] = [points[i], points[j], points[l]]
    const area = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
    if (Math.abs(area) < 1e-5) continue
    const [q, r] = area > 0 ? [b, c] : [c, b]
    k.tri([...a, z], [...q, z], [...r, z], finish)
  }
}

export type Opening = {
  ring: Vec2[]
  /** Depth of the reveal. */
  deep?: number
  lining?: string
  frame?: string
  rim?: number
  glass?: string
  /** Upright bars and rails, as shares of the width and height. */
  cols?: number[]
  rows?: number[]
  bar?: number
  sill?: string
  /** Share of the glass behind a drawn blind. */
  blind?: number
}
const spread = (n: number) => Array.from({ length: n - 1 }, (_, i) => (i + 1) / n)
/** Sash window with this many panes across and up. */
export const sash = (
  x: number,
  y: number,
  w: number,
  h: number,
  more: Partial<Opening> & { panes?: Vec2 } = {}
) => {
  const { panes: [across, up] = [3, 4], ...rest } = more
  return { ring: rect(x, y, w, h), cols: spread(across), rows: spread(up), sill: 'stone:#dcd5c4', ...rest }
}

/** Limits of an outline along a line across it. */
function across(ring: Vec2[], axis: 0 | 1, v: number): Vec2 {
  const cuts = ring.flatMap((a, i) => {
    const b = ring[(i + 1) % ring.length],
      t = (v - a[axis]) / (b[axis] - a[axis])
    return t >= 0 && t <= 1 ? [a[1 - axis] + (b[1 - axis] - a[1 - axis]) * t] : []
  })
  return [Math.min(...cuts), Math.max(...cuts)]
}

/** A wall with openings. Give its limits [left, right, base, top] or any outline. */
export function wall(
  k: Kit,
  outline: [number, number, number, number] | Vec2[],
  finish: string,
  openings: Opening[] = []
) {
  const ring =
    typeof outline[0] === 'number'
      ? (([l, r, b, t]) => rect((l + r) / 2, b, r - l, t - b))(outline as number[])
      : (outline as Vec2[])
  plate(
    k,
    ring,
    openings.map((o) => o.ring),
    0,
    finish
  )
  for (const o of openings) opening(k, o, finish)
}
export function opening(k: Kit, o: Opening, finish: string) {
  const { ring, deep = 0.11, lining = finish, frame = white, rim = 0.06, glass = pane } = o
  const { cols = [], rows = [], bar = 0.03, sill, blind = 0 } = o
  const xs = ring.map(([x]) => x),
    ys = ring.map(([, y]) => y)
  const [l, r, b, t] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  const inner = offset(ring, -rim),
    z = -deep
  plate(k, ring, [], z, glass)
  if (blind) flat(k, l + rim, r - rim, t - (t - b) * blind, t - rim, z + 0.006, '#d9d4c6')
  ring.forEach((p, i) => {
    const j = (i + 1) % ring.length,
      q = ring[j]
    sheet(
      k,
      [
        [...p, 0],
        [...q, 0],
        [...q, z],
        [...p, z],
      ],
      lining
    )
    sheet(
      k,
      [
        [...p, z + 0.03],
        [...q, z + 0.03],
        [...inner[j], z + 0.03],
        [...inner[i], z + 0.03],
      ],
      frame
    )
  })
  for (const c of cols) {
    const x = l + (r - l) * c,
      [low, high] = across(inner, 0, x)
    flat(k, x - bar / 2, x + bar / 2, low, high, z + 0.018, frame)
  }
  for (const c of rows) {
    const y = b + (t - b) * c,
      [left, right] = across(inner, 1, y),
      // The meeting rail of a sash is thicker than a glazing bar.
      half = Math.abs(c - 0.5) < 0.01 ? 0.026 : bar / 2
    flat(k, left, right, y - half, y + half, z + 0.022, frame)
  }
  if (sill) k.box((l + r) / 2, b - 0.04, 0.02, r - l + 0.16, 0.08, 0.16, sill)
}

/** Open louvred shutters either side of a window. */
export function shutters(k: Kit, x: number, y: number, w: number, h: number) {
  for (const s of [-1, 1]) {
    const c = x + s * (w / 2 + 0.27),
      n = Math.round(h / 0.16)
    k.box(c, y + h / 2, 0.03, 0.48, h + 0.06, 0.05, black)
    for (let i = 0; i < n; i++) {
      const low = y + 0.05 + (i * (h - 0.1)) / n
      flat(k, c - 0.19, c + 0.19, low, low + 0.045, 0.058, 'matte:#3c4146')
    }
  }
}

/** Four sides of a rectangle, clockwise from the front. +X runs left to right on each. */
export function sides(
  k: Kit,
  [l, r]: Vec2,
  [back, front]: Vec2,
  paint: (w: number, side: 'front' | 'right' | 'back' | 'left') => void
) {
  const x = (l + r) / 2,
    z = (back + front) / 2
  k.at(x, 0, front, 0, () => paint(r - l, 'front'))
  k.at(r, 0, z, Math.PI / 2, () => paint(front - back, 'right'))
  k.at(x, 0, back, Math.PI, () => paint(r - l, 'back'))
  k.at(l, 0, z, -Math.PI / 2, () => paint(front - back, 'left'))
}
/** Plan of a rectangle in the order that roofs need. */
export const plan = ([l, r]: Vec2, [back, front]: Vec2): Vec2[] => [
  [l, front],
  [r, front],
  [r, back],
  [l, back],
]

/** Hipped roof over a convex plan, rising over `run` to a flat or a ridge. */
export function hipped(
  k: Kit,
  ring: Vec2[],
  roof: { eaves: number; top: number; run: number; finish: string; over?: number; trim?: string; lead?: string }
) {
  const { eaves, top, run, finish, over = 0.4, trim = white, lead = 'metal:#868b90' } = roof
  const drop = eaves - ((top - eaves) / run) * over
  const at = (d: number, y: number) => offset(ring, d).map(([x, z]): P3 => [x, y, z])
  const low = at(over, drop),
    high = at(-run, top),
    under = at(over, drop - 0.16),
    wall = at(-0.02, drop - 0.16)
  ring.forEach((_, i) => {
    const j = (i + 1) % ring.length
    sheet(k, [low[i], low[j], high[j], high[i]], finish)
    sheet(k, [under[i], under[j], low[j], low[i]], trim)
    sheet(k, [under[i], wall[i], wall[j], under[j]], trim)
    const [a, b] = [low[i], low[j]]
    k.at((a[0] + b[0]) / 2, drop - 0.02, (a[2] + b[2]) / 2, yawOf([a[0], a[2]], [b[0], b[2]]), () =>
      k.box(0, 0, 0.05, Math.hypot(b[0] - a[0], b[2] - a[2]) + 0.1, 0.09, 0.1, gutter)
    )
  })
  deck(
    k,
    high.map(([x, , z]): Vec2 => [x, z]),
    top,
    lead
  )
}

/** Brick stack with corbelled courses. The pots stand along the longer side. */
export function chimney(
  k: Kit,
  [x, z]: Vec2,
  [w, d]: Vec2,
  [from, top]: Vec2,
  brick: string,
  { pots = 4, clay = '#c9a577', yaw = 0 } = {}
) {
  k.at(x, 0, z, yaw, () => {
    k.box(0, (from + top) / 2, 0, w, top - from, d, brick)
    k.box(0, top - 0.38, 0, w + 0.08, 0.1, d + 0.08, brick)
    k.box(0, top - 0.16, 0, w + 0.16, 0.24, d + 0.16, brick)
    const long = w >= d,
      gap = (Math.max(w, d) - 0.1) / pots
    for (let i = 0; i < pots; i++) {
      const s = (i - (pots - 1) / 2) * gap
      k.cyl(long ? s : 0, top + 0.18, long ? 0 : s, 0.1, 0.13, 0.42, clay, 8)
    }
  })
}

/** Down pipe with a hopper on the current wall. */
export function pipe(k: Kit, x: number, base: number, top: number) {
  k.box(x, (base + top) / 2, 0.06, 0.09, top - base, 0.09, gutter)
  k.box(x, top - 0.1, 0.08, 0.2, 0.22, 0.14, gutter)
}

/** Slim three-sided bar, which costs half as much as a box. */
export function bar(k: Kit, x: number, b: number, t: number, z: number, tint = iron, r = 0.012) {
  const p: Vec2[] = [
    [x - r, z + r * 0.6],
    [x + r, z + r * 0.6],
    [x, z - r],
  ]
  p.forEach((a, i) => {
    const c = p[(i + 1) % 3]
    k.tri([a[0], b, a[1]], [c[0], b, c[1]], [c[0], t, c[1]], tint)
    k.tri([a[0], b, a[1]], [c[0], t, c[1]], [a[0], t, a[1]], tint)
  })
}

/** Upright iron bars between two rails on the ground. `from` lifts them onto a wall. */
export function railings(
  k: Kit,
  a: Vec2,
  b: Vec2,
  height: number,
  { from = 0.06, pitch = 0.13, posts = 2.4 } = {}
) {
  const d = length(a, b),
    n = Math.max(1, Math.round(d / pitch)),
    m = Math.max(1, Math.round(d / posts))
  terrain(k, () =>
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      const top = from + height
      for (let i = 1; i < n; i++) bar(k, (i / n - 0.5) * d, from, top + 0.09, 0)
      for (const y of [from + 0.06, top - 0.06]) k.box(0, y, 0, d, 0.04, 0.02, iron)
      for (let i = 0; i <= m; i++)
        k.box((i / m - 0.5) * d, from + height / 2, 0, 0.05, height + 0.12, 0.05, iron)
    })
  )
}

/** Square brick pier with a stone or brick cap. */
export function pier(
  k: Kit,
  [x, z]: Vec2,
  yaw: number,
  size: number,
  height: number,
  brick: string,
  cap: string
) {
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      k.box(0, height / 2 - 0.15, 0, size, height + 0.3, size, brick)
      k.box(0, height + 0.05, 0, size + 0.12, 0.1, size + 0.12, cap)
      k.box(0, height + 0.13, 0, size - 0.06, 0.08, size - 0.06, cap)
    })
  )
}

/** Run a painter from a corner of the map with +X along one side of a site. */
export function onSite(k: Kit, a: Vec2, b: Vec2, paint: () => void) {
  k.at(a[0], 0, a[1], yawOf(a, b), paint)
}

/** Level face of any outline: a flat roof, or a ceiling seen from under it. */
export function deck(k: Kit, ring: Vec2[], y: number, finish: string, under = false) {
  const line = ring.map(([x, z]) => new Vector2(x, z))
  for (const face of ShapeUtils.triangulateShape(line, [])) {
    const [a, b, c] = face.map((i) => ring[i])
    const down = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0
    const p = down !== under ? [a, c, b] : [a, b, c]
    k.tri([p[0][0], y, p[0][1]], [p[1][0], y, p[1][1]], [p[2][0], y, p[2][1]], finish)
  }
}
