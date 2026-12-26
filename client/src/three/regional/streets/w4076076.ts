import type { StreetStudy } from '../streetStudies'
import type { HomeChange } from '../homeTypes'

// Woodlark Road. The 6 February 2019 planning report for Grosvenor Court
// describes the 1930s pairs, setback and detached bungalow by the entrance
// (§§1.3, 8.3 and 8.5). The bungalow is placed on the north-east side of
// the drive from this description and the OSM outline. Its roof is estimated.
// https://democracy.cambridge.gov.uk/documents/s45146/18-1637-FUL%201%20Grosvenor%20Court.pdf
// Street examples for red brick, front bays, gated side drives and garden walls,
// undated, checked 26 December 2026
// https://www.onthemarket.com/details/17518190/
// https://www.purplebricks.co.uk/property-for-sale/3-bedroom-semi-detached-house-cambridge-819918
// Verge planting proposed in 2022 (the presence of grass is recorded, tree
// positions, species and lengths between drives here are estimates).
// https://democracy.cambridge.gov.uk/documents/s61170/Environmental%20Improvement%20Programme%20-%20WCAC%202022%20v2.pdf
// Roof heights use the EA 2022 regional composite, taking each pair together and
// separating the long rear additions. Porch designs, individual materials,
// storeys of extensions, gardens and alterations to the hips are estimates.
const clay = 'brick:#9b604a'
const pale = 'render:#e7e3d7'
const hung = 'tile:#854d40'
const tiled = {
  type: 'tallBaySemi',
  edge: 0,
  wall: clay,
  quoins: false,
  cover: 'plain:#57483d',
  crest: '#6c4e41',
  stackWall: 'brick:#8c5343',
  gardenWall: clay,
  gutter: '#343535',
  doorStyle: 'stained',
  flatBacks: true,
  bay: { top: 'roof', wide: 2.7, out: 0.64 },
} as const
const inner = { ...tiled, edge: 2, wall: 'brick:#955d4a', cover: 'plain:#5b4d45' } as const
const loft = { roof: 'gable', loft: ['light', 'box'] } satisfies HomeChange
const sideWindow = {
  door: 2.97,
  lower: [[0.16, 1.5, 2]],
  upperWindows: [
    [0.16, 1.5, 2],
    [0.38, 0.9, 1],
  ],
} satisfies HomeChange

export default {
  tarmac: true,
  footway: 2.25,
  verges: [
    // From the gap beyond Grosvenor Court. Keep the private drive clear.
    [0, -1, 94.4, 98, 8.7],
    [0, -1, 111.9, 115.4],
    [0, -1, 129.8, 132.8],
    [0, -1, 147.3, 151.6, 8.2],
    [0, -1, 164.9, 168.3],
    [0, -1, 181.7, 185.4, 7.1],
    [0, -1, 199.8, 203.1],
    [0, -1, 218.8, 222, 8.9],
    [0, -1, 235.5, 239.3],
    [0, -1, 252.8, 256.2, 7.4],
    [0, -1, 270.1, 272.9],
    [0, 1, 28, 37.7, 8.6],
    [0, 1, 54.1, 57.9],
    [0, 1, 73, 76.4, 7.6],
    [0, 1, 95, 98.1],
    [0, 1, 110.8, 114.1, 8.9],
    [0, 1, 129.8, 132.3],
    [0, 1, 146.6, 150.1],
    [0, 1, 162.8, 166.3, 8.2],
    [0, 1, 180.1, 183.7],
    [0, 1, 196.4, 200, 6.7],
    [0, 1, 212.3, 215.3],
    [0, 1, 229, 231.9],
    [0, 1, 244.6, 248.2, 8.3],
    [0, 1, 261.4, 265.1],
  ],
  posts: [
    [0, 1, 55.6, 'lamp'],
    [0, 1, 96.2, 'pole'],
    [0, -1, 130.9, 'lamp'],
    [0, -1, 165.8, 'pole'],
    [0, 1, 181.2, 'lamp'],
    [0, 1, 213.6, 'pole'],
    [0, -1, 237.1, 'lamp'],
  ],
  homes: [
    // Outer (north-west) side from the Grosvenor drive to Hoadly.
    {
      type: 'lowBungalow',
      edge: 2,
      eaves: 2.85,
      ridge: 4.8,
      depth: 8.9,
      side: 2.5,
      rear: [2.5, 3.2, 'lean'],
      wall: 'brick:#ad7657',
      lower: [
        [0.18, 1.8, 3],
        [0.8, 2.25, 3],
      ],
      porch: 'recess',
      drive: 'front',
      paving: 'gravel',
      garden: 'hedge',
      homes: [['w162037891', 'C', { paint: '#494e46', flank: 'fence' }]],
    },
    {
      ...tiled,
      eaves: 5.55,
      ridge: 7.55,
      depth: 8.5,
      homes: [
        ['w162037874', 'L', { garden: 'picket', paving: 'gravel', paint: '#30423f', screen: true }],
        ['w169632797', 'R', { garden: 'wall', paving: 'block', bay: { apron: hung }, paint: '#633a2d' }],
      ],
    },
    {
      ...tiled,
      eaves: 5.8,
      ridge: 7.55,
      depth: 8.1,
      cover: 'plain:#654d41',
      homes: [
        ['w162037869', 'L', { garden: 'privet', drive: 'none', paint: '#294c58' }],
        ['w169632807', 'R', { garden: 'hedge', upper: pale, porch: 'glazed', loft: ['lights'] }],
      ],
    },
    {
      ...tiled,
      eaves: 5.75,
      ridge: 7.55,
      depth: 8.3,
      homes: [
        [
          'w162037889',
          'L',
          { garden: 'wall', drive: 'front', paving: 'block', upper: 'dash:#cec4ad', bay: { apron: pale } },
        ],
        [
          'w169632786',
          'R',
          {
            edge: 2,
            ...sideWindow,
            garden: 'open',
            drive: 'front',
            rear: [
              [3.9, [5.3, 6.35, 'hip']],
              [6, 2.85],
            ],
            paint: '#4e3931',
          },
        ],
      ],
    },
    // Three pairs retreat in shallow steps, with a wider centre garden.
    {
      ...tiled,
      type: 'gabletSemi',
      bay: { top: 'gable', gable: pale },
      eaves: 5.9,
      ridge: 8.15,
      depth: 8.9,
      upper: 'dash:#c3b59e',
      sides: clay,
      homes: [
        ['w162037885', 'L', { garden: 'hedge', drive: 'side', paint: '#385559', loft: ['light'] }],
        ['w169632787', 'R', { garden: 'wall', drive: 'front', upper: pale, screen: true, paving: 'concrete' }],
      ],
    },
    {
      ...tiled,
      eaves: 5.65,
      ridge: 7.55,
      depth: 8.35,
      cover: 'plain:#5d5042',
      homes: [
        ['w162037880', 'L', { garden: 'hedge', paving: 'flags', drive: 'none', bay: { apron: hung } }],
        ['w169632806', 'R', { garden: 'privet', paving: 'block', paint: '#623635', porch: 'recess' }],
      ],
    },
    {
      ...tiled,
      eaves: 5.75,
      ridge: 7.7,
      depth: 8.45,
      homes: [
        ['w162037888', 'L', { garden: 'wall', drive: 'front', paving: 'gravel', upper: pale, loft: ['light'] }],
        ['w169632792', 'R', { ...loft, garden: 'open', drive: 'front', paving: 'block', paint: '#264149' }],
      ],
    },
    {
      ...tiled,
      eaves: 5.6,
      ridge: 7.5,
      depth: 8.5,
      homes: [
        [
          'w162037872',
          'L',
          { ...sideWindow, upper: 'dash:#d6cfbe', garden: 'wall', drive: 'front', rear: [2.55, 3.3, 'lean'] },
        ],
        ['w169632798', 'R', { garden: 'hedge', drive: 'none', paint: '#294655', bay: { apron: pale } }],
      ],
    },
    {
      ...tiled,
      eaves: 5.6,
      ridge: 7.55,
      depth: 8.45,
      cover: 'plain:#54463d',
      homes: [
        ['w162037883', 'L', { garden: 'fence', paint: '#715144', paving: 'gravel', screen: true }],
        [
          'w169632789',
          'R',
          {
            ...sideWindow,
            edge: 2,
            drive: 'front',
            garden: 'wall',
            paving: 'block',
            rear: [
              [4, [2.5, 3.5, 'lean']],
              [5.5, 2.65],
            ],
          },
        ],
      ],
    },
    {
      ...tiled,
      eaves: 5.65,
      ridge: 7.55,
      depth: 8.1,
      homes: [
        [
          'w162037876',
          'L',
          { garden: 'hedge', drive: 'side', bay: { top: 'flat', apron: hung }, paint: '#38493d' },
        ],
        [
          'w169632799',
          'R',
          { garden: 'wall', drive: 'front', paving: 'concrete', upper: pale, porch: 'glazed' },
        ],
      ],
    },
    {
      ...tiled,
      eaves: 5.65,
      ridge: 7.5,
      depth: 8.05,
      wall: 'brick:#a2634d',
      homes: [
        [
          'w162037875',
          'L',
          { garden: 'open', drive: 'front', paving: 'gravel', loft: ['lights'], paint: '#684339' },
        ],
        ['w169632793', 'R', { garden: 'hedge', drive: 'none', bay: { apron: 'tile:#795040' } }],
      ],
    },
    {
      ...tiled,
      eaves: 5.65,
      ridge: 7.55,
      depth: 8.3,
      homes: [
        ['w162037879', 'L', { garden: 'wall', screen: true, paint: '#455e60' }],
        [
          'w169632809',
          'R',
          {
            garden: 'privet',
            flank: 'hedge',
            drive: 'none',
            walls: {
              right: {
                upper: [[0.58, 1.05, 2]],
                lower: [
                  [0.3, 1.4, 2],
                  [0.71, 1, 2],
                ],
              },
            },
          },
        ],
      ],
    },

    // Inner (south-east) side, here from Hoadly back to the Sherlock corner.
    {
      ...inner,
      eaves: 5.7,
      ridge: 7.7,
      depth: 7.8,
      homes: [
        ['w162038021', 'L', { garden: 'hedge', flank: 'hedge', drive: 'none', upper: pale, paint: '#493d31' }],
        ['w169632802', 'R', { garden: 'wall', drive: 'side', paint: '#3e535c' }],
      ],
    },
    {
      ...inner,
      eaves: 5.95,
      ridge: 8.1,
      depth: 8.35,
      cover: 'plain:#5a4538',
      homes: [
        ['w162038026', 'L', { ...loft, garden: 'open', drive: 'front', paving: 'block', upper: pale }],
        ['w169632796', 'R', { garden: 'hedge', drive: 'none', paint: '#244b45', porch: 'recess' }],
      ],
    },
    // The 3 m eaves sample belongs to the long low rear addition. The front
    // meets the near 6 m eaves at the next outline.
    {
      ...inner,
      eaves: 5.65,
      ridge: 7.6,
      depth: 9.25,
      homes: [
        ['w162038022', 'L', { garden: 'wall', bay: { apron: hung }, paving: 'gravel' }],
        [
          'w169632804',
          'R',
          {
            ...sideWindow,
            edge: 4,
            garden: 'wall',
            drive: 'front',
            paving: 'block',
            rear: [
              [3.75, 2.95],
              [3.7, [2.35, 3, 'lean']],
            ],
            paint: '#425867',
          },
        ],
      ],
    },
    {
      ...inner,
      eaves: 5.7,
      ridge: 7.7,
      depth: 8.35,
      homes: [
        ['w169632805', 'L', { garden: 'picket', drive: 'none', upper: pale, paint: '#395858' }],
        [
          'w162038028',
          'R',
          {
            edge: 4,
            garden: 'hedge',
            rear: [
              [4.8, [5.25, 6.35, 'hip']],
              [6.25, 2.75],
            ],
            loft: ['lights'],
          },
        ],
      ],
    },
    {
      ...inner,
      eaves: 5.65,
      ridge: 7.55,
      depth: 8.2,
      homes: [
        ['w162038013', 'L', { garden: 'open', drive: 'front', paving: 'block', porch: 'glazed' }],
        ['w169632803', 'R', { garden: 'privet', drive: 'side', paint: '#843a2e', bay: { apron: hung } }],
      ],
    },
    // The middle three pairs stand on a second building line.
    {
      ...inner,
      eaves: 5.9,
      ridge: 7.85,
      depth: 8.5,
      rear: [2.4, 3, 'lean'],
      homes: [
        ['w162038024', 'L', { garden: 'hedge', paving: 'flags', drive: 'none', paint: '#233e49' }],
        ['w169632791', 'R', { garden: 'wall', drive: 'front', paving: 'gravel', upper: 'dash:#cbbc9e' }],
      ],
    },
    {
      ...inner,
      type: 'gabletSemi',
      eaves: 6,
      ridge: 8.3,
      depth: 8.6,
      rear: 2.7,
      upper: pale,
      sides: clay,
      bay: { top: 'gable', gable: pale, apron: hung },
      homes: [
        ['w162038030', 'L', { garden: 'wall', drive: 'side', paint: '#314f4d', loft: ['light'] }],
        ['w169632788', 'R', { garden: 'hedge', screen: true, upper: 'dash:#cdc2ab' }],
      ],
    },
    {
      ...inner,
      type: 'gabletSemi',
      eaves: 6.1,
      ridge: 8.25,
      depth: 8.55,
      upper: 'dash:#c4b797',
      sides: clay,
      bay: { top: 'gable', gable: pale },
      homes: [
        ['w162038020', 'L', { garden: 'fence', drive: 'none', paint: '#632d29' }],
        [
          'w169632795',
          'R',
          { garden: 'open', drive: 'front', paving: 'block', bay: { apron: pale }, loft: ['lights'] },
        ],
      ],
    },
    {
      ...inner,
      eaves: 5.65,
      ridge: 7.7,
      depth: 8.4,
      homes: [
        [
          'w169632800',
          'L',
          { ...sideWindow, garden: 'wall', drive: 'front', paving: 'block', paint: '#3b464d' },
        ],
        [
          'w162038025',
          'R',
          { ...sideWindow, edge: 4, upper: pale, garden: 'open', drive: 'front', paving: 'gravel', rear: 2.85 },
        ],
      ],
    },
    {
      ...inner,
      eaves: 5.8,
      ridge: 7.9,
      depth: 8.65,
      homes: [
        ['w162038018', 'L', { garden: 'hedge', screen: true, bay: { apron: hung } }],
        ['w169632801', 'R', { garden: 'wall', drive: 'none', paint: '#4f675d', porch: 'recess' }],
      ],
    },
    {
      ...inner,
      edge: 4,
      eaves: 5.55,
      ridge: 7.45,
      depth: 8.3,
      homes: [
        [
          'w169632790',
          'L',
          { garden: 'privet', paving: 'concrete', rear: [2.4, 3.35, 'lean'], paint: '#374354' },
        ],
        [
          'w162038027',
          'R',
          { ...sideWindow, garden: 'open', drive: 'front', paving: 'block', rear: 2.8, upper: pale },
        ],
      ],
    },
    {
      ...inner,
      eaves: 5.4,
      ridge: 7.8,
      depth: 9.75,
      cover: 'plain:#665346',
      homes: [
        [
          'w162038015',
          'L',
          { garden: 'wall', drive: 'front', paint: '#713d31', bay: { apron: 'tile:#784b3b' } },
        ],
        ['w169632794', 'R', { garden: 'hedge', porch: 'glazed', loft: ['light'] }],
      ],
    },
    {
      ...inner,
      eaves: 5.6,
      ridge: 7.65,
      depth: 8.2,
      homes: [
        ['w169632808', 'L', { garden: 'wall', drive: 'front', paving: 'gravel', upper: 'dash:#c3b59f' }],
        ['w162038017', 'R', { garden: 'hedge', drive: 'side', paint: '#264842', screen: true }],
      ],
    },
  ],
} satisfies StreetStudy
