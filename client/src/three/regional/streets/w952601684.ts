import type { StreetStudy } from '../streetStudies'

// Back of Cavendish Avenue, west of the service drive that runs
// towards Hinton Lodge. A steep roof on the nearer long range
// (EA 3.4–6.5 m). The second one, behind it, has no measured range.
// Model the mapped buildings as unlettered yard buildings, without
// assuming that either is occupied. Window and door positions estimated.
// https://capturingcambridge.org/queen-ediths/cavendish-avenue/21-cavendish-avenue-hinton-lodge/
export default {
  blocks: [
    [
      'w172294597',
      'store',
      {
        front: 1,
        eaves: 3.39,
        ridge: 6.52,
        roof: 'gable',
        ridges: 'along',
        cover: 'slate:#615f61',
        wall: 'gault:#b8a27c',
        roofLights: 4.21,
        glazing: 'bars',
        frame: '#f0eada',
        head: 2.72,
        garageDoor: '#595646',
        door: '#36493d',
        walls: { 0: ['.n.', 'w.w'], 1: ['GwwdwW'], 2: ['.w.', 'w.w'], 3: ['wwsww'] },
      },
    ],
    [
      'w172294669',
      'store',
      {
        // Only 0.8 m between the long walls. Keep the service entrance
        // and louvred doors on the open south yard. The path is estimated
        // around the gault range to the private drive. No known car access.
        front: 0,
        eaves: 2.87,
        ridge: 4.71,
        roof: 'gable',
        cover: 'plain:#74574c',
        wall: 'brick:#a17258',
        glazing: 'top',
        frame: '#e4e1d1',
        door: '#51473e',
        walls: { 0: ['LdW'], 1: ['ws'], 3: ['ssnw'], 4: ['ww'], 5: ['wsw'], 7: ['sw'] },
        mitrePaths: true,
        paths: [
          [
            [3.25, 0],
            [3.25, -3.45],
            [3.79, -5.46],
            [5.26, -6.93],
            [7.27, -7.47],
            [22.42, -7.47],
          ],
        ],
        bars: [
          { edge: 3, deep: 6.28 },
          { edge: 1, deep: 6.84, more: [0, 4.34], ridge: 4.29 },
        ],
      },
    ],
  ],
} satisfies StreetStudy
