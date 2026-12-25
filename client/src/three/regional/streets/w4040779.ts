import type { HomeRow } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Bentinck Street and the row round its corner in Coronation Street: Bentinck
// Terrace, an older terrace beside it, and Princess Court across the road.
//
// Seen: Bentinck Terrace and the terrace in 6524205 and 6524200 of 2 July 2020,
// the row in Coronation Street in 974522 and 974517 of 21 September 2008, and
// Hanover Court, the twin of Princess Court, in 974560 of the same day and
// 6143617 of 11 May 2019, all at https://www.geograph.org.uk/photo/<number>
// Princess Court stood in January 2026, before its planned redevelopment:
// https://www.cambridge.gov.uk/media/tyqgshxw/hanover-princess-court-statement-of-case-cd-7-4.pdf
// Measured: eaves, ridges and rear wings, from the Environment Agency 1 m height
// survey flown on 11 December 2019.
// Estimates: party lines, the backs, and the stairs and rear of Princess Court.
const yellow = 'gault:#b3a277'
const brown = 'gault:#938468'
const white = '#ece9df'

const row: Omit<HomeRow, 'homes'> = {
  type: 'plainRow',
  pots: 6,
  stackWall: 'gault:#857760',
  crest: '#77746f',
  gutter: '#25272a',
  overhang: 0.14,
  frame: '#f0eee6',
  sill: '#ebe8de',
}

export default {
  homes: [
    {
      // Bentinck Terrace: painted stone heads, square fanlights, doors in pairs.
      ...row,
      type: 'lintelRow',
      wall: yellow,
      eaves: 5.6,
      ridge: 7.4,
      lintel: `render:${white}`,
      motif: true,
      panes: [1, 1],
      heads: [2.4, 4.95],
      tall: [1.6, 1.5],
      lower: [[0.7, 0.9, 1]],
      upperWindows: [[0.7, 0.85, 1]],
      depth: 7.4,
      stackHigh: 1.3,
      outrigger: { two: 2.6, one: 1.6, eaves: 4.6 },
      homes: [
        [
          'w151074177',
          'RLRLR',
          {
            edge: 1,
            each: {
              0: { paint: '#e4e3dd' },
              1: { paint: '#9d2f38' },
              2: { paint: '#54583c' },
              3: { paint: '#b8c3c6' },
              4: { paint: '#26272a' },
            },
          },
        ],
      ],
    },
    {
      // Older houses with hornless sashes of small panes and round-headed doorways.
      ...row,
      type: 'roundDoorRow',
      wall: brown,
      eaves: 5.4,
      ridge: 7.2,
      lintel: 'gault:#857760',
      heads: [2.35, 4.9],
      tall: [1.6, 1.45],
      lower: [[0.7, 0.95, 1]],
      upperWindows: [[0.7, 0.95, 1]],
      depth: 6.7,
      garden: 'paved',
      outrigger: { two: 2, one: 1.6, eaves: 4.6 },
      homes: [
        [
          'w151074175',
          'LRLRL',
          { edge: 1, each: { 0: { paint: '#6b2f35' }, 1: { paint: '#dcdad2' }, 2: { paint: '#d8cfae' } } },
        ],
      ],
    },
    {
      // Row round the corner in Coronation Street. The end house keeps the board and arch of a former shop.
      ...row,
      wall: brown,
      sides: 'gault:#b3a277',
      eaves: 5.7,
      ridge: 7.2,
      panes: [3, 2],
      heads: [2.4, 4.95],
      tall: [1.6, 1.5],
      lower: [[0.68, 0.95, 1]],
      upperWindows: [[0.68, 0.9, 1]],
      road: 'w513367792',
      depth: 7.4,
      outrigger: { two: 2.2, one: 1.6, eaves: 4.8 },
      homes: [
        [
          'w151072482',
          'LLR',
          {
            edge: 0,
            each: {
              0: { paint: '#4a1f24' },
              1: { paint: '#24427a' },
              2: { paint: '#2f3a35', outrigger: { two: 2.2, one: 1.6, eaves: 4.8, side: 'left' } },
            },
          },
        ],
      ],
    },
    {
      // Low studio in the yard behind the terrace.
      type: 'garage',
      wall: 'gault:#b3a277',
      eaves: 3.1,
      ridge: 3.1,
      cover: 'felt:#6c6a66',
      trim: '#8d8f8c',
      paint: '#5a6468',
      doorStyle: 'plank',
      homes: [['w151074169', 'C']],
    },
  ],
  blocks: [
    [
      // Princess Court, council flats of the 1960s: brown brick, recessed balconies, flat roof at 13 m.
      'w134388656',
      'deckFlats',
      {
        front: 3,
        floors: 5,
        eaves: 13,
        ridge: 13,
        parapet: 0.35,
        wall: 'brick:#957358',
        trim: '#aaa69b',
        slab: '#bdb9ae',
        rail: '#8b8f8f',
        frame: '#ecebe4',
        door: '#4a5a52',
        canopy: 'slab',
        sizes: { w: [1.5, 1.15, 2], s: [0.8, 0.8, 1] },
        walls: {
          3: [
            'wwRRwwwRRwwwRRww',
            'RRwwwRRwwwRRwwRR',
            'wwwswwwswwwswwww',
            'wwRRwwwRRwwwRRww',
            'wDwwwwDwwwwDwwww',
          ],
          1: [
            'wwRRwwwRRwwwRRww',
            'RRwwwRRwwwRRwwRR',
            'wwwswwwswwwswwww',
            'wwRRwwwRRwwwRRww',
            'wwwwwwwwwwwwwwww',
          ],
          0: ['.w.'],
          2: ['...'],
        },
        plant: [[30, 6, 4, 3, 1.4]],
        paths: false,
      },
    ],
  ],
} satisfies StreetStudy
