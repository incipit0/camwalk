import type { Kit } from '../kit'
import { iron, panel, sheet, stroke, trim, type Opening, type Point } from './botolphMasonry'

function arch(k: Kit, x: number, y: number, z: number, r: number, w: number, tint: string) {
  const edge = (i: number, d: number): Point => [
    x + d * Math.cos((i * Math.PI) / 24),
    y + d * Math.sin((i * Math.PI) / 24),
    z,
  ]
  for (let i = 0; i < 24; i++) sheet(k, edge(i, r), edge(i, r + w), edge(i + 1, r + w), edge(i + 1, r), tint)
}

// A circular soffit between the cut brick face and the inset light.
// Fill the spandrels up to the rectangular opening, meeting at its crown.
export function archedHead(k: Kit, o: Opening, tint: string) {
  const r = o.w / 2
  const edge = (i: number, z: number): Point => [
    o.x + r * Math.cos((i * Math.PI) / 24),
    o.head - r + r * Math.sin((i * Math.PI) / 24),
    z,
  ]
  for (let i = 0; i < 24; i++) {
    const a = edge(i, 0),
      b = edge(i + 1, 0)
    const c: Point = [a[0], o.head, 0],
      d: Point = [b[0], o.head, 0]
    if (i !== 12) k.tri(b, a, c, tint)
    if (i !== 11) k.tri(b, c, d, tint)
    sheet(k, a, b, edge(i + 1, -o.depth), edge(i, -o.depth), '#d8cfbd', 0.88, 0.51)
  }
}

export function frontDoor(k: Kit, hole: Opening, number: string, tone: string, floor: number) {
  const { x, w, sill, head, depth } = hole
  const r = w / 2 - 0.09,
    spring = head - w / 2,
    height = spring - sill,
    z = -depth
  const large = number === '17'
  archedHead(k, hole, large ? trim : 'stock:#b2a592')
  const frame = large ? trim : '#e1dbc8'
  const stone = 'stone:#aaa699'
  // Keep the lowest tread behind the standing capsule's centre.
  k.box(x, (floor + sill) / 2 - 0.18, 0.115, w + 0.29, 0.36, 0.36, stone)
  k.box(x, sill - 0.089, -0.015, w + 0.18, 0.186, 0.396, 'stone:#bdb5a7')
  panel(k, x, (spring + head) / 2, z, w, head - spring, frame, 0.81, 0.63)
  for (let i = 0; i < 24; i++) {
    const point = (j: number): Point => [
      x + r * Math.cos((j * Math.PI) / 24),
      spring + r * Math.sin((j * Math.PI) / 24),
      z + 0.007,
    ]
    k.tri(
      [x, spring, z + 0.007],
      point(i),
      point(i + 1),
      'glass:#373b3b',
      undefined,
      k.scope === 'district' ? [0.85, 0.56, 0.56] : undefined
    )
  }
  arch(k, x, spring, z + 0.032, r, 0.08, frame)
  arch(k, x, spring, z + 0.04, r * 0.25, 0.022, trim)
  for (let i = 1; i < 6; i++) {
    const c = Math.cos((i * Math.PI) / 6),
      s = Math.sin((i * Math.PI) / 6)
    stroke(k, x + r * 0.25 * c, spring + r * 0.25 * s, x + r * c, spring + r * s, z + 0.036, 0.029, trim)
  }
  k.box(x, spring, z + 0.064, w, 0.084, 0.136, frame)
  for (const s of [-1, 1])
    k.box(x + s * (w / 2 - 0.044), sill + height / 2, z + 0.061, 0.09, height, 0.126, frame)
  panel(k, x, sill + height / 2, z, w, height, tone, 0.86, 0.68)
  for (const s of [-1, 1])
    for (const [f, h] of [
      [0.219, 0.303],
      [0.62, 0.345],
      [0.898, 0.108],
    ]) {
      const px = x + s * r * 0.47,
        y = sill + f * height
      k.box(px, y, z + 0.018, r * 0.734, h * height, 0.041, tone)
      panel(k, px, y, z + 0.042, r * 0.734 - 0.048, h * height - 0.05, '#162029')
      panel(k, px, y, z + 0.048, r * 0.734 - 0.075, h * height - 0.08, tone, 0.7, 0.97)
    }
  k.box(x, sill + 0.436 * height, z + 0.043, 0.29, 0.074, 0.045, 'metal:#bc9a57')
  panel(k, x, sill + 0.436 * height, z + 0.069, 0.24, 0.026, '#403e34')
  k.ball(x + r * 0.78, sill + 1.065, z + 0.075, 0.051, 0.051, 0.062, 'metal:#c4a664')
  k.box(x, sill + 0.04, z + 0.044, 2 * r, 0.079, 0.029, iron)
  if (!large) {
    arch(k, x, spring, 0.009, w / 2, 0.16, 'stock:#c5ae8c')
    k.sign(x, sill + 0.894 * height, z + 0.056, 0.17, 0.137, number, 'transparent', '#f2ead3', 0, {
      font: 'Georgia',
      height: 0.8,
      border: false,
    })
    return
  }
  // Paired pilasters, narrow flutes and a four-swag frieze over the fan.
  for (const s of [-1, 1]) {
    const u = x + s * (w / 2 + 0.183)
    k.box(u, sill + (spring - sill) / 2, 0.076, 0.343, spring - sill, 0.182, frame)
    k.box(u, sill - 0.053, 0.088, 0.416, 0.768, 0.221, '#d6d0c2')
    k.box(u, spring - 0.14, 0.084, 0.398, 0.18, 0.205, '#dfd9cc')
    k.box(u, spring - 0.048, 0.1, 0.466, 0.087, 0.245, frame)
    for (let i = -2; i <= 2; i++)
      panel(k, u + i * 0.057, sill + 0.505 * height, 0.169, 0.024, height - 0.81, '#c2c1b5')
    k.sign(u, spring - 0.146, 0.193, 0.171, 0.126, number, 'transparent', '#282a28', 0, {
      font: 'Georgia',
      height: 0.96,
      weight: 600,
      border: false,
    })
  }
  const width = w + 0.84
  for (const s of [-1, 1])
    k.box(x + s * (w / 2 + 0.18), (spring + head) / 2, 0.057, 0.36, head - spring, 0.152, trim)
  arch(k, x, spring, 0.023, w / 2, 0.15, '#d7d2c7')
  k.box(x, head + 0.157, 0.079, width, 0.28, 0.212, '#ded8ca')
  for (let i = 0; i < 4; i++) {
    const u = x + ((i - 1.5) * (width - 0.14)) / 4
    for (let j = -4; j < 4; j++) {
      const fall = (q: number) => head + 0.09 + q * q * 0.0081
      stroke(k, u + j * 0.057, fall(j), u + (j + 1) * 0.057, fall(j + 1), 0.192, 0.036, trim)
    }
  }
  for (let i = -9; i <= 9; i++) k.box(x + i * 0.115, head + 0.294, 0.182, 0.07, 0.083, 0.138, frame)
  k.box(x, head + 0.375, 0.114, width + 0.168, 0.108, 0.304, frame)
}
