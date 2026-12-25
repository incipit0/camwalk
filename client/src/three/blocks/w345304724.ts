import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { like } from '../regional/unionRoadParts'
import {
  band,
  chimney,
  deck,
  downpipe,
  face,
  flush,
  fronted,
  hipped,
  leaf,
  sash,
  slates,
  wall,
  white,
} from '../regional/trumpingtonRowParts'
import { opening, panel } from './botolphMasonry'
import type { BuildingDetail } from './types'

// Wanstead House, 2 Hills Road, on the corner of Union Road. Grade II, 1825, with parts of the older
// house of that name in Essex: New Town and Glisson Road appraisal, Cambridge City Council, 2012.
// Seen: the front and the flank in Union Road, geograph.org.uk/photo/4303103 (29 October 2014),
// 7061643 (5 June 2021) and 7646243 (3 March 2023).
// Measured: roofs of the front and the rooms behind it from the Environment Agency 1 m height survey
// flown on 11 December 2019. Estimated: the sides away from the street. Offices, tenant unnamed.
const brick = like('gault:#8f8063'),
  stone = '#e9e5da',
  black = '#1d1f20'
const pots = ['#a8674e', '#a8674e', '#a8674e']
const eaves = 8.35,
  foot = -0.5

function doorcase(k: Kit, x: number) {
  for (const s of [-1, 1]) {
    k.box(x + s * 0.95, 1.6, 0.1, 0.42, 3.2, 0.2, stone)
    k.box(x + s * 0.95, 3.05, 0.17, 0.5, 0.42, 0.3, stone)
  }
  k.box(x, 3.02, 0.08, 1.5, 0.5, 0.16, stone)
  k.box(x, 3.42, 0.2, 2.5, 0.2, 0.4, stone)
  k.box(x, 3.58, 0.28, 2.75, 0.14, 0.56, stone)
  for (let i = 0; i < 9; i++) k.box(x - 1.12 + i * 0.28, 3.29, 0.24, 0.12, 0.1, 0.14, stone)
  panel(k, x, 2.55, 0.02, 1.06, 0.42, 'glass:#3a4654')
  leaf(k, x, 0.12, 0.05, 1.02, 2.2, black)
  k.box(x, 0.04, 0.4, 1.7, 0.16, 0.8, stone)
}

const model: BuildingDetail = {
  id: 'w345304724',
  name: 'Wanstead House',
  aliases: ['2 Hills Road'],
  view: [738.5, 640, 727.4, 646, 4.2],
  wall: brick,
  roof: slates,
  eaves,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 10) return false
    fronted(k, site, 3, (ring) => {
      const w = ring[4][0]
      const xs = [2.55, w / 2, w - 2.55]
      face(k, [0, 0], [w, 0], () => {
        const low = [xs[0], xs[2]].map((x) => opening(x, 1.25, 0.75, 3.35, 0.12))
        const high = xs.map((x) => opening(x, 1.25, 5.35, 7.45, 0.12))
        wall(k, [0, w], [foot, eaves], brick, [...low, ...high], white)
        for (const o of [...low, ...high]) {
          sash(k, o, { across: 3, up: 2, sill: stone })
          const h = o.head - o.sill
          for (const s of [-1, 1]) k.box(o.x + s * 0.73, o.sill + h / 2, 0.03, 0.2, h + 0.4, 0.06, white)
          k.box(o.x, o.head + 0.1, 0.035, 1.66, 0.2, 0.07, white)
        }
        doorcase(k, w / 2)
        for (const x of [0.12, w - 0.12]) downpipe(k, x, [0, eaves - 0.2])
      })
      // Flank along Union Road, with a stack carried on stepped bricks
      face(k, [0, -13], [0, 0], (d) => {
        const holes = [opening(3.4, 1, 4.9, 6.9, 0.12), opening(3.6, 0.7, 1.1, 2.5, 0.12)]
        wall(k, [0, d], [foot, eaves], brick, holes, white)
        for (const o of holes) sash(k, o, { across: 2, up: 2, sill: stone })
        k.box(6.6, 7.4, 0.2, 1.7, 6, 0.4, brick)
        for (let i = 0; i < 4; i++)
          k.box(6.6, 4.2 - i * 0.24, 0.16 - i * 0.04, 1.6 - i * 0.24, 0.24, 0.32 - i * 0.08, brick)
        downpipe(k, 9.2, [0, eaves - 0.2])
      })
      face(k, [w, 0], [w, -8], (d) => {
        wall(k, [0, d], [foot, eaves], brick)
        for (const [x, y] of [
          [2.4, 1],
          [5.6, 1],
          [2.4, 5.2],
          [5.6, 5.2],
        ])
          flush(k, x, y, 1.05, 2, 3)
      })
      // Dentil cornice, then the roof
      const o = 0.42
      const at: [Vec2, Vec2, Vec2, Vec2] = [
        [w + o, o],
        [w + o, -8 - o],
        [-o, -8 - o],
        [-o, o],
      ]
      for (const [p, q] of [
        [
          [-o, o],
          [w + o, o],
        ],
        [
          [w + o, o],
          [w + o, -8],
        ],
        [
          [-o, -8],
          [-o, o],
        ],
      ] as [Vec2, Vec2][])
        face(k, p, q, (l) => {
          band(k, [0, l], [eaves - 0.12, eaves + 0.16], 0.02, white, o)
          for (let i = 0; i < Math.floor(l / 0.55); i++)
            k.box(0.3 + i * 0.55, eaves - 0.2, 0.06 - o, 0.2, 0.18, 0.24, white)
        })
      hipped(
        k,
        [at[0], at[1], at[2], at[3]],
        [
          [w - 3.6, -4],
          [3.6, -4],
        ],
        [eaves + 0.16, 10.8],
        slates
      )

      // Rooms behind: a tall block at the far side, a lower one along Union Road, then a scullery
      const rear = (l: number, r: number, b: number, f: number, top: number, windows: [number, number][]) => {
        face(k, [r, -b], [l, -b], (d) => {
          wall(k, [0, d], [foot, top], brick)
          for (const [t, y] of windows) flush(k, t * d, y, 1, 1.7, 2)
          k.box(d / 2, top + 0.04, -0.1, d + 0.1, 0.12, 0.34, stone)
        })
        for (const [p, q] of [
          [
            [r, -f],
            [r, -b],
          ],
          [
            [l, -b],
            [l, -f],
          ],
        ] as [Vec2, Vec2][])
          face(k, p, q, (d) => {
            wall(k, [0, d], [foot, top], brick)
            if (d > 3) flush(k, d / 2, 1.2, 0.95, 1.7, 2)
            k.box(d / 2, top + 0.04, -0.1, d, 0.12, 0.34, stone)
          })
        deck(
          k,
          [
            [l, -f],
            [l, -b],
            [r, -b],
            [r, -f],
          ],
          top,
          'matte:#5d6063'
        )
      }
      rear(8.4, 17.1, 14.4, 8, 10.9, [
        [0.25, 1],
        [0.7, 1],
        [0.25, 5],
        [0.7, 5],
        [0.7, 8.2],
      ])
      face(k, [13.3, -8], [17.1, -8], (d) => wall(k, [0, d], [foot, 10.9], brick))
      face(k, [8.4, -8], [13.3, -8], (d) => wall(k, [0, d], [eaves, 10.9], brick))
      rear(0, 8.4, 13, 8, 9.2, [
        [0.3, 1.2],
        [0.7, 5.2],
      ])
      rear(1.1, 10.3, 19.5, 13, 5.6, [
        [0.3, 1.2],
        [0.7, 1.2],
      ])
      chimney(k, [1.1, -6.4], [0.8, 1.7], [eaves, 12.6], brick, pots)
      chimney(k, [w - 1.1, -7], [0.8, 1.7], [eaves, 12.4], brick, pots)
    })
    return true
  },
}
export default model
