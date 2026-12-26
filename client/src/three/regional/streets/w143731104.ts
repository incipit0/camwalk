import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Rustat Road at Flamsteed Road. The East Area Committee on 22 June 2006
// describes the two-storey hipped pairs, shallow lean-tos and a conservatory
// on the west side. It does not establish which extension survives.
// https://democracy.cambridge.gov.uk/Data/East%20Area%20Committee/20060622/Agenda/Item%2010.6%20-%2025%20Rustat%20Road.pdf
// Use the original stepped wall lines and EA 1 m regional height ranges.
// Match the other half of a pair where the survey misses one roof. The
// colours, projection heights, porches, garden fronts and lamps are estimates.
const brown = 'plain:#615047',
  warm = 'brick:#995f48',
  pale = 'gault:#c0ab80'
const west = {
  cover: brown,
  wall: warm,
  upper: 'dash:#ddd4be',
  sides: 'brick:#a47257',
  stackWall: 'brick:#965c4b',
  trim: '#eae7dc',
  gutter: '#3d3b38',
  lower: [],
  upperWindows: [[0.12, 0.86, 2]],
  door: 1.05,
  porch: 'hood',
  garden: 'privet',
  gardenWall: warm,
  divider: 'hedge',
  paving: 'gravel',
  drive: 'side',
  screen: true,
  flatBacks: true,
} satisfies HomeChange
const east = {
  wall: 'brick:#a56d54',
  sides: pale,
  upper: 'dash:#d8c8aa',
  split: 2.91,
  cover: 'plain:#6e4d40',
  garden: 'wall',
  gardenWall: warm,
  paving: 'block',
  drive: 'front',
  divider: 'hedge',
  screen: true,
  flatBacks: true,
} satisfies HomeChange
const lean = [2.45, 3.34, 'lean'] satisfies HomeChange['rear']

export default {
  posts: [
    [2, -1, 21, 'lamp'],
    [1, 1, 76, 'lamp'],
    [1, -1, 43, 'lamp'],
  ],
  homes: [
    // West side. Each wing comes forward on the stepped outline. Keep the
    // recess for the door and the pair of tall hipped fronts either side.
    {
      ...west,
      type: 'wingPair',
      edge: [0, 2],
      eaves: 6.1,
      ridge: 9.02,
      depth: 9.85,
      front: [5.68, 7.62, 'hip'],
      rear: lean,
      homes: [['w172508651', 'R', { paint: '#274642' }]],
    },
    {
      ...west,
      type: 'wingPair',
      eaves: 6.13,
      ridge: 9.15,
      depth: 9.92,
      front: [5.7, 7.78, 'hip'],
      rear: lean,
      homes: [
        ['w172508644', 'R', { edge: [0, 2], paint: '#335262', garden: 'hedge', drive: 'front' }],
        [
          'w172508643',
          'L',
          {
            edge: [2, 4],
            paint: '#753535',
            paving: 'block',
            rear: [
              [1.62, lean],
              [3.4, 2.77],
            ],
          },
        ],
      ],
    },
    {
      ...west,
      type: 'wingPair',
      edge: [0, 2],
      eaves: 6.11,
      ridge: 9.06,
      depth: 9.38,
      front: [5.77, 7.5, 'hip'],
      upper: 'render:#e5dfcf',
      homes: [
        ['w172508642', 'R', { paint: '#463b36', garden: 'wall', paving: 'concrete' }],
        ['w172508646', 'L', { paint: '#2b443b', garden: 'hedge' }],
      ],
    },
    {
      type: 'detached',
      edge: 2,
      eaves: 5.72,
      ridge: 8.12,
      depth: 10.79,
      rear: lean,
      wall: 'render:#ddd7c6',
      cover: 'plain:#685349',
      porch: 'gable',
      bay: { shape: 'bow', wide: 2.96, out: 0.64, top: 'hip', lights: 4, at: 0.69 },
      garden: 'open',
      drive: 'front',
      paving: 'block',
      paint: '#39526b',
      flatBacks: true,
      homes: [['w172508650', 'R']],
    },
    // Recessed outer doors, with a broad single-storey projection behind
    // the hips. The two rear extensions have different coverings.
    {
      ...west,
      type: 'wingPair',
      eaves: 5.97,
      ridge: 8.95,
      depth: 8.78,
      front: [5.61, 7.29, 'hip'],
      stack: 'far',
      upper: 'dash:#d2c5b0',
      homes: [
        [
          'w172508653',
          'L',
          {
            edge: [0, 2],
            paint: '#823939',
            drive: 'front',
            paving: 'block',
            rear: { eaves: 2.45, ridge: 3.15, roof: 'lean', glazed: true },
          },
        ],
        ['w172508636', 'R', { edge: [2, 4], paint: '#33453f', garden: 'wall', rear: lean }],
      ],
    },
    // The long central front of the next house extends almost five metres
    // beyond its side rooms. Use those setbacks for the two side roofs.
    {
      type: 'paleSemi',
      edge: 2,
      eaves: 5.61,
      ridge: 8.5,
      depth: 12.1,
      side: [4.96, 6.08, 'hip'],
      rear: lean,
      garden: 'hedge',
      drive: 'front',
      paving: 'gravel',
      stack: 'middle',
      flatBacks: true,
      homes: [['w172508652', 'L', { paint: '#454955' }]],
    },
    {
      type: 'tiledSemi',
      edge: 0,
      eaves: 6.19,
      ridge: 9.43,
      depth: 10.28,
      wall: 'brick:#a56b53',
      bay: { wide: 2.35, at: 0.69 },
      garden: 'wall',
      gardenWall: warm,
      drive: 'front',
      paving: 'concrete',
      flatBacks: true,
      homes: [
        ['w172508637', 'R', { paint: '#6b3034' }],
        ['w172508648', 'L', { paint: '#344655', side: [4.86, 5.77, 'hip'], garden: 'hedge', porch: 'hood' }],
      ],
    },
    {
      ...west,
      type: 'wingPair',
      edge: [0, 2],
      eaves: 5.36,
      ridge: 7.5,
      depth: 9,
      front: [5.12, 6.58, 'hip'],
      stack: 'middle',
      upper: 'render:#e4decf',
      homes: [
        ['w172508641', 'R', { paint: '#3e5143', garden: 'hedge' }],
        [
          'w172508647',
          'L',
          {
            paint: '#393b47',
            garden: 'open',
            drive: 'front',
            paving: 'block',
            door: 2.09,
            lower: [[0.39, 1.52, 3]],
            upperWindows: [
              [0.19, 1.07, 2],
              [0.41, 1.46, 3],
            ],
          },
        ],
      ],
    },

    // East side north of the junction. The long back wings alternate ends.
    {
      ...east,
      type: 'gabletSemi',
      edge: 4,
      eaves: 5.85,
      ridge: 8.42,
      depth: 10.39,
      stack: 'far',
      rear: [2.62, 3.56, 'gable'],
      bay: { at: 0.68, wide: 2.84, apron: 'render:#e3d4ba' },
      homes: [
        ['w172506989', 'L', { paint: '#405649', garden: 'hedge', paving: 'gravel' }],
        ['w172506986', 'R', { paint: '#37405b', rear: [4.95, 6.38, 'hip'] }],
      ],
    },
    {
      type: 'paleSemi',
      edge: 6,
      eaves: 5.3,
      ridge: 7.4,
      depth: 9.6,
      wall: 'render:#e4dfcf',
      cover: brown,
      side: [4.82, 5.9, 'hip'],
      rear: [2.46, 3.22, 'lean'],
      garden: 'hedge',
      flank: 'hedge',
      drive: 'front',
      paving: 'gravel',
      stack: 'far',
      flatBacks: true,
      homes: [['w172506967', 'R', { paint: '#455248' }]],
    },
    // Broad pair past the turn. The northern half also fronts Flamsteed.
    {
      ...east,
      type: 'quoinedSemi',
      edge: 2,
      eaves: 6.05,
      ridge: 8.4,
      depth: 9.22,
      wall: pale,
      upper: pale,
      quoins: warm,
      bay: { wide: 2.93, out: 0.59, at: 0.73 },
      lower: [[0.38, 1.31, 2]],
      upperWindows: [
        [0.14, 1.05, 2],
        [0.38, 1.31, 2],
        [0.73, 2.16, 3],
      ],
      homes: [
        [
          'w172507801',
          'L',
          {
            paint: '#293e46',
            flank: 'hedge',
            walls: {
              left: {
                lower: [
                  [0.22, 0.94, 2],
                  [0.73, 1.18, 2],
                ],
                upper: [
                  [0.26, 1, 2],
                  [0.66, 1.4, 2],
                ],
              },
            },
          },
        ],
        ['w172507788', 'R', { paint: '#7c3632', garden: 'privet' }],
      ],
    },
    {
      ...east,
      type: 'wingPair',
      eaves: 6.04,
      ridge: 8.78,
      depth: 10.04,
      front: [5.68, 7.18, 'hip'],
      rear: [2.56, 3.5, 'hip'],
      stack: 'far',
      homes: [
        ['w172507792', 'L', { edge: [4, 6], paint: '#594347', garden: 'open', door: 1.34 }],
        ['w172507794', 'R', { edge: [6, 0], paint: '#2f4040', garden: 'hedge', paving: 'gravel', door: 1.34 }],
      ],
    },
    {
      ...east,
      type: 'baySemi',
      edge: 4,
      eaves: 6.07,
      ridge: 8.76,
      depth: 9.96,
      stack: 'far',
      bay: { wide: 2.86, at: 0.7, apron: 'dash:#ded2bf', skirt: true },
      rear: lean,
      homes: [
        ['w172507798', 'L', { paint: '#283e5b', garden: 'wall', loft: ['light'] }],
        ['w172507796', 'R', { paint: '#403731', garden: 'privet', paving: 'concrete' }],
      ],
    },
    {
      ...east,
      type: 'wingPair',
      edge: [2, 4],
      eaves: 5.92,
      ridge: 8.21,
      depth: 8.5,
      stack: 'middle',
      front: [5.57, 7.16, 'hip'],
      homes: [
        [
          'w172507787',
          'L',
          {
            door: 3.94,
            paint: '#3c4942',
            paving: 'gravel',
            lower: [
              [0.15, 1.58, 3],
              [0.54, 1.48, 3],
            ],
            upperWindows: [
              [0.16, 1.49, 3],
              [0.37, 1.12, 2],
              [0.55, 1.38, 2],
            ],
          },
        ],
        ['w172507789', 'L', { door: 1.24, paint: '#885343', garden: 'open', rear: lean }],
      ],
    },
  ],
} satisfies StreetStudy
