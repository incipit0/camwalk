import type { StreetStudy } from '../streetStudies'

// Yeoman Drive and the first court off Lawrence Weaver Road. The 14 March
// 2018 report, §3, records the earlier David Wilson phase and road.
// https://democracy.cambridge.gov.uk/documents/s42001/172111FUL%20-%20Report.pdf
// OSM outlines and EA 1 m ranges (2022 composite). Carry the two gabled
// rows over the joins to w1460179555 and w1460179558. The forecourts
// suggest garages below the wider upper floors. The garage count,
// joinery, brick tones and boundary types remain estimates.
const buff = 'brick:#c0a17b'
const tile = 'slate:#575956'
const white = '#e5e5df'

export default {
  homes: [
    // Six narrow fronts opposite the older apartment buildings.
    {
      type: 'flushRow',
      road: 'w190740660',
      edge: 2,
      eaves: 5.7,
      ridge: 9.04,
      depth: 10,
      wall: buff,
      cover: tile,
      frame: white,
      sill: '#d8d6cc',
      trim: white,
      porch: 'hood',
      hood: '#535956',
      doorStyle: 'half',
      lower: [[0.67, 1.9, 3]],
      upperWindows: [
        [0.22, 0.98, 1],
        [0.67, 1.75, 2],
      ],
      garden: 'open',
      drive: 'none',
      paving: 'flags',
      homes: [
        ['w1460179549', 'L', { paint: '#385363' }],
        ['w1460179548', 'R', { garden: 'beds' }],
        ['w1460179547', 'L', { paint: '#4d5b51' }],
        ['w1460179546', 'R', { paint: '#3d4d56' }],
        ['w1460179545', 'L', { garden: 'beds' }],
        ['w1460179544', 'R', { paint: '#4e5b52' }],
      ],
    },
    // The long elevations with fitted eaves face the service court behind.
    {
      type: 'flushRow',
      edge: 2,
      depth: 6.25,
      eaves: 5.25,
      ridge: 7.8,
      wall: buff,
      cover: tile,
      trim: white,
      frame: white,
      door: 1.12,
      porch: 'hood',
      hood: '#525555',
      doorStyle: 'half',
      lower: [
        [0.32, 2.42, 0],
        [0.58, 2.42, 0],
        [0.84, 2.42, 0],
      ],
      upperWindows: [
        [0.12, 1.46, 2],
        [0.37, 1.42, 2],
        [0.61, 1.1, 1],
        [0.85, 1.62, 2],
      ],
      tall: [1.35, 1.33],
      garden: 'open',
      drive: 'full',
      crossing: 2,
      homes: [
        // The service way ends opposite the first garage. Carry the
        // neighbouring apron depth across all three doors and the stair.
        ['w261884941', 'L', { plot: 3.35 }],
        ['w1460179556', 'L', { paint: '#464b4f' }],
      ],
    },
    {
      type: 'flushRow',
      road: 'w155192041',
      // Behind the cycle lane and the 1.48 m pavement.
      footway: 6.12,
      crossing: 5.83,
      edge: 0,
      depth: 6.3,
      floors: 3,
      eaves: 8,
      ridge: 10.7,
      wall: buff,
      cover: tile,
      frame: white,
      trim: white,
      porch: 'hood',
      hood: '#535856',
      doorStyle: 'panel',
      garden: 'beds',
      drive: 'none',
      paving: 'flags',
      lower: [
        [0.44, 1.17, 2],
        [0.76, 1.83, 3],
      ],
      upperWindows: [
        [0.18, 1.24, 2],
        [0.47, 1.19, 2],
        [0.76, 1.83, 3],
      ],
      walls: {
        rear: {
          lower: [
            [0.22, 2.42, 0],
            [0.64, 1.65, 2],
          ],
          upper: [
            [0.23, 1.35, 2],
            [0.75, 1.78, 2],
          ],
        },
      },
      homes: [
        ['w1460179559', 'L'],
        [
          'w1460179560',
          'R',
          {
            depth: 8.3,
            ridges: 'across',
            eaves: 8.3,
            ridge: 11,
            lower: [[0.67, 1.67, 2]],
            upperWindows: [
              [0.22, 0.95, 1],
              [0.67, 1.67, 2],
            ],
            garden: 'open',
          },
        ],
      ],
    },
  ],
  blocks: [
    [
      'w1460179531',
      'gardenCourt',
      {
        front: 0,
        floors: 2,
        eaves: 6.35,
        ridge: 8.05,
        roof: 'gable',
        wall: buff,
        cover: tile,
        frame: white,
        // The wide western opening is the mapped drive w1460179530.
        walls: { 0: ['Wnww', 'TdGG'], 1: ['wn', 'wn'], 2: ['wsws', '..s.'], 3: ['.'] },
        widths: { 0: [5.6, 1.12, 2.34, 2.34] },
        sizes: { T: [3.84, 2.78, 0] },
        canopy: 'none',
        garageDoor: '#565b61',
      },
    ],
  ],
} satisfies StreetStudy
