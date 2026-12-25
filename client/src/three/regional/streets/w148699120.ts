import type { StreetStudy } from '../streetStudies'

// Brookside north of Pemberton Terrace, the corner of Saxon Street, and the
// buildings behind the tall houses. The houses from No. 2 to No. 19 are in
// places/brookside.ts.
//
// Forms, materials, doors and dormers of Nos 20 to 23, of the houses built in
// 1992 to designs by Cound Page, and of the former Cross Keys: New Town and
// Glisson Road Conservation Area Appraisal, Cambridge City Council, draft of
// February 2012. https://democracy.cambridge.gov.uk/documents/s9318
// Eaves and ridges: Environment Agency 1 m survey flown on 11 December 2019.
//
// Estimates: the width of each house, doors and their colours, all backs, the low
// strip beside the Cross Keys, and the whole look of the buildings at the back.
const gault = 'gault:#b7a37a',
  yellow = 'gault:#c9b07c',
  slate = 'slate:#66686c',
  stone = 'render:#e4ded0',
  white = 'painted:#ece8dc'

export default {
  homes: [
    // Nos 20 and 21, with their dormers cut into the eaves
    {
      type: 'tallTownRow',
      floors: 2,
      wall: gault,
      cover: slate,
      eaves: 8,
      ridge: 11.2,
      depth: 9,
      outrigger: false,
      raise: 1.1,
      heads: [3.85, 6.95],
      tall: [1.85, 1.6],
      panes: [3, 2],
      porch: 'round',
      arch: 'gauged',
      lintel: 'gault:#c9b993',
      lower: [[0.68, 1.75, 3]],
      upperWindows: [
        [0.2, 0.95, 1],
        [0.68, 1, 1],
      ],
      stack: 'far',
      homes: [
        [
          'w159706920',
          'L',
          { edge: 3, paint: '#24467a', dormers: [{ at: 0.65, wide: 1.3, lights: 2, up: 0.1 }] },
        ],
        [
          'w430755317',
          'R',
          {
            edge: 3,
            paint: '#6b2a2c',
            dormers: [
              { at: 0.25, wide: 1.2, lights: 2, up: 0.1 },
              { at: 0.72, wide: 1.2, lights: 2, up: 0.1 },
            ],
          },
        ],
      ],
    },
    // No. 22, white bricks and one slate roof over the bay and the door
    {
      type: 'gaultHood',
      thrift: true,
      outrigger: false,
      coat: white,
      cover: slate,
      hood: slate,
      eaves: 6,
      ridge: 7.5,
      depth: 5.4,
      rear: [4.4, 5.6, 'gable'],
      heads: [2.4, 5],
      panes: [3, 2],
      bay: { at: 0.6 },
      garden: 'rail',
      homes: [['w159706927', 'L', { edge: 5, paint: '#2c463c' }]],
    },
    // No. 23, of the early twentieth century
    {
      type: 'infill',
      thrift: true,
      outrigger: false,
      wall: gault,
      cover: slate,
      eaves: 6.3,
      ridge: 8.7,
      roof: 'hip',
      glazing: 'bars',
      frame: '#eceae0',
      lintel: 'brick:#94604c',
      lower: [[0.66, 1.7, 3]],
      upperWindows: [
        [0.24, 1, 2],
        [0.7, 1.3, 2],
      ],
      stack: 'far',
      garden: 'wall',
      drive: 'none',
      homes: [['w159706923', 'L', { edge: 3, paint: '#26282a' }]],
    },
    // Terraces of 1992
    {
      type: 'townHouse',
      thrift: true,
      outrigger: false,
      floors: 3,
      wall: yellow,
      cover: slate,
      eaves: 9.4,
      ridge: 12.1,
      lintel: stone,
      sill: '#ddd8ca',
      band: stone,
      bandAt: [3.1],
      bandOn: 'front',
      heads: [2.6, 5.4],
      tall: [1.6, 1.6],
      glazing: 'sash',
      panes: [3, 2],
      bay: { shape: 'canted', storeys: 1, wide: 2.4, out: 0.6, top: 'parapet', lights: 1, paint: '#e4ded0' },
      lower: [],
      upperWindows: [
        [0.22, 0.95, 1],
        [0.68, 1.2, 1],
      ],
      loft: undefined,
      dormers: [{ at: 0.5, wide: 1.4, lights: 2, roof: 'gable', up: 0.35 }],
      stack: 'far',
      stackWall: yellow,
      garden: 'rail',
      drive: 'none',
      homes: [
        [
          'w159705525',
          'LRLR',
          {
            edge: 3,
            each: {
              0: { paint: '#24467a' },
              1: { paint: '#6b2a2c' },
              2: { paint: '#26282a' },
              3: { paint: '#2c463c' },
            },
          },
        ],
        [
          'w159705520',
          'LRL',
          { edge: 3, each: { 0: { paint: '#6b2a2c' }, 1: { paint: '#24467a' }, 2: { paint: '#26282a' } } },
        ],
      ],
    },
    // The former Cross Keys: a low painted front and a gable behind it
    {
      type: 'lintelRow',
      road: 'w4040788',
      outrigger: false,
      coat: 'painted:#b9c08a',
      cover: slate,
      eaves: 6.7,
      ridge: 8.4,
      heads: [2.35, 5],
      arch: 'segment',
      trim: '#ece8dc',
      stack: 'far',
      pots: 4,
      homes: [
        [
          'w159705519',
          'L',
          {
            edge: 0,
            main: [6.3, 14.2],
            doorStyle: 'none', // The way in is through the low part.
            paint: '#4a3428',
            side: {
              eaves: 3.1,
              roof: 'flat',
              wall: 'painted:#7a5a45',
              trim: '#ece8dc',
              walls: {
                left: {
                  lower: [
                    [0.2, 1.2, 2],
                    [0.8, 1.2, 2],
                  ],
                  door: 0.5,
                },
              },
            },
          },
        ],
      ],
    },
    // Low office strip
    {
      type: 'infill',
      floors: 1,
      thrift: true,
      outrigger: false,
      wall: gault,
      cover: 'felt',
      eaves: 3.2,
      ridge: 3.2,
      lower: [
        [0.5, 1.6, 3],
        [0.82, 1.6, 3],
      ],
      upperWindows: [],
      garden: 'paved',
      homes: [['w159704086', 'L', { edge: 2, paint: '#26282a' }]],
    },
    // Behind the houses
    {
      type: 'lowBungalow',
      wall: gault,
      cover: slate,
      eaves: 3.2,
      ridge: 4.6,
      road: 'w4040790',
      lower: [
        [0.4, 1.4, 2],
        [0.75, 1.4, 2],
      ],
      homes: [['w172026951', 'L', { edge: 4 }]],
    },
    {
      type: 'infill',
      thrift: true,
      outrigger: false,
      wall: gault,
      cover: slate,
      eaves: 5.7,
      ridge: 8.2,
      road: 'w4040790',
      lower: [
        [0.45, 1.3, 2],
        [0.8, 1.3, 2],
      ],
      upperWindows: [
        [0.2, 1.1, 2],
        [0.5, 1.1, 2],
        [0.8, 1.1, 2],
      ],
      homes: [['w172026866', 'L', { edge: 0 }]],
    },
  ],
  blocks: [
    [
      'w172026914',
      'councilFlats',
      {
        front: 7,
        floors: 2,
        eaves: 5.9,
        ridge: 8.1,
        wall: gault,
        cover: slate,
        gutter: '#2f3132',
        lintel: stone,
        street: ['wwwww', 'wDwww'],
        usual: ['w'],
        bars: [{ at: [0, 32, 0, 8.7] }, { at: [-3.2, 6.1, 0, 17.6], eaves: 4.4, ridge: 6.2 }],
      },
    ],
  ],
} satisfies StreetStudy
