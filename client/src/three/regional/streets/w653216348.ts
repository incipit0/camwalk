import type { HomeOptions, Wing, WingRoof } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Hobart Road from Mill Road to Marmora Road, listed under the back lane beside
// it. Pairs and rows of about 1890 to 1912 straight off the pavement and one
// roughcast row from between the wars.
//
// Eaves, ridges, stacks, box dormers and every wing behind the houses are
// measured on the Environment Agency 1 m height survey of 2022.
// Seen in photographs:
// - the roughcast row, and the banded front next to it: https://www.geograph.org.uk/photo/6994177 (2021)
// - Nos 21 to 25: https://commons.wikimedia.org/wiki/File:Cambridge_Seventh-day_Adventist_Church.jpg (2021)
// - both ends from Mill Road: https://www.geograph.org.uk/photo/6923016 (2020)
// The other fronts follow the plain or the banded type as an estimate. Door
// sides come from the measured wings and stacks.
const wing = (
  left: number,
  right: number,
  front: number,
  back: number,
  eaves: number,
  ridge = eaves,
  roof: WingRoof = 'shed'
): NonNullable<HomeOptions['add']>[number] => ({
  at: [left, right, front, back],
  wing: (ridge > eaves ? [eaves, ridge, roof] : eaves) satisfies Wing,
})

const road = 'w4196808'
const painted = 'render:#eceae3'
const stock = 'gault:#a89a76'
const dark = 'gault:#857a62'
const gable = 'gault:#ab9d77'
const two: HomeOptions['upperWindows'] = [
  [0.23, 0.78, 1],
  [0.69, 0.84, 1],
]
const single: HomeOptions['lower'] = [[0.67, 1.2, 2]]
const tan = 'dash:#927d5c'
// Slates bedded on the gable in dark mortar, with no boards.
const verge = '#4b4844'

export default {
  homes: [
    // West side, from Marmora Road. The first two continue the terrace to the
    // south of them.
    {
      type: 'flatFront',
      trim: verge,
      road,
      edge: 0,
      eaves: 5.6,
      ridge: 8.45,
      depth: 7.25,
      wall: stock,
      dentil: stock,
      lintel: painted,
      sill: '#eceae3',
      lower: single,
      upperWindows: two,
      homes: [
        ['w430376493', 'L', { loft: ['box'], add: [wing(0, 3, 7.25, 11.5, 4.7, 5.4)] }],
        ['w132823928', 'R', { add: [wing(1.3, 4.4, 7.25, 10.8, 4.5, 5.5), wing(1.2, 4.4, 10.8, 15.3, 2.5)] }],
      ],
    },
    {
      type: 'flatFront',
      trim: verge,
      road,
      edge: 0,
      eaves: 5.6,
      ridge: 7.7,
      depth: 6.6,
      wall: stock,
      dentil: stock,
      lintel: painted,
      sill: '#eceae3',
      lower: single,
      upperWindows: two,
      homes: [
        ['w430376480', 'R', { add: [wing(1.4, 4.7, 6.6, 11, 4.6, 6.3), wing(0.1, 4.6, 11, 15, 2.6)] }],
        ['w132823933', 'L', { add: [wing(0, 3.7, 6.6, 10.4, 4.6, 6.3)] }],
      ],
    },
    // Narrow cottage on its own, with a long lower part behind.
    {
      type: 'flatFront',
      trim: verge,
      homes: [
        [
          'w132823913',
          'R',
          {
            road,
            edge: 0,
            eaves: 4.8,
            ridge: 6.9,
            depth: 6,
            wall: 'gault:#b3a57f',
            rear: [4.4, 5.9, 'gable'],
            lintel: painted,
            lower: [[0.66, 1, 1]],
            upperWindows: [[0.56, 0.9, 1]],
            tall: [1.5, 1.35],
            pots: 3,
            add: [wing(0.5, 3.3, 9.5, 14.4, 2.4)],
          },
        ],
      ],
    },
    {
      type: 'flatFront',
      trim: verge,
      road,
      edge: 0,
      eaves: 5.1,
      ridge: 7.45,
      depth: 7.5,
      wall: stock,
      dentil: stock,
      lintel: painted,
      sill: '#eceae3',
      lower: single,
      upperWindows: two,
      homes: [
        ['w430376434', 'L', { add: [wing(0.1, 3.5, 7.5, 11.5, 4.8, 5.7), wing(0.1, 3.6, 11.5, 13.4, 2.7)] }],
        ['w430376423', 'R', { add: [wing(1.9, 4.5, 7.5, 11.1, 4.5, 6), wing(1.4, 4.5, 11.1, 13.5, 2.6)] }],
        ['w132823915', 'L', { add: [wing(0, 3.1, 7.5, 11, 4.5, 6.1)] }],
      ],
    },
    // Dark stock with red bands. The north house is photographed.
    {
      type: 'flatFront',
      trim: verge,
      road,
      edge: 0,
      eaves: 5.45,
      ridge: 7.65,
      depth: 7.25,
      wall: dark,
      sides: dark,
      stackWall: gable,
      band: 'brick:#93583f',
      bandAt: [2.68, 2.87, 5.03],
      lintel: painted,
      sill: '#eceae3',
      lower: [[0.67, 1.15, 2]],
      upperWindows: two,
      homes: [
        [
          'w430376387',
          'R',
          { add: [wing(1.4, 4.1, 7.25, 10.7, 4.5, 5.8), wing(1.2, 4.1, 10.7, 12, 2.1, 2.9, 'lean')] },
        ],
        [
          'w430376367',
          'L',
          { add: [wing(0, 2.3, 7.25, 10.6, 4.6, 5.8), wing(0, 2.4, 10.6, 12, 2.1, 2.9, 'lean')] },
        ],
        ['w430376348', 'R', { add: [wing(1.4, 4.05, 7.25, 11, 4.5, 5.8)] }],
        [
          'w132823946',
          'L',
          { add: [wing(0, 2.4, 7.25, 10.8, 4.6, 5.8), wing(0, 2.6, 10.8, 12, 2.1, 2.9, 'lean')] },
        ],
      ],
    },
    // Roughcast over red brick, one house after another in its own finish.
    {
      type: 'hoodedRow',
      road,
      edge: 0,
      eaves: 4.8,
      ridge: 7.5,
      depth: 8,
      roof: 'gable',
      cover: 'slate:#6d6f73',
      crest: '#5e5f62',
      gutter: '#2f3132',
      wall: 'brick:#a8745c',
      upper: tan,
      split: 2.62,
      sides: gable,
      stackWall: 'gault:#a3946c',
      pots: 5,
      bay: { wide: 2.3, out: 0.55, at: 0.6 },
      footway: 4.75,
      paving: 'concrete',
      homes: [
        // Painted brick and brown frames.
        [
          'w430376261',
          'L',
          {
            wall: 'brick:#8a4638',
            upper: 'dash:#b8ab8d',
            frame: '#80502f',
            trim: '#5b2f29',
            paint: '#8a4c28',
            doorStyle: 'fan',
            garden: 'rail',
            bay: { wide: 2.6 },
            add: [wing(0, 4.7, 8, 12.8, 2.9)],
          },
        ],
        // Smooth render, with a passage to the rear beside its neighbour.
        [
          'w430376245',
          'R',
          {
            upper: 'render:#c9b78f',
            paint: '#1f2022',
            garden: 'rail',
            bay: { at: 0.54 },
            passage: [0.92, 0.88, 'arch'],
          },
        ],
        [
          'w430376221',
          'L',
          { paint: '#e8e7e1', garden: 'fence', add: [wing(0.6, 2.9, 8, 10.4, 2.3, 3.3, 'lean')] },
        ],
        ['w430376599', 'R', { garden: 'hedge', add: [wing(4.3, 5.9, 8, 10.8, 2, 3.1, 'lean')] }],
        ['w132823924', 'L', { garden: 'hedge', add: [wing(0, 1.3, 8, 10.8, 2, 3.1, 'lean')] }],
      ],
    },
    // Pair near Mill Road.
    {
      type: 'flatFront',
      trim: verge,
      road,
      edge: 0,
      eaves: 5.3,
      ridge: 7.9,
      depth: 7.4,
      wall: 'gault:#a4966f',
      sides: gable,
      stackWall: 'gault:#a3946c',
      dentil: 'gault:#a4966f',
      lintel: painted,
      sill: '#eceae3',
      lower: [[0.66, 1.3, 2]],
      upperWindows: two,
      homes: [
        ['w430376488', 'R', { depth: 7.3, add: [wing(1.5, 5.1, 7.4, 13.7, 4.4, 6.2)] }],
        ['w132823939', 'L', { add: [wing(0, 3.2, 7.4, 10.9, 4.5, 6.1), wing(0, 4.4, 10.9, 14.3, 2.7)] }],
      ],
    },

    // East side, from Mill Road.
    {
      type: 'flatFront',
      trim: verge,
      road,
      edge: 2,
      eaves: 5.5,
      ridge: 7.8,
      depth: 7.3,
      wall: 'gault:#a4966f',
      sides: gable,
      stackWall: 'gault:#8f8162',
      dentil: 'gault:#a4966f',
      lintel: painted,
      sill: '#eceae3',
      lower: [[0.66, 1.3, 2]],
      upperWindows: two,
      homes: [
        ['w132823942', 'R', { add: [wing(2, 5.4, 7.3, 11.2, 4.4, 6.3), wing(2, 5.4, 11.2, 13, 2.6)] }],
        ['w430376431', 'L', { add: [wing(0, 3.7, 7.3, 11.2, 4.4, 6.3), wing(3.7, 5.4, 7.3, 15, 2.8)] }],
        [
          'w430376513',
          'R',
          { loft: ['box'], add: [wing(1.6, 5, 7.3, 11.5, 4.4, 5.9), wing(1.9, 5.1, 11.5, 15.6, 2.6)] },
        ],
      ],
    },
    {
      type: 'flatFront',
      trim: verge,
      road,
      edge: 2,
      eaves: 5.3,
      ridge: 7.45,
      depth: 7.5,
      wall: 'gault:#988b6c',
      sides: gable,
      stackWall: gable,
      lintel: painted,
      sill: '#eceae3',
      lower: [[0.67, 1.1, 2]],
      upperWindows: two,
      homes: [
        ['w132823948', 'L', { add: [wing(0, 2.3, 7.5, 10.8, 4.2, 5)] }],
        ['w430376624', 'R', { add: [wing(1, 4.2, 7.5, 10.4, 4.7, 5.4)] }],
        ['w430376234', 'L', { add: [wing(0, 1.5, 7.5, 10.6, 4.4, 5.1)] }],
        ['w430376254', 'R', { add: [wing(1, 4, 7.5, 14.4, 4.7, 5.5)] }],
      ],
    },
    // Dark stock beside the church, with white heads and dentils and a pale
    // gable. Wings slope away from the house.
    {
      type: 'flatFront',
      trim: verge,
      road,
      edge: 2,
      eaves: 5.6,
      ridge: 8.05,
      depth: 7.7,
      wall: 'gault:#7f715b',
      sides: gable,
      stackWall: 'gault:#b3a78a',
      dentil: 'gault:#7a6a56',
      lintel: painted,
      sill: '#eceae3',
      lower: [[0.67, 1.2, 2]],
      upperWindows: two,
      doorStyle: 'fan',
      pots: 5,
      homes: [
        ['w132823931', 'R', { paint: '#4b211f', add: [wing(1.2, 4.22, 7.7, 10.6, 4.6, 5.5, 'lean')] }],
        [
          'w430376378',
          'L',
          {
            paint: '#4b211f',
            add: [wing(0, 2.7, 7.7, 10.8, 4.6, 5.5, 'lean'), wing(0.2, 2.7, 10.8, 13, 2, 2.7, 'lean')],
          },
        ],
        ['w430376401', 'R', { add: [wing(1.3, 4.22, 7.7, 10.8, 4.6, 5.5, 'lean')] }],
        ['w430376417', 'L', { doorStyle: 'panel', add: [wing(0, 2.9, 7.7, 10.8, 4.6, 5.5, 'lean')] }],
        ['w430376426', 'R', { doorStyle: 'panel', add: [wing(1.4, 4.22, 7.7, 10.8, 4.5, 5.4, 'lean')] }],
        [
          'w430376447',
          'L',
          { add: [wing(0, 2.8, 7.7, 11, 4.5, 5.4, 'lean'), wing(0, 2.6, 11, 12.4, 2.1, 2.8, 'lean')] },
        ],
      ],
    },
    {
      type: 'flatFront',
      trim: verge,
      road,
      edge: 2,
      eaves: 5.4,
      ridge: 7.8,
      depth: 7.5,
      wall: stock,
      dentil: stock,
      stackWall: gable,
      lintel: painted,
      sill: '#eceae3',
      lower: single,
      upperWindows: two,
      homes: [
        [
          'w132823937',
          'R',
          { depth: 7.38, add: [wing(1.4, 4.3, 7.5, 9.8, 4.7, 5.3), wing(1.2, 4.1, 9.8, 14.1, 2.7)] },
        ],
        ['w430376473', 'L', { add: [wing(0, 3.3, 7.5, 14.1, 4.7, 5.3)] }],
      ],
    },
    // North end of the council row which runs on to Marmora Road. No photograph
    // was found, so its brick and bay follow the longer rows to the south.
    {
      type: 'councilRow',
      road,
      edge: 2,
      eaves: 5.1,
      ridge: 8.2,
      homes: [['w132823922', 'L']],
    },
  ],
} satisfies StreetStudy
