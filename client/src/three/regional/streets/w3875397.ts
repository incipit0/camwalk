import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Regatta Court, around the pond and communal gardens. Site 468 on the
// council's 2012 plan. Letting particulars checked Dec 2026 show a shared
// entrance, double glazing and parking. Use the mapped concrete paths for
// entrances and retain both low, pitched ranges. EA composite 2022 heights.
// https://democracy.cambridge.gov.uk/documents/s12055/4%20-%20Appendix%20C%20-%20Technical%20Appendix%20-%20Part%202%20Sites%20146-480.pdf#page=18
// https://alto2-live.s3.amazonaws.com/-NcvpeeQkXR7MS1L3zpTaNK_h7M/8jJZjmwrz52WGETBNFhsED5PAyM/Brochure/%5B0%5D/HDiikyK_PUyeyo33iY6OVA.pdf#page=2
// Estimate brick, window groups, stair cores, planting and garage count.
const common = {
  floors: 2,
  roof: 'gable',
  cover: 'concrete:#625047',
  wall: 'brick:#a36a50',
  frame: '#e7e2d9',
  sill: '#cfc3b3',
  gutter: '#4a413c',
  trim: '#d9d6cf',
  bands: [[2.99, 0.14, 'gault:#ccad78']],
  door: '#414c42',
  canopy: 'hood',
  glazing: 'top',
  sizes: { W: [1.92, 1.3, 3] },
  usual: ['wWw'],
  pitch: 3.02,
} satisfies BlockOptions

export default {
  blocks: [
    // Stanley Road return, with the wider corner stepping out to Oyster Row.
    [
      'w137334537',
      'councilFlats',
      {
        ...common,
        front: 5,
        eaves: 6,
        ridge: 7.6,
        bars: [
          { edge: 5, deep: 14.87 },
          { edge: 1, deep: 10.32, eaves: 6, ridge: 7.14 },
        ],
        walls: {
          5: ['WwgWwwWwgWww', 'WwDWwwWwDWww'],
          0: ['WwWgWW', 'WwWDWW'],
          2: ['s'],
          3: ['WwgWwWwgWw', 'WwDWwWwDWw'],
        },
        // Short returns to w137334536, with the two inner doors opening
        // on w137334540. Fit the ends to the concrete on each side.
        paths: [
          [
            [36.56, 10.73],
            [37.87, 10.73],
          ],
          [
            [21.97, 15.15],
            [21.97, 16.46],
          ],
          [
            [7.39, 15.19],
            [7.39, 16.12],
          ],
          [
            [7.53, -0.35],
            [7.53, -1.56],
          ],
          [
            [25.62, -0.35],
            [25.62, -1.07],
          ],
        ],
      },
    ],
    // The long wing turns back from Regatta Court to the shared green.
    [
      'w137334530',
      'councilFlats',
      {
        ...common,
        front: 3,
        eaves: 6.1,
        ridge: 8.1,
        bars: [
          { edge: 3, deep: 8.62, eaves: 6.1, ridge: 7.63 },
          { edge: 2, deep: 14.97 },
        ],
        walls: {
          0: ['WwgWwwgWW', 'WwDWwwDWW'],
          2: ['WwgWwwWWwgWw', 'WwDWwwWWwDWw'],
          3: ['WwwWwwWwwWwwWwwW'],
          5: ['WwgWwwWwgWw', 'WwDWwwWwDWw'],
        },
        // The footway w137334532 follows three sides at different offsets.
        paths: [
          [
            [15.28, 16.04],
            [15.96, 16.04],
          ],
          [
            [15.32, 27.96],
            [15.81, 27.96],
          ],
          [
            [-0.29, 28],
            [-1.14, 28],
          ],
          [
            [-0.33, 7.37],
            [-1.09, 7.37],
          ],
          [
            [41.26, 8.97],
            [41.26, 10.52],
          ],
          [
            [22.66, 8.95],
            [22.66, 10.75],
          ],
        ],
        fences: [
          ['beds', [4.6, -2.06], [11.4, -2.09], 0.68],
          ['hedge', [18.1, -2.4], [32.64, -2.38], 0.9],
          ['beds', [37.73, -2.29], [44.61, -2.26], 0.64],
        ],
      },
    ],
    [
      'w1017230216',
      'store',
      {
        front: 3,
        wall: 'brick:#a57057',
        eaves: 2.42,
        ridge: 2.73,
        roof: 'mono',
        cover: 'zinc:#6c6d68',
        trim: '#403c38',
        garageDoor: '#c6c3b9',
        piers: 0.08,
        walls: { 3: ['GGGGGGGGG'] },
        sizes: { G: [2.34, 2.06, 0] },
      },
    ],
  ],
} satisfies StreetStudy
