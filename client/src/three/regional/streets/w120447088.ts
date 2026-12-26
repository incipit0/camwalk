import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// St Bartholomew's Court. The May 2005 planning report (Riverside dormers)
// describes the recent four-storey frontage and flat-headed roof dormers.
// https://democracy.cambridge.gov.uk/Data/East%20Area%20Committee/20050512/Agenda/Item%205%20-%20Planning%20Applications.pdf#page=23
// The central gable is recorded in the 2011 Riverside appraisal.
// https://democracy.cambridge.gov.uk/documents/s6065/Riverside%20CA%20Appendix%202%20-%20Appraisal.pdf#page=16
// Two letting views checked December 2026 show the buff upper floors, red base,
// dark rails, clipped planting, covered drive and projecting balconies.
// https://alto-live.s3.amazonaws.com/f9K3ToAXQleAQ29SV9AeSrFLnMI/iCydPbaGOnsu7zFGBgDa8wN9F88/Brochure/%5B0%5D/TcsneCjARk2AVsy808u66Q.pdf#page=1
// https://alto-live.s3.amazonaws.com/y8NNX3Sxxyr-jDfHgAdfX2ng9KQ/Ev-Z4pNTEvQQ6EOCypHG0JRviF8/Brochure/%5B0%5D/M8I78OsSPE2B3xruw4VNnQ.pdf#page=1
// EA 2022 composite heights. Treat some of the upper returns as dormers,
// above three full floors at the sides. Stair fronts, gardens, divisions,
// exact slopes and the flat rather than bowed balcony fronts are estimates.
// Carry the three short paths on edge 2 up to the mapped asphalt drive.
const river = {
  front: 6,
  wall: 'gault:#cbb484',
  base: 'brick:#934e3e',
  roof: 'gable',
  cover: 'slate:#51575b',
  frame: '#413c39',
  trim: '#d4cabb',
  gutter: '#393634',
  sill: '#e8dac7',
  rail: '#242729',
  slab: '#55585b',
  door: '#304542',
  overhang: 0.16,
  dormers: [4.9, 1.33, 1.17],
  dormerWall: 'zinc:#52585c',
  balcony: [1.44],
  canopy: 'slab',
  levels: [12.03, 15.12],
  bands: [
    [3.22, 0.14, 'render:#ded3bf'],
    [6.5, 0.1, 'brick:#954d3b'],
  ],
  usual: ['.'],
  sizes: { B: [2.04, 2.32, 3], F: [1.23, 2.31, 2] },
} satisfies BlockOptions
const courtSide = {
  0: ['Ww', 'Ww'],
  1: ['n'],
  2: ['g', 'D'],
  3: ['n'],
  4: ['wW', 'wW'],
}
export default {
  blocks: [
    [
      'w135996172',
      'gardenCourt',
      {
        ...river,
        bars: [
          { edge: 6, deep: 12.8 },
          { edge: 2, deep: 9.6, eaves: 9.87, ridge: 11.72 },
        ],
        walls: { ...courtSide, 6: ['wBwwBw', 'wFwwFw'], 7: ['WwwW', 'WwwF'] },
        paths: [
          [
            [8.14, 18.52],
            [8.2, 24.45],
          ],
        ],
        fences: [
          ['rail', [-0.39, -8.78], [16.02, -7.77], 1.22],
          ['beds', [2, -3.1], [6, -3.1], 0.65],
        ],
      },
    ],
    [
      'w135996171',
      'gardenCourt',
      {
        ...river,
        bars: [
          { edge: 6, deep: 12.5 },
          { edge: 2, deep: 9.8, eaves: 9.89, ridge: 11.57 },
        ],
        walls: { ...courtSide, 6: ['wBwwBw', 'wFwwFw'] },
        paths: [
          [
            [7.61, 18.38],
            [7.64, 21.09],
          ],
        ],
        fences: [
          ['rail', [-0.27, -13.28], [15.27, -12.22], 1.22],
          ['hedge', [0.4, -12.7], [8, -11.2], 0.95],
        ],
      },
    ],
    // The two footways and the drive (w1160708201, w1160708203, w1160708206)
    // pass through the central recess on edge 3. Keep the gates open.
    // Offset the portal towards the drive centre. The two walls are 0.6°
    // out of parallel, so a centred cut leaves a sliver at the river mouth.
    [
      'w135996174',
      'gardenCourt',
      {
        ...river,
        front: 8,
        floors: 4,
        levels: [15.34, 17.74],
        ground: 3.72,
        arch: true,
        dormers: [6.8, 1.46, 1.12],
        gablets: [[8, 0.51, 8.4, 2.64]],
        bands: [
          [3.71, 0.21, 'render:#ded4c4'],
          [10.08, 0.13, 'brick:#944b3d'],
        ],
        bars: [
          { edge: 8, deep: 12.23 },
          { edge: 1, deep: 10.3, eaves: 12.84, ridge: 15.1 },
          { edge: 5, deep: 10.3, eaves: 12.84, ridge: 15.1 },
        ],
        sizes: { T: [7.87, 3.44, 0], W: [3.1, 1.65, 4] },
        walls: {
          1: ['wgw', 'wDw'],
          2: ['n'],
          3: ['W.', 'T.'],
          4: ['n'],
          5: ['wgw', 'wDw'],
          8: ['....nn....', 'wBwwJJwwBw', 'wBwwJJwwBw', 'wBwwJJwwBw', 'wFw....wFw'],
        },
        widths: { 3: [8.21, 0.42], 8: [1, 1.4, 1, 0.7, 1.2, 1.2, 0.7, 1, 1.4, 1] },
        fences: [
          ['rail', [0, -16.26], [8, -16.48], 1.28],
          ['rail', [18.65, -13.91], [26, -13.28], 1.28],
          ['hedge', [7.82, -13.7], [7.82, -2.1], 0.92],
          ['beds', [19.24, -12.7], [19.24, -2.34], 0.64],
        ],
      },
    ],
    [
      'w135996173',
      'gardenCourt',
      {
        ...river,
        bars: [
          { edge: 6, deep: 12.34 },
          { edge: 2, deep: 9.8, eaves: 10, ridge: 11.94 },
        ],
        walls: { ...courtSide, 6: ['wBwwBw', 'wFwwFw'] },
        fences: [
          ['rail', [-0.32, -15.62], [15.27, -16.26], 1.22],
          ['beds', [9.6, -2.4], [13, -2.4], 0.66],
        ],
      },
    ],
    [
      'w135996169',
      'gardenCourt',
      {
        ...river,
        bars: [
          { edge: 6, deep: 12.65 },
          { edge: 2, deep: 9.4, eaves: 10.15, ridge: 11.98 },
        ],
        walls: { ...courtSide, 5: ['WwwW', 'FwwW'], 6: ['wBwwBw', 'wFwwFw'] },
        paths: [
          [
            [8.25, 18.21],
            [8.24, 23.63],
          ],
        ],
        fences: [
          ['rail', [0.19, -11.99], [16.19, -12.49], 1.22],
          ['hedge', [2, -10.95], [9, -11.05], 0.97],
        ],
      },
    ],
  ],
} satisfies StreetStudy
