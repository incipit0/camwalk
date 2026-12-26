import type { StreetStudy } from '../streetStudies'

// Stretten Avenue from Gilbert Road to the south side of Hale Avenue.
// OSM 16 Dec 2026 and the EA regional 1 m survey. Each pair shares a
// representative eave and ridge where the two estimates differ or one
// half has no fit. A missing height is estimated from the adjoining pair.
//
// Studio Undercover, 72 Stretten Avenue, Sep 2024, pp. 5–7. The local
// survey describes hipped clay roofs, projecting bays, a mix of stock,
// red brick and render, frequent loft conversions and gabled corners.
// https://docs.planning.org.uk/20240916/179/SJNMFVDXGWE00/szbhljm0p82rmhq2.pdf#page=5
// Cambridge City Council, 26 June 2012, pp. 136–137, for the older
// Stretten, Hale and Harvey Goodwin circuit. Dates of individual pairs
// are uncertain. The two accounts cover different lengths of the street.
// https://democracy.cambridge.gov.uk/documents/g712/Public%20reports%20pack%2026th-Jun-2012%2016.00%20Environment%20Scrutiny%20Committee.pdf?T=10#page=144
// Specific doors, extensions, finishes and boundaries are estimates.
// The mapped paths either side of the 7.2 m carriageway are asphalt.
// Lamp and pole positions are estimated between the drive openings.
// The separate Stretten paths leave 28 cm beyond most garden gates.
// Carry these aprons 36 cm past their old ends, under the pavement lip.
const crossing = 4.97
const pale = 'gault:#c5b389'
const red = 'brick:#99614e'
const lime = 'render:#e8e5da'
const tile = 'plain:#644b3a'
const brown = 'plain:#584439'
const shell = 'render:#dbd3ba'
const north = {
  crossing,
  cover: tile,
  wall: pale,
  stackWall: 'gault:#ae9872',
  porch: 'hood',
  drive: 'front',
  gutter: '#373537',
} as const
const canted = { shape: 'canted', lights: 3, wide: 2.35, out: 0.56, top: 'hip' } as const

export default {
  tarmac: true,
  posts: [
    [9, 1, 88, 'lamp'],
    [9, 1, 112, 'pole'],
    [10, 1, 12, 'lamp'],
    [10, 1, 68, 'lamp'],
    [10, -1, 86, 'pole'],
    [10, 1, 99.6, 'lamp'],
    [13, -1, 20.3, 'lamp'],
    [13, -1, 47.4, 'pole'],
    [13, -1, 74.6, 'lamp'],
    [14, 1, 42, 'lamp'],
  ],
  homes: [
    // The deep pair and garage at the north end of the west side.
    {
      type: 'garage',
      crossing,
      edge: 0,
      wall: 'brick:#996d54',
      paint: '#667170',
      garden: 'open',
      drive: 'full',
      paving: 'concrete',
      homes: [['w169320778', 'CC']],
    },
    {
      type: 'quoinedSemi',
      crossing,
      edge: 0,
      eaves: 6,
      ridge: 8.15,
      depth: 8.4,
      rear: [2.55, 3.4, 'lean'],
      cover: brown,
      homes: [
        ['w175583606', 'R', { garden: 'hedge', drive: 'front', paint: '#32514b' }],
        ['w169320768', 'L', { garden: 'wall', drive: 'front', loft: ['box'], wall: 'gault:#b8a580' }],
      ],
    },
    // The narrow pairs step back by 2.5 m, then forward again opposite
    // the northern end of the allotment gardens. Low box and canted bays.
    {
      type: 'councilRow',
      ...north,
      edge: 0,
      eaves: 6.05,
      ridge: 7.7,
      depth: 7.8,
      homes: [
        ['w175583599', 'R', { garden: 'wall', paving: 'block', paint: '#4b5754' }],
        ['w169320762', 'L', { garden: 'hedge', wall: lime, porch: 'glazed', paving: 'concrete' }],
      ],
    },
    {
      type: 'councilRow',
      ...north,
      edge: 0,
      eaves: 6,
      ridge: 7.6,
      depth: 7.7,
      bay: canted,
      homes: [
        ['w175583614', 'R', { garden: 'privet', paving: 'gravel', loft: ['light'] }],
        ['w169320777', 'L', { wall: shell, garden: 'hedge', paving: 'block', paint: '#67372d' }],
      ],
    },
    {
      type: 'councilRow',
      ...north,
      edge: 0,
      eaves: 6,
      ridge: 7.55,
      depth: 7.6,
      cover: brown,
      homes: [
        ['w175583604', 'R', { garden: 'hedge', paving: 'concrete', wall: red }],
        ['w169320766', 'L', { garden: 'open', divider: 'hedge', paving: 'gravel', wall: lime, loft: ['box'] }],
      ],
    },
    {
      type: 'councilPlain',
      ...north,
      edge: 0,
      eaves: 5.6,
      ridge: 7.45,
      depth: 7.8,
      wall: shell,
      homes: [
        ['w175583601', 'R', { porch: 'glazed', garden: 'wall', paving: 'block' }],
        ['w169320769', 'L', { garden: 'privet', paving: 'concrete', wall: lime, paint: '#404d3b' }],
      ],
    },
    {
      type: 'councilRow',
      ...north,
      edge: 0,
      eaves: 6,
      ridge: 7.7,
      depth: 7.5,
      bay: canted,
      homes: [
        ['w175583617', 'R', { garden: 'picket', paint: '#51402e', paving: 'gravel' }],
        ['w169320763', 'L', { garden: 'hedge', paving: 'concrete', wall: 'render:#e4ddc9' }],
      ],
    },
    {
      type: 'councilRow',
      ...north,
      edge: 0,
      eaves: 6.05,
      ridge: 7.7,
      depth: 7.4,
      wall: red,
      homes: [
        ['w169320764', 'R', { garden: 'wall', paving: 'block', loft: ['box'] }],
        ['w175583616', 'L', { garden: 'hedge', wall: lime, paving: 'gravel', porch: 'glazed' }],
      ],
    },
    {
      type: 'councilRow',
      ...north,
      edge: 0,
      eaves: 5.8,
      ridge: 7.6,
      depth: 7.2,
      bay: canted,
      cover: brown,
      homes: [
        ['w175583608', 'R', { garden: 'hedge', paint: '#4b5d63', paving: 'concrete' }],
        ['w169320776', 'L', { garden: 'privet', flank: 'hedge', wall: shell, paving: 'block' }],
      ],
    },

    // East side, from the Gilbert Road gardens. The adjoining narrow
    // retail footprint w175584096 is the cycle workshop. The Feb 2024
    // drainage report for 104 (fig. 1) shows the relationship of the plots.
    // A proposed replacement for 104 is not assumed to have been built.
    // https://docs.planning.org.uk/20240307/179/S9TMO9DXMLV00/efj6fydnwldjayqs.pdf#page=8
    {
      type: 'paleSemi',
      crossing,
      edge: 2,
      eaves: 5.7,
      ridge: 7.6,
      depth: 7.7,
      cover: tile,
      drive: 'front',
      bay: { ...canted, wide: 2.65 },
      homes: [
        ['w175584097', 'L', { garden: 'wall', flank: 'hedge', paint: '#374642', paving: 'block', wall: pale }],
        ['w169320773', 'R', { garden: 'open', paving: 'concrete', wall: lime, paint: '#773721' }],
      ],
    },
    {
      type: 'councilRow',
      ...north,
      edge: 2,
      eaves: 6.1,
      ridge: 7.7,
      depth: 7.6,
      cover: brown,
      homes: [
        ['w175585101', 'L', { garden: 'wall', paving: 'block', paint: '#443733' }],
        ['w169320775', 'R', { garden: 'open', paving: 'gravel', upper: lime, loft: ['box'] }],
      ],
    },
    {
      type: 'councilRow',
      ...north,
      edge: 2,
      eaves: 6,
      ridge: 7.8,
      depth: 7.05,
      bay: canted,
      wall: lime,
      homes: [
        ['w175585106', 'L', { garden: 'privet', paving: 'block', porch: 'glazed' }],
        ['w169320767', 'R', { garden: 'picket', paint: '#263f4b', paving: 'concrete' }],
      ],
    },
    {
      type: 'councilRow',
      ...north,
      edge: 2,
      eaves: 5.9,
      ridge: 7.7,
      depth: 7.45,
      wall: red,
      homes: [
        ['w169320774', 'L', { garden: 'hedge', paving: 'gravel', loft: ['box'] }],
        ['w175585109', 'R', { garden: 'wall', paving: 'concrete', wall: shell, paint: '#4f614f' }],
      ],
    },
    {
      type: 'councilPlain',
      ...north,
      edge: 2,
      eaves: 6,
      ridge: 7.7,
      depth: 7.5,
      cover: brown,
      homes: [
        ['w175585093', 'L', { garden: 'wall', paint: '#7b3e2b', paving: 'block' }],
        ['w169320772', 'R', { garden: 'hedge', wall: lime, porch: 'gable', paving: 'gravel' }],
      ],
    },
    {
      type: 'councilRow',
      ...north,
      edge: 2,
      eaves: 6,
      ridge: 7.7,
      depth: 7.5,
      bay: canted,
      homes: [
        ['w169320765', 'L', { garden: 'privet', paving: 'concrete', wall: shell }],
        ['w175585096', 'R', { garden: 'open', paving: 'block', wall: 'gault:#bfa778', paint: '#4b575b' }],
      ],
    },
    {
      type: 'councilRow',
      ...north,
      edge: 2,
      eaves: 6.25,
      ridge: 7.9,
      depth: 7.7,
      bay: canted,
      homes: [
        ['w169320771', 'L', { garden: 'hedge', paving: 'gravel', paint: '#304a56' }],
        ['w175585099', 'R', { garden: 'wall', flank: 'hedge', paving: 'block', wall: lime, loft: ['box'] }],
      ],
    },

    // Akeman Street. The pair turns obliquely to the crossroads. Edge 7
    // is its west gable. The back wing is centred across the party wall.
    // The angled mouths at w126946611 are in strettenApproaches.
    {
      type: 'postWarSemi',
      road: 'w1080793158',
      edge: 0,
      eaves: 5.7,
      ridge: 7.7,
      depth: 7.8,
      wall: 'gault:#bdac89',
      cover: brown,
      porch: 'hood',
      rear: [2.65, 3.35, 'hip'],
      plot: 6.9,
      drive: 'front',
      homes: [
        [
          'w136869006',
          'LR',
          {
            each: {
              0: { garden: 'hedge', paving: 'concrete' },
              1: { wall: shell, garden: 'wall', paving: 'gravel' },
            },
          },
        ],
      ],
    },
    // East side south of Bateson. The detached, gabled infill is already
    // on the 2026 map. Its clipped plan retains the diagonal plot line.
    {
      type: 'infill',
      crossing,
      edge: 3,
      eaves: 5.55,
      ridge: 7.9,
      roof: 'gable',
      wall: pale,
      upper: lime,
      frame: '#404647',
      cover: brown,
      porch: 'recess',
      garden: 'beds',
      drive: 'front',
      paving: 'block',
      lower: [
        [0.45, 1.6, 2],
        [0.79, 1.4, 2],
      ],
      upperWindows: [
        [0.19, 0.95, 1],
        [0.49, 1.4, 2],
        [0.82, 1.3, 2],
      ],
      loft: ['lights', 'box'],
      homes: [['w1435957578', 'L']],
    },
    {
      type: 'hoodedRow',
      crossing,
      edge: 2,
      eaves: 5.45,
      ridge: 7.8,
      depth: 8.1,
      cover: tile,
      drive: 'front',
      homes: [
        ['w169444720', 'L', { garden: 'hedge', paint: '#3a5048', paving: 'gravel' }],
        ['w175585103', 'R', { garden: 'wall', upper: lime, porch: 'hood', paving: 'concrete' }],
      ],
    },
    {
      type: 'paleSemi',
      crossing,
      edge: 2,
      eaves: 5.05,
      ridge: 7.5,
      depth: 7.9,
      cover: brown,
      drive: 'front',
      homes: [
        ['w169444697', 'L', { garden: 'wall', paint: '#4c4b49', paving: 'block' }],
        ['w175585100', 'R', { garden: 'hedge', wall: shell, paving: 'gravel', loft: ['box'] }],
      ],
    },
    // Two small, untyped rectangles behind that pair, 21 and 10 m².
    // Both stores open east into the garden, away from the narrow rear gap.
    {
      type: 'shed',
      edge: 0,
      homes: [
        [
          'w1448320752',
          'L',
          { eaves: 2.2, ridge: 2.8, wall: 'brick:#986951', cover: 'concrete:#5d5351', lower: [[0.71, 1.1, 2]] },
        ],
        ['w1448320753', 'R', { paint: '#58655a' }],
      ],
    },
    {
      type: 'baySemi',
      crossing,
      edge: 4,
      eaves: 5.1,
      ridge: 7.5,
      depth: 8.9,
      cover: tile,
      homes: [
        ['w169444701', 'L', { garden: 'hedge', drive: 'front', paving: 'concrete', rear: [2.6, 3.35, 'lean'] }],
        [
          'w175585107',
          'R',
          { garden: 'wall', drive: 'front', paving: 'block', upper: lime, side: 2.65, rear: 2.8 },
        ],
      ],
    },
    {
      type: 'bungalow',
      crossing,
      edge: 2,
      eaves: 3.5,
      ridge: 5.3,
      depth: 10.6,
      rear: 2.8,
      wall: 'brick:#a27058',
      cover: 'concrete:#62544a',
      garden: 'open',
      drive: 'full',
      paving: 'block',
      homes: [['w169444709', 'C']],
    },
    // Shallow thresholds opposite Hale. Keep the mapped footway clear
    // of porches. The round-ended outline is in the garden at the rear.
    // These wall-to-pavement strips have no gate. Set their road offsets
    // along w128363775, which bends away from the street towards the south.
    {
      type: 'postWarSemi',
      footway: 5.85,
      eaves: 5.85,
      ridge: 8.05,
      depth: 9,
      roof: 'hip',
      cover: brown,
      porch: 'recess',
      garden: 'paved',
      drive: 'none',
      wall: pale,
      homes: [
        [
          'w169444706',
          'L',
          {
            edge: 10,
            rear: [
              [3.3, [5.1, 5.85, 'hip']],
              [5.15, { eaves: 2.6, glazed: true }],
            ],
            paint: '#304759',
          },
        ],
        ['w175585095', 'R', { edge: 6, side: 2.7, rear: [2.6, 3.6, 'lean'], wall: lime }],
      ],
    },
    {
      type: 'postWarSemi',
      footway: 5.82,
      edge: 3,
      eaves: 5.8,
      ridge: 7.9,
      // The front turns 4.2 degrees at the party line, just past the kit's
      // threshold for joining the slopes. Keep both ridge ends 4.6 m
      // from the street wall and put the shared stack on the north half.
      depth: 9.2,
      ridgeAt: 4.6,
      roof: 'hip',
      cover: tile,
      porch: 'hood',
      garden: 'paved',
      drive: 'none',
      rear: 2.75,
      homes: [
        ['w169444719', 'L', { wall: red, upper: lime, paint: '#5e3e2e', loft: ['box'] }],
        ['w175585102', 'R', { wall: pale, paint: '#304638', stack: 'none' }],
      ],
    },
    {
      type: 'detached',
      footway: 5.81,
      edge: 2,
      eaves: 6.3,
      ridge: 7.9,
      depth: 8.7,
      rear: [2.65, 3.25, 'lean'],
      garden: 'paved',
      drive: 'none',
      porch: 'recess',
      wall: 'brick:#996854',
      bay: { out: 0.38 },
      homes: [['w169444698', 'L']],
    },
    {
      type: 'paleSemi',
      footway: 5.8,
      edge: 2,
      eaves: 5.5,
      ridge: 8.05,
      depth: 9,
      cover: tile,
      drive: 'none',
      garden: 'paved',
      bay: { out: 0.4 },
      homes: [
        ['w169444711', 'L', { wall: lime, porch: 'hood', paint: '#344049' }],
        ['w175585108', 'R', { wall: shell, porch: 'recess', loft: ['lights', 'box'] }],
      ],
    },
    {
      type: 'detached',
      footway: 5.78,
      edge: 6,
      eaves: 5.65,
      ridge: 8.1,
      depth: 10.5,
      side: { eaves: 2.7, garage: true, paint: '#4a555b' },
      rear: 2.75,
      wall: 'brick:#99634d',
      upper: lime,
      bay: { out: 0.4 },
      garden: 'paved',
      drive: 'none',
      porch: 'recess',
      homes: [['w169444721', 'L']],
    },
    {
      type: 'bungalow',
      footway: 5.85,
      edge: 6,
      eaves: 3.7,
      ridge: 5.4,
      depth: 11.55,
      wall: 'brick:#986b55',
      rear: 2.55,
      cover: 'concrete:#5f514b',
      garden: 'paved',
      drive: 'none',
      porch: 'recess',
      homes: [['w169444696', 'C']],
    },
    {
      type: 'bungalow',
      footway: 5.9,
      edge: 4,
      eaves: 3.5,
      ridge: 5.8,
      depth: 10.2,
      rear: 2.6,
      cover: brown,
      garden: 'paved',
      drive: 'none',
      homes: [
        ['w169444707', 'C', { wall: 'gault:#c5ac83', loft: ['light'] }],
        ['w175585094', 'C', { wall: lime, eaves: 4.65, ridge: 6.5, loft: ['dormer'], paint: '#314844' }],
      ],
    },

    // West side. The single, set-back house above Hale and the broader
    // run of bayed fronts. Both corner pairs face Stretten. The side
    // streets appear closer only because of the unequal front gardens.
    {
      type: 'infill',
      edge: 0,
      eaves: 5.65,
      ridge: 7.75,
      cover: 'concrete:#64544d',
      garden: 'hedge',
      drive: 'front',
      paving: 'gravel',
      // Shorten the hedge at the change of alignment. A longer run
      // would cross the approach to the next pair. Only the paving
      // continues through the deep setback, in strettenApproaches.
      plot: 6.5,
      homes: [['w169347592', 'R']],
    },
    {
      type: 'tallBaySemi',
      crossing,
      edge: 0,
      eaves: 6,
      ridge: 8,
      depth: 7.9,
      cover: tile,
      garden: 'wall',
      drive: 'front',
      homes: [
        ['w175583592', 'R', { wall: 'gault:#c7b48a', paving: 'concrete', paint: '#4d3831' }],
        ['w169347576', 'L', { wall: lime, paving: 'block', loft: ['box'] }],
      ],
    },
    {
      type: 'quoinedSemi',
      crossing,
      edge: 0,
      eaves: 5.75,
      ridge: 7.65,
      depth: 7.5,
      cover: brown,
      drive: 'front',
      homes: [
        ['w175583594', 'R', { garden: 'hedge', paint: '#375247' }],
        [
          'w169347591',
          'L',
          {
            garden: 'wall',
            flank: 'hedge',
            loft: ['lights', 'box'],
            walls: {
              left: {
                lower: [[0.48, 1.2, 2]],
                upper: [
                  [0.3, 1.15, 2],
                  [0.75, 0.85, 1],
                ],
              },
            },
          },
        ],
      ],
    },
    {
      type: 'quoinedSemi',
      crossing,
      edge: 0,
      eaves: 5.75,
      ridge: 7.55,
      depth: 7.3,
      cover: tile,
      homes: [
        [
          'w175583595',
          'R',
          { crossing: 4.9, garden: 'privet', drive: 'front', paint: '#37404a', flank: 'hedge' },
        ],
        ['w169347578', 'L', { garden: 'wall', drive: 'front', paving: 'gravel', wall: shell, quoins: false }],
      ],
    },
    {
      type: 'tiledSemi',
      crossing,
      edge: 0,
      eaves: 6.05,
      ridge: 7.85,
      depth: 7.5,
      cover: tile,
      homes: [
        ['w175583600', 'R', { garden: 'hedge', drive: 'front', paving: 'block', paint: '#334c42' }],
        ['w175583596', 'L', { garden: 'wall', drive: 'front', paving: 'gravel', upper: lime, loft: ['box'] }],
      ],
    },
    // Paired side additions sit against one another, recessed 1.2 m.
    {
      type: 'paleSemi',
      crossing,
      eaves: 5.7,
      ridge: 7.5,
      depth: 8.4,
      cover: brown,
      side: 2.75,
      rear: 2.65,
      homes: [
        ['w175583597', 'R', { edge: 2, drive: 'front', garden: 'wall', paving: 'block', bay: { wide: 2.05 } }],
        ['w175583598', 'L', { edge: 0, drive: 'front', garden: 'hedge', paving: 'concrete', wall: shell }],
      ],
    },
    {
      type: 'baySemi',
      crossing,
      eaves: 6.35,
      ridge: 8.2,
      depth: 7.65,
      cover: tile,
      rear: [2.6, 3.4, 'lean'],
      homes: [
        [
          'w175583603',
          'R',
          { edge: 2, drive: 'front', garden: 'wall', loft: ['lights', 'box'], paving: 'block', upper: lime },
        ],
        ['w175583605', 'L', { edge: 0, drive: 'front', garden: 'privet', paint: '#44573e', paving: 'gravel' }],
      ],
    },
    {
      type: 'tallBaySemi',
      crossing,
      edge: 0,
      eaves: 6.5,
      ridge: 8.8,
      depth: 8.4,
      cover: brown,
      homes: [
        ['w169347582', 'R', { garden: 'wall', drive: 'front', paving: 'block', wall: pale, loft: ['box'] }],
      ],
    },
  ],
} satisfies StreetStudy
