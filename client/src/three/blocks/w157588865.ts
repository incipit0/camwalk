import { windowBay, dormer } from './cathsWindows'
import type { BuildingDetail } from './types'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'

// CATHS015. The three-sided bay stops one floor short of the roof.
// Main Court, facing north https://d3sux4fmh2nu8u.cloudfront.net/Pictures/2000x2000fit/6/6/8/1866668_03maincourt_stcatharinescollege_cambridge_970487.jpg
const limestone = 'portland:#e1c494',
  coping = 'portland:#f4dfb9'
const brick = 'brick:#da9d84',
  shade = 'portland:#a59073'
const sides = [-1, 1]
function pointed(k: Kit, x: number, y: number, w: number, rise: number, r: number) {
  for (const s of sides) {
    let u = x + s * w * 0.5,
      v = y
    for (let i = 1; i <= 8; i++) {
      const t = i / 8,
        a = x + s * w * 0.5 * (1 - t * t),
        b = y + rise * t
      k.rod(u, v, 0.145, a, b, 0.145, r, limestone, 8)
      u = a
      v = b
    }
  }
}
function oriel(k: Kit, w: number, n: number) {
  k.box(0, 4.49, -0.094, w + 0.017, 9, 0.197, brick)
  for (const [y, h, d] of [
    [0.93, 0.149, 0.19],
    [1.52, 0.217, 0.32],
    [2.474, 0.159, 0.37],
    [8.726, 0.13, 0.277],
    [8.869, 0.099, 0.333],
  ])
    k.box(0, y, 0.027, w + 0.073, h, d, limestone)
  const width = w - 0.368,
    bay = width / n
  for (const s of sides) {
    k.box(s * (w / 2 - 0.068), 4.68, 0.097, 0.169, 9.37, 0.209, limestone)
    k.box(s * (w / 2 - 0.074), 4.434, 0.156, 0.124, 5.907, 0.265, coping)
    k.box(s * (w / 2 - 0.074), 0.489, 0.135, 0.215, 0.98, 0.318, shade)
  }
  for (let i = 0; i < n; i++) {
    const x = bay * (i + 0.5 - n / 2)
    k.box(x, 5.164, 0.042, bay - 0.015, 5.22, 0.067, 'leaded:#493f3a')
    pointed(k, x, 7.01, bay - 0.087, 0.62, 0.047)
    for (const s of sides) pointed(k, x + s * bay * 0.224, 6.94, bay * 0.47, 0.332, 0.025)
    if (i > 0) k.box(x - bay / 2, 5.039, 0.12, 0.108, 5.043, 0.153, limestone)
  }
  for (const y of [4.188, 5.694]) k.box(0, y, 0.101, width, 0.117, 0.159, limestone)
  k.box(0, 7.177, 0.039, width, 1.433, 0.077, 'leaded:#493f3a')
  pointed(k, 0, 6.97, width, 1.43, 0.078)
  for (let i = 0; i <= n; i++) {
    const x = (i / n - 0.5) * (w - 0.421)
    k.box(x, 9.168, 0.025, 0.343, 0.516, 0.277, brick)
    k.box(x, 9.458, 0.024, 0.385, 0.095, 0.318, coping)
    for (const s of sides) k.box(x + s * 0.139, 9.134, 0.17, 0.054, 0.56, 0.064, limestone)
  }
}
export default {
  id: 'w157588865',
  name: 'St Catharine’s Main Court',
  view: [-51, 117, -55.84, 103.52, 6.38],
  wall: 'brick:#e6b198',
  roof: 'slate:#bd8365',
  // Retain the ground projection in Rapier. The mapped returns are
  // drawn at their real heights below, including the crenellations.
  shell: (b) => ({ ...b, points: b.points.filter(([x, z]) => !(z > 103 && x > -58 && x < -54)) }),
  facade(_k, { x, z, yaw }) {
    // The west four bays are the separately mapped Sherlock Library.
    return z > 100 && x >= -73.15 && Math.cos(yaw) > 0.81
  },
  extra(k, b) {
    // The upper sash is on the roof line, not the centre of the longer
    // joined elevation. The projection is only on the lower two floors.
    const a = b.points[5],
      v = b.points[1]
    k.at((a[0] + v[0]) / 2, 0, (a[1] + v[1]) / 2, yawOf(a, v), () => {
      const w = length(a, v)
      k.box(0, 12.548, -0.175, w, 1.081, 0.369, 'brick:#e6b198')
      k.box(0, 12.85, 0.11, w + 0.046, 0.294, 0.651, limestone)
      k.box(0, 13.052, 0.116, w + 0.057, 0.119, 0.796, 'metal:#857c6c')
      for (let i = 0; i < 14; i++) k.box(w * ((i + 0.5) / 14 - 0.5), 12.679, 0.175, 0.148, 0.204, 0.365, coping)
      windowBay(k, 2, 9.75, 12.25, true)
      dormer(k, 0, 13.1, false)
    })
    const points = b.points.filter(([x, z]) => x >= -58.6 && x < -54 && z > 101)
    for (let i = 1; i < points.length; i++) {
      const a = points[i],
        v = points[i - 1]
      const w = length(a, v)
      k.at((a[0] + v[0]) / 2, 0, (a[1] + v[1]) / 2, yawOf(a, v), () => oriel(k, w, w > 2 ? 3 : 2))
    }
  },
} satisfies BuildingDetail
