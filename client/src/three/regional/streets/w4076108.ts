import type { StreetStudy } from '../streetStudies'

// Lingholme Close around the eastern spur. Two-storey rows give way
// to three-storey flats, on the EA 1 m ranges at 60b48e4c. The three
// short asphalt paths (w885693273–5) locate their shared doors.
// Two-bedroom flats and common gardens documented in a 2025 brochure:
// https://fs-02.apex27.co.uk/data_f3d5/listing_74971_0037_78a531b9.pdf
// EPC age bands chiefly 1967–75: https://checkmypostcode.uk/cb43hw
// Elevations, brick colours, planting, drive widths and number of garage
// bays are estimates. Keep the walkway tight against the eastern flats.
const buff = 'gault:#b89b72'
const tiles = 'concrete:#564e49'
const flats = {
  eaves: 8,
  ridge: 9.1,
  wall: 'brick:#a17156',
  cover: tiles,
  frame: '#eeeae2',
  glazing: 'top',
  trim: '#e0ded4',
  gutter: '#434444',
  canopy: 'none',
  door: '#395358',
  ridges: 'along',
} as const

export default {
  tarmac: true,
  homes: [
    // Both rows face the close. At the northern end the path cuts
    // diagonally across to the wider footway along Warwick Road.
    // The end path crosses the wider verge at the fork of w1443089432.
    {
      type: 'steppedRow',
      crossing: 4.02,
      edge: 2,
      road: 'w4076107',
      depth: 8.3,
      eaves: 5.4,
      ridge: 6.5,
      wall: buff,
      panels: 'board:#dfdbd1',
      cover: tiles,
      porch: 'hood',
      garden: 'open',
      drive: 'none',
      paving: 'flags',
      flatBacks: true,
      homes: [
        ['w162923911', 'L', { paint: '#743c2f', garden: 'beds' }],
        ['w430114050', 'R', { paint: '#474745' }],
        ['w430114082', 'L', { paint: '#34534e', panels: 'board:#6b554a' }],
        ['w430114104', 'R', { crossing: 3.69, paint: '#374550', garden: 'beds' }],
      ],
    },
    {
      type: 'lowSemi',
      edge: 2,
      depth: 7.1,
      eaves: 4.95,
      ridge: 6.4,
      wall: buff,
      panels: 'board:#e2dfd5',
      cover: tiles,
      porch: 'canopy',
      garden: 'beds',
      drive: 'none',
      paving: 'flags',
      plot: 5.7,
      heads: [2.15, 4.52],
      tall: [1.28, 1.12],
      flatBacks: true,
      homes: [
        ['w162923904', 'R', { paint: '#32474e', garden: 'open' }],
        ['w430114128', 'L', { paint: '#693a33', porch: 'glazed' }],
        ['w430114137', 'R', { paint: '#424843', garden: 'open' }],
      ],
    },
  ],
  blocks: [
    [
      'w885693278',
      'councilFlats',
      {
        ...flats,
        front: 2,
        overhang: 0.18,
        paths: false,
        walls: { 2: ['WWsgsWW', 'WWsDsWW'], 0: ['wWWnWWw'], 1: ['.s.'], 3: ['.s.'] },
        widths: { 2: [1.5, 1.25, 0.65, 1, 0.65, 1.25, 1.5] },
      },
    ],
    [
      'w126946556',
      'councilFlats',
      {
        ...flats,
        front: 2,
        eaves: 8.1,
        walls: { 2: ['WWsgsWW', 'WWsDsWW'], 0: ['wWWnWWw'], 1: ['.s.'], 3: ['.s.'] },
        widths: { 2: [1.5, 1.25, 0.65, 1, 0.65, 1.25, 1.5] },
      },
    ],
    [
      'w126946577',
      'councilFlats',
      {
        ...flats,
        front: 1,
        eaves: 7.55,
        ridge: 9.3,
        door: '#675043',
        walls: { 1: ['WwWsgsWwW', 'WwWsDsWwW'], 3: ['wWWnwWWw'], 0: ['.s.'], 2: ['.s.'] },
      },
    ],
    // Service lane w126290057 terminates between two garage rows.
    [
      'w185133381',
      'store',
      { front: 2, wall: buff, garageDoor: '#d6d2c7', walls: { 2: ['GGGGG'] }, cover: 'felt:#5a5856' },
    ],
    [
      'w185133388',
      'store',
      { front: 3, wall: buff, garageDoor: '#697277', walls: { 3: ['GGGGGG'] }, cover: 'felt:#535353' },
    ],
  ],
} satisfies StreetStudy
