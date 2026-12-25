import type { StreetStudy } from '../streetStudies'

// Gresham Place, and the buildings of the cricket ground's west side.
//
// Seen: geograph.org.uk 971649 (September 2008) and Cambridge 2000 P8112042 for number 1 Gresham Road,
// Owen Webb House, a listed house of about 1830; 2455480 and 5005614 for the flats at the corner of
// Gresham Place; 971657, 971668, 971687 (September 2008), 5328909, 6064321 (January 2019) and 6329354
// (November 2019) and Cambridge 2000 P4070560, P5160927 for Fenner's Lawn, about 1973 by Emberton
// Tardrew and Partners; 4360543 and 4433244 (2015) for the pavilion of the tennis club; 971674 and 6329354 for
// the garages.
// Read: planning report C/03/1035/FP (3 December 2003) on the conversion of number 1 with five houses
// and four flats behind it, and Historic England list entry 1126224.
// Measured: roofs, from the Environment Agency 1 m height survey flown on 11 December 2019.
//
// Estimates: the five houses. Their stepped plan and the slope of each roof are measured, the brick, the
// windows and the doors are not known. So are the backs, the number of garages and their colour.
const old = 'gault:#968a6c',
  buff = 'gault:#bda983',
  red = 'brick:#8a5244',
  slate = 'slate:#66686c',
  white = '#efeee8'
/** Stair tower of plain brick beside a glazed stair. */
const tower = (left: number) => ({
  type: 'store' as const,
  at: [left, left + 2.3, -1.3, 0] as [number, number, number, number],
  eaves: 8.9,
  wall: red as `brick:#${string}`,
  trim: '#6d3529' as const,
  parapet: 0.1,
  overhang: 0,
  street: ['.'],
})
const terrace = { roof: 'mono', eaves: 8.4, ridge: 12.5 } as const

export default {
  homes: [
    {
      type: 'flatFront',
      thrift: true,
      outrigger: false,
      road: 'w3987142',
      wall: old,
      cover: slate,
      crest: '#5e5f62',
      roof: 'hip',
      eaves: 6.6,
      ridge: 8.1,
      depth: 9.6,
      overhang: 0.45,
      trim: '#e4e0d2',
      gutter: '#e4e0d2',
      band: 'gault:#8a7e60',
      bandAt: [3.45],
      lintel: old,
      arch: 'gauged',
      glazing: 'bars',
      panes: [3, 2],
      frame: '#f2f0ea',
      heads: [2.7, 5.7],
      tall: [1.9, 1.6],
      stackWall: 'gault:#a2946f',
      stackHigh: 1.9,
      garden: 'open',
      plot: 4,
      homes: [
        [
          'w137147879',
          'L',
          {
            edge: 9,
            main: [0, 11.9],
            door: 7.4,
            porch: 'hood',
            paint: '#26282a',
            lower: [[0.16, 0.8, 1, 2.6, 1.2]],
            upperWindows: [[0.62, 1, 1]],
            side: { eaves: 4.2, ridge: 5.3, roof: 'gable' },
            rear: [
              [4, 6],
              [12, [5.9, 7.5, 'hip']],
            ],
            walls: {
              left: {
                lower: [
                  [0.2, 1.2, 1, 2.75, 2.12],
                  [0.5, 1.2, 1, 2.75, 2.12],
                  [0.8, 1.2, 1, 2.75, 2.12],
                ],
                upper: [
                  [0.2, 1.05, 1],
                  [0.5, 1.05, 1],
                  [0.8, 1.05, 1],
                ],
              },
            },
            stack: 'both',
          },
        ],
      ],
    },
  ],
  blocks: [
    [
      'w137147874',
      'slopeFlats',
      {
        ...terrace,
        front: 10,
        floors: 3,
        wall: buff,
        lintel: buff,
        cover: 'zinc:#7b8286',
        frame: '#4b5054',
        trim: '#6a7074',
        door: '#3f5a52',
        overhang: 0.3,
        bars: [
          { ...terrace, at: [0, 5.75, -0.1, 15.5] },
          { ...terrace, at: [5.75, 10.8, 1.6, 17.3] },
          { ...terrace, at: [10.8, 15.5, 3.4, 19.5] },
          { ...terrace, at: [15.5, 20, 5, 21.1] },
          { roof: 'mono', eaves: 5.6, ridge: 9.4, at: [20, 24.6, 6.8, 22.3] },
        ],
        walls: {
          10: ['Jw', 'Jw', 'dW'],
          12: ['Jw', 'Jw', 'dW'],
          14: ['Jw', 'Jw', 'dW'],
          16: ['Jw', 'Jw', 'dW'],
          18: ['Jw', 'Jw', 'dW'],
          0: ['w', 'w', 'F'],
          2: ['w', 'w', 'F'],
          4: ['w', 'w', 'F'],
          6: ['w', 'w', 'F'],
          8: ['w', 'w', 'F'],
        },
        usual: ['.'],
        paths: false,
      },
    ],
    [
      'w137147878',
      'courtFlats',
      {
        front: 4,
        floors: 2,
        eaves: 5.3,
        ridge: 7,
        roof: 'hip',
        overhang: 0.4,
        wall: buff,
        lintel: buff,
        bands: [[2.75, 0.12, 'gault:#a8946d']],
        cover: slate,
        crest: '#5e5f62',
        trim: white,
        frame: '#f1f0ea',
        gutter: '#2f3132',
        door: '#2f3b38',
        canopy: 'hood',
        rail: '#26282a',
        balcony: [1.1],
        walls: { 4: ['w.w.w.w.wF', 'wDw.w.wDwF'], 3: ['BB', 'FF'], 2: ['w.w.w.w'] },
        usual: ['w'],
        fences: [
          ['hedge', [0.6, -1.6], [6.2, -1.6], 0.9],
          ['hedge', [9, -1.6], [17.4, -1.6], 0.9],
        ],
      },
    ],
    [
      'w108047436',
      'councilFlats',
      {
        front: 3,
        floors: 3,
        eaves: 8,
        ridge: 8,
        roof: 'flat',
        parapet: 0.25,
        overhang: 0,
        wall: red,
        lintel: red,
        trim: '#5f3228',
        frame: white,
        sill: white,
        door: '#25302c',
        slab: '#2a2d2b',
        canopy: 'slab',
        glazing: 'top',
        rail: '#26282a',
        balcony: [1.2],
        head: 2.4,
        sizes: { W: [2.3, 1.35, 2], w: [1.05, 1.35, 1], s: [1.15, 0.45, 1], g: [1.5, 2.2, 1] },
        walls: {
          3: ['WWws.gswWW', 'WWws.gswWW', 'WWws.DswWW'],
          2: ['Wwsgsw', 'Wwsgsw', 'WwsDsw'],
          1: ['wsgsW', 'wsgsW', 'wsDsW'],
          0: ['wWw'],
          15: ['Wws', 'Wws'],
          14: ['gswW', 'gswW', 'DswW'],
          13: ['WwswW', 'WwswW'],
          5: ['RWwWRWwW', 'RWwWRWwW', 'FWwWFWwW'],
          6: ['RWwWR', 'RWwWR', 'FWwWF'],
          7: ['WwRW', 'WwRW', 'WwFW'],
          8: ['RWw', 'RWw', 'FWw'],
          11: ['RWwWR', 'RWwWR', 'FWwWF'],
          4: ['s.w', 's.w', 's.w'],
          12: ['w.s'],
        },
        usual: ['W'],
        add: [tower(9.9)],
      },
    ],
    [
      'w108047434',
      'store',
      {
        front: 3,
        eaves: 3.5,
        wall: 'render:#e6dfca',
        trim: '#4c4a46',
        frame: '#f1f0ea',
        overhang: 0.25,
        head: 2.9,
        sizes: { s: [0.75, 0.6, 1], W: [2.4, 1.6, 3] },
        walls: { 3: ['ss.ss..s.ss'], 1: ['WW.F.WW'], 0: ['s.s'], 2: ['.L.'] },
      },
    ],
    [
      'w137148786',
      'store',
      {
        front: 1,
        eaves: 2.2,
        wall: 'brick:#7d3f31',
        trim: '#3b3431',
        garageDoor: '#4a5650',
        walls: { 1: ['GGGGGGGGGGGG'], 2: ['GGGG'], 0: ['.'] },
      },
    ],
  ],
} satisfies StreetStudy
