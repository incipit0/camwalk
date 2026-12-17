import type { Kit } from '../kit'
import { display, guestShop, shopDoor, shopfront } from '../regional/millGuestShops'
import type { BuildingDetail } from './types'

// The photograph shows a low arch, small green overlights and shelves on
// both sides of the door. Keep the stock inside the window line.
// https://millroadtraders.wordpress.com/2014/10/26/spice-gate/
// A later photograph shows the red fascia with a line of spotlights.
// https://capturingcambridge.org/mill-road-area/mill-road/7-mill-road-waverley-house/
const red = '#923b35',
  trim = '#683734'
function grocer(k: Kit, w: number) {
  shopfront(k, w, red, -1, (span) => {
    k.sign(0, 3.119, 0.259, span - 0.49, 0.549, 'SPICE GATE', 'transparent', '#f6e5c8', 0, {
      weight: 600,
      tracking: 0.07,
    })
    for (const i of [-1.5, -0.5, 0.5, 1.5]) {
      const x = i * span * 0.207
      k.rod(x, 3.493, 0.273, x, 3.498, 0.62, 0.021, 'metal:#382f2d')
      k.cyl(x, 3.468, 0.614, 0.052, 0.111, 0.138, 'metal:#7d715b', 8)
      k.cyl(x, 3.395, 0.614, 0.087, 0.084, 0.022, '!#fbe9ce', 8)
    }
    const pane = (span - 1.58) / 2
    shopDoor(k, 0, 1.176, trim, 'shopWindow:#e6cfaa')
    for (const s of [-1, 1]) {
      const x = s * (0.588 + pane / 2)
      display(k, x, pane, trim, 'shopWindow:#e6cfaa', 0.37)
      for (const y of [0.716, 1.128, 1.551]) {
        k.box(x, y, 0.183, pane - 0.113, 0.069, 0.118, red)
        for (let i = 0; i < 6; i++) {
          const height = 0.18 + ((i + 1) % 3) * 0.039
          const jar = x + ((i - 2.5) * (pane - 0.16)) / 6
          k.box(
            jar,
            y + 0.04 + height / 2,
            0.16,
            0.181,
            height,
            0.073,
            ['#b88844', '#cb5c3c', '#8d9f67', '#dab56d'][i % 4]
          )
          k.box(jar, y + 0.16, 0.202, 0.124, 0.079, 0.023, '#f3ddab')
        }
      }
      k.box(x, 1.385, 0.231, pane - 0.104, 1.919, 0.009, 'plateGlass:#ccd9cc')
      k.box(x, 2.538, 0.169, pane, 0.37, 0.094, trim)
      for (let i = 0; i < 9; i++)
        k.box(
          x + ((i - 4) * pane) / 9,
          2.537,
          0.225,
          pane / 9 - 0.044,
          0.22,
          0.028,
          i % 2 ? '#929854' : '#d2d7a2'
        )
      k.box(x, 2.318, 0.212, 1.83 * Math.min(1, pane / 2), 0.041, 0.05, '!#f7e3ad')
    }
    for (let i = -3; i <= 3; i++) {
      const y = 2.619 - 0.021 * i * i
      k.box(i * 0.167, y, 0.211, 0.19, 0.075, 0.092, trim, 0, 0, -i * 0.236)
      k.box(i * 0.167, y + 0.083, 0.173, 0.129, 0.095, 0.041, '#b4ba82')
    }
  })
}

const model: BuildingDetail = {
  id: 'w135037203',
  name: 'Spice Gate',
  aliases: ['14 Mill Road'],
  view: [1100.05, 275.56, 1093.55, 285.4, 3.97],
  ...guestShop({ front: [1096.3, 287.3], wall: 'stock:#dbc49f', offset: 0.21, bayWidth: 1.684 }, grocer),
}
export default model
