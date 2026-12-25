import type { HomeChange, Window } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Cherry Hinton Road at the Perne Road roundabout, with the first block of
// Lilac Court on the corner. The houses with a model of their own are left out.
//
// Lilac Court: https://www.geograph.org.uk/photo/1653567 (8 January 2010, north
// end and west front) and https://www.geograph.org.uk/photo/5916077 (23
// September 2018, an entrance). The survey of 2022 gives the flat roof at 7.9 m
// and two recesses in the front, 5 m wide and just over 1 m deep, on this block
// and on the two like it to the south. Each has the stairs behind a strip of
// glass over a flat canopy. Tall and small windows alternate on the parts
// between them, placed from the perspective of the first photograph. The name
// board and the row of windows in the middle of the end wall come from it too.
// The door in each recess is placed by eye and the whole back is an estimate.
// The fronts stand 1.1 m outside the outline, since a recess cannot cut into it.
type Place = [at: number, size: 'tall' | 'small']
/** Flats of the given length on three floors, with their windows from the left. */
const flats = (wide: number, places: Place[], rear: Window[]): HomeChange => {
  const row = (head: number) =>
    places.map(([at, size]): Window => (size === 'tall' ? [at, 1.5, 2, head, 2.12] : [at, 1.25, 2, head, 1.3]))
  return {
    add: [
      {
        at: [0, wide, -1.1, 0],
        wing: { eaves: 7.9, walls: { front: { lower: row(2.2), upper: row(4.86) } } },
      },
    ],
    walls: { rear: { lower: rear, upper: rear } },
  }
}
const landing: Window[] = [[0.5, 0.7, 1]]
const stair: HomeChange = {
  door: 1.1,
  doorStyle: 'plank',
  paint: '#e6e5de',
  pipe: '#e6e4dd',
  upperWindows: [[0.84, 1.2, 1, 5.14, 2.5]],
  // Canopy across the recess. It stops short of the walls, which keep their own eaves.
  add: [{ at: [0.07, 4.93, -0.95, 0], wing: { eaves: 2.56, open: 2.42, wall: 'render:#e3e1d9' } }],
  walls: { rear: { lower: landing, upper: landing } },
}
const north = flats(
  7.2,
  [
    [0.22, 'tall'],
    [0.74, 'small'],
  ],
  [
    [0.28, 1.25, 2],
    [0.75, 1.9, 3],
  ]
)
const end: Window[] = [[0.58, 1.25, 2]]

/** Half of a gable over a party wall. The storeys below it stand a little further out, under a dark beam. */
const gable = (from: number, to: number, at: number): HomeChange['add'] => {
  const windows: Window[] = [[at, 1.9, 3]]
  return [
    { at: [from, to, -0.5, 0], wing: { eaves: 5.2, walls: { front: { lower: windows, upper: windows } } } },
    {
      at: [from, to, -0.35, 0],
      wing: { eaves: 5.4, ridge: 7.7, roof: 'shed', timber: '#2b2a29', walls: { front: {} } },
    },
  ]
}

export default {
  homes: [
    // The two stairs and the flats between them are slices of the outline from the north.
    {
      type: 'flats',
      road: 'w4196887',
      edge: 2,
      eaves: 7.9,
      ridge: 7.9,
      wall: 'gault:#afa085',
      trim: '#eeede8',
      gutter: '#e6e4dd',
      pipe: '#a09378',
      overhang: 0.42,
      heads: [2.2, 4.86],
      tall: [1.3, 1.3],
      porch: 'none',
      lower: [],
      upperWindows: [],
      homes: [
        [
          'w172667568',
          'LLLLL',
          {
            at: [7.2, 12.2, 26.6, 31.6],
            each: {
              0: {
                ...north,
                walls: {
                  ...north.walls,
                  left: { lower: end, upper: end, board: ['LILAC COURT', 0.88, 3, 1.9, '#5b7396'] },
                },
              },
              1: stair,
              2: flats(
                14.4,
                [
                  [0.16, 'small'],
                  [0.36, 'tall'],
                  [0.64, 'tall'],
                  [0.84, 'small'],
                ],
                [
                  [0.13, 1.25, 2],
                  [0.38, 1.9, 3],
                  [0.62, 1.9, 3],
                  [0.87, 1.25, 2],
                ]
              ),
              3: stair,
              4: flats(
                8.73,
                [
                  [0.25, 'small'],
                  [0.81, 'tall'],
                ],
                [
                  [0.25, 1.9, 3],
                  [0.72, 1.25, 2],
                ]
              ),
            },
          },
        ],
      ],
    },
    // Pair with one broad gable over the party wall, half of it on each home.
    // https://www.geograph.org.uk/photo/7941722 (17 December 2024): buff
    // roughcast on the west half and white on the other, black studs above a dark
    // beam, dark barge boards, one window under the gable and one beside it. The
    // ground floor is behind traffic and hedges, so its windows, the doors and
    // the clipped hedge, which follows The Gables next door, are estimates.
    {
      type: 'detached',
      eaves: 5.5,
      ridge: 8,
      depth: 7.9,
      cover: 'plain:#4f433b',
      crest: '#4a3d36',
      trim: '#2b2a29',
      gutter: '#2b2a29',
      stackWall: 'brick:#76564a',
      glazing: 'bars',
      bay: false,
      lower: [],
      upperWindows: [[0.27, 1.05, 2]],
      porch: 'none',
      garden: 'hedge',
      drive: 'none',
      homes: [
        ['w170760355', 'R', { edge: 1, wall: 'dash:#ad9872', add: gable(0, 2.7, 0.54) }],
        ['w430553341', 'L', { edge: 1, wall: 'render:#e6e3d9', add: gable(3.48, 6.18, 0.46) }],
      ],
    },
  ],
} satisfies StreetStudy
