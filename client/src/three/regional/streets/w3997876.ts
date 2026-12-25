import { black, boundary, on, red, slates, tiles, white } from '../bartonRoadPlan'
import type { Vec2 } from '../../../geo'
import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Clare Road, a private lane between hedges and ivied trees, and the corner of Barton Road.
//
// Measured: eaves, ridges and wings, from the Environment Agency 1 m height survey flown
// on 11 December 2019. No. 1A was built later, so all of it is an estimate.
//
// Named and dated:
//   The lane in January 2014: https://www.geograph.org.uk/photo/3837671
//   Whitstead, a large white house by T. D. Atkinson, in use by 1913, and the pavilion by
//   W. M. Fawcett of 1895: https://capturingcambridge.org/newnham/barton-road/
//   Nos. 1 and 2 as a pair with bays, slates and stacks at the ends, No. 3 as Holly Cottage
//   of 1888, No. 4 as Arts and Crafts work of the early 1920s: the conservation appraisal
//   https://www.greatercambridgeplanning.org/media/1637/west-cambridge-conservation-area-appraisal-2011.pdf
//   and the area history written for No. 3 Summerfield.
//
// Only the pavilion follows a photograph. For the houses the heights and the words above are
// sure, while colours, windows, doors and hedges are estimates.
const buff = 'gault:#b3a083'
const pale = 'dash:#e3dfd3'

const house: BlockOptions = {
  floors: 2,
  roof: 'gable',
  wall: red,
  cover: tiles,
  glazing: 'top',
  frame: white,
  sill: '#8a5641',
  trim: white,
  gutter: black,
  overhang: 0.3,
  canopy: 'none',
  door: '#2f4a42',
  usual: ['w'],
  pitch: 3.9,
  paths: undefined,
  sizes: { w: [1.15, 1.4, 2], W: [2, 1.4, 3], n: [0.75, 1.2, 1] },
}

/** Behind the verges of the lane, at map Z. */
const east = (z: number): Vec2 => [-619.1 + (810.6 - z) * 0.0272, z]
const west = (z: number): Vec2 => [-633.1 + (810.6 - z) * 0.043, z]
const yard = (x: number): Vec2 => [x, 806.4 + (x + 618.6) * 0.165]
const holly = on([-597.4, 713.7], [-598, 730.1])
const whitstead = on([-635.8, 768.1], [-635.3, 752.9])
const pair = on([-611.4, 768.9], [-611.7, 782.6])
const corner = on([-611.6, 802.6], [-600.1, 802.8])

export default {
  tarmac: true,
  blocks: [
    // Whitstead. Two gables look over the garden to the lane.
    [
      'w160958901',
      'store',
      {
        ...house,
        front: 6,
        wall: pale,
        glazing: 'bars',
        sill: white,
        eaves: 4.9,
        ridge: 9.7,
        bars: [
          { at: [-1.2, 18, 2.4, 12.9], ridges: 'along' },
          { at: [-1.2, 3.8, 0, 8], eaves: 5.4, ridge: 8.2, ridges: 'across' },
          { at: [5.6, 10.6, 0, 8], eaves: 4.9, ridge: 7.4, ridges: 'across' },
          { at: [3, 15.2, 0, 3.6], roof: 'mono', eaves: 2.7, ridge: 5 },
          { at: [7.3, 13.6, 8, 14.6], roof: 'hip', eaves: 5.2, ridge: 9.3, ridges: 'across' },
          { at: [13.2, 16.8, 11, 13.4], roof: 'flat', eaves: 4.6 },
          { at: [15.2, 20.9, -4.1, 3.5], roof: 'hip', eaves: 2.6, ridge: 4 },
          { at: [17.9, 20.9, 3.4, 12.3], roof: 'flat', eaves: 2.6 },
        ],
        walls: {
          6: ['W.W..', 'W.WdW'],
          8: ['w', 'w'],
          3: ['w.w', 'WwW'],
          2: ['ww', 'ww'],
          11: ['..', 'ww'],
        },
        widths: { 6: [3.8, 1.8, 5, 2, 2.6] },
        stacks: [
          [4.6, 7.8, 4],
          [15.6, 7.8, 4],
        ],
        stackWall: 'render:#dcd7ca',
        fences: boundary(west, whitstead, ['hedge', 1.45], 700, 806, [752, 13]),
      },
    ],
    // The pavilion of 1895. Its veranda is open behind posts. The rest is in its own file.
    [
      'w209556815',
      'store',
      {
        front: 0,
        roof: 'gable',
        wall: red,
        cover: tiles,
        frame: white,
        trim: white,
        gutter: white,
        sill: white,
        stackWall: red,
        overhang: 0.35,
        eaves: 3,
        ridge: 6,
        parking: 2.6,
        bars: [
          { at: [0, 3.9, 0, 12.2], ridge: 5.4, ridges: 'across' },
          { at: [15.2, 19.3, 0, 12.2], ridge: 5.4, ridges: 'across' },
          { at: [1, 18, 2.4, 12.2], ridges: 'along', eaves: 3.3 },
          { at: [3.9, 15.2, 0, 2.9], roof: 'mono', eaves: 3, ridge: 3.8 },
          { at: [7.1, 10.1, 1.4, 8], eaves: 3.8, ridge: 5.8, ridges: 'across' },
          { at: [-0.6, 19.4, 11.6, 15.2], roof: 'flat', eaves: 2.9 },
        ],
        walls: { 0: ['WUUUUUW'], 1: ['w..w'], 3: ['w..w'], 2: ['.ww.ww.'] },
        widths: { 0: [3.9, 2.26, 2.26, 2.26, 2.26, 2.26, 4.1] },
        sizes: { W: [2.1, 1.3, 4], U: [9, 2.5, 0], w: [1.2, 1, 2] },
        stacks: [[13.4, 7.4, 3]],
      },
    ],
    // Holly Cottage, No. 3. A tall house behind, and a long low range towards the lane.
    [
      'w161909716',
      'store',
      {
        ...house,
        front: 2,
        eaves: 5,
        ridge: 8.6,
        lintel: 'brick:#a4573f',
        bars: [
          { at: [3.4, 16.4, 0, 6.5], ridges: 'along' },
          { at: [-6.6, 3.5, -1, 6.5], roof: 'flat', eaves: 3 },
          { at: [-8.2, 0.1, -14.2, 0.9], eaves: 2.6, ridge: 5.3, ridges: 'across' },
          { at: [-8.2, -2.1, -18.5, -14.1], roof: 'flat', eaves: 2.5 },
        ],
        walls: {
          2: ['..wnw', '.wwdw'],
          1: ['....', 'wWdw'],
          9: ['....', 'wwww'],
          10: ['..', 'ww'],
          3: ['w', 'W'],
        },
        widths: { 2: [3.4, 3, 3.6, 2.6, 3.8] },
        fences: boundary(east, holly, ['hedge', 1.4], 712.2, 745.4, [714.3], [724.3]),
        gablets: [[2, 0.45, 3.4, 2]],
        stacks: [
          [4, 3.2, 3],
          [15.8, 3.2, 3],
        ],
        stackWall: red,
      },
    ],
    // Student flats of after 2006, three slopes which rise away from the lane.
    [
      'w161909713',
      'store',
      {
        ...house,
        front: 4,
        floors: 3,
        storey: 2.75,
        eaves: 8.4,
        ridge: 9.5,
        roof: 'mono',
        wall: buff,
        cover: 'zinc:#7c8286',
        glazing: 'plain',
        frame: '#4c5256',
        sill: '#54585b',
        trim: '#6a7074',
        gutter: '#5d6266',
        door: '#4c5256',
        bars: [
          { at: [-0.1, 20.6, -0.6, 6], eaves: 4.8, ridge: 6.7 },
          { at: [0, 20.5, 6, 11.6], eaves: 8.4, ridge: 9.5 },
          { at: [8.1, 13.6, -8.3, 1.6], roof: 'lean', eaves: 5.5, ridge: 7.1 },
        ],
        sizes: { w: [1.2, 1.35, 2], W: [1.8, 1.35, 2], n: [0.7, 1.35, 1], F: [1.7, 2.15, 2] },
        usual: ['wn'],
        pitch: 2.9,
        walls: {
          4: ['...', 'wnw', 'Fdw'],
          6: ['.', 'W', 'W'],
          0: ['..', 'wn', 'dF'],
          5: ['...', '.ww', 'w.w'],
          7: ['...', 'ww.', 'w.w'],
        },
        finishes: { r: 'render:#dcd7ca' },
        clad: { 6: ['r', 'r', '.'] },
      },
    ],
    // Nos. 1 and 2, three storeys of pale brick.
    [
      'w161909712',
      'store',
      {
        ...house,
        front: 2,
        floors: 3,
        ground: 3.9,
        eaves: 11.4,
        ridge: 13.5,
        wall: buff,
        cover: slates,
        sill: '#d9d3c4',
        lintel: buff,
        door: '#24303a',
        bands: [[11.05, 0.28, 'brick:#a4573f']],
        sizes: { w: [1.15, 1.95, 2], F: [1.1, 2.5, 1], n: [0.95, 1.95, 1], C: [2.4, 2.3, 3] },
        head: 2.75,
        bay: [2.5, 0.85],
        walls: {
          2: ['wnnw', 'wnnw', 'CddC'],
          0: ['w.w.w', 'wnwnw', 'wF.Fw'],
          1: ['.n.', '.n.', '...'],
          3: ['.n.', '.n.', '...'],
        },
        widths: { 2: [4.5, 2.35, 2.35, 4.5] },
        stacks: [
          [0.5, 4.2, 4],
          [13.2, 4.2, 4],
        ],
        stackWall: buff,
        fences: boundary(east, pair, ['hedge', 1.3], 768.2, 782.4, [775.5, 4.8]),
      },
    ],
    // No. 1A, a narrow new house beside them.
    [
      'w1279373355',
      'store',
      {
        ...house,
        front: 2,
        eaves: 5.4,
        ridge: 8,
        roof: 'gable',
        ridges: 'across',
        overhang: 0.12,
        wall: buff,
        cover: slates,
        glazing: 'plain',
        frame: '#3f4447',
        trim: '#3f4447',
        door: '#3f4447',
        sill: '#54585b',
        sizes: { W: [2.1, 1.5, 2], F: [2.6, 2.2, 3], n: [0.8, 1.5, 1] },
        walls: { 2: ['nW', 'dF'], 0: ['W', 'F'] },
        widths: { 2: [2.3, 4.2] },
      },
    ],
    // No. 4, roughcast above brick, with a gable at each end.
    [
      'w161909710',
      'store',
      {
        ...house,
        front: 2,
        eaves: 5.3,
        ridge: 9.3,
        glazing: 'bars',
        upper: pale,
        door: '#4a3428',
        canopy: 'gable',
        walls: { 2: ['W.w.W', 'W.dwW'], 0: ['w.W.w', 'W.F.W'], 1: ['w', 'w'], 3: ['w', 'W'] },
        gablets: [
          [2, 0.16, 4, 2.7],
          [2, 0.84, 4, 2.7],
          [0, 0.52, 4, 2.7],
        ],
        stacks: [
          [4.8, 3.9, 4],
          [9.8, 3.9, 4],
        ],
        stackWall: red,
      },
    ],
    // 2 Barton Road, of after the war, with two low ridges and a garage.
    [
      'w161909717',
      'store',
      {
        ...house,
        front: 3,
        eaves: 5.3,
        ridge: 7.7,
        wall: red,
        cover: tiles,
        glazing: 'plain',
        garageDoor: '#e6e4dc',
        bars: [
          { at: [0, 11.5, 0, 6], ridges: 'along' },
          { at: [0, 11.5, 5.4, 10.7], eaves: 5, ridge: 6.7, ridges: 'along' },
        ],
        sizes: { W: [2.3, 1.3, 3], w: [1.3, 1.3, 2], G: [2.3, 2.1, 0] },
        walls: { 3: ['W.wW', 'WdwG'] },
        widths: { 3: [3.6, 2, 2.6, 3.3] },
        stacks: [[0.6, 3, 2]],
        fences: [
          ...boundary(yard, corner, ['hedge', 1.3], -618.6, -596, [-607.1], [-601.9, 3.4]),
          ...boundary(east, corner, ['hedge', 1.4], 787, 805.8),
        ],
      },
    ],
    // Summer hut in the playing field, eight-sided under a pointed roof.
    [
      'w164889300',
      'store',
      {
        front: 3,
        eaves: 2.3,
        ridge: 3.7,
        wall: 'plank:#6a5542',
        cover: 'felt:#4d4a46',
        trim: '#5b4735',
        gutter: '#5b4735',
        frame: '#5b4735',
        door: '#5b4735',
        bars: [{ turret: [0.95, 3.1, 2.9], sides: 8 }],
        walls: { 3: ['d'], 1: ['w'], 9: ['w'], 6: ['w'] },
        sizes: { w: [0.9, 0.9, 1], d: [0.9, 1.95, 1] },
      },
    ],
  ],
} satisfies StreetStudy
