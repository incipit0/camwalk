import type { Wing } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Mill Road at Vinery Road: 318 to 334 on the south side and the substation
// beside the mosque garden.
//
// Eaves, ridges and rear wings come from the Environment Agency 1 m height
// survey of 2022. Seen in photographs:
// https://www.geograph.org.uk/photo/6927544 (October 2020, 318 from Suez Road)
// https://www.geograph.org.uk/photo/6923022 (October 2020, 334 from Madras Road)
// https://www.geograph.org.uk/photo/6938867 (August 2021, the row from the east)
// Most of 320 to 332 is an estimate.

const white = 'render:#e6e2d6'
// Two-storey outriggers in pairs, high at the party wall.
const outrigger: Wing = [5.3, 6.6, 'shed']
// The end walls stand on the pavements of the side streets. The low garden walls
// turn back to the house at the same line.
const low = 0.62
const behind = (left: number, right: number, wing: Wing = outrigger) => ({
  add: [{ at: [left, right, 8.4, 11.6] as [number, number, number, number], wing }],
})

export default {
  homes: [
    // 334 to 318 Mill Road, from Madras Road to Suez Road.
    {
      type: 'gaultBay',
      edge: 1,
      eaves: 6,
      ridge: 8.3,
      depth: 8.4,
      lintel: white,
      porch: 'round',
      bay: { pier: 0.18 },
      divider: 'wall',
      homes: [
        [
          'w132815649',
          'RLRLRLRLR',
          {
            each: {
              0: {
                wall: 'gault:#c8b681',
                gutter: '#e8e7e2',
                walls: { left: {} },
                garden: 'open',
                fences: [
                  ['wall', [0.02, -3.42], [3.64, -3.31], low],
                  ['wall', [0.13, -3.31], [0.13, -0.02], low],
                ],
                ...behind(1.7, 5.09),
              },
              1: { wall: 'render:#e4ddc8', ...behind(0, 3.4) },
              2: { wall: 'render:#ddd3b8', ...behind(1.7, 5.09) },
              3: { ...behind(0, 3.4) },
              4: { ...behind(1.7, 5.09) },
              5: { ...behind(0, 3.4) },
              6: { ...behind(1.7, 5.09) },
              7: { ...behind(0, 3.4) },
              8: {
                wall: 'gault:#847458',
                sides: 'gault:#ab9b77',
                paint: '#e9e8e2',
                trim: '#45433f',
                walls: { right: { lower: [[0.86, 0.5, 1]], upper: [[0.86, 0.5, 1]] } },
                garden: 'open',
                fences: [
                  ['wall', [0.05, -2.81], [3.64, -2.8], low],
                  ['wall', [0.15, -2.68], [0.15, -1.05], low],
                  ['wall', [4.66, -2.8], [5.07, -2.8], low],
                  ['wall', [4.96, -2.7], [4.96, -0.02], low],
                ],
                ...behind(1.6, 5.09, [5.2, 6.1, 'gable']),
              },
            },
          },
        ],
      ],
    },
    // Substation of the mosque, a flat brick box on Mill Road.
    {
      type: 'garage',
      edge: 3,
      eaves: 2.7,
      ridge: 2.7,
      overhang: 0.04,
      wall: 'gault:#cbb78e',
      trim: '#b9a680',
      gutter: '#b9a680',
      paint: '#232628',
      homes: [['w753550217', 'C']],
    },
  ],
} satisfies StreetStudy
