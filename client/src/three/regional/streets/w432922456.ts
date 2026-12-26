import type { HomeChange, Wing } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Stukeley Close from the second house to the turning head. This study is
// named after the spur there. The fronts face the long part of the close.
// OSM Dec 2026 and EA 1 m composite (2022) for outlines and roof ranges.
// TL4055, flown 11 December 2019, for the two ridges and the recessed
// double garage at the far end.
// Savills, 2019, shows the 2014 extension on the close with a gabled timber
// face, dark balcony rails, white garage and gravel forecourt. The position
// in the row is inferred. The kit shows the shallow balcony as a Juliet.
// https://assets.savills.com/properties/GBCARSCAS130191/CAS130191_CAS19004662.PDF
// Other openings, wing heights and gardens are estimates, following the
// first house in w3997891 and the estate in the South Newnham plan, p. 65.
// https://www.greatercambridgeplanning.org/media/qmdhk1wj/south-newnham-evidence-base-for-development-policies.pdf#page=65
const white = '#e8e6de'
const buff = 'gault:#b09c7c'
const hung = 'tile:#62483b'
const boards = 'board:#e6e5df'
const garage: Wing = { eaves: 2.63, garage: true, paint: white, trim: white }
const estate: HomeChange = {
  road: 'w3997786',
  wall: buff,
  cover: 'concrete:#5f544a',
  crest: '#5a5047',
  trim: white,
  gutter: '#dedcd5',
  thrift: true,
  flatBacks: true,
  doorStyle: 'half',
  porch: 'canopy',
  hood: white,
  heads: [2.15, 5],
  garden: 'open',
  drive: 'garage',
  paving: 'tarmac',
  bins: false,
  crossing: 3.66,
  ridge: 6.6,
}
export default {
  homes: [
    {
      type: 'lowSemi',
      ...estate,
      homes: [
        [
          'w176178443',
          'R',
          {
            edge: 1,
            depth: 11.2,
            main: [-0.1, 6.63],
            eaves: 5.5,
            ridges: 'each',
            wall: 'gault:#c8b999',
            trim: '#484640',
            gutter: '#484640',
            paint: white,
            drive: 'full',
            paving: 'gravel',
            door: 1.02,
            porch: 'none',
            lower: [[0.612, 3.84, 0]],
            upperWindows: [
              [0.14, 0.92, 2],
              [0.59, 2.48, 3, 5.05, 2.04],
            ],
            juliet: 'bars',
            patches: [[0.5, 6.5, 2.68, 5.49, 'plank:#ae8d65']],
            side: {
              eaves: 5.3,
              ridge: 6.48,
              roof: 'gable',
              walls: { front: { lower: [[0.46, 2.82, 4]], upper: [[0.5, 2.42, 3]] } },
            },
            fences: [['hedge', [-4.9, -3.35], [-3.65, -3.35], 0.85]],
          },
        ],
        [
          'w176178452',
          'L',
          {
            edge: [5, 1],
            depth: 7.84,
            eaves: 5.4,
            door: 6.93,
            wall: 'brick:#a8654c',
            paint: '#405c68',
            front: garage,
            lower: [[0.825, 2.7, 4, 2.15, 1.65]],
            upperWindows: [
              [0.15, 2, 3],
              [0.405, 1.74, 3],
              [0.61, 1.05, 2],
              [0.84, 2.22, 3],
            ],
            patches: [[0.295, 6.94, 2.75, 5.28, boards]],
            garden: 'beds',
            divider: 'hedge',
          },
        ],
        [
          'w176178439',
          'R',
          {
            edge: [5, 1],
            depth: 8.64,
            eaves: 5.5,
            door: 8.08,
            paint: '#644332',
            front: { eaves: 2.62, garage: true, paint: '#57718a' },
            lower: [[0.836, 2.66, 4]],
            upperWindows: [
              [0.143, 2.3, 3],
              [0.39, 1.7, 3],
              [0.605, 1.14, 2],
              [0.827, 2.35, 4],
            ],
            patches: [[0.705, 7.28, 2.68, 5.38, hung]],
            paving: 'block',
          },
        ],
        [
          'w176178438',
          'L',
          {
            edge: [5, 1],
            depth: 7.87,
            eaves: 5.4,
            door: 7.87,
            front: garage,
            wall: 'brick:#a27959',
            paint: '#384847',
            paving: 'gravel',
            lower: [[0.845, 2.65, 4]],
            upperWindows: [
              [0.147, 2.16, 3],
              [0.405, 2.36, 4],
              [0.615, 1.1, 2],
              [0.833, 2.22, 3],
            ],
            patches: [[0.29, 7.2, 2.63, 5.29, hung]],
            fences: [['hedge', [8.96, -9.72], [12.1, -10.1], 0.92]],
          },
        ],
      ],
    },
    // Two houses beyond the end of the mapped carriageway, at different
    // angles to it. Limit each drive to the edge of the turning place.
    {
      type: 'lowSemi',
      ...estate,
      homes: [
        [
          'w176178457',
          'L',
          {
            edge: 0,
            depth: 7.2,
            wall: 'brick:#a97756',
            eaves: 5,
            heads: [2.15, 4.73],
            plot: 11.65,
            drive: 'full',
            paving: 'block',
            door: 5.08,
            paint: white,
            lower: [
              [0.177, 3.42, 0],
              [0.751, 2.82, 4],
            ],
            upperWindows: [
              [0.145, 1.9, 3],
              [0.39, 1.22, 2],
              [0.61, 1.27, 2],
              [0.831, 2.43, 3],
            ],
            patches: [[0.71, 6.96, 2.6, 4.87, boards]],
            walls: {
              rear: {
                lower: [
                  [0.19, 2.24, 3],
                  [0.54, 2.71, 3, 2.13, 2.05],
                  [0.84, 1.61, 2],
                ],
                upper: [
                  [0.2, 2.1, 3],
                  [0.53, 1.5, 2],
                  [0.84, 2.3, 3],
                ],
              },
            },
          },
        ],
        [
          'w176178435',
          'L',
          {
            edge: [2, 6],
            main: [3.84, 9.93],
            depth: 10.03,
            eaves: 5.1,
            ridges: 'each',
            plot: 22.5,
            wall: 'brick:#925e48',
            door: 6.23,
            doorStyle: 'none',
            porch: 'none',
            heads: [2.18, 4.85],
            lower: [],
            upperWindows: [],
            front: {
              eaves: 5.14,
              ridge: 6.47,
              roof: 'cross',
              trim: white,
              paint: '#344d51',
              walls: {
                front: {
                  door: 0.85,
                  lower: [[0.348, 3.17, 4]],
                  upper: [
                    [0.28, 2.17, 3],
                    [0.697, 1.82, 3],
                  ],
                },
                right: {},
              },
            },
            side: { eaves: 2.59, walls: { front: {}, right: {} } },
            drive: 'none',
            footway: 4.1,
            crossing: 4.06,
            add: [
              { at: [10.14, 12.92, -0.17, 0], wing: { ...garage, eaves: 2.39 } },
              { at: [13.18, 15.96, -0.17, 0], wing: { ...garage, eaves: 2.39 } },
            ],
            fences: [['hedge', [-1.16, -15.3], [-1.16, -7.36], 1.06]],
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
