import type { StreetStudy } from '../streetStudies'

// St Philip's Road, the last three houses before the former shop at 49 Vinery
// Road. Rooflines and rear wings come from the Environment Agency 1 m height
// survey. The front follows
// https://www.geograph.org.uk/photo/6298548 (17 October 2019): white bays,
// one pair of sashes above each, no window over the doors, and the middle
// house painted pale yellow. The doors of 93 and 95 stand side by side. That of
// 95A and all of the rear are estimates.
const brown = 'gault:#a29376'

export default {
  // A van stood here in 2019. The place and the car are illustrative.
  parking: [[0, 5.6, -1.88, 1]],
  homes: [
    {
      type: 'gaultBay',
      edge: 5,
      eaves: 6.1,
      ridge: 7.8,
      depth: 7.6,
      wall: brown,
      sides: brown,
      stackWall: brown,
      bay: { top: 'parapet', lights: 2, base: 'render:#eceae3', paint: '#eceae3' },
      upperWindows: [[0.7, 1.35, 2]],
      lintel: 'render:#e9e6dc',
      sill: '#e9e6dc',
      garden: 'wall',
      footway: 4.68,
      homes: [
        // Clipped hedge in front of 93 only. The mapped strip is narrower than the
        // hedge, which stands close against the bay.
        [
          'w1504752037',
          'R',
          {
            garden: 'open',
            fences: [['hedge', [-0.75, -0.6], [3.6, -0.7], 1.3]],
            stack: 'door',
            walls: { left: {} },
            rear: [5.4, 6.7, 'shed'],
          },
        ],
        ['w1504752038', 'L', { stack: 'both', wall: 'render:#d6d1a4', rear: [5.4, 6.7, 'shed'] }],
        ['w1504752039', 'R', { rear: [5, 6.3, 'gable'] }],
      ],
    },
    { type: 'garage', edge: 3, homes: [['w1504752040', 'C', { eaves: 2.6, ridge: 2.6 }]] },
  ],
} satisfies StreetStudy
