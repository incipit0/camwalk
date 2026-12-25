import type { HomeRow } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// The Crescent, off Storey's Way: Nos 19 and 21 to 25, with the houses of
// Storey's Way on either side of it. The terrace of Nos 1 to 17 is in
// ../places/fullerWay.ts.
//
// Measured: eaves, ridges, hips, catslides and hedges, from the Environment Agency
// 1 m height survey flown on 11 December 2019. It lies about 2 m east of the map here.
//
// Seen in photographs:
// Nos 21 to 25, from the front, the court and the garden of one of them. Each
//   is a two-storey house behind a garage, a carport and a low range of bedrooms:
//   https://www.rightmove.co.uk/properties/164259068 (2025, with a floor plan)
// No. 63, T D Atkinson, 1912, Grade II: Wikimedia Commons, 63 Storey's Way, Cambridge.jpg
//   (16 October 2021), and https://capturingcambridge.org/castle/storeys-way/63-storeys-way/
// No. 76, A H Moberly, 1913, Grade II, rooms of Churchill College behind a tall yew hedge:
//   https://www.cambridge2000.com/cambridge2000/html/0003/P3310404.html (March 2000)
//   https://www.geograph.org.uk/photo/5521852 (September 2017)
//
// Estimates: materials and openings of Nos 19, 61 and 71, which no photograph shows. Their
// forms follow the survey and their finishes No. 2 Larmor Drive of the same estate. Backs,
// doors, drives and planting are estimates everywhere.
const red = 'brick:#a06a54',
  stone = '#d8ccb2',
  storeys = 'w4195849'

/** The low rooms and the garage in front of a house, then its carport. */
const courtParts: NonNullable<HomeRow['add']> = [
  {
    at: [0, 4.6, -4.9, 0],
    wing: {
      eaves: 2.75,
      ridge: 3.7,
      roof: 'shed',
      walls: { left: {}, front: {}, right: { door: 0.84, lower: [[0.32, 1.3, 2]] } },
    },
  },
  {
    at: [0, 2.95, -9.7, -4.9],
    wing: { eaves: 2.95, ridge: 3.7, roof: 'shed', walls: { left: {}, front: {}, right: {} } },
  },
  {
    at: [2.95, 6.2, -11.9, -5.6],
    wing: { eaves: 2.45, ridge: 3.8, roof: 'cross', garage: true, paint: '#6a4536' },
  },
  { at: [6.2, 9.7, -11.9, -5.6], wing: { eaves: 2.45, ridge: 3.8, roof: 'cross', open: 2.35, posts: true } },
]
/** Brown brick houses round a court. The low rooms close its north side, the garage its front. */
const courtHouses: HomeRow = {
  type: 'leanPorch',
  edge: 6,
  setBack: 11.9,
  depth: 8,
  fill: true,
  main: [0, 9.2],
  side: false,
  eaves: 5.1,
  ridge: 7.1,
  wall: red,
  cover: 'concrete:#6b5145',
  crest: '#5d463c',
  sill: stone,
  lintel: `render:${stone}`,
  frame: '#4a3329',
  trim: '#4a3329',
  gutter: '#3a2f28',
  porch: 'none',
  doorStyle: 'none',
  paint: '#6d4632',
  lower: [[0.72, 1.7, 2]],
  upperWindows: [
    [0.12, 0.95, 1],
    [0.4, 1.5, 2],
    [0.77, 2.1, 3],
  ],
  walls: {
    left: {},
    right: {},
    rear: {
      lower: [
        [0.2, 1.1, 2],
        [0.72, 2.3, 3, 2.2, 2],
      ],
      upper: [
        [0.2, 0.8, 1],
        [0.38, 0.8, 1],
        [0.75, 1.9, 2],
      ],
    },
  },
  stack: 'far',
  stackWall: red,
  pots: 1,
  flatBacks: true,
  garden: 'open',
  drive: 'full',
  paving: 'block',
  // The main roof ends 0.7 m inside the outline.
  stackIn: 1,
  add: courtParts,
  homes: [
    ['w148315504', 'L', { garden: 'hedge' }],
    ['w148315496', 'L', { paint: '#3f4a42' }],
    ['w148315506', 'L', { garden: 'hedge' }],
    ['w148315499', 'L', { plot: 17 }],
    // The mapped carport of No. 25 reaches over the kerb of Larmor Drive, so it is left out.
    ['w148315503', 'L', { paint: '#3f4a42', garden: 'hedge', add: courtParts.slice(0, 3) }],
  ],
}
/** Finish of the large houses nobody has photographed: red brick with oak frames, as at No. 2 Larmor Drive. */
const oakFrames = {
  wall: red,
  cover: 'plain:#66503f',
  crest: '#5f4a3b',
  frame: '#a97c4c',
  sill: stone,
  lintel: undefined,
  trim: '#4b4038',
  gutter: '#33302d',
  glazing: 'plain',
  paint: '#8a6238',
  doorStyle: 'plank',
  overhang: 0.35,
  stackWall: red,
  flatBacks: true,
  paving: 'gravel',
} satisfies Partial<HomeRow>

export default {
  homes: [
    courtHouses,
    // No. 19. The broad gable faces the corner of Fuller Way.
    {
      type: 'newGabled',
      ...oakFrames,
      edge: 1,
      ridges: 'across',
      eaves: 7.2,
      ridge: 11.2,
      main: [0, 10.8],
      side: { eaves: 5.1, ridge: 7.2, roof: 'gable' },
      upper: 'render:#e6e0d0',
      split: 2.85,
      porch: 'hood',
      loft: [],
      stack: 'far',
      pots: 2,
      heads: [2.3, 5.2],
      lower: [
        [0.5, 1.7, 3],
        [0.8, 1.7, 3],
      ],
      upperWindows: [
        [0.2, 1.5, 3],
        [0.5, 1.2, 2],
        [0.8, 1.5, 3],
      ],
      gableWindows: [[0.5, 1.6, 3]],
      garden: 'hedge',
      // The road bends away from this front.
      plot: 7,
      drive: 'front',
      homes: [['w148315501', 'L']],
    },
    // The double garage between No. 71 and the street.
    {
      type: 'garage',
      ...oakFrames,
      edge: 3,
      ridges: 'across',
      eaves: 2.9,
      ridge: 5.4,
      roof: 'gable',
      doorStyle: 'none',
      lower: [[0.5, 4.4, 0]],
      homes: [['w148315489', 'C']],
    },

    // Storey's Way, from the south. No. 71.
    {
      type: 'newGabled',
      ...oakFrames,
      road: storeys,
      edge: 6,
      eaves: 6,
      ridge: 10.1,
      main: [-7.3, 12],
      front: { eaves: 5.4, ridge: 7.9, roof: 'gable' },
      gables: [{ wide: 3.4, at: 0.53, top: 9.2, window: [1.2, 2] }],
      porch: 'gable',
      loft: [],
      stack: 'far',
      pots: 3,
      lower: [
        [0.45, 1.6, 3],
        [0.8, 1.8, 3],
      ],
      upperWindows: [
        [0.12, 0.9, 2],
        [0.53, 1.6, 3],
        [0.86, 1.5, 3],
      ],
      garden: 'hedge',
      drive: 'front',
      homes: [['w148315497', 'L']],
    },
    // No. 63. Rusticated corners and a middle bay in render, under one pantiled hip.
    {
      type: 'detached',
      road: storeys,
      edge: 10,
      depth: 10.2,
      eaves: 6.1,
      ridge: 10.2,
      rear: 3.2,
      wall: 'gault:#cfa468',
      quoins: 'render:#d3bf97',
      dentil: 'render:#efece2',
      cover: 'pantile:#7d5a45',
      crest: '#7d5a45',
      trim: '#efece2',
      gutter: '#efece2',
      frame: '#f3f1ea',
      sill: '#f3f1ea',
      glazing: 'sash',
      panes: [3, 2],
      tall: [1.85, 1.75],
      heads: [2.75, 5.75],
      bay: false,
      door: 8.3,
      doorStyle: 'panel',
      paint: '#26333d',
      porch: 'hood',
      hood: '#8b959b',
      patches: [[0.464, 2.7, 0, 6, 'render:#d3bf97']],
      lower: [
        [0.09, 0.95, 1],
        [0.2, 0.95, 1],
        [0.31, 0.95, 1],
        [0.61, 0.9, 1],
        [0.76, 0.95, 1],
        [0.9, 0.95, 1],
      ],
      upperWindows: [
        [0.09, 0.95, 1],
        [0.2, 0.95, 1],
        [0.31, 0.95, 1],
        [0.464, 1.9, 3],
        [0.76, 0.95, 1],
        [0.9, 0.95, 1],
      ],
      dormers: [
        { at: 0.29, wide: 1.6, lights: 2, roof: 'hip', wall: 'render:#efece2' },
        { at: 0.76, wide: 1.6, lights: 2, roof: 'hip', wall: 'render:#efece2' },
      ],
      add: [
        { at: [9.7, 17.9, 10.2, 12.1], wing: [6.1, 9.4, 'hip'] },
        { at: [-1.9, 3.7, 13.5, 21.3], wing: [3.3, 6, 'gable'] },
      ],
      stack: 'middle',
      stackWall: 'brick:#8f5239',
      stackHead: 'corbel',
      stackHigh: 1.5,
      pots: 6,
      flatBacks: true,
      garden: 'open',
      drive: 'front',
      paving: 'gravel',
      fences: [
        ['hedge', [-1.5, -12.1], [4.5, -12.1], 2.3],
        ['hedge', [11.5, -12.1], [20.5, -12.1], 2.3],
        ['picket', [18.1, -1], [23, -1], 1.5],
      ],
      homes: [['w155166041', 'L']],
    },
    // No. 61, one floor below a steep roof with a cross gable.
    {
      type: 'newGabled',
      ...oakFrames,
      road: storeys,
      edge: 14,
      fill: true,
      main: [-8.6, 10],
      eaves: 3.9,
      ridge: 7.9,
      frame: '#efece2',
      trim: '#e8e4d8',
      floors: 1,
      porch: 'gable',
      loft: [],
      stack: 'far',
      pots: 2,
      gables: [{ wide: 6.4, at: 0.5, low: 3.9, top: 7.8, wall: 'render:#e6e0d0', window: [1.9, 3, 1.2] }],
      lower: [
        [0.5, 1.8, 3],
        [0.82, 1.2, 2],
      ],
      upperWindows: [],
      garden: 'open',
      drive: 'front',
      fences: [
        ['hedge', [-9, -12.9], [-0.7, -12.9], 2.2],
        ['hedge', [3.2, -12.9], [11.5, -12.9], 2.2],
      ],
      homes: [['w155166047', 'L']],
    },
    // No. 76, brown brick with dark brick strips, under a high tiled hip.
    {
      type: 'detached',
      road: storeys,
      edge: 0,
      depth: 9.2,
      eaves: 5.7,
      ridge: 10.3,
      side: { eaves: 3, ridge: 4.3, roof: 'hip' },
      wall: 'gault:#8f7b5e',
      quoins: 'gault:#6a6259',
      cover: 'plain:#64533f',
      crest: '#5d4d3c',
      trim: '#3d3a35',
      gutter: '#33322f',
      frame: '#f3f1ea',
      sill: '#f3f1ea',
      overhang: 0.45,
      glazing: 'sash',
      panes: [3, 2],
      tall: [1.85, 1.75],
      heads: [2.55, 5.4],
      bay: false,
      door: 6.6,
      doorStyle: 'panel',
      paint: '#2347a0',
      porch: 'hood',
      hood: '#efece2',
      patches: [
        [0.265, 0.55, 0, 5.6, 'gault:#6a6259'],
        [0.768, 0.55, 0, 5.6, 'gault:#6a6259'],
      ],
      lower: [
        [0.095, 1.1, 1],
        [0.19, 1.1, 1],
        [0.467, 1.1, 1],
        [0.588, 1.1, 1],
        [0.7, 1.1, 1],
        [0.839, 1.1, 1],
        [0.923, 1.1, 1],
      ],
      upperWindows: [
        [0.095, 1.1, 1],
        [0.19, 1.1, 1],
        [0.347, 1.1, 1],
        [0.467, 1.1, 1],
        [0.588, 1.1, 1],
        [0.7, 1.1, 1],
        [0.839, 1.1, 1],
        [0.923, 1.1, 1],
      ],
      dormers: [0.262, 0.439, 0.607, 0.767].map((at) => ({
        at,
        wide: 1.4,
        lights: 2,
        roof: 'hip' as const,
        up: 1,
      })),
      stack: 'both',
      stackIn: 5.6,
      stackWall: 'gault:#75614e',
      stackHead: 'corbel',
      stackHigh: 1.7,
      pots: 4,
      flatBacks: true,
      garden: 'open',
      drive: 'none',
      paving: 'flags',
      fences: [
        ['hedge', [-2.4, -8.3], [5.9, -8.3], 2.4],
        ['hedge', [7.3, -8.3], [22.4, -8.3], 2.4],
        ['hedge', [-2.4, -8], [-2.4, 0.4], 2.4],
        ['hedge', [22.4, -8], [22.4, 0.8], 2.4],
      ],
      homes: [['w148247805', 'L']],
    },
  ],
} satisfies StreetStudy
