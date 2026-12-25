import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Lichfield Road, the estate terraces on both sides of this alley: 82 to 90,
// 92 to 96 and 233 to 241, about 1970. No open photograph shows their fronts.
// They follow 66 and 68 round the corner, which have the same width, eaves and
// ridge.
// https://www.cambridge.gov.uk/lichfield-road-sheltered-housing-scheme
// The survey of 2022 measures the roofs, the flat garages in the front gardens,
// the two-storey wing at 94 and the sheds. The council's site plan of 2023 has
// the same garages.
// https://democracy.cambridge.gov.uk/documents/s63539/Rooftop%20Development%20with%20associated%20retrofit%20to%20high%20efficiency%20standards%20report.pdf#page=13
// Hedges stand where the survey found them. Fences, doors and colours are estimates.
const garage = (left: number, right: number, front: number): NonNullable<HomeChange['add']>[number] => ({
  at: [left, right, front, front + 4.6],
  wing: { eaves: 2.35, garage: true },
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
const row = {
  type: 'estateRow',
  road: 'w23911352',
  wall: 'gault:#b3a187',
  cover: 'pantile:#453d3a',
  door: 3,
  lower: [
    [0.15, 0.7, 0],
    [0.745, 1.5, 2],
  ],
  upperWindows: [
    [0.12, 0.62, 1],
    [0.4, 0.55, 1],
    [0.79, 0.55, 1],
  ],
  walls: { left: {}, right: {} },
} satisfies HomeChange & { type: 'estateRow' }

export default {
  homes: [
    // The garden line runs through the garages, 0.4 m behind their doors.
    {
      ...row,
      edge: 0,
      depth: 7.6,
      footway: 11.05,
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
              4: { garden: 'hedge', add: [garage(-0.64, 1.9, -9.1)] },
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
              2: { garden: 'hedge', add: [garage(3.8, 6.5, -5.8)] },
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
      homes: [
        [
          'w172664133',
          'LLRLR',
          {
            each: {
              0: {
                garden: 'hedge',
                add: [garage(4.7, 7.4, -6.5), { at: [3.6, 6.5, 7.25, 9.6], wing: 2.6 }, shed(3, 5.4, 15.6)],
              },
              1: { garden: 'fence', add: [garage(4.55, 7.2, -6.5), shed(3.3, 5.3, 15.6)] },
              2: { garden: 'fence', add: [garage(0.55, 3.2, -6.5), { at: [3.3, 6.6, 7.25, 9.6], wing: 2.6 }] },
              3: { garden: 'open', add: [garage(5.7, 8.2, -6.5)] },
              // The garage stands in front of the usual door here too.
              4: {
                garden: 'hedge',
                door: 2.3,
                lower: [
                  [0.12, 0.7, 0],
                  [0.745, 1.5, 2],
                ],
                add: [garage(1.4, 3.85, -6.5)],
              },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
