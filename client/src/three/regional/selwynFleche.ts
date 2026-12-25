import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { archRing, both, gloom, lead, prism } from './selwynHall'

// The lead clock flèche over Selwyn College Hall, square with clipped
// corners below and octagonal above the balustrade. Heights are scaled from
// the 2014 court photograph on the ridge height in the 2022 surface.
const dark = 'metal:#30383f',
  gilt = 'metal:#d9b04a',
  dial = '#15181c',
  gold = '#d8c48d'

const square = (half: number, cut: number): Vec2[] => [
  [half - cut, half],
  [half, half - cut],
  [half, cut - half],
  [half - cut, -half],
  [cut - half, -half],
  [-half, cut - half],
  [-half, half - cut],
  [cut - half, half],
]
const octagon = (r: number): Vec2[] => square(r, r * (2 - Math.SQRT2))

const hours = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']
const spacing = (l: string) => (l === 'I' ? 0.032 : 0.062)

/** One fixed dial, gilt Roman numerals on black. Two triangles a stroke. */
export function clockFace(k: Kit, r: number) {
  k.cyl(0, 0, 0.012, r, r, 0.03, dial, 24, Math.PI / 2)
  hours.forEach((label, i) => {
    const a = (-i * Math.PI) / 6,
      c = Math.cos(a),
      s = Math.sin(a)
    const point = (x: number, y: number): [number, number, number] => [x * c - y * s, x * s + y * c, 0.033]
    const stroke = (x: number, slant = 0) => {
      const lo = r * 0.67,
        hi = r * 0.93,
        t = 0.009
      k.tri(point(x - slant - t, lo), point(x - slant + t, lo), point(x + slant + t, hi), gold)
      k.tri(point(x - slant - t, lo), point(x + slant + t, hi), point(x + slant - t, hi), gold)
    }
    let u = -[...label].reduce((sum, l) => sum + spacing(l), 0) / 2
    for (const l of label) {
      const x = u + spacing(l) / 2
      if (l === 'I') stroke(x)
      else
        for (const side of both) {
          const d = l === 'V' ? side * 0.011 : 0
          stroke(x + d, side * 0.02 - d)
        }
      u += spacing(l)
    }
  })
  // The hands stay at about twelve minutes past five, as in the photograph.
  const hand = (turn: number, length: number, w: number, z: number) => {
    const a = -turn * 2 * Math.PI
    k.box(-Math.sin(a) * length * 0.42, Math.cos(a) * length * 0.42, z, w, length, 0.01, gold, 0, 0, a)
  }
  hand(5.2 / 12, r * 0.52, 0.036, 0.042)
  hand(12 / 60, r * 0.8, 0.024, 0.052)
  k.cyl(0, 0, 0.055, 0.025, 0.025, 0.02, gold, 8, Math.PI / 2)
}

/** Drawn about its own centre, from below the ridge to the vane. */
export function fleche(k: Kit) {
  const ring = (y0: number, y1: number, half: number, cut: number, tint = lead, cap = true) =>
    prism(k, square(half, cut), y0, square(half, cut), y1, tint, cap)
  // Lead skirt over the ridge, with the seams of the sheets.
  prism(k, square(1.12, 0.34), 12.9, square(1.02, 0.3), 15.18, 'metal:#858b90', false)
  for (let i = 0; i < 4; i++)
    k.at(0, 0, 0, (i * Math.PI) / 2, () => {
      for (const x of [-0.24, 0.24]) k.box(x, 14.1, 1.065, 0.035, 2.2, 0.05, 'metal:#747b81', 0.044)
    })
  ring(15.12, 15.28, 1.1, 0.32)
  ring(15.28, 15.66, 0.99, 0.28)
  ring(15.62, 15.7, 1.05, 0.3)
  // Clock stage, its cornice and four pairs of ball-topped posts.
  ring(15.7, 17.02, 0.88, 0.26)
  ring(16.98, 17.1, 0.98, 0.29)
  ring(17.1, 17.3, 0.9, 0.26)
  ring(17.3, 17.42, 1.12, 0.32)
  ring(17.42, 17.72, 0.83, 0.25)
  ring(17.7, 17.78, 0.89, 0.27)
  for (let i = 0; i < 4; i++)
    k.at(0, 0, 0, (i * Math.PI) / 2, () => {
      k.box(0, 16.36, 0.885, 0.92, 1.0, 0.03, lead)
      for (const s of both) {
        k.box(s * 0.44, 16.36, 0.9, 0.035, 0.92, 0.035, dark)
        k.box(0, 16.36 + s * 0.46, 0.9, 0.9, 0.035, 0.035, dark)
      }
      k.at(0, 16.36, 0.9, 0, () => clockFace(k, 0.38))
      archRing(k, 0, 0.7, 15.5, 0.08, 0.05, 1.0, 0.05, dark, 8)
      for (const s of both) {
        k.box(s * 0.62, 17.72, 0.83, 0.15, 0.68, 0.15, lead)
        k.cyl(s * 0.62, 18.1, 0.83, 0.05, 0.1, 0.1, dark, 8)
        k.ball(s * 0.62, 18.21, 0.83, 0.085, 0.085, 0.085, dark)
        // Scrolled brackets on the shoulders beside each dial.
        k.box(s * 0.7, 15.9, 0.93, 0.12, 0.4, 0.13, lead)
        k.rod(s * 0.7, 16.08, 1.0, s * 0.7, 16.5, 0.9, 0.055, dark, 6)
        k.ball(s * 0.7, 16.12, 1.01, 0.07, 0.09, 0.07, dark)
        // Flying braces from the posts to the bell-cote.
        k.box(s * 0.55, 18.18, 0.7, 0.06, 0.62, 0.07, lead, -0.55, 0, s * 0.35)
      }
    })
  // Bell-cote. The arched openings are dark under a fine moulded head.
  prism(k, octagon(0.63), 17.72, octagon(0.6), 19.1, lead, false)
  for (let i = 0; i < 8; i++)
    k.at(0, 0, 0, (i * Math.PI) / 4, () => {
      k.box(0, 18.62, 0.604, 0.2, 0.32, 0.025, gloom)
      k.cyl(0, 18.78, 0.604, 0.1, 0.1, 0.025, gloom, 10, Math.PI / 2)
      k.box(0, 18.43, 0.625, 0.27, 0.05, 0.06, lead)
      k.ball(0, 18.68, 0.612, 0.045, 0.07, 0.02, gilt)
      for (const s of both) k.box(s * 0.22, 18.5, 0.612, 0.045, 1.1, 0.045, lead)
    })
  prism(k, octagon(0.68), 19.08, octagon(0.79), 19.2, lead)
  prism(k, octagon(0.79), 19.2, octagon(0.76), 19.28, lead)
  // Ogee cupola, then the turned iron spire and gilded vane.
  const curve: Vec2[] = [
    [0.74, 19.26],
    [0.72, 19.42],
    [0.65, 19.62],
    [0.52, 19.82],
    [0.36, 20.0],
    [0.23, 20.2],
    [0.14, 20.46],
    [0.09, 20.72],
  ]
  for (let i = 1; i < curve.length; i++)
    prism(
      k,
      octagon(curve[i - 1][0]),
      curve[i - 1][1],
      octagon(curve[i][0]),
      curve[i][1],
      'metal:#5f6973',
      false
    )
  k.cyl(0, 20.75, 0, 0.13, 0.09, 0.08, dark, 8)
  k.cyl(0, 21.2, 0, 0.032, 0.062, 0.9, dark, 8)
  for (const [y, r] of [
    [21.0, 0.075],
    [21.42, 0.06],
    [21.68, 0.115],
  ])
    k.ball(0, y, 0, r, r, r, dark)
  k.rod(0, 21.7, 0, 0, 23.0, 0, 0.018, dark, 6)
  for (let i = 0; i < 2; i++)
    k.at(0, 22.22, 0, (i * Math.PI) / 2, () => {
      k.rod(-0.42, 0, 0, 0.42, 0, 0, 0.013, dark, 6)
      for (const s of both) {
        k.ball(s * 0.43, 0, 0, 0.035, 0.035, 0.012, gilt)
        for (const t of both)
          for (let j = 0; j < 3; j++)
            k.box(
              s * (0.09 + j * 0.055),
              t * (0.19 - j * 0.045 - (j === 2 ? -0.03 : 0)),
              0,
              0.075,
              0.016,
              0.016,
              dark,
              0,
              0,
              s * t * (0.4 - j * 0.9)
            )
      }
    })
  k.at(0, 22.72, 0, 0.6, () => {
    k.tri([0.03, -0.16, 0], [0.34, -0.2, 0], [0.12, 0.17, 0], gilt)
    k.tri([0.03, -0.16, 0], [0.12, 0.17, 0], [0.03, 0.2, 0], gilt)
    k.box(-0.1, 0.02, 0, 0.2, 0.05, 0.015, gilt)
  })
}
