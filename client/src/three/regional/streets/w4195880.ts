import type { HomeRow } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Fuller Way, off The Crescent. Two large houses at its bend.
//
// Measured: eaves, ridges and wings, from the Environment Agency 1 m height survey flown on
// 11 December 2019. No photograph shows these houses. Materials and openings are estimates
// after No. 2 Larmor Drive of the same estate, and the homes of the same years close by.
const estate = {
  type: 'newGabled',
  wall: 'brick:#a06a54',
  cover: 'plain:#66503f',
  crest: '#5f4a3b',
  frame: '#efece2',
  sill: '#d8ccb2',
  lintel: 'render:#d8ccb2',
  trim: '#4b4038',
  gutter: '#33302d',
  glazing: 'plain',
  doorStyle: 'plank',
  overhang: 0.3,
  loft: [],
  stackWall: 'brick:#a06a54',
  pots: 2,
  flatBacks: true,
  garden: 'hedge',
  drive: 'front',
} satisfies Partial<HomeRow>

export default {
  homes: [
    // No. 1. Broad gables at both ends and a lower wing beside the door.
    {
      ...estate,
      edge: [7, 3],
      plot: 9,
      eaves: 7.1,
      ridge: 10.5,
      front: { eaves: 5, ridge: 7, roof: 'gable' },
      door: 6.9,
      porch: 'gable',
      paint: '#3f4a42',
      stack: 'far',
      lower: [
        [0.12, 1.6, 3],
        [0.28, 1.2, 2],
        [0.92, 1.3, 2],
      ],
      upperWindows: [
        [0.12, 1.5, 3],
        [0.28, 0.9, 2],
        [0.4, 0.9, 2],
        [0.64, 1.5, 3],
        [0.92, 1.2, 2],
      ],
      homes: [['w148315502', 'L']],
    },
    // No. 2. One long low roof with a hipped wing towards the street.
    {
      ...estate,
      edge: [5, 1],
      eaves: 5.3,
      ridge: 8.9,
      front: { eaves: 5.2, ridge: 8.2, roof: 'hip' },
      door: 9.1,
      wall: 'gault:#c9a876',
      porch: 'gable',
      paint: '#7a5a3a',
      stack: 'far',
      stackWall: 'gault:#c9a876',
      lower: [
        [0.67, 1.8, 3],
        [0.88, 1.8, 3],
      ],
      upperWindows: [
        [0.51, 0.9, 2],
        [0.67, 1.5, 3],
        [0.88, 1.5, 3],
      ],
      // The road bends towards the right end of this front.
      plot: 7.6,
      homes: [['w148315494', 'L']],
    },
    // The long outbuilding behind them.
    {
      ...estate,
      type: 'garage',
      edge: 3,
      roof: 'gable',
      ridges: 'along',
      eaves: 3.3,
      ridge: 5.1,
      doorStyle: 'none',
      lower: [
        [0.2, 2.4, 0],
        [0.42, 2.4, 0],
        [0.76, 1.6, 3],
      ],
      garden: undefined,
      homes: [['w203760832', 'C']],
    },
  ],
} satisfies StreetStudy
