import type { StreetStudy } from '../streetStudies'

// Lady Jane Court. The 2011 site plan shows the northern drive and garage
// range. Keep the seven staggered south bays open to the communal lawn.
// The long timber balcony at no. 5 is described as 26 ft. The ground floor
// has sliding lights. Use recessed upper openings and brown rails.
// https://democracy.cambridge.gov.uk/documents/s12096/4AppendixCTechnicalAppendixPart5Sites877908Additional2Maps.pdf#page=13
// https://www.radcliffeandrust.co.uk/property/flat-purpose-built-5-lady-jane-court-cambridge-2/
// https://www.rightmove.co.uk/properties/173329502
// EA eaves and ridge ranges. Palette, individual balcony widths, stair
// positions, the number of garage doors and pitches are estimates.
const villa = 'gault:#bca780'
const metal = 'zinc:#53575b'
export default {
  blocks: [
    [
      'w177325027',
      'councilFlats',
      {
        front: 0,
        floors: 3,
        eaves: 7.94,
        ridge: 9.61,
        roof: 'gable',
        ridges: 'along',
        bars: [
          { at: [-0.45, 10.46, -0.33, 16.55] },
          { at: [9.71, 21.52, -3.91, 12.45], ridge: 9.58 },
          { at: [19.37, 29.82, -5.41, 10.91], ridge: 9.61 },
          { at: [29.11, 40.13, -7.03, 9.52], ridge: 9.58 },
          { at: [37.34, 48.74, -8.22, 7.86], ridge: 9.61 },
          { at: [47.93, 57.86, -9.71, 6.52], ridge: 9.56 },
          { at: [56.62, 67.27, -8.1, 8.01], ridge: 9.59 },
        ],
        wall: 'brick:#b47e59',
        cover: 'concrete:#625b53',
        glazing: 'plain',
        frame: '#efecde',
        door: '#5c4636',
        slab: '#d5cfc0',
        rail: '#765137',
        panel: 'brick:#ac7955',
        canopy: 'slab',
        gutter: '#574736',
        trim: '#e3dcc9',
        bands: [
          [2.59, 0.119, 'brick:#986347'],
          [5.21, 0.119, 'brick:#986347'],
        ],
        sizes: {
          R: [7.96, 2.26, 3],
          F: [6.28, 2.12, 5],
          g: [1.98, 2.38, 2],
          W: [2.29, 1.33, 3],
          D: [1.95, 2.29, 2],
        },
        usual: ['.'],
        walls: {
          0: ['R', 'F'],
          2: ['R', 'F'],
          4: ['R', 'F'],
          6: ['R', 'F'],
          8: ['R', 'F'],
          10: ['R', 'F'],
          12: ['R', 'F'],
          13: ['.wWw.'],
          14: ['WwwW'],
          16: ['WgW', 'WDW'],
          18: ['WwswW'],
          20: ['WgW', 'WDW'],
          22: ['WwWw'],
          24: ['WgW', 'WDW'],
          26: ['WwwW'],
          27: ['.wWw.'],
        },
        // Follow the tapered kerb opposite the garages. The paths reach
        // 10–17 cm beneath the flags, clear of the carriageway.
        paths: [
          [
            [14.88, 12.09],
            [14.88, 16.13],
          ],
          [
            [33.54, 9.17],
            [33.54, 15.23],
          ],
          [
            [52.72, 6.15],
            [52.72, 14.3],
          ],
        ],
      },
    ],
    [
      'w172294564',
      'store',
      {
        front: 0,
        eaves: 2.7,
        ridge: 2.7,
        roof: 'flat',
        cover: 'felt:#726962',
        wall: 'brick:#ab7e59',
        garageDoor: '#cfccbf',
        parapet: 0.114,
        walls: { 0: ['GGGGGGGGGGGGGGG'] },
        sizes: { G: [2.51, 2.1, 0] },
      },
    ],
    // Hills Road, immediately west of the Lady Jane Court access.
    // One school in two outlines. Old gault house with high outer gables
    // and dormers, lower entrance on the south, six east-west parallel
    // ridge lines over classrooms. The extension wraps round the rear.
    // 9 May 2013 report, §§1.2, 2.2 and 8.14, and June 2015 photograph:
    // https://democracy.cambridge.gov.uk/documents/s19313/13-0409-FUL%20Report.pdf#page=2
    // https://www.cambridge2000.com/cambridge2000/html/2015/P61119167.html
    // https://owarchitects.com/project/ef-language-school/
    // See blocks/w172294557 for entry and the villa's gable dressings.
    [
      'w172294557',
      'store',
      {
        front: 9,
        floors: 2,
        eaves: 8.23,
        ridge: 12.26,
        roof: 'gable',
        cover: 'slate:#555e65',
        wall: villa,
        bars: [
          { at: [-4.57, 21.69, 6.01, 14.51], ridges: 'along', ridge: 11.71 },
          { at: [-0.1, 6.84, -0.11, 12.94], ridges: 'across', ridge: 11.81 },
          { at: [6.62, 14.89, -0.11, 10.11], ridges: 'along', ridge: 11.42 },
          { at: [14.665, 22.355, -0.11, 10.59], ridges: 'across', ridge: 12.26 },
          { at: [20.57, 24.52, 5.01, 10.54], roof: 'hip', ridge: 9.84 },
        ],
        glazing: 'bars',
        frame: '#e4e2d5',
        head: 3.11,
        trim: '#dfd8c6',
        gutter: '#424442',
        lintel: 'brick:#9d634d',
        sill: '#d8ccb1',
        bands: [
          [0.54, 0.159, 'brick:#955943'],
          [3.63, 0.164, 'brick:#a96949'],
        ],
        sizes: { w: [1.37, 1.97, 2], W: [2.38, 2.06, 3], n: [1.23, 1.48, 2] },
        dormers: [4.85, 1.36, 1.39],
        dormerWall: 'zinc:#646668',
        stacks: [
          [5.31, 5.13, 5],
          [16.09, 6.2, 4],
        ],
        walls: {
          0: ['ww'],
          1: ['n'],
          2: ['..'],
          3: ['.'],
          4: ['.'],
          5: ['wwWwwwWww'],
          6: ['wwW'],
          7: ['ww'],
          8: ['wWw'],
          9: ['.n.....n.', 'wWwww.wWw', 'wWwwWwwWw'],
        },
        widths: { 9: [2.05, 2.64, 2.05, 2.55, 2.68, 2.69, 2.25, 2.82, 2.35] },
      },
    ],
    [
      'w1568298814',
      'store',
      {
        front: 7,
        floors: 2,
        eaves: 6.98,
        ridge: 8.88,
        roof: 'zigzag',
        gables: 6,
        cover: metal,
        overhang: 0.097,
        wall: 'gault:#b49e77',
        upper: metal,
        trim: '#41474c',
        gutter: '#3e4143',
        frame: '#414646',
        glazing: 'plain',
        head: 2.93,
        door: '#435257',
        canopy: 'none',
        solar: 12,
        sizes: { W: [3.13, 2.11, 3], w: [1.66, 1.89, 2], D: [2.444, 2.616, 2], F: [2.816, 2.468, 3] },
        walls: {
          0: ['WwWWw', 'wFFww'],
          1: ['WWWWWW', 'wWwWwW'],
          2: ['W', 'w'],
          3: ['..'],
          4: ['.'],
          5: ['.'],
          6: ['.'],
          7: ['XWW', 'DFF'],
        },
        paths: [
          [
            [2.294, 0],
            [2.294, -21.04],
          ],
        ],
      },
    ],
  ],
} satisfies StreetStudy
