import type { StreetStudy } from '../streetStudies'

// Claremont, the inner and east houses of its two terraces.
//
// Measured: eaves and ridges, from the Environment Agency 1 m height survey flown on
// 11 December 2019. They are evened out here to meet the two finished end houses.
//
// Seen: dark gault brick, canted stone bays under a flat cap, round-headed doors with a
// carved keystone, single sashes, brackets under the eaves and long stacks on the party walls,
// in Geograph 5399601 (2017) and at
// https://capturingcambridge.org/hills-road-area/hills-road/1-claremont-hills-road/
// The New Town and Glisson Road appraisal of 2012 describes six houses in two terraces which face
// each other, of gault brick with stone dressings and slates that are now artificial.
//
// Estimates: which side of the door the only bay of a southern house stands on, all backs, the
// colours of the doors.
const stone = '#b9a988'

export default {
  homes: [
    // North side: a bay either side of the door.
    {
      type: 'stoneBayRow',
      eaves: 6.9,
      ridge: 9,
      roof: 'gable',
      wall: 'gault:#7a6c56',
      cover: 'slate:#6f7071',
      stackWall: 'gault:#7a6c56',
      dentil: 'render:#b9a988',
      lintel: 'render:#b9a988',
      heads: [2.75, 5.95],
      tall: [1.75, 1.8],
      bay: { wide: 2.2, out: 0.6, top: 'flat', at: 0.18, twin: true, lights: 2, paint: stone },
      upperWindows: [
        [0.18, 0.98, 1],
        [0.5, 0.98, 1],
        [0.82, 0.98, 1],
      ],
      stack: 'far',
      pots: 6,
      outrigger: false,
      garden: 'none',
      homes: [
        ['w134806820', 'C', { edge: 0, paint: '#2f4a3c' }],
        ['w134806827', 'C', { edge: 0, paint: '#26303c' }],
      ],
    },
    // South side: one bay, and a sash on the other side of the door.
    {
      type: 'stoneBayRow',
      eaves: 6.9,
      ridge: 9.2,
      roof: 'gable',
      wall: 'gault:#7a6c56',
      cover: 'slate:#6f7071',
      stackWall: 'gault:#7a6c56',
      dentil: 'render:#b9a988',
      band: 'render:#b9a988',
      bandAt: [3.6],
      bandOn: 'front',
      lintel: 'render:#b9a988',
      heads: [2.9, 5.9],
      tall: [1.9, 1.75],
      bay: { wide: 2.2, out: 0.6, top: 'flat', at: 0.2, lights: 2, paint: stone },
      lower: [[0.82, 1, 1]],
      upperWindows: [
        [0.2, 0.95, 1],
        [0.5, 0.95, 1],
        [0.82, 0.95, 1],
      ],
      stack: 'far',
      pots: 6,
      outrigger: false,
      garden: 'none',
      homes: [
        ['w134806824', 'C', { edge: 2, paint: '#26303c' }],
        ['w134806814', 'C', { edge: 2, paint: '#5b2a2a' }],
      ],
    },
  ],
} satisfies StreetStudy
