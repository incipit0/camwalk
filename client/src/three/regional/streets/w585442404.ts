import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// The nine villas turn the corner from the Gildenhowe Building. Hill's 2022
// guide, plans and images on pp 10–23, put three Trinitys at the north end,
// then pairs of Cavendish, Pembroke and Cavendish houses.
// https://www.hill.co.uk/sites/default/files/2022-04/Knights%20Park%20The%20Villas%20Brochure_30069_%20FINAL_LR.pdf
// The first Trinity is w993665362 in the next batch. OSM gives the door
// street and three levels including the sloped top of the Cavendish plots.
// The heights, setbacks of the glazing and front garden edges are estimates.
const pale: HomeChange = {
  edge: 3,
  eaves: 9.65,
  ridge: 9.65,
  parapet: 0.42,
  wall: 'brick:#d5c9b6',
  frame: '#433b35',
  trim: '#847a70',
  doorStyle: 'tall',
  paint: '#70523e',
  heads: [2.63, 5.85],
  tall: [2.45, 2.18],
  garden: 'paved',
  drive: 'full',
  paving: 'block',
  juliet: 'bars',
  flatBacks: true,
  walls: {
    rear: {
      lower: [
        [0.27, 3.15, 3, 2.62, 2.47],
        [0.73, 3.15, 3, 2.62, 2.47],
      ],
      upper: [
        [0.25, 2.56, 2],
        [0.75, 2.56, 2],
      ],
    },
    left: { lower: [[0.26, 0.85, 1]], upper: [[0.58, 1.19, 1]] },
    right: { lower: [[0.76, 0.95, 1]], upper: [[0.25, 0.91, 1]] },
  },
}
const cavendish: HomeChange = {
  ...pale,
  wall: 'brick:#a59784',
  upper: 'board:#ccc2ac',
  split: 3.25,
  eaves: 6.74,
  ridge: 10.3,
  knee: [2.9, 1.26],
  parapet: 0,
  floors: 2,
  cover: 'zinc:#94897a',
  dormerWall: 'zinc:#675e54',
  dormers: [
    [0.24, 2.62, 2, 9.32, 2.15],
    [0.74, 2.68, 2, 9.32, 2.15],
  ],
  lower: [
    [0.21, 2.6, 2],
    [0.77, 3.18, 0],
  ],
  upperWindows: [
    [0.23, 2.7, 2],
    [0.735, 3.22, 3],
  ],
  patches: [[0.47, 1.73, 0, 3.23, 'zinc:#5b5047']],
  garden: 'open',
  drive: 'full',
}
export default {
  homes: [
    {
      // Trinity. A family room and the garage flank the hall.
      type: 'cubeTown',
      ...pale,
      lower: [
        [0.215, 3.06, 3],
        [0.779, 3.37, 0],
      ],
      upperWindows: [
        [0.24, 3.4, 3],
        [0.538, 1.17, 1],
        [0.795, 2.86, 2],
      ],
      door: 4.58,
      patches: [[0.445, 1.85, 0, 3.13, 'zinc:#75685a']],
      homes: [
        ['w993665361', 'L'],
        ['w1127507064', 'L', { wall: 'brick:#d1c3ad' }],
      ],
    },
    {
      type: 'cubeTown',
      ...cavendish,
      homes: [
        ['w914709259', 'C'],
        ['w914709260', 'C', { paint: '#594c41' }],
      ],
    },
    {
      // Pembroke. A flat, stepped parapet and broad terrace glazing.
      type: 'cubeTown',
      ...pale,
      wall: 'brick:#c7b9a1',
      band: 'brick:#ddd1b8',
      bandAt: [3.05, 6.14],
      bandHigh: 0.17,
      lower: [
        [0.215, 2.97, 3],
        [0.782, 3.23, 0],
      ],
      upperWindows: [
        [0.26, 3.42, 3],
        [0.745, 3.09, 3],
      ],
      patches: [[0.745, 3.49, 6.26, 9.35, 'board:#827663']],
      homes: [
        ['w914709261', 'C'],
        ['w914709262', 'C', { paint: '#54493d' }],
      ],
    },
    {
      type: 'cubeTown',
      ...cavendish,
      homes: [
        ['w914709263', 'C'],
        ['w914709264', 'C', { upper: 'board:#d4c8b5' }],
      ],
    },
    {
      // Across the street the end of Huxley Row has a Gildenhowe address.
      type: 'cubeTown',
      edge: 2,
      eaves: 9.53,
      ridge: 9.53,
      parapet: 0.47,
      wall: 'brick:#c6b799',
      frame: '#50473f',
      trim: '#908578',
      heads: [2.56, 5.67],
      tall: [2.39, 1.99],
      paint: '#504739',
      door: 4.9,
      lower: [
        [0.19, 3.5, 3],
        [0.58, 2.01, 2],
        [0.835, 3.08, 0],
      ],
      upperWindows: [
        [0.15, 2.73, 2],
        [0.42, 2.86, 2],
        [0.66, 1.75, 2],
        [0.86, 2.22, 2],
      ],
      garden: 'paved',
      flatBacks: true,
      homes: [['w1313872700', 'L']],
    },
  ],
} satisfies StreetStudy
