import type { BlockOptions } from '../homeBlocks'
import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Bateman Street from Panton Street to the Botanic Garden, west of Bateman House.
//
// Measured: eaves, ridges, the direction of each roof and the changes along the
// terrace, from the Environment Agency 1 m height survey flown on 11 December 2019.
//
// Seen: number 47 with its stone bay, corner porch and pierced wall, November 2000,
// https://www.cambridge2000.com/cambridge2000/html/0011/PB032783.html
// Numbers 48 and 49 of the same day show the brick, heads and courses which the
// taller villas beside them share here.
// https://www.cambridge2000.com/cambridge2000/html/0011/PB032782.html
// The New Town and Glisson Road appraisal of 2012 describes the terrace of the
// 1870s on the pavement, its white lintels and its paired round-headed doors.
// https://www.greatercambridgeplanning.org/media/1628/new-town-and-glisson-road-conservation-area-appraisal-2012.pdf
//
// Estimates: 16 homes in the terrace, from an even width of 4.6 m between the rear
// wings. Door colours, all rears and front walls, and the bays, doors and windows of
// every villa except number 47.
// The map gives number 52 a tenant whom no dated source of 2025 confirms.
const doors = ['#26282a', '#7b2d28', '#31455c', '#33493d', '#e2ded2', '#8ea39a'] as const
const painted = (count: number, more: Record<number, HomeChange> = {}) =>
  Object.fromEntries(
    Array.from({ length: count }, (_, i) => [
      i,
      { paint: doors[(i * 5 + (i >> 2)) % doors.length], ...more[i] },
    ])
  )

const gault = 'gault:#a99a78' as const,
  pale = 'gault:#cfc4a4' as const,
  slate = 'slate:#5c5f64' as const
const villa = {
  wall: gault,
  cover: slate,
  stackWall: gault,
  lintel: pale,
  sill: '#d8d2c0',
  frame: '#eceae3',
  glazing: 'top',
  trim: '#dcd8cb',
  canopy: 'none',
  overhang: 0.28,
} as const
/** Square bay with windows as tall as those beside it, which the canted bay of the kit has not. */
const squareBay = (
  middle: number,
  wide: number,
  out: number,
  changes: BlockOptions
): NonNullable<BlockOptions['add']>[number] => ({
  at: [middle - wide / 2, middle + wide / 2, -out, -0.02],
  roof: 'flat',
  parapet: 0.12,
  floors: 1,
  bands: [],
  wall: pale,
  walls: { 0: ['W'], 1: ['n'], 2: ['.'], 3: ['n'] },
  sizes: { W: [wide - 0.6, 1.95, 3], n: [0.42, 1.95, 1] },
  ...changes,
})
/** Low gault walls behind the footway, at one distance from the front, between the gates. */
const frontWall = (v: number, ...spans: [from: number, to: number][]): BlockOptions['fences'] =>
  spans.map(([from, to]) => ['wall', [from, v], [to, v], 1.05, '#9c8d6c'])

export default {
  homes: [
    {
      type: 'lintelRow',
      porch: 'round',
      wall: gault,
      cover: slate,
      depth: 7.9,
      ridgeAt: 4.1,
      eaves: 5.4,
      ridge: 7.3,
      lower: [[0.69, 0.95, 1]],
      rear: [4.4, 5.2, 'shed'],
      homes: [
        [
          'w172026949',
          'RLRLRLRLRLRLRLRL',
          {
            edge: [0, 2],
            at: [4.6, 9.2, 13.8, 18.4, 23, 27.5, 32.1, 36.7, 41.3, 45.9, 50.5, 55.1, 59.7, 64.3, 68.9],
            each: painted(16, {
              10: { eaves: 6.2, ridge: 8 },
              11: { eaves: 6.2, ridge: 8 },
              12: { eaves: 6.2, ridge: 8 },
              13: { eaves: 6.2, ridge: 8 },
              14: { eaves: 6.2, ridge: 8 },
              15: { eaves: 7.1, ridge: 9.6 },
            }),
          },
        ],
      ],
    },
  ],
  blocks: [
    // Number 47, a school building. Stone bay through both floors west of the porch.
    [
      'w172026921',
      'courtFlats',
      {
        ...villa,
        front: 8,
        floors: 2,
        roof: 'hip',
        eaves: 7.5,
        ridge: 9.5,
        bars: [
          { at: [-12.9, -7.7, 0.8, 16.7], ridges: 'across' },
          { at: [-12.9, 5.8, 4.4, 16.7] },
          { at: [-0.2, 5.8, -0.2, 16.7], ridges: 'across' },
          { at: [-12.9, -3.1, 16.3, 22.7], eaves: 3.8, ridge: 5.3, roof: 'gable' },
        ],
        bands: [
          [3.75, 0.18, 'gault:#7f735c'],
          [7.1, 0.2, 'gault:#7f735c'],
        ],
        walls: {
          4: ['ww', 'ww'],
          6: ['.ww', '.ww'],
          8: ['..', '.D'],
          3: ['ww.ww', 'ww.ww'],
          9: ['.wwww', '.wwww'],
          0: ['ww', 'wd'],
          7: ['w', '.'],
          5: ['.', '.'],
        },
        widths: { 8: [3.2, 2.5] },
        sizes: { w: [1.05, 1.95, 1], D: [1.2, 2.5, 1] },
        head: 2.9,
        door: '#4a3a30',
        // The porch stands on open stone posts, which the kit draws square instead of moulded.
        add: [
          squareBay(1.6, 2.7, 0.8, {
            floors: 2,
            ground: 3.75,
            eaves: 7.05,
            head: 2.9,
            wall: 'render:#cbb994',
          }),
          {
            at: [3.3, 5.8, -2, 0],
            eaves: 3.5,
            wall: 'render:#cbb994',
            street: ['U'],
            walls: { 1: ['U'], 2: ['.'], 3: ['U'] },
            sizes: { U: [2.4, 2.9, 1] },
            parking: 1.9,
          },
        ],
        fences: frontWall(-4.2, [-12.6, -6.6]),
        stacks: [
          [-10.3, 7.5, 4],
          [2.8, 9, 3],
        ],
      },
    ],
    // Number 46, long and low to the street under a hipped front wing.
    [
      'w172026877',
      'courtFlats',
      {
        ...villa,
        front: 14,
        floors: 2,
        roof: 'hip',
        eaves: 7.1,
        ridge: 10.9,
        bars: [
          { at: [-0.3, 12.7, 3.6, 17.4], ridges: 'across' },
          { at: [-0.3, 12.3, -0.2, 6.5], ridge: 8.4 },
          { at: [-7, 0.2, -2.1, 15.2], ridges: 'across', ridge: 8.4 },
          { at: [2.7, 12.7, 12, 21.5], ridges: 'across', ridge: 9.6 },
          { at: [11, 16.3, 13.2, 20], ridge: 8 },
          { at: [-2.1, 4, 12, 17.6], ridge: 8 },
        ],
        bands: [
          [3.55, 0.3, 'brick:#a5614a'],
          [6.7, 0.24, 'brick:#a5614a'],
        ],
        walls: {
          14: ['wwww', 'wwDw'],
          12: ['ww', 'C.'],
          11: ['wwwww', 'wwwww'],
          15: ['wwww', 'wwww'],
        },
        usual: ['w'],
        pitch: 2.9,
        sizes: { w: [1, 1.8, 1], D: [1.2, 2.6, 1] },
        head: 2.75,
        door: '#3a2f2a',
        stacks: [
          [-3.4, 6, 4],
          [6.2, 7.5, 6],
          [9.5, 13, 4],
        ],
      },
    ],
    // School building of about 1960 in the yard behind numbers 46 and 47. Flat roofs.
    [
      'w172026953',
      'councilFlats',
      {
        wall: 'brick:#b39a78',
        front: 4,
        floors: 4,
        eaves: 12.5,
        ridge: 12.5,
        roof: 'flat',
        parapet: 0.15,
        trim: '#d6d3c8',
        frame: '#e8e7e1',
        lintel: 'render:#d2cec2',
        street: ['WWWW', 'WWDW'],
        usual: ['W'],
        pitch: 3.4,
        sizes: { W: [2.5, 1.7, 3] },
        plant: [[12, 14, 5, 4, 1.8]],
      },
    ],
    // A pair like numbers 48 and 49 under one long roof, with a low wing at its west end.
    [
      'w172026879',
      'courtFlats',
      {
        ...villa,
        front: 2,
        floors: 3,
        ground: 4.7,
        eaves: 12.3,
        ridge: 15.2,
        bars: [
          { at: [-0.1, 25, -0.1, 11.5], roof: 'gable' },
          { at: [24.8, 31, -0.1, 11.5], roof: 'flat', eaves: 4.2 },
        ],
        bands: [
          [4.75, 0.16, pale],
          [8.5, 0.16, pale],
          [11.9, 0.2, pale],
        ],
        walls: {
          2: ['wwwwww..', 'wwwwww..', 'wDwwDwwn'],
          0: ['..wwwwww', '..wwwwww', 'wwwdwwdw'],
          1: ['.ww.', '.ww.', '.ww.'],
          3: ['ww'],
        },
        widths: { 2: [4.2, 4.2, 4.2, 4.2, 4.2, 4.2, 3, 3], 0: [3, 3, 4.2, 4.2, 4.2, 4.2, 4.2, 4.2] },
        sizes: { w: [1.1, 1.95, 1], D: [1.25, 2.7, 1], n: [0.9, 1.6, 1] },
        head: 2.95,
        dormers: [4.2, 0.9, 1.1],
        dormerWall: 'zinc:#6c7276',
        door: '#2e3f39',
        fences: frontWall(-4.4, [0.2, 5.3], [7.3, 17.9], [19.9, 30.6]),
        stacks: [
          [0.8, 5.6, 6],
          [12.5, 5.6, 8],
          [24.2, 5.6, 6],
        ],
      },
    ],
    // Number 52. Two gables to the street before a roof along it.
    [
      'w172026891',
      'courtFlats',
      {
        ...villa,
        front: 2,
        floors: 3,
        ground: 3.4,
        storey: 2.85,
        eaves: 9.1,
        ridge: 11.7,
        gablePosts: false,
        bars: [
          { at: [-0.1, 12.4, -0.1, 12.4] },
          { at: [-0.1, 4.4, -0.1, 12.4], ridges: 'across', ridge: 11.4, roof: 'gable' },
          { at: [8.2, 12.4, -0.1, 12.4], ridges: 'across', ridge: 11.4, roof: 'gable' },
        ],
        bands: [
          [3.45, 0.16, pale],
          [6.3, 0.16, pale],
        ],
        walls: {
          2: ['w.w', 'www', 'www', '.D.'],
          0: ['www', 'www', 'wdw'],
          1: ['www', 'www', 'www'],
          3: ['.w.', 'w.w', 'w.w'],
        },
        add: [2.05, 10.25].map((u) =>
          squareBay(u, 2.5, 0.75, {
            eaves: 3.2,
            head: 2.45,
            sizes: { W: [1.9, 1.75, 3], n: [0.4, 1.75, 1] },
          })
        ),
        sizes: { w: [1.05, 1.75, 1], D: [1.25, 2.6, 1] },
        head: 2.45,
        door: '#33455a',
        fences: frontWall(-4.6, [0.1, 5.1], [7.1, 12.1]),
        stacks: [
          [0.5, 6, 4],
          [11.8, 6, 4],
        ],
      },
    ],
    // Two more pairs, each with a roof running back over either half.
    [
      'w172026907',
      'courtFlats',
      {
        ...villa,
        front: 4,
        floors: 3,
        ground: 4.4,
        eaves: 11.9,
        ridge: 13.4,
        bars: [
          { at: [-0.1, 6.6, -0.1, 13.3], ridges: 'across', roof: 'hip' },
          { at: [6.4, 13.1, -0.1, 13.3], ridges: 'across', roof: 'hip' },
          { at: [-4.6, 0.3, 6.9, 13.3], ridges: 'across', eaves: 11.4, ridge: 12.6 },
        ],
        bands: [
          [4.45, 0.16, pale],
          [8.1, 0.16, pale],
          [11.5, 0.2, pale],
        ],
        walls: {
          4: ['wwww', 'wwww', '.DD.'],
          0: ['www.w', 'www.w', 'wdwdw'],
          2: ['w', 'w', 'd'],
          1: ['ww', 'ww', 'ww'],
          3: ['.w', '.w', '.w'],
          5: ['w..w', 'w..w', 'w..w'],
        },
        widths: { 4: [4, 2.5, 2.5, 4] },
        add: [2, 11].map((u) => squareBay(u, 2.7, 0.8, { eaves: 3.65, head: 2.9 })),
        sizes: { w: [1.05, 1.95, 1], D: [1.2, 2.7, 1] },
        head: 2.9,
        door: '#7b2d28',
        fences: frontWall(-7.1, [0.1, 4.3], [8.7, 12.9]),
        stacks: [
          [6.5, 4, 8],
          [6.5, 10, 6],
        ],
      },
    ],
    [
      'w172026864',
      'courtFlats',
      {
        ...villa,
        front: 6,
        floors: 3,
        ground: 4.4,
        eaves: 11.8,
        ridge: 13.5,
        bars: [
          { at: [-0.1, 6.8, -0.1, 14.4], ridges: 'across', roof: 'hip' },
          { at: [6.6, 13.5, -0.1, 14.4], ridges: 'across', roof: 'hip' },
          { at: [-4, 0.2, 2.8, 10.9], roof: 'flat', eaves: 5.8 },
        ],
        bands: [
          [4.45, 0.16, pale],
          [8.1, 0.16, pale],
          [11.4, 0.2, pale],
        ],
        walls: {
          6: ['wwww', 'wwww', '.DD.'],
          0: ['wwww', 'wwww', 'wddw'],
          7: ['w..w', 'w..w', 'w..w'],
          3: ['..', '..', 'ww'],
          1: ['w', 'w', '.'],
          5: ['w', 'w', '.'],
        },
        widths: { 6: [4.1, 2.5, 2.5, 4.1] },
        add: [2.1, 11.3].map((u) => squareBay(u, 2.7, 0.8, { eaves: 3.65, head: 2.9 })),
        sizes: { w: [1.05, 1.95, 1], D: [1.2, 2.7, 1] },
        head: 2.9,
        door: '#31455c',
        fences: frontWall(-7.9, [0.1, 4.3], [8.9, 13.2]),
        stacks: [
          [6.6, 4.5, 8],
          [6.6, 10.5, 6],
        ],
      },
    ],
  ],
} satisfies StreetStudy
