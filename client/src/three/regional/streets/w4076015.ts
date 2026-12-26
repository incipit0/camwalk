import type { StreetStudy } from '../streetStudies'

// Three pairs facing the short eastern spur, then four paired outlines
// backing onto the school from Gilbert Road. OSM 16 Dec 2026 and EA 1 m
// regional roof ranges. For Bateson Road evidence see w4076014. The survey
// does not resolve individual doors. Treat the deep rectangles as the
// same house plus a low back addition, like the stepped pair at the head.
// Gilbert Road, 1930s rendered brick semis and tile (Savills, 2018)
// https://assets.savills.com/properties/GBCARSCAS180155/CAS180155_CAS18001615.PDF
// is a street comparison, not identification of these houses. Estimated
// finishes, lights, gate positions, planting and extensions. The two high
// roof ranges may include dormers. Lower the wall below the hip and retain
// the surveyed ridges. The outline with two square bays has no height fit.
const pale = 'render:#e1dccc'
const clay = 'plain:#6c5143'
const brick = 'brick:#935e49'
const trim = '#393a37'
// Allow 0.35 m extra at each Gilbert gate to close the 0.28 m gap to
// the paving stones of w126946623. Keep the verge beyond the path.
const gilbertWalk = 4.73

export default {
  tarmac: true,
  posts: [[0, -1, 8.2, 'lamp']],
  homes: [
    {
      type: 'councilPlain',
      edge: 3,
      eaves: 5.5,
      ridge: 7.5,
      depth: 7.5,
      rear: [2.5, 3.2, 'lean'],
      wall: 'gault:#bda980',
      porch: 'hood',
      plot: 5.6,
      homes: [
        ['w161613812', 'L', { garden: 'hedge', paint: '#414d38', paving: 'concrete' }],
        ['w430114121', 'R', { wall: pale, garden: 'open', drive: 'front', paint: '#6b4137', paving: 'gravel' }],
      ],
    },
    // These two look down the length of the street.
    {
      type: 'councilRow',
      edge: 4,
      eaves: 5.55,
      ridge: 7.6,
      depth: 7.35,
      rear: [2.5, 3.3, 'shed'],
      wall: 'gault:#b9a17e',
      gutter: trim,
      porch: 'hood',
      plot: 8.1,
      homes: [
        ['w161613810', 'L', { garden: 'open', drive: 'front', paving: 'gravel', paint: '#2d4959' }],
        ['w430114125', 'R', { garden: 'hedge', drive: 'side', paving: 'block', paint: '#704238' }],
      ],
    },
    {
      type: 'councilPlain',
      edge: 2,
      eaves: 5.5,
      ridge: 7.65,
      depth: 7.9,
      rear: 2.75,
      wall: pale,
      upperWindows: [
        [0.24, 1, 2],
        [0.7, 1.5, 3],
      ],
      glazing: 'top',
      porch: 'hood',
      plot: 3.8,
      homes: [
        ['w161613784', 'L', { garden: 'open', paint: '#384a4c', paving: 'block' }],
        ['w430114131', 'R', { garden: 'picket', wall: 'render:#d6cfb8', paint: '#6b4d3f', paving: 'flags' }],
      ],
    },
    // Gilbert Road. Each outline has its own shared roof. Leave the strip
    // beside the separate path w126946623 open to the kerb.
    {
      type: 'tallBaySemi',
      road: 'w3994632',
      crossing: gilbertWalk,
      edge: 1,
      depth: 9.2,
      eaves: 6.1,
      ridge: 8.8,
      wall: pale,
      cover: clay,
      gutter: trim,
      quoins: false,
      bay: { wide: 3.05, out: 0.8, base: brick, apron: 'tile:#925640', skirt: true },
      upperWindows: [[0.22, 1.2, 2]],
      heads: [2.45, 5.45],
      tall: [1.65, 1.48],
      homes: [
        [
          'w165739818',
          'LR',
          {
            each: {
              0: { paint: '#26465a', garden: 'wall', gardenWall: brick, paving: 'gravel' },
              1: {
                paint: '#614637',
                garden: 'privet',
                wall: 'render:#ede7da',
                paving: 'block',
                porch: 'recess',
              },
            },
          },
        ],
        [
          'w165739828',
          'LR',
          {
            eaves: 6.25,
            cover: 'plain:#61554b',
            wall: brick,
            upper: 'dash:#d7cbb4',
            split: 2.96,
            each: {
              0: { garden: 'open', paint: '#62342d', drive: 'front', paving: 'block', loft: ['light'] },
              1: { garden: 'hedge', paint: '#353e39', paving: 'gravel', bay: { apron: pale }, loft: ['box'] },
            },
          },
        ],
      ],
    },
    {
      type: 'wingPair',
      road: 'w3994632',
      crossing: gilbertWalk,
      edge: [3, 11],
      eaves: 5.95,
      ridge: 8.7,
      depth: 10.6,
      wall: brick,
      upper: pale,
      cover: clay,
      quoins: false,
      split: 2.9,
      stack: 'far',
      front: {
        eaves: 5.75,
        ridge: 7.45,
        roof: 'hip',
        wall: pale,
        walls: {
          front: { lower: [[0.5, 2.95, 4]], upper: [[0.5, 2.8, 4]] },
        },
      },
      rear: [2.55, 3.35, 'lean'],
      porch: 'arch',
      upperWindows: [[0.16, 1.15, 2]],
      homes: [
        [
          'w165739823',
          'LR',
          {
            each: {
              0: { garden: 'hedge', paint: '#243d43', paving: 'gravel' },
              1: { garden: 'wall', gardenWall: brick, paint: '#693f36', paving: 'block', porch: 'glazed' },
            },
          },
        ],
      ],
    },
    {
      type: 'tallBaySemi',
      road: 'w3994632',
      crossing: gilbertWalk,
      edge: 5,
      eaves: 5.9,
      ridge: 8.6,
      depth: 9.05,
      wall: brick,
      upper: 'render:#ebdec9',
      split: 2.8,
      cover: 'plain:#715042',
      gutter: trim,
      rear: [2.6, 3.35, 'lean'],
      bay: { shape: 'bow', lights: 5, wide: 3.05, apron: pale, base: brick },
      upperWindows: [[0.2, 1.15, 2]],
      heads: [2.4, 5.2],
      tall: [1.65, 1.5],
      homes: [
        [
          'w165739830',
          'LR',
          {
            each: {
              0: { garden: 'privet', paint: '#faf2df', paving: 'block', doorStyle: 'stained' },
              1: { garden: 'hedge', paint: '#374537', paving: 'gravel', porch: 'recess' },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
