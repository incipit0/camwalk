import type { BlockOptions } from '../homeBlocks'
import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Eddington Avenue at Milne Avenue. Nine detached houses with shallow
// plots front the cycle path. The two apartment sites have a fourth
// storey high above the avenue and tall windows between buff brick piers.
// Hill, Athena 2017 masterplan and drawings, pp 10–13, and apartment guide.
// https://assets.savills.com/properties/GBCARDCAD190224/CAD190224_CAD19000382.PDF#page=7
// https://www.readkong.com/page/the-avenue-apartments-1924295
// EA 2022 flat tops 9.5–9.7 m and shallow slopes to 10.2–10.4 m. Apartment
// setbacks, the window and balcony layouts and entrance sides are estimates.
// The far eastern corner has no confirmed current use. Leave it unlabelled.
const villa: HomeChange = {
  edge: 0,
  depth: 6.89,
  eaves: 9.28,
  ridge: 9.28,
  parapet: 0.4,
  wall: 'brick:#b6a184',
  upper: 'brick:#d1c2a6',
  split: 3.12,
  frame: '#4b433a',
  paint: '#635243',
  trim: '#746656',
  heads: [2.62, 5.86],
  tall: [2.46, 2.2],
  doorStyle: 'tall',
  door: 2.15,
  lower: [
    [0.48, 2.48, 2],
    [0.799, 2.86, 2],
  ],
  upperWindows: [
    [0.173, 2.13, 2],
    [0.491, 2.63, 2],
    [0.806, 2.29, 2],
  ],
  patches: [
    [0.216, 2.31, 0, 3.08, 'zinc:#685445'],
    [0.491, 2.89, 3.28, 9.04, 'zinc:#a3947e'],
  ],
  juliet: 'bars',
  garden: 'beds',
  paving: 'flags',
  flatBacks: true,
  walls: {
    left: { lower: [[0.216, 1.34, 1]], upper: [[0.586, 1.67, 2]] },
    right: { lower: [[0.63, 0.97, 1]], upper: [[0.327, 1.26, 1]] },
    rear: {
      lower: [
        [0.285, 3.49, 3, 2.61, 2.47],
        [0.738, 3.08, 3, 2.61, 2.47],
      ],
      upper: [
        [0.15, 1.74, 2],
        [0.47, 2.56, 2],
        [0.827, 2.02, 2],
      ],
    },
  },
}
const sloped: HomeChange = {
  eaves: 9.38,
  ridge: 10.32,
  mono: 'rear',
  parapet: 0,
  cover: 'zinc:#80796e',
}
const avenue: BlockOptions = {
  front: 0,
  floors: 3,
  eaves: 9.75,
  ridge: 9.75,
  parapet: 0.46,
  ground: 3.43,
  wall: 'brick:#c8b592',
  base: 'brick:#a89477',
  panel: 'zinc:#867967',
  trim: '#766857',
  frame: '#443e38',
  slab: '#c2b096',
  rail: '#584c3e',
  door: '#645544',
  garageDoor: '#5f5449',
  head: 2.66,
  piers: 0.115,
  bands: [
    [3.25, 0.16, 'brick:#cebfa4'],
    [9.46, 0.19, 'brick:#d9c8ac'],
  ],
  sizes: { R: [3.06, 2.37, 3], F: [1.74, 2.31, 2], J: [1.91, 2.32, 2], D: [2.4, 2.61, 2] },
  top: { back: 1.32, high: 3.21, wall: 'zinc:#928574', usual: ['FFJ'] },
}

export default {
  homes: [
    {
      type: 'cubeTown',
      ...villa,
      footway: 10.29,
      homes: [
        ['w906215665', 'R', { loft: ['solar'] }],
        ['w906215664', 'L'],
        ['w906215663', 'R', { loft: ['solar'] }],
        ['w906215662', 'L', sloped],
        ['w906215661', 'R', { paint: '#52443a', loft: ['solar'] }],
      ],
    },
    {
      type: 'cubeTown',
      ...villa,
      ...sloped,
      footway: 9.77,
      wall: 'brick:#a69479',
      upper: 'brick:#cabea6',
      lower: [
        [0.48, 2.28, 2],
        [0.79, 2.89, 2],
      ],
      upperWindows: [
        [0.184, 2.02, 2],
        [0.509, 2.77, 2],
        [0.838, 1.78, 2],
      ],
      patches: [
        [0.213, 2.15, 0, 3.09, 'zinc:#624f40'],
        [0.509, 3.17, 5.91, 6.46, 'board:#8c7a66'],
      ],
      homes: [
        ['w906215684', 'L'],
        ['w906215683', 'R'],
        ['w906215682', 'L'],
      ],
    },
    {
      // The end villa follows the slight turn towards Rudduck Way.
      type: 'cubeTown',
      ...villa,
      edge: [0, 1],
      fill: true,
      depth: 6.78,
      footway: 9.83,
      eaves: 9.08,
      ridge: 9.08,
      wall: 'brick:#ae9778',
      door: 2.25,
      homes: [['w906215681', 'R']],
    },
  ],
  blocks: [
    // L-shaped eastern block. Walton Way mews abut edge 3.
    [
      'w640386492',
      'cityFlats',
      {
        ...avenue,
        mitrePaths: true,
        walls: {
          0: ['RFF', 'FFD'],
          1: ['FPJF', 'FFdF'],
          2: ['JRFJ', 'FFFF'],
          3: ['.'],
          4: ['FPFgFFJ', 'LFGgFLL'],
          5: ['RFFPJFR', 'FFFXFFF'],
        },
        widths: { 0: [1.47, 1, 1.13], 5: [1.38, 1, 1, 1, 1, 1, 1.38] },
      },
    ],
    // The Avenue Apartments. The other mews adjoin the north end of edge 3.
    [
      'w640386493',
      'cityFlats',
      {
        ...avenue,
        mitrePaths: true,
        walls: {
          0: ['RJFFPJR', 'FFFXFFF'],
          1: ['FRJgFRJ', 'FFFDFdF'],
          2: ['FJPFFPF', 'FLGLFFL'],
          3: ['...FJFR', '...FFdF'],
        },
        widths: { 0: [1.43, 1, 1, 1, 1, 1, 1.43], 1: [1, 1.4, 1, 1.18, 1, 1.4, 1] },
      },
    ],
    // Long glazed return at Gildenhowe.
    [
      'w640386507',
      'cityFlats',
      {
        front: 2,
        floors: 3,
        eaves: 9.46,
        ridge: 9.46,
        parapet: 0.44,
        ground: 3.46,
        wall: 'brick:#c9bba3',
        base: 'brick:#a99982',
        panel: 'zinc:#887560',
        frame: '#49423b',
        trim: '#776856',
        head: 2.53,
        piers: 0.08,
        door: '#645141',
        rail: '#635648',
        slab: '#b2a18b',
        walls: {
          0: ['.'],
          1: ['JF', 'XX'],
          2: ['FRJFP', 'XXDXX'],
          3: ['JF', 'XX'],
          4: ['.'],
          5: ['FPFJF', 'FFWFF'],
          6: ['wFP', 'LLF'],
          7: ['JFPgF', 'XXFgF'],
        },
        sizes: { F: [1.84, 2.29, 2], J: [1.88, 2.33, 2], R: [2.96, 2.27, 3] },
      },
    ],
  ],
} satisfies StreetStudy
