import type { StreetStudy } from '../streetStudies'

// Bateson Road, short northern spur. OSM 16 Dec 2026 places the
// diagonally crossing footpath w973245699 in front of the western pair.
// Keep the gates on the inside of the path. EA regional heights for
// three pairs, estimated from their neighbours for the north-east two.
// Hip, brick and plaster follow the tagged pairs on the parent road and
// the neighbourhood study in the Sep 2024 statement at 72 Stretten.
// https://docs.planning.org.uk/20240916/179/SJNMFVDXGWE00/szbhljm0p82rmhq2.pdf#page=5
// Individual garden depths, finishes and openings are estimates.
// At the southwest pair, the longer drive reaches the kerb and the
// other meets w973245699. See strettenApproaches for the turning head.
const pale = 'gault:#c5b189'
const render = 'render:#e6dfd1'
const brown = 'plain:#5f493c'
export default {
  tarmac: true,
  homes: [
    {
      type: 'councilRow',
      edge: 1,
      wall: pale,
      cover: brown,
      porch: 'hood',
      eaves: 5.6,
      ridge: 7.5,
      depth: 7.25,
      plot: 10.3,
      homes: [
        [
          'w161613796',
          'L',
          { crossing: 2.3, garden: 'hedge', drive: 'front', paving: 'gravel', paint: '#414943' },
        ],
        ['w430114063', 'R', { garden: 'wall', drive: 'front', paving: 'concrete', wall: render }],
      ],
    },
    {
      type: 'councilPlain',
      edge: 0,
      wall: render,
      cover: brown,
      porch: 'hood',
      eaves: 5.8,
      ridge: 7.5,
      depth: 6.6,
      homes: [
        ['w161613786', 'L', { plot: 5, garden: 'hedge', paint: '#2a4752' }],
        ['w430114073', 'R', { plot: 2, garden: 'beds', wall: pale, paint: '#6d483e' }],
      ],
    },
    {
      type: 'councilRow',
      edge: 0,
      wall: pale,
      cover: brown,
      porch: 'hood',
      eaves: 5.7,
      ridge: 7.5,
      depth: 7.6,
      // Both gates turn the hammerhead. End these hedges before the
      // diagonal run at w161613817.
      plot: 5.4,
      homes: [
        ['w161613808', 'L', { garden: 'privet', drive: 'none', paint: '#613936' }],
        ['w430114086', 'R', { garden: 'hedge', drive: 'front', paving: 'block', loft: ['box'] }],
      ],
    },
    {
      type: 'councilPlain',
      edge: 3,
      eaves: 5.7,
      ridge: 7.5,
      depth: 6.6,
      cover: brown,
      wall: render,
      porch: 'hood',
      plot: 5.4,
      homes: [
        ['w161613817', 'L', { garden: 'hedge', paint: '#434c56' }],
        ['w430114091', 'R', { garden: 'wall', drive: 'front', paving: 'gravel', wall: 'gault:#bda87f' }],
      ],
    },
  ],
} satisfies StreetStudy
