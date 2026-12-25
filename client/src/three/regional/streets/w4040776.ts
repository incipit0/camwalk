import type { StreetStudy } from '../streetStudies'

// The small house on Francis Passage between Norwich Street and Bateman Street.
// Eaves and ridge come from the Environment Agency 1 m height survey flown on 11
// December 2019. No photograph was found. The front is an estimate by type.
export default {
  homes: [
    {
      type: 'plainRow',
      wall: 'gault:#ab9a76',
      cover: 'slate:#66686c',
      eaves: 4.6,
      ridge: 6,
      heads: [2.2, 4.15],
      tall: [1.4, 1.2],
      outrigger: false,
      paint: '#33493d',
      homes: [
        ['w172026867', 'L', { edge: 1, ridges: 'each', depth: 8.9, main: [0, 4.7], side: 3, stack: 'none' }],
      ],
    },
  ],
} satisfies StreetStudy
