import type { BuildingDetail } from './types'
import { length, yawOf } from '../streetPlan'
import { drain } from './garretWindows'
import type { Vec2 } from '../../geo'

// https://www.geograph.org.uk/photo/3895492
// Return from the corpus workshop into the mapped garden wall w149032880.
const stock = 'stock:#a6987a'
export default {
  id: 'w59609430',
  name: 'Corpus Christi · Conservation, Free School Lane',
  view: [123.07, 157.582, 115.34, 155.68, 2.094],
  wall: stock,
  extra(k) {
    const a: Vec2 = [108.74, 133.7],
      b: Vec2 = [113.15, 148.4]
    const w = length(a, b)
    k.at(b[0], 0, b[1], yawOf(b, a), () => {
      k.box(w / 2, 2.04, 0, w, 4.11, 0.377, stock)
      k.box(w / 2, 4.123, 0, w, 0.134, 0.498, 'stone:#80775e')
      for (const u of [2.574, 7.66, 13.12]) k.box(u, 2.015, 0.179, 0.438, 4.074, 0.378, stock)
      k.box(6.154, 1.393, 0.205, 1.873, 2.798, 0.096, '#403929')
      for (let i = -5; i <= 5; i++) k.box(6.154 + i * 0.153, 1.355, 0.277, 0.142, 2.685, 0.079, '#584634')
      k.box(6.154, 2.854, 0.269, 2.07, 0.167, 0.218, 'stone:#9e9381')
    })
  },
  facade(k, { w, h, x, z }) {
    if (x < 114 || z > 160 || w < 14) return false
    k.box(0, 0.33, 0.119, w, 0.723, 0.304, 'stock:#817456')
    k.box(0, h - 0.133, 0.176, w, 0.181, 0.276, 'metal:#3a3328')
    for (const u of [-6.79, -1.569, 3.531, 6.932]) k.box(u, 2.703, 0.111, 0.466, 5.401, 0.326, stock)
    for (const u of [-4.092, 0.916, 5.293]) {
      k.box(u, 4.224, 0.102, 1.202, 0.913, 0.237, 'glass:#403e39')
      for (const d of [-0.393, 0, 0.393]) k.box(u + d, 4.223, 0.237, 0.043, 0.901, 0.077, '#948d7d')
      k.box(u, 3.746, 0.146, 1.443, 0.093, 0.26, 'stone:#b5a68b')
    }
    k.box(-4.031, 1.392, 0.178, 3.728, 2.763, 0.133, '#474035')
    for (let i = 0; i < 15; i++) k.box(-4.031, 0.146 + i * 0.174, 0.257, 3.632, 0.142, 0.092, 'metal:#595443')
    drain(k, -6.317, h)
    return true
  },
} satisfies BuildingDetail
