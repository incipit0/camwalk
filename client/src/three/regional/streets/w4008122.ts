import type { StreetStudy } from '../streetStudies'

// The St Andrew's Road end of Vie and the two-storey row beyond the hall.
// https://www.greatercambridgeplanning.org/media/5zpfllyt/chesterton-ferry-lane-conservation-area-appraisal-final-may-2022.pdf
// https://media.onthemarket.com/properties/1185666/doc_0_2.pdf
// The frontage is the road side of the 3.8 m plots. The parallel footpath
// serves their backs. EA 2022 composite and mapped address sides. Single
// lights, restrained timber panels, door positions and planting are estimates.
const panel = 'board:#715546'
export default {
  posts: [
    [1, 1, 21.3, 'lamp'],
    [3, -1, 6.1, 'lamp'],
  ],
  homes: [
    {
      type: 'flushRow',
      edge: 3,
      floors: 3,
      depth: 9.406,
      eaves: 8.453,
      ridge: 11.341,
      wall: 'gault:#c2a77f',
      frame: '#494c4d',
      porch: 'hood',
      cover: 'zinc:#666c73',
      juliet: 'glass',
      garden: 'beds',
      paving: 'block',
      lower: [[0.703, 1.17, 2]],
      upperWindows: [
        [0.22, 0.65, 1],
        [0.708, 1.193, 2, 5.081, 2.03],
      ],
      patches: [
        [0.494, 0.424, 0.368, 2.328, panel],
        [0.442, 0.41, 3.041, 5.089, panel],
      ],
      homes: [
        // Carry the first three strips just under the footway at the bend.
        ['w853003484', 'R', { paint: '#3c4145', garden: 'open', crossing: 4.6 }],
        ['w853003485', 'L', { paint: '#594338', crossing: 4.6 }],
        ['w853003486', 'R', { paint: '#52443b', crossing: 4.6 }],
        ['w853003487', 'L', { paint: '#394044', garden: 'open' }],
        ['w853003488', 'R', { paint: '#394044', garden: 'open' }],
        ['w853003489', 'L', { paint: '#433732' }],
        ['w853003490', 'R', { paint: '#594338' }],
        [
          'w135673348',
          'L',
          {
            paint: '#394044',
            walls: {
              right: {
                lower: [[0.26, 1.437, 2]],
                upper: [
                  [0.34, 1.248, 2],
                  [0.727, 1.042, 1],
                ],
              },
            },
          },
        ],
      ],
    },
    // Continue the small gabled groups by w934957265 across the batch edge.
    {
      type: 'infill',
      road: 'w42287830',
      edge: 0,
      eaves: 6.1,
      ridge: 7.82,
      depth: 12.379,
      wall: 'gault:#caae80',
      band: 'brick:#815945',
      cover: 'slate:#5d646e',
      porch: 'hood',
      garden: 'beds',
      drive: 'none',
      paving: 'flags',
      plot: 2.55,
      homes: [
        ['w934957266', 'L', { paint: '#32534b' }],
        ['w934957267', 'R', { paint: '#503536' }],
        ['w934957268', 'L', { paint: '#343e49' }],
      ],
    },
  ],
} satisfies StreetStudy
