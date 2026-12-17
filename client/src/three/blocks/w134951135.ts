import { iron, ivory, millShop, sans, setBackHouse } from '../regional/millCoopShops'
import { display, shopDoor, shopfront } from '../regional/millGuestShops'
import type { BuildingDetail } from './types'

// https://www.cambridgeupholsterer.co.uk/
// https://www.rightmove.co.uk/properties/773401063556017
const lemon = '#edd78a',
  honey = '#b39951',
  ink = '#2d3030',
  navy = 'brick:#2b3642'
const model: BuildingDetail = {
  id: 'w134951135',
  name: 'Cambridge Upholsterer',
  aliases: ['46 Mill Road'],
  view: [1211.71, 345.89, 1206.1, 354.05, 3.22],
  ...millShop([1208.2, 355.5], lemon, 3.581, (k, w) => {
    setBackHouse(k, w, 3.46, 5.782, 'stock:#b7a385', [-0.026, -0.145], [0.287, 0.756])
    shopfront(k, w, lemon, -1, (span) => {
      k.sign(0, 3.143, 0.267, span - 0.668, 0.394, 'Cambridge Upholsterer', 'transparent', ink, 0, {
        weight: 700,
      })
      k.box(0, 2.735, 0.223, span - 0.421, 0.21, 0.269, ink)
      const pane = span - 1.499
      display(k, -0.542, pane, ink, 'shopWindow:#d1bf9f', 0.416)
      shopDoor(k, span / 2 - 0.757, 1.078, ink)
      k.box(-0.542, 0.175, 0.181, pane, 0.409, 0.088, navy)
      for (const s of [-1, 1]) k.box(s * (span / 2 - 0.107), 0.252, 0.195, 0.22, 0.551, 0.226, navy)
      // The window holds a low easy chair in front of the swatch books.
      for (const [i, cloth] of ['#b16b54', '#718b72', '#b3a687', '#886d65', '#637879'].entries()) {
        const x = 0.034 + i * 0.111
        k.box(x, 1.067 - i * 0.037, 0.151, 0.098, 1.222 - i * 0.074, 0.056, cloth)
      }
      k.box(-0.868, 1.153, 0.171, 0.774, 0.817, 0.074, honey)
      k.box(-0.868, 1.162, 0.195, 0.661, 0.691, 0.084, '#b98453')
      k.box(-0.868, 0.737, 0.211, 0.888, 0.191, 0.125, '#ce975d')
      for (const s of [-1, 1]) {
        k.box(-0.868 + s * 0.305, 0.543, 0.189, 0.069, 0.222, 0.06, '#71503b')
        k.ball(-0.868 + s * 0.435, 0.893, 0.183, 0.121, 0.132, 0.096, honey)
      }
      k.box(-0.542, 1.511, 0.296, pane - 0.074, 2.141, 0.013, 'plateGlass:#c3d4cd')
    })
    // No 48 steps back 1.86 m at the east return, revealing the painted
    // chair silhouette and the dark tiled plinth in the letting photograph.
    k.at(-w / 2, 0, 0, -1.545, () => {
      k.box(-0.927, 0.184, 0.021, 1.846, 0.428, 0.046, navy)
      k.box(-0.941, 0.961, 0.023, 1.114, 0.484, 0.044, ink)
      k.box(-0.427, 1.53, 0.026, 0.226, 1.312, 0.043, ink, 0, 0, -0.14)
      k.box(-0.945, 1.264, 0.031, 0.984, 0.15, 0.048, ink)
      for (const x of [-1.377, -0.518]) {
        k.box(x, 0.59, 0.026, 0.089, 0.392, 0.052, ink)
        k.ball(x, 1.318, 0.026, 0.121, 0.114, 0.03, ink)
      }
      k.box(-0.906, 2.918, 0.022, 1.722, 0.075, 0.063, honey)
      k.box(-0.906, 3.389, 0.038, 1.814, 0.121, 0.128, lemon)
    })
    const x = 0.52 - w / 2
    k.box(x, 1.717, 0.241, 0.914, 3.394, 0.105, lemon)
    for (const y of [0.707, 1.925, 2.927]) {
      k.box(x, y, 0.296, 0.709, y > 2.5 ? 0.7 : 1, 0.042, honey)
      k.box(x, y, 0.324, 0.634, y > 2.5 ? 0.625 : 0.925, 0.041, lemon)
    }
    k.cyl(x, 1.239, 0.347, 0.213, 0.223, 0.048, honey, 16, Math.PI / 2)
    k.sign(x, 1.239, 0.379, 0.277, 0.189, '46', 'transparent', ivory, 0, sans)
    k.box(x - 0.368, 1.046, 0.371, 0.051, 0.247, 0.103, iron)
  }),
}
export default model
