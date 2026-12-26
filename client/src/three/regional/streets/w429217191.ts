import type { StreetStudy } from '../streetStudies'

// The service way at the back of Sherlock Court (w158293891).
// OSM garages, 30 × 5 m. Doors face into the yard between the block
// and the lock-ups. Ten bays fit the measured length. Count, flat
// roof, height and paint are estimates. See w4076075 for sources.
export default {
  blocks: [
    [
      'w166944070',
      'store',
      {
        front: 2,
        eaves: 2.55,
        ridge: 2.55,
        parapet: 0.12,
        wall: 'brick:#aa7758',
        cover: 'felt:#535152',
        trim: '#dddcd7',
        garageDoor: '#6f7c86',
        walls: { 0: ['.'], 1: ['.'], 2: ['GGGGGGGGGG'], 3: ['.'] },
        sizes: { G: [2.42, 2.04, 0] },
      },
    ],
  ],
} satisfies StreetStudy
