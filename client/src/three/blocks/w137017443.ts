import type { BuildingDetail } from './types'
import { panel } from '../wallPanel'
import { downpipe, grille, laneFooting, vent, waterTable } from './caiusLane'

// CAI016. The tops of the dormers and the narrow lights below the
// parapet are visible from the bend. Spacing is estimated from the wall.
// https://www.greatercambridgeplanning.org/media/yhmj3edc/trinity-lane.pdf#page=1
export default {
  id: 'w137017443',
  name: 'Gonville & Caius · Trinity Lane at Tree Court',
  view: [8.71, -260.143, 3.508, -257.75, 3.416],
  facade(k, face) {
    const { w, h, z, yaw } = face
    if (Math.cos(yaw) > -0.93 || z < -259 || z > -256) return false
    panel(k, 0, h / 2, 0.024, w + 0.003, h, 'stone:#9e8268')
    const base = laneFooting(k, 'w137017443', face)
    waterTable(k, w, h, base)
    const pitch = w / 5
    for (let i = -2; i <= 2; i++) {
      const x = pitch * i
      downpipe(k, x + 1.534, h, base)
      if (i !== -1) grille(k, x - 0.393, 0.907, 2.872)
      if (i !== 2) vent(k, x + 0.531)
      // Short ashlar dormers with slate cheeks and a finial at the ridge.
      const u = x - 0.247
      k.box(u, h + 0.354, -0.599, 1.19, 1.863, 1.306, 'stone:#b69b76')
      k.tri(
        [u - 0.596, h + 1.26, 0.061],
        [u + 0.596, h + 1.26, 0.061],
        [u, h + 2.217, 0.061],
        'portland:#b29674'
      )
      for (const s of [-1, 1])
        k.box(u + s * 0.33, h + 1.722, -0.639, 1.283, 0.089, 1.583, 'slate:#858481', 0, 0, -s * 1.01)
      k.box(u, h + 0.552, 0.076, 0.681, 1.098, 0.071, 'glass:#4e5053')
      k.box(u, h + 0.398, 0.104, 0.064, 1.31, 0.055, 'stone:#bba686')
      k.cyl(u, h + 2.21, 0.018, 0.05, 0.096, 0.492, 'portland:#b29674', 6)
      k.ball(u, h + 2.481, 0.015, 0.091, 0.124, 0.091, 'portland:#ad8a68')
    }
    downpipe(k, -w / 2 + 0.223, h, base)
    return true
  },
} satisfies BuildingDetail
