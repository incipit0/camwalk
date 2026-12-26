import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Wellbrook Way, Girton. The southern link, the last house on the cycleway
// and the stepped row round the bend beyond. wellbrookGround finishes the
// paving stones and granite channels. Elevations follow wellbrookRows.
// For the buff brick, two-light white windows and canopies, Hugh Venables,
// 1 September 2012, and Keith Edkins, 9 May 2010:
// https://www.geograph.org.uk/photo/3154134
// https://www.geograph.org.uk/photo/1849491
// OSM outlines and ridge lines fitted to the EA 1 m regional composite
// (2022). Individual flight dates uncertain. Reduced eaves for samples on
// the slope. Missing heights, finishes, details, parking and planting are
// estimates following the adjacent houses.
const buff = 'gault:#9e815b'
const pale = 'gault:#a88a63'
const deep = 'gault:#93764e'
const warm = 'concrete:#51483e'
const red = '#823b35'
const sage = '#587267'
const dark = '#303d49'
const plain = {
  wall: buff,
  cover: 'concrete:#4e4840',
  lintel: deep,
  gutter: '#25272a',
  trim: '#efeeea',
  sill: '#e3ded1',
  frame: '#efeeea',
  glazing: 'plain',
  doorStyle: 'panel',
  door: 0.98,
  porch: 'hood',
  hood: '#efeeea',
  paint: dark,
  overhang: 0.2,
  heads: [2.15, 4.67],
  tall: [1.34, 1.22],
  flatBacks: true,
  lower: [[0.72, 1.5, 2]],
  upperWindows: [
    [0.2, 0.56, 1],
    [0.72, 1.25, 2],
  ],
  drive: 'none',
  paving: 'flags',
  garden: 'open',
} satisfies HomeChange
const broad = {
  ...plain,
  lower: [
    [0.2, 1.7, 2],
    [0.8, 1.7, 2],
  ],
  upperWindows: [
    [0.2, 1.45, 2],
    [0.5, 0.81, 1],
    [0.8, 1.45, 2],
  ],
} satisfies HomeChange

export default {
  homes: [
    // No. 286 continues 290 and 288. Carry the shared roof at 13.18 m
    // plus 4.95 and 8.20, and the same door and stair window spacing.
    {
      type: 'infill',
      ...plain,
      homes: [
        [
          'w486142350',
          'L',
          {
            road: 'w4076051',
            edge: 3,
            depth: 9.96,
            levels: [18.13, 21.38],
            cover: warm,
            paint: sage,
            lower: [[0.74, 1.5, 2]],
            upperWindows: [
              [0.18, 0.55, 1],
              [0.74, 1.25, 2],
            ],
            walls: { right: { upper: [[0.44, 0.84, 1]] } },
            plot: 1.36,
          },
        ],
      ],
    },
    // The tall house half-way along the link and the broad front to its
    // south-west. Both look out over the raised pavement.
    {
      type: 'infill',
      ...broad,
      homes: [
        [
          'w486142371',
          'C',
          {
            edge: 0,
            // Keep the beds behind the tapered kerb opposite the gable of w925188066.
            // The flags meet the outer edge of the pavement, 5.12 m from the mapped axis.
            footway: 5.3,
            eaves: 7.28,
            ridge: 9.7,
            floors: 3,
            heads: [2.16, 4.81],
            wall: deep,
            cover: warm,
            band: 'gault:#ae926c',
            bandAt: [5.23],
            paint: red,
            garden: 'beds',
            lower: [
              [0.16, 1.72, 2],
              [0.34, 0.74, 1],
              [0.8, 1.8, 3],
            ],
            upperWindows: [
              [0.16, 1.54, 2],
              [0.34, 0.75, 1],
              [0.5, 0.87, 1],
              [0.8, 1.57, 2],
            ],
            walls: { left: { lower: [[0.55, 1.6, 2]], upper: [[0.55, 1.42, 2]] } },
          },
        ],
        [
          'w259256806',
          'C',
          {
            road: 'w1369938891',
            edge: 1,
            eaves: 5.13,
            ridge: 8.17,
            roof: 'hip',
            paint: sage,
            wall: pale,
            porch: 'lean',
            hood: warm,
            garden: 'beds',
            walls: { right: { upper: [[0.58, 0.79, 1]] } },
          },
        ],
      ],
    },
    // The short front of the pair faces the narrow pavement, with the
    // long windowed flank running back up the side street.
    {
      type: 'infill',
      ...plain,
      edge: 3,
      eaves: 5.21,
      ridge: 8.4,
      depth: 10.68,
      door: 1.34,
      lower: [[0.69, 1.79, 3]],
      upperWindows: [
        [0.21, 0.87, 1],
        [0.69, 1.51, 2],
      ],
      garden: 'paved',
      plot: 0.55,
      homes: [
        [
          'w925188066',
          'L',
          {
            road: 'w1369947972',
            paint: red,
            walls: {
              left: {
                lower: [
                  [0.27, 1.45, 2],
                  [0.77, 0.9, 1],
                ],
                upper: [
                  [0.27, 1.45, 2],
                  [0.77, 1.23, 2],
                ],
              },
            },
          },
        ],
        ['w925188069', 'R', { road: 'w679235532', paint: dark }],
      ],
    },
    // Opposite. The middle three stand about 2.3 m back from the first
    // pair. Keep the short ends in line at the party walls.
    {
      type: 'infill',
      ...plain,
      road: 'w1369947972',
      wall: deep,
      cover: warm,
      eaves: 5.18,
      ridge: 8.28,
      depth: 10.62,
      paving: 'block',
      drive: 'front',
      homes: [
        ['w925188077', 'R', { edge: 1, door: 1.2, paint: sage, lower: [[0.72, 1.66, 2]], garden: 'beds' }],
        ['w925188071', 'L', { edge: 2, lower: [[0.72, 1.28, 2]], paint: red }],
      ],
    },
    {
      type: 'infill',
      ...plain,
      road: 'w679235532',
      edge: 1,
      eaves: 5.14,
      ridge: 8.32,
      depth: 10.72,
      drive: 'front',
      paving: 'block',
      garden: 'beds',
      homes: [
        ['w925188070', 'L', { paint: dark }],
        ['w925188073', 'R', { paint: sage, lower: [[0.72, 1.27, 2]], garden: 'open' }],
        ['w925188068', 'L', { paint: red, walls: { left: { upper: [[0.54, 0.83, 1]] } }, crossing: 4.18 }],
      ],
    },
    // The taper of the last section leaves no room for cars by the end.
    {
      type: 'infill',
      ...plain,
      road: 'w679235532',
      edge: 1,
      eaves: 5.18,
      ridge: 8.2,
      depth: 9.55,
      wall: pale,
      cover: warm,
      porch: 'lean',
      hood: warm,
      homes: [
        ['w925188067', 'R', { paint: dark, garden: 'beds', crossing: 4.59 }],
        ['w925188076', 'L', { paint: sage, door: 1.21, lower: [[0.72, 1.67, 2]] }],
      ],
    },
    {
      type: 'infill',
      ...plain,
      road: 'w679235532',
      edge: 1,
      eaves: 5.12,
      ridge: 8.2,
      depth: 9.87,
      lower: [[0.73, 1.3, 2]],
      upperWindows: [
        [0.22, 0.55, 1],
        [0.73, 1.16, 2],
      ],
      homes: [
        ['w925188072', 'R', { paint: red, plot: 1.12 }],
        [
          'w925188075',
          'L',
          // A path turns across the front to the end of the street in wellbrookEnds.
          { paint: dark, garden: 'none', walls: { left: { upper: [[0.44, 0.86, 1]] } } },
        ],
      ],
    },
  ],
} satisfies StreetStudy
