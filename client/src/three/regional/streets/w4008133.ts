import type { BlockOptions } from '../homeBlocks'
import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Capstan Close. Thirteen detached outlines and two separate garages in
// OSM, 16 Dec 2026. Cambridge 2000 records the 1990s houses on 10 Jun 2000
// https://www.cambridge2000.com/cambridge2000/html/0006/P6101216.html
// https://cambridge2000.com/cambridge2000/html/date_built/1990.html
// The city's April 2003 landscape assessment describes the raised houses
// by the river and the island behind the Close
// https://www.greatercambridgeplanning.org/media/le4ejqbw/cd901-cambridge-landscape-character-assessment-2003.pdf
// EA 1 m survey ridges. No fit at w131419804 or either garage. The steep
// roofs on the Cam side take a floor in their slope, so the eaves are set
// below the low roof samples. Hips, entrance sides at the turns, glazing,
// dormer spacing, colours, garden boundaries, lamps and trees estimated.

const red = 'brick:#a15f47'
const dark = 'brick:#754735'
const tiles = 'plain:#674c40'
const ivory = '#efede4'
const close = {
  wall: red,
  band: dark,
  bandAt: [0.38, 2.91],
  cover: tiles,
  lintel: dark,
  sill: '#ded4c1',
  glazing: 'top',
  trim: ivory,
  frame: ivory,
  gutter: '#353035',
  porch: 'gable',
  doorStyle: 'panel',
  drive: 'front',
  garden: 'beds',
  paving: 'block',
  flatBacks: true,
} satisfies HomeChange

// The two returns have wings behind opposite ends of the front range.
// The off-centre door opens towards the inside of each L.
const corner = {
  ...close,
  roof: 'hip',
  ridge: 10,
  door: 6,
  heads: [2.44, 5.56],
  tall: [1.44, 1.52],
  lower: [
    [0.11, 2.01, 3],
    [0.265, 1.27, 2],
    [0.62, 2.21, 3],
    [0.855, 2.42, 3],
  ],
  upperWindows: [
    [0.11, 1.95, 3],
    [0.265, 1.27, 2],
    [0.415, 1.31, 2],
    [0.62, 2.08, 3],
    [0.855, 2.17, 3],
  ],
  dormers: [
    [0.36, 1.2, 2],
    [0.64, 1.2, 2],
  ],
  dormerWall: 'board:#6c584d',
  dormerRoof: 'gable',
} satisfies HomeChange

const detached = {
  ...close,
  edge: 3,
  roof: 'hip',
  door: 4.1,
  heads: [2.4, 5.26],
  tall: [1.4, 1.32],
  lower: [
    [0.154, 2.12, 3],
    [0.585, 1.5, 2],
    [0.839, 1.98, 3],
  ],
  upperWindows: [
    [0.154, 1.84, 3],
    [0.36, 1.23, 2],
    [0.585, 1.5, 2],
    [0.839, 1.81, 3],
  ],
  walls: {
    rear: {
      lower: [
        [0.13, 1.49, 2],
        [0.39, 2.21, 3],
        [0.84, 2.1, 3],
      ],
      door: 0.64,
      upper: [
        [0.15, 1.58, 2],
        [0.4, 1.76, 3],
        [0.64, 1.21, 2],
        [0.85, 1.67, 3],
      ],
    },
  },
} satisfies HomeChange

// The houses on the water turn their broad, tall windows to the south.
// Leave openings in the low rails out to the gardens. At the east end
// the plots meet a shared forecourt beyond the mapped road head.
const cam = {
  ...close,
  edge: 2,
  roof: 'gable',
  eaves: 6.63,
  ridge: 10,
  porch: 'hood',
  door: 4.42,
  heads: [2.62, 5.68],
  tall: [1.65, 1.52],
  plinth: 'brick:#754237',
  bandAt: [0.49, 3.17, 6.02],
  lower: [
    [0.149, 2.14, 3],
    [0.615, 1.58, 2],
    [0.862, 1.73, 3],
  ],
  upperWindows: [
    [0.149, 2.02, 3],
    [0.383, 1.47, 2, 5.68, 2.02],
    [0.615, 1.58, 2],
    [0.862, 1.73, 3],
  ],
  juliet: '#38423f',
  walls: {
    rear: {
      lower: [
        [0.137, 1.94, 3],
        [0.38, 2.04, 3, 2.6, 1.85],
        [0.857, 1.98, 3],
      ],
      door: 0.619,
      upper: [
        [0.137, 1.94, 3],
        [0.38, 2.04, 3],
        [0.619, 2.04, 3],
        [0.857, 1.98, 3],
      ],
    },
    left: { lower: [[0.37, 0.94, 2]], upper: [[0.52, 0.92, 2]], gable: [[0.5, 1.29, 2]] },
    right: { lower: [[0.58, 0.84, 2]], upper: [[0.34, 0.86, 2]], gable: [[0.5, 1.29, 2]] },
  },
  dormers: [
    [0.2, 1.21, 2],
    [0.5, 1.34, 2],
    [0.8, 1.21, 2],
  ],
  dormerRoof: 'gable',
  dormerWall: 'board:#e8e3d9',
  loft: [],
  fences: [
    ['rail', [0.67, 13.8], [3.34, 13.8], 0.97, '#394441'],
    ['rail', [5.45, 13.8], [10.72, 13.8], 0.97, '#394441'],
  ],
} satisfies HomeChange

const garage = {
  wall: red,
  cover: tiles,
  eaves: 2.66,
  ridge: 4.26,
  roof: 'gable',
  ridges: 'across',
  overhang: 0.18,
  trim: ivory,
  gutter: '#3b3835',
  sizes: { G: [2.45, 2.16, 0] },
  garageDoor: '#dcdad4',
} satisfies BlockOptions

export default {
  tarmac: true,
  footway: 1.72,
  posts: [
    [2, 1, 5.6, 'lamp'],
    [3, -1, 6.4, 'lamp'],
    [12, 1, 6.2, 'lamp'],
  ],
  verges: [
    [2, -1, 9.3, 14.4, 6.4],
    [12, -1, 9.6, 14.2, 7.8],
  ],
  homes: [
    {
      type: 'infill',
      ...corner,
      homes: [
        [
          'w131419805',
          'R',
          { edge: 5, depth: 8.04, rear: [6.22, 8.89, 'hip'], eaves: 6.84, paint: '#35464e', garden: 'open' },
        ],
        [
          'w131419815',
          'L',
          {
            edge: 0,
            depth: 7.2,
            rear: [6.6, 9.28, 'hip'],
            eaves: 6.76,
            paint: '#344635',
            // The inside corner falls a metre short of the straight footway.
            crossing: 3.73,
            garden: 'open',
            fences: [['hedge', [8.32, -1.41], [12.44, -1.41], 0.61]],
          },
        ],
      ],
    },
    {
      type: 'infill',
      ...detached,
      eaves: 6.2,
      ridge: 8.9,
      homes: [
        // The kerb turns away from the plots here. Carry the drives
        // increasingly far across the grass to the back of the pavement.
        [
          'w131419800',
          'L',
          { depth: 11.97, eaves: 6.1, ridge: 8.8, paint: '#693732', garden: 'hedge', crossing: 4.8 },
        ],
        [
          'w131419814',
          'R',
          { depth: 12.04, paint: '#2e4b42', paving: 'gravel', wall: 'brick:#a66a52', crossing: 4.45 },
        ],
        ['w131419806', 'L', { depth: 12.24, paint: '#2c3749', garden: 'open', plot: 4.6, crossing: 3.94 }],
        [
          'w131419804',
          'R',
          {
            edge: 0,
            road: 'w731794814',
            depth: 11.09,
            crossing: 2,
            paint: '#6b312a',
            drive: 'none',
            garden: 'open',
            fences: [['hedge', [0.79, -1.06], [5.43, -1.06], 0.67]],
          },
        ],
      ],
    },
    {
      type: 'townHouse',
      ...cam,
      homes: [
        ['w131419812', 'R', { depth: 10.93, ridge: 10.1, paint: '#623128', garden: 'open', plot: 6.25 }],
        ['w131419811', 'L', { depth: 10.65, paint: '#2e403e', plot: 6.35 }],
        [
          'w131419809',
          'R',
          {
            depth: 10.23,
            paint: '#29384f',
            plot: 7.15,
            footway: 8.15,
            // The angled verge widens by another 2.13 m at the near corner.
            crossing: 2.55,
            garden: 'hedge',
            wall: 'brick:#99563f',
          },
        ],
        ['w131419802', 'L', { depth: 10.35, ridge: 9.9, paint: '#653727', paving: 'gravel' }],
        ['w131419810', 'R', { depth: 11.07, eaves: 6.51, paint: '#364b3b', garden: 'open' }],
        [
          'w131419813',
          'L',
          { depth: 11.26, eaves: 6.5, ridge: 10.1, paint: '#2c3940', plot: 4.68, garden: 'open' },
        ],
        [
          'w131419803',
          'L',
          {
            road: 'w731794814',
            plot: 7.75,
            depth: 11.23,
            eaves: 6.84,
            ridge: 10.2,
            paint: '#4f3127',
            garden: 'open',
          },
        ],
      ],
    },
  ],
  blocks: [
    ['w731794596', 'store', { ...garage, front: 0, walls: { 0: ['.s.', 'G.G'] }, widths: { 0: [1, 0.23, 1] } }],
    [
      'w731794595',
      'store',
      { ...garage, front: 1, walls: { 1: ['.s.', 'G.G'] }, widths: { 1: [1, 0.22, 1] }, garageDoor: '#435049' },
    ],
  ],
} satisfies StreetStudy
