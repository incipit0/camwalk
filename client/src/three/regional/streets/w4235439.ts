import type { BlockOptions } from '../homeBlocks'
import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// The court behind Devonshire Road, Ravensworth Gardens. Geograph records
// the neo-Victorian development on the former yard in 1999 and the red-brick
// entrances in 2023. Match the completed corner on Tenison Road (w143731105).
// https://www.geograph.org.uk/photo/2355675
// https://www.geograph.org.uk/photo/7906810 (29 July 2023)
// EA regional height ranges and the mapped walks set the roof steps and
// covered ways. Door sides, colours, railings and court windows are estimates.
// The exits of the narrower passages move slightly to clear the brick piers.
const red = 'brick:#bd7050',
  slate = 'slate:#585c62',
  stone = 'render:#ded3b8'
const houses = {
  thrift: true,
  floors: 3,
  eaves: 7.95,
  ridge: 9.95,
  wall: red,
  sides: red,
  cover: slate,
  lintel: stone,
  glazing: 'bars',
  frame: '#f0eee6',
  sill: '#ded3b8',
  trim: '#efe9dd',
  overhang: 0.17,
  heads: [2.22, 4.83],
  tall: [1.32, 1.27],
  lower: [[0.69, 1.38, 2]],
  upperWindows: [
    [0.24, 0.88, 2],
    [0.7, 1.03, 2],
  ],
  band: stone,
  bandAt: [2.72, 5.25],
  bandHigh: 0.11,
  stack: 'none',
  loft: [],
  drive: 'none',
  gardenWall: red,
  paving: 'block',
  divider: 'rail',
} satisfies HomeChange
const flats = {
  wall: red,
  cover: slate,
  lintel: stone,
  sill: '#ded3b8',
  glazing: 'bars',
  frame: '#f0eee6',
  bands: [
    [3.05, 0.16, stone],
    [6, 0.16, stone],
  ],
  gablePosts: false,
  canopy: 'hood',
  arch: false,
  door: '#3d425b',
  sizes: { W: [1.64, 1.46, 2], w: [1, 1.48, 2] },
} satisfies BlockOptions

export default {
  homes: [
    // West return onto the park path, interrupted by a full-height link
    // with an open ground floor (w893732795 below).
    // Carry the paving on both paths over the 28 cm grass strip left
    // behind the mapped footway. The gates and arch stay where they are.
    {
      ...houses,
      type: 'townHouse',
      road: 'w1518058728',
      crossing: 0.77,
      edge: 2,
      depth: 7.74,
      garden: 'rail',
      porch: 'hood',
      homes: [
        ['w884948924', 'L', { paint: '#233749' }],
        ['w884948925', 'R', { paint: '#71363a' }],
        // A shallow turn before the arch puts the ridge just off centre.
        ['w134670097', 'L', { edge: [2, 3], ridgeAt: 3.91, paint: '#314d40', garden: 'beds' }],
      ],
    },
    // Opposite pair between the two tall gables. Follow the two floors and
    // roof rooms in OSM, keeping the dormers inside the EA height range.
    {
      ...houses,
      type: 'townHouse',
      road: 'w4235440',
      crossing: 0.77,
      edge: 0,
      depth: 8.65,
      floors: 2,
      eaves: 6.73,
      heads: [2.46, 5.45],
      tall: [1.47, 1.46],
      bandAt: [3.04],
      dormers: [{ at: 0.5, wide: 1.6, lights: 2, roof: 'gable', wall: 'board:#edece4' }],
      ridge: 9.75,
      porch: 'hood',
      garden: 'privet',
      divider: 'hedge',
      homes: [
        ['w134670098', 'R', { paint: '#784239' }],
        ['w884948923', 'L', { paint: '#344b59' }],
      ],
    },
    // The six doors on the short north arm are almost on the kerb line.
    // No projecting bays, driveways or hedges across the narrow walking strip.
    {
      ...houses,
      type: 'townHouse',
      edge: 3,
      depth: 10.1,
      porch: 'none',
      doorHead: stone,
      garden: 'paved',
      footway: 3.38,
      homes: [
        ['w884948926', 'R', { paint: '#353642' }],
        ['w884948927', 'L', { paint: '#82343e' }],
        ['w884948928', 'R', { paint: '#3c534f' }],
        ['w884948929', 'L', { paint: '#34416b' }],
        ['w884948930', 'R', { paint: '#743237' }],
        // The far end of the forecourt meets the turning flags of
        // w4235438, about 30 cm nearer the axis than the rest of the row.
        ['w134670101', 'L', { paint: '#302f3d', footway: 3.08 }],
      ],
    },
  ],
  blocks: [
    // Upper rooms span the passage from the green (w893732808).
    [
      'w893732795',
      'courtFlats',
      {
        ...flats,
        front: 0,
        eaves: 7.95,
        ridge: 9.95,
        ridges: 'along',
        arch: true,
        bands: [
          [2.72, 0.11, stone],
          [5.25, 0.11, stone],
        ],
        walls: { 0: ['w', 'T'], 1: ['.'], 2: ['w', '.'], 3: ['.'] },
        sizes: { ...flats.sizes, T: [2.14, 2.32, 0] },
      },
    ],
    // West corner. The wall to the garden is skewed. Pass under the east
    // edge of the building from w893732804 towards w893732803.
    [
      'w134668654',
      'courtFlats',
      {
        ...flats,
        front: 5,
        eaves: 8.1,
        ridge: 10.1,
        ridges: 'along',
        bands: [
          [2.72, 0.11, stone],
          [5.25, 0.11, stone],
        ],
        walls: { 0: ['.'], 1: ['.w'], 2: ['.'], 3: ['.'], 4: ['..', 'T.'], 5: ['wWWw', 'wWDw'] },
        widths: { 4: [1.09, 9.05] },
        sizes: { ...flats.sizes, T: [0.77, 2.33, 0] },
      },
    ],
    // Another link at the south end of the green (w893732806).
    [
      'w134668655',
      'courtFlats',
      {
        ...flats,
        front: 9,
        eaves: 9.3,
        ridge: 12.3,
        ridges: 'along',
        walls: { 9: ['w.WW.w', 'w.WD.w'], 0: ['wWw.'], 4: ['.'], 5: ['..', '.T'], 7: ['ww'], 8: ['w.'] },
        widths: { 5: [0.43, 1.37] },
        sizes: { ...flats.sizes, T: [1.02, 2.42, 0] },
        gablets: [[9, 0.48, 4.9, 2.37]],
      },
    ],
    // Taller corner on the turn towards the Carter Bridge link.
    [
      'w134670102',
      'courtFlats',
      {
        ...flats,
        front: 7,
        eaves: 9.5,
        ridge: 12.3,
        ridges: 'along',
        door: '#35534a',
        walls: { 0: ['.Ww', 'wDw'], 3: ['.'], 6: ['.w.'], 7: ['w.WW.w'] },
        gablets: [[7, 0.51, 4.95, 2.35]],
      },
    ],
  ],
} satisfies StreetStudy
