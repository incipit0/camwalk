import { coffeePair, coventShop } from '../regional/millCoventShops'
import type { BuildingDetail } from './types'

// Opposing entrances and a striped valance above the chairs, just inside
// the bus shelter. https://www.onthemarket.com/details/14376131/
const wall = 'stock:#b59c79',
  green = '#6d8235',
  sun = '#de8831'
const model: BuildingDetail = {
  id: 'w135037205',
  name: 'Mill Mediterranean Coffee Spot',
  aliases: ['32 Mill Road', '32A Mill Road'],
  view: [1150.54, 307.58, 1144.15, 318.5, 3.98],
  ...coventShop({ front: [1147.1, 320.4], wall, eaves: 6.4, ridge: 8.83 }, (k, w) => {
    coffeePair(k, w, wall, -1, '#2d3032', green)
    const x = 0.52,
      width = w - 1.52
    for (let i = 0; i < 7; i++) k.box(x, 2.937 + i * 0.074, 0.269, width, 0.025, 0.043, '#94a84f')
    k.box(x, 3.024, 0.592, width, 0.058, 0.864, sun, 0.36)
    k.box(x, 2.766, 0.978, width, 0.242, 0.078, sun)
    k.box(x, 2.648, 0.993, width, 0.022, 0.079, '#eee2c4')
    k.sign(x - width * 0.409, 2.773, 1.028, 0.751, 0.237, 'mill', 'transparent', '#fff6e1', 0, {
      height: 1.082,
    })
    k.sign(
      x + width * 0.154,
      2.773,
      1.028,
      width * 0.644,
      0.211,
      'MEDITERRANEAN COFFEE SPOT',
      'transparent',
      '#fff6e1',
      0,
      { height: 1.04, weight: 900, font: 'Arial, sans-serif' }
    )
    for (const s of [-1, 1])
      k.rod(
        x + s * (width / 2 - 0.056),
        2.397,
        0.196,
        x + s * (width / 2 - 0.056),
        2.821,
        0.974,
        0.023,
        'metal:#596444'
      )
  }),
}
export default model
