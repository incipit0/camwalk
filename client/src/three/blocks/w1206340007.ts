import type { BuildingDetail } from './types'

// Street elevation facing Fisher House. Blue retail band and metal box
// bays from the July 2024 view cited in m04. Registered on Guildhall St:
// https://www.gamblingcommission.gov.uk/public-register/business/detail/premises/1058
const zinc = 'metal:#72767a',
  pale = '#e8e6da',
  navy = '#153b75',
  glass = 'glass:#63808c'
const sides = [-1, 1]
export default {
  id: 'w1206340007',
  name: 'Guildhall Place · Fisher Square',
  view: [178.94, -57.408, 177.871, -54.797, 3.089],
  wall: 'stock:#c2ad9d',
  facade(k, { w, x, z, h }) {
    if (x < 174 || z > -52 || w < 15) return false
    k.box(0, 0.29, 0.053, w, 0.58, 0.11, 'stone:#ab9d8c')
    k.box(0, 1.846, 0.064, w - 0.424, 2.562, 0.138, 'glass:#66767f')
    const step = (w - 0.42) / 6
    for (let i = 0; i < 6; i++) {
      const u = (i - 2.5) * step
      k.box(u, 1.457, 0.156, step - 0.114, 1.681, 0.036, i < 4 ? '#586476' : '#384350')
      for (const y of [0.57, 2.219, 3.017]) k.box(u, y, 0.219, step + 0.059, 0.081, 0.114, pale)
      for (const s of [-1, 0, 1]) k.box(u + s * (step / 2 - 0.031), 1.778, 0.218, 0.055, 2.514, 0.11, pale)
      if (i === 1) {
        for (const s of sides) k.box(u + s * 0.582, 1.286, 0.246, 1.114, 2.336, 0.053, 'glass:#3b4858')
        for (const s of sides) k.box(u + s * 0.152, 1.171, 0.284, 0.044, 0.517, 0.07, zinc)
      }
      if (i < 4) {
        k.box(u, 3.412, 0.196, step + 0.033, 0.75, 0.288, navy)
        k.box(u, 3.785, 0.211, step + 0.041, 0.064, 0.319, zinc)
        if (i === 0 || i === 3) {
          k.sign(u - 0.485, 3.416, 0.351, 0.873, 0.321, 'BET', '#c22e36', pale, 0, {
            font: 'Arial',
            weight: 800,
            border: false,
            height: 0.799,
          })
          k.sign(u + 0.372, 3.416, 0.353, 1.054, 0.322, 'FRED', navy, pale, 0, {
            font: 'Arial',
            weight: 800,
            border: false,
            height: 0.799,
          })
        }
      }
    }
    k.box(0, 3.969, 0.233, w, 0.252, 0.547, 'stone:#ddd1be')
    for (let i = -1; i <= 1; i++) {
      const u = i * step * 2
      k.box(u, 4.984, 0.256, step * 1.537, 1.911, 0.534, zinc)
      k.box(u, 5.086, 0.54, step * 1.438, 1.397, 0.068, glass)
      for (let j = -2; j <= 2; j++) k.box(u + j * step * 0.359, 5.098, 0.589, 0.082, 1.469, 0.102, zinc)
      k.box(u, 5.865, 0.295, step * 1.59, 0.128, 0.741, 'metal:#aeaaa0')
      if (h > 8) k.box(u, 7.739, 0.088, 2.364, 1.957, 0.124, glass)
    }
    return true
  },
} satisfies BuildingDetail
