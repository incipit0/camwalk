import type { Kit } from '../kit'
import type { Vec2 } from '../../geo'

// Portland stone. The museum's old west wall is visibly darker than the
// cleaned colonnade. Use the same metre-scaled finish for the mouldings.
export const ashlar = 'portland:#eee9e0'
export const lip = 'portland:#fffcf1'
export const weathered = 'portland:#d1c8bb'
const shade = 'portland:#aa9d8e'
type Point = [number, number, number]

// A projecting archivolt with a curved reveal. The inside and outside
// radii are independent of the thickness of the arch section.
export function roundHead(k: Kit, x: number, spring: number, r: number, depth: number, infill: string) {
  const point = (a: number, radius: number, z: number): Point => [
    x + Math.cos(a) * radius,
    spring + Math.sin(a) * radius,
    z,
  ]
  for (let j = 0; j < 16; j++) {
    const a = (j * Math.PI) / 16,
      b = ((j + 1) * Math.PI) / 16
    const p = point(a, r, 0.035),
      q = point(b, r, 0.035)
    const u = point(a, r, depth),
      v = point(b, r, depth)
    const t = point(a, r + 0.125, depth),
      s = point(b, r + 0.125, depth)
    k.tri([x, spring, 0.035], p, q, infill)
    k.tri(p, u, v, shade)
    k.tri(p, v, q, shade)
    k.tri(u, t, s, lip)
    k.tri(u, s, v, lip)
    k.tri(t, point(a, r + 0.18, 0.01), s, ashlar)
    k.tri(s, point(a, r + 0.18, 0.01), point(b, r + 0.18, 0.01), ashlar)
  }
}

export function niche(k: Kit, x: number, base: number, spring: number, radius: number) {
  const h = spring - base
  k.box(x, base + h / 2, 0.013, 2 * radius, h, 0.044, weathered)
  for (const s of [-1, 1]) k.box(x + s * (radius + 0.06), base + h / 2, 0.054, 0.122, h, 0.17, ashlar)
  roundHead(k, x, spring, radius, 0.139, 'portland:#c0b4a1')
  k.box(x, base, 0.099, radius * 2 + 0.38, 0.128, 0.28, lip)
}

// Alternating rows of folded acanthus leaves and curled tips, in profile
// as well as face-on. Only the pilasters are fluted (1846, plate VI).
function capital(k: Kit, x: number, z: number, square: boolean) {
  const R = square ? 0.6 : 0.535
  if (square) k.box(x, 12.15, z, 1.26, 1.02, 0.55, weathered)
  else k.cyl(x, 12.145, z, 0.786, 0.531, 1.074, weathered, 16)
  for (let level = 0; level < 2; level++) {
    const n = square ? 5 : 10
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5 * level) * 2 * Math.PI) / n
      const y = 11.64 + level * 0.335
      const point = (u: number, v: number, r: number): Point =>
        square
          ? [x + (i - 2) * 0.27 + u * 0.66, y + v, z + r - 0.37]
          : [x + Math.sin(a) * r + Math.cos(a) * u, y + v, z + Math.cos(a) * r - Math.sin(a) * u]
      const d = R + 0.096 * level
      const root = point(0, 0, d - 0.015),
        mid = point(0, 0.41, d + 0.165)
      const l = point(-0.183, 0.383, d + 0.073),
        r = point(0.183, 0.383, d + 0.073)
      const tip = point(0, 0.519, d + 0.267),
        fold = point(0, 0.373, d + 0.282)
      k.tri(root, l, mid, ashlar)
      k.tri(mid, r, root, weathered)
      k.tri(mid, l, tip, lip)
      k.tri(mid, tip, r, ashlar)
      k.tri(tip, l, fold, weathered)
      k.tri(tip, fold, r, lip)
    }
  }
  for (const side of [-1, 1]) {
    const p = x + side * 0.69
    // The small corner volutes are shallow hollow cones.
    const depth = z + (square ? 0.428 : 0.713)
    const scroll = (i: number): Point => [
      p + 0.153 * Math.cos((i * Math.PI) / 4),
      12.539 + 0.153 * Math.sin((i * Math.PI) / 4),
      depth,
    ]
    for (let i = 0; i < 8; i++) {
      k.tri(scroll(i), scroll(i + 1), [p, 12.539, depth - 0.109], i % 2 ? lip : ashlar)
      k.tri(scroll(i + 1), scroll(i), [p - side * 0.109, 12.563, depth - 0.249], weathered)
    }
  }
  k.box(x, 12.735, z, 1.814, 0.197, square ? 0.882 : 1.814, ashlar)
}

export function column(k: Kit, x: number, z: number) {
  k.box(x, 2.184, z, 1.676, 0.42, 1.676, weathered)
  for (const [y, r, h] of [
    [2.467, 0.782, 0.16],
    [2.62, 0.707, 0.156],
    [2.743, 0.74, 0.093],
    [11.614, 0.598, 0.122],
  ]) {
    k.cyl(x, y, z, r, r, h, ashlar, 12)
  }
  k.cyl(x, 7.171, z, 0.527, 0.652, 8.84, lip, 24)
  capital(k, x, z, false)
}

export function pilaster(k: Kit, x: number) {
  k.box(x, 2.288, 0.118, 1.682, 0.708, 0.63, weathered)
  k.box(x, 2.674, 0.125, 1.549, 0.161, 0.62, ashlar)
  k.box(x, 7.186, 0.13, 1.218, 9.016, 0.341, ashlar)
  for (let i = -3; i <= 3; i++) {
    const u = x + i * 0.154
    k.tri([u - 0.046, 2.84, 0.302], [u + 0.045, 2.84, 0.302], [u - 0.046, 11.54, 0.302], weathered)
    k.tri([u + 0.045, 2.84, 0.302], [u + 0.045, 11.54, 0.302], [u - 0.046, 11.54, 0.302], weathered)
  }
  k.box(x, 11.619, 0.139, 1.34, 0.13, 0.477, lip)
  capital(k, x, 0.12, true)
}

// The projecting lower fascia, main frieze, dark throat, modillions
// and stepped drip continue over the returns of the Founder’s Building.
export function entablature(k: Kit, width: number, depth: number) {
  for (const [base, height, out, tint] of [
    [12.81, 0.45, 0.07, ashlar],
    [13.25, 0.107, 0.184, lip],
    [13.35, 0.909, 0.01, ashlar],
    [14.24, 0.116, 0.172, lip],
    [14.35, 0.294, 0.208, shade],
    [14.631, 0.172, 0.524, weathered],
    [14.792, 0.151, 0.632, lip],
    [14.932, 0.065, 0.524, weathered],
  ] as const)
    k.box(0, base + height / 2, (out - depth) / 2, width + out * 1.54, height, depth + out, tint)
  const n = Math.round(width / 0.66)
  for (let i = 0; i < n; i++) {
    const x = width * ((i + 0.5) / n - 0.5)
    // Four exposed faces of a sloped bracket under the drip.
    const a: Point = [x - 0.12, 14.628, 0.194],
      b: Point = [x + 0.12, 14.628, 0.194]
    const c: Point = [x - 0.12, 14.635, 0.533],
      d: Point = [x + 0.12, 14.635, 0.533]
    const u: Point = [x - 0.12, 14.378, 0.201],
      v: Point = [x + 0.12, 14.378, 0.201]
    k.tri(a, u, c, ashlar)
    k.tri(b, d, v, ashlar)
    k.tri(c, u, v, lip)
    k.tri(c, v, d, lip)
  }
}

// Folds in a low-relief figure share a ridge, casting a narrow shadow at
// oblique angles. The Muses are grouped around Pegasus, as on the tympanum.
// Poses and folds are schematic at this scale.
function relief(k: Kit, outline: Vec2[], ridge: Vec2, tint: string) {
  const front = ([x, y]: Vec2, z: number): Point => [x, 15 + y, 1.093 + z]
  outline.forEach((p, i) => {
    const q = outline[(i + 1) % outline.length]
    k.tri(front(p, 0), front(q, 0), front(ridge, 0.234), i % 3 === 0 ? weathered : tint)
  })
}
// Each section of a draped figure is a shallow half-ellipse, embedded
// into the backing stone. Alternate the pleats toward the base.
function drapery(k: Kit, sections: number[][]) {
  const outline = ([x, y, r, d]: number[], i: number): Point => {
    const angle = (i * Math.PI) / 8
    return [x + r * Math.cos(angle), 15 + y, 1.08 + d * Math.sin(angle) * (i % 2 ? 1.09 : 0.88)]
  }
  for (let j = 1; j < sections.length; j++)
    for (let i = 0; i < 8; i++) {
      const a = outline(sections[j - 1], i),
        b = outline(sections[j - 1], i + 1)
      const c = outline(sections[j], i),
        d = outline(sections[j], i + 1)
      k.tri(a, c, b, ashlar)
      k.tri(c, d, b, ashlar)
    }
}
function muses(k: Kit) {
  for (const [x, h, lean] of [
    [-6.82, 0.88, -0.21],
    [-5.51, 1.21, 0.19],
    [-4.26, 1.55, -0.16],
    [-3.18, 1.89, 0.19],
    [-2.1, 2.18, -0.19],
    [2.12, 2.09, 0.18],
    [3.36, 1.919, -0.22],
    [4.53, 1.48, 0.07],
    [5.69, 1.16, 0.24],
    [6.92, 0.828, 0.34],
  ]) {
    const u = x + lean,
      s = lean > 0 ? 1 : -1
    k.ball(u, 15 + h, 1.206, 0.155, 0.192, 0.169, ashlar)
    drapery(k, [
      [x - s * 0.113, 0.005, 0.583, 0.067],
      [x - s * 0.119, h * 0.29, 0.388, 0.29],
      [x, h * 0.549, 0.257, 0.255],
      [u, h - 0.234, 0.327, 0.299],
      [u, h - 0.11, 0.136, 0.235],
    ])
    relief(
      k,
      [
        [u + s * 0.133, h - 0.154],
        [u + s * 0.37, h - 0.209],
        [u + s * 0.536, h - 0.066],
        [u + s * 0.629, h - 0.074],
        [u + s * 0.356, h - 0.482],
        [u + s * 0.2, h - 0.473],
      ],
      [u + s * 0.361, h - 0.357],
      lip
    )
    relief(
      k,
      [
        [u - s * 0.274, h - 0.198],
        [u - s * 0.424, h - 0.419],
        [x - s * 0.287, h * 0.354],
        [u - s * 0.132, h - 0.347],
      ],
      [u - s * 0.288, h - 0.395],
      ashlar
    )
  }
  // Upturned wings, neck and forelegs of the central horse.
  for (const s of [-1, 1]) {
    for (let j = 0; j < 4; j++)
      relief(
        k,
        [
          [s * 0.17, 0.81],
          [s * (0.45 + j * 0.37), 2.84 - j * 0.168],
          [s * (0.82 + j * 0.351), 2.47 - j * 0.23],
          [s * 0.53, 0.58],
        ],
        [s * (0.508 + j * 0.178), 1.7 - j * 0.128],
        ashlar
      )
    relief(
      k,
      [
        [s * 0.02, 1.38],
        [s * 0.63, 1.46],
        [s * 0.93, 0.47],
        [s * 1.39, 0.028],
        [s * 0.68, 0.076],
      ],
      [s * 0.54, 0.71],
      lip
    )
  }
  drapery(k, [
    [0, 0.263, 0.328, 0.099],
    [-0.075, 0.775, 0.699, 0.362],
    [-0.06, 1.47, 0.608, 0.416],
    [0.064, 1.916, 0.386, 0.421],
    [0.17, 2.365, 0.257, 0.341],
    [0.28, 2.704, 0.182, 0.196],
  ])
  relief(
    k,
    [
      [-0.47, 0.79],
      [-0.37, 2.3],
      [0.14, 2.92],
      [0.72, 2.53],
      [0.98, 2.19],
      [0.64, 2.081],
      [0.17, 2.31],
      [0.47, 0.79],
    ],
    [0.03, 1.84],
    lip
  )
}

export function pediment(k: Kit, w: number) {
  const half = w / 2,
    rise = 3.82
  const width = Math.hypot(half, rise)
  k.tri([-half, 14.93, 1.086], [half, 14.93, 1.086], [0, 14.93 + rise, 1.086], shade)
  // The rake dies into the flat roof over the rear row of columns.
  for (const side of [-1, 1]) {
    const slope = -side * Math.atan2(rise, half)
    k.box((side * half) / 2, 15.085 + rise / 2, -3.65, width + 0.296, 0.278, 10.58, ashlar, 0, 0, slope)
    k.box((side * half) / 2, 14.87 + rise / 2, 1.235, width + 0.208, 0.157, 0.742, lip, 0, 0, slope)
    k.box((side * half) / 2, 14.71 + rise / 2, 1.11, width - 0.69, 0.127, 0.548, weathered, 0, 0, slope)
    for (let j = 0; j < 18; j++) {
      const t = (j + 0.5) / 18
      k.box(side * half * t, 14.492 + rise * (1 - t), 1.29, 0.209, 0.28, 0.427, ashlar, 0, 0, slope)
    }
  }
  muses(k)
}
