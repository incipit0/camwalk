import type { BuildingDetail } from './types'
import type { Kit } from '../kit'
import { drain, iron } from './garretWindows'

const ashlar = 'stone:#dbcab3'

// The museum's visual guide, p. 2, shows the recessed Tudor arch, paired
// oak leaves, two narrow lights and the old laboratory inscription.
// https://www.museums.cam.ac.uk/sites/default/files/2026-07/Whipple%20Museum%20Visual%20Story%202026.pdf#page=2
function whippleEntrance(k: Kit) {
  k.box(0, 0.056, 0.28, 2.84, 0.112, 0.59, 'stone:#8d897f')
  k.box(0, 0.157, 0.18, 1.85, 0.097, 0.41, 'stone:#baaf9c')
  k.box(0, 1.605, 0.048, 1.91, 2.81, 0.112, ashlar)
  k.box(0, 1.312, 0.116, 1.46, 2.216, 0.032, '#241814')
  for (const side of [-1, 1]) {
    const x = 1.117 * side
    k.box(x, 2.165, 0.046, 0.591, 1.76, 0.108, ashlar)
    k.box(x, 1.985, 0.115, 0.346, 1.191, 0.058, 'leaded:#373732')
    k.box(x, 2.115, 0.15, 0.02, 1.438, 0.028, iron)
    for (let i = 0; i < 4; i++) k.box(x, 1.66 + i * 0.271, 0.15, 0.354, 0.025, 0.03, iron)
    k.box(x, 1.304, 0.103, 0.604, 0.078, 0.162, ashlar)
    k.box(0.772 * side, 1.31, 0.131, 0.087, 2.21, 0.107, ashlar)
    k.box(0.861 * side, 1.31, 0.113, 0.064, 2.21, 0.076, 'stone:#b4a28a')
    for (let i = 0; i < 6; i++) {
      const u = (0.079 + i * 0.101) * side
      k.box(u, 1.322, 0.141, 0.098, 2.235, 0.035, i % 2 ? '#70442d' : '#7c4d30')
    }
    for (const u of [0.045, 0.635]) k.box(u * side, 1.328, 0.167, 0.075, 2.24, 0.052, '#53331f')
    for (const y of [0.326, 1.33, 2.24]) k.box(0.341 * side, y, 0.165, 0.577, 0.117, 0.059, '#5f3b24')
    k.box(0.341 * side, 0.342, 0.205, 0.5, 0.193, 0.018, 'metal:#6b5944')
    k.box(0.341 * side, 1.347, 0.244, 0.503, 0.061, 0.108, iron)
    for (const u of [0.133, 0.55]) k.box(u * side, 1.347, 0.216, 0.064, 0.135, 0.092, iron)
    for (const half of [-1, 1]) arch(x, 2.58, half * 0.175, 0.253, 'leaded:#373732', 0.025)
    arch(0, 2.41, side * 0.721, 0.334, '#50311e', 0.062)
    k.box(side * 0.818, 3.486, 0.144, 0.105, 0.928, 0.161, ashlar)
    k.cyl(side * 0.818, 4.108, 0.144, 0.011, 0.103, 0.351, ashlar, 4)
  }
  k.ball(0.059, 1.653, 0.204, 0.034, 0.042, 0.045, 'metal:#d3aa5d')
  k.box(0, 3.051, 0.102, 2.909, 0.103, 0.275, 'stone:#ab9e88')
  for (let i = -2; i <= 2; i++) k.ball(i * 0.591, 3.005, 0.205, 0.096, 0.117, 0.097, ashlar)
  k.box(0, 3.49, 0.071, 1.726, 0.688, 0.17, ashlar)
  const style = { border: false, tracking: 0.1, raised: true, pixelsPerMetre: 450 }
  k.sign(0, 3.622, 0.161, 1.506, 0.267, 'LABORATORY', '#ded4c4', '#342e29', 0, style)
  k.sign(0, 3.48, 0.162, 1.506, 0.093, 'OF', '#ded4c4', '#342e29', 0, style)
  k.sign(0, 3.333, 0.161, 1.506, 0.206, 'PHYSICAL CHEMISTRY', '#ded4c4', '#342e29', 0, style)
  k.box(0, 3.821, 0.126, 1.789, 0.083, 0.228, 'stone:#bca88f')
  k.box(0, 4.107, 0.064, 0.711, 0.519, 0.136, ashlar)
  k.box(0, 4.112, 0.142, 0.465, 0.363, 0.039, '#863428')
  k.box(0, 4.112, 0.171, 0.456, 0.075, 0.031, '#e7debf')
  k.box(0, 4.112, 0.17, 0.089, 0.36, 0.033, '#e7debf')
  for (const x of [-0.142, 0.142])
    for (const y of [4.005, 4.213]) k.ball(x, y, 0.17, 0.063, 0.044, 0.022, '#e3b662')

  function arch(x: number, y: number, span: number, rise: number, tint: string, trim: number) {
    const crown = (t: number) => y + rise * (1 - t * t * 0.69 - t * 0.31)
    for (let i = 0; i < 6; i++) {
      const a = i / 6,
        b = (i + 1) / 6
      const u = x + span * a,
        v = x + span * b
      k.tri([x, y - 0.01, 0.146], [u, crown(a), 0.146], [v, crown(b), 0.146], tint)
      k.rod(u, crown(a), 0.163, v, crown(b), 0.163, trim, ashlar)
    }
  }
}

// Red-brick laboratory frontage from the southern end of Free School Lane.
// https://www.geograph.org.uk/photo/3895492
export default {
  id: 'w131111124',
  name: 'Old Physical Chemistry · Free School Lane',
  view: [117.866, 149.03, 119.23, 146.117, 3.421],
  wall: 'brick:#be9882',
  facade(k, { w, h, x, z, yaw }) {
    if (Math.sin(yaw) > -0.516 || x > 131) return false
    const entry = Math.hypot(x - 119.31, z - 142.49) < 0.1
    const plaque = Math.hypot(x - 119.23, z - 146.115) < 0.1
    const n = Math.ceil(w / 4.04)
    const count = h > 8 ? 3 : 2
    if (entry) whippleEntrance(k)
    else k.box(0, 0.354, 0.096, w, 0.725, 0.206, 'brick:#93725d')
    k.box(0, h - 0.127, 0.123, w, 0.139, 0.287, 'metal:#453e33')
    for (let i = 0; i < n; i++) {
      const u = w * ((i + 0.5) / n - 0.5)
      const span = Math.min(plaque ? 1.97 : 2.258, (w / n) * 0.731)
      for (let j = 0; j < count; j++) {
        if (entry && j === 0) continue
        const y = (h * (j + 0.63)) / count
        k.box(u, y, 0.062, span + 0.201, 1.984, 0.148, 'stone:#d1baa0')
        k.box(u, y, 0.153, span, 1.791, 0.117, 'glass:#6a6c63')
        for (let m = -1; m <= 1; m++) k.box(u + m * span * 0.243, y, 0.208, 0.052, 1.805, 0.082, '#d4c8af')
        k.box(u, y + 0.344, 0.215, span, 0.082, 0.083, '#dbd0b6')
        k.box(u, y - 0.968, 0.176, span + 0.354, 0.121, 0.215, 'stone:#ccbda6')
      }
    }
    if (!plaque) drain(k, -w / 2 + 0.143, h)
    return true
  },
} satisfies BuildingDetail
