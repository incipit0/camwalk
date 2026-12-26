import type { HomeChange, HomeOptions, Wing } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Penarth Place, continuing the low roofs and white verges of w433137102.
// Footprints and garages from OSM, Dec 2026. Heights from the EA 1 m
// composite (2022). The TL4055 cells from 11 Dec 2019 give 2.5–2.7 m
// for the paired garage roofs. Meet between the two at 2.6 m.
// The 2020 brochure for a corner house here shows a light projecting
// entrance, a red tile-hung upper floor and paired white garage doors.
// https://media.onthemarket.com/properties/8699585/1310168341/document-0.pdf
// Its exact plot is uncertain. Colours, windows, garden edges and the
// single-storey parts of the stepped plans are estimates.
const red = 'brick:#84584a'
const hung = 'tile:#4f3f39'
const white = '#ecebe5'
const estate: HomeChange = {
  wall: red,
  cover: 'concrete:#67594d',
  crest: '#5f5247',
  trim: white,
  gutter: '#dedcd5',
  frame: '#f0efea',
  thrift: true,
  flatBacks: true,
  heads: [2.15, 5],
  tall: [1.3, 1.15],
  garden: 'open',
  drive: 'none',
  paving: 'block',
  bins: false,
  footway: 4.44,
  crossing: 4.43,
  porch: 'canopy',
  hood: white,
  doorStyle: 'half',
}
// Door leaves sit just ahead of the brick wing. Give each its own drive.
function garages(left: number, front: number): NonNullable<HomeOptions['add']> {
  const wing: Wing = { eaves: 2.38, garage: true, trim: white, paint: white }
  return [
    { at: [left, left + 2.72, front - 0.16, front], wing },
    { at: [left + 2.72, left + 5.44, front - 0.16, front], wing },
  ]
}
export default {
  tarmac: true,
  homes: [
    // Two houses behind the free-standing garages. Keep their garden
    // paths on the outsides of the shared drive, clear of the doors.
    {
      type: 'lowSemi',
      ...estate,
      edge: 3,
      homes: [
        [
          'w176193856',
          'L',
          {
            depth: 8.84,
            eaves: 5.2,
            ridge: 6.8,
            door: 6.75,
            porch: 'glazed',
            porchBase: 'gault:#cfbc97',
            paint: '#415e66',
            wall: 'brick:#935e49',
            lower: [
              [0.15, 2.42, 4],
              [0.34, 1.82, 3],
              [0.84, 2.25, 3],
            ],
            upperWindows: [
              [0.13, 2.12, 3],
              [0.35, 1.85, 3],
              [0.57, 1.18, 2],
              [0.81, 2.52, 4],
            ],
            patches: [[0.28, 7.3, 2.65, 5.04, 'tile:#795240']],
            walls: {
              left: {
                lower: [
                  [0.32, 1.8, 3],
                  [0.76, 1.2, 2],
                ],
                upper: [
                  [0.28, 1.22, 2],
                  [0.69, 1.52, 2],
                ],
              },
            },
            fences: [['hedge', [0.5, -9.8], [5.4, -9.5], 0.76]],
          },
        ],
        [
          'w176193825',
          'L',
          {
            depth: 8.45,
            eaves: 5.7,
            ridge: 6.9,
            door: 4.87,
            paint: white,
            paving: 'tarmac',
            lower: [
              [0.15, 1.85, 3],
              [0.75, 2.85, 4, 2.15, 1.8],
            ],
            upperWindows: [
              [0.14, 2.12, 3],
              [0.37, 1.16, 2],
              [0.58, 1.72, 3],
              [0.81, 2.38, 4],
            ],
            upper: hung,
            split: 2.72,
            fences: [['hedge', [7.5, -8.95], [12.3, -8.46], 0.68]],
          },
        ],
      ],
    },
    {
      type: 'garage',
      edge: 3,
      wall: red,
      eaves: 2.6,
      ridge: 2.6,
      trim: white,
      paint: white,
      garden: 'open',
      drive: 'full',
      paving: 'block',
      bins: false,
      homes: [
        ['w176193788', 'C'],
        ['w433968976', 'C', { paving: 'tarmac' }],
      ],
    },
    // Low entrance and garage wings alternate sides on the north row.
    {
      type: 'lowSemi',
      ...estate,
      edge: [7, 1],
      ridge: 7.1,
      porch: 'none',
      doorStyle: 'none',
      pipes: 'stack',
      homes: [
        [
          'w176193823',
          'L',
          {
            main: [-0.06, 12.4],
            depth: 8.45,
            eaves: 5.7,
            door: 8.06,
            lower: [
              [0.14, 2.62, 4],
              [0.34, 1.66, 3],
            ],
            upperWindows: [
              [0.12, 2.1, 3],
              [0.3, 1.15, 2],
              [0.5, 1.62, 3],
              [0.69, 2.3, 4],
            ],
            patches: [[0.31, 9.3, 2.64, 5.52, hung]],
            front: {
              eaves: 2.56,
              trim: white,
              paint: '#613435',
              walls: { front: { door: 0.15, lower: [[0.27, 0.54, 1]] } },
            },
            add: garages(9.47, -2.98),
            fences: [['hedge', [0.35, -4.66], [5.55, -4.96], 0.65]],
          },
        ],
        [
          'w176193820',
          'L',
          {
            main: [2.8, 15.78],
            depth: 9.34,
            eaves: 5.7,
            door: 6.83,
            lower: [
              [0.63, 1.92, 3],
              [0.85, 2.64, 4],
            ],
            upperWindows: [
              [0.29, 1.92, 3],
              [0.47, 1.45, 2],
              [0.65, 1.4, 2],
              [0.85, 2.42, 4],
            ],
            patches: [[0.74, 7.95, 2.62, 5.5, 'tile:#69483b']],
            front: {
              eaves: 2.58,
              trim: white,
              paint: white,
              walls: { front: { door: 0.87, lower: [[0.761, 0.43, 1]] } },
            },
            add: garages(0.22, -2.55),
            paving: 'tarmac',
          },
        ],
        [
          'w176193808',
          'L',
          {
            depth: 9.1,
            eaves: 5.9,
            door: 7.82,
            wall: 'brick:#76564a',
            upper: hung,
            split: 2.75,
            lower: [
              [0.12, 2.28, 3],
              [0.31, 1.86, 3],
            ],
            upperWindows: [
              [0.12, 2.42, 4],
              [0.31, 1.8, 3],
              [0.5, 1.12, 2],
              [0.68, 1.84, 3],
              [0.88, 2.12, 3],
            ],
            front: {
              eaves: 2.61,
              trim: white,
              paint: '#425449',
              walls: { front: { door: 0.15, lower: [[0.29, 0.78, 1]] } },
            },
            add: garages(9.54, -2.87),
            rear: { eaves: 5.32, ridge: 6.05, roof: 'gable' },
            fences: [['hedge', [0.25, -5], [4.86, -5.1], 0.86]],
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
