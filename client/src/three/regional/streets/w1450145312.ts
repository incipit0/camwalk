import type { StreetStudy } from '../streetStudies'

// Perutz Way. The two lower triples occupying the middle of the street
// have ten-metre backs and approximately five metres of private paving.
// BDW4, 21 Dec 2022, §§13.7–11, and the 4B plan (December 2025).
// Keep each ridge level over both party lines. Assumed heights, joinery,
// paving, planted ends and drive positions for the completed scheme.
// https://democracy.cambridge.gov.uk/documents/s61360/BDW4%20committee%20report.pdf
// https://lqhomes.com/darwingreen/wp-content/uploads/sites/191/2025/12/5467-LQ-Darwin-Green-Phase-4B-Brochure_V3.pdf#page=3
const light = 'gault:#dccbad',
  dark = '#4e4c47',
  tile = 'slate:#555858'
export default {
  verges: [
    [0, -1, 19.6, 23.3, 4.9],
    [0, 1, 19.7, 23.7, 5.2],
  ],
  homes: [
    {
      type: 'flushRow',
      edge: 3,
      depth: 9.98,
      eaves: 5.64,
      ridge: 8.14,
      cover: tile,
      wall: light,
      trim: dark,
      band: 'gault:#c1a57f',
      bandAt: [2.79],
      bandHigh: 0.16,
      frame: '#424447',
      doorStyle: 'tall',
      porch: 'hood',
      hood: '#535453',
      overhang: 0.2,
      tall: [1.76, 1.64],
      lower: [[0.68, 1.55, 2]],
      upperWindows: [
        [0.24, 0.8, 1],
        [0.68, 1.53, 2],
      ],
      garden: 'beds',
      drive: 'front',
      paving: 'block',
      homes: [
        ['w1568191694', 'L', { paint: '#596660' }],
        ['w1568191695', 'R', { paint: '#535451' }],
        ['w1568191696', 'R', { paint: '#484e58' }],
      ],
    },
    {
      type: 'flushRow',
      edge: 1,
      depth: 9.99,
      eaves: 5.68,
      ridge: 8.21,
      cover: tile,
      wall: 'brick:#ad6a51',
      trim: dark,
      lintel: light,
      frame: '#43484d',
      doorStyle: 'tall',
      porch: 'recess',
      heads: [2.34, 5.07],
      tall: [1.77, 1.65],
      lower: [[0.66, 1.53, 2]],
      upperWindows: [
        [0.24, 0.81, 1],
        [0.66, 1.52, 2, 5.07, 2.01],
      ],
      juliet: dark,
      garden: 'beds',
      drive: 'front',
      paving: 'block',
      homes: [
        ['w1568191693', 'L', { paint: '#54575b' }],
        ['w1568191691', 'L', { paint: '#525c57' }],
        ['w1568191692', 'R', { paint: '#564d48' }],
      ],
    },
  ],
} satisfies StreetStudy
