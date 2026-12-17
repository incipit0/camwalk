import type { BuildingDetail } from './types'
import { arch, bracket, door, pane, pipe, sans, shop, upper, white } from '../GreenNorth'

// The gin still sits behind the four arched panes at 10. The modern blue
// shop joins two historically separate bays, with a shared brick pier.
// https://www.love-cambridge.com/hidden-gems/wp-content/uploads/sites/2/2020/10/Cambridgerginlab-3-scaled.jpg
// https://www.birdandblendtea.com/cdn/shop/files/cambridge-tea-shop-store-front.jpg?v=1731346374&width=3200
export default {
  id: 'w1288644223',
  name: 'Bird and Blend',
  aliases: ['Bird & Blend', 'Bird & Blend Tea Co', '8 Green Street', '9 Green Street', '8-9 Green Street'],
  view: [130.1, -304.65, 127.2, -309.52, 2.42],
  facade(k, { w, h, yaw }) {
    if (w < 13 || Math.cos(yaw) < 0.81) return false
    k.at(-4.674, 0, 0, 0, () => {
      const green = '#0d625e',
        mint = '#bcd6c8',
        copper = 'metal:#bf7548'
      upper(k, 4.846, h, 'brick:#cf9774', 2, false, false)
      shop(k, 4.827, mint, 'restaurantWindow:#bfa388')
      door(k, 1.639, 0.995, green, 0.117)
      pane(k, -0.536, 3.225, green, 0.638, 4)
      k.box(-0.536, 0.444, 0.295, 3.226, 0.281, 0.045, mint)
      k.box(0, 3.447, 0.197, 4.78, 0.098, 0.315, green)
      for (let i = -14; i <= 14; i++) k.ball(0.145 * i, 3.369, 0.261, 0.05, 0.054, 0.051, 'metal:#967354')
      k.sign(0, 3.177, 0.279, 3.558, 0.276, 'CAMBRIDGE GIN LABORATORY', 'transparent', '#394148', 0, {
        ...sans,
        weight: 500,
      })
      for (const s of [-1, 1]) {
        k.sign(s * 1.974, 3.144, 0.282, 0.276, 0.229, '10', 'transparent', green, 0, sans)
        k.box(2.28 * s, 3.112, 0.287, 0.31, 0.699, 0.163, mint)
        k.cyl(2.28 * s, 3.45, 0.281, 0.148, 0.148, 0.196, green, 12, Math.PI / 2)
      }
      bracket(k, -1.88, 'CAMBRIDGE', '#2c9689', white, 'GIN LABORATORY')
      for (let i = 0; i < 4; i++) arch(k, -1.745 + i * 0.805, 0.801, 2.765, 0.147, green, 0.308)
      // Still, swan neck and sample bottles seen through the glazing.
      // The still is modelled in low relief to stay behind the shop glass.
      const gold = 'metal:#ce995c'
      k.box(-0.767, 1.494, 0.153, 0.75, 0.803, 0.123, copper)
      k.ball(-0.767, 1.877, 0.169, 0.383, 0.251, 0.071, copper)
      for (const y of [1.141, 1.787, 1.904]) {
        k.box(-0.767, y, 0.206, 0.804, 0.046, 0.053, gold)
        for (let i = -4; i <= 4; i++) k.ball(-0.767 + i * 0.085, y, 0.231, 0.011, 0.011, 0.011, '#5d371b')
      }
      k.cyl(-0.767, 1.532, 0.231, 0.11, 0.11, 0.033, gold, 16, Math.PI / 2)
      k.cyl(-0.767, 1.532, 0.247, 0.089, 0.089, 0.007, 'glass:#322c29', 16, Math.PI / 2)
      k.cyl(-0.767, 2.233, 0.166, 0.075, 0.08, 0.324, copper)
      for (const y of [2.177, 2.296]) k.cyl(-0.767, y, 0.166, 0.087, 0.087, 0.032, gold)
      k.rod(-0.77, 2.391, 0.162, 0.395, 2.48, 0.162, 0.047, copper)
      k.cyl(0.399, 2.112, 0.162, 0.044, 0.044, 0.783, copper)
      for (let i = 0; i < 11; i++) {
        const x = -1.896 + i * 0.259
        k.cyl(x, 0.845, 0.173, 0.068, 0.068, 0.34, i % 2 ? 'glass:#8bb5a0' : 'glass:#907341')
        k.cyl(x, 1.038, 0.17, 0.034, 0.034, 0.087, '#5a5437', 8)
        k.box(x, 0.86, 0.246, 0.113, 0.133, 0.03, white)
      }
    })
    k.at(2.414, 0, 0, 0, () => {
      const blue = '#153e7d'
      k.at(-2.169, 0, 0, 0, () => upper(k, 5.021, h, 'brick:#daa276', 2, true))
      k.at(2.499, 0, 0, 0, () => upper(k, 4.364, h, 'stock:#c0ab97', 2))
      shop(k, 9.342, blue, 'restaurantWindow:#f6c692')
      door(k, -3.817, 1.134, blue, 0.108)
      k.box(0.784, 1.437, 0.186, 0.628, 2.875, 0.302, blue)
      k.box(0.784, 0.191, 0.198, 0.655, 0.382, 0.315, blue)
      k.sign(-1.865, 3.214, 0.274, 2.318, 0.324, 'BIRD & BLEND', 'transparent', white, 0, sans)
      k.sign(-2.685, 3.041, 0.274, 0.697, 0.121, 'TEA CO.', 'transparent', white, 0, sans)
      // Pair of leaves by the wordmark, and a brass letterbox at no. 8.
      k.rod(-0.666, 3.056, 0.278, -0.409, 3.311, 0.278, 0.009, white)
      k.ball(-0.488, 3.215, 0.284, 0.051, 0.062, 0.016, white)
      k.ball(-0.404, 3.144, 0.284, 0.082, 0.033, 0.021, white)
      k.box(3.942, 0.607, 0.304, 0.402, 0.092, 0.031, 'metal:#b5a176')
      k.box(3.942, 0.615, 0.321, 0.359, 0.039, 0.014, '#594f41')
      for (const x of [-1.346, 2.799]) {
        const len = x < 0 ? 3.596 : 3.358
        pane(k, x, len, blue, 0.874, 1)
        k.box(x, 2.366, 0.261, len, 0.081, 0.107, blue)
        k.box(x, 2.652, 0.258, len, 0.031, 0.082, blue)
        for (let i = -5; i <= 5; i++)
          k.box(x + (i * len) / 12, 2.655, 0.261, i % 4 ? 0.025 : 0.076, 0.543, 0.096, blue)
        k.box(x, 2.31, 0.164, len - 0.112, 0.031, 0.078, '!#ffb846')
        const n = x < 0 ? 2 : 3
        for (let j = 0; j < n; j++) {
          const y = 0.972 + j * 0.333
          k.box(x, y, 0.176, len * 0.897, 0.038, 0.177, '#ac8553')
          for (let i = 0; i < 13; i++) {
            const u = x + ((i - 6) * len) / 15
            k.cyl(
              u,
              y + 0.131,
              0.166,
              0.079,
              0.079,
              0.223,
              ['#da9c2c', '#508175', '#bf5f42', '#b6ab72'][(j * 3 + i) % 4],
              8
            )
            k.cyl(u, y + 0.247, 0.166, 0.084, 0.084, 0.026, 'metal:#e5c074', 8)
            k.box(u, y + 0.142, 0.244, 0.098, 0.105, 0.009, '#efe2c6')
            k.box(u, y + 0.158, 0.25, 0.067, 0.014, 0.005, '#786b4f')
          }
        }
        if (x < 0) {
          k.sign(x, 1.891, 0.232, 1.275, 0.262, 'STICKY CHAI', '#4b4232', '#f1b44f', 0, sans)
          for (const s of [-1, 1]) k.box(x + 0.526 * s, 2.16, 0.217, 0.015, 0.334, 0.016, 'metal:#494336')
        }
      }
    })
    pipe(k, -2.245, h)
    return true
  },
} satisfies BuildingDetail
