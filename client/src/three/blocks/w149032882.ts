import type { BuildingDetail } from './types'
import { sash } from './trumpingtonSashes'

// 53 Trumpington Street. The brickwork and iron guards are visible in the
// corner photo. The new shop layout is from the owner's three-door drawing.
// https://www.fitzbillies.com/cdn/shop/files/trumpington-street-3-doors-illustration-2.jpg
// https://www.fitzbillies.com/pages/trumpington-street
const paint = '#353331',
  gilt = '#edd09a',
  iron = 'metal:#343433'
export default {
  id: 'w149032882',
  name: 'Fitzbillies · 53 Trumpington Street',
  view: [29.28, 211.537, 36.975, 208.155, 3.391],
  eaves: 10.121,
  wall: 'stock:#c9b394',
  facade(k, { x, w, z }) {
    if (x > 37.32 || z < 208 || z > 209 || w < 4.62) return false
    for (const u of [-1.108, 1.018]) {
      sash(k, u, 5.077, 0.865, 2.041, 0.612)
      sash(k, u, 8.139, 0.911, 1.845)
      for (const s of [-1, 1]) {
        k.rod(u - 0.502, 4.373 + s * 0.299, 0.251, u + 0.502, 4.373 - s * 0.299, 0.251, 0.021, iron)
      }
    }
    k.box(0, 10.01, 0.078, w, 0.165, 0.251, 'stock:#d7c5aa')
    k.box(0, 1.601, 0.057, w, 3.21, 0.161, 'cafeWindow:#cda279')
    k.box(0, 3.427, 0.134, w, 0.538, 0.35, paint)
    k.box(0, 3.709, 0.169, w + 0.021, 0.081, 0.427, iron)
    k.sign(-0.506, 3.421, 0.316, 1.815, 0.465, 'Fitzbillies', paint, gilt, 0, {
      font: '"Segoe Script", cursive',
      height: 0.855,
      border: false,
    })
    k.sign(0.931, 3.393, 0.316, 0.942, 0.148, 'CAKE SHOP', paint, gilt, 0, {
      font: 'Arial, sans-serif',
      height: 0.765,
      border: false,
    })
    for (const s of [-1, 1])
      k.sign(s * (w / 2 - 0.377), 3.419, 0.316, 0.546, 0.413, '53', paint, gilt, 0, { border: false })
    for (const u of [-w / 2 + 0.085, -0.819, w / 2 - 0.085]) {
      k.box(u, 1.569, 0.158, 0.167, 3.138, 0.301, paint)
      k.box(u, 0.194, 0.187, 0.231, 0.417, 0.338, paint)
    }
    k.box(-1.548, 1.385, 0.142, 1.329, 2.77, 0.144, paint)
    k.box(-1.548, 1.392, 0.224, 1.016, 2.218, 0.064, 'glass:#745942')
    k.rod(-1.134, 0.857, 0.309, -1.134, 1.381, 0.309, 0.025, 'metal:#b78744')
    k.box(0.744, 0.276, 0.163, 3.128, 0.553, 0.284, paint)
    for (const y of [0.561, 0.919, 1.281]) {
      k.box(1.463, y, 0.216, 1.446, 0.048, 0.161, 'metal:#ad874b')
      for (const u of [0.943, 1.289, 1.637, 1.985]) {
        k.ball(u, y + 0.124, 0.224, 0.134, 0.096, 0.113, '#b77939')
        k.rod(u - 0.043, y + 0.156, 0.329, u + 0.044, y + 0.216, 0.263, 0.017, '#e7c697')
      }
    }
    for (const u of [0.709, 2.211]) k.box(u, 0.929, 0.222, 0.033, 0.784, 0.063, 'metal:#7e6137')
    for (const u of [-0.303, 0.376, 1.091, 1.846]) {
      k.rod(u, 3.167, 0.171, u, 2.526, 0.171, 0.012, iron)
      k.cyl(u, 2.448, 0.176, 0.036, 0.109, 0.157, 'light:#f7dfbb')
    }
    return true
  },
} satisfies BuildingDetail
