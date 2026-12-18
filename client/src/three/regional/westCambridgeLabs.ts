import type { Kit } from '../kit'

// The bespoke faces on J J Thomson Avenue use double-sided sheets for
// membranes, flashings and glazing. Box instances still carry the structure.
export type Point = [number, number, number]

export function sheet(k: Kit, a: Point, b: Point, c: Point, d: Point, tint: string) {
  k.tri(a, b, c, tint)
  k.tri(a, c, d, tint)
}

// Elevation in the local wall plane. Local +Z faces out towards the viewer.
export function panel(k: Kit, x: number, y: number, z: number, w: number, h: number, tint: string) {
  const l = x - w / 2,
    r = x + w / 2,
    t = y + h / 2,
    b = y - h / 2
  sheet(k, [l, b, z], [r, b, z], [r, t, z], [l, t, z], tint)
}

// Roll the two bright jambs and the head over the glass, with a projecting
// sill and a narrow shadow line. The backing wall remains continuous.
export function reveal(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  d: number,
  tint: string,
  glass: string
) {
  const l = x - w / 2,
    r = x + w / 2,
    t = y + h / 2,
    b = y - h / 2,
    edge = z + d
  panel(k, x, y, z, w, h, 'metal:#292b2d')
  panel(k, x, y, z + 0.014, w - 0.117, h - 0.119, glass)
  for (const s of [-1, 1]) {
    const u = x + (s * w) / 2,
      v = u - s * 0.043
    sheet(k, [u, b, z], [v, b, edge], [v, t, edge], [u, t, z], tint)
  }
  sheet(k, [l, b, z], [r, b, z], [r, b - 0.036, edge], [l, b - 0.036, edge], tint)
  panel(k, x, b - 0.058, edge, w, 0.044, tint)
  sheet(k, [l, t, z], [r, t, z], [r, t, edge + 0.043], [l, t, edge + 0.043], tint)
  panel(k, x, t - 0.016, edge + 0.043, w + 0.068, 0.032, tint)
}
