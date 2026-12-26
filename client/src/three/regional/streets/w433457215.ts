import type { HomeChange, Wing, Window } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Gough Way, north of the triangular green. The staggered line, two
// storeys and separate footpaths are in the December 2026 OSM extract.
// EA 1 m composite, 2022, gives the height ranges. Checked against
// TL4055, 11 Dec 2019, especially the shallow slopes and corner plots.
// Fit slopes to the eaves at the sides of the narrower gables and
// to the front wall below the cross-street ridges. Raised bands in
// the gardens suggest clipped edges and returns. Their heights and
// locations, like the garage roof joins, are estimates.
// The estate is principally mid 1960s to 1970s. Pitched roofs, open or
// hedged gardens and tree-lined verges in the South Newnham evidence, pp.
// 64–65. Brick colours, white joinery, panels and door positions estimated
// from the adjoining studies at the bend (w3997891) and in Wootton Way.
// https://www.greatercambridgeplanning.org/media/qmdhk1wj/south-newnham-evidence-base-for-development-policies.pdf#page=64
// https://media.onthemarket.com/properties/8699585/1310168341/document-0.pdf (2020)
const buff = 'gault:#b09c7c'
const warm = 'brick:#a97c5d'
const red = 'brick:#995f49'
const white = '#e8e6de'
const hung = 'tile:#5b4138'
const boards = 'board:#e8e6de'
const garage: Wing = { eaves: 2.62, garage: true, paint: white, trim: white }
const estate: HomeChange = {
  wall: buff,
  trim: white,
  gutter: '#dedcd5',
  cover: 'concrete:#5f544a',
  crest: '#5a5047',
  heads: [2.16, 5],
  tall: [1.36, 1.19],
  porch: 'canopy',
  hood: white,
  doorStyle: 'half',
  thrift: true,
  flatBacks: true,
  garden: 'open',
  drive: 'garage',
  paving: 'tarmac',
  bins: false,
  crossing: 4.3,
}
const three: Window[] = [
  [0.17, 1.82, 3],
  [0.46, 1.22, 2],
  [0.78, 2.52, 4],
]
const picture: Window[] = [[0.69, 2.73, 4, 2.16, 1.68]]
// The long garages beside the first three gables stand well back. A
// smaller window at the far end lights the space beside the shutter.
const recessed: Wing = {
  eaves: 2.58,
  paint: white,
  trim: white,
  walls: {
    front: {
      lower: [
        [0.23, 1.56, 2],
        [0.75, 2.48, 0],
      ],
    },
    left: {},
    right: {},
  },
}

export default {
  tarmac: true,
  homes: [
    // West side above Penarth Place. At Wootton Way the survey puts a
    // low flat wing ahead of a long ridge. The next gables turn 90°.
    {
      type: 'lowSemi',
      ...estate,
      ridges: 'each',
      drive: 'side',
      lower: picture,
      upperWindows: three,
      homes: [
        [
          'w176195855',
          'L',
          {
            road: 'w3997877',
            edge: [0, 2],
            main: [-0.09, 11.31],
            depth: 8.32,
            eaves: 5.6,
            ridge: 6.8,
            ridges: 'along',
            door: 7.11,
            drive: 'none',
            doorStyle: 'none',
            porch: 'none',
            paint: '#4c6065',
            front: {
              eaves: 2.58,
              walls: { front: { door: 0.188, lower: [[0.329, 0.91, 2]] } },
            },
            side: { eaves: 2.58, walls: { front: {} } },
            add: [
              { at: [9.12, 11.82, -2.76, -2.6], wing: { ...garage, eaves: 2.38 } },
              { at: [11.82, 14.52, -2.76, -2.6], wing: { ...garage, eaves: 2.38 } },
            ],
            lower: [[0.185, 2.65, 4]],
            upperWindows: [
              [0.123, 1.79, 3],
              [0.327, 2.31, 3],
              [0.509, 1.16, 2],
              [0.641, 1.94, 3],
            ],
            patches: [[0.515, 6.08, 2.66, 5.51, boards]],
            fences: [
              ['hedge', [0.49, -10.4], [3.45, -9.93], 1.32],
              ['hedge', [3.54, -9.92], [5.48, -9.54], 0.92],
              ['hedge', [15.09, -7.4], [15.05, -3.11], 1.94],
            ],
          },
        ],
        [
          'w176195882',
          'L',
          {
            edge: 2,
            main: [-0.12, 8.65],
            depth: 10.8,
            eaves: 5.18,
            ridge: 6.98,
            heads: [2.15, 4.87],
            door: 1.2,
            wall: red,
            side: recessed,
            paint: '#734037',
            paving: 'block',
            upper: hung,
            split: 2.68,
            fences: [
              ['hedge', [3.29, -7.56], [5.02, -7.81], 1.06],
              ['hedge', [5.13, -7.85], [8.02, -8.58], 0.86],
            ],
          },
        ],
        [
          'w176195885',
          'R',
          {
            edge: 0,
            main: [-0.15, 8.22],
            depth: 11.7,
            eaves: 5.26,
            ridge: 6.93,
            heads: [2.15, 4.94],
            door: 1.37,
            crossing: 4.14,
            side: {
              eaves: 2.58,
              paint: '#637e8a',
              walls: {
                front: {
                  lower: [
                    [0.22, 2.52, 0],
                    [0.76, 1.54, 2],
                  ],
                },
                right: {},
              },
            },
            patches: [[0.66, 5.25, 2.68, 5.16, hung]],
            paint: white,
            lower: [
              [0.67, 2.8, 4],
              [0.33, 0.84, 1, 2.16, 0.74],
            ],
          },
        ],
      ],
    },
    // The next two reverse the low projecting hall and double garage.
    {
      type: 'lowSemi',
      ...estate,
      drive: 'none',
      doorStyle: 'none',
      porch: 'none',
      pipes: 'stack',
      homes: [
        [
          'w176195867',
          'L',
          {
            edge: [2, 4],
            main: [2.16, 14.56],
            depth: 7.96,
            eaves: 5.3,
            ridge: 6.8,
            door: 8.8,
            wall: warm,
            lower: [[0.847, 2.72, 4]],
            upperWindows: [
              [0.255, 1.94, 3],
              [0.47, 1.67, 3],
              [0.644, 1.32, 2],
              [0.84, 2.46, 4],
            ],
            patches: [[0.4, 7, 2.7, 5.24, boards]],
            front: { eaves: 2.6, paint: '#724038', walls: { front: { door: 0.88, lower: [[0.66, 1.25, 2]] } } },
            add: [
              { at: [0.17, 2.89, -3.41, -3.26], wing: { ...garage, eaves: 2.38 } },
              { at: [2.89, 5.61, -3.41, -3.26], wing: { ...garage, eaves: 2.38 } },
            ],
            fences: [
              ['hedge', [10.51, -8.09], [12.79, -8.14], 1.14],
              ['hedge', [12.88, -8.15], [14.09, -8.22], 1.51],
            ],
          },
        ],
        [
          'w176195854',
          'L',
          {
            edge: [0, 2],
            main: [-0.13, 12.43],
            depth: 7.62,
            eaves: 5.5,
            ridge: 6.9,
            door: 6.17,
            wall: red,
            lower: [[0.16, 2.62, 4]],
            paving: 'block',
            upperWindows: [
              [0.14, 2.52, 4],
              [0.365, 1.2, 2],
              [0.54, 1.83, 3],
              [0.718, 1.72, 3],
            ],
            patches: [[0.565, 7.24, 2.66, 5.34, hung]],
            front: { eaves: 2.6, paint: white, walls: { front: { door: 0.12, lower: [[0.32, 1.31, 2]] } } },
            add: [
              { at: [9.46, 12.16, -3, -2.85], wing: { ...garage, eaves: 2.4 } },
              { at: [12.16, 14.86, -3, -2.85], wing: { ...garage, eaves: 2.4 } },
            ],
            fences: [
              ['hedge', [7.57, -11.09], [8.78, -10.91], 1.11],
              ['hedge', [0.67, -10.84], [2.6, -10.6], 0.91],
            ],
          },
        ],
      ],
    },
    {
      type: 'lowSemi',
      ...estate,
      homes: [
        [
          'w176195847',
          'L',
          {
            edge: 2,
            main: [-0.09, 8.22],
            depth: 10.9,
            ridges: 'each',
            drive: 'side',
            eaves: 5.19,
            ridge: 7.02,
            heads: [2.15, 4.85],
            door: 1.41,
            wall: warm,
            paint: '#3e5b62',
            side: recessed,
            lower: picture,
            upperWindows: three,
            upper: boards,
            split: 2.74,
          },
        ],
      ],
    },
    // West side to the green. The garages now stand forward of the
    // house. The first two also have rear rooms.
    {
      type: 'lowSemi',
      ...estate,
      door: 1.28,
      front: garage,
      side: 2.62,
      ridges: 'each',
      pipes: 'stack',
      lower: picture,
      upperWindows: three,
      homes: [
        [
          'w176195848',
          'L',
          {
            edge: 6,
            main: [-1.72, 6.6],
            depth: 11.69,
            eaves: 5.32,
            ridge: 6.48,
            heads: [2.15, 4.94],
            wall: 'brick:#986448',
            paint: white,
            upper: boards,
            split: 2.7,
            rear: { eaves: 2.64, ridge: 3.32, roof: 'lean', glazed: true },
            paving: 'gravel',
            fences: [
              ['hedge', [7.13, -4.53], [7.02, -10.58], 1.34],
              ['hedge', [6.77, -10.61], [5.71, -10.5], 1.02],
            ],
          },
        ],
        [
          'w176195869',
          'L',
          {
            edge: 6,
            main: [-0.18, 8.13],
            depth: 11.24,
            eaves: 5.1,
            ridge: 6.4,
            heads: [2.14, 4.82],
            paint: '#423932',
            patches: [[0.65, 5.34, 2.67, 5, hung]],
            rear: { eaves: 2.6, ridge: 3.27, roof: 'lean' },
            fences: [
              ['hedge', [2.85, -10.64], [7.21, -10.56], 0.82],
              ['hedge', [7.16, -10.39], [7.28, -5.53], 1.07],
            ],
          },
        ],
        [
          'w176195840',
          'L',
          {
            edge: 4,
            main: [-1.48, 6.38],
            depth: 10.53,
            eaves: 5.13,
            ridge: 6.68,
            heads: [2.15, 4.82],
            wall: warm,
            front: { ...garage, paint: '#54768a' },
            paint: '#4b6472',
            paving: 'block',
            patches: [[0.36, 4.46, 2.76, 5.05, boards]],
            upperWindows: [
              [0.18, 1.5, 2],
              [0.665, 2.47, 4],
            ],
            fences: [
              ['hedge', [5.87, -1.17], [5.56, -5.66], 1.97],
              ['hedge', [5.56, -5.78], [5.29, -10.83], 1.32],
              ['hedge', [2.79, -10.84], [4.71, -10.89], 0.91],
            ],
          },
        ],
        [
          'w176195845',
          'L',
          {
            edge: 4,
            main: [-1.4, 6.8],
            depth: 11.47,
            eaves: 5.04,
            ridge: 6.57,
            heads: [2.15, 4.76],
            wall: red,
            upper: hung,
            split: 2.72,
            paint: white,
            lower: [[0.693, 2.54, 3]],
            fences: [['hedge', [5.71, -0.75], [5.66, -3.96], 1.42]],
          },
        ],
        // The summary gives a single 5.7 m level. In the underlying 1 m
        // samples the roof rises to 6.3 m about 5 m behind the front,
        // including the part immediately behind the low garage.
        [
          'w176195859',
          'R',
          {
            edge: [0, 2],
            main: [-0.1, 12.16],
            depth: 8.86,
            eaves: 5.2,
            ridge: 6.3,
            ridgeAt: 5.16,
            heads: [2.16, 4.91],
            door: 4.83,
            lower: [
              [0.655, 1.69, 3],
              [0.848, 1.82, 3],
            ],
            upperWindows: [
              [0.148, 2.22, 3],
              [0.394, 1.12, 2],
              [0.601, 1.93, 3],
              [0.845, 2.34, 4],
            ],
            ridges: 'along',
            paint: '#574837',
            paving: 'block',
            plot: 12.46,
            patches: [[0.69, 4.96, 2.68, 5.11, boards]],
            fences: [
              ['hedge', [0.44, -8.76], [1.38, -10.23], 1.68],
              ['hedge', [1.47, -10.28], [3.74, -10.21], 1.2],
            ],
          },
        ],
      ],
    },
    // The mapped address of this corner house is Gough Way. The front
    // faces the separate pavement on edge 6. The long return looks up
    // Penarth Place. The 1 m cells show a low front and a 7 m ridge
    // behind, although the summary has no single fit for this outline.
    {
      type: 'lowSemi',
      ...estate,
      homes: [
        [
          'w176193841',
          'L',
          {
            edge: [6, 0],
            main: [3.22, 15.68],
            depth: 8.6,
            eaves: 5.27,
            ridge: 6.98,
            drive: 'none',
            door: 8.43,
            doorStyle: 'none',
            porch: 'none',
            paint: white,
            garden: 'open',
            paving: 'block',
            wall: 'brick:#935641',
            upper: 'tile:#73483b',
            split: 2.71,
            lower: [[0.892, 2.32, 3]],
            upperWindows: [
              [0.296, 1.82, 3],
              [0.478, 2.14, 3],
              [0.67, 1.25, 2],
              [0.865, 2.41, 4],
            ],
            front: {
              eaves: 2.59,
              walls: {
                front: {
                  door: 0.69,
                  lower: [
                    [0.556, 1.3, 2],
                    [0.866, 1.9, 3],
                  ],
                },
                left: {},
              },
            },
            add: [
              { at: [0.42, 3.17, -3.12, -2.96], wing: { ...garage, eaves: 2.4 } },
              { at: [3.17, 5.92, -3.12, -2.96], wing: { ...garage, eaves: 2.4 } },
            ],
            side: {
              eaves: 2.75,
              walls: {
                left: {
                  lower: [
                    [0.37, 1.22, 2, 2.15, 0.78],
                    [0.76, 1.33, 2, 2.15, 0.78],
                  ],
                },
              },
            },
            rear: { eaves: 2.86, glazed: true },
            walls: {
              left: {
                upper: [
                  [0.25, 1.37, 2],
                  [0.72, 2.03, 3],
                ],
              },
            },
            fences: [
              ['hedge', [11.46, -7.41], [15.24, -7.48], 1.04],
              ['hedge', [15.32, -7.37], [15.26, -4.98], 1.62],
            ],
          },
        ],
      ],
    },
    // Opposite side below the Penarth corner, looking back across the
    // separate path. The right-hand wing of the first house is mirrored
    // at the two further south.
    {
      type: 'lowSemi',
      ...estate,
      front: garage,
      homes: [
        [
          'w176193797',
          'R',
          {
            edge: [2, 4],
            depth: 8.65,
            eaves: 5.13,
            ridge: 6.81,
            heads: [2.15, 4.8],
            door: 7.49,
            wall: red,
            paint: white,
            paving: 'block',
            lower: [[0.84, 2.62, 4]],
            upperWindows: [
              [0.14, 2.1, 3],
              [0.392, 1.72, 3],
              [0.62, 1.12, 2],
              [0.837, 2.2, 3],
            ],
            patches: [[0.31, 7.46, 2.62, 5.03, hung]],
            garden: 'beds',
          },
        ],
        [
          'w176193829',
          'L',
          {
            edge: [4, 0],
            depth: 8.27,
            eaves: 5.25,
            ridge: 6.8,
            heads: [2.15, 4.93],
            door: 8.22,
            wall: warm,
            paint: '#3c5558',
            lower: [[0.85, 2.44, 3]],
            upperWindows: [
              [0.15, 2.02, 3],
              [0.38, 1.56, 3],
              [0.61, 1.2, 2],
              [0.85, 2.4, 3],
            ],
            patches: [[0.69, 7.34, 2.68, 5.15, boards]],
            fences: [
              ['hedge', [-0.78, -1.2], [-0.81, -4.7], 1.68],
              ['hedge', [-0.79, -4.84], [0.05, -7.66], 1.09],
            ],
          },
        ],
        [
          'w176193852',
          'L',
          {
            edge: [5, 1],
            depth: 6.96,
            eaves: 5.16,
            ridge: 6.58,
            heads: [2.15, 4.85],
            door: 7.65,
            // Carry the apron to the footway as it turns at the green.
            crossing: 3.87,
            front: { ...garage, paint: '#537183' },
            paint: '#375564',
            lower: [[0.84, 2.2, 3]],
            upperWindows: [
              [0.145, 1.91, 3],
              [0.415, 2.16, 3],
              [0.632, 1.09, 2],
              [0.85, 2.23, 3],
            ],
            upper: hung,
            split: 2.67,
            fences: [['hedge', [8.95, -8.62], [11.19, -8.17], 0.91]],
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
