import type { Kit } from '../kit'

export type Point = [number, number, number]

// Local elevation coordinates for the five Eddington sites. Restrict thin
// cladding, mullion covers and internal linings to their visible faces.
export function quad(k: Kit, a: Point, b: Point, c: Point, d: Point, tint: string) {
  k.tri(a, b, c, tint)
  k.tri(a, c, d, tint)
}

export function panel(k: Kit, x: number, y: number, z: number, w: number, h: number, tint: string) {
  const l = x - w / 2,
    r = x + w / 2,
    b = y - h / 2,
    t = y + h / 2
  quad(k, [l, b, z], [r, b, z], [r, t, z], [l, t, z], tint)
}

// Thin glass sheets use the tile's existing box instances. Place the
// front surface at z so recessed panes can share the same reveal datum.
export function pane(k: Kit, x: number, y: number, z: number, w: number, h: number, tint: string) {
  k.box(x, y, z - 0.004, w, h, 0.008, tint)
}

// Continue courses at full scale around a turn, including returns viewed
// end-on. Use the running distance along the face for the horizontal UV.
export function wall(
  k: Kit,
  x: number,
  z: number,
  X: number,
  Z: number,
  b: number,
  t: number,
  tint: string,
  u = 0,
  scale = 1
) {
  const v = u + Math.hypot(X - x, Z - z) * scale
  k.tri([x, b, z], [X, b, Z], [X, t, Z], tint, [
    [u, b],
    [v, b],
    [v, t],
  ])
  k.tri([x, b, z], [X, t, Z], [x, t, z], tint, [
    [u, b],
    [v, t],
    [u, t],
  ])
}

export function shelf(k: Kit, x: number, y: number, w: number, back: number, front: number, tint: string) {
  const l = x - w / 2,
    r = x + w / 2
  quad(k, [l, y, front], [r, y, front], [r, y, back], [l, y, back], tint)
}

// Map a run of slots along the first edge of a soffit or louvred panel.
// A narrow slice of each aperture on the standard 19 x 23 perforated
// sheet gives a thin standing seam. Broader slices are used for vents.
export function slats(
  k: Kit,
  a: Point,
  b: Point,
  c: Point,
  d: Point | null,
  n: number,
  tint: string,
  offset = 0.227
) {
  const mat = 'perforated:' + tint
  const u = 0,
    U = n / 19,
    v = (0.5 + offset) / 23,
    V = (0.505 + offset) / 23
  k.tri(a, b, c, mat, [
    [u, v],
    [U, v],
    [U, V],
  ])
  if (d)
    k.tri(a, c, d, mat, [
      [u, v],
      [U, V],
      [u, V],
    ])
}

export function reveal(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  back: number,
  front: number,
  tint: string
) {
  const l = x - w / 2,
    r = x + w / 2,
    b = y - h / 2,
    t = y + h / 2
  wall(k, l, front, l, back, b, t, tint)
  wall(k, r, back, r, front, b, t, tint)
  shelf(k, x, b, w, back, front, tint)
  shelf(k, x, t, w, back, front, tint)
}
