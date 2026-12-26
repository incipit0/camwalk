import type { StreetStudy } from '../streetStudies'

// Gilbert Road, south side between Histon and Colwyn, and the house down
// the concrete drive w175077687. The parallel paving-stone path w126946639
// sets the depth of the front gardens. OSM 16 Dec 2026, EA regional 1 m
// ranges, matched at party walls. w165396580 shares its neighbour's ridge.
// Street comparisons, not identification of individual plots:
// Stock brick, render, tiled roofs, unequal extensions and dormers
// https://democracy.cambridge.gov.uk/documents/s2504/Item%203b%2010-0795-FUL%20Report.pdf (2010)
// 1930s rendered pair with a wide bay
// https://assets.savills.com/properties/GBCARSCAS180155/CAS180155_CAS18001615.PDF (2018).
// Bay shapes, doors, drives and colours estimated. The last two broad
// outlines are treated as pairs like the divided ones to their west.

// Allow 39 cm beyond the edge of the drives to meet the slight bend
// in w126946639. The side drives join the same strip at the house.
const gilbert = { road: 'w37632869', crossing: 4.69 }
const stock = 'gault:#c2ab80'
const russet = 'brick:#955b46'
const white = 'render:#e6e1d4'
const cream = 'dash:#d7c8ab'
const tile = 'plain:#5f493d'
const sage = '#495c4c'
const blue = '#323e53'

export default {
  homes: [
    // Facing south from the footway, go from west (right) to east.
    {
      type: 'baySemi',
      ...gilbert,
      eaves: 5.45,
      ridge: 8.15,
      depth: 9.25,
      wall: russet,
      upper: cream,
      stackWall: russet,
      cover: tile,
      porch: 'arch',
      bay: { wide: 2.85, apron: white, top: 'hip' },
      rear: [2.55, 3.4, 'lean'],
      homes: [
        ['w1443092913', 'R', { edge: 3, garden: 'hedge', paving: 'gravel', paint: sage }],
        ['w165396571', 'L', { edge: 5, garden: 'wall', gardenWall: russet, paving: 'block', paint: '#7f392e' }],
      ],
    },
    // These two fronts both step forward beside the party wall.
    {
      type: 'wingPair',
      ...gilbert,
      eaves: 5.85,
      ridge: 8.1,
      depth: 9.1,
      stack: 'far',
      wall: stock,
      upper: white,
      cover: 'plain:#6e4e3e',
      quoins: false,
      porch: 'hood',
      front: {
        eaves: 5.4,
        ridge: 6.85,
        roof: 'hip',
        wall: white,
        walls: { front: { lower: [[0.5, 2.35, 4]], upper: [[0.5, 2.1, 3]] } },
      },
      rear: [2.6, 3.45, 'lean'],
      homes: [
        ['w165396563', 'R', { edge: [3, 5], garden: 'privet', paint: blue, paving: 'flags' }],
        [
          'w1443092912',
          'L',
          { edge: [1, 3], garden: 'open', drive: 'full', paint: sage, paving: 'block', loft: ['light'] },
        ],
      ],
    },
    {
      type: 'paleSemi',
      ...gilbert,
      eaves: 5.65,
      ridge: 7.8,
      depth: 9.4,
      wall: stock,
      upper: white,
      stackWall: stock,
      cover: tile,
      porch: 'arch',
      doorStyle: 'stained',
      bay: { wide: 2.85, top: 'hip', apron: white },
      upperWindows: [
        [0.22, 1.2, 2],
        [0.71, 2, 3],
      ],
      homes: [
        [
          'w165396580',
          'R',
          { edge: 1, garden: 'hedge', paving: 'concrete', paint: sage, rear: [2.6, 3.5, 'lean'] },
        ],
        [
          'w1443092911',
          'L',
          {
            edge: 3,
            garden: 'wall',
            drive: 'front',
            paving: 'gravel',
            paint: '#7d3c35',
            rear: [
              [3.2, [5.1, 6.5, 'hip']],
              [5.5, 2.8],
            ],
          },
        ],
      ],
    },
    // A substantial side addition and its narrower neighbour.
    {
      type: 'baySemi',
      ...gilbert,
      eaves: 5.55,
      ridge: 7.4,
      depth: 8.9,
      wall: russet,
      upper: 'dash:#d5ccba',
      cover: 'plain:#58473e',
      bay: { wide: 2.65, apron: white },
      rear: [2.5, 3.3, 'lean'],
      homes: [
        [
          'w1443092910',
          'R',
          {
            edge: 1,
            main: [3.1, 10.6],
            stackIn: 3.42,
            door: 4.25,
            upperWindows: [[0.4, 1, 2]],
            side: { eaves: 2.6, ridge: 3.5, roof: 'lean', garage: true, paint: '#48514b' },
            garden: 'open',
            drive: 'full',
            paving: 'block',
            paint: sage,
          },
        ],
        ['w165396562', 'L', { edge: 3, garden: 'hedge', drive: 'front', paving: 'concrete', paint: blue }],
      ],
    },
    {
      type: 'tiledSemi',
      ...gilbert,
      edge: 3,
      eaves: 5.35,
      ridge: 7.7,
      depth: 8.55,
      upper: cream,
      cover: tile,
      bay: { wide: 2.8, apron: 'tile:#844a3a' },
      rear: [2.55, 3.35, 'lean'],
      homes: [
        ['w165396558', 'R', { garden: 'privet', paving: 'flags', paint: '#272f3b' }],
        [
          'w1443092909',
          'L',
          { garden: 'wall', drive: 'front', paving: 'gravel', paint: '#884138', porch: 'arch' },
        ],
      ],
    },
    // The concrete lane separates these from the preceding five pairs.
    {
      type: 'paleSemi',
      ...gilbert,
      edge: 1,
      depth: 8.9,
      wall: stock,
      upper: white,
      cover: 'plain:#644b41',
      porch: 'hood',
      stackWall: stock,
      bay: { wide: 2.6, shape: 'bow', top: 'flat' },
      upperWindows: [
        [0.24, 1.2, 2],
        [0.7, 1.9, 3],
      ],
      homes: [
        [
          'w165396557',
          'LR',
          {
            eaves: 5.4,
            ridge: 7.4,
            each: {
              0: { garden: 'hedge', paint: blue, drive: 'front' },
              1: { garden: 'wall', paving: 'block', drive: 'front', paint: '#a4aca1' },
            },
          },
        ],
        [
          'w165396585',
          'LR',
          {
            eaves: 5.7,
            ridge: 7.5,
            depth: 8.8,
            each: {
              0: { garden: 'open', drive: 'full', paving: 'block', paint: sage },
              1: { garden: 'privet', paving: 'gravel', paint: '#923d31' },
            },
          },
        ],
      ],
    },
  ],
  blocks: [
    // Three interconnected wings behind Gilbert Road. The regional
    // composite places the eaves well below a full upper floor.
    [
      'w175077688',
      'store',
      {
        front: 7,
        eaves: 3.6,
        ridge: 6.7,
        roof: 'hip',
        overhang: 0.32,
        wall: stock,
        cover: tile,
        frame: '#ebe9df',
        door: '#354543',
        trim: '#eeeae1',
        gutter: '#373938',
        canopy: 'hood',
        walls: {
          1: ['WwWW'],
          2: ['wnW'],
          3: ['nWWn'],
          4: ['WwW'],
          5: ['wWnw'],
          7: ['wnDn'],
          9: ['WwnwW'],
          10: ['nW'],
        },
        usual: ['w'],
        pitch: 3.3,
        sizes: { W: [2.05, 1.5, 3] },
        roofLights: 5,
        mitrePaths: true,
        paths: [
          [
            [4.82, 0],
            [4.82, -5.4],
            [5.98, -9.05],
          ],
        ],
      },
    ],
    [
      'w175207046',
      'store',
      {
        front: 0,
        eaves: 2.55,
        ridge: 3.65,
        roof: 'gable',
        cover: tile,
        wall: stock,
        garageDoor: '#596456',
        walls: { 0: ['GGGL'] },
      },
    ],
  ],
} satisfies StreetStudy
