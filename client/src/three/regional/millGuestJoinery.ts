import type { Kit } from '../kit'
import type { Point } from './millParadeRoof'

// Local elevations around the Guest Road junction. Draw only exposed faces
// so the small details of each moulding can share one material.
export function quad(k: Kit, a: Point, b: Point, c: Point, d: Point, paint: string) {
  k.tri(a, b, c, paint)
  k.tri(a, c, d, paint)
}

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

export function oval(k: Kit, x: number, y: number, z: number, rx: number, ry: number, paint: string, n = 10) {
  const first: Point = [x + rx, y, z]
  let prev = first
  for (let i = 1; i < n; i++) {
    const angle = (2 * Math.PI * i) / n
    const next: Point = [x + rx * Math.cos(angle), y + ry * Math.sin(angle), z]
    if (i > 1) k.tri(first, prev, next, paint)
    prev = next
  }
}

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

// Small capitals on the projecting boards, door number and window cards.
// Each stroke path is drawn in a 4 by 6 grid. These short runs share the
// existing painted faces in the street tile instead of a texture per line.
const strokes: Record<string, number[][]> = {
  '2': [[0, 5, 1, 6, 3, 6, 4, 5, 4, 4, 0, 0, 4, 0]],
  '6': [[4, 6, 1, 6, 0, 5, 0, 0, 4, 0, 4, 3, 0, 3]],
  '+': [
    [0, 3, 4, 3],
    [2, 5, 2, 1],
  ],
  A: [
    [0, 0, 2, 6, 4, 0],
    [1, 2, 3, 2],
  ],
  B: [
    [0, 0, 0, 6, 3, 6, 4, 5, 4, 3, 0, 3],
    [3, 3, 4, 2, 4, 0, 0, 0],
  ],
  C: [[4, 6, 1, 6, 0, 5, 0, 1, 1, 0, 4, 0]],
  D: [[0, 0, 0, 6, 3, 6, 4, 5, 4, 1, 3, 0, 0, 0]],
  E: [
    [4, 6, 0, 6, 0, 0, 4, 0],
    [0, 3, 3, 3],
  ],
  F: [
    [4, 6, 0, 6, 0, 0],
    [0, 3, 3, 3],
  ],
  H: [
    [0, 0, 0, 6],
    [4, 0, 4, 6],
    [0, 3, 4, 3],
  ],
  I: [[2, 0, 2, 6]],
  L: [[0, 6, 0, 0, 4, 0]],
  M: [[0, 0, 0, 6, 2, 3, 4, 6, 4, 0]],
  N: [[0, 0, 0, 6, 4, 0, 4, 6]],
  O: [[1, 0, 0, 1, 0, 5, 1, 6, 3, 6, 4, 5, 4, 1, 3, 0, 1, 0]],
  P: [[0, 0, 0, 6, 3, 6, 4, 5, 4, 3, 0, 3]],
  R: [
    [0, 0, 0, 6, 3, 6, 4, 5, 4, 3, 0, 3],
    [2, 3, 4, 0],
  ],
  S: [[4, 6, 1, 6, 0, 5, 0, 3, 4, 3, 4, 1, 3, 0, 0, 0]],
  T: [
    [0, 6, 4, 6],
    [2, 6, 2, 0],
  ],
  U: [[0, 6, 0, 1, 1, 0, 3, 0, 4, 1, 4, 6]],
  Y: [
    [0, 6, 2, 3, 4, 6],
    [2, 3, 2, 0],
  ],
}

export function smallPrint(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  text: string,
  paint: string,
  depth = 0
) {
  const advance = (letter: string) => (letter === 'I' ? 3 : letter === ' ' ? 3.5 : 6.55)
  const letters = [...text]
  const dx = w / letters.reduce((width, c) => width + advance(c), 0),
    dy = h / 7
  const weight = Math.min(dx * 1.24, dy * 1.18)
  let left = x - w / 2
  for (const letter of letters) {
    const span = advance(letter) * dx
    const center = left + span / 2
    if (letter !== ' ')
      for (const path of strokes[letter]) {
        for (let i = 2; i < path.length; i += 2) {
          const a = center + (path[i - 2] - 2) * dx,
            b = y + (path[i - 1] - 3) * dy
          const u = center + (path[i] - 2) * dx,
            v = y + (path[i + 1] - 3) * dy
          const len = Math.hypot(u - a, v - b)
          if (depth) {
            k.box(
              (a + u) / 2,
              (b + v) / 2,
              z - depth / 2,
              len + weight * 0.92,
              weight,
              depth,
              paint,
              0,
              0,
              Math.atan2(v - b, u - a)
            )
          } else {
            const t = (weight * 0.46) / len
            strip(k, a - (u - a) * t, b - (v - b) * t, u + (u - a) * t, v + (v - b) * t, z, weight, paint)
          }
        }
      }
    left += span
  }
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
  panel(k, x, y + 0.105, 0.008, w + 0.22, 0.21, '#998b7b')
  for (let i = 0; i < count; i++) {
    const a = i / count - 0.5,
      b = (i + 1) / count - 0.5
    const foot = (u: number): Point => [x + u * w, y + rise * (1 - 4 * u * u), 0.017]
    const crown = (u: number): Point => [x + u * (w + 0.234), y + 0.217 + rise * 0.54 * (1 - 4 * u * u), 0.017]
    quad(
      k,
      foot(a + 0.003),
      foot(b - 0.003),
      crown(b - 0.003),
      crown(a + 0.003),
      paint[(i * 3 + Math.floor(i / 4)) % paint.length]
    )
  }
}

// Swept shop console with two returns, a stepped cap and a small pediment.
export function consoleBracket(k: Kit, x: number, w: number, paint: string, shadow: string) {
  const profile = [
    [2.67, 0.233],
    [2.725, 0.312],
    [2.91, 0.347],
    [3.08, 0.434],
    [3.327, 0.434],
    [3.416, 0.357],
  ]
  for (let i = 1; i < profile.length; i++) {
    const [y, z] = profile[i - 1],
      [u, v] = profile[i]
    quad(k, [x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, u, v], [x - w / 2, u, v], paint)
  }
  for (const s of [-1, 1]) {
    const a = x + (s * w) / 2
    const foot: Point = [a, 2.67, 0.01]
    let last: Point = [a, 2.67, 0.233]
    for (let i = 1; i < profile.length; i++) {
      const next: Point = [a, profile[i][0], profile[i][1]]
      k.tri(foot, last, next, shadow)
      last = next
    }
    k.tri(foot, last, [a, 3.416, 0.01], shadow)
  }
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
