import type { BuildingDetail } from './types'
import {
  arch,
  bracket,
  brass,
  dark,
  door,
  letters,
  pane,
  pipe,
  sans,
  sash,
  shop,
  upper,
  white,
} from '../GreenNorth'

// The glazed jewellery case projects beside the side passage and sash.
// https://images.hkjewellery.co.uk/media/2901/hkjewellery-cambridge-design-studio.jpg
// https://www.naj.co.uk/write/MediaUploads/retailer/shop-window-cambridge-studio.jpg1.jpg
export default {
  id: 'w1288644222',
  name: 'Harriet Kelsall Bespoke Jewellery',
  aliases: ['Harriet Kelsall', '6 Green Street', '7 Green Street', '6-7 Green Street'],
  view: [137.3, -309.68, 134.86, -313.98, 2.48],
  facade(k, { w, h, yaw }) {
    if (w < 7 || Math.cos(yaw) < 0.81) return false
    const stock = 'stock:#cdb692',
      charcoal = '#2c2a2a'
    upper(k, w, h, stock, 4, false, false)
    k.box(-2.423, 1.78, 0.04, 2.986, 3.59, 0.072, stock)
    sash(k, -1.734, 1.652, 1.029, 2.006, false, false)
    k.box(-3.226, 1.273, 0.084, 1.017, 2.555, 0.069, '#2d3030')
    arch(k, -3.23, 1.03, 2.3, 0.468, stock, 0.204)
    k.box(-3.227, 2.26, 0.13, 1.02, 0.096, 0.106, white)
    k.box(-3.227, 2.446, 0.116, 0.912, 0.243, 0.025, 'glass:#393b37')
    for (const s of [-1, 1]) {
      const u = -3.227 + s * 0.205
      k.box(-3.227 + s * 0.502, 1.15, 0.157, 0.067, 2.33, 0.157, charcoal)
      for (const y of [0.49, 1.53]) {
        k.box(u, y, 0.126, 0.366, y < 1 ? 0.664 : 1.124, 0.048, '#46423d')
        k.box(u, y, 0.153, 0.29, y < 1 ? 0.584 : 1.038, 0.042, '#30322f')
      }
    }
    k.box(-3.227, 0.087, 0.195, 1.064, 0.17, 0.396, 'portland:#b9ac97')
    k.box(-3.227, 0.965, 0.176, 0.305, 0.069, 0.023, brass)
    k.ball(-2.879, 1.194, 0.185, 0.041, 0.043, 0.041, brass)
    pipe(k, -0.91, h)
    k.at(1.554, 0, 0, 0, () => {
      shop(k, 4.72, charcoal, 'shopWindow:#b59a7a')
      door(k, 1.611, 0.996, charcoal, 0.237)
      pane(k, -0.52, 3.073, charcoal, 0.642, 1)
      k.box(-0.52, 2.466, 0.279, 3.098, 0.07, 0.108, charcoal)
      for (let i = 0; i <= 18; i++)
        k.box(-2.046 + i * 0.17, 2.716, 0.277, i % 6 ? 0.017 : 0.069, 0.445, 0.046, i % 6 ? dark : charcoal)
      k.box(-0.52, 2.717, 0.287, 3.079, 0.017, 0.048, dark)
      k.box(-0.52, 0.293, 0.312, 1.226, 0.377, 0.049, '#171615')
      for (let i = -5; i <= 5; i++) k.box(-0.52 + i * 0.109, 0.293, 0.344, 0.022, 0.379, 0.036, dark)
      k.sign(-0.53, 3.227, 0.272, 2.077, 0.211, 'HARRIET KELSALL', 'transparent', white, 0, letters)
      k.sign(-0.53, 3.029, 0.274, 1.453, 0.114, 'BESPOKE JEWELLERY', 'transparent', white, 0, sans)
      for (let i = 0; i < 5; i++) {
        const x = -1.69 + 0.582 * i,
          y = 0.75 + 0.118 * (2 - Math.abs(2 - i))
        k.box(x, (y + 0.641) / 2, 0.17, 0.437, y - 0.641, 0.155, '#c5b598')
        k.cyl(x, y + 0.128, 0.167, 0.089, 0.143, 0.251, '#423c39', 9)
        k.ball(x, y + 0.133, 0.269, 0.035, 0.045, 0.03, brass)
        for (const s of [-1, 1]) k.rod(x, y + 0.133, 0.258, x + s * 0.088, y + 0.254, 0.21, 0.006, brass)
      }
      k.at(-1.82, 0.937, 0, 0, () => {
        bracket(k, 0, 'HARRIET KELSALL', charcoal, white, 'BESPOKE JEWELLERY')
        for (const s of [-1, 1]) {
          k.rod(0, 3.65, 0.345, 0, 3.736, 0.652, 0.022, dark)
          k.ball(0, 3.645, 0.908 + s * 0.53, 0.036, 0.041, 0.069, brass)
        }
      })
    })
    return true
  },
} satisfies BuildingDetail
