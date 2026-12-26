import type { StreetStudy } from '../streetStudies'

// Crick Road where it bends away from the park. BDW4, 21 Dec 2022,
// §§13.5–17, places four-storey accents along the park edge and lower
// walk-ups behind them. December 2025 site plan and mapped entrances
// guide the returns. Completed forms inferred while building work
// continues. Heights, stair depths, rail colour and planting estimated.
// https://democracy.cambridge.gov.uk/documents/s61360/BDW4%20committee%20report.pdf
// https://lqhomes.com/darwingreen/wp-content/uploads/sites/191/2025/12/5467-LQ-Darwin-Green-Phase-4B-Brochure_V3.pdf#page=3
// https://dgra.cam/blog/2026-02-26-community-forum-report/
const red = 'brick:#af7151',
  cream = 'gault:#d7c8ac',
  dark = '#4c4a45'
export default {
  blocks: [
    // Chamfer facing the open space. Keep the service side close to
    // the brick face. A pair of projecting corners overlooks the park.
    [
      'w1565126375',
      'cityFlats',
      {
        front: 0,
        eaves: 12.12,
        parapet: 0.63,
        wall: cream,
        base: 'gault:#c8b799',
        piers: 0.08,
        balcony: [1.42],
        frame: dark,
        rail: dark,
        slab: '#645e53',
        head: 2.41,
        bands: [
          [3.02, 0.14, 'gault:#b5a07e'],
          [11.9, 0.19, 'gault:#c7b397'],
        ],
        walls: {
          0: ['BFwJwFB', 'FFwDwFF'],
          1: ['RB', 'FF'],
          2: ['Fgw', 'FDw'],
          3: ['s', '.'],
          4: ['wF', 'wF'],
          5: ['Pww', 'LdL'],
          6: ['sws', '.s.'],
          7: ['wFPwn', 'wDwwL'],
          8: ['wFB', 'wFF'],
        },
        plant: [
          [9, 5.5, 3.4, 2.5, 1.09],
          [18, 12.3, 2.6, 3, 1.22],
        ],
        solar: 10,
      },
    ],
    // Entry in the long east elevation. Give the tiny angled face a single tall window.
    [
      'w1565126373',
      'cityFlats',
      {
        front: 1,
        floors: 3,
        eaves: 9.13,
        parapet: 0.42,
        wall: red,
        base: 'brick:#975d46',
        panel: 'zinc:#5b5550',
        frame: dark,
        rail: '#494742',
        slab: '#59534c',
        balcony: [1.22],
        walls: {
          0: ['JwF', 'FwD'],
          1: ['BwwgFB', 'FwwDFF'],
          2: ['F'],
          3: ['Fww', 'Fww'],
          4: ['wwsww..', 'wLLww..'],
        },
        clad: { 1: ['...a..'] },
        finishes: { a: 'brick:#875742' },
        // The side step faces the bend in w1446567452. Take the flags
        // to the asphalt while the main approach stays on its old line.
        paths: [
          [
            [-0.36, 1.63],
            [-2.62, 1.61],
          ],
          [
            [10.57, -0.35],
            [10.57, -5.4],
          ],
        ],
        fences: [
          ['beds', [0.5, -1.9], [7.3, -1.9], 0.59],
          ['beds', [13, -1.95], [17.7, -1.95], 0.52],
        ],
      },
    ],
    // The drive w1566454277 runs through the recessed west bay.
    [
      'w1566454275',
      'cityFlats',
      {
        front: 2,
        floors: 3,
        eaves: 8.95,
        parapet: 0.41,
        wall: 'gault:#cfb893',
        frame: dark,
        rail: '#454442',
        base: 'gault:#bba07a',
        canopy: 'none',
        sizes: { T: [3.91, 2.67, 0], J: [1.47, 2.19, 2] },
        walls: {
          0: ['W', 'T'],
          1: ['.'],
          2: ['nJF', 'dFF'],
          3: ['wFw', 'wFw'],
          4: ['wPw', 'wLw'],
          5: ['.'],
          6: ['ws', '..'],
          7: ['..'],
        },
      },
    ],
  ],
} satisfies StreetStudy
