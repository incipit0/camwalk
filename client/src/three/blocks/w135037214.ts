import type { Kit } from '../kit'
import { display, guestShop, shopDoor, shopfront } from '../regional/millGuestShops'
import type { BuildingDetail } from './types'

// Uploaded September 2026. Five fascia lights, two groups of suspended bulbs,
// entrance at the left and blue folding furniture under the display glass.
// https://kanzaman.co.uk/wp-content/uploads/2026/09/shop01.jpg
const blue = '#263d57',
  tin = 'metal:#4275a0',
  iron = 'metal:#35383d'
function cafeTable(k: Kit, x: number) {
  k.cyl(x, 0.702, 0.808, 0.329, 0.329, 0.048, tin, 14)
  for (const s of [-1, 1]) {
    for (const d of [-1, 1])
      k.rod(x - s * 0.19, 0.691, 0.808 + d * 0.143, x + s * 0.211, -0.045, 0.808 + d * 0.143, 0.016, iron)
    k.at(x + s * 0.478, 0, 0.745, -s * 0.42, () => {
      for (const j of [-1, 0, 1]) k.box(0, 0.408, j * 0.117, 0.395, 0.038, 0.097, tin)
      for (const d of [-1, 1]) {
        k.rod(d * 0.158, -0.048, 0.181, d * 0.158, 0.875, -0.219, 0.014, iron)
        k.rod(d * 0.158, -0.048, -0.177, d * 0.158, 0.432, 0.171, 0.014, iron)
      }
      for (const y of [0.712, 0.835]) k.box(0, y, -0.191, 0.406, 0.079, 0.036, tin)
    })
  }
}
function kanZaman(k: Kit, w: number) {
  shopfront(k, w, blue, 1, (span) => {
    k.sign(0.288, 3.106, 0.263, 2.824, 0.506, 'Kan Zaman', 'transparent', '#f1e7cd', 0, {
      raised: true,
      weight: 600,
    })
    k.sign(span / 2 - 0.424, 2.991, 0.267, 0.284, 0.181, '22', 'transparent', '#faf4de', 0, { font: 'Arial' })
    for (let i = -2; i <= 2; i++) {
      const x = i * span * 0.176
      k.rod(x, 3.438, 0.2, x, 3.531, 0.515, 0.021, iron)
      k.cyl(x, 3.451, 0.512, 0.044, 0.109, 0.136, 'metal:#b48b61', 8)
      k.ball(x, 3.386, 0.512, 0.055, 0.034, 0.055, '!#fbe6a6')
    }
    const x = 0.509,
      pane = span - 1.433
    shopDoor(k, 0.721 - span / 2, 1.018, blue, 'restaurantWindow:#ae997b')
    display(k, x, pane, blue, 'restaurantWindow:#c9ab83', 0.365)
    k.box(x, 0.142, 0.156, pane, 0.346, 0.046, 'brick:#593739')
    k.box(x, 0.971, 0.165, pane - 0.12, 0.049, 0.085, '#d4bf9a')
    k.box(x - pane / 4, 0.661, 0.147, pane / 2 - 0.076, 0.513, 0.064, '#b4763c')
    for (let i = -5; i <= 5; i++) k.box(x - pane / 4 + i * 0.136, 0.677, 0.19, 0.035, 0.539, 0.042, '#e2b074')
    for (const s of [-1, 1]) {
      const centre = x + (s * pane) / 4
      for (let i = -2; i <= 2; i++) {
        const px = centre + i * 0.151
        k.cyl(px, 2.374, 0.164, 0.009, 0.009, 0.726, '#5b4833', 6)
        k.cyl(px, 2.027, 0.164, 0.026, 0.035, 0.1, 'metal:#bf8e5a', 7)
        k.ball(px, 1.958, 0.164, 0.046, 0.062, 0.046, '!#ffda85')
      }
      for (let i = -1; i <= 1; i++)
        for (let j = 0; j <= i + 2; j++)
          k.cyl(centre + i * 0.27, 1.032 + j * 0.052, 0.167, 0.118, 0.085, 0.055, '#e4ddc9', 9)
      cafeTable(k, centre)
    }
    k.box(x, 1.541, 0.244, pane - 0.101, 2.242, 0.012, 'plateGlass:#cfdad6')
    k.box(x, 1.521, 0.241, 0.044, 2.392, 0.06, blue)
  })
}
const model: BuildingDetail = {
  id: 'w135037214',
  name: 'Kan Zaman',
  aliases: ['20 Mill Road', '22 Mill Road'],
  view: [1116.8, 286.41, 1110.3, 296.25, 3.97],
  ...guestShop(
    { front: [1112.8, 297.8], wall: 'stock:#d8c4a0', offset: -0.18, bayWidth: 1.583, stack: true },
    kanZaman
  ),
}
export default model
