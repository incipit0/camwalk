import type { Kit } from '../kit'
import type { BuildingDetail } from './types'
import { pettyCuryTerrace } from './pettyCuryStone'

// https://www.love-cambridge.com/wp-content/uploads/2025/12/Petty-Cury-scaled.jpg
// https://global-static.popmart.com/globalAdmin/1747708514780____1____.JPEG
// https://www.popmart.com/gb/store-list
// https://www.corner.inc/place/pauDckQYgTKo
const walnut = '#7b4337'
const frame = '#442627'
const ivory = '#fff5df'
const sides = [-1, 1]
const collection = ['#e69891', '#b7cfc4', '#dbb9d7', '#ffc877', '#a3bfd7']

// Freestanding vinyl figure and smaller boxed stock in a lit window.
function display(k: Kit, x: number, w: number, side: number) {
  k.box(x, 1.455, 0.07, w, 2.776, 0.089, side > 0 ? 'glass:#62353c' : 'glass:#423530')
  k.box(x, 0.209, 0.179, w, 0.377, 0.358, walnut)
  k.box(x, 0.428, 0.218, w, 0.074, 0.318, ivory)
  for (const y of [1.83, 2.256, 2.682]) {
    k.box(x, y, 0.193, w, 0.048, 0.196, '!#fff3cf')
    if (y > 2.3) continue
    for (let i = 0; i < 6; i++) {
      const u = x + w * ((i + 0.5) / 6 - 0.5)
      k.box(u, y + 0.184, 0.191, 0.202, 0.312, 0.133, collection[(i + (y > 2 ? 2 : 0)) % 5])
      k.ball(u, y + 0.213, 0.261, 0.079, 0.085, 0.014, ivory)
      k.box(u, y + 0.085, 0.26, 0.12, 0.023, 0.016, frame)
    }
  }
  k.box(x, 0.569, 0.213, 0.887, 0.249, 0.257, '#e4c5ae')
  const coat = side > 0 ? ivory : '#f2ac80'
  k.ball(x, 1.002, 0.241, 0.242, 0.309, 0.153, coat)
  k.ball(x, 1.396, 0.242, 0.365, 0.316, 0.162, coat)
  k.ball(x, 1.362, 0.364, 0.272, 0.213, 0.061, '#ffdbb8')
  for (const s of sides) {
    k.ball(x + s * 0.247, 1.59, 0.241, 0.119, 0.127, 0.089, coat)
    k.ball(x + s * 0.101, 1.401, 0.427, 0.028, 0.041, 0.019, '#352629')
    k.ball(x + s * 0.147, 1.311, 0.416, 0.051, 0.023, 0.013, '#ef988b')
    k.ball(x + s * 0.221, 1.019, 0.271, 0.087, 0.126, 0.086, coat)
    k.ball(x + s * 0.147, 0.756, 0.268, 0.112, 0.071, 0.097, frame)
  }
}

export default {
  id: 'w1211951053',
  name: '36 Petty Cury · POP MART',
  view: [167.5, -120.69, 167.21, -126.11, 3.09],
  wall: 'brick:#d79e82',
  roof: 'slate:#939299',
  facade(k, { w, z }) {
    if (z < -127) return false
    pettyCuryTerrace(k, w, 2)
    k.box(0, 3.193, 0.192, w, 0.809, 0.417, walnut)
    k.box(0, 3.659, 0.214, w, 0.111, 0.506, '#504643')
    k.sign(0, 3.195, 0.427, 3.903, 0.716, 'POP MART', walnut, ivory, 0, {
      font: '"Arial Black", Arial, sans-serif',
      weight: 900,
      height: 1,
      border: false,
    })
    k.box(0, 1.422, 0.042, 1.993, 2.81, 0.068, 'glass:#392c31')
    k.box(0, 2.452, 0.099, 1.981, 0.114, 0.117, frame)
    k.box(0, 0.053, 0.186, 1.98, 0.108, 0.407, '#d4c2aa')
    for (const s of sides) {
      const edge = w / 2
      const width = edge - 1.263
      display(k, s * (1.017 + width / 2), width, s)
      k.box(s * (edge - 0.127), 1.403, 0.174, 0.254, 2.806, 0.395, walnut)
      k.box(s * 0.975, 1.396, 0.188, 0.099, 2.792, 0.37, frame)
      k.box(s * 0.039, 1.26, 0.139, 0.064, 2.314, 0.084, frame)
      k.box(s * 0.481, 0.197, 0.134, 0.932, 0.164, 0.128, frame)
      k.rod(s * 0.136, 0.813, 0.232, s * 0.136, 1.57, 0.232, 0.019, 'metal:#e0c6a1')
      for (const y of [0.844, 1.538]) k.box(s * 0.136, y, 0.151, 0.034, 0.035, 0.17, 'metal:#e0c6a1')
    }
    // Lamp on the brick pier between the two first-floor windows.
    k.box(0, 6.789, 0.207, 0.131, 0.341, 0.173, frame)
    k.rod(0, 6.904, 0.216, 0, 6.983, 0.793, 0.032, frame)
    k.ball(0, 6.939, 0.803, 0.231, 0.164, 0.231, '#302d31')
    k.cyl(0, 6.89, 0.803, 0.245, 0.245, 0.043, frame, 20)
    k.ball(0, 6.873, 0.803, 0.189, 0.098, 0.189, '!#ffedba')
    return true
  },
} satisfies BuildingDetail
