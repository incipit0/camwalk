import type { StreetStudy } from '../streetStudies'

// The detached houses on the north side turn in pairs to the short arms
// of Lynfield Lane. OSM address sides and EA 2022 composite. Brick tones,
// two-car openings and the exact division of main roof and wing estimated.
// The Meadowcroft change is visible in the 2003 Proctor and Matthews view.
// https://www.cambridge2000.com/cambridge2000/html/2003/P40711073.html
// Timber balconies, orange frames, grey boards and brick garden court.
// https://alto3-alto-media.s3.amazonaws.com/Hc9BvD_P1m36BO2-QHtP1xHU5mI/SqgNf124z7v6SQ83kYcFM5BNnPE/Brochure/%5B0%5D/1JfKLgEtck6p1BznSdc1mg.pdf#page=3
const amber = 'gault:#c3a376'
const russet = 'brick:#ad704d'
const tiles = 'concrete:#675047'
export default {
  homes: [
    {
      type: 'leanPorch',
      road: 'w135673346',
      edge: 2,
      eaves: 5.6,
      ridge: 8.9,
      wall: amber,
      cover: tiles,
      hood: tiles,
      trim: '#efe9d9',
      roof: 'hip',
      porch: 'gable',
      door: 3.95,
      drive: 'front',
      paving: 'block',
      garden: 'beds',
      lower: [
        [0.127, 1.89, 3],
        [0.425, 1.94, 3],
        [0.77, 4.73, 0],
      ],
      upperWindows: [
        [0.125, 1.64, 3],
        [0.313, 1.082, 2],
        [0.49, 1.605, 3],
        [0.704, 1.418, 2],
        [0.881, 1.57, 3],
      ],
      homes: [
        [
          'w135695839',
          'L',
          {
            eaves: 5.5,
            ridge: 8.8,
            edge: [0, 2],
            door: 3.85,
            wall: russet,
            depth: 7.913,
            front: { eaves: 5.39, ridge: 8.32, roof: 'gable', garage: true },
            garden: 'open',
            lower: [[0.124, 1.89, 3]],
            upperWindows: [
              [0.124, 1.64, 3],
              [0.311, 1.051, 2],
            ],
          },
        ],
        [
          'w135695835',
          'R',
          { eaves: 5.9, ridge: 9, depth: 7.803, rear: [5.751, 8.604, 'hip'], paint: '#3f473a' },
        ],
        [
          'w135695827',
          'L',
          {
            edge: [5, 1],
            depth: 9.24,
            door: 2.489,
            plot: 0.55,
            drive: 'none',
            garden: 'open',
            front: { eaves: 5.5, ridge: 8.623, roof: 'gable', garage: true },
            wall: 'gault:#c6a877',
            // The right-hand 8.5 m is the garage gable. The recessed
            // entrance and three window groups share the first 7.9 m.
            lower: [
              [0.061, 1.062, 2],
              [0.268, 1.403, 2],
              [0.4, 1.419, 2],
            ],
            upperWindows: [
              [0.061, 1.062, 2],
              [0.238, 1.327, 2],
              [0.4, 1.419, 2],
            ],
          },
        ],
      ],
    },
    // The shorter wing at the two matching houses follows the bend in the lane.
    {
      type: 'leanPorch',
      edge: 1,
      eaves: 5.6,
      ridge: 9.2,
      depth: 8.193,
      side: [5.349, 8.679, 'hip'],
      rear: [5.518, 8.965, 'gable'],
      roof: 'hip',
      wall: amber,
      cover: tiles,
      paving: 'block',
      garden: 'beds',
      drive: 'front',
      door: 4.16,
      upperWindows: [
        [0.133, 1.68, 3],
        [0.345, 1.021, 2],
        [0.554, 1.483, 2],
        [0.816, 1.923, 3],
      ],
      lower: [
        [0.132, 1.793, 3],
        [0.556, 1.409, 2],
        [0.817, 2.89, 0],
      ],
      homes: [
        [
          'w135695831',
          'R',
          {
            edge: 7,
            garden: 'open',
            ridge: 8.9,
            plot: 1.026,
            frame: '#e5e0d6',
            wall: russet,
            rear: [5.51, 8.58, 'hip'],
            side: [5.471, 8.51, 'cross'],
            paving: 'flags',
          },
        ],
        [
          'w135695844',
          'R',
          // Both paths meet the outside of the curve on w4008123.
          {
            frame: '#ede8de',
            paint: '#705049',
            stack: 'door',
            pots: 2,
            garden: 'open',
            plot: 1.96,
            crossing: 3.8,
          },
        ],
        // Keep the 2.89 m garage opening clear of a hedge across the
        // bend. Both short aprons are fitted in chestertonApproaches.
        [
          'w135695845',
          'R',
          { eaves: 5.7, ridge: 8.9, wall: russet, paint: '#473a34', garden: 'open', crossing: 3.65 },
        ],
      ],
    },
    {
      type: 'leanPorch',
      road: 'w135673339',
      edge: 2,
      eaves: 6.4,
      ridge: 9.6,
      depth: 7.76,
      roof: 'hip',
      wall: 'brick:#b27857',
      paving: 'block',
      cover: 'concrete:#644c40',
      door: 4.905,
      rear: [5.84, 9.049, 'gable'],
      // The double garage and front door share this short block-paved apron.
      drive: 'full',
      garden: 'open',
      porch: 'lean',
      lower: [
        [0.139, 2.302, 3],
        [0.477, 1.079, 2],
        [0.767, 4.567, 0],
      ],
      upperWindows: [
        [0.141, 2.045, 3],
        [0.343, 1.124, 2],
        [0.507, 1.207, 2],
        [0.699, 1.493, 2],
        [0.879, 1.673, 3],
      ],
      homes: [
        ['w135695846', 'R', { paint: '#456053' }],
        [
          'w135695824',
          'L',
          {
            edge: 4,
            eaves: 5.6,
            ridge: 9.2,
            depth: 8.45,
            rear: [5.54, 8.85, 'gable'],
            wall: amber,
            garden: 'none',
            drive: 'none',
            frame: '#f2ede4',
            porch: 'hood',
            lower: [
              [0.133, 1.943, 3],
              [0.401, 1.86, 3],
              [0.576, 1.867, 3],
              [0.813, 4.796, 0],
            ],
            upperWindows: [
              [0.134, 1.763, 3],
              [0.309, 1.084, 2],
              [0.449, 1.48, 2],
              [0.601, 1.583, 2],
              [0.823, 2.146, 3],
            ],
          },
        ],
      ],
    },
  ],
  blocks: [
    // Meadowcroft, three floors with two long projecting fingers to the south-east.
    // The entry end is on the short drive opposite the start of Scholars Walk.
    [
      'w135695830',
      'slopeFlats',
      {
        front: 11,
        floors: 3,
        eaves: 8.6,
        ridge: 9.5,
        roof: 'mono',
        pitch: 3.13,
        overhang: 0.452,
        cover: 'zinc:#787a7a',
        wall: 'board:#88857c',
        base: 'brick:#a1634d',
        frame: '#b06539',
        slab: '#714736',
        panel: 'board:#965f45',
        rail: '#774634',
        balcony: [1.221],
        canopy: 'slab',
        parking: 5.18,
        widths: { 11: [4.27, 2.35, 2.64] },
        // Turn onto the final stretch of w135695828 square to its edge.
        mitrePaths: true,
        paths: [
          [
            [5.46, -0.35],
            [5.46, -3.7],
            [2.126, -3.514],
          ],
        ],
        finishes: { r: 'board:#925a3c', g: 'gault:#a09580' },
        walls: {
          0: ['FBP', 'FFP'],
          1: ['BFFB', 'FFFF'],
          2: ['BB', 'FF'],
          3: ['FFwB', 'FFwF'],
          4: ['BFPgFB', 'FFPgFF'],
          5: ['BFwF', 'FFwF'],
          6: ['BB', 'FF'],
          7: ['BFFB', 'FFFF'],
          8: ['PF', 'PF'],
          9: ['nFn'],
          10: ['FPwWgFPwWFPgWwPFF', 'FFwWgFFwWFFgWwFFF'],
          11: ['PgP', 'UDL'],
        },
        clad: {
          0: ['rr.', '...'],
          1: ['r..r', '....'],
          3: ['rr..', '....'],
          4: ['r..g.r', '...g..'],
          5: ['.rr.', '....'],
          7: ['r..r', '....'],
          10: ['.rr.g.rr.r.g..rr.', '....g......g.....'],
          11: ['g.g'],
        },
      },
    ],
  ],
} satisfies StreetStudy
