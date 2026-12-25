import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { band, fronted } from '../regional/trumpingtonRowParts'
import { dark, even, like, part, ranks } from '../regional/unionRoadParts'
import { fill } from '../regional/downingWest'
import { panel } from './botolphMasonry'
import type { BuildingDetail } from './types'

// The Cambridge Crystallographic Data Centre at 12 Union Road, by Erik Sorensen, 1992.
// Seen: https://www.cambridge2000.com/cambridge2000/html/0010/PA042668.html of 4 October 2000,
// the flint cut into the brick in https://www.geograph.org.uk/photo/1422444 of 2 August 2009 and
// the doors in https://www.geograph.org.uk/photo/6100844 of 25 March 2019. Address, December
// 2026: https://www.ccdc.cam.ac.uk/contact-us/
// Measured: roof from the Environment Agency 1 m height survey flown on 11 December 2019.
// Estimated: the exact places of the small windows, the ends and the back.
const brick = like('brick:#b87550'),
  stone = 'portland:#dad2c0'
const look = { across: 1, frame: dark, glass: 'glass:#3a444b', sill: stone }

/** A crystal of knapped flint in the brick, with stepped courses along its edges. */
function flint(k: Kit, x: number) {
  const ring: Vec2[] = [
    [0, 0.1],
    [0.35, 0.1],
    [0.4, 3.3],
    [2, 4.1],
    [1.05, 7.2],
    [2.6, 7.3],
    [2.6, 8.4],
    [0.3, 8.5],
    [0.35, 7],
    [0, 6.4],
  ]
  fill(
    k,
    ring.map(([u, v]) => [x + u, v]),
    0.015,
    'rubble:#8d8b85'
  )
  for (let i = 0; i < 12; i++) k.box(x + 2 - i * 0.08, 4.2 + i * 0.25, 0.05, 0.3, 0.1, 0.12, brick)
  band(k, [x + 0.1, x + 2.9], [8.5, 8.7], 0.2, 'stone:#8f8d86')
}

const model: BuildingDetail = {
  id: 'w127718948',
  name: 'Cambridge Crystallographic Data Centre',
  view: [610, 726.5, 622, 711.8, 6],
  wall: brick,
  roof: 'matte:#6f7172',
  eaves: 14.3,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 8) return false
    fronted(k, site, 0, () => {
      part(k, {
        at: [0, 33, 0, 9],
        foot: -0.6,
        top: 14.3,
        wall: brick,
        coping: stone,
        front: () => ({
          holes: [
            ...ranks([4.6, 10, 15.2, 21, 26.2], 0.75, [[10.7, 11.6]], 0.3),
            ...ranks([3.6, 6.8, 10, 13.2, 16.2, 19], 0.95, [[7, 7.95]], 0.3),
            ...ranks([4, 6.3, 13, 15.2], 1.15, [[2, 4.2]], 0.3),
            ...ranks([4, 6.3, 8.8], 0.9, [[0.15, 0.7]], 0.2),
            { x: 20.6, w: 1, sill: 0.9, head: 3.4, depth: 0.3 },
            { x: 26.3, w: 0.8, sill: 0.5, head: 3.2, depth: 0.3 },
            { x: 23.4, w: 2.2, sill: 0, head: 3.3, depth: 0.7 },
          ],
          look,
          more() {
            // Doorway between plain stone jambs under a lettered lintel
            for (const s of [-1, 1]) k.box(23.4 + s * 1.05, 1.3, -0.3, 0.24, 2.6, 0.7, stone)
            k.box(23.4, 2.62, -0.28, 2.3, 0.22, 0.74, stone)
            for (const s of [-0.45, 0.45]) panel(k, 23.4 + s, 1.25, -0.6, 0.84, 2.4, 'glass:#4d5a60', 0.85, 1)
            k.box(23.4, 1.25, -0.6, 0.06, 2.5, 0.05, dark)
            k.box(24.6, 3.6, 0.06, 6.2, 0.36, 0.2, stone)
            k.sign(
              24.6,
              3.6,
              0.165,
              5.9,
              0.24,
              'CAMBRIDGE CRYSTALLOGRAPHIC DATA CENTRE',
              '#d3cbb8',
              '#4b4a46',
              0,
              {
                border: false,
                weight: 500,
                tracking: 0.12,
              }
            )
            k.sign(21.75, 2.1, 0.012, 0.5, 0.42, '12', '#a96847', '#2c2b2a', 0, { border: false, weight: 700 })
            flint(k, 29.4)
            band(k, [0, 29], [9.4, 9.5], 0.03, stone)
            for (const x of even(1, 28, 5)) band(k, [x - 1.6, x + 1.6], [13, 13.2], 0.12, stone)
          },
        }),
        left: () => ({ holes: ranks([4], 0.75, [[10.7, 11.6]], 0.3), look }),
        right: () => ({ holes: ranks([4], 0.75, [[7, 7.95]], 0.3), look }),
      })
      part(k, {
        at: [24.2, 33, 9, 17.8],
        foot: -0.6,
        top: 16.9,
        wall: brick,
        coping: stone,
        right: (n) => ({
          holes: ranks(
            even(1, n - 1, 3),
            1.1,
            [
              [2, 4],
              [7, 8.4],
              [11, 12.4],
            ],
            0.3
          ),
          look,
        }),
        back: (n) => ({
          holes: ranks(
            even(1, n - 1, 2),
            1.1,
            [
              [7, 8.4],
              [11, 12.4],
            ],
            0.3
          ),
          look,
        }),
      })
      // Dark plant screen behind the coping
      part(k, { at: [3, 30, 3, 8.4], foot: 14.2, top: 15.4, wall: 'metal:#50565b' })
    })
    return true
  },
}
export default model
