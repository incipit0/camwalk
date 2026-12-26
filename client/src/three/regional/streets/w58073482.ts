import type { StreetStudy } from '../streetStudies'

// Rock Road south of Hartington Grove, looking south towards Blinco Grove.
// The 2021 trail places the broad post-war houses on the nursery site, then a
// red-fronted Victorian terrace north of the library and the late-1920s pair
// south of it. The library itself is w171422730 under blocks/.
// https://friendsofrockroadlibrary.wordpress.com/wp-content/uploads/2021/11/coleridge_frrl_kyp_quiz_4.pdf#page=2
// EA 1 m regional survey ranges, paired across party walls. Missing roof on
// w172167230 follows its neighbour. Door positions, colour, gardens, lights,
// terrace divisions and rear heights are estimates from the mapped wings.
const stock = 'gault:#bba77f'
const red = 'brick:#a96550'
export default {
  posts: [
    [0, 1, 24.8, 'lamp'],
    [0, -1, 47.6, 'pole'],
    [0, 1, 76.9, 'lamp'],
    [0, -1, 108.2, 'lamp'],
  ],
  blocks: [
    // The Rock Road addresses either side of the junction both turn onto
    // Blinco. Keep their cut corners. The east one was a shop (2021 trail,
    // p. 2), with large windows on its returns. No current shop inferred.
    [
      'w172167280',
      'councilFlats',
      {
        front: 4,
        floors: 2,
        eaves: 7,
        ridge: 8.5,
        roof: 'hip',
        cover: 'slate:#615e5b',
        wall: 'gault:#bca57b',
        bands: [
          [3.04, 0.19, red],
          [6.57, 0.16, red],
        ],
        lintel: red,
        glazing: 'bars',
        head: 2.79,
        frame: '#e4e1d1',
        sizes: { w: [1.08, 1.68, 2], W: [2.04, 2.1, 3] },
        canopy: 'none',
        door: '#2d443a',
        walls: {
          0: ['n', 'D'],
          1: ['wwwww', 'WWwww'],
          2: ['w.w', 'w.w'],
          3: ['w.w.w.', 'w.w.ww'],
          4: ['ww', 'WW'],
        },
        stacks: [
          [3.4, 3.16, 4],
          [3.4, 10.78, 3],
        ],
        paths: false,
      },
    ],
    [
      'w172167170',
      'councilFlats',
      {
        front: 3,
        floors: 2,
        eaves: 5.6,
        ridge: 6.9,
        roof: 'hip',
        wall: 'brick:#a37358',
        cover: 'concrete:#68584d',
        walls: { 0: ['n'], 1: ['wWw'], 2: ['w'], 3: ['WnW', 'WDW'], 4: ['ww.W'], 5: ['w.w'] },
        door: '#495760',
        glazing: 'top',
      },
    ],
  ],
  homes: [
    // Four of seven houses on the Hobdays site. The other three turn the
    // corner into Hartington Grove (see w486177983).
    {
      type: 'lowSemi',
      edge: 3,
      eaves: 5.75,
      ridge: 7.4,
      depth: 9.4,
      wall: 'gault:#bb9f72',
      cover: 'concrete:#554e48',
      porch: 'canopy',
      lower: [
        [0.38, 1.21, 2],
        [0.71, 3.34, 4],
      ],
      upperWindows: [
        [0.18, 1.65, 2],
        [0.45, 1.12, 2],
        [0.74, 2.96, 4],
      ],
      drive: 'front',
      paving: 'concrete',
      homes: [
        ['w172167316', 'L', { garden: 'hedge', paint: '#35565c', flank: 'hedge' }],
        ['w172167184', 'R', { garden: 'open', panels: 'board:#724637', paint: '#e8e5d3' }],
        ['w172167238', 'L', { eaves: 5.6, wall: 'gault:#b8a585', garden: 'beds', paint: '#505c64' }],
        ['w172167230', 'R', { eaves: 5.6, wall: 'gault:#b8a585', garden: 'hedge', loft: ['light'] }],
      ],
    },
    {
      type: 'stoneBayRow',
      edge: 11,
      eaves: 6.3,
      ridge: 8.4,
      depth: 8.2,
      wall: red,
      sides: stock,
      stackWall: stock,
      heads: [2.58, 5.36],
      bay: { wide: 2.51, lights: 2 },
      garden: 'rail',
      paving: 'tiles',
      rear: [
        [4.5, [5.23, 6.35, 'gable']],
        [4, [2.53, 3.12, 'lean']],
      ],
      homes: [
        [
          'w172167283',
          'RLRL',
          {
            each: {
              0: { paint: '#273e42', garden: 'wall' },
              1: { garden: 'privet' },
              2: { paint: '#693938' },
              3: { paint: '#29485a', doorStyle: 'stained', plaque: [0.31, 3.24], piers: 'cap' },
            },
          },
        ],
      ],
    },
    {
      type: 'baySemi',
      edge: 3,
      depth: 8.65,
      eaves: 5.92,
      ridge: 7.9,
      wall: 'brick:#a16a51',
      upper: 'dash:#ddceb2',
      garden: 'privet',
      drive: 'none',
      rear: [
        [3.25, [5.26, 6.08, 'gable']],
        [2.6, [2.48, 3.05, 'lean']],
      ],
      bay: { wide: 2.9, lights: 3 },
      porch: 'arch',
      panes: [2, 1],
      homes: [
        ['w172167186', 'L', { paint: '#533c31', garden: 'wall' }],
        ['w176963026', 'R', { paint: '#2e5354', paving: 'tiles' }],
      ],
    },

    // West side. Both long terraces present their short ends to Marshall
    // Road. Follow the long straight elevation opposite the east gardens.
    {
      type: 'redBayRow',
      edge: 21,
      eaves: 6.2,
      ridge: 8.3,
      depth: 8.15,
      wall: stock,
      heads: [2.58, 5.34],
      bay: { wide: 2.45 },
      garden: 'wall',
      paving: 'tiles',
      rear: [
        [4.36, [5.17, 6.14, 'gable']],
        [3.9, [2.41, 2.95, 'lean']],
      ],
      homes: [
        [
          'w172167344',
          'RLRLRLRLR',
          {
            at: [5.6, 10.4, 15.7, 22, 28.6, 34.3, 39.8, 45.2],
            each: {
              0: { garden: 'rail', paint: '#314a4c', flank: 'wall' },
              1: { paint: '#7f3930' },
              2: { garden: 'privet', loft: ['light'] },
              3: { coat: 'painted:#ede6d9', paint: '#495b62' },
              4: { paint: '#2d3a46', garden: 'rail' },
              5: { paint: '#7f4d34' },
              6: { loft: ['lights'], paint: '#2e4a3b' },
              7: { garden: 'privet', paint: '#43444c' },
              8: { flank: 'hedge', garden: 'wall', piers: 'cap' },
            },
          },
        ],
      ],
    },
    {
      type: 'stoneBayRow',
      edge: 3,
      eaves: 6.4,
      ridge: 8.6,
      depth: 7.7,
      wall: 'gault:#b5a079',
      band: red,
      bandAt: [3.12],
      heads: [2.57, 5.48],
      bay: { wide: 2.61, lights: 2 },
      rear: [
        [4.3, [5.3, 6.08, 'gable']],
        [3.8, [2.39, 2.98, 'lean']],
      ],
      homes: [
        [
          'w172167276',
          'LRL',
          {
            each: {
              0: { paint: '#444c41', garden: 'privet' },
              1: { paint: '#415467', garden: 'rail' },
              2: { flank: 'wall', paint: '#793931' },
            },
          },
        ],
      ],
    },
    {
      type: 'gaultBay',
      eaves: 5.65,
      ridge: 8.34,
      depth: 8.95,
      wall: stock,
      band: red,
      porch: 'round',
      piers: 'cap',
      flatBacks: true,
      drive: 'none',
      homes: [
        ['w172167232', 'R', { edge: 3, garden: 'hedge', paint: '#65382d', rear: [4.87, 5.84, 'gable'] }],
        [
          'w176976386',
          'L',
          { edge: 1, garden: 'rail', paint: '#214b48', rear: [2.5, 3.14, 'lean'], loft: ['dormer'] },
        ],
      ],
    },
  ],
} satisfies StreetStudy
