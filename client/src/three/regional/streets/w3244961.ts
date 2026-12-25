import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Tenison Avenue, 2 to 24 on the north side and 1 to 19 on the south. The numbers run from
// Tenison Road, as on the plan in the sale particulars of 13 (Rightmove 159832202, March 2025).
//
// Measured: eaves, ridges, dormers and rear wings, from the Environment Agency 1 m height survey
// flown on 11 December 2019.
//
// Seen in photographs of 3 May 2020 on Capturing Cambridge: the fronts of 1 to 7, 2 to 10, 9 and
// 11, 12 and 14, 16 and 18, 20 and 22, and 24, for example
// https://capturingcambridge.org/petersfield/tenison-avenue/12-tenison-avenue-fern-dale/
// 13 and part of 15, 17 and 19 come from those sale particulars.
// The street from the east: https://www.geograph.org.uk/photo/5885310 (April 2018)
//
// The curved gables of 12 to 22 are in places/tenisonSouth.ts, because the kit has only pointed
// ones. Estimates: doors which face away from the street, all backs, the reds of 17 and 19 and
// the garden edges behind parked cars.
const brown = 'gault:#94866a',
  brick = 'brick:#a4593f',
  dressing = 'brick:#a4573e',
  slate = 'slate:#585c62',
  tiles = 'concrete:#5d4a3d',
  white = '#f0eee6',
  joinery = 'board:#efece2',
  stone = '#e2d8bc'
const common = {
  thrift: true,
  roof: 'gable',
  crested: false,
  finial: undefined,
  band: undefined,
  bandAt: [],
  dentil: undefined,
  frame: white,
  cover: slate,
  stackWall: 'gault:#7d6f59',
  garden: 'privet',
  gardenWall: 'gault:#b7a37a',
  divider: 'hedge',
  paving: 'flags',
  outrigger: false,
} satisfies HomeChange

/** Square bay in white joinery with small panes above and roughcast between the floors. */
const whiteBay = {
  shape: 'square',
  storeys: 2,
  wide: 2.75,
  out: 0.7,
  top: 'flat',
  lights: 4,
  paint: white,
  moulded: false,
  skirt: false,
} satisfies HomeChange['bay']
/** Low gable with white battens on the bay. */
const pediment = [
  { wide: 3.1, out: 0.75, top: 7.35, wall: 'render:#e6dcb9', timber: white },
] as HomeChange['gables']
/** Two lights and a white gable over the bay. */
const attic = (at: number, wide = 1.3) =>
  [{ at, wide, lights: wide > 1.4 ? 2 : 1, high: 1, roof: 'gable', wall: joinery }] as HomeChange['dormers']
/** Low porch at the side of a house which has no door in front. */
const porch = (at: [number, number, number, number]) =>
  [
    { at, wing: { eaves: 2.35, ridge: 3.2, roof: 'cross', walls: { front: { door: 0.5 } } } },
  ] as HomeChange['add']
/** Mullioned windows under stone heads, one broad one below and two above. */
const mullioned = {
  ...common,
  type: 'stoneBayVilla',
  edge: 3,
  bay: false,
  porch: 'none',
  doorStyle: 'none',
  wall: brown,
  band: 'gault:#5d543f',
  bandAt: [3.05],
  bandHigh: 0.1,
  glazing: 'top',
  panes: [3, 2],
  lintel: 'render:#eceae0',
  arch: 'flat',
  sill: '#eceae0',
  heads: [2.5, 5.25],
  tall: [1.88, 1.7],
  stack: 'both',
  stackHigh: 1.9,
  pots: 3,
  garden: 'fence',
} satisfies HomeChange & { type: 'stoneBayVilla' }
/** The wing behind 9 and 11, one gable over both homes. */
const both = { eaves: 6, ridge: 8.3, roof: 'gable', wall: brick } as const
const pale = { lintel: 'render:#d0b98c', sill: '#d0b98c' } as const

export default {
  footway: 2.4,
  homes: [
    // North side, from the west. Number 24 closes the red row of Highsett.
    {
      ...common,
      type: 'gabledVilla',
      edge: 3,
      eaves: 6,
      ridge: 9.1,
      depth: 9.8,
      wall: brick,
      cover: 'plain:#6b4a3c',
      stackWall: brick,
      bay: { ...whiteBay, shape: 'canted', wide: 2.6, lights: 3, apron: brick, base: brick },
      gables: [
        { wide: 3.6, out: 0.8, top: 9, wall: 'render:#cbb68c', timber: white, window: [1.1, 2, 1.1, 0.7] },
      ],
      finial: '#8f4c3a',
      upperWindows: [[0.18, 0.7, 1]],
      porch: 'hood',
      paint: '#31455c',
      homes: [['w134692235', 'R', { edge: 3 }]],
    },
    // 22 and 20, 18 and 16, 14 and 12, each with its door on the outer side.
    {
      ...mullioned,
      eaves: 5.8,
      ridge: 9.7,
      depth: 12.4,
      lower: [[0.52, 3.5, 6]],
      upperWindows: [
        [0.33, 0.95, 2],
        [0.71, 0.95, 2],
      ],
      homes: [
        ['w134692240', 'L', { door: -0.75, ...pale, add: porch([-1.5, 0, 2, 5]) }],
        ['w430553274', 'R', { door: -0.75, add: porch([5.1, 6.6, 2, 5]) }],
      ],
    },
    {
      ...mullioned,
      eaves: 5.8,
      ridge: 9.8,
      depth: 12.8,
      lower: [
        [0.27, 1.4, 3],
        [0.74, 1.4, 3],
      ],
      upperWindows: [[0.5, 2.1, 4]],
      homes: [
        ['w134692238', 'L', { door: -0.75, add: porch([-1.5, 0, 2, 5]) }],
        ['w430553236', 'R', { door: -0.75, add: porch([5, 6.5, 2, 5]) }],
      ],
    },
    {
      ...mullioned,
      eaves: 5.9,
      ridge: 9.8,
      depth: 13.3,
      lower: [[0.5, 3.4, 6]],
      upperWindows: [
        [0.33, 0.95, 2],
        [0.67, 0.95, 2],
      ],
      homes: [
        ['w134692266', 'L', { door: -0.75, add: porch([-1.5, 0, 2, 5]) }],
        ['w430553191', 'R', { door: -0.75, add: porch([5.3, 6.8, 2, 5]) }],
      ],
    },
    // 10 and 8, then 6, 4 and 2, of about 1910.
    {
      ...common,
      type: 'gabledVilla',
      edge: 3,
      eaves: 5.6,
      ridge: 8.45,
      depth: 8.7,
      wall: brown,
      quoins: dressing,
      lintel: dressing,
      glazing: 'top',
      panes: [2, 2],
      bay: { ...whiteBay, apron: 'render:#e6dcb9', base: 'render:#e6dcb9' },
      gables: pediment,
      upperWindows: [[0.2, 0.85, 1]],
      porch: 'none',
      doorHead: 'render:#e2d8bc',
      doorStyle: 'panel',
      heads: [2.4, 5.05],
      tall: [1.7, 1.45],
      stack: 'far',
      pots: 6,
      homes: [
        [
          'w430553166',
          'R',
          { paint: '#5b2a2a', outrigger: { side: 'right', two: 8, wide: 3.4, eaves: 5.3, ridge: 7.1 } },
        ],
        [
          'w134692264',
          'L',
          { paint: '#31455c', outrigger: { side: 'left', two: 8, wide: 3.4, eaves: 5.3, ridge: 7.1 } },
        ],
        [
          'w430553417',
          'R',
          {
            coat: 'render:#e6dcb9',
            paint: '#e9e7e0',
            outrigger: { side: 'right', two: 8, wide: 3.6, eaves: 5.3, ridge: 7.1 },
          },
        ],
        [
          'w430553369',
          'L',
          { paint: '#2f8a94', outrigger: { side: 'left', two: 8, wide: 3.6, eaves: 5.3, ridge: 7.1 } },
        ],
        [
          'w134692261',
          'R',
          {
            paint: '#26282a',
            outrigger: { side: 'right', two: 7, wide: 3.4, eaves: 5.3, ridge: 6.4 },
            walls: { right: { gable: [[0.5, 0.7, 1]] } },
          },
        ],
      ],
    },
    // South side, from the east. 1 to 7 have stone bays under gabled dormers.
    {
      ...common,
      type: 'stoneBayVilla',
      eaves: 5.8,
      ridge: 9.05,
      depth: 9.05,
      wall: brown,
      band: dressing,
      bandAt: [3.6, 5.6],
      lintel: 'render:#e2d8bc',
      bay: {
        shape: 'canted',
        storeys: 2,
        wide: 2.85,
        out: 0.85,
        top: 'flat',
        lights: 1,
        pier: 0.24,
        moulded: true,
        paint: stone,
        apron: 'render:#e2d8bc',
        base: 'render:#e2d8bc',
      },
      upperWindows: [[0.2, 0.9, 1]],
      heads: [2.55, 5.2],
      tall: [1.85, 1.65],
      doorStyle: 'panel',
      stack: 'far',
      pots: 5,
      rear: { eaves: 5.5, ridge: 6.9, roof: 'shed' },
      homes: [
        [
          'w134692233',
          'R',
          {
            edge: 1,
            dormers: attic(0.7),
            paint: '#e9e7e0',
            rear: false,
            add: [{ at: [1.5, 5.8, 9.05, 18.5], wing: { eaves: 5.5, ridge: 6.9, roof: 'shed' } }],
          },
        ],
        ['w430553315', 'L', { edge: 3, dormers: attic(0.7), paint: '#e9e7e0' }],
        [
          'w134692247',
          'R',
          { edge: 3, dormers: attic(0.7), porch: 'none', doorHead: 'render:#e2d8bc', paint: '#2f6a48' },
        ],
        [
          'w430553430',
          'L',
          {
            edge: 3,
            dormers: attic(0.7),
            porch: 'none',
            doorHead: 'render:#f0eee6',
            bay: { paint: white, apron: 'render:#f0eee6', base: 'render:#f0eee6' },
            lintel: 'render:#f0eee6',
            paint: '#31455c',
          },
        ],
      ],
    },
    // 9 and 11, roughcast between red end walls, with red tiles on their steep gables.
    {
      ...common,
      type: 'gabledVilla',
      edge: 1,
      eaves: 6.1,
      ridge: 9.6,
      depth: 9.4,
      cover: 'plain:#6e4437',
      crest: '#8a4a38',
      stackWall: brick,
      sides: brick,
      glazing: 'top',
      panes: [2, 1],
      gutter: '#efece2',
      upperWindows: [[0.14, 0.95, 1]],
      heads: [2.5, 5.3],
      tall: [1.8, 1.65],
      porch: 'canopy',
      hood: '#efece2',
      stack: 'far',
      pots: 5,
      rear: false,
      homes: [
        [
          'w134692251',
          'R',
          {
            add: [{ at: [0.05, 6.27, 9.4, 15.6], under: [0.05, 12.5], wing: both }],
            wall: 'render:#94a096',
            bay: {
              ...whiteBay,
              wide: 3,
              out: 0.85,
              lights: 2,
              apron: 'render:#94a096',
              base: 'render:#94a096',
            },
            gables: [
              {
                wide: 3.9,
                out: 0.9,
                top: 9.4,
                wall: 'render:#94a096',
                timber: white,
                window: [1, 2, 1.2, 0.7],
              },
            ],
            paint: '#26282a',
          },
        ],
        [
          'w430553182',
          'L',
          {
            add: [{ at: [0.09, 6.4, 9.4, 15.6], under: [-6.2, 6.4], wing: both }],
            wall: 'render:#dccfa4',
            bay: {
              ...whiteBay,
              wide: 3,
              out: 0.85,
              lights: 2,
              apron: 'render:#dccfa4',
              base: 'render:#dccfa4',
            },
            gables: [
              {
                wide: 3.9,
                out: 0.9,
                top: 9.4,
                wall: 'render:#dccfa4',
                timber: white,
                window: [1, 2, 1.2, 0.7],
              },
            ],
            paint: '#26282a',
          },
        ],
      ],
    },
    // 13 to 19, two red pairs with their bays in the middle and white door cases at the ends.
    {
      ...common,
      type: 'gabledVilla',
      eaves: 5.85,
      ridge: 10,
      depth: 9.1,
      wall: brick,
      cover: tiles,
      crest: '#9a5c44',
      stackWall: brick,
      overhang: 0.35,
      gutter: '#efece2',
      glazing: 'top',
      panes: [2, 2],
      gables: [],
      lintel: 'brick:#8f4a38',
      bay: { ...whiteBay, wide: 2.7, lights: 3, apron: 'board:#a9bccb', base: 'brick:#a4593f' },
      upperWindows: [[0.16, 1.05, 2]],
      heads: [2.4, 5.25],
      tall: [1.65, 1.5],
      dormers: attic(0.6, 1.5),
      porch: 'hood',
      hood: '#efece2',
      doorHead: 'render:#efece2',
      stack: 'far',
      pots: 6,
      gardenWall: brick,
      homes: [
        [
          'w134692245',
          'L',
          {
            edge: 1,
            paint: '#2f5fb0',
            pipe: '#2f5fb0',
            rear: false,
            add: [
              { at: [0, 3.6, 9.1, 12.6], wing: { eaves: 5.6, ridge: 6.6, roof: 'hip' } },
              { at: [0, 3.6, 12.6, 16.8], wing: [2.9, 3.5, 'lean'] },
            ],
          },
        ],
        [
          'w430553226',
          'R',
          {
            edge: 1,
            paint: '#2b3a34',
            rear: false,
            add: [{ at: [3.4, 7, 9.1, 16.8], wing: { eaves: 5.6, ridge: 6.6, roof: 'hip' } }],
          },
        ],
        [
          'w134692259',
          'L',
          {
            edge: 1,
            paint: '#8d2f35',
            bay: { apron: 'board:#b87866' },
            rear: false,
            add: [{ at: [0, 3.8, 9.1, 17.2], wing: { eaves: 5.6, ridge: 6.6, roof: 'hip' } }],
          },
        ],
        [
          'w430553264',
          'R',
          {
            edge: 3,
            paint: '#33356b',
            bay: { apron: 'board:#b87866' },
            rear: false,
            add: [
              { at: [3.4, 7.1, 9.1, 12.7], wing: { eaves: 5.6, ridge: 6.6, roof: 'hip' } },
              { at: [1.2, 7.6, 12.7, 19.8], wing: 3.1 },
            ],
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
