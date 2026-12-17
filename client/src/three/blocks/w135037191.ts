import type { Kit } from '../kit'
import { display, guestShop, shopDoor, shopfront } from '../regional/millGuestShops'
import type { BuildingDetail } from './types'

// No 16 has its own door on the town side of the salon at 16A.
// https://www.refreshcambridge.co.uk/
const blue = '#527b84',
  pale = '#d7e3d3'
function salon(k: Kit, w: number) {
  shopfront(k, w, blue, 1, (span) => {
    k.sign(0, 3.114, 0.269, span - 0.8, 0.508, 'ReFresh', 'transparent', '#f7f3db', 0, {
      font: 'Arial,sans-serif',
      weight: 600,
      tracking: 0.12,
    })
    const x = 0.54,
      pane = span - 1.49
    shopDoor(k, -span / 2 + 0.743, 1.077, pale)
    display(k, x, pane, blue, 'shopWindow:#c9d5bf', 0.622)
    // Tall oval mirrors and a single line of coloured hair products.
    for (const s of [-1, 1]) {
      const mirror = x + (s * pane) / 4
      k.ball(mirror, 1.904, 0.143, 0.44, 0.616, 0.026, 'metal:#ab8b61')
      k.ball(mirror, 1.904, 0.167, 0.398, 0.571, 0.019, 'glass:#abc9c8')
      k.box(mirror, 1.02, 0.162, 1.312, 0.079, 0.103, '#9d7651')
      for (let i = -2; i <= 2; i++) {
        const h = i % 2 ? 0.232 : 0.182
        k.cyl(mirror + i * 0.174, 1.065 + h / 2, 0.162, 0.042, 0.062, h, i % 2 ? '#976134' : '#c8c893', 7)
        k.cyl(mirror + i * 0.174, 1.08 + h, 0.162, 0.031, 0.031, 0.052, '#3c3d30', 7)
      }
      k.box(mirror, 0.318, 0.17, pane / 2 - 0.193, 0.371, 0.059, '#427976')
    }
    k.box(x, 1.66, 0.239, pane - 0.109, 2.04, 0.014, 'plateGlass:#c8dfd9')
    k.box(x, 1.666, 0.252, 0.076, 2.119, 0.094, pale)
    k.box(x, 2.38, 0.243, pane, 0.066, 0.071, pale)
  })
}

const model: BuildingDetail = {
  id: 'w135037191',
  name: 'ReFresh',
  aliases: ['16 Mill Road', '16A Mill Road'],
  view: [1105.6, 279.16, 1099.1, 289, 3.97],
  ...guestShop(
    {
      front: [1101.9, 290.7],
      wall: 'stock:#cbbc9f',
      offset: -0.25,
      bayWidth: 1.612,
      frame: '#454641',
      stack: true,
    },
    salon
  ),
}
export default model
