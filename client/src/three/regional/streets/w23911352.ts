import type { HomeChange, HomeOptions, Window } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Lichfield Road: the terraces and garages of the council estate of about 1970
// and the bungalow at the south end. The flats of the estate are models of their
// own.
//
// The council's photograph shows the fronts of 68 and 66 and the middle of the
// row behind them: low store door, dark blue and red front doors with white
// frames, a wide window beside them, small windows under the eaves and no
// canopy. 82 to 96 and 233 to 241 have the same width, eaves and ridge and follow
// it. No open photograph shows their fronts.
// https://www.cambridge.gov.uk/lichfield-road-sheltered-housing-scheme
//
// A photograph of 25 February 2018 looks north from Cherry Hinton Road. It shows
// the low buff wall with a red coping beside No. 295, the tall buff wall behind
// its gate and the brown tiled roof of the bungalow over that wall.
// https://capturingcambridge.org/?p=2953
//
// The Environment Agency survey flown on 11 December 2019 measures the roofs, the
// flat garages, the two-storey wing at 94, the stores and the sheds. The council's
// site plan of 2023 has the same garages and the line of the walls.
// https://democracy.cambridge.gov.uk/documents/s63539/Rooftop%20Development%20with%20associated%20retrofit%20to%20high%20efficiency%20standards%20report.pdf#page=13
// Hedges stand where the survey found them. The plan has the ends of the rear
// gardens of 82 to 96 and 233 to 241, and the garages behind 56 to 60 stand at the
// end of theirs. The boards around them, front fences, backs, garage doors, other
// door colours and the brick, doors and windows of the bungalow are estimates.
const garage = (left: number, right: number, front: number): NonNullable<HomeChange['add']>[number] => ({
  at: [left, right, front, front + 4.6],
  wing: { eaves: 2.35, garage: true },
})
// Garage at the end of a rear garden, with its door to the street behind.
const behind = (left: number, right: number): NonNullable<HomeChange['add']>[number] => ({
  at: [left, right, 15, 19.3],
  wing: { eaves: 2.35, walls: { rear: { lower: [[0.5, 2.3, 0]] } } },
})
const shed = (left: number, right: number, front: number): NonNullable<HomeChange['add']>[number] => ({
  at: [left, right, front, front + 1.9],
  wing: {
    eaves: 1.95,
    ridge: 2.35,
    roof: 'gable',
    wall: 'board:#75624d',
    cover: 'felt:#4d4a46',
    walls: { front: { lower: [[0.5, 0.8, 0]] }, left: {}, right: {}, rear: {} },
  },
})
// Measured in the council's photograph: a low store door with the tall stair
// window over it, small windows under the eaves and a wide one beside the door.
const store = (at: number): Window => [at, 0.65, 0, 1.36, 1.24]
const stair: Window = [0.13, 0.6, 1, 3.9, 1.1]
const small = (at: number): Window => [at, 0.55, 1, 4.86, 0.62]
const room = (at: number, wide: number, lights: number): Window => [at, wide, lights, 2.15, 1.05]
// A rear garden from the house to V, fenced on the left and along the end from one
// U to the next. The last home of a row has a fence on its right as well.
type Fences = NonNullable<HomeOptions['fences']>
function yard(from: number, to: number, ends: [number, number][], right?: number): Fences {
  const result: Fences = [['fence', [0.06, from + 0.05], [0.06, to]]]
  for (const [a, b] of ends) result.push(['fence', [a, to], [b, to]])
  if (right) result.push(['fence', [right, from + 0.05], [right, to]])
  return result
}
// The plan has a verge of about 1.1 m at both kerbs and a footway of 1.7 m
// behind it, along the whole road. Paths and drives cross the lawn to that.
const footway = 2.8,
  crossing = 3.1 + footway
const row = {
  type: 'estateRow',
  wall: 'gault:#b3a187',
  cover: 'pantile:#453d3a',
  door: 3,
  lower: [store(0.15), room(0.745, 1.5, 2)],
  upperWindows: [stair, small(0.4), small(0.79)],
  walls: { left: {}, right: {} },
} satisfies HomeChange & { type: 'estateRow' }

const panels: Fences[number] = ['fence', [0, 5.21], [2.84, 5.21], 2.12, '#86845f']

// Copings of the walls beside the bungalow and No. 295 Cherry Hinton Road: pale
// slabs on the tall one and red bricks on edge on the low one.
const pale = '#b3aa98',
  brick = '#8c4d3a'
// The same photograph has cars nose to tail along the west side. Their places
// are estimates. They leave the garages, paths and side ways free.
export default {
  tarmac: true,
  footway,
  // The survey gives most birches with their heights and their places along the
  // road. Those marked with an E are estimates: on the east side the row in the
  // photograph of 2018, on the west side thin crowns in the survey. That the
  // measured trees are all birches is an estimate too.
  verges: [
    [1, 1, 0.5, 8.5],
    [2, 1, 0.5, 9.5, 6, 5.9],
    [2, 1, 11, 14.4, 6.3, 12.8],
    [2, 1, 22.8, 27.6],
    [2, 1, 36, 40.8],
    [2, 1, 52.9, 55.6],
    [2, 1, 57.4, 60.7, 9, 59.6],
    [2, 1, 66.1, 74.3],
    [2, 1, 77.2, 90.4, 6, 89.8],
    [2, 1, 100.2, 109.5, 7.4, 107.6],
    [2, 1, 111, 124, 6.6, 120.2],
    [2, 1, 126, 150, 7, 144.1], // E
    [2, 1, 152, 164, 8, 154.4],
    [2, 1, 166, 180, 8, 172], // E
    [2, 1, 182, 198, 7, 189.3], // E
    [2, 1, 200, 226, 8, 206.7], // E
    [1, -1, 0.5, 8.5],
    [2, -1, 0.5, 14.5],
    [2, -1, 17.4, 32, 6.5, 24.6],
    [2, -1, 34, 39.6, 9, 37.8],
    [2, -1, 42.4, 62.2],
    [2, -1, 67.8, 68.9],
    [2, -1, 77.9, 82.1, 10, 78.6],
    [2, -1, 83.9, 85.5],
    [2, -1, 91.9, 111, 7.5, 93.5],
    [2, -1, 113.8, 135.9, 7.8, 124.4],
    [2, -1, 138.7, 160],
    [2, -1, 162, 191.6, 9, 181], // E
    [2, -1, 193.4, 206, 9, 199.5], // E
    [2, -1, 207.4, 226, 8, 213.8], // E
  ],
  // The lamp beside the hall in the view of March 2024.
  posts: [[0, -1, 7.1, 'lamp']],
  parking: [
    [2, 8.2, 1.98, 4],
    [2, 25.6, 1.95, 0],
    [2, 38.3, 2, 5],
    [2, 56.2, 1.97, 3],
    [2, 67.2, 1.95, 1],
    [2, 72.6, 1.99, 6],
    [2, 104.6, 2.08, 2],
    [2, 110.1, 2.06, 5],
    [2, 115.4, 2.09, 1],
    [2, 127.2, 2.07, 1],
    [2, 132.8, 2.08, 4],
    [2, 149.9, 2.06, 3],
    [2, 155.5, 2.09, 6],
    [2, 167.1, 2.08, 2],
    [2, 172.5, 2.07, 0],
    [2, 178, 2.06, 5],
    [2, 183.6, 2.08, 1],
    [2, 195.2, 2.09, 3],
    [2, 200.8, 2.07, 4],
  ],
  homes: [
    // 56 to 64, from the north. The places of the garages of 62 and 64 are estimates.
    {
      ...row,
      road: 'w458719105',
      edge: 0,
      depth: 7.6,
      lower: [store(0.15), room(0.775, 1.9, 3)],
      upperWindows: [stair, small(0.42), small(0.845)],
      homes: [
        ['w172664154', 'L', { add: [behind(-0.85, 2)], fences: yard(7.6, 18.9, [[2, 6.42]], 6.42) }],
        ['w430531610', 'L', { add: [behind(2.85, 5.65)], fences: yard(7.6, 18.9, [[0.06, 2.85]]) }],
        ['w430531618', 'L', { add: [behind(-0.5, 2.1)], fences: yard(7.6, 18.9, [[2.1, 6.38]]) }],
        [
          'w430531621',
          'L',
          {
            add: [{ at: [2.3, 4.9, 7.6, 10.9], wing: 2.7 }, behind(0.6, 3.2), behind(3.25, 5.9)],
            fences: yard(7.6, 18.9, []),
          },
        ],
        [
          'w430531624',
          'L',
          {
            add: [{ at: [0.6, 4.9, 7.6, 9.8], wing: 2.9 }, behind(2.1, 4.7)],
            fences: yard(7.6, 18.9, [
              [0.06, 2.1],
              [4.7, 6.42],
            ]),
          },
        ],
      ],
    },
    // 68 and 66, against the flats. Low stores stand behind both.
    {
      ...row,
      road: 'w458719105',
      edge: 1,
      depth: 7.7,
      lower: [store(0.15), room(0.75, 1.5, 2)],
      homes: [
        ['w173047007', 'L', { door: 3, paint: '#2c3b4c', add: [{ at: [0.2, 3, 7.7, 9.7], wing: 2.4 }] }],
        ['w173047012', 'L', { door: 2.6, paint: '#7b2f38', add: [{ at: [0.1, 2.2, 7.7, 9.7], wing: 2.4 }] }],
      ],
    },
    // The garden line runs through the garages, 0.4 m behind their doors.
    {
      ...row,
      edge: 0,
      depth: 7.6,
      footway: 11.05,
      crossing,
      fences: yard(7.6, 15.6, [[0.06, 6.59]]),
      homes: [
        [
          'w173047002',
          'LLLLL',
          {
            each: {
              0: { garden: 'hedge', add: [garage(-0.05, 2.5, -9.1), shed(0.9, 3.6, 13.3)] },
              1: { garden: 'fence', add: [garage(3.45, 6, -9.1), shed(0.9, 2.9, 13.3)] },
              2: { garden: 'hedge', add: [garage(-0.6, 2, -9.1)] },
              3: { garden: 'fence', add: [garage(3.45, 5.95, -9.1), shed(2.7, 5, 13.3)] },
              4: {
                garden: 'hedge',
                add: [garage(-0.64, 1.9, -9.1)],
                fences: yard(7.6, 15.6, [[0.06, 6.53]], 6.53),
              },
            },
          },
        ],
      ],
    },
    {
      ...row,
      edge: 0,
      depth: 7.5,
      footway: 10.5,
      crossing,
      fences: yard(7.5, 15.6, [[0.06, 6.59]]),
      homes: [
        [
          'w173047013',
          'LLL',
          {
            each: {
              0: { garden: 'fence', add: [garage(4.75, 7.3, -6.1)] },
              1: {
                garden: 'open',
                // The wing covers the usual place of the door. Put it beside the wing.
                door: 5.15,
                lower: [],
                add: [
                  {
                    at: [0.85, 4.3, -5, 0],
                    wing: {
                      eaves: 5.1,
                      ridge: 5.9,
                      roof: 'gable',
                      walls: { front: { lower: [[0.5, 1.6, 3]], upper: [[0.5, 1.6, 3]] } },
                    },
                  },
                ],
              },
              2: {
                garden: 'hedge',
                add: [garage(3.8, 6.5, -5.8)],
                fences: yard(7.5, 15.6, [[0.06, 6.53]], 6.53),
              },
            },
          },
        ],
      ],
    },
    {
      ...row,
      edge: 2,
      depth: 7.25,
      footway: 12.3,
      crossing,
      fences: yard(7.25, 15.6, [[0.06, 6.65]]),
      homes: [
        [
          'w172664133',
          'LLRLR',
          {
            each: {
              0: {
                garden: 'hedge',
                add: [garage(4.7, 7.4, -6.5), { at: [3.6, 6.5, 7.25, 9.6], wing: 2.6 }, shed(3, 5.4, 15.6)],
                // The sheds stand on the garden line and open to the house.
                fences: yard(7.25, 15.6, [
                  [0.06, 3],
                  [5.4, 6.65],
                ]),
              },
              1: {
                garden: 'fence',
                add: [garage(4.55, 7.2, -6.5), shed(3.3, 5.3, 15.6)],
                fences: yard(7.25, 15.6, [
                  [0.06, 3.3],
                  [5.3, 6.65],
                ]),
              },
              2: { garden: 'fence', add: [garage(0.55, 3.2, -6.5), { at: [3.3, 6.6, 7.25, 9.6], wing: 2.6 }] },
              3: { garden: 'open', add: [garage(5.7, 8.2, -6.5)] },
              // The garage stands in front of the usual door here too.
              4: {
                garden: 'hedge',
                door: 2.3,
                lower: [store(0.12), room(0.745, 1.5, 2)],
                add: [garage(1.4, 3.85, -6.5)],
                fences: yard(7.25, 15.6, [[0.06, 6.59]], 6.59),
              },
            },
          },
        ],
      ],
    },
    // Two rows of garages. The council's site plan has the court of the south row on
    // its north side. The north row turns a blank wall of upright panels to the
    // footpath, green with algae and with ivy at its west end, in a photograph of
    // March 2022. So its doors are to the south, which is an estimate.
    // https://www.geograph.org.uk/photo/7112953
    {
      type: 'garage',
      edge: 1,
      wall: 'gault:#b3a187',
      trim: '#2b2a29',
      gutter: '#232424',
      homes: [
        [
          'w172664151',
          'CCCCC',
          {
            road: 'w173044331',
            edge: 3,
            garden: 'open',
            fences: [panels],
            each: { 0: { fences: [panels, ['hedge', [-0.05, 5.45], [0.75, 5.45], 2.6]] } },
          },
        ],
        ['w172664126', 'CCCCC'],
      ],
    },
    {
      type: 'bungalow',
      edge: 0,
      eaves: 2.5,
      ridge: 4.7,
      depth: 5.6,
      roof: 'gable',
      main: [-11.6, 6.5],
      front: [2.5, 4.4, 'gable'],
      rear: [2.5, 4.7, 'gable'],
      wall: 'gault:#b39c79',
      cover: 'concrete:#5f4b40',
      crest: '#5a473d',
      trim: '#94604c',
      gutter: '#7c5343',
      overhang: 0.05,
      porch: 'none',
      door: 0.8,
      lower: [
        [0.6, 1.8, 3],
        [-1.4, 1.5, 2],
      ],
      garden: 'open',
      drive: 'none',
      gardenWall: 'gault:#b79c78',
      fences: [
        ['wall', [-11.6, -8.09], [0.2, -8.09], 1.85, pale],
        ['wall', [1.4, -7.87], [8.2, -7.87], 1.85, pale],
        // Behind and beside No. 295, on either side of its gate.
        ['wall', [14.96, -7.64], [23.9, -7.64], 1.85, pale],
        ['wall', [23.9, -7.51], [35.9, -7.51], 0.8, brick],
        // The same low wall along Cherry Hinton Road, with a gap for the path.
        ['wall', [35.89, -7.4], [35.89, -6.35], 0.8, brick],
        ['wall', [35.89, -5], [35.89, 1.2], 0.8, brick],
      ],
      homes: [['w172664180', 'L']],
    },
  ],
} satisfies StreetStudy
