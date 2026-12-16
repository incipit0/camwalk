import type { Kit } from './kit'

const sides = [-1, 1]
const timber = '#916345',
  aged = '#69442d',
  bronze = 'metal:#69563c'

export function punt(k: Kit, x: number, z: number, yaw: number, colour: string) {
  k.at(x, 0, z, yaw, () => {
    k.box(0, 0.034, 0, 7.34, 0.106, 1.28, aged)
    for (let i = 0; i < 7; i++) k.box(0, 0.096, (i - 3) * 0.169, 7.05, 0.036, 0.157, '#b68b60')
    for (const s of sides) {
      k.box(0, 0.19, s * 0.604, 7.34, 0.346, 0.092, timber)
      k.box(0, 0.372, s * 0.604, 7.43, 0.073, 0.134, aged)
      k.box(3.655 * s, 0.186, 0, 0.098, 0.36, 1.29, timber)
      k.box(3.1 * s, 0.364, 0, 1.12, 0.074, 1.25, '#b8916c')
      for (const t of sides) {
        const u = s * (1.28 + t * 0.83)
        k.box(u, 0.163, 0, 0.68, 0.098, 1.045, colour)
        k.box(u + 0.33 * t, 0.42, 0, 0.086, 0.56, 1.092, aged, 0, 0, -0.19 * t)
        k.box(u + 0.272 * t, 0.419, 0, 0.069, 0.47, 1, colour, 0, 0, -0.19 * t)
      }
    }
    k.rod(-2.78, 0.425, 0.57, 2.26, 0.425, 0.565, 0.033, '#d3a975')
    k.cyl(3.31, 0.438, 0.43, 0.062, 0.074, 0.13, bronze, 8)
  })
}
