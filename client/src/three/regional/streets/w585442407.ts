import type { WallPlan } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Florey Terrace east. A car-free walk with reed beds and access from
// Stickfast Place on the other side. Hill’s June 2023 street plan and the
// 2024 Cambridgeshire Quality Panel report, p 55.
// https://www.knightspark-eddington.co.uk/wp-content/uploads/2023/06/32501_HILL_Knights_Park_host_brochure_Update_v9_LR.pdf#page=6
// https://www.thinkhouse.org.uk/site/assets/files/3030/cqp0824.pdf#page=55
// North side not resolved in the EA 2022 composite. Six plots in the one
// 45.7 m outline are estimated from neighbouring widths. The rear service
// doors, zinc slopes, colours, window spacing and door sides are estimates.
// Survey on the other side gives 8.6–9.6 m to 10.3–10.6 m.
const back: WallPlan = {
  lower: [[0.5, 4.34, 3, 2.54, 2.4]],
  upper: [
    [0.278, 2.17, 2],
    [0.764, 1.84, 2],
  ],
}
const end: WallPlan = {
  lower: [
    [0.238, 0.89, 1],
    [0.644, 1.24, 1],
  ],
  upper: [
    [0.288, 1.19, 1],
    [0.683, 0.98, 1],
  ],
}

export default {
  homes: [
    {
      // The three landings on the swale align with the paired front doors.
      type: 'cubeTown',
      edge: 0,
      depth: 11.34,
      floors: 2,
      eaves: 6.55,
      ridge: 9.86,
      parapet: 0,
      knee: [2.68, 0.92],
      ridgeAt: 4.48,
      wall: 'brick:#ae9a7e',
      upper: 'brick:#c8ba9e',
      split: 3.05,
      trim: '#716458',
      frame: '#4b423a',
      paint: '#675546',
      cover: 'zinc:#827d73',
      dormerWall: 'zinc:#bcb4a6',
      dormers: [
        [0.25, 2.41, 2, 9.02, 1.99],
        [0.712, 2.52, 2, 9.02, 1.99],
      ],
      heads: [2.62, 5.79],
      tall: [2.43, 2.21],
      door: 1.16,
      doorStyle: 'tall',
      lower: [[0.643, 3.59, 3]],
      upperWindows: [
        [0.25, 2.11, 2],
        [0.714, 2.64, 2],
      ],
      patches: [[0.157, 1.91, 0, 3.04, 'zinc:#695847']],
      juliet: 'bars',
      flatBacks: true,
      walls: { rear: back },
      rear: {
        eaves: 3.05,
        wall: 'brick:#a6927d',
        cover: 'felt:#777469',
        paint: '#6d6257',
        walls: {
          rear: {
            lower: [
              [0.308, 3.24, 0],
              [0.831, 1.12, 0],
            ],
          },
        },
      },
      footway: 6.25,
      garden: 'paved',
      homes: [
        [
          'w860345162',
          'RLRLRL',
          {
            each: {
              0: { walls: { rear: back, left: end } },
              2: { paint: '#564637' },
              3: { paint: '#564637' },
              5: { walls: { rear: back, right: end } },
            },
          },
        ],
      ],
    },
    {
      type: 'cubeTown',
      edge: 2,
      depth: 13.48,
      eaves: 9.31,
      ridge: 10.46,
      parapet: 0,
      mono: 'rear',
      cover: 'zinc:#797269',
      wall: 'brick:#caba9f',
      upper: 'brick:#cfc0a8',
      split: 3.1,
      paint: '#504538',
      trim: '#746451',
      frame: '#4e4237',
      heads: [2.59, 5.85],
      tall: [2.43, 2.23],
      door: 1.21,
      doorStyle: 'tall',
      lower: [[0.666, 3.05, 3]],
      upperWindows: [
        [0.215, 1.5, 1],
        [0.69, 2.71, 2],
      ],
      patches: [
        [0.186, 1.89, 0, 2.97, 'zinc:#675544'],
        [0.69, 2.99, 6.17, 9.21, 'zinc:#988b7a'],
      ],
      juliet: 'bars',
      walls: { rear: back },
      flatBacks: true,
      // South of the walk, carry each metre-wide strip across the grass
      // to the 1.64 m footway. The planting stays at the garden line.
      footway: 2.04,
      crossing: 1.01,
      garden: 'beds',
      paving: 'flags',
      homes: [
        ['w640386504', 'L', { walls: { rear: back, left: end } }],
        ['w906215671', 'R'],
        ['w906215670', 'L'],
        ['w906215669', 'R', { paint: '#685743' }],
        ['w906215668', 'L'],
        ['w906215667', 'R'],
        ['w906215666', 'L', { walls: { rear: back, right: end } }],
      ],
    },
  ],
} satisfies StreetStudy
