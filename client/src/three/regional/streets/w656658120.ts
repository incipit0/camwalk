import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// The block-paved leg of Balfour Lane. One short pair and one triple
// between three-level corner buildings. Based on OSM levels, the BDW4
// report of 21 Dec 2022, §§13.5–11 & 15.4, and December 2025 site plan.
// Colours, opening widths, heights and parking layout estimated. The
// lower wings opposite are recorded with the plaza, w1196808271.
// https://democracy.cambridge.gov.uk/documents/s61360/BDW4%20committee%20report.pdf
// https://lqhomes.com/darwingreen/wp-content/uploads/sites/191/2025/12/5467-LQ-Darwin-Green-Phase-4B-Brochure_V3.pdf#page=3
const red = 'brick:#b36e51',
  pale = 'gault:#d4bf9c',
  frame = '#45484a'
const corner: BlockOptions = {
  front: 3,
  floors: 3,
  eaves: 9.03,
  parapet: 0.4,
  wall: pale,
  base: 'gault:#b99d76',
  frame,
  rail: frame,
  head: 2.33,
  slab: '#5d605e',
  panel: 'zinc:#615c54',
  bands: [[2.94, 0.13, 'gault:#c1ab8a']],
  canopy: 'none',
}
export default {
  homes: [
    {
      type: 'flushRow',
      edge: 3,
      depth: 6.84,
      eaves: 5.68,
      ridge: 7.62,
      wall: red,
      cover: 'slate:#585958',
      trim: frame,
      frame,
      lintel: 'gault:#d8cbaa',
      doorStyle: 'tall',
      porch: 'hood',
      hood: '#505352',
      door: 1.17,
      lower: [[0.66, 2.23, 3]],
      upperWindows: [
        [0.18, 0.95, 1],
        [0.5, 1.33, 2],
        [0.81, 1.32, 2],
      ],
      heads: [2.33, 5.09],
      tall: [1.74, 1.61],
      garden: 'beds',
      paving: 'block',
      drive: 'front',
      homes: [
        ['w1568492810', 'L', { paint: '#41544e' }],
        ['w1568492811', 'R', { paint: '#4a5054' }],
        ['w1568492814', 'L', { wall: pale, paint: '#4e5659' }],
        ['w1568492813', 'R', { wall: pale, paint: '#61544c' }],
        [
          'w1568492812',
          'R',
          {
            wall: pale,
            paint: '#515c55',
            walls: {
              left: {
                lower: [[0.32, 1.32, 2]],
                upper: [
                  [0.32, 1.36, 2],
                  [0.73, 0.82, 1],
                ],
              },
            },
          },
        ],
      ],
    },
  ],
  blocks: [
    [
      'w1568492809',
      'cityFlats',
      {
        ...corner,
        wall: red,
        base: 'brick:#985a43',
        bands: [[2.93, 0.15, 'brick:#9a684e']],
        walls: { 0: ['wF', 'wF'], 1: ['wwsw', 'wwLw'], 2: ['RJ', 'FF'], 3: ['FwgwJ', 'FwDwF'] },
        paths: [
          [
            [7.12, 0],
            [7.12, -0.78],
          ],
        ],
        clad: { 3: ['..p..'] },
        finishes: { p: 'brick:#895641' },
      },
    ],
    [
      'w1300725129',
      'cityFlats',
      {
        ...corner,
        mitrePaths: true,
        balcony: [1.26],
        walls: { 0: ['Jw', 'Fw'], 1: ['wsww', 'LwDw'], 2: ['wF', 'wF'], 3: ['BwgwB', 'FwDwF'] },
        fences: [
          ['beds', [0.35, -2.03], [5.2, -2.03], 0.61],
          ['beds', [9.17, -2.03], [13.98, -2.03], 0.55],
        ],
      },
    ],
  ],
} satisfies StreetStudy
