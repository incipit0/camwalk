import type { StreetStudy } from '../streetStudies'

// Larmor Drive, the private road at the end of The Crescent, with the house behind it on
// Madingley Road.
//
// Measured: eaves, ridges, hips and the tower, from the Environment Agency 1 m height survey
// flown on 11 December 2019.
// Seen: No. 2 from the drive and the garden, https://www.rightmove.co.uk/properties/171983939
//   (February 2026). The particulars give the street alone. The house was matched by its plan,
//   its long west slope and its garage wing.
// Estimates: No. 18 Madingley Road apart from its form, which trees hide, and the parts of
// No. 2 which the photographs leave out.
const red = 'brick:#a06a54',
  tiles = 'plain:#66503f',
  stone = '#d8ccb2'

export default {
  homes: [
    // No. 2. Oak frames under one long tiled slope, a tower by the door and a wing of garages.
    {
      type: 'detached',
      edge: [4, 6],
      eaves: 3.9,
      ridge: 9.3,
      ridgeAt: 5.7,
      rearEaves: 5.3,
      depth: 10,
      main: [0, 24],
      side: false,
      front: {
        eaves: 3.9,
        ridge: 6.7,
        roof: 'gable',
        paint: '#8a6238',
        walls: {
          left: {
            lower: [
              [0.27, 2.5, 0],
              [0.7, 2.5, 0],
            ],
          },
          front: { lower: [[0.5, 1.8, 3]], gable: [[0.5, 1.2, 2]] },
        },
      },
      roof: ['gable', 'hip'],
      wall: red,
      cover: tiles,
      crest: '#5f4a3b',
      frame: '#a97c4c',
      sill: stone,
      lintel: 'plank:#a97c4c',
      trim: '#7d5b3c',
      gutter: '#33302d',
      overhang: 0.45,
      glazing: 'plain',
      bay: false,
      door: 7.6,
      doorStyle: 'plank',
      paint: '#8a6238',
      porch: 'gable',
      lower: [
        [0.05, 0.9, 2],
        [0.15, 1.6, 3],
        [0.4, 1.8, 3],
        [0.55, 1.8, 3],
      ],
      upperWindows: [],
      gables: [{ wide: 3.6, at: 0.15, low: 6.1, top: 8.6, window: [1.4, 3] }],
      dormers: [
        { at: 0.36, wide: 1.5, lights: 3, roof: 'gable' },
        { at: 0.53, wide: 1.5, lights: 3, roof: 'gable' },
        { at: 0.67, wide: 1.5, lights: 3, roof: 'gable' },
      ],
      stack: 'door',
      // The kit would hang its downpipe at the mapped width, in the air beyond the main house.
      pipes: 'stack',
      stackWall: red,
      stackHead: 'corbel',
      stackHigh: 1.4,
      pots: 3,
      flatBacks: true,
      garden: 'open',
      drive: 'full',
      plot: 8.6,
      paving: 'gravel',
      homes: [['w148315465', 'L']],
    },
    // No. 18 Madingley Road.
    {
      type: 'detached',
      road: 'w33721886',
      edge: [7, 1],
      eaves: 6.4,
      ridge: 9.9,
      main: [5, 22],
      front: { eaves: 3.2, ridge: 6.4, roof: 'gable' },
      side: { eaves: 3.2, ridge: 6.4, roof: 'gable' },
      wall: red,
      cover: tiles,
      crest: '#5f4a3b',
      frame: '#efece2',
      trim: '#e8e4d8',
      sill: stone,
      overhang: 0.4,
      glazing: 'plain',
      bay: false,
      door: 8.4,
      porch: 'gable',
      lower: [
        [0.53, 1.7, 3],
        [0.7, 1.7, 3],
        [0.88, 1.7, 3],
      ],
      upperWindows: [
        [0.4, 1.2, 2],
        [0.56, 1.2, 2],
        [0.72, 1.5, 3],
        [0.89, 1.5, 3],
      ],
      stack: 'far',
      stackWall: red,
      pots: 3,
      flatBacks: true,
      garden: 'open',
      drive: 'front',
      paving: 'gravel',
      homes: [['w148315495', 'L']],
    },
  ],
} satisfies StreetStudy
