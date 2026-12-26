import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// West of River Lane. Council appraisal, March 2012, p.19, and Capturing
// Cambridge's local directories and photographs (including 2026) for
// the three rows and blank former inn opening on the chamfer.
// https://www.greatercambridgeplanning.org/media/eryhzohw/riverside-and-stourbridge-common-conservation-area-appraisal.pdf#page=23
// https://capturingcambridge.org/projects/barnwell/river-lane/
// https://capturingcambridge.org/barnwell/river-lane/33-47-river-lane/
// EA 1 m regional survey (2022 composite). Keep each row at a common
// ridge height, interpolating across missing plots. Front walls set
// back inside three long mapped outlines to clear the walking line.
// Rear additions, doors, materials, cars, individual windows and the
// change from 6/6 to 2/2 sashes south of Beche Road are estimates.

const west = {
  edge: 1,
  wall: 'gault:#ae9c7c',
  gardenWall: 'gault:#a99775',
  stackWall: 'gault:#9c896b',
  panes: [2, 1],
  flatBacks: true,
  paving: 'flags',
  stackHigh: 1.52,
  lower: [[0.68, 1.07, 1]],
  upperWindows: [[0.65, 1.04, 1]],
} satisfies HomeChange
const south = {
  ...west,
  road: 'w37849665',
  eaves: 6.11,
  ridge: 8.04,
  depth: 8.2,
  garden: 'wall',
  divider: 'wall',
  wall: 'gault:#a59473',
  lintel: 'gault:#bba984',
  heads: [2.54, 5.25],
  tall: [1.69, 1.56],
  band: 'gault:#baaa86',
  bandAt: [2.95],
  bandHigh: 0.17,
  dentil: 'gault:#a7946c',
  stackHigh: 1.59,
  outrigger: { two: 2.9, one: 2.3, wide: 2.18 },
} satisfies HomeChange

export default {
  // A few cars on the west, leaving the bend and both junctions clear.
  parking: [
    [2, 36.6, 1.9, 3],
    [2, 43.2, 1.9, 1],
    [2, 54.5, 1.9, 5],
    [2, 67.6, 1.9, 0],
  ],
  posts: [
    [2, -1, 18.5, 'lamp'],
    [2, 1, 33.5, 'pole'],
    [2, -1, 54.2, 'lamp'],
    [2, 1, 76.5, 'pole'],
  ],
  homes: [
    // Lower detached house opposite The Mallards.
    {
      type: 'infill',
      edge: 3,
      setBack: 1.34,
      depth: 7.95,
      eaves: 4.31,
      ridge: 6.44,
      heads: [2.14, 4.02],
      tall: [1.23, 1.17],
      porch: 'recess',
      wall: 'gault:#baa17d',
      lintel: 'brick:#895840',
      trim: '#4a4541',
      glazing: 'plain',
      frame: '#464749',
      cover: 'slate:#5a5c60',
      lower: [
        [0.21, 2.05, 3],
        [0.79, 2.11, 3],
      ],
      upperWindows: [
        [0.23, 1.76, 2],
        [0.52, 0.86, 1],
        [0.79, 1.7, 2],
      ],
      garden: 'paved',
      drive: 'none',
      paving: 'flags',
      homes: [['w67560332', 'C', { paint: '#385358' }]],
    },
    // Irene Cottages, the triplet north of Brighton Terrace.
    {
      type: 'lintelRow',
      ...west,
      eaves: 5.42,
      ridge: 7.7,
      depth: 8.26,
      setBack: 1.84,
      wall: 'gault:#b19e7e',
      heads: [2.36, 4.81],
      tall: [1.55, 1.45],
      upperWindows: [
        [0.22, 0.72, 1],
        [0.68, 1.01, 1],
      ],
      lintel: 'render:#d9d8ce',
      doorStyle: 'long',
      outrigger: { two: 3.2, one: 1.78, wide: 2.37, eaves: 4.72, ridge: 5.94 },
      homes: [
        [
          'w67560339',
          'R',
          {
            paint: '#4f5c64',
            loft: ['light'],
            walls: { right: { upper: [[0.4, 0.77, 1]], lower: [[0.37, 0.72, 1]] } },
          },
        ],
        ['w67560345', 'L', { paint: '#273845', scraper: true }],
        ['w67560335', 'R', { paint: '#853f35', panes: [1, 1], loft: ['box', 'light'] }],
      ],
    },
    // Ten shallow-pitched houses. The pavement widens into short gardens
    // as the line pulls back from the street towards Beche Road.
    {
      type: 'plainRow',
      ...west,
      eaves: 5.51,
      ridge: 7.35,
      depth: 7.85,
      setBack: 0.74,
      garden: 'wall',
      divider: 'wall',
      heads: [2.39, 4.91],
      tall: [1.6, 1.46],
      arch: 'gauged',
      lintel: 'gault:#bda884',
      dentil: 'gault:#a7916d',
      outrigger: { two: 2.71, one: 1.92, wide: 2.14, eaves: 4.77, ridge: 5.92 },
      homes: [
        [
          'w67560336',
          'R',
          {
            paint: '#2a433f',
            garden: 'paved',
            walls: { right: { upper: [[0.27, 0.83, 1]], lower: [[0.69, 0.82, 1]] } },
          },
        ],
        ['w67560342', 'L', { paint: '#23364a', garden: 'paved', loft: ['light'] }],
        ['w67560333', 'R', { paint: '#79372f', garden: 'paved' }],
        ['w67560338', 'L', { paint: '#486965', panes: [1, 1], garden: 'rail' }],
        ['w67560344', 'R', { paint: '#4b3f38', scraper: true }],
        ['w67560334', 'L', { paint: '#843538', coat: 'painted:#e7e3d9', loft: ['light'] }],
        ['w67560340', 'R', { paint: '#324453', garden: 'privet' }],
        ['w67560331', 'L', { paint: '#38514b', panes: [1, 1] }],
        ['w67560337', 'R', { paint: '#5e7d88', loft: ['box', 'light'] }],
        [
          'w67560343',
          'L',
          {
            paint: '#76342c',
            plaque: [0.23, 4.08, 0.83, 0.37],
            flank: 'wall',
            garden: 'rail',
            walls: { left: { upper: [[0.58, 0.82, 1]], lower: [[0.26, 0.88, 1]], gable: [[0.5, 0.53, 1]] } },
          },
        ],
      ],
    },
    // 92 Beche Road, entered from Beche. Keep the mapped splay intact.
    // The raised panel and bricked-up entrance are drawn in places/riverLane.
    {
      type: 'lintelRow',
      ...south,
      road: 'w3875508',
      edge: 3,
      depth: 7.82,
      outrigger: false,
      panes: [3, 2],
      garden: 'wall',
      lower: [
        [0.49, 1.16, 1],
        [0.82, 1.14, 1],
      ],
      upperWindows: [
        [0.17, 0.96, 1],
        [0.49, 1.13, 1],
        [0.82, 1.14, 1],
      ],
      walls: {
        left: {
          lower: [
            [0.24, 1.18, 1],
            [0.72, 1.18, 1],
          ],
          upper: [
            [0.24, 1.11, 1],
            [0.72, 1.11, 1],
          ],
        },
      },
      homes: [['w137126679', 'R', { paint: '#324847', doorStyle: 'long' }]],
    },
    // The 1962 directory lists eight houses in the long remaining outline.
    {
      type: 'plainRow',
      ...south,
      panes: [3, 2],
      lower: [[0.69, 0.94, 1]],
      upperWindows: [[0.64, 0.96, 1]],
      homes: [
        [
          'w137126678',
          'LRLRLRLR',
          {
            each: [
              { paint: '#324251', panes: [2, 1], flank: 'wall' },
              { paint: '#754037', panes: [2, 1] },
              { paint: '#516359', panes: [2, 1], loft: ['light'] },
              { paint: '#273442', panes: [2, 1], garden: 'rail' },
              { paint: '#343739', scraper: true },
              { paint: '#783830', garden: 'privet' },
              { paint: '#394c53', panes: [1, 1] },
              { paint: '#496050', loft: ['light'] },
            ],
          },
        ],
      ],
    },
    // The Cambridge Housing Society estate opposite. The 1994 agreement
    // predates the River Lane, Stevenson Court and Rowlinson Way development.
    // CHS grounds plan (2018 OS base) records grass and shrub maintenance.
    // https://planindex.co.uk/planning-applications/cambridge/26-01806-s106a
    // https://www.chsgroup.org.uk/wp-content/uploads/84.-River-Lane.pdf
    // Six doorways and small porches here, estimated from the 33 m frontage.
    {
      type: 'buffHouse',
      edge: 3,
      depth: 9.09,
      eaves: 5.89,
      ridge: 7.26,
      garden: 'beds',
      drive: 'none',
      divider: 'beds',
      paving: 'block',
      bins: false,
      wall: 'gault:#c5aa84',
      cover: 'concrete:#754f43',
      band: 'brick:#985c44',
      bandAt: [2.78],
      bandHigh: 0.15,
      lintel: 'brick:#985c44',
      frame: '#e0dacf',
      trim: '#4b403a',
      porch: 'gable',
      heads: [2.24, 5.07],
      tall: [1.35, 1.27],
      homes: [
        [
          'w118943788',
          'RLRLRL',
          {
            each: [
              { paint: '#35454f', walls: { left: { upper: [[0.31, 0.91, 1]], lower: [[0.25, 0.85, 1]] } } },
              { paint: '#733f36' },
              { paint: '#3c5a4f' },
              { paint: '#374450' },
              { paint: '#56413b' },
              { paint: '#304650', walls: { right: { upper: [[0.72, 0.88, 1]], lower: [[0.72, 0.85, 1]] } } },
            ],
          },
        ],
      ],
    },
  ],
  // River Lane Centre on the corner footpath. The 5 December 2024 polling
  // review identifies the community room. An office conversion application
  // in 2026 leaves current occupancy uncertain. Keep the common entrance
  // and no tenant sign. Fenestration, door position and canopy estimated.
  // https://democracy.cambridge.gov.uk/documents/s67426/Appendix%20D%20-%20Current%20Polling%20Stations.pdf
  // https://planindex.co.uk/planning-applications/cambridge/26-02430-ful
  blocks: [
    [
      'w118943802',
      'courtFlats',
      {
        front: 5,
        floors: 2,
        eaves: 5.6,
        ridge: 6.94,
        roof: 'gable',
        ridges: 'along',
        wall: 'gault:#c2a57f',
        cover: 'concrete:#775349',
        bands: [[2.74, 0.15, 'brick:#975a44']],
        lintel: 'brick:#915740',
        sill: '#ccc7bc',
        trim: '#57453a',
        gutter: '#3a3530',
        frame: '#e5dfd4',
        door: '#365759',
        canopy: 'hood',
        glazing: 'top',
        walls: {
          5: ['WwwwwW', 'WFDFWW'],
          0: ['n.w', 'w.W'],
          1: ['w', 'L'],
          2: ['.'],
          3: ['wwnWw', 'Wwsww'],
          4: ['w..', 'n..'],
        },
      },
    ],
  ],
} satisfies StreetStudy
