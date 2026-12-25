import type { HomeOptions } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Hobart Road, Romsey Town, from the last terraces before Marmora Road to the
// long council rows of the 1930s on both sides.
//
// Measured: eaves, ridges, hipped ends, rear wings, box lofts and most stacks
// come from the Environment Agency 1 m height survey of 2022. The same survey
// shows which front gardens have a tall hedge, a low boundary or none at all.
//
// Seen in photographs: pale gault brick, box bays under a dark flat hood, doors
// in pairs, white windows with a top light and stacks with five red pots.
// https://www.geograph.org.uk/photo/6030370 of January 2019 shows the south end
// of the western row of twelve with its solar panels, 6074379 of February 2019
// the length of both rows of twelve and 6227979 of August 2019 the same view in
// leaf. The two tiled lean-tos and the roof light in the middle of these rows
// were placed by measuring 6074379 against the mapped stacks. Photo 5927749 of
// October 2018 shows the painted gable at the corner of Marmora Road.
//
// Estimated: the fronts of the three terraced houses and of the short row
// opposite, which no photograph shows, door colours away from the views above
// and the paving of drives and paths.
const tall: HomeOptions['upperWindows'] = [
  [0.19, 0.98, 2],
  [0.67, 1.16, 2],
]
// One small window near the back is all these flanks have.
const flank: Record<'left' | 'right', HomeOptions['walls']> = {
  left: { left: { upper: [[0.14, 0.5, 1]] } },
  right: { right: { upper: [[0.86, 0.5, 1]] } },
}

export default {
  homes: [
    // Victorian terrace straight off the pavement. The two houses to the north
    // are in the file for the back lane beside them. Keep the row alike.
    {
      type: 'flatFront',
      edge: 0,
      eaves: 5.6,
      ridge: 8.45,
      depth: 7,
      wall: 'gault:#a89a76',
      dentil: 'gault:#a89a76',
      lintel: 'render:#eceae3',
      sill: '#eceae3',
      lower: [[0.67, 1.2, 2]],
      upperWindows: [
        [0.23, 0.78, 1],
        [0.69, 0.84, 1],
      ],
      homes: [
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
        // The gable is painted. A tall garden wall runs on along Marmora Road
        // with a glazed roof behind it.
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
    // West side, first row of eight.
    {
      type: 'councilRow',
      edge: 0,
      eaves: 5.25,
      ridge: 8.25,
      depth: 8.04,
      cover: 'concrete:#4d4039',
      bay: { wide: 2.35, at: 0.67 },
      upperWindows: tall,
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
    // West side, row of twelve.
    {
      type: 'councilRow',
      edge: 0,
      eaves: 5.4,
      ridge: 8.5,
      depth: 8.2,
      cover: 'concrete:#4d4039',
      bay: { wide: 2.4, at: 0.67 },
      upperWindows: tall,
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
    // East side, before Marmora Road. The north end of this row is in the file
    // for the streets beyond. Plan, section and hips match the other rows. Brick
    // and bays are an estimate.
    {
      type: 'councilRow',
      edge: 2,
      eaves: 5.1,
      ridge: 8.2,
      homes: [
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
    // East side, row of eight.
    {
      type: 'councilRow',
      edge: 2,
      eaves: 5.25,
      ridge: 8.25,
      depth: 8.04,
      cover: 'concrete:#4d4039',
      stackBand: 'brick:#a8573f',
      bay: { wide: 2.35, at: 0.67 },
      upperWindows: tall,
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
    // East side, row of twelve. The last two houses stand in the next file to
    // the south. Keep both alike. One stack is plain in the photograph.
    {
      type: 'councilRow',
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
      ],
    },
  ],
} satisfies StreetStudy
