import { iron, ivory, millShop, sans, setBackHouse } from '../regional/millCoopShops'
import { shopDoor, shopfront } from '../regional/millGuestShops'
import type { BuildingDetail } from './types'

// The October 2010 pharmacy picture shows a recessed door, a glass-block
// transom and three poster groups. The west end meets No 54A's oriel.
// https://capturingcambridge.org/mill-road-area/mill-road/56-mill-road/
const ink = '#292c2d',
  stock = 'stock:#ad987c'
const model: BuildingDetail = {
  id: 'w135033202',
  name: 'Petersfield Pharmacy',
  aliases: ['56 Mill Road'],
  view: [1239.17, 364.3, 1234.3, 371.95, 3.35],
  ...millShop([1236.4, 373.4], stock, 3.603, (k, w) => {
    setBackHouse(k, w, 3.032, 5.862, stock, [-0.022, -0.004], [0.293, 0.701])
    shopfront(k, w, ink, 0, (span) => {
      k.sign(0, 3.116, 0.268, span - 1.896, 0.463, 'PETERSFIELD PHARMACY', 'transparent', ivory, 0, {
        ...sans,
        height: 0.792,
      })
      const cross = span / 2 - 0.634
      for (const [width, h] of [
        [0.372, 0.141],
        [0.143, 0.372],
      ])
        k.box(cross, 3.116, 0.277, width, h, 0.05, '!#53b58e')
      k.cyl(-cross, 3.116, 0.28, 0.154, 0.154, 0.063, '#adceca', 14, Math.PI / 2)
      const door = 0.768 - span / 2,
        x = 0.575,
        pane = span - 1.674
      shopDoor(k, door, 1.093, ink)
      k.sign(door, 2.531, 0.193, 0.577, 0.321, '56', 'transparent', ivory, 0, sans)
      k.box(x, 1.391, 0.219, pane, 2.731, 0.428, ink)
      k.box(x, 1.324, 0.452, pane - 0.156, 1.806, 0.082, 'shopWindow:#b5c5bd')
      k.box(x, 0.171, 0.269, pane + 0.031, 0.398, 0.549, 'stone:#756e64')
      k.box(x, 0.379, 0.297, pane + 0.074, 0.073, 0.622, iron)
      k.box(x, 2.499, 0.448, pane - 0.116, 0.442, 0.076, 'glass:#a6aba8')
      for (let i = 1; i < 24; i++)
        k.box(
          x + (i / 24 - 0.5) * (pane - 0.124),
          2.504,
          0.498,
          i % 8 === 0 ? 0.067 : 0.016,
          0.456,
          0.035,
          i % 8 === 0 ? ink : '#798380'
        )
      for (const y of [2.397, 2.507, 2.617]) k.box(x, y, 0.493, pane - 0.141, 0.014, 0.026, '#798380')
      for (const [i, paint] of ['#b65277', '#b8d9cb', '#c47f51'].entries()) {
        const px = x + (i - 1) * 0.945
        k.box(px, 0.984, 0.504, 0.861, 0.954, 0.044, ivory)
        k.box(px, 1.181, 0.531, 0.797, 0.423, 0.029, paint)
        for (let j = 0; j < 3; j++) k.box(px, 0.656 + j * 0.091, 0.537, 0.639, 0.036, 0.033, paint)
      }
      k.box(x, 1.327, 0.572, pane - 0.117, 1.828, 0.014, 'plateGlass:#c5d1d1')
      for (const s of [-1, 1]) k.box(x + s * (pane / 2 - 0.038), 1.554, 0.506, 0.095, 2.329, 0.171, ink)
    })
  }),
}
export default model
