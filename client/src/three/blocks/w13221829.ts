import type { Vec2 } from '../../geo'
import { pitched } from '../regional/placeParts'
import { fronted } from '../regional/regentShopParts'
import { band, dormer, front, paint, slate, spread, type Floor } from '../regional/regentTerraceParts'
import type { BuildingDetail } from './types'

// Singer Building, student rooms of Downing College near Lensfield Road, 1999 to 2000, by
// Bland, Brown and Cole. Two storeys of orange brick with stone lintels under slate hips.
// Outline: OpenStreetMap. Heights: Environment Agency 1 m lidar, 11 December 2019.
// Garden side: cambridge2000.com P8152068, August 2000.
// Estimated: the number of windows on each wall, the doors and the other dormers.
const brick = 'brick:#d79a76',
  lintel = 'portland:#d9d0bd'
const block: BuildingDetail = {
  id: 'w13221829',
  name: 'Singer Building',
  view: [627.5, 521.5, 618, 527, 4],
  eaves: 6.1,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 12) return false
    fronted(k, site, 3, (r, foot, lift) => {
      const eaves = 6,
        entries: Record<number, number> = { 4: 4, 3: 11.2, 9: 1, 0: 6.5 }
      r.forEach((p, i) => {
        const q = r[(i + 1) % r.length],
          l = Math.hypot(q[0] - p[0], q[1] - p[1])
        const n = Math.round((l - 1) / 3.1),
          all = n > 0 ? spread(n, 0.4, l - 0.4) : [],
          door = l > 4 ? entries[i] : undefined
        const rows: Floor[] = [
          {
            at: door === undefined ? all : all.filter((x) => Math.abs(x - door) > 1.7),
            w: 1.75,
            sill: 0.95,
            head: 2.5,
            look: [2, 2],
            over: 'flat',
            stone: lintel,
            thin: true,
          },
          { at: all, w: 1.75, sill: 3.75, head: 5.2, look: [2, 2], over: 'flat', stone: lintel, thin: true },
        ]
        front(k, p, q, [foot, eaves], brick, {
          lift,
          floors: rows,
          doors: door === undefined ? [] : [{ x: door, w: 1.1, paint: '#2f4a5e', head: 2.3 }],
          trim: () => {
            band(k, l, eaves - 0.06, 0.16, 0.3, paint)
            if (l > 1) band(k, l, 0.35, 0.1, 0.03, 'brick:#b77e60')
          },
        })
      })
      k.at(12.05, 0, -7.4, 0, () =>
        pitched(k, {
          w: 12.05,
          d: 7.4,
          eaves,
          ridge: 9.3,
          hips: [7, 7],
          finish: slate,
          wall: brick,
          over: 0.45,
          trim: paint,
        })
      )
      k.at(18.7, 0, -6.85, Math.PI / 2, () =>
        pitched(k, {
          w: 21.5,
          d: 3.75,
          eaves,
          ridge: 7.6,
          hips: [3.6, 3.6],
          finish: slate,
          wall: brick,
          over: 0.45,
          trim: paint,
        })
      )
      for (const x of [4.2, 10.6])
        dormer(k, [x, 6.6, -1.1], [2.4, 1.35, 2.6], { look: [4, 2], cheek: paint, cap: 'gable' })
      // White balcony in the inner corner
      const c: Vec2 = r[4]
      k.box(c[0] - 1, 3.2, c[1] + 0.95, 2, 0.16, 1.9, paint)
      for (let i = 0; i <= 8; i++) k.box(c[0] - 1.95 + i * 0.24, 3.75, c[1] + 1.86, 0.05, 1, 0.04, paint)
      for (let i = 0; i <= 7; i++) k.box(c[0] - 1.96, 3.75, c[1] + 0.05 + i * 0.25, 0.04, 1, 0.05, paint)
      k.box(c[0] - 1, 4.27, c[1] + 1.86, 2, 0.06, 0.08, paint)
      k.box(c[0] - 1.96, 4.27, c[1] + 0.95, 0.08, 0.06, 1.9, paint)
      for (const y of [1.55, 4.7]) k.box(c[0] - 1.92, y, c[1] + 1.82, 0.12, 3.1, 0.12, paint)
    })
    return true
  },
}
export default block
