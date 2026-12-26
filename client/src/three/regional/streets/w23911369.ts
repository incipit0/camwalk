import type { StreetStudy } from '../streetStudies'

// Blinco Grove opposite the end of Baldock Way. The two street gates
// face the recessed entrance and the eastern classrooms. The 2016 view
// shows a low hipped office and high pitched roofs behind. The activity
// hall in the north-east corner opened in 2018. See blocks/w172265143 and places/morleyGarden.
// https://www.geograph.org.uk/photo/4928481
// https://www.geograph.org.uk/photo/6033377
// https://www.morley.cambs.sch.uk/our-school/building-redevelopment/
// https://www.bowerfuller.co.uk/project/morley-memorial-school-cambridge/
// Roof splits, masonry, window rhythm, paving and fence lengths estimated
// from the stepped outline and EA ranges. Keep the school drive clear.
const brick = 'gault:#bcaa7e'
const green = '#315543'
export default {
  blocks: [
    [
      'w172265143',
      'store',
      {
        front: 6,
        eaves: 3.7,
        ridge: 7.2,
        roof: 'gable',
        cover: 'slate:#535962',
        overhang: 0.27,
        bars: [
          // Three teaching ranges around the older courtyard.
          { at: [-12.2, -2.04, 8.65, 39.46], ridges: 'across', ridge: 6.91 },
          { at: [-3.68, 7.91, 8.65, 47.73], ridges: 'across', ridge: 7.21 },
          { at: [6.82, 42.11, 11.02, 23.59], ridges: 'along', ridge: 7.18 },
          // Shorter hips and gables towards the front.
          { at: [-0.32, 25.04, -0.21, 11.91], roof: 'hip', ridge: 6.12 },
          { at: [24.54, 32.9, -5.91, 11.89], ridges: 'across', ridge: 6.79 },
          { at: [32.84, 40.92, -5.91, 11.89], ridges: 'across', ridge: 6.79 },
          { at: [40.37, 58.83, -4.12, 11.96], roof: 'hip', ridge: 6.52 },
          { at: [58.36, 65.86, -5.65, 11.96], ridges: 'across', ridge: 6.58 },
          // Clad rear extension and the hall.
          {
            at: [39.45, 66.61, 10.15, 31.79],
            eaves: 4.05,
            ridge: 4.05,
            roof: 'flat',
            cover: 'felt:#7e8481',
            parapet: 0.21,
          },
          { at: [39.45, 65.83, 31.16, 39.83], eaves: 4.35, ridge: 5.08, roof: 'mono', cover: 'zinc:#878d8d' },
        ],
        wall: brick,
        bands: [
          [0.39, 0.19, 'brick:#93634c'],
          [3.49, 0.15, 'brick:#a16349'],
        ],
        frame: '#eae9df',
        trim: '#d6d4c9',
        gutter: '#383d3f',
        lintel: 'brick:#9a6348',
        sill: '#ded7c5',
        glazing: 'bars',
        head: 3.1,
        door: green,
        canopy: 'none',
        sizes: { w: [1.56, 2.04, 2], W: [2.35, 2.29, 3], n: [0.79, 1.96, 1], D: [1.98, 2.53, 2] },
        walls: {
          0: ['n'],
          2: ['wdw'],
          4: ['n'],
          5: ['wwww'],
          6: ['wWWnDnWWw'],
          7: ['wn'],
          8: ['WWwwWW'],
          10: ['WWwdwWW'],
          12: ['WDW'],
          13: ['ww'],
          15: ['n'],
          17: ['wWWW'],
          19: ['WWW'],
          21: ['FWdW'],
          23: ['WWW'],
          24: ['WWWWdWWWW'],
          25: ['FWWdWF'],
          26: ['WWwwWdwWwWW'],
          27: ['wWWwWWdwW'],
          28: ['wWWw'],
          29: ['www'],
          30: ['wWw'],
          31: ['WWWwWWwWWW'],
        },
        finishes: { a: 'board:#c4c8c5', y: 'board:#dbb74a' },
        clad: { 19: ['aya'], 21: ['aaya'], 23: ['aaa'], 24: ['ayaayaaay'], 25: ['ayaaay'] },
        fences: [
          ['rail', [-3.24, -10.68], [10.86, -10.68], 1.38, green],
          ['rail', [13.94, -10.68], [60.91, -10.68], 1.38, green],
          ['rail', [63.41, -10.68], [66.5, -10.68], 1.38, green],
          ['rail', [66.5, -10.68], [66.5, 0.74], 1.38, green],
        ],
        paths: [
          [
            [12.38, 0],
            [12.38, -12.34],
          ],
          [
            [62.1, -5.45],
            [62.1, -12.3],
          ],
        ],
      },
    ],
  ],
  homes: [
    // Backland L-plan house above the west wing. Hartington Grove is
    // reached through a gap. Its garden ends before the terrace behind it.
    {
      type: 'bungalow',
      road: 'w23911368',
      edge: 4,
      depth: 17.42,
      eaves: 3.3,
      ridge: 6.3,
      roof: 'gable',
      ridges: 'across',
      side: [3.06, 5.91, 'cross'],
      wall: 'gault:#baa580',
      cover: 'plain:#735141',
      porch: 'hood',
      plot: 3.65,
      drive: 'none',
      garden: 'open',
      lower: [[0.64, 2.21, 3]],
      gableWindows: [[0.5, 1.31, 2]],
      homes: [['w172265145', 'L', { paint: '#2a4b45' }]],
    },
  ],
} satisfies StreetStudy
