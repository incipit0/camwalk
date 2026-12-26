import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Saxon Road, the two runs west of the bend and the shorter groups opposite.
// Council appraisal, March 2012, pp. 20–21 and 46, distinguishes the tall
// end bay of 17–23 and the paired sashes and datestone of Saxon Terrace.
// https://www.greatercambridgeplanning.org/media/eryhzohw/riverside-and-stourbridge-common-conservation-area-appraisal.pdf
// The 1 April 2015 report also describes the east-side plots and parking.
// https://democracy.cambridge.gov.uk/documents/s28976/141947FUL%20-%20Report.pdf
// EA 1 m regional height survey (2022 composite). Of Saxon Terrace only
// the southernmost plot has a recorded profile. Extend it over the row.
// Handing, brick shades, gates, rear wings and kerbside positions estimated.
// Carry the tiles over the thin grass slivers where the road changes
// direction, retaining the line of the front walls and the shared drive.

const garden = {
  garden: 'wall',
  divider: 'wall',
  paving: 'tiles',
  gardenWall: 'gault:#ae9a75',
  wall: 'gault:#b1a283',
  flatBacks: true,
  stackWall: 'gault:#968463',
} satisfies HomeChange

const beche = {
  ...garden,
  road: 'w3875508',
  edge: 0,
  stackHigh: 1.55,
  panes: [2, 1],
  paving: 'flags',
  gardenWall: 'gault:#a69573',
} satisfies HomeChange

export default {
  parking: [
    [0, 16.8, 1.95, 5],
    [0, 23.1, 1.95, 7],
    [0, 34.5, 1.95, 1],
    [2, 10.6, -1.95, 3],
    [2, 17.5, -1.95, 2],
    [3, 6.2, -1.95, 6],
    [3, 24.8, 1.95, 0],
    [3, 30.7, 1.95, 4],
  ],
  posts: [
    [0, -1, 20.8, 'lamp'],
    [0, 1, 38.3, 'pole'],
    [2, -1, 12.75, 'lamp'],
    [3, 1, 10.7, 'pole'],
    [3, -1, 28.9, 'lamp'],
  ],
  homes: [
    // 23 to 17. The tall bay looks down Saxon Road past the shared drive.
    {
      type: 'lintelRow',
      ...garden,
      edge: 1,
      eaves: 6.22,
      ridge: 8.02,
      depth: 8.29,
      panes: [1, 1],
      heads: [2.59, 5.42],
      tall: [1.72, 1.57],
      dentil: 'gault:#a5916f',
      upperWindows: [
        [0.24, 0.74, 1],
        [0.69, 1.02, 1],
      ],
      outrigger: { two: 3.5, one: 2.4, wide: 2.38 },
      homes: [
        ['w67562904', 'R', { paint: '#34404e', flank: 'wall', garden: 'privet' }],
        ['w67562866', 'L', { paint: '#793127', motif: true, loft: ['light'] }],
        ['w67562927', 'R', { paint: '#30503f', scraper: true }],
        [
          'w67562890',
          'L',
          {
            paint: '#2b3340',
            door: 1.61,
            crossing: 4.61,
            flank: 'wall',
            porch: 'round',
            keystone: true,
            bay: {
              shape: 'canted',
              storeys: 2,
              top: 'flat',
              wide: 2.4,
              out: 0.73,
              lights: 2,
              at: 0.72,
              paint: '#e4dfd1',
              apron: 'render:#dfdbcc',
            },
            lower: [],
            upperWindows: [[0.32, 0.84, 1]],
            walls: {
              left: {
                lower: [[0.67, 0.9, 1]],
                upper: [
                  [0.32, 0.94, 1],
                  [0.72, 0.84, 1],
                ],
                gable: [[0.5, 0.68, 1]],
              },
            },
          },
        ],
      ],
    },
    // Saxon Terrace, 1896. The Dutch gable spans the two central doors.
    // places/saxonTerrace adds its masonry, drip moulds and limestone
    // mullions. Leave the ridge clear at the centre of the composition.
    {
      type: 'lintelRow',
      ...garden,
      edge: 1,
      eaves: 5.69,
      ridge: 8.14,
      depth: 8.35,
      wall: 'gault:#b8a88a',
      band: 'brick:#965946',
      bandAt: [2.98],
      bandHigh: 0.15,
      bandOn: 'front',
      dentil: 'gault:#ac9b7d',
      cogged: 'eaves',
      lintel: 'render:#dddbc9',
      panes: [1, 1],
      lower: [[0.665, 1.98, 2]],
      upperWindows: [
        [0.215, 0.91, 1],
        [0.665, 1.07, 1],
      ],
      heads: [2.5, 5.03],
      tall: [1.65, 1.5],
      stackHigh: 1.5,
      doorStyle: 'long',
      scraper: true,
      rear: [
        [3.66, [4.97, 6.36, 'shed']],
        [8, [2.45, 3.26, 'lean']],
      ],
      homes: [
        [
          'w67562918',
          'R',
          {
            paint: '#344f49',
            flank: 'wall',
            loft: ['box'],
            walls: { right: { lower: [[0.65, 0.91, 1]], upper: [[0.68, 0.8, 1]] } },
          },
        ],
        ['w67562858', 'L', { paint: '#2a3240', roofLights: [0.65] }],
        ['w67562896', 'R', { paint: '#882b2b', garden: 'privet' }],
        ['w67562934', 'L', { paint: '#2c4640', crossing: 4.55 }],
        ['w67562872', 'R', { paint: '#343d4b', crossing: 4.55 }],
        ['w67562912', 'L', { paint: '#5a7585', loft: ['box', 'light'] }],
        ['w67562852', 'R', { paint: '#33353a', doorStyle: 'panel' }],
        [
          'w67562888',
          'L',
          {
            paint: '#753d31',
            flank: 'wall',
            walls: {
              left: {
                upper: [
                  [0.23, 0.85, 1],
                  [0.67, 0.96, 1],
                ],
                gable: [[0.5, 0.66, 1]],
              },
            },
          },
        ],
      ],
    },
    {
      type: 'plainRow',
      ...garden,
      edge: 3,
      eaves: 5.86,
      ridge: 8.06,
      depth: 7.8,
      rear: [4.84, 6.15, 'shed'],
      heads: [2.47, 5.09],
      tall: [1.68, 1.53],
      upperWindows: [
        [0.22, 0.77, 1],
        [0.69, 1, 1],
      ],
      gardenWall: 'brick:#975f4d',
      homes: [
        ['w67562850', 'R', { paint: '#5e786d', garden: 'privet', flank: 'hedge' }],
        ['w67562886', 'L', { paint: '#314253', coat: 'painted:#e5e0d2' }],
        ['w67562924', 'R', { paint: '#733530', loft: ['lights'], crossing: 4.43 }],
      ],
    },
    {
      type: 'bandedRow',
      ...garden,
      edge: 3,
      eaves: 5.73,
      ridge: 8.3,
      depth: 8.08,
      rear: [4.9, 6.25, 'shed'],
      panes: [2, 1],
      lower: [[0.66, 1.24, 1]],
      homes: [
        ['w67562935', 'L', { paint: '#305141', garden: 'privet' }],
        ['w67562899', 'R', { paint: '#5a3840', loft: ['box', 'light'] }],
        ['w67562860', 'L', { paint: '#2f424d', scraper: true }],
      ],
    },
    {
      type: 'plainRow',
      ...garden,
      edge: 3,
      eaves: 5.14,
      ridge: 7.6,
      depth: 7.64,
      rear: [4.4, 5.52, 'shed'],
      wall: 'gault:#a49270',
      panes: [2, 1],
      homes: [
        ['w67562920', 'R', { paint: '#36404c' }],
        ['w67562879', 'L', { paint: '#752622', coat: 'painted:#eae4d4' }],
      ],
    },
    {
      type: 'stoneBayRow',
      ...garden,
      edge: 3,
      eaves: 5.84,
      ridge: 8.34,
      depth: 8.24,
      rear: [
        [3.25, [4.8, 6.2, 'shed']],
        [7, [2.45, 3.22, 'lean']],
      ],
      bay: { at: 0.69, wide: 2.34, out: 0.64, lights: 2 },
      homes: [
        ['w67562854', 'R', { paint: '#28443d', motif: true }],
        ['w67562915', 'L', { paint: '#754136', loft: ['light'] }],
        [
          'w67562876',
          'R',
          {
            paint: '#2e3d50',
            bay: false,
            porch: 'none',
            lower: [[0.65, 1.98, 2]],
            upperWindows: [
              [0.22, 0.93, 1],
              [0.65, 1.17, 1],
            ],
            flank: 'wall',
            garden: 'rail',
          },
        ],
      ],
    },
    // Beche Road east of Saxon. Gault with both brick and carved stone
    // lintels, high stacks and fewer bays towards River Lane. Appraisal p.19.
    // The house at Saxon is the end, retaining a side elevation on Saxon.
    // https://rah.co.uk/property/beche-road/ (read 26 December 2026).
    {
      type: 'plainRow',
      ...beche,
      eaves: 5.66,
      ridge: 7.75,
      depth: 7.8,
      rear: [4.78, 6.06, 'shed'],
      heads: [2.43, 4.98],
      lower: [[0.68, 1.02, 1]],
      upperWindows: [[0.66, 1.04, 1]],
      lintel: 'gault:#bdab87',
      homes: [
        [
          'w67561402',
          'R',
          {
            paint: '#35474f',
            flank: 'wall',
            panes: [1, 1],
            walls: {
              left: {
                lower: [
                  [0.26, 0.82, 1],
                  [0.78, 0.94, 1],
                ],
                upper: [
                  [0.25, 0.86, 1],
                  [0.72, 0.72, 1],
                ],
                gable: [[0.5, 0.58, 1]],
              },
            },
            rear: [
              [2.7, [5.05, 6.15, 'shed']],
              [3, [2.5, 3.26, 'lean']],
            ],
          },
        ],
        ['w67561403', 'L', { paint: '#733530', loft: ['light'] }],
        ['w67561393', 'R', { paint: '#35463b', garden: 'privet' }],
        ['w67561410', 'L', { paint: '#27304c', coat: 'painted:#e7e3d4' }],
        ['w67561400', 'R', { paint: '#596f6b', scraper: true }],
        ['w67561390', 'L', { paint: '#67352d', loft: ['box', 'light'], panes: [1, 1] }],
      ],
    },
    // A wider and higher pair on the same building line.
    {
      type: 'stoneBayRow',
      ...beche,
      eaves: 6.32,
      ridge: 8.43,
      depth: 8.11,
      rear: [4.88, 6.33, 'shed'],
      heads: [2.61, 5.45],
      tall: [1.76, 1.63],
      bay: { wide: 2.35, out: 0.61, at: 0.68, lights: 2, top: 'flat' },
      dentil: 'gault:#ac9a74',
      motif: true,
      panes: [1, 1],
      homes: [
        ['w137126677', 'R', { paint: '#2a3d50', garden: 'rail', doorStyle: 'long' }],
        ['w67561412', 'L', { paint: '#74332b', piers: 'cap', loft: ['light'] }],
      ],
    },
    {
      type: 'lintelRow',
      ...beche,
      eaves: 6.04,
      ridge: 8.13,
      depth: 8.05,
      rear: [5, 6.24, 'shed'],
      wall: 'gault:#b9a78a',
      heads: [2.57, 5.34],
      tall: [1.71, 1.61],
      lower: [[0.68, 1.08, 1]],
      lintel: 'render:#e2dfd0',
      motif: true,
      doorStyle: 'long',
      homes: [
        ['w67561392', 'L', { paint: '#335544', garden: 'privet' }],
        ['w67561409', 'R', { paint: '#38465a', scraper: true }],
        ['w67561398', 'L', { paint: '#80373a', garden: 'rail', flank: 'wall', loft: ['box'] }],
      ],
    },
    // Twelve houses sharing one slate roof. Narrow enough for a single
    // upper sash. The survey misses two plots and crosses several stacks.
    {
      type: 'plainRow',
      ...beche,
      eaves: 5.67,
      ridge: 7.55,
      depth: 7.78,
      rear: [
        [2.63, [4.8, 5.98, 'shed']],
        [4, [2.47, 3.01, 'lean']],
      ],
      heads: [2.39, 4.97],
      tall: [1.57, 1.49],
      arch: 'flat',
      lintel: 'render:#d9d6c8',
      stackWall: 'gault:#8e7e62',
      lower: [[0.68, 1, 1]],
      upperWindows: [[0.62, 1, 1]],
      homes: [
        ['w67561413', 'R', { paint: '#643337', flank: 'wall', garden: 'privet' }],
        ['w67561396', 'L', { paint: '#253f4c', loft: ['light'] }],
        ['w67561406', 'R', { paint: '#284e45', motif: true }],
        ['w67561391', 'L', { paint: '#646963', garden: 'picket', coat: 'painted:#d5dbd4' }],
        ['w67561401', 'R', { paint: '#38434c', panes: [1, 1] }],
        ['w67561411', 'L', { paint: '#84322d', garden: 'rail' }],
        ['w67561394', 'R', { paint: '#233247', loft: ['box', 'light'], scraper: true }],
        ['w67561404', 'L', { paint: '#465b50' }],
        ['w67561388', 'R', { paint: '#593b37', garden: 'privet', panes: [1, 1] }],
        ['w67561397', 'L', { paint: '#2f3e54', coat: 'painted:#eae3d5' }],
        ['w67561408', 'R', { paint: '#7c3532', loft: ['light'] }],
        [
          'w67561407',
          'L',
          {
            paint: '#244d40',
            flank: 'wall',
            walls: { right: { lower: [[0.68, 0.8, 1]], upper: [[0.35, 0.9, 1]], gable: [[0.5, 0.58, 1]] } },
          },
        ],
      ],
    },
    // South side. Lower pair then four higher homes approaching the
    // return. The chamfered former pub stands with the River Lane row.
    {
      type: 'plainRow',
      ...beche,
      edge: 2,
      eaves: 5.59,
      ridge: 7.81,
      depth: 7.9,
      rear: [4.82, 6.1, 'shed'],
      heads: [2.38, 4.96],
      tall: [1.55, 1.46],
      homes: [
        ['w67562906', 'L', { paint: '#2f5144', garden: 'privet', loft: ['light'] }],
        ['w67562840', 'R', { paint: '#3c4f60', lower: [[0.71, 0.89, 1]], upperWindows: [[0.65, 0.91, 1]] }],
      ],
    },
    {
      type: 'lintelRow',
      ...beche,
      edge: 2,
      eaves: 6.25,
      ridge: 8.52,
      depth: 8.28,
      // Each party line turns six degrees here. Copings close the small
      // change in angle over the projecting and receding faces.
      ridgeAt: 4.08,
      upstand: '#96856b',
      rear: [5, 6.4, 'shed'],
      heads: [2.54, 5.42],
      tall: [1.68, 1.59],
      lower: [[0.67, 1.21, 1]],
      dentil: 'gault:#a6916b',
      cogged: 'eaves',
      motif: true,
      homes: [
        [
          'w67562884',
          'L',
          {
            paint: '#763e35',
            panes: [1, 1],
            porch: 'round',
            keystone: true,
            lower: [],
            bay: {
              shape: 'canted',
              wide: 2.38,
              at: 0.69,
              out: 0.69,
              storeys: 1,
              top: 'parapet',
              lights: 2,
              paint: '#e2ddce',
            },
            piers: 'cap',
          },
        ],
        ['w67562922', 'R', { paint: '#30403b', garden: 'rail', loft: ['lights'] }],
        ['w67562862', 'L', { paint: '#374e68', loft: ['box', 'light'] }],
        [
          'w67562902',
          'R',
          {
            paint: '#76403a',
            garden: 'privet',
            flank: 'wall',
            walls: {
              left: {
                lower: [[0.74, 0.84, 1]],
                upper: [
                  [0.27, 0.8, 1],
                  [0.73, 0.92, 1],
                ],
              },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
