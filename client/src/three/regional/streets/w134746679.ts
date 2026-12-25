import type { StreetStudy } from '../streetStudies'

// Tenison Court, a short lane of late twentieth-century houses behind Tenison
// Road. Eaves, ridges and the direction of the roofs are measured from the
// Environment Agency 1 m height survey flown on 11 December 2019. No
// photograph of the fronts was found. Two houses in each building, their
// brick, windows and porches are estimates in the manner of the 1980s.
const red = 'brick:#94604c'

export default {
  tarmac: true,
  homes: [
    {
      type: 'infill',
      edge: 1,
      eaves: 5.4,
      ridge: 8.8,
      depth: 10.3,
      roof: 'gable',
      ridges: 'along',
      wall: 'gault:#b7a37a',
      band: red,
      lintel: red,
      cover: 'slate:#66686c',
      stack: 'none',
      walls: {
        left: { lower: [[0.4, 0.9, 1]], upper: [[0.4, 0.9, 1]] },
        right: { lower: [[0.6, 0.9, 1]], upper: [[0.6, 0.9, 1]] },
      },
      garden: 'none',
      drive: 'none',
      homes: [
        ['w134746677', 'RL', { each: { 0: { paint: '#33453f' }, 1: { paint: '#6a2f2c' } } }],
        ['w134746680', 'RL', { each: { 0: { paint: '#2f4a6b' }, 1: { paint: '#33453f' } } }],
      ],
    },
  ],
} satisfies StreetStudy
