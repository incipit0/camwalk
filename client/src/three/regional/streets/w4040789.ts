import type { StreetStudy } from '../streetStudies'

// Pemberton Terrace between Pemberton Place and St Eligius Street.
// New Town and Glisson Road Conservation Area Appraisal, 2012:
// https://www.greatercambridgeplanning.org/media/1628/new-town-and-glisson-road-conservation-area-appraisal-2012.pdf
//
// Measured: eaves, ridges and the raised ends of the terrace from the
// Environment Agency 1 m height survey flown on 11 December 2019.
// Seen: geograph 6850243 of 28 May 2021 and 8337690 of 9 June 2026, and the
// coach house in 478618 of 1977.
// Estimates: the number of houses in the terrace, its doors and the backs.
const grey = 'gault:#938a78'
const red = 'brick:#94604c'
const slate = 'slate:#5d5f64'
const gabled = {
  ridges: 'across',
  ridge: 14.2,
  gableWindows: [[0.5, 0.9, 1, 12.9, 1.7]] as [number, number, number, number, number][],
} as const

export default {
  homes: [
    {
      // Grey brick with red courses, stone bays, and a gable to the street at either end.
      type: 'tallTownRow',
      eaves: 11.2,
      ridge: 13,
      raise: 0.9,
      wall: grey,
      cover: slate,
      crest: '#7d4a3a',
      stackWall: grey,
      stackBand: red,
      band: red,
      bandAt: [3.95, 7.75],
      bandHigh: 0.2,
      cogged: 'both',
      dentil: red,
      lintel: 'render:#d9d2bf',
      heads: [3.7, 7.25],
      tall: [2, 1.95],
      panes: [1, 1],
      porch: 'round',
      cellar: [[0.7, 1.1]],
      bay: {
        shape: 'canted',
        storeys: 1,
        wide: 2.6,
        out: 0.75,
        top: 'battlement',
        lights: 1,
        paint: '#d8cbaa',
      },
      lower: [],
      upperWindows: [
        [0.2, 0.85, 1],
        [0.6, 0.85, 1],
        [0.79, 0.85, 1],
      ],
      outrigger: false,
      garden: 'rail',
      gardenWall: grey,
      homes: [
        [
          'w159708250',
          'RLRLRL',
          {
            edge: 2,
            // The mapped back runs a little askew. A straight one keeps the pipes against the wall.
            depth: 11,
            each: {
              0: {
                ...gabled,
                lintel: red,
                arch: 'segment',
                bay: { paint: '#c9b48c', top: 'hip', brick: red, base: red },
                walls: {
                  left: {
                    lower: [
                      [0.2, 0.95, 1],
                      [0.34, 0.95, 1],
                      [0.76, 0.95, 1],
                    ],
                    upper: [
                      [0.24, 1, 1],
                      [0.5, 0.95, 1],
                      [0.76, 0.95, 1],
                    ],
                  },
                },
              },
              5: {
                ...gabled,
                walls: {
                  right: {
                    lower: [
                      [0.3, 0.95, 1],
                      [0.7, 0.95, 1],
                    ],
                    upper: [
                      [0.3, 0.9, 1],
                      [0.7, 0.9, 1],
                    ],
                  },
                },
              },
            },
          },
        ],
      ],
    },
    {
      // Brook Cottage: its end wall to the street and a slated lean-to with the door on the east.
      type: 'cottage',
      eaves: 5,
      ridge: 6.8,
      ridges: 'across',
      main: [0, 5.6],
      wall: 'brick:#a27258',
      cover: 'slate:#65686e',
      lintel: 'brick:#a27258',
      glazing: 'sash',
      doorStyle: 'none',
      lower: [],
      upperWindows: [],
      tall: [1.5, 1.4],
      heads: [2.3, 4.6],
      walls: {
        left: { upper: [[0.3, 0.9, 1]] },
        right: {
          upper: [
            [0.35, 1, 1],
            [0.75, 1, 1],
          ],
        },
      },
      side: {
        eaves: 2.4,
        ridge: 3.4,
        roof: 'lean',
        wall: 'render:#ebe8de',
        walls: { front: { door: 0.75, lower: [[0.32, 0.95, 2]] } },
        paint: '#26282a',
      },
      stack: 'both',
      stackWall: 'gault:#a4966f',
      garden: 'none',
      homes: [['w159708249', 'R', { edge: 0 }]],
    },
    {
      // Coach house on St Eligius Street, in slate and brick with wide doors.
      type: 'garage',
      road: 'w4040791',
      eaves: 3.3,
      ridge: 5.1,
      wall: 'gault:#a4966f',
      cover: slate,
      ridges: 'along',
      paint: '#3f5145',
      doorStyle: 'none',
      lower: [
        [0.2, 2.4],
        [0.5, 2.4],
        [0.82, 0.95, 1],
      ],
      homes: [['w172029691', 'L', { edge: 3 }]],
    },
  ],
} satisfies StreetStudy
