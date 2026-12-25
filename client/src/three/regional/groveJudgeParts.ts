import { ShapeUtils, Vector2 } from 'three'
import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { along, sheet, type P3 } from './placeParts'

// Paving, ironwork and walls shared by Grove Lodge, Keynes House and the ground
// between them.
export const iron = 'metal:#23262a'

/** Map X/Z, then the height above the ground. */
export type Spot = [x: number, z: number, y: number]
export const at = (points: Vec2[], y: number): Spot[] => points.map(([x, z]) => [x, z, y])

/** Distance along a line and to its right, as a map point. */
export const frame = (a: Vec2, b: Vec2) => {
  const d = length(a, b),
    u = (b[0] - a[0]) / d,
    v = (b[1] - a[1]) / d
  return (s: number, r: number): Vec2 => [a[0] + u * s - v * r, a[1] + v * s + u * r]
}
/** Direction of a line for `laid`, turned to the right by an angle in radians. */
export const bearing = (a: Vec2, b: Vec2, turn = 0) => Math.atan2(b[1] - a[1], b[0] - a[0]) + turn

/** Paving in any simple outline, with its courses set across the given bearing. */
export function laid(k: Kit, outline: Spot[], finish: string, turn: number) {
  const c = Math.cos(turn),
    s = Math.sin(turn)
  const uv = ([x, z]: Spot): Vec2 => [c * z - s * x, c * x + s * z]
  terrain(k, () => {
    for (const face of ShapeUtils.triangulateShape(
      outline.map(([x, z]) => new Vector2(x, z)),
      []
    )) {
      const [p, q, r] = face.map((i) => outline[i])
      const down = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) > 0
      const ring = down ? [p, r, q] : [p, q, r]
      const [a, b, d] = ring.map(([x, z, y]): P3 => [x, y, z])
      k.tri(a, b, d, finish, ring.map(uv))
    }
  })
}

/** A level strip along a line, mitred at each bend. */
export function band(k: Kit, line: Vec2[], width: number, y: number, finish: string) {
  const side = (a: Vec2, b: Vec2): Vec2 => [(a[1] - b[1]) / length(a, b), (b[0] - a[0]) / length(a, b)]
  const edges = line.map((p, i) => {
    const m = side(line[i && i - 1], line[i || 1]),
      n = i < line.length - 1 ? side(p, line[i + 1]) : m
    const fit = width / 2 / Math.max(0.65, 1 + m[0] * n[0] + m[1] * n[1])
    return [-1, 1].map((s): Vec2 => [p[0] + s * (m[0] + n[0]) * fit, p[1] + s * (m[1] + n[1]) * fit])
  })
  edges.slice(1).forEach(([l, r], i) => {
    const [p, q] = edges[i]
    laid(k, at([p, l, r, q], y), finish, bearing(line[i], line[i + 1]))
  })
}

/**
 * Iron railings with spear heads along a line. They stand on a wall or kerb of
 * the given height and reach `top` above the ground.
 */
export function spears(k: Kit, line: Vec2[], foot: number, top: number) {
  along(k, line, 2.4, (size, _, last) => {
    for (const y of [foot + 0.1, top - 0.16]) k.box(0, y, 0, size, 0.04, 0.03, iron)
    const n = Math.max(1, Math.round(size / 0.15))
    for (let i = 0; i < n; i++) {
      const x = (i / n - 0.5) * size
      // A stouter post at the start of every bay.
      if (!i) {
        post(k, x, foot, top)
        continue
      }
      k.box(x, (foot + top) / 2 - 0.03, 0, 0.02, top - foot - 0.06, 0.02, iron)
      k.box(x, top - 0.035, 0, 0.042, 0.042, 0.016, iron, 0, 0, Math.PI / 4)
    }
    if (last) post(k, size / 2, foot, top)
  })
}
function post(k: Kit, x: number, foot: number, top: number) {
  k.box(x, (foot + top) / 2, 0, 0.045, top - foot, 0.045, iron)
  k.cyl(x, top + 0.05, 0, 0.012, 0.035, 0.1, iron, 6)
}

/** Square stone gate pier with sunk joints and a moulded cap. */
export function pier(k: Kit, x: number, z: number, yaw: number, wide: number, top: number, courses: number) {
  const stone = 'portland:#d8cdb8',
    worn = 'portland:#a79d8b'
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      const body = top - 0.4,
        step = (body - 0.18) / courses
      k.box(0, body / 2 - 0.1, 0, wide - 0.07, body + 0.2, wide - 0.07, worn)
      k.box(0, 0.04, 0, wide + 0.08, 0.28, wide + 0.08, worn)
      for (let i = 0; i < courses; i++)
        k.box(0, 0.18 + (i + 0.5) * step, 0, wide, step - 0.035, wide, i % 3 ? stone : 'portland:#cbbfa8')
      k.box(0, body + 0.05, 0, wide + 0.12, 0.1, wide + 0.12, stone)
      k.box(0, body + 0.17, 0, wide + 0.34, 0.14, wide + 0.34, worn)
      k.box(0, body + 0.27, 0, wide + 0.2, 0.08, wide + 0.2, stone)
      k.box(0, body + 0.35, 0, wide - 0.12, 0.1, wide - 0.12, worn)
    })
  )
}

/** Work on a wall from p to q in the current frame, with +X from left to right. */
export const onWall = (k: Kit, p: Vec2, q: Vec2, paint: (w: number) => void) =>
  k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, yawOf(p, q), () => paint(length(p, q)))

/** Roof face, turned to look upwards. */
export function pitch(k: Kit, corners: P3[], finish: string) {
  const [a, b, c] = corners
  const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0
  sheet(k, up ? corners : [...corners].reverse(), finish)
}

/** Flat roof over any simple outline. */
export function lid(k: Kit, ring: Vec2[], y: number, finish: string) {
  const outline = ring.map(([x, z]) => new Vector2(x, z))
  for (const face of ShapeUtils.triangulateShape(outline, []))
    pitch(
      k,
      face.map((i): P3 => [ring[i][0], y, ring[i][1]]),
      finish
    )
}
