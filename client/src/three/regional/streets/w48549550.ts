import {
  black,
  boards,
  boundary,
  north,
  courses,
  gault,
  on,
  red,
  roughcast,
  slates,
  tiles,
  white,
} from '../bartonRoadPlan'
import type { Vec2 } from '../../../geo'
import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// The houses of lower Barton Road and of the south end of Grange Road.
//
// Measured: eaves, ridges, gables and wings, from the Environment Agency 1 m height survey
// flown on 11 December 2019. The map outlines are up to a metre off that survey.
//
// Seen in photographs:
//   37 to 41 Barton Road, by P. Morley Horder and B. A. Poulter, about 1923:
//   https://www.geograph.org.uk/photo/3837686 (January 2014)
//   26 Barton Road, the day nursery, December 2025:
//   https://wigwamnurseries.co.uk/our-nurseries/barton-road-cambridge/
//   1 Grange Road: https://www.geograph.org.uk/photo/7029814 (October 2021)
//   3 Grange Road: https://www.geograph.org.uk/photo/3837681 (January 2014)
//   4 (M. H. Baillie Scott, 1898) and 6 Grange Road: Wikimedia Commons, 22 January 2022
//   5 and 7 Grange Road, by Edmund Kett, about 1893, in a sale:
//   https://www.onthemarket.com/details/15053184/
//   8 Grange Road: https://www.geograph.org.uk/photo/5011096 (April 2016)
//
// Written down only: 28 and 30 as a roughcast pair by Robert Bennett with leaded casements,
// 22 and 24 as a pair with tall bays under a hipped roof with dormers, 10 and 12 as Old
// English houses with timbered gables. See the conservation appraisal,
// https://www.greatercambridgeplanning.org/media/1637/west-cambridge-conservation-area-appraisal-2011.pdf
// and the county's study of Barton Road of March 2009.
//
// Estimates: the colours and openings of 10, 12, 22, 24, 28, 30 and of 2 Grange Road, all
// backs and most side walls, and where hedges and fences stand along the pavements.

type Add = NonNullable<BlockOptions['add']>[number]

const house: BlockOptions = {
  floors: 2,
  roof: 'hip',
  wall: red,
  cover: tiles,
  glazing: 'top',
  frame: white,
  sill: '#8a5641',
  lintel: courses,
  trim: white,
  gutter: black,
  stackWall: red,
  overhang: 0.35,
  canopy: 'none',
  door: '#2f4a42',
  usual: ['w'],
  pitch: 3.9,
  paths: undefined,
  sizes: { w: [1.15, 1.6, 2], W: [2, 1.6, 3], n: [0.8, 1.4, 1] },
}
const plaster = 'render:#e6e0d1'
const oak = '#4a3c33'

/** Dark timbers on a plastered gable from L to R, over a rail at LOW. */
function timbers(l: number, r: number, low: number, eaves: number, ridge: number, v = 0): Add[] {
  const [mid, half] = [(l + r) / 2, (r - l) / 2]
  const strip = (from: number, to: number, y0: number, y1: number): Add => ({
    at: [from, to, v - 0.05, v],
    above: y0,
    eaves: y1,
    ridge: y1,
    // Without any, a flat top gets a coping wider than the timber.
    overhang: 0.01,
    wall: `board:${oak}`,
    trim: oak,
    street: ['.'],
  })
  const rails = [low, eaves - 0.1].map((y) => strip(l + 0.12, r - 0.12, y, y + 0.17))
  const count = Math.max(4, Math.round((r - l) / 0.75))
  const posts = Array.from({ length: count - 1 }, (_, i) => l + ((i + 1) * (r - l)) / count).map((x) =>
    strip(x - 0.07, x + 0.07, eaves + 0.07, eaves + (1 - Math.abs(x - mid) / half) * (ridge - eaves) - 0.12)
  )
  return [...rails, ...posts.filter((p) => p.eaves! - p.above! > 0.3)]
}

/** Plaster over a gable on the front, with a small window or none. */
const pediment = (l: number, r: number, eaves: number, ridge: number, window: 'n' | '.' = '.'): Add => ({
  at: [l, r, -0.06, 0],
  above: eaves - 0.12,
  eaves,
  ridge,
  roof: 'gable',
  ridges: 'across',
  overhang: 0,
  wall: plaster,
  trim: white,
  street: [window, '.'],
  sizes: { n: [1.1, 1.2, 2] },
})
/** Behind the pavement on the south side, west of Grange Road. */
const south = (x: number): Vec2 => [x, 796 + (x + 923.2) * 0.106]
/** Behind the pavements of Grange Road. */
const west = (z: number): Vec2 => [-875 + (786.3 - z) * 0.0761, z]
const east = (z: number): Vec2 => [-863.9 + (786.8 - z) * 0.0775, z]

const n30 = on([-937.6, 759.5], [-929.6, 760.5])
const n28 = on([-924.1, 763.4], [-918.4, 764.1])
const n37 = on([-911.1, 805.2], [-925.7, 803.3])
const n26 = on([-833.2, 770.8], [-821.1, 771.9])
const n24 = on([-807.3, 773], [-795.1, 774.3])
const n22 = on([-795.1, 774.3], [-785.3, 775.4])
const n12 = on([-720.3, 792.5], [-710.4, 793.1])
const n10 = on([-707.8, 792.6], [-697.5, 793.4])
const g1 = on([-884.3, 765.5], [-883.2, 755.5])
const g2 = on([-855.2, 771.1], [-840.9, 772])
const g3 = on([-880.7, 741.6], [-879.9, 731.1])
const g4 = on([-846.5, 724.6], [-847.2, 731.5])
const g5 = on([-875.5, 709.5], [-874.7, 700.6])
const g6 = on([-845.6, 700.1], [-847, 713])
const g7 = on([-874.7, 700.6], [-873.6, 689.9])
const g8 = on([-844.1, 673.9], [-845.5, 690.7])

/** 28 and 30: roughcast, long strips of leaded casements and two gables. */
const letchworth: BlockOptions = {
  ...house,
  roof: 'gable',
  wall: roughcast,
  lintel: undefined,
  glazing: 'bars',
  sill: '#8a5641',
  eaves: 5.1,
  ridge: 8.1,
  overhang: 0.4,
  door: '#4a3c33',
  sizes: { w: [1.3, 1.15, 2], W: [2.6, 1.15, 4], n: [0.65, 1.15, 1] },
}
/** 22 and 24: red brick, white bays through both floors. */
const bays: BlockOptions = {
  ...house,
  eaves: 6.6,
  ridge: 9.1,
  crown: 3,
  bay: [2.9, 0.95],
  dormers: [5.6, 1.1, 1.05],
  dormerWall: 'tile:#7d4636',
  sizes: { w: [1.15, 1.7, 2], n: [1.05, 1.7, 2], W: [1.9, 1.7, 3], C: [2.8, 2.4, 3] },
}
/** 5 and 7 Grange Road. The third line holds the attic windows of the white gables. */
const kett: BlockOptions = {
  ...house,
  floors: 3,
  ground: 3.3,
  storey: 3.2,
  eaves: 7.1,
  ridge: 12.1,
  overhang: 0.4,
  door: '#7e2f2a',
  garageDoor: white,
  usual: ['.', 'w', 'w'],
  bay: [3.7, 1.2],
  sizes: { w: [1.15, 1.6, 2], W: [3, 1.6, 4], n: [1.1, 1.2, 2], C: [3.6, 2.6, 5], G: [2.4, 2.2, 0] },
}

export default {
  blocks: [
    // Barton Road, north side from the west. No. 30.
    [
      'w192973748',
      'store',
      {
        ...letchworth,
        front: 3,
        bars: [
          { at: [-5.8, 8.2, -0.2, 7.5], ridges: 'along' },
          { at: [-3.7, 0.1, -2.1, 5], ridge: 7.7, ridges: 'across' },
          { at: [0.7, 8.1, 3.8, 10.5], ridges: 'across' },
        ],
        walls: {
          1: ['W', 'W'],
          3: ['W.W', 'Wdw'],
          8: ['w.w', 'ww.'],
          4: ['..', '..'],
          7: ['W', 'W'],
          5: ['ww', 'Ww'],
        },
        stacks: [
          [0.6, 3.4, 3],
          [7.9, 3.6, 4],
        ],
        fences: boundary(north, n30, ['hedge', 1.45], -947, -923.2, [-936.6, 3.4]),
      },
    ],
    // No. 28.
    [
      'w192973747',
      'store',
      {
        ...letchworth,
        front: 1,
        bars: [
          { at: [-6, 5.8, 2.1, 10.4], ridges: 'along' },
          { at: [-0.4, 5.8, 0, 12.9], ridges: 'across' },
        ],
        walls: {
          1: ['W', 'W'],
          7: ['W', 'W'],
          2: ['w.ww', 'wd.w'],
          3: ['W', 'W'],
          5: ['w', 'w'],
        },
        stacks: [[0.2, 5.6, 3]],
        fences: boundary(north, n28, ['hedge', 1.45], -922.9, -898, [-919.1]),
      },
    ],
    // 37, 39 and 41 on the south side, one house in the middle and one in each wing.
    [
      'w175292547',
      'store',
      {
        ...house,
        front: 15,
        eaves: 5.7,
        ridge: 8.8,
        wall: 'brick:#80584a',
        cover: 'plain:#5c463d',
        stackWall: 'brick:#80584a',
        lintel: 'brick:#8f5d4a',
        glazing: 'bars',
        overhang: 0.55,
        bars: [
          { at: [-0.1, 14.8, 0, 8.9], roof: 'gable', ridges: 'along' },
          { at: [-4.6, 2.3, 2.7, 11.5], roof: 'gable', ridge: 8.3, ridges: 'along' },
          { at: [12.8, 19.2, 2.6, 11.4], roof: 'gable', ridge: 8.3, ridges: 'along' },
          { at: [-8.4, -2.1, -5, 11.5], ridges: 'across' },
          { at: [16.8, 22.9, -5.7, 11.5], ridges: 'across' },
          { at: [22.5, 32.6, -1.3, 6.5], roof: 'flat', eaves: 3.1 },
          { at: [-10, -7.8, 1, 6.2], roof: 'flat', eaves: 2.9 },
        ],
        sizes: { w: [1.05, 1.55, 2], W: [2, 1.55, 3], n: [0.7, 1.2, 1] },
        dormers: [7.5, 1.2, 1],
        dormerWall: `board:${white}`,
        walls: {
          15: ['wwwww', 'wwdww'],
          11: ['ww', 'ww'],
          19: ['ww', 'ww'],
          12: ['.w.', 'wd.'],
          18: ['.w.', '.dw'],
          21: ['....', 'w.ww'],
        },
        stacks: [
          [-5, 2, 4],
          [2.4, 7, 4],
          [11, 6, 4],
          [19.8, 7.4, 4],
        ],
        fences: [
          ...boundary(south, n37, ['hedge', 1.4], -908, -903.2),
          ...boundary(south, n37, ['fence', 1.8, boards], -943, -926.6),
        ],
      },
    ],
    // No. 26, the day nursery. The portico and the rail are in its own file.
    [
      'w175103920',
      'store',
      {
        ...house,
        front: 5,
        wall: gault,
        cover: slates,
        crest: '#8a4a3c',
        sill: '#d9d2bf',
        lintel: plaster,
        door: '#30343a',
        storey: 3.55,
        eaves: 6.7,
        ridge: 9.5,
        overhang: 0.4,
        bars: [
          { at: [0, 12.2, 0, 9.4], ridges: 'along' },
          { at: [6.8, 12.2, 4, 21.3], eaves: 5.9, ridge: 7.6, ridges: 'across' },
        ],
        bands: [
          [3.35, 0.22, courses],
          [6.4, 0.26, courses],
        ],
        bay: [2.9, 1.05],
        head: 2.6,
        sizes: {
          W: [2.1, 1.85, 2],
          F: [1.1, 2.3, 1],
          n: [1, 1.85, 1],
          w: [1.1, 1.75, 2],
          C: [2.8, 2.6, 3],
          d: [1.15, 2.5, 1],
        },
        walls: {
          5: ['WnW', 'CdC'],
          0: ['w.w.w.w', 'w.wFw.w'],
          4: ['w.w', 'w.w'],
          2: ['w.w.', 'w.Fw'],
          1: ['w', 'W'],
          3: ['w.', 'w.'],
        },
        widths: { 5: [4.6, 2.6, 4.9] },
        stacks: [
          [1.6, 4.7, 4],
          [9.6, 4.7, 4],
          [9.6, 9.8, 4],
        ],
        fences: boundary(north, n26, ['wall', 1.1], -838, -811.4, [-828.9, 3.4], [-821.3]),
      },
    ],
    // Nos. 24 and 22.
    [
      'w192973896',
      'store',
      {
        ...bays,
        front: 7,
        bars: [
          { at: [0, 12.6, 0, 11.2], gableEnd: 'right', ridges: 'along' },
          {
            at: [7.5, 12.3, 10, 18.5],
            roof: 'gable',
            eaves: 3.2,
            ridge: 4.7,
            ridges: 'across',
            crown: undefined,
          },
          { at: [7.5, 12.3, 18.4, 22.7], roof: 'flat', eaves: 3.1 },
          { at: [9.6, 12.3, 22.5, 26.9], roof: 'flat', eaves: 2.9 },
        ],
        walls: { 7: ['CnC', 'CdC'], 6: ['.w.', 'w.w'], 5: ['wW', 'WF'], 4: ['...', 'wwF'] },
        widths: { 7: [4.7, 2.7, 4.9] },
        stacks: [
          [2.6, 5.4, 4],
          [12.1, 5.4, 6],
        ],
        fences: boundary(north, n24, ['hedge', 1.3], -811, -795.2, [-802.9, 3]),
      },
    ],
    [
      'w192973895',
      'store',
      {
        ...bays,
        front: 7,
        bars: [
          { at: [-1.4, 9.9, 0, 11.4], gableEnd: 'left', ridges: 'along' },
          { at: [-0.3, 7.8, 11, 21.4], roof: 'flat', eaves: 3 },
          { at: [-0.3, 1.5, 21, 26.8], roof: 'flat', eaves: 2.8 },
        ],
        walls: { 7: ['CnC', 'CdC'], 0: ['.w.', 'w.w'], 2: ['...', 'wFw'], 3: ['.', 'F'] },
        widths: { 7: [3.8, 2.3, 3.8] },
        stacks: [[7.6, 5.4, 4]],
        fences: boundary(north, n22, ['hedge', 1.3], -794.8, -780.6, [-791.8, 3]),
      },
    ],
    // Nos. 12 and 10, student houses with timbered gables behind fences.
    [
      'w175103912',
      'store',
      {
        ...house,
        front: 3,
        roof: 'gable',
        eaves: 5.2,
        ridge: 10.2,
        glazing: 'bars',
        upper: plaster,
        door: '#4a3428',
        bars: [
          { at: [0, 9.9, 2, 13.3], ridges: 'along' },
          { at: [5.3, 9.9, 0, 12], eaves: 5.9, ridge: 9.6, ridges: 'across' },
          { at: [0.7, 5.3, 0, 8], eaves: 5.6, ridge: 8.8, ridges: 'across' },
        ],
        walls: { 3: ['WW', 'dC'], 0: ['w.ww', 'w.ww'], 2: ['w.w.', 'ww.w'], 1: ['ww', 'WF'] },
        widths: { 3: [5.3, 4.6] },
        bay: [2.8, 0.7],
        add: [...timbers(5.3, 9.9, 3.05, 5.9, 9.6), ...timbers(0.7, 5.3, 3.05, 5.6, 8.8)],
        stacks: [
          [1.4, 8.2, 4],
          [8.6, 9.4, 4],
        ],
        fences: boundary(north, n12, ['fence', 1.5, boards], -727.6, -709.55, [-718.1]),
      },
    ],
    [
      'w175103909',
      'store',
      {
        ...house,
        front: 9,
        roof: 'gable',
        eaves: 5.2,
        ridge: 10.4,
        glazing: 'bars',
        upper: plaster,
        door: '#2f4a42',
        bars: [
          { at: [-0.2, 10.3, 0.9, 13.7], ridges: 'along' },
          { at: [5.7, 10.3, 0, 12], eaves: 5.9, ridge: 9.9, ridges: 'across' },
          { at: [1.1, 5.7, 0, 8], eaves: 5.6, ridge: 9, ridges: 'across' },
          { at: [9.4, 14.9, 1.4, 16], roof: 'gable', eaves: 3.4, ridge: 7.6, ridges: 'across' },
          { at: [0, 3.9, 13, 17.4], roof: 'flat', eaves: 3.2 },
        ],
        walls: {
          9: ['WW', 'Cd'],
          1: ['.', 'W'],
          2: ['....', 'w.ww'],
          8: ['..w.w', 'w.w.w'],
          5: ['w', 'F'],
          3: ['w', 'W'],
        },
        widths: { 9: [5.7, 4.6] },
        bay: [2.8, 0.7],
        add: [...timbers(5.7, 10.3, 3.05, 5.9, 9.9), ...timbers(1.1, 5.7, 3.05, 5.6, 9)],
        stacks: [
          [1.5, 8.2, 4],
          [9, 9.6, 4],
        ],
        fences: boundary(north, n10, ['fence', 1.5, boards], -709.5, -690, [-700.4]),
      },
    ],

    // Grange Road, west side from Barton Road. No. 1, with its garage at the north end.
    [
      'w161896064',
      'store',
      {
        ...house,
        front: 2,
        eaves: 5.7,
        ridge: 8.2,
        glazing: 'plain',
        overhang: 0.5,
        garageDoor: '#5f4a3a',
        door: '#5f4a3a',
        bars: [
          { at: [-1, 8.2, 0, 8], ridges: 'along' },
          { at: [-5.2, 1.6, -1.3, 9.3], eaves: 6, ridge: 9.4, ridges: 'across' },
          { at: [7.6, 10.2, 0, 6.6], eaves: 2.7, ridge: 3.9, ridges: 'across' },
          { at: [1.4, 6, 7.6, 9.5], roof: 'flat', eaves: 2.7 },
        ],
        sizes: { w: [1.2, 1.3, 2], W: [2.1, 1.4, 4], G: [2.2, 2.1, 0] },
        walls: { 2: ['ww.', 'WdG'], 0: ['W', 'W'], 7: ['w.w', 'W.W'], 3: ['..', '..'] },
        widths: { 2: [4.4, 3.1, 2.6] },
        stacks: [[0.6, 4.4, 4]],
        fences: [
          ...boundary(west, g1, ['fence', 1.8, boards], 749.4, 783, [758.9, 5.6]),
          ...boundary(north, g1, ['hedge', 2], -897.6, -874.6),
        ],
      },
    ],
    // No. 3, a tall red roof end on to the road with a pale gable at its foot.
    [
      'w161896085',
      'store',
      {
        ...house,
        front: 0,
        eaves: 7.3,
        ridge: 11,
        overhang: 0.45,
        door: '#4a3428',
        bars: [
          { at: [-0.5, 10.6, -0.5, 14], ridges: 'across' },
          { at: [6, 12.6, 8.4, 14], roof: 'gable', eaves: 6.4, ridge: 8.6, ridges: 'along' },
          { at: [12, 18.8, 8.4, 14], eaves: 3.3, ridge: 4.8, ridges: 'along' },
        ],
        storey: 3.5,
        head: 2.6,
        finishes: { p: plaster },
        clad: { 0: ['..p', '...'] },
        walls: { 0: ['w.W', 'WdC'], 5: ['w.w.', 'w.Ww'], 1: ['ww', 'w.'], 2: ['...', 'wFw'] },
        widths: { 0: [3.8, 2, 4.7] },
        bay: [3, 0.8],
        gablets: [[0, 0.76, 4.7, 2]],
        add: [pediment(5.65, 10.35, 7.3, 9.3)],
        stacks: [
          [4.2, 9, 4],
          [9, 11.2, 3],
        ],
        fences: boundary(west, g3, ['fence', 1.8, boards], 719.4, 749.35, [737.5, 3.4]),
      },
    ],
    // Nos. 5 and 7, a mirrored pair with a huge stack where they meet.
    [
      'w161896077',
      'store',
      {
        ...kett,
        front: 2,
        bars: [
          { at: [-0.1, 9, -0.1, 15], gableEnd: 'right', ridges: 'along' },
          { at: [1.6, 8.4, 0, 8], roof: 'gable', ridge: 10.7, ridges: 'across' },
          { at: [-6.3, 2, 5.6, 14.9], eaves: 6.2, ridge: 8.2, ridges: 'along' },
        ],
        walls: {
          2: ['..', '.W', 'dC'],
          0: ['.', 'w', 'G'],
          7: ['..', 'ww', 'w.'],
          6: ['...', 'w.w', 'wWw'],
          1: ['.', '.', 'w'],
        },
        widths: { 2: [1.7, 7.2] },
        add: [pediment(1.62, 8.38, 7.12, 10.66, 'n')],
        gablets: [[0, 0.5, 3, 1.6]],
        stacks: [[-5.4, 10.2, 4]],
        fences: boundary(west, g5, ['hedge', 1.3], 704.6, 719.2, [709.2], [713, 3.4]),
      },
    ],
    [
      'w161896078',
      'store',
      {
        ...kett,
        front: 2,
        ridge: 12.2,
        bars: [
          { at: [0, 11, -0.2, 15.4], gableEnd: 'left', ridges: 'along' },
          { at: [0.6, 7.4, 0, 8], roof: 'gable', ridge: 10.7, ridges: 'across' },
          { at: [8, 19.9, 6.2, 15.3], eaves: 6.4, ridge: 8.3, ridges: 'along' },
        ],
        walls: {
          2: ['..', 'W.', 'Cd'],
          4: ['...', 'w.w', 'w.G'],
          5: ['..', 'w.', '.w'],
          6: ['....', 'w.ww', 'wW.w'],
          3: ['.', '.', 'w'],
        },
        widths: { 2: [8, 2.8] },
        add: [pediment(0.62, 7.38, 7.12, 10.66, 'n')],
        gablets: [[4, 0.8, 3, 1.6]],
        stacks: [
          [0.5, 7.9, 8],
          [18.6, 10.6, 4],
        ],
        fences: boundary(west, g7, ['hedge', 1.3], 675.5, 704.4, [682.9, 3.4], [691.9]),
      },
    ],

    // East side. No. 2 at the corner.
    [
      'w161896072',
      'store',
      {
        ...house,
        front: 3,
        wall: gault,
        cover: slates,
        lintel: courses,
        sill: '#d9d2bf',
        eaves: 7.6,
        ridge: 10.1,
        storey: 3.7,
        head: 2.8,
        bands: [[3.6, 0.2, courses]],
        bay: [2.8, 0.95],
        sizes: { w: [1.1, 1.9, 2], W: [2, 1.9, 2], C: [2.7, 2.6, 3], n: [0.9, 1.9, 1] },
        walls: { 3: ['w.w.w', 'C.w.C'], 2: ['w.w', 'wdw'], 0: ['w.w', 'w.w'], 1: ['w.n.w', 'w.F.w'] },
        widths: { 3: [4.2, 0.9, 4.1, 0.9, 4.2] },
        stacks: [
          [2.6, 6.4, 4],
          [11.6, 6.4, 4],
        ],
        fences: [
          ...boundary(north, g2, ['fence', 1.8, boards], -861, -838.4),
          ...boundary(east, g2, ['fence', 1.8, boards], 748.6, 784, [766, 2.4]),
        ],
      },
    ],
    // No. 4, Five Gables: brick below, roughcast and dark timbers above.
    [
      'w161896060',
      'store',
      {
        ...house,
        front: 4,
        roof: 'gable',
        eaves: 4.6,
        ridge: 7.9,
        glazing: 'bars',
        upper: 'dash:#d9ccb0',
        lintel: undefined,
        door: '#4a3428',
        bars: [
          { at: [-3.8, 6.9, 3.4, 13.2], ridges: 'along' },
          { at: [0, 6.9, 0, 9], ridge: 7.7, ridges: 'across' },
        ],
        sizes: { w: [1.2, 1.15, 2], W: [2.6, 1.15, 5], C: [3.4, 2, 5] },
        bay: [3.5, 0.8],
        walls: { 4: ['W', 'C'], 2: ['w', 'd'], 5: ['w.ww', 'w.Ww'], 0: ['w.w', 'WFw'], 1: ['w.w', 'w.w'] },
        gablets: [[2, 0.5, 3.6, 2.5]],
        add: [...timbers(0, 6.9, 2.5, 4.6, 7.7), ...timbers(-3.7, -0.1, 2.5, 4.6, 7.1, 3.4)],
        stacks: [[0.5, 4.6, 4]],
        stackWall: courses,
        fences: boundary(east, g4, ['hedge', 1.5], 717.4, 748.4, [721.8, 2.4]),
      },
    ],
    // No. 6: gault with red courses and a white bay under a timbered gable.
    [
      'w161896066',
      'store',
      {
        ...house,
        front: 2,
        wall: gault,
        cover: slates,
        sill: '#8a5641',
        eaves: 7.3,
        ridge: 9.4,
        storey: 3.6,
        head: 2.75,
        door: '#34567a',
        bands: [
          [3.45, 0.2, courses],
          [6.95, 0.25, courses],
        ],
        bars: [
          { at: [0, 13, 0, 11.6], ridges: 'along', crown: 3.8 },
          { at: [0, 13, 11.5, 13.4], roof: 'flat', eaves: 3 },
        ],
        sizes: { w: [1.05, 1.9, 2], n: [0.95, 1.9, 1], C: [2.9, 2.6, 3], d: [1.15, 2.5, 1] },
        bay: [3, 1],
        walls: { 2: ['.Cwww', '.Cdww'], 3: ['w.w.', 'w.w.'], 1: ['.w.w', '.w.w'], 0: ['w.w.w', 'WFwF.'] },
        widths: { 2: [1.4, 3.8, 2.4, 2.7, 2.7] },
        gablets: [[2, 0.255, 3.9, 2.3]],
        add: [pediment(1.37, 5.27, 7.3, 9.6), ...timbers(1.37, 5.27, 7.2, 7.5, 9.6, -0.06)],
        stacks: [
          [2.6, 6, 4],
          [10.4, 6, 4],
        ],
        fences: boundary(east, g6, ['fence', 1.8, boards], 694.6, 717.2, [705.2, 3.4]),
      },
    ],
    // No. 8, a villa with long low wings behind and a glazed end of its own.
    [
      'w161896069',
      'store',
      {
        ...house,
        front: 16,
        wall: gault,
        lintel: courses,
        sill: '#8a5641',
        eaves: 6.8,
        ridge: 9.3,
        storey: 3.4,
        door: '#30343a',
        bands: [[3.2, 0.2, courses]],
        bars: [
          { at: [1.6, 12.6, 0, 10.2], ridges: 'across' },
          { at: [9.4, 12.6, 10, 12.2], roof: 'flat', eaves: 3 },
          { at: [12.4, 16.9, 0, 11.7], eaves: 5.7, ridge: 6.5, ridges: 'across' },
          { at: [-0.3, 9.6, 9.5, 26.4], roof: 'gable', eaves: 4.4, ridge: 6.7, ridges: 'across' },
          { at: [-0.2, 1.8, 0, 9.6], roof: 'flat', eaves: 3 },
          { at: [-0.9, 4.7, 26, 41.9], roof: 'gable', eaves: 3.1, ridge: 4.3, ridges: 'across' },
          { at: [4.6, 9.7, 26, 28.6], roof: 'flat', eaves: 3.4 },
          { at: [4.1, 14.8, 35.3, 44.3], roof: 'flat', eaves: 3.3 },
          { at: [14.6, 21.9, 29.8, 51.5], roof: 'gable', eaves: 2.9, ridge: 4.7, ridges: 'across' },
        ],
        sizes: { w: [1.1, 1.7, 2], n: [0.95, 1.6, 1], C: [3, 2.5, 3], X: [9, 2.5, 4] },
        bay: [3.1, 0.9],
        finishes: { b: 'brick:#8f5d4a' },
        clad: { 16: ['....b', '....b'], 17: ['bbb', 'bbb'] },
        walls: {
          16: ['.wnCX', '.CdCX'],
          17: ['X.w', 'X.w'],
          15: ['w.w....', 'w.w.w.w'],
          0: ['.w', 'Fw'],
          1: ['....', 'w.ww'],
        },
        widths: { 16: [1.8, 3.7, 2, 4.8, 4.6] },
        gablets: [[16, 0.587, 4.6, 2.5]],
        add: [pediment(8.6, 11.2, 7.8, 9.2)],
        stacks: [
          [3.4, 5, 4],
          [10.6, 6.4, 4],
        ],
        fences: boundary(east, g8, ['hedge', 1.35], 667, 694.4, [679.4, 4.4]),
      },
    ],
    [
      'w1070401771',
      'store',
      {
        front: 2,
        roof: 'gable',
        ridges: 'across',
        eaves: 2.7,
        ridge: 4,
        wall: gault,
        cover: slates,
        trim: white,
        garageDoor: '#3f4a52',
        walls: { 2: ['G'], 3: ['.d'] },
        sizes: { G: [2.6, 2.2, 0] },
      },
    ],
  ],
} satisfies StreetStudy
