import type { HomeChange, Window } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Cherry Hinton Road at the Perne Road roundabout, with the first block of
// Lilac Court on the corner. The houses with a model of their own are left out.
//
// Lilac Court: https://www.geograph.org.uk/photo/1653567 (8 January 2010, north
// end and west front) and https://www.geograph.org.uk/photo/5916077 (23
// September 2018, an entrance). Flat fronts with tall and small windows stand
// forward of recessed stairs, each with a door under a flat canopy and a strip
// of glass above it. The survey of 2022 gives the flat roof at 7.9 m.
// Three stairs with these widths are an estimate from the rhythm of the
// photographs, as are the depth of the recesses and the whole back.
// The fronts stand 1.1 m outside the outline, since a recess cannot cut into it.
const small: Window[] = [[0.5, 1.25, 2]],
  end: Window[] = [[0.46, 1.2, 2]]
const forward = (wide: number, windows: Window[]): HomeChange => ({
  add: [{ at: [0, wide, -1.1, 0], wing: { eaves: 7.9, walls: { front: { lower: windows, upper: windows } } } }],
})
const room: HomeChange = { ...forward(2.7, small), walls: { rear: { lower: small, upper: small } } }
const tall: HomeChange = { ...room, tall: [2.12, 2.12] }
const pair: HomeChange = {
  ...forward(5.4, [
    [0.28, 1.45, 2],
    [0.72, 1.45, 2],
  ]),
  tall: [2.12, 2.12],
  walls: { rear: { lower: [[0.5, 1.9, 3]], upper: [[0.5, 1.9, 3]] } },
}
const stair: HomeChange = {
  door: 0.95,
  doorStyle: 'plank',
  paint: '#e6e5de',
  pipe: '#e6e4dd',
  heads: [2.2, 5.14],
  tall: [1.3, 2.32],
  porch: 'canopy',
  hood: '#e3e1d9',
  // The first one only gives the canopy the width of the recess. The door takes its place.
  lower: [[0.5, 2.4, 1]],
  upperWindows: [[0.74, 1.05, 1]],
  walls: { rear: { lower: [[0.5, 0.7, 1]], upper: [[0.5, 0.7, 1]] } },
}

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
    // Each stair, room and pair of rooms is a slice of the outline from the
    // north. The end wall takes its window height from the first slice, so the
    // small window stands at the corner there and the tall one behind it. The
    // photograph has them the other way round.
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
          'LLLLLLLLLLLLL',
          {
            at: [2.7, 5.4, 8.1, 10.8, 16.2, 18.9, 21.6, 24.3, 29.7, 32.4, 35.1, 37.8],
            each: {
              0: { ...room, walls: { ...room.walls, left: { lower: end, upper: end } } },
              1: tall,
              2: stair,
              3: room,
              4: pair,
              5: room,
              6: stair,
              7: room,
              8: pair,
              9: room,
              10: stair,
              11: room,
              12: { ...tall, ...forward(2.53, [[0.5, 1.45, 2]]) },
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
