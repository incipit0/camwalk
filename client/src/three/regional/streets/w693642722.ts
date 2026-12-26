import type { WallPlan } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Appleton Way, the north row of Lot 4. The site plan and the type for
// plots 2–9 show a study at the street and living room over the garden.
// https://www.knightspark-eddington.co.uk/wp-content/uploads/2024/03/32341_HLL_KP_Athena_houses_brochure_Lot4_v28_LR.pdf
// https://alisonbrooksarchitects.com/project/lot-4/ (7 July 2022)
// Three floors on the map. Heights, dormer profiles, brick colour and
// the slatted finish of the bicycle store w1463200874 are estimates.
const rear: WallPlan = {
  lower: [[0.5, 4.16, 3, 2.55, 2.39]],
  upper: [[0.5, 3.63, 3, 5.72, 2.26]],
}
const end: WallPlan = {
  lower: [
    [0.28, 1.1, 1],
    [0.72, 0.86, 1],
  ],
  upper: [
    [0.23, 1.13, 1],
    [0.47, 1.09, 1],
    [0.79, 1.09, 1],
  ],
}
export default {
  footway: 1.82,
  homes: [
    {
      type: 'cubeTown',
      edge: 2,
      depth: 11.55,
      eaves: 6.42,
      ridge: 9.98,
      floors: 2,
      knee: [2.85, 1.02],
      ridgeAt: 4.32,
      parapet: 0,
      cover: 'zinc:#88827a',
      wall: 'brick:#ac9d85',
      trim: '#827562',
      frame: '#494842',
      dormerWall: 'zinc:#d4c8af',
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
      patches: [[0.235, 1.82, 0, 2.91, 'zinc:#675b4c']],
      garden: 'beds',
      paving: 'flags',
      walls: { rear },
      flatBacks: true,
      homes: [
        ['w1302322193', 'R', { walls: { rear, left: end } }],
        ['w1302322192', 'R'],
        ['w1302322191', 'R', { paint: '#4e4b44' }],
        ['w1302322190', 'R'],
        ['w1302322189', 'R'],
        ['w1302322188', 'R', { wall: 'brick:#ab9981' }],
        ['w1302322187', 'R'],
        ['w1302322186', 'R'],
        ['w1302322185', 'R'],
        ['w1302322184', 'R', { walls: { rear, right: end } }],
      ],
    },
  ],
  blocks: [
    // The private covered path w1463200873 crosses the bicycle store
    // 3.08 m along its east wall, between w1463200876 and w1463200875.
    [
      'w1463200874',
      'store',
      {
        front: 1,
        eaves: 2.65,
        ridge: 2.65,
        wall: 'plank:#807260',
        trim: '#62564b',
        door: '#54504c',
        walls: { 0: ['s.s'], 1: ['.T.L.'], 2: ['s.s'], 3: ['.L...'] },
        widths: { 1: [1.46, 3.24, 3.25, 3.25, 3.25] },
        sizes: { T: [2.84, 2.32, 0] },
        paths: false,
      },
    ],
  ],
} satisfies StreetStudy
