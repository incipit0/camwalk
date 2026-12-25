import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Cockcroft Place, a private estate of about sixty flats and houses in gardens off Clarkson Road.
// The place `clarkson` draws its hedges, fences and trees.
//
// Measured: eaves, ridges, steps in the rows and the parts which stand out, from the Environment
// Agency 1 m height survey flown on 11 December 2019. It lies about 2.5 m east of the map here.
//
// Seen: the flats beside the car park and their garden side, in the photographs of
//   https://www.rightmove.co.uk/properties/174693254 (sale, about 2025) and of a letting of one flat
//   (Radcliffe and Rust, undated). Red-brown brick with brighter courses, brown pantiles and frames,
//   black boarding on the first floor towards the cars, stairs behind tall glass and balconies
//   towards the lawn. The estate dates from 1976 to 1982 by its energy certificates.
//
// Estimates: the houses, the flats beside Grange Road, those over the field and the low block at
// Clarkson Road, which no photograph shows. They take the finishes of the others.
const brick = 'brick:#8d6553',
  course = 'brick:#a65f49',
  tiles = 'concrete:#5f473b',
  boards = 'board:#2d2b29',
  brown = '#40312a',
  black = '#2b2d2f'

const estate = {
  roof: 'gable',
  wall: brick,
  cover: tiles,
  crest: '#59433a',
  lintel: course,
  sill: '#a4553d',
  frame: brown,
  trim: brown,
  gutter: black,
  door: brown,
  slab: '#5c5048',
  rail: brown,
  balcony: [1.3, true],
  canopy: 'none',
  usual: ['.'],
  sizes: { W: [2, 1.3, 3], w: [1.2, 1.25, 2], n: [0.6, 1, 1] },
} satisfies BlockOptions
const three = {
  ...estate,
  floors: 3,
  bands: [
    [2.55, 0.23, course],
    [5.2, 0.23, course],
  ],
} satisfies BlockOptions

/** Two storeys under a tiled lean-to behind the flats, boarded above the shared door. */
const boarded = (left: number, right: number, back: number): NonNullable<BlockOptions['add']>[number] => ({
  ...estate,
  type: 'councilFlats',
  at: [left, right, back, back + 1.3],
  floors: 2,
  roof: 'lean',
  eaves: 5.35,
  ridge: 6.35,
  upper: boards,
  walls: { 0: ['.'], 1: ['.'], 2: ['W.W', 'wDw'], 3: ['.'] },
})
/** Brick stair with one strip of glass over a door to the garden. */
const stair = (left: number, right: number): NonNullable<BlockOptions['add']>[number] => ({
  ...estate,
  type: 'councilFlats',
  at: [left, right, -1.2, 0],
  floors: 3,
  roof: 'mono',
  eaves: 7.4,
  ridge: 8,
  walls: { 0: ['g', 'g', 'D'], 1: ['.'], 2: ['.'], 3: ['.'] },
})

export default {
  tarmac: true,
  blocks: [
    // Beside the car park
    [
      'w148501269',
      'councilFlats',
      {
        ...three,
        front: 0,
        eaves: 7.9,
        ridge: 10.2,
        walls: {
          0: ['BwB.w', 'BwB.w', 'FwF.w'],
          2: ['w.W', 'w.W', 'w.W'],
          1: ['.n.'],
          3: ['.n.'],
        },
        widths: { 0: [3.6, 2, 4, 3.4, 3.8], 2: [3.5, 6.5, 6.9] },
        add: [boarded(6.9, 13.4, 9.3), stair(9.8, 12.8)],
      },
    ],
    [
      'w176200416',
      'councilFlats',
      {
        ...three,
        front: 0,
        eaves: 8.1,
        ridge: 10.3,
        walls: {
          0: ['BwB.w', 'BwB.w', 'FwF.w'],
          2: ['w.W', 'w.W', 'w.W'],
          1: ['.n.'],
        },
        widths: { 0: [3.4, 1.9, 3.7, 3.2, 3.6], 2: [4, 5.5, 6.3] },
        add: [boarded(6.3, 11.8, 9.4), stair(9.1, 12.1)],
      },
    ],
    [
      'w192927911',
      'councilFlats',
      {
        ...three,
        front: 0,
        eaves: 8.1,
        ridge: 10.3,
        walls: {
          0: ['BB.wB', 'BB.wB', 'FF.wF'],
          2: ['W.w', 'W.w', 'W.w'],
          3: ['.n.'],
        },
        widths: { 0: [3.2, 3.4, 3.2, 2, 3.4], 2: [5.2, 5.5, 4.5] },
        add: [boarded(4.5, 10, 9.4), stair(6.7, 9.7)],
      },
    ],
    // Over the field
    [
      'w176200439',
      'councilFlats',
      {
        ...three,
        front: 1,
        ridges: 'along',
        eaves: 8,
        ridge: 10.9,
        walls: {
          1: ['wgw', 'wgw', 'wDw'],
          3: ['BwB', 'BwB', 'FwF'],
          0: ['.w.w.'],
          2: ['.w'],
        },
      },
    ],
    [
      'w176200430',
      'councilFlats',
      {
        ...three,
        front: 1,
        ridges: 'along',
        eaves: 8,
        ridge: 10.9,
        walls: {
          1: ['wgw', 'wgw', 'wDw'],
          3: ['BwB', 'BwB', 'FwF'],
          2: ['.w.w.'],
          0: ['w.'],
        },
      },
    ],
    // Along Grange Road, three roofs in one row with their doors on the west
    [
      'w176200417',
      'councilFlats',
      {
        ...three,
        front: 2,
        ridges: 'along',
        eaves: 8.2,
        ridge: 10.8,
        walls: {
          2: ['WgwW', 'WgwW', 'WDwW'],
          0: ['BwW.', 'BwW.', 'FwW.'],
          1: ['w.w'],
        },
        add: [{ ...boarded(8.4, 12.8, 12.9), walls: { 0: ['.'], 1: ['.'], 2: ['W', 'W'], 3: ['.'] } }],
      },
    ],
    [
      'w192928056',
      'councilFlats',
      {
        ...three,
        front: 6,
        ridges: 'along',
        eaves: 8.2,
        ridge: 10.8,
        bars: [
          { at: [0, 11.1, 0, 11.05] },
          { at: [2.9, 7.7, 10.5, 12.8], roof: 'lean', eaves: 5.4, ridge: 6.6 },
        ],
        walls: {
          6: ['wWgw', 'wWgw', 'wWDw'],
          0: ['w'],
          2: ['W'],
          4: ['w'],
        },
      },
    ],
    [
      'w956281222',
      'councilFlats',
      {
        ...three,
        front: 4,
        ridges: 'along',
        eaves: 8.2,
        ridge: 10.5,
        walls: {
          4: ['wW'],
          0: ['B', 'B', 'F'],
          2: ['n'],
          5: ['.w.w.'],
        },
      },
    ],
    // Two storeys at Clarkson Road, with a low porch in the middle of both long sides
    [
      'w148501265',
      'councilFlats',
      {
        ...estate,
        front: 0,
        floors: 2,
        eaves: 5.5,
        ridge: 7.4,
        bands: [[2.6, 0.23, course]],
        walls: {
          0: ['WnWnW', 'W...W'],
          2: ['WnWnW', 'W...W'],
          1: ['.w.'],
          3: ['.w.'],
        },
        add: [
          {
            ...estate,
            type: 'councilFlats',
            at: [5.9, 11.7, -1.3, 0],
            floors: 1,
            roof: 'mono',
            eaves: 2.45,
            ridge: 3.3,
            walls: { 0: ['DwD'], 1: ['.'], 2: ['.'], 3: ['.'] },
          },
          {
            ...estate,
            type: 'councilFlats',
            at: [5.9, 11.7, 8.2, 9.3],
            floors: 1,
            roof: 'lean',
            eaves: 2.45,
            ridge: 3.2,
            walls: { 0: ['.'], 1: ['.'], 2: ['w.w'], 3: ['.'] },
          },
        ],
      },
    ],
  ],
  homes: [
    // Two pairs behind Clarkson Road, the eastern one set forward
    {
      type: 'leanPorch',
      edge: [3, 5],
      road: 'w3997929',
      eaves: 5.6,
      ridge: 7.5,
      wall: brick,
      cover: tiles,
      hood: tiles,
      crest: '#59433a',
      lintel: course,
      sill: '#a4553d',
      frame: brown,
      trim: brown,
      gutter: black,
      flatBacks: true,
      garden: 'open',
      drive: 'none',
      homes: [['w148501267', 'LRLR', { at: [5.95, 11.9, 17.55] }]],
    },
    // Four stepped houses facing the road through the estate
    {
      type: 'leanPorch',
      edge: 1,
      road: 'w3997932',
      eaves: 5.7,
      ridge: 7.7,
      wall: brick,
      cover: tiles,
      hood: tiles,
      crest: '#59433a',
      lintel: course,
      sill: '#a4553d',
      frame: brown,
      trim: brown,
      gutter: black,
      flatBacks: true,
      garden: 'beds',
      drive: 'none',
      homes: [
        ['w176200418', 'L'],
        ['w176200421', 'R', { paint: '#2f4437' }],
        ['w176200438', 'L', { depth: 9, rear: [2.4, 3.3, 'lean'] }],
        ['w176200413', 'R', { depth: 9, rear: [2.4, 3.3, 'lean'], paint: '#6b2f28' }],
      ],
    },
  ],
} satisfies StreetStudy
