import type { HomeChange, HomeOptions, WallPlan, Wing, WingRoof } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Hobart Road, Romsey Town, from Mill Road to the bend by Coleridge Community
// College. Terraces and pairs of about 1890 to 1912 straight off the pavement
// come first, then a roughcast row and the long council rows from between the
// wars.
//
// Measured: eaves, ridges, hipped ends, stacks, box lofts and every wing behind
// the houses come from the Environment Agency 1 m height survey flown on 11
// December 2019. The same survey shows which front gardens have a tall hedge, a
// low boundary or none at all. The map draws the southern rows 1.5 to 5 m away
// from their surveyed roofs. Each row was fitted to its roof first, so that
// rear rooms and lofts belong to the right house. The mapped place is kept.
//
// Seen in photographs, north of Marmora Road:
// - the roughcast row, and the banded front next to it: https://www.geograph.org.uk/photo/6994177 (2021)
// - Nos 21 to 25: https://commons.wikimedia.org/wiki/File:Cambridge_Seventh-day_Adventist_Church.jpg (2021)
// - both ends from Mill Road: https://www.geograph.org.uk/photo/6923016 (2020)
// - the painted gable at Marmora Road: https://www.geograph.org.uk/photo/5927749 (2018)
// South of it, pale gault brick, box bays under a dark flat hood, doors in
// pairs, white windows with a top light and interlocking brown tiles:
// - south end of the western row of twelve, with the small flank window of the
//   next row: https://www.geograph.org.uk/photo/6030370 (January 2019)
// - both rows of twelve: https://www.geograph.org.uk/photo/6074379 (February 2019)
// - the two rows of eight: https://www.geograph.org.uk/photo/6227979 (August 2019)
// The two tiled lean-tos and the roof light in the middle of these rows were
// placed by measuring 6074379 against the mapped stacks. The street trees stand
// in hobartEdges.ts.
//
// Estimated: every other front, which follows the plain, banded or council
// type. Door sides there come from the measured wings and stacks. Door colours
// away from the views above, the paving of drives and which garden has which
// boundary are estimates too. No photograph shows the houses at the bend.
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

// Common to all the council rows. Bays and windows are measured on 6030370.
const council: HomeChange = {
  cover: 'concrete:#4d4039',
  bay: { wide: 2.35, at: 0.67 },
  upperWindows: [
    [0.19, 0.98, 2],
    [0.67, 1.16, 2],
  ],
  pipes: 'stack',
}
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

/** Dark side and back of an open lean-to. */
const boards = {
  wall: 'board:#4d443b',
  walls: { front: {}, left: {}, right: {}, rear: {} },
} satisfies Partial<Extract<Wing, { eaves: number }>>

export default {
  homes: [
    // West side, from Marmora Road to Mill Road.
    // Terrace of five. No photograph shows its fronts.
    {
      type: 'flatFront',
      garden: 'paved',
      doorLintel: true,
      trim: verge,
      edge: 0,
      eaves: 5.6,
      ridge: 8.45,
      depth: 7,
      wall: stock,
      dentil: stock,
      lintel: painted,
      sill: '#eceae3',
      lower: single,
      upperWindows: two,
      homes: [
        ['w430376493', 'L', { loft: ['box'], add: [wing(0, 3, 7.25, 11.5, 4.7, 5.4)] }],
        ['w132823928', 'R', { add: [wing(1.3, 4.4, 7.25, 10.8, 4.5, 5.5), wing(1.2, 4.4, 10.8, 15.3, 2.5)] }],
        [
          'w430376499',
          'R',
          {
            add: [
              { at: [1.3, 4.4, 7, 11.2], wing: [4.5, 5.4, 'lean'] },
              { at: [1.3, 4.4, 11.2, 12.6], wing: 2.6 },
            ],
          },
        ],
        [
          'w430376504',
          'L',
          {
            add: [
              { at: [0, 2.7, 7, 11.2], wing: [4.5, 5.4, 'lean'] },
              { at: [0, 2.4, 11.2, 13], wing: 2.6 },
            ],
          },
        ],
        // Corner of Marmora Road. The gable is painted. A tall garden wall runs on
        // along that road with a glazed roof behind it.
        [
          'w430376507',
          'R',
          {
            sides: 'render:#d0bda5',
            trim: '#5b3d33',
            gutter: '#2f3132',
            walls: { left: { lower: [[0.83, 0.95, 1]] } },
            add: [
              {
                at: [1.4, 4.4, 7, 11.2],
                wing: { eaves: 4.5, ridge: 5.4, roof: 'lean', wall: 'gault:#b7a37a' },
              },
              { at: [0.35, 3.5, 11.2, 14.6], wing: { eaves: 2.2, ridge: 3.1, roof: 'hip', glazed: true } },
              {
                at: [0, 0.24, 7, 19.5],
                wing: {
                  eaves: 2.3,
                  wall: 'gault:#b3a27c',
                  cover: 'plain:#8d4f3b',
                  walls: { left: {}, right: {}, rear: {} },
                },
              },
            ],
          },
        ],
      ],
    },
    {
      type: 'flatFront',
      garden: 'paved',
      doorLintel: true,
      trim: verge,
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
      garden: 'paved',
      doorLintel: true,
      trim: verge,
      homes: [
        [
          'w132823913',
          'R',
          {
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
      garden: 'paved',
      doorLintel: true,
      trim: verge,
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
      garden: 'paved',
      doorLintel: true,
      trim: verge,
      edge: 0,
      eaves: 5.45,
      ridge: 7.65,
      depth: 7.25,
      wall: dark,
      sides: dark,
      stackWall: gable,
      bandOn: 'front',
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
            // The roughcast runs right to this end. Only the north end of the row has red corner bricks.
            quoins: false,
            garden: 'rail',
            gardenWall: 'brick:#a35a46',
            bay: { wide: 2.6 },
            add: [wing(0.3, 4.7, 8, 12.8, 2.9)],
          },
        ],
        // Smooth render, with a passage to the rear beside its neighbour.
        [
          'w430376245',
          'R',
          {
            upper: 'render:#c9b78f',
            paint: '#1f2022',
            garden: 'ranch',
            bay: { at: 0.54 },
            passage: [0.92, 0.88, 'arch'],
          },
        ],
        [
          'w430376221',
          'L',
          { paint: '#e8e7e1', garden: 'hedge', add: [wing(0.6, 2.9, 8, 10.4, 2.3, 3.3, 'lean')] },
        ],
        ['w430376599', 'R', { garden: 'hedge', add: [wing(4.3, 5.9, 8, 10.8, 2, 3.1, 'lean')] }],
        ['w132823924', 'L', { garden: 'hedge', add: [wing(0, 1.3, 8, 10.8, 2, 3.1, 'lean')] }],
      ],
    },
    // Pair near Mill Road.
    {
      type: 'flatFront',
      garden: 'paved',
      doorLintel: true,
      trim: verge,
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

    // East side, from Mill Road to Marmora Road.
    {
      type: 'flatFront',
      garden: 'paved',
      doorLintel: true,
      trim: verge,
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
      garden: 'paved',
      doorLintel: true,
      trim: verge,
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
    // Dark stock beside the church, with a pale gable and white cambered heads
    // over windows and doors. Wings slope away from the house.
    {
      type: 'flatFront',
      garden: 'paved',
      doorLintel: true,
      trim: verge,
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
      camber: true,
      pipes: 'stack',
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
      garden: 'paved',
      doorLintel: true,
      trim: verge,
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
    // Council row before Marmora Road. Plan, section and hips are measured. No
    // photograph was found, so brick, bays and tiles follow the longer rows.
    {
      type: 'councilRow',
      ...council,
      edge: 2,
      eaves: 5.1,
      ridge: 8.2,
      homes: [
        ['w132823922', 'L'],
        ['w430376486', 'R', { garden: 'hedge', drive: 'none' }],
        ['w430376495', 'L', { garden: 'fence', drive: 'none', add: [{ at: [0, 2.2, 8.04, 9.7], wing: 2.2 }] }],
        [
          'w430376500',
          'L',
          {
            garden: 'picket',
            drive: 'none',
            loft: ['box'],
            add: [{ at: [0.5, 5, 8.04, 9.7], wing: [2.2, 2.7] }],
          },
        ],
        ['w430376501', 'R', { garden: 'fence', drive: 'front', walls: flank.right }],
      ],
    },

    // West side, from Marmora Road to the bend. The doors stand in pairs and
    // each pair of bays shares a chimney.
    // First row of eight.
    {
      type: 'councilRow',
      ...council,
      edge: 0,
      eaves: 5.25,
      ridge: 8.25,
      depth: 8.04,
      homes: [
        ['w172640756', 'R', { garden: 'hedge', drive: 'front', walls: flank.right }],
        ['w430376518', 'L', { garden: 'hedge', drive: 'none' }],
        ['w430376520', 'R', { garden: 'hedge', drive: 'none' }],
        ['w430376526', 'L', { garden: 'hedge', drive: 'front' }],
        ['w430376531', 'R', { garden: 'fence', drive: 'front' }],
        [
          'w430376536',
          'L',
          { garden: 'hedge', drive: 'front', loft: ['box'], add: [{ at: [1.3, 5.2, 8.04, 11.4], wing: 2.7 }] },
        ],
        ['w430376544', 'R', { garden: 'fence', drive: 'front' }],
        ['w430376549', 'L', { garden: 'open', drive: 'front', walls: flank.left }],
      ],
    },
    // Row of twelve. Photograph 6030370 shows its south end.
    {
      type: 'councilRow',
      ...council,
      edge: 0,
      eaves: 5.4,
      ridge: 8.5,
      depth: 8.2,
      bay: { wide: 2.4, at: 0.67 },
      homes: [
        ['w172640771', 'R', { garden: 'hedge', drive: 'none', walls: flank.right }],
        ['w430376558', 'L', { garden: 'hedge', drive: 'none' }],
        [
          'w430376562',
          'R',
          {
            garden: 'open',
            drive: 'front',
            loft: ['box'],
            add: [{ at: [1.2, 5.4, 8.2, 13.4], wing: [2.4, 3.6, 'gable'] }],
          },
        ],
        ['w430376572', 'L', { garden: 'picket', drive: 'front' }],
        ['w430376576', 'R', { garden: 'fence', drive: 'front' }],
        ['w430376584', 'L', { garden: 'hedge', drive: 'none' }],
        ['w430376590', 'R', { garden: 'hedge', drive: 'none' }],
        ['w430376596', 'L', { garden: 'fence', drive: 'front', porch: 'lean', hood: 'concrete:#54443a' }],
        [
          'w430376602',
          'R',
          {
            garden: 'wall',
            drive: 'front',
            bins: true,
            loft: ['light'],
            add: [{ at: [1.8, 5.5, 8.2, 11.7], wing: [2.6, 3.6, 'gable'] }],
          },
        ],
        ['w430376605', 'L', { garden: 'fence', drive: 'front', bins: true, paint: '#26282a' }],
        [
          'w430376610',
          'R',
          {
            garden: 'hedge',
            drive: 'none',
            paint: '#eceae4',
            add: [{ at: [2.9, 5.5, 8.2, 9.9], wing: 2.4 }],
          },
        ],
        [
          'w430376614',
          'L',
          {
            garden: 'hedge',
            drive: 'none',
            paint: '#8fa9b0',
            loft: ['light', 'solar'],
            walls: flank.left,
            add: [
              { at: [0.3, 5.4, 8.2, 10.3], wing: 2.8 },
              { at: [0.3, 3.2, 10.3, 12.9], wing: 2.7 },
            ],
          },
        ],
      ],
    },
    // Second row of eight.
    {
      type: 'councilRow',
      ...council,
      edge: 0,
      eaves: 5.25,
      ridge: 8.25,
      depth: 8,
      stackBand: 'brick:#a8573f',
      homes: [
        [
          'w172640768',
          'R',
          {
            garden: 'hedge',
            drive: 'none',
            bins: true,
            walls: flank.right,
            // Open lean-to against the flank, narrower than the real one beside the mapped path.
            add: [
              { at: [5.25, 6.72, 3.9, 8.07], wing: { eaves: 2.4, open: 2.16 } },
              { at: [6.54, 6.65, 4, 8], wing: { eaves: 2.15, ...boards } },
              { at: [5.25, 6.54, 7.89, 8], wing: { eaves: 2.15, ...boards } },
            ],
          },
        ],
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

    // East side, from Marmora Road to the bend.
    // First row of eight.
    {
      type: 'councilRow',
      ...council,
      edge: 2,
      eaves: 5.25,
      ridge: 8.25,
      depth: 8.04,
      stackBand: 'brick:#a8573f',
      homes: [
        ['w172640779', 'L', { garden: 'hedge', drive: 'none', walls: flank.left }],
        ['w430376508', 'R', { garden: 'hedge', drive: 'none' }],
        ['w430376512', 'L', { garden: 'picket', drive: 'front' }],
        ['w430376519', 'R', { garden: 'fence', drive: 'none' }],
        ['w430376522', 'L', { garden: 'hedge', drive: 'none' }],
        ['w430376528', 'R', { garden: 'hedge', drive: 'none' }],
        ['w430376533', 'L', { garden: 'picket', drive: 'front' }],
        [
          'w430376538',
          'R',
          {
            garden: 'open',
            drive: 'front',
            walls: flank.right,
            add: [{ at: [0.1, 3.7, 8.04, 10.7], wing: 2.7 }],
          },
        ],
      ],
    },
    // Row of twelve. One stack is plain in the photograph.
    {
      type: 'councilRow',
      ...council,
      edge: 2,
      eaves: 5.4,
      ridge: 8.5,
      stackBand: 'brick:#a8573f',
      homes: [
        ['w172640759', 'L', { garden: 'hedge', drive: 'front', walls: flank.left }],
        [
          'w430376551',
          'R',
          { garden: 'fence', drive: 'front', add: [{ at: [0.6, 4.2, 8.2, 10.6], wing: 2.7 }] },
        ],
        ['w430376554', 'L', { garden: 'hedge', drive: 'none' }],
        [
          'w430376560',
          'R',
          { garden: 'hedge', drive: 'front', add: [{ at: [4.2, 5.57, 8.2, 10], wing: [2.4, 3.2] }] },
        ],
        [
          'w430376563',
          'L',
          {
            garden: 'open',
            drive: 'front',
            stackBand: 'gault',
            add: [{ at: [0, 2.5, 8.2, 10], wing: [2.4, 3.2] }],
          },
        ],
        ['w430376574', 'R', { garden: 'picket', drive: 'front', stackBand: 'gault' }],
        ['w430376581', 'L', { garden: 'fence', drive: 'none', porch: 'lean', hood: 'concrete:#4a4440' }],
        ['w430376587', 'R', { garden: 'hedge', drive: 'none', add: [{ at: [0, 3.9, 8.2, 12.9], wing: 3.1 }] }],
        ['w430376593', 'L', { garden: 'hedge', drive: 'front' }],
        ['w430376598', 'R', { garden: 'picket', drive: 'none', bins: true }],
        ['w430376603', 'L', { garden: 'hedge', drive: 'none' }],
        ['w430376608', 'R', { garden: 'hedge', drive: 'none', walls: { right: {} } }],
      ],
    },
    // Second row of eight. Front gardens of about 4 m, too short for a car.
    {
      type: 'councilRow',
      ...council,
      edge: 2,
      eaves: 5.25,
      ridge: 8.25,
      depth: 8,
      stackBand: 'brick:#a8573f',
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
    // long and ends one house short at the south.
    {
      type: 'councilRow',
      ...council,
      edge: 2,
      eaves: 5.2,
      ridge: 8.3,
      depth: 8.4,
      stackBand: 'brick:#a8573f',
      stretch: [0, 5.2],
      homes: [
        [
          'w172640769',
          'LRLRLR',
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
              // The street turns away here. The hedges stand in the survey.
              4: {
                garden: 'hedge',
                plot: 5.1,
                walls: {
                  rear: {
                    door: 0.875,
                    lower: [[0.53, 1.6, 3]],
                    upper: [
                      [0.53, 1.25, 2],
                      [0.82, 0.8, 1],
                    ],
                  },
                },
              },
              5: {
                garden: 'hedge',
                plot: 3.9,
                walls: {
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
          },
        ],
      ],
    },
    // The row along the bend. The survey puts it 4 m further south than the map does.
    {
      type: 'councilRow',
      ...council,
      edge: 1,
      eaves: 5.1,
      ridge: 8.4,
      depth: 8.7,
      stackBand: 'brick:#a8573f',
      homes: [
        ['w430376241', 'R', { garden: 'hedge', plot: 4.8, add: [{ at: [0.01, 3.9, 8.71, 11.8], wing: 3.1 }] }],
        // The path crosses right in front of its door, so it has no garden.
        ['w172640777', 'L', { walls: flank.left, add: [{ at: [3.6, 5.62, 8.71, 11.8], wing: 3.1 }] }],
        // The rest of the row under the same roof, to its west end.
        ['w430376243', 'L', { garden: 'hedge' }],
        ['w430376244', 'R', { garden: 'hedge', loft: ['box'], add: [{ at: [0.6, 5.5, 8.8, 13], wing: 3.3 }] }],
        ['w430376247', 'L', { garden: 'hedge' }],
        ['w430376249', 'R', { garden: 'hedge', walls: flank.right }],
      ],
    },
  ],
  // Cars line both sides in the photographs. These stand south of Marmora Road,
  // clear of the drives and the street trees. None stand opposite each other, or
  // the routes to the street would find no way between them. To the north the old
  // houses reach into the drawn footway, which is wider than the real one, and cars
  // would close it.
  parking: [
    [1, 18, 1.9, 2],
    [1, 25, 1.88, 5],
    [1, 58.7, 1.92, 0],
    [1, 65.2, 1.9, 3],
    [1, 86.2, 1.88, 1],
    [1, 130.4, 1.92, 4],
    [1, 163.4, 1.9, 0],
    [1, 171.2, 1.88, 5],
    [1, 33.4, -1.9, 1],
    [1, 39.6, -1.92, 0],
    [1, 49.7, -1.88, 6],
    [1, 72.5, -1.9, 2],
    [1, 95.6, -1.92, 5],
    [1, 109.4, -1.88, 3],
    [1, 115.4, -1.9, 0],
    [1, 138.6, -1.92, 2],
    [1, 150.2, -1.88, 4],
    [1, 156.4, -1.9, 1],
  ],
} satisfies StreetStudy
