import type { StreetStudy } from '../streetStudies'

// Searle Street east of Hale Street, laid out in the early 1880s.
//
// The council's appraisal of 2012 describes two storeys of gault brick under
// slate, sashes set back in deep reveals and fronts on the edge of the pavement:
// https://www.greatercambridgeplanning.org/media/1616/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
// White heads with splayed ends, round doors in white arches and one rendered
// front come from an undated agent's view of this street, looked up in December
// 2026: https://www.onthemarket.com/details/11396804/
// Views along it show bays behind low walls on one side only:
// https://www.geograph.org.uk/photo/709410 (March 2008)
// https://www.geograph.org.uk/photo/7796886 (April 2024)
//
// Measured: eaves, ridges, rear wings, attic boxes behind the ridge and the line
// of the fronts, from the Environment Agency 1 m height survey flown on 11
// December 2019. In the same survey the two terraces of four on the south side
// have flat fronts, and something low stands before the others, taken as bays.
//
// The map has nine fronts of the north side up to 1.5 m too far forward, some
// of them on the kerb. The survey shows one straight row, so they are set back.
//
// The lane behind the south side runs between brick walls and boarded fences:
// https://www.geograph.org.uk/photo/492195 and 492201 (July 2007)
//
// Estimates: which house has which door, coat and head, the number of homes in
// the longer outlines, the gardens of the south side and the garages.

const lilac = '#8b8fa8',
  green = '#39513f',
  navy = '#2c3b52',
  oxblood = '#6b2c27',
  sage = '#7e9180',
  ink = '#26282a'
const white = 'painted:#ebe7dc',
  cream = 'painted:#e3d8b9'

export default {
  footway: 1.3,
  homes: [
    // North side from the west, straight on the pavement.
    {
      type: 'lintelRow',
      eaves: 5.8,
      ridge: 8.1,
      depth: 7.4,
      keys: false,
      rear: [5, 6.3, 'shed'],
      outrigger: { two: 3.6, eaves: 5, ridge: 6.3 },
      homes: [
        ['w158220604', 'L', { edge: 6, setBack: 0.7, porch: 'round', paint: navy }],
        ['w158220589', 'R', { edge: 5, setBack: 0.8, porch: 'round', paint: sage }],
        ['w158220596', 'L', { edge: 5, setBack: 0.88, porch: 'round', paint: oxblood }],
        ['w158220580', 'R', { edge: 5, setBack: 0.92, paint: ink, coat: white }],
        ['w158220574', 'L', { edge: 5, setBack: 0.95, paint: green, loft: ['light'] }],
        ['w158220590', 'R', { edge: 5, setBack: 0.95, porch: 'round', paint: oxblood, loft: ['box'] }],
        ['w158220595', 'L', { edge: 6, porch: 'round', paint: navy }],
        ['w158220581', 'R', { edge: 5, paint: lilac }],
      ],
    },
    // Three lower houses in the middle, narrower and with red heads.
    {
      type: 'redArchRow',
      eaves: 5.4,
      ridge: 7.4,
      depth: 7.6,
      heads: [2.4, 4.85],
      rear: [
        [4.8, [4.6, 5.6, 'shed']],
        [9, 2.5],
      ],
      homes: [
        ['w158220570', 'L', { edge: 3, setBack: 1.45, paint: green }],
        [
          'w158220598',
          'R',
          { edge: 5, setBack: 1.45, paint: ink, coat: cream, upperWindows: [[0.6, 0.98, 1]] },
        ],
        ['w158220577', 'L', { edge: 5, paint: sage }],
      ],
    },
    {
      type: 'lintelRow',
      eaves: 5.9,
      ridge: 8.1,
      depth: 7.7,
      rear: [5, 6.2, 'shed'],
      outrigger: { two: 3.6, eaves: 5, ridge: 6.2 },
      homes: [
        ['w158220613', 'R', { edge: 5, porch: 'round', paint: oxblood }],
        ['w158220573', 'L', { edge: 5, porch: 'round', paint: navy, coat: white }],
        [
          'w158220612',
          'R',
          { setBack: 1.5, edge: 3, eaves: 5.7, ridge: 8, depth: 7.2, paint: green, rear: [5, 6.2, 'gable'] },
        ],
      ],
    },

    // South side from the west, seen from the street from right to left.
    {
      type: 'lintelRow',
      eaves: 5.7,
      ridge: 8.2,
      depth: 7.7,
      garden: 'wall',
      divider: 'wall',
      porch: 'round',
      rear: [
        [4.5, [5.1, 6.2, 'gable']],
        [9, 2.6],
      ],
      yard: { deep: 18.5, gate: 'left' },
      homes: [
        [
          'w162154006',
          'RLRL',
          {
            edge: 9,
            each: {
              0: { paint: navy, loft: ['box'] },
              1: { paint: ink, loft: ['box'] },
              2: { paint: oxblood, coat: white },
              3: { paint: sage },
            },
          },
        ],
      ],
    },
    {
      type: 'stoneBayRow',
      eaves: 5.5,
      ridge: 7.6,
      depth: 7,
      heads: [2.42, 4.95],
      bay: { wide: 2.1, out: 0.55 },
      rear: [5, 5.9, 'gable'],
      outrigger: { two: 4.6, one: 2, eaves: 5, ridge: 5.9 },
      yard: { deep: 19, kind: 'fence', gate: 'right' },
      homes: [
        [
          'w162154012',
          'RLR',
          {
            edge: 7,
            setBack: 0.6,
            depth: 6.9,
            each: { 0: { paint: green }, 1: { paint: oxblood }, 2: { paint: navy, coat: cream } },
          },
        ],
        [
          'w162154019',
          'L',
          {
            setBack: 0.6,
            edge: 1,
            paint: ink,
          },
        ],
        [
          'w175573320',
          'R',
          {
            setBack: 0.6,
            edge: 3,
            paint: sage,
          },
        ],
        [
          'w162154020',
          'L',
          {
            edge: 1,
            depth: 6.3,
            paint: oxblood,
            rear: [
              [4.6, [5, 5.9, 'shed']],
              [9, 2.6],
            ],
          },
        ],
        [
          'w175573314',
          'R',
          { edge: 3, eaves: 6.3, ridge: 8.5, depth: 6.5, paint: navy, loft: ['box'], rear: [4.4, 5.4, 'shed'] },
        ],
      ],
    },
    {
      type: 'lintelRow',
      eaves: 5.4,
      ridge: 7.9,
      depth: 7.8,
      garden: 'wall',
      divider: 'wall',
      heads: [2.42, 4.85],
      rear: [
        [5.8, [5.1, 6, 'gable']],
        [9, 2.6],
      ],
      side: false,
      yard: { deep: 17.8, gate: 'right' },
      homes: [
        [
          'w162154007',
          'RLRL',
          {
            edge: 5,
            each: {
              0: { paint: ink },
              1: { paint: green },
              2: { paint: lilac, coat: white },
              3: { paint: navy },
            },
          },
        ],
      ],
    },
    // Taller pair which stands well back, each with a bay through both floors.
    {
      type: 'tallBayRow',
      eaves: 6.6,
      ridge: 8.8,
      depth: 9.8,
      heads: [2.6, 5.75],
      tall: [1.75, 1.6],
      bay: { top: 'hip', wide: 2.3 },
      garden: 'hedge',
      divider: 'hedge',
      outrigger: false,
      yard: { deep: 10.2, kind: 'fence', gate: 'left' },
      homes: [
        ['w175573310', 'R', { edge: 1, paint: oxblood }],
        ['w162154017', 'R', { edge: 1, paint: green }],
      ],
    },
    {
      type: 'stoneBayRow',
      eaves: 5.6,
      ridge: 7.9,
      depth: 7.3,
      heads: [2.42, 4.95],
      bay: { wide: 2.1, out: 0.55 },
      rear: [4.9, 5.9, 'shed'],
      yard: { deep: 18.5, gate: 'left' },
      homes: [
        ['w162154005', 'L', { edge: 1, paint: ink, rear: [4.9, 5.9, 'gable'] }],
        ['w162154027', 'R', { edge: 3, paint: sage }],
      ],
    },

    // Garages behind the top of Alpha Road.
    {
      type: 'garage',
      road: 'w3994576',
      wall: 'gault:#ab9a76',
      paint: '#e4e2da',
      homes: [['w1026490246', 'LR', { edge: 3 }]],
    },
  ],
} satisfies StreetStudy
