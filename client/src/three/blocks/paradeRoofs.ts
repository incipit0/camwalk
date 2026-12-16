import type { Kit } from '../kit'
const plaster = '#e6d9be'
const cream = '#f6efdc'
const ink = '#2d2b2b'
const tile = 'slate:#995e4b'
const sides = [-1, 1]

// The adjoining tiled roofs have one and three hipped dormers respectively.
export function paradeDormer(k: Kit, x: number, h: number) {
  k.at(x, h, -0.46, 0, () => {
    k.box(0, 0.68, -0.82, 1.18, 1.53, 1.64, plaster)
    k.box(0, 0.844, 0.025, 1.04, 1.1, 0.064, 'glass:#65717a')
    for (const dx of [-0.51, 0, 0.51]) k.box(dx, 0.844, 0.071, 0.054, 1.1, 0.061, cream)
    for (const y of [0.29, 0.842, 1.394]) k.box(0, y, 0.074, 1.11, 0.06, 0.073, cream)
    k.box(0, 1.461, -0.8, 1.36, 0.094, 1.9, ink)
    k.tri([-0.69, 1.5, 0.16], [0.69, 1.5, 0.16], [0, 2.03, -0.56], tile)
    for (const s of sides) {
      const edge = s * 0.69
      k.tri([edge, 1.5, 0.16], [0, 2.03, -0.56], [edge, 1.5, -1.75], tile)
      k.tri([0, 2.03, -0.56], [0, 2.03, -1.75], [edge, 1.5, -1.75], tile)
    }
  })
}
