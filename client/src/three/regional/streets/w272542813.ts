import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Eights Marina. Four garage ranges on the private drives opposite the
// apartments. Cambridge 2000 records the 1990s development on 10 Jun 2000
// https://www.cambridge2000.com/cambridge2000/html/0006/P6101218.html
// OSM 16 Dec 2026 shows the service aisles. The EA metre survey gives
// ridge directions on the longest and the 12 m range, and heights on all
// but the short pair. Bay counts, roof junction, colours, vents and planting
// are estimates. Keep the cycle path by the bridge free of garage doors.

const garage = {
  roof: 'gable',
  ridges: 'along',
  eaves: 3,
  ridge: 5.5,
  cover: 'plain:#684d43',
  wall: 'gault:#bb9f78',
  bands: [
    [0.18, 0.26, 'brick:#975840'],
    [2.46, 0.14, 'brick:#9e644a'],
  ],
  gutter: '#45413c',
  trim: '#e3ded2',
  frame: '#f1eee7',
  garageDoor: '#d5d5cc',
  overhang: 0.21,
  piers: 0.095,
  sizes: { G: [2.45, 2.19, 0] },
} satisfies BlockOptions

export default {
  blocks: [
    [
      'w179834035',
      'store',
      {
        ...garage,
        front: 3,
        ridge: 5.6,
        walls: { 0: ['s', '.'], 2: ['s', '.'], 3: ['GGGGGGGGGGGGG'] },
      },
    ],
    [
      'w179834020',
      'store',
      {
        ...garage,
        front: 3,
        eaves: 3.12,
        // Two parallel ridges, the west one stopping short at each end.
        bars: [
          { at: [-0.07, 33.39, -0.05, 6.53], ridge: 5.52 },
          { at: [4.22, 22.56, 6.02, 12.71], ridge: 5.43 },
        ],
        walls: {
          0: ['s', '.'],
          2: ['s', '.'],
          3: ['GGGGGGGGGGG'],
          4: ['s', '.'],
          5: ['GGGL'],
          6: ['s', '.'],
          7: ['GGGGGG'],
        },
        garageDoor: '#dad6cb',
      },
    ],
    [
      'w179834021',
      'store',
      {
        ...garage,
        front: 1,
        walls: { 0: ['s', '.'], 1: ['GGGG'], 2: ['s', '.'] },
        fences: [['beds', [0.6, 6.86], [11.3, 6.86], 0.63]],
      },
    ],
    [
      'w179834024',
      'store',
      {
        ...garage,
        front: 0,
        ridges: 'across',
        walls: { 0: ['.s.', 'G.G'] },
        widths: { 0: [1, 0.32, 1] },
      },
    ],
  ],
} satisfies StreetStudy
