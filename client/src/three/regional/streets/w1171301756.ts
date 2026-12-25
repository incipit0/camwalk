import type { StreetStudy } from '../streetStudies'

// Glisson Road between Mill Street and the first pairs below Cross Street.
//
// Measured: eaves, ridges, gables, loft boxes and rear wings, from the
// Environment Agency 1 m height survey flown on 11 December 2019.
//
// Seen: the northern three of the east row, 91 and 95 to 105 in sale photographs,
// the latest of 2026 (onthemarket.com 16839221, rightmove.co.uk 172140500).
//
// Estimates: the walls of the large pairs, which follow Willis Road, the houses
// beside the Cross Street corners, the row next to 91, the pair at the south end,
// all backs and most door colours.
const gault = 'gault:#ab9a76',
  pale = 'gault:#b7a37a',
  red = 'brick:#94604c',
  slate = 'slate:#66686c',
  stone = 'render:#e4ded0',
  white = 'painted:#ebe8de'

export default {
  homes: [
    // West side from the south: three large pairs with gables at their outer ends.
    {
      type: 'gabledVilla',
      thrift: true,
      wall: pale,
      stackWall: pale,
      cover: slate,
      eaves: 6.9,
      ridge: 9.6,
      depth: 8.5,
      heads: [2.65, 5.55],
      lintel: red,
      arch: 'segment',
      doorLintel: true,
      porch: 'recess',
      doorStyle: 'panel',
      band: red,
      bandAt: [3.1, 5.75],
      bandHigh: 0.15,
      bandOn: 'front',
      dentil: red,
      bay: { wide: 2.6, out: 0.7, base: pale, apron: pale, paint: '#e4ded0', moulded: false },
      gables: [{ wide: 3.7, top: 9.4, wall: pale, window: [0.85, 1, 1.1] }],
      upperWindows: [
        [0.18, 0.8, 1],
        [0.38, 0.7, 1],
      ],
      rear: [6.2, 7.7, 'shed'],
      outrigger: false,
      divider: 'wall',
      gardenWall: pale,
      homes: [
        ['w134814866', 'RL', { edge: 2, each: { 0: { paint: '#33493d' }, 1: { paint: '#26282a' } } }],
        ['w134814877', 'RL', { edge: 2, each: { 0: { paint: '#7b2d28' }, 1: { paint: '#31455c' } } }],
        [
          'w134814881',
          'RL',
          {
            edge: 2,
            eaves: 6.6,
            ridge: 8.8,
            gables: [{ wide: 3.6, top: 8.65, wall: pale, window: [0.8, 1, 0.9] }],
            each: { 0: { paint: '#26282a' }, 1: { paint: '#33493d' } },
          },
        ],
      ],
    },
    // Three houses with low bays.
    {
      type: 'redBayRow',
      wall: pale,
      stackWall: pale,
      cover: slate,
      eaves: 6.5,
      ridge: 8.1,
      depth: 8.3,
      heads: [2.5, 5.4],
      rear: [5.8, 7.2, 'shed'],
      outrigger: false,
      gardenWall: pale,
      homes: [
        [
          'w134814865',
          'RLR',
          { edge: 2, each: { 0: { paint: '#31455c' }, 1: { paint: '#7b2d28' }, 2: { paint: '#33493d' } } },
        ],
        // East side, the pair at the south end.
        [
          'w134822934',
          'R',
          { edge: 4, eaves: 6.1, ridge: 8.1, depth: 8.2, rear: [5.6, 7, 'shed'], paint: '#33493d' },
        ],
        [
          'w1466781715',
          'L',
          { edge: 4, eaves: 6.1, ridge: 8.1, depth: 8.2, rear: [5.6, 7, 'shed'], paint: '#26282a' },
        ],
      ],
    },
    // Up to 91, whose two blue doors have white round heads. Rooms over an open
    // carport close the row at the north end.
    {
      type: 'plainRow',
      wall: gault,
      stackWall: gault,
      cover: slate,
      eaves: 6.2,
      ridge: 7.3,
      depth: 7,
      heads: [2.35, 5.1],
      lintel: stone,
      arch: 'flat',
      rear: [5.2, 6.4, 'gable'],
      outrigger: false,
      homes: [
        [
          'w134814869',
          'RLRLC',
          {
            edge: [0, 1],
            // The front bends at the third party wall.
            at: [3.58, 7.16, 10.73, 16.6],
            each: {
              0: { coat: white, paint: '#33493d' },
              1: { coat: white, paint: '#7b2d28' },
              2: { coat: white, paint: '#26282a' },
              3: {
                porch: 'round',
                paint: '#31455c',
                upperWindows: [
                  [0.22, 0.85, 1],
                  [0.75, 0.85, 1],
                ],
              },
              4: {
                doorStyle: 'none',
                stack: 'none',
                lower: [],
                passage: [0.5, 2.05],
                upperWindows: [[0.5, 1.3, 2, undefined, 2]],
                juliet: 'bars',
              },
            },
          },
        ],
      ],
    },
    // 95, 97 and 99 with red arches and courses, 99 white between them.
    {
      type: 'redArchRow',
      wall: pale,
      stackWall: pale,
      cover: slate,
      eaves: 6,
      ridge: 7.2,
      heads: [2.4, 5.05],
      upperWindows: [[0.6, 0.95, 1]],
      outrigger: false,
      homes: [
        [
          'w134814875',
          'RLR',
          {
            edge: 0,
            at: [3.5, 7.1],
            each: {
              0: { paint: '#7b2d28', stack: 'far' },
              1: { paint: '#8a86a8', stack: 'far' },
              2: { paint: '#31455c', stack: 'none', wall: white, sides: pale },
            },
          },
        ],
      ],
    },
    // 101 to 105, built about 1990: small windows below, arched porches, lead boxes.
    {
      type: 'plainRow',
      wall: 'gault:#b08a5f',
      cover: slate,
      eaves: 6.6,
      ridge: 8.3,
      heads: [2.2, 5.45],
      tall: [1, 1.35],
      lintel: 'gault:#b08a5f',
      arch: 'segment',
      porch: 'arch',
      stack: 'none',
      lower: [[0.72, 0.7, 1]],
      upperWindows: [
        [0.3, 0.75, 1],
        [0.62, 0.75, 1],
      ],
      dormers: [[0.5, 1.3, 2]],
      dormerWall: 'zinc:#6d7478',
      outrigger: false,
      homes: [
        [
          'w134814878',
          'LLL',
          { edge: 0, each: { 0: { paint: '#33493d' }, 1: { paint: '#31455c' }, 2: { paint: '#7b2d28' } } },
        ],
      ],
    },
    // East side from Mill Street to Cross Street and the first houses beyond.
    {
      type: 'lintelRow',
      wall: gault,
      stackWall: gault,
      cover: slate,
      eaves: 5.6,
      ridge: 7,
      heads: [2.35, 4.85],
      tall: [1.55, 1.4],
      upperWindows: [[0.62, 0.95, 1]],
      outrigger: { one: 2.6 },
      homes: [
        [
          'w134821392',
          'LLRLRL',
          {
            edge: 2,
            each: {
              0: { wall: 'gault:#94846a', paint: '#33493d' },
              1: { coat: 'render:#e4ded0', paint: '#8b9896', loft: ['box'] },
              2: {
                coat: white,
                paint: '#7b2d28',
                lower: [[0.68, 1.4, 2]],
                upperWindows: [[0.6, 1.4, 2]],
              },
              3: { paint: '#26282a', loft: ['box'] },
              4: { paint: '#31455c', coat: white },
              5: { paint: '#33493d' },
            },
          },
        ],
        [
          'w134821385',
          'RL',
          {
            edge: 2,
            eaves: 5.9,
            ridge: 6.9,
            depth: 6.4,
            rear: 2.6,
            outrigger: false,
            upperWindows: [
              [0.22, 0.78, 1],
              [0.7, 0.98, 1],
            ],
            each: {
              0: { paint: '#33493d' },
              1: { paint: '#7b2d28', walls: { right: { lower: [[0.35, 0.9, 1]], upper: [[0.35, 0.8, 1]] } } },
            },
          },
        ],
        [
          // On the corner, with its door in Cross Street at the end of the row there.
          'w134821386',
          'R',
          {
            edge: 1,
            road: 'w1113762759',
            ridges: 'across',
            eaves: 6.1,
            ridge: 7.8,
            outrigger: false,
            coat: white,
            sides: white,
            paint: '#31455c',
            upperWindows: [
              [0.22, 0.78, 1],
              [0.7, 0.98, 1],
            ],
            walls: { right: { lower: [[0.5, 0.9, 1]], upper: [[0.5, 0.8, 1]] } },
          },
        ],
        [
          'w134821387',
          'C',
          {
            edge: 4,
            eaves: 5.9,
            ridge: 7,
            depth: 6,
            rear: 2.6,
            outrigger: false,
            paint: '#26282a',
            lower: [
              [0.17, 0.98, 1],
              [0.83, 0.98, 1],
            ],
            upperWindows: [
              [0.17, 0.95, 1],
              [0.5, 0.78, 1],
              [0.83, 0.95, 1],
            ],
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
