import { highSash, iron, ivory, millShop, sans, stone } from '../regional/millCoopShops'
import { display, shopDoor, shopfront } from '../regional/millGuestShops'
import type { BuildingDetail } from './types'

// https://www.rightmove.co.uk/properties/773401063556017
// Two high stone-headed sashes in red brick above twin restaurant doors.
const navy = '#292d34',
  red = 'brick:#b7765b'
const model: BuildingDetail = {
  id: 'w135035482',
  name: 'Rotana Big Grill',
  aliases: ['50 Mill Road', 'Big Grill'],
  view: [1222.05, 353.01, 1216.8, 360.65, 3.41],
  ...millShop([1219.6, 362.5], red, 7.193, (k, w) => {
    for (const y of [6.816, 7.003, 7.139]) k.box(0, y, 0.063, w, 0.096, 0.182, red)
    k.box(0, 7.198, 0.068, w, 0.074, 0.233, stone)
    k.box(w / 2 - 0.112, 5.317, 0.021, 0.22, 3.545, 0.104, 'stock:#cbba95')
    for (const s of [-1, 1]) {
      const x = s * w * 0.214
      highSash(k, x, 4.737, 1.227, 1.966)
      k.box(x, 4.737, 0.134, 0.04, 1.904, 0.042, ivory)
    }
    shopfront(k, w, navy, 0, (span) => {
      k.sign(0, 3.122, 0.27, 3.806, 0.515, 'Big Grill', 'transparent', ivory, 0, { raised: true })
      k.sign(-2.438, 3.26, 0.27, 0.969, 0.2, 'ROTANA', 'transparent', ivory, 0, sans)
      k.sign(2.268, 2.958, 0.27, 1.475, 0.155, 'Mediterranean', 'transparent', ivory, 0, sans)
      for (const s of [-1, 1]) {
        shopDoor(k, s * 0.519, 1.032, navy)
        k.box(s * 0.519, 0.428, 0.186, 0.804, 0.694, 0.058, '#cad4d3')
        const x = s * (span / 4 + 0.418),
          pane = span / 2 - 1.253
        display(k, x, pane, navy, 'restaurantWindow:#b9a488', 0.117)
        k.box(x, 2.198, 0.169, pane, 0.082, 0.094, navy)
        for (const side of [-1, 1]) {
          const chair = x + side * 0.462
          k.box(chair, 0.621, 0.154, 0.46, 0.051, 0.079, '#c3b8a6')
          for (const j of [-1, 1]) {
            k.rod(chair + j * 0.201, 0.156, 0.152, chair + j * 0.171, 0.93, 0.152, 0.017, ivory)
            k.box(chair + j * 0.183, 0.817, 0.173, 0.033, 0.289, 0.052, ivory)
          }
          k.box(chair, 0.937, 0.158, 0.431, 0.063, 0.059, ivory)
        }
        k.box(x, 0.949, 0.187, 0.731, 0.064, 0.072, iron)
        k.cyl(x, 0.545, 0.177, 0.044, 0.044, 0.794, iron)
        k.box(x, 1.152, 0.243, pane - 0.113, 1.99, 0.016, 'plateGlass:#b7c9cd')
        k.box(x + s * 0.406, 1.398, 0.252, 0.061, 2.568, 0.077, navy)
      }
    })
  }),
}
export default model
