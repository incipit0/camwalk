import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// Kiltane lists two Cambridge shops, at Nos 9 and 20. Cenu Cacao closed.
// https://www.kiltane.com/pages/visit-us
// https://www.happycow.net/reviews/cenu-cacao-cambridge-263210
// https://historicengland.org.uk/listing/the-list/list-entry/1126178
const pine = '#12372c'
const moulding = '#245040'
const gold = '#ead198'
const white = '#f7efdc'
const sides = [-1, 1]

function tartan(k: Kit, x: number, width: number, side: number) {
  const wool = side < 0 ? ['#983345', '#ada893', '#364958'] : ['#5b7460', '#7a3440', '#c99b76']
  k.rod(x - width / 2, 2.117, 0.211, x + width / 2, 2.117, 0.211, 0.021, 'metal:#d6b073')
  for (let i = 0; i < 3; i++) {
    const u = x + (i - 1) * width * 0.289
    const base = 0.91 + i * 0.094
    const h = 2.131 - base
    const check = i === 1 ? '#342634' : '#1b3239'
    k.box(u, base + h / 2, 0.219, 0.287, h, 0.062, wool[i])
    for (const s of sides) {
      k.box(u + s * 0.086, base + h / 2, 0.258, 0.051, h, 0.012, check)
      k.box(u + s * 0.051, base + h / 2, 0.271, 0.011, h, 0.012, gold)
    }
    for (let y = base + 0.089; y < 2.1; y += 0.207) {
      k.box(u, y, 0.258, 0.29, 0.052, 0.015, check)
      k.box(u, y + 0.047, 0.269, 0.29, 0.012, 0.01, white)
    }
    for (let j = -3; j <= 3; j++) k.box(u + j * 0.043, base - 0.032, 0.222, 0.024, 0.08, 0.02, wool[i])
    k.box(u, 0.59, 0.23, 0.326, 0.178, 0.203, wool[(i + 2) % 3])
    k.box(u, 0.59, 0.339, 0.048, 0.178, 0.017, gold)
  }
}

export default {
  id: 'w134387870',
  name: '20 King’s Parade · Kiltane',
  view: [16.47, -105.58, 22.45, -104.92, 3.54],
  wall: 'stock:#d6c7a9',
  roof: 'slate:#88898c',
  facade(k, { w, h, yaw }) {
    if (Math.sin(yaw) > -0.9) return false
    for (const s of sides) {
      const x = s * w * 0.241
      for (const [base, height] of [
        [3.97, 2.054],
        [7.19, 1.802],
        [10.165, 1.454],
      ]) {
        const y = base + height / 2
        k.box(x, y, 0.048, 1.273, height, 0.072, '#574c40')
        k.box(x, y, 0.095, 1.142, height - 0.102, 0.049, 'glass:#687176')
        for (const d of sides) k.box(x + d * 0.563, y, 0.128, 0.073, height, 0.045, white)
        for (const f of [-0.48, 0, 0.48]) k.box(x, y + f * height, 0.139, 1.172, 0.068, 0.067, white)
        k.box(x, base - 0.057, 0.131, 1.478, 0.114, 0.267, '#ddd1b9')
        for (let j = -4; j <= 4; j++)
          k.box(x + j * 0.154, base + height + 0.146, 0.052, 0.146, 0.28, 0.074, '#b59f7d', 0, 0, -j * 0.066)
      }
    }
    k.box(0, h - 0.55, 0.072, w, 0.098, 0.164, '#c3b496')
    k.box(0, h - 0.03, 0.066, w, 0.121, 0.281, '#b7ad9a')

    k.box(0, 1.425, 0.044, w, 2.85, 0.122, 'retailWindow:#c1a88b')
    k.box(0, 3.17, 0.176, w, 0.694, 0.375, pine)
    k.sign(0, 3.19, 0.375, 3.192, 0.568, 'KILTANE', pine, gold, 0, {
      border: false,
      weight: 400,
      tracking: 0.172,
      height: 0.934,
      font: 'Georgia, serif',
    })
    for (const y of [2.82, 3.506]) k.box(0, y, 0.22, w, 0.089, 0.457, moulding)
    k.box(0, 3.606, 0.228, w + 0.03, 0.116, 0.514, pine)
    k.box(0, 0.06, 0.23, w, 0.121, 0.478, '#aaa191')
    for (const s of sides) {
      const outer = w / 2 - 0.098
      for (const u of [outer, 0.647]) {
        k.box(s * u, 1.453, 0.228, 0.164, 2.706, 0.394, pine)
        k.box(s * u, 1.494, 0.439, 0.096, 2.051, 0.047, moulding)
        for (const y of [0.265, 2.647]) k.box(s * u, y, 0.253, 0.19, 0.292, 0.44, moulding)
      }
      const span = outer - 0.795
      const x = (s * (outer + 0.647)) / 2
      k.box(x, 0.29, 0.201, span, 0.351, 0.39, pine)
      k.box(x, 0.471, 0.239, span, 0.069, 0.463, moulding)
      k.box(x, 2.347, 0.33, span, 0.067, 0.116, pine)
      k.box(x, 2.709, 0.191, span, 0.038, 0.103, '!#ffe5ac')
      tartan(k, x, span, s)
    }
    for (const y of [0.234, 2.347]) k.box(0, y, 0.154, 1.169, 0.13, 0.083, pine)
    k.rod(-0.465, 0.813, 0.198, -0.465, 1.56, 0.198, 0.022, 'metal:#dab567')
    return true
  },
} satisfies BuildingDetail
