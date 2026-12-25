import type { Vec2 } from '../../geo'
import { along, foot, groundAt, lead } from '../regional/burrellsParts'
import { red, rows, sash, stack, tile, white } from '../regional/burrellsVillas'
import { pitched } from '../regional/placeParts'
import { level, quad } from '../regional/wychfieldParts'
import type { BuildingDetail } from './types'

// Staircases G and Z of Trinity College, an Edwardian house south of the gate of Burrell's Field.
//   Staircase letters: https://www.trin.cam.ac.uk/download/burrell-s-field-map/
//   One of four Edwardian houses here: https://en.wikipedia.org/wiki/Burrell%27s_Field
// The map and the 1 m lidar of December 2019 give two wings which meet at an angle, their
// ridges and gables, two stacks and the low part towards the gate. No photograph was found, so
// brick, windows and porch are estimates after the houses beside it.
const eaves = 6.3
const casement = { bars: 2, rows: 1 }
const model: BuildingDetail = {
  id: 'w133762421',
  name: 'Burrell’s Field, staircase G',
  partOf: 'w133762415',
  view: [-778.5, -262, -773, -263, 4],
  eaves,
  roofRise: 0,
  mass(k, site) {
    const low = foot(k, site)
    // Local metres east and south of the inner corner on Grange Road, square to the walls.
    k.at(-772, 0, -270, -0.089, () => {
      const wall = (a: Vec2, b: Vec2, count: number, high = eaves) =>
        along(k, a, b, (w) => {
          quad(k, 0, w, low, high, 0, red)
          if (high > 5) k.box(w / 2, 3, 0.02, w, 0.22, 0.06, red)
          if (count)
            rows(
              k,
              0.5,
              w - 0.5,
              count,
              high > 5
                ? [
                    [0.95, 1.5],
                    [3.75, 1.4],
                  ]
                : [[0.95, 1.4]],
              1.35,
              casement
            )
        })
      wall([-0.8, -0.4], [-0.9, 13.5], 0)
      wall([-0.9, 13.5], [6.3, 13.3], 2)
      wall([6.3, 13.3], [6.4, 2.5], 3)
      wall([6.4, 2.5], [9.1, -0.4], 1)
      wall([9.1, -0.4], [11, 1.3], 1)
      wall([11, 1.3], [13.7, -1.5], 0)
      wall([13.7, -1.5], [11.8, -3.3], 1)
      wall([11.8, -3.3], [13.5, -5.1], 0)
      wall([13.5, -5.1], [20.7, -5.4], 2)
      wall([20.7, -5.4], [20.4, -13.3], 2)
      wall([20.4, -13.3], [14.6, -13.3], 1)
      wall([14.6, -13.3], [14.6, -16], 0)
      wall([14.6, -16], [-0.7, -16.2], 5)
      wall([-0.7, -16.2], [-0.6, -5.7], 3)
      wall([-0.6, -5.7], [-2.3, -5.6], 0)
      wall([-2.3, -5.6], [-2.2, -0.4], 2)
      wall([-2.2, -0.4], [-0.8, -0.4], 0)
      along(k, [-0.8, -0.4], [-0.9, 13.5], (w) =>
        rows(
          k,
          0.6,
          w - 0.6,
          4,
          [
            [0.95, 1.5],
            [3.75, 1.4],
          ],
          1.35,
          casement
        )
      )
      // Low part towards the gate
      wall([20.35, -13.3], [20.3, -22.2], 3, 2.9)
      wall([20.3, -22.2], [14.6, -22.1], 0, 2.9)
      wall([14.6, -22.1], [14.6, -16], 1, 2.9)
      level(
        k,
        [
          [14.4, -13.3],
          [20.6, -13.3],
          [20.5, -22.4],
          [14.4, -22.3],
        ],
        2.95,
        lead
      )
      const roof = (
        x: number,
        z: number,
        yaw: number,
        w: number,
        d: number,
        ridge: number,
        hips: Vec2 = [0, 0]
      ) =>
        k.at(x, 0, z, yaw, () =>
          pitched(k, { w, d, eaves, ridge, finish: tile, wall: red, hips, over: 0.4, verge: 0.16, trim: white })
        )
      const across = Math.PI / 2
      roof(2.75, -1.4, across, 14.8, 3.6, 9.6)
      roof(10.2, -9.3, 0, 10.4, 3.95, 9.7)
      roof(11.2, -12, across, 4.1, 3.4, 9.5)
      roof(8, -4.1, 0.78, 5.6, 4.2, 10)
      roof(10.2, -2.2, 0.78 - across, 3, 1.95, 8.4)
      roof(0.3, -3, 0, 2.6, 2.6, 8.4)
      for (const [x, z, y] of [
        [2.75, -11.5, 11],
        [2.75, 1, 11.6],
        [13.4, -9.3, 11.2],
      ])
        k.at(x, 0, z, across, () => stack(k, 0, 0, 8.6, y, red, 3))
      // Door under a flat hood in the angle of the garden side
      along(k, [11, 1.3], [13.7, -1.5], (w) => {
        const step = groundAt(k, site, [-759.4, -269]) + 0.1
        k.box(w / 2, step + 1.1, 0.03, 1.5, 2.3, 0.08, white)
        k.box(w / 2, step + 1, 0.08, 1.05, 2, 0.05, '#3c5247')
        k.box(w / 2, step + 2.42, 0.45, 2.2, 0.14, 0.95, white)
        k.box(w / 2, step - 0.06, 0.4, 1.7, 0.16, 0.8, 'stone:#d0c8b8')
        sash(k, w / 2, 3.75, 1.8, 1.4, { bars: 3, rows: 1 })
      })
    })
    return true
  },
}
export default model
