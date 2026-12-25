import { buff, doors, yellow } from '../canterburyParts'
import type { StreetStudy } from '../streetStudies'

// North Street around Canterbury Street: a lane of back gardens and garages in
// which small houses have replaced the yards since about 1990.
//
// Measured: eaves and ridges, Environment Agency 1 m height survey of 11 December
// 2019. The house at the south end was built later, so its heights are estimates.
//
// Seen in photographs:
//   No. 7, DPA Architects, about 2016 (8 August 2022): pale brick, one long strip of
//   windows under shallow slates, glass blocks beside a white door, paved front.
//   https://www.cambridge2000.com/cambridge2000/html/2022/P8081092o.html
//   No. 11, Paul Harney Associates, about 2018 (6 August 2022): seamed metal gable
//   with one tall window over an open car port, garages with a rendered pier beside it.
//   https://www.cambridge2000.com/cambridge2000/html/2022/P8061072o.html
//   Slated roofs which rise to the back over low brick fronts, NDC Architects, about 2012
//   (9 April 2023). https://www.cambridge2000.com/cambridge2000/html/2023/P4092610o.html
//   The house with the cut corner, 9 April 2026: mottled buff brick, white sashes, slates,
//   a low paling. https://www.geograph.org.uk/photo/8297862
//
// The numbers are matched to the map by width, height and neighbours. Estimates:
// the fronts beside No. 7, the workshop, both small houses north of the garages, all
// rears and the doors.
const pale = 'gault:#c4b59d',
  metal = 'zinc:#50565b',
  dark = '#34383b'

export default {
  tarmac: true,
  homes: [
    // East side from the south end.
    {
      type: 'newGabled',
      edge: 2,
      ridges: 'each',
      wall: pale,
      upper: metal,
      split: 2.6,
      sides: pale,
      cover: 'slate:#5c6064',
      frame: dark,
      eaves: 4.4,
      ridge: 6.7,
      doorStyle: 'none',
      porch: 'none',
      stack: 'none',
      garden: 'open',
      drive: 'full',
      paving: 'block',
      lower: [],
      flatBacks: true,
      homes: [
        [
          'w1279942386',
          'L',
          {
            doorStyle: 'tall',
            paint: '#6d7a74',
            lower: [[0.68, 1.4, 2]],
            upperWindows: [[0.5, 1.9, 2, 5.3, 2.1]],
          },
        ],
        // No. 11 at the corner of Canterbury Street.
        ['w837582479', 'L', { passage: [0.5, 2.85], upperWindows: [[0.5, 1.7, 2, 5.4, 2.2]], loft: ['light'] }],
      ],
    },
    // No. 7 and its neighbour.
    {
      type: 'infill',
      edge: 2,
      wall: pale,
      cover: 'slate:#5c6064',
      gutter: dark,
      trim: dark,
      frame: dark,
      depth: 7.7,
      ridgeAt: 5.6,
      rearEaves: 4.5,
      eaves: 4.4,
      ridge: 6,
      glazing: 'plain',
      garden: 'open',
      drive: 'full',
      paving: 'block',
      flatBacks: true,
      homes: [
        [
          'w837563608',
          'R',
          {
            paint: '#4a4f52',
            eaves: 4.7,
            lower: [[0.66, 1.4, 2]],
            upperWindows: [
              [0.3, 1.5, 2, 4.3, 0.9],
              [0.74, 1.5, 2, 4.3, 0.9],
            ],
          },
        ],
        [
          'w837563607',
          'L',
          {
            door: 1.6,
            paint: '#e4e2da',
            doorStyle: 'tall',
            frame: '#d9d9d4',
            lower: [
              [0.42, 0.75, 1, 2.1, 0.7],
              [0.78, 1.15, 2, 2.15, 1.2],
            ],
            upperWindows: [[0.5, 5.9, 7, 4.15, 0.62]],
          },
        ],
      ],
    },
    // Old yard building between them and the workshop.
    {
      type: 'infill',
      edge: 4,
      wall: yellow,
      cover: 'slate:#5c6064',
      upstand: '#8f897c',
      eaves: 3.1,
      ridge: 5.6,
      depth: 6.2,
      floors: 1,
      rear: 2.9,
      loft: ['lights'],
      garden: 'paved',
      paint: '#4a5a52',
      lower: [
        [0.42, 1.1, 2],
        [0.8, 2.3],
      ],
      upperWindows: [],
      flatBacks: true,
      homes: [['w837563606', 'L']],
    },
    // Garages beside No. 11.
    {
      type: 'garage',
      edge: 2,
      eaves: 2.8,
      ridge: 2.8,
      wall: 'dash:#b7af9e',
      paint: '#dcdcd6',
      homes: [['w837582478', 'C']],
    },
    {
      type: 'infill',
      edge: 2,
      wall: yellow,
      cover: 'slate:#5c6064',
      floors: 1,
      eaves: 2.6,
      ridge: 5.2,
      depth: 7.4,
      loft: ['lights'],
      garden: 'open',
      drive: 'full',
      paving: 'block',
      frame: dark,
      paint: doors[3],
      lower: [[0.66, 1.8, 3]],
      upperWindows: [],
      flatBacks: true,
      homes: [['w169965781', 'L']],
    },
    // South end of a row of four under roofs which rise to the back.
    {
      type: 'infill',
      edge: 2,
      wall: 'gault:#c4b59d',
      cover: 'slate:#5c6064',
      mono: 'rear',
      floors: 1,
      eaves: 2.7,
      ridge: 5.4,
      loft: ['light'],
      garden: 'open',
      drive: 'full',
      paving: 'block',
      frame: '#8a6242',
      paint: '#dfe3df',
      doorStyle: 'tall',
      lower: [[0.7, 1.8, 0, 2.2, 2.05]],
      upperWindows: [],
      flatBacks: true,
      homes: [['w175720179', 'L']],
    },
    // West side: the neighbour of the house with the cut corner.
    {
      type: 'lintelRow',
      edge: 0,
      wall: buff,
      lintel: buff,
      arch: 'gauged',
      eaves: 5.8,
      ridge: 7.8,
      depth: 7.5,
      panes: [2, 1],
      stack: 'none',
      outrigger: false,
      rear: 2.8,
      garden: 'picket',
      footway: 4,
      lower: [[0.7, 0.95, 1]],
      homes: [['w161828229', 'L', { paint: doors[0] }]],
    },
  ],
  blocks: [
    [
      'w1355669926',
      'store',
      {
        front: 2,
        floors: 2,
        eaves: 5.8,
        ridge: 7.8,
        wall: buff,
        lintel: 'gault:#bd9a6c',
        cover: 'slate:#5c6064',
        trim: '#33302d',
        gutter: '#2b2d2f',
        frame: '#efeee8',
        sill: '#8d8676',
        roof: 'gable',
        overhang: 0.3,
        bars: [
          { at: [-0.1, 5, 0, 7.5], roof: 'gable', ridges: 'along', eaves: 5.8, ridge: 7.8 },
          { at: [1.5, 10.3, 3.2, 9.7], roof: 'hip', ridges: 'along', eaves: 5.8, ridge: 7.8, gableEnd: 'left' },
        ],
        walls: {
          2: ['.w.w', '.w.d'],
          4: ['w', 'w'],
          5: ['w', 'w'],
          6: ['.', '.'],
          7: ['w.w', 'w.w'],
        },
        sizes: { w: [0.95, 1.65, 2] },
        door: doors[0],
        canopy: 'none',
        usual: ['.'],
      },
    ],
  ],
} satisfies StreetStudy
