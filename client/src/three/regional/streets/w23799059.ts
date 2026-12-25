import type { StreetStudy } from '../streetStudies'

// Bateman Street: small houses at the corner of St Eligius Street, the backs and
// ends of two terraces in Panton Street, and buildings of the Botanic Garden.
//
// Eaves, ridges and the change of height along both terraces: Environment Agency
// 1 m survey flown on 11 December 2019. Materials and types: New Town and Glisson
// Road Conservation Area Appraisal, Cambridge City Council, draft of February 2012.
// https://democracy.cambridge.gov.uk/documents/s9318
//
// Estimates: party lines, doors, windows and backs of every house, and the whole
// look of the buildings in the garden.
const gault = 'gault:#b7a37a',
  brown = 'gault:#a59374',
  slate = 'slate:#66686c',
  pale = 'gault:#c9b993',
  eligius = 'w148699123',
  panton = 'w4040782'

export default {
  homes: [
    // Three small houses of one and a half storeys
    {
      type: 'plainRow',
      road: eligius,
      wall: brown,
      cover: slate,
      eaves: 4,
      ridge: 5.9,
      heads: [2.1, 3.8],
      tall: [1.25, 0.95],
      depth: 7.2,
      lintel: pale,
      outrigger: false,
      pots: 4,
      homes: [
        ['w172026863', 'L', { edge: 3, paint: '#24467a' }],
        ['w172026908', 'R', { edge: 4, paint: '#26282a', coat: 'painted:#ece8dc' }],
        ['w172026874', 'L', { edge: 3, paint: '#6b2a2c' }],
      ],
    },
    {
      type: 'cottage',
      thrift: true,
      outrigger: false,
      road: eligius,
      wall: gault,
      cover: slate,
      eaves: 5.4,
      ridge: 7,
      ridges: 'across',
      garden: 'paved',
      homes: [['w172026865', 'L', { edge: 3, paint: '#2c463c' }]],
    },
    // Panton Street, west side
    {
      type: 'roundDoorRow',
      road: panton,
      wall: brown,
      cover: slate,
      eaves: 6.1,
      ridge: 8.3,
      heads: [2.45, 5.1],
      tall: [1.6, 1.5],
      lintel: pale,
      depth: 8.3,
      rear: 5,
      outrigger: false,
      garden: 'rail',
      divider: 'rail',
      homes: [
        [
          'w172026893',
          'LRLRLRLR',
          {
            edge: 13,
            at: [5.6, 11.4, 17, 22.6, 28.2, 33.7, 39.2],
            each: {
              0: { paint: '#24467a' },
              1: { paint: '#26282a' },
              2: { eaves: 6.5, ridge: 8.7, paint: '#6b2a2c' },
              3: { eaves: 6.5, ridge: 8.7, paint: '#2c463c' },
              4: { paint: '#26282a' },
              5: { paint: '#24467a' },
              6: { paint: '#2c463c' },
              7: { paint: '#6b2a2c' },
            },
          },
        ],
      ],
    },
    // Panton Street, east side: two houses of two storeys and three of three
    {
      type: 'tallTownRow',
      road: panton,
      wall: gault,
      cover: slate,
      eaves: 9.6,
      ridge: 12.6,
      depth: 8.7,
      rear: 5,
      outrigger: false,
      garden: 'paved',
      homes: [
        [
          'w172026955',
          'LRLRL',
          {
            edge: 13,
            at: [5.8, 11.6, 18.6, 25.6],
            each: {
              0: {
                floors: 2,
                eaves: 7.1,
                ridge: 9.5,
                heads: [2.9, 5.9],
                raise: 0.35,
                cellar: [],
                paint: '#26282a',
              },
              1: {
                floors: 2,
                eaves: 7.1,
                ridge: 9.5,
                heads: [2.9, 5.9],
                raise: 0.35,
                cellar: [],
                paint: '#24467a',
              },
              2: { heads: [3.1, 6.2], paint: '#2c463c' },
              3: { heads: [3.1, 6.2], paint: '#6b2a2c' },
              4: { heads: [3.1, 6.2], paint: '#26282a' },
            },
          },
        ],
      ],
    },
    // House and sheds of the Botanic Garden
    {
      type: 'infill',
      thrift: true,
      outrigger: false,
      wall: gault,
      cover: 'plain:#6b473b',
      eaves: 5,
      ridge: 7.6,
      roof: 'hip',
      glazing: 'bars',
      frame: '#eceae0',
      side: 3,
      rear: 3,
      garden: 'none',
      homes: [['w138142298', 'L', { edge: 8, depth: 8.3, paint: '#2c463c' }]],
    },
    {
      type: 'lowBungalow',
      garden: 'none',
      homes: [
        [
          'w138142310',
          'L',
          { edge: 0, eaves: 2.9, ridge: 4, wall: 'board:#6d5641', cover: 'felt:#4d4a46', paint: '#2c463c' },
        ],
        ['w138142312', 'L', { edge: 4, eaves: 3.8, ridge: 5.6, wall: gault, cover: slate, paint: '#2c463c' }],
        [
          'w1557646448',
          'C',
          {
            edge: 3,
            eaves: 3.4,
            ridge: 3.4,
            wall: 'board:#6d5641',
            cover: 'felt:#4d4a46',
            paint: '#2c463c',
            lower: [
              [0.14, 1.8, 3],
              [0.32, 1.8, 3],
              [0.68, 1.8, 3],
              [0.86, 1.8, 3],
            ],
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
