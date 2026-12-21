import type { BuildingDetail } from './types'
import { laneFooting } from './caiusLane'
import { leaded, stone } from './garretWindows'
import { length, yawOf } from '../streetPlan'
import type { Vec2 } from '../../geo'

// The red gable of Gonville Court closes the sightline from Garret Hostel.
// https://www.greatercambridgeplanning.org/media/k14fr2v5/garret-hostel-lane.pdf#page=1
// https://voicemap.me/tour/cambridge/hidden-histories-and-remarkable-rivalries-a-cambridge-walking-tour/sites/trinity-lane-right
const stock = 'brick:#deae8c'
export default {
  id: 'w137017454',
  name: 'Gonville and Caius · Hall, Trinity Lane',
  view: [-89.113, -230.627, -76.86, -230.645, 5.434],
  // Historic garden wall w137017530 with a rubble plinth, plain timber
  // carriage doors at the north end and a projecting weathered coping.
  // https://britishlistedbuildings.co.uk/101115153-gonville-and-caius-college-wall-of-masters-garden-fronting-trinity-hall-lane-cambridge-castle-ward
  extra(k) {
    const a: Vec2 = [-77.34, -225.28],
      b: Vec2 = [-78.83, -188.5]
    const w = length(a, b)
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      k.box(w / 2, 1.944, 0, w, 3.94, 0.438, 'brick:#a9a09a')
      k.box(w / 2, 0.296, 0, w, 0.66, 0.497, 'rubble:#d4c9ab')
      k.box(w / 2, 3.967, 0, w + 0.072, 0.167, 0.564, 'brick:#927e66')
      k.box(w / 2, 4.079, 0, w + 0.069, 0.075, 0.614, 'stone:#756e5a')
      k.box(2.181, 1.518, 0.259, 4.089, 3.096, 0.261, 'stone:#dac7a8')
      k.box(2.181, 1.33, 0.404, 3.526, 2.649, 0.081, '#5b3530')
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++)
          k.box(0.912 + i * 0.848, 0.351 + j * 0.659, 0.454, 0.748, 0.56, 0.038, '#774a46')
      k.box(2.181, 1.278, 0.488, 0.361, 0.038, 0.097, 'metal:#352d29')
      k.box(12.924, 2.606, 0.268, 0.652, 0.164, 0.09, 'stone:#ab9675')
      k.sign(20.29, 1.027, 0.254, 0.153, 0.199, 'H', '#b28b36', '#403626')
    })
  },
  facade(k, face) {
    const { w, h, x, z } = face
    // Ashlar return along the dogleg opposite the tall Trinity chimneys.
    if (x < -43 && z < -260 && w > 18) {
      const material = 'stock:#cfbda1'
      const base = laneFooting(k, 'w137017454', face)
      k.box(0, (h + base) / 2, 0.043, w, h - base, 0.132, material)
      k.box(0, (0.982 + base) / 2, 0.101, w, 0.982 - base, 0.261, 'stone:#b9a88f')
      for (const y of [1.057, 4.609, h - 0.205]) k.box(0, y, 0.146, w, 0.152, 0.352, stone)
      for (let i = 0; i < 6; i++) {
        const u = w * ((i + 0.5) / 6 - 0.5)
        leaded(k, u, 2.801, 2.077, 2.718, 3)
        leaded(k, u, 6.522, 2.128, 2.573, 3)
        k.box(u, h - 0.506, 0.178, 2.574, 0.182, 0.436, stone)
        k.box(u - w / 12, (h + base) / 2, 0.2, 0.331, h - base, 0.345, material)
      }
      return true
    }
    if (x > -74 || z > -224 || z < -259 || w < 9) return false
    const gable = z > -242
    const height = gable ? h : 12.051
    k.box(0, height / 2, 0.081, w, height, 0.179, stock)
    k.box(0, 0.193, 0.123, w, 0.43, 0.304, stone)
    if (gable) {
      // The private lodge doorway sits against the end of the garden.
      k.box(4.432, 1.632, 0.241, 1.729, 3.301, 0.208, stone)
      k.box(4.432, 1.428, 0.355, 1.323, 2.939, 0.136, '#663e30')
      k.box(4.432, 2.696, 0.442, 1.055, 0.334, 0.093, 'glass:#4d402e')
      k.rod(4.793, 0.986, 0.504, 4.793, 1.343, 0.504, 0.023, 'metal:#cab47e')
      k.box(4.432, 3.322, 0.346, 1.966, 0.144, 0.556, stone)
      for (const u of [4.134, 4.731])
        for (const y of [0.719, 1.934]) {
          k.box(u, y, 0.441, 0.471, 0.976, 0.057, '#78503d')
          k.box(u, y, 0.477, 0.362, 0.861, 0.026, '#593729')
        }
      for (let i = 0; i < 17; i++) {
        const d = i % 2 ? 0.389 : 0.652
        k.box(-w / 2 + d / 2, 0.251 + i * 0.513, 0.213, d, 0.489, 0.183, stone)
      }
      const iron = 'metal:#272526'
      k.rod(-2.328, 3.505, 0.193, -2.328, 3.505, 1.016, 0.033, iron)
      k.rod(-2.328, 3.151, 0.193, -2.328, 3.505, 0.816, 0.026, iron)
      k.cyl(-2.328, 3.208, 0.962, 0.19, 0.14, 0.384, 'glass:#c8c2a4', 6)
      k.cyl(-2.328, 3.465, 0.962, 0.043, 0.221, 0.157, iron, 6)
      k.cyl(-2.328, 2.975, 0.962, 0.163, 0.033, 0.095, iron, 6)
      for (const s of [-1, 1])
        k.rod(-2.328 + s * 0.145, 3.023, 0.962, -2.328 + s * 0.185, 3.405, 0.962, 0.014, iron)
    }
    const count = gable ? 1 : 4
    for (let i = 0; i < count; i++) {
      const u = w * ((i + 0.5) / count - 0.5)
      leaded(k, u, 1.6, gable ? 2.342 : 2.173, 1.334, 3)
      leaded(k, u, height - 2.653, gable ? 3.244 : 2.651, 3.376, 3)
      for (const s of [-1, 1]) {
        const left = u - (w / count) * 0.485
        if (!gable) {
          for (const t of [-1, 1])
            k.rod(
              u + 1.367 * s,
              6.246,
              0.204,
              u + (1.367 + 0.788 * t) * s,
              5.187,
              0.204,
              0.04,
              'brick:#715950',
              4
            )
        }
        if (gable || s === 1)
          k.box(gable ? u + 3.484 * s : left, height / 2, 0.31, 0.326, height - 0.184, 0.571, stone)
      }
    }
    k.box(0, height - 0.084, 0.177, w, 0.188, 0.462, stone)
    if (gable) {
      k.tri([-w / 2, h, 0.19], [w / 2, h, 0.19], [0, h + 4.072, 0.19], stock)
      for (const s of [-1, 1]) k.rod((s * w) / 2, h, 0.254, 0, h + 4.072, 0.254, 0.112, stone, 5)
      k.cyl(0, h + 1.434, 0.23, 0.651, 0.651, 0.136, stone, 8, Math.PI / 2)
      k.cyl(0, h + 1.434, 0.318, 0.419, 0.419, 0.091, 'glass:#453629', 8, Math.PI / 2)
    } else {
      for (let i = 0; i < 33; i++) k.box(w * (i / 32 - 0.5), height + 0.326, 0.141, 0.142, 0.656, 0.234, stone)
      k.box(0, height + 0.716, 0.141, w + 0.166, 0.148, 0.262, stone)
    }
    return true
  },
} satisfies BuildingDetail
