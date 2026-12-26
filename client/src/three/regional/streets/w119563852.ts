import type { StreetStudy } from '../streetStudies'

// Inner court on the short branch of Cliveden Close. Compare the
// undated local description of a corner terrace, porch, green and
// garage courts, https://www.onthemarket.com/details/17164150/
// OSM outlines and EA 1 m ranges at 60b48e4c. Three terraces around
// the end of the access road. Garden depths, finishes and opening
// patterns are estimates. The unclassified 15.6 by 5.3 m strip mirrors
// the tagged garage row across the same forecourt. Garden paths meet
// the narrow walk around the green in clivedenApproaches.
const buff = 'gault:#bba47f'
const tiles = 'concrete:#584d45'

export default {
  tarmac: true,
  homes: [
    {
      type: 'steppedRow',
      edge: 0,
      depth: 8.6,
      eaves: 5.55,
      ridge: 6.6,
      wall: buff,
      cover: tiles,
      panels: 'board:#e2ded4',
      porch: 'hood',
      plot: 6.25,
      crossing: 4.53,
      garden: 'open',
      drive: 'none',
      paving: 'flags',
      flatBacks: true,
      homes: [
        ['w906588822', 'R', { paint: '#355156', garden: 'beds', flank: 'hedge' }],
        ['w906588823', 'L', { paint: '#604338', porch: 'glazed' }],
        ['w906588824', 'R', { paint: '#333d47', panels: 'board:#725648' }],
        [
          'w162923922',
          'R',
          { edge: 2, paint: '#3c5346', garden: 'beds', side: 2.65, rear: [2.55, 3.1, 'lean'] },
        ],
      ],
    },
    // Facing back to the end of the road.
    {
      type: 'steppedRow',
      edge: 1,
      depth: 8.35,
      eaves: 5.65,
      ridge: 6.75,
      wall: buff,
      cover: tiles,
      porch: 'hood',
      panels: 'board:#ddd7c7',
      garden: 'open',
      drive: 'none',
      plot: 5.2,
      crossing: 4.53,
      paving: 'flags',
      flatBacks: true,
      homes: [
        // The end path turns at a right angle beside w162923922. Hold
        // its bed back and keep the same reach to the shared walk.
        ['w906588825', 'L', { paint: '#46403b', garden: 'beds', plot: 3.45, crossing: 2.78 }],
        ['w906588826', 'R', { paint: '#693831', panels: 'board:#75523f' }],
        ['w162923934', 'L', { paint: '#375354', garden: 'beds', porch: 'glazed' }],
      ],
    },
    {
      type: 'lowSemi',
      edge: 2,
      depth: 7.85,
      eaves: 5.05,
      ridge: 6.85,
      wall: 'brick:#9e6b54',
      cover: tiles,
      porch: 'canopy',
      garden: 'beds',
      drive: 'none',
      plot: 5.5,
      crossing: 4.53,
      paving: 'concrete',
      flatBacks: true,
      homes: [
        ['w906588828', 'L', { paint: '#374952', garden: 'open' }],
        ['w906588829', 'R', { paint: '#784a41' }],
        ['w906588830', 'L', { paint: '#3a4948', garden: 'open', porch: 'glazed' }],
        ['w906588831', 'R', { paint: '#473830', garden: 'hedge' }],
      ],
    },
  ],
  blocks: [
    [
      'w162923942',
      'store',
      { front: 3, wall: buff, garageDoor: '#dcd9d0', walls: { 3: ['GGGGG'] }, cover: 'felt:#545658' },
    ],
    [
      'w162923920',
      'store',
      { front: 1, wall: buff, garageDoor: '#6b797b', walls: { 1: ['GGGGG'] }, cover: 'felt:#5c5a56' },
    ],
  ],
} satisfies StreetStudy
