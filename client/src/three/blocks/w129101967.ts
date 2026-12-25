import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { onSide } from '../regional/judgeParts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// The school at 1 and 2 St Paul's Road, a pair of large gault houses with a hall and classrooms behind.
// The row in regional/streets/w4066407.ts draws the walls, windows and roofs. This file adds the timbers
// and finials seen in photographs of April and May 2020 on the pages of Capturing Cambridge for numbers
// 1 and 2, and the pierced wall in front. The school's contact page gives this address and the
// Independent Schools Inspectorate lists an inspection in 2026. Depths and wall heights are estimates.
// https://www.sanctonwood.co.uk/contact/
const timber = '#2b2724',
  terracotta = '#7a4a3a',
  gault = 'gault:#8b8069'

/** Short piers and a broad coping on the low walls of the row, in lengths which follow the ground. */
function pierced(k: Kit, a: Vec2, b: Vec2) {
  terrain(k, () =>
    onSide(k, a, b, (w) => {
      const n = Math.round(w / 0.75),
        bay = w / n
      for (let i = 0; i < n; i++) {
        const x = (i + 0.5) * bay
        k.box(x, 0.65, 0, bay * 0.5, 0.26, 0.2, gault)
        k.box(x, 0.84, 0, bay, 0.13, 0.32, 'stone:#a39a88')
      }
    })
  )
}

export default {
  id: 'w129101967',
  name: 'Sancton Wood School',
  aliases: ['Sancton Wood Prep School', "1 and 2 St Paul's Road"],
  view: [873, 660, 866, 648, 5],
  wall: gault,
  eaves: 8.6,
  extra(k, site) {
    const p = site.points
    if (p.length !== 42 || !near(p[9], 859.7, 652.9)) return
    // Along the footway, 4 m in front of the main wall, with ways in at the steps and the garden.
    const [a, b] = [p[9], p[10]],
      d = Math.hypot(b[0] - a[0], b[1] - a[1])
    const [x, z] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
    const front = (u: number): Vec2 => [a[0] + u * x - 4 * z, a[1] + u * z + 4 * x]
    for (const [from, to] of [
      [-7.3, 4.2],
      [5.2, 11.3],
      [13.7, 19.2],
    ])
      pierced(k, front(from), front(to))
    onSide(k, a, b, (w) => {
      // Spikes on the corner turret, the big gable and the two small ones.
      for (const [x, y, v] of [
        [17.1, 13.1, 0.9],
        [-1.2, 11.9, -1.35],
        [0.44 * w, 11.35, -0.1],
        [0.68 * w, 11.05, -0.1],
      ]) {
        k.cyl(x, y + 0.45, -v, 0.015, 0.06, 0.9, terracotta, 6)
        k.ball(x, y + 0.3, -v, 0.1, 0.1, 0.1, terracotta)
      }
      // Open timbers in the small gables.
      for (const [x, half, rise] of [
        [0.44 * w, 1.5, 2.7],
        [0.68 * w, 1.3, 2.4],
      ]) {
        const y = 8.65 + rise * 0.52,
          reach = half * 0.46
        k.box(x, y, 0.2, 2 * reach, 0.13, 0.1, timber)
        k.box(x, y + rise * 0.22, 0.2, 0.12, rise * 0.42, 0.1, timber)
      }
    })
  },
} satisfies BuildingDetail
