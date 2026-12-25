import type { StreetStudy } from '../streetStudies'

// Pemberton Place, the south side of Saxon Street, and the west end of Lensfield
// Road.
//
// The villas of gault brick with tall canted bays of limestone, the scribed
// render of the former Spread Eagle and the houses of 1992 in Saxon Street: New
// Town and Glisson Road Conservation Area Appraisal, Cambridge City Council,
// draft of February 2012. https://democracy.cambridge.gov.uk/documents/s9318
// Eaves, ridges and lower parts: Environment Agency 1 m survey, 11 December 2019.
//
// Estimates: party lines, doors, window sizes, all backs, and the look of the
// three small buildings in Pemberton Place.
const gault = 'gault:#b7a37a',
  yellow = 'gault:#c9b07c',
  slate = 'slate:#66686c',
  stone = 'render:#e4ded0',
  lensfield = 'w874663932',
  saxon = 'w4040788'

export default {
  homes: [
    {
      type: 'tallTownRow',
      road: lensfield,
      wall: gault,
      cover: slate,
      eaves: 11,
      ridge: 13.4,
      raise: 0.9,
      heads: [3.75, 7.1],
      tall: [2, 1.8],
      bay: {
        shape: 'canted',
        storeys: 2,
        wide: 2.7,
        out: 0.8,
        top: 'flat',
        lights: 1,
        pier: 0.2,
        moulded: true,
        paint: '#e6dcc4',
        base: stone,
        apron: stone,
      },
      cellar: [],
      lower: [],
      upperWindows: [
        [0.2, 0.95, 1],
        [0.68, 1.1, 1],
      ],
      porch: 'round',
      keystone: true,
      outrigger: false,
      garden: 'rail',
      homes: [
        [
          'w159704093',
          'LLL',
          { edge: 2, each: { 0: { paint: '#24467a' }, 1: { paint: '#26282a' }, 2: { paint: '#2c463c' } } },
        ],
        [
          'w159704091',
          'L',
          { edge: 2, eaves: 10, ridge: 12.7, ridges: 'across', heads: [3.6, 6.7], paint: '#6b2a2c' },
        ],
      ],
    },
    // The former Spread Eagle: a low front before the tall part
    {
      type: 'plainRow',
      road: lensfield,
      coat: 'render:#e0d6bd',
      cover: slate,
      floors: 3,
      eaves: 8.3,
      ridge: 10.1,
      setBack: 4,
      depth: 10.6,
      rear: 5.7,
      outrigger: false,
      heads: [2.4, 5.2],
      upperWindows: [
        [0.25, 0.95, 1],
        [0.75, 0.95, 1],
      ],
      homes: [
        [
          'w159704089',
          'L',
          {
            edge: 2,
            doorStyle: 'none',
            add: [
              {
                at: [0, 6.94, -4, 0],
                wing: {
                  eaves: 3.2,
                  roof: 'flat',
                  trim: '#26282a',
                  paint: '#26282a',
                  walls: {
                    front: {
                      lower: [
                        [0.22, 1.5, 2],
                        [0.78, 1.5, 2],
                      ],
                      door: 0.5,
                    },
                  },
                },
              },
            ],
          },
        ],
      ],
    },
    // Saxon Street, 1992
    {
      type: 'infill',
      road: saxon,
      thrift: true,
      outrigger: false,
      wall: yellow,
      cover: slate,
      eaves: 5.7,
      ridge: 8.2,
      roof: 'hip',
      glazing: 'sash',
      panes: [3, 2],
      frame: '#eceae0',
      lintel: stone,
      sill: '#ddd8ca',
      heads: [2.35, 5],
      tall: [1.45, 1.4],
      lower: [[0.68, 1.15, 1]],
      upperWindows: [
        [0.24, 0.85, 1],
        [0.7, 1, 1],
      ],
      stack: 'far',
      stackWall: yellow,
      pots: 4,
      garden: 'paved',
      homes: [
        [
          'w159707507',
          'LRLRLRLR',
          {
            edge: 2,
            each: {
              0: { paint: '#24467a' },
              1: { paint: '#6b2a2c' },
              2: { paint: '#26282a' },
              3: { paint: '#2c463c' },
              4: { paint: '#6b2a2c' },
              5: { paint: '#24467a' },
              6: { paint: '#2c463c' },
              7: { paint: '#26282a' },
            },
          },
        ],
      ],
    },
    // Small buildings in Pemberton Place
    {
      type: 'infill',
      thrift: true,
      outrigger: false,
      wall: gault,
      cover: slate,
      garden: 'paved',
      homes: [
        [
          'w159708248',
          'L',
          {
            edge: 0,
            eaves: 4.6,
            ridge: 5.6,
            heads: [2.2, 4.4],
            tall: [1.2, 1],
            lower: [
              [0.45, 1.2, 2],
              [0.8, 1.2, 2],
            ],
            upperWindows: [
              [0.3, 1.1, 2],
              [0.72, 1.1, 2],
            ],
            paint: '#26282a',
          },
        ],
        ['w159708251', 'L', { edge: 1, eaves: 5.3, ridge: 5.3, cover: 'felt', paint: '#24467a' }],
      ],
    },
    {
      type: 'lowBungalow',
      wall: gault,
      cover: slate,
      eaves: 3.5,
      ridge: 5.1,
      garden: 'paved',
      homes: [['w159708252', 'L', { edge: 0, depth: 9, side: 3.4, paint: '#2c463c' }]],
    },
  ],
} satisfies StreetStudy
