import type { BuildingDetail } from './types'
import { sash } from './trumpingtonSashes'
import { drain } from './garretWindows'

// The old Bull Hotel range. The first floor balcony runs across all bays,
// including the central entrance, with the hotel cornice set below the attic.
// https://www.cambridge2000.com/cambridge2000/html/2011/P31949116e.html
export default {
  id: 'w157588871',
  name: 'St Catharine’s College · The Bull',
  view: [4, 63, -5.65, 64.02, 4.387],
  wall: 'stone:#cdb997',
  facade(k, { x, w, h, yaw }) {
    if (x < -7 || Math.sin(yaw) < 0.88 || w < 19) return false
    const iron = 'metal:#373231',
      trim = 'portland:#e1cdae',
      shaded = 'stone:#b79f80',
      timber = '#513734'
    // The northern ground-floor bay carries the public King’s Lane passage.
    const face = w - 3.44
    for (let i = 1; i <= 7; i++) k.box(-1.72, i * 0.47, 0.016, face, 0.025, 0.044, '#9b896e')
    for (const [y, d, t] of [
      [0.263, 0.136, 0.349],
      [3.64, 0.633, 0.178],
      [3.812, 0.672, 0.104],
      [6.996, 0.116, 0.117],
      [10.165, 0.159, 0.17],
      [h - 0.464, 0.287, 0.23],
      [h - 0.231, 0.328, 0.142],
    ])
      k.box(y < 1 ? -1.72 : 0, y, d / 2, y < 1 ? face : w, t, d, trim)
    for (let i = -4; i <= 4; i++) {
      const u = (i * w) / 9
      if (i !== 0 && i !== 4) sash(k, u, 1.962, 1.343, 2.055)
      sash(k, u, 5.28, 1.377, 2.37)
      k.box(u, 6.68, 0.169, 1.872, 0.122, 0.339, shaded)
      sash(k, u, 8.586, 1.241, 1.928)
      sash(k, u, 11.359, 1.169, 1.144)
      if (i % 2 === 0) k.box(u, 3.434, 0.231, 0.241, 0.309, 0.429, shaded)
    }
    const n = Math.ceil(w / 0.137)
    for (const y of [3.96, 4.499, 4.615]) k.box(0, y, 0.589, w, 0.036, 0.04, iron)
    for (let j = 0; j < n; j++) {
      const u = ((j + 0.5) / n - 0.5) * w
      k.box(u, 4.264, 0.59, 0.021, 0.778, 0.024, iron)
      if (j % 3 === 0) k.ball(u, 4.292, 0.59, 0.04, 0.065, 0.038, iron)
    }
    k.box(0, 1.65, 0.034, 2.165, 3.29, 0.11, '#292422')
    k.box(0, 1.46, 0.109, 1.738, 2.863, 0.089, timber)
    for (const s of [-1, 1]) {
      drain(k, s * (w / 2 - 0.105), h)
      const u = s * 1.141
      k.box(u, 1.727, 0.212, 0.363, 3.452, 0.411, shaded)
      k.box(u, 1.738, 0.402, 0.293, 3.441, 0.064, trim)
      for (const y of [0.274, 3.25, 3.411]) k.box(u, y, 0.268, 0.485, 0.158, 0.545, trim)
      for (const y of [0.671, 1.952]) k.box(s * 0.448, y, 0.166, 0.677, y < 1 ? 0.94 : 1.368, 0.059, '#45302d')
      k.ball(s * 0.095, 1.29, 0.238, 0.044, 0.044, 0.064, 'metal:#c4a45e')
    }
    k.box(0, 3.467, 0.319, 2.883, 0.19, 0.641, trim)
    return true
  },
} satisfies BuildingDetail
