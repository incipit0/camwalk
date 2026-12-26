import type { HomeChange } from '../homeTypes'
import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Eddington, lots S1 and S2. Jo Cowen's consultation set of 15 Nov 2021,
// sheets 22–30, distinguishes three plans. The 4.8 m gables of B sit beside
// paired flat-roofed rooms. C has the same step, a third floor and a terrace.
// https://eddington-cambridge.co.uk/wp-content/uploads/211115_CG_Present-Made_S1S2_web.pdf
// The 17 Aug 2022 JDCC drawings show the staggered lanes and the taller
// frontage looking down the park. See also 21/04036/REM §§10.57–60 for the
// buff brick, bronze joinery, slate and deliberately blind flank walls.
// https://democracy.cambridge.gov.uk/documents/s60042/Eddington%20S1S2%20drawing%20Pack%201.pdf
// https://democracy.cambridge.gov.uk/documents/s60021/21.04036.REM-EddingtonS1S2-JDCC-Report.pdf
// Footprints from the map. No reliable height fit in the EA 2022 regional
// composite. The allocation of taller houses, sills, openings and planting
// are estimates. The small service building is left unmarked.

const buff = {
  wall: 'brick:#cbb796',
  upper: 'brick:#d5c2a6',
  split: 3.1,
  band: 'brick:#bca688',
  bandAt: [2.69, 2.91],
  bandHigh: 0.19,
  trim: '#685344',
  gutter: '#534b43',
  sill: '#886746',
  frame: '#8c633a',
  paint: '#a2713e',
  doorStyle: 'tall',
  porch: 'recess',
  door: 1.06,
  sideLight: true,
  juliet: '#926c46',
  heads: [2.44, 5.51],
  tall: [1.74, 2.2],
  patches: [[0.22, 1.5, 0.13, 2.55, 'zinc:#a17b55']],
  flatBacks: true,
  drive: 'none',
  paving: 'block',
  garden: 'beds',
  divider: 'picket',
  walls: {
    left: {},
    right: {},
    rear: {
      lower: [[0.5, 3.55, 3, 2.45, 2.33]],
      upper: [
        [0.25, 1.35, 1],
        [0.71, 1.74, 2],
      ],
    },
  },
} satisfies HomeChange

const pitched = {
  ...buff,
  type: 'ownGable',
  eaves: 6.05,
  ridge: 8.62,
  overhang: 0.025,
  cover: 'slate:#474a50',
  crest: '#555358',
  gableWindows: [],
} satisfies HomeChange & { type: 'ownGable' }

// The narrow houses have just two bays, with the Juliet on the wider one.
const narrow = {
  ...pitched,
  depth: 11,
  lower: [[0.68, 2.08, 2]],
  upperWindows: [
    [0.22, 1.17, 1, 5.51, 1.62],
    [0.68, 2.08, 2],
  ],
} satisfies HomeChange & { type: 'ownGable' }

// Keep each indentation of the footprint. The smaller edge beside each
// principal front belongs to a two-storey flat wing on the party line.
const link = {
  eaves: 5.99,
  roof: 'flat',
  cover: 'felt:#79805e',
  wall: 'brick:#c4b293',
  trim: '#8f795d',
  walls: {
    left: {},
    right: {},
    front: { lower: [[0.5, 1.17, 1, 2.44, 1.67]], upper: [[0.5, 1.23, 1, 5.51, 1.75]] },
    rear: { lower: [[0.5, 1.48, 1, 2.44, 2.31]], upper: [[0.5, 1.24, 1]] },
  },
} satisfies HomeChange['side']

const paired = {
  ...pitched,
  depth: 10,
  ridge: 8.5,
  lower: [[0.685, 1.86, 2]],
  upperWindows: [
    [0.226, 1.22, 1],
    [0.685, 1.86, 2],
  ],
  side: link,
} satisfies HomeChange & { type: 'ownGable' }

const roofTerrace = {
  ...buff,
  type: 'cubeTown',
  eaves: 9.12,
  ridge: 9.12,
  parapet: 0.33,
  depth: 10,
  cover: 'felt:#757855',
  overhang: 0.02,
  side: { ...link, eaves: 6.12, cover: 'felt:#998973' },
  lower: [[0.7, 1.7, 2]],
  upperWindows: [
    [0.235, 1.08, 1, 5.53, 1.74],
    [0.7, 1.7, 2],
  ],
  patches: [
    [0.24, 1.48, 0.14, 2.57, 'zinc:#956f46'],
    [0.24, 1.17, 3.18, 5.62, 'zinc:#ac8860'],
    [0.24, 1.17, 6.04, 8.43, 'zinc:#ac8860'],
  ],
} satisfies HomeChange & { type: 'cubeTown' }

const court = {
  wall: 'brick:#d3c1a4',
  base: 'brick:#a69d8c',
  panel: 'zinc:#94714c',
  frame: '#8d6846',
  trim: '#77614d',
  sill: '#9a7d60',
  rail: '#876546',
  slab: '#bba98e',
  door: '#6b523e',
  balcony: [1.17],
  glazing: 'plain',
  parapet: 0.4,
  cover: 'felt:#81846b',
  overhang: 0.02,
  piers: 0.08,
  head: 2.48,
  sizes: { F: [1.36, 2.16, 2], P: [1.44, 2.02, 2], w: [1.23, 1.74, 1], J: [1.73, 2.23, 2] },
  finishes: { b: 'brick:#b9a985', g: 'brick:#aaa397', m: 'zinc:#957756' },
} satisfies BlockOptions

export default {
  // Lit in the map. Estimated lamp positions clear of the path crossings
  // and the Dobb Way and Ayrton Avenue junctions.
  posts: [
    [4, 1, 64, 'lamp'],
    [4, 1, 95, 'lamp'],
    [7, 1, 28, 'lamp'],
    [7, 1, 58, 'lamp'],
    [8, 1, 26, 'lamp'],
    [8, 1, 65, 'lamp'],
  ],
  homes: [
    // Milne north side, from the Ridgeway to the western arm of Ayrton.
    // The mapped cycleway ends 28 cm short of these paths. Carry just
    // the paving another 35 cm, leaving the beds on the garden line.
    { ...narrow, edge: 3, crossing: 4.33, homes: [['w1463172892', 'R']] },
    {
      ...paired,
      crossing: 4.33,
      homes: [
        ['w1463172891', 'R', { edge: 7 }],
        ['w1463172890', 'L', { edge: 1 }],
        ['w1463172889', 'R', { edge: 7 }],
        ['w1463172888', 'L', { edge: 1 }],
      ],
    },
    { ...narrow, edge: 3, crossing: 4.33, homes: [['w1463172887', 'L']] },

    // Two terraces either side of the pedestrian route to the green spine.
    { ...narrow, edge: 3, crossing: 4.33, homes: [['w1463172883', 'R']] },
    {
      ...paired,
      crossing: 4.33,
      homes: [
        ['w1463172884', 'R', { edge: 7 }],
        ['w1463172885', 'L', { edge: 1 }],
        ['w1463172886', 'R', { edge: 7 }],
        ['w1302322140', 'L', { edge: 1 }],
        ['w1302322138', 'R', { edge: 7 }],
        ['w1302322139', 'L', { edge: 1 }],
      ],
    },
    {
      ...narrow,
      edge: 3,
      garden: 'hedge',
      road: 'w906215730',
      footway: 2.2,
      crossing: 1.63,
      homes: [
        ['w1302322141', 'L'],
        ['w1302322142', 'R'],
      ],
    },
    {
      ...paired,
      crossing: 4.33,
      homes: [
        ['w1302322133', 'R', { edge: 7 }],
        ['w1302322132', 'L', { edge: 1 }],
        ['w1302322135', 'R', { edge: 7 }],
        ['w1302322134', 'L', { edge: 1 }],
        ['w1302322137', 'R', { edge: 7 }],
        ['w1302322136', 'L', { edge: 1 }],
      ],
    },
    { ...narrow, edge: 3, crossing: 4.33, homes: [['w1302322143', 'L']] },

    // At the bend the fronts continue along the path above Milne Gardens.
    {
      ...narrow,
      road: 'w906215730',
      edge: 3,
      crossing: 1.35,
      homes: [
        ['w1302322149', 'R'],
        ['w1302322148', 'L'],
      ],
    },
    {
      ...roofTerrace,
      road: 'w906215730',
      garden: 'hedge',
      footway: 2.2,
      crossing: 1.63,
      homes: [
        // The turn of the path leaves a wider verge at the first gate.
        ['w1302322144', 'R', { edge: 7, crossing: 1 }],
        ['w1302322145', 'L', { edge: 1 }],
        ['w1302322146', 'R', { edge: 7 }],
        ['w1302322147', 'L', { edge: 1 }],
      ],
    },

    // Milne south side. Little more than a threshold between these houses
    // and the cycleway. Take the flags to the track's own edge, 1.45 m
    // from its axis, with 5 cm underlap from the 35 cm paved skirt.
    {
      ...narrow,
      edge: 1,
      garden: 'paved',
      road: 'w906215676',
      footway: 1.75,
      homes: [
        ['w1463230894', 'R'],
        ['w1463230895', 'L'],
        ['w1463230891', 'R'],
      ],
    },
    {
      ...roofTerrace,
      garden: 'paved',
      road: 'w906215676',
      footway: 1.75,
      homes: [
        ['w1463230917', 'R', { edge: 3 }],
        ['w1463230914', 'L', { edge: 5 }],
        ['w1463230911', 'R', { edge: 3 }],
        ['w1463230908', 'L', { edge: 5 }],
        ['w1463230905', 'R', { edge: 3 }],
        ['w1463230902', 'L', { edge: 5 }],
        ['w1463230901', 'R', { edge: 3 }],
        ['w1463230898', 'L', { edge: 5 }],
      ],
    },
    {
      ...narrow,
      edge: 1,
      garden: 'paved',
      road: 'w906215676',
      footway: 1.75,
      homes: [
        ['w1463230890', 'R'],
        ['w1463230893', 'L'],
      ],
    },

    // Two short runs looking directly onto the Ridgeway. The walk to the
    // rear parking court separates them. The far end is outside this study.
    {
      ...paired,
      road: 'w1458822967',
      garden: 'hedge',
      footway: 2.2,
      crossing: 1.63,
      homes: [
        ['w1463172920', 'L', { edge: 6 }],
        ['w1463172917', 'R', { edge: 4 }],
        ['w1463172914', 'L', { edge: 6 }],
      ],
    },
    {
      ...paired,
      road: 'w1458822967',
      garden: 'hedge',
      footway: 2.2,
      crossing: 1.63,
      homes: [
        // The Ridgeway bends away beside the walk to the rear court.
        ['w1463172911', 'R', { edge: 4, crossing: 1.08 }],
        ['w1463172908', 'L', { edge: 6 }],
        ['w1463172905', 'R', { edge: 4 }],
        ['w1463172902', 'L', { edge: 6 }],
      ],
    },

    // Ayrton, north perimeter. The ecological buffer lies behind the pairs.
    // Bridge the 18 cm turf strip outside the hedges. Widen the overlap
    // on the skew approaches at the bends, keeping the hedge line fixed.
    {
      ...narrow,
      road: 'w1463191566',
      edge: 3,
      garden: 'hedge',
      footway: 4.88,
      crossing: 4.61,
      homes: [
        ['w1463172901', 'R'],
        ['w1463172900', 'L'],
        ['w1463172899', 'R', { crossing: 4.05 }],
      ],
    },
    {
      ...paired,
      road: 'w1463191566',
      crossing: 4.6,
      homes: [
        ['w1463172881', 'R', { edge: 7 }],
        ['w1463172882', 'L', { edge: 1 }],
      ],
    },
    {
      ...paired,
      road: 'w906215734',
      homes: [
        ['w1463172879', 'R', { edge: 7 }],
        ['w1463172880', 'L', { edge: 1 }],
        ['w1463172877', 'R', { edge: 7 }],
        ['w1463172878', 'L', { edge: 1 }],
        ['w1302322131', 'R', { edge: 7 }],
        ['w1302322130', 'L', { edge: 1, crossing: 4.52 }],
        ['w1302322129', 'R', { edge: 7 }],
        ['w1302322128', 'L', { edge: 1 }],
        ['w1302322127', 'R', { edge: 7 }],
        ['w1302322126', 'L', { edge: 1 }],
      ],
    },
    { ...paired, road: 'w1360908054', homes: [['w1302322125', 'R', { edge: 7, garden: 'paved' }]] },

    // Opposite, stagger the narrow houses with the bend in the road.
    // The link bends in tight to the end plot. Keep an open paved corner.
    {
      ...narrow,
      road: 'w1463191566',
      edge: 1,
      homes: [
        // The first threshold sits across the bend. A short open plot
        // takes its 1 m strip to the far corner of the pavement.
        ['w1463172893', 'R', { garden: 'open', plot: 2.28 }],
        ['w1463172894', 'L', { crossing: 4.6 }],
        ['w1463172895', 'R', { crossing: 4.6 }],
        ['w1463172896', 'L', { crossing: 4.43 }],
        ['w1463172897', 'R'],
        ['w1463172898', 'L', { garden: 'paved' }],
      ],
    },
    {
      ...narrow,
      road: 'w1360908054',
      edge: 1,
      garden: 'hedge',
      footway: 4.88,
      crossing: 4.61,
      homes: [
        ['w1302322155', 'R'],
        ['w1302322154', 'L'],
        ['w1302322153', 'R'],
        ['w1302322152', 'L'],
        ['w1302322151', 'R'],
        ['w1302322150', 'L'],
      ],
    },

    // The four rows across the middle turn ninety degrees. The central
    // pair face each other across the pedestrian route, the outer pair face
    // out towards the two long arms of Ayrton.
    // The western hedge follows the kerb past the service room. The gap
    // from the mapped axis tapers back towards the Milne crossing.
    {
      ...narrow,
      road: 'w906215734',
      edge: 2,
      garden: 'hedge',
      homes: [
        // The first gate faces across the inside of the bend.
        ['w1463172872', 'L', { footway: 6.9, crossing: 4.4 }],
        ['w1463172873', 'R', { footway: 6.73, crossing: 6.38 }],
        ['w1463172874', 'L', { footway: 6.58, crossing: 6.3 }],
        ['w1463172875', 'R', { footway: 6.43, crossing: 6.05 }],
        ['w1463172876', 'L', { footway: 6.25, crossing: 5.96 }],
      ],
    },
    {
      ...narrow,
      road: 'w1458822975',
      crossing: 0.77,
      edge: 0,
      homes: [
        ['w1302322161', 'R'],
        ['w1302322162', 'L'],
        ['w1302322163', 'R'],
        ['w1302322164', 'L'],
        ['w1302322165', 'R'],
      ],
    },
    {
      ...narrow,
      road: 'w1458822975',
      crossing: 0.77,
      edge: 2,
      homes: [
        ['w1302322170', 'L'],
        ['w1302322169', 'R'],
        ['w1302322168', 'L'],
        ['w1302322167', 'R'],
        ['w1302322166', 'L'],
      ],
    },
    {
      ...narrow,
      road: 'w906215734',
      edge: 0,
      garden: 'hedge',
      footway: 4.88,
      crossing: 4.61,
      homes: [
        ['w1302322156', 'R'],
        ['w1302322157', 'L'],
        ['w1302322158', 'R'],
        ['w1302322159', 'L'],
        ['w1302322160', 'R', { crossing: 4.34 }],
      ],
    },

    // The eastern return, toward the cut through to Gildenhowe. The first
    // three gates meet the short shared walk in places/ayrtonApproach.
    // Match the third gate separately as its house stands further back.
    {
      ...narrow,
      road: 'w1360908054',
      edge: 2,
      homes: [
        ['w1302322112', 'R', { plot: 2.1, crossing: 4.48 }],
        ['w1302322114', 'L', { plot: 2.2, crossing: 4.55 }],
      ],
    },
    {
      ...paired,
      road: 'w1360908054',
      homes: [
        ['w1302322113', 'R', { edge: 4, plot: 2.2, crossing: 3.44 }],
        ['w1302322115', 'L', { edge: 6 }],
        ['w1302322116', 'R', { edge: 4, crossing: 4.55 }],
        ['w1302322117', 'L', { edge: 6 }],
      ],
    },
    {
      ...paired,
      road: 'w1360908054',
      garden: 'hedge',
      footway: 4.88,
      crossing: 4.61,
      homes: [
        ['w1302322118', 'R', { edge: 4 }],
        ['w1302322119', 'L', { edge: 6 }],
        ['w1302322120', 'R', { edge: 4 }],
        ['w1302322121', 'L', { edge: 6, plot: 2.65 }],
      ],
    },
  ],
  blocks: [
    // Small service enclosure in the crook of Ayrton Avenue.
    [
      'w1463190785',
      'store',
      {
        front: 0,
        eaves: 2.73,
        ridge: 2.73,
        parapet: 0.17,
        wall: 'brick:#b6a387',
        trim: '#60594d',
        door: '#535042',
        garageDoor: '#535042',
        street: ['L'],
        usual: ['.'],
      },
    ],
    // S2 folds around the raised court. Walls facing the podium have
    // dwelling windows above a closed base, with entrances on the outside.
    [
      'w1463230882',
      'cityFlats',
      {
        ...court,
        front: 5,
        eaves: 12.55,
        ridge: 12.55,
        floors: 4,
        bands: [
          [3.09, 0.17, 'brick:#dacdb7'],
          [12.25, 0.14, 'brick:#b3a58d'],
        ],
        walls: {
          0: ['F', 'L'],
          1: ['FPF', 'FLL'],
          2: ['FRFwwRFFFwwRF', '.............'],
          3: ['FwRFPwFJFRFPwFJRF', '.................'],
          4: ['FPJFRF', 'FFDwLF'],
          5: ['FJFPFRFFgFFRFPJFJFRPFF', 'FLFPFFFFDFFLFPFFJFLPFF'],
          6: ['FRFPFFgFRFPFFgFRFPF', 'FLFPLFDFFFPLFDFFFPL'],
          7: ['wFJ', 'FLw'],
        },
        clad: {
          4: ['.b.m..', 'g.....'],
          5: ['...b....m....b.....b..', '...g....m....g.....g..'],
          6: ['...g..m...g..m...g.', '...b..m...b..m...b.'],
        },
        solar: 22,
      },
    ],
    // A second stair and bronze roof storey mark the approach from the park.
    [
      'w1463230885',
      'cityFlats',
      {
        ...court,
        front: 0,
        eaves: 12.52,
        ridge: 12.52,
        floors: 4,
        bands: [
          [3.08, 0.16, 'brick:#d6c8ae'],
          [12.24, 0.14, 'brick:#ded3b9'],
        ],
        top: { back: 1.12, high: 2.96, wall: 'zinc:#85725c', usual: ['FwF'] },
        walls: {
          0: ['FRFPJFgFRwPFRFFgFRFP', 'FFFPLFDFFwPFFFwDFFFP'],
          1: ['FFRFPJ', 'FFLFwF'],
          2: ['FRFJFPFRFFRPFJFRFFF', '...................'],
          3: ['JFRFPF', 'FFDFwF'],
        },
        clad: { 0: ['..bg..m..bg....m..bg', '..b...m...g....m..b.'] },
        solar: 16,
      },
    ],
  ],
} satisfies StreetStudy
