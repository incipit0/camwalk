import type { Kit } from '../kit'
import { display, guestShop, shopDoor, shopfront } from '../regional/millGuestShops'
import type { BuildingDetail } from './types'

// A cycle on each side of the door, the basket on the town side.
// https://millroadtraders.wordpress.com/2014/11/18/the-bike-shed/
const red = '#bd452b',
  dark = 'metal:#2d302f',
  chrome = 'metal:#a9ad9c'
function cycle(k: Kit, colour: string, basket: boolean) {
  for (const x of [-0.554, 0.554]) {
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8,
        b = a + Math.PI / 8
      const u = x + 0.322 * Math.cos(a),
        v = 0.82 + 0.322 * Math.sin(a)
      k.rod(u, v, 0.177, x + 0.322 * Math.cos(b), 0.82 + 0.322 * Math.sin(b), 0.177, 0.028, dark, 6)
      if (i % 2 === 0) k.rod(u, v, 0.163, x, 0.82, 0.163, 0.008, chrome, 5)
    }
  }
  for (const [x, y, u, v] of [
    [-0.554, 0.82, -0.076, 0.772],
    [-0.554, 0.82, -0.195, 1.257],
    [-0.076, 0.772, -0.223, 1.369],
    [-0.076, 0.772, 0.401, 1.188],
    [-0.195, 1.257, 0.377, 1.257],
    [0.341, 1.434, 0.554, 0.82],
  ]) {
    k.rod(x, y, 0.193, u, v, 0.193, 0.024, colour, 7)
  }
  k.box(-0.253, 1.375, 0.198, 0.252, 0.071, 0.076, dark)
  k.box(0.338, 1.427, 0.198, 0.241, 0.039, 0.058, chrome)
  k.cyl(-0.076, 0.772, 0.206, 0.097, 0.097, 0.037, chrome, 9, Math.PI / 2)
  if (basket) {
    k.box(0.609, 1.361, 0.179, 0.359, 0.246, 0.073, '#b68958')
    for (const y of [1.27, 1.368, 1.478]) k.box(0.609, y, 0.219, 0.388, 0.026, 0.024, '#73573d')
  }
}
function cycleShop(k: Kit, w: number) {
  shopfront(k, w, red, 1, (span) => {
    k.sign(0, 3.106, 0.269, span - 0.601, 0.536, 'THE BIKE SHED', '#dd5c29', '#fff0d2', 0, {
      font: 'Arial,sans-serif',
      weight: 900,
      tracking: 0.043,
      raised: true,
    })
    const pane = (span - 1.584) / 2
    shopDoor(k, 0, 1.17, red)
    for (const s of [-1, 1]) {
      const x = s * (0.585 + pane / 2)
      display(k, x, pane, red, 'retailWindow:#b6c3b6', 0.263)
      k.at(x, 0, 0, 0, () => cycle(k, s < 0 ? '#b9824b' : '#a43a30', s > 0))
      k.sign(
        x,
        2.473,
        0.163,
        pane - 0.173,
        0.243,
        s < 0 ? 'CYCLE REPAIRS' : 'SPARES',
        'transparent',
        '#f5efd7',
        0,
        { font: 'Arial,sans-serif', weight: 600 }
      )
      k.box(x - s * 0.481, 1.936, 0.148, 0.475, 0.596, 0.046, s < 0 ? '#decfb3' : '#cbcbb2')
      k.box(x - s * 0.481, 2.077, 0.182, 0.378, 0.167, 0.043, s < 0 ? '#a34739' : '#3c706c')
      for (const j of [-1, 0, 1]) k.box(x - s * 0.481, 1.832 + j * 0.067, 0.192, 0.357, 0.024, 0.041, dark)
      k.box(x, 1.483, 0.269, pane - 0.083, 2.323, 0.015, 'plateGlass:#d7dfdc')
    }
  })
}
const model: BuildingDetail = {
  id: 'w135037226',
  name: 'The Bike Shed',
  aliases: ['26 Mill Road'],
  view: [1126.6, 292.8, 1121.85, 303.85, 3.97],
  ...guestShop(
    { front: [1124.8, 305.8], wall: 'plaster:#e3dbca', offset: -0.253, bayWidth: 1.696, stack: true },
    cycleShop
  ),
}
export default model
