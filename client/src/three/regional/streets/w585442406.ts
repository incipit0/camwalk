import type { HomeChange, WallPlan } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Walton Way, the low mews behind the houses on Eddington Avenue.
// 10 Walton Way, built in 2019. The first-floor living rooms, deep glazing,
// cycle store and integral garage inform the two groups of four.
// https://www.rightmove.co.uk/properties/93172758 (viewed 26 December 2026)
// https://www.knightspark-eddington.co.uk/wp-content/uploads/2021/10/knights-park-host-brochure.pdf#page=6
// EA 2022, mostly 5.9–6.1 to 7.0–7.1 m. Continue the shallow slope past
// the taller return at w906215660. Door sides, Juliet rails in lieu of
// balconies, division of the two opposite strips and their use are estimates.
const rear: WallPlan = {
  lower: [
    [0.146, 2.28, 2],
    [0.48, 3.38, 3],
    [0.764, 1.82, 2],
  ],
  upper: [
    [0.135, 2.37, 2],
    [0.48, 4.63, 3, 5.59, 2.28],
    [0.841, 2.17, 2],
  ],
}
const side: WallPlan = {
  lower: [[0.31, 1.45, 1]],
  upper: [
    [0.267, 1.68, 2],
    [0.706, 2.42, 2],
  ],
}
const mews: HomeChange = {
  edge: 2,
  floors: 2,
  eaves: 6.03,
  ridge: 7.08,
  mono: 'rear',
  parapet: 0,
  cover: 'zinc:#817b71',
  wall: 'brick:#a38e73',
  upper: 'brick:#ccbc9c',
  split: 2.88,
  paint: '#5a4d40',
  frame: '#51493f',
  trim: '#776b5d',
  heads: [2.43, 5.56],
  tall: [1.71, 2.22],
  lower: [
    [0.119, 1.89, 2],
    [0.289, 1.23, 0],
    [0.638, 3.26, 0],
    [0.882, 1.66, 2],
  ],
  upperWindows: [
    [0.135, 2.26, 2],
    [0.385, 2.26, 2],
    [0.629, 3.09, 3],
    [0.874, 2.47, 2],
  ],
  door: 5.48,
  doorStyle: 'tall',
  juliet: 'bars',
  patches: [
    [0.404, 2.04, 0, 2.84, 'zinc:#695a4b'],
    [0.629, 3.45, 3.05, 5.87, 'zinc:#9a8b75'],
  ],
  garden: 'paved',
  drive: 'full',
  flatBacks: true,
  walls: { rear },
}

export default {
  homes: [
    {
      type: 'cubeTown',
      ...mews,
      depth: 8.74,
      homes: [
        ['w906215657', 'R', { walls: { rear, left: side }, door: 6.14 }],
        ['w906215658', 'L'],
        ['w906215659', 'R'],
        ['w906215660', 'L', { wall: 'brick:#99856d' }],
      ],
    },
    {
      type: 'cubeTown',
      ...mews,
      depth: 9.34,
      wall: 'brick:#ad987b',
      upper: 'brick:#c8b99f',
      homes: [
        ['w906215677', 'R'],
        ['w906215678', 'L'],
        ['w906215679', 'R', { paint: '#57493e' }],
        ['w906215680', 'L', { walls: { rear, right: side } }],
      ],
    },
    {
      // Five narrow plots under one roof across the western court.
      type: 'cubeTown',
      edge: 0,
      depth: 12.34,
      floors: 2,
      eaves: 6.7,
      ridge: 9.63,
      parapet: 0,
      knee: [2.26, 0.86],
      ridgeAt: 4.51,
      wall: 'brick:#ab977d',
      upper: 'brick:#c5b496',
      split: 3.06,
      trim: '#6e6257',
      frame: '#534a43',
      paint: '#5c4d40',
      cover: 'zinc:#787065',
      dormers: [[0.525, 3.05, 3, 8.81, 1.87]],
      dormerWall: 'zinc:#beb7a7',
      heads: [2.57, 5.81],
      tall: [2.39, 2.18],
      lower: [[0.634, 3.08, 0]],
      upperWindows: [
        [0.201, 1.39, 1],
        [0.697, 2.63, 2],
      ],
      door: 1.13,
      doorStyle: 'tall',
      juliet: 'bars',
      garden: 'paved',
      drive: 'full',
      flatBacks: true,
      walls: {
        rear: {
          lower: [[0.5, 4.1, 3, 2.54, 2.37]],
          upper: [
            [0.23, 1.57, 2],
            [0.699, 2.35, 2],
          ],
        },
      },
      homes: [['w640386490', 'LRLRL', { each: { 1: { paint: '#50433c' }, 4: { paint: '#54473c' } } }]],
    },
  ],
  blocks: [
    // No forecourt between this service elevation and the paving stones.
    // Keep the ground openings flush. The opposite face overlooks gardens.
    [
      'w640386506',
      'cityFlats',
      {
        front: 0,
        floors: 2,
        eaves: 6.9,
        ridge: 9.8,
        roof: 'mansard',
        knee: [2.34, 0.91],
        parapet: 0,
        overhang: 0,
        cover: 'zinc:#746d64',
        dormerWall: 'zinc:#aea799',
        dormers: [3.29, 1.91, 1.78],
        wall: 'brick:#c6b69d',
        base: 'brick:#9f896f',
        panel: 'zinc:#877760',
        frame: '#4c453f',
        garageDoor: '#625345',
        trim: '#766558',
        head: 2.61,
        rail: '#55493b',
        walls: {
          0: ['PJFPFJPJPFJFJP', 'LGGLGLGGLGGLGL'],
          1: ['FJw', 'F.L'],
          2: ['FJRFFJFFRJFFJF', 'FFdFFFdFFdFFdF'],
          3: ['wJF', 'L.F'],
        },
        sizes: { F: [1.86, 2.3, 2], J: [1.93, 2.32, 2], R: [2.78, 2.32, 3] },
        paths: false,
      },
    ],
  ],
} satisfies StreetStudy
