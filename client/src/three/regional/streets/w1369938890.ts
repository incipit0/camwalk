import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Wellbrook Way. The two six-house terraces before the path to the last bend.
// Outlines and two-storey tags from OpenStreetMap, read 26 December 2026.
// The EA 1 m regional fits put both ridges at 8 to 8.1 m. Use the better
// preserved eaves in each terrace for the whole run. Three missing fits
// and the height of the pair on the bend follow their neighbours.
// Buff stocks, dark concrete tiles, white canopies and small casements after
// the adjacent study in places/wellbrookRows.ts and the 9 May 2010 street
// view by Keith Edkins, https://www.geograph.org.uk/photo/1849491
// Door pairing, alterations to gardens, the division of the end houses
// and the entrance at the footpath are estimates.
const row = {
  wall: 'gault:#ceb78c',
  cover: 'concrete:#585452',
  crest: '#5d5652',
  gutter: '#282c2f',
  trim: '#eceae1',
  frame: '#f0eee9',
  glazing: 'top',
  doorStyle: 'panel',
  porch: 'hood',
  hood: '#edece6',
  lintel: 'gault:#ae8d65',
  lower: [[0.68, 1.38, 2]],
  upperWindows: [
    [0.24, 0.8, 1],
    [0.68, 1.23, 2],
  ],
  tall: [1.25, 1.18],
  drive: 'none',
  garden: 'beds',
  paving: 'flags',
  flatBacks: true,
} satisfies HomeChange

export default {
  homes: [
    // North side. The footway looks straight on at the gable of the corner
    // house. Its short return is two storeys, matching the garden elevation.
    {
      type: 'infill',
      ...row,
      road: 'w1369947968',
      depth: 5.35,
      eaves: 5.4,
      ridge: 7.4,
      edge: 5,
      homes: [
        [
          'w486142349',
          'L',
          {
            door: 3.85,
            porch: 'gable',
            hood: 'concrete:#635850',
            paint: '#364d47',
            garden: 'open',
            lower: [
              [0.15, 1.45, 2],
              [0.71, 1.65, 3],
            ],
            upperWindows: [
              [0.15, 1.45, 2],
              [0.37, 0.7, 1],
              [0.71, 1.65, 3],
            ],
            rear: [5.4, 7.35, 'gable'],
            walls: { left: { lower: [[0.48, 1.2, 2]], upper: [[0.48, 1.15, 2]] } },
          },
        ],
      ],
    },
    {
      type: 'infill',
      ...row,
      edge: 3,
      eaves: 6.05,
      ridge: 8.05,
      depth: 9.5,
      homes: [
        ['w1098930199', 'R', { paint: '#2e4640', garden: 'rail' }],
        ['w1098930200', 'L', { paint: '#923e35' }],
        ['w1098930201', 'R', { paint: '#303941', garden: 'open' }],
        ['w1098930202', 'L', { paint: '#586b69', garden: 'open', paving: 'block' }],
        ['w1098930203', 'R', { paint: '#354958' }],
        ['w486142400', 'L', { paint: '#702c29', garden: 'rail' }],
      ],
    },
    {
      type: 'infill',
      ...row,
      edge: 3,
      road: 'w1369947969',
      eaves: 5.85,
      ridge: 7.95,
      depth: 7.5,
      wall: 'gault:#c5ae81',
      garden: 'open',
      paving: 'block',
      drive: 'front',
      homes: [['w486142361', 'RL', { each: { 0: { paint: '#392e2a' }, 1: { paint: '#415361' } } }]],
    },
    // South side. Two steeper roofs step down towards the terrace.
    {
      type: 'townHouse',
      ...row,
      edge: 1,
      eaves: 4.95,
      ridge: 8.7,
      depth: 9.75,
      heads: [2.16, 4.44],
      loft: [],
      dormers: [
        [0.31, 1.02, 2, 6.87, 1.16],
        [0.72, 1.02, 2, 6.87, 1.16],
      ],
      dormerRoof: 'gable',
      dormerWall: 'board:#ebe8da',
      lower: [[0.7, 1.9, 3]],
      upperWindows: [
        [0.23, 1.1, 2],
        [0.7, 1.55, 2],
      ],
      door: 1.6,
      garden: 'hedge',
      drive: 'front',
      homes: [
        ['w486138230', 'R', { road: 'w1369947968', paving: 'block', paint: '#324242' }],
        ['w486138216', 'L', { paving: 'gravel', paint: '#713932' }],
      ],
    },
    {
      type: 'infill',
      ...row,
      edge: 1,
      eaves: 5.8,
      ridge: 8.05,
      depth: 10.45,
      wall: 'gault:#c8b087',
      cover: 'concrete:#62574e',
      homes: [
        ['w264945370', 'R', { garden: 'hedge', paint: '#2f4844' }],
        ['w1098930208', 'L', { garden: 'open', paint: '#233645' }],
        ['w1098930207', 'R', { garden: 'open', paint: '#7b3830' }],
        ['w1098930206', 'L', { garden: 'beds', paint: '#ece9df' }],
        ['w1098930205', 'R', { garden: 'rail', paint: '#324358' }],
        ['w1098930204', 'L', { garden: 'rail', paint: '#60736a' }],
      ],
    },
    // The garden disappears where the lane swings south.
    {
      type: 'infill',
      ...row,
      edge: 1,
      road: 'w1369947969',
      eaves: 5.05,
      ridge: 8.3,
      depth: 9.85,
      garden: 'paved',
      paving: 'block',
      heads: [2.18, 4.52],
      porch: 'recess',
      cover: 'concrete:#544e48',
      homes: [
        ['w1098930209', 'R', { paint: '#803731' }],
        ['w486138192', 'L', { paint: '#3e4b55' }],
      ],
    },
  ],
  // The wider house has two projecting end walls and a central gable.
  blocks: [
    [
      'w1098930166',
      'gardenCourt',
      {
        front: 7,
        floors: 2,
        eaves: 6,
        ridge: 8.9,
        roof: 'gable',
        ridges: 'along',
        cover: 'concrete:#655a53',
        wall: 'gault:#ccb58a',
        lintel: 'gault:#ac8863',
        overhang: 0.24,
        bands: [[2.92, 0.12, 'gault:#b28e67']],
        pitch: 3.2,
        canopy: 'gable',
        door: '#38534e',
        walls: { 7: ['WwwwW', 'WwdwW'], 1: ['wWwWw', 'wwwwW'], 4: ['ww', 'Ww'], 10: ['ww', 'wW'] },
        usual: ['w'],
        widths: { 7: [1.2, 1, 1, 1, 1.2] },
        gablets: [[7, 0.5, 3.2, 1.05]],
      },
    ],
  ],
} satisfies StreetStudy
