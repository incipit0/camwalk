import type { StreetStudy } from '../streetStudies'

// The buildings either side of the service yard at Chesterton Community
// College. Drama and cadet hall outlines from OSM, 16 Dec 2026. Both roofs
// are level in the EA regional 1 m survey. Frontage, brick colours, high
// lights, door spacing and studio panels are estimates. Neither building
// has a public approach here. Grounds are drawn in places/chestertonCollege.
export default {
  blocks: [
    [
      'w148825590',
      'store',
      {
        front: 2,
        eaves: 5.4,
        parapet: 0.16,
        wall: 'brick:#a16550',
        cover: 'felt:#676767',
        frame: '#415061',
        trim: '#494c50',
        door: '#2e475d',
        canopy: 'slab',
        slab: '#c5c1b7',
        glazing: 'top',
        piers: 0.14,
        head: 3.45,
        bands: [
          [0.38, 0.14, 'brick:#704a3b'],
          [4.64, 0.34, 'zinc:#888d8d'],
        ],
        sizes: { F: [2.6, 3.05, 4], s: [1.9, 0.74, 3] },
        walls: {
          0: ['.'],
          1: ['ss.'],
          2: ['.FDF.'],
          3: ['.sss..sss.'],
          4: ['Ls.s.'],
          5: ['..ss..'],
        },
        widths: { 2: [1.1, 1, 0.85, 1, 1.1] },
        clad: { 2: ['.aaa.'] },
        finishes: { a: 'zinc:#686f72' },
        paths: false,
      },
    ],
    [
      'w695858074',
      'store',
      {
        front: 0,
        eaves: 3.4,
        wall: 'brick:#917155',
        cover: 'felt:#65675e',
        trim: '#494f4a',
        frame: '#ccc9ba',
        door: '#465446',
        head: 2.5,
        bands: [
          [0.32, 0.2, 'brick:#70533f'],
          [3.13, 0.18, 'board:#525c56'],
        ],
        sizes: { s: [1.6, 0.65, 2], w: [1.4, 1.35, 2] },
        walls: { 0: ['wdw.'], 1: ['.ssss.'], 2: ['.L.'], 3: ['s.s.s.'] },
        paths: false,
      },
    ],
  ],
} satisfies StreetStudy
