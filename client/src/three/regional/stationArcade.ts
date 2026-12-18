import type { Kit } from '../kit'
import { ivory, pale, recess, iron } from '../blocks/regionalDetails'

type Point = [number, number, number]
const blue = '#27578b'
const red = '#ac3845'
const gold = '#edc063'
const white = '#f1eee1'
const ink = '#272536'

// Stone rims and recessed painted fields. Colour groups follow the
// spandrels in the square-facing photograph. Charges are abbreviated.
export function roundel(k: Kit, x: number, y: number, z: number, field: string, kind: number) {
  const p = (i: number, r: number, d: number): Point => [
    x + r * Math.cos((i * Math.PI) / 9),
    y + r * Math.sin((i * Math.PI) / 9),
    z + d,
  ]
  const face = (u: number, v: number): Point => [x + u, y + v, z + 0.084]
  const band = (ax: number, ay: number, bx: number, by: number, r: number, colour: string) => {
    const a = Math.atan2(by - ay, bx - ax),
      dx = -Math.sin(a) * r,
      dy = Math.cos(a) * r
    const start = face(ax + dx, ay + dy),
      end = face(bx - dx, by - dy)
    k.tri(start, face(ax - dx, ay - dy), end, colour)
    k.tri(start, end, face(bx + dx, by + dy), colour)
  }
  for (let i = 0; i < 18; i++) {
    const a = p(i, 0.386, 0.002),
      b = p(i + 1, 0.386, 0.002)
    const c = p(i, 0.325, 0.102),
      d = p(i + 1, 0.325, 0.102)
    const u = p(i, 0.264, 0.078),
      v = p(i + 1, 0.264, 0.078)
    k.tri(a, b, c, pale)
    k.tri(b, d, c, pale)
    k.tri(c, d, u, ivory)
    k.tri(u, d, v, ivory)
    k.tri([x, y, z + 0.078], u, v, field)
  }
  const light = field === white ? blue : kind === 1 ? gold : white
  if (kind === 1) {
    for (const j of [-1, 1])
      for (const s of [-1, 1]) band(0, 0.12 * j + 0.057, s * 0.154, 0.12 * j - 0.063, 0.028, light)
  } else if (kind === 2) {
    for (const [u, v] of [
      [0, -0.118],
      [-0.109, 0.077],
      [0.109, 0.077],
    ]) {
      k.tri(face(u - 0.052, v), face(u + 0.052, v), face(u, v + 0.069), light)
      k.tri(face(u - 0.052, v), face(u, v - 0.05), face(u + 0.052, v), gold)
    }
  } else {
    const t = kind === 3 ? 0.163 : 0
    band(-0.219 + t * 0.32, -t, 0.219 - t * 0.32, t, 0.029, light)
    band(-t, 0.219 - t * 0.32, t, -0.219 + t * 0.32, 0.029, light)
  }
}

export const westArms = [
  red,
  blue,
  white,
  '#5f8dad',
  red,
  ink,
  blue,
  white,
  '#5f8dad',
  white,
  red,
  '#704334',
  ink,
  blue,
  '#776590',
  red,
]

// The north range is the Old Ticket Office. Robinson + Hall, March 2026,
// pp. 8 and 13–14, show seven openings under a parapet, with a hipped
// slate roof and stepped ends behind. No new courtyard objects.
export function oldTicketOffice(k: Kit, w: number) {
  const casework = 'portland:#97866b'
  const sash = '#eee7d7'
  const front = 'stock:#fff0ca'
  k.box(0, 3.489, 0.016, w, 7.188, 0.061, front)
  k.box(0, 0.166, 0.079, w, 0.36, 0.146, recess)
  for (const [y, h, d] of [
    [5.624, 0.116, 0.203],
    [5.77, 0.118, 0.296],
    [6.839, 0.149, 0.232],
    [7.145, 0.199, 0.403],
  ]) {
    k.box(0, y, 0.082, w + 0.085, h, d, pale)
  }
  k.box(0, 7.238, 0.119, w + 0.116, 0.083, 0.433, iron)
  const step = w / 7
  const keys = [blue, white, ink, red, blue, '#63384a', ink]
  for (let j = 0; j < 7; j++) {
    const x = (j - 3) * step
    const door = j === 0 || j === 3 || j === 4
    roundel(k, x, 6.317, 0.046, keys[j], [2, 1, 0, 1, 3, 2, 3][j])
    k.box(x, 2.156, 0.067, 1.615, 4.365, 0.079, '#312c26')
    k.box(x, 4.426, 0.101, 1.822, 0.154, 0.273, casework)
    k.box(x, 4.588, 0.154, 2.078, 0.156, 0.357, casework)
    for (const s of [-1, 1]) {
      k.box(x + s * 0.883, 2.207, 0.128, 0.184, 4.368, 0.236, casework)
      k.box(x + s * 0.768, 2.16, 0.141, 0.075, 4.272, 0.106, sash)
    }
    if (door) {
      k.box(x, 1.289, 0.121, 1.451, 2.591, 0.076, j === 4 ? '#324957' : '#382621')
      for (const s of [-1, 1])
        k.box(x + s * 0.364, 1.331, 0.161, 0.568, 2.337, 0.031, j === 4 ? '#1f3641' : '#281917')
      k.box(x, 1.296, 0.181, 0.047, 2.605, 0.051, '#74614b')
      for (const s of [-1, 1]) {
        k.box(x + s * 0.139, 1.17, 0.197, 0.036, 0.426, 0.077, 'metal:#c6aa72')
        k.box(x + s * 0.371, 1.701, 0.185, 0.534, 0.062, 0.025, j === 4 ? '#324957' : '#382621')
      }
      k.box(x, 0.068, 0.179, 1.449, 0.132, 0.081, recess)
    } else {
      k.box(x, 0.465, 0.101, 1.531, 1.035, 0.099, front)
      k.box(x, 0.975, 0.184, 1.796, 0.135, 0.323, pale)
      k.box(x, 1.84, 0.118, 1.439, 1.554, 0.039, 'glass:#48545a')
      k.box(x, 1.793, 0.15, 1.464, 0.053, 0.057, sash)
      for (const s of [-1, 1]) k.box(x + s * 0.242, 1.848, 0.151, 0.044, 1.671, 0.054, sash)
    }
    k.box(x, 3.262, 0.118, 1.446, 1.237, 0.042, 'glass:#424849')
    for (const s of [-1, 1]) k.box(x + s * 0.242, 3.252, 0.149, 0.044, 1.263, 0.065, sash)
    for (const y of [2.625, 3.909]) k.box(x, y, 0.149, 1.456, 0.102, 0.079, sash)
    if (door) k.box(x, 4.078, 0.156, 1.432, 0.242, 0.067, sash)
    if (j === 0 || j === 3)
      k.sign(x, 4.078, 0.194, 1.339, 0.211, 'OLD TICKET OFFICE', 'transparent', ink, 0, {
        font: 'Arial',
        height: 0.636,
      })
    if (j === 1 || j === 3) {
      k.box(x - step * 0.5, 2.944, 0.223, 0.071, 0.089, 0.404, iron)
      k.box(x - step * 0.5, 2.927, 0.411, 0.438, 0.079, 0.104, iron)
      k.box(x - step * 0.5, 2.873, 0.41, 0.387, 0.031, 0.075, '!#e0be8f')
    }
  }
  k.sign(-step * 1.5, 5.136, 0.133, 5.783, 0.573, 'OLD TICKET OFFICE', 'transparent', '#28231c', 0, {
    font: 'Arial',
    height: 0.832,
    tracking: 0.042,
    raised: true,
  })
  const half = w / 2 - 0.115,
    ridge = half - 3.572
  for (const side of [-1, 1]) {
    const z = side < 0 ? -8.564 : -0.274
    const p: Point = [-half, 7.21, z],
      q: Point = [half, 7.21, z],
      l: Point = [-ridge, 8.693, -4.419],
      r: Point = [ridge, 8.693, -4.419]
    k.tri(p, q, r, 'slate:#787979')
    k.tri(p, r, l, 'slate:#787979')
    k.tri(
      [side * half, 7.21, -0.274],
      [side * half, 7.21, -8.564],
      [side * ridge, 8.693, -4.419],
      'slate:#696969'
    )
    for (let level = 0; level < 3; level++) {
      k.box(
        side * half,
        7.305 + 0.217 * level,
        -4.419,
        0.243,
        0.286,
        8.478 - level * 1.128,
        level === 2 ? pale : front
      )
    }
    k.box(side * (half - 0.035), 2.878, 0.103, 0.098, 5.822, 0.115, iron)
  }
  k.box(0, 8.69, -4.419, 2 * ridge, 0.142, 0.155, '#9d9185')
}
