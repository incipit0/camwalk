import type { StreetStudy } from '../streetStudies'

// St Luke's Street between Searle Street and Victoria Road, the corners of Stretten
// Avenue beyond it, and Peter Maitland Court at the corner of Garden Walk.
//
// The conservation area appraisal of June 2012, pages 21, 25 and 48:
//   The terrace on St Luke's Street and the two houses beside it stand where St Luke's
//   Girls School was, and are of the late twentieth century.
//   Peter Maitland Court: red brick, three storeys, 1989.
//   The printer's works replaced the former Industrial School.
//   The rest of the Infant School of 1874 north of the church: gault brick, slates, a
//   tall stack, a dormer and a gable to the east.
// https://www.greatercambridgeplanning.org/media/1616/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
//
// Seen, all at https://www.geograph.org.uk/photo/ :
// 5116244 (April 2016) and 6663710 (September 2019): the shop at the corner with its red
//   courses, white sashes, black pipes and the blind wall of patched brick behind it, and
//   the terrace opposite with white glazed porches. Its brown boards show in
//   https://commons.wikimedia.org/wiki/File:St_Luke_Church_Cambridge.JPG .
// 5116258 (April 2016) and 6663708 (September 2019): the printer's works, brown gault under
//   a long roof of brown tiles, white casements, a white shopfront and a low part beside it.
// 5116177 (April 2016), 6663716 (September 2019) and 8438876 (October 2026): Peter Maitland
//   Court, two storeys of red brick to the road under a flat roof, a higher part with a
//   brown roof behind, dark frames and bays, a rail along the flat roof.
// 5121613 (April 2016): the school from the car park, with white casements.
//
// Measured: eaves, ridges, flat parts and the plan of the roofs, from the Environment
// Agency 1 m height survey flown on 11 December 2019.
//
// Estimates: windows of Victoria Road Stores to the main road, all backs, and the walls of
// Peter Maitland Court to its yard. Signs are left blank, as no photograph is recent enough.
const stretten = 'w4076011'
const gault = 'gault:#a3916d',
  stone = 'render:#e6e1d5',
  red = 'brick:#99614a',
  brown = 'plain:#5d4a40'
const white = '#eeece4',
  dark = '#33383c'

export default {
  homes: [
    // House north of the printer's works, side on to it, with a tall bay to each side of the door.
    {
      type: 'tallBayRow',
      road: stretten,
      edge: 1,
      eaves: 5,
      ridge: 7,
      wall: 'gault:#b9a676',
      lintel: stone,
      heads: [2.35, 4.75],
      tall: [1.5, 1.35],
      bay: { twin: true, at: 0.2, wide: 2.1, out: 0.7 },
      upperWindows: [[0.5, 0.75, 1]],
      stack: 'both',
      outrigger: false,
      garden: 'fence',
      homes: [['w166961546', 'C', { paint: '#39513f' }]],
    },
    // What is left of the Infant School of 1874.
    {
      type: 'cottage',
      thrift: true,
      road: stretten,
      edge: 4,
      eaves: 4.2,
      ridge: 7,
      depth: 6.8,
      floors: 1,
      wall: 'gault:#b9a676',
      cover: 'slate:#66686c',
      glazing: 'bars',
      heads: [2.6, 4],
      lower: [
        [0.4, 1.5, 3],
        [0.82, 1.1, 2],
      ],
      upperWindows: [],
      dormers: [{ at: 0.62, wide: 1.5, lights: 2, high: 1.1, roof: 'gable' }],
      stack: 'far',
      stackHigh: 1.7,
      side: 3,
      rear: [4.3, 6.9, 'gable'],
      outrigger: false,
      garden: 'fence',
      homes: [['w166961536', 'L', { paint: '#39513f' }]],
    },
  ],
  blocks: [
    // The church and the workshop have models of their own. Their rows only keep the gate of
    // the churchyard and the narrow passage beside the workshop open for routes.
    [
      'w136651688',
      'store',
      {
        front: 1,
        eaves: 9.6,
        ridge: 9.6,
        paths: [
          [
            [23.2, -10.7],
            [23.4, -0.6],
          ],
        ],
      },
    ],
    [
      'w136651680',
      'store',
      {
        front: 1,
        eaves: 5.4,
        ridge: 5.4,
        paths: [
          [
            [9.5, -2.1],
            [9.5, 20],
            [9.3, 37.8],
          ],
        ],
      },
    ],
    // Six houses which step back one behind the other.
    [
      'w144223698',
      'councilFlats',
      {
        front: 22,
        floors: 2,
        eaves: 5.4,
        ridge: 6.3,
        wall: 'gault:#b3a17c',
        cover: brown,
        crest: '#4d3f37',
        bars: [
          { edge: 12, deep: 7.4 },
          { edge: 14, deep: 7.2, more: [0.6, 0] },
          { edge: 16, deep: 7.6, more: [0.5, 0] },
          { edge: 18, deep: 9 },
          { edge: 20, deep: 9.6, more: [0, 1.1] },
          { edge: 22, deep: 9.8 },
        ],
        walls: {
          12: ['Ww', 'Wd'],
          14: ['Ww', 'Wd'],
          16: ['Ww', 'Wd'],
          18: ['Ww', 'Wd'],
          20: ['Ww', 'Wd'],
          22: ['Ww', 'Wd'],
          0: ['Ww', 'WF'],
          2: ['Ww', 'WF'],
          4: ['Ww', 'WF'],
          6: ['Ww', 'WF'],
          8: ['Ww', 'WF'],
          10: ['Ww', 'WF'],
        },
        clad: Object.fromEntries([12, 14, 16, 18, 20, 22, 0, 2, 4, 6, 8, 10].map((edge) => [edge, ['a', '.']])),
        finishes: { a: 'board:#7d685a' },
        usual: ['.'],
        sizes: { W: [1.7, 1.25, 2], w: [0.95, 1.1, 1], F: [1.5, 2.05, 2] },
        door: '#e4e2da',
        frame: white,
        canopy: 'none',
      },
    ],
    // Shop at the corner of Victoria Road. The rear part is a blind wall with a flat roof.
    [
      'w136626214',
      'councilFlats',
      {
        front: 1,
        floors: 2,
        eaves: 7,
        ridge: 9.1,
        wall: gault,
        cover: 'slate:#66686c',
        crest: '#5e5f62',
        gutter: '#26282a',
        bars: [
          { at: [2.8, 12.9, 0, 9], roof: 'hip', gableEnd: 'right' },
          { edge: 0, deep: 6.2, roof: 'hip', more: [-11.5, -2.2] },
          { at: [-20, 20, 9, 40], roof: 'flat', eaves: 6.5, ridge: 6.5, parapet: 0.2 },
        ],
        bands: [
          [3.25, 0.22, 'brick:#8f5d4b'],
          [6.1, 0.22, 'brick:#8f5d4b'],
        ],
        lintel: gault,
        sill: '#ddd8ca',
        frame: white,
        walls: {
          0: ['......www', '.........'],
          1: ['wWWw', 'XXXd'],
          3: ['w.w', '...'],
          4: ['w', 'G'],
        },
        widths: { 1: [1, 1, 1, 0.5] },
        sizes: { w: [0.95, 1.6, 1], W: [1.5, 1.6, 2] },
        usual: ['.'],
        canopy: 'none',
        door: '#2f4a3c',
        garageDoor: '#6d7a80',
      },
    ],
    // Printer's works. One range to each street and a lower roof over the workshop in the corner.
    [
      'w136651687',
      'councilFlats',
      {
        front: 1,
        floors: 2,
        eaves: 6,
        ridge: 9.1,
        wall: gault,
        cover: brown,
        crest: '#5b4336',
        gutter: '#26282a',
        bars: [
          { edge: 1, deep: 8.2, roof: 'gable', ridge: 8.6 },
          { edge: 6, deep: 9, roof: 'hip', more: [0, 3] },
          { at: [-6, 30, 7, 17], roof: 'flat', eaves: 6, ridge: 6 },
        ],
        frame: white,
        sill: '#ddd8ca',
        walls: {
          0: ['w', 'X'],
          1: ['.W.W.W.w', 'XXXXXX.d'],
          2: ['w', '.'],
          4: ['ww', '.G'],
          5: ['w.w.w.', 'w.w.w.'],
          6: ['W.W.W', 'XX.XX'],
        },
        sizes: { W: [2.1, 1.35, 3], w: [1, 1.3, 2] },
        usual: ['.'],
        canopy: 'none',
        door: '#e4e2da',
      },
    ],
    [
      'w176504606',
      'councilFlats',
      {
        front: 17,
        floors: 3,
        eaves: 8.3,
        ridge: 9.9,
        wall: red,
        cover: brown,
        crest: '#4d3f37',
        gutter: '#26282a',
        trim: dark,
        frame: dark,
        overhang: 0.6,
        bars: [
          // Two storeys under a flat roof before the pitched one, which rises behind a rail.
          { at: [-1, 31.2, -1, 4.6], roof: 'flat', eaves: 5.8, ridge: 5.8, parapet: 0.35 },
          { at: [6, 33, 4.4, 12.9], roof: 'gable', eaves: 6.2, ridge: 9.8 },
          { at: [30.9, 45, 0, 15.8], roof: 'hip', eaves: 8.4, ridge: 11.2 },
          { at: [0, 9.5, 4.6, 36.4], roof: 'hip', eaves: 8.4, ridge: 9.9 },
          { at: [0, 22.8, 27.2, 36.4], roof: 'hip', eaves: 8.4, ridge: 9.9 },
          { at: [31.1, 45, 12, 36.2], roof: 'hip', eaves: 8.4, ridge: 9.9 },
          { at: [25.3, 31.3, 33, 36.2], roof: 'flat', eaves: 2.8, ridge: 2.8 },
          { at: [9, 20, 18, 27.4], roof: 'flat', eaves: 3.1, ridge: 3.1 },
        ],
        lintel: red,
        sill: '#d8d2c4',
        walls: {
          17: ['wWw.wWw.wWw.wWCw', 'wWw.wWw.wWw.wWCw', 'wWw.wDw.wWw.wWCw'],
          0: ['C', 'C', 'D'],
          1: ['wCwwCwwCww', 'wCwwCwwCww', 'wCwwCwwCww'],
        },
        sizes: { W: [1.9, 1.35, 3], w: [0.8, 1.35, 1] },
        bay: [2.4, 0.5],
        usual: ['wW'],
        pitch: 2.9,
        canopy: 'slab',
        slab: '#d8d2c4',
        door: dark,
      },
    ],
  ],
} satisfies StreetStudy
