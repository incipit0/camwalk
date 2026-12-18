import type { Kit } from '../kit'
import type { Point } from './millParadeRoof'

// Mill Road façades share a local coordinate system with +Z towards the
// street. Keep the same triangle diagonal and default Kit texture mapping.
export function quad(
  k: Kit,
  a: Point,
  b: Point,
  c: Point,
  d: Point,
  tint: string,
  project?: (p: Point) => [number, number]
) {
  if (project) {
    const u = project(a),
      v = project(c)
    k.tri(a, b, c, tint, [u, project(b), v])
    k.tri(a, c, d, tint, [u, v, project(d)])
  } else {
    k.tri(a, b, c, tint)
    k.tri(a, c, d, tint)
  }
}

// Flat labels, painted fillets and glazing beads on a solid backing.
export function panel(k: Kit, x: number, y: number, z: number, w: number, h: number, paint: string) {
  const l = x - w / 2,
    r = x + w / 2,
    b = y - h / 2,
    t = y + h / 2
  quad(k, [l, b, z], [r, b, z], [r, t, z], [l, t, z], paint)
}

export function strip(k: Kit, x: number, y: number, u: number, v: number, z: number, w: number, paint: string) {
  const scale = w / (2 * Math.hypot(u - x, v - y)),
    dx = (y - v) * scale,
    dy = (u - x) * scale
  quad(k, [x - dx, y - dy, z], [u - dx, v - dy, z], [u + dx, v + dy, z], [x + dx, y + dy, z], paint)
}

// Set out solid mouldings by their projecting front edge.
export function bar(k: Kit, x: number, y: number, z: number, w: number, h: number, d: number, tint: string) {
  k.box(x, y, z - d / 2, w, h, d, tint)
}

// Vertical joinery between two rails only exposes its face and cheeks.
export function jamb(k: Kit, x: number, y: number, z: number, w: number, h: number, d: number, paint: string) {
  const front = z + d / 2,
    back = z - d / 2,
    top = y + h / 2,
    bottom = y - h / 2
  panel(k, x, y, front, w, h, paint)
  for (const u of [x - w / 2, x + w / 2])
    quad(k, [u, bottom, back], [u, bottom, front], [u, top, front], [u, top, back], paint)
}

// Four raking surfaces between the outer arris and the inset panel.
export function bevel(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  margin: number,
  recess: number,
  finish: string
) {
  const l = x - w / 2,
    r = x + w / 2,
    b = y - h / 2,
    t = y + h / 2,
    d = z - recess,
    a: Point = [l + margin, b + margin, d],
    c: Point = [r - margin, b + margin, d],
    e: Point = [r - margin, t - margin, d],
    f: Point = [l + margin, t - margin, d]
  quad(k, [l, b, z], [r, b, z], c, a, finish)
  quad(k, [r, b, z], [r, t, z], e, c, finish)
  quad(k, [r, t, z], [l, t, z], f, e, finish)
  quad(k, [l, t, z], [l, b, z], a, f, finish)
}

// A fan anchored on the rim takes n - 2 triangles. Use radii here and
// full outside dimensions for oval, matching the panel measurements.
export function ellipse(
  k: Kit,
  x: number,
  y: number,
  z: number,
  rx: number,
  ry: number,
  paint: string,
  n = 10
) {
  const first: Point = [x + rx, y, z]
  // Rows of diamond tiles on the shopfronts.
  if (n === 4) return quad(k, first, [x, y + ry, z], [x - rx, y, z], [x, y - ry, z], paint)
  let prev = first
  for (let i = 1; i < n; i++) {
    const angle = (2 * Math.PI * i) / n
    const next: Point = [x + rx * Math.cos(angle), y + ry * Math.sin(angle), z]
    if (i > 1) k.tri(first, prev, next, paint)
    prev = next
  }
}

export function oval(k: Kit, x: number, y: number, z: number, w: number, h: number, tint: string, n = 12) {
  ellipse(k, x, y, z, w / 2, h / 2, tint, n)
}

// Use the level eave as the local horizontal axis. Courses then run
// across each sloping face even when a hip turns the roof through 90°.
export function slates(k: Kit, a: Point, b: Point, c: Point, tint: string, d?: Point) {
  const dx = b[0] - a[0],
    dz = b[2] - a[2],
    run = Math.hypot(dx, dz)
  function uv([x, y, z]: Point): [number, number] {
    const across = ((x - a[0]) * dx + (z - a[2]) * dz) / run
    const back = ((x - a[0]) * dz - (z - a[2]) * dx) / run
    return [across, Math.hypot(y - a[1], back)]
  }
  const corner = uv(c)
  k.tri(a, b, c, tint, [[0, 0], [run, 0], corner])
  if (d) k.tri(a, c, d, tint, [[0, 0], corner, uv(d)])
}
