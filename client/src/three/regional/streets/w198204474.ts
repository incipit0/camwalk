import type { StreetStudy } from '../streetStudies'

// Three plots on the Marion Close side of the garden paths.
// The planning report for no. 7 (15 May 2008) describes the post-war
// detached houses here. The rest of the close runs on under w4076080.
// https://democracy.cambridge.gov.uk/CeConvert2PDF.aspx?A=1&F=Item+8.4+-+7+Marion+Close%2C+Cambridge.pdf&MID=2300&R=0
// OSM gives unusually deep setbacks to the side wings. EA 2022 regional
// composite for w158294354, heights of the others estimated from its
// neighbours. Garage positions, brick, render, glazing and gardens inferred.
const brick = 'brick:#a36b54'
const pale = 'render:#dfdcd3'
const house = {
  road: 'w4076080',
  type: 'lowSemi',
  wall: brick,
  roof: 'hip',
  flatBacks: true,
  cover: 'concrete:#5b5553',
  gutter: '#393735',
  stack: 'far',
  stackWall: brick,
  pots: 2,
  glazing: 'top',
  doorStyle: 'half',
  drive: 'side',
  garden: 'hedge',
} as const
export default {
  homes: [
    {
      ...house,
      edge: 0,
      eaves: 5.65,
      ridge: 7.7,
      depth: 11.8,
      upper: pale,
      side: { eaves: 5.45, ridge: 7.4, roof: 'hip', garage: true, paint: '#edeae4' },
      rear: 2.8,
      homes: [
        [
          'w158294322',
          'R',
          {
            porch: 'recess',
            garden: 'open',
            paving: 'block',
            paint: '#30434c',
            lower: [[0.67, 3.2, 4]],
            upperWindows: [
              [0.21, 1.7, 2],
              [0.67, 2.95, 4],
            ],
          },
        ],
      ],
    },
    {
      ...house,
      edge: 2,
      eaves: 6,
      ridge: 8.7,
      depth: 10.9,
      porch: 'canopy',
      side: { eaves: 5.75, ridge: 8.1, roof: 'hip', garage: true, wall: 'render:#d9d6cc', paint: '#47504a' },
      rear: 2.9,
      homes: [
        [
          'w158294354',
          'L',
          {
            paving: 'gravel',
            paint: '#51423b',
            panels: 'board:#614639',
            garden: 'privet',
            lower: [[0.66, 2.95, 4]],
            upperWindows: [
              [0.22, 1.55, 2],
              [0.68, 2.65, 3],
            ],
          },
        ],
      ],
    },
    {
      ...house,
      edge: 0,
      eaves: 5.7,
      ridge: 7.75,
      depth: 11.5,
      roof: 'gable',
      wall: 'brick:#9d6854',
      side: { eaves: 5.4, ridge: 7.2, roof: 'cross', garage: true, paint: '#654637' },
      rear: [
        [2.1, [5.2, 6.8, 'hip']],
        [5.1, 2.85],
      ],
      homes: [
        [
          'w162141771',
          'R',
          {
            paving: 'concrete',
            paint: '#374a42',
            upper: pale,
            porch: 'glazed',
            flank: 'hedge',
            lower: [[0.645, 2.8, 4]],
            upperWindows: [
              [0.24, 1.2, 2],
              [0.68, 2.5, 3],
            ],
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
