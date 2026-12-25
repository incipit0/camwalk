import type { WallPlan } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// South end of Hobart Road, round the bend and beside the path to Coleridge
// Community College. Council rows from between the wars, the same houses as in
// the file for Hobart Road (w4196808).
//
// Measured: eaves, ridges, hipped ends, every stack, the two box lofts and the
// low rear rooms come from the Environment Agency 1 m height survey of 2022. The
// map draws these rows 1.5 to 5 m away from their surveyed roofs. Each row was
// fitted to its roof first, so that rear rooms and lofts belong to the right
// house. The mapped place is kept.
//
// Seen in photographs: pale gault brick, box bays under a dark flat hood, doors
// in pairs, white windows with a top light, interlocking brown tiles and red
// courses under the pots. https://www.geograph.org.uk/photo/6227979 of August
// 2019 looks north between the two rows of eight, with a tall hedge, low timber
// fences and a brick wall along the pavement. Photo 6030370 of January 2019
// shows the north end of the western row with its small flank window and a roof
// light. Photo 7549252 of July 2023 shows the same type at the corner of Suez
// Road.
//
// Estimated: door colours, paving and which garden has which boundary. Hedges
// follow the survey where they stand above 1 m. No photograph shows the six
// houses at the bend or the two beside the school path. Their fronts follow the
// type.
const tall: [at: number, wide: number, lights: number][] = [
  [0.19, 0.98, 2],
  [0.67, 1.16, 2],
]
// One small window near the back is all these flanks have.
const flank = {
  left: { left: { upper: [[0.14, 0.5, 1]] } },
  right: { right: { upper: [[0.86, 0.5, 1]] } },
} satisfies Record<string, { left?: WallPlan; right?: WallPlan }>
/** Upper windows of a rear wall above an extension, seen from the garden. */
const above = (left: boolean): [at: number, wide: number, lights: number][] => [
  [left ? 0.7 : 0.3, 1.25, 2],
  [left ? 0.25 : 0.75, 0.8, 1],
]

export default {
  homes: [
    // West side, row of eight.
    {
      type: 'councilRow',
      road: 'w4196808',
      edge: 0,
      eaves: 5.25,
      ridge: 8.25,
      depth: 8,
      cover: 'concrete:#4d4039',
      stackBand: 'brick:#a8573f',
      bay: { wide: 2.35, at: 0.67 },
      upperWindows: tall,
      homes: [
        ['w172640768', 'R', { garden: 'hedge', drive: 'none', bins: true, walls: flank.right }],
        [
          'w430376628',
          'L',
          {
            garden: 'fence',
            drive: 'front',
            loft: ['light', 'box'],
            walls: { rear: { upper: [] } },
            add: [{ at: [0.3, 5.35, 8, 12.2], wing: 3.2 }],
          },
        ],
        [
          'w430376631',
          'R',
          {
            garden: 'hedge',
            drive: 'none',
            walls: { rear: { upper: above(false) } },
            add: [{ at: [0.1, 5.2, 8, 10.7], wing: 2.9 }],
          },
        ],
        ['w430376636', 'L', { garden: 'open', drive: 'front' }],
        ['w430376640', 'R', { garden: 'hedge', drive: 'front' }],
        ['w430376644', 'L', { garden: 'wall', drive: 'front' }],
        ['w430376223', 'R', { garden: 'hedge', drive: 'none' }],
        ['w430376226', 'L', { garden: 'fence', drive: 'none', walls: { left: {} } }],
      ],
    },
    // South end of the row of twelve in the file for Hobart Road. Keep both alike.
    {
      type: 'councilRow',
      road: 'w4196808',
      edge: 2,
      eaves: 5.4,
      ridge: 8.5,
      stackBand: 'brick:#a8573f',
      homes: [
        ['w430376603', 'L', { garden: 'hedge', drive: 'none' }],
        ['w430376608', 'R', { garden: 'hedge', drive: 'none', walls: { right: {} } }],
      ],
    },
    // East side, row of eight. Front gardens of about 4 m, too short for a car.
    {
      type: 'councilRow',
      road: 'w4196808',
      edge: 2,
      eaves: 5.25,
      ridge: 8.25,
      depth: 8,
      cover: 'concrete:#4d4039',
      stackBand: 'brick:#a8573f',
      bay: { wide: 2.35, at: 0.67 },
      upperWindows: tall,
      drive: 'none',
      homes: [
        ['w172640772', 'L', { garden: 'open', walls: flank.left }],
        ['w430376616', 'R', { garden: 'picket' }],
        [
          'w430376619',
          'L',
          {
            garden: 'fence',
            loft: ['box'],
            walls: { rear: { upper: [] } },
            add: [
              {
                at: [0.05, 5.2, 8, 10.8],
                wing: { eaves: 2.6, ridge: 3.7, roof: 'lean', walls: { front: {} } },
              },
            ],
          },
        ],
        ['w430376630', 'R', { garden: 'hedge' }],
        ['w430376632', 'L', { garden: 'fence' }],
        ['w430376638', 'R', { garden: 'hedge' }],
        ['w430376642', 'L', { garden: 'fence', bins: true }],
        ['w430376646', 'R', { garden: 'hedge', walls: { right: {} } }],
      ],
    },
    // Six houses under one hipped roof 32.5 m long. The mapped outline is 25.8 m
    // long, so it holds five of them and the last one is added at its south end.
    {
      type: 'councilRow',
      road: 'w4196808',
      edge: 2,
      eaves: 5.2,
      ridge: 8.3,
      depth: 8.4,
      roof: ['hip', 'gable'],
      cover: 'concrete:#4d4039',
      stackBand: 'brick:#a8573f',
      bay: { wide: 2.35, at: 0.67 },
      upperWindows: tall,
      // A pale board would show up the slope beside the added house.
      trim: '#4d4039',
      homes: [
        [
          'w172640769',
          'LRLRL',
          {
            each: {
              0: { garden: 'fence', drive: 'none', bins: true, walls: flank.left },
              1: {
                garden: 'hedge',
                drive: 'none',
                walls: { rear: { lower: [[0.77, 1.15, 2]], upper: above(false) } },
                add: [{ at: [2.2, 5.16, 8.4, 11.8], wing: [2.4, 3.5] }],
              },
              2: {
                garden: 'hedge',
                drive: 'none',
                walls: { rear: { lower: [[0.3, 1.15, 2]], upper: above(true) } },
                add: [{ at: [0.01, 1.8, 8.4, 11.8], wing: [2.4, 3.5] }],
              },
              3: { garden: 'fence', drive: 'front' },
              4: {
                walls: {
                  right: {},
                  rear: {
                    door: 0.875,
                    lower: [[0.53, 1.6, 3]],
                    upper: [
                      [0.53, 1.25, 2],
                      [0.82, 0.8, 1],
                    ],
                  },
                },
                add: [
                  {
                    at: [5.167, 10.4, 0, 8.47],
                    wing: {
                      // Just under the slope which it carries on.
                      eaves: 5.16,
                      ridge: 8.27,
                      roof: 'hip',
                      walls: {
                        front: {
                          door: 0.82,
                          upper: [
                            [0.33, 1.16, 2],
                            [0.81, 0.98, 2],
                          ],
                        },
                        left: {},
                        right: {},
                        rear: {
                          door: 0.14,
                          lower: [[0.42, 1.3, 2]],
                          upper: [
                            [0.2, 1.25, 2],
                            [0.5, 0.8, 1],
                          ],
                        },
                      },
                    },
                  },
                  // Its bay.
                  { at: [5.72, 8.07, -0.6, 0], wing: { eaves: 2.35, glazed: true } },
                ],
              },
            },
          },
        ],
      ],
    },
    // Two houses at the east end of the row along the bend. The survey puts them
    // 5 m further south than the map does.
    {
      type: 'councilRow',
      road: 'w4196808',
      edge: 1,
      eaves: 5.1,
      ridge: 8.4,
      depth: 8.7,
      cover: 'concrete:#4d4039',
      stackBand: 'brick:#a8573f',
      bay: { wide: 2.35, at: 0.67 },
      upperWindows: tall,
      homes: [
        ['w430376241', 'R', { add: [{ at: [0.01, 3.9, 8.71, 11.8], wing: 3.1 }] }],
        ['w172640777', 'L', { walls: flank.left, add: [{ at: [3.6, 5.62, 8.71, 11.8], wing: 3.1 }] }],
      ],
    },
  ],
} satisfies StreetStudy
