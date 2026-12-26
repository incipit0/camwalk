import type { StreetStudy } from '../streetStudies'

// Histon Road from the Gilbert Road junction down to Windsor Road.
// OSM plans and EA 2022 regional composite. Each pair uses one estimate through
// both survey sections. The west side has a service drive, single-storey
// houses and a much deeper garden strip. Windows, gardens and colours are
// inferred. Two-storey housing opposite the shops is described in 2014.
// https://democracy.cambridge.gov.uk/documents/g1108/Public%20reports%20pack%2005th-Feb-2014%2009.30%20Planning.pdf?T=10#page=18
// The 1930s character and hipped pairs continue south to the Akeman corner.
// https://democracy.cambridge.gov.uk/documents/s12502/12-0321-FUL%20190%20Histon%20Rd.pdf#page=10
// Brookwood House, 226A. The two dark pitched roofs, pale brick, white
// joinery and central door follow the undated RAH front view.
// https://alto2-live.s3.amazonaws.com/LIBBrc2QFTr1GA5MGOIsOxYcJeg/xfnrP-ePUKEGHkydjjNIuLF7Xu4/Brochure/%5B0%5D/kR0wKV8SzEK5x6S41kX6Zg.pdf#page=1

// On both sides of Histon Road, carry the drive and gate strips 350 mm
// farther to the edges of the separate walks w969940784 and w989234795.
export default {
  homes: [
    // The small return on the first house is tucked under a roof of its own.
    {
      type: 'detached',
      crossing: 5.28,
      edge: 4,
      eaves: 5.7,
      ridge: 8.4,
      depth: 10.45,
      wall: 'brick:#a36d55',
      upper: 'dash:#d7c8ac',
      side: [4.9, 6.7, 'hip'],
      garden: 'hedge',
      drive: 'none',
      porch: 'hood',
      homes: [['w136305117', 'R', { paint: '#525f59' }]],
    },
    // East side. The two broad plots above the lane into Brookwood.
    {
      type: 'paleSemi',
      crossing: 5.28,
      edge: 2,
      eaves: 5.7,
      ridge: 7.6,
      depth: 7.9,
      walls: { rear: { lower: [[0.3, 1.3, 2]], door: 0.7 } },
      homes: [
        ['w430114065', 'L', { garden: 'privet', paint: '#323e47' }],
        ['w136305129', 'R', { garden: 'open', drive: 'front', paving: 'block', wall: 'dash:#d1c6ad' }],
      ],
    },
    {
      type: 'baySemi',
      crossing: 5.28,
      edge: 2,
      eaves: 5.9,
      ridge: 7.8,
      depth: 7.1,
      upper: 'render:#d8d5c5',
      bay: { wide: 2.75, apron: 'tile:#795448' },
      homes: [
        ['w430114062', 'L', { garden: 'wall', paint: '#4c5243' }],
        ['w136305135', 'R', { garden: 'hedge', paving: 'gravel', paint: '#71342f' }],
      ],
    },
    // South of the lane the houses narrow to a little under six metres.
    {
      type: 'tallBaySemi',
      crossing: 5.28,
      edge: 2,
      eaves: 6,
      ridge: 7.9,
      depth: 8.45,
      bay: { wide: 2.48, apron: 'render:#dfd9c9' },
      cover: 'plain:#6a5041',
      homes: [
        ['w430114061', 'L', { garden: 'beds', paving: 'flags', porch: 'glazed' }],
        ['w136305120', 'R', { garden: 'privet', wall: 'dash:#c2b599' }],
      ],
    },
    {
      type: 'baySemi',
      crossing: 5.28,
      edge: 2,
      eaves: 6.1,
      ridge: 8,
      depth: 8.7,
      upper: 'dash:#d2c6b1',
      bay: { base: 'brick:#975a45', apron: 'tile:#7b5545' },
      porch: 'recess',
      homes: [
        ['w430114060', 'L', { garden: 'wall', paint: '#742e27' }],
        ['w136305134', 'R', { garden: 'hedge', upper: 'render:#eee9da', paving: 'block' }],
      ],
    },
    {
      type: 'paleSemi',
      crossing: 5.28,
      edge: 2,
      eaves: 6.25,
      ridge: 8.15,
      depth: 8.3,
      bay: { shape: 'square', wide: 2.4, top: 'hood' },
      glazing: 'top',
      upperWindows: [
        [0.21, 0.96, 2],
        [0.71, 1.8, 3],
      ],
      homes: [
        ['w430114057', 'L', { garden: 'wall', drive: 'front', paint: '#244244' }],
        ['w136305139', 'R', { garden: 'hedge', paint: '#373a40' }],
        ['w430114056', 'L', { garden: 'open', drive: 'full', paving: 'block', wall: 'render:#e1d5c4' }],
        ['w136305122', 'R', { garden: 'privet', porch: 'glazed', wall: 'dash:#c6b49a' }],
        ['w430114055', 'L', { garden: 'hedge', porch: 'none', paint: '#8a5141' }],
        ['w136305131', 'R', { garden: 'wall', paving: 'flags', wall: 'render:#d6d5c8' }],
      ],
    },
    // The last two pairs turn at the kink opposite the parade.
    {
      type: 'tallBaySemi',
      crossing: 5.28,
      edge: 2,
      eaves: 6.2,
      ridge: 8.15,
      depth: 8.2,
      cover: 'plain:#624739',
      quoins: false,
      stackWall: 'brick:#894833',
      homes: [
        ['w430114054', 'L', { garden: 'wall', drive: 'none', paint: '#454c45' }],
        ['w136305123', 'R', { garden: 'hedge', paving: 'block', porch: 'glazed' }],
        ['w430114053', 'L', { garden: 'privet', paint: '#434f5b', wall: 'render:#e8e2d1' }],
        ['w136305127', 'R', { garden: 'open', drive: 'front', paving: 'gravel', wall: 'dash:#d4c4ae' }],
      ],
    },
    // West side, on the private drive south of Warwick Road.
    {
      type: 'bungalow',
      road: 'w122106986',
      edge: 2,
      depth: 8.2,
      eaves: 3.6,
      ridge: 5.7,
      cover: 'plain:#635448',
      wall: 'brick:#a5765b',
      garden: 'beds',
      drive: 'none',
      crossing: 2.05,
      homes: [
        ['w136276436', 'C', { paint: '#584a40', rear: [2.6, 3.3, 'lean'] }],
        [
          'w136276431',
          'C',
          {
            edge: 0,
            depth: 7.8,
            eaves: 3.9,
            ridge: 6.35,
            loft: ['lights'],
            porch: 'gable',
            wall: 'render:#ddd7c6',
          },
        ],
      ],
    },
    {
      type: 'detached',
      crossing: 5.28,
      edge: 0,
      eaves: 5.6,
      ridge: 7.5,
      drive: 'front',
      garden: 'hedge',
      homes: [
        ['w136276430', 'R', { depth: 7.2, paint: '#313a46', porch: 'hood', paving: 'block' }],
        ['w136276435', 'L', { depth: 7.7, wall: 'brick:#a5745e', upper: 'dash:#e1d5bb', garden: 'wall' }],
        [
          'w136276438',
          'L',
          { depth: 8, eaves: 5.5, ridge: 7.1, wall: 'render:#e4d9c0', porch: 'arch', paving: 'gravel' },
        ],
      ],
    },
    {
      type: 'bungalow',
      crossing: 5.28,
      edge: 0,
      depth: 9.2,
      eaves: 3.6,
      ridge: 5.5,
      rear: [2.9, 4.2, 'hip'],
      garden: 'privet',
      drive: 'side',
      paving: 'gravel',
      cover: 'plain:#795341',
      homes: [['w136276437', 'C', { paint: '#713635', wall: 'brick:#9d644d' }]],
    },
    {
      type: 'baySemi',
      crossing: 5.28,
      edge: 0,
      depth: 9.1,
      eaves: 5.7,
      ridge: 8,
      upper: 'render:#e1decf',
      homes: [
        [
          'w136276429',
          'LR',
          {
            each: {
              0: { garden: 'open', drive: 'full', paving: 'block' },
              1: { garden: 'wall', paint: '#244047' },
            },
          },
        ],
      ],
    },
  ],
  blocks: [
    // End-on garage doors face the two service drives.
    [
      'w136276433',
      'store',
      {
        front: 0,
        roof: 'gable',
        ridges: 'across',
        eaves: 2.9,
        ridge: 4.3,
        wall: 'brick:#96604a',
        cover: 'plain:#5f5247',
        street: ['GG'],
        garageDoor: '#685d50',
      },
    ],
    [
      'w136276432',
      'store',
      { front: 0, eaves: 2.55, wall: 'brick:#90624c', street: ['GG'], garageDoor: '#d4cfc3' },
    ],
    [
      'w136276439',
      'courtFlats',
      {
        front: 2,
        // Meet the square end of the paved drive w122106965 at its own
        // angle, about 1.75 m beyond the standard doorstep path.
        paths: [
          [
            [8.27, -0.35],
            [8.2, -5.151],
          ],
        ],
        floors: 2,
        eaves: 6.2,
        ridge: 8.2,
        roof: 'hip',
        cover: 'concrete:#5e5249',
        wall: 'gault:#cbb088',
        bands: [[3.05, 0.14, 'brick:#955f4f']],
        walls: { 2: ['WwgwW', 'WwDwW'], 1: ['nw'], 3: ['wn'], 6: ['WwW', 'wnw'] },
        canopy: 'hood',
      },
    ],
    [
      'w122106977',
      'gardenCourt',
      {
        front: 2,
        // Meet the square end of the shared Brookwood House drive on
        // its axis, with a small overlap under the last flag.
        mitrePaths: true,
        paths: [
          [
            [9.83, -0.02],
            [9.83, -2.4],
            [15.31, -7.04],
            [15.28, -9.11],
          ],
        ],
        floors: 2,
        eaves: 6.6,
        ridge: 8.9,
        wall: 'gault:#d5c49f',
        cover: 'concrete:#4a4b4f',
        bars: [
          { at: [-0.1, 9.94, -0.1, 17.1], ridges: 'across', roof: 'hip', gableEnd: 'front' },
          { at: [9.75, 19.9, -0.1, 17.1], ridges: 'across', roof: 'hip', gableEnd: 'front' },
        ],
        walls: { 2: ['WwwgwwW', 'WwwDwwW'], 0: ['WJwwJW', 'WFwwFW'], 1: ['wwnww'], 3: ['wwnww'] },
        frame: '#eeeae2',
        widths: { 2: [1.3, 1, 1, 1.1, 1, 1, 1.3] },
        canopy: 'none',
      },
    ],
  ],
} satisfies StreetStudy
