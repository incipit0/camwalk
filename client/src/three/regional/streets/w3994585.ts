import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'
import { cream, doors, gault, pale, parkVilla, red, stone, white } from '../victoriaParkParts'

// The green of Victoria Park with the villas around it, the north part of Garden
// Walk, Primrose Croft and the art block of the school behind them.
//
// Seen: two houses of Victoria Park in agents' photographs (not dated, online in
// December 2026, https://www.rightmove.co.uk/properties/171725819 and
// .../156468116): brown gault, two red courses, cogged eaves, a sash over the
// stone bay and a narrow one over the door, circles in some parapets, white paint
// on some bays, blue, black and green doors, ivy, gravel and hedges, and wires
// overhead. No. 103 Garden Walk and its neighbours (.../87570795) show the pairs
// between the wars further north: hipped, in pale gault or white render, with a low
// bay under a small tiled roof. A photograph on the page of Primrose Croft
// (https://www.excelcareholdings.com/care-homes/cambridge/primrose-croft-care-home,
// August 2024) shows the villa: gault, two stone bays through both floors and a
// round-headed stone doorway between them.
//
// Read: the conservation area appraisal of June 2012 describes Victoria Park as
// one design of pairs and detached houses at the end of the nineteenth century,
// with slate roofs, stone bays with parapets, red heads over the windows, round
// doors with keystones, low front walls and many parked cars. In Garden Walk the
// older houses end at No. 46 on the east side and No. 61 on the west.
// https://www.greatercambridgeplanning.org/media/1616/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
// No. 47 is an Edwardian terraced house (Radcliffe & Rust, read in December 2026).
//
// Measured: eaves, ridges, hips, box dormers and rear wings, from the Environment
// Agency 1 m height survey flown on 11 December 2019. The roofs around the green
// lie almost 2 m east of the mapped outlines. The houses follow the map.
//
// Estimates: everything else. That is above all which house has which door, its
// colour and garden, the number of homes in the long terrace, read off its rear
// wings, the fronts of the large pair and of the detached houses in Garden Walk,
// the house at the north end of the green, all but the villa of Primrose Croft,
// the windows of the art block, and the places of cars and poles.
const walk = 'w4076017'

/**
 * Gravel in front without a wall, as in one of the photographs. On the bends the
 * walls of two gardens would cross each other's paths.
 */
const open: HomeChange = { garden: 'open', paving: 'gravel', drive: 'front', bins: false }

/** Older houses of Garden Walk, as in the pairs further south. */
const walkVilla: HomeChange = {
  road: walk,
  eaves: 5.8,
  ridge: 8.2,
  depth: 8.2,
  wall: gault,
  lintel: red,
  arch: 'segment',
  band: red,
  bandAt: [3.4],
  bandHigh: 0.14,
  bandOn: 'front',
  dentil: red,
  cogged: 'eaves',
  panes: [2, 1],
  bay: { paint: '#e6e1d5', base: gault },
  rear: false,
  outrigger: { two: 4.4, one: 2.4 },
  gardenWall: pale,
  screen: true,
}
/** Hipped houses between the wars. */
const tiles = 'concrete:#6a5d4e'
const suburb: HomeChange = {
  road: walk,
  flatBacks: true,
  cover: tiles,
  crest: '#5d5144',
  gutter: '#2f3132',
  trim: '#e6e1d5',
  stackWall: pale,
  stackBand: pale,
  glazing: 'plain',
  porch: 'none',
  screen: true,
}

export default {
  homes: [
    // West side of the green from its south end. The left house of each pair comes first.
    {
      type: 'stoneBayRow',
      ...parkVilla,
      eaves: 5.7,
      ridge: 8.4,
      screen: true,
      homes: [
        [
          'w176482056',
          'R',
          {
            paint: doors[3],
            loft: ['box'],
            outrigger: false,
            rear: [
              [4.6, [5, 6.6, 'shed']],
              [9, 2.7],
            ],
          },
        ],
        [
          'w176482062',
          'L',
          {
            paint: doors[1],
            main: [0, 5.8],
            side: 2.6,
            stackIn: 2.1,
            garden: 'hedge',
            // The kit draws a straight front boundary, and the footway bends here.
            fences: [
              ['hedge', [1.6, -10.35], [4.75, -8.5], 1.2],
              ['hedge', [4.85, -8.45], [8, -7.6], 1.2],
            ],
          },
        ],
        ['w166588887', 'R', { paint: doors[0], loft: ['light'], bay: { roundels: false } }],
        ['w176482036', 'R', { paint: doors[2], garden: 'privet' }],
        ['w176482055', 'L', { paint: doors[4], loft: ['light', 'box'] }],
        ['w166588914', 'R', { paint: doors[1], loft: ['box'], garden: 'hedge' }],
        [
          'w166588796',
          'RLR',
          {
            ridge: 8.2,
            each: {
              0: { paint: doors[5], garden: 'privet' },
              1: { paint: doors[3], loft: ['box'] },
              2: { paint: doors[2], loft: ['light', 'box'] },
            },
          },
        ],
        ['w176482051', 'R', { paint: doors[0], loft: ['box'], bay: { roundels: false }, ...open }],
        ['w176482048', 'L', { paint: doors[1], loft: ['box'], bay: { roundels: false } }],
        ['w176482032', 'R', { paint: doors[4], loft: ['light', 'box'] }],
        ['w176482039', 'L', { paint: doors[3], garden: 'privet' }],
        ['w166588787', 'R', { paint: doors[2], main: [1.4, 6.7], side: 2.6, stackIn: 1.75 }],
        [
          'w166588820',
          'R',
          { paint: doors[1], loft: ['box'], ...open, fences: [['fence', [5.65, 6], [9.05, 12.7], 1.7]] },
        ],
      ],
    },
    // Behind the gap at the north end: two shallow roofs with a lower one between them.
    {
      type: 'infill',
      eaves: 5.5,
      ridge: 6.7,
      depth: 6.2,
      wall: pale,
      cover: tiles,
      crest: '#5d5144',
      frame: '#e8e5dc',
      flatBacks: true,
      lower: [
        [0.36, 1.2, 2],
        [0.76, 2.4, 3],
      ],
      upperWindows: [
        [0.2, 1.2, 2],
        [0.76, 2.4, 3],
      ],
      rear: [
        [3.4, 5.2],
        [12, [5.4, 6.7, 'cross']],
      ],
      garden: 'none',
      homes: [['w166588818', 'L', { edge: 0, paint: doors[1] }]],
    },
    // East side from the north end.
    {
      type: 'stoneBayRow',
      ...parkVilla,
      eaves: 5.7,
      ridge: 8.4,
      screen: true,
      homes: [
        [
          'w166588834',
          'R',
          {
            ridge: 8.1,
            paint: doors[0],
            main: [1.6, 6.9],
            side: false,
            stackIn: 1.95,
            fences: [['fence', [-6.4, 8.5], [1.55, 6.5], 1.7]],
          },
        ],
        ['w176482042', 'R', { ridge: 8.1, paint: doors[2], ...open }],
        ['w176482040', 'L', { ridge: 8.1, paint: doors[1], loft: ['light'], ...open }],
        ['w176482966', 'R', { ridge: 8.2, paint: doors[3], loft: ['box'], ...open }],
        [
          'w176482959',
          'L',
          {
            ridge: 8.2,
            paint: doors[5],
            loft: ['light', 'box'],
            outrigger: false,
            rear: [
              [4.6, [5, 6.6, 'shed']],
              [9, 2.7],
            ],
          },
        ],
        [
          'w176482957',
          'R',
          { paint: doors[4], loft: ['box'], bay: { roundels: false }, ...open, drive: 'none' },
        ],
        ['w176482956', 'L', { paint: doors[1], loft: ['box'], bay: { roundels: false }, garden: 'hedge' }],
        [
          'w176482955',
          'R',
          {
            paint: doors[0],
            loft: ['box'],
            outrigger: false,
            rear: [
              [4.6, [5, 6.6, 'shed']],
              [9, 2.7],
            ],
          },
        ],
        ['w176482952', 'L', { paint: doors[2], loft: ['light', 'box'], garden: 'privet' }],
        [
          'w176482971',
          'R',
          {
            paint: doors[3],
            loft: ['box'],
            outrigger: false,
            rear: [
              [4.6, [5, 6.6, 'shed']],
              [9, 2.7],
            ],
          },
        ],
        ['w176482970', 'L', { paint: doors[3], loft: ['box'], garden: 'hedge' }],
        ['w176482969', 'R', { paint: doors[1], loft: ['light', 'box'] }],
        ['w176482965', 'L', { paint: doors[4], loft: ['box'], garden: 'privet' }],
        ['w166588816', 'L', { paint: doors[2], loft: ['box'], bay: { roundels: false } }],
        [
          'w166588934',
          'LRL',
          {
            each: {
              0: { paint: doors[1], loft: ['box'], garden: 'hedge' },
              1: { paint: doors[0], loft: ['light'] },
              2: { paint: doors[5], loft: ['box'] },
            },
          },
        ],
        // As deep and high as its right half, which another file lists.
        ['w176482964', 'R', { eaves: 5.8, depth: 7.3, paint: doors[3], loft: ['box'] }],
      ],
    },

    // Garden Walk, west side from the south.
    {
      type: 'stoneBayRow',
      ...walkVilla,
      homes: [
        ['w176504605', 'R', { setBack: 1, depth: 8.6, paint: doors[1], loft: ['box'], bay: { wide: 2 } }],
        ['w176504603', 'L', { setBack: 1, depth: 8.6, paint: doors[2], garden: 'hedge', bay: { wide: 2 } }],
        [
          'w166588800',
          'C',
          {
            edge: 4,
            setBack: 1,
            depth: 9.2,
            ridge: 8.6,
            paint: doors[0],
            bay: { twin: true, at: 0.81 },
            lower: [],
            upperWindows: [
              [0.19, 1, 1],
              [0.5, 0.8, 1],
              [0.81, 1, 1],
            ],
            stack: 'both',
            rear: [
              [10, [4.2, 5.4, 'gable']],
              [20, [2.7, 5.6, 'gable']],
            ],
            outrigger: false,
          },
        ],
      ],
    },
    // Narrow flats with their end to the street.
    {
      type: 'infill',
      road: walk,
      edge: 0,
      setBack: 0.8,
      depth: 15.4,
      ridges: 'each',
      eaves: 5.8,
      ridge: 6.7,
      wall: pale,
      cover: tiles,
      crest: '#5d5144',
      frame: '#e8e5dc',
      flatBacks: true,
      lower: [[0.68, 1.1, 2]],
      upperWindows: [[0.5, 1.5, 2]],
      garden: 'open',
      homes: [['w166588799', 'L', { paint: doors[1] }]],
    },
    {
      type: 'stoneBayRow',
      ...walkVilla,
      homes: [
        ['w166588892', 'L', { setBack: 0.5, depth: 9.4, paint: doors[3], loft: ['box'] }],
        ['w176504593', 'R', { depth: 8.6, paint: doors[4], garden: 'privet' }],
        ['w176504592', 'L', { depth: 8.6, paint: doors[1] }],
        ['w166588794', 'L', { ridge: 7.8, depth: 7.8, roof: 'hip', paint: doors[2], garden: 'hedge' }],
        ['w176504597', 'R', { depth: 8.6, paint: doors[0], coat: cream }],
        ['w176504596', 'L', { depth: 8.6, paint: doors[1], loft: ['box'] }],
        [
          'w176504602',
          'R',
          {
            ridge: 8,
            depth: 7.8,
            paint: doors[5],
            main: [1, 6.2],
            side: [2.6, 4, 'lean'],
            stackIn: 1.35,
            garden: 'hedge',
          },
        ],
        ['w176504604', 'L', { ridge: 8, depth: 7.8, paint: doors[3] }],
        // Nos. 45 or 47 to 61.
        [
          'w166588863',
          'RLRLRLRLR',
          {
            edge: 2,
            depth: 7.8,
            ridge: 8,
            bay: { wide: 2 },
            each: {
              0: { paint: doors[2] },
              1: { paint: doors[1], garden: 'hedge' },
              2: { paint: doors[0], coat: white },
              3: { paint: doors[3] },
              4: { paint: doors[4], loft: ['light'], garden: 'privet' },
              5: { paint: doors[1] },
              6: { paint: doors[5] },
              7: { paint: doors[0], loft: ['box'] },
              8: { paint: doors[2], garden: 'hedge' },
            },
          },
        ],
      ],
    },
    // House and garages in the yard behind.
    {
      type: 'infill',
      road: walk,
      edge: 0,
      eaves: 5.6,
      ridge: 5.6,
      cover: 'felt',
      wall: stone,
      frame: '#3b3f43',
      flatBacks: true,
      side: 2.5,
      garden: 'none',
      homes: [['w977014598', 'R', { paint: doors[1] }]],
    },
    { type: 'garage', road: walk, homes: [['w1448084887', 'C', { edge: 0, eaves: 2.5, ridge: 2.5 }]] },

    // Garden Walk, east side from the south.
    {
      type: 'lowBungalow',
      ...suburb,
      setBack: 0.6,
      depth: 8.2,
      eaves: 2.7,
      ridge: 4.7,
      wall: pale,
      garden: 'hedge',
      homes: [['w166588927', 'L', { edge: 2, paint: doors[2] }]],
    },
    {
      type: 'detached',
      ...suburb,
      setBack: 0.8,
      depth: 8,
      eaves: 5.4,
      ridge: 7.3,
      wall: stone,
      porch: 'gable',
      bay: { top: 'hip', wide: 2.6, at: 0.8 },
      lower: [[0.2, 1.8, 3]],
      upperWindows: [
        [0.2, 1.6, 3],
        [0.5, 0.7, 1],
        [0.8, 1.6, 3],
      ],
      rear: 2.7,
      stackIn: 2.4,
      pots: 3,
      garden: 'hedge',
      homes: [['w166588812', 'C', { edge: 4, paint: doors[0] }]],
    },
    {
      type: 'stoneBayRow',
      ...walkVilla,
      setBack: 0.9,
      depth: 7.6,
      eaves: 5.9,
      ridge: 8.1,
      homes: [
        ['w191231153', 'R', { edge: 2, paint: doors[1], bay: { wide: 2 } }],
        ['w166588841', 'L', { edge: 4, paint: doors[3], bay: { wide: 2 } }],
        ['w166588932', 'R', { edge: 4, roof: 'hip', depth: 8.4, paint: doors[4], bay: { wide: 2 } }],
        [
          'w191231149',
          'L',
          { edge: 4, roof: 'hip', depth: 8.4, paint: doors[2], bay: { wide: 2 }, garden: 'hedge' },
        ],
      ],
    },
    {
      type: 'detached',
      ...suburb,
      edge: [2, 4],
      fill: true,
      depth: 8.8,
      eaves: 5.4,
      ridge: 7.7,
      wall: pale,
      porch: 'hood',
      bay: { top: 'hip', wide: 2.5, at: 0.76 },
      lower: [[0.38, 1, 2]],
      upperWindows: [
        [0.13, 0.9, 1],
        [0.38, 1, 2],
        [0.76, 1.8, 3],
      ],
      rear: 2.7,
      stackIn: 2.4,
      pots: 3,
      garden: 'wall',
      gardenWall: pale,
      homes: [['w166588822', 'L', { paint: doors[3] }]],
    },
    // Large pair with steep roofs. A lower range closes the yard behind it.
    {
      type: 'gabledVilla',
      road: walk,
      setBack: 0.4,
      eaves: 6.3,
      ridge: 10.6,
      depth: 8.6,
      wall: gault,
      stackWall: gault,
      lintel: red,
      band: red,
      crest: '#5e5f62',
      finial: '#5e5f62',
      crested: false,
      sill: '#ddd8ca',
      trim: '#dcd8cb',
      frame: '#eeece4',
      bay: { paint: '#e6e1d5', base: stone, apron: stone },
      gables: [{ wide: 3.8, wall: gault, window: [1, 1] }],
      gardenWall: pale,
      homes: [
        [
          'w191231148',
          'L',
          {
            edge: 10,
            paint: doors[0],
            main: [0, 7],
            side: false,
            add: [
              { at: [-1.2, 0.02, 6.4, 8.6], wing: 6.2 },
              { at: [-1.15, 6.93, 8.6, 17.2], wing: 6.2 },
              { at: [-0.55, 6.93, 17.2, 24.7], wing: [5.4, 7.2, 'cross'] },
            ],
          },
        ],
        [
          'w191231150',
          'R',
          {
            edge: 8,
            paint: doors[2],
            main: [0, 10.2],
            side: false,
            add: [
              { at: [10.2, 13.2, 5, 9], wing: 2.8 },
              { at: [0, 10.2, 8.6, 17.2], wing: 6.2 },
              { at: [0, 10.2, 17.2, 24.5], wing: [5.4, 7.2, 'cross'] },
            ],
            door: 3.95,
            lower: [[0.47, 1, 1]],
            upperWindows: [
              [0.3, 0.85, 1],
              [0.47, 1, 1],
            ],
          },
        ],
      ],
    },
    // Heyford House, No. 46.
    {
      type: 'stoneBayRow',
      ...walkVilla,
      edge: 8,
      setBack: 0.8,
      depth: 8.8,
      roof: 'hip',
      main: [-0.3, 10.2],
      side: [4.3, 5.6, 'cross'],
      paint: doors[1],
      door: 5.1,
      bay: { at: 0.61, wide: 2.5 },
      gables: [{ wide: 3.4, wall: gault }],
      lower: [[0.14, 1.5, 2]],
      upperWindows: [
        [0.14, 1.1, 1],
        [0.38, 0.8, 1],
        [0.61, 1.1, 1],
      ],
      stack: 'middle',
      outrigger: false,
      garden: 'privet',
      // Across the wide gap to the next house north.
      fences: [['fence', [-19, 4], [-0.4, 4], 1.7]],
      homes: [['w166588920', 'C']],
    },
    // Between the wars. The left half of the northern pair is outside this part.
    {
      type: 'paleSemi',
      ...suburb,
      setBack: 0.8,
      depth: 8.4,
      eaves: 5.6,
      ridge: 8.3,
      wall: pale,
      bay: { top: 'hip', wide: 2.1, at: 0.66 },
      upperWindows: [
        [0.17, 0.5, 1],
        [0.66, 1.15, 2],
      ],
      rear: 2.6,
      garden: 'open',
      drive: 'front',
      paving: 'concrete',
      homes: [
        ['w166588912', 'L', { edge: 2, wall: stone, paint: doors[1] }],
        ['w191212696', 'R', { edge: 2, paint: doors[3], garden: 'hedge', drive: 'none' }],
        ['w191212701', 'R', { edge: 2, paint: doors[2] }],
      ],
    },
  ],

  blocks: [
    // The old villa is the part with the bays. The rest was added for the home.
    [
      'w176488467',
      'courtFlats',
      {
        front: 0,
        floors: 2,
        eaves: 5.7,
        ridge: 8.6,
        wall: pale,
        cover: tiles,
        crest: '#5d5144',
        gutter: '#2f3132',
        lintel: red,
        bands: [],
        gablePosts: false,
        canopy: 'hood',
        door: '#6f2f2c',
        bay: [2.9, 0.8],
        street: ['w', 'w'],
        bars: [
          { at: [5, 59.4, -0.7, 8.7], ridges: 'along' },
          { at: [-0.2, 5, -0.2, 8.7], roof: 'flat', eaves: 2.9 },
          { at: [24.6, 32.6, -8.9, -0.6], roof: 'flat', eaves: 4.4 },
          { at: [16, 30.6, -19.1, -5.6], roof: 'hip', eaves: 5.9, ridge: 7.2, cover: 'slate:#66686c' },
          { at: [30.6, 40.8, -19.1, -8.5], roof: 'flat', eaves: 3 },
        ],
        walls: {
          3: ['C.w.C', 'C.D.C'],
          5: ['w', 'w'],
        },
        usual: ['w'],
      },
    ],
    [
      'w1210944361',
      'councilFlats',
      {
        front: 0,
        floors: 2,
        eaves: 7.1,
        ridge: 8.8,
        wall: 'brick:#8d6351',
        cover: tiles,
        crest: '#5d5144',
        bars: [
          { at: [-0.2, 40.1, 0, 9.3], ridges: 'along' },
          { at: [-0.2, 7.7, 9.2, 12.3], roof: 'flat', eaves: 7.1 },
          { at: [24, 30.1, 8.3, 14.1], roof: 'flat', eaves: 5.4 },
        ],
        street: ['W'],
        usual: ['W'],
        pitch: 3.6,
        sizes: { W: [2.7, 1.9, 4] },
        paths: false,
      },
    ],
  ],

  // Cars stand all round the green, at its kerb.
  parking: [
    [0, 6.5, 1.9, 2],
    [0, 13, 1.9, 0],
    [3, 3.5, 1.9, 1],
    [3, 11, 1.9, 4],
    [4, 6.5, 1.9, 3],
    [5, 5, 1.9, 0],
    [16, 5, 1.9, 5],
    [16, 12.5, 1.9, 1],
    [17, 6.5, 1.9, 2],
    [18, 6, 1.9, 4],
    [19, 6, 1.9, 0],
    [20, 7, 1.9, 3],
    [21, 8, 1.9, 1],
  ],
  posts: [
    [3, -1, 8, 'pole'],
    [17, -1, 7, 'pole'],
    [1, -1, 3, 'lamp'],
    [11, -1, 1.8, 'lamp'],
    [20, -1, 5, 'lamp'],
  ],
} satisfies StreetStudy
