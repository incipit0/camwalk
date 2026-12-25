import { plane } from '../regional/conduitShell'
import { band, deck, face, fronted } from '../regional/trumpingtonRowParts'
import { dark, even, like, part, ranks } from '../regional/unionRoadParts'
import type { BuildingDetail } from './types'

// University building at 14 Union Road beside the primary school: two floors of buff brick and
// a third behind a steep dark slope with tilted windows.
// Seen: the front beyond the data centre in https://www.geograph.org.uk/photo/6100844 of 25
// March 2019, the east side in https://www.geograph.org.uk/photo/974571 of 21 September 2008.
// Measured: flat roof at 8.8 m from the Environment Agency 1 m height survey flown on 11
// December 2019. Estimated: the west side, the back and the door.
const brick = like('gault:#bb9a63'),
  slope = 'slate:#5b534c'
const eaves = 5.9,
  top = 8.8
const look = { across: 2, frame: '#4a3f38', glass: 'glass:#4b5963', sill: 'portland:#c9bca0' }

const model: BuildingDetail = {
  id: 'w136293817',
  name: '14 Union Road',
  view: [654, 701.2, 650.6, 694.8, 4.5],
  wall: brick,
  roof: slope,
  eaves,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 4) return false
    fronted(k, site, 0, (ring) => {
      const w = ring[1][0],
        deep = -ring[2][1]
      const upper = (n: number, long: number) => ranks(even(0.8, long - 0.8, n), 1.35, [[3.7, 5.2]], 0.18)
      part(k, {
        at: [0, w, 0, deep],
        foot: -1.1,
        top: eaves,
        wall: brick,
        roof: false,
        front: (n) => ({
          holes: [
            ...upper(7, n),
            ...ranks([2.4, 5, 7.6], 1.5, [[1, 2.4]], 0.18),
            { x: 13, w: 1.8, sill: 0, head: 2.5, depth: 0.5 },
          ],
          look,
          more() {
            band(k, [0, n], [2.95, 3.2], 0.05, 'portland:#bdaf92')
            k.box(13, 2.7, 0.35, 2.8, 0.16, 0.9, dark)
          },
        }),
        right: (n) => ({
          holes: [...upper(10, n), ...ranks(even(10, n - 1, 5), 1.35, [[1, 2.4]], 0.18)],
          look,
        }),
        left: (n) => ({ holes: upper(10, n), look }),
        back: (n) => ({ holes: upper(6, n), look }),
      })
      const corners = [
        [0, 0],
        [w, 0],
        [w, -deep],
        [0, -deep],
      ] as [number, number][]
      corners.forEach((p, i) => {
        const q = corners[(i + 1) % 4]
        face(k, p, q, (n) => {
          const rake = 1.1
          plane(
            k,
            [
              [-0.1, eaves, 0.1],
              [n + 0.1, eaves, 0.1],
              [n - rake, top, -rake],
              [rake, top, -rake],
            ],
            slope
          )
          const tilt = -Math.atan2(rake + 0.1, top - eaves)
          for (const x of even(1.4, n - 1.4, i % 2 ? 9 : 6))
            k.at(x, (eaves + top) / 2, -0.42, 0, () => {
              k.box(0, 0, 0, 1.25, 1.75, 0.12, dark, tilt)
              k.box(0, 0.02, 0.05, 1.05, 1.5, 0.08, 'glass:#8093a0', tilt)
            })
        })
      })
      deck(
        k,
        [
          [1.1, -1.1],
          [w - 1.1, -1.1],
          [w - 1.1, 1.1 - deep],
          [1.1, 1.1 - deep],
        ],
        top,
        'matte:#77797a'
      )
      k.box(w * 0.4, top + 0.4, -deep * 0.5, 2.4, 0.9, 2, '#9b9f9d')
    })
    return true
  },
}
export default model
