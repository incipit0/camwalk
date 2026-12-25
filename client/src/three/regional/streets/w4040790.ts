import type { StreetStudy } from '../streetStudies'

// Brookside Lane, east side: a modern house set back, and three outbuildings.
// Eaves and ridges come from the Environment Agency 1 m height survey flown on
// 11 December 2019. No photograph was found, so doors, windows and finishes are
// estimates. The survey has no eaves for the two smallest.
export default {
  homes: [
    {
      type: 'infill',
      eaves: 5,
      ridge: 6.7,
      wall: 'gault:#ab9a76',
      cover: 'slate:#66686c',
      garden: 'wall',
      drive: 'front',
      paint: '#33493d',
      homes: [['w159707514', 'L', { edge: 3 }]],
    },
    {
      type: 'garage',
      wall: 'gault:#ab9a76',
      cover: 'slate:#66686c',
      eaves: 2.6,
      ridge: 3.9,
      ridges: 'across',
      paint: '#33493d',
      homes: [
        ['w159707519', 'C', { edge: 3 }],
        ['w172026878', 'C', { edge: 3 }],
        [
          'w172026889',
          'L',
          {
            // A house stands against the other half of this front
            edge: 7,
            doorStyle: 'half',
            lower: [[0.36, 1.1, 2]],
            eaves: 3,
            ridge: 4.9,
            ridges: 'along',
            depth: 7.6,
            side: 2.6,
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
