import type { StreetStudy } from '../streetStudies'

// Low bungalows beside the footpath at the north end of Hulatt Road, about
// 200 m beyond the walk. They match the row in w27733871.ts.
//
// The Environment Agency height survey flown on 11 December 2019 gives the
// roofs. It shows a shallow bay at the front and a small wing at the back every
// 8.3 m, so the long outline holds four homes, each the width of the two single
// ones. No photograph shows them. Brick, tiles, doors and windows follow the
// estate further south
// (https://www.geograph.org.uk/photo/6674518, November 2020).
export default {
  homes: [
    {
      type: 'lowBungalow',
      eaves: 2.8,
      ridge: 4.3,
      rear: [2.5, 3.3, 'gable'],
      bay: { shape: 'square', wide: 2.8, out: 0.6, top: 'flat', at: 0.64, lights: 4 },
      lower: [],
      homes: [
        ['w174291177', 'LLLL', { edge: 18, depth: 6.4 }],
        ['w177484437', 'L', { edge: 6, depth: 7 }],
        ['w177484430', 'L', { edge: 6, depth: 6.4 }],
      ],
    },
  ],
} satisfies StreetStudy
