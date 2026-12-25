import type { Vec2 } from '../../geo'
import { sheet, type P3 } from '../regional/placeParts'
import { railings } from '../regional/regentRoad'
import { arch, ellipse, fronted, ribbon, spandrel, wall } from '../regional/regentShopParts'
import {
  band,
  body,
  front,
  gault,
  glass,
  ink,
  leaf,
  paint,
  slate,
  spread,
  stacks,
  stone,
  volume,
  type Floor,
} from '../regional/regentTerraceParts'
import { opening, panel } from './botolphMasonry'
import type { BuildingDetail } from './types'

// Devonshire House, 89 Regent Street, a large townhouse of about 1880 behind area railings.
// Outline: OpenStreetMap. The college at this address: Ofsted report of 22 July 2025,
// https://reports.ofsted.gov.uk/provider/1/2689127
// Heights: Environment Agency 1 m lidar, 11 December 2019.
// Front: cambridge2000.com PA042662, October 2000, Geograph 3764526, 2013, and 6690309,
// 1 September 2020. Name and date: Historic Core Appraisal, Regent Street, 2016.
// Estimated: the sides, the lower wings behind and the depth of the area.
const block: BuildingDetail = {
  id: 'w137151173',
  name: 'Cardiff Sixth Form College, Cambridge',
  aliases: ['Devonshire House'],
  view: [629.6, 446.4, 636, 439.9, 5],
  eaves: 11,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 9) return false
    fronted(k, site, 8, (r, foot, lift) => {
      const eaves = 11,
        w = r[0][0],
        xs = [1.6, 4.1, 7.07, 10, 12.5],
        sides = xs.filter((x) => x !== 7.07),
        base = 0.95
      const sash: Omit<Floor, 'at' | 'sill' | 'head'> = {
        w: 1.1,
        look: 1,
        over: 'arch',
        stone: 'stock:#d6c8ab',
        ledge: paint,
      }
      front(k, r[8], r[0], [foot, eaves], gault, {
        lift,
        floors: [
          { ...sash, at: sides, sill: base + 0.6, head: base + 2.8 },
          { ...sash, at: xs, sill: 5, head: 7 },
          { ...sash, at: xs, sill: 8.3, head: 10.1 },
          { at: sides, w: 1.1, sill: 0.05, head: 0.6, look: [2, 1], ledge: false },
        ],
        trim: () => {
          for (const y of [4.55, 7.75]) band(k, w, y, 0.2, 0.09, stone)
          for (const x of xs) for (const y of [7.02, 10.12]) k.box(x, y + 0.12, 0.03, 0.22, 0.36, 0.07, stone)
          // Deep eaves on paired brackets
          k.box(w / 2, eaves + 0.05, 0.32, w + 0.7, 0.12, 0.7, ink)
          for (let i = 0; i <= 18; i++) k.box((i * w) / 18, eaves - 0.12, 0.22, 0.12, 0.24, 0.44, ink)
          // Arched doorway above six steps
          const o = opening(7.07, 1.35, base, base + 3.1, 0.3),
            curve = arch(o.x, o.head - o.w / 2, o.w, o.w / 2, ellipse, 13)
          panel(k, o.x, (o.sill + o.head) / 2, 0.01, o.w, o.head - o.sill, glass)
          spandrel(k, curve, o.head, 0.02, gault)
          ribbon(k, curve, 0.42, 0.06, 0.12, stone)
          for (const s of [-1, 1])
            k.box(
              o.x + s * (o.w / 2 + 0.2),
              (o.sill + o.head - o.w / 2) / 2,
              0.06,
              0.4,
              o.head - o.w / 2 - o.sill,
              0.12,
              stone
            )
          k.at(0, base, 0.36, 0, () => leaf(k, opening(o.x, 1.25, 0, 2.2, 0.3), '#28407c', false))
          for (let i = 0; i < 6; i++)
            k.box(
              o.x,
              (foot + ((i + 1) * base) / 6) / 2,
              1.55 - i * 0.26,
              1.8,
              ((i + 1) * base) / 6 - foot,
              0.28,
              stone
            )
          k.box(o.x, (foot + base) / 2, 0.12, 1.8, base - foot, 0.3, stone)
          for (const s of [-1, 1])
            k.at(o.x + s * 0.95, 0, 1.65, Math.PI / 2, () => railings(k, 1.6, 0.1, 1.5, 0.2))
          for (const [l, e] of [
            [0.1, 6.1],
            [8.05, w],
          ])
            k.at(l, 0, 1.65, 0, () => railings(k, e - l, 0, 1.25, 0.17))
        },
      })
      // Main house under a hipped slate roof
      const back: [Vec2, Vec2] = [
        [13.51, -8.05],
        [-0.04, -8.6],
      ]
      wall(k, r[0], back[0], [foot, eaves], gault)
      front(k, back[0], back[1], [foot, eaves], gault, {
        floors: [{ at: spread(4, 0, 13.4), w: 1, sill: 8.2, head: 9.9, look: 1, flat: true }],
      })
      wall(k, back[1], r[8], [foot, eaves], gault)
      const out: P3[] = [
          [-0.5, eaves + 0.1, 0.65],
          [w + 0.5, eaves + 0.1, 0.65],
          [14, eaves + 0.1, -8.6],
          [-0.5, eaves + 0.1, -9.1],
        ],
        a: P3 = [4.4, 12.6, -4.1],
        b: P3 = [9.6, 12.6, -4]
      sheet(k, [out[0], out[1], b, a], slate)
      sheet(k, [out[2], out[3], a, b], slate)
      sheet(k, [out[1], out[2], b], slate)
      sheet(k, [out[3], out[0], a], slate)
      stacks(k, gault, [
        [0.8, 4.2, 11, 14, 4],
        [13.2, 4.2, 11, 14, 4],
      ])
      // Lower wings
      const mid: [Vec2, Vec2] = [
        [11.8, -14],
        [2.2, -14],
      ]
      volume(k, {
        ring: [back[1], back[0], mid[0], mid[1], r[6], r[7]],
        low: foot,
        top: 7.3,
        finish: gault,
        skip: [0],
        cap: stone,
        trim: (i, l) => {
          if (i === 2) for (const x of [2, 5, 8]) panel(k, x, 5.3, 0.012, Math.min(1, l), 1.6, glass)
        },
      })
      body(k, {
        plan: [mid[1], mid[0], r[2], r[3]],
        foot,
        roof: [
          [0, 4.6],
          [1, 4.4],
        ],
        side: gault,
        left: foot,
        right: foot,
        rear: [{ at: [2, 4.4], w: 1.1, sill: 1, head: 2.4 }],
      })
    })
    return true
  },
}
export default block
