import { brown, house, plate, stone, type Open } from '../regional/ladyMargaretParts'
import type { BuildingDetail } from './types'

// Pavilion of the playing fields, seen from the pitch: Wikimedia Commons, St
// John's College cricket pavilion, 2 June 2010. Ridge, hips and low rooms:
// Environment Agency 1 m LiDAR, 11 December 2019. The survey has a gable over the
// porch where the older photograph has a low scorers' balcony, so the front of
// that gable is an estimate, like the back and the north end.
const brick = 'brick:#a77b68',
  white = '#ece9e0'
const long = (at: number, w = 2, lights = 4): Open => ['w', at, 1.35, w, 1.05, lights]

const model: BuildingDetail = {
  id: 'w23659404',
  name: 'St John’s College Cricket Pavilion',
  view: [-580, -637, -600.5, -632.5, 4],
  eaves: 3.1,
  roofRise: 6.8,
  mass(k, site) {
    house(k, site, {
      eaves: 3.1,
      wall: brick,
      cover: brown,
      trim: '#3d4a50',
      frame: white,
      door: '#33413a',
      usual: { step: 3, w: 1.6, lights: 3, rows: [[1.3, 1.05]] },
      sides: {
        // The mapped walls stand a little outside the eaves, so they end below the slope
        0: { high: 2.8, open: [] },
        1: { high: 0.3, open: [] },
        2: { high: 0.3, open: [] },
        3: { high: 0.3, open: [] },
        4: { high: 0.3, open: [] },
        5: { high: 2.8, open: [long(0.3), long(0.55, 1, 2), long(0.8)] },
        6: { high: 2.7, open: [long(0.17), long(0.36, 1, 2), long(0.55)] },
        7: { high: 2.7, open: [] },
        8: { high: 2.7, open: [['d', 0.5, 0, 0.9, 2.1]] },
        10: { high: 2.7, open: [['d', 0.5, 0, 0.9, 2.1]] },
        11: { high: 2.7, open: [] },
        12: { high: 2.7, open: [long(0.45), long(0.64, 1, 2), long(0.83)] },
      },
      roofs: [
        { at: [-0.1, 9.9, 0, 19.9], turn: true, eaves: 3.1, ridge: 9.9, hips: [4.2, 4.2], over: 0.45 },
        { at: [-0.1, 5, 7, 11.6], eaves: 6.3, ridge: 8.5, hips: [0, -1], gable: 'plain:#57483d', over: 0.2 },
      ],
      lids: [
        [2.7, 'felt:#66686a', [9.9, 2.7, -0.2], [12.9, 2.7, -0.2], [12.8, 2.7, 5.9], [9.9, 2.7, 5.8]],
        [2.7, 'felt:#66686a', [9.8, 2.7, 14.2], [12.8, 2.7, 14.3], [12.7, 2.7, 19.9], [9.8, 2.7, 19.9]],
        [0.3, stone, 1, 2, 3, 4, 5, [2, 0.3, 11.3], [2, 0.3, 7.1]],
      ],
      inner: [
        // Back of the open porch, and its two ends
        [
          [2, 7.1],
          [2, 11.3],
          0.3,
          3.1,
          [
            ['d', 0.3, 0.3, 1, 2.1],
            ['d', 0.7, 0.3, 1, 2.1],
          ],
        ],
        [[-0.1, 7.1], [2, 7.1], 0.3, 3.1],
        [[2, 11.3], [-0.2, 11.3], 0.3, 3.1],
        // Scorers' room in the roof
        [[-0.1, 7], [-0.1, 11.6], 3.2, 6.3, [['w', 0.5, 4.25, 3.8, 1.6, 6]], 'plain:#57483d'],
      ],
      stacks: [[6.6, 14.5, 10.6, 3, true]],
      extra(k) {
        for (const v of [8.4, 10]) k.box(-0.05, 1.7, v, 0.55, 2.8, 0.55, brick)
        k.box(-0.6, 3.1, 9.2, 1.3, 0.24, 4.4, '#3d4a50')
        // Name rail, and the clock in the gable
        k.box(-0.3, 3.75, 9.3, 0.1, 0.5, 4.4, white)
        k.at(-0.1, 0, 9.3, -Math.PI / 2, () =>
          plate(
            k,
            Array.from({ length: 12 }, (_, i) => [
              0.42 * Math.cos((i * Math.PI) / 6),
              7 + 0.42 * Math.sin((i * Math.PI) / 6),
            ]),
            0.05,
            white
          )
        )
        // Flagstaff before the porch
        k.cyl(-2.6, 3.8, 9.4, 0.04, 0.06, 7.6, white, 8)
        for (const s of [7.05, 11.55]) k.box(1.15, 4.75, s, 2.4, 3.1, 0.1, 'plain:#57483d')
      },
    })
    return true
  },
}
export default model
