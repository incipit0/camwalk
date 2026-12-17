import type { Kit } from '../kit'
import { attic, display, door, townSash, westShop } from '../regional/millWestShops'
import type { BuildingDetail } from './types'

// The owner’s night photograph shows the three separate inscriptions,
// a white panelled door, paired picture windows and seven fanlights.
// https://fin-boys.com/
const lead = 'metal:#4c4740',
  stock = 'stock:#e1c28d',
  black = '#282729',
  ivory = '#e7dfce'
function fishButchery(k: Kit, w: number) {
  const half = w / 2
  townSash(k, 1.84, true)
  townSash(k, -3.018, false)
  attic(k, 1.84, ivory, 2.863, stock)
  attic(k, -3.018, ivory, 1.281)
  k.box(0, 3.086, 0.123, w - 0.06, 0.712, 0.257, black)
  k.box(0, 3.472, 0.152, w - 0.012, 0.078, 0.335, lead)
  k.sign(0, 3.09, 0.264, 3.29, 0.426, 'FISH BUTCHERY', 'transparent', ivory, 0, {
    font: 'Arial',
    weight: 600,
    height: 0.69,
  })
  door(k, 0, 1.194, ivory, 0.751, 'restaurantWindow:#f4e2bd')
  k.box(0, 0.462, 0.105, 0.831, 0.417, 0.04, '#bbb19f')
  k.box(0, 0.455, 0.127, 0.766, 0.358, 0.032, ivory)
  k.box(0, 0.718, 0.131, 0.35, 0.073, 0.045, lead)
  for (const s of [-1, 1]) {
    const left = s < 0 ? 0.094 - half : 0.592,
      right = s < 0 ? -0.592 : half - 0.094
    display(k, left, right, black, 'restaurantWindow:#f1ddbb', 0.426, 2.768)
    k.box((left + right) / 2, 2.167, 0.244, right - left, 0.075, 0.069, black)
    for (let j = 1; j <= 2; j++) k.box(left + ((right - left) * j) / 3, 2.468, 0.242, 0.06, 0.57, 0.055, black)
    k.box(s * (half - 0.065), 1.325, 0.141, 0.11, 2.84, 0.22, black)
    k.sign(
      s * (half - 0.716),
      3.083,
      0.264,
      1.273,
      0.281,
      s < 0 ? 'FIN BOYS' : 'N°2 Mill Rd',
      'transparent',
      ivory,
      0,
      { font: 'Arial', weight: 550 }
    )
  }
}
const model: BuildingDetail = {
  id: 'w135037196',
  name: 'Fin Boys',
  aliases: ['2 Mill Road', 'Fin Boys Fish Butchery'],
  view: [1068, 253.91, 1060.65, 263.9, 3.3],
  ...westShop([1064.6, 266.4], stock, fishButchery, true),
}
export default model
