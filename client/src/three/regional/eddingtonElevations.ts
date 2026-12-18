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

// Slender supports terminate inside the slab and soffit. Reuse the
// elevation finish with no hidden caps, including the engaged half-rounds.
export function column(
  k: Kit,
  x: number,
  z: number,
  radius: number,
  h: number,
  tint: string,
  sides: number,
  half = false
) {
  const step = (2 * Math.PI) / sides
  for (let i = 0; i < (half ? sides / 2 : sides); i++) {
    const a = i * step,
      b = a + step
    wall(
      k,
      x + radius * Math.cos(a),
      z + radius * Math.sin(a),
      x + radius * Math.cos(b),
      z + radius * Math.sin(b),
      -0.051,
      h,
      tint
    )
  }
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
