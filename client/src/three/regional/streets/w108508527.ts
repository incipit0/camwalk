import type { StreetStudy } from '../streetStudies'

// Westfield Lane, the small houses on its south side behind Huntingdon Road.
//
// Castle and Victoria Road Conservation Area Appraisal, June 2012, page 29: the
// recent houses on the south side are of cream brick, with semi-circular
// fanlights over the doors, timber sashes of two over two panes upstairs and a
// slate roof. Its photograph has timber garage doors beside the arched ones and
// grey-green joinery. It shows a pair further north-west in the lane. The same
// description is used here, and which of these houses it covers is an estimate.
// https://www.greatercambridgeplanning.org/media/4eqbltno/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
//
// Westfield House and the church stand in files of their own under blocks/, with
// their sources. Their walls and roofs are here.
//
// Measured: eaves and ridges of w161768129 and w1211231083, Environment Agency
// 1 m height survey of 11 December 2019. It has none for w1211231084,
// w161768131, w166456169 and w837546208, so their heights are estimates.
const cream = 'gault:#cfb789',
  red = 'brick:#97543f',
  sage = '#6d7a6b',
  oak = '#9a683c'

export default {
  homes: [
    // Two small houses with a garage each at the corner of Priory Street.
    {
      type: 'roundDoorRow',
      edge: 3,
      eaves: 5.3,
      ridge: 7,
      depth: 6.1,
      wall: cream,
      lintel: 'gault:#cfb789',
      frame: sage,
      paint: sage,
      panes: [2, 1],
      stack: 'none',
      outrigger: false,
      garden: 'paved',
      homes: [
        [
          'w161768129',
          'LR',
          {
            at: [5.5],
            lower: [[0.66, 2.3]],
            upperWindows: [
              [0.2, 0.85, 1],
              [0.7, 0.85, 1],
            ],
            rear: [4.6, 6, 'gable'],
            walls: { right: { lower: [], upper: [[0.5, 0.85, 1]] } },
            each: { 0: { doorStyle: 'panel' } },
          },
        ],
      ],
    },
    {
      type: 'roundDoorRow',
      wall: cream,
      lintel: 'gault:#cfb789',
      frame: sage,
      paint: oak,
      panes: [2, 1],
      stack: 'none',
      outrigger: false,
      garden: 'paved',
      lower: [[0.64, 2.3]],
      upperWindows: [
        [0.25, 0.85, 1],
        [0.72, 0.85, 1],
      ],
      homes: [
        ['w1211231084', 'L', { edge: 1, eaves: 5.2, ridge: 7, depth: 8.5 }],
        ['w1211231083', 'R', { edge: 1, eaves: 5.4, ridge: 7.2, depth: 9.1, paint: sage }],
      ],
    },
    // Garage with a room in the roof.
    {
      type: 'infill',
      edge: 1,
      eaves: 3.2,
      ridge: 5.6,
      depth: 7.7,
      ridges: 'across',
      wall: cream,
      cover: 'slate:#66686c',
      frame: sage,
      paint: sage,
      door: 0.6,
      lower: [[0.68, 2.3]],
      upperWindows: [],
      gableWindows: [[0.5, 0.8, 1, 4.6, 1]],
      stack: 'none',
      garden: 'paved',
      homes: [['w161768131', 'L']],
    },
    // Three homes at the corner of Benson Street, yellow brick with red courses like
    // the newer college building across the lane.
    {
      type: 'buffHouse',
      cover: 'plain:#74483a',
      edge: 3,
      eaves: 5.2,
      ridge: 7.6,
      depth: 6.6,
      wall: 'gault:#b79a68',
      band: red,
      frame: '#5a4a3e',
      porch: 'canopy',
      stack: 'none',
      garden: 'paved',
      homes: [
        [
          'w166456169',
          'RLR',
          {
            rear: 2.7,
            each: { 0: { paint: '#5a4a3e' }, 1: { paint: '#33413c' }, 2: { paint: '#5a4a3e' } },
          },
        ],
      ],
    },
    // Low shed for bicycles beside the way to the church.
    {
      type: 'shed',
      wall: 'board:#6a5a48',
      cover: 'felt:#55575a',
      edge: 1,
      homes: [['w837546208']],
    },
  ],
  blocks: [
    // Westfield House. The model adds the pointed door and the stone windows.
    [
      'w158290691',
      'councilFlats',
      {
        front: 7,
        floors: 2,
        eaves: 5.8,
        ridge: 8.8,
        ground: 3.1,
        roof: 'gable',
        overhang: 0.32,
        wall: 'gault:#a59572',
        cover: 'plain:#5c4b41',
        crest: '#9c5340',
        trim: '#8c3f33',
        gutter: '#8c3f33',
        lintel: red,
        frame: '#efece3',
        door: '#6b2a2c',
        bands: [
          [0.75, 0.15, red],
          [2.9, 0.24, red],
          [3.95, 0.15, red],
          [5.3, 0.24, red],
        ],
        canopy: 'none',
        sizes: { W: [1.65, 1.5, 3], w: [1.05, 1.35, 2] },
        bars: [
          { at: [-0.1, 14.6, 0, 8.2] },
          { at: [8.9, 14.6, -0.1, 24.2], ridges: 'across', ridge: 9.4 },
          { at: [-0.1, 8.9, 8, 24.2], ridges: 'across', ridge: 8.6 },
          { at: [4.8, 12.5, 23.9, 26.4], roof: 'flat', eaves: 3 },
        ],
        gablets: [
          [7, 0.2, 2.5, 1.7],
          [7, 0.505, 2.1, 1.5],
        ],
        walls: {
          7: ['WwW', '...'],
          0: ['w.W..w.W', 'W..W.wDW'],
          1: ['.', '.'],
          3: ['...', 'w.w'],
          6: ['w.W..W.w', 'W..W..W.'],
        },
        widths: { 7: [5.8, 3.1, 5.6] },
        stacks: [
          [14.1, 3.6, 2],
          [14.1, 5.6, 2],
          [14.1, 14, 3],
          [0.8, 6.2, 3],
        ],
        stackWall: red,
      },
    ],
    // Resurrection Lutheran Church. The model adds the cross and the name.
    [
      'w158290121',
      'store',
      {
        front: 12,
        floors: 1,
        eaves: 3.7,
        ridge: 7.3,
        wall: 'painted:#efeee8',
        cover: 'slate:#66686c',
        trim: '#e9e7df',
        frame: '#54483d',
        door: '#6e4a31',
        sill: '#dcd9cf',
        sizes: { w: [0.5, 2, 1], D: [1.7, 2.2, 2] },
        usual: ['.'],
        street: ['.'],
        bars: [
          { at: [-18, 20, -2, 15], roof: 'flat', eaves: 3.7, parapet: 0.2 },
          { turret: [-9.1, 5.6, 6.1], sides: 8, eaves: 3.9, ridge: 7.3 },
          { turret: [2.95, 5.9, 6.1], sides: 8, eaves: 3.9, ridge: 7.3 },
        ],
        walls: {
          12: ['wDw'],
          8: ['w.w'],
          9: ['w.w'],
          10: ['w.'],
          5: ['w.w'],
          7: ['w.w'],
          3: ['w.w'],
          2: ['w.w'],
          13: ['w'],
          14: ['w.w'],
          15: ['w.'],
          17: ['w.w.w'],
        },
      },
    ],
  ],
} satisfies StreetStudy
