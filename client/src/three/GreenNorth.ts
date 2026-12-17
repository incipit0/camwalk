import type { Kit } from './kit'

// Shared joinery of the individual north-side leases. The imagery used for
// comparison predates some leases. Depths and obscured details are estimates.
// https://greatercambridgeplanning.org/media/iqkh5sid/green-street.pdf#page=1
export const white = '#eee8db'
export const dark = 'metal:#292929'
export const brass = 'metal:#c0a464'
export const stone = 'portland:#b9b098'
export const letters = { border: false, raised: true, pixelsPerMetre: 342, tracking: 0.064, height: 0.73 }
export const sans = { ...letters, font: 'Arial,sans-serif' }

export function sash(k: Kit, x: number, y: number, w: number, h: number, rail = false, split = true) {
  k.box(x, y, 0.071, w + 0.175, h + 0.142, 0.092, '#504639')
  k.box(x, y, 0.125, w, h, 0.054, 'glass:#5b6269')
  for (const s of [-1, 1]) {
    k.box(x + (s * w) / 2, y, 0.157, 0.071, h, 0.054, white)
    k.box(x, y + (s * h) / 2, 0.164, w + 0.1, 0.078, 0.067, white)
    if (split) {
      k.box(x + (s * w) / 6, y, 0.161, 0.024, h, 0.039, white)
      for (const row of [1, 2]) k.box(x, y + (s * row * h) / 6, 0.159, w, 0.021, 0.04, white)
    }
  }
  k.box(x, y, 0.173, w, 0.073, 0.07, white)
  const base = y - h / 2 - 0.101
  k.box(x, base, 0.132, w + 0.34, 0.13, 0.298, stone)
  if (rail) {
    for (const dy of [0.09, 0.31]) k.box(x, base + dy, 0.407, w + 0.07, 0.029, 0.029, dark)
    for (const s of [-1, 1]) k.box(x + (s * w) / 2, base + 0.31, 0.239, 0.029, 0.029, 0.344, dark)
    for (let i = -4; i <= 4; i++) k.box(x + (i * w) / 8, base + 0.2, 0.408, 0.016, 0.244, 0.017, dark)
  }
}

export function upper(
  k: Kit,
  w: number,
  h: number,
  material: string,
  bays: number,
  rail = false,
  split = true
) {
  k.box(0, (h + 3.42) / 2, 0.036, w, h - 3.42, 0.071, material)
  k.box(0, h - 0.047, 0.08, w, 0.152, 0.213, stone)
  for (let i = 0; i < bays; i++) {
    const x = w * ((i + 0.5) / bays - 0.5)
    sash(k, x, 5.12, 1.134, 2.124, rail, split)
    sash(k, x, 8.433, 1.07, 1.66, false, split)
  }
}

export function pipe(k: Kit, x: number, h: number) {
  k.cyl(x, h / 2, 0.2, 0.052, 0.052, h, dark, 9)
  for (const y of [0.83, 3.79, 6.24, 8.95, h - 0.53]) {
    k.cyl(x, y, 0.2, 0.067, 0.067, 0.067, dark, 9)
    k.box(x, y, 0.117, 0.18, 0.045, 0.145, dark)
  }
}

export function shop(k: Kit, w: number, paint: string, room: string) {
  k.box(0, 1.52, 0.04, w, 3.04, 0.092, room)
  k.box(0, 3.196, 0.114, w, 0.494, 0.249, paint)
  k.box(0, 2.944, 0.154, w, 0.073, 0.336, paint)
  k.box(0, 3.475, 0.163, w, 0.118, 0.345, paint)
  k.box(0, 3.554, 0.18, w, 0.049, 0.401, 'metal:#524c40')
  for (const side of [-1, 1]) jamb(k, side * (w / 2 - 0.115), paint)
}
export function jamb(k: Kit, x: number, paint: string) {
  k.box(x, 1.476, 0.191, 0.219, 2.951, 0.264, paint)
  k.box(x, 0.225, 0.206, 0.252, 0.449, 0.314, paint)
  k.box(x, 2.792, 0.227, 0.272, 0.277, 0.302, paint)
  k.box(x, 2.65, 0.216, 0.274, 0.088, 0.348, paint)
}
export function pane(k: Kit, x: number, w: number, paint: string, sill: number, bays: number) {
  k.box(x, 1.45 + sill / 2, 0.256, w, 2.9 - sill, 0.014, 'plateGlass:#798a92')
  k.box(x, sill / 2, 0.146, w, sill, 0.293, paint)
  k.box(x, sill, 0.19, w, 0.076, 0.351, paint)
  for (let i = 0; i <= bays; i++)
    k.box(x + w * (i / bays - 0.5), 1.459 + sill / 2, 0.28, 0.055, 2.92 - sill, 0.093, paint)
}
export function door(k: Kit, x: number, w: number, paint: string, step = 0.19) {
  for (const side of [-1, 1]) k.box(x + side * w * 0.5, 1.453, 0.182, 0.091, 2.916, 0.238, paint)
  k.box(x, step / 2, 0.196, w, step, 0.397, stone)
  k.box(x, step + 0.219, 0.13, w, 0.438, 0.082, paint)
  k.box(x, 1.731, 0.132, w, 2.36, 0.038, 'plateGlass:#465261')
  k.box(x, 2.46, 0.15, w, 0.102, 0.108, paint)
  k.box(x, step + 0.274, 0.184, w * 0.49, 0.086, 0.017, brass)
  k.cyl(x + 0.34 * w, 1.19, 0.215, 0.021, 0.021, 0.397, brass, 8)
  for (const y of [1.01, 1.374]) k.box(x + 0.34 * w, y, 0.176, 0.026, 0.026, 0.096, brass)
}
export function arch(k: Kit, x: number, w: number, y: number, rise: number, paint: string, depth = 0.362) {
  const point = (i: number) => [
    x + w * 0.5 * Math.cos((Math.PI * i) / 16),
    y + rise * Math.sin((Math.PI * i) / 16),
  ]
  for (let i = 0; i < 16; i++) {
    const [a, b] = point(i),
      [c, d] = point(i + 1)
    k.box(
      (a + c) / 2,
      (b + d) / 2,
      depth,
      Math.hypot(c - a, d - b) + 0.015,
      0.076,
      0.068,
      paint,
      0,
      0,
      Math.atan2(d - b, c - a)
    )
    k.tri([a, b, depth - 0.043], [c, d, depth - 0.043], [a, 3.06, depth - 0.043], paint)
    k.tri([a, 3.06, depth - 0.043], [c, d, depth - 0.043], [c, 3.06, depth - 0.043], paint)
  }
}
export function bracket(k: Kit, x: number, title: string, background: string, ink: string, subtitle?: string) {
  k.box(x, 3.648, 0.779, 0.043, 0.057, 1.37, dark)
  k.rod(x, 4.079, 0.083, x, 3.649, 1.045, 0.023, dark)
  k.box(x, 3.128, 0.89, 0.051, 0.731, 0.918, background)
  for (const z of [0.54, 1.23]) k.box(x, 3.573, z, 0.024, 0.245, 0.022, dark)
  for (const s of [-1, 1]) {
    const yaw = (s * Math.PI) / 2
    k.sign(
      x + s * 0.031,
      subtitle ? 3.224 : 3.122,
      0.89,
      0.899,
      subtitle ? 0.218 : 0.615,
      title,
      background,
      ink,
      yaw,
      { ...letters, height: subtitle ? 0.73 : 0.32, weight: 500 }
    )
    if (subtitle)
      k.sign(x + s * 0.031, 3.012, 0.89, 0.874, 0.177, subtitle, background, ink, yaw, { ...sans, weight: 400 })
  }
}
