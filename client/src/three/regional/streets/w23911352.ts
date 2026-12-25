import type { StreetStudy } from '../streetStudies'

// Lichfield Road south of the community hall: the garage row on the estate, the
// bungalow and the garden walls down to Cherry Hinton Road.
//
// A photograph of 25 February 2018 looks north from the junction. It shows the
// low buff wall with a red coping beside No. 295, the tall buff wall behind its
// gate and the brown tiled roof of the bungalow over that wall.
// https://capturingcambridge.org/?p=2953
// The height survey of 2022 has the cross-shaped roof, 2.5 m at the eaves and
// 4.7 m at the ridge, and the flat garages. The council's site plan of 2023 has
// five garages in the row and the line of the walls. The brick, doors and
// windows of both buildings are estimates.
// https://democracy.cambridge.gov.uk/documents/s63539/Rooftop%20Development%20with%20associated%20retrofit%20to%20high%20efficiency%20standards%20report.pdf#page=13
const none = {}
const wall = {
  eaves: 1.85,
  wall: 'gault:#b79c78',
  walls: { front: none, rear: none, left: none, right: none },
} as const
const low = { ...wall, eaves: 0.8 } as const
export default {
  homes: [
    {
      type: 'garage',
      edge: 1,
      wall: 'gault:#b3a187',
      trim: '#2b2a29',
      gutter: '#232424',
      homes: [['w172664126', 'CCCCC']],
    },
    {
      type: 'bungalow',
      edge: 0,
      eaves: 2.5,
      ridge: 4.7,
      depth: 5.6,
      roof: 'gable',
      main: [-11.6, 6.5],
      front: [2.5, 4.4, 'gable'],
      rear: [2.5, 4.7, 'gable'],
      wall: 'gault:#b39c79',
      cover: 'concrete:#5f4b40',
      crest: '#5a473d',
      // Also the coping of the walls.
      trim: '#94604c',
      gutter: '#7c5343',
      overhang: 0.05,
      porch: 'none',
      door: 0.8,
      lower: [
        [0.6, 1.8, 3],
        [-1.4, 1.5, 2],
      ],
      garden: 'open',
      drive: 'none',
      add: [
        { at: [-11.6, 0.2, -8.2, -7.98], wing: wall },
        { at: [1.4, 8.3, -7.98, -7.76], wing: wall },
        // Behind and beside No. 295, on either side of its gate.
        { at: [14.96, 23.9, -7.75, -7.53], wing: wall },
        { at: [23.9, 36, -7.62, -7.4], wing: low },
        // The same low wall along Cherry Hinton Road, with a gap for the path.
        { at: [35.78, 36, -7.4, -4.75], wing: low },
        { at: [35.78, 36, -3.45, 1.1], wing: low },
      ],
      homes: [['w172664180', 'L']],
    },
  ],
} satisfies StreetStudy
