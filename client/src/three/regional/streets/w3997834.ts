import type { Finish, HomeChange, HomeOptions, Window, Wing } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Dane Drive and the east end of Wootton Way, on the Gough Way estate. Detached houses
// of about 1970, with a gable or a long roof over a flat double garage. Behind the brook
// are the gym, squash court and sheds of the Corpus Christi sports ground.
//
// Measured: eaves, ridges, their direction, wings and garages, from the Environment
// Agency 1 m height survey flown on 11 December 2019.
//
// Seen in photographs:
// - 11 Dane Drive, its neighbours and the roofs of the street: Bidwells, front and aerial
//   views of about 2025.
//   https://homes.bidwells.co.uk/properties/dane-drive-cambridge-cb3-9lp/rps_bid-CAM060657/
// - Roofs of Wootton Way and the sports ground: aerial view with a sale in Penarth Place,
//   April 2025. https://www.rightmove.co.uk/properties/158819777
// - The names of the college buildings: map of Leckhampton, 2024.
//   https://www.corpus.cam.ac.uk/sites/default/files/downloads/leckhampton_map2024.pdf
//
// Estimates: the south side of Dane Drive and all of Wootton Way have no photograph from
// the street. Their windows, doors, tiled parts and gardens follow the houses above.
const tiles = 'concrete:#67594d'
const red = 'brick:#84584a'
const orange = 'brick:#936750'
const hung = 'tile:#54433c'
const white = '#ecebe5'
const estate: HomeChange = {
  wall: red,
  cover: tiles,
  crest: '#5f5247',
  trim: white,
  gutter: '#dedcd5',
  frame: '#f0efea',
  thrift: true,
  flatBacks: true,
  eaves: 5.3,
  ridge: 6.9,
  heads: [2.15, 5],
  tall: [1.3, 1.15],
  porch: 'none',
  doorStyle: 'none',
  lower: [],
  garden: 'open',
  drive: 'none',
  paving: 'block',
  bins: false,
  // Just apart, so that a drive runs from the footway to each garage door.
  footway: 4.44,
  crossing: 4.43,
}
type Pieces = NonNullable<HomeOptions['add']>
/** Garage doors with their own colour and drive, on the face of a flat front. */
const garages = (
  left: number,
  front: number,
  wide = 2.7,
  count = 2,
  wall: Finish = red,
  paint: HomeOptions['paint'] = white
): Pieces =>
  Array.from({ length: count }, (_, i) => ({
    at: [left + i * wide, left + (i + 1) * wide, front - 0.16, front],
    wing: { eaves: 2.36, garage: true, wall, trim: white, paint },
  }))
/** Flat front with the entrance. Places run from its left end. */
const entry = (door: number, paint: HomeOptions['paint'], windows: Window[] = [], eaves = 2.55): Wing => ({
  eaves,
  trim: white,
  paint,
  walls: { front: { door, lower: windows } },
})
// Each `main` ends a few centimetres outside the wall, whose mapped line is not quite straight.
// `pipes: 'stack'` leaves out a downpipe which would stand on the flat roof beside a main block.
/** First floor of a main block between two places along the front, with hung tiles over a part of it. */
function upstairs(
  wide: number,
  from: number,
  to: number,
  windows: Window[],
  tiled?: [number, number]
): HomeChange {
  const at = (f: number) => (from + f * (to - from)) / wide
  return {
    upperWindows: windows.map(([f, ...rest]) => [at(f), ...rest]),
    patches: tiled && [[at((tiled[0] + tiled[1]) / 2), (tiled[1] - tiled[0]) * (to - from), 2.62, 5.12, hung]],
  }
}
const three: Window[] = [
  [0.11, 1, 2],
  [0.31, 1, 2],
  [0.51, 1, 2],
  [0.81, 2.5, 4],
]
const four: Window[] = [
  [0.12, 1.8, 3],
  [0.4, 2.2, 3],
  [0.67, 1.2, 2],
  [0.88, 1.9, 3],
]
const mirrored = (windows: Window[]) => windows.map(([f, ...rest]): Window => [1 - f, ...rest])
/** Hung tiles over part of a gable, in narrow strips that follow the verge. */
function gableTiles(wide: number, from: number, to: number, ridge = 6.9): HomeOptions['patches'] {
  const n = Math.round((to - from) / 0.3),
    w = (to - from) / n
  return Array.from({ length: n }, (_, i) => {
    const u = from + (i + 0.5) * w
    const rise = ((ridge - 5.3) * Math.min(u - w / 2, wide - u - w / 2)) / (wide / 2)
    return [u / wide, w, 2.5, 5.28 + Math.max(0, rise), hung]
  })
}

export default {
  tarmac: true,
  homes: [
    // Dane Drive, north side. Gables with a low wing beside them, which has the door and a garage.
    {
      type: 'lowSemi',
      ...estate,
      ridges: 'across',
      drive: 'side',
      homes: [
        [
          'w176195875',
          'R',
          {
            edge: 11,
            door: -0.8,
            depth: 12,
            lower: [
              [0.76, 2.3, 3],
              [0.3, 1.9, 3],
            ],
            upperWindows: [
              [0.76, 2.4, 3],
              [0.26, 1.3, 2],
            ],
            side: false,
            rear: 2.8,
            add: [
              {
                at: [8.55, 15.66, 4.3, 12],
                wing: {
                  eaves: 2.5,
                  ridge: 3.9,
                  roof: 'gable',
                  paint: '#40525c',
                  walls: { front: { door: 0.11, lower: [[0.42, 2.2, 3]] } },
                },
              },
              ...garages(12.9, 4.3, 2.7, 1),
            ],
          },
        ],
        [
          'w176195857',
          'L',
          {
            edge: 1,
            door: -0.8,
            eaves: 5.4,
            depth: 10.8,
            lower: [
              [0.3, 1.9, 3],
              [0.74, 2.3, 3],
            ],
            upperWindows: [
              [0.26, 1.3, 2],
              [0.74, 2.4, 3],
            ],
            patches: gableTiles(8.33, 0.05, 4),
            side: {
              eaves: 2.6,
              ridge: 3.9,
              roof: 'gable',
              paint: '#e9e7df',
              walls: { front: { door: 0.89, lower: [[0.57, 2.2, 3]] } },
            },
            add: garages(-8.3, 4.7, 2.7, 1),
          },
        ],
        // No. 11 has the more orange bricks.
        [
          'w176195864',
          'R',
          {
            edge: 5,
            door: -0.8,
            depth: 10.7,
            wall: orange,
            lower: [
              [0.76, 2.3, 3],
              [0.32, 1.9, 3],
            ],
            upperWindows: [[0.76, 2.4, 3]],
            patches: gableTiles(7.93, 0.05, 3.5),
            side: false,
            add: [
              {
                at: [7.93, 15.8, 1, 10.7],
                wing: {
                  eaves: 2.5,
                  ridge: 4.4,
                  roof: 'gable',
                  paint: '#3f7f80',
                  walls: { front: { door: 0.1, lower: [[0.44, 2.4, 3]] } },
                },
              },
              ...garages(12.9, 1, 2.7, 1, orange),
            ],
          },
        ],
        // Two garages under a lower roof beside the gable.
        [
          'w176195883',
          'L',
          {
            edge: 1,
            door: 1.1,
            doorStyle: 'half',
            porch: 'hood',
            paint: '#e9e7df',
            eaves: 5.4,
            depth: 10.7,
            lower: [[0.62, 2.8, 4]],
            upperWindows: [
              [0.24, 1.3, 2],
              [0.7, 2.4, 3],
            ],
            patches: gableTiles(8.53, 4.6, 8.48),
            side: false,
            add: [
              {
                at: [-6.5, 3.6, 5, 10.7],
                wing: {
                  eaves: 5.3,
                  ridge: 6.7,
                  roof: 'gable',
                  walls: {
                    front: {
                      upper: [
                        [0.14, 0.8, 1],
                        [0.44, 1.8, 3],
                      ],
                    },
                  },
                },
              },
              {
                at: [-8.4, -6.5, 5, 10.7],
                wing: { eaves: 2.6, ridge: 3.3, roof: 'lean', walls: { front: {} } },
              },
              { at: [-8.4, 0, 4.2, 5], wing: { eaves: 2.7, trim: white, wall: red, walls: { front: {} } } },
              ...garages(-7, 4.2),
            ],
          },
        ],
      ],
    },
    // Long roofs with the entrance and two garages in a flat front.
    {
      type: 'lowSemi',
      ...estate,
      homes: [
        [
          'w176195880',
          'L',
          {
            pipes: 'stack',
            edge: [5, 1],
            main: [0, 9.8],
            depth: 8.1,
            door: 4.5,
            lower: [[0.13, 2.4, 3]],
            ...upstairs(13.4, 0, 9.8, four, [0, 0.76]),
            side: false,
            front: entry(0.11, '#e9e7df', [[0.32, 1.2, 2]]),
            add: [
              ...garages(7.9, -2.5),
              { at: [9.8, 13.4, 0, 3], wing: { eaves: 2.5, trim: white, walls: { right: {}, rear: {} } } },
            ],
            fences: [['fence', [13.3, 3.1], [13.3, 8.1], 1.8, '#6b5847']],
          },
        ],
        // The porch of No. 9 is dark timber and glass.
        [
          'w176195863',
          'L',
          {
            edge: [5, 1],
            main: [2.4, 16.3],
            depth: 7.4,
            door: 8.7,
            lower: [[0.8, 2.6, 4]],
            ...upstairs(16.3, 2.4, 16.3, three, [0, 0.62]),
            stack: 'far',
            stackWall: red,
            pots: 2,
            side: 2.5,
            front: entry(0.9, '#3c332c', [[0.7, 1.7, 3]]),
            add: garages(0.2, -2.6, 2.7, 2, red, '#35605f'),
          },
        ],
        // Open ground in front of the low part on the right.
        [
          'w176195850',
          'L',
          {
            pipes: 'stack',
            edge: 5,
            main: [0, 11.6],
            depth: 8.5,
            road: 'w3997804',
            footway: 1.9,
            crossing: undefined,
            door: 1.4,
            doorStyle: 'half',
            porch: 'canopy',
            hood: white,
            paint: '#59373a',
            lower: [
              [0.3, 2.2, 3],
              [0.69, 2.6, 4],
            ],
            ...upstairs(13.2, 0, 11.6, mirrored(three), [0.38, 1]),
            side: false,
            drive: 'front',
            add: [
              {
                at: [11.6, 16.7, 3.8, 8.5],
                wing: { eaves: 2.8, trim: white, walls: { front: { lower: [[0.5, 1.8, 3]] } } },
              },
            ],
            fences: [['hedge', [12.4, 0.4], [12.4, 3.5], 1.7]],
          },
        ],
      ],
    },
    // South side, from the east.
    {
      type: 'lowSemi',
      ...estate,
      homes: [
        [
          'w176193842',
          'L',
          {
            pipes: 'stack',
            edge: [3, 5],
            stretch: [3.5, 0],
            main: [-0.1, 16.9],
            depth: 9,
            door: 13,
            lower: [
              [0.13, 2.4, 3],
              [0.42, 2.8, 4],
            ],
            ...upstairs(19.8, 0, 16.8, four, [0.21, 0.79]),
            side: 3,
            front: entry(0.12, '#34506a', [], 2.9),
            add: garages(14.2, -2.9),
          },
        ],
        [
          'w176193848',
          'L',
          {
            pipes: 'stack',
            edge: [3, 5],
            main: [-0.1, 12.36],
            depth: 8.8,
            ridge: 7,
            door: 8.4,
            lower: [
              [0.13, 1.8, 3],
              [0.34, 2.2, 3],
            ],
            ...upstairs(15.8, 0, 12.3, mirrored(three), [0.38, 1]),
            front: entry(0.12, '#7a2f2b'),
            add: garages(10.2, -3),
          },
        ],
        [
          'w176193844',
          'L',
          {
            edge: [3, 5],
            main: [2.18, 14.5],
            depth: 8.6,
            ridge: 7,
            wall: orange,
            door: 6.9,
            doorStyle: 'half',
            porch: 'canopy',
            hood: white,
            paint: '#2f4a3e',
            lower: [[0.78, 2.8, 4]],
            ...upstairs(14.3, 2.3, 14.3, four, [0, 0.55]),
            front: { eaves: 2.5, trim: white, walls: { front: {} } },
            add: garages(0.25, -3, 2.7, 2, orange),
          },
        ],
        [
          'w176193831',
          'L',
          {
            pipes: 'stack',
            edge: [3, 5],
            main: [0, 12.2],
            depth: 7.6,
            ridge: 6.8,
            door: 6.3,
            lower: [[0.18, 2.6, 4]],
            upper: hung,
            split: 2.6,
            ...upstairs(14.5, 0, 12.2, four),
            front: entry(0.11, '#e9e7df', [[0.28, 1, 2]], 2.5),
            add: garages(8.95, -3.7),
          },
        ],
        // The ground floor stands out under a tiled lean-to, with the door set back in the middle.
        [
          'w176193857',
          'L',
          {
            edge: 1,
            setBack: 2,
            depth: 8,
            ridge: 6.8,
            door: 7,
            doorStyle: 'half',
            paint: '#40525c',
            ...upstairs(14, 0, 14, four, [0, 0.54]),
            add: [
              {
                at: [0, 6.2, -2, 0],
                wing: { eaves: 2.6, ridge: 3.3, roof: 'lean', walls: { front: {}, right: {} } },
              },
              { at: [6.2, 7.8, -2, 0], wing: { eaves: 2.6, ridge: 3.3, roof: 'lean', open: 2.35 } },
              {
                at: [7.8, 14, -2, 0],
                wing: {
                  eaves: 2.6,
                  ridge: 3.3,
                  roof: 'lean',
                  walls: {
                    left: {},
                    front: {
                      lower: [
                        [0.2, 1.6, 3],
                        [0.66, 2.6, 4],
                      ],
                    },
                  },
                },
              },
              ...garages(0.2, -2),
            ],
          },
        ],
      ],
    },
    // Wootton Way, north side, from the west.
    {
      type: 'lowSemi',
      ...estate,
      road: 'w3997791',
      ridge: 6.8,
      homes: [
        [
          'w176193846',
          'L',
          {
            pipes: 'stack',
            edge: [7, 1],
            main: [-0.12, 12.46],
            depth: 8.6,
            door: 5.6,
            lower: [[0.15, 2.6, 4]],
            ...upstairs(14.7, 0, 12.4, three, [0, 0.62]),
            front: entry(0.12, '#7a2f2b', [[0.3, 1.2, 2]], 2.5),
            add: garages(9.15, -2.8),
          },
        ],
        [
          'w176193809',
          'L',
          {
            edge: [7, 1],
            main: [2.72, 14.9],
            depth: 7.9,
            door: 8.6,
            lower: [[0.82, 2.6, 4]],
            ...upstairs(14.8, 2.8, 14.8, mirrored(four), [0.24, 1]),
            loft: ['solar'],
            front: entry(0.88, '#2f4a3e', [[0.69, 1, 2]], 2.6),
            add: garages(0.2, -3),
          },
        ],
        [
          'w176193828',
          'L',
          {
            pipes: 'stack',
            edge: [7, 1],
            main: [-0.1, 12.1],
            depth: 8.5,
            door: 5.5,
            wall: orange,
            lower: [[0.15, 2.4, 3]],
            ...upstairs(14.3, 0, 12, four, [0, 0.54]),
            loft: ['solar'],
            front: entry(0.12, '#e9e7df', [[0.3, 1, 2]], 2.5),
            add: garages(8.75, -2.5, 2.7, 2, orange),
          },
        ],
        // Beyond the end of the road. Its garage stands in front and opens towards the turning place.
        [
          'w176193836',
          'L',
          {
            edge: 3,
            depth: 7.9,
            road: 'w3997827',
            footway: 1.9,
            crossing: undefined,
            door: 2.6,
            doorStyle: 'half',
            porch: 'canopy',
            hood: white,
            paint: '#34506a',
            lower: [
              [0.42, 1.6, 3],
              [0.78, 2.6, 4],
            ],
            ...upstairs(12.7, 0, 12.7, mirrored(three), [0.38, 1]),
            drive: 'front',
            add: [
              {
                at: [7.6, 12.6, -9, -3.4],
                wing: {
                  eaves: 2.45,
                  trim: white,
                  paint: white,
                  walls: {
                    front: {},
                    rear: {},
                    right: {},
                    left: {
                      lower: [
                        [0.26, 2.3, 0],
                        [0.74, 2.3, 0],
                      ],
                    },
                  },
                },
              },
            ],
          },
        ],
      ],
    },
    // South side, from the east.
    {
      type: 'lowSemi',
      ...estate,
      road: 'w3997791',
      ridge: 7,
      homes: [
        // The entrance stands out between the house and its garages.
        [
          'w176193818',
          'L',
          {
            pipes: 'stack',
            edge: [3, 8],
            plot: 15.9,
            main: [-0.1, 12.36],
            depth: 9.2,
            door: 8.6,
            lower: [
              [0.13, 2.2, 3],
              [0.35, 2, 3],
            ],
            ...upstairs(15.4, 0, 12.3, three, [0, 0.62]),
            front: { eaves: 2.6, trim: white, walls: { front: {} } },
            add: [
              ...garages(10.15, -2.2, 2.6),
              {
                at: [7.25, 10, -4.08, -4],
                wing: {
                  eaves: 2.5,
                  trim: white,
                  paint: '#59373a',
                  walls: {
                    front: {
                      door: 0.5,
                      lower: [
                        [0.16, 0.5, 1],
                        [0.84, 0.5, 1],
                      ],
                    },
                  },
                },
              },
            ],
          },
        ],
        [
          'w176193806',
          'L',
          {
            edge: [1, 3],
            depth: 8,
            ridge: 6.8,
            door: 5.4,
            lower: [[0.14, 2.6, 4]],
            upper: hung,
            split: 2.9,
            ...upstairs(14.9, 0, 14.9, mirrored(four)),
            front: entry(0.12, '#e9e7df', [[0.31, 1.6, 3]], 2.8),
            add: garages(9.35, -2.8),
          },
        ],
        [
          'w176193796',
          'L',
          {
            pipes: 'stack',
            edge: [3, 5],
            main: [0, 12.46],
            depth: 8.7,
            door: 8.1,
            lower: [
              [0.13, 2.4, 3],
              [0.34, 1.4, 2],
            ],
            ...upstairs(15.8, 0, 12.4, mirrored(three), [0.38, 1]),
            front: entry(0.13, '#40525c', [], 2.7),
            add: garages(10.2, -2.9),
          },
        ],
      ],
    },
    // Beside the path at the end of Dane Drive. Its doors look back at the road.
    {
      type: 'garage',
      wall: red,
      paint: white,
      trim: white,
      homes: [['w432922457', 'C', { edge: 2, eaves: 2.45, ridge: 2.45, road: 'w3997804' }]],
    },
    // Corpus Christi sports ground, west of the pavilion: the gym and the squash court under
    // two roofs side by side, and low sheds behind them.
    {
      type: 'lowSemi',
      ...estate,
      road: 'w148617095',
      ridges: 'each',
      footway: undefined,
      crossing: undefined,
      garden: 'none',
      lower: [],
      upperWindows: [],
      homes: [
        [
          'w148617060',
          'LL',
          {
            edge: 5,
            at: [7.75],
            walls: { left: {}, right: {}, rear: {} },
            each: {
              0: {
                eaves: 5.7,
                ridge: 7.45,
                depth: 12.1,
                wall: 'render:#d6ccb0',
                cover: 'zinc:#a9b4bb',
                crest: '#a9b4bb',
                patches: [[0.74, 0.9, 0.1, 5.2, 'board:#3a3c3c']],
              },
              1: {
                eaves: 5.4,
                ridge: 6.5,
                depth: 10.9,
                wall: 'painted:#e4e1d6',
                cover: 'concrete:#6f5245',
                door: 5.9,
                doorStyle: 'plank',
                paint: '#3f4a45',
                lower: [[0.35, 1.2, 2]],
              },
            },
          },
        ],
      ],
    },
    {
      type: 'shed',
      road: 'w148617095',
      homes: [
        [
          'w148617061',
          'L',
          { edge: 3, eaves: 2.4, ridge: 3.2, door: 2, wall: 'board:#4c4238', cover: 'felt:#55524c' },
        ],
      ],
    },
  ],
} satisfies StreetStudy
