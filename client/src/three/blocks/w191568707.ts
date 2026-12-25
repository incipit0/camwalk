import type { Vec2 } from '../../geo'
import { sheet } from '../regional/placeParts'
import { fronted, wall } from '../regional/regentShopParts'
import { ash, band, dormer, front, ink, leaf, spread, volume, zinc } from '../regional/regentTerraceParts'
import { opening, panel } from './botolphMasonry'
import type { BuildingDetail } from './types'

// Cambridge Tap, 32 St Andrew's Street: a pub since December 2021 in a former building
// society office. A pale rusticated ground floor, brick above and a grey metal mansard.
// Outline: OpenStreetMap. Heights: Environment Agency 1 m lidar, 11 December 2019.
// Front: Geograph 6768249, 2021. Trading name: brewery page taking
// bookings for November 2026, https://www.mcmullens.co.uk/local-pub/cambridge-tap/
// Estimated: the number and size of the windows, both dormers and the side to the north.
const stone = 'portland:#ddd3c0',
  brick = 'brick:#c9b196',
  pane = '#33373a'
const block: BuildingDetail = {
  id: 'w191568707',
  name: 'Cambridge Tap',
  view: [416.5, 52.5, 408.5, 60.5, 4.5],
  eaves: 6.9,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 6) return false
    fronted(k, site, 3, (r, foot, lift) => {
      const eaves = 6.8,
        cut = 1.7,
        w = r[4][0],
        [a, b]: Vec2[] = [
          [w - cut, 0],
          [w + 0.01, -cut],
        ]
      const range = (p: Vec2, q: Vec2, n: number, door?: number) => {
        const l = Math.hypot(q[0] - p[0], q[1] - p[1])
        front(k, p, q, [foot, 3.7], stone, {
          lift,
          floors: [
            {
              at: spread(n, 0, l).filter((x) => x !== door),
              w: l / n - 0.75,
              sill: 0.75,
              head: 2.9,
              look: [2, 2],
              frame: pane,
              ledge: stone,
              deep: 0.25,
            },
          ],
          doors: door === undefined ? [] : [{ x: door, w: 1.1, paint: ink, head: 2.9, deep: 0.5 }],
          trim: () => {
            for (const y of [0.6, 1.1, 1.6, 2.1, 2.6, 3.1])
              for (let i = 0; i <= n; i++)
                panel(k, Math.min(l - 0.35, Math.max(0.35, (i * l) / n)), y, 0.006, 0.68, 0.035, '#b0a592')
            band(k, l, 3.42, 0.44, 0.06, '#2d3b3a', 0.3)
          },
        })
        front(k, p, q, [3.7, eaves], brick, {
          floors: [
            {
              at: spread(Math.round(l / 1.6), 0.2, l - 0.2),
              w: 0.75,
              sill: 4.3,
              head: 6.1,
              look: [1, 2],
              frame: pane,
              ledge: stone,
            },
          ],
          trim: () => {
            band(k, l, 3.78, 0.2, 0.16, stone)
            band(k, l, eaves - 0.05, 0.24, 0.24, stone)
          },
        })
      }
      range(r[3], a, 3)
      range(b, r[5], 4)
      // Glazed corner with the main door
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
        mouth = opening(l / 2, 1.7, foot, 3, 0.4)
      wall(k, a, b, [foot, 3.7], stone, { holes: [mouth], lining: stone, trim: () => leaf(k, mouth, ink) })
      front(k, a, b, [3.7, eaves], brick, {
        floors: [{ at: [l / 2], w: 1.5, sill: 4.2, head: 6.2, look: [2, 2], frame: pane, ledge: stone }],
        trim: () => band(k, l, eaves - 0.05, 0.24, 0.24, stone),
      })
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.PI / 4, () =>
        k.sign(0, 3.42, 0.08, 1.9, 0.34, 'CAMBRIDGE TAP', '#2d3b3a', '#e8dfc8')
      )
      k.box(1.6, 5.1, 0.55, 0.05, 0.9, 0.8, ink)
      wall(k, r[2], r[3], [3, eaves], brick)
      wall(k, r[5], r[0], [foot, eaves], brick)
      wall(k, r[0], r[1], [foot, eaves], brick)
      wall(k, r[1], r[2], [foot, eaves], brick)
      // Mansard over the L of the plan, cut back at the corner
      const metal = 'metal:#6d7377'
      const crown: Vec2[] = [
          [0.6, -1.2],
          [w - 2.1, -1.2],
          [w - 1.2, -2.1],
          [w - 1.2, -13.2],
          [6, -13.2],
          [6, -6],
          [0.6, -6],
        ],
        ring: Vec2[] = [r[3], a, b, r[5], r[0], r[1], r[2]]
      ring.forEach((p, i) => {
        const j = (i + 1) % ring.length
        sheet(
          k,
          [
            [p[0], eaves, p[1]],
            [ring[j][0], eaves, ring[j][1]],
            [crown[j][0], 9.4, crown[j][1]],
            [crown[i][0], 9.4, crown[i][1]],
          ],
          metal
        )
      })
      volume(k, { ring: crown, low: 9.35, top: 9.65, finish: metal, cap: ash })
      for (const x of [2.4, 5.8])
        dormer(k, [x, 7.2, -0.25], [1.4, 1.5, 1.4], { look: [2, 2], cheek: zinc, frame: pane })
      k.at(w, 0, 0, Math.PI / 2, () => {
        for (const x of [4.2, 8, 11.6])
          dormer(k, [x, 7.2, -0.25], [1.4, 1.5, 1.4], { look: [2, 2], cheek: zinc, frame: pane })
      })
    })
    return true
  },
}
export default block
