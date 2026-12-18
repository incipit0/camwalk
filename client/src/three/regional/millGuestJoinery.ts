import type { Kit } from '../kit'
import { panel, quad } from './millPanels'
import type { Point } from './millParadeRoof'

// These little circular details share the hexagonal and octagonal instances
// used for the pipes and ridge tiles. Position them by the face on show.
export function disc(
  k: Kit,
  x: number,
  y: number,
  z: number,
  r: number,
  paint: string,
  depth = 0.003,
  sides = 6
) {
  k.cyl(x, y, z - depth / 2, r, r, depth, paint, sides, Math.PI / 2, Math.PI / sides)
}

// Top, underside, edges and inset face of a shallow bevel. The rear fits
// against an opaque backing. Use the outer box dimensions for alignment.
export function bevel(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  depth: number,
  paint: string,
  edge: string,
  inset = 0.022
) {
  const a = w / 2,
    b = h / 2,
    u = a - inset,
    v = b - inset,
    d = z - depth
  panel(k, x, y, z, w - 2 * inset, h - 2 * inset, paint)
  for (const s of [-1, 1]) {
    quad(k, [x + s * a, y - b, d], [x + s * u, y - v, z], [x + s * u, y + v, z], [x + s * a, y + b, d], edge)
    quad(k, [x - a, y + s * b, d], [x + a, y + s * b, d], [x + u, y + s * v, z], [x - u, y + s * v, z], edge)
  }
}

// Fanned joints and a rubbed, nearly flat head over the window. The
// reveal is shaded down to the glazing to suggest the deep wall thickness.
export function head(k: Kit, x: number, y: number, w: number, rise: number, paint: string[]) {
  const count = 2 * Math.round(w / 0.218) + 1
  const foot = (u: number): Point => [x + u * w, y + rise * (1 - 4 * u * u), 0.017]
  const crown = (u: number): Point => [x + u * (w + 0.234), y + 0.217 + rise * 0.54 * (1 - 4 * u * u), 0.017]
  panel(k, x, y + 0.105, 0.008, w + 0.22, 0.21, '#998b7b')
  for (let i = 0; i < count; i++) {
    const a = i / count - 0.5 + 0.003,
      b = (i + 1) / count - 0.5 - 0.003
    quad(k, foot(a), foot(b), crown(b), crown(a), paint[(i * 3 + Math.floor(i / 4)) % paint.length])
  }
}

// Swept shop console with two returns, a stepped cap and a small pediment.
export function consoleBracket(k: Kit, x: number, w: number, paint: string, shadow: string) {
  const left = x - w / 2,
    right = x + w / 2
  const leftFoot: Point = [left, 2.67, 0.01],
    rightFoot: Point = [right, 2.67, 0.01]
  let a: Point = [left, 2.67, 0.233],
    b: Point = [right, 2.67, 0.233]
  for (const [y, z] of [
    [2.725, 0.312],
    [2.91, 0.347],
    [3.08, 0.434],
    [3.327, 0.434],
    [3.416, 0.357],
  ]) {
    const c: Point = [right, y, z],
      d: Point = [left, y, z]
    quad(k, a, b, c, d, paint)
    k.tri(leftFoot, a, d, shadow)
    k.tri(rightFoot, b, c, shadow)
    a = d
    b = c
  }
  k.tri(leftFoot, a, [left, 3.416, 0.01], shadow)
  k.tri(rightFoot, b, [right, 3.416, 0.01], shadow)
  k.box(x, 3.19, 0.443, w - 0.061, 0.167, 0.03, paint)
  k.box(x, 3.426, 0.23, w + 0.055, 0.082, 0.48, paint)
  k.tri([x - w * 0.57, 3.466, 0.415], [x + w * 0.57, 3.466, 0.415], [x, 3.601, 0.415], paint)
  for (const s of [-1, 1])
    quad(
      k,
      [x, 3.601, 0.415],
      [x + s * w * 0.57, 3.466, 0.415],
      [x + s * w * 0.57, 3.466, 0],
      [x, 3.601, 0],
      shadow
    )
}

// A metal pull with a return at each end and a rectangular escutcheon.
export function handle(k: Kit, x: number, y: number, z: number, h: number, paint: string) {
  k.box(x, y, z + 0.046, 0.034, h, 0.035, paint)
  for (const s of [-1, 1]) {
    k.box(x, y + s * (h / 2 - 0.021), z + 0.023, 0.033, 0.041, 0.064, paint)
    panel(k, x, y + s * (h / 2 - 0.021), z + 0.006, 0.056, 0.072, '#4c4b48')
  }
}
