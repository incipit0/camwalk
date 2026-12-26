import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Girton Road at Thornton Road and Wellbrook Way. Both corner houses at the
// foot of Thornton Road and the pair back by the paths have Girton Road
// addresses in the source OpenStreetMap extract, checked 26 December 2026.
// Fronts are the original west edges. The two houses across Girton Road
// face east. Eaves and ridges are from the EA regional 1 m survey, paired
// along party walls. The southern corner has no fit and follows the next pair.
// Period context only, About Girton, p.5, filed June 2025
// https://www.girton-cambs.org.uk/wp-content/uploads/2025/06/About-Girton-Report.pdf#page=5
// Hip ends, red brick, render and bays are estimates after the nearby Thornton
// estate, Keith Edkins, 10 August 2009, https://www.geograph.org.uk/photo/1436633
// The stepped backs follow the map. Their heights, garden boundaries, drives,
// doors and the finish of the service building are estimates.
const brick = 'brick:#94664f'
const cream = 'render:#e8e2d3'
const tile = 'plain:#69463a'
const deep = {
  road: 'w4076041',
  stackWall: brick,
  cover: tile,
  garden: 'hedge',
  drive: 'side',
  paving: 'gravel',
  gardenWall: brick,
  flatBacks: true,
} satisfies HomeChange
const pair = {
  ...deep,
  edge: 6,
  depth: 8.4,
  door: 1.42,
  wall: brick,
  upper: cream,
  sides: brick,
  bay: { shape: 'square', wide: 2.7, at: 0.71, apron: cream },
  upperWindows: [[0.23, 1.18, 2]],
} satisfies HomeChange
export default {
  homes: [
    // The returns look down Thornton Road, clear of its narrowed footway.
    {
      type: 'detached',
      ...deep,
      edge: 4,
      depth: 7.1,
      eaves: 5.45,
      ridge: 7.4,
      wall: 'brick:#9a6852',
      rear: [5.3, 6.95, 'hip'],
      bay: { shape: 'square', twin: true, wide: 2.85, at: 0.8, top: 'hip' },
      upperWindows: [
        [0.2, 1.95, 3],
        [0.5, 1.24, 2],
        [0.8, 1.95, 3],
      ],
      stack: 'both',
      homes: [
        [
          'w925170522',
          'C',
          {
            garden: 'beds',
            paint: '#394d50',
            walls: {
              left: {
                lower: [[0.36, 1.35, 2]],
                upper: [
                  [0.36, 1.3, 2],
                  [0.73, 0.86, 1],
                ],
              },
            },
          },
        ],
      ],
    },
    {
      type: 'detached',
      ...deep,
      edge: 6,
      depth: 9,
      eaves: 5.6,
      ridge: 7.1,
      wall: brick,
      side: 2.75,
      rear: 2.65,
      door: 1.85,
      bay: { shape: 'square', top: 'hip', wide: 2.9, at: 0.7 },
      homes: [['w171767424', 'R', { porch: 'hood', garden: 'wall', paving: 'block', paint: '#2f4546' }]],
    },
    // East side. The wider houses of each pair have had additions at the side.
    {
      type: 'baySemi',
      ...pair,
      eaves: 4.95,
      ridge: 7.2,
      depth: 8.45,
      homes: [
        ['w259414120', 'L', { side: 2.6, garden: 'privet', rear: [2.55, 3.1], paint: '#34473a' }],
        [
          'w1368848218',
          'R',
          {
            upper: 'dash:#c4b7a0',
            garden: 'open',
            drive: 'full',
            paving: 'block',
            rear: 2.7,
            paint: '#74362f',
          },
        ],
      ],
    },
    {
      type: 'tiledSemi',
      ...pair,
      eaves: 5.35,
      ridge: 7.3,
      cover: 'plain:#574438',
      depth: 8.25,
      homes: [
        ['w1368848219', 'L', { side: 2.55, rear: [2.6, 3.25], paving: 'concrete', paint: '#334657' }],
        [
          'w259416826',
          'R',
          {
            garden: 'wall',
            drive: 'front',
            porch: 'glazed',
            rear: [
              [3, 2.9],
              [1.5, 2.6],
            ],
            paint: '#e2ded6',
          },
        ],
      ],
    },
    {
      type: 'paleSemi',
      ...deep,
      edge: 2,
      depth: 8.1,
      eaves: 5.5,
      ridge: 7.45,
      homes: [
        ['w1368848220', 'L', { garden: 'hedge', rear: [2.6, 3.2], paint: '#355c55' }],
        [
          'w486142418',
          'R',
          {
            wall: brick,
            upper: cream,
            porch: 'arch',
            garden: 'wall',
            drive: 'front',
            rear: 2.7,
            paint: '#653934',
          },
        ],
      ],
    },
    // The large stepped footprint and the much shallower roof to its north.
    {
      type: 'detached',
      ...deep,
      edge: 14,
      depth: 9.1,
      eaves: 5.8,
      ridge: 8.5,
      wall: brick,
      bay: { shape: 'canted', wide: 2.9, twin: true, at: 0.77, top: 'hip' },
      stack: 'both',
      upperWindows: [
        [0.23, 1.65, 3],
        [0.5, 1.2, 2],
        [0.77, 1.65, 3],
      ],
      rear: [
        [5.45, [5.05, 6.35, 'hip']],
        [3.6, 2.65],
      ],
      garden: 'privet',
      homes: [['w486142403', 'C', { paint: '#304c43' }]],
    },
    {
      type: 'infill',
      ...deep,
      edge: 2,
      eaves: 5.2,
      ridge: 6.4,
      depth: 7.8,
      rear: 2.5,
      wall: 'gault:#c2ab85',
      cover: 'concrete:#554c46',
      porch: 'hood',
      door: 7.15,
      lower: [
        [0.39, 2.12, 3],
        [0.83, 1.8, 3],
      ],
      upperWindows: [
        [0.37, 1.78, 3],
        [0.57, 0.8, 1],
        [0.82, 1.72, 3],
      ],
      homes: [['w486142358', 'C', { garden: 'beds', drive: 'front', paint: '#614a3a' }]],
    },
    {
      type: 'tallBaySemi',
      ...deep,
      eaves: 5.55,
      ridge: 7.15,
      depth: 7.6,
      wall: brick,
      upper: cream,
      door: 1.85,
      bay: { wide: 3, at: 0.71, shape: 'square' },
      upperWindows: [
        [0.19, 1.35, 2],
        [0.41, 0.75, 1],
      ],
      homes: [
        ['w486142360', 'L', { edge: 4, drive: 'front', garden: 'wall', rear: 2.8, paint: '#314546' }],
        ['w1368848232', 'R', { edge: 10, garden: 'hedge', side: 2.8, rear: [2.7, 3.4], paint: '#823928' }],
      ],
    },
    {
      type: 'baySemi',
      ...pair,
      edge: 10,
      eaves: 5.5,
      ridge: 7.1,
      depth: 8.7,
      cover: 'plain:#5c4a3f',
      homes: [
        ['w1368848236', 'L', { drive: 'front', garden: 'hedge', rear: [2.65, 3.6, 'hip'], paint: '#e8e2d6' }],
        [
          'w486142409',
          'R',
          {
            garden: 'open',
            drive: 'full',
            paving: 'block',
            side: 2.6,
            rear: [
              [2, 2.8],
              [4.2, 2.4],
            ],
            paint: '#374d47',
          },
        ],
      ],
    },
    {
      type: 'baySemi',
      ...pair,
      eaves: 5.2,
      ridge: 7.1,
      depth: 8.35,
      upper: 'dash:#c0af95',
      homes: [
        ['w1368848240', 'L', { edge: 8, garden: 'wall', drive: 'front', rear: 2.75, paint: '#713f34' }],
        ['w307034387', 'R', { edge: 4, garden: 'hedge', rear: [2.65, 3.45], paint: '#303944' }],
      ],
    },
    // Behind the green paths at the mouth of Wellbrook Way. A short plot
    // keeps the gardens off the footpaths between these doors and Girton Road.
    {
      type: 'cottage',
      road: 'w4076041',
      edge: 6,
      eaves: 5.4,
      ridge: 7.25,
      depth: 8.6,
      wall: 'gault:#bfab7f',
      cover: 'slate:#565757',
      stack: 'far',
      garden: 'picket',
      paving: 'flags',
      plot: 5.65,
      homes: [
        ['w1368848248', 'L', { paint: '#375442', rear: 2.7 }],
        ['w242629577', 'R', { paint: '#354655', wall: cream, rear: [2.6, 3.3] }],
      ],
    },
    // West side, opposite the office entrance. The mapped footway is on
    // the far side only. Extend both drives across the 1.67 m grass verge
    // to the near edge of the carriageway, keeping the hedges back.
    {
      type: 'cottage',
      eaves: 5.85,
      ridge: 7.25,
      depth: 5.5,
      wall: 'gault:#b7a57f',
      cover: 'slate:#5d6166',
      garden: 'hedge',
      drive: 'front',
      paving: 'gravel',
      crossing: 3.33,
      homes: [
        ['w486142359', 'L', { edge: 3, paint: '#77433f', rear: [2.55, 3.1] }],
        ['w925210917', 'R', { edge: 1, wall: cream, paint: '#324a44', rear: 2.65 }],
      ],
    },
  ],
  blocks: [
    [
      'w1193860205',
      'store',
      {
        front: 1,
        eaves: 2.6,
        ridge: 2.6,
        wall: 'brick:#89604a',
        door: '#48514d',
        parapet: 0.13,
        walls: { 1: ['L.'], 2: ['s'] },
      },
    ],
  ],
} satisfies StreetStudy
