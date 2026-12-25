import type { HomeRow } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// St Barnabas Road from Tenison Road round the bend: 1 to 23 and 2 to 18, and the flats behind 95
// Tenison Road.
//
// Seen: photographs of 16 May 2020 on the house pages of Capturing Cambridge for 1 to 17, 2 and 12 to 18,
// and https://www.geograph.org.uk/photo/4370106 (February 2015) and 6532352 (July 2020) along the road.
// They show the bays, gables, timbering, dormers, doors and front walls.
// Measured: eaves, ridges, gables, side parts and rear wings, from the Environment Agency 1 m height
// survey flown on 11 December 2019.
//
// Estimates: the fronts of numbers 4 and 6 (no photograph), of which only the roofs are measured, the
// gables of 17 to 23 one by one, all backs, and door colours which no photograph shows. The middle of
// 16 and 18 stands two metres further back than it is drawn here.
const gault = 'gault:#a3936f',
  yellow = 'gault:#c2ae7f',
  red = 'brick:#8f5140',
  slate = 'slate:#66686c'
const ochre = '#d6c294',
  white = '#efede5',
  black = '#26282a',
  green = '#33453f',
  timber = '#2f2b28'
const stone = (paint: `#${string}`) => ({ paint, base: `render:${paint}`, apron: `render:${paint}` }) as const

/** Tall pair with a steep timbered gable over each bay and the doors in the middle. */
const pair = {
  type: 'gabledVilla',
  thrift: true,
  wall: gault,
  quoins: red,
  lintel: 'render:#d6c294',
  arch: 'flat',
  bandAt: [],
  dentil: red,
  gutter: '#2f3132',
  finial: undefined,
  roof: 'gable',
  porch: 'hood',
  hood: '#d6c294',
  doorStyle: 'half',
  glazing: 'top',
  heads: [2.8, 6.05],
  tall: [2, 1.8],
  stack: 'far',
  stackWall: red,
  stackHigh: 1.5,
  outrigger: false,
  gardenWall: 'gault:#b7a37a',
} satisfies Partial<HomeRow>
/** Half of a wing behind both homes. The left home has its door at the right. */
const wing = (
  door: 'L' | 'R',
  wide: number,
  half: number,
  from: number,
  to: number,
  eaves: number,
  ridge: number
) => {
  const at: [number, number, number, number] =
    door === 'R' ? [wide - half, wide, from, to] : [0, half, from, to]
  const under: [number, number] = door === 'R' ? [wide - half, wide + half] : [-half, half]
  return { at, under, wing: { eaves, ridge, roof: 'gable' as const } }
}
/** The five pairs up to the bend are deep: a middle wing under one ridge, then a cross roof. */
const deep = (ridge: number) => ({
  rear: [
    [4, [6, ridge, 'gable']],
    [3.2, [5.6, 7.6, 'cross']],
    [9, 3],
  ] as [number, [number, number, 'gable' | 'cross'] | number][],
})
/** Black timbers over white render on one half of numbers 16 and 18. */
const frame = 'board:#2f2b28'
const timbers: [number, number, number, number, typeof frame][] = [
  [0.5, 8, 2.72, 2.9, frame],
  [0.5, 8, 4, 4.14, frame],
  [0.5, 8, 5.62, 5.8, frame],
  ...[0.06, 0.16, 0.27, 0.38, 0.49, 0.59, 0.69, 0.79, 0.89, 0.98].map(
    (at): [number, number, number, number, typeof frame] => [at, 0.17, 2.9, 5.62, frame]
  ),
]

export default {
  homes: [
    // Numbers 1 and 3: white bays at the outer ends, and sashes and dormers between them.
    {
      ...pair,
      type: 'stoneBayVilla',
      wall: 'gault:#94845f',
      quoins: false,
      lintel: `render:${white}`,
      dentil: undefined,
      glazing: 'sash',
      doorStyle: 'none',
      porch: 'none',
      eaves: 7.5,
      ridge: 9.4,
      ridgeAt: 4.7,
      depth: 9.4,
      rear: false,
      bay: { wide: 2.9, out: 0.9, top: 'hip', at: 0.78, ...stone(white) },
      dormers: [{ at: 0.3, wide: 1.5, lights: 1, high: 1.1, up: 0.3, wall: 'tile:#66686c' }],
      lower: [[0.3, 1, 1]],
      upperWindows: [[0.3, 1, 1]],
      stack: 'door',
      stackWall: 'gault:#94845f',
      garden: 'wall',
      homes: [
        [
          'w134751139',
          'RL',
          {
            edge: 0,
            each: {
              0: {
                paint: green,
                door: 7.3,
                walls: { left: { door: 0.4 } },
                add: [{ at: [0, 4, 9.4, 15.5], wing: [5.3, 6.6, 'gable'] }],
              },
              1: {
                paint: black,
                walls: { right: { door: 0.6 } },
                add: [{ at: [2.5, 6.5, 9.4, 18], wing: [5.3, 6.6, 'gable'] }],
              },
            },
          },
        ],
      ],
    },
    // Numbers 5 and 7: red tile roofs, white roughcast over red brick and black timbers.
    {
      type: 'roughcastVilla',
      thrift: true,
      wall: red,
      upper: 'render:#ebe8dd',
      cover: 'plain:#8a4b39',
      eaves: 7.2,
      ridge: 10.3,
      ridgeAt: 4.4,
      depth: 9.2,
      roof: 'gable',
      heads: [2.75, 5.95],
      tall: [1.9, 1.7],
      lintel: `render:${white}`,
      porch: 'lean',
      bay: { shape: 'square', wide: 2.9, out: 0.8, at: 0.62, apron: 'render:#ebe8dd', paint: white, base: red },
      gables: [
        {
          at: 0.62,
          wide: 4.4,
          low: 7.1,
          top: 10.1,
          wall: 'render:#ebe8dd',
          timber,
          window: [1.5, 3, 1.05, 0.55],
        },
      ],
      dormers: [{ shared: true, wide: 1.8, lights: 2, high: 0.9, up: 0.6 }],
      upperWindows: [[0.17, 0.8, 1]],
      stack: 'far',
      garden: 'fence',
      homes: [
        [
          'w134751134',
          'RL',
          {
            edge: 0,
            each: {
              0: { paint: '#2f4a6b', add: [wing('R', 7.1, 3.8, 9.2, 17.5, 5.9, 7.6)] },
              1: { paint: '#6a2f2c', add: [wing('L', 7.1, 3.8, 9.2, 17.5, 5.9, 7.6)] },
            },
          },
        ],
      ],
    },
    // Numbers 9 and 11: white joinery and slate skirts. The gable of 11 has black timbers.
    {
      ...pair,
      quoins: false,
      dentil: undefined,
      cover: slate,
      eaves: 7.3,
      ridge: 9.6,
      ridgeAt: 4.7,
      depth: 9.2,
      rear: [
        [3.6, [6, 8.1, 'gable']],
        [9, [5.6, 7, 'cross']],
      ],
      hood: white,
      trim: white,
      bay: {
        wide: 3,
        out: 0.8,
        top: 'hip',
        at: 0.63,
        lights: 3,
        pier: 0,
        moulded: false,
        skirt: true,
        paint: white,
        base: gault,
        apron: gault,
      },
      gables: [
        {
          at: 0.63,
          wide: 4.8,
          low: 7.1,
          top: 9.5,
          wall: 'render:#ebe8dd',
          timber: white,
          window: [1.5, 3, 0.95, 0.4],
        },
      ],
      dormers: [{ at: 0.15, wide: 1.4, lights: 2, high: 1, up: 0.35, roof: 'flat' }],
      upperWindows: [[0.15, 0.75, 1]],
      stackWall: gault,
      garden: 'fence',
      homes: [
        [
          'w134751131',
          'RL',
          {
            edge: 0,
            each: {
              0: { paint: '#8e2338' },
              1: {
                paint: black,
                trim: timber,
                gables: [
                  {
                    at: 0.63,
                    wide: 4.8,
                    low: 7.1,
                    top: 9.5,
                    wall: 'render:#ebe8dd',
                    timber,
                    window: [1.5, 3, 0.95, 0.4],
                  },
                ],
                add: [
                  {
                    at: [6.8, 8.4, 5, 8.6],
                    wing: {
                      eaves: 5.8,
                      ridge: 6.7,
                      roof: 'hip',
                      walls: { front: {}, right: { lower: [[0.5, 1.7, 3]], upper: [[0.5, 1.7, 3]] } },
                    },
                  },
                ],
              },
            },
          },
        ],
      ],
    },
    // Numbers 13 to 23: stone bays, square on the left house and canted on the right one, roughcast gables
    // and one white dormer over both doors.
    {
      ...pair,
      cover: slate,
      ridgeAt: 4.8,
      depth: 9.1,
      eaves: 7.5,
      ridge: 9.95,
      bay: { wide: 3, out: 0.85, top: 'hip', at: 0.61, ...stone(ochre) },
      gables: [
        {
          at: 0.61,
          wide: 4.7,
          low: 7.3,
          top: 9.85,
          wall: 'dash:#b9ac8a',
          timber: white,
          window: [1.6, 3, 0.95, 0.45],
        },
      ],
      dormers: [
        { shared: true, wide: 2.6, lights: 4, high: 0.95, up: 0.4, roof: 'flat', wall: `render:${white}` },
      ],
      upperWindows: [[0.17, 0.95, 1]],
      trim: timber,
      garden: 'wall',
      drive: 'front',
      paving: 'block',
      homes: [
        [
          'w134751144',
          'RL',
          {
            edge: 0,
            ...deep(9.5),
            each: {
              0: { paint: black, bay: { shape: 'square', wide: 3.3, lights: 2 } },
              1: { paint: white, bay: { lights: 2 } },
            },
          },
        ],
        [
          'w134751145',
          'RL',
          {
            edge: 0,
            ...deep(9.4),
            garden: 'privet',
            each: {
              0: { paint: black, bay: { shape: 'square', wide: 3.3, lights: 2 } },
              1: {
                paint: '#2f4a6b',
                gables: [
                  {
                    at: 0.61,
                    wide: 4.7,
                    low: 7.3,
                    top: 9.8,
                    wall: 'render:#ebe8dd',
                    timber,
                    window: [1.6, 3, 0.95, 0.45],
                  },
                ],
              },
            },
          },
        ],
        [
          'w134751133',
          'RL',
          {
            edge: 0,
            ...deep(9.2),
            ridge: 9.75,
            trim: white,
            garden: 'privet',
            each: {
              0: {
                paint: green,
                bay: { shape: 'square', wide: 3.2, lights: 2 },
                gables: [
                  {
                    at: 0.61,
                    wide: 4.7,
                    low: 7.3,
                    top: 9.6,
                    wall: 'dash:#b9ac8a',
                    timber: white,
                    window: [1.6, 3, 0.95, 0.4],
                  },
                ],
              },
              1: {
                paint: '#6a2f2c',
                bay: stone(white),
                gables: [
                  {
                    at: 0.61,
                    wide: 4.7,
                    low: 7.3,
                    top: 9.6,
                    wall: 'render:#ebe8dd',
                    window: [1.2, 2, 0.95, 0.4],
                  },
                ],
              },
            },
          },
        ],
      ],
    },
    // Number 2: white render on a brick foot, a tall timbered gable and a lower one beside it.
    {
      type: 'roughcastVilla',
      thrift: true,
      wall: 'render:#ebe7da',
      upper: 'render:#ebe7da',
      plinth: red,
      cover: 'plain:#5b4a42',
      roof: 'gable',
      ridges: 'across',
      eaves: 6.3,
      ridge: 9.3,
      depth: 10.1,
      rear: [6.1, 8.8, 'gable'],
      side: {
        eaves: 6,
        ridge: 7.9,
        roof: 'cross',
        paint: '#2f4a6b',
        walls: {
          front: {
            door: 0.8,
            lower: [[0.25, 0.8, 1]],
            upper: [
              [0.28, 0.85, 1],
              [0.72, 0.85, 1],
            ],
          },
        },
      },
      heads: [2.7, 5.7],
      tall: [1.6, 1.4],
      bay: false,
      gables: [],
      lintel: 'render:#ebe7da',
      patches: [
        [0.5, 5.6, 6.32, 6.5, frame],
        [0.5, 0.16, 7.75, 8.95, frame],
        [0.31, 0.14, 6.5, 7.9, frame],
        [0.69, 0.14, 6.5, 7.9, frame],
      ],
      gableWindows: [[0.5, 1.7, 3, 7.65, 1]],
      doorStyle: 'none',
      lower: [
        [0.3, 1.1, 1],
        [0.68, 1.1, 1],
      ],
      upperWindows: [
        [0.3, 0.95, 1],
        [0.68, 0.95, 1],
      ],
      stack: 'none',
      garden: 'hedge',
      drive: 'side',
      paving: 'block',
      homes: [['w134751732', 'L', { edge: 8 }]],
    },
    // Number 4. The survey shows one gable to the road on the right and a lower roof beside it.
    {
      ...pair,
      wall: yellow,
      cover: slate,
      eaves: 6.4,
      ridge: 8.8,
      ridgeAt: 4.2,
      depth: 7,
      rear: [6.5, 8.6, 'gable'],
      bay: { wide: 2.8, out: 0.8, top: 'hip', at: 0.74, ...stone(ochre) },
      gables: [
        {
          at: 0.74,
          wide: 4.8,
          low: 6.5,
          top: 8.75,
          wall: 'render:#ebe8dd',
          timber,
          window: [1.3, 2, 0.9, 0.4],
        },
      ],
      heads: [2.7, 5.75],
      tall: [1.85, 1.65],
      lower: [[0.12, 1, 1]],
      upperWindows: [
        [0.12, 1, 1],
        [0.36, 0.9, 1],
      ],
      door: 3.6,
      stack: 'door',
      garden: 'hedge',
      homes: [['w134751725', 'L', { edge: 4, paint: green }]],
    },
    // Number 6. The survey shows two gables to the road.
    {
      ...pair,
      wall: yellow,
      cover: slate,
      eaves: 7.3,
      ridge: 9.5,
      ridgeAt: 5,
      depth: 10.4,
      rear: [5.5, 6.7, 'gable'],
      side: { eaves: 4.2, ridge: 5, roof: 'lean' },
      bay: { wide: 2.9, out: 0.8, top: 'hip', at: 0.22, twin: true, ...stone(ochre) },
      gables: [{ wide: 4.4, low: 7.3, top: 9.4, wall: 'render:#ebe8dd', timber, window: [1.3, 2, 0.9, 0.4] }],
      upperWindows: [[0.5, 0.95, 1]],
      stack: 'both',
      garden: 'hedge',
      drive: 'side',
      paving: 'gravel',
      homes: [['w134751736', 'C', { edge: 8, paint: '#6a2f2c' }]],
    },
    // The flats: grey-buff brick with two steep gables, white windows and a railing.
    {
      ...pair,
      wall: 'gault:#c4b79b',
      quoins: false,
      dentil: undefined,
      cover: slate,
      crested: false,
      eaves: 7.4,
      ridge: 10.2,
      ridgeAt: 3.9,
      depth: 7.8,
      rear: [7.2, 10, 'gable'],
      side: 3,
      bay: false,
      porch: 'none',
      gables: [
        { at: 0.25, wide: 4.4, low: 7.4, top: 10.1, wall: 'gault:#c4b79b', window: [1, 2, 1.2, 0.5] },
        { at: 0.75, wide: 4.4, low: 7.4, top: 10.1, wall: 'gault:#c4b79b', window: [1, 2, 1.2, 0.5] },
      ],
      lintel: 'render:#ddd5c2',
      heads: [2.5, 5.4],
      tall: [1.6, 1.5],
      lower: [
        [0.16, 0.9, 1],
        [0.34, 0.9, 1],
        [0.66, 0.9, 1],
        [0.84, 0.9, 1],
      ],
      upperWindows: [
        [0.16, 0.9, 1],
        [0.34, 0.9, 1],
        [0.66, 0.9, 1],
        [0.84, 0.9, 1],
      ],
      stack: 'none',
      garden: 'rail',
      paint: green,
      homes: [['w134751719', 'C', { edge: 4 }]],
    },
    // Numbers 14 and 12, which close the view along the road: timbered gables over white bays with
    // tiled skirts, and two small gabled dormers over the round red arches of the doors.
    {
      ...pair,
      wall: 'brick:#77594c',
      lintel: 'brick:#a5503c',
      arch: 'segment',
      cover: 'plain:#5f4238',
      eaves: 7.3,
      ridge: 10,
      ridgeAt: 5,
      depth: 9.4,
      crest: '#6d3f33',
      finial: '#6d3f33',
      porch: 'round',
      doorStyle: 'panel',
      glazing: 'sash',
      rear: 3.2,
      side: 3.2,
      bay: {
        shape: 'square',
        wide: 2.8,
        out: 0.7,
        top: 'hip',
        at: 0.63,
        lights: 2,
        pier: 0,
        moulded: false,
        skirt: true,
        paint: white,
        base: red,
        apron: 'brick:#77594c',
      },
      gables: [
        {
          at: 0.63,
          wide: 4.6,
          low: 7.2,
          top: 9.95,
          wall: 'render:#e2dac6',
          timber: white,
          window: [1, 2, 1.3, 0.35],
        },
      ],
      dormers: [{ at: 0.17, wide: 1.5, lights: 2, high: 0.95, up: 0.35, wall: 'render:#e2dac6' }],
      upperWindows: [[0.15, 0.85, 1]],
      stackWall: 'brick:#77594c',
      pots: 2,
      garden: 'privet',
      gardenWall: red,
      homes: [
        [
          'w134751738',
          'RL',
          {
            edge: 9,
            each: {
              0: {
                paint: '#2c4fa3',
                trim: white,
                // The lower rooms of the outline stand before the ground floor of this wing.
                add: [
                  {
                    at: [2.8, 6.5, 9.4, 17.8],
                    under: [2.8, 10.2],
                    wing: {
                      eaves: 5.9,
                      ridge: 7.6,
                      roof: 'gable',
                      walls: {
                        left: {
                          upper: [
                            [0.25, 1.7],
                            [0.75, 1.2],
                          ],
                        },
                      },
                    },
                  },
                ],
              },
              1: {
                paint: green,
                trim: timber,
                gables: [
                  {
                    at: 0.63,
                    wide: 4.6,
                    low: 7.2,
                    top: 9.95,
                    wall: 'render:#e2dac6',
                    timber,
                    window: [1, 2, 1.3, 0.35],
                  },
                ],
                add: [wing('L', 6.5, 3.3, 9.4, 17.8, 5.9, 7.6)],
              },
            },
          },
        ],
      ],
    },
    // Numbers 18 and 16: black timbers over white render, leaded casements and broad brown roofs.
    {
      type: 'timberedSemi',
      thrift: true,
      wall: 'render:#ece9df',
      upper: 'render:#ece9df',
      plinth: 'brick:#8d5744',
      cover: 'concrete:#5a463d',
      roof: 'hip',
      fill: true,
      eaves: 5.95,
      ridge: 8.6,
      ridgeAt: 5.7,
      depth: 10.3,
      rear: false,
      gables: [],
      bay: false,
      porch: 'none',
      doorStyle: 'half',
      glazing: 'bars',
      heads: [2.35, 5.4],
      tall: [1.35, 1.2],
      lower: [
        [0.74, 2.5, 4],
        [0.3, 1.5, 3],
      ],
      upperWindows: [
        [0.74, 2.3, 4],
        [0.25, 1.9, 3],
      ],
      patches: timbers,
      stack: 'both',
      stackWall: 'brick:#8d5744',
      garden: 'open',
      drive: 'front',
      paving: 'block',
      homes: [
        [
          'w134751724',
          'RL',
          {
            edge: [6, 10],
            each: {
              0: { paint: black, add: [{ at: [0.2, 5, 10.3, 16], wing: [5.8, 7, 'hip'] }] },
              1: { paint: green, garden: 'fence', add: [{ at: [3.2, 8, 10.3, 17.5], wing: [5.8, 7, 'hip'] }] },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
