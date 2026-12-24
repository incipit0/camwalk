import type { Kit } from '../kit'
import { iron, panel, sash, sheet, stroke, trim, type Opening, type Point } from './botolphMasonry'

export const chalk = '#edece6'
export const gault = 'stock:#b1a189'
const reflections = ['#494a45', '#434342', '#555554', '#535455', '#4a4d49']

// Leave the top of each threshold level. Bury the foot of the slab
// on both sides of the sloping footway, or stop at zero for exports.
export function threshold(k: Kit, x: number, sill: number, w: number, z: number, d: number, tint: string) {
  const bottom = k.scope === 'district' ? -0.056 : 0
  k.box(x, sill + (0.074 + bottom) / 2, z, w, 0.074 - bottom, d, tint)
}

// The splayed heads stand a little proud of the limewashed reveals.
// Taller first-floor sashes have an extra glazing bar in each light.
export function pressSash(k: Kit, o: Opening, bay: number, tall = false) {
  const { x, w, head, sill, depth } = o
  const l = x - w / 2,
    r = x + w / 2
  sheet(
    k,
    [l, head, 0.016],
    [r, head, 0.016],
    [r + 0.123, head + 0.285, 0.016],
    [l - 0.123, head + 0.285, 0.016],
    chalk,
    0.84,
    1
  )
  panel(k, x, head + 0.027, 0.02, w, 0.045, '#d2d0c5')
  sash(k, o, reflections[bay % reflections.length], tall)
  if (tall) {
    for (const i of [-2, -1, 1, 2]) {
      panel(k, x, (head + sill) / 2 + (i * (head - sill - 0.125)) / 6, -depth + 0.031, w - 0.145, 0.024, trim)
    }
  }
}

// A single strip of linked diamonds survives on alternate upper sills.
export function diamonds(k: Kit, { x, w, sill }: Opening) {
  const y = sill + 0.024,
    half = w / 12
  for (let i = 0; i < 6; i++) {
    const u = x + (2 * i - 5) * half
    for (const s of [-1, 1]) {
      stroke(k, u - half, y + 0.084, u, y + 0.084 + s * 0.084, 0.114, 0.019, iron)
      stroke(k, u + half, y + 0.084, u, y + 0.084 + s * 0.084, 0.114, 0.019, iron)
    }
  }
  for (const s of [-1, 1]) k.box(x + (s * w) / 2, y + 0.084, 0.043, 0.025, 0.025, 0.16, iron)
}

// Fold the leaves into the same static paint batch as the window.
// The flowers and the iron scrolls are small enough to read in silhouette.
export function basket(k: Kit, o: Opening, bay: number, pale = false) {
  const { x, w, sill } = o
  const y = sill - 0.061,
    z = 0.309
  const metal = pale ? '#aca697' : iron
  k.box(x, y + 0.088, 0.136, w - 0.034, 0.175, 0.283, '#36372c')
  k.box(x, y + 0.196, 0.14, w + 0.015, 0.052, 0.298, metal)
  k.box(x, y + 0.486, z, w + 0.103, 0.025, 0.035, metal)
  for (const s of [-1, 1]) {
    const u = x + s * (w / 2 + 0.025)
    k.box(u, y + 0.486, z / 2, 0.022, 0.024, z, metal)
    stroke(k, u, y + 0.486, u - s * 0.208, y + 0.2, z, 0.021, metal)
    if (!pale) {
      let a = u,
        b = y + 0.486
      for (let j = 1; j <= 10; j++) {
        const t = j * 0.665,
          r = 0.102 - j * 0.008
        const v = u - s * r * Math.sin(t),
          h = y + 0.588 - r * Math.cos(t)
        stroke(k, a, b, v, h, z, 0.019, metal)
        a = v
        b = h
      }
    }
  }
  for (let i = 0; i < 16; i++) {
    const n = 19 * bay + i,
      a = n * 2.4
    const u = x + (w * (i - 7.5)) / 16
    const h = y + 0.241 + 0.095 * Math.sin(a)
    const p: Point = [u, y + 0.146, 0.204]
    const tip: Point = [u + 0.057 * Math.cos(a), h + 0.067, 0.311 + 0.065 * Math.sin(3 * a)]
    k.tri(p, [u - 0.081, h, 0.255], tip, '#667638', undefined, [0.28, 0.56, 1])
    k.tri(p, tip, [u + 0.087, h - 0.044, 0.297], '#42572d', undefined, [0.28, 1, 0.7])
    if (i % 2 === 0) panel(k, u, y + 0.092, 0.281, 0.023, 0.182, metal)
    if (n % 3 === 0) {
      const [v, t, d] = tip
      const tone = n % 2 ? '#ffc33e' : '#ffe493'
      k.tri([v - 0.039, t, d], [v + 0.034, t - 0.01, d + 0.01], [v, t + 0.049, d], tone)
      k.tri([v, t - 0.041, d + 0.012], [v + 0.04, t + 0.029, d], [v - 0.035, t + 0.02, d], tone)
    }
  }
}

// A deep, flat-topped box let into the steep lower pitch.
export function dormer(k: Kit, x: number, base: number, width = 1.19) {
  const y = base + 0.751,
    z = -0.105
  k.box(x, y, z - 0.386, width, 1.441, 0.74, '#aaa9a0')
  k.box(x, base + 1.489, z - 0.425, width + 0.149, 0.093, 1.012, 'metal:#626568')
  k.box(x, base + 1.425, z - 0.31, width + 0.117, 0.064, 0.767, trim)
  panel(k, x, y, z, width - 0.167, 1.28, 'glass:#374048', 0.98, 0.59)
  for (const s of [-1, 1]) k.box(x + s * (width / 2 - 0.066), y, z + 0.021, 0.13, 1.424, 0.137, chalk)
  for (const j of [-1, 0, 1]) panel(k, x + (j * (width - 0.2)) / 4, y, z + 0.022, 0.036, 1.32, chalk)
  panel(k, x, y, z + 0.023, width - 0.19, 0.061, chalk)
}
