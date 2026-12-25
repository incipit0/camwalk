import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Long flat-roofed shed between the Old Library and the garden. The 2022
// surface shows a level roof 2.3 to 2.5 m up and the 2023 college map draws a
// plain grey one. No photograph was found, so the boarding and the closed
// doors are estimates and its use is not stated.
const boards = 'matte:#5a5148',
  batten = 'matte:#4b433b',
  roof = 'metal:#7a7d7e'
const top = 2.3

const model: BuildingDetail = {
  id: 'w138996834',
  name: 'Selwyn College Library Shed',
  partOf: 'w112682557',
  view: [-778, 270.8, -788, 273.4, 1.4],
  wall: boards,
  roof,
  eaves: top,
  mass(k: Kit, site) {
    const level = foundationLevel(site)
    const p = site.points
    p.forEach((a, i) => {
      const b = p[(i + 1) % p.length],
        w = length(a, b)
      const base = k.scope === 'building' ? -0.12 : wallProfile(a, b, level, -0.12).base
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
        k.box(0, (0.18 + base) / 2, -0.09, w, 0.18 - base, 0.2, 'stone:#9b968c')
        k.box(0, (0.18 + top) / 2, -0.09, w, top - 0.18, 0.14, boards)
        // Vertical cover strips at 0.3 m, wide enough to read from the path.
        const n = Math.round(w / 0.3)
        for (let j = 1; j < n; j++)
          k.box(w * (j / n - 0.5), (0.18 + top) / 2, -0.012, 0.045, top - 0.2, 0.03, batten)
        k.box(0, top - 0.03, 0.01, w + 0.1, 0.17, 0.1, '#6b6f70')
        if (i === 0) {
          for (const s of [-1, 1]) {
            k.box(s * 0.56, 1.13, 0.01, 1.08, 2.0, 0.05, '#4d463e')
            k.box(s * 0.09, 1.1, 0.045, 0.03, 0.2, 0.03, 'metal:#3a3d3e')
          }
        }
      })
    })
    // Sheet roof with a slight overhang on all four sides.
    const cx = p.reduce((s, v) => s + v[0], 0) / p.length,
      cz = p.reduce((s, v) => s + v[1], 0) / p.length
    k.at(cx, 0, cz, yawOf(p[3], p[0]), () => {
      k.box(0, top + 0.07, 0, 20.5, 0.06, 5.25, roof)
      for (let u = -10; u <= 10; u += 1) k.box(u, top + 0.11, 0, 0.05, 0.035, 5.25, '#6b6f70')
    })
    return true
  },
}
export default model
