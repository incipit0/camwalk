import type { BlockOptions } from '../homeBlocks'
import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Devonshire Road, between the hostel and the Carter Bridge ramp. In the 16 April
// 2003 report for no. 65, §§2 and 8.6–9 describe four new buff-brick houses,
// slate, chimneys and a step up from the older bay-fronted terrace.
// https://democracy.cambridge.gov.uk/Data/Planning/20030416/Agenda/C030037FP%2065%20Devonshire%20Road.pdf#page=1
// Also https://www.geograph.org.uk/photo/2222888 (3 January 2011, no. 66 and its neighbours)
// and https://www.geograph.org.uk/photo/2355675 (Ravensworth under construction, 1999).
// EA 1 m regional composite for the roof ranges. The six and eight divisions
// in the older outlines follow the paired back wings. The exact divisions,
// colour changes, dormers, forecourts, lamp and the court side are estimates.
const slate = 'slate:#585c62'
const stock = 'gault:#bfab81'
const stone = 'render:#ded3b8'
const red = 'brick:#bd7050'
const white = '#f0eee6'
const old = {
  outrigger: false,
  cover: slate,
  wall: stock,
  sides: stock,
  gardenWall: stock,
  paving: 'tiles',
  drive: 'none',
  garden: 'privet',
  divider: 'wall',
  piers: 'cap',
  heads: [2.55, 5.25],
  tall: [1.75, 1.6],
  stackRows: 2,
  bay: { wide: 2.45, out: 0.68, lights: 2 },
} satisfies HomeChange

// The two taller corners face Devonshire Road. Keep the same brick, sills
// and glazing as the adjoining studies at the Tenison Road entrance.
// Two narrow passages in the rear projections line up with the paths
// through the court (w893732799 and w893732797), shifted into the reveals.
const corner = {
  wall: red,
  cover: slate,
  eaves: 9.3,
  ridge: 12.2,
  ridges: 'along',
  lintel: stone,
  sill: '#ded3b8',
  glazing: 'bars',
  frame: white,
  bands: [
    [3.05, 0.16, stone],
    [6, 0.16, stone],
  ],
  canopy: 'hood',
  arch: false,
  gablePosts: false,
  door: '#313f60',
  sizes: { W: [1.6, 1.5, 2], w: [1, 1.5, 2] },
} satisfies BlockOptions

export default {
  posts: [[0, -1, 19, 'lamp']],
  homes: [
    // The four built on the workshop site have their own taller ridge.
    {
      ...old,
      type: 'stoneBayRow',
      edge: 3,
      eaves: 6.6,
      ridge: 9.5,
      depth: 10.6,
      wall: 'gault:#cfb88a',
      porch: 'none',
      keystone: false,
      garden: 'rail',
      dentil: 'brick:#984d39',
      stackWall: 'gault:#ba9e76',
      pots: 4,
      bay: { wide: 2.22, out: 0.6, lights: 2, top: 'hip' },
      dormers: [{ at: 0.58, wide: 1.42, lights: 2, high: 1.07, roof: 'gable', wall: 'board:#efeee7' }],
      homes: [
        [
          'w134666167',
          'RLRL',
          {
            each: {
              0: { paint: '#29473f' },
              1: { paint: '#303b60' },
              2: { paint: '#843634' },
              3: { paint: '#303936' },
            },
          },
        ],
      ],
    },
    // One pair of the rear projections is deeper and higher towards no. 65.
    {
      ...old,
      type: 'redBayRow',
      edge: 17,
      eaves: 5.85,
      ridge: 8.4,
      depth: 7.95,
      rear: [5.05, 6.3, 'gable'],
      garden: 'wall',
      homes: [
        [
          'w134666174',
          'RLRLRL',
          {
            at: [5.95, 11.95, 17.95, 23.75, 29.65],
            each: {
              0: { paint: '#7b3933', loft: ['box'] },
              1: { paint: '#25483f', garden: 'privet' },
              2: { paint: '#414858', coat: 'painted:#e4ddcb' },
              3: { paint: '#25333f', loft: ['light'] },
              4: { paint: '#36433b', rear: [2.65, 3.4, 'lean'] },
              5: { paint: '#812d36', garden: 'rail', loft: ['box'] },
            },
          },
        ],
      ],
    },
    // Carry the long way round the bend, stopping short of the next outline.
    {
      ...old,
      type: 'stoneBayRow',
      road: 'w3217814',
      edge: 19,
      eaves: 6.25,
      ridge: 8.6,
      depth: 7.9,
      rear: [5.25, 6.4, 'gable'],
      heads: [2.65, 5.55],
      dentil: 'gault:#aa9572',
      panes: [2, 1],
      homes: [
        [
          'w134666184',
          'RLRLRLRL',
          {
            at: [6.15, 11.9, 17.15, 22.85, 28.35, 33.85, 39.15],
            each: {
              0: { paint: '#2d4654', garden: 'wall' },
              1: { paint: '#4a342f', bay: { top: 'hip' } },
              2: { paint: '#783430', garden: 'rail', loft: ['light'] },
              3: { paint: '#303e42', coat: 'render:#e4dfd4' },
              4: { paint: '#3f625d', garden: 'wall' },
              5: { paint: '#425264', loft: ['box'] },
              6: { paint: '#274737', garden: 'wall' },
              7: {
                paint: '#48414b',
                garden: 'paved',
                bay: false,
                lower: [[0.65, 1.4, 2]],
                rear: [4.7, 5.95, 'gable'],
              },
            },
          },
        ],
      ],
    },
    // Four Ravensworth Gardens houses look onto Devonshire Road here.
    // The map breaks three of the four fronts at a shallow angle.
    // Use both halves to keep the roof and windows over the full width.
    {
      type: 'townHouse',
      thrift: true,
      edge: [1, 2],
      floors: 3,
      eaves: 8.35,
      ridge: 10.1,
      depth: 7.35,
      wall: red,
      sides: red,
      cover: slate,
      frame: white,
      lintel: stone,
      sill: '#ded3b8',
      glazing: 'bars',
      porch: 'hood',
      heads: [2.22, 4.92],
      tall: [1.36, 1.36],
      stack: 'none',
      loft: ['lights'],
      band: stone,
      bandAt: [2.75, 5.45],
      bandHigh: 0.13,
      lower: [
        [0.44, 1.16, 2],
        [0.79, 1.16, 2],
      ],
      upperWindows: [
        [0.17, 0.93, 2],
        [0.46, 1.12, 2],
        [0.8, 1.12, 2],
      ],
      garden: 'privet',
      gardenWall: red,
      divider: 'hedge',
      drive: 'none',
      paving: 'block',
      homes: [
        ['w884948920', 'R', { paint: '#3a3937' }],
        ['w884948921', 'L', { paint: '#264b43', door: 2.04 }],
        ['w884948922', 'R', { edge: 1, paint: '#782e35' }],
        [
          'w134670109',
          'L',
          {
            paint: '#3d3f5e',
            lower: [[0.67, 1.65, 2]],
            upperWindows: [
              [0.23, 1, 2],
              [0.7, 1.25, 2],
            ],
          },
        ],
      ],
    },
  ],
  blocks: [
    // No. 66. The old workshop end beside no. 65 is blind. The dark
    // window bands and entrance board are in the building's extra().
    [
      'w134666146',
      'cityFlats',
      {
        front: 3,
        floors: 2,
        eaves: 7.08,
        ridge: 7.08,
        parapet: 0.36,
        wall: 'render:#ebeae4',
        base: 'render:#e3e3df',
        frame: '#555b63',
        sill: '#8d9396',
        door: '#244a70',
        slab: '#59616b',
        canopy: 'none',
        head: 2.72,
        sizes: { W: [2.26, 1.68, 3], D: [1.85, 2.39, 2], s: [1.24, 0.8, 2] },
        walls: { 3: ['WWWWWW', 'WDWWWW'], 0: ['.'], 1: ['wWwWw', 'wWwLs'], 2: ['ws.ws.w', 'ss..s.s'] },
        plant: [
          [4, 15.6, 4.4, 3, 0.64],
          [11, 17, 2.2, 1.6, 0.48],
        ],
      },
    ],
    [
      'w134670107',
      'courtFlats',
      {
        ...corner,
        front: 7,
        walls: {
          7: ['w.WW.w', 'w.WD.w'],
          9: ['wW.w', 'wW.w', 'wW.w'],
          0: ['..', '.T'],
          1: ['w.w'],
          2: ['.'],
          5: ['.'],
        },
        widths: { 0: [0.5, 1.37] },
        sizes: { ...corner.sizes, T: [1, 2.3, 0] },
        gablets: [[7, 0.45, 4.3, 2.35]],
      },
    ],
    [
      'w134670099',
      'courtFlats',
      {
        ...corner,
        front: 6,
        door: '#663841',
        walls: {
          6: ['w.WW.w', 'w.DW.w'],
          5: ['w.ww', 'w.ww'],
          1: ['.'],
          2: ['Ww'],
          3: ['.', 'T'],
          4: ['w.w'],
          8: ['.'],
        },
        sizes: { ...corner.sizes, T: [1.2, 2.3, 0] },
        gablets: [[6, 0.5, 5.1, 2.45]],
      },
    ],
  ],
} satisfies StreetStudy
