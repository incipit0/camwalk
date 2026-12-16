import type { BuildingDetail } from './types'

// The small glazed return at the south end of King’s Parade carries
// Turing's commemorative plaque on its rusticated limestone base.
// https://www.greatercambridgeplanning.org/media/1558/historic-core-appraisal-2016-trumpington-street.pdf#page=3
export default {
  id: 'w164830069',
  name: 'Scott’s Building · Alan Turing plaque',
  view: [4.41, 42.55, -6.94, 47.32, 3.382],
  wall: 'portland:#ded4c4',
  facade(k, { x, w, z, h, yaw }) {
    if (x < -8 || z < 40 || z > 51 || Math.sin(yaw) < 0.79) return false
    const bronze = 'metal:#4a4d50',
      glass = 'glass:#737e85'
    const north = z < 44
    if (!north)
      for (let i = 0; i < 8; i++) {
        k.box(0, 0.506 + i * 0.602, 0.053, w, 0.531, 0.122, 'portland:#ded0b9')
        k.box(0, 0.796 + i * 0.602, 0.027, w, 0.053, 0.075, '#8c7f71')
      }
    else k.box(0, 2.51, 0.048, w, 5.012, 0.097, 'stone:#ded7cd')
    const high = h - 4.983
    k.box(0, h - high / 2, 0.068, w, high, 0.143, glass)
    const count = Math.max(2, Math.round(w / 1.055))
    for (let i = 0; i < count; i++) {
      const u = ((i + 0.5) / count - 0.5) * w
      for (let j = 0; j < 3; j++) {
        const y = 4.99 + (high * j) / 3
        k.box(u, y + 0.514, 0.154, w / count - 0.04, 0.963, 0.039, 'metal:#616873')
        for (const dy of [0, 0.994]) k.box(u, y + dy, 0.201, w / count, 0.055, 0.102, bronze)
      }
    }
    for (let i = 0; i <= count; i++)
      k.box((i / count - 0.5) * (w - 0.052), h - high / 2, 0.217, 0.064, high + 0.205, 0.179, bronze)
    k.box(0, h - 0.072, 0.151, w, 0.094, 0.315, bronze)
    return true
  },
  extra(k) {
    k.at(-6.94, 0, 47.32, 1.646, () => {
      k.cyl(0, 3.017, 0.15, 0.274, 0.274, 0.07, '#205690', 28, Math.PI / 2)
      k.sign(0, 3.017, 0.192, 0.401, 0.079, 'ALAN TURING', '#205690', '#edf5f7', 0, {
        border: false,
        height: 0.796,
      })
      for (const y of [2.916, 3.125]) k.box(0, y, 0.19, 0.179, 0.012, 0.015, '#abc9dc')
    })
  },
} satisfies BuildingDetail
