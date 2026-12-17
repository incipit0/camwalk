import type { Kit } from './kit'
import type { Elevation } from './blocks/types'

// The southern frontages face northwest. Local X runs towards Trinity Street.
// The OSM party walls bound each shop. Joinery dimensions are estimates from
// the pictures linked in each numbered block, including the historic sashes.
// https://greatercambridgeplanning.org/media/iqkh5sid/green-street.pdf#page=2
export const cream = '#ece9da',
  iron = 'metal:#282725',
  brass = 'metal:#ba9258',
  soot = 'stock:#ae9f93'
export const sans = {
  border: false,
  font: 'Arial,sans-serif',
  weight: 500,
  height: 0.76,
  tracking: 0.04,
  raised: true,
}
export const front = ({ yaw }: Elevation) => Math.cos(yaw) < -0.76 && Math.sin(yaw) < -0.36

export function upper(k: Kit, { w, h }: Elevation, bays: number[], material = soot) {
  k.box(0, h - 0.24, 0.04, w, 0.13, 0.19, material)
  k.box(0, h - 0.03, 0.046, w, 0.08, 0.213, 'stone:#958b7e')
  const levels = h < 8 ? 1 : 2
  for (const [i, ratio] of bays.entries()) {
    const x = ratio * w
    for (let row = 0; row < levels; row++) {
      const y = 3.29 + ((row + 0.5) * (h - 3.41)) / levels
      const a = Math.min(1.32, (w / bays.length) * 0.585),
        b = row === 0 ? 1.846 : 1.42
      k.box(x, y, 0.023, a + 0.151, b + 0.13, 0.084, '#696456')
      k.box(x, y, 0.048, a + 0.1, b + 0.086, 0.067, cream)
      k.box(x, y, 0.076, a, b, 0.045, (i + row) % 3 === 1 ? 'sash:#ddddda' : 'sash:#e9e6df')
      k.box(x, y, 0.115, a + 0.048, 0.046, 0.055, cream)
      for (const u of [-1, 1]) k.box(x + (u * a) / 6, y, 0.105, 0.017, b, 0.022, cream)
      k.box(x, y - b / 2 - 0.073, 0.087, a + 0.32, 0.109, 0.28, 'portland:#d8d4c5')
      for (let j = -4; j <= 4; j++)
        k.box(
          x + ((a + 0.13) * j) / 9,
          y + b / 2 + 0.173,
          0.021,
          (a + 0.12) / 9,
          0.205,
          0.061,
          j % 2 ? material : 'stock:#bfaf99',
          0,
          0,
          -j * 0.035
        )
    }
  }
  const pipe = -w / 2 + 0.077
  k.cyl(pipe, h / 2, 0.163, 0.044, 0.044, h, iron, 8)
  for (const y of [0.43, 2.86, h - 0.61]) k.cyl(pipe, y, 0.163, 0.065, 0.066, 0.088, iron, 8)
}

export function fascia(k: Kit, x: number, w: number, paint: string, title = '', ink = cream) {
  k.box(x, 3.009, 0.145, w, 0.567, 0.245, paint)
  k.box(x, 3.311, 0.172, w, 0.076, 0.329, paint)
  k.box(x, 3.361, 0.18, w, 0.042, 0.382, iron)
  k.box(x, 2.713, 0.132, w, 0.081, 0.275, paint)
  if (title) k.sign(x, 3.013, 0.273, w - 0.18, 0.431, title, 'transparent', ink, 0, sans)
}

export function display(k: Kit, x: number, w: number, paint: string, room: string, base = 0.36) {
  k.box(x, (base + 2.738) / 2, 0.058, w, 2.738 - base, 0.052, room)
  for (const s of [-1, 1]) k.box(x + s * (w / 2 - 0.064), 1.37, 0.124, 0.127, 2.74, 0.218, paint)
  k.box(x, base / 2, 0.113, w, base, 0.176, paint)
  k.box(x, base, 0.137, w, 0.073, 0.257, paint)
  k.box(x, 2.655, 0.123, w, 0.072, 0.193, paint)
}

export function door(k: Kit, x: number, w: number, paint: string, room: string, leaves = 2) {
  display(k, x, w, paint, room, 0.236)
  k.box(x, 0.077, 0.175, w, 0.155, 0.393, 'stone:#91877b')
  k.box(x, 2.345, 0.125, w, 0.078, 0.162, paint)
  for (let j = 0; j < leaves; j++) {
    const u = x + w * ((j + 0.5) / leaves - 0.5)
    k.box(u, 0.403, 0.14, w / leaves, 0.386, 0.114, paint)
    for (const s of [-1, 1]) k.box(u + s * (w / leaves / 2 - 0.03), 1.336, 0.151, 0.06, 2.201, 0.075, paint)
    const hand = u + (j === 0 ? 1 : -1) * (w / leaves / 2 - 0.12)
    k.rod(hand, 0.88, 0.23, hand, 1.274, 0.23, 0.017, brass)
    for (const y of [0.895, 1.26]) k.rod(hand, y, 0.163, hand, y, 0.231, 0.014, brass)
  }
}

export function blade(k: Kit, x: number, y: number, paint: string, caption: string, ink = cream) {
  k.rod(x, y + 0.435, 0.016, x, y + 0.435, 0.979, 0.025, iron)
  k.rod(x, y + 0.646, 0.017, x, y + 0.435, 0.445, 0.015, iron)
  k.box(x, y, 0.587, 0.071, 0.63, 0.697, paint)
  for (const side of [-1, 1]) {
    const z = 0.587 + side * 0.253
    k.rod(x, y + 0.277, z, x, y + 0.439, z, 0.017, iron)
    k.sign(x + side * 0.039, y, 0.587, 0.597, 0.295, caption, 'transparent', ink, (side * Math.PI) / 2, sans)
  }
}
