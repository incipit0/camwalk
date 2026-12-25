import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Russell Street from Hills Road to George IV Street, with the housing behind it
// as far as the yards of Norwich Street.
//
// Measured: eaves, ridges and the parts of each building, from the Environment
// Agency 1 m height survey flown on 11 December 2019.
//
// Seen: the college hostel in yellow brick with dark brown windows, gables and
// railings, and St George's Court with its colonnade, small gables, on
// 30 July 2008.
// https://www.geograph.org.uk/photo/974264 /photo/974273 /photo/974268 /photo/974266
// The houses across the road in yellow brick with thin red courses, brown hips and
// glazed boxes on red posts, on 13 December 2021 and in May 2017.
// https://www.geograph.org.uk/photo/7042398 /photo/6711986
// The shop with green joinery and the small white house next to it, in 2018 and in
// June 2021. https://www.geograph.org.uk/photo/6430608 /photo/7061626
//
// Estimates: the four small blocks and the longer one behind the street, which
// follow the houses in front of them, and every wall away from the street. The shop
// carries no name, because no source of 2025 or later shows it.
const yellow = 'gault:#c4a867',
  buff = 'brick:#b39a72',
  red = 'brick:#94543f',
  stone = 'render:#e4dccb',
  dark = 'slate:#55585d',
  bark = '#43332b'

/** Housing association homes of about 1990. */
const estate: BlockOptions = {
  roof: 'hip',
  wall: yellow,
  cover: 'pantile:#54392e',
  crest: '#54392e',
  lintel: yellow,
  bands: [
    [2.35, 0.09, red],
    [2.75, 0.09, red],
  ],
  gutter: '#26282a',
  trim: '#3a2f2a',
  sill: '#94543f',
  gablePosts: false,
  canopy: 'slab',
  slab: '#8f3b30',
  door: '#e6e3da',
  storey: 2.45,
  sizes: { w: [1.05, 1.15, 2], W: [1.7, 1.15, 3], n: [0.6, 1.15, 1] },
  usual: ['w'],
  pitch: 3.6,
}
/** Glazed box over a front door, on the wall that runs along U. */
const box = (u: number, above = 2.35, high = 2.5) =>
  ({
    type: 'oriel',
    at: [u - 0.95, u + 0.95, -0.95, 0],
    above,
    eaves: high,
  }) satisfies NonNullable<BlockOptions['add']>[number]

export default {
  homes: [
    // Green shop with a tiled wall above it, and rooms behind under a flat roof.
    {
      type: 'shopRow',
      wall: 'brick:#5b463b',
      sides: 'painted:#ebe8de',
      eaves: 6.1,
      ridge: 6.1,
      parapet: 0.25,
      depth: 11.5,
      stack: 'none',
      outrigger: false,
      panes: [1, 1],
      doorStyle: 'none',
      upperWindows: [[0.5, 3.6, 4]],
      homes: [
        [
          'w151069266',
          'R',
          {
            edge: 2,
            shop: { paint: '#24463a', door: 'middle', stall: 0.7 },
            rear: 5.8,
          },
        ],
      ],
    },
    // Two storeys only at the street, with a small shop window.
    {
      type: 'lintelRow',
      thrift: true,
      coat: 'painted:#ebe8de',
      sides: 'painted:#ebe8de',
      eaves: 4.9,
      ridge: 6.3,
      depth: 6.6,
      heads: [2.3, 4.55],
      tall: [1.5, 1.3],
      frame: '#3c6b56',
      paint: '#2f5a48',
      stack: 'none',
      outrigger: false,
      panes: [1, 1],
      lower: [[0.68, 1.9, 3]],
      upperWindows: [[0.6, 1, 1]],
      rear: 2.6,
      homes: [['w270612097', 'R', { edge: 2 }]],
    },
  ],
  blocks: [
    // Student rooms round a court. Three storeys at the street and in the east wing,
    // where two stairs rise above the flat roof.
    [
      'r3540620',
      'courtFlats',
      {
        front: 2,
        eaves: 8.3,
        ridge: 10.3,
        roof: 'hip',
        wall: yellow,
        cover: 'slate:#6b6963',
        crest: '#6b6963',
        lintel: yellow,
        bands: [],
        frame: bark,
        sill: '#c4a867',
        trim: bark,
        gutter: bark,
        slab: bark,
        door: bark,
        canopy: 'gable',
        gablePosts: false,
        bars: [
          { at: [-0.2, 40, 0, 13.7] },
          { at: [26.3, 29.9, -0.9, 7], ridges: 'across', roof: 'gable', ridge: 10.2 },
          { at: [27.6, 36.5, 12.8, 41], roof: 'flat', eaves: 8.3 },
          { at: [28.6, 36.4, 15, 19.4], eaves: 8.9, ridge: 10.9 },
          { at: [28.6, 36.2, 28.8, 32.6], eaves: 8.9, ridge: 10.9 },
          { at: [-0.4, 28, 13, 41], roof: 'flat', eaves: 3.4 },
        ],
        sizes: { w: [1.5, 1.45, 2], s: [0.7, 1.2, 1] },
        walls: {
          2: ['wwwwwwww'],
          4: ['w', 'D'],
          6: ['www'],
          3: ['.'],
          5: ['.'],
          7: ['.s.'],
          1: ['...'],
          0: ['.'],
          8: ['w'],
          9: ['wwwwwwww'],
          10: ['wwwwwwwww', 'wwwwwwwww'],
          11: ['w.w.w'],
        },
        fences: [
          ['rail', [-0.3, -1.75], [26.6, -1.75], 1.3, '#26282a'],
          ['rail', [29.6, -1.75], [36, -1.75], 1.3, '#26282a'],
          ['rail', [36, -1.75], [39.8, -0.2], 1.3, '#26282a'],
          ['rail', [-0.3, -1.75], [-0.3, 13.5], 1.3, '#26282a'],
        ],
      },
    ],
    [
      'w263621276',
      'store',
      { front: 3, eaves: 2.4, wall: 'plank:#7a6a55', walls: { 3: ['LLLL'], 0: ['.'], 1: ['.'], 2: ['.'] } },
    ],
    // St George's Court. One wing on each street and a third between them. The low
    // homes at the north corner have a roof of their own.
    [
      'w151072481',
      'courtFlats',
      {
        front: 6,
        eaves: 8.4,
        ridge: 10.6,
        roof: 'hip',
        wall: buff,
        cover: dark,
        crest: '#55585d',
        lintel: buff,
        bands: [],
        sill: '#e4dfd2',
        trim: '#e4dfd2',
        gutter: '#2f3132',
        gablePosts: false,
        canopy: 'slab',
        slab: '#e4dfd2',
        door: '#e9e6dc',
        bars: [
          { at: [-9.8, 34.9, -0.2, 9.9] },
          { at: [-9.8, 22.6, -0.2, 16.6], crown: 5.2 },
          { at: [-9.8, 0.2, -5.9, 12] },
          { edge: 9, deep: 10.4, more: [6, 9] },
          { edge: 12, deep: 11.6, more: [-6.6, 0] },
          { edge: 11, deep: 8.4, eaves: 5.4, ridge: 7.2 },
        ],
        sizes: { w: [1.05, 1.35, 2], n: [0.6, 1.35, 1], W: [1.6, 1.35, 3], F: [1.8, 2.2, 3] },
        walls: {
          6: ['wwwwwwwwwww', 'wwwwwwwwwww', 'wwFwDFwFwww'],
          5: ['w'],
          4: ['w.w'],
          3: ['wwwwww'],
          7: ['w.w'],
          12: ['ww.wwwwwwww', 'wdwwwwDwwww'],
          13: ['w.w'],
          1: ['wwwwww'],
          9: ['wwwwwwww'],
          11: ['.w.'],
          10: ['.w'],
        },
        clad: { 6: ['.', '.', 'a'], 5: ['.', '.', 'a'] },
        finishes: { a: stone },
        gablets: [
          [6, 0.5, 5.2, 3.1],
          [6, 0.86, 2.6, 1.8],
          [5, 0.5, 2.4, 1.7],
        ],
        add: [
          {
            type: 'store',
            at: [5.5, 30.5, -2.1, -0.03],
            eaves: 3.05,
            ridge: 3.05,
            wall: stone,
            trim: '#e4dccb',
            walls: { 0: ['UUUUUUUU'], 1: ['U'], 3: ['U'], 2: ['.'] },
          },
        ],
      },
    ],
    // Corner of the two arms of Russell Street. Three storeys at the corner itself.
    [
      'w151069269',
      'courtFlats',
      {
        ...estate,
        front: 4,
        eaves: 5,
        ridge: 6.7,
        floors: 3,
        bars: [
          { at: [-0.1, 9.6, 0, 11.2], eaves: 7.3, ridge: 8.7 },
          { at: [6, 23.4, 0, 10.7], eaves: 5, ridge: 6.7 },
          { at: [-0.1, 9.5, 9, 34], eaves: 5.1, ridge: 7 },
        ],
        walls: {
          4: ['w.w.....', 'w.wwwn.w', 'wdnw.ndw'],
          3: ['......wnw', 'wnwwnwwnw', 'wdwwdwwdw'],
          1: ['....', 'wwww', 'w.w.'],
          2: ['...', 'w.w', 'w.w'],
          0: ['....', 'wwww', 'dwwd'],
          5: ['...', '.w.', '...'],
        },
        add: [
          box(4.4),
          box(18.8),
          {
            at: [11.4, 15.2, -1.1, 0],
            type: 'store',
            roof: 'mono',
            eaves: 2.35,
            ridge: 3,
            wall: yellow,
            cover: 'pantile:#54392e',
            street: ['w'],
            usual: ['.'],
          },
        ],
        fences: [
          ['rail', [0, -1.3], [3, -1.3], 0.9, '#33493d'],
          ['rail', [5.8, -1.3], [17.4, -1.3], 0.9, '#33493d'],
          ['rail', [20.2, -1.3], [23.3, -1.3], 0.9, '#33493d'],
        ],
      },
    ],
    [
      'w151069275',
      'courtFlats',
      {
        ...estate,
        front: 4,
        floors: 2,
        eaves: 5.4,
        ridge: 7.4,
        bars: [{ at: [0, 7.1, 0, 31.3] }, { at: [0, 11.4, 0, 7.2] }],
        walls: {
          4: ['wnw', 'wnw'],
          1: ['wwnwnw', 'wdnwdw'],
          0: ['w', 'w'],
          5: ['nw', 'dw'],
          2: ['.w.', '.w.'],
          3: ['wwwwwww', 'wwwwwww'],
        },
      },
    ],
    // West of the yard.
    [
      'w151072490',
      'courtFlats',
      {
        ...estate,
        front: 2,
        floors: 2,
        eaves: 5,
        ridge: 6.9,
        walls: { 2: ['.w', 'dw'], 1: ['w.w', 'w.w'], 3: ['.w.', 'wd.'], 0: ['ww', 'wF'] },
        sizes: { ...estate.sizes, F: [1.7, 2.05, 2] },
        add: [box(1.7)],
      },
    ],
    // Behind the street. Three storeys in most of these.
    [
      'w151072511',
      'courtFlats',
      {
        ...estate,
        front: 1,
        eaves: 7.5,
        ridge: 8.8,
        walls: { 1: ['wnw', 'wdw'], 2: ['w'], 0: ['w'], 3: ['w.w'] },
      },
    ],
    [
      'w151072501',
      'courtFlats',
      {
        ...estate,
        front: 1,
        eaves: 7.7,
        ridge: 9.1,
        walls: { 1: ['wnw', 'wdw'], 2: ['w'], 0: ['w'], 3: ['w.w'] },
      },
    ],
    [
      'w151072479',
      'courtFlats',
      {
        ...estate,
        front: 1,
        eaves: 8.2,
        ridge: 10.6,
        storey: undefined,
        cover: dark,
        crest: '#55585d',
        roof: 'gable',
        walls: { 1: ['wwnwww', 'wwDwww'], 2: ['w.w'], 0: ['w.w'], 3: ['wwwwww'] },
        gablets: [[1, 0.42, 3.4, 2]],
      },
    ],
    [
      'w151069279',
      'courtFlats',
      {
        ...estate,
        front: 6,
        eaves: 7.1,
        ridge: 9,
        bars: [
          { at: [0, 10.2, 0, 13.2] },
          { at: [-3.8, 5.6, 8.4, 15.9], ridge: 8.8 },
          { at: [0, 19.3, 4.8, 13.2] },
        ],
        walls: {
          6: ['wnw', 'wDw'],
          8: ['ww'],
          9: ['w.w'],
          0: ['wwww', 'wFwF'],
          2: ['ww'],
          3: ['w.w'],
          5: ['w.'],
        },
        sizes: { ...estate.sizes, F: [1.7, 2.05, 2] },
      },
    ],
    // Pair with a lower part between them.
    [
      'w151069284',
      'courtFlats',
      {
        ...estate,
        front: 2,
        floors: 2,
        eaves: 5.4,
        ridge: 7.1,
        bars: [
          { at: [2.4, 8, 0, 9.4] },
          { at: [-0.1, 2.8, 0, 9.4], roof: 'gable', ridges: 'along', eaves: 4.7, ridge: 6 },
        ],
        walls: { 2: ['nww', 'dww'], 0: ['ww.', 'wF.'], 3: ['.w.', '.w.'] },
        sizes: { ...estate.sizes, F: [1.7, 2.05, 2] },
      },
    ],
    [
      'w430755360',
      'courtFlats',
      {
        ...estate,
        front: 2,
        floors: 2,
        eaves: 5.4,
        ridge: 7.1,
        bars: [
          { at: [-0.2, 5.6, 0, 9.5] },
          { at: [5.2, 8.1, 0, 9.5], roof: 'gable', ridges: 'along', eaves: 4.7, ridge: 6 },
        ],
        walls: { 2: ['wwn', 'wwd'], 0: ['.ww', '.wF'], 1: ['.w.', '.w.'] },
        sizes: { ...estate.sizes, F: [1.7, 2.05, 2] },
      },
    ],
  ],
} satisfies StreetStudy
