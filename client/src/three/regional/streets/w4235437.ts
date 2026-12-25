import type { Bar, BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// The three joined blocks of flats on the south side of George Pateman Court.
//
// Seen: three storeys of buff brick with low brown roofs, front doors on access galleries behind
// brick parapets along the north side, brown window frames, and a lawn to the south.
// https://www.geograph.org.uk/photo/4849993 (October 2015) and 7906812 (July 2023)
// Measured: two low ridges side by side, 8.6 m high, and a lower western end, from the Environment
// Agency 1 m height survey flown on 11 December 2019. The estate dates from 1976 to 1982, see
// places/patemanCourt.ts.
//
// Estimates: the south side, the number of doors on each gallery, where the stairs are and how
// much of the ground floor is parking.
const buff = 'gault:#c0a473',
  brown = '#5b4a3d',
  tiles = 'concrete:#6a5140'
const flats = {
  floors: 3,
  wall: buff,
  cover: tiles,
  frame: brown,
  sill: '#8c7a62',
  trim: brown,
  gutter: brown,
  overhang: 0.35,
  front: 1,
  // Solid parapets in the colour of the bricks.
  rail: '#b89d6e',
  slab: '#b5a88f',
  door: '#4b5a63',
  garageDoor: '#6b5a49',
  sizes: { W: [1.9, 1.25, 3], w: [1.1, 1.2, 2], s: [0.7, 0.8, 1] },
} satisfies BlockOptions
/** A pair of low roofs, front and back, over the width from `l` to `r`. */
const twin = (l: number, r: number, deep: number, eaves = 7.4) =>
  [
    { at: [l, r, 0, deep / 2 + 0.6], roof: 'gable', ridges: 'along', eaves, ridge: eaves + 1.15 },
    { at: [l, r, deep / 2 - 0.6, deep + 0.3], roof: 'gable', ridges: 'along', eaves, ridge: eaves + 1.05 },
  ] satisfies Bar[]

export default {
  footway: 0,
  homes: [],
  blocks: [
    [
      'w134688427',
      'deckFlats',
      {
        ...flats,
        roof: 'flat',
        eaves: 7.4,
        ridge: 7.4,
        parapet: 0,
        bars: twin(0, 25.8, 12.6),
        walls: {
          0: ['.w.', '.w.', '...'],
          1: ['gAAAAA', 'gAAAAA', 'DUUGGw'],
          3: ['WwWWwW', 'WwWWwW', 'WwWWwW'],
        },
      },
    ],
    [
      'w134688425',
      'deckFlats',
      {
        ...flats,
        roof: 'flat',
        eaves: 7.4,
        ridge: 7.4,
        parapet: 0,
        bars: twin(0, 31.2, 13.2),
        walls: {
          1: ['AAAgAAA', 'AAAgAAA', 'GGUDUGG'],
          3: ['WwWWwWW', 'WwWWwWW', 'WwWWwWW'],
        },
      },
    ],
    [
      'w134688426',
      'deckFlats',
      {
        ...flats,
        roof: 'flat',
        eaves: 7.4,
        ridge: 7.4,
        parapet: 0,
        bars: [...twin(0, 9.4, 12.2), ...twin(9.4, 14.6, 12.2, 5)],
        walls: {
          1: ['AA.', 'AAw', 'GUd'],
          2: ['...', '.w.', '.w.'],
          3: ['.WW', 'wWW', 'wWW'],
        },
      },
    ],
  ],
} satisfies StreetStudy
