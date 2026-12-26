import type { StreetStudy } from '../streetStudies'

// Purbeck Road, college side. The 6 August 2014 drawings show the low
// recital room and its large central panel west of the classroom wing.
// https://democracy.cambridge.gov.uk/documents/b8340/140564FUL%20Hills%20Road%20Report%20and%20Drawings%2006th-Aug-2014%2009.30%20Planning.pdf?T=9
// December 2026 OSM outlines, EA range. The slight roof pitch, materials
// and high windows along the service side are estimates. Corfe Close is
// the approach to the two corner outlines opposite. Leave the western
// stretch of Purbeck Road on its existing pavement profile.
export default {
  blocks: [
    [
      'w1206098871',
      'store',
      {
        front: 0,
        eaves: 5.9,
        ridge: 6.24,
        roof: 'gable',
        ridges: 'across',
        cover: 'zinc:#707a7d',
        wall: 'brick:#af6853',
        frame: '#525956',
        trim: '#756d69',
        canopy: 'none',
        usual: ['.'],
        // The 1.35 m path follows the gap, 1.39 m at the narrow end,
        // between this room and the Linda Sinclair classrooms. Turn in
        // the inner court to the middle door of the 1935 assembly hall.
        // Paving is estimated. Both building outlines are unchanged.
        mitrePaths: true,
        paths: [
          [
            [15.04, -1.43],
            [15.28, 17.92],
            [15.33, 19.38],
            [25.32, 20.53],
            [26.27, 28.11],
          ],
        ],
        walls: { 0: ['.n.'], 1: ['.'], 2: ['.'], 3: ['D.W.W.'] },
        clad: { 0: ['.p.'] },
        finishes: { p: 'board:#864735' },
        widths: { 0: [1, 3, 1] },
        sizes: { n: [1.31, 2.58, 2], W: [2.71, 1.1, 4] },
      },
    ],
    // Freestanding low return behind the homes. Use the surveyed ridge,
    // with the broad face looking north into their court.
    [
      'w172138946',
      'councilFlats',
      {
        front: 2,
        floors: 2,
        wall: 'brick:#ab795c',
        eaves: 6.1,
        ridge: 7.7,
        cover: 'concrete:#605249',
        walls: { 2: ['wWwwW', 'wWDwW'], 0: ['wsWsw'] },
        usual: ['s'],
        canopy: 'hood',
        paths: false,
      },
    ],
  ],
  homes: [
    {
      type: 'lowSemi',
      road: 'w4196850',
      edge: 5,
      eaves: 4.8,
      ridge: 7.1,
      depth: 8.44,
      side: [4.74, 6.82, 'cross'],
      garden: 'open',
      drive: 'front',
      heads: [2.19, 4.38],
      tall: [1.13, 1.12],
      homes: [['w172138969', 'R', { paint: '#514743' }]],
    },
    {
      type: 'bungalow',
      road: 'w4196850',
      edge: 5,
      eaves: 4.1,
      ridge: 5.8,
      depth: 8.81,
      rear: 2.79,
      cover: 'concrete:#66564c',
      homes: [['w172139034', 'C', { garden: 'beds', drive: 'front', paint: '#41565e' }]],
    },
  ],
} satisfies StreetStudy
