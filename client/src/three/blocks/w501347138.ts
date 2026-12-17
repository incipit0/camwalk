import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Burkitt Lane, 11 June 2018. Nine flues sit together within a brick shaft
// on the bend. Two translucent screens light the large plant hall.
// https://www.cambridge2000.com/cambridge2000/html/2018/P61119776.html
// https://www.brick.org.uk/brick-bulletin/eddington-lot-1
const masonry = 'stock:#b8aa99',
  zinc = 'metal:#423b38',
  louvre = 'metal:#262429'
const model: BuildingDetail = {
  id: 'w501347138',
  name: 'Eddington Energy Centre',
  aliases: ['Energy Centre', 'Burkitt Lane Energy Centre'],
  view: [-2108.3, -1467.7, -2084.85, -1462, 9.45],
  wall: masonry,
  eaves: 13.4,
  roofRise: 0,
  roof: 'metal:#77736d',
  facade(k, { a, w, h }) {
    const west = near(a, -2085.6, -1476.3)
    k.box(0, h - 0.061, 0.014, w + 0.044, 0.137, 0.178, zinc)
    k.box(0, 0.192, 0.012, w, 0.408, 0.126, 'stone:#91887d')
    if (west) {
      k.box(0, 2.177, 0.029, w - 0.31, 4.34, 0.117, zinc)
      for (let i = 0; i < 8; i++) k.box(-w / 2 + 1.076 + i * 3.41, 2.176, 0.097, 0.056, 4.308, 0.067, louvre)
      for (const x of [-10.89, 10.24]) {
        k.box(x, 1.953, 0.092, 3.163, 3.916, 0.096, louvre)
        for (let i = 0; i < 21; i++) k.box(x, 0.16 + i * 0.173, 0.154, 3.024, 0.079, 0.091, zinc)
      }
      k.box(-5.605, 1.403, 0.133, 1.462, 2.84, 0.066, louvre)
      k.box(-5.605, 1.375, 0.173, 1.308, 2.696, 0.052, zinc)
      k.box(-6.116, 1.15, 0.233, 0.044, 0.516, 0.092, 'metal:#c3c1ae')
      const centre = -0.72,
        width = 15.64
      k.box(centre, 8.83, 0.072, width, 9.052, 0.19, 'metal:#c6ced1')
      for (let i = 0; i < 46; i++)
        k.box(centre + (i - 22.5) * 0.335, 8.83, 0.162, 0.069, 8.93, 0.055, 'metal:#abb9bd')
      for (const y of [4.383, 8.81, 13.292]) k.box(centre, y, 0.19, width + 0.15, 0.139, 0.086, zinc)
      for (const side of [-1, 1]) k.box(centre + (side * width) / 2, 8.83, 0.182, 0.142, 9.081, 0.145, zinc)
    } else if (w > 14) {
      const n = Math.floor(w / 6)
      for (let i = 0; i < n; i++) {
        const x = w * ((i + 0.5) / n - 0.5)
        k.box(x, 3.04, 0.036, 3.41, 1.263, 0.113, louvre)
        for (let j = 0; j < 6; j++) k.box(x, 2.526 + 0.196 * j, 0.112, 3.416, 0.076, 0.128, zinc)
      }
    }
    return true
  },
  extra(k) {
    k.at(-2082.09, 0, -1451.58, -0.052, () => {
      k.box(0, 9.968, 0, 4.433, 19.972, 4.586, masonry)
      k.box(0, 21.924, 0, 4.381, 4.009, 4.491, louvre)
      for (let side = 0; side < 4; side++)
        k.at(0, 0, 0, (side * Math.PI) / 2, () => {
          for (let j = -5; j <= 5; j++)
            k.box(j * 0.387, 21.942, side % 2 ? 2.23 : 2.286, 0.071, 4.05, 0.204, zinc)
        })
      k.box(0, 23.994, 0, 4.571, 0.117, 4.719, zinc)
    })
  },
}
export default model
