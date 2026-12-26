import type { StreetStudy } from '../streetStudies'

// The two low houses behind Saxon Terrace. The path continues from
// the shared drive to the second home. The estate particulars for 15b
// confirm a single-storey house and a shared approach (read 26 Dec 2026).
// https://redmaynemillerrees.co.uk/property/saxon-road-cambridge-2/
// EA 1 m regional survey, 2022 composite. Wing pitches, door positions,
// planting and the finishes of both homes are estimates.
export default {
  homes: [
    {
      type: 'lowBungalow',
      edge: 4,
      eaves: 3.1,
      ridge: 4.6,
      depth: 8.67,
      roof: 'hip',
      rear: [2.71, 3.65, 'lean'],
      main: [0, 10.3],
      garden: 'open',
      paving: 'block',
      plot: 2.35,
      // The separate footpath runs diagonally across this gate. Allow
      // for the longer reach at its north-eastern corner.
      crossing: 0.14,
      porch: 'hood',
      wall: 'gault:#c6ae84',
      cover: 'concrete:#615349',
      lower: [[0.65, 1.78, 3]],
      homes: [['w257259937', 'R', { paint: '#46626b' }]],
    },
    {
      type: 'lowBungalow',
      edge: 4,
      eaves: 3.4,
      ridge: 5,
      depth: 5.55,
      roof: 'hip',
      rear: [3, 4.43, 'hip'],
      side: [3, 4.48, 'hip'],
      wall: 'gault:#bea782',
      cover: 'concrete:#605349',
      garden: 'open',
      // The paving turns west to the end of the path in prioryApproaches.
      plot: 2.26,
      paving: 'block',
      porch: 'hood',
      lower: [
        [0.16, 1.76, 3],
        [0.82, 1.94, 3],
      ],
      homes: [['w257259934', 'C', { paint: '#30514a' }]],
    },
  ],
} satisfies StreetStudy
