import type { StreetStudy } from '../streetStudies'

// Midsummer Meadows, the two private blocks either side of the parking spur.
// OSM 16 Dec 2026 supplies the angled stair fronts, storeys at Midsummer
// Court and the steps in the outline of Woodvale. EA 1 m ranges give a flat
// 11.1 m at the Court and 8–9.2 m at the Lodge.
// Cambridge 2000, 12 Jun 2000 and 22 Apr 2006 respectively
// https://www.cambridge2000.com/cambridge2000/html/0006/P6121265.html
// https://www.cambridge2000.com/cambridge2000/html/2006/P42217456.html
// The estate describes the reclaimed stock brick, three glazed staircases,
// panoramic windows, balconies and the Queen Anne treatment of the Lodge
// https://midsummerlets.co.uk/midsummer_court/
// https://midsummerlets.co.uk/woodvale_lodge/ (consulted 26 Dec 2026).
// Window counts, finishes, the Lodge roof divisions, thresholds, beds and
// footpaths are estimates. The raised floor of the Lodge is suggested by
// its plinth. Keep both entrances level with the walk.

const stone = 'render:#e5dcc5'
const slate = 'slate:#596068'

export default {
  blocks: [
    [
      'w170216431',
      'cityFlats',
      {
        // Half court open south and west. Wrap the three glazed stairs
        // around the splays in the survey outline.
        front: 20,
        floors: 4,
        roof: 'flat',
        eaves: 10.84,
        ridge: 10.84,
        parapet: 0.26,
        overhang: 0.08,
        cover: 'felt:#62615e',
        wall: 'gault:#b79870',
        trim: '#786d60',
        bands: [
          [0.28, 0.34, 'brick:#835640'],
          [10.55, 0.15, 'brick:#976244'],
        ],
        gutter: '#4e4942',
        frame: '#dddcd0',
        sill: '#d3c9b5',
        glazing: 'plain',
        door: '#465046',
        rail: '#374443',
        balcony: [1.14],
        slab: '#cfc7b8',
        canopy: 'none',
        usual: ['.'],
        // Each cluster of g's wraps a mapped return of the stair. Use
        // the wider splay for the third entrance on the west wing.
        walls: {
          0: ['g'],
          1: ['g', 'D'],
          2: ['g'],
          3: ['Ww'],
          4: ['g', 'D'],
          5: ['wW'],
          6: ['g'],
          7: ['g'],
          8: ['g', 'D'],
          9: ['WwW'],
          10: ['WnB', 'WnW'],
          12: ['WwW'],
          13: ['WwwWnW'],
          15: ['WnWwwW'],
          16: ['WwWnwW'],
          18: ['WwnWwW'],
          19: ['WwBnWw', 'WwWnwW'],
          20: ['WW'],
        },
        widths: {
          9: [1.1, 0.8, 1.1],
          10: [1.2, 0.64, 1.2],
          13: [1.2, 1, 1, 1.2, 0.68, 1.2],
          15: [1.2, 0.72, 1.2, 1, 1, 1.2],
          16: [1.2, 1, 1.2, 0.7, 1, 1.2],
          18: [1.2, 1, 0.7, 1.2, 1, 1.2],
          19: [1.2, 1, 1.2, 0.7, 1.2, 1],
        },
        sizes: { g: [2.38, 2.2, 2], W: [2.23, 1.53, 3], w: [1.32, 1.5, 2], n: [0.78, 1.5, 1] },
        mitrePaths: true,
        paths: [
          [
            [7.21, -1.18],
            [7.21, -4.9],
            [-8.0, -4.9],
          ],
          [
            [14.57, -1.02],
            [11.86, -4.9],
            [7.21, -4.9],
          ],
          [
            [14.98, -9.49],
            [12, -10.3],
            [7.21, -10.3],
            [7.21, -4.9],
          ],
        ],
        fences: [
          ['beds', [0.7, -1.45], [4.7, -1.45], 0.63],
          ['hedge', [0.7, -2.05], [4.7, -2.05], 0.85],
          ['beds', [9.2, -1.5], [12.08, -1.5], 0.58],
          ['beds', [14.06, -3.97], [14.06, -6.52], 0.61],
          ['hedge', [14, -11.58], [14, -15.5], 0.78],
          ['beds', [10.46, -8.98], [8.47, -8.98], 0.58],
          ['hedge', [-1.65, 2.3], [-1.65, 10.95], 0.94],
        ],
      },
    ],
    [
      'w170216482',
      'gardenCourt',
      {
        front: 19,
        floors: 3,
        eaves: 8.0,
        ridge: 9.2,
        roof: 'hip',
        cover: slate,
        overhang: 0.23,
        // Broad shallow hipped tops above the two stepped garden wings,
        // with separate small hips on the projections on the west face.
        bars: [
          { at: [-7, 8, 0.87, 18.78], crown: 3.15 },
          { at: [-0.04, 10.15, -0.04, 9.08], ridge: 9.16, crown: 3.1 },
          { at: [-15, -3, 11.62, 23.72], ridge: 9.19, crown: 3.1 },
          { at: [-9.46, 0, 6.11, 18.74], ridge: 9.07, crown: 2.95 },
          { edge: 22, deep: 4.7, ridge: 8.84, more: [0.04, 0.04] },
          { edge: 4, deep: 4.5, ridge: 8.72, more: [0.06, 0.06] },
        ],
        wall: 'brick:#a15e4a',
        bands: [
          [0.23, 0.42, 'brick:#744536'],
          [0.52, 0.13, stone],
          [2.79, 0.12, stone],
          [7.72, 0.18, stone],
        ],
        lintel: stone,
        trim: '#e7e2d6',
        gutter: '#514e48',
        sill: '#ede6d5',
        frame: '#efece2',
        glazing: 'bars',
        head: 2.31,
        door: '#31463f',
        canopy: 'hood',
        rail: '#353733',
        slab: '#ded6c0',
        usual: ['.'],
        walls: {
          1: ['w'],
          2: ['wJ', 'ww'],
          4: ['W'],
          7: ['wJwJw', 'wFwFw'],
          8: ['ww'],
          9: ['wWwWw'],
          10: ['ww'],
          12: ['wnw'],
          13: ['ww'],
          14: ['nw'],
          15: ['n'],
          16: ['ww'],
          17: ['www'],
          19: ['wwwww', 'wwDww'],
          20: ['nw'],
          22: ['ww'],
        },
        widths: { 19: [1, 1, 1.28, 1, 1] },
        sizes: { w: [1.08, 1.54, 2], W: [1.52, 1.56, 3], J: [1.32, 1.88, 2], n: [0.67, 1.35, 1] },
        mitrePaths: true,
        paths: [
          [
            [5.02, -0.04],
            [5.02, -3.88],
            // Return square to the west edge of the parking spur.
            [1.08, -3.88],
            [-3.08, -5.85],
            [-4.82, -5.81],
          ],
        ],
        fences: [
          ['hedge', [-5.81, -0.69], [0.44, -0.69], 0.83],
          ['beds', [0.64, -1.16], [3.62, -1.16], 0.66],
          ['beds', [6.42, -1.16], [9.7, -1.16], 0.66],
          ['beds', [12.26, 3.9], [12.26, 7.28], 0.68],
          ['hedge', [10.9, 10.14], [10.9, 16.95], 0.88],
          ['beds', [5.76, 20.2], [-1.65, 20.2], 0.7],
          ['beds', [-3.8, 25.05], [-12.89, 25.05], 0.63],
        ],
      },
    ],
  ],
} satisfies StreetStudy
