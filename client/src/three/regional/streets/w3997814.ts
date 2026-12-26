import type { HomeChange, Wing, Window } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Gough Way around the outside of the triangular green. The detached
// houses turn the corner on a pair of low, angled links. The kerb, grass
// island and separate footpath are already mapped in OSM (Dec 2026).
// EA 1 m height composite (2022) for the main roof ranges. The 11 Dec
// 2019 TL4055 samples show three narrow gables with low returns beside
// the cycle path. Bands of raised returns in the gardens suggest
// taller clipped edges near the southwest corner. Positions, trimming,
// shutters, windows and paths are estimates from the plans and the
// neighbouring north and east studies.
// South Newnham plan evidence, Area D, pp. 64–66, for the staggered plots,
// pitched roofs, partial paving and planting on this 1960s–70s estate.
// https://www.greatercambridgeplanning.org/media/qmdhk1wj/south-newnham-evidence-base-for-development-policies.pdf#page=64
const buff = 'gault:#b09c7c'
const red = 'brick:#9b634b'
const white = '#e8e6de'
const hung = 'tile:#5b4138'
const boards = 'board:#e8e6de'
const garage: Wing = { eaves: 2.58, garage: true, paint: white, trim: white }
const estate: HomeChange = {
  wall: buff,
  cover: 'concrete:#5f544a',
  crest: '#5a5047',
  trim: white,
  gutter: '#dedcd5',
  porch: 'canopy',
  hood: white,
  doorStyle: 'half',
  heads: [2.15, 4.98],
  thrift: true,
  flatBacks: true,
  front: garage,
  side: 2.58,
  garden: 'open',
  drive: 'garage',
  paving: 'tarmac',
  bins: false,
  crossing: 4.3,
}
const casements: Window[] = [
  [0.17, 1.7, 3],
  [0.44, 1.15, 2],
  [0.77, 2.1, 3],
]

export default {
  tarmac: true,
  homes: [
    // Above the corner, facing east.
    {
      type: 'lowSemi',
      ...estate,
      ridge: 6.4,
      homes: [
        [
          'w176195843',
          'R',
          {
            edge: [0, 2],
            depth: 9.45,
            eaves: 5.4,
            door: 7.54,
            crossing: 4.14,
            wall: red,
            lower: [[0.839, 2.7, 4, 2.15, 1.63]],
            upperWindows: [
              [0.146, 2.24, 3],
              [0.405, 1.54, 2],
              [0.607, 1.28, 2],
              [0.84, 2.32, 4],
            ],
            patches: [[0.32, 7.67, 2.71, 5.26, hung]],
            paint: '#633b32',
            fences: [
              ['hedge', [0.5, -10.18], [3.64, -10.15], 0.84],
              ['hedge', [0.24, -10.08], [0.3, -5.83], 1.16],
            ],
          },
        ],
        [
          'w176195879',
          'R',
          {
            edge: 0,
            main: [-0.12, 8.81],
            depth: 8.46,
            eaves: 5.5,
            door: 1.43,
            front: { ...garage, paint: '#65849b' },
            paint: '#415967',
            upperWindows: casements,
            lower: [[0.67, 2.81, 4]],
            patches: [[0.41, 6.9, 2.63, 5.36, boards]],
            plot: 13.4,
            paving: 'block',
            fences: [
              ['hedge', [-0.71, -4.32], [-0.43, -8.36], 1.82],
              ['hedge', [-0.39, -8.45], [-0.19, -12.05], 1.29],
              ['hedge', [0.04, -12], [2.35, -11.83], 1.13],
            ],
          },
        ],
      ],
    },
    // The two homes at the southwest corner share only the oblique
    // wall (edges 2 and 10). Keep both low roofs at the same nominal
    // height. The west drive joins the path via the south frontage.
    {
      type: 'lowSemi',
      ...estate,
      side: { eaves: 2.58, walls: { left: {}, right: {}, front: {} } },
      pipes: 'stack',
      homes: [
        [
          'w176195853',
          'L',
          {
            edge: 4,
            main: [-0.48, 11.98],
            depth: 9.17,
            eaves: 5.2,
            ridge: 6.5,
            wall: 'brick:#a97759',
            door: 1.86,
            paint: white,
            plot: 17.4,
            paving: 'gravel',
            lower: [
              [0.39, 1.76, 3],
              [0.782, 2.8, 4],
            ],
            upperWindows: [
              [0.14, 1.4, 2],
              [0.385, 2.06, 3],
              [0.61, 1.01, 2],
              [0.823, 2.37, 4],
            ],
            patches: [[0.34, 7.22, 2.67, 5.04, hung]],
            fences: [
              ['hedge', [7.05, -14.3], [10.4, -12.16], 1.42],
              ['hedge', [4.13, -15.78], [6.83, -14.38], 1.75],
              ['hedge', [10.74, -11.78], [11.32, -6.09], 1.63],
            ],
          },
        ],
        [
          'w176195866',
          'L',
          {
            edge: 6,
            main: [-3.64, 8.61],
            depth: 9.1,
            eaves: 5.5,
            ridge: 6.6,
            door: 1.38,
            paint: '#394d52',
            plot: 14.64,
            crossing: 3.94,
            paving: 'block',
            lower: [
              [0.464, 1.84, 3],
              [0.783, 2.09, 3],
            ],
            upperWindows: [
              [0.16, 1.47, 2],
              [0.458, 1.93, 3],
              [0.785, 2.22, 3],
            ],
            upper: boards,
            split: 2.68,
            side: {
              eaves: 2.58,
              paint: '#5b625e',
              walls: { front: { lower: [[0.48, 1.18, 2, 2.1, 0.75]] }, right: {} },
            },
          },
        ],
      ],
    },
    // From the bend towards the cycle path. Front garages with narrow
    // gables above the entrances. The last house stands deeply back.
    {
      type: 'lowSemi',
      ...estate,
      ridges: 'each',
      pipes: 'stack',
      upperWindows: casements,
      homes: [
        [
          'w176195870',
          'L',
          {
            edge: 5,
            main: [2.02, 8.87],
            depth: 10.99,
            eaves: 5.4,
            ridge: 6.6,
            door: 3.08,
            crossing: 3.75,
            wall: red,
            paint: white,
            paving: 'gravel',
            lower: [[0.745, 2.69, 4]],
            upperWindows: [
              [0.345, 1.62, 3],
              [0.54, 1.08, 2],
              [0.788, 2.07, 3],
            ],
            patches: [[0.419, 4.76, 2.72, 5.26, boards]],
            fences: [
              ['hedge', [4.76, -13.91], [8.07, -13.76], 0.89],
              ['hedge', [9.08, -11.92], [9.11, -7.86], 1.41],
              ['hedge', [9.19, -7.74], [9.31, -2.96], 1.03],
            ],
          },
        ],
        [
          'w176195849',
          'L',
          {
            edge: 5,
            main: [-0.06, 7.05],
            depth: 11.93,
            eaves: 5.24,
            ridge: 6.6,
            heads: [2.15, 4.91],
            door: 1.33,
            paint: '#395662',
            upper: hung,
            split: 2.67,
            // The path already reaches the kerb. Only the outside
            // corner of the garage drive continues in goughApproaches.
            plot: 15.26,
            lower: [[0.709, 2.72, 4, 2.16, 1.68]],
            upperWindows: [
              [0.2, 1.26, 2],
              [0.704, 2.53, 4],
            ],
            fences: [['hedge', [3.17, -3.98], [4.89, -3.69], 0.85]],
          },
        ],
        [
          'w176195862',
          'L',
          {
            edge: 5,
            main: [-0.05, 6],
            depth: 11.08,
            eaves: 5.3,
            ridge: 6.6,
            door: 1.22,
            paint: '#6e362b',
            wall: 'brick:#a87d58',
            paving: 'block',
            front: { ...garage, paint: '#56768e' },
            lower: [[0.69, 2.56, 4]],
            patches: [[0.5, 5.85, 2.64, 5.19, hung]],
            fences: [
              ['hedge', [2.9, -10.92], [5.43, -10.54], 0.91],
              ['hedge', [5.46, -10.28], [5.81, -5.79], 1.37],
            ],
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
