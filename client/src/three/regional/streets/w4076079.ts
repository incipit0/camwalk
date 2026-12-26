import type { StreetStudy } from '../streetStudies'
import type { HomeChange } from '../homeTypes'

// Eachard Road, from Hoadly back to Sherlock. The 18 September 2008 council
// report for no. 47 identifies the corner, repeating two-storey pairs and
// long gardens between this road and Woodlark (§§1, 8.5–8.9).
// https://democracy.cambridge.gov.uk/Data/West%20Central%20Area%20Committee/20080918/Agenda/Item%2011.2%20-%2047%20Eachard%20Road.pdf
// Local examples (undated, consulted 26 December 2026) show the bay at
// both levels at no. 37, a porch and a wide rear addition in the
// garden. Driveways have space for cars. Individual details are estimates.
// https://isabelhastie.co.uk/properties/eachard-road-1413965
// https://www.onthemarket.com/details/17948403/
// Short grass strips between drives based on the verges noted in 2022
// https://democracy.cambridge.gov.uk/documents/s61170/Environmental%20Improvement%20Programme%20-%20WCAC%202022%20v2.pdf
// Plan, street names and frontage steps from OSM. Roofs paired from the EA 2022
// regional composite. Colours, door hands, chimney pots, the split
// between main roof and extension, rear windows and planting are estimates.
const brick = 'brick:#9a6049'
const lime = 'render:#e5e0d3'
const tile = 'tile:#824538'
const east = {
  type: 'tallBaySemi',
  edge: 2,
  wall: brick,
  quoins: false,
  cover: 'plain:#5e4b40',
  crest: '#745647',
  bay: { top: 'roof', wide: 2.65, out: 0.64 },
  gutter: '#363535',
  stackWall: 'brick:#885543',
  gardenWall: brick,
  doorStyle: 'stained',
  flatBacks: true,
} as const
const west = { ...east, edge: 0, cover: 'plain:#574a41', wall: 'brick:#945843' } as const
// An extra light beside the porch on the wider fronts.
const widened = {
  door: 3.25,
  lower: [[0.17, 1.55, 2]],
  upperWindows: [
    [0.17, 1.55, 2],
    [0.4, 0.9, 1],
  ],
} satisfies HomeChange
const loft = { roof: 'gable', loft: ['box', 'light'] } satisfies HomeChange

export default {
  tarmac: true,
  footway: 2.2,
  verges: [
    [0, -1, 11.6, 14.1],
    [0, -1, 26.8, 30.1, 7.7],
    [0, -1, 43.5, 46.6],
    [0, -1, 60.8, 64.4, 8.3],
    [0, -1, 77.4, 81.1],
    [0, -1, 94.8, 98.2],
    [0, -1, 111.6, 115.3, 9.1],
    [0, -1, 128.6, 131.9],
    [0, -1, 145, 148.4, 8.2],
    [0, -1, 161.8, 164.8],
    [0, -1, 180.9, 183.9, 7.9],
    [0, -1, 198.7, 202.4],
    [0, -1, 238.6, 244.2, 8.4],
    [0, 1, 12.8, 16.3, 7.5],
    [0, 1, 29.6, 33.3],
    [0, 1, 46.2, 49.4],
    [0, 1, 65.4, 68.2, 8.1],
    [0, 1, 83.7, 87.2],
    [0, 1, 101.9, 104.2],
    [0, 1, 120.6, 123.6, 7.4],
    [0, 1, 140.9, 143.9],
    [0, 1, 158.8, 161.5],
    [0, 1, 178.3, 181.9, 8.9],
    [0, 1, 196.3, 199.2],
    [0, 1, 234.6, 239.2],
  ],
  posts: [
    [0, -1, 44.7, 'lamp'],
    [0, 1, 85.8, 'pole'],
    [0, -1, 130.2, 'lamp'],
    [0, 1, 159.6, 'lamp'],
    [0, -1, 200.1, 'pole'],
    [0, 1, 236.4, 'lamp'],
  ],
  homes: [
    // South-east side. First house faces Eachard although its side wall
    // reaches within two metres of the Hoadly axis at the narrow end.
    {
      ...east,
      eaves: 5.6,
      ridge: 7.55,
      depth: 8.4,
      homes: [
        [
          'w162141749',
          'L',
          {
            door: 5.1,
            lower: [[0.21, 2.05, 3]],
            upperWindows: [
              [0.2, 2, 3],
              [0.48, 1.1, 2],
            ],
            garden: 'wall',
            drive: 'front',
            flank: 'hedge',
            upper: lime,
          },
        ],
        [
          'w169629803',
          'R',
          {
            edge: 4,
            garden: 'hedge',
            paint: '#334842',
            rear: [
              [4.4, [5.15, 6.25, 'hip']],
              [7.8, 2.6],
            ],
          },
        ],
      ],
    },
    {
      ...east,
      eaves: 5.75,
      ridge: 7.5,
      depth: 8.3,
      homes: [
        [
          'w162141759',
          'L',
          { garden: 'open', drive: 'front', paving: 'gravel', bay: { apron: tile }, rear: [2.55, 3.2, 'lean'] },
        ],
        [
          'w169629798',
          'R',
          {
            ...widened,
            edge: 4,
            garden: 'wall',
            drive: 'front',
            paving: 'block',
            rear: [
              [3.2, 3.05],
              [12.5, 2.45],
            ],
            paint: '#443a32',
          },
        ],
      ],
    },
    {
      ...east,
      eaves: 5.35,
      ridge: 7.5,
      depth: 9.55,
      homes: [
        ['w162141762', 'L', { garden: 'hedge', drive: 'none', paint: '#654539', porch: 'glazed' }],
        ['w169629797', 'R', { garden: 'wall', paving: 'block', upper: lime, loft: ['light'] }],
      ],
    },
    {
      ...east,
      eaves: 5.7,
      ridge: 7.6,
      // The fronts turn by just over four degrees. Place both ridges
      // at the centre of the party wall and build its stack once.
      depth: 8.35,
      ridgeAt: 4.15,
      rear: [2.3, 3, 'lean'],
      homes: [
        ['w162141769', 'L', { garden: 'privet', paint: '#6b332e', drive: 'none' }],
        [
          'w169629808',
          'R',
          { stack: 'none', garden: 'hedge', bay: { apron: tile }, paving: 'gravel', screen: true },
        ],
      ],
    },
    {
      ...east,
      eaves: 5.65,
      ridge: 7.45,
      depth: 8.2,
      rear: 2.65,
      wall: 'brick:#a0634f',
      homes: [
        ['w162141774', 'L', { garden: 'wall', drive: 'front', paving: 'concrete', paint: '#223d59' }],
        [
          'w169629812',
          'R',
          { garden: 'picket', drive: 'none', bay: { apron: lime, top: 'flat' }, upper: lime },
        ],
      ],
    },
    // Three pairs stagger back from the verge and then forward again.
    {
      ...east,
      eaves: 5.65,
      ridge: 7.5,
      depth: 8.45,
      cover: 'plain:#584b40',
      homes: [
        ['w162141748', 'L', { ...loft, garden: 'open', drive: 'front', paving: 'block', paint: '#474943' }],
        ['w169629805', 'R', { garden: 'hedge', drive: 'side', bay: { apron: 'tile:#874f3e' } }],
      ],
    },
    {
      ...east,
      type: 'gabletSemi',
      bay: { top: 'gable', gable: lime },
      upper: 'dash:#c8b698',
      sides: brick,
      eaves: 5.55,
      ridge: 7.55,
      depth: 8.6,
      homes: [
        ['w162141757', 'L', { garden: 'hedge', drive: 'none', paint: '#304951', upper: lime }],
        ['w169629811', 'R', { garden: 'wall', paving: 'block', loft: ['light'], screen: true }],
      ],
    },
    {
      ...east,
      eaves: 5.7,
      ridge: 7.55,
      depth: 8,
      homes: [
        ['w162141778', 'L', { garden: 'wall', drive: 'side', paint: '#3f4739' }],
        ['w169629804', 'R', { garden: 'privet', drive: 'front', paving: 'gravel', bay: { apron: tile } }],
      ],
    },
    {
      ...east,
      eaves: 5.8,
      ridge: 7.6,
      depth: 8,
      wall: 'brick:#935844',
      homes: [
        [
          'w162141777',
          'L',
          { garden: 'wall', drive: 'front', paving: 'block', porch: 'glazed', loft: ['lights'] },
        ],
        ['w169629806', 'R', { garden: 'hedge', screen: true, upper: lime, paint: '#794735' }],
      ],
    },
    {
      ...east,
      eaves: 5.65,
      ridge: 7.55,
      depth: 8.15,
      homes: [
        ['w162141758', 'L', { garden: 'hedge', drive: 'none', paint: '#3f6458' }],
        ['w169629807', 'R', { garden: 'wall', drive: 'side', bay: { apron: lime }, paving: 'concrete' }],
      ],
    },
    {
      ...east,
      eaves: 5.8,
      ridge: 7.7,
      depth: 8.5,
      homes: [
        ['w162141767', 'L', { ...loft, garden: 'wall', drive: 'front', paving: 'gravel', paint: '#303f48' }],
        [
          'w169629800',
          'R',
          { garden: 'hedge', drive: 'front', paving: 'block', upper: 'dash:#d3c9b6', porch: 'recess' },
        ],
      ],
    },
    {
      ...east,
      eaves: 5.7,
      ridge: 7.6,
      depth: 8.25,
      cover: 'plain:#59483e',
      homes: [
        ['w162141779', 'L', { garden: 'hedge', paint: '#284653' }],
        [
          'w169629802',
          'R',
          { garden: 'wall', drive: 'front', paving: 'block', rear: [2.5, 3.45, 'lean'], bay: { apron: tile } },
        ],
      ],
    },
    // The last two detached homes and the separate garage before the bend.
    {
      type: 'detached',
      edge: 4,
      eaves: 5.45,
      ridge: 7.65,
      depth: 8.8,
      wall: brick,
      upper: lime,
      garden: 'privet',
      screen: true,
      rear: 2.8,
      cover: 'plain:#594939',
      homes: [['w162141755', 'R', { paint: '#355759', paving: 'flags', drive: 'none' }]],
    },
    {
      type: 'garage',
      edge: 2,
      eaves: 2.45,
      ridge: 2.45,
      wall: 'brick:#98664e',
      garden: 'open',
      plot: 5.81,
      drive: 'front',
      paving: 'concrete',
      paint: '#ede8d9',
      homes: [['w364031007', 'C']],
    },
    {
      type: 'lowBungalow',
      edge: 5,
      eaves: 3.4,
      ridge: 5.2,
      depth: 4.35,
      wall: 'brick:#ad795b',
      cover: 'concrete:#65584f',
      rear: [2.8, 4.8, 'hip'],
      lower: [
        [0.18, 1.75, 3],
        [0.8, 2.4, 3],
      ],
      porch: 'hood',
      garden: 'hedge',
      drive: 'none',
      homes: [['w162141765', 'C', { paint: '#454a43', paving: 'flags' }]],
    },

    // North-west side, from Sherlock towards Hoadly. A deep projection
    // beside the first door and two wide staggered pairs halfway along.
    {
      type: 'detached',
      edge: 0,
      eaves: 5.55,
      ridge: 7.8,
      depth: 8.1,
      wall: brick,
      side: [5.35, 6.5, 'hip'],
      rear: 2.75,
      front: [5.35, 6.5, 'hip'],
      garden: 'hedge',
      flank: 'hedge',
      drive: 'none',
      porch: 'recess',
      cover: 'plain:#624b40',
      flatBacks: true,
      homes: [['w162141756', 'L', { paint: '#614436', paving: 'flags', bay: false, lower: [[0.62, 2.3, 3]] }]],
    },
    {
      type: 'detached',
      edge: 0,
      eaves: 5.55,
      ridge: 7.8,
      depth: 8.85,
      wall: brick,
      upper: lime,
      rear: [2.45, 3.25, 'lean'],
      garden: 'wall',
      drive: 'side',
      cover: 'plain:#5e473e',
      homes: [
        [
          'w162141752',
          'L',
          { paint: '#364f4d', paving: 'concrete', loft: ['lights'], lower: [[0.44, 1.55, 2]] },
        ],
      ],
    },
    {
      ...west,
      eaves: 5.5,
      ridge: 7.4,
      depth: 8.15,
      cover: 'plain:#58483e',
      homes: [
        ['w169629341', 'L', { garden: 'privet', drive: 'none', bay: { apron: lime }, paint: '#394c3a' }],
        ['w162141770', 'R', { garden: 'wall', drive: 'side', porch: 'glazed', paving: 'block' }],
      ],
    },
    {
      ...west,
      eaves: 5.8,
      ridge: 7.7,
      depth: 8.15,
      homes: [
        ['w169629340', 'L', { garden: 'hedge', screen: true, paint: '#293e50' }],
        ['w162141776', 'R', { ...loft, garden: 'open', drive: 'side', paving: 'gravel', upper: lime }],
      ],
    },
    {
      ...west,
      eaves: 5.6,
      ridge: 7.6,
      depth: 7.6,
      homes: [
        [
          'w169629342',
          'L',
          {
            door: 4.6,
            upperWindows: [
              [0.2, 2.2, 3],
              [0.46, 0.92, 1],
            ],
            lower: [[0.2, 2.3, 3]],
            upper: lime,
            drive: 'none',
            garden: 'wall',
            paint: '#4b3632',
          },
        ],
        ['w162141761', 'R', { garden: 'hedge', drive: 'none', bay: { apron: tile } }],
      ],
    },
    {
      ...west,
      eaves: 5.45,
      ridge: 7.45,
      depth: 8.25,
      wall: 'brick:#a26a51',
      homes: [
        [
          'w169629334',
          'L',
          { ...widened, garden: 'wall', drive: 'none', paint: '#3e5e51', upper: 'dash:#c2b297' },
        ],
        [
          'w162141773',
          'R',
          { ...widened, garden: 'picket', drive: 'none', bay: { apron: lime }, loft: ['light'] },
        ],
      ],
    },
    {
      ...west,
      eaves: 5.55,
      ridge: 7.45,
      depth: 7.5,
      upper: 'dash:#cbbda7',
      sides: brick,
      homes: [
        ['w169629344', 'L', { ...widened, garden: 'open', drive: 'front', paving: 'gravel', paint: '#5d3c35' }],
        [
          'w162141763',
          'R',
          {
            ...widened,
            garden: 'wall',
            drive: 'front',
            paving: 'block',
            porch: 'glazed',
            bay: { apron: tile },
          },
        ],
      ],
    },
    {
      ...west,
      eaves: 5.5,
      ridge: 7.45,
      depth: 7.7,
      cover: 'plain:#614f45',
      homes: [
        ['w162141753', 'L', { ...widened, garden: 'hedge', drive: 'none', paint: '#7d3532' }],
        [
          'w169629332',
          'R',
          { ...widened, garden: 'wall', drive: 'front', paving: 'block', upper: lime, loft: ['lights'] },
        ],
      ],
    },
    {
      ...west,
      eaves: 5.55,
      ridge: 7.4,
      depth: 8.1,
      homes: [
        ['w162141772', 'L', { garden: 'privet', drive: 'none', bay: { apron: tile }, paint: '#2a494a' }],
        ['w169629351', 'R', { garden: 'hedge', drive: 'side', screen: true, porch: 'recess' }],
      ],
    },
    {
      ...west,
      eaves: 5.55,
      ridge: 7.5,
      depth: 7.8,
      homes: [
        ['w169629330', 'L', { ...widened, garden: 'wall', drive: 'none', upper: lime, paint: '#40505e' }],
        [
          'w162141775',
          'R',
          { ...widened, garden: 'open', drive: 'side', paving: 'gravel', bay: { top: 'flat', apron: tile } },
        ],
      ],
    },
    {
      ...west,
      eaves: 5.65,
      ridge: 7.55,
      depth: 7.55,
      homes: [
        // Side and rear rooms inferred from the plan for no. 37. The
        // front door and paved approach remain on the original building.
        [
          'w162141745',
          'L',
          {
            garden: 'open',
            drive: 'side',
            paving: 'block',
            paint: '#293f42',
            porch: 'glazed',
            add: [{ at: [-0.65, 6.95, 7.55, 12.4], wing: { eaves: 2.9, wall: brick } }],
          },
        ],
        [
          'w169629346',
          'R',
          { edge: 2, garden: 'hedge', drive: 'none', rear: [2.5, 3.35, 'lean'], paint: '#794137' },
        ],
      ],
    },
    {
      ...west,
      eaves: 5.6,
      ridge: 7.45,
      depth: 7.8,
      cover: 'plain:#624c41',
      homes: [
        ['w162141747', 'L', { garden: 'hedge', paint: '#304744', porch: 'recess' }],
        ['w169629329', 'R', { garden: 'wall', drive: 'side', bay: { apron: lime }, loft: ['light'] }],
      ],
    },
    {
      ...west,
      eaves: 5.55,
      ridge: 7.4,
      depth: 7.6,
      homes: [
        ['w162141760', 'L', { garden: 'wall', drive: 'none', upper: 'dash:#bcae96', paint: '#614237' }],
        [
          'w169629339',
          'R',
          {
            garden: 'privet',
            flank: 'hedge',
            drive: 'none',
            bay: { apron: tile },
            walls: {
              right: {
                lower: [
                  [0.31, 1, 2],
                  [0.72, 1.4, 2],
                ],
                upper: [[0.61, 1.1, 2]],
              },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
