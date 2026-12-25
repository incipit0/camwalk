import type { Bay, HomeRow } from '../homeTypes'
import type { Dormer, FrontGable } from '../homeVillaTypes'
import type { StreetStudy } from '../streetStudies'

type Row = Omit<HomeRow, 'homes'>

// Lensfield Road, north side from Regent Street to Panton Street: the end of the
// eighteenth-century row at the corner, then the villas Nos 20 to 34 of about 1902,
// Buildings of Local Interest which belong to Downing College.
// https://www.greatercambridgeplanning.org/media/1513/historic-core-appraisal-2016-lensfield-road.pdf
//
// Measured: eaves, ridges, wings and the changes of roof from the Environment
// Agency 1 m height survey flown on 11 December 2019.
// Seen: Nos 26 to 28 and No 34 in photographs of 6 April 2000,
// https://www.cambridge2000.com/cambridge2000/html/0004/P4060482.html and
// https://www.cambridge2000.com/cambridge2000/html/0004/P4060480.html
// Estimates: Nos 20 to 24 and 30 to 32 follow their neighbours and the survey,
// the shopfronts of Nos 10 to 16, all side doors, backs and gardens.
const red = 'brick:#94604c'
const brown = 'plain:#6f5145'
const white = '#f0eee6'

/** The way in is at the outer side, in the passage between two pairs. */
const side: {
  door: number
  lower: [number, number, number][]
  upper: [number, number, number][]
} = {
  door: 0.6,
  lower: [[0.3, 0.9, 1]],
  upper: [
    [0.3, 0.9, 1],
    [0.66, 0.7, 1],
  ],
}
const west = { walls: { left: side } }
const east = { walls: { right: { ...side, door: 0.4 } } }

const villa: Row = {
  type: 'stoneBayVilla',
  overhang: 0.12,
  roof: 'hip',
  wall: red,
  stackWall: red,
  cover: brown,
  crest: '#8a4a38',
  trim: '#ece8dc',
  lintel: 'brick:#a5654f',
  bandAt: [],
  porch: 'none',
  doorStyle: 'none',
  heads: [2.95, 6.2],
  tall: [1.95, 1.75],
  stack: 'both',
  stackHigh: 1.9,
  pots: 2,
  garden: 'wall',
  gardenWall: 'brick:#8c5647',
  piers: 'cap',
  divider: 'wall',
}

/** Square bay of brick with a gable of paler brick over it. */
const brickBay: Bay = {
  shape: 'square',
  storeys: 2,
  wide: 4.2,
  at: 0.72,
  out: 0.45,
  top: 'flat',
  walls: red,
  base: red,
  apron: red,
  lights: 2,
}
const paleGable: FrontGable = {
  wide: 4.4,
  at: 0.72,
  out: 0.5,
  top: 10.3,
  wall: 'brick:#b08068',
  window: [1.2, 2, 1.2, 0.5],
}
/** White joinery with timbers between the floors, under a black and white gable. */
const whiteBay: Bay = {
  shape: 'square',
  storeys: 2,
  wide: 3.4,
  out: 0.7,
  top: 'flat',
  lights: 4,
  paint: white,
  base: red,
  apron: 'render:#ece8dc',
}
const timbered: FrontGable = { wide: 3.7, out: 0.1, wall: 'render:#ece8dc', timber: '#2b2724' }

/** Colour-washed cottage under old brindled tiles, on the pavement. */
const cottage: Row = {
  type: 'plainRow',
  ridges: 'along',
  cover: 'plain:#7d5a45',
  crest: '#86543f',
  trim: '#e8e4d8',
  overhang: 0.2,
  heads: [2.25, 4.1],
  tall: [1.35, 1.1],
  glazing: 'sash',
  panes: [3, 2],
  stackWall: 'brick:#8f6a55',
  pots: 3,
  outrigger: false,
  garden: 'paved',
}
const segmental: Dormer = { wide: 1.1, lights: 2, high: 0.85, roof: 'flat', up: 0.35 }

export default {
  homes: [
    {
      // Nos 26 to 28 and the pair west of them. The two bays of a pair stand side by side in its middle.
      ...villa,
      eaves: 7.4,
      ridge: 10.7,
      bay: brickBay,
      gables: [paleGable],
      dormers: [{ at: 0.38, wide: 1.4, lights: 3, high: 0.9, roof: 'flat', up: 0.7, wall: `board:${white}` }],
      lower: [[0.22, 1.05, 1]],
      upperWindows: [[0.22, 1.05, 1]],
      depth: 11.6,
      rear: [2.9, 3.8, 'lean'],
      homes: [
        ['w134800778', 'L', west],
        ['w134800777', 'R', east],
        ['w134800776', 'L', west],
        ['w134800775', 'R', east],
      ],
    },
    {
      // No 34, alone, with three timbered gables and its door in the middle.
      ...villa,
      eaves: 7.4,
      ridge: 10.8,
      roof: 'gable',
      doorStyle: 'half',
      paint: '#5d3a30',
      paving: 'flags',
      dentil: undefined,
      bay: { ...whiteBay, at: 0.17, twin: true },
      gables: [
        { ...timbered, at: 0.17, top: 10.6, window: [1.3, 2, 1.4, 0.5] },
        { ...timbered, wide: 2.4, at: 0.5, top: 10, window: [0.9, 1, 1.1, 0.7] },
        { ...timbered, at: 0.83, top: 10.6, window: [1.3, 2, 1.4, 0.5] },
      ],
      lower: [],
      upperWindows: [[0.5, 1.1, 1]],
      depth: 12.3,
      rear: [
        [6.8, [7.6, 8.4, 'hip']],
        [4, 3.3],
      ],
      homes: [['w134800779', 'C', { walls: { left: { lower: [[0.4, 0.9, 1]], upper: [] } } }]],
    },
    {
      // The widest of them, alone under one broad hipped roof.
      ...villa,
      eaves: 7.3,
      ridge: 11.6,
      doorStyle: 'half',
      paint: '#33463e',
      bay: { ...brickBay, wide: 3.8, at: 0.2, twin: true },
      gables: [
        { ...paleGable, wide: 4, at: 0.2 },
        { ...paleGable, wide: 4, at: 0.8 },
      ],
      lower: [
        [0.37, 1, 1],
        [0.63, 1, 1],
      ],
      upperWindows: [
        [0.38, 1.05, 1],
        [0.5, 1.05, 1],
        [0.62, 1.05, 1],
      ],
      depth: 14.3,
      rear: [2.9, 3.6, 'lean'],
      homes: [['w134800774', 'C']],
    },
    {
      // The pair nearest Regent Street. Its outline carries the two broad bays beside the party wall.
      ...villa,
      eaves: 7.4,
      ridge: 10.8,
      paving: 'flags',
      bay: false,
      rear: [6.6, 7.6, 'gable'],
      front: {
        eaves: 7.4,
        ridge: 10.2,
        roof: 'gable',
        walls: {
          front: {
            lower: [
              [0.2, 0.8, 1],
              [0.5, 1, 1],
              [0.8, 0.8, 1],
            ],
            upper: [
              [0.2, 0.8, 1],
              [0.5, 1, 1],
              [0.8, 0.8, 1],
            ],
            gable: [[0.5, 1.1, 2]],
          },
        },
      },
      lower: [[0.24, 1.1, 1]],
      upperWindows: [[0.24, 1.1, 1]],
      homes: [
        [
          'w134800773',
          'L',
          {
            ...west,
            edge: [0, 4],
            depth: 12.4,
          },
        ],
        // The street runs askew here. The hedge fills the wall out as far as its gate piers.
        ['w134800772', 'R', { ...east, edge: [0, 3], depth: 12.4, garden: 'privet' }],
      ],
    },
    {
      // Nos 10 to 16, listed at Grade II, with small windows in the tiles.
      ...cottage,
      homes: [
        [
          'w972902643',
          'L',
          {
            edge: 0,
            coat: 'painted:#e6dfcb',
            sides: 'painted:#e6dfcb',
            eaves: 4.5,
            ridge: 6.7,
            roof: 'gable',
            lower: [],
            shop: { paint: '#2f4238', door: 'middle', high: 2.7 },
            upperWindows: [],
            dormers: [
              { ...segmental, at: 0.2 },
              { ...segmental, at: 0.5 },
              { ...segmental, at: 0.8 },
            ],
          },
        ],
        [
          'w972902642',
          'L',
          {
            edge: 1,
            coat: 'painted:#ece8dc',
            sides: 'painted:#ece8dc',
            eaves: 4.6,
            ridge: 6.7,
            ridgeAt: 2,
            depth: 4.6,
            rear: 2.8,
            lower: [],
            shop: { paint: '#5c3b34', door: 'right', high: 2.7 },
            upperWindows: [],
            dormers: [{ ...segmental, at: 0.5 }],
            stack: 'none',
          },
        ],
        [
          'w972902640',
          'R',
          {
            edge: 2,
            coat: 'render:#e6dfcb',
            sides: 'render:#e6dfcb',
            eaves: 4.4,
            ridge: 6.7,
            ridgeAt: 2.5,
            depth: 5,
            rear: 2.7,
            lower: [
              [0.36, 0.95, 1],
              [0.74, 0.95, 1],
            ],
            upperWindows: [],
            dormers: [
              { ...segmental, at: 0.3 },
              { ...segmental, at: 0.72 },
            ],
            paint: '#2d4a3f',
          },
        ],
        [
          'w972902644',
          'R',
          {
            edge: 1,
            coat: 'render:#ece8dc',
            sides: 'render:#ece8dc',
            eaves: 5,
            ridge: 6.7,
            lower: [[0.66, 0.85, 1]],
            upperWindows: [[0.5, 0.85, 1]],
            stack: 'none',
            paint: '#33383d',
          },
        ],
      ],
    },
    {
      // Store beside the Scott Polar Research Institute.
      type: 'garage',
      wall: 'gault:#b9a37a',
      eaves: 2.9,
      ridge: 2.9,
      cover: 'felt:#6c6a66',
      trim: '#4a4c4d',
      paint: '#3f4a45',
      doorStyle: 'plank',
      homes: [['w1557646446', 'C']],
    },
  ],
} satisfies StreetStudy
