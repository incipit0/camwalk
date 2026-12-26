import type { BlockOptions } from '../homeBlocks'
import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Ravensworth Gardens, from the Tenison Road corner (w143731105) to the play
// garden, then towards the Carter Bridge ramp. John Sutton records the former
// railway site in 1999 and the completed square and western approach on 2 June 2019.
// https://www.geograph.org.uk/photo/2355675
// https://www.geograph.org.uk/photo/6170106 and https://www.geograph.org.uk/photo/6170100
// https://www.geograph.org.uk/photo/7906810 (29 July 2023, looking east)
// The City Council's 21 January 2008 report describes the play areas and car
// park beneath the larger green. The use of the little buildings is inferred.
// https://democracy.cambridge.gov.uk/Data/Strategy%20and%20Resources%20Scrutiny%20Committee/20080121/Agenda/Agenda%20A.pdf#page=186
// Set the main steps by the regional EA ranges. Edge 1 is a measured eave on
// both lower runs. The dormers, entrance sides, garden finishes and the backs
// towards Great Northern Road are estimates.
const red = 'brick:#bd7050',
  slate = 'slate:#585c62',
  cream = 'render:#ded3b8'
const houses = {
  thrift: true,
  edge: 1,
  depth: 10.44,
  wall: red,
  sides: red,
  cover: slate,
  lintel: cream,
  sill: '#ded3b8',
  frame: '#f0eee6',
  heads: [2.42, 5.21],
  tall: [1.47, 1.46],
  glazing: 'bars',
  band: cream,
  bandAt: [2.96],
  bandHigh: 0.14,
  overhang: 0.2,
  dentil: 'brick:#a45f46',
  porch: 'hood',
  lower: [[0.68, 1.42, 2]],
  upperWindows: [
    [0.24, 0.9, 2],
    [0.69, 1.06, 2],
  ],
  garden: 'rail',
  gardenWall: red,
  divider: 'hedge',
  drive: 'none',
  paving: 'block',
  loft: [],
  stack: 'none',
} satisfies HomeChange
const lower = {
  ...houses,
  eaves: 6.37,
  ridge: 10.22,
  floors: 2,
  dormers: [{ at: 0.48, wide: 1.64, lights: 2, high: 1.23, roof: 'gable', wall: 'board:#edece4' }],
} satisfies HomeChange
const flats = {
  wall: red,
  cover: slate,
  lintel: cream,
  sill: '#ded3b8',
  glazing: 'bars',
  frame: '#f0eee6',
  bands: [
    [3.05, 0.16, cream],
    [6, 0.16, cream],
  ],
  gablePosts: false,
  canopy: 'hood',
  arch: false,
  door: '#263c3f',
  sizes: { W: [1.66, 1.5, 2], w: [1, 1.48, 2] },
} satisfies BlockOptions

export default {
  posts: [
    [0, -1, 45, 'lamp'],
    [4, -1, 5.2, 'lamp'],
  ],
  homes: [
    // Fifteen houses in one line, ordered left to right from the street.
    // Leave the green and the parallel footway clear of drives.
    {
      ...lower,
      type: 'townHouse',
      homes: [
        ['w884948934', 'L', { paint: '#243d5a', plot: 1.03, garden: 'beds' }],
        ['w884948935', 'R', { paint: '#7c323c' }],
        ['w884948936', 'L', { paint: '#343535', garden: 'beds' }],
        ['w884948937', 'R', { paint: '#493b62' }],
        ['w884948938', 'L', { paint: '#3b534b' }],
      ],
    },
    // The high centre stands roughly two metres above the dormer rows.
    {
      ...houses,
      type: 'townHouse',
      floors: 3,
      eaves: 9.42,
      ridge: 12.28,
      heads: [2.47, 5.53],
      tall: [1.58, 1.53],
      bandAt: [3.05, 6.14],
      homes: [
        ['w884948939', 'R', { paint: '#61313b' }],
        ['w884948940', 'L', { paint: '#2d3854', garden: 'beds' }],
        ['w884948941', 'R', { paint: '#29322e', garden: 'beds' }],
        // Keep the two rails at the change of height within their own plots.
        [
          'w884948942',
          'L',
          { paint: '#413f64', garden: 'open', fences: [['rail', [1.79, -0.84], [5.13, -0.87], 0.92]] },
        ],
      ],
    },
    {
      ...lower,
      type: 'townHouse',
      homes: [
        [
          'w884948943',
          'R',
          { paint: '#2a4a41', garden: 'open', fences: [['rail', [0.05, -0.87], [3.4, -0.9], 0.92]] },
        ],
        ['w884948944', 'L', { paint: '#2a385a' }],
        ['w884948945', 'R', { paint: '#6d353b', garden: 'beds' }],
        ['w884948946', 'L', { paint: '#323534' }],
        ['w884948947', 'R', { paint: '#344464' }],
        [
          'w134670108',
          'L',
          {
            paint: '#364935',
            floors: 3,
            eaves: 8,
            ridge: 11,
            dormers: [],
            heads: [2.23, 4.82],
            tall: [1.34, 1.32],
            bandAt: [2.69, 5.28],
          },
        ],
      ],
    },
    // This terrace faces the road with the rising cycle bridge behind it.
    {
      ...lower,
      type: 'townHouse',
      edge: 3,
      depth: 8.88,
      eaves: 7.25,
      ridge: 10.02,
      garden: 'privet',
      heads: [2.58, 5.58],
      lower: [[0.7, 1.14, 2]],
      upperWindows: [
        [0.27, 0.82, 2],
        [0.72, 0.9, 2],
      ],
      dormers: [{ at: 0.5, wide: 1.44, lights: 2, high: 1.03, roof: 'gable', wall: 'board:#efede3' }],
      homes: [
        ['w134683203', 'R', { paint: '#6b3742' }],
        ['w884948913', 'L', { paint: '#27374b' }],
        ['w884948912', 'R', { paint: '#3b534c', garden: 'rail' }],
        ['w884948911', 'L', { paint: '#433354', garden: 'rail', crossing: 4.55 }],
      ],
    },
    // Five narrow fronts look onto the path at the west side of the terrace.
    // A 1.10 m offset lets the paving meet the 82 cm half-width of the
    // mapped path. At its southern end only the door is still opposite
    // the path, so finish that approach with a short strip of flags.
    {
      ...lower,
      type: 'townHouse',
      road: 'w884948914',
      footway: 1.1,
      edge: 2,
      depth: 9.13,
      eaves: 6.48,
      ridge: 9.95,
      garden: 'paved',
      porch: 'none',
      doorHead: cream,
      lower: [[0.69, 1.15, 2]],
      upperWindows: [
        [0.23, 0.8, 2],
        [0.72, 0.94, 2],
      ],
      homes: [
        ['w884948916', 'L', { paint: '#3d405d', eaves: 6.56, ridge: 9.1 }],
        ['w884948917', 'R', { paint: '#3b4c48' }],
        ['w884948918', 'L', { paint: '#753540' }],
        ['w884948919', 'R', { paint: '#30465b' }],
        [
          'w134683202',
          'L',
          {
            paint: '#32383a',
            garden: 'open',
            paving: 'flags',
            plot: 0.52,
            walls: {
              right: {
                lower: [[0.7, 0.8, 2]],
                upper: [
                  [0.3, 1, 2],
                  [0.69, 1, 2],
                ],
              },
            },
          },
        ],
      ],
    },
  ],
  blocks: [
    // The square returns on a deeper gabled end above the park.
    [
      'w134670096',
      'courtFlats',
      {
        ...flats,
        front: 5,
        eaves: 9.78,
        ridge: 12.3,
        ridges: 'along',
        walls: { 5: ['w.WW.w', 'w.DW.w'], 4: ['w.Ww'], 6: ['w.w'], 1: ['.w.'] },
        gablets: [[5, 0.49, 5.4, 2.15]],
      },
    ],
    [
      'w134670104',
      'courtFlats',
      {
        ...flats,
        front: 0,
        floors: 2,
        eaves: 6.8,
        ridge: 9.4,
        bands: [[3.25, 0.14, cream]],
        walls: { 0: ['wWWw', 'wDWw'], 1: ['.'], 2: ['.'], 3: ['w.w'] },
        dormers: [5.8, 1.08, 1.08],
      },
    ],
    [
      'w134683201',
      'courtFlats',
      {
        ...flats,
        front: 6,
        eaves: 9.2,
        ridge: 11.7,
        ridges: 'along',
        door: '#624252',
        walls: { 6: ['w.WW.w', 'w.DW.w'], 7: ['WwW'], 5: ['ww.w'], 2: ['.'] },
        gablets: [[6, 0.51, 4.64, 2.2]],
      },
    ],
    // Narrow gable and store in front of the park terrace.
    [
      'w884948915',
      'store',
      {
        front: 2,
        wall: red,
        cover: slate,
        roof: 'gable',
        floors: 2,
        eaves: 5.04,
        ridge: 8,
        lintel: cream,
        door: '#3b464c',
        walls: { 1: ['w.w', 's.s'], 2: ['w', 'L'], 3: ['.'], 0: ['n', '.'] },
      },
    ],
    // Opening opposite the west end of the long row, directly on the service spur.
    [
      'w905426258',
      'store',
      {
        front: 3,
        wall: 'brick:#b4694e',
        cover: slate,
        roof: 'hip',
        eaves: 4.05,
        ridge: 5.82,
        door: '#42494d',
        garageDoor: '#444d52',
        lintel: cream,
        walls: { 3: ['s.G.s'], 0: ['L'], 2: ['s..s'] },
        widths: { 3: [2.6, 1, 5.2, 1, 2.6] },
        sizes: { G: [4.8, 2.55, 0], s: [1.25, 0.58, 3] },
        head: 3.04,
      },
    ],
    // Pyramidal service building beside the bridge ramp.
    [
      'w861197524',
      'store',
      {
        front: 2,
        wall: 'brick:#9c5c46',
        roof: 'hip',
        eaves: 2.53,
        ridge: 3.79,
        cover: slate,
        door: '#3f4c43',
        walls: { 2: ['L'], 1: ['s'] },
      },
    ],
  ],
} satisfies StreetStudy
