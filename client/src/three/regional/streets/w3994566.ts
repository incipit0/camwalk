import type { StreetStudy } from '../streetStudies'

// Carlyle Road, the terrace of Nos. 1 to 17 on the south-west side. The modern
// pair 1a and 1b below it is painted by places/chestertonWest.ts.
//
// Measured: length, depth and ridge from the Environment Agency 1 m height
// survey flown on 11 December 2019. The eaves are read below the dormers.
// Seen: gault fronts with pale bays under parapets, gabled dormers, basements
// and iron railings, on https://www.geograph.org.uk/photo/6867596 (June 2021)
// and in the conservation area appraisal of 2012.
// Estimates: party lines, the order of the doors, their colours and the rear.
const colours = ['#2b3f63', '#26313d', '#7d2c2b', '#33453a'] as const

export default {
  homes: [
    {
      type: 'stoneBayRow',
      edge: 1,
      depth: 7.9,
      eaves: 7.8,
      ridge: 11.2,
      wall: 'gault:#a08e6b',
      raise: 0.75,
      cellar: [[0.68, 1]],
      heads: [3.35, 6.6],
      tall: [1.85, 1.65],
      bay: { wide: 2.3, out: 0.65 },
      upperWindows: [
        [0.22, 0.85, 1],
        [0.68, 1.5, 2],
      ],
      dormers: [{ at: 0.6, wide: 1.35, lights: 1, high: 1.15, up: 0.5, roof: 'gable' }],
      stackHigh: 1.6,
      garden: 'rail',
      gardenWall: 'gault:#a08e6b',
      outrigger: false,
      homes: [
        [
          'w136608467',
          'RLRLRLRLR',
          {
            each: Object.fromEntries(Array.from({ length: 9 }, (_, i) => [i, { paint: colours[(i * 3) % 4] }])),
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
