import type { HomeChange, HomeType } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Lilywhite Drive: the first two town houses of the north side, and the row of
// six behind the gardens of Green's Road. They continue the rows in
// w397118956.ts, so sizes, colours and openings are the same as there.
//
// Seen: buff brick over a dark brick ground floor, halves which come forward
// beside the front doors, tall windows in dark frames, oak doors and garages. A
// sale brochure of June 2019 for No. 26,
// https://media.onthemarket.com/properties/7054044/992934314/document-0.pdf
// and a letting page with the end house of a row,
// https://www.rightmove.co.uk/property-to-rent/property-61038562.html
//
// Measured: 9.6 m to the flat roof of the north side, from the Environment
// Agency 1 m height survey flown on 11 December 2019. The survey has nothing for
// the row of six. It takes the 6.4 m of the houses in line with it.
//
// Estimates: which half of each house comes forward and by how much, the stores
// in front of the row of six, and all rear windows.
type Door = 'L' | 'R'
const oak = '#80603c',
  dark = '#2f3a42',
  brown = 'brick:#6b5a50',
  bronze = 'zinc:#7f7466'
const estate: HomeChange & { type: HomeType } = {
  type: 'cubeTown',
  floors: 2,
  parapet: 0.25,
  wall: brown,
  upper: 'gault:#b8a48b',
  split: 2.75,
  cover: 'felt:#8b9296',
  trim: '#5a5d5f',
  gutter: dark,
  frame: dark,
  sill: dark,
  heads: [2.4, 5.2],
  tall: [1.15, 2.1],
  porch: 'hood',
  hood: '#7d7365',
  doorStyle: 'tall',
  paint: oak,
  juliet: dark,
  pipes: 'stack',
  flatBacks: true,
  footway: 3.45,
  garden: 'open',
  drive: 'full',
  paving: 'tarmac',
}
const rear: NonNullable<NonNullable<HomeChange['walls']>['rear']> = {
  lower: [[0.5, 2.3, 3, 2.25, 2.1]] as [number, number, number, number, number][],
  upper: [
    [0.26, 0.7, 1],
    [0.74, 0.7, 1],
  ] as [number, number, number][],
}

/** A narrow house: one half stands forward beside the door, with stores between each pair. */
function narrow(id: string, door: Door, wide: number, end?: number): [string, Door, HomeChange] {
  const half = wide / 2,
    right = door === 'R',
    at = (n: number) => (right ? n : 1 - n)
  const doors = {
    lower: [
      [0.28, 1.5, 0],
      [0.74, 1.5, 0],
    ] as [number, number, number][],
  }
  const stores: NonNullable<HomeChange['add']> = end
    ? [
        {
          at: [wide - 0.8, wide + 0.8, -end, -0.95],
          wing: {
            eaves: 1.7,
            wall: brown,
            paint: oak,
            trim: dark,
            walls: { front: {}, rear: {}, left: doors, right: doors },
          },
        },
      ]
    : []
  return [
    id,
    door,
    {
      door: half - 0.6,
      add: [
        {
          at: right ? [0, half, -1.1, 0] : [half, wide, -1.1, 0],
          wing: {
            eaves: 6.4,
            walls: { front: { lower: [[at(0.62), 1.5, 1]], upper: [[at(0.58), 0.8, 1]] }, left: {}, right: {} },
          },
        },
        ...stores,
      ],
    },
  ]
}

/** A wide house: garage and large windows beside the half which stands forward over the front door. */
function broad(id: string, door: Door, wide: number): [string, Door, HomeChange] {
  const half = wide / 2,
    right = door === 'R'
  return [
    id,
    door,
    {
      door: half - 0.6,
      add: [
        {
          at: right ? [0, half, -1.1, 0] : [half, wide, -1.1, 0],
          wing: {
            eaves: 9.6,
            paint: oak,
            walls: {
              front: { door: right ? 0.6 : 0.4, upper: [[right ? 0.64 : 0.36, 0.45, 1, 5.2, 1.84]] },
              left: { gable: right ? [] : [[0.5, 0.5, 1, 8.2, 1.84]] },
              right: { gable: right ? [[0.5, 0.5, 1, 8.2, 1.84]] : [] },
            },
          },
        },
        {
          at: right ? [0.1, half, -2, -1.1] : [half, wide - 0.1, -2, -1.1],
          wing: { eaves: 2.66, open: 2.5, wall: bronze, trim: '#7d7365' },
        },
      ],
    },
  ]
}

export default {
  homes: [
    {
      ...estate,
      edge: 3,
      eaves: 9.35,
      ridge: 9.35,
      doorStyle: 'none',
      porch: 'none',
      lower: [[0.24, 2.4, 0]],
      upperWindows: [[0.27, 1.9, 3, 5.2, 2.1]],
      gableWindows: [[0.31, 0.9, 1, 8.2, 2.1]],
      walls: { rear: { ...rear, gable: [[0.5, 1.6, 2, 8.2, 2.1]] }, left: {}, right: {} },
      homes: [broad('w579402816', 'R', 7.3), broad('w579402813', 'L', 8)],
    },
    {
      ...estate,
      road: 'w397118957',
      edge: 1,
      setBack: 1.1,
      eaves: 6.15,
      ridge: 6.15,
      lower: [],
      upperWindows: [[0.2, 0.4, 1, 5.2, 1.84]],
      walls: { rear, left: {}, right: {} },
      homes: [
        narrow('w579402764', 'R', 4.74, 4.8),
        narrow('w579402765', 'L', 4.74),
        narrow('w579402766', 'R', 4.95, 4.8),
        narrow('w579402767', 'L', 5.3),
        narrow('w579402768', 'R', 5.66, 4.8),
        narrow('w554623275', 'L', 4.38),
      ],
    },
  ],
} satisfies StreetStudy
