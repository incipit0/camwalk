import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Vinery Road from the crossing at the park gate to Romsey Road: four long
// terraces, each a single outline on the map.
//
// Measured in the Environment Agency 1 m height survey of 2022: eaves, ridges,
// chimneys, box dormers, the rear wings and the low rooms behind them. The
// stacks stand where two bays meet and a pair of doors shares each wing, so
// both give the number of homes. The west row has ten.
//
// Seen in photographs by John Sutton on Geograph, https://www.geograph.org.uk:
// 7828482 (2024), 6330608 (2019), 4828397 (2016) and 3002193 (2012) show the
// west row with its bands, its battlements and the gable on Romsey Road,
// 7540740 (2023) and 2195831 (2010) the row beside the crossing,
// 6031052 (2019) the row with tall bays from the recreation ground,
// 7086705 (2022) and 6330608 the row beside the allotment track.
//
// Estimated: most door colours, the exact home behind each front boundary and
// all doors and windows at the back.

type Add = NonNullable<HomeChange['add']>
/** Half of a rear wing. Its high side is the party wall between two doors. */
const wing = (left: number, right: number, from: number, to: number): Add[number] => ({
  at: [left, right, from, to],
  wing: { eaves: 5.2, ridge: 6.7, roof: 'shed' },
})
/** Low room behind a home. */
const room = (left: number, right: number, from: number, to: number, high = 2.9): Add[number] => ({
  at: [left, right, from, to],
  wing: high,
})
/** Garden wall round the corner of Romsey Road. */
const corner = (left: number, right: number, from: number, to: number): Add[number] => ({
  at: [left, right, from, to],
  wing: {
    eaves: 0.76,
    wall: 'gault:#b7a47c',
    cover: 'slate:#b3a68c',
    walls: { front: {}, left: {}, right: {}, rear: {} },
  },
})
/** Side wall of a porch. */
const cheek = (left: number): Add[number] => ({ at: [left, left + 0.18, -0.76, 0], wing: 2.6 })
/** The same change for every second home from the left. */
const alternate = (homes: number, even: HomeChange, odd: HomeChange) =>
  Object.fromEntries(Array.from({ length: homes }, (_, i) => [i, i % 2 ? odd : even]))

const cream = { paint: '#dccfae', base: 'render:#dccfae' } as const
const white = { paint: '#eceae3', base: 'render:#eceae3' } as const
const ochre = 'render:#cc9a5c'

export default {
  homes: [
    // Beside the crossing. One sash over each bay and a narrow one by the door.
    {
      type: 'gaultBay',
      edge: 2,
      eaves: 5.9,
      ridge: 7.6,
      wall: 'gault:#a9966f',
      sides: 'gault:#bda271',
      lintel: 'gault:#99865f',
      stackWall: 'gault:#ab9770',
      trim: '#3d3a35',
      pots: 5,
      door: 0.75,
      bay: { at: 0.64, wide: 2.2 },
      upperWindows: [
        [0.14, 0.72, 1],
        [0.64, 0.9, 1],
      ],
      garden: 'hedge',
      each: alternate(6, { add: [wing(1.6, 4.9, 7.6, 12.3)] }, { add: [wing(0, 3.3, 7.6, 12.3)] }),
      homes: [
        [
          'w133618241',
          'RLRLRL',
          {
            each: {
              1: { add: [wing(0, 3.3, 7.6, 12.3), room(1.5, 4.9, 12.3, 15.8)] },
              3: { garden: 'rail' },
              4: { garden: 'wall', drive: 'front', paving: 'concrete' },
              // A flat-roofed room fills the back of the gap to the next row.
              5: {
                add: [
                  wing(0, 3.3, 7.6, 12.3),
                  {
                    at: [4.9, 6.6, 7.6, 15.2],
                    wing: { eaves: 2.9, walls: { front: { door: 0.45 } } },
                  },
                  room(3.3, 4.9, 7.6, 15.2),
                ],
                garden: 'wall',
              },
            },
          },
        ],
      ],
    },
    // Bays through both floors under hipped slate caps.
    {
      type: 'gaultTallBay',
      edge: 2,
      eaves: 5.9,
      ridge: 7.6,
      wall: 'gault:#a9966f',
      sides: 'gault:#bda271',
      lintel: 'gault:#99865f',
      stackWall: 'gault:#ab9770',
      trim: '#3d3a35',
      pots: 5,
      bay: { at: 0.61, wide: 2.4, apron: 'gault:#a08e69' },
      garden: 'hedge',
      each: alternate(12, { add: [wing(1.575, 4.875, 7.9, 12.3)] }, { add: [wing(0, 3.3, 7.9, 12.3)] }),
      homes: [
        [
          'w133618247',
          'RLRLRLRLRLRL',
          {
            each: {
              // The two doors share a wide white porch.
              0: {
                porch: 'glazed',
                loft: ['box', 'light'],
                add: [
                  wing(1.575, 4.875, 7.9, 12.3),
                  room(0, 1.575, 7.9, 16.5, 3.2),
                  room(1.575, 4.875, 12.3, 16.5, 3.2),
                ],
                garden: 'open',
                drive: 'front',
                paving: 'block',
              },
              1: { porch: 'glazed', garden: 'open', drive: 'front', paving: 'block' },
              2: {
                porch: 'hood',
                hood: '#45433f',
                loft: ['box', 'light'],
                add: [wing(1.575, 4.875, 7.9, 12.3), room(1.575, 4.875, 12.3, 15)],
                garden: 'wall',
              },
              3: { loft: ['box', 'light'] },
              // Painted all over, the bay included.
              10: { wall: ochre, bay: { apron: ochre, base: ochre, paint: '#d3a468' } },
              // No stack on the south gable.
              11: { stack: 'none' },
            },
          },
        ],
      ],
    },
    // Beside the allotment track. The outline already has the rear wings.
    {
      type: 'gaultBay',
      edge: 22,
      eaves: 5.9,
      ridge: 7.6,
      depth: 7,
      rear: [5.2, 6.7, 'gable'],
      wall: 'gault:#aa9871',
      sides: 'gault:#b9a172',
      lintel: 'render:#e4dfd2',
      stackWall: 'gault:#ab9770',
      trim: '#3d3a35',
      pots: 5,
      door: 0.75,
      bay: { at: 0.64, wide: 2.2 },
      upperWindows: [
        [0.14, 0.72, 1],
        [0.64, 0.9, 1],
      ],
      garden: 'hedge',
      homes: [
        [
          'w133618246',
          'RLRLRLRLRL',
          {
            each: {
              3: { garden: 'wall', drive: 'front' },
              6: { drive: 'front' },
              7: { garden: 'fence' },
              8: { garden: 'picket', door: 0.95 },
              // Photo 8248784 (2026) has a flat grey porch at this door.
              9: {
                porch: 'hood',
                hood: '#6d716d',
                add: [cheek(0), cheek(1.32)],
                garden: 'fence',
                drive: 'front',
              },
            },
          },
        ],
      ],
    },
    // West row. Red-brown bands, a dentil course and two narrow sashes over
    // each home. The first one turns its gable and a second bay to Romsey Road.
    {
      type: 'gaultBay',
      edge: 0,
      eaves: 5.8,
      ridge: 7.7,
      wall: 'gault:#b9ab84',
      lintel: 'render:#e2dbc8',
      band: 'brick:#7d5140',
      bandAt: [2.74, 3.48, 5.16, 5.54],
      dentil: 'brick:#7d5140',
      trim: '#37352f',
      overhang: 0,
      stackWall: 'gault:#b7a982',
      pots: 4,
      door: 0.8,
      heads: [2.55, 5.22],
      tall: [1.5, 1.48],
      bay: { ...white, wide: 2.15, out: 0.65, top: 'flat' },
      upperWindows: [
        [0.24, 0.8, 1],
        [0.76, 0.8, 1],
      ],
      each: alternate(10, { add: [wing(1.2, 4.45, 8.7, 11.4)] }, { add: [wing(0, 3.25, 8.7, 11.4)] }),
      homes: [
        [
          'w134018355',
          'RLRLRLRLRL',
          {
            each: {
              0: {
                bay: { ...cream, top: 'battlement' },
                walls: { left: { bay: { wide: 2.6, at: 0.27 }, upper: [[0.27, 1.05, 1]] } },
                add: [
                  wing(1.2, 4.45, 8.7, 11.4),
                  corner(-1.85, -1.62, -4.15, 8.6),
                  corner(-1.62, 3.05, -4.15, -3.92),
                ],
                garden: 'open',
              },
              1: { garden: 'rail' },
              2: { bay: { top: 'parapet' } },
              3: { bay: { ...cream, top: 'parapet' }, garden: 'hedge' },
              4: { paint: '#8e2f2b' },
              5: { bay: { ...cream, top: 'battlement' } },
              6: { bay: { ...cream, top: 'battlement' }, paint: '#26282a' },
              7: { paint: '#6f7f6c' },
              8: { paint: '#33476b' },
              9: { garden: 'hedge' },
            },
          },
        ],
      ],
    },
  ],
  // The photographs have cars along both kerbs. Here they take turns, so that a
  // lane stays open, and keep off the crossing, the park gates and the drives.
  parking: [
    [1, 42.8, 1.9, 1],
    [1, 48.5, 1.88, 4],
    [1, 59.8, 1.91, 2],
    [1, 82.6, -1.9, 3],
    [1, 88.4, -1.88, 5],
    [1, 97, 1.9, 6],
    [1, 102.7, 1.87, 1],
    [1, 108.2, 1.9, 0],
    [1, 127, -1.9, 2],
    [1, 132.8, -1.88, 4],
    [1, 139.9, 1.9, 5],
    [1, 145.6, 1.88, 0],
    [2, 3.9, 1.9, 3],
    [2, 9.7, 1.89, 6],
  ],
} satisfies StreetStudy
