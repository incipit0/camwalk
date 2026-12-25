import type { StreetStudy } from '../streetStudies'

// Hobart Road, Romsey Town. Long council rows from between the wars.
//
// Eaves, ridges and hipped ends come from the Environment Agency 1 m height
// survey of 2022. Brick, bays, hoods, doors in pairs and the hedges follow
// https://www.geograph.org.uk/photo/6030370 and photo 6030353 of January 2019.
// Bays and doors away from those views follow the same pattern and remain
// estimates. Gardens vary by house without a house-by-house record.
export default {
  homes: [
    {
      type: 'councilRow',
      edge: 0,
      eaves: 5.25,
      ridge: 8.25,
      homes: [
        ['w172640756', 'R'],
        ['w430376518', 'L'],
        ['w430376520', 'R'],
        ['w430376526', 'L'],
        ['w430376531', 'R'],
        ['w430376536', 'L'],
        ['w430376544', 'R'],
        ['w430376549', 'L'],
      ],
    },
    {
      type: 'councilRow',
      edge: 0,
      eaves: 5.4,
      ridge: 8.5,
      homes: [
        ['w172640771', 'R'],
        ['w430376558', 'L'],
        ['w430376562', 'R'],
        ['w430376572', 'L'],
        ['w430376576', 'R'],
        ['w430376584', 'L'],
        ['w430376590', 'R'],
        ['w430376596', 'L'],
        ['w430376602', 'R'],
        ['w430376605', 'L', { paint: '#26282a' }],
        ['w430376610', 'R', { paint: '#eceae4', loft: ['solar'] }],
        ['w430376614', 'L', { loft: ['light', 'solar'], add: [{ at: [0.1, 3.6, 8.3, 13.1], wing: 2.6 }] }],
      ],
    },
    // Same plan, section and hipped end as the other rows. Brick and bays are
    // an estimate.
    {
      type: 'councilRow',
      edge: 2,
      eaves: 5.1,
      ridge: 8.2,
      homes: [
        ['w430376486', 'R'],
        ['w430376495', 'L'],
        ['w430376500', 'L'],
        ['w430376501', 'R'],
      ],
    },
    {
      type: 'councilRow',
      edge: 2,
      eaves: 5.25,
      ridge: 8.25,
      homes: [
        ['w172640779', 'L'],
        ['w430376508', 'R'],
        ['w430376512', 'L'],
        ['w430376519', 'R'],
        ['w430376522', 'L'],
        ['w430376528', 'R'],
        ['w430376533', 'L'],
        ['w430376538', 'R'],
      ],
    },
    {
      type: 'councilRow',
      edge: 2,
      eaves: 5.4,
      ridge: 8.5,
      homes: [
        ['w172640759', 'L'],
        ['w430376551', 'R'],
        ['w430376554', 'L'],
        ['w430376560', 'R'],
        ['w430376563', 'L'],
        ['w430376574', 'R'],
        ['w430376581', 'L'],
        ['w430376587', 'R'],
        ['w430376593', 'L'],
        ['w430376598', 'R'],
      ],
    },
  ],
} satisfies StreetStudy
