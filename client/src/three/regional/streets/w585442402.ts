import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Aston Terrace. Ten closely spaced Lot 4 houses (20–11) face the older
// six wider plots of the South Terrace. The end plots have flank lights.
// Hill, March 2024, pp 16–31. The sheltered entrances, street planting
// and light metal dormers are based on the illustrations and plans.
// https://www.knightspark-eddington.co.uk/wp-content/uploads/2024/03/32341_HLL_KP_Athena_houses_brochure_Lot4_v28_LR.pdf
// https://eddington-cambridge.co.uk/wp-content/uploads/211115__CG_Hill_Lot4_web.pdf#page=7
// EA 2022 composite on the older side gives 6.5–6.6 to 9.2–9.7 m. Lot 4
// heights and exact returns estimated. Box dormers stand in for splayed heads.
const garden = {
  lower: [[0.5, 4.12, 3, 2.55, 2.39]],
  upper: [[0.5, 3.65, 3, 5.7, 2.24]],
} satisfies NonNullable<HomeChange['walls']>['rear']
const end = {
  lower: [
    [0.31, 0.92, 1],
    [0.77, 1.25, 1],
  ],
  upper: [
    [0.42, 1.07, 1],
    [0.77, 1.25, 1],
  ],
} satisfies NonNullable<HomeChange['walls']>['left']

export default {
  footway: 1.82,
  homes: [
    {
      // The private footpath between the two rows stays clear of gardens.
      type: 'cubeTown',
      edge: 0,
      depth: 11.55,
      eaves: 6.42,
      ridge: 9.98,
      floors: 2,
      parapet: 0,
      knee: [2.85, 1.02],
      ridgeAt: 4.32,
      cover: 'zinc:#8a8780',
      wall: 'brick:#a79680',
      trim: '#797062',
      frame: '#514942',
      dormerWall: 'zinc:#d5c9b2',
      dormers: [[0.51, 3.45, 3, 8.97, 2.13]],
      heads: [2.52, 5.67],
      tall: [2.33, 2.06],
      upperWindows: [
        [0.237, 1.2, 1],
        [0.679, 2.22, 2],
      ],
      lower: [[0.658, 2.19, 2]],
      door: 1.25,
      doorStyle: 'tall',
      paint: '#53473b',
      juliet: 'bars',
      patches: [[0.235, 1.82, 0, 2.91, 'zinc:#6a5d50']],
      garden: 'beds',
      paving: 'flags',
      walls: { rear: garden },
      flatBacks: true,
      homes: [
        ['w1302322183', 'R', { walls: { rear: garden, left: end } }],
        ['w1302322182', 'R'],
        ['w1302322181', 'R'],
        ['w1302322180', 'R', { paint: '#675848' }],
        ['w1302322179', 'R'],
        ['w1302322178', 'R'],
        ['w1302322177', 'R', { wall: 'brick:#a99983' }],
        ['w1302322176', 'R'],
        ['w1302322174', 'R'],
        ['w1302322175', 'R', { walls: { rear: garden, right: end } }],
      ],
    },
    {
      // Two fully expressed floors beneath the zinc-clad rooms.
      type: 'cubeTown',
      edge: 2,
      depth: 14.54,
      floors: 2,
      eaves: 6.55,
      ridge: 9.5,
      parapet: 0,
      knee: [2.38, 0.99],
      ridgeAt: 4.4,
      wall: 'brick:#887769',
      upper: 'brick:#cabca1',
      split: 3.03,
      cover: 'zinc:#726c63',
      frame: '#48423e',
      trim: '#675e55',
      dormerWall: 'zinc:#d1c5b1',
      dormers: [
        [0.265, 2.06, 2, 8.7, 1.78],
        [0.72, 2.28, 2, 8.7, 1.78],
      ],
      heads: [2.58, 5.68],
      tall: [2.42, 2.16],
      doorStyle: 'tall',
      paint: '#4b4038',
      door: 1.1,
      lower: [[0.652, 3.44, 3]],
      upperWindows: [
        [0.26, 1.84, 2],
        [0.725, 2.56, 2],
      ],
      juliet: 'bars',
      flatBacks: true,
      garden: 'beds',
      paving: 'block',
      walls: { rear: garden },
      homes: [
        ['w906215685', 'L', { walls: { rear: garden, left: end } }],
        ['w906215686', 'L'],
        ['w906215687', 'L', { wall: 'brick:#8f7c69' }],
        ['w906215688', 'L'],
        ['w906215689', 'L'],
        ['w640386499', 'L', { walls: { rear: garden, right: end } }],
      ],
    },
  ],
} satisfies StreetStudy
