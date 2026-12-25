import type { StreetStudy } from '../streetStudies'

// Huntingdon Road from the junction with Histon Road to Priory Street, the north
// side, and the old house at the top of Castle Street.
//
// "Cambridge Suburbs and Approaches: Huntingdon Road", March 2009, pages 20 to 22,
// and the Castle and Victoria Road Conservation Area Appraisal, June 2012, page 28:
//   Nos 2 to 6: four storeys with the basement, steps, and canted bays of two and
//     a half storeys. Cars stand in the front gardens.
//   Nos 8 and 8A: a pair of the 19th century, one in patterned brick with a modern
//     extension at its side, the other painted, with a full-height bay.
//   Nos 32 to 38: two storeys, painted brick, slate, ground-floor bays.
//   Nos 40 to 66: late 19th century, mostly gault brick and some of it painted,
//     several bays, and steep roofs with dormers over some of the houses.
//   No. 102 Castle Street: two storeys of gault brick under a hipped slate roof
//     with a stack at each end, from page 18 of the appraisal.
// https://www.greatercambridgeplanning.org/media/td5ddzww/suburbs-and-approaches-huntingdon-road.pdf
// https://www.greatercambridgeplanning.org/media/4eqbltno/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
//
// Luther Hall, the college house at No. 28: Wikimedia Commons, view of its side
// from the garden of Westfield House, and Waymarking WMAP2X of 30 January 2011.
// Yellow brick, red courses, dark windows, a gable on the side to the garden.
// https://commons.wikimedia.org/wiki/File:Westfield_House_-_Valparaiso_University_study_center_-_Evangelical_Lutheran_Church_in_England.JPG
//
// Measured: eaves, ridges and the rear wings of Nos 40 to 66, Environment Agency
// 1 m height survey of 11 December 2019 and the mapped outlines. No photograph of
// the terraces was found. Which house has a bay, a dormer or paint, all doors and
// every back are estimates.
const cream = 'painted:#e4ded0',
  white = 'painted:#eceae4',
  grey = 'gault:#a59572',
  red = 'brick:#94604c',
  slate = 'slate:#66686c'
const doors = ['#33413c', '#7a2f2b', '#2b3d57', '#26282a'] as const
const wing = (two: number) =>
  [
    [two, [4.9, 6.4, 'shed']],
    [12, 2.6],
  ] as [number, number | [number, number, 'shed']][]
/** Steep roof with a dormer over the front. */
const steep = { ridge: 10.3, dormers: [{ wide: 1.5, lights: 2, roof: 'gable' as const, up: 0.7 }] }

export default {
  homes: [
    // Nos 66 to 40, from Priory Street down to Benson Street.
    {
      type: 'stoneBayRow',
      edge: 39,
      eaves: 5.9,
      ridge: 8.5,
      depth: 7.4,
      wall: grey,
      stackWall: grey,
      gardenWall: grey,
      footway: 11.75,
      homes: [
        [
          'w158289742',
          'RLRLRLRLRLRLRL',
          {
            at: [5.7, 11.4, 17.1, 22.8, 28.5, 34.2, 39.9, 45.6, 51.2, 56.8, 62.4, 68, 73.6],
            rear: wing(3),
            each: {
              0: { paint: doors[0], porch: 'round' },
              1: { paint: doors[1] },
              2: { paint: doors[2], coat: cream },
              3: { paint: doors[3] },
              4: { ...steep, paint: doors[0] },
              5: { ...steep, paint: doors[2] },
              6: { ...steep, paint: doors[1] },
              7: { ...steep, paint: doors[3], coat: white },
              8: { bay: false, porch: 'none', lower: [[0.68, 1.05, 1]], paint: doors[2] },
              9: { bay: false, porch: 'none', lower: [[0.68, 1.05, 1]], paint: doors[1], coat: cream },
              10: { bay: false, porch: 'none', lower: [[0.68, 1.05, 1]], paint: doors[0] },
              11: { bay: false, porch: 'none', lower: [[0.68, 1.05, 1]], paint: doors[3], loft: ['light'] },
              12: { paint: doors[1] },
              13: { paint: doors[2], coat: white, walls: { right: { upper: [[0.6, 0.85, 1]] } } },
            },
          },
        ],
      ],
    },
    // Nos 38 to 32, with wings of different depth behind them.
    {
      type: 'redBayRow',
      edge: 7,
      eaves: 5.6,
      ridge: 8,
      depth: 7.6,
      wall: grey,
      stackWall: grey,
      gardenWall: grey,
      footway: 12.25,
      homes: [
        [
          'w158290758',
          'RLR',
          {
            at: [5, 10.2],
            rear: [
              [6.6, [4.9, 6.5, 'shed']],
              [6, 3],
            ],
            each: {
              0: { coat: cream, paint: doors[0], walls: { left: { upper: [[0.4, 0.85, 1]] } } },
              1: { coat: white, paint: doors[1] },
              2: { coat: 'painted:#c5cbc3', paint: doors[2] },
            },
          },
        ],
      ],
    },
    // Nos 8 and 8A.
    {
      type: 'tallTownRow',
      edge: 3,
      eaves: 8.7,
      ridge: 11.1,
      depth: 9.7,
      wall: grey,
      stackWall: grey,
      gardenWall: grey,
      raise: 0.7,
      cellar: [[0.68, 0.9]],
      heads: [3.05, 5.75],
      outrigger: false,
      footway: 10.6,
      garden: 'wall',
      homes: [
        [
          'w158290933',
          'RL',
          {
            at: [8.6],
            each: {
              0: {
                paint: doors[0],
                band: red,
                bandAt: [3.4, 6.2],
                lintel: red,
                arch: 'segment',
                dentil: red,
                lower: [
                  [0.52, 1, 1],
                  [0.84, 1, 1],
                ],
                upperWindows: [
                  [0.17, 0.78, 1],
                  [0.52, 0.98, 1],
                  [0.84, 0.98, 1],
                ],
              },
              1: {
                coat: cream,
                paint: doors[2],
                cellar: [],
                lower: [],
                bay: {
                  shape: 'canted',
                  storeys: 2,
                  wide: 2.6,
                  out: 0.75,
                  top: 'parapet',
                  lights: 1,
                  paint: '#e6e2d6',
                  at: 0.68,
                },
                upperWindows: [[0.16, 0.78, 1]],
              },
            },
          },
        ],
      ],
    },
    // Nos 6 to 2.
    {
      type: 'tallTownRow',
      edge: 3,
      eaves: 11.4,
      ridge: 14.2,
      depth: 11,
      wall: grey,
      stackWall: grey,
      gardenWall: grey,
      raise: 1.25,
      heads: [4, 7.3],
      tall: [2.05, 1.85],
      lower: [],
      bay: {
        shape: 'canted',
        storeys: 2,
        wide: 2.9,
        out: 0.85,
        top: 'parapet',
        lights: 1,
        paint: '#e6e2d6',
        at: 0.68,
      },
      upperWindows: [[0.17, 0.85, 1]],
      stackHigh: 1.6,
      pots: 10,
      outrigger: false,
      footway: 10.6,
      garden: 'open',
      drive: 'full',
      homes: [
        [
          'w158291002',
          'LRL',
          { each: { 0: { paint: doors[3] }, 1: { paint: doors[0], coat: cream }, 2: { paint: doors[1] } } },
        ],
      ],
    },
    // No. 102 Castle Street.
    {
      type: 'flatFront',
      thrift: true,
      road: 'w141699657',
      edge: 7,
      eaves: 5.9,
      ridge: 7.6,
      depth: 7.4,
      roof: 'hip',
      wall: 'gault:#a59572',
      cover: slate,
      frame: '#45525a',
      arch: 'gauged',
      lintel: 'gault:#c0ac80',
      stack: 'both',
      pots: 4,
      outrigger: false,
      garden: 'paved',
      homes: [
        [
          'w141699674',
          'C',
          {
            lower: [
              [0.17, 1.1, 1],
              [0.83, 1.1, 1],
            ],
            upperWindows: [
              [0.17, 1.05, 1],
              [0.5, 1.05, 1],
              [0.83, 1.05, 1],
            ],
            paint: '#26282a',
          },
        ],
      ],
    },
  ],
  blocks: [
    [
      'w838601460',
      'courtFlats',
      {
        front: 3,
        eaves: 9.1,
        ridge: 12.4,
        ridges: 'across',
        wall: 'gault:#cdae78',
        cover: 'slate:#66686c',
        lintel: 'gault:#cdae78',
        bands: [
          [3, 0.24, 'brick:#97543f'],
          [6, 0.24, 'brick:#97543f'],
          [8.6, 0.15, 'brick:#97543f'],
        ],
        frame: '#2f3335',
        gutter: '#2b2d2f',
        gablePosts: false,
        sizes: { w: [0.85, 1.45, 1], W: [1.5, 1.45, 2] },
        gablets: [[2, 0.2, 5.2, 2.7]],
        walls: {
          3: ['w.w', 'W.W', 'W.W', 'WDW'],
          2: ['wW.w.w', 'wW.w.w', 'wWDw.w'],
          0: ['w.w.w', 'w.w.w', 'w.w.w'],
          1: ['w.w', 'w.w', 'w.w'],
        },
      },
    ],
    [
      'w838944465',
      'courtFlats',
      {
        front: 5,
        eaves: 7.9,
        ridge: 10.1,
        ridges: 'along',
        bars: [
          { at: [-0.1, 6.2, 0, 9.4] },
          { at: [2.5, 6.2, 9.2, 14.8], eaves: 5.4, ridge: 7, ridges: 'across' },
        ],
        wall: 'gault:#cdae78',
        cover: 'slate:#66686c',
        lintel: 'gault:#cdae78',
        bands: [
          [2.7, 0.24, 'brick:#97543f'],
          [5.3, 0.24, 'brick:#97543f'],
        ],
        frame: '#2f3335',
        gutter: '#2b2d2f',
        sizes: { w: [0.85, 1.35, 1], W: [1.5, 1.35, 2] },
        walls: { 5: ['W.w', 'W.w', 'W.D'] },
      },
    ],
    // Student housing of 2014 to 2016 at the corner of Histon Road. People live here,
    // so it has no search result. Planning report on 11/0876/FUL, 19 October 2011:
    // pale reconstituted stone with shop windows at street level, buff brick with
    // upright windows in groups on two floors, a slated fourth floor set back behind
    // the parapet and a curved corner. Recessed entrances on Histon Road.
    // https://democracy.cambridge.gov.uk/documents/s6319/110876FUL%20Service%20Station%20Histon%20Rd.pdf
    // https://www.cambridge2000.com/cambridge2000/html/2016/P6076897m.html
    // The number of windows, the colours and the back are estimates.
    [
      'w363147744',
      'studentRooms',
      {
        front: 8,
        floors: 3,
        eaves: 8.9,
        ground: 3.3,
        parapet: 0.45,
        wall: 'gault:#c8b288',
        base: 'render:#d8cdb6',
        trim: '#d8cdb6',
        frame: '#4a4f52',
        bands: [
          [3.2, 0.22, 'render:#d8cdb6'],
          [8.5, 0.18, 'render:#d8cdb6'],
        ],
        canopy: 'none',
        sizes: { w: [1.05, 1.75, 1], F: [1.05, 2.3, 1], P: [1.05, 1.75, 1] },
        finishes: { a: 'render:#d8cdb6' },
        walls: {
          8: ['.ww.ww.ww.ww.ww.ww.', '.ww.ww.ww.ww.ww.ww.', '.XX.XX.XX.XX.XX.FF.'],
          3: ['.ww.ww.ww.ww.ww.ww.ww.ww.ww.', '.ww.ww.ww.ww.ww.ww.ww.ww.ww.', '.XX.FF.FF.FF.D..FF.FF.FF.FF.'],
          0: ['F', 'F', 'X'],
          1: ['F', 'F', 'X'],
          2: ['F', 'F', 'X'],
          4: ['ww.ww.ww', 'ww.ww.ww', '..D..FF.'],
          5: ['w.w.w.w', 'w.w.w.w', 'w.w.w.w'],
          7: ['w.w.w', 'w.w.w', 'w.w.w'],
        },
        clad: {
          8: ['.aa.aa.aa.aa.aa.aa.', '.aa.aa.aa.aa.aa.aa.', '...................'],
          3: ['.aa.aa.aa.aa.aa.aa.aa.aa.aa.', '.aa.aa.aa.aa.aa.aa.aa.aa.aa.', '............................'],
        },
        top: {
          back: 0.95,
          high: 2.75,
          wall: 'tile:#565b61',
          usual: ['ww.'],
          keep: [0, 1, 2],
          overhang: 0.12,
        },
        plant: [[12, 14, 5, 3, 1.2]],
      },
    ],
  ],
} satisfies StreetStudy
