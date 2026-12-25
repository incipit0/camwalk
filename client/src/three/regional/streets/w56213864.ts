import type { StreetStudy } from '../streetStudies'

// Mowbray Road, Queen Edith's. This part of the road lies beyond the walk and
// is only seen from a distance, so the homes drop their small parts.
//
// Roofs come from the Environment Agency 1 m height survey of 2022. Materials
// and bays follow https://www.geograph.org.uk/photo/8232127 (December 2025)
// and neighbouring photographs. Door sides follow the pairs.
export default {
  homes: [
    // Plain brick pairs of the 1950s, gabled, with short stacks.
    {
      type: 'postWarSemi',
      edge: 0,
      ridge: 7.3,
      homes: [
        ['w172667464', 'R'],
        ['w177351260', 'L'],
        ['w172667463', 'R', { edge: 2, ridge: 7.4, rear: [5.3, 6.3, 'gable'] }],
        ['w177351293', 'L', { ridge: 7.4, loft: ['box'] }],
        ['w172667567', 'L', { edge: 2 }],
        ['w177351268', 'L'],
      ],
    },
    // Rendered pair under a hipped roof.
    {
      type: 'paleSemi',
      edge: 2,
      eaves: 5.5,
      wall: 'render:#e3dbc4',
      homes: [
        ['w177306012', 'L'],
        ['w177306013', 'R', { edge: 6, side: 3 }],
      ],
    },
  ],
} satisfies StreetStudy
