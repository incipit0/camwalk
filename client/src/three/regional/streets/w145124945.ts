import type { StreetStudy } from '../streetStudies'

// Mawson Pace and Caius Terrace, two footpaths between Glisson Road and Mawson
// Road, and the houses of Mawson Road at the end of the Pace.
//
// Measured: eaves, ridges, chimneys and rear wings, from the Environment Agency
// 1 m height survey flown on 11 December 2019.
//
// No photograph of these fronts was found. Doors, windows, courses, colours and
// backs are estimates by the height and width of the houses. The survey puts the
// front of the row on the east side 1.5 m farther back than the map does. It stands
// on the mapped line here, because walkers cannot enter the mapped outline.
const gault = 'gault:#ab9a76',
  slate = 'slate:#66686c',
  stone = 'render:#e4ded0',
  white = 'painted:#ebe8de'

export default {
  homes: [
    {
      type: 'plainRow',
      wall: gault,
      stackWall: gault,
      cover: slate,
      eaves: 5.6,
      ridge: 6.7,
      lintel: stone,
      arch: 'flat',
      outrigger: { one: 2.4 },
      homes: [
        [
          'w134834425',
          'RL',
          {
            edge: 1,
            eaves: 5.7,
            ridge: 7.7,
            upperWindows: [
              [0.24, 0.8, 1],
              [0.72, 0.95, 1],
            ],
            each: { 0: { paint: '#33493d' }, 1: { paint: '#31455c', garden: 'open', plot: 0.8 } },
          },
        ],
        [
          'w134821391',
          'RLRLR',
          {
            edge: 1,
            road: 'w134821388',
            footway: 1,
            eaves: 5.2,
            ridge: 7.5,
            heads: [2.3, 4.6],
            each: {
              // The path begins beside this house.
              0: { paint: '#7b2d28', garden: 'open', plot: 2.2 },
              1: { paint: '#33493d' },
              2: { paint: '#26282a', coat: white },
              3: { paint: '#e2ded2' },
              4: { paint: '#31455c' },
            },
          },
        ],
        // Mawson Road, west side, from the south.
        [
          'w134834427',
          'R',
          {
            edge: 0,
            road: 'w143954794',
            eaves: 6.4,
            ridge: 8.3,
            depth: 8,
            heads: [2.5, 5.35],
            upperWindows: [
              [0.22, 0.85, 1],
              [0.7, 0.98, 1],
            ],
            rear: [5.6, 7, 'shed'],
            outrigger: false,
            paint: '#26282a',
          },
        ],
        [
          'w134834426',
          'L',
          { edge: 1, road: 'w143954794', depth: 6.4, rear: 3, outrigger: false, paint: '#7b2d28' },
        ],
        [
          'w134834421',
          'R',
          { edge: 0, road: 'w143954794', depth: 6.4, rear: 3, outrigger: false, coat: white, paint: '#31455c' },
        ],
        [
          'w134834420',
          'L',
          { edge: 2, road: 'w143954794', depth: 6.4, rear: 3, outrigger: false, paint: '#33493d' },
        ],
      ],
    },
    // Mawson Road, east side.
    {
      type: 'lintelRow',
      road: 'w143954794',
      wall: gault,
      stackWall: gault,
      cover: slate,
      eaves: 6,
      ridge: 7.5,
      depth: 6.5,
      outrigger: false,
      garden: 'paved',
      homes: [
        [
          'w134835378',
          'LRLR',
          {
            edge: 2,
            each: {
              0: { paint: '#31455c' },
              1: { paint: '#33493d' },
              2: { paint: '#7b2d28' },
              3: { paint: '#26282a' },
            },
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
