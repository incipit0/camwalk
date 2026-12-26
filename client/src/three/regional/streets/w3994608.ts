import type { StreetStudy } from '../streetStudies'

// Chestnut Grove, either side of the crossing path. The local OSM
// extract (16 Dec 2026) fixes the stepped building lines. The EA metre
// survey gives a higher pitch on the west side of the path and a lower
// one by the service road. Use the same eaves over each joined run.
// Mid-century housing at No. 2, EPC of 7 Oct 2020, period via
// https://streetscan.co.uk/property/2-chestnut-grove-cambridge-cb4-1be
// Brick and render in this estate also described by the city, 31 Aug 2016
// https://democracy.cambridge.gov.uk/documents/s35653/160824FUL%20-%20Report.pdf
// Garden depths across the green, gates, finishes, planting and lamps
// are estimates. Stop at the mapped party walls on the south side.

const stock = 'gault:#bcaa86'
const cream = 'render:#dfdccd'
const clay = 'brick:#965f4c'

export default {
  footway: 2.25,
  tarmac: true,
  // Leave the through path at station 28 and the garage access open.
  verges: [
    [2, 1, 6.8, 9.5],
    [2, 1, 15.8, 20.2, 7.6],
    [2, 1, 38.2, 43.2, 6.8],
    [2, -1, 7.4, 12.3],
    [2, -1, 37.4, 41.8, 8.1],
  ],
  posts: [
    [0, -1, 14.7, 'lamp'],
    [2, -1, 19.2, 'lamp'],
    [2, -1, 32.1, 'lamp'],
  ],
  homes: [
    // The end pair is beyond the end of the carriageway. Short plots
    // continue the other four fences, leaving a common lawn in front.
    {
      type: 'councilPlain',
      edge: 3,
      eaves: 5.08,
      ridge: 8.08,
      depth: 8.65,
      wall: stock,
      upper: cream,
      split: 2.64,
      stackWall: stock,
      stack: 'door',
      pots: 3,
      cover: 'plain:#674f40',
      crest: '#744932',
      lower: [[0.67, 2.05, 3]],
      upperWindows: [
        [0.21, 1.06, 2],
        [0.69, 1.86, 3],
      ],
      porch: 'hood',
      garden: 'picket',
      drive: 'none',
      paving: 'flags',
      footway: 14.4,
      crossing: 5.45,
      homes: [
        ['w26986859', 'R', { plot: 4.8, crossing: 14.4, flank: 'hedge', paint: '#345750' }],
        ['w430319364', 'L', { plot: 4.7, crossing: 14.4, garden: 'hedge', paint: '#efede2' }],
        [
          'w430319371',
          'R',
          { plot: 4.5, crossing: 5.35, upper: 'dash:#c7bda4', garden: 'beds', paint: '#7b382d' },
        ],
        ['w430319382', 'L', { porch: 'glazed', garden: 'hedge', paint: '#395365' }],
        ['w430319388', 'R', { garden: 'fence', paint: '#ebebe4' }],
        ['w430319394', 'L', { upper: 'render:#ede6d7', garden: 'beds', paint: '#483f38' }],
      ],
    },
    {
      type: 'postWarSemi',
      edge: 3,
      eaves: 5.46,
      ridge: 7.85,
      depth: 8.15,
      wall: clay,
      upper: 'render:#d4cdba',
      split: 2.72,
      cover: 'concrete:#64554c',
      stackWall: clay,
      glazing: 'top',
      porch: 'hood',
      screen: false,
      drive: 'none',
      garden: 'hedge',
      paving: 'concrete',
      homes: [
        ['w49302431', 'L', { paint: '#eae9de', garden: 'fence' }],
        ['w430319399', 'R', { upper: cream, paint: '#37616b', porch: 'glazed' }],
        ['w430319402', 'L', { garden: 'picket', paint: '#7a332b' }],
        ['w430319407', 'R', { upper: 'dash:#c3b59e', garden: 'beds', paint: '#464642', crossing: 5.36 }],
      ],
    },
    // South side, one end on either side of the path.
    {
      type: 'postWarSemi',
      edge: 1,
      eaves: 5.7,
      ridge: 7.68,
      depth: 8.15,
      upper: cream,
      garden: 'fence',
      drive: 'none',
      paving: 'flags',
      screen: false,
      footway: 8.3,
      crossing: 5.45,
      homes: [
        ['w430319437', 'L', { paint: '#2d4b62', wall: clay }],
        [
          'w26986857',
          'R',
          {
            paint: '#eae7db',
            depth: 8.65,
            ridge: 8,
            footway: 14.5,
            wall: stock,
            garden: 'hedge',
            roof: 'hip',
            stackWall: stock,
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
