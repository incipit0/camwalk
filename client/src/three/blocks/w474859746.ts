import type { Vec2 } from '../../geo'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Gresham Court, 85 student rooms of Hughes Hall by R H Partnership, finished in September 2016. The row in
// regional/streets/w3128570.ts draws its walls, windows and roofs. This file adds the grey zinc caps on
// the ridges. A photograph on the practice's site shows their form, and the Environment Agency 1 m
// height survey of 11 December 2019 has five peaks of 13.6 to 14.2 m where they stand.
// https://rhpartnership.co.uk/
const zinc = 'metal:#8a9094',
  dark = 'metal:#6b7175'
/** On both ridges as the row draws them, from the north corner of the outline. */
const caps: [u: number, v: number, wide: number][] = [
  [12.9, 6, 1.3],
  [23.4, 6, 1.6],
  [13.5, 37.2, 1.3],
  [22.6, 37.2, 1.3],
  [31.2, 37.2, 1.8],
]

export default {
  id: 'w474859746',
  name: 'Gresham Court (Hughes Hall)',
  aliases: ['Gresham Court'],
  view: [936, 575, 939, 563, 6],
  wall: 'brick:#8c5c4a',
  eaves: 12,
  extra(k, site) {
    const p = site.points
    if (p.length !== 16 || !near(p[14], 927.1, 516.1)) return
    const [a, b] = [p[14], p[15]],
      d = Math.hypot(b[0] - a[0], b[1] - a[1])
    const along: Vec2 = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
    for (const [u, v, wide] of caps) {
      const x = a[0] + u * along[0] + v * along[1],
        z = a[1] + u * along[1] - v * along[0]
      k.at(x, 0, z, Math.atan2(-along[1], along[0]), () => {
        k.box(0, 13.1, 0, wide, 2.4, 1.3, zinc)
        for (let i = 0; i < 3; i++) k.box(0, 14.42 + i * 0.16, 0, wide - 0.1, 0.05, 1.2, dark)
        k.box(0, 14.94, 0, wide + 0.35, 0.12, 1.65, zinc)
      })
    }
  },
} satisfies BuildingDetail
