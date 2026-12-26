import type { StreetStudy } from '../streetStudies'

// South of Gilbert Road, from the Histon junction to the third pair.
// The same name continues as w37632869. OSM outlines, EA 2022 regional
// composite. The bayed semis with drives are an estimate informed by the
// 1930s form elsewhere on the road. Door positions, finishes, low garden
// walls, and the purpose of the shallow corner wing are unconfirmed.
// https://www.onthemarket.com/details/17151731/
// https://media.onthemarket.com/properties/3325112/doc_0_0.pdf#page=2

// The drives meet w126946639 across the grass strip. The angled corner
// front needs an extra half metre to reach the bend.
export default {
  homes: [
    {
      type: 'detached',
      crossing: 4.24,
      edge: 3,
      eaves: 5.5,
      ridge: 7.3,
      depth: 7,
      main: [5.42, 14.05],
      door: 6.82,
      upperWindows: [
        [0.49, 1.35, 2],
        [0.8, 2.05, 3],
      ],
      side: { eaves: 3.1, ridge: 3.55, roof: 'lean', wall: 'brick:#96644f', garage: true },
      wall: 'render:#ece3d1',
      porch: 'hood',
      garden: 'beds',
      drive: 'front',
      paving: 'gravel',
      homes: [['w165396564', 'L', { paint: '#3f4643' }]],
    },
    {
      type: 'gabletSemi',
      crossing: 4.73,
      edge: 1,
      depth: 8.7,
      eaves: 5.4,
      ridge: 8,
      wall: 'brick:#955740',
      upper: 'dash:#dfd4be',
      bay: { wide: 3.1, apron: 'tile:#764938', skirt: true },
      upperWindows: [[0.19, 1.12, 2]],
      cover: 'plain:#6c4a3a',
      homes: [
        ['w1443091126', 'L', { garden: 'privet', paving: 'gravel', paint: '#66433a' }],
        ['w165396575', 'R', { garden: 'wall', paving: 'block', porch: 'glazed', paint: '#3b4e4b' }],
      ],
    },
    {
      type: 'tallBaySemi',
      crossing: 4.73,
      edge: 1,
      depth: 8,
      eaves: 5.55,
      ridge: 7.9,
      wall: 'render:#e1dfd3',
      bay: { wide: 3, base: 'brick:#a26046', apron: 'render:#ded4bd' },
      upperWindows: [[0.23, 1.45, 2]],
      cover: 'plain:#604337',
      homes: [
        [
          'w1443091125',
          'L',
          { crossing: 4.67, garden: 'hedge', paving: 'concrete', paint: '#752e27', loft: ['light'] },
        ],
        ['w165396559', 'R', { garden: 'beds', drive: 'front', porch: 'recess', paint: '#3f4951' }],
      ],
    },
    {
      type: 'baySemi',
      crossing: 4.73,
      edge: 5,
      depth: 8.2,
      eaves: 5.6,
      ridge: 7.8,
      wall: 'brick:#a5604a',
      upper: 'dash:#d1c0a2',
      bay: { wide: 2.9, top: 'hip' },
      rear: [2.45, 3.1, 'lean'],
      homes: [
        ['w1443092914', 'L', { garden: 'open', drive: 'front', paving: 'block', paint: '#4e4841' }],
        [
          'w165396578',
          'R',
          { edge: 3, garden: 'privet', paving: 'flags', paint: '#4e6357', upper: 'render:#e8e6dc' },
        ],
      ],
    },
  ],
} satisfies StreetStudy
