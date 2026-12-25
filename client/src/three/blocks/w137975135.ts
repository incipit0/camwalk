import type { Vec2 } from '../../geo'
import { climber, kitchenBrick, slattedGate, zinc } from '../regional/magdaleneKitchens'
import { footing, frame, plate, rect, slab, wall } from '../regional/magdaleneRiver'
import type { BuildingDetail } from './types'

// Low service range in front of the kitchens, 2013–14. One flat metal roof
// also covers the narrow yard as far as the kitchen wall behind.
// https://commons.wikimedia.org/wiki/File:1125500_I_MAGDALENE_COLLEGE,_THE_BUILDINGS_SURROUNDING_FIRST_COURT_Cambridge_20250614_0002.jpg
// https://www.geograph.org.uk/photo/7806593
// The roof height agrees with the 2022 lidar surface within 0.2 m.
export default {
  id: 'w137975135',
  name: 'River Court service range, Magdalene College',
  partOf: 'w137975134',
  view: [-61.5, -685.5, -59.4, -692.9, 1.6],
  wall: kitchenBrick,
  roof: zinc,
  eaves: 2.9,
  mass(k, site) {
    const f = frame(site.points[3], site.points[0])
    const p = site.points.map(f.local)
    // The kitchen wall in this frame, a little under two metres behind.
    const [north, south] = [
      [-62.1, -700.5],
      [-50.7, -691.2],
    ].map((q) => f.local(q as Vec2))
    const across = (x: number) => north[1] + ((x - north[0]) * (south[1] - north[1])) / (south[0] - north[0])
    k.at(f.x, 0, f.z, f.yaw, () => {
      p.forEach((a, i) => {
        const b = p[(i + 1) % p.length]
        wall(k, a, b, (w) => {
          const base = footing(k, site, f, a, b)
          plate(k, rect(-w / 2, base, w / 2, 2.62), [], kitchenBrick)
          if (i !== 3) return
          climber(k, 0.3 - w / 2, 5 - w / 2, 2.5)
          climber(k, 6 - w / 2, w / 2 - 0.5, 2.25)
        })
      })
      const l = -6.25,
        r = 6.3
      slab(
        k,
        [
          [l, 0.42],
          [r - 0.5, 0.42],
          [r, 0.05],
          [r, across(r) + 0.03],
          [l, across(l) + 0.03],
        ],
        () => 2.92,
        0.3,
        zinc
      )
      wall(k, p[2], [p[2][0], across(p[2][0])], (w) =>
        k.at(0, footing(k, site, f, p[2], p[2]) + 0.1, 0, 0, () => slattedGate(k, w, 2.4))
      )
    })
    return true
  },
} satisfies BuildingDetail
