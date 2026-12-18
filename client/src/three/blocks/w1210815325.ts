import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// The street front and the opening on the return by no. 74, June 2024.
// https://www.cambridge2000.com/cambridge2000/html/2024/P6168329o.html
// Fred Howarth's photographs 62 and 66 show the gallery and both grilles.
// https://www.haworthtompkins.com/work/pembroke-college-cambridge
const red = 'brick:#e0ad94',
  stone = 'portland:#e1cdb0',
  oak = 'wood:#a77349',
  iron = 'metal:#303337'
const sides = [-1, 1]

function light(k: Kit, x: number, y: number, w: number, h: number) {
  k.box(x, y, 0.019, w + 0.08, h + 0.08, 0.07, '#392c25')
  k.box(x, y, 0.064, w - 0.12, h - 0.12, 0.047, 'glass:#83939c')
  for (const s of sides) {
    k.box(x + (s * (w - 0.055)) / 2, y, 0.087, 0.055, h, 0.09, oak)
    k.box(x, y + (s * (h - 0.055)) / 2, 0.087, w - 0.11, 0.055, 0.09, oak)
  }
  if (h > 3) k.box(x, y + 0.37, 0.096, w - 0.11, 0.074, 0.102, oak)
}

// Each pair of curved branches meets the rail in a shield point. Use flat
// straps for the repeated pattern and solid bars for the frame and hinges.
function grille(k: Kit, width: number, count: number, crest: boolean) {
  const pitch = width / count
  for (let i = 0; i <= count; i++) {
    const x = i * pitch - width / 2
    k.box(x, 1.75, 0, i % 3 ? 0.017 : 0.041, 3.23, 0.039, iron)
    if (i === count) break
    for (let row = 0; row < 12; row++) {
      const y = 0.17 + row * 0.264
      for (const s of sides) {
        let u = x + pitch / 2,
          v = y
        for (let j = 1; j <= 3; j++) {
          const t = j / 3,
            a = x + (pitch / 2) * (1 + s * t * (2 - t)),
            b = y + 0.18 * t
          k.tri([u, v, 0], [a, b, 0], [a - s * 0.014, b + 0.008, 0], iron)
          k.tri([u, v, 0], [a - s * 0.014, b + 0.008, 0], [u - s * 0.014, v + 0.008, 0], iron)
          u = a
          v = b
        }
      }
    }
  }
  for (let i = 0; i <= 12; i++)
    k.box(0, 0.17 + i * 0.264, 0.01, width + 0.04, i % 4 ? 0.016 : 0.04, 0.035, iron)
  if (crest) {
    // Small anodised copper shield in the central cell of the street grille.
    for (const s of sides) {
      const tint = s < 0 ? 'metal:#c68b52' : 'metal:#935739'
      k.tri([0, 1.75, 0.035], [s * 0.12, 1.75, 0.035], [s * 0.105, 1.59, 0.035], tint)
      k.tri([0, 1.75, 0.035], [s * 0.105, 1.59, 0.035], [0, 1.48, 0.035], tint)
    }
  } else {
    k.box(-0.09, 1.19, 0.035, 0.12, 0.31, 0.043, iron)
    k.box(-0.145, 1.22, 0.078, 0.21, 0.032, 0.05, 'metal:#a69672')
  }
}

function opening(k: Kit, width: number, street: boolean) {
  k.at(0, 0, -0.16, 0, () => grille(k, width, street ? 9 : 6, street))
  // Shallow segmental arch with splayed joints below the gallery sill.
  const n = 31
  k.box(0, 3.968, 0.003, width + 0.04, 1, 0.01, '#a37b68')
  for (let i = 0; i < n; i++) {
    const t = (2 * i + 1) / n - 1,
      rise = 0.1 * (1 - t * t)
    k.box((t * width) / 2, 3.43 + rise, -0.27, width / n + 0.001, 0.26, 0.54, red)
    const bottom = 3.3 + rise
    for (let j = 0; j < 5; j++) {
      const row = (j + 0.5) / 5,
        h = (4.47 - bottom) / 5
      k.box(
        t * (width / 2 + 0.1 * row),
        bottom + 5 * h * row,
        0.019,
        (width + 0.2 * row) / n - 0.006,
        h - 0.009,
        0.031,
        ['#a56450', '#a96851', '#975442', '#995b47'][(i + 3 * j) % 4],
        0,
        0,
        -0.09 * t
      )
    }
  }
}

export default {
  id: 'w1210815325',
  name: 'Pembroke College · Mill Lane Gatehouse',
  aliases: ['Chiu Court Gate', 'Dolby Quarter', 'Mill Lane Gatehouse', '75 Trumpington Street'],
  view: [46.75, 254.41, 45.79, 260.57, 2.85],
  roofRise: 0,
  shell(b) {
    // Cut back the visible shell behind both grilles. The original mapped
    // perimeter remains solid for walkers, including the private passage.
    return { ...b, points: [...b.points.slice(0, 26), [46.11, 266.81], ...b.points.slice(28)] }
  },
  facade(_k, { x, z }) {
    return x > 39 && x < 52 && z > 259 && z < 267
  },
  extra(k, { points }) {
    // The taller gallery occupies just the street corner of the long range.
    const corner = points[27]
    k.at(corner[0], 0, corner[1], yawOf(points[25], corner), () => {
      k.box(-3.42, 6.72, -2.75, 6.84, 6.52, 5.5, red)
      k.box(-3.42, 10.01, -2.75, 6.91, 0.077, 5.57, stone)
      k.box(-3.42, 9.09, -2.75, 6.93, 0.174, 5.59, stone)
      k.box(-5.08, 1.73, -2.74, 3.52, 3.46, 5.48, red)
      k.box(-0.46, 1.73, -0.79, 0.92, 3.46, 1.58, red)
      k.box(-0.46, 1.73, -4.53, 0.92, 3.46, 1.94, red)
      k.box(-1.83, 0.055, -2.67, 3.635, 0.11, 5.32, 'stone:#b6a38c')
      // Oak screen down the south side of the passage, with beams overhead.
      k.box(-3.27, 1.77, -2.95, 0.12, 3.31, 4.86, 'glass:#536365')
      k.box(-3.22, 0.33, -2.95, 0.15, 0.47, 4.86, 'portland:#b49f83')
      k.box(-3.17, 1.36, -2.95, 0.13, 0.076, 4.86, oak)
      for (let i = 0; i < 10; i++) {
        const z = -0.55 - i * 0.53
        k.box(-1.64, 3.38, z, 3.28, 0.16, 0.11, oak)
        k.box(-3.155, 1.98, z, 0.158, 2.87, 0.091, oak)
      }

      // Trumpington Street. Three tall lights share one stone surround.
      k.at(-2.12, 0, 0, 0, () => {
        opening(k, 2.4, true)
        for (const x of [-0.88, 0, 0.88]) light(k, x, 6.42, 0.72, 3.44)
        for (const x of [-1.32, -0.44, 0.44, 1.32]) k.box(x, 6.42, 0.109, 0.159, 3.52, 0.266, stone)
        k.box(0, 4.575, 0.131, 2.81, 0.222, 0.306, stone)
        k.box(0, 8.58, 0.13, 2.81, 0.853, 0.294, stone)
      })
      light(k, -4.97, 2.03, 0.91, 2.04)
      for (const s of sides) {
        k.box(-4.97 + s * 0.533, 2.03, 0.098, 0.156, 2.06, 0.251, stone)
        k.box(-4.97, 2.03 + s * 1.096, 0.115, 1.223, 0.15, 0.28, stone)
      }
      k.cyl(-6.55, 4.55, 0.091, 0.059, 0.059, 9.1, iron, 9)
      for (const y of [0.34, 2.35, 4.6, 6.8, 8.94]) k.cyl(-6.55, y, 0.091, 0.074, 0.074, 0.055, iron, 9)

      // The primary entrance (n11218371416) faces the forecourt by Kenmare.
      k.at(0, 0, -2.57, Math.PI / 2, () => {
        opening(k, 1.98, false)
        light(k, 0, 6.15, 1.07, 2.46)
        k.box(0, 4.84, 0.111, 1.25, 0.151, 0.29, stone)
      })
    })
  },
} satisfies BuildingDetail
