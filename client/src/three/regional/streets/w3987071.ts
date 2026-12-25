import type { StreetStudy } from '../streetStudies'

// St Barnabas Court, four town houses round a yard, permitted in 2002 and built by 2006.
//
// Seen: sale photographs and particulars of the houses (the permission and dates are in them): buff
// brick, red corners, stone heads, slate-grey tiles, a gable in the middle of each front, white dormers
// at its sides and a garage at one end.
// Measured: eaves, ridges, gables and depths, from the Environment Agency 1 m height survey flown on
// 11 December 2019.
//
// Estimates: which end each garage is at, door colours, and the backs.
const buff = 'gault:#c9b48c',
  red = 'brick:#9a5442',
  white = '#efede5'

export default {
  homes: [
    {
      type: 'gabledVilla',
      thrift: true,
      wall: buff,
      quoins: red,
      lintel: 'render:#ddd3bd',
      arch: 'flat',
      band: red,
      bandAt: [3],
      dentil: undefined,
      crested: false,
      finial: undefined,
      cover: 'concrete:#5e6166',
      crest: '#5e6166',
      gutter: '#2f3132',
      trim: white,
      roof: 'gable',
      eaves: 5.9,
      ridge: 9.6,
      ridgeAt: 5.5,
      rearEaves: 6.1,
      depth: 11.3,
      rear: 3,
      heads: [2.45, 5.2],
      tall: [1.6, 1.4],
      bay: false,
      porch: 'hood',
      hood: '#ddd3bd',
      doorStyle: 'half',
      door: 4.6,
      gables: [{ at: 0.5, wide: 4.2, low: 5.9, top: 9.4, wall: buff, window: [1, 2, 1.1, 0.75] }],
      dormers: [
        { at: 0.16, wide: 1.6, lights: 2, high: 1.05, up: 0.5, wall: `render:${white}` },
        { at: 0.84, wide: 1.6, lights: 2, high: 1.05, up: 0.5, wall: `render:${white}` },
      ],
      lower: [
        [0.17, 2.4],
        [0.57, 1.3, 2],
        [0.84, 1.5, 2],
      ],
      upperWindows: [
        [0.16, 1.2, 2],
        [0.5, 1.7, 2],
        [0.84, 1.2, 2],
      ],
      stack: 'none',
      garden: 'open',
      drive: 'front',
      paving: 'block',
      bins: false,
      homes: [
        ['w134751730', 'L', { edge: 5, paint: '#33453f' }],
        [
          'w134751727',
          'LL',
          { edge: 11, at: [11.4], each: { 0: { paint: '#2f4a6b' }, 1: { paint: '#26282a' } } },
        ],
        ['w134751739', 'L', { edge: 8, paint: '#6a2f2c' }],
      ],
    },
  ],
} satisfies StreetStudy
