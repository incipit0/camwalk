import type { StreetStudy } from '../streetStudies'

// Cross Street from Covent Garden to Mawson Road, both sides.
//
// Measured: eaves, ridges, chimneys and rear wings, from the Environment Agency
// 1 m height survey flown on 11 December 2019.
//
// No photograph of these fronts was found. They follow the rows of the same height
// and date in Mill Street and Covent Garden. Doors, courses, colours and backs are
// estimates.
const gault = 'gault:#ab9a76',
  brown = 'gault:#94846a',
  red = 'brick:#94604c',
  slate = 'slate:#66686c',
  stone = 'render:#e4ded0',
  white = 'painted:#ebe8de'

export default {
  homes: [
    {
      type: 'lintelRow',
      wall: gault,
      stackWall: gault,
      cover: slate,
      eaves: 5.8,
      ridge: 7.5,
      heads: [2.4, 4.95],
      outrigger: { two: 2.8, one: 2, eaves: 4.2, ridge: 5.2 },
      homes: [
        // North side, west of Glisson Road.
        [
          'w134819185',
          'LRLR',
          {
            edge: 3,
            eaves: 5.9,
            ridge: 7.6,
            ridgeAt: 2.9,
            rearEaves: 5.2,
            each: {
              0: { paint: '#33493d' },
              1: { paint: '#7b2d28' },
              2: { paint: '#e2ded2', coat: white },
              3: { paint: '#26282a' },
            },
          },
        ],
        // South side, on both sides of Glisson Road.
        [
          'w134819187',
          'RL',
          { edge: 1, ridge: 7.7, each: { 0: { paint: '#31455c' }, 1: { paint: '#33493d' } } },
        ],
        [
          'w134819190',
          'RLRL',
          {
            edge: 1,
            each: {
              0: { paint: '#26282a' },
              1: { paint: '#7b2d28' },
              2: { paint: '#33493d', coat: white },
              3: { paint: '#e2ded2' },
            },
          },
        ],
      ],
    },
    {
      type: 'plainRow',
      wall: brown,
      stackWall: brown,
      cover: slate,
      eaves: 5.5,
      ridge: 6.9,
      heads: [2.3, 4.75],
      lintel: stone,
      arch: 'flat',
      outrigger: { two: 2.6, one: 1.8, eaves: 4, ridge: 5 },
      homes: [
        [
          'w134819191',
          'RLRLR',
          {
            edge: 1,
            each: {
              0: { paint: '#31455c' },
              1: { paint: '#33493d' },
              2: { paint: '#e2ded2' },
              3: { paint: '#7b2d28', coat: white },
              4: { paint: '#26282a' },
            },
          },
        ],
        [
          'w134819188',
          'LRLRLR',
          {
            edge: 5,
            depth: 6.6,
            each: {
              0: { paint: '#7b2d28' },
              1: { paint: '#33493d', coat: white },
              2: { paint: '#26282a' },
              3: { paint: '#e2ded2' },
              4: { paint: '#31455c' },
              5: { paint: '#33493d' },
            },
          },
        ],
      ],
    },
    // Mawson Road, west side at the Cross Street corner.
    {
      type: 'redArchRow',
      road: 'w143954794',
      wall: gault,
      stackWall: gault,
      cover: slate,
      eaves: 5.8,
      ridge: 7.5,
      lintel: red,
      heads: [2.4, 5],
      outrigger: false,
      depth: 6.4,
      rear: 2.6,
      homes: [
        [
          'w134819184',
          'RLR',
          {
            edge: [0, 1],
            each: {
              0: { paint: '#33493d' },
              1: { paint: '#7b2d28' },
              2: {
                paint: '#31455c',
                walls: { right: { lower: [[0.6, 0.9, 1]], upper: [[0.6, 0.8, 1]] } },
              },
            },
          },
        ],
      ],
    },
  ],
  blocks: [
    // Two-storey store behind black gates, with a flat wing along its yard.
    [
      'w1568884565',
      'councilFlats',
      {
        front: 5,
        floors: 1,
        eaves: 4.8,
        ridge: 5.8,
        head: 2.4,
        wall: gault,
        cover: slate,
        gutter: '#2f3132',
        frame: '#26282a',
        garageDoor: '#26282a',
        bars: [
          { at: [-0.1, 8.5, 0, 10.9], roof: 'gable', ridges: 'along', eaves: 4.8, ridge: 5.8 },
          { at: [5.4, 8.8, 10.9, 18.1], roof: 'flat', eaves: 3.3 },
        ],
        walls: { 5: ['wG'], 4: ['.'], 0: ['.'] },
        usual: ['w'],
        sizes: { w: [1.1, 1.2, 2], G: [2.6, 2.4, 2] },
        lintel: red,
      },
    ],
  ],
} satisfies StreetStudy
