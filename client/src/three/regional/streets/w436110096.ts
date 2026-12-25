import { gardenEnd } from '../gardenEnd'
import type { HomeChange, Window } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Cherry Hinton Road: 295 to 317, three rows of four between Lichfield Road and the
// Perne Road roundabout, and the pair beside The Gables beyond it. The rows are on
// the aerial of 1946. The houses with a model of their own are left out.
//
// Seen in photographs:
// - 317 and the row behind it: red brick, brown tiles, a stack over each end
//   house, white bays through both floors at the ends and flat windows between
//   them, a white hood over the door of 317 and a wide flat one at 313. 311 and
//   309 are pale. The east wall of 317 has four white windows (John Sutton,
//   11 January 2014).
//   https://www.geograph.org.uk/photo/3813523
// - 311 in pebbledash, with a smooth cream first floor next door (John Sutton,
//   14 November 2016). The photograph does not name them. The places fit the
//   view of 2014.
//   https://www.geograph.org.uk/photo/5193361
// - the west wall of 295 with its white front door, brick heads over the
//   openings, a green gate and the buff garden wall (25 February 2018)
//   https://capturingcambridge.org/?p=2953
// - the red-brown fence of 317 along Perne Road (John Sutton, 17 December 2024)
//   https://www.geograph.org.uk/photo/7941722
//
// Eaves, ridges and extensions are measured in the height survey flown on 11
// December 2019. The council's site plan of 2023 has the extensions, garages
// and garden lines.
// https://democracy.cambridge.gov.uk/documents/s63539/Rooftop%20Development%20with%20associated%20retrofit%20to%20high%20efficiency%20standards%20report.pdf#page=13
// The rear gardens end where they do on that plan. The boards there are estimates.
// Its garden lines stand 8.5 to 9.4 m from the middle of the road. They are
// about 1.2 m less here, because the mapped fronts stand that much further out.
//
// The fronts of 295 to 307 repeat the other two rows. Their doors, paving and
// garden edges are estimates, like the hoods where no photograph is named. The
// door of 295 is at its side, so its front has a small window where the others
// have theirs. No photograph shows that part. The window and the way in along the
// end wall are estimates.

// End houses have a narrow window over the door, beside the tall bay.
const end: HomeChange = {
  bay: { at: 0.6, wide: 2.8 },
  lower: [],
  upperWindows: [[0.15, 0.6, 1]],
  porch: 'hood',
  hood: '#e6e4dc',
  stack: 'far',
}
const middle: HomeChange = {
  bay: false,
  lower: [[0.58, 1.9, 3]],
  upperWindows: [
    [0.17, 0.62, 1],
    [0.53, 1.3, 2],
    [0.88, 0.7, 1],
  ],
  porch: 'hood',
  hood: '#4b4946',
  stack: 'none',
}
// The survey plan shows a passage through each row, just east of the middle of
// the front.
const passage: HomeChange['passage'] = [0.905, 1]
// Paths, drives and open forecourts run on over the grass to the mapped footway.
const crossing = 6.1
const none = {}
const red = '#694a3e'
const blank = { front: none, rear: none, left: none, right: none }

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
    {
      type: 'rowOfFour',
      road: 'w436110096',
      lintel: 'brick:#80503f',
      gutter: '#2f3030',
      trim: '#dcdbd5',
      cover: 'plain:#66503f',
      crest: '#7a5444',
      doorStyle: 'fan',
      bins: false,
      homes: [
        // 295 to 301. The door in the photograph of 295 is in the wall along
        // Lichfield Road.
        [
          'w171775689',
          'LLRR',
          {
            edge: 7,
            depth: 8.2,
            footway: 7.7,
            crossing,
            rear: [5.4, 6.4, 'hip'],
            each: {
              0: {
                ...end,
                doorStyle: 'none',
                door: -0.75,
                porch: 'none',
                lower: [[0.15, 0.6, 1]],
                paint: '#eceae4',
                walls: {
                  left: {
                    door: 0.745,
                    lower: [
                      [0.9, 0.9, 1],
                      [0.12, 0.8, 1],
                    ],
                    upper: [
                      [0.34, 1.1, 2],
                      [0.17, 0.45, 1],
                    ],
                  },
                },
                garden: 'open',
                footway: crossing,
                drive: 'none',
                // Green gate across the side path.
                fences: [
                  ['fence', [-2.3, 4.55], [0, 4.55], 1.66, '#2f6240'],
                  ...gardenEnd([0.6, 18.9], [6.4, 19]),
                ],
                add: [
                  { at: [3.9, 6.42, 8.2, 11.4], wing: 3 },
                  // Garage at the end of the garden. The walls beside it come with the
                  // bungalow.
                  {
                    at: [-2.4, 0.5, 13.5, 20.2],
                    wing: { eaves: 2.2, wall: 'gault:#b79c78', walls: blank },
                  },
                ],
              },
              1: {
                ...middle,
                passage,
                fences: gardenEnd([0, 19], [6.4, 19.2]),
                garden: 'hedge',
                drive: 'none',
                add: [{ at: [0, 5.8, 8.2, 11.4], wing: 3 }],
              },
              2: {
                ...middle,
                fences: gardenEnd([0, 19.2], [5.8, 19.3]),
                garden: 'wall',
                drive: 'front',
                paving: 'gravel',
              },
              3: {
                ...end,
                fences: gardenEnd([-0.6, 19.3], [-0.4, 38], [7.9, 38.2]),
                garden: 'hedge',
                drive: 'front',
                paving: 'block',
              },
            },
          },
        ],
        // 303 to 309. A loft conversion has squared off the west end.
        [
          'w171775683',
          'LLRR',
          {
            edge: 1,
            depth: 8.9,
            ridge: 8.3,
            roof: ['gable', 'hip'],
            footway: 8.2,
            crossing,
            each: {
              0: {
                ...end,
                fences: gardenEnd([-1.9, 38.2], [6.4, 38.1]),
                main: [-1.35, 6.42],
                rear: [
                  [1.6, [4.9, 5.9]],
                  [9, 3.5],
                ],
                loft: ['box', 'light'],
                garden: 'wall',
                drive: 'front',
                paving: 'block',
              },
              1: {
                ...middle,
                fences: gardenEnd([0, 38.1], [6.4, 38]),
                passage,
                loft: ['box'],
                garden: 'hedge',
                drive: 'none',
              },
              2: {
                ...middle,
                fences: gardenEnd([0, 38], [6.4, 38]),
                garden: 'open',
                footway: crossing,
                drive: 'front',
                paving: 'gravel',
              },
              3: {
                ...end,
                fences: gardenEnd([0, 38], [9.1, 38]),
                wall: 'render:#ddd3bb',
                rear: [5.4, 6.3, 'hip'],
                garden: 'hedge',
                drive: 'none',
              },
            },
          },
        ],
        // 311 to 317.
        [
          'w171775699',
          'LLRR',
          {
            edge: 7,
            depth: 8.85,
            footway: 8.2,
            crossing,
            each: {
              0: {
                ...end,
                fences: gardenEnd([-1.6, 39.1], [6.1, 39.1]),
                wall: 'dash:#b39f7a',
                rear: [5, 5.9, 'gable'],
                garden: 'hedge',
                drive: 'front',
                paving: 'gravel',
                add: [
                  { at: [0, 3.95, 10.4, 13.6], wing: [5, 5.9, 'hip'] },
                  { at: [3.95, 5.4, 8.85, 13.6], wing: 2.9 },
                  {
                    at: [-2.3, 0, 0.4, 10.3],
                    wing: { eaves: 2, ridge: 2.6, roof: 'lean', walls: { front: { door: 0.55 } } },
                  },
                ],
              },
              1: {
                ...middle,
                fences: gardenEnd([0, 39.1], [6.1, 39.1]),
                passage,
                upper: 'render:#d9d5bb',
                porch: 'canopy',
                hood: '#e6e4dc',
                garden: 'wall',
                drive: 'front',
                paving: 'gravel',
              },
              2: { ...middle, fences: gardenEnd([0, 39.1], [6.1, 39.1]), garden: 'hedge', drive: 'none' },
              3: {
                ...end,
                rear: [5.4, 6.3, 'hip'],
                walls: {
                  right: {
                    lower: [[0.1, 0.95, 1]],
                    upper: [
                      [0.62, 1.1, 2],
                      [0.8, 0.45, 1],
                    ],
                  },
                },
                trim: '#3f3a36',
                gutter: '#2b2a29',
                garden: 'open',
                // The front path only reaches the mapped path across the corner.
                footway: 12.8,
                drive: 'none',
                // The fence along Perne Road keeps clear of the mapped path, so it turns
                // out behind the house.
                fences: [
                  ['fence', [8.56, 2.4], [8.56, 7.46], 1.8, red],
                  ['fence', [8.56, 7.46], [10.54, 7.46], 1.8, red],
                  ['fence', [10.54, 7.46], [10.54, 28.5], 1.8, red],
                  ...gardenEnd([0, 39.1], [6.2, 39.1]),
                  // Shrubs show over the boards all the way.
                  ['hedge', [10.02, 8.1], [10.02, 28.3], 2.5],
                ],
                add: [
                  // The garage has its door to the east.
                  {
                    at: [1.3, 6.8, 29, 34.4],
                    wing: { eaves: 2.6, walls: { ...blank, right: { lower: [[0.5, 2.4, 0]] } } },
                  },
                ],
              },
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
