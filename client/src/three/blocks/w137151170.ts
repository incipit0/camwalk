import type { Vec2 } from '../../geo'
import { fronted, wall } from '../regional/regentShopParts'
import { band, body, front, gault, ink, stacks, stone, volume } from '../regional/regentTerraceParts'
import type { BuildingDetail } from './types'

// The Prince Regent, 91 Regent Street. The inn was the first building on this side of the
// street, from about the time of the Prince's visit in 1815. A low brick front was added later.
// Outline: OpenStreetMap. Heights: Environment Agency 1 m lidar, 11 December 2019.
// Front: Geograph 3764526, 2013, and 5654713, 2018. History: Historic Core Appraisal, Regent
// Street, 2016. Trading name: pub pages of 2026, https://pubs.cambridge-camra.org.uk/viewnode.php?id=1645
// Estimated: the upper windows, the sides, the back and the colours since the work of 2021.
const low = 'stock:#8c8071',
  round = '#e3ddcc'
const block: BuildingDetail = {
  id: 'w137151170',
  name: 'The Prince Regent',
  view: [634.4, 456.5, 641.2, 449.8, 3],
  eaves: 7.5,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 11) return false
    fronted(k, site, 10, (r, foot, lift) => {
      const w = r[0][0]
      front(k, r[10], r[0], [foot, 3.5], low, {
        lift,
        floors: [
          {
            at: [1.5, 6.8],
            w: 1.7,
            sill: 0.85,
            head: 2.55,
            look: [5, 4],
            frame: round,
            over: 'arch',
            stone: low,
            ledge: stone,
          },
        ],
        doors: [{ x: 4.15, w: 1.25, paint: ink, head: 2.4, deep: 0.5 }],
        trim: () => {
          k.box(w / 2, 3.05, 0.1, w - 0.3, 0.55, 0.16, ink)
          k.sign(w / 2, 3.05, 0.185, 5.2, 0.42, 'THE PRINCE REGENT', ink, '#d9b765')
          band(k, w, 3.5, 0.14, 0.2, stone)
          for (const x of [1.5, 6.8]) {
            k.rod(x, 3.45, 0.1, x, 3.5, 0.5, 0.02, ink, 5)
            k.cyl(x, 3.35, 0.5, 0.06, 0.13, 0.2, 'light:#e9c78a', 6)
          }
          for (const x of [3.2, 5.1]) k.box(x, 1.7, 0.03, 0.55, 0.8, 0.04, ink)
        },
      })
      volume(k, { ring: [r[10], r[0], r[1], r[9]], low: foot, top: 3.5, finish: low, skip: [0, 2], cap: stone })
      // Two storeys behind, with a slate roof along the street
      const [a, b]: Vec2[] = [
        [0.6, -4.7],
        [13.5, -4.1],
      ]
      const c: Vec2 = [13, -12.6],
        d: Vec2 = [-0.55, -12.9],
        eaves = 7.5
      front(k, a, b, [foot, eaves], gault, {
        lift,
        floors: [
          { at: [1.8, 5, 8.2, 11.2], w: 1.05, sill: 4.6, head: 6.5, look: 3, over: 'splay' },
          { at: [10.6], w: 1.4, sill: 0.9, head: 2.6, look: [4, 3], over: 'splay' },
        ],
        trim: (l) => band(k, l, eaves, 0.14, 0.26, ink),
      })
      body(k, {
        plan: [a, b, c, d],
        foot,
        roof: [
          [-0.03, eaves],
          [0.5, 9.4],
          [1, 7.4],
        ],
        side: gault,
        left: foot,
        right: foot,
        rear: [{ at: [2, 5.4, 9, 12], w: 1.05, sill: 4.5, head: 6.2, look: 2 }],
      })
      stacks(k, gault, [
        [1.1, 9, 8.4, 11.4, 4],
        [12.8, 8.6, 8.4, 11.2, 3],
      ])
      volume(k, {
        ring: [d, c, r[3], r[4], r[5], r[6], r[7], r[8]],
        low: foot,
        top: 3.7,
        finish: gault,
        skip: [0],
        cap: stone,
        trim: (i, l) => {
          if (l > 4) k.box(l / 2, 1.05, 0.02, 1, 2.1, 0.06, ink)
        },
      })
      wall(k, [r[1][0], -4.35], [r[1][0] + 0.02, -4.4], [foot, 3], gault)
    })
    return true
  },
}
export default block
