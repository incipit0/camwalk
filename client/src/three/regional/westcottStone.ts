import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'

// Tudor brickwork, stone windows and coped gables shared by the street range
// of Westcott House and its hall. Openings are cut out of the brick, with the
// stone frame, mullions and rectangular leading set back inside them.
export type Point = [number, number, number]
export const brick = 'brick:#d0c4b4',
  dress = 'stone:#e6c49a',
  weathered = 'stone:#a89273',
  coping = 'stone:#b3a48a',
  lead = '#56534c',
  iron = 'metal:#242424',
  plank = 'matte:#2b2a2b'
export const came = '#666b6a',
  pane = 'glass:#2c3338'
const both = [-1, 1]

// Walls run left to right as seen from outside, in the frame of the parent.
export function side(k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) {
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => paint(length(a, b)))
}

/** A flat roof plane from a convex ring. Courses follow the slope in metres. */
export function pitch(k: Kit, ring: Point[], finish: string) {
  let x = 0,
    y = 0,
    z = 0
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length]
    x += (p[1] - q[1]) * (p[2] + q[2])
    y += (p[2] - q[2]) * (p[0] + q[0])
    z += (p[0] - q[0]) * (p[1] + q[1])
  })
  if (y < 0) {
    ring = ring.slice().reverse()
    x = -x
    z = -z
    y = -y
  }
  const run = Math.hypot(x, z),
    climb = Math.hypot(x, y, z) / run
  const uv = (p: Point): Vec2 => (run < 0.02 * y ? [p[0], -p[2]] : [(p[0] * z - p[2] * x) / run, p[1] * climb])
  for (let i = 2; i < ring.length; i++) {
    const face: [Point, Point, Point] = [ring[0], ring[i - 1], ring[i]]
    k.tri(...face, finish, face.map(uv))
  }
}

export type Hole = { x: number; w: number; sill: number; head: number }
/** The silhouette above the eaves, from the right corner over to the left one. */
export type Skyline = Vec2[]

// Work up the wall in level bands so the bond runs on through the gable
// and around every opening. The outline may step in but never overhang.
export function brickFace(
  k: Kit,
  left: number,
  right: number,
  base: number,
  sky: Skyline,
  holes: Hole[] = [],
  tint = brick
) {
  const ring: Vec2[] = [[left, base], [right, base], ...sky]
  const levels = [
    ...new Set([base, base + 0.7, ...ring.map((p) => p[1]), ...holes.flatMap((o) => [o.sill, o.head])]),
  ]
    .filter((y) => y >= base)
    .sort((a, b) => a - b)
  const across = (y: number): Vec2 => {
    let lo = Infinity,
      hi = -Infinity
    ring.forEach(([x, v], i) => {
      const [u, w] = ring[(i + 1) % ring.length]
      if ((v - y) * (w - y) > 0 || v === w) return
      const at = x + ((u - x) * (y - v)) / (w - v)
      lo = Math.min(lo, at)
      hi = Math.max(hi, at)
    })
    return [lo, hi]
  }
  // The splashed courses near the pavement are a little darker.
  const shade = (y: number) => 0.74 + 0.26 * Math.min(1, (y - base) / 0.7)
  const street = k.scope === 'district'
  const sorted = [...holes].sort((a, b) => a.x - b.x)
  for (let i = 1; i < levels.length; i++) {
    const lo = levels[i - 1],
      hi = levels[i]
    if (hi - lo < 1e-4) continue
    const [a, b] = across(lo + 1e-5),
      [d, c] = across(hi - 1e-5)
    if (!Number.isFinite(a) || !Number.isFinite(d)) continue
    const s = shade(lo),
      t = shade(hi)
    let p = a,
      q = d
    const pier = (u: number, v: number) => {
      if (u - p > 1e-4)
        k.tri([p, lo, 0], [u, lo, 0], [v, hi, 0], tint, undefined, street ? [s, s, t] : undefined)
      if (v - q > 1e-4)
        k.tri([p, lo, 0], [v, hi, 0], [q, hi, 0], tint, undefined, street ? [s, t, t] : undefined)
    }
    for (const o of sorted) {
      if (o.sill >= hi - 1e-5 || o.head <= lo + 1e-5) continue
      pier(o.x - o.w / 2, o.x - o.w / 2)
      p = q = o.x + o.w / 2
    }
    pier(b, c)
  }
}

export type Gable = { x: number; half: number; foot: number; apex: number; shoulder: number }
export function gableSky({ x, half, foot, apex, shoulder }: Gable): Skyline {
  return [
    [x + half, foot],
    [x + half - shoulder, foot + 0.001],
    [x, apex],
    [x - half + shoulder, foot + 0.001],
    [x - half, foot],
  ]
}

// Sloping stone with a brick upstand behind it. The upstand stops the sky
// showing between the top of the wall and the lower roof.
export function rake(k: Kit, [x, y]: Vec2, [u, v]: Vec2, small = false) {
  const thick = small ? 0.1 : 0.14,
    depth = small ? 0.34 : 0.44,
    z = 0.07 - depth / 2
  const l = Math.hypot(u - x, v - y) + 0.03,
    s = u < x ? 1 : -1,
    angle = Math.atan2(v - y, Math.abs(u - x))
  const nx = s * Math.sin(angle),
    ny = Math.cos(angle),
    a = (x + u) / 2,
    b = (y + v) / 2
  k.box(a + (nx * thick) / 2, b + (ny * thick) / 2, z, l, thick, depth, coping, 0, 0, -s * angle)
  k.box(a - nx * 0.15, b - ny * 0.15, z - 0.05, l, 0.31, depth - 0.16, brick, 0, 0, -s * angle)
}

/** Level stones at the foot of a gable. The side is 1 on the right. */
export function kneeler(k: Kit, corner: number, foot: number, shoulder: number, s: number, small = false) {
  const thick = small ? 0.1 : 0.14,
    depth = small ? 0.34 : 0.44,
    z = 0.07 - depth / 2
  k.box(
    corner + s * (0.05 - shoulder / 2),
    foot + thick / 2 - 0.02,
    z,
    shoulder + 0.13,
    thick,
    depth + 0.05,
    coping
  )
  k.box(corner - (s * shoulder) / 2, foot - 0.19, 0.012, shoulder, 0.34, 0.05, dress)
  if (!small) k.box(corner - s * 0.2, foot - 0.12, z, 0.42, 0.2, depth - 0.06, dress)
}

export function cope(k: Kit, { x, half, foot, apex, shoulder }: Gable, gap = 0, small = false) {
  const run = half - shoulder
  // A chimney interrupts the last part of the two slopes.
  const t = gap / run
  for (const s of both) {
    rake(k, [x + s * run, foot], [x + s * gap, apex - (apex - foot) * t], small)
    kneeler(k, x + s * half, foot, shoulder, s, small)
  }
  const size = small ? 0.17 : 0.24
  if (!gap)
    k.box(x, apex + 0.05, small ? -0.1 : -0.15, size, size, small ? 0.36 : 0.46, coping, 0, 0, Math.PI / 4)
}

const strip = (k: Kit, x: number, y: number, w: number, h: number, z: number, tint: string) => {
  const a: Point = [x - w / 2, y - h / 2, z],
    b: Point = [x + w / 2, y + h / 2, z]
  k.tri(a, [b[0], a[1], z], b, tint)
  k.tri(a, b, [a[0], b[1], z], tint)
}

// Half of a trefoil light, in widths of the light above its spring line.
const foil: Vec2[] = [
  [0.5, 0],
  [0.48, 0.13],
  [0.41, 0.22],
  [0.31, 0.262],
  [0.24, 0.27],
  [0.265, 0.37],
  [0.26, 0.48],
  [0.17, 0.6],
  [0, 0.7],
]
const crown = 0.8

export type Light = {
  lights: number
  /** Height of the transom over the sill. */
  transom?: number
  /** Trefoil heads under a square frame. */
  cusped?: boolean
  /** Colour of renewed stone. */
  tint?: string
  /** Long and short blocks down the jambs. */
  quoins?: boolean
  /** Projecting sill. */
  sill?: boolean
}

/** Clear width of a row of lights. Use the same size to cut the brick. */
export const frame = (x: number, w: number, sill: number, head: number): Hole => ({ x, w, sill, head })

export function mullioned(
  k: Kit,
  { x, w, sill, head }: Hole,
  { lights, transom, cusped, tint = dress, quoins = true, sill: ledge = true }: Light
) {
  const h = head - sill,
    y = (sill + head) / 2
  const jamb = 0.17,
    bar = 0.105
  for (const s of both) {
    k.box(x + s * (w / 2 + jamb / 2), y, -0.078, jamb, h, 0.212, tint)
    // A chamfered inner order catches the light beside the glass.
    k.box(x + s * (w / 2 - 0.02), y, -0.115, 0.045, h, 0.11, tint)
    if (quoins)
      for (let v = sill + 0.02, i = 0; v < head - 0.1; v += 0.31, i++) {
        const l = Math.min(0.31, head - v)
        if (i % 2 === 0) k.box(x + s * (w / 2 + jamb + 0.062), v + l / 2, 0.003, 0.126, l, 0.05, tint)
      }
  }
  k.box(x, head + 0.095, -0.075, w + 2 * jamb + (quoins ? 0.1 : 0), 0.19, 0.22, tint)
  k.box(x, sill - 0.07, ledge ? -0.045 : -0.075, w + 2 * jamb + 0.06, 0.14, ledge ? 0.3 : 0.22, tint)
  strip(k, x, y, w, h, -0.165, pane)
  const pitch = w / lights,
    clear = pitch - bar
  for (let i = 0; i < lights; i++) {
    const u = x + (i + 0.5 - lights / 2) * pitch
    if (i) k.box(u - pitch / 2, y, -0.1, bar, h, 0.13, tint)
    const cols = Math.max(2, Math.round(clear / 0.15)),
      rows = Math.max(2, Math.round(h / 0.215))
    for (let j = 1; j < cols; j++) strip(k, u + (j / cols - 0.5) * clear, y, 0.015, h, -0.158, came)
    for (let j = 1; j < rows; j++) strip(k, u, sill + (h * j) / rows, clear, 0.015, -0.157, came)
    if (!cusped) continue
    const top = head,
      spring = head - crown * clear
    for (const s of both) {
      const c: Point = [u + (s * clear) / 2, top, -0.06]
      const p = foil.map(([a, b]): Point => [u + s * a * clear, spring + b * clear, -0.06])
      p.push([u, top, -0.06])
      for (let j = 1; j < p.length; j++) {
        if (s > 0) k.tri(c, p[j], p[j - 1], tint)
        else k.tri(c, p[j - 1], p[j], tint)
      }
    }
  }
  if (transom) k.box(x, sill + transom, -0.098, w, bar, 0.14, tint)
}

/** A level moulding with a drip under it. */
export function string(k: Kit, a: number, b: number, y: number, z = 0) {
  k.box((a + b) / 2, y + 0.065, z + 0.02, b - a, 0.13, 0.17, dress)
  k.box((a + b) / 2, y - 0.045, z, b - a, 0.09, 0.09, weathered)
}

/** Weathered stone course over the brick foot of the wall. */
export function plinth(k: Kit, a: number, b: number, base: number, top = 0.62, z = 0) {
  const x = (a + b) / 2
  k.box(x, (base + top - 0.2) / 2, z + 0.028, b - a, top - 0.2 - base, 0.075, 'brick:#b3a79c')
  k.box(x, top - 0.12, z + 0.035, b - a, 0.18, 0.11, weathered)
  k.box(x, top - 0.012, z + 0.018, b - a, 0.06, 0.07, dress)
}

export function pipe(k: Kit, x: number, low: number, high: number, z = 0, hopper = true) {
  k.cyl(x, (low + high) / 2, z + 0.09, 0.05, 0.05, high - low, iron, 8)
  for (let y = low + 0.9; y < high - 0.3; y += 1.9) k.box(x, y, z + 0.075, 0.17, 0.07, 0.13, iron)
  if (hopper) {
    k.box(x, high - 0.07, z + 0.12, 0.34, 0.16, 0.24, iron)
    k.box(x, high - 0.2, z + 0.11, 0.22, 0.14, 0.18, iron)
  }
}

/** Overhanging eaves, closed underneath, with a half round gutter. */
export function eaves(k: Kit, a: number, b: number, y: number, out: number) {
  const x = (a + b) / 2
  k.box(x, y - 0.02, out / 2 - 0.04, b - a, 0.06, out + 0.06, '#3a3029')
  k.box(x, y + 0.02, out + 0.03, b - a, 0.11, 0.12, iron)
}

export function pots(k: Kit, x: number, y: number, z: number, count: number, along: 'x' | 'z', gap = 0.36) {
  for (let i = 0; i < count; i++) {
    const d = (i - (count - 1) / 2) * gap
    const u = x + (along === 'x' ? d : 0),
      v = z + (along === 'z' ? d : 0)
    k.cyl(u, y + 0.15, v, 0.125, 0.14, 0.34, '#ad6245', 10)
    k.cyl(u, y + 0.29, v, 0.148, 0.148, 0.07, '#b56a4b', 10)
    k.cyl(u, y + 0.33, v, 0.1, 0.1, 0.012, '#2c2522', 10)
  }
}

/** Brick block drawn from faces, so its colour and bond match the walls. */
export function pier(
  k: Kit,
  x: number,
  z: number,
  w: number,
  d: number,
  low: number,
  high: number,
  tint = brick
) {
  prism(
    k,
    [
      [x - w / 2, z + d / 2],
      [x + w / 2, z + d / 2],
      [x + w / 2, z - d / 2],
      [x - w / 2, z - d / 2],
    ],
    low,
    high,
    tint,
    tint
  )
}

/** Rectangular brick shaft with oversailing courses and a thin stone cap. */
export function stack(k: Kit, x: number, z: number, w: number, d: number, base: number, top: number) {
  pier(k, x, z, w, d, base, top - 0.1)
  pier(k, x, z, w + 0.09, d + 0.09, top - 0.7, top - 0.62)
  pier(k, x, z, w + 0.07, d + 0.07, top - 0.45, top - 0.1)
  pier(k, x, z, w + 0.15, d + 0.15, top - 0.17, top - 0.08)
  k.box(x, top - 0.03, z, w + 0.26, 0.1, d + 0.26, 'portland:#c9c3b4')
}

/** Upright prism on an anticlockwise ring seen from above, for shafts and canted bays. */
export function prism(k: Kit, ring: Vec2[], low: number, high: number, tint: string, cap?: string) {
  const n = ring.length
  // Start from the plan position so neighbouring blocks do not repeat.
  let u = ring[0][0] + ring[0][1]
  for (let i = 0; i < n; i++) {
    const a = ring[i],
      b = ring[(i + 1) % n],
      w = length(a, b)
    const uv = (x: number, y: number): Vec2 => [x, y]
    const A: Point = [a[0], low, a[1]],
      B: Point = [b[0], low, b[1]],
      C: Point = [b[0], high, b[1]],
      D: Point = [a[0], high, a[1]]
    k.tri(A, B, C, tint, [uv(u, low), uv(u + w, low), uv(u + w, high)])
    k.tri(A, C, D, tint, [uv(u, low), uv(u + w, high), uv(u, high)])
    u += w
  }
  if (cap)
    for (let i = 2; i < n; i++)
      k.tri(
        [ring[0][0], high, ring[0][1]],
        [ring[i - 1][0], high, ring[i - 1][1]],
        [ring[i][0], high, ring[i][1]],
        cap
      )
}

export function octagon(x: number, z: number, r: number, turn = Math.PI / 8): Vec2[] {
  return Array.from({ length: 8 }, (_, i) => {
    const a = turn + (i * Math.PI) / 4
    return [x + r * Math.sin(a), z + r * Math.cos(a)]
  })
}
