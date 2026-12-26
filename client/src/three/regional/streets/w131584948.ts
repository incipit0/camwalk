import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Mariner's Way, the block-paved court. The two terrace outlines face
// across the drive. The much shallower pair closes its east end, with
// the entrance doors together to clear the flanks of the terraces.
// OSM 16 Dec 2026 and EA 1 m ranges, including the eaves along the long
// walls of the pair. Juliet railings over garages on this street described
// in the letting details (undated, consulted 26 Dec 2026)
// https://fs-02.apex27.co.uk/data_5c60/listing_67191_0050_7eb98cfd.pdf
// Three units on each long face, finish, repeated railings, door positions
// and the details of the shorter pair are estimates.

const brick = 'brick:#a2654b'
const stock = 'gault:#c3a579'
const trim = '#eeeae1'
const town = {
  wall: stock,
  band: brick,
  bandAt: [2.76, 5.5],
  lintel: brick,
  cover: 'concrete:#655443',
  trim,
  frame: trim,
  gutter: '#3e3835',
  porch: 'hood',
  doorStyle: 'panel',
  lower: [[0.66, 2.35, 0]],
  upperWindows: [
    [0.2, 0.89, 2],
    [0.67, 1.86, 2, 5.02, 2.02],
  ],
  juliet: '#354045',
  heads: [2.28, 5.02],
  drive: 'full',
  // The drives meet the sides of the paved lane. A small common apron
  // in marinerApproaches closes the gap beyond the mapped head.
  crossing: 2,
  garden: 'open',
  bins: false,
  paving: 'block',
  flatBacks: true,
} satisfies HomeChange

export default {
  homes: [
    {
      type: 'garageTown',
      ...town,
      edge: 0,
      eaves: 8.58,
      ridge: 10.82,
      depth: 10.89,
      homes: [
        [
          'w131419447',
          'RLR',
          {
            each: {
              0: { paint: '#405951' },
              1: { paint: '#6c3731' },
              2: { paint: '#333e4b' },
            },
          },
        ],
      ],
    },
    {
      type: 'garageTown',
      ...town,
      edge: 2,
      eaves: 8.51,
      ridge: 10.88,
      depth: 11.48,
      homes: [
        [
          'w131419451',
          'LRL',
          {
            each: {
              0: { paint: '#713e30' },
              1: { paint: '#395454' },
              2: { paint: '#2d373e' },
            },
          },
        ],
      ],
    },
    {
      type: 'infill',
      edge: 3,
      depth: 5.66,
      eaves: 5.4,
      ridge: 7.4,
      wall: brick,
      band: stock,
      bandAt: [2.72],
      cover: 'concrete:#655443',
      door: 1.23,
      doorStyle: 'panel',
      porch: 'gable',
      lower: [
        [0.33, 1.44, 2],
        [0.59, 1.82, 3],
        [0.85, 1.67, 3],
      ],
      upperWindows: [
        [0.12, 0.93, 2],
        [0.34, 1.44, 2],
        [0.59, 1.65, 2],
        [0.85, 1.58, 2],
      ],
      garden: 'open',
      paving: 'block',
      drive: 'none',
      plot: 2.06,
      bins: false,
      flatBacks: true,
      homes: [['w131419452', 'RL', { each: { 0: { paint: '#325047' }, 1: { paint: '#754737' } } }]],
    },
  ],
} satisfies StreetStudy
