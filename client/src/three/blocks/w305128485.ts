import type { Kit } from '../kit'
import { casements, face, masonry, stone } from '../regional/barnabasChurch'
import { houseDoor, pitched, threshold } from '../regional/placeParts'
import { length, yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// The former school behind St Barnabas Church, one long room under a slate roof.
// Heights: Environment Agency 1 m lidar. No photograph shows its walls, so the
// seven bays, brick arches, gable windows, doors and ridge vents are estimated.
const brick = 'stock:#d3c8b2',
  slate = 'slate:#adb1b6',
  red = 'brick:#c98d76'
const eaves = 4.6,
  ridge = 7.1

function bay(k: Kit, x: number) {
  casements(k, x, 1.35, 1.2, 2, 2, 4, { head: '' })
  // A flat arch of red brick stands on end over each window.
  k.box(x, 3.47, 0.012, 1.62, 0.24, 0.04, red)
}

const model: BuildingDetail = {
  id: 'w305128485',
  name: 'St Barnabas Old School',
  partOf: 'w134923858',
  view: [1399.4, 514.4, 1387.1, 510.65, 3],
  wall: brick,
  roof: slate,
  eaves,
  mass(k, site) {
    const p = site.points
    if (p.length !== 4) return false
    for (const [i, a] of p.entries()) {
      const b = p[(i + 1) % 4]
      face(k, a, b, (w) => {
        masonry(
          k,
          [
            [0, -0.4],
            [w, -0.4],
            [w, eaves],
            [0, eaves],
          ],
          [],
          brick
        )
        // The plinth stops at each side of the door.
        const plinth = i
          ? [[-0.05, w + 0.05]]
          : [
              [-0.05, 5.5 - 0.53],
              [5.5 + 0.53, w + 0.05],
            ]
        for (const [l, r] of plinth) k.box((l + r) / 2, 0.1, 0.03, r - l, 0.9, 0.08, 'stock:#aaa396')
        if (i % 2) for (let j = 0; j < 7; j++) bay(k, ((j + 0.5) * w) / 7)
        else {
          casements(k, i ? w / 2 : 2.7, 1.35, i ? 1.6 : 2.4, 2.2, i ? 2 : 3, 4)
          if (!i) {
            const y = threshold(
              k,
              site,
              { a, b, w, h: eaves, x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, yaw: yawOf(a, b) },
              5.5 - w / 2
            )
            houseDoor(k, 5.5, y, '#4d5b52')
            k.box(5.5, y + 2.25, 0.012, 1.4, 0.26, 0.045, stone)
          }
          k.box(w / 2, eaves, 0.012, w, 0.16, 0.045, stone)
          k.box(w / 2, 5.5, 0.02, 0.6, 0.6, 0.05, stone)
          k.box(w / 2, 5.5, 0.05, 0.36, 0.36, 0.02, '#2c2e30')
        }
      })
    }
    const [x, z] = [0, 1].map((n) => p.reduce((sum, q) => sum + q[n], 0) / 4)
    k.at(x, 0, z, yawOf(p[3], p[0]), () => {
      pitched(k, {
        w: length(p[3], p[0]) / 2,
        d: length(p[0], p[1]) / 2,
        eaves,
        ridge,
        finish: slate,
        wall: brick,
        over: 0.25,
      })
      for (const u of [-6.5, 6.5]) {
        k.box(u, ridge + 0.25, 0, 0.6, 0.7, 0.6, '#d9d5c9')
        for (const s of [-1, 1]) k.box(u, ridge + 0.32, s * 0.31, 0.44, 0.34, 0.02, '#55585a')
        k.at(u, ridge + 0.75, 0, Math.PI / 4, () => k.cyl(0, 0, 0, 0.03, 0.55, 0.34, 'metal:#8b8f98', 4))
      }
    })
    return true
  },
}
export default model
