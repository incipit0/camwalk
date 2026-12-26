import type { HomeChange, Wing } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Five Acres and the head of Observatory Way. Three floors on the
// narrow mapped houses. Brick, dark tall lights and planting after
// https://www.bidwells.co.uk/properties/lumo-eddington-cambridge-cb3-1se5/rps_bid-NCA260173/
// and the three-storey type marketed at Five Acres, October 2026
// https://www.rightmove.co.uk/properties/94029012. The mapping postdates
// the EA data. Height, roof finish, doors and assignment of the recessed
// garage type to the wider middle plots are estimates.
const garage = {
  eaves: 3.03,
  garage: true,
  paint: '#4f5150',
  cover: 'felt:#676563',
  trim: '#5f6363',
  wall: 'brick:#ae866b',
} satisfies Wing

const terrace = {
  eaves: 8.63,
  ridge: 9.9,
  depth: 9.7,
  floors: 3,
  edge: 3,
  wall: 'gault:#c7b395',
  cover: 'zinc:#696b6b',
  trim: '#535456',
  frame: '#333638',
  paint: '#454340',
  tall: [1.77, 1.84],
  lower: [[0.68, 1.76, 2]],
  upperWindows: [
    [0.2, 0.94, 1],
    [0.69, 1.82, 2],
  ],
  porch: 'recess',
  paving: 'block',
  garden: 'beds',
  walls: {
    rear: {
      lower: [[0.5, 3.25, 3, 2.35, 2.15]],
      upper: [
        [0.25, 1.35, 2],
        [0.77, 1.15, 1],
      ],
    },
  },
} satisfies HomeChange

export default {
  tarmac: true,
  homes: [
    {
      type: 'flushRow',
      ...terrace,
      road: 'w1533914873',
      homes: [
        ['w1547981194', 'R', { drive: 'front', loft: ['solar'] }],
        ['w1547981193', 'L', { edge: 5, side: garage, wall: 'brick:#b38c72', drive: 'full' }],
        ['w1547981197', 'R', { edge: 1, side: garage, wall: 'brick:#b38c72', drive: 'full', plot: 8.1 }],
        ['w1547981198', 'L', { drive: 'front', plot: 8.1, loft: ['solar'] }],
      ],
    },
    {
      type: 'flushRow',
      ...terrace,
      wall: 'brick:#b98c72',
      paint: '#403f3d',
      homes: [
        ['w1547981184', 'R', { drive: 'front' }],
        [
          'w1547981189',
          'L',
          { edge: 5, crossing: 4.41, side: garage, wall: 'gault:#c6b294', drive: 'full', loft: ['solar'] },
        ],
        ['w1547981190', 'R', { edge: 1, side: garage, wall: 'gault:#c6b294', drive: 'full' }],
        ['w1547981186', 'L', { drive: 'front', loft: ['solar'] }],
      ],
    },
    {
      type: 'flushRow',
      ...terrace,
      drive: 'front',
      wall: 'gault:#c8b294',
      upperWindows: [
        [0.21, 0.89, 1],
        [0.69, 1.63, 2, 5.13, 2.14],
      ],
      juliet: 'bars',
      loft: ['solar'],
      homes: [
        ['w1547981199', 'R'],
        ['w1547981200', 'L'],
      ],
    },
  ],
} satisfies StreetStudy
