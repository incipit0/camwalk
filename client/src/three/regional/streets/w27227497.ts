import type { StreetStudy } from '../streetStudies'

// West side of Elizabeth Way either side of the path down to the garage court.
// The city describes the interwar rows and their small gardens (about 5 m)
// on 19 May 2011, §§1.3 and 8.10
// https://democracy.cambridge.gov.uk/documents/s4607/11-0078-FUL.pdf
// OSM 16 Dec 2026 gives the side hip at the north end. Use a level ridge
// per run from the EA 1 m ranges. Keep the mapped setback where the path
// constrains it. Keep the strip at the playable edge clear. Low hedges
// sit against windows on open fronts. Finishes and planting are estimates.

const stock = 'gault:#c4ac7e'
const clay = 'plain:#604d40'
const cream = 'render:#e4decb'
const white = 'render:#eeeae1'

export default {
  homes: [
    // One end of a shallower row which goes on beyond the square.
    {
      type: 'councilPlain',
      road: 'w31152413',
      footway: 6.13,
      bins: false,
      edge: 1,
      depth: 7.15,
      eaves: 6.1,
      ridge: 8.4,
      cover: clay,
      wall: cream,
      plinth: 'brick:#855542',
      lower: [[0.67, 2.32, 3]],
      upperWindows: [
        [0.2, 1.08, 2],
        [0.69, 1.86, 3],
      ],
      garden: 'open',
      paving: 'gravel',
      drive: 'front',
      porch: 'hood',
      homes: [
        ['w26986873', 'L', { paint: '#354033', fences: [['hedge', [3.01, -1.85], [5.93, -1.85], 0.84]] }],
      ],
    },
    // Four to the north of the cut-through. Keep both ends of the path clear.
    {
      type: 'councilPlain',
      road: 'w31152413',
      footway: 6.13,
      bins: false,
      edge: 1,
      eaves: 6.05,
      ridge: 8.52,
      depth: 9.25,
      cover: clay,
      wall: cream,
      sides: stock,
      stackWall: 'gault:#aa9876',
      pots: 4,
      doorStyle: 'half',
      porch: 'hood',
      door: 1.43,
      tall: [1.47, 1.32],
      heads: [2.37, 5.25],
      lower: [[0.66, 2.4, 3]],
      upperWindows: [
        [0.23, 1.28, 2],
        [0.68, 2.04, 3],
      ],
      glazing: 'top',
      garden: 'open',
      paving: 'flags',
      drive: 'none',
      homes: [
        [
          'w26986872',
          'L',
          { paint: '#465644', crossing: 5.91, fences: [['hedge', [3.2, -0.83], [5.95, -0.83], 0.63]] },
        ],
        ['w430319589', 'R', { wall: white, paint: '#2a3b4c', porch: 'glazed', porchBase: stock }],
        ['w430319591', 'L', { paint: '#f0ede2', fences: [['hedge', [3.2, -1.05], [6.1, -1.05], 0.57]] }],
        ['w430319592', 'R', { wall: 'dash:#c2b9a4', paint: '#754535' }],
      ],
    },
    // The longer terrace to the south runs on past the last party wall.
    {
      type: 'councilPlain',
      road: 'w31152413',
      footway: 6.13,
      bins: false,
      edge: 1,
      eaves: 6.18,
      ridge: 8.57,
      depth: 9.5,
      wall: 'dash:#d5cfb8',
      stackWall: stock,
      cover: 'plain:#56453a',
      lower: [[0.65, 2.2, 3]],
      upperWindows: [
        [0.21, 1.12, 2],
        [0.67, 1.94, 3],
      ],
      heads: [2.36, 5.3],
      tall: [1.48, 1.32],
      door: 1.32,
      porch: 'hood',
      glazing: 'top',
      garden: 'open',
      paving: 'concrete',
      drive: 'none',
      homes: [
        ['w430319554', 'L', { paint: '#704134' }],
        [
          'w430319563',
          'R',
          {
            paint: '#eff0ea',
            wall: white,
            loft: ['light'],
            fences: [['hedge', [0.68, -0.78], [3.38, -0.78], 0.57]],
          },
        ],
        ['w430319567', 'L', { paint: '#2c3d4e', porch: 'glazed', wall: cream }],
        [
          'w430319569',
          'R',
          { paint: '#e6e4db', wall: 'render:#d7d2c6', fences: [['hedge', [0.76, -0.85], [3.42, -0.85], 0.56]] },
        ],
        ['w430319574', 'L', { paint: '#4f685e' }],
        ['w26986867', 'R', { paint: '#383b39', wall: white, crossing: 5.91 }],
      ],
    },
  ],
} satisfies StreetStudy
