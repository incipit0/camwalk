import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { sheet, type P3 } from './placeParts'
import { cutFace } from './stEdmundsChapelStone'

// Masonry shared by St Barnabas Church, its former Institute and school, and
// the Bath House across Mill Road. Walls are single faces with real openings.
export const stone = 'portland:#dfd0b0',
  coping = 'portland:#cdc1a8'
const shade = 'portland:#b5a689',
  leads = 'leaded:#434a55',
  white = '#ebe8df'

/** Stand at the left end of a wall seen from outdoors, with +X along it and +Z outwards. */
export const face = (k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) =>
  k.at(a[0], 0, a[1], yawOf(a, b), () => paint(length(a, b)))

/** One wall with openings. The outline is in metres along the wall, then up. */
export const masonry = (k: Kit, outline: Vec2[], holes: Vec2[][], finish: string) =>
  cutFace(k, outline, holes, finish)

/** A roof slope of any order of corners, with its courses along the first edge. */
export function slope(k: Kit, corners: P3[], finish: string) {
  const [a, b] = corners,
    c = corners[corners.length - 1]
  const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])
  sheet(k, up > 0 ? corners : [b, a, ...corners.slice(2).reverse()], finish)
}

/** Flat band of stone or lead along a line on the wall, from depth z to z + d. */
export function strip(k: Kit, line: Vec2[], half: number, z: number, d: number, finish: string) {
  const closed = length(line[0], line[line.length - 1]) < 1e-6
  const points = closed ? line.slice(0, -1) : line,
    n = points.length
  const normal = (a: Vec2, b: Vec2): Vec2 => [(a[1] - b[1]) / length(a, b), (b[0] - a[0]) / length(a, b)]
  const edge = points.map((p, i) => {
    const before = i || closed ? points[(i + n - 1) % n] : undefined,
      after = i < n - 1 || closed ? points[(i + 1) % n] : undefined
    const m = normal(before ?? p, before ? p : after!),
      o = normal(after ? p : before!, after ?? p)
    const mitre = half / Math.max(0.5, 1 + m[0] * o[0] + m[1] * o[1])
    return [1, -1].map((s): Vec2 => [p[0] + s * (m[0] + o[0]) * mitre, p[1] + s * (m[1] + o[1]) * mitre])
  })
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const [a, b] = edge[i],
      [p, q] = edge[(i + 1) % n],
      run = length(points[i], points[(i + 1) % n])
    const front = z + d
    k.tri([...b, front], [...q, front], [...p, front], finish)
    k.tri([...b, front], [...p, front], [...a, front], finish)
    for (const [u, v] of [
      [a, p],
      [q, b],
    ]) {
      const uv: Vec2[] = [
        [0, 0],
        [run, 0],
        [run, d],
        [0, d],
      ]
      k.tri([...u, front], [...v, front], [...v, z], finish, [uv[0], uv[1], uv[2]])
      k.tri([...u, front], [...v, z], [...u, z], finish, [uv[0], uv[2], uv[3]])
    }
  }
}

const circle = (x: number, y: number, r: number, n: number): Vec2[] =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = ((i % n) / n + 0.25) * 2 * Math.PI
    return [x + r * Math.cos(a), y + r * Math.sin(a)]
  })

/** Head of an equilateral arch from right to left. Each side is struck from the other springing. */
const head = (x: number, spring: number, w: number, n: number): Vec2[] => {
  const arc = Array.from({ length: n }, (_, i): Vec2 => {
    const a = (i / n) * (Math.PI / 3)
    return [w * Math.cos(a) - w / 2, w * Math.sin(a)]
  })
  return [
    ...arc.map(([u, v]): Vec2 => [x + u, spring + v]),
    [x, spring + w * Math.sin(Math.PI / 3)],
    ...arc.reverse().map(([u, v]): Vec2 => [x - u, spring + v]),
  ]
}

export type Light = {
  x: number
  sill: number
  spring: number
  /** Clear width of the glass, and of the splayed stone on each side of it. */
  w: number
  splay: number
  lights?: number
  /** A door has boards instead of glass. */
  door?: string
  /** Facets on each side of the head. */
  n?: number
}
const outline = ({ x, sill, spring, n = 5 }: Light, w: number): Vec2[] => [
  [x - w / 2, sill],
  [x + w / 2, sill],
  ...head(x, spring, w, n),
]
/** The opening to leave in the brickwork. */
export const opening = (o: Light) => outline(o, o.w + 2 * o.splay)

/** Stone splay, hood, tracery and leaded glass for one pointed opening. */
export function light(k: Kit, o: Light) {
  const { x, sill, spring, w, splay, lights = 1, door, n = 5 } = o
  const outer = opening(o),
    inner = outline(o, w),
    back = -0.12 - splay * 0.6
  let run = 0
  outer.forEach((p, i) => {
    const j = (i + 1) % outer.length,
      q = outer[j],
      d = length(p, q)
    // Rain darkens the lower part of each splay.
    const finish = i ? stone : shade
    k.tri([...p, 0], [...q, 0], [...inner[j], back], finish, [
      [run, 0],
      [run + d, 0],
      [run + d, splay + 0.1],
    ])
    k.tri([...p, 0], [...inner[j], back], [...inner[i], back], finish, [
      [run, 0],
      [run + d, splay + 0.1],
      [run, splay + 0.1],
    ])
    run += d
  })
  for (let i = 2; i < inner.length; i++)
    k.tri([...inner[0], back], [...inner[i - 1], back], [...inner[i], back], door ?? leads)
  // The hood ends on small stops just below the springing.
  const rim = w + 2 * splay + 0.14
  strip(
    k,
    [[x + rim / 2, spring - 0.12], ...head(x, spring, rim, n), [x - rim / 2, spring - 0.12]],
    0.075,
    0,
    0.09,
    shade
  )
  for (const s of [-1, 1]) k.box(x + (s * rim) / 2, spring - 0.2, 0.06, 0.2, 0.17, 0.14, stone)
  if (door) return
  k.box(x, sill - 0.07, 0.03, w + 2 * splay + 0.12, 0.16, 0.16, stone)
  if (lights < 2) return
  const bay = w / lights,
    z = back + 0.01,
    foot = spring - bay * 0.1
  for (let i = 1; i < lights; i++)
    k.box(x + (i - lights / 2) * bay, (sill + foot) / 2, z + 0.05, 0.085, foot - sill, 0.1, stone)
  for (let i = 0; i < lights; i++)
    strip(k, head(x + (i + 0.5 - lights / 2) * bay, foot, bay, 3), 0.034, z, 0.07, stone)
  /** A cusped circle. */
  const rose = (u: number, y: number, r: number, cusps: number) => {
    strip(k, circle(u, y, r, r > 0.4 ? 16 : 10), 0.035, z, 0.075, stone)
    for (let i = 0; i < cusps; i++) {
      const a = ((i + 0.5) / cusps + 0.25) * 2 * Math.PI
      const at = (b: number, s: number): P3 => [u + s * Math.cos(b), y + s * Math.sin(b), z + 0.05]
      k.tri(at(a - 0.26, r - 0.02), at(a + 0.26, r - 0.02), at(a, r * 0.6), stone)
    }
  }
  if (lights === 5) {
    // Two circles stand over the outer pairs. A larger one holds four smaller.
    for (const s of [-1, 1]) rose(x + s * bay * 1.38, spring + bay * 1.42, bay * 0.86, 6)
    const top = spring + bay * 2.72
    rose(x, top, bay * 0.98, 0)
    for (const [u, v] of [
      [-1, 0.7],
      [1, 0.7],
      [-1, -0.7],
      [1, -0.7],
    ])
      strip(k, circle(x + u * bay * 0.44, top + v * bay * 0.62, bay * 0.41, 8), 0.028, z, 0.06, stone)
    strip(k, circle(x, spring + bay * 1.16, bay * 0.34, 8), 0.028, z, 0.06, stone)
  } else if (lights === 4) {
    for (const s of [-1, 1]) rose(x + s * bay, spring + bay * 1.12, bay * 0.55, 5)
    rose(x, spring + bay * 2.15, bay * 0.72, 6)
  } else rose(x, spring + bay * (lights === 3 ? 1.5 : 0.98), bay * (lights === 3 ? 0.72 : 0.48), 5)
}

/** Round opening on the face of a wall, with a stone ring. Bars, louvres or a plain dark quatrefoil. */
export function roundel(
  k: Kit,
  x: number,
  y: number,
  r: number,
  kind: 'bars' | 'louvres' | 'plain',
  finish = stone
) {
  const dark = kind === 'bars' ? 'glass:#3b4650' : '#26282b'
  k.cyl(x, y, 0.012, r, r, 0.02, dark, 16, Math.PI / 2)
  strip(k, circle(x, y, r + 0.07, 16), 0.1, 0, 0.09, finish)
  if (kind === 'plain') return
  if (kind === 'bars')
    for (const s of [-1, 1]) {
      const h = 2 * r * Math.sqrt(1 - 0.11)
      k.box(x + (s * r) / 3, y, 0.034, 0.028, h, 0.024, white)
      k.box(x, y + (s * r) / 3, 0.034, h, 0.028, 0.024, white)
    }
  else
    for (let i = -2; i <= 2; i++) {
      const v = (i * r) / 3
      k.box(x, y + v, 0.045, 2 * Math.sqrt(r * r - v * v), 0.03, 0.09, '#8f877a', 0.6)
    }
  // A hood follows the upper half.
  const top = Array.from({ length: 9 }, (_, i): Vec2 => {
    const a = (i / 8) * Math.PI
    return [x + (r + 0.2) * Math.cos(a), y + (r + 0.2) * Math.sin(a)]
  })
  strip(k, top, 0.045, 0, 0.14, finish)
}

/** Coping along a gable from its left foot to the apex and down, with stepped kneelers. */
export function gable(
  k: Kit,
  points: Vec2[],
  { finish = coping, depth = 0.4, thick = 0.2, kneelers = true } = {}
) {
  points.slice(1).forEach((b, i) => {
    const a = points[i],
      d = length(a, b),
      turn = Math.atan2(b[1] - a[1], b[0] - a[0])
    k.box(
      (a[0] + b[0]) / 2 - Math.sin(turn) * thick * 0.3,
      (a[1] + b[1]) / 2 + Math.cos(turn) * thick * 0.3,
      0.06 - depth / 2,
      d + 0.06,
      thick,
      depth,
      finish,
      0,
      0,
      turn
    )
  })
  if (!kneelers) return
  for (const [p, s] of [
    [points[0], 1],
    [points[points.length - 1], -1],
  ] as const) {
    k.box(p[0] + s * 0.12, p[1] - 0.1, 0.06 - depth / 2, 0.42, 0.42, depth + 0.04, finish)
    k.box(p[0] + s * 0.17, p[1] - 0.42, 0.03 - depth / 2, 0.32, 0.24, depth, finish)
  }
}

/** Stone weathering that falls from the wall to a front face at depth d. */
function weathering(k: Kit, x: number, w: number, y: number, top: number, d: number, back = 0) {
  const l = x - w / 2,
    r = x + w / 2,
    run = Math.hypot(top - y, d - back)
  const uv: Vec2[] = [
    [0, 0],
    [w, 0],
    [w, run],
    [0, run],
  ]
  k.tri([l, y, d], [r, y, d], [r, top, back], stone, [uv[0], uv[1], uv[2]])
  k.tri([l, y, d], [r, top, back], [l, top, back], stone, [uv[0], uv[2], uv[3]])
  const side: Vec2[] = [
    [d, y],
    [back, y],
    [back, top],
  ]
  k.tri([r, y, d], [r, y, back], [r, top, back], stone, side)
  k.tri([l, y, back], [l, y, d], [l, top, back], stone, [side[1], side[0], side[2]])
}

/** Two-stage buttress on the current wall. */
export function buttress(k: Kit, x: number, w: number, d: number, step: number, top: number, brick: string) {
  k.box(x, step / 2 - 0.2, d / 2, w, step + 0.4, d, brick)
  k.box(x, 0.3, d / 2, w + 0.12, 1.4, d + 0.12, brick)
  weathering(k, x, w, step, step + 0.55, d, d * 0.55)
  k.box(x, (step + top) / 2, d * 0.275, w - 0.02, top - step, d * 0.55, brick)
  weathering(k, x, w + 0.06, top, top + 0.75, d * 0.55 + 0.04)
}

/** Painted casements with small panes. The sill is at y. */
export function casements(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  cols: number,
  rows: number,
  { frame = white, sill = stone, head = stone, panes = 2 } = {}
) {
  const mid = y + h / 2
  k.box(x, mid, 0.01, w - 0.04, h - 0.04, 0.03, 'glass:#3f4954')
  for (let i = 0; i <= cols; i++) k.box(x + (i / cols - 0.5) * (w - 0.07), mid, 0.035, 0.07, h, 0.07, frame)
  for (const v of [0.035, h - 0.035]) k.box(x, y + v, 0.036, w - 0.02, 0.07, 0.072, frame)
  for (let j = 1; j < rows; j++) k.box(x, y + (j / rows) * h, 0.032, w - 0.06, 0.03, 0.03, frame)
  for (let i = 0; i < cols * panes; i++)
    if (i % panes) k.box(x + (i / (cols * panes) - 0.5) * (w - 0.07), mid, 0.03, 0.025, h, 0.026, frame)
  if (sill) k.box(x, y - 0.06, 0.06, w + 0.2, 0.12, 0.18, sill)
  if (head) k.box(x, y + h + 0.13, 0.012, w + 0.36, 0.26, 0.045, head)
}

/** Glazed timber doors with tall narrow panes, as on the foyer and the Institute. */
export function timberDoors(k: Kit, x: number, w: number, h: number, leaves: number) {
  const oak = 'matte:#8a5a34'
  k.box(x, h / 2, 0.02, w, h, 0.06, oak)
  for (let i = 0; i < leaves; i++) {
    const u = x + ((i + 0.5) / leaves - 0.5) * w,
      wide = w / leaves
    for (const s of [-1, 1])
      k.box(u + s * wide * 0.22, h * 0.52, 0.053, wide * 0.27, h * 0.78, 0.02, 'glass:#2f3438')
    if (i) k.box(u - wide / 2, h / 2, 0.055, 0.03, h, 0.02, 'matte:#5f3d22')
  }
}
