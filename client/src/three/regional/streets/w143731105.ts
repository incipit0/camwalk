import type { BlockOptions } from '../homeBlocks'
import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Tenison Road between Devonshire Road and Station Road: 126 to 158 on the west side and the
// corner houses of Ravensworth Gardens on the east side.
//
// Measured: eaves, ridges, rear wings and the places of the gables, from the Environment Agency
// 1 m height survey flown on 11 December 2019.
//
// Seen in photographs: brick, bays, gables, doors, dormers and garden walls of the west side.
// 126 to 136: https://www.geograph.org.uk/photo/7873387 (July 2023), 3895071 (March 2014) and
// https://capturingcambridge.org/petersfield/tenison-road/132-tenison-road-hurst-house/ (May 2020)
// 138 and 140: https://capturingcambridge.org/petersfield/tenison-road/138-tenison-road/ (May 2020)
// 142 to 150: https://www.geograph.org.uk/photo/4850663 (October 2015) and 5359327 (April 2017)
// 150 to 154 and 156 to 158: the pages of those houses on Capturing Cambridge (May 2020)
// Ravensworth Gardens: https://www.geograph.org.uk/photo/4034240 (May 2014), only the north front.
// The New Town and Glisson Road appraisal of 2012 dates 132 to 136 to 1889.
//
// The lead canopies over the ground floors of 126 to 130 are in places/tenisonSouth.ts.
//
// Estimates: the colours of 142 and 144, everything behind the west side, and the walls of
// Ravensworth Gardens to Tenison Road and Great Northern Road. The map draws those houses 2 m
// closer to the road than the survey.
const brown = 'gault:#8d7e64',
  yellow = 'gault:#c9b27c',
  red = 'brick:#a4573e',
  slate = 'slate:#585c62',
  cream = '#e6dcc4',
  white = '#f0eee6'
const left = { side: 'left', two: 8, wide: 2.9, eaves: 5.3, ridge: 6.6 } as const,
  right = { ...left, side: 'right' } as const

/** A steep brick gable over the bay, with one sash and a red spike. */
const gable = (wall: typeof brown | typeof yellow | 'painted:#b9adb8') =>
  [{ wide: 3.5, top: 8.85, wall, window: [0.85, 1, 1.2, 0.35] }] as HomeChange['gables']
const house = {
  thrift: true,
  eaves: 6,
  ridge: 8.95,
  depth: 7.95,
  roof: 'gable',
  cover: slate,
  crest: '#7d4a3b',
  crested: false,
  finial: '#7d4a3b',
  wall: brown,
  sides: brown,
  quoins: red,
  band: red,
  bandAt: [2.95],
  lintel: red,
  arch: 'gauged',
  dentil: red,
  cogged: 'none',
  porch: 'none',
  doorStyle: 'panel',
  doorLintel: true,
  frame: white,
  heads: [2.5, 5.35],
  tall: [1.75, 1.55],
  upperWindows: [[0.2, 0.8, 1]],
  stack: 'far',
  stackWall: 'gault:#7d6f59',
  pots: 6,
  garden: 'privet',
  gardenWall: 'gault:#b7a37a',
  divider: 'hedge',
  paving: 'flags',
} satisfies HomeChange
/** Glazed from corner to corner, with slates between the floors and on top. */
const slated = {
  shape: 'canted',
  storeys: 2,
  wide: 2.55,
  out: 0.75,
  top: 'hip',
  skirt: true,
  lights: 3,
  paint: white,
  moulded: false,
  apron: 'tile:#565a60',
  base: brown,
} satisfies HomeChange['bay']
/** Two broad lights between stone piers on each floor under a panelled parapet. */
const stone = {
  shape: 'square',
  storeys: 2,
  wide: 2.75,
  out: 0.8,
  top: 'parapet',
  lights: 2,
  pier: 0.2,
  moulded: true,
  paint: cream,
  apron: brown,
  base: brown,
} satisfies HomeChange['bay']

/** Red brick with pale stone courses, white sashes and slates, about 2000. */
const corner = {
  floors: 3,
  eaves: 9.1,
  ridge: 12.2,
  wall: 'brick:#bd7050',
  cover: slate,
  lintel: 'render:#ded3b8',
  sill: '#ded3b8',
  bands: [
    [3.05, 0.16, 'render:#ded3b8'],
    [6, 0.16, 'render:#ded3b8'],
  ],
  glazing: 'bars',
  gablePosts: false,
  canopy: 'hood',
  arch: false,
  door: '#4b3f6b',
  sizes: { W: [1.5, 1.5, 2], w: [1, 1.5, 2] },
} satisfies BlockOptions

export default {
  footway: 1.7,
  homes: [
    // 126 to 136 in one outline, from Tenison Avenue northwards. The last is the tall house with
    // three bays, which keeps the old number 128 for its neighbour.
    {
      ...house,
      type: 'gabledVilla',
      edge: 0,
      depth: 8.4,
      bay: stone,
      gables: gable(yellow),
      homes: [
        [
          'w134700801',
          'RLRRC',
          {
            at: [5.65, 11.3, 17, 21.6],
            each: {
              0: {
                roof: ['half', 'gable'],
                garden: 'paved',
                gables: gable(brown),
                paint: '#33356b',
                outrigger: { ...right, two: 7 },
                walls: { left: { lower: [[0.42, 0.75, 1]], upper: [[0.42, 0.72, 1]] } },
              },
              1: {
                wall: yellow,
                sides: brown,
                bay: { apron: yellow, base: yellow },
                paint: '#33356b',
                outrigger: { ...left, two: 7 },
              },
              2: {
                wall: yellow,
                sides: brown,
                bay: { apron: yellow, base: yellow },
                paint: '#2b3a34',
                outrigger: { ...right, two: 5 },
              },
              3: {
                eaves: 5.35,
                ridge: 7.8,
                quoins: false,
                bay: false,
                gables: [],
                finial: undefined,
                lintel: 'render:#eceae0',
                arch: 'flat',
                band: undefined,
                bandAt: [],
                heads: [2.35, 4.85],
                tall: [1.45, 1.35],
                porch: 'none',
                lower: [[0.66, 1.75, 3]],
                upperWindows: [
                  [0.2, 0.85, 1],
                  [0.66, 1.75, 3],
                ],
                paint: '#26282a',
                outrigger: { ...right, two: 4 },
              },
              4: {
                eaves: 6.9,
                ridge: 11.3,
                depth: 12.2,
                ridgeAt: 8.2,
                rearEaves: 9.2,
                quoins: false,
                bay: false,
                gables: [],
                finial: undefined,
                lintel: 'render:#eceae0',
                arch: 'flat',
                band: undefined,
                bandAt: [],
                heads: [2.75, 6.25],
                tall: [1.85, 2],
                porch: 'none',
                lower: [
                  [0.17, 1.9, 3],
                  [0.83, 1.9, 3],
                ],
                upperWindows: [
                  [0.17, 1.9, 3],
                  [0.5, 1, 1],
                  [0.83, 1.9, 3],
                ],
                dormers: [
                  { at: 0.2, wide: 1.7, lights: 3, high: 0.75, roof: 'hip', wall: 'board:#e9e6dc' },
                  { at: 0.8, wide: 1.7, lights: 3, high: 0.75, roof: 'hip', wall: 'board:#e9e6dc' },
                ],
                stack: 'both',
                pots: 2,
                paint: '#26282a',
                outrigger: false,
              },
            },
          },
        ],
      ],
    },
    // 156 and 158, Balham Lodge and Bedford Lodge.
    {
      ...house,
      type: 'gabledVilla',
      edge: 0,
      depth: 8.6,
      bay: stone,
      homes: [
        ['w134692253', 'R', { gables: gable(brown), paint: '#2b2a30', outrigger: right }],
        [
          'w1247648586',
          'L',
          {
            wall: yellow,
            sides: brown,
            jambs: red,
            gables: gable(yellow),
            bay: { apron: yellow, base: yellow },
            paint: '#2f7a4c',
            outrigger: left,
          },
        ],
      ],
    },
    // 152 and 154 without gables, their stone bays standing up above the eaves.
    {
      ...house,
      type: 'stoneBayVilla',
      edge: 0,
      eaves: 5.9,
      ridge: 8.55,
      porch: 'none',
      keystone: false,
      bay: {
        ...slated,
        top: 'parapet',
        skirt: false,
        lights: 1,
        pier: 0.2,
        moulded: true,
        paint: '#dccfae',
        apron: 'render:#dccfae',
        base: 'render:#dccfae',
      },
      garden: 'wall',
      homes: [
        [
          'w134692227',
          'R',
          {
            coat: 'render:#d9c8b8',
            bay: { paint: '#d9c8b8', apron: 'render:#d9c8b8', base: 'render:#d9c8b8' },
            gardenWall: 'brick:#8f4a38',
            paint: '#a9774a',
            outrigger: right,
          },
        ],
        ['w1247648585', 'L', { wall: yellow, sides: brown, jambs: red, paint: '#e9e7e0', outrigger: left }],
      ],
    },
    // 138 to 150. Doors and bays stand in pairs.
    {
      ...house,
      type: 'gabledVilla',
      edge: 0,
      bay: slated,
      homes: [
        [
          'w1247648584',
          'L',
          {
            wall: yellow,
            gables: gable(yellow),
            jambs: red,
            bay: { base: yellow },
            paint: '#8d2f35',
            outrigger: left,
          },
        ],
        [
          'w1247648583',
          'R',
          {
            wall: yellow,
            gables: gable(yellow),
            jambs: red,
            bay: { base: yellow },
            paint: '#6d9a9a',
            outrigger: right,
          },
        ],
        [
          'w1247648582',
          'L',
          { coat: 'painted:#b9adb8', gables: gable('painted:#b9adb8'), paint: '#26282a', outrigger: left },
        ],
        ['w1247648581', 'R', { gables: gable(brown), paint: '#33356b', outrigger: right }],
        [
          'w1247648580',
          'L',
          {
            wall: yellow,
            gables: gable(yellow),
            jambs: red,
            bay: { base: yellow },
            paint: '#2b3a34',
            outrigger: left,
          },
        ],
        ['w1247648579', 'R', { gables: gable(brown), paint: '#a9c3cf', outrigger: right }],
        [
          'w1247648578',
          'L',
          {
            gables: gable(brown),
            paint: '#a9c3cf',
            outrigger: left,
            walls: {
              right: {
                lower: [
                  [0.58, 0.75, 1],
                  [0.9, 0.6, 1],
                ],
                upper: [[0.58, 0.72, 1]],
              },
            },
          },
        ],
      ],
    },
    // Ravensworth Gardens, three town houses between the corner blocks.
    {
      type: 'townHouse',
      edge: 2,
      thrift: true,
      floors: 3,
      eaves: 7.6,
      ridge: 9.85,
      depth: 10.6,
      wall: 'brick:#bd7050',
      sides: 'brick:#bd7050',
      cover: slate,
      lintel: 'render:#ded3b8',
      frame: white,
      sill: '#ded3b8',
      glazing: 'bars',
      heads: [2.3, 4.85],
      tall: [1.35, 1.35],
      porch: 'hood',
      lower: [[0.68, 1.5, 2]],
      upperWindows: [
        [0.25, 0.85, 1],
        [0.72, 0.85, 1],
      ],
      dormers: [{ at: 0.5, wide: 1.5, lights: 2, roof: 'gable', wall: 'board:#e9e6dc' }],
      garden: 'rail',
      divider: 'rail',
      drive: 'none',
      outrigger: false,
      homes: [
        ['w884948931', 'L', { paint: '#33356b' }],
        ['w884948932', 'R', { paint: '#26282a' }],
        ['w884948933', 'L', { paint: '#8d2f35' }],
      ],
    },
  ],
  blocks: [
    // The two corner blocks of Ravensworth Gardens, with a gable to each street.
    [
      'w134670110',
      'courtFlats',
      {
        ...corner,
        front: 3,
        ridges: 'along',
        ridgeAt: 4.8,
        rearEaves: 8.2,
        gablets: [[3, 0.47, 5.2, 2.7]],
        walls: {
          1: ['.w.w', '.w.w', '.w.w'],
          3: ['w.WW.w', 'w.WW.w', 'w.WD.w'],
          4: ['w.w', 'w.w', 'w.w'],
        },
      },
    ],
    [
      'w134670100',
      'courtFlats',
      {
        ...corner,
        front: 4,
        eaves: 9.1,
        ridge: 12.2,
        ridges: 'across',
        ridgeAt: 4.3,
        gablets: [[5, 0.58, 4.6, 2.6]],
        walls: {
          0: ['w.w.', 'w.w.', 'w.w.'],
          1: ['.w.w', '.w.w', '.w.w'],
          4: ['w.w', 'w.w', 'w.w'],
          5: ['w.w.WW.w', 'w.w.WW.w', 'w.w.DW.w'],
        },
      },
    ],
  ],
} satisfies StreetStudy
