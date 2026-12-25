import type { BlockOptions } from '../homeBlocks'
import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Selwyn Gardens, and the flats, garages and mews of Pinehurst behind it.
//
// Measured: eaves, ridges, hips and wings, from the Environment Agency 1 m
// height survey flown on 11 December 2019. Which house is number 4, 5, 6 or 9
// follows from the positions of the photographs and the plan of a sale.
//
// Selwyn Gardens. The conservation area appraisal of 2011 has 1 to 3 by G H
// Shackle, 1893, with Dutch gables, 5 and 6 of about 1888 attributed to J J
// Stephenson, and 8 by W M Fawcett, about 1889, in red brick under a hipped
// tiled roof. 7 is a student house of Corpus Christi College.
// https://www.greatercambridgeplanning.org/media/1637/west-cambridge-conservation-area-appraisal-2011.pdf
// 4 and 5, July 2000: https://www.cambridge2000.com/cambridge2000/html/0007/P7201754.html and P7201753.html
// 6 and 9 in sales of the 2020s: https://www.onthemarket.com/details/14817683/ and /16434050/
//
// Pinehurst. Manor Court of 1933 by T P Bennett, Redwood Lodge of 1990 to 1992
// by Stefan Zins Associates, both in March 2000:
// https://www.cambridge2000.com/cambridge2000/html/0003/P3040228.html and P3040230.html
// Manor Court and the three blocks of the 1960s also follow undated photographs
// in adverts: https://www.rah.co.uk/property/manor-court-cambridge-2
//
// Estimates: 7 and 8, the house between 4 and 5, every house on the south side
// and at the bend, the backs, the fronts of the stables and the coach house, the
// doors of all garages, and gardens other than those of 4 and 9. The equal hipped
// buildings south of Redwood Lodge are drawn as garages, because each is four
// bays wide with eaves at 2.6 m and its flats are let with garages nearby.
const red = 'brick:#8f5d4a'
const tiles = 'plain:#6b4a3e'
const buff = 'gault:#ab9072'
const orange = 'brick:#a86a50'
const heads = 'brick:#9f5540'
const hung = 'tile:#8d4f3b'
const white = '#eeece4'
const black = '#26282a'

/** Five storeys of brick piers with dark teal panels between them. */
const sixties: BlockOptions = {
  front: 0,
  floors: 5,
  eaves: 13.4,
  ridge: 13.4,
  roof: 'flat',
  parapet: 0.12,
  wall: orange,
  trim: '#8f9594',
  frame: '#d8dbd8',
  sill: '#c9ccc8',
  door: '#2d3a3d',
  slab: '#2d4d52',
  panel: 'plank:#a4633c',
  sizes: { W: [3.7, 1.5, 3], w: [1.45, 1.45, 2], n: [1.15, 1.45, 2] },
  finishes: { t: 'board:#2d4d52' },
  walls: {
    0: ['nwnwIw.w.n.', 'nwnwDw.w.n.'],
    1: ['.W.w.w.W.'],
    2: ['.n.w.wIwnwn', '.n.w.wDwnwn'],
    3: ['.W.w.w.W.'],
  },
  widths: {
    0: [3.2, 1.7, 3.4, 2, 1.9, 2.1, 1.3, 1.8, 2.8, 2.4, 3.4],
    1: [0.6, 4, 2.7, 1.6, 0.4, 1.6, 2.7, 4, 0.6],
    2: [3.4, 2.4, 2.8, 1.8, 1.3, 2.1, 1.9, 2, 3.4, 1.7, 3.2],
    3: [0.6, 4, 2.7, 1.6, 0.4, 1.6, 2.7, 4, 0.6],
  },
  clad: {
    0: ['.t.t...t...'],
    1: ['.t.t.t.t.'],
    2: ['...t...t.t.'],
    3: ['.t.t.t.t.'],
  },
  plant: [[13, 8.6, 7, 4.6, 3.6]],
}
/** Flat-roofed garages back to back, with doors on the long sides. */
const garages: BlockOptions = {
  eaves: 2.55,
  wall: orange,
  trim: '#dcdad2',
  garageDoor: '#d4d2c8',
  street: ['.'],
  sizes: { G: [2.2, 2, 0] },
}
/** Four garages under a hipped tiled roof. */
const tiledGarages: BlockOptions = {
  front: 1,
  roof: 'hip',
  eaves: 2.6,
  ridge: 5.5,
  overhang: 0.35,
  wall: buff,
  cover: tiles,
  trim: '#4a3b32',
  gutter: '#2f2b29',
  garageDoor: '#6b5140',
  walls: { 1: ['GGGG'] },
  sizes: { G: [2.3, 2.05, 0] },
}
/** One storey with rooms in the roof. */
const mews: BlockOptions = {
  floors: 1,
  eaves: 3,
  ridge: 5.5,
  roof: 'gable',
  wall: buff,
  cover: tiles,
  trim: '#4a3b32',
  gutter: '#2f2b29',
  frame: '#4a3b32',
  door: '#3d4a44',
  canopy: 'none',
  usual: ['w'],
  pitch: 3.4,
  sizes: { w: [1.2, 1.2, 2] },
}
/** Red brick house of about 1890 with white sashes. */
const villa: BlockOptions = {
  floors: 2,
  roof: 'hip',
  wall: red,
  cover: tiles,
  glazing: 'top',
  frame: white,
  sill: '#8a5641',
  lintel: heads,
  trim: white,
  gutter: black,
  overhang: 0.3,
  canopy: 'none',
  door: '#7e2f2a',
  usual: ['w'],
  pitch: 3.8,
  sizes: { w: [1.15, 1.7, 2], W: [1.9, 1.7, 3], n: [0.8, 1.2, 1] },
}

const manor = 'brick:#87604f'
/** A brick balcony on a white slab at the front of Manor Court, 1.05 m high over `y`. */
const ledge = (
  l: number,
  r: number,
  y: number,
  f = -1.25,
  k = 0
): NonNullable<BlockOptions['add']>[number] => ({
  at: [l, r, f, k],
  above: y - 0.16,
  eaves: y + 0.95,
  ridge: y + 0.95,
  roof: 'flat',
  parapet: 0,
  overhang: 0,
  floors: 1,
  wall: manor,
  bands: [[y - 0.16, 0.2, 'render:#eeece4']],
  trim: white,
  street: ['.'],
  usual: ['.'],
  canopy: 'none',
})
/** One step of a Dutch gable in front of the roof, with a course of brick or stone along its top. */
const step = (
  l: number,
  r: number,
  from: number,
  to: number,
  trim: NonNullable<BlockOptions['trim']> = '#8a5641'
): NonNullable<BlockOptions['add']>[number] => ({
  at: [l, r, -0.3, 0.1],
  above: from,
  eaves: to,
  ridge: to,
  overhang: 0.05,
  wall: red,
  trim,
  street: ['.'],
})
const stacked = [
  [5.1, 9.5],
  [14.9, 19.3],
  [25, 29.4],
  [34.8, 39.2],
]

/** Red brick with white sashes, for the houses with plain front gardens. */
const plain: HomeChange = {
  flatBacks: true,
  wall: red,
  sides: red,
  cover: tiles,
  crest: '#7d4636',
  crested: false,
  finial: undefined,
  lintel: heads,
  sill: '#8a5641',
  band: heads,
  bandAt: [3],
  stackWall: red,
  gardenWall: red,
  glazing: 'top',
  panes: [3, 2],
}

export default {
  tarmac: true,
  homes: [
    // 4: a gable to the street with a tall bay, and the way in at the side.
    {
      ...plain,
      type: 'gabledVilla',
      edge: 3,
      eaves: 6.9,
      ridge: 10.7,
      depth: 15.1,
      ridges: 'each',
      cover: 'slate:#55504e',
      glazing: 'sash',
      gables: [],
      doorStyle: 'none',
      porch: 'none',
      bay: {
        shape: 'canted',
        storeys: 2,
        wide: 3.2,
        out: 0.9,
        top: 'hip',
        at: 0.73,
        lights: 1,
        walls: red,
        base: red,
        apron: red,
        moulded: false,
        paint: white,
      },
      lower: [[0.27, 1.15, 1]],
      upperWindows: [[0.27, 1.15, 1]],
      gableWindows: [
        [0.44, 0.8, 1],
        [0.56, 0.8, 1],
      ],
      garden: 'wall',
      divider: 'fence',
      drive: 'side',
      paving: 'gravel',
      stack: 'door',
      stackIn: 1.9,
      stackHigh: 0.7,
      homes: [['w161867960', 'R']],
    },
    // Hipped roofs with the ridge running back from the street.
    {
      ...plain,
      type: 'gabledVilla',
      ridges: 'each',
      roof: 'hip',
      eaves: 7,
      ridge: 10.9,
      upperWindows: [
        [0.2, 0.9, 1],
        [0.45, 0.9, 1],
      ],
      garden: 'hedge',
      drive: 'side',
      paving: 'gravel',
      homes: [
        [
          'w161867965',
          'L',
          {
            edge: 3,
            depth: 13,
            rear: [4, 6, 'hip'],
            stackIn: 2.4,
            stackHigh: 1,
            fences: [['hedge', [11.2, -13], [27.2, -12.5], 1.8]],
            bay: {
              shape: 'square',
              wide: 3,
              out: 0.8,
              top: 'gable',
              lights: 3,
              at: 0.68,
              paint: white,
              moulded: false,
              base: red,
              apron: hung,
            },
            gables: [],
            porch: 'gable',
          },
        ],
        // 8, at the bend, with its back to the college garden.
        [
          'w161867956',
          'L',
          {
            edge: 0,
            ridge: 11.4,
            depth: 14.4,
            bay: {
              shape: 'canted',
              wide: 2.8,
              out: 0.8,
              top: 'hip',
              lights: 3,
              at: 0.76,
              paint: white,
              moulded: false,
              base: red,
              apron: hung,
            },
            gables: [],
            porch: 'round',
            stackIn: 2.4,
            stackHigh: 1.2,
          },
        ],
      ],
    },
    // The south side: a pair with four front gables, a pair with one each, and a house with a gabled wing.
    {
      ...plain,
      type: 'gabledVilla',
      roof: 'hip',
      eaves: 6.9,
      ridge: 11,
      depth: 11.9,
      bay: {
        shape: 'canted',
        storeys: 2,
        wide: 2.6,
        out: 0.7,
        top: 'flat',
        lights: 3,
        at: 0.76,
        paint: white,
        moulded: false,
        base: red,
        apron: hung,
      },
      gables: [
        { wide: 3.4, at: 0.24, top: 9.4, wall: hung, window: [1, 2] },
        { wide: 3.4, at: 0.76, top: 9.4, wall: hung, window: [1, 2] },
      ],
      upperWindows: [[0.24, 1, 2]],
      porch: 'gable',
      garden: 'privet',
      paving: 'tiles',
      homes: [
        ['w161868208', 'L', { edge: 1 }],
        ['w161868207', 'R', { edge: 1 }],
      ],
    },
    {
      ...plain,
      type: 'gabledVilla',
      roof: 'hip',
      eaves: 6.7,
      ridge: 10,
      depth: 6.6,
      rear: [6, 9.2, 'gable'],
      bay: {
        shape: 'canted',
        storeys: 2,
        wide: 2.6,
        out: 0.7,
        top: 'hip',
        lights: 3,
        at: 0.74,
        paint: white,
        moulded: false,
        base: red,
        apron: hung,
      },
      gables: [{ wide: 3.3, at: 0.74, top: 9.3, wall: 'render:#e6e1d3', timber: '#4a3c33', window: [1, 2] }],
      upperWindows: [[0.22, 0.95, 1]],
      porch: 'gable',
      garden: 'hedge',
      drive: 'side',
      paving: 'gravel',
      homes: [
        ['w161868213', 'L', { edge: 3 }],
        ['w161868209', 'R', { edge: 3 }],
      ],
    },
    {
      ...plain,
      type: 'gabledDetached',
      eaves: 5.9,
      ridge: 8.8,
      depth: 8.1,
      roof: ['gable', 'hip'],
      upper: 'render:#e6e1d3',
      split: 2.9,
      bandAt: [2.9],
      rear: [5.8, 9.4, 'gable'],
      bay: {
        shape: 'canted',
        storeys: 2,
        wide: 3,
        out: 0.7,
        top: 'flat',
        lights: 4,
        at: 0.76,
        paint: white,
        apron: hung,
        base: red,
      },
      gables: [{ wide: 4.6, at: 0.76, top: 8.7, wall: 'render:#e6e1d3', timber: '#4a3c33', window: [1.2, 3] }],
      lower: [[0.22, 1.8, 3]],
      upperWindows: [
        [0.16, 1.5, 3],
        [0.5, 0.9, 2],
      ],
      door: 7.6,
      porch: 'gable',
      garden: 'hedge',
      drive: 'side',
      paving: 'gravel',
      homes: [['w161868210', 'R', { edge: 3 }]],
    },
    // After the war, at the bend and round the corner.
    {
      type: 'postWarSemi',
      flatBacks: true,
      wall: orange,
      stackWall: orange,
      cover: tiles,
      eaves: 4.9,
      ridge: 7.2,
      depth: 7.2,
      garden: 'hedge',
      drive: 'side',
      paving: 'gravel',
      homes: [
        [
          'w161868211',
          'L',
          {
            drive: 'none',
            edge: 1,
            depth: 7.4,
            roof: 'gable',
            lower: [
              [0.4, 1.2, 2],
              [0.76, 2.4, 4],
            ],
          },
        ],
        [
          'w161868206',
          'L',
          {
            edge: 4,
            roof: 'hip',
            rear: [4.8, 7, 'hip'],
            add: [{ at: [-3.1, 0, 0.8, 6.4], wing: { eaves: 2.7, garage: true } }],
          },
        ],
        ['w161868212', 'R', { edge: 4, roof: 'hip', rear: [4.8, 7, 'hip'] }],
      ],
    },
  ],
  blocks: [
    // Selwyn Gardens. 5: a hipped wing with a tall bay, the porch in the corner beside it.
    [
      'w161867957',
      'store',
      {
        ...villa,
        front: 7,
        eaves: 6.9,
        ridge: 10.6,
        bars: [
          { at: [0, 7.5, 0, 15.8] },
          { at: [1.5, 11.6, 4.3, 13.7], eaves: 6.8, ridge: 10.4, ridges: 'along' },
          { at: [5, 16.8, 4.3, 18], eaves: 4, ridge: 6.6 },
        ],
        bay: [4.4, 0.9],
        walls: {
          7: ['C'],
          0: ['.', 'w'],
          1: ['ww..', '..Ww'],
          6: ['wnwn'],
        },
        gablets: [[7, 0.5, 3.6, 2.6]],
        stacks: [
          [7.4, 9, 3],
          [2.2, 11.4, 3],
        ],
        stackWall: red,
        add: [
          {
            type: 'store',
            at: [7.5, 9.7, 2.5, 4.3],
            eaves: 3.1,
            parapet: 0.35,
            wall: red,
            trim: '#a9a69c',
            door: '#8c2f2a',
            frame: white,
            street: ['d'],
            canopy: 'none',
          },
        ],
        fences: [
          ['fence', [-3.4, -5.9], [6.4, -5.9], 1.4, '#6f5c48'],
          ['hedge', [10.4, -5.9], [18.6, -5.9], 1.8],
          ['hedge', [-3.4, -5.7], [-3.4, 12], 1.8],
        ],
      },
    ],
    // 6: the same plan, with an oriel beside the wing and a conservatory on the west side.
    [
      'w161867958',
      'store',
      {
        ...villa,
        front: 7,
        eaves: 6.8,
        ridge: 10,
        bars: [
          { at: [0, 7.5, 0, 13.1] },
          { at: [1.5, 10.6, 5.7, 13.2], ridge: 10.1, ridges: 'along' },
          { at: [6, 15, 5.7, 13.3], eaves: 4.8, ridge: 7.4, ridges: 'along' },
          { at: [7.5, 15, 9, 16.9], eaves: 4.6, ridge: 7, ridges: 'across' },
        ],
        walls: {
          7: ['wW', 'Wd'],
          0: ['w'],
          1: ['...', '.WW'],
          6: ['wnw.'],
        },
        widths: { 7: [3.6, 3.9] },
        gablets: [[7, 0.5, 3.4, 2.4]],
        stacks: [
          [5, 9.2, 4],
          [12, 9.4, 3],
        ],
        stackWall: red,
        add: [
          { type: 'oriel', at: [8.4, 11.2, 4.9, 5.7], above: 3.1, eaves: 5.3, ridge: 5.3, frame: white },
          {
            type: 'oriel',
            at: [-2.8, 0, 4.4, 9],
            eaves: 2.7,
            ridge: 3.2,
            roof: 'mono',
            frame: white,
            usual: ['X'],
          },
        ],
        fences: [
          ['fence', [-4.6, -7.3], [2.4, -7.3], 1.7, '#6f5c48'],
          ['hedge', [6.6, -7.3], [16.4, -7.3], 1.9],
          ['hedge', [16.4, -7.1], [16.4, 8], 1.9],
        ],
      },
    ],
    // 7: three gabled ranges to the lane with two ridges between them.
    [
      'w148617045',
      'store',
      {
        ...villa,
        front: 0,
        roof: 'gable',
        eaves: 5.3,
        ridge: 8.3,
        bars: [
          { at: [0, 5.6, 0, 12.8], ridges: 'across' },
          { at: [9.8, 15.1, 0, 13], ridges: 'across' },
          { at: [15, 21.9, -1.8, 6.8], ridges: 'across' },
          { at: [2, 17, 0.9, 6.4], eaves: 4.9, ridge: 8, ridges: 'along' },
          { at: [2, 12, 6.4, 12], eaves: 4.9, ridge: 8, ridges: 'along' },
        ],
        walls: {
          0: ['w', 'W'],
          '2': ['.w', 'dw'],
          5: ['w', 'W'],
          9: ['ww', 'ww'],
          18: ['wnwn'],
        },
        stacks: [
          [2.8, 3.4, 4],
          [12.4, 6.4, 4],
        ],
        stackWall: red,
        door: '#2f4a42',
      },
    ],
    // 1 to 3: the west half of the pair by Shackle, with a Dutch gable to the street.
    [
      'w161867955',
      'store',
      {
        ...villa,
        front: 5,
        eaves: 7.6,
        ridge: 9.5,
        bars: [
          { at: [0, 9.6, 0, 11], crown: 2.2 },
          { at: [0.5, 4.6, 0.1, 6], roof: 'gable', ridge: 9.7, ridges: 'across' },
          { at: [0, 12, 6.9, 16.6], roof: 'gable', eaves: 6, ridge: 9.2, ridges: 'along' },
        ],
        walls: {
          5: ['Wn', 'CW'],
          0: ['ww', '.w'],
          1: ['n', 'd'],
        },
        widths: { 5: [5.2, 4.3] },
        bay: [3, 0.8],
        stacks: [[2.6, 8, 4]],
        stackWall: red,
        // The outline of the Dutch gable, in small steps with a stone at the top.
        add: [
          step(0.12, 4.98, 7.2, 7.7),
          step(0.4, 4.7, 7.7, 8.2),
          step(0.95, 4.15, 8.2, 8.7),
          step(1.3, 3.8, 8.7, 9.2),
          step(1.55, 3.55, 9.2, 9.7),
          step(1.95, 3.15, 9.7, 10.1, '#cdbf9f'),
        ],
        fences: [
          ['fence', [-3.2, -6.9], [2.2, -6.9], 1.4, '#6f5c48'],
          ['hedge', [2.4, -6.9], [9.4, -6.9], 1.7],
          ['hedge', [-3.2, -6.7], [-3.2, 12], 1.8],
        ],
      },
    ],
    // 9: a roughcast gable and a brick one, with a garage and a fence at the street.
    [
      'w161867959',
      'store',
      {
        ...villa,
        front: 0,
        eaves: 4.7,
        ridge: 7.1,
        bars: [
          { at: [0, 5.3, 0, 11.5], roof: 'gable', ridges: 'across' },
          { at: [5.3, 8.7, 0, 16], ridge: 7, ridges: 'across' },
          { at: [0, 8.7, 11, 17.6], eaves: 3.4, ridge: 4.6, ridges: 'along' },
        ],
        glazing: 'bars',
        lintel: undefined,
        door: '#34567a',
        sizes: { w: [1.15, 1.2, 2], W: [3, 1.5, 5], n: [0.6, 1.7, 1] },
        walls: { 0: ['w.n', 'Wd.'], 3: ['w.w', 'wWw'] },
        widths: { 0: [5.2, 1.7, 1.7], 3: [5, 5, 7.7] },
        upper: 'render:#ece8dc',
        clad: { 0: ['.bb', '...'] },
        finishes: { b: red },
        stacks: [[5.3, 4, 3]],
        stackWall: red,
        add: [
          {
            type: 'store',
            at: [2.6, 8.3, -27.2, -21.4],
            eaves: 2.7,
            wall: red,
            trim: '#4c4a47',
            garageDoor: '#34567a',
            street: ['GG'],
            sizes: { G: [2.2, 2, 0] },
          },
        ],
        fences: [['fence', [-3.6, -27.1], [2.5, -27.1], 1.8, '#6f5c48']],
      },
    ],

    // Pinehurst. Manor Court.
    [
      'w148617074',
      'store',
      {
        front: 11,
        floors: 4,
        roof: 'hip',
        eaves: 12.2,
        ridge: 15.7,
        overhang: 0.15,
        wall: manor,
        cover: 'plain:#4f4038',
        trim: '#d9d5ca',
        gutter: '#7e3a30',
        frame: white,
        sill: '#d5d0c3',
        glazing: 'bars',
        door: '#2f5a45',
        slab: '#e8e6de',
        canopy: 'slab',
        bars: [
          { at: [0, 44.3, 0, 10.7] },
          { at: [14.5, 29.8, 0, 3.8], roof: 'flat', eaves: 14.6 },
          { at: [6.7, 15.4, 2, 18.2], ridges: 'across' },
          { at: [28, 36.4, 2, 18.2], ridges: 'across' },
        ],
        sizes: { w: [1.5, 1.45, 3], n: [0.95, 1.3, 2], W: [3.1, 1.6, 5], F: [2.6, 2.15, 4] },
        walls: {
          11: ['.....WnnW.....', 'wnWwwWnnWwwWnw', 'wnWwwWnnWwwWnw', 'wnWwwWnnWwwWnw', 'wnWwwWnnWwwWnw'],
          0: ['wWw'],
          10: ['wWw'],
          1: ['www'],
          3: ['wWw'],
          5: ['ww.ww', 'wwDww'],
          7: ['wWw'],
          9: ['ww'],
          2: ['ww'],
          4: ['ww'],
          6: ['ww'],
          8: ['ww'],
        },
        widths: {
          11: [2.6, 2.4, 4.6, 2.6, 2.6, 4.6, 2.75, 2.75, 4.6, 2.6, 2.6, 4.6, 2.4, 2.6],
          5: [2.4, 2.1, 3.7, 2.1, 2.4],
        },
        clad: { 5: ['.....', '..s..'] },
        finishes: { s: 'render:#c3ae86' },
        stacks: [
          [5, 3.6, 4],
          [14, 3.6, 4],
          [39.2, 3.6, 4],
          [11, 12, 3],
          [32.2, 12, 3],
        ],
        stackWall: manor,
        add: [
          ledge(4.6, 39.7, 3.05),
          ...stacked.flatMap(([l, r]) => [ledge(l, r, 6.1), ledge(l, r, 9.15)]),
          ...[3.05, 6.1, 9.15].flatMap((y) => [ledge(44.3, 45.5, y, 3.2, 7.5), ledge(-1.2, 0, y, 3.2, 7.5)]),
          // Canopy and oriel over the entrance in the north court.
          {
            type: 'store',
            at: [18.6, 24.8, 10.7, 12.9],
            above: 2.75,
            eaves: 3,
            ridge: 3,
            overhang: 0,
            wall: 'render:#eeece4',
            trim: white,
            street: ['.'],
          },
          {
            type: 'oriel',
            at: [20.2, 23.2, 10.7, 11.5],
            above: 3.3,
            eaves: 8.7,
            ridge: 8.7,
            floors: 2,
            frame: white,
            street: ['.'],
            usual: ['X'],
          },
        ],
      },
    ],
    // Three equal blocks of the 1960s, five storeys and a flat roof.
    ['w148617043', 'councilFlats', sixties],
    ['w148617083', 'councilFlats', sixties],
    [
      'w148617075',
      'councilFlats',
      {
        ...sixties,
        paths: [
          [
            [11.85, 17.4],
            [12.1, 25],
          ],
          [
            [11.2, -0.1],
            [11.2, -2.2],
            [-2.2, -2.2],
            [-2.2, 20.5],
            [11.6, 20.5],
          ],
        ],
      },
    ],
    // Redwood Lodge: brick with red bands, a pyramid at the corner and a flat top behind steep tiles.
    [
      'w148617079',
      'courtFlats',
      {
        front: 1,
        roof: 'hip',
        eaves: 8.4,
        ridge: 11.6,
        crown: 3.2,
        overhang: 0.55,
        wall: 'gault:#a08067',
        cover: 'plain:#8a5a42',
        crest: '#7a4a36',
        trim: '#34302d',
        gutter: black,
        frame: white,
        sill: '#7a4a3c',
        lintel: undefined,
        bands: [
          [2.7, 0.22, 'brick:#87473a'],
          [5.5, 0.22, 'brick:#87473a'],
        ],
        rail: '#eceae2',
        slab: '#dcd9d0',
        gablePosts: false,
        canopy: 'gable',
        door: '#4a3428',
        bars: [
          { at: [-11, 12.5, 2.7, 22.7] },
          { at: [0, 11.9, 0, 12] },
          { at: [4, 17.7, 11.3, 21.6] },
          { at: [-7.3, 1.6, 14, 29.2] },
          { at: [-11, 0, 8, 24.4] },
          { at: [-11, 0, 2.7, 13.8], crown: undefined, ridge: 16.3 },
        ],
        sizes: { w: [1.25, 1.25, 2], W: [2, 1.25, 3], R: [2.5, 2.4, 0] },
        walls: {
          1: ['RwwR', 'RDwR'],
          15: ['RwwR'],
          14: ['Rw.wWwRw'],
          2: ['ww'],
          4: ['w'],
          5: ['wR'],
          6: ['wWR'],
          7: ['w'],
          9: ['wwWR'],
          10: ['ww'],
          11: ['RwR'],
          12: ['w'],
          13: ['w'],
          3: ['.'],
          0: ['.'],
          8: ['.'],
        },
        gablets: [
          [1, 0.5, 3.4, 2.6],
          [14, 0.3, 3.4, 2.6],
        ],
      },
    ],
    // The stables of the old house, now homes: boards below, tiles and dormers above.
    [
      'w148617082',
      'store',
      {
        ...mews,
        front: 1,
        floors: 2,
        eaves: 5.8,
        ridge: 8.4,
        wall: 'gault:#c0ab86',
        base: 'plank:#3a3531',
        cover: 'plain:#8d4f3b',
        frame: white,
        door: '#3a3531',
        bars: [
          { at: [10.2, 18.4, 0, 6.2], ridges: 'along' },
          { at: [-2, 11, 0, 6.2], eaves: 4, ridge: 6.1, ridges: 'along' },
          { at: [-7, 0, -2.2, 6.2], eaves: 4.1, ridge: 6.5, ridges: 'across' },
        ],
        walls: {
          1: ['.....wnw', 'dwwdwwdw'],
          5: ['.w.', 'wdw'],
          2: ['ww', '..'],
        },
        roofLights: 3.6,
      },
    ],
    [
      'w340661198',
      'store',
      {
        ...mews,
        front: 1,
        eaves: 3.2,
        bars: [
          { edge: 4, deep: 7.3 },
          { edge: 5, deep: 6.8 },
        ],
        walls: { 1: ['wdw'], 2: ['wdww'] },
        roofLights: 3.4,
      },
    ],
    [
      'w206268508',
      'store',
      { ...mews, front: 1, walls: { 1: ['wdwWw'] }, sizes: { w: [1.1, 1.2, 2], W: [1.7, 1.2, 3] } },
    ],

    // Garages.
    ['w148617110', 'store', { ...tiledGarages, gableEnd: 'right', walls: { 1: ['GG'] } }],
    ['w148617112', 'store', tiledGarages],
    ['w148617115', 'store', tiledGarages],
    ['w148617113', 'store', tiledGarages],
    ['w176200427', 'store', { ...garages, walls: { 0: ['GGGGGGG'], 2: ['GGGGGGG'] } }],
    ['w176200428', 'store', { ...garages, walls: { 0: ['GGGGGG'], 2: ['GGGGGG'] } }],
    ['w176200436', 'store', { ...garages, walls: { 0: ['GGGGGGG'], 2: ['GGGGGGG'] } }],
    ['w176200420', 'store', { ...garages, walls: { 0: ['GGGGGG'], 2: ['GGGGGG'] } }],
    ['w176200419', 'store', { ...garages, walls: { 2: ['GGGGGG'] } }],
    ['w148617080', 'store', { ...garages, eaves: 3, walls: { 1: ['GGGGG'] } }],
    ['w148617081', 'store', { ...garages, eaves: 3, walls: { 1: ['GGGGGGG'] } }],
  ],
} satisfies StreetStudy
