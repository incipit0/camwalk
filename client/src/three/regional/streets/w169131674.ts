import type { HomeOptions, HomeRow } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Madingley Road between Grange Road and Northampton Street: No. 5, the
// plainer houses at the north end of Grange Road and at Larmor Drive, and the
// garages of the larger ones. The larger ones are in ../places/ladyMargaretNorth.ts
// and ../places/ladyMargaretSouth.ts.
//
// Measured: eaves, ridges, hips and lean-to roofs, from the Environment Agency
// 1 m height survey flown on 11 December 2019.
// No. 5, about 1900 and in red brick, and the neo-Georgian house at Larmor Drive (1998):
//   West Cambridge Conservation Area Appraisal, Cambridge City Council, 2011.
//
// Estimates: openings, doors and finishes, because the hedges hide these houses
// from the road and no photograph was found. Gardens are left to the grounds.
const red = 'brick:#94604c',
  brown = 'plain:#57483d'
const plain: Pick<HomeOptions, 'garden' | 'drive' | 'screen'> = {
  garden: 'none',
  drive: 'none',
  screen: false,
}
const store: HomeRow = { type: 'garage', cover: brown, wall: red, roof: 'gable', homes: [] }

export default {
  tarmac: true,
  homes: [
    {
      ...plain,
      type: 'infill',
      roof: 'hip',
      edge: 1,
      eaves: 6.7,
      ridge: 10.2,
      wall: red,
      cover: brown,
      porch: 'arch',
      stack: 'both',
      stackWall: red,
      pots: 4,
      heads: [2.6, 5.75],
      tall: [1.75, 1.6],
      sill: '#d5cbb9',
      lower: [
        [0.1, 1.5, 2],
        [0.3, 1.5, 2],
        [0.7, 1.5, 2],
        [0.89, 1.5, 2],
      ],
      upperWindows: [
        [0.1, 1.4, 2],
        [0.3, 1.4, 2],
        [0.5, 1, 1],
        [0.7, 1.4, 2],
        [0.9, 1.4, 2],
      ],
      homes: [['w169842496', 'C']],
    },
    {
      ...plain,
      type: 'infill',
      road: 'w3997905',
      edge: 1,
      eaves: 5.9,
      ridge: 7.6,
      wall: 'brick:#9a6a54',
      lower: [
        [0.16, 2.2, 3],
        [0.8, 2.6, 4],
      ],
      upperWindows: [
        [0.16, 1.7, 2],
        [0.5, 1, 1],
        [0.82, 1.7, 2],
      ],
      homes: [['w175103917', 'C']],
    },
    {
      ...plain,
      type: 'infill',
      roof: 'hip',
      road: 'w4195881',
      edge: 5,
      eaves: 6,
      ridge: 8.3,
      wall: red,
      cover: brown,
      porch: 'none',
      stack: 'both',
      stackWall: red,
      pots: 2,
      heads: [2.4, 5.3],
      tall: [1.6, 1.45],
      sill: '#d5cbb9',
      lower: [
        [0.08, 1.1, 1],
        [0.22, 1.1, 1],
        [0.36, 1.1, 1],
        [0.64, 1.1, 1],
        [0.78, 1.1, 1],
        [0.915, 1.1, 1],
      ],
      upperWindows: [
        [0.08, 1.1, 1],
        [0.22, 1.1, 1],
        [0.36, 1.1, 1],
        [0.5, 1.1, 1],
        [0.64, 1.1, 1],
        [0.78, 1.1, 1],
        [0.92, 1.1, 1],
      ],
      homes: [['w169837086', 'C']],
    },
    {
      ...plain,
      type: 'infill',
      edge: 3,
      eaves: 5.4,
      ridge: 7.7,
      wall: red,
      cover: brown,
      lower: [
        [0.2, 2.4, 1],
        [0.78, 1.2, 2],
      ],
      upperWindows: [
        [0.2, 1.1, 2],
        [0.78, 1.1, 2],
      ],
      homes: [['w152188685', 'C']],
    },
    { ...store, eaves: 3, ridge: 4.9, edge: 3, homes: [['w130067998', 'C']] },
    { ...store, eaves: 3, ridge: 4.4, edge: 3, homes: [['w130067996', 'C']] },
    { ...store, eaves: 2.5, ridge: 3.9, edge: 2, homes: [['w152188686', 'C']] },
    { ...store, eaves: 3.1, ridge: 5.3, edge: 1, homes: [['w148315491', 'C']] },
    { type: 'garage', road: 'w3997905', eaves: 2.7, ridge: 2.7, edge: 2, homes: [['w206113608', 'C']] },
    { ...store, eaves: 2.3, ridge: 3.3, edge: 3, homes: [['w147318790', 'C']] },
  ],
} satisfies StreetStudy
