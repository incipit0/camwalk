import type { Kit } from '../kit'
import { attic, display, door, oriel, panelDoor, pilaster, westShop } from '../regional/millWestShops'
import type { BuildingDetail } from './types'

// The grocer's own photograph shows a shallow fruit stand and blackboard
// below the right light, green inset door panels and a yellow three-light bay.
// https://www.arjunawholefoods.co.uk/
// https://www.zoopla.co.uk/to-rent/details/56546736
const ochre = '#e99438',
  yellow = '#eac257',
  green = '#47603d',
  dark = '#2a3028'
function wholefoods(k: Kit, w: number) {
  attic(k, 0, '#eee7d9', 1.643)
  oriel(k, 0, yellow, 1.828, 3)
  const left = 0.139 - w / 2,
    right = w / 2 - 1.019,
    entry = (left + right) / 2
  k.box(0, 3.1, 0.14, w - 0.045, 0.603, 0.221, ochre)
  for (const y of [2.789, 3.414]) k.box(0, y, 0.158, w - 0.017, 0.076, 0.292, green)
  for (const s of [-1, 1]) k.box(s * 1.46, 3.102, 0.254, 0.054, 0.611, 0.05, green)
  k.sign(0, 3.191, 0.272, 2.811, 0.303, 'ARJUNA WHOLEFOODS', 'transparent', '#272621', 0, {
    height: 0.798,
    tracking: 0.025,
  })
  k.sign(0, 2.944, 0.274, 2.018, 0.174, '100% VEGETARIAN', 'transparent', '#33271d', 0, { height: 0.843 })
  panelDoor(k, right + 0.56, 0.876, yellow, green)
  door(k, entry, 0.926, '#5c432b', 0.192, 'shopWindow:#d8bd89')
  for (const s of [-1, 1]) {
    pilaster(k, s < 0 ? left : right, yellow, green)
    const a = s < 0 ? left + 0.108 : entry + 0.451,
      b = s < 0 ? entry - 0.451 : right - 0.117,
      cx = (a + b) / 2
    k.box(cx, 0.287, 0.102, b - a, 0.697, 0.218, green)
    display(k, a, b, yellow, 'shopWindow:#d4cc9b', 0.597, 2.785)
    if (s < 0) {
      // Bottles on the left-hand shelves, herbs beneath the right light.
      for (const h of [0.781, 1.183]) {
        k.box(cx, h, 0.239, b - a - 0.078, 0.057, 0.069, '#5c523f')
        for (let i = -3; i <= 3; i++) {
          const x = cx + i * 0.15
          k.cyl(x, h + 0.153, 0.235, 0.043, 0.052, 0.252, i % 2 ? '#54633c' : '#735039', 7)
          k.box(x, h + 0.139, 0.281, 0.073, 0.087, 0.017, '#e3d7ad')
        }
      }
    } else {
      k.box(cx, 0.738, 0.298, b - a + 0.047, 0.079, 0.358, '#80633d')
      for (const side of [-1, 1]) k.box(cx + side * 0.53, 0.332, 0.397, 0.063, 0.79, 0.054, 'metal:#39352a')
      k.box(cx, 1.011, 0.277, b - a - 0.071, 0.371, 0.043, dark, -0.161)
      k.sign(cx, 1.064, 0.312, b - a - 0.137, 0.152, 'Organic Fruit & Veg', 'transparent', '#f4e9d2', 0, {
        weight: 500,
      })
      for (let j = -4; j <= 4; j++) {
        k.box(cx + j * 0.129, 0.822, 0.366, 0.111, 0.085, 0.111, '#80634b')
        k.ball(cx + j * 0.129, 0.901, 0.364, 0.091, j % 2 ? 0.106 : 0.077, 0.077, j % 2 ? '#657d3a' : '#95a157')
      }
    }
  }
}
const model: BuildingDetail = {
  id: 'w135037193',
  name: 'Arjuna Wholefoods',
  aliases: ['12 Mill Road'],
  view: [1095.05, 272.26, 1088.6, 282.05, 3.3],
  ...westShop([1090.8, 283.5], 'stock:#b19475', wholefoods, true),
}
export default model
