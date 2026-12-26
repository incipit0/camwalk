import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Priory Road. Heights follow the EA 1 m regional survey (2022 composite).
// The change from small bayed pairs on the west to predominantly flat
// stock-brick fronts on the east follows the Council appraisal of March 2012.
// https://www.greatercambridgeplanning.org/media/eryhzohw/riverside-and-stourbridge-common-conservation-area-appraisal.pdf#page=24
// The December 2009 planning report places 36 in an east-side triplet
// with slate and two-storey rear rooms, beside a lower return at 34.
// https://democracy.cambridge.gov.uk/Data/East%20Area%20Committee/20091217/Agenda/Item%209.5%20-%2036%20Priory%20Road.pdf
// Parcel numbers, handing, individual finishes, posts, cars and unmeasured
// rear heights estimated. Stop both sides where the next batch takes over.

const west = {
  edge: 1,
  wall: 'gault:#b1a081',
  gardenWall: 'gault:#b09f80',
  stackWall: 'gault:#9d8d6f',
  flatBacks: true,
  paving: 'tiles',
  bay: { at: 0.68, wide: 2.35, out: 0.7, lights: 2 },
  heads: [2.52, 5.18],
  panes: [1, 1],
} satisfies HomeChange

const east = {
  edge: 3,
  garden: 'wall',
  divider: 'wall',
  gardenWall: 'gault:#ac9a78',
  flatBacks: true,
  wall: 'gault:#ae9e82',
  stackWall: 'gault:#9a886c',
  paving: 'flags',
  lower: [[0.67, 1.25, 1]],
  panes: [2, 1],
} satisfies HomeChange

const rear = [
  [3.45, [4.84, 6.19, 'shed']],
  [7, [2.44, 3.24, 'lean']],
] satisfies HomeChange['rear']

export default {
  // A passing space at the lane and a clear run at the Riverside end.
  parking: [
    [3, 11.8, -1.95, 3],
    [3, 18.3, -1.95, 4],
    [3, 25.4, -1.95, 0],
    [4, 13.5, 1.94, 6],
    [4, 20.6, 1.94, 1],
    [4, 34.4, 1.94, 2],
  ],
  posts: [
    [3, 1, 5.1, 'lamp'],
    [3, -1, 30.5, 'pole'],
    [4, 1, 10.5, 'lamp'],
    [4, -1, 31.7, 'pole'],
  ],
  homes: [
    // First two houses have a narrow break in the mapped party line.
    {
      type: 'stoneBayRow',
      ...west,
      eaves: 5.62,
      ridge: 7.98,
      depth: 8.12,
      rear,
      bay: { ...west.bay, roundels: true },
      homes: [
        [
          'w73502691',
          'L',
          {
            paint: '#40505d',
            garden: 'privet',
            crossing: 4.62,
            walls: { right: { upper: [[0.36, 0.79, 1]], lower: [[0.72, 0.75, 1]] } },
          },
        ],
        ['w73502695', 'R', { paint: '#742d2d', loft: ['light'], stretch: [0, 0.36] }],
      ],
    },
    {
      type: 'redBayRow',
      ...west,
      eaves: 5.62,
      ridge: 8.25,
      depth: 8.12,
      rear,
      homes: [
        ['w73502688', 'L', { paint: '#244440', scraper: true }],
        ['w73502686', 'R', { paint: '#233144', loft: ['box', 'lights'], garden: 'privet' }],
      ],
    },
    {
      type: 'stoneBayRow',
      ...west,
      eaves: 5.77,
      ridge: 8.18,
      depth: 8.1,
      rear,
      homes: [
        ['w73502694', 'L', { paint: '#637774', motif: true }],
        [
          'w73502689',
          'R',
          {
            paint: '#693633',
            scraper: true,
            flank: 'wall',
            walls: {
              left: {
                upper: [
                  [0.3, 0.85, 1],
                  [0.72, 0.69, 1],
                ],
                lower: [[0.7, 0.9, 1]],
              },
            },
          },
        ],
      ],
    },
    // Three red bays under continuous slates south of the service lane.
    {
      type: 'roofedBayRow',
      ...west,
      eaves: 5.88,
      ridge: 8.45,
      depth: 8.52,
      rear,
      hood: 'slate:#626366',
      band: 'brick:#98523f',
      bandAt: [3.02],
      dentil: 'brick:#98523f',
      homes: [
        ['w73502706', 'R', { flank: 'wall', paint: '#213042', garden: 'privet' }],
        ['w73502690', 'L', { paint: '#57706c', loft: ['light'], doorStyle: 'tall' }],
        ['w73502693', 'R', { paint: '#923e36', scraper: true }],
      ],
    },
    {
      type: 'stoneBayRow',
      ...west,
      eaves: 5.87,
      ridge: 8.15,
      depth: 8.05,
      rear: [4.78, 5.92, 'shed'],
      motif: true,
      dentil: 'gault:#ab9772',
      homes: [
        ['w73502687', 'L', { paint: '#2d3f4a', bay: { wide: 2.19, lights: 1 } }],
        ['w73502704', 'R', { paint: '#8c3e37', loft: ['box', 'lights'], piers: 'cap' }],
        ['w73502703', 'L', { paint: '#325952', doorStyle: 'long', garden: 'rail' }],
        ['w73502698', 'R', { paint: '#26323e', bay: { roundels: true }, garden: 'privet' }],
        ['w73502696', 'L', { paint: '#605550', loft: ['box'], coat: 'painted:#e1d8c4' }],
      ],
    },
    // Short pairs and triplets opposite. The narrower eastern gardens
    // have simpler paths and the door fanlights sit below flat lintels.
    {
      type: 'lintelRow',
      ...east,
      eaves: 5.56,
      ridge: 7.78,
      depth: 8.15,
      rear,
      heads: [2.45, 4.96],
      dentil: 'gault:#a08b68',
      homes: [
        ['w73497006', 'R', { paint: '#753837', flank: 'wall', garden: 'privet' }],
        ['w73496979', 'L', { paint: '#314438', loft: ['light'] }],
      ],
    },
    {
      type: 'lintelRow',
      ...east,
      eaves: 5.72,
      ridge: 8.18,
      depth: 8.24,
      rear,
      arch: 'gauged',
      lintel: 'gault:#bfa880',
      stackHigh: 1.52,
      homes: [
        ['w73496998', 'R', { paint: '#435c6a', plaque: [0.48, 4.24, 0.51, 0.38] }],
        [
          'w73497000',
          'L',
          {
            paint: '#722e2b',
            scraper: true,
            rear: [
              [3.7, [5.16, 6.5, 'shed']],
              [7, 2.64],
            ],
          },
        ],
        [
          'w73496989',
          'R',
          {
            paint: '#293b3a',
            rear: [
              [3.8, [3.65, 5.38, 'lean']],
              [7, [2.5, 3.08, 'lean']],
            ],
          },
        ],
      ],
    },
    {
      type: 'plainRow',
      ...east,
      eaves: 5.94,
      ridge: 8.04,
      depth: 8.31,
      rear,
      heads: [2.46, 5.21],
      tall: [1.68, 1.53],
      lower: [[0.68, 1.08, 1]],
      upperWindows: [[0.68, 1.04, 1]],
      arch: 'flat',
      lintel: 'render:#ddd9ca',
      homes: [
        ['w73497009', 'L', { paint: '#364f45', panes: [1, 1] }],
        ['w73496983', 'R', { paint: '#262d36', coat: 'painted:#dfdfd1', loft: ['box'] }],
        ['w73496994', 'L', { paint: '#882e34' }],
      ],
    },
    {
      type: 'lintelRow',
      ...east,
      eaves: 5.98,
      ridge: 8.35,
      depth: 8.4,
      rear,
      heads: [2.5, 5.31],
      tall: [1.72, 1.57],
      motif: true,
      band: 'gault:#a18d6a',
      bandAt: [2.97],
      bandHigh: 0.14,
      dentil: 'gault:#a79271',
      cogged: 'eaves',
      homes: [
        ['w73497008', 'R', { paint: '#283e48', panes: [1, 1] }],
        ['w73496982', 'L', { paint: '#802f27', scraper: true }],
        ['w73496992', 'R', { paint: '#4e6c64', garden: 'rail', loft: ['light'] }],
        ['w73497001', 'L', { paint: '#302e2b', loft: ['box', 'lights'] }],
        ['w73497005', 'R', { paint: '#47607b', panes: [1, 1] }],
        ['w73497012', 'L', { paint: '#744737', doorStyle: 'long' }],
        ['w73497011', 'R', { paint: '#325444', paving: 'tiles' }],
      ],
    },
  ],
} satisfies StreetStudy
