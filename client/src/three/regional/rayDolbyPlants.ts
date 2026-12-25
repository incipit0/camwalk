import type { Kit } from '../kit'
import { clump, foliage, leafyShrub, type Foliage } from '../plants'

// Low planting round the Ray Dolby Centre. Y is the level of the soil.

export const leaves = {
  green: foliage('#6d8a47'),
  dark: foliage('#4f6d3d'),
  sage: foliage('#8b9879'),
  rust: foliage('#98834f'),
}
const straw = ['#d9c79d', '#cdb88e', '#e0d5b3', '#c9b389']

/** Low rounded shrub, a little narrower than its size and half as high. */
export function bush(k: Kit, x: number, y: number, z: number, size: number, seed: number, look: Foliage) {
  leafyShrub(k, [x, y, z], 0.98 * size, 0.62 * size, look, {
    seed,
    sides: 5,
    size: 0.22 + 0.2 * size,
    cards: 35,
  })
}
export function featherGrass(k: Kit, x: number, y: number, z: number, size: number, seed: number) {
  clump(k, [x, y, z], 0.72 * size, 0.62 * size, straw[seed % 4], { seed, cards: 16 })
}
export function lavender(k: Kit, x: number, y: number, z: number, size: number, seed: number) {
  bush(k, x, y, z, size * 0.8, seed, leaves.sage)
  clump(k, [x, y + 0.12 * size, z], 0.52 * size, 0.6 * size, '#a596bd', { seed, cards: 10, spikes: true })
}
