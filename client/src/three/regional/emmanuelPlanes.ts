import { rng } from '../../art/pixel'
import type { Kit } from '../kit'

// Plain faces for the low buildings around the Fellows’ Garden. Every face
// starts with its foot or eaves edge, from left to right as seen outdoors.
export type Point3 = [number, number, number]
export type Point2 = readonly [number, number]

/** A flat roof slope or gable. Texture V follows the face away from its first edge. */
export function pitch(k: Kit, points: Point3[], finish: string) {
  const [a, b] = points
  const w = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])
  const d = [0, 1, 2].map((i) => (b[i] - a[i]) / w)
  const uv = points.map((p): [number, number] => {
    const q = [0, 1, 2].map((i) => p[i] - a[i])
    const u = q[0] * d[0] + q[1] * d[1] + q[2] * d[2]
    return [u, Math.sqrt(Math.max(0, q[0] ** 2 + q[1] ** 2 + q[2] ** 2 - u * u))]
  })
  for (let i = 2; i < points.length; i++) k.tri(a, points[i - 1], points[i], finish, [uv[0], uv[i - 1], uv[i]])
}

/** Upright wall between two plan points, with a level or raking head. */
export function wall(k: Kit, a: Point2, b: Point2, y0: number, y1: number, finish: string, y2 = y1) {
  pitch(
    k,
    [
      [a[0], y0, a[1]],
      [b[0], y0, b[1]],
      [b[0], y2, b[1]],
      [a[0], y1, a[1]],
    ],
    finish
  )
}

/** Wall space on the face from `a` to `b`, with +Z outdoors. */
export function onWall(k: Kit, a: Point2, b: Point2, paint: (w: number) => void) {
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () =>
    paint(Math.hypot(b[0] - a[0], b[1] - a[1]))
  )
}

/** A block between two corners. */
export function solid(k: Kit, x: Point2, y: Point2, z: Point2, finish: string) {
  k.box(
    (x[0] + x[1]) / 2,
    (y[0] + y[1]) / 2,
    (z[0] + z[1]) / 2,
    Math.abs(x[1] - x[0]),
    Math.abs(y[1] - y[0]),
    Math.abs(z[1] - z[0]),
    finish
  )
}

export const creeperLeaves = ['#56703c', '#607a3e', '#4a6335', '#6b8446', '#587440', '#7c8e4a', '#3f562f']
// Boston ivy. A textured bed carries folded leaves that hang away from the
// wall. Vary the edge so that brick shows at the end of the growth.
export function creeper(k: Kit, w: number, y0: number, y1: number, seed: number, ragged = 0) {
  const random = rng(seed)
  const edge = (y: number) => ragged * (0.5 + 0.32 * Math.sin(y * 2.3) + 0.18 * Math.sin(y * 7.1 + 1))
  const rows = Math.ceil((y1 - y0) / 0.4)
  for (let i = 0; i < rows; i++) {
    const h = (y1 - y0) / rows,
      y = y0 + (i + 0.5) * h,
      cut = edge(y) + 0.06
    k.box(cut / 2, y, 0.02, w - cut, h, 0.05, 'grass:#86a052')
  }
  const n = Math.round(w * (y1 - y0) * 58)
  for (let i = 0; i < n; i++) {
    const y = y0 + random(y1 - y0),
      x = -w / 2 + edge(y) + random(w - edge(y))
    const s = 0.066 + random(0.05),
      lean = (random() - 0.5) * 1.1,
      z = 0.045 + random(0.03)
    const c = Math.cos(lean) * s,
      d = Math.sin(lean) * s,
      out = z + 0.035 + random(0.05)
    const tint = creeperLeaves[Math.floor(random(creeperLeaves.length))]
    const root: [number, number, number] = [x - d * 0.6, y + c * 0.6, z],
      tip: [number, number, number] = [x + d, y - c, out]
    k.tri(root, [x - c * 0.72, y - d * 0.72, z + 0.015], tip, tint)
    k.tri(root, tip, [x + c * 0.72, y + d * 0.72, z + 0.015], tint)
  }
}

/** Lapped weatherboards in wall space. A dark line under each board marks the lap. */
export function boarded(k: Kit, w: number, y0: number, y1: number, tint: string, lap: string, step = 0.15) {
  const n = Math.round(y1 / step),
    h = y1 / n
  k.box(0, (y0 + 0.04) / 2, -0.09, w, 0.04 - y0, 0.18, 'brick:#6f6258')
  k.box(0, y1 / 2 + 0.02, -0.1, w, y1 - 0.04, 0.16, tint)
  for (let i = 0; i < n; i++) {
    const y = i * h + 0.04
    // Each board leans out at the foot. Slope and lower edge stay visible.
    const face: Point3[] = [
      [-w / 2, y, 0.022],
      [w / 2, y, 0.022],
      [w / 2, Math.min(y + h, y1), 0.002],
      [-w / 2, Math.min(y + h, y1), 0.002],
    ]
    pitch(k, face, tint)
    if (i) k.box(0, y - 0.006, 0.005, w, 0.013, 0.01, lap)
  }
  for (const s of [-1, 1]) k.box(s * (w / 2 - 0.035), y1 / 2 + 0.02, 0.004, 0.09, y1 - 0.04, 0.06, tint)
}
