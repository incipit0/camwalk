import type { Kit } from '../kit'
// Shared joinery in the two sections of the north range of Main Court.
const stone = 'portland:#e3c396'
const light = 'portland:#f4ddb3'
const shade = 'portland:#ab895d'
const tile = 'slate:#bd8365'
const white = 'plaster:#f7eddb'
const sides = [-1, 1]

// The rectangular hood mould turns down at both ends to carved stops.
export function surround(k: Kit, w: number, bottom: number, top: number, gothic: boolean) {
  const h = top - bottom
  const y = bottom + h / 2
  k.box(0, y, 0.03, w + 0.24, h, 0.096, '#4d3727')
  for (const s of sides) {
    k.box(s * (w / 2 + 0.11), y, 0.087, 0.203, h + 0.22, 0.217, stone)
    k.box(s * (w / 2 + 0.025), y, 0.121, 0.084, h, 0.145, shade)
    k.box(s * (w / 2 + 0.067), y, 0.19, 0.047, h, 0.091, light)
    if (gothic) {
      const x = s * (w / 2 + 0.2)
      k.box(x, top - 0.328, 0.202, 0.088, 1.04, 0.128, light)
      k.box(x, top - 0.81, 0.237, 0.186, 0.081, 0.24, stone)
      k.ball(x, top - 0.901, 0.26, 0.091, 0.116, 0.094, light)
    } else {
      for (let j = 0; j < 4; j++)
        k.box(s * (w / 2 + 0.253), bottom + 0.27 + j * 0.822, 0.058, 0.106, 0.38, 0.131, stone)
    }
  }
  k.box(0, bottom - 0.059, 0.129, w + 0.49, 0.165, 0.306, light)
  k.box(0, top + 0.052, 0.094, w + 0.42, 0.184, 0.237, stone)
  k.box(0, top + 0.154, 0.147, w + 0.51, 0.087, 0.335, light)
  k.box(0, top - 0.026, 0.157, w + 0.16, 0.063, 0.136, shade)
}

export function pointedHead(k: Kit, radius: number, rise: number, thickness: number, spandrel = 0) {
  for (const s of sides) {
    let x = s * radius,
      y = 0
    for (let i = 1; i <= 6; i++) {
      const t = i / 6
      const nx = s * radius * (1 - t * t)
      const ny = rise * t * (1.2 - 0.2 * t)
      k.rod(x, y, 0.181, nx, ny, 0.181, thickness, light)
      if (spandrel) {
        k.tri([x, y, 0.135], [nx, ny, 0.135], [x, spandrel, 0.135], stone)
        k.tri([x, spandrel, 0.135], [nx, ny, 0.135], [nx, spandrel, 0.135], stone)
      }
      x = nx
      y = ny
    }
  }
}

export function windowBay(k: Kit, count: number, bottom: number, top: number, gothic: boolean) {
  const pitch = count === 3 ? 0.694 : 0.76
  const w = count * pitch
  const h = top - bottom
  const y = (top + bottom) / 2
  surround(k, w, bottom, top, gothic)
  for (let i = 0; i < count; i++) {
    const x = (i + 0.5 - count / 2) * pitch
    const glass = i === 1 ? 'leaded:#435465' : 'leaded:#5c6876'
    k.box(x, y, 0.086, pitch - 0.05, h, 0.031, glass)
    k.box(x, y, 0.111, 0.024, h, 0.019, '#7e7c70')
    for (let j = 1; j < 9; j++) k.box(x, bottom + (h * j) / 9, 0.111, pitch - 0.06, 0.022, 0.024, '#8a897e')
    const head = gothic ? 0.633 : 0
    if (i) {
      k.box(x - pitch / 2, y - head / 2, 0.147, 0.127, h - head, 0.155, stone)
      k.box(x - pitch / 2, y - head / 2, 0.217, 0.055, h - head, 0.053, light)
    }
    if (gothic) {
      k.at(x, top - head, 0, 0, () => pointedHead(k, pitch / 2 - 0.046, 0.356, 0.045))
      // Paired roundels sit between each pointed light and the square head.
      for (const s of sides) {
        const cx = x + (s * pitch) / 4
        const cy = top - 0.214
        const r = pitch * 0.218
        k.cyl(cx, cy, 0.155, r + 0.03, r + 0.03, 0.11, stone, 16, Math.PI / 2)
        k.cyl(cx, cy, 0.205, r - 0.015, r - 0.015, 0.024, 'leaded:#393f48', 16, Math.PI / 2)
        for (const v of sides) k.ball(cx + v * r * 0.72, cy, 0.219, 0.044, 0.034, 0.023, light)
      }
    }
  }
  if (!gothic) {
    k.box(0, 3.5, 0.169, w, 0.131, 0.181, stone)
    k.box(0, 3.542, 0.207, w, 0.047, 0.153, light)
  }
}

export function dormer(k: Kit, x: number, h: number, round: boolean) {
  k.at(x, h + 0.62, -0.86, 0, () => {
    k.box(0, 0.418, -1.24, 1.824, 2.23, 2.51, 'plaster:#918478')
    k.box(0, 0.75, 0.052, 1.864, 1.52, 0.12, white)
    for (const s of sides) {
      k.box(s * 0.421, 0.761, 0.117, 0.761, 1.28, 0.04, 'leaded:#637181')
      for (let j = 1; j < 4; j++) k.box(s * 0.421, 0.121 + j * 0.32, 0.148, 0.76, 0.022, 0.037, '#cbc7b8')
      k.box(s * 0.421, 0.761, 0.149, 0.028, 1.28, 0.033, '#cbc7b8')
    }
    k.box(0, 0.04, 0.085, 2.042, 0.108, 0.257, white)
    k.box(0, 1.534, 0.082, 2.092, 0.14, 0.465, white)
    const segments = round ? 14 : 2
    let a = -1.028,
      b = 1.572
    for (let j = 1; j <= segments; j++) {
      const t = (Math.PI * j) / segments
      const c = -1.028 * Math.cos(t)
      const d = 1.572 + (round ? 0.809 : 0.627) * Math.sin(t)
      const angle = Math.atan2(d - b, c - a)
      const run = Math.hypot(c - a, d - b)
      k.tri([a, b, 0.175], [c, d, 0.175], [0, 1.564, 0.175], white)
      k.box((a + c) / 2, (b + d) / 2, -1.05, run + 0.042, 0.124, 2.496, tile, 0, 0, angle)
      k.box((a + c) / 2, (b + d) / 2, 0.214, run + 0.057, 0.157, 0.189, white, 0, 0, angle)
      k.box((a + c) / 2, (b + d) / 2 + 0.096, 0.214, run + 0.063, 0.044, 0.227, 'metal:#8c8271', 0, 0, angle)
      a = c
      b = d
    }
  })
}
