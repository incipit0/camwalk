import type { StreetStudy } from '../streetStudies'

// Two homes addressed to Garden Walk. Both sit at the west end
// of the private access, 40 m behind the street. OSM 16 Dec 2026
// marks a private drive and one storey north, two south. Only the
// south house has an EA regional fit. Estimate the other roof, entry
// positions close to the end of the drive, finish and short aprons.
export default {
  homes: [
    {
      type: 'lowBungalow',
      edge: 1,
      eaves: 2.85,
      ridge: 4.25,
      wall: 'brick:#aa8267',
      cover: 'concrete:#65564f',
      side: [2.8, 4.15, 'gable'],
      garden: 'open',
      drive: 'none',
      plot: 1.05,
      paving: 'gravel',
      homes: [['w1210970130', 'L', { paint: '#475554' }]],
    },
    {
      type: 'infill',
      edge: 3,
      eaves: 5.1,
      ridge: 7.5,
      depth: 10.6,
      wall: 'gault:#bfad85',
      cover: 'plain:#594b41',
      rear: [2.6, 3.4, 'lean'],
      side: 2.7,
      porch: 'hood',
      garden: 'beds',
      drive: 'front',
      plot: 3.65,
      paving: 'block',
      homes: [['w1210970128', 'L', { paint: '#3b4c42' }]],
    },
  ],
} satisfies StreetStudy
