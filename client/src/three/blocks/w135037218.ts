import type { Kit } from '../kit'
import { attic, display, door, oriel, panelDoor, pilaster, westShop } from '../regional/millWestShops'
import type { BuildingDetail } from './types'

// Burgundy stall risers, centrally recessed entrance, suspended sets of
// particulars and a separate red door on the left.
// https://www.hockeys.co.uk/wp-content/uploads/2025/01/cambridge_office.jpg
// https://www.zoopla.co.uk/to-rent/details/56546736
const cream = '#f2ede2',
  wine = '#792e38',
  gable = '#4c494e'
function agents(k: Kit, w: number) {
  attic(k, 0, gable, 1.924)
  oriel(k, 0, gable, 2.056, 3)
  const left = 1.423 - w / 2,
    right = w / 2 - 0.152,
    entry = (left + right) / 2
  panelDoor(k, left - 0.654, 1.005, '#9b2030', '#6c1f28')
  k.box(0, 3.053, 0.129, w - 0.044, 0.651, 0.244, cream)
  k.box(0, 3.425, 0.151, w - 0.034, 0.111, 0.344, cream)
  k.box(entry, 3.065, 0.256, right - left - 0.199, 0.56, 0.049, '#ddcda9')
  k.sign(left - 0.648, 3.061, 0.262, 0.672, 0.362, '10', 'transparent', wine, 0, {
    font: 'Arial',
    height: 0.844,
  })
  k.sign(entry, 3.138, 0.291, 3.184, 0.436, 'HOCKEYS', 'transparent', '#2c2726', 0, {
    weight: 400,
    tracking: 0.043,
    height: 0.939,
  })
  k.sign(entry, 2.902, 0.293, 1.403, 0.109, 'ESTABLISHED 1885', 'transparent', '#382e2d', 0, {
    weight: 550,
    height: 0.834,
  })
  pilaster(k, 0.15 - w / 2, cream)
  door(k, entry, 1.068, cream, 0.524, 'shopWindow:#d4c7b6')
  for (const s of [-1, 1]) {
    const x = s < 0 ? left : right
    pilaster(k, x, cream)
    k.box(x - s * 0.476, 3.083, 0.289, 0.211, 0.378, 0.031, wine)
    const a = s < 0 ? left + 0.109 : entry + 0.528,
      b = s < 0 ? entry - 0.528 : right - 0.109,
      cx = (a + b) / 2
    k.box(cx, 0.194, 0.117, b - a, 0.552, 0.237, wine)
    display(k, a, b, cream, 'shopWindow:#dbd7cb', 0.462, 2.783)
    // Two wire-hung columns of 2 listing cards in each window.
    for (const side of [-1, 1]) {
      const px = cx + side * (b - a) * 0.228
      for (const dir of [-1, 1]) k.box(px + dir * 0.247, 1.616, 0.24, 0.012, 2.116, 0.015, 'metal:#78716b')
      for (const h of [0.812, 1.289]) {
        k.box(px, h, 0.251, 0.551, 0.372, 0.018, '#f0ebe1')
        k.box(px, h + 0.059, 0.265, 0.493, 0.193, 0.017, h < 1 ? '#99a282' : '#86aaba')
        k.box(px - 0.046, h - 0.104, 0.265, 0.361, 0.026, 0.017, wine)
      }
    }
  }
}
const model: BuildingDetail = {
  id: 'w135037218',
  name: 'Hockeys',
  aliases: ['10 Mill Road', 'Hockeys Estate Agents'],
  view: [1090.13, 269.02, 1083.65, 278.85, 3.3],
  ...westShop([1086.4, 280.6], 'stock:#ad9171', agents),
}
export default model
