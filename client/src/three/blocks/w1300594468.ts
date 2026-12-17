import type { BuildingDetail } from './types'
import { ivory, lead, rainPipe, sans } from '../AndrewWest'

// White two-storey inset between the former Post Office and No. 7.
// https://www.geograph.org.uk/photo/7481457
// https://ratings.food.gov.uk/business/1545268/xing-fu-tang-cambridge
// The white fascia, red stamp and projecting window follow the photograph.
// Unseen counter and tea display are estimates.
export default {
  id: 'w1300594468',
  name: 'Xing Fu Tang',
  aliases: ['8 St Andrew’s Street', '8 Saint Andrew’s Street', '幸福堂', 'Xing Fu Tang Cambridge'],
  // On the footway just north of S1, clear of the glass return and roof.
  view: [335, -73.71, 333.66, -69.78, 2.78],
  eaves: 6.782,
  facade(k, { w, h, yaw }) {
    if (Math.sin(yaw) < 0.82 || w > 5) return false
    const paint = '#f4f4ed',
      ink = '#282521'
    k.box(0, h / 2, 0.017, w, h, 0.063, 'plaster:#f0ece1')
    k.box(0, h - 0.021, 0.105, w, 0.129, 0.291, lead)
    k.box(0, 5.025, 0.164, 2.636, 1.935, 0.304, 'glass:#525656')
    k.box(0, 6.011, 0.188, 2.778, 0.098, 0.393, lead)
    for (const i of [-1.5, -0.5, 0.5, 1.5]) k.box(i * 0.859, 5.015, 0.342, 0.067, 1.959, 0.083, '#999a94')
    for (const s of [-1, 1]) {
      k.at(s * 1.566, 4.998, 0.174, s * 0.505, () => {
        k.box(0, 0, 0, 0.553, 1.889, 0.034, 'glass:#555b5e')
        k.box(0, 0.956, 0, 0.566, 0.076, 0.115, lead)
        k.box(s * 0.267, 0, 0, 0.072, 1.921, 0.076, '#9a9994')
      })
    }
    k.box(0, 3.466, 0.222, w - 0.072, 0.999, 0.391, paint)
    k.box(0, 2.94, 0.273, w - 0.072, 0.089, 0.394, ivory)
    k.sign(-0.303, 3.599, 0.435, 1.61, 0.51, '幸福堂', 'transparent', ink, 0, {
      font: 'serif',
      height: 0.931,
      weight: 700,
    })
    k.sign(-0.277, 3.198, 0.439, 1.853, 0.193, 'XING FU TANG', 'transparent', ink, 0, {
      ...sans,
      height: 0.886,
      weight: 800,
    })
    k.box(-1.246, 3.668, 0.429, 0.146, 0.211, 0.024, '#b72323')
    k.box(0, 1.473, 0.079, w - 0.196, 2.872, 0.079, 'cafeWindow:#a99070')
    k.box(0, 2.758, 0.207, w - 0.09, 0.23, 0.281, ivory)
    for (const x of [-w / 2 + 0.081, 0.551, w / 2 - 0.083]) k.box(x, 1.351, 0.174, 0.138, 2.694, 0.239, paint)
    k.box(-0.771, 0.588, 0.182, 2.587, 1.14, 0.226, 'stock:#c5ad92')
    k.box(-0.771, 1.186, 0.214, 2.629, 0.098, 0.256, 'stone:#716a61')
    for (let i = 0; i < 3; i++) {
      const x = -1.582 + i * 0.788
      k.box(x, 2.177, 0.141, 0.719, 0.462, 0.038, ink)
      k.box(x, 2.177, 0.17, 0.657, 0.389, 0.023, '#d5c2a5')
      k.ball(x - 0.186, 2.172, 0.206, 0.096, 0.137, 0.019, ['#c49051', '#917455', '#719063'][i])
      for (let j = 0; j < 4; j++) k.box(x + 0.106, 2.258 - j * 0.058, 0.194, 0.274, 0.014, 0.019, ink)
      for (const s of [-1, 1]) {
        const u = x + s * 0.116
        k.cyl(u, 1.379, 0.21, 0.081, 0.06, 0.292, s < 0 ? '#c38859' : '#e1c59b', 10)
        k.cyl(u, 1.529, 0.21, 0.084, 0.084, 0.019, ivory, 10)
        k.cyl(u, 1.607, 0.21, 0.013, 0.013, 0.148, ink, 8, -0.133)
        for (let p = -1; p <= 1; p++) k.ball(u + p * 0.036, 1.276, 0.269, 0.015, 0.016, 0.016, '#33241d')
      }
    }
    k.box(1.337, 0.067, 0.225, 1.446, 0.122, 0.439, 'stone:#a8a191')
    k.rod(0.839, 0.938, 0.253, 0.839, 1.351, 0.253, 0.027, lead)
    k.sign(1.337, 2.433, 0.21, 0.206, 0.187, '8', 'transparent', ivory, 0, sans)
    rainPipe(k, w / 2 - 0.055, h, 4)
    return true
  },
} satisfies BuildingDetail
