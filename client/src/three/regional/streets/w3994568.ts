import type { StreetStudy } from '../streetStudies'

// Holland Street between Carlyle Road and the houses at Victoria Road.
//
// Seen in photographs: 5 and 6 of Wellington Terrace (1883) with the end of
// Holland Cottages beside them (agent's photograph, September 2023,
// https://www.rightmove.co.uk/properties/139443260), and the step in the west
// row, where three taller houses with ornamented lintels follow lower ones with
// red arches (agent's photograph, 2023, https://www.rightmove.co.uk/properties/140757341).
// The conservation area appraisal of June 2012 names the round holes and
// crosses in the parapets, the small front gardens and the date of Camden Cottages, 1886.
// https://www.greatercambridgeplanning.org/media/1616/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
//
// Eaves and ridges come from the Environment Agency 1 m height survey flown on
// 11 December 2019. Estimates: where the west row steps, the fronts at both
// ends of it, the row north of the institute, the pair and the single house near
// Carlyle Road, colours of doors that no view shows, and everything behind.
const red = 'brick:#a05b41',
  gault = 'gault:#a3916d',
  stone = 'render:#e6e1d5'
const green = '#2f6a45',
  blue = '#2b3a55',
  coal = '#3a3d40',
  wine = '#6f2f2c',
  sage = '#94ab98',
  white = '#e8e5dc'

export default {
  homes: [
    // Wellington Terrace. The doors stand in pairs under one line of red arches.
    {
      type: 'stoneBayRow',
      edge: 2,
      eaves: 6.2,
      ridge: 8.6,
      wall: gault,
      lintel: red,
      arch: 'segment',
      keys: true,
      band: red,
      bandAt: [1.15, 3.95],
      bandHigh: 0.14,
      bandOn: 'front',
      dentil: red,
      cogged: 'eaves',
      heads: [2.6, 5.45],
      bay: { roundels: true, moulded: true, wide: 2.4, paint: '#e6e1d5', base: gault },
      upperWindows: [
        [0.18, 0.85, 1],
        [0.7, 1.6, 2],
      ],
      garden: 'rail',
      yard: { deep: 9, kind: 'fence' },
      homes: [
        [
          'w136618760',
          'RLRL',
          {
            each: {
              0: { paint: green, garden: 'open' },
              1: { paint: coal },
              2: { paint: wine },
              3: { paint: blue },
            },
          },
        ],
      ],
    },
    // West row, from Alexandra Gardens uphill.
    {
      type: 'stoneBayRow',
      edge: 0,
      eaves: 5.75,
      ridge: 8.1,
      wall: gault,
      lintel: red,
      arch: 'segment',
      keys: true,
      band: red,
      bandAt: [3.75],
      bandHigh: 0.14,
      bandOn: 'front',
      heads: [2.35, 4.95],
      bay: { roundels: true, moulded: true, wide: 2.4, paint: '#ddcfae', base: gault },
      upperWindows: [
        [0.18, 0.85, 1],
        [0.7, 1.6, 2],
      ],
      garden: 'rail',
      gardenWall: 'gault:#b9a676',
      roofLights: [0.62],
      homes: [
        [
          'w136615534',
          'LRLRLRL',
          {
            each: {
              0: { paint: blue },
              1: { paint: white, loft: ['light'] },
              2: { paint: wine, loft: ['light'], bay: { paint: '#e6e1d5' } },
              3: { paint: sage, loft: ['light'] },
              // The taller part has beams with a small ornament in place of the arches.
              ...Object.fromEntries(
                [4, 5, 6].map((i) => [
                  i,
                  {
                    eaves: 6.5,
                    ridge: 8.9,
                    lintel: i === 4 ? ('render:#d6bd85' as const) : stone,
                    arch: 'flat' as const,
                    motif: true,
                    keys: false,
                    band: gault,
                    heads: [2.75, 5.75] as [number, number],
                    bay: { paint: i === 4 ? '#ddcfae' : '#e6e1d5' },
                    upperWindows: [
                      [0.17, 0.95, 1],
                      [0.7, 1.15, 1],
                    ] as [number, number, number][],
                    paint: [sage, coal, green][i - 4] as `#${string}`,
                    loft: ['light'] as 'light'[],
                  },
                ])
              ),
            },
          },
        ],
      ],
    },
    // North of the institute, probably Camden Cottages.
    {
      type: 'redArchRow',
      edge: 0,
      eaves: 5.8,
      ridge: 8,
      wall: gault,
      lintel: red,
      band: red,
      garden: 'wall',
      gardenWall: 'gault:#b9a676',
      homes: [['w136615532', 'LRL', { each: { 0: { paint: coal }, 1: { paint: blue }, 2: { paint: white } } }]],
    },
    {
      type: 'stoneBayRow',
      edge: 2,
      eaves: 6.2,
      ridge: 8.4,
      wall: gault,
      lintel: stone,
      heads: [2.6, 5.4],
      bay: { wide: 2.1, paint: '#e6e1d5', base: gault },
      garden: 'wall',
      yard: { deep: 8, kind: 'fence' },
      gardenWall: 'gault:#b9a676',
      homes: [['w136618762', 'RL', { each: { 0: { paint: green }, 1: { paint: coal } } }]],
    },
    {
      type: 'lintelRow',
      eaves: 6,
      ridge: 7.9,
      wall: gault,
      lintel: stone,
      stackRows: 1,
      pots: 3,
      garden: 'wall',
      gardenWall: 'gault:#b9a676',
      homes: [['w136618766', 'L', { edge: 2, paint: wine }]],
    },
  ],
} satisfies StreetStudy
