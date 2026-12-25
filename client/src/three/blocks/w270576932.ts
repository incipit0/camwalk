import type { Vec2 } from '../../geo'
import { fronted, hipped } from '../regional/trumpingtonRowParts'
import { dark, even, like, part, ranks } from '../regional/unionRoadParts'
import { panel } from './botolphMasonry'
import type { BuildingDetail } from './types'

// Two-storey building of the Stephen Perse Senior School on the corner of Bentinck Street, in the
// brick of the block beside it. The lower windows on Bentinck Street have white folding grilles.
// Seen: https://www.geograph.org.uk/photo/6524205 of 2 July 2020.
// Measured: eaves and ridge from the Environment Agency 1 m height survey flown on 11 December 2019.
// Estimated: the front on Union Road and the back.
const brick = like('brick:#80503f')
const rows: Vec2[] = [
  [1, 2.7],
  [4.3, 6],
]
const look = { across: 3, bars: [0.7], frame: dark, glass: 'glass:#45525b' }

const model: BuildingDetail = {
  id: 'w270576932',
  name: 'Stephen Perse Senior School, Bentinck Street corner',
  partOf: 'w172029694',
  view: [609, 725, 601, 730.5, 4.5],
  wall: brick,
  roof: 'slate:#6d7075',
  eaves: 6.9,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 4) return false
    fronted(k, site, 2, (ring) => {
      const w = ring[3][0],
        deep = -(ring[0][1] + ring[1][1]) / 2
      const face =
        (n: number, grille = false) =>
        (long: number) => {
          const xs = even(0.5, long - 0.5, n)
          return {
            holes: ranks(xs, 2.1, rows, 0.2),
            look,
            more() {
              for (let i = 0; i <= n; i++) k.box(0.5 + (i * (long - 1)) / n, 3.2, 0.1, 0.5, 7.2, 0.22, brick)
              if (!grille) return
              for (const x of xs)
                for (let i = 0; i < 9; i++) panel(k, x - 0.9 + i * 0.225, 1.85, -0.12, 0.035, 1.6, '#e8e7e0')
              for (const x of xs) for (const y of [1.3, 1.85, 2.4]) panel(k, x, y, -0.118, 2, 0.035, '#e8e7e0')
            },
          }
        }
      part(k, {
        at: [0, w, 0, deep],
        top: 6.9,
        wall: brick,
        roof: false,
        front: face(4),
        left: face(3, true),
        right: face(3),
        back: face(4),
      })
      const o = 0.5
      hipped(
        k,
        [
          [-o, -deep - o],
          [-o, o],
          [w + o, o],
          [w + o, -deep - o],
        ],
        [
          [4.8, -deep / 2],
          [w - 4.8, -deep / 2],
        ],
        [6.75, 9.3],
        'slate:#6d7075'
      )
      for (const [x, z, a, b] of [
        [w / 2, o, w + 2 * o, 0.1],
        [w / 2, -deep - o, w + 2 * o, 0.1],
        [-o, -deep / 2, 0.1, deep + 2 * o],
        [w + o, -deep / 2, 0.1, deep + 2 * o],
      ])
        k.box(x, 6.68, z, a, 0.2, b, dark)
      for (const z of [0.25, -deep - 0.25]) k.box(w / 2, 6.62, z, w + 0.8, 0.05, 0.5, '#4d4540')
    })
    return true
  },
}
export default model
