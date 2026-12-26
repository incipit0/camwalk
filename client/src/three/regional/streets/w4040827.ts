import type { StreetStudy } from '../streetStudies'

// The 2016 infill between the 1860s villas at 2 and 3 Shaftesbury Road.
// Three storeys over a basement, large windows, stone and front balconies.
// https://democracy.cambridge.gov.uk/documents/s27775/141936FUL%20-%20Report.pdf
// https://www.cambridge2000.com/cambridge2000/html/2017/P40719496.html
// The 8.3 m roof is from the EA 2022 composite. Bay layout, tones and
// rear glazing are estimates. These tarmac footways continue to the school.
export default {
  tarmac: true,
  blocks: [
    [
      'w1271723407',
      'cityFlats',
      {
        front: 3,
        floors: 3,
        eaves: 8.3,
        ridge: 8.3,
        parapet: 0.12,
        wall: 'render:#d4cdbc',
        base: 'render:#b1ab9b',
        upper: 'render:#d4cdbc',
        cover: 'felt:#686967',
        trim: '#d0cbbf',
        frame: '#545659',
        walls: { 3: ['FBR', 'FRF', 'FdF'], 0: ['..g..'], 2: ['..n..'], 1: ['FFw', 'FwF', 'XXw'] },
        piers: 0.11,
        balcony: [0.93],
        rail: 'glass',
        slab: '#a79e8c',
        bands: [
          [2.74, 0.15, 'render:#b9b19f'],
          [5.5, 0.15, 'render:#b9b19f'],
        ],
        sizes: { F: [1.82, 2.17, 2], w: [1.45, 1.59, 2] },
        canopy: 'none',
        door: '#5b5549',
      },
    ],
  ],
} satisfies StreetStudy
