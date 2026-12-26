import type { StreetStudy } from '../streetStudies'

// Rathmore Close, turning east off Rathmore Road. The two short rows
// have stepped fronts and very flat EA roof returns of 5.3 and 5.5 m.
// Follow the OSM steps of 16 December 2026 around the turning head.
// Upper boarding, small unpaired canopies, gardens and colours estimated.
export default {
  homes: [
    {
      type: 'steppedRow',
      roof: 'gable',
      ridge: 5.3,
      eaves: 5.3,
      cover: 'felt',
      parapet: 0.22,
      edge: [11, 3],
      trim: '#d5d0bd',
      wall: 'brick:#a6775d',
      panels: 'board:#e0dfd4',
      porch: 'hood',
      drive: 'front',
      paving: 'concrete',
      homes: [
        [
          'w172152125',
          'RLL',
          {
            at: [4.71, 9.58],
            each: {
              0: { paint: '#5a3631', garden: 'beds' },
              1: { paint: '#465760' },
              2: { paint: '#383b37', garden: 'open', drive: 'none' },
            },
          },
        ],
      ],
    },
    {
      type: 'steppedRow',
      eaves: 5.5,
      ridge: 5.5,
      cover: 'felt',
      parapet: 0.21,
      edge: [6, 10],
      trim: '#d0d3cf',
      wall: 'brick:#996a55',
      panels: 'board:#dbd5c9',
      porch: 'hood',
      drive: 'none',
      paving: 'flags',
      garden: 'open',
      plot: 2.42,
      side: 2.64,
      homes: [
        [
          'w172152131',
          'RLLRRL',
          {
            at: [5.06, 9.89, 14.86, 19.79, 24.64],
            each: {
              0: { paint: '#305051', garden: 'beds' },
              1: { paint: '#544944' },
              2: { panels: 'board:#c2c6bb', paint: '#764136' },
              3: { paint: '#334458' },
              4: { paint: '#394942' },
              5: { paint: '#633738', garden: 'beds' },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
