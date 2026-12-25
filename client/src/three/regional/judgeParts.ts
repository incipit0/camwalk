import { ShapeUtils, Vector2 } from 'three'
import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import type { P3 } from './placeParts'

// Merged masonry for the Judge Business School, the Castle Building and Browns.
// Faces are single sheets, so long rows of arches, windows and brackets stay cheap.
// Local +X runs from left to right along a wall and +Z faces outdoors.

/** Convex planar face, anticlockwise from its front. Courses stay level and run on across a whole plane. */
export function face(k: Kit, corners: P3[], finish: string) {
  const ring = corners.filter((p, i) => {
    const q = corners[(i || corners.length) - 1]
    return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 1e-3
  })
  if (ring.length < 3) return
  // The sum over all sides ignores corners that lie on one line.
  const n = [0, 0, 0]
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length]
    for (let j = 0; j < 3; j++) n[j] += p[(j + 1) % 3] * q[(j + 2) % 3] - p[(j + 2) % 3] * q[(j + 1) % 3]
  })
  const size = Math.hypot(...n)
  if (size < 1e-6) return
  const [a, b, c] = n.map((v) => v / size),
    flat = Math.hypot(a, c)
  const along: P3 = flat < 1e-3 ? [1, 0, 0] : [c / flat, 0, -a / flat],
    up: P3 = [b * along[2] - c * along[1], c * along[0] - a * along[2], a * along[1] - b * along[0]]
  const uv = ring.map((p): Vec2 => [dot(p, along), dot(p, up)])
  for (let i = 2; i < ring.length; i++) k.tri(ring[0], ring[i - 1], ring[i], finish, [uv[0], uv[i - 1], uv[i]])
}
const dot = (a: P3, b: P3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

/** Upright sheet facing +Z. */
export function rect(k: Kit, x: number, X: number, y: number, Y: number, z: number, finish: string) {
  if (X - x < 0.002 || Y - y < 0.002) return
  face(
    k,
    [
      [x, y, z],
      [X, y, z],
      [X, Y, z],
      [x, Y, z],
    ],
    finish
  )
}

/** The named sides of a box: front, left, right, top, under and back. */
export function block(k: Kit, [x, X]: Vec2, [y, Y]: Vec2, [z, Z]: Vec2, finish: string, sides = 'flrt') {
  const p = (i: number, j: number, l: number): P3 => [i ? X : x, j ? Y : y, l ? Z : z]
  const faces: Record<string, P3[]> = {
    f: [p(0, 0, 1), p(1, 0, 1), p(1, 1, 1), p(0, 1, 1)],
    b: [p(1, 0, 0), p(0, 0, 0), p(0, 1, 0), p(1, 1, 0)],
    l: [p(0, 0, 0), p(0, 0, 1), p(0, 1, 1), p(0, 1, 0)],
    r: [p(1, 0, 1), p(1, 0, 0), p(1, 1, 0), p(1, 1, 1)],
    t: [p(0, 1, 1), p(1, 1, 1), p(1, 1, 0), p(0, 1, 0)],
    u: [p(0, 0, 0), p(1, 0, 0), p(1, 0, 1), p(0, 0, 1)],
  }
  for (const side of sides) face(k, faces[side], finish)
}

/**
 * A moulding along X. Its section lists [out, up] from the wall below round to the top.
 * A turn of 1 lengthens that end with each metre outwards, to meet another side at a corner.
 */
export function sweep(
  k: Kit,
  x: number,
  X: number,
  section: Vec2[],
  finish: string | string[],
  [l, r]: Vec2 = [0, 0]
) {
  const z0 = section[0][0]
  section.slice(1).forEach(([z, y], i) => {
    const [w, v] = section[i]
    face(
      k,
      [
        [x - l * (w - z0), v, w],
        [X + r * (w - z0), v, w],
        [X + r * (z - z0), y, z],
        [x - l * (z - z0), y, z],
      ],
      typeof finish === 'string' ? finish : finish[i]
    )
  })
}

/** Points of an arch from left to right. A rise below half its width gives a flatter curve. */
export function curve(x: number, spring: number, half: number, rise: number, n: number): Vec2[] {
  const r = (half * half + rise * rise) / (2 * rise),
    a = rise >= half ? Math.PI / 2 : Math.asin(half / r)
  return Array.from({ length: n + 1 }, (_, i) => {
    const t = -a + (2 * a * i) / n
    return [x + r * Math.sin(t), spring + rise - r + r * Math.cos(t)]
  })
}

export type Opening = {
  y: number
  w: number
  h: number
  /** Height of an arched head. */
  rise?: number
  steps?: number
}
/**
 * A wall panel with one column of openings, listed upwards. The linings run back
 * to `depth`. A leaning wall gives `z` as a function of the height.
 */
export function punched(
  k: Kit,
  [x, X]: Vec2,
  [y, Y]: Vec2,
  z: number | ((y: number) => number),
  c: number,
  openings: Opening[],
  finish: string,
  depth = 0.16,
  lining = finish
) {
  const out = typeof z === 'number' ? () => z : z
  const sheet = (l: number, r: number, low: number, high: number) => {
    if (r - l < 0.002 || high - low < 0.002) return
    face(
      k,
      [
        [l, low, out(low)],
        [r, low, out(low)],
        [r, high, out(high)],
        [l, high, out(high)],
      ],
      finish
    )
  }
  const half = Math.max(...openings.map((o) => o.w)) / 2
  sheet(x, c - half, y, Y)
  sheet(c + half, X, y, Y)
  let from = y
  for (const { y: sill, w, h, rise = 0, steps = 6 } of openings) {
    const l = c - w / 2,
      r = c + w / 2,
      top = sill + h,
      spring = top - rise,
      back = out(top) - depth
    sheet(c - half, c + half, from, sill)
    sheet(c - half, l, sill, top)
    sheet(r, c + half, sill, top)
    const jamb = (q: number): P3[] => [
      [q, sill, out(sill)],
      [q, sill, back],
      [q, spring, back],
      [q, spring, out(spring)],
    ]
    face(k, jamb(l), lining)
    face(k, jamb(r).reverse(), lining)
    // Nobody on the ground sees the top of a higher sill.
    if (sill > y && sill < 4) block(k, [l, r], [sill - 1, sill], [back, out(sill)], lining, 't')
    const head: Vec2[] = rise
      ? curve(c, spring, w / 2, rise, steps)
      : [
          [l, top],
          [r, top],
        ]
    if (rise) spandrel(k, head, top, out(top), finish)
    soffit(k, head, out(top), back, lining)
    from = top
  }
  sheet(c - half, c + half, from, Y)
}

/** Wall between an arch and a level line above it. */
export function spandrel(k: Kit, head: Vec2[], top: number, z: number, finish: string) {
  head.slice(1).forEach(([X, Y], i) => {
    const [x, y] = head[i]
    face(
      k,
      [
        [x, top, z],
        [x, y, z],
        [X, Y, z],
        [X, top, z],
      ],
      finish
    )
  })
}
/** Underside of an arch or of a level head. */
export function soffit(k: Kit, head: Vec2[], front: number, back: number, finish: string) {
  head.slice(1).forEach(([X, Y], i) => {
    const [x, y] = head[i]
    face(
      k,
      [
        [x, y, back],
        [X, Y, back],
        [X, Y, front],
        [x, y, front],
      ],
      finish
    )
  })
}

/** Flat ring or part of one. It starts at the right and turns anticlockwise. */
export function ring(
  k: Kit,
  x: number,
  y: number,
  z: number,
  r: number,
  R: number,
  finish: string,
  n = 12,
  turn = 2 * Math.PI
) {
  const at = (i: number, s: number): P3 => {
    const a = (i * turn) / n
    return [x + s * Math.cos(a), y + s * Math.sin(a), z]
  }
  for (let i = 0; i < n; i++) face(k, [at(i, r), at(i, R), at(i + 1, R), at(i + 1, r)], finish)
}
export function disc(k: Kit, x: number, y: number, z: number, r: number, finish: string, n = 12) {
  face(
    k,
    Array.from({ length: n }, (_, i): P3 => {
      const a = ((i - 0.5) * 2 * Math.PI) / n - Math.PI / 2
      return [x + r * Math.cos(a), y + r * Math.sin(a), z]
    }),
    finish
  )
}

/** Glass just proud of a flat frame, with bars across it. Bars are shares of the width and height. */
export function glazing(
  k: Kit,
  [x, X]: Vec2,
  [y, Y]: Vec2,
  z: number,
  paint: string,
  glass: string,
  {
    posts = [],
    rails = [],
    edge = 0.08,
    bar = 0.045,
  }: { posts?: number[]; rails?: number[]; edge?: number; bar?: number } = {}
) {
  rect(k, x, X, y, Y, z, paint)
  rect(k, x + edge, X - edge, y + edge, Y - edge, z + 0.012, glass)
  for (const t of posts) {
    const c = x + (X - x) * t
    rect(k, c - bar / 2, c + bar / 2, y + edge, Y - edge, z + 0.03, paint)
  }
  for (const t of rails) {
    const c = y + (Y - y) * t
    rect(k, x + edge, X - edge, c - bar / 2, c + bar / 2, z + 0.034, paint)
  }
}

/** Bracket with a sloping front, from a wall out to a soffit. */
export function bracket(k: Kit, x: number, w: number, [y, Y]: Vec2, [z, Z]: Vec2, finish: string) {
  const [l, r] = [x - w / 2, x + w / 2]
  face(
    k,
    [
      [l, y, z],
      [r, y, z],
      [r, Y, Z],
      [l, Y, Z],
    ],
    finish
  )
  face(
    k,
    [
      [l, y, z],
      [l, Y, Z],
      [l, Y, z],
    ],
    finish
  )
  face(
    k,
    [
      [r, y, z],
      [r, Y, z],
      [r, Y, Z],
    ],
    finish
  )
}

/** Work in the frame of a wall. Its left end, seen from outside, is the origin. */
export function onSide(k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) {
  k.at(a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () => paint(Math.hypot(b[0] - a[0], b[1] - a[1])))
}

/** An outline moved outwards by a distance, with its corners kept sharp. */
export function grow(outline: Vec2[], by: number): Vec2[] {
  const n = outline.length
  const out = (a: Vec2, b: Vec2): Vec2 => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1])
    return [(a[1] - b[1]) / d, (b[0] - a[0]) / d]
  }
  return outline.map((p, i) => {
    const m = out(outline[(i + n - 1) % n], p),
      q = out(p, outline[(i + 1) % n]),
      t = by / (1 + m[0] * q[0] + m[1] * q[1])
    return [p[0] + (m[0] + q[0]) * t, p[1] + (m[1] + q[1]) * t]
  })
}

/** Level sheet over any simple outline. */
export function deck(k: Kit, outline: Vec2[], y: number, finish: string) {
  const points = outline.map(([x, z]) => new Vector2(x, z))
  for (const t of ShapeUtils.triangulateShape(points, [])) {
    const [a, b, c] = t.map((i) => outline[i])
    const down = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0
    const p = (down ? [a, c, b] : [a, b, c]).map(([x, z]): P3 => [x, y, z])
    k.tri(p[0], p[1], p[2], finish)
  }
}

/** Round column with a spreading leaf capital. It stands on a pedestal or a parapet. */
export function column(
  k: Kit,
  x: number,
  z: number,
  from: number,
  to: number,
  r: number,
  stone: string,
  sides = 8
) {
  const cap = 2.4 * r
  k.cyl(x, (from + to - cap) / 2, z, 0.88 * r, r, to - cap - from, stone, sides)
  k.cyl(x, to - cap / 2 - 0.1 * r, z, 1.6 * r, 0.9 * r, cap - 0.2 * r, stone, sides)
  if (r > 0.13)
    block(k, [x - 1.65 * r, x + 1.65 * r], [to - 0.4 * r, to], [z - 1.65 * r, z + 1.65 * r], stone, 'flru')
}

/** Fan palm with a bare trunk, seen from below. */
export function palm(k: Kit, x: number, y: number, z: number, height: number, seed = 0) {
  k.cyl(x, y + height / 2 - 0.2, z, 0.1, 0.14, height - 0.3, '#6d5a43', 6)
  const n = 17
  for (let i = 0; i < n; i++) {
    const a = seed + i * 2.4,
      lift = 0.95 - (1.5 * i) / n,
      [c, s] = [Math.cos(a), Math.sin(a)],
      reach = 1.25
    const at = (out: number, up: number, side: number): P3 => [
      x + c * out - s * side,
      y + height - 0.25 + up,
      z + s * out + c * side,
    ]
    const tip = at(reach * 1.15 * Math.cos(lift), reach * Math.sin(lift) - 0.22, 0)
    const green = i % 3 ? '#587a3b' : '#76944a'
    for (const t of [-1, 1])
      k.tri(
        at(0.1, 0, 0),
        at(reach * 0.75 * Math.cos(lift), reach * 0.8 * Math.sin(lift), t * 0.27),
        tip,
        green
      )
  }
}
