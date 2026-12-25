import type { StreetStudy } from '../streetStudies'

// St Eligius Street, both sides from Pemberton Terrace to the cottages behind
// the Christian Science church.
//
// Measured: eaves, ridges and the two gables of number 6, from the Environment
// Agency 1 m height survey flown on 11 December 2019.
//
// Seen: numbers 2 and 4 in pale gault with red arches, and 1 to 11 with stone
// heads and paired doors, in views of about 2018.
// https://capturingcambridge.org/projects/newtown/st-eligius-street/
// A view along St Anthony's Walk shows the red wall, white windows and slates of
// the house opposite its end.
//
// Estimates: number 6 below its roofs, the three small houses, all backs and
// most door colours. The mapped fronts of 1 to 11 leave no room for the shallow
// front gardens of the photographs.
const gault = 'gault:#ab9a76',
  slate = 'slate:#66686c'

export default {
  homes: [
    // From the south: number 6 with two gables, a low link, then 4 and 2.
    {
      type: 'redArchRow',
      wall: 'gault:#cdb98c',
      cover: slate,
      depth: 9,
      garden: 'paved',
      outrigger: false,
      rear: [2.8, 3.6, 'lean'],
      homes: [
        [
          'w172029703',
          'RLCRL',
          {
            edge: 3,
            at: [7.2, 14.3, 18.4, 24.8],
            each: {
              0: {
                wall: gault,
                ridges: 'each',
                eaves: 6.5,
                ridge: 8.8,
                heads: [2.6, 5.4],
                paint: '#26282a',
                gableWindows: [[0.5, 0.8, 1, 7.7, 0.9]],
              },
              1: {
                wall: gault,
                ridges: 'each',
                eaves: 6.5,
                ridge: 8.4,
                heads: [2.6, 5.4],
                paint: '#26282a',
                gableWindows: [[0.5, 0.8, 1, 7.5, 0.9]],
              },
              2: {
                wall: gault,
                eaves: 5,
                ridge: 6.1,
                stack: 'none',
                doorStyle: 'none',
                lower: [[0.5, 1, 1]],
                upperWindows: [[0.5, 1, 1]],
              },
              3: {
                eaves: 5.3,
                ridge: 7.4,
                dentil: 'brick:#94604c',
                cogged: 'eaves',
                paint: '#2a4fa8',
                porch: 'round',
                bay: {
                  shape: 'canted',
                  storeys: 1,
                  wide: 2.3,
                  out: 0.5,
                  top: 'hip',
                  lights: 1,
                  paint: '#dccfb2',
                },
                lower: [],
              },
              4: {
                eaves: 5.3,
                ridge: 7.4,
                dentil: 'brick:#94604c',
                cogged: 'eaves',
                paint: '#b0762f',
                porch: 'round',
                bay: {
                  shape: 'canted',
                  storeys: 1,
                  wide: 2.3,
                  out: 0.5,
                  top: 'hip',
                  lights: 1,
                  paint: '#dccfb2',
                },
                lower: [],
              },
            },
          },
        ],
      ],
    },
    // Numbers 1 to 11, once Pemberton Cottages, from Coronation Street.
    {
      type: 'lintelRow',
      wall: gault,
      cover: slate,
      eaves: 5.3,
      ridge: 7.5,
      depth: 7.6,
      porch: 'round',
      keystone: true,
      band: 'render:#d8c8a2',
      bandAt: [3.35],
      bandHigh: 0.16,
      bandOn: 'front',
      dentil: gault,
      cogged: 'eaves',
      lower: [[0.7, 1.3, 2]],
      rear: [4.4, 5.6, 'shed'],
      homes: [
        [
          'w172029726',
          'RLRLRL',
          {
            edge: 16,
            each: {
              0: { paint: '#e8e6de', lintel: 'render:#a9b09c' },
              1: { paint: '#e8e6de', lintel: 'render:#a9b09c' },
              2: { paint: '#8b9896' },
              3: { paint: '#e8e6de' },
              4: { paint: '#e8e6de' },
              5: { paint: '#8b9896', lintel: 'render:#a9b09c' },
            },
          },
        ],
      ],
    },
    // Three small houses behind the church.
    {
      type: 'plainRow',
      wall: gault,
      cover: slate,
      eaves: 4.5,
      ridge: 5.9,
      heads: [2.15, 4.05],
      tall: [1.35, 1.15],
      rear: [2.4, 3.2, 'lean'],
      outrigger: false,
      homes: [
        ['w1194033266', 'R', { edge: 3, paint: '#33493d' }],
        ['w1194033268', 'L', { edge: 3, paint: '#7b2d28', coat: 'painted:#ebe8de' }],
        ['w186299971', 'L', { edge: 3, paint: '#31455c', eaves: 4.2, ridge: 5.4 }],
      ],
    },
  ],
  blocks: [
    // House or offices in red brick on the west side. The survey shows an L with
    // one hipped roof and a low part in its corner.
    [
      'w172026860',
      'councilFlats',
      {
        front: 3,
        floors: 2,
        eaves: 6.4,
        ridge: 8.4,
        roof: 'hip',
        wall: 'brick:#94604c',
        cover: slate,
        gutter: '#2f3132',
        glazing: 'bars',
        usual: ['w'],
        sizes: { w: [1.25, 1.25, 2] },
        walls: { 3: ['wwwwww', 'wwwDww'] },
        bars: [
          { edge: 3, deep: 7.4 },
          { at: [4.3, 14.7, 0, 18.1], ridges: 'across' },
          { at: [14.4, 23.3, 7.2, 11.5], roof: 'flat', eaves: 3 },
        ],
      },
    ],
  ],
} satisfies StreetStudy
