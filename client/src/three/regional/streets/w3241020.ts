import type { StreetStudy } from '../streetStudies'

// Glisson Road between Harvey Road and Caius Terrace: pairs of villas from the
// 1880s to about 1905, gault brick with red and limestone dressings under slate.
//
// Measured: eaves, ridges, hips, front gables, the places of the bays and the
// larger rear wings, from the Environment Agency 1 m height survey flown on
// 11 December 2019.
//
// Seen: the white two-storey bays under slate turrets of w134822943.
// https://www.geograph.org.uk/photo/971801 (July 2008)
// The form of the gables, bays, paired round doors and red dressings follows
// other pairs of this road. The appraisal describes them as one family.
// https://www.geograph.org.uk/photo/971800 (July 2008)
// https://www.geograph.org.uk/photo/971814 (July 2008)
// https://www.geograph.org.uk/photo/1164649 (December 2008)
// https://www.greatercambridgeplanning.org/media/1628/new-town-and-glisson-road-conservation-area-appraisal-2012.pdf
//
// Estimates: doors and their colours, timbers and windows in the gables, front
// walls and hedges, and which pairs have white joinery.
const red = 'brick:#94604c',
  gault = 'gault:#b7a37a',
  white = '#efede5',
  chalk = 'render:#efede5'

export default {
  parking: [
    [3, 34, 2.4, 1],
    [3, 47, -2.4, 6],
    [3, 60, 2.4, 3],
    [3, 66.5, 2.4, 0],
    [3, 88, -2.4, 5],
    [3, 104, 2.4, 2],
    [3, 118, -2.4, 7],
    [3, 124.5, -2.4, 4],
  ],
  homes: [
    // West side, from the south. The outer ends hold the doors where the two
    // gables stand side by side.
    {
      type: 'gabledVilla',
      doorStyle: 'panel',
      edge: 0,
      eaves: 6.5,
      ridge: 9.1,
      depth: 10.4,
      ridgeAt: 4.8,
      rearEaves: 5.6,
      bay: { at: 0.67 },
      gables: [{ wide: 3.8, top: 8.95, wall: 'render:#e8e3d4', timber: '#3a322c', window: [1.1, 2, 0.8] }],
      garden: 'privet',
      homes: [['w134814870', 'LR', { each: { 0: { paint: '#33453f' }, 1: { paint: '#6a2f2c' } } }]],
    },
    {
      type: 'gabledVilla',
      doorStyle: 'panel',
      edge: 2,
      eaves: 6.6,
      ridge: 10.5,
      depth: 8.7,
      quoins: red,
      bay: { at: 0.64, top: 'flat' },
      gables: [{ wide: 4.6, top: 10, wall: gault, window: [0.7, 1, 1.2] }],
      rear: [5.7, 7, 'gable'],
      homes: [['w134814880', 'RL', { each: { 0: { paint: '#2f4a6b' }, 1: { paint: '#2f4a6b' } } }]],
    },
    // The tallest pair here.
    {
      type: 'gabledVilla',
      doorStyle: 'panel',
      edge: 0,
      eaves: 7.2,
      ridge: 11.8,
      depth: 11,
      ridgeAt: 5.3,
      rearEaves: 7.6,
      heads: [2.75, 6.2],
      tall: [1.95, 1.85],
      quoins: red,
      bay: { at: 0.65, top: 'flat', paint: white, base: chalk, apron: chalk },
      gables: [{ wide: 4.7, top: 10.6, wall: gault, window: [0.75, 1, 1.25] }],
      garden: 'privet',
      homes: [['w134814884', 'RL', { each: { 0: { paint: '#6a2f2c' }, 1: { paint: '#26282a' } } }]],
    },

    // East side, from the north.
    {
      type: 'gabledVilla',
      doorStyle: 'panel',
      edge: 4,
      eaves: 5.9,
      ridge: 8.7,
      depth: 9.9,
      ridgeAt: 4.3,
      rearEaves: 5.1,
      bay: { at: 0.72 },
      gables: [{ wide: 3.8, top: 8.45, wall: 'render:#e8e3d4', timber: '#3a322c', window: [1.1, 2, 0.8] }],
      rear: [
        [2.8, [5.2, 6.3, 'gable']],
        [9, 2.2],
      ],
      homes: [['w1466781716', 'R', { paint: '#33453f' }]],
    },
    {
      type: 'gabledVilla',
      doorStyle: 'panel',
      edge: [4, 6],
      eaves: 6.3,
      ridge: 9.5,
      depth: 10.8,
      fill: true,
      bay: { at: 0.63 },
      gables: [{ wide: 3.9, top: 9.1, wall: 'render:#e8e3d4', timber: '#3a322c', window: [1.1, 2, 0.9] }],
      homes: [
        ['w1466781717', 'L', { roof: ['hip', 'gable'], rear: [2.4, 3.2, 'lean'], paint: '#2f4a6b' }],
        ['w134822938', 'R', { roof: ['gable', 'hip'], rear: [5.8, 6.9, 'gable'], paint: '#6a2f2c' }],
      ],
    },
    // Two hipped pairs round one broad stack. The rear wings lie beyond the
    // outlines of the map.
    {
      type: 'stoneBayVilla',
      doorStyle: 'panel',
      edge: 2,
      eaves: 6.4,
      ridge: 9.4,
      depth: 9.7,
      quoins: red,
      bay: { at: 0.66, top: 'hip' },
      stackHigh: 1.1,
      garden: 'privet',
      homes: [
        [
          'w134822944',
          'LR',
          {
            roof: ['hip', 'gable'],
            each: {
              0: { paint: '#26282a', add: [{ at: [0, 3.2, 9.7, 14.4], wing: [5.6, 6.9, 'gable'] }] },
              1: { paint: '#33453f', add: [{ at: [3.7, 6.65, 9.7, 14.6], wing: [5.6, 6.9, 'gable'] }] },
            },
          },
        ],
      ],
    },
    {
      type: 'stoneBayVilla',
      doorStyle: 'panel',
      edge: 2,
      eaves: 6.4,
      ridge: 9.5,
      depth: 9.9,
      roof: 'hip',
      quoins: red,
      bay: { at: 0.71, top: 'hip' },
      stackHigh: 1.1,
      homes: [
        [
          'w134822939',
          'LR',
          {
            each: {
              0: { paint: '#6a2f2c', add: [{ at: [0, 3.2, 9.9, 14.5], wing: [5.6, 7, 'gable'] }] },
              1: { paint: '#2f4a6b', add: [{ at: [3.7, 6.8, 9.9, 14.4], wing: [5.6, 6.8, 'gable'] }] },
            },
          },
        ],
      ],
    },
    {
      type: 'gabledVilla',
      doorStyle: 'panel',
      edge: 2,
      eaves: 6.6,
      ridge: 9.1,
      depth: 8.6,
      quoins: red,
      bay: { at: 0.58, top: 'flat' },
      gables: [{ wide: 4.7, top: 9, wall: gault, window: [0.7, 1, 0.95] }],
      rear: [5.9, 7.6, 'gable'],
      homes: [['w134822940', 'RL', { each: { 0: { paint: '#33453f' }, 1: { paint: '#26282a' } } }]],
    },
    // The survey shows this pair 2.4 m further back than the map. It stays on
    // the outline, because the ground in front would be closed to walkers.
    {
      type: 'stoneBayVilla',
      doorStyle: 'panel',
      edge: 6,
      eaves: 7,
      ridge: 9.5,
      depth: 11.7,
      roof: 'hip',
      quoins: red,
      heads: [2.7, 6],
      tall: [1.85, 1.75],
      bay: { at: 0.68, top: 'hip' },
      rear: [6.9, 9.4, 'hip'],
      garden: 'privet',
      homes: [
        [
          'w134822942',
          'RL',
          {
            at: [8.8],
            each: {
              0: { main: [2.1, 8.8], side: 2.6, stackIn: 2.42, paint: '#2f4a6b' },
              1: { paint: '#6a2f2c' },
            },
          },
        ],
      ],
    },
    // White bays under turrets, 2008.
    {
      type: 'turretVilla',
      doorStyle: 'panel',
      edge: 2,
      eaves: 6.2,
      ridge: 8.8,
      depth: 9.1,
      quoins: red,
      crested: false,
      bay: { at: 0.7, paint: white, base: chalk, rise: 1.3 },
      homes: [
        [
          'w134822943',
          'RL',
          {
            each: {
              0: { paint: '#6a2f2c', add: [{ at: [3.5, 6.75, 9.1, 14.4], wing: [4.9, 6.6, 'shed'] }] },
              1: { paint: '#33453f', add: [{ at: [0, 4, 9.1, 14.4], wing: [4.9, 6.6, 'shed'] }] },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
