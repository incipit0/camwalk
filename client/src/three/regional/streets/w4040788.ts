import type { StreetStudy } from '../streetStudies'

// Saxon Street, the granite lane behind Downing Terrace, and the row round its
// corner in Panton Street.
//
// Measured: eaves, ridges and the changes of roof along the row from the
// Environment Agency 1 m height survey flown on 11 December 2019.
// Seen: geograph 4336898 of 20 May 2007, 1615916 of 19 February 2009, 1943735 of
// 1 July 2010 and 6060341 of 15 February 2019.
// Estimates: the party lines, the backs and the store in the yard.
const brown = 'gault:#93866f'
const slate = 'slate:#5d5f64'

export default {
  homes: [
    {
      // Early cottages on the edge of the setts, sashes of twelve panes, white doors.
      type: 'plainRow',
      eaves: 6,
      ridge: 8.2,
      wall: 'gault:#a4966f',
      cover: slate,
      lintel: 'gault:#b29c6c',
      panes: [3, 2],
      heads: [2.35, 5.1],
      tall: [1.55, 1.5],
      lower: [[0.68, 1, 1]],
      upperWindows: [[0.6, 0.95, 1]],
      paint: '#e6e3d9',
      outrigger: false,
      rear: [2.6, 3.4, 'lean'],
      homes: [
        [
          'w159707524',
          'RLRLR',
          { edge: 4, depth: 7.5, each: { 1: { paint: '#33506a' }, 4: { paint: '#33453f' } } },
        ],
      ],
    },
    {
      // Panton Street from the south: a house set back in ochre render, one with a tall
      // stone bay, three narrow cottages and a taller house on the corner.
      type: 'plainRow',
      road: 'w51824380',
      eaves: 5.4,
      ridge: 7.2,
      depth: 6.6,
      wall: brown,
      cover: slate,
      stackWall: brown,
      heads: [2.35, 4.75],
      tall: [1.55, 1.4],
      lower: [[0.68, 0.95, 1]],
      upperWindows: [[0.68, 0.95, 1]],
      outrigger: false,
      rear: [2.5, 3.2, 'lean'],
      homes: [
        [
          'w172029700',
          'LLRRRL',
          {
            edge: [14, 16],
            at: [5.6, 11.8, 15.3, 18.4, 21.5],
            each: {
              0: {
                coat: 'render:#b39c63',
                sides: 'render:#a39a83',
                garden: 'picket',
                depth: 6.8,
                paint: '#e9e6dc',
              },
              1: {
                bay: {
                  shape: 'canted',
                  storeys: 2,
                  wide: 2.7,
                  out: 0.7,
                  top: 'hip',
                  lights: 1,
                  pier: 0.22,
                  paint: '#d2b37b',
                  base: 'render:#d2b37b',
                  apron: 'render:#d2b37b',
                },
                lower: [],
                upperWindows: [],
                door: 0.95,
                paint: '#7a4a2c',
                garden: 'rail',
                gardenWall: 'gault:#a4966f',
              },
              2: { paint: '#b8342c' },
              3: { paint: '#c06a92', panes: [3, 2] },
              4: { coat: 'painted:#ebe8de', paint: '#2f6f86' },
              5: {
                floors: 3,
                eaves: 7.9,
                ridge: 9.2,
                roof: 'hip',
                depth: 7.2,
                wall: 'painted:#ebe8de',
                upper: brown,
                split: 2.75,
                sides: brown,
                lower: [[0.62, 1.05, 2]],
                upperWindows: [[0.62, 0.9, 1]],
                heads: [2.3, 4.75],
                tall: [1.2, 1.5],
                paint: '#2c3a5c',
                stack: 'door',
                walls: { right: { lower: [[0.6, 0.9, 1]], upper: [[0.6, 0.9, 1]] } },
                rear: [4.5, 5.6, 'gable'],
              },
            },
          },
        ],
      ],
    },
    {
      type: 'garage',
      wall: brown,
      cover: 'slate:#65686e',
      eaves: 2.3,
      ridge: 3,
      ridges: 'along',
      paint: '#3a4a42',
      homes: [['w172029681', 'C', { edge: 3 }]],
    },
  ],
  blocks: [
    // Panton Hall, at the end of a yard off Panton Street: slates, two wide windows and a porch in dusty
    // pink. Geograph 1615921 of 19 February 2009. A low range joins it to the street.
    [
      'w172029718',
      'store',
      {
        front: 1,
        floors: 1,
        roof: 'gable',
        eaves: 3.9,
        ridge: 5.3,
        bars: [
          { edge: 1, deep: 8.7, ridges: 'along' },
          { at: [8.2, 13.1, -10.4, 8.7], eaves: 3, ridge: 4 },
          { at: [7.5, 12.4, -19.8, -10.2], eaves: 3, ridge: 4 },
        ],
        wall: 'gault:#a4966f',
        cover: 'slate:#65686e',
        trim: '#c39a8e',
        frame: '#efece4',
        glazing: 'bars',
        door: '#b98f84',
        walls: { 1: ['WDW'], 2: ['n.d..s..s'] },
        usual: ['.w'],
        sizes: { W: [2.5, 2.1, 4] },
        head: 3.3,
        canopy: 'none',
        paths: false,
      },
    ],
  ],
} satisfies StreetStudy
