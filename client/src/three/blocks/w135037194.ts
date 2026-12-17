import type { Kit } from '../kit'
import { coventShop } from '../regional/millCoventShops'
import { display, shopDoor, shopfront } from '../regional/millGuestShops'
import { sash } from '../regional/millNorth'
import type { BuildingDetail } from './types'

// The upper lights differ in width. Two white sign bands flank the
// dark fanlights below the larger one-hour lettering.
// https://www.geograph.org.uk/photo/1633064
const green = '#264331',
  ivory = '#eee9dc',
  ink = '#282629',
  red = '#a64d43'
function cleaners(k: Kit, w: number) {
  sash(k, -1.058, 4.629, 1.226, 1.633)
  sash(k, 1.255, 4.629, 0.799, 1.633)
  shopfront(k, w, ivory, 0, (span) => {
    const width = (span - 2.115) / 2
    k.box(0, 3.116, 0.262, span - 0.419, 0.579, 0.028, red)
    k.sign(0, 3.116, 0.287, span - 0.498, 0.51, '1 HOUR CLEANING', ivory, ink, 0, {
      weight: 900,
      font: 'Arial,sans-serif',
      height: 0.789,
    })
    for (const s of [-1, 1]) {
      const x = s * (0.841 + width / 2)
      shopDoor(k, s * 0.419, 0.838, green)
      k.box(s * 0.419, 0.501, 0.191, 0.602, 0.549, 0.04, 'glass:#cad3cd')
      display(k, x, width, green, 'shopWindow:#a6aca2', 0.276)
      k.box(x, 2.252, 0.158, width, 0.129, 0.072, green)
      k.box(x, 1.023, 0.16, 0.027, 1.472, 0.054, ink)
      k.box(x, 1.365, 0.187, 0.394, 0.593, 0.062, '#dddccc')
      for (const j of [-1, 1]) {
        k.box(x + j * 0.263, 1.435, 0.193, 0.158, 0.418, 0.061, ivory, 0, 0, j * 0.375)
        k.box(x + j * 0.065, 1.624, 0.225, 0.082, 0.17, 0.029, '#b3bbb3', 0, 0, -j * 0.689)
      }
      k.box(x, 1.341, 0.227, 0.019, 0.429, 0.019, '#9b9588')
      k.box(x, 1.251, 0.259, width - 0.145, 1.756, 0.013, 'plateGlass:#e4e8de')
    }
    k.box(0, 2.324, 0.207, span - 0.428, 0.443, 0.145, green)
    k.sign(0, 2.324, 0.292, span - 0.508, 0.365, 'PENGUIN DRY CLEANERS', ivory, ink, 0, {
      weight: 800,
      font: 'Arial,sans-serif',
      tracking: 0.06,
    })
  })
}
const model: BuildingDetail = {
  id: 'w135037194',
  name: 'Penguin Dry Cleaners',
  aliases: ['36 Mill Road'],
  view: [1164.84, 316.62, 1161.55, 330.15, 3.36],
  ...coventShop(
    { front: [1163.8, 331.5], wall: 'stock:#bca589', eaves: 5.88, ridge: 7.52, end: 'east' },
    cleaners
  ),
}
export default model
