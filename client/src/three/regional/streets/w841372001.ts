import type { StreetStudy } from '../streetStudies'

// Carlyle Road, the north side between Fisher Street and Grasmere Gardens.
//
// The pair west of Grasmere Gardens follows a photograph from before the works
// were cleared in 1977: door with a stone hood at the inner end, canted bay with
// a small roof, two plain sashes above and a hipped slate roof.
// Shaftesbury Villas, the three tall houses east of it, follow one of February
// 1975: half-sunk basements, steps, bays through two floors and gabled dormers.
// https://capturingcambridge.org/chesterton-2/carlyle-road/cambridge-scientific-instrument-company/
// https://capturingcambridge.org/chesterton-2/carlyle-road/22-carlyle-road/
//
// Eaves and ridges come from the Environment Agency 1 m height survey flown on
// 11 December 2019. The two corner cottages, all colours, front gardens and
// present doors are estimates.
const gault = 'gault:#a3916d',
  stone = 'render:#e6e1d5',
  wall = 'gault:#b9a676'

export default {
  homes: [
    {
      type: 'stoneBayRow',
      edge: 3,
      eaves: 6.1,
      ridge: 9,
      roof: 'hip',
      depth: 8.2,
      wall: gault,
      lintel: stone,
      porch: 'hood',
      hood: '#ddd7c9',
      raise: 0.35,
      heads: [2.85, 5.55],
      tall: [1.7, 1.6],
      bay: { top: 'hip', wide: 2.1, paint: '#e6e1d5', base: gault },
      upperWindows: [
        [0.16, 0.95, 1],
        [0.72, 0.95, 1],
      ],
      gardenWall: wall,
      homes: [['w136615533', 'RL', { each: { 0: { paint: '#2f6a45' }, 1: { paint: '#3a3d40' } } }]],
    },
    {
      type: 'tallTownRow',
      edge: 3,
      eaves: 9.3,
      ridge: 12.7,
      wall: gault,
      lintel: stone,
      raise: 0.75,
      cellar: [[0.68, 1]],
      heads: [3.3, 6.15],
      porch: 'round',
      keystone: true,
      bay: {
        shape: 'canted',
        storeys: 2,
        wide: 2.5,
        out: 0.7,
        top: 'parapet',
        lights: 2,
        paint: '#e6e1d5',
        base: gault,
      },
      lower: [],
      upperWindows: [
        [0.16, 0.85, 1],
        [0.68, 1.7, 2],
      ],
      dormers: [{ at: 0.66, wide: 1.6, lights: 2, high: 1.15, roof: 'gable', up: 0.4, wall: 'board:#e6e2d6' }],
      outrigger: false,
      garden: 'privet',
      gardenWall: wall,
      homes: [
        [
          'w136615542',
          'RLR',
          { each: { 0: { paint: '#2b3a55' }, 1: { paint: '#6f2f2c' }, 2: { paint: '#3a3d40' } } },
        ],
      ],
    },
    // Corners of Holland Street and of Fisher Street.
    {
      type: 'lintelRow',
      wall: gault,
      lintel: stone,
      outrigger: false,
      lower: [
        [0.2, 1, 1],
        [0.8, 1, 1],
      ],
      upperWindows: [
        [0.2, 0.95, 1],
        [0.8, 0.95, 1],
      ],
      gardenWall: wall,
      homes: [
        ['w136615544', 'C', { edge: 3, eaves: 5.2, ridge: 7.3, heads: [2.3, 4.65], paint: '#94ab98' }],
        ['w162154011', 'C', { edge: 3, eaves: 5.8, ridge: 7.9, paint: '#2f6a45', depth: 5.9 }],
      ],
    },
  ],
} satisfies StreetStudy
