import type { Wing } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// The first phase at Falmouth Avenue, then the two scales of housing
// inside Falmouth Close. Photographs and BDW1 illustrations, March 2021,
// pp 9–10. The front gables and intermediate garage bays are also visible
// on p 44 of New Neighbourhoods in Cambridge (2024).
// https://www.cambridge.gov.uk/media/9161/north-west-and-west-community-forum-2021-03-17-darwin-green-update-1.pdf#page=9
// https://kb.goodhomes.org.uk/wp-content/uploads/2025/03/New-Neighbourhoods-in-Cambridge.pdf#page=44
// EA 1 m composite (2022) gives the range. The low return on w860344423
// is read as a partial roof, following the mapped three floors and next
// plot. Garage use, side windows, door positions and beds are estimated.
const red = 'brick:#9c6149'
const buff = 'gault:#c5ad86'
const garage: Wing = {
  eaves: 5.62,
  wall: 'brick:#905944',
  cover: 'felt',
  walls: {
    front: { lower: [[0.5, 2.35, 0]], upper: [[0.5, 1.15, 2]] },
    rear: { lower: [[0.5, 1.12, 1]], upper: [[0.5, 1.1, 2]] },
    left: {},
    right: {},
  },
}
export default {
  homes: [
    // The road turns, but these deep houses all look north-east.
    // Keep the link walls clear of the taller neighbouring gables.
    {
      type: 'ownGable',
      road: 'w656658117',
      edge: 3,
      depth: 12.46,
      eaves: 6.63,
      ridge: 9.54,
      wall: red,
      side: garage,
      porch: 'recess',
      doorStyle: 'tall',
      gableWindows: [[0.5, 1.29, 2, 8.14, 1.99]],
      upperWindows: [
        [0.26, 0.83, 1],
        [0.7, 1.36, 2, 5.08, 1.94],
      ],
      lower: [[0.7, 1.36, 2, 2.28, 1.79]],
      garden: 'beds',
      drive: 'none',
      paving: 'block',
      homes: [
        // Take the two paths on the bend to the angled edge of the footway.
        [
          'w1193870054',
          'R',
          { edge: 1, depth: 12.62, eaves: 7.13, ridge: 9.5, wall: 'brick:#965d49', crossing: 4.58 },
        ],
        ['w1389871939', 'R', { eaves: 6.45, ridge: 9.42 }],
        ['w1389871938', 'R', { paint: '#515958', crossing: 4.52 }],
        ['w1389871937', 'R', { ridge: 9.7, wall: 'brick:#a36850' }],
        ['w1389871936', 'R', { eaves: 6.5, ridge: 9.8 }],
        ['w1389871935', 'L', { edge: 5, eaves: 7, ridge: 10, wall: 'brick:#925944' }],
        ['w1389871934', 'L', { edge: 5, eaves: 7.1, ridge: 9.9 }],
      ],
    },
    // North-west side. OSM marks the close as a shared surface with no
    // sidewalk. Extend the gates to the 3.15 m half-width of the paving
    // while leaving the beds on the original plot line.
    {
      type: 'flushRow',
      edge: 0,
      depth: 7.92,
      eaves: 5.82,
      ridge: 7.52,
      wall: buff,
      porch: 'hood',
      hood: '#474d51',
      doorStyle: 'tall',
      lower: [[0.68, 1.42, 2]],
      upperWindows: [
        [0.22, 0.72, 1],
        [0.68, 1.42, 2],
      ],
      drive: 'front',
      garden: 'beds',
      crossing: 3.34,
      paving: 'block',
      homes: [
        [
          'w860344402',
          'L',
          { floors: 3, ridges: 'across', eaves: 7.52, ridge: 10.26, wall: red, garden: 'open' },
        ],
        ['w860344403', 'R', { wall: 'gault:#b9a47e' }],
        ['w860344405', 'L'],
        ['w860344406', 'R'],
        ['w860344407', 'L', { wall: 'gault:#c3aa84' }],
        ['w860344408', 'R', { wall: 'gault:#c3aa84' }],
      ],
    },
    // The short, full-width aprons opposite follow the same paved edge.
    {
      type: 'garageTown',
      edge: 2,
      eaves: 7.97,
      ridge: 10.18,
      depth: 5.07,
      wall: buff,
      cover: 'slate:#5d6167',
      crest: '#50555b',
      trim: '#40474a',
      frame: '#3e4549',
      gutter: '#3f4448',
      doorStyle: 'tall',
      door: 2.4,
      porch: 'recess',
      lower: [
        [0.61, 2.53, 0],
        [0.86, 1.33, 2],
      ],
      upperWindows: [
        [0.24, 1.72, 2],
        [0.59, 1.39, 2],
        [0.85, 1.38, 2],
      ],
      tall: [1.58, 1.62],
      garden: 'paved',
      drive: 'full',
      footway: 3.42,
      homes: [
        ['w860344424', 'R', { eaves: 7.81, ridge: 9.98 }],
        ['w860344423', 'L'],
      ],
    },
  ],
} satisfies StreetStudy
