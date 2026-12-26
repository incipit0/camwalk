import type { StreetStudy } from '../streetStudies'

// Bateson Road. OSM 16 Dec 2026 identifies two-storey brick and
// plaster pairs with hipped roofs on the north side. EA regional ranges
// are reconciled across the joins. Height for w161613791 follows its
// neighbours. Door sides, porches, paving, posts and tones are estimates.
// Studio Undercover, 72 Stretten Avenue, Sep 2024, pp. 5–7, identifies
// off-white render, clay tiles and gabled corners, including the side
// enlargements at 1 and 2 Bateson. The new detached plot on Stretten
// is separate from these four corner homes.
// https://docs.planning.org.uk/20240916/179/SJNMFVDXGWE00/szbhljm0p82rmhq2.pdf#page=5
const chalk = 'render:#e7e4d8'
const red = 'brick:#9d6451'
const buff = 'gault:#c8b187'
const tile = 'plain:#62493b'
const hip = { cover: tile, wall: buff, gutter: '#393836', porch: 'hood', stackWall: 'gault:#b49d78' } as const
export default {
  tarmac: true,
  posts: [
    [1, 1, 17.7, 'lamp'],
    [1, 1, 42, 'pole'],
    [2, 1, 19.1, 'lamp'],
  ],
  homes: [
    // The two pairs straddle the corner diagonally. The narrow edges at
    // their inner ends continue the common front. The recessed portions
    // of the western returns have their own roofs. Extend the paving
    // beyond these fixed gates to the curved footway. The apron at
    // w161613787 changes angle and is drawn in strettenApproaches.
    {
      type: 'postWarSemi',
      eaves: 5.8,
      ridge: 7.6,
      depth: 7.25,
      wall: buff,
      cover: tile,
      porch: 'hood',
      rear: [2.65, 3.4, 'lean'],
      plot: 6.8,
      drive: 'front',
      homes: [
        [
          'w1448321145',
          'L',
          { crossing: 3.07, road: 'w4076011', edge: 5, garden: 'hedge', paving: 'gravel', paint: '#3e4d38' },
        ],
        [
          'w161613787',
          'R',
          {
            edge: 9,
            garden: 'wall',
            paving: 'block',
            side: [5.3, 6.5, 'cross'],
            rear: [
              [4.5, [5.4, 6.7, 'gable']],
              [3.6, 2.75],
            ],
            upper: chalk,
          },
        ],
      ],
    },
    {
      type: 'postWarSemi',
      eaves: 4.85,
      ridge: 7.95,
      depth: 8.25,
      wall: chalk,
      cover: tile,
      porch: 'hood',
      heads: [2.16, 4.55],
      homes: [
        [
          'w1443815467',
          'L',
          {
            crossing: 1.04,
            edge: 4,
            side: [4.85, 6.95, 'cross'],
            plot: 6.1,
            garden: 'wall',
            drive: 'front',
            paving: 'concrete',
            paint: '#49515a',
          },
        ],
        [
          'w161613782',
          'R',
          {
            crossing: 1.73,
            road: 'w4076011',
            edge: 2,
            plot: 5.7,
            garden: 'hedge',
            drive: 'none',
            paint: '#3b4c42',
          },
        ],
      ],
    },

    // North side, towards the little loop. Long rear projections sit
    // on the outer ends of the first pair and behind the house at 7.
    // The ends alternate between w1448083695 and the closer raised walk.
    {
      type: 'councilRow',
      crossing: 3.83,
      ...hip,
      edge: 7,
      eaves: 5.5,
      ridge: 7.5,
      depth: 7.95,
      rear: [2.55, 3.45, 'lean'],
      drive: 'front',
      garden: 'wall',
      homes: [
        [
          'w161613789',
          'LR',
          {
            each: {
              0: { crossing: 3.9, garden: 'hedge', paving: 'gravel', paint: '#573c2f' },
              1: { paving: 'block', paint: '#415247' },
            },
          },
        ],
        [
          'w161613791',
          'LR',
          {
            edge: 5,
            depth: 7.7,
            wall: red,
            each: {
              0: { paving: 'block', porch: 'glazed' },
              1: { crossing: 3.88, garden: 'privet', paving: 'concrete', paint: '#254657' },
            },
          },
        ],
      ],
    },
    {
      type: 'paleSemi',
      edge: 7,
      wall: chalk,
      cover: tile,
      eaves: 5.8,
      ridge: 7.6,
      depth: 7.9,
      rear: 2.75,
      homes: [
        [
          'w161613793',
          'LR',
          {
            each: {
              0: { crossing: 3.8, garden: 'hedge', drive: 'front', paving: 'gravel' },
              1: { crossing: 3.9, garden: 'wall', drive: 'front', paint: '#45413a' },
            },
          },
        ],
      ],
    },
    {
      type: 'councilPlain',
      crossing: 4.57,
      edge: 2,
      road: 'w4076014',
      wall: 'render:#e2ddcd',
      eaves: 5.6,
      ridge: 7.4,
      depth: 7.5,
      cover: tile,
      rear: [2.55, 3.4, 'hip'],
      porch: 'hood',
      garden: 'hedge',
      homes: [
        [
          'w161613802',
          'LR',
          {
            each: {
              0: { paint: '#394951', drive: 'front', paving: 'concrete' },
              1: { wall: buff, garden: 'picket', paint: '#7b4133' },
            },
          },
        ],
      ],
    },

    // South side, narrow pairs at regular setbacks on the long bend.
    {
      type: 'councilRow',
      crossing: 3.79,
      ...hip,
      edge: 1,
      eaves: 6.1,
      ridge: 7.7,
      depth: 7.5,
      homes: [
        ['w161613813', 'R', { garden: 'open', paving: 'block', wall: chalk }],
        ['w430114126', 'L', { garden: 'hedge', paving: 'concrete', drive: 'front', paint: '#313e51' }],
      ],
    },
    {
      type: 'paleSemi',
      crossing: 3.79,
      edge: 1,
      eaves: 5.75,
      ridge: 7.45,
      depth: 7.5,
      cover: tile,
      homes: [
        ['w161613801', 'R', { garden: 'wall', drive: 'front', paving: 'gravel', paint: '#734035' }],
        ['w430114025', 'L', { garden: 'privet', drive: 'front', paving: 'block', loft: ['light'] }],
      ],
    },
    {
      type: 'councilRow',
      crossing: 3.83,
      ...hip,
      edge: 1,
      eaves: 5.75,
      ridge: 7.45,
      depth: 7.75,
      wall: red,
      homes: [
        ['w161613807', 'R', { garden: 'hedge', drive: 'front', paving: 'block', wall: chalk, porch: 'glazed' }],
        ['w430114034', 'L', { garden: 'wall', drive: 'front', paving: 'concrete', paint: '#3f5444' }],
      ],
    },
    {
      type: 'hoodedRow',
      crossing: 3.78,
      edge: 1,
      eaves: 5.15,
      ridge: 7.7,
      depth: 8.1,
      cover: tile,
      upper: 'dash:#ded6c2',
      drive: 'front',
      homes: [
        ['w161613798', 'R', { garden: 'privet', paving: 'gravel', loft: ['box'] }],
        ['w430114041', 'L', { garden: 'wall', paving: 'block', upper: chalk, paint: '#444946' }],
      ],
    },
    // Easternmost house on this side. Its partner is in e1n12.
    {
      type: 'councilPlain',
      crossing: 3.83,
      edge: 3,
      eaves: 5.5,
      ridge: 7.4,
      depth: 6.2,
      rear: [2.55, 3.35, 'lean'],
      wall: 'render:#e2ddcd',
      porch: 'hood',
      cover: tile,
      homes: [['w161613803', 'R', { garden: 'hedge', drive: 'front', paving: 'gravel' }]],
    },
  ],
} satisfies StreetStudy
