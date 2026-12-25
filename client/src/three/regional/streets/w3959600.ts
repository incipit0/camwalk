import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Vinery Park, ten town houses of the 1990s, and 119 to 125 Vinery Road on the
// corner beside them.
//
// Vinery Park is numbered 30 to 48, evens only, from the east. Photograph of 29
// March 2008: https://www.geograph.org.uk/photo/743075
// It shows the two small-paned windows on each floor, the plain brick below the
// eaves, one roof light a home, the black downpipes, four of the front doors
// and the low side wings. Roofs, wings and the tall flat-topped parts behind
// are measured in the Environment Agency 1 m height survey of 2022. The other
// doors, the windows at the back and the finish of the tall parts are estimates.
//
// Nobody has published a photograph of 119 to 125. The survey gives their
// roofs and rear wings. Walls, doors, windows and gardens follow other pairs
// of about 1930 on Vinery Road and are estimates.

type Part = NonNullable<HomeChange['add']>[number]

// Side wing which falls away from the gable. The east one stands back and has a
// door of its own, pale in the photograph. The west one runs on from the front
// with a small window.
const east = (front: number, back: number, out = 3): Part => ({
  at: [-out, 0, front, back],
  wing: {
    eaves: 2.2,
    ridge: 4.2,
    roof: 'lean',
    walls: { front: { door: 0.7 }, left: { lower: [[0.35, 0.9, 1]] }, rear: { lower: [[0.6, 1.1, 2]] } },
  },
})
const west = (wide: number, front: number, back: number, out = 2.5): Part => ({
  at: [wide, wide + out, front, back],
  wing: {
    eaves: 2.4,
    ridge: 4.2,
    roof: 'lean',
    walls: {
      front: { lower: [[0.4, 1, 1]] },
      right: { lower: [[0.6, 0.9, 1]] },
      rear: { lower: [[0.4, 1.1, 2]] },
    },
  },
})
// Three floors under a flat top at 8 m, a little beyond the rear wall.
const tall = (deep: number): Part => ({
  at: [0.5, 3.7, deep, deep + 0.45],
  wing: {
    eaves: 8,
    walls: { rear: { lower: [[0.5, 1.8, 2]], upper: [[0.5, 1.7, 2]] }, left: {}, right: {} },
  },
})
// Kitchen window beside the tall part, on the left as seen from the garden.
const garden = {
  lower: [[0.16, 1, 1]],
  upper: [[0.16, 0.8, 1]],
} satisfies { lower: [number, number, number][]; upper: [number, number, number][] }

export default {
  homes: [
    {
      type: 'townHouse',
      edge: 1,
      floors: 3,
      eaves: 6.4,
      ridge: 9.1,
      wall: 'gault:#c3b498',
      heads: [2.2, 5.35],
      tall: [1.45, 1.55],
      lower: [[0.72, 0.85, 1]],
      upperWindows: [
        [0.22, 0.85, 1],
        [0.76, 0.85, 1],
      ],
      drive: 'front',
      paving: 'block',
      walls: { left: {}, right: {}, rear: garden },
      homes: [
        ['w133271122', 'R', { depth: 8.9, add: [east(1, 7.8), tall(8.9)] }],
        ['w430553333', 'L', { depth: 8.9, add: [tall(8.9)] }],
        ['w133271116', 'R', { depth: 8.6, add: [tall(8.6)] }],
        ['w430553353', 'L', { depth: 8.6, paint: '#8fa79b', add: [west(5.5, 0.15, 7.2), tall(8.6)] }],
        [
          'w133271138',
          'R',
          {
            footway: 3.7,
            bins: false,
            depth: 8.6,
            add: [east(1.7, 8.5), tall(8.6)],
            walls: { left: { upper: [[0.25, 0.8, 1]] }, right: {}, rear: garden },
          },
        ],
        ['w430553375', 'R', { footway: 3.7, bins: false, depth: 8.6, paint: '#2f4d86', add: [tall(8.6)] }],
        [
          'w430553380',
          'L',
          { footway: 3.7, bins: false, depth: 8.6, paint: '#7f9a8e', add: [west(5.22, 0.4, 8), tall(8.6)] },
        ],
        [
          'w133271118',
          'R',
          { footway: 3.7, bins: false, depth: 8.6, paint: '#7f9a8e', add: [east(1.8, 8.6, 3.2), tall(8.6)] },
        ],
        ['w430553390', 'L', { footway: 3.7, bins: false, depth: 8.6, paint: '#2f4d86', add: [tall(8.6)] }],
        ['w430553393', 'L', { depth: 8.6, add: [west(5.35, 0.8, 8, 1.8), tall(8.6)] }],
      ],
    },
    // 123 and 125 share one low hipped roof. The wing behind 123 reaches a
    // little past its side wall.
    {
      type: 'paleSemi',
      edge: 1,
      road: 'w3959599',
      eaves: 4.9,
      ridge: 7.6,
      depth: 8.1,
      wall: 'dash:#c6b696',
      cover: 'plain:#774f40',
      homes: [
        [
          'w133271134',
          'L',
          {
            garden: 'hedge',
            drive: 'none',
            add: [{ at: [-0.9, 3.4, 8.1, 11.6], wing: [4.7, 5.9, 'gable'] }],
          },
        ],
        ['w430376250', 'R', { garden: 'hedge', drive: 'side' }],
      ],
    },
    // 119 and 121, a pair with plain gables.
    {
      type: 'cottage',
      edge: 1,
      road: 'w3959599',
      eaves: 5.8,
      ridge: 7.8,
      depth: 7.1,
      wall: 'render:#ddd5c2',
      cover: 'plain:#5f5046',
      crest: '#5a463b',
      stackWall: 'gault:#b7a37a',
      lower: [[0.66, 1.6, 3]],
      upperWindows: [
        [0.24, 0.75, 1],
        [0.7, 1.2, 2],
      ],
      tall: [1.3, 1.15],
      homes: [
        [
          'w133271130',
          'L',
          { garden: 'fence', drive: 'side', add: [{ at: [-1.4, 4.4, 7.1, 13.2], wing: [2.6, 3.8, 'hip'] }] },
        ],
        ['w430376248', 'R', { garden: 'hedge', add: [{ at: [0, 5.24, 7.1, 10.4], wing: [2.6, 3.6] }] }],
      ],
    },
  ],
  parking: [
    [4, 6, 1.9, 4],
    [6, 9.5, 1.9, 1],
  ],
} satisfies StreetStudy
