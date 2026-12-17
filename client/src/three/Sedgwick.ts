import type { Kit } from './kit'

// The museum entrance in the Downing Site courtyard. Local origin is OSM
// n1448453500, +Z out into the court. Footprint w131625063 is the stair,
// including the service door below it. Individual heights are estimates.
// Sebastian Ballard, 9 April 2010, view from the court:
// https://www.geograph.org.uk/photo/2407891
const stone = 'portland:#c0ad8a'
const cap = 'portland:#e3d3b2'
const brick = 'stock:#bd907a'
const shadow = 'portland:#86745e'
const iron = 'metal:#393931'

function flight(k: Kit, x: number, z: number, X: number, Z: number, base: number, rise: number, steps: number) {
  const run = Math.hypot(X - x, Z - z)
  const slope = Math.atan2(rise, run)
  k.at(x, 0, z, Math.atan2(z - Z, X - x), () => {
    for (let i = 0; i < steps; i++) {
      const height = base + ((i + 1) * rise) / steps
      const centre = ((i + 0.5) * run) / steps
      k.box(centre, height / 2, 0, run / steps + 0.004, height, 1.68, brick)
      k.box(centre, height, 0, run / steps + 0.04, 0.075, 1.72, stone)
    }
    for (const side of [-1, 1]) {
      const edge = side * 0.8
      k.box(run / 2, base + rise / 2 + 0.16, edge, Math.hypot(rise, run), 0.37, 0.24, stone, 0, 0, slope)
      k.box(run / 2, base + rise / 2 + 0.96, edge, Math.hypot(rise, run) + 0.1, 0.15, 0.29, cap, 0, 0, slope)
      for (let j = 0; j < 8; j++) {
        const t = (j + 0.5) / 8
        const height = base + t * rise
        k.cyl(t * run, height + 0.72, edge, 0.106, 0.06, 0.4, stone, 8)
        k.cyl(t * run, height + 0.44, edge, 0.064, 0.108, 0.29, stone, 8)
      }
    }
  })
}

function windowBay(k: Kit, x: number, y: number, w: number, h: number, z: number) {
  k.box(x, y, z, w + 0.21, h + 0.32, 0.16, shadow)
  k.box(x, y, z + 0.075, w, h, 0.12, 'glass:#737270')
  for (const side of [-1, 1]) {
    k.box(x + (side * (w + 0.13)) / 2, y, z + 0.115, 0.14, h + 0.32, 0.22, stone)
    k.box(x, y + (side * (h + 0.13)) / 2, z + 0.15, w + 0.34, 0.16, 0.29, stone)
    k.box(x + (side * w) / 4, y, z + 0.141, 0.036, h, 0.035, iron)
  }
  k.box(x, y, z + 0.165, 0.106, h, 0.112, stone)
  k.box(x, y + h * 0.18, z + 0.17, w, 0.095, 0.115, stone)
  for (let j = -2; j <= 2; j++) k.box(x, y + (j * h) / 6, z + 0.141, w, 0.032, 0.042, iron)
}

function stairs(k: Kit) {
  // Two flights turn inwards at the half-landings. The central entrance
  // below the balustrade is D032-B, not the museum door above it.
  k.box(0, 2.18, 2.85, 3.24, 4.38, 3.08, brick)
  k.box(0, 3.09, 4.44, 2.38, 0.53, 0.24, shadow)
  k.box(0, 1.58, 4.435, 1.51, 2.75, 0.14, '#332920')
  k.box(0, 0.14, 4.67, 2.23, 0.24, 0.65, shadow)
  k.box(0, 0.285, 4.58, 1.99, 0.13, 0.47, stone)
  for (const side of [-1, 1]) {
    const x = side * 0.365
    k.box(x, 1.58, 4.521, 0.695, 2.44, 0.07, '#322821')
    for (const y of [0.98, 2.18]) {
      k.box(x, y, 4.557, 0.53, 1.044, 0.046, '#47362b')
      k.box(x, y, 4.584, 0.435, 0.943, 0.033, '#392921')
    }
    k.ball(side * 0.108, 1.49, 4.62, 0.037, 0.046, 0.045, 'metal:#c3a674')
  }
  for (const side of [-1, 1]) {
    k.box(0.896 * side, 1.54, 4.48, 0.23, 2.8, 0.19, stone)
    const x = side * 2.82
    flight(k, side * 5.71, 5.24, x, 5.24, 0.18, 1.98, 11)
    k.box(x, 1.09, 5.24, 1.64, 2.18, 1.68, brick)
    k.box(x, 2.19, 5.24, 1.68, 0.13, 1.71, stone)
    flight(k, x, 5.24, side * 0.79, 3.29, 2.16, 2.2, 12)
    k.box(x, 2.56, 6.03, 0.46, 1.09, 0.43, stone)
    k.box(x, 3.13, 6.03, 0.54, 0.14, 0.5, cap)
    k.box(5.75 * side, 0.59, 6.03, 0.77, 1.18, 0.69, stone)
    k.box(5.75 * side, 1.21, 6.03, 0.85, 0.14, 0.76, cap)
    k.ball(5.75 * side, 1.66, 6.03, 0.43, 0.26, 0.204, shadow)
    k.ball(6.05 * side, 1.74, 6.03, 0.219, 0.21, 0.208, shadow)
    k.ball(6.2 * side, 1.689, 6.03, 0.139, 0.12, 0.158, shadow)
    for (const d of [-1, 1]) {
      k.ball(6.085 * side, 1.912, 6.03 + d * 0.128, 0.051, 0.077, 0.046, shadow)
      for (const e of [-1, 1])
        k.cyl(5.75 * side + e * 0.26, 1.413, 6.03 + d * 0.107, 0.081, 0.058, 0.344, shadow, 7)
    }
    k.box(1.29 * side, 2.55, 4.45, 0.49, 0.79, 0.05, '#e3ded1')
    k.box(1.23 * side, 4.27, 4.37, 0.41, 1.03, 0.41, stone)
  }
  k.box(0, 3.59, 4.37, 2.83, 0.19, 0.33, stone)
  for (let i = -3; i <= 3; i++) k.cyl(i * 0.294, 4.14, 4.39, 0.078, 0.13, 0.91, stone, 10)
  k.box(0, 4.66, 4.37, 2.89, 0.16, 0.44, cap)
  k.box(0, 4.33, 3.18, 2.93, 0.16, 1.89, stone)
  flight(k, 0, 2.52, 0, 0.34, 4.36, 0.92, 6)
}

function portal(k: Kit) {
  k.box(0, 6.7, 0.09, 2.11, 2.93, 0.19, '#261f1a')
  k.cyl(0, 8.07, 0.13, 1, 1, 0.1, 'glass:#343130', 32, Math.PI / 2)
  for (let i = 0; i < 19; i++) {
    const a = (Math.PI * (i + 0.5)) / 19
    k.box(
      Math.cos(a) * 1.12,
      8.07 + Math.sin(a) * 1.12,
      0.19,
      0.39,
      i === 9 ? 0.45 : 0.28,
      0.35,
      i % 2 ? stone : shadow,
      0,
      0,
      a
    )
  }
  for (const side of [-1, 1]) {
    k.box(side * 0.444, 6.61, 0.215, 0.78, 2.4, 0.087, '#392b22')
    k.box(side * 0.444, 7.05, 0.27, 0.6, 1.33, 0.034, 'glass:#252224')
    k.cyl(1.24 * side, 6.76, 0.306, 0.162, 0.209, 3.08, stone, 12)
    for (const y of [5.42, 7.98, 8.16]) k.box(side * 1.25, y, 0.25, 0.55, 0.13, 0.57, stone)
    k.box(side * 0.97, 10.12, 0.24, 1.49, 0.23, 0.45, stone, 0, 0, side * -0.68)
  }
  k.box(0, 9.77, 0.23, 0.52, 1.31, 0.41, stone)
  k.ball(0, 10.59, 0.32, 0.32, 0.53, 0.34, shadow)
}

export function sedgwickCourt(k: Kit, h: number) {
  k.at(307.11, 0, 108.77, 0.399, () => {
    stairs(k)
    portal(k)
    // The octagonal stair tower projects from the main building on the left.
    k.at(-4.47, 0, 0.76, 0, () => {
      for (const [y, r, thick] of [
        [5.51, 3.13, 0.38],
        [11.52, 3.16, 0.29],
        [16.55, 3.18, 0.36],
      ]) {
        k.cyl(0, y, 0, r + 0.35, r + 0.23, thick, stone, 8, 0, Math.PI / 8)
        k.cyl(0, y + thick / 2, 0, r + 0.39, r + 0.39, 0.098, shadow, 8, 0, Math.PI / 8)
      }
      k.cyl(0, 17.79, 0, 2.19, 3.21, 2.28, 'metal:#72958c', 8, 0, Math.PI / 8)
      k.cyl(0, 19.67, 0, 0.12, 2.19, 1.56, 'metal:#88a49b', 8, 0, Math.PI / 8)
      k.cyl(0, 20.95, 0, 0.034, 0.093, 1.8, iron, 8)
      k.ball(0, 20.58, 0, 0.19, 0.21, 0.19, iron)
      k.box(0, 10.98, 2.878, 2.18, 10.7, 0.31, stone)
      windowBay(k, 0, 6.94, 1.12, 1.82, 3.077)
      windowBay(k, 0, 9.72, 1.63, 2.71, 3.077)
      k.cyl(0, 14.03, 3.05, 0.89, 0.89, 0.25, cap, 24, Math.PI / 2)
      k.cyl(0, 14.03, 3.22, 0.71, 0.71, 0.15, 'glass:#575c60', 24, Math.PI / 2)
      for (const a of [-1, 0, 1]) {
        k.box(a * 0.32, 14.03, 3.304, 0.045, 1.25, 0.048, cap)
        k.box(0, 14.03 + 0.32 * a, 3.304, 1.25, 0.045, 0.045, cap)
      }
      for (const s of [-1, 1]) k.at(0, 0, 0, s * 0.795, () => windowBay(k, 0, 14.03, 0.85, 1.75, 2.96))
    })
    k.box(8.52, h / 2, 0.016, 17.03, h, 0.066, brick)
    for (const y of [0.43, 4.98, 11.52, h - 0.18]) k.box(9.18, y, 0.126, 15.84, 0.18, 0.32, stone)
    for (let i = 0; i < 5; i++) {
      const x = 3.48 + 2.84 * i
      windowBay(k, x, 2.67, 1.71, 3.3, 0.1)
      windowBay(k, x, 8.12, 1.84, 4.15, 0.1)
      windowBay(k, x, 13.91, 1.85, 3.42, 0.1)
      if (i % 2 === 0) k.cyl(x + 1.32, h / 2, 0.233, 0.074, 0.074, h, iron)
    }
  })
}
