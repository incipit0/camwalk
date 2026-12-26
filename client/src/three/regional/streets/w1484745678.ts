import type { StreetStudy } from '../streetStudies'

// Fell Road. Three pairs behind long hard standings on the east and a
// pair at the footway on the west. BDW4, 21 Dec 2022, §§13.7–11 and
// 15.4–10, and the L&Q 4B plan of December 2025. OSM shows the party
// lines and two floors. The roofs, narrow beds and young trees reflect
// the intended street after completion. Colours and locations estimated.
// https://democracy.cambridge.gov.uk/documents/s61360/BDW4%20committee%20report.pdf
// https://lqhomes.com/darwingreen/wp-content/uploads/sites/191/2025/12/5467-LQ-Darwin-Green-Phase-4B-Brochure_V3.pdf#page=3
const pale = 'gault:#d7c6a6',
  russet = 'brick:#b26e52',
  dark = '#424748'
export default {
  verges: [
    [0, -1, 21.3, 25.7, 4.9],
    [0, -1, 44.1, 48.4, 5.1],
  ],
  homes: [
    {
      type: 'flushRow',
      edge: 3,
      depth: 9.97,
      eaves: 5.67,
      ridge: 8.18,
      wall: pale,
      frame: dark,
      trim: dark,
      cover: 'slate:#5c5c5c',
      overhang: 0.17,
      porch: 'hood',
      hood: dark,
      doorStyle: 'tall',
      paint: '#486059',
      tall: [1.78, 1.61],
      heads: [2.33, 5.08],
      lower: [[0.66, 1.66, 2]],
      upperWindows: [
        [0.23, 0.77, 1],
        [0.66, 1.57, 2],
      ],
      garden: 'beds',
      drive: 'front',
      paving: 'block',
      divider: 'beds',
      homes: [
        ['w1567582274', 'L'],
        ['w1567582275', 'R', { paint: '#545456' }],
        ['w1567582272', 'L', { wall: russet, lintel: pale, paint: '#474e54' }],
        ['w1567582273', 'R', { wall: russet, lintel: pale, paint: '#535452' }],
        ['w1567582270', 'L', { wall: 'gault:#c8ac84' }],
        ['w1567582271', 'R', { wall: 'gault:#c8ac84', paint: '#474e54' }],
      ],
    },
    {
      type: 'flushRow',
      edge: 1,
      depth: 10,
      eaves: 5.68,
      ridge: 8.25,
      wall: russet,
      frame: dark,
      trim: dark,
      cover: 'slate:#585957',
      lintel: pale,
      porch: 'recess',
      doorStyle: 'tall',
      paint: '#4d555a',
      heads: [2.33, 5.08],
      lower: [[0.67, 1.5, 2]],
      upperWindows: [
        [0.24, 0.85, 1],
        [0.67, 1.56, 2, 5.08, 2.12],
      ],
      juliet: dark,
      garden: 'paved',
      drive: 'none',
      homes: [
        ['w1567582268', 'L'],
        ['w1567582269', 'R', { paint: '#595449' }],
      ],
    },
  ],
} satisfies StreetStudy
