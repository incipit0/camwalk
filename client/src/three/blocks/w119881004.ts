import type { BuildingDetail } from './types'

// 2 St Mary's Passage, OSM n4510848039. Blue joinery, arched lights and
// hanging board in the company's own photo on its current shop directory.
// https://www.cambridgesatchel.com/pages/our-stores
// https://www.cambridgesatchel.com/cdn/shop/files/Cambridge_2c26f010-b68f-4fd4-9c98-15dcd78a3a42.jpg?v=1692962654
const sky = 'wood:#96cbd5',
  trim = '#c4e2df',
  metal = 'metal:#383432',
  ivory = '#eee7d6'
export default {
  id: 'w119881004',
  name: 'Cambridge Satchel · 2 St Mary’s Passage',
  view: [45.81, -123.24, 44.54, -118.13, 2.7],
  wall: 'stock:#b9a483',
  facade(k, { z, w, h, yaw }) {
    if (z > -117 || Math.cos(yaw) > -0.9) return false
    k.box(0, 1.545, 0.065, w, 3.09, 0.129, sky)
    for (const y of [0.15, 0.538, 2.572, 3.071, 3.171]) k.box(0, y, 0.164, w + 0.017, 0.081, 0.169, sky)
    for (const s of [-1, 1]) k.box(s * (w / 2 - 0.146), 1.296, 0.15, 0.243, 2.592, 0.157, sky)
    const unit = (w - 1.619) / 3
    for (let i = 0; i < 3; i++) {
      const x = -w / 2 + 0.29 + (i + 0.5) * unit
      k.box(x, 1.551, 0.136, unit - 0.014, 1.927, 0.031, 'glass:#66514a')
      for (let j = 0; j < 12; j++) {
        const a = ((j + 0.5) * Math.PI) / 12
        k.box(
          x + 0.497 * unit * Math.cos(a),
          2.216 + 0.29 * Math.sin(a),
          0.203,
          unit * 0.133,
          0.029,
          0.047,
          trim,
          0,
          0,
          -Math.atan2(0.29 * Math.cos(a), 0.5 * unit * Math.sin(a))
        )
      }
      if (i) k.box(x - unit / 2, 1.531, 0.212, 0.033, 1.982, 0.049, trim)
      for (let j = 0; j < 3; j++) {
        const y = 0.891 + j * 0.479
        const tone = ['#a24933', '#bf8e38', '#49464b', '#874132'][(j + i) % 4]
        k.box(x, y - 0.145, 0.172, unit, 0.028, 0.07, 'wood:#75543a')
        k.box(x, y, 0.167, 0.334, 0.247, 0.071, tone)
        k.box(x, y + 0.051, 0.211, 0.35, 0.128, 0.021, tone)
        for (const s of [-1, 1]) {
          k.box(x + 0.099 * s, y, 0.226, 0.021, 0.146, 0.021, 'metal:#c9985e')
          k.box(x + 0.062 * s, y + 0.142, 0.161, 0.017, 0.06, 0.021, tone)
        }
        k.box(x, y + 0.179, 0.161, 0.14, 0.021, 0.026, tone)
      }
    }
    const door = w / 2 - 0.799
    k.box(door, 1.279, 0.139, 0.896, 2.473, 0.04, 'wood:#629bb3')
    k.box(door, 1.576, 0.168, 0.747, 1.621, 0.038, 'glass:#655647')
    k.box(door + 0.314, 1.17, 0.223, 0.02, 0.379, 0.031, 'metal:#b39960')
    k.sign(0, 2.817, 0.151, w - 0.539, 0.351, 'The Cambridge Satchel Company', '#97cbd5', '#6e492b', 0, {
      font: 'Georgia,serif',
      border: false,
      raised: true,
    })
    k.box(0, 3.941, 0.544, 0.042, 0.041, 1.089, metal)
    k.box(0, 3.63, 0.657, 0.071, 0.51, 0.703, metal)
    for (const s of [-1, 1])
      k.sign(s * 0.039, 3.642, 0.657, 0.634, 0.163, 'Cambridge Satchel', '#282524', ivory, (s * Math.PI) / 2, {
        font: 'Georgia,serif',
        border: false,
      })
    for (let y = 4.544; y + 0.83 < h; y += 2.879)
      for (const s of [-1, 1]) {
        const x = s * w * 0.222
        k.box(x, y, 0.037, 1.239, 1.766, 0.088, ivory)
        k.box(x, y, 0.081, 1.087, 1.615, 0.011, 'glass:#7a8589')
        for (let i = -1; i < 2; i++) k.box(x, y + 0.409 * i, 0.106, 1.12, i === 0 ? 0.06 : 0.021, 0.027, ivory)
        for (const v of [-1, 1]) k.box(x + v * 0.185, y, 0.103, 0.019, 1.628, 0.029, ivory)
        k.box(x, y - 0.902, 0.096, 1.342, 0.092, 0.219, ivory)
      }
    return true
  },
} satisfies BuildingDetail
