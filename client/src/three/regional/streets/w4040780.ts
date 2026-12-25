import type { StreetStudy } from '../streetStudies'

// George IV Street, with Hanover Court behind its lawn.
//
// Measured: eaves, ridges, flat roofs and the parts of each building, from the
// Environment Agency 1 m height survey flown on 11 December 2019.
//
// Seen: number 18 in white painted brick with a parapet and a round-headed door,
// and numbers 15 to 17 with a rendered ground floor, a course above it and small
// canopies, as the heritage statement of August 2025 for the Union Road site and
// the New Town and Glisson Road appraisal of 2012 describe them.
// https://www.greatercambridgeplanning.org/media/1628/new-town-and-glisson-road-conservation-area-appraisal-2012.pdf
// Hanover Court of 1967 with eight floors of buff brick, white concrete bands and
// columns of balconies, in the council's report on its future and at
// https://capturingcambridge.org/projects/newtown/hanover-court/
// The council means to empty and replace it. It still stood in January 2026.
//
// Estimates: the flats at the corner of Union Road, whose look no photograph
// shows, the pattern of windows and decks on Hanover Court, and all backs.
const gault = 'gault:#ab9a76',
  white = 'painted:#ebe8de',
  concrete = 'render:#dcd9cf',
  buff = 'brick:#b0946d'

export default {
  homes: [
    {
      type: 'lintelRow',
      thrift: true,
      wall: gault,
      stack: 'none',
      outrigger: false,
      garden: 'paved',
      panes: [3, 2],
      homes: [
        [
          'w151074173',
          'C',
          {
            edge: 3,
            eaves: 6,
            ridge: 6,
            parapet: 0.45,
            coat: white,
            sides: white,
            porch: 'round',
            paint: '#26282a',
            band: white,
            bandAt: [3.55],
            bandHigh: 0.16,
            lower: [
              [0.2, 1.05, 1],
              [0.8, 1.05, 1],
            ],
            upperWindows: [
              [0.2, 1, 1],
              [0.5, 1, 1],
              [0.8, 1, 1],
            ],
          },
        ],
        // Three narrow houses. The court behind opens at the north end.
        [
          'w345311242',
          'LLL',
          {
            edge: 3,
            at: [3.8, 7.6],
            eaves: 6.2,
            ridge: 6.2,
            parapet: 0.35,
            depth: 4.2,
            wall: 'render:#e2dccb',
            upper: gault,
            split: 3,
            band: 'render:#e2dccb',
            bandAt: [3.05],
            bandHigh: 0.18,
            porch: 'hood',
            hood: '#dcd8cb',
            panes: [2, 1],
            lower: [[0.7, 1.05, 1]],
            upperWindows: [[0.55, 1.05, 1]],
            rear: [
              [5.2, false],
              [9, 5.8],
            ],
            each: {
              0: { paint: '#31455c' },
              1: { paint: '#26282a' },
              2: { paint: '#7b2d28', rear: 5.8 },
            },
          },
        ],
      ],
    },
  ],
  blocks: [
    // Flats at the corner of Union Road. The north part has its gable to the street.
    [
      'w151074171',
      'courtFlats',
      {
        front: 3,
        eaves: 8.2,
        ridge: 9.5,
        wall: 'brick:#a98a66',
        cover: 'slate:#55585d',
        lintel: 'brick:#8d6351',
        bands: [[2.95, 0.15, 'brick:#8d6351']],
        gablePosts: false,
        canopy: 'slab',
        sill: '#dcd8cb',
        bars: [
          { at: [10.8, 25.8, 0, 13.1], ridge: 9.5 },
          { at: [0, 11.4, 0, 13], ridges: 'across', ridge: 10.6 },
        ],
        walls: {
          3: ['wWwwWwWw', 'wWwwDwWw'],
          2: ['wWw'],
          1: ['wWwwWwWw'],
          0: ['w.w'],
        },
        fences: [
          ['wall', [0.2, -1.6], [15, -1.6], 0.7, '#a98a66'],
          ['wall', [18, -1.6], [25.2, -1.6], 0.7, '#a98a66'],
        ],
      },
    ],
    // Hanover Court. Decks and lift towers on the street side, balconies set into
    // the wall on the garden side.
    [
      'w134388660',
      'deckFlats',
      {
        front: 1,
        floors: 8,
        eaves: 20.2,
        ridge: 20.2,
        parapet: 0.7,
        wall: buff,
        slab: '#dcd9cf',
        rail: 'glass:#dcd9cf',
        trim: '#dcd9cf',
        frame: '#eceae3',
        lintel: concrete,
        sizes: { W: [2.6, 1.3, 2], w: [1.4, 1.3, 2], n: [0.7, 1.3, 1], R: [2.6, 2.1, 2] },
        bands: [2.4, 7.45, 12.5, 17.55].map((y): [number, number, typeof concrete] => [y, 0.22, concrete]),
        walls: {
          1: ['wwAAwwwAAwwAAwwwAAww', 'wwLDwwwLDwwLDwwwLDww'],
          3: ['WRWWRWWRWWRWWRW', 'WwWWwWWwWWwWWwW'],
          0: ['w.w'],
          2: ['w.w'],
        },
        door: '#33493d',
        plant: [
          [20, 6, 5, 5, 2.4],
          [44, 6, 5, 5, 2.4],
        ],
        add: [
          {
            type: 'store',
            at: [8.9, 12.2, -4.1, -0.05],
            eaves: 19,
            ridge: 19,
            wall: buff,
            usual: ['.'],
            street: ['.'],
          },
          {
            type: 'store',
            at: [64.7, 68.6, 0.6, 4.6],
            eaves: 19,
            ridge: 19,
            wall: buff,
            usual: ['.'],
            street: ['.'],
          },
        ],
      },
    ],
    // Brick store with pairs of metal doors.
    [
      'w964706178',
      'store',
      {
        front: 1,
        eaves: 2.8,
        wall: buff,
        walls: { 1: ['LL'], 0: ['.'], 2: ['.'], 3: ['.'] },
      },
    ],
  ],
} satisfies StreetStudy
