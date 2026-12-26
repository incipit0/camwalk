import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Wellbrook Way, Girton. Eastern stretch of the asphalt between the paved
// side streets, and the short service lane on the edge of the settlement.
// The road and the splay at the junction continue wellbrookGround.
// Girton parish history, June 2025, p.5:
// https://www.girton-cambs.org.uk/wp-content/uploads/2025/06/About-Girton-Report.pdf#page=5
// Estate finishes as on the adjoining streets in wellbrookRows. Hugh
// Venables 1 Sep 2012 and Keith Edkins 9 May 2010:
// https://www.geograph.org.uk/photo/3154134
// https://www.geograph.org.uk/photo/1849491
// OSM plans and storey tags. EA 1 m regional composite (2022),
// date of individual roof samples uncertain. The higher pairs have three
// full storeys. Eaves adjusted where the samples include tiles. Missing
// heights, exact brick colours, casements, entrance hands, parking and
// the garage opposite the end wall of the last house are estimated.
const honey = 'gault:#a88a63'
const buff = 'gault:#9d825d'
const deep = 'gault:#957651'
const warm = 'concrete:#51483e'
const ivory = 'render:#e2d9c8'
const green = '#51685e'
const red = '#823b35'
const dark = '#303d49'
const porch = {
  wall: buff,
  lintel: deep,
  cover: 'concrete:#4e4840',
  gutter: '#25272a',
  trim: '#efeeea',
  frame: '#efeeea',
  sill: '#e3ded1',
  glazing: 'plain',
  overhang: 0.2,
  doorStyle: 'panel',
  porch: 'hood',
  hood: '#efeeea',
  garden: 'beds',
  drive: 'none',
  paving: 'flags',
  tall: [1.35, 1.2],
  heads: [2.15, 4.68],
  door: 0.98,
  paint: dark,
  lower: [[0.72, 1.5, 2]],
  upperWindows: [
    [0.2, 0.58, 1],
    [0.72, 1.25, 2],
  ],
  flatBacks: true,
} satisfies HomeChange
const centre = {
  ...porch,
  lower: [
    [0.2, 1.68, 2],
    [0.8, 1.68, 2],
  ],
  upperWindows: [
    [0.2, 1.49, 2],
    [0.5, 0.8, 1],
    [0.8, 1.49, 2],
  ],
} satisfies HomeChange
const three = {
  floors: 3,
  heads: [2.21, 4.87],
  tall: [1.48, 1.31],
  wall: honey,
  cover: warm,
  band: 'gault:#b39971',
  bandAt: [5.26],
  bandHigh: 0.17,
} satisfies HomeChange

export default {
  homes: [
    // North-east. The angled party wall with w486142410 ends on the
    // corner, about a metre forward of the smaller pair.
    {
      type: 'infill',
      ...porch,
      edge: 3,
      homes: [
        [
          'w728028065',
          'C',
          {
            ...centre,
            // Meet the other ridge halfway down the diagonal party wall.
            depth: 6.852,
            ridgeAt: 3.426,
            levels: [18.17, 20.8],
            wall: deep,
            cover: warm,
            roof: 'hip',
            garden: 'open',
            paint: green,
            plot: 3.4,
            crossing: 4.16,
          },
        ],
        ['w486142362', 'R', { eaves: 5.1, ridge: 8.05, depth: 7.88, paint: red }],
        [
          'w728028063',
          'L',
          {
            eaves: 5.1,
            ridge: 8.05,
            depth: 7.88,
            lower: [[0.73, 1.3, 2]],
            upperWindows: [
              [0.22, 0.58, 1],
              [0.73, 1.18, 2],
            ],
          },
        ],
      ],
    },
    {
      type: 'infill',
      ...centre,
      edge: 3,
      homes: [
        [
          'w486142335',
          'C',
          {
            ...three,
            eaves: 7.46,
            ridge: 9.6,
            upper: ivory,
            split: 5.36,
            sides: honey,
            paint: green,
            garden: 'rail',
            porch: 'lean',
            hood: warm,
            walls: { left: { lower: [[0.5, 1.2, 2]], upper: [[0.5, 1.2, 2]] } },
          },
        ],
        [
          'w314464720',
          'C',
          {
            footway: 4.94,
            crossing: 4.43,
            eaves: 5.13,
            ridge: 7.82,
            wall: honey,
            paint: red,
            garden: 'hedge',
            lower: [
              [0.17, 1.58, 2],
              [0.66, 0.72, 1],
              [0.84, 1.58, 2],
            ],
            upperWindows: [
              [0.17, 1.47, 2],
              [0.5, 0.75, 1],
              [0.84, 1.47, 2],
            ],
          },
        ],
        [
          'w486142325',
          'C',
          {
            eaves: 4.96,
            ridge: 7.6,
            wall: deep,
            roof: 'hip',
            cover: warm,
            porch: 'lean',
            hood: warm,
            paving: 'block',
          },
        ],
      ],
    },
    // South-west side. A full forecourt stands in front of the two
    // away-facing pairs. The second pair gains a floor above its garages.
    {
      type: 'infill',
      ...porch,
      edge: 1,
      eaves: 5.14,
      ridge: 8.2,
      drive: 'front',
      garden: 'open',
      paving: 'block',
      lower: [[0.73, 1.26, 2]],
      upperWindows: [
        [0.22, 0.58, 1],
        [0.73, 1.14, 2],
      ],
      homes: [
        ['w486142419', 'L', { paint: green }],
        ['w1098930224', 'R'],
      ],
    },
    {
      type: 'garageTown',
      ...porch,
      ...three,
      edge: 1,
      eaves: 7.91,
      ridge: 10.5,
      garden: 'open',
      drive: 'full',
      paving: 'block',
      lower: [[0.69, 2.35, 0]],
      upperWindows: [
        [0.2, 0.88, 1],
        [0.69, 1.66, 2],
      ],
      homes: [
        ['w486142322', 'R', { paint: red }],
        ['w1098930225', 'L', { paint: dark }],
      ],
    },
    {
      type: 'infill',
      ...centre,
      ...three,
      edge: 1,
      homes: [
        [
          'w486142342',
          'C',
          {
            footway: 4.94,
            crossing: 4.43,
            eaves: 7.88,
            ridge: 10.28,
            roof: 'hip',
            wall: deep,
            paint: green,
            porch: 'lean',
            hood: warm,
            garden: 'hedge',
            drive: 'front',
            paving: 'block',
            walls: {
              left: {
                lower: [[0.33, 1.45, 2]],
                upper: [
                  [0.33, 1.3, 2],
                  [0.71, 0.75, 1],
                ],
              },
            },
          },
        ],
      ],
    },
    // Both corners stand in line with the house next door, set back
    // from the main road. Only a narrow pavement faces the side street.
    // w486142383 has three mapped storeys but the local ridge reaches
    // only 8 m. The top floor is taken as a pair of dormers in the roof.
    {
      type: 'infill',
      ...centre,
      homes: [
        [
          'w486142318',
          'C',
          {
            ...three,
            edge: 1,
            eaves: 7.85,
            ridge: 10.32,
            paint: red,
            drive: 'front',
            paving: 'block',
            garden: 'beds',
            walls: {
              left: {
                lower: [[0.42, 1.49, 2]],
                upper: [
                  [0.26, 1.3, 2],
                  [0.72, 1.27, 2],
                ],
              },
            },
          },
        ],
        [
          'w486142383',
          'C',
          {
            footway: 4.94,
            crossing: 4.43,
            edge: 3,
            depth: 5,
            eaves: 5.14,
            ridge: 8,
            rear: [5.03, 7.77, 'gable'],
            wall: deep,
            cover: warm,
            paint: green,
            lower: [
              [0.16, 1.64, 2],
              [0.33, 0.75, 1],
              [0.79, 1.68, 2],
            ],
            upperWindows: [
              [0.16, 1.47, 2],
              [0.33, 0.75, 1],
              [0.5, 0.82, 1],
              [0.79, 1.47, 2],
            ],
            dormers: [
              [0.22, 1.22, 2],
              [0.79, 1.22, 2],
            ],
            dormerRoof: 'gable',
            dormerWall: ivory,
            walls: { right: { lower: [[0.49, 1.48, 2]], upper: [[0.49, 1.32, 2]] } },
            garden: 'hedge',
            drive: 'front',
            paving: 'block',
          },
        ],
      ],
    },
    // The lane towards the fields. The first wing returns along the
    // approach. The last house looks across the head of the lane.
    {
      type: 'infill',
      ...centre,
      road: 'w739123983',
      edge: 0,
      drive: 'front',
      paving: 'block',
      homes: [
        [
          'w486142411',
          'C',
          {
            crossing: 2,
            eaves: 4.95,
            ridge: 7.7,
            depth: 5.25,
            rear: [4.95, 7.26, 'gable'],
            cover: warm,
            wall: honey,
            drive: 'none',
            garden: 'open',
            paint: red,
            walls: { left: { lower: [[0.48, 1.68, 2]], upper: [[0.48, 1.45, 2]] } },
          },
        ],
        [
          'w486142356',
          'C',
          {
            footway: 2.38,
            crossing: 1.8,
            eaves: 5.08,
            ridge: 8.05,
            roof: 'hip',
            paint: green,
            garden: 'hedge',
            porch: 'lean',
            hood: warm,
          },
        ],
        [
          'w486142332',
          'C',
          {
            crossing: 2,
            eaves: 5.12,
            ridge: 8.14,
            wall: deep,
            garden: 'open',
            lower: [
              [0.15, 1.65, 2],
              [0.66, 0.85, 1],
              [0.84, 1.83, 3],
            ],
            upperWindows: [
              [0.15, 1.47, 2],
              [0.5, 0.85, 1],
              [0.84, 1.57, 2],
            ],
          },
        ],
        [
          'w486142334',
          'C',
          {
            edge: 3,
            eaves: 5.07,
            ridge: 7.96,
            wall: honey,
            paint: red,
            plot: 4.25,
            drive: 'none',
            garden: 'open',
            roof: 'hip',
            walls: { right: { lower: [[0.55, 1.64, 2]], upper: [[0.55, 1.46, 2]] } },
          },
        ],
      ],
    },
  ],
  blocks: [
    [
      'w486142396',
      'store',
      {
        front: 0,
        eaves: 2.79,
        ridge: 4.7,
        roof: 'gable',
        wall: honey,
        cover: warm,
        walls: { 0: ['GG'] },
        usual: ['.'],
        garageDoor: '#e0e1df',
      },
    ],
  ],
} satisfies StreetStudy
