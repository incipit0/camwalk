import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Arthur Street, and the houses of Clare Street on both sides of its south end.
//
// Seen: Arthur Street 3 and 4, Clare Street 22, 23, 27, 30 and 31 in agents' photographs on the
//   sold prices pages of rightmove.co.uk, looked up in December 2026. Arthur Street has
//   doors in pairs under one white head, small houses to the north and a taller
//   pair with red courses to the south. 30 and 31 Clare Street are of about 1990.
//   Conservation area appraisal of June 2012 on both streets.
//   https://www.greatercambridgeplanning.org/media/1616/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
// Measured: eaves, ridges and the step in the roof beside number 4, Environment Agency 1 m
//   height survey flown on 11 December 2019.
//
// Estimates: which house stands under which number south of 4, its lower windows, all backs and
// garden fences, the hedge round 27 Clare Street, the doors of 23 to 25 Clare
// Street and the low building behind the corner of Searle Street.
const grey = 'gault:#9f9070',
  brown = 'gault:#9f9070',
  pale = 'gault:#c4b48a',
  yellow = 'gault:#d0a868',
  stone = 'render:#e6e1d4',
  red = 'brick:#94604c'
const ink = '#26282a',
  navy = '#2b3f63',
  green = '#2f4b3a',
  scarlet = '#a3302c'
const box: HomeChange = { loft: ['box'] }
/** The taller houses: two windows over a wide one, a red course and curved heads. */
const tall: HomeChange = {
  eaves: 6,
  ridge: 8,
  band: red,
  bandAt: [3.55],
  bandHigh: 0.24,
  bandOn: 'front',
  camber: true,
  lower: [[0.68, 1.5, 1]],
  upperWindows: [
    [0.44, 0.8, 1],
    [0.8, 0.8, 1],
  ],
}

export default {
  homes: [
    {
      type: 'lintelRow',
      edge: 2,
      eaves: 5.5,
      ridge: 7.1,
      depth: 7,
      wall: brown,
      stackWall: grey,
      panes: [2, 1],
      upperWindows: [[0.72, 0.98, 1]],
      outrigger: false,
      footway: 1.95,
      yard: { deep: 8, kind: 'fence', gate: 'none' },
      homes: [
        [
          'w144217588',
          'LRLRL',
          {
            at: [3.7, 7.35, 11, 16.45],
            each: {
              // The outer walls run askew, so these two have their fences along the outline.
              0: { paint: '#2f869a', yard: false, fences: [['fence', [1.25, 7.4], [1.25, 14.95], 1.75]] },
              1: { paint: navy },
              2: { paint: green },
              3: { ...tall, paint: scarlet },
              4: { ...tall, paint: ink },
            },
          },
        ],
        [
          'w144217616',
          'RL',
          {
            ...tall,
            each: {
              0: { paint: navy },
              1: {
                paint: green,
                yard: false,
                fences: [
                  ['fence', [7.3, 7.8], [7.3, 13], 1.75],
                  ['fence', [7.3, 13], [5.1, 13], 1.75],
                ],
              },
            },
          },
        ],
      ],
    },
    // Low building behind the last house of Searle Street.
    {
      type: 'infill',
      thrift: true,
      edge: 2,
      floors: 1,
      eaves: 2.6,
      ridge: 3.9,
      wall: grey,
      cover: 'slate:#66686c',
      porch: 'none',
      stack: 'none',
      lower: [[0.7, 1, 1]],
      upperWindows: [],
      heads: [2.2, 5],
      garden: 'paved',
      homes: [['w144217623', 'L', { paint: ink }]],
    },
    // Clare Street 21 to 25, the last of the bayed terrace.
    {
      type: 'stoneBayRow',
      road: 'w3994578',
      edge: 1,
      setBack: 1.2,
      eaves: 5.9,
      ridge: 8,
      wall: pale,
      stackWall: grey,
      gardenWall: pale,
      band: red,
      bandAt: [3.5, 5.3],
      bandHigh: 0.15,
      bandOn: 'front',
      dentil: red,
      cogged: 'eaves',
      doorStyle: 'half',
      heads: [2.65, 5.25],
      tall: [1.6, 1.5],
      bay: { top: 'battlement' },
      upperWindows: [
        [0.18, 0.82, 1],
        [0.7, 1.6, 2],
      ],
      outrigger: { two: 3.4, one: 1.6, eaves: 4.7, ridge: 5.7 },
      yard: { deep: 8, kind: 'fence', gate: 'none' },
      homes: [
        [
          'w144217607',
          'RLRLR',
          {
            each: {
              0: { paint: navy },
              1: { paint: scarlet },
              2: { paint: '#8fb5ae', loft: ['light'], bay: { paint: '#cbb891' } },
              3: { ...box, paint: scarlet },
              4: { coat: 'painted:#ece9e0', paint: ink, plot: 1.6 },
            },
          },
        ],
        // 27 stands by itself.
        [
          'w144217617',
          'L',
          {
            edge: 5,
            depth: 7.4,
            setBack: 0,
            eaves: 6,
            ridge: 8,
            garden: 'hedge',
            rear: [4.6, 5.6, 'lean'],
            outrigger: false,
            yard: false,
            fences: [
              ['hedge', [6.9, -1.6], [13.1, 1.3], 1.5],
              ['fence', [13.1, 1.3], [13, 4.2], 1.75],
              ['fence', [13, 4.2], [0.3, 21.9], 1.75],
              ['fence', [0.3, 21.9], [0.05, 13.6], 1.75],
            ],
            paint: scarlet,
          },
        ],
      ],
    },
    // 30 and 31, yellow brick. 31 stands forward and has a tall gabled dormer.
    {
      type: 'infill',
      road: 'w3994578',
      thrift: true,
      edge: 3,
      wall: yellow,
      lintel: yellow,
      arch: 'gauged',
      cover: 'slate:#66686c',
      gutter: ink,
      glazing: 'sash',
      frame: '#eeece4',
      gardenWall: yellow,
      garden: 'wall',
      stack: 'none',
      doorLintel: false,
      homes: [
        [
          'w144223444',
          'R',
          {
            eaves: 5.1,
            ridge: 6.5,
            plot: 3,
            roof: ['hip', 'gable'],
            porch: 'gable',
            hood: 'slate:#66686c',
            paint: '#eeece4',
            lower: [[0.76, 0.95, 1]],
            upperWindows: [
              [0.26, 0.55, 1, 4.75, 0.55],
              [0.76, 0.95, 1],
            ],
          },
        ],
        [
          'w144223435',
          'R',
          {
            eaves: 5.8,
            ridge: 7.7,
            porch: 'round',
            keystone: true,
            paint: '#eeece4',
            lower: [[0.72, 1.05, 1]],
            upperWindows: [
              [0.27, 0.95, 1],
              [0.73, 1.05, 1],
            ],
            dormers: [[0.45, 0.85, 1]],
            dormerRoof: 'gable',
          },
        ],
      ],
    },
    // A small house at the entrance to French's Road, behind the Carpenters Arms.
    {
      type: 'lintelRow',
      road: 'w4076027',
      edge: 2,
      eaves: 5,
      ridge: 7,
      depth: 7,
      wall: grey,
      stackWall: grey,
      garden: 'wall',
      gardenWall: grey,
      rear: [4, 5, 'lean'],
      outrigger: false,
      homes: [['w167062617', 'L', { paint: green }]],
    },
  ],
} satisfies StreetStudy
