import type { HomeChange, HomeOptions, Window, Wing } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Wootton Way, from the Gough Way fork to the houses in w3997834.
// OSM Dec 2026 gives the stepped plans and the detached pair of garages.
// EA 1 m composite (2022) for the rooflines. The 11 Dec 2019 TL4055
// cells put the garage pair at 2.4 m. The wing heights and the
// split between hung tiles and brick are estimates. Doors, windows and
// planting follow nearby examples. Roof lights are inferred from one
// mapped roof level on w176193805.
// South Newnham plan evidence, pp. 64–65, and an early 1970s house in
// Penarth Place (2020 brochure) for the flat entrances and white doors.
// https://www.greatercambridgeplanning.org/media/qmdhk1wj/south-newnham-evidence-base-for-development-policies.pdf#page=64
// https://media.onthemarket.com/properties/8699585/1310168341/document-0.pdf
const red = 'brick:#84584a'
const hung = 'tile:#54433c'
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
  porch: 'none',
  doorStyle: 'none',
  bins: false,
  garden: 'open',
  drive: 'none',
  paving: 'block',
  footway: 4.44,
  crossing: 4.43,
  pipes: 'stack',
}
// A pair of doors on the forward edge of the low wing. The little
// difference between footway and crossing carries a drive to each door.
function pair(
  left: number,
  front: number,
  paint: HomeOptions['paint'] = white
): NonNullable<HomeOptions['add']> {
  const wing: Wing = { eaves: 2.4, trim: white, garage: true, paint }
  return [
    { at: [left, left + 2.7, front - 0.16, front], wing },
    { at: [left + 2.7, left + 5.4, front - 0.16, front], wing },
  ]
}
const entry = (door: number, paint: HomeOptions['paint'], lower: Window[]): Wing => ({
  eaves: 2.63,
  trim: white,
  paint,
  walls: { front: { door, lower }, left: {}, right: {} },
})

export default {
  tarmac: true,
  homes: [
    // North side, looking towards the sports ground.
    {
      type: 'lowSemi',
      ...estate,
      homes: [
        [
          'w176193834',
          'L',
          {
            edge: 3,
            depth: 8,
            eaves: 5.3,
            ridge: 6.9,
            door: 5.65,
            crossing: 4.15,
            doorStyle: 'half',
            porch: 'canopy',
            hood: white,
            paint: '#466875',
            lower: [
              [0.19, 2.35, 3],
              [0.78, 2.72, 4, 2.15, 1.74],
            ],
            upperWindows: [
              [0.12, 1.85, 3],
              [0.35, 1.2, 2],
              [0.56, 1.35, 2],
              [0.81, 2.5, 4],
            ],
            patches: [[0.67, 8.3, 2.6, 5.16, hung]],
            fences: [['hedge', [7.6, -9.1], [12.1, -8.15], 0.78]],
          },
        ],
        [
          'w176193860',
          'L',
          {
            edge: [9, 1],
            main: [2.82, 14.8],
            depth: 8.2,
            eaves: 5.7,
            ridge: 6.9,
            door: 8.42,
            paint: white,
            lower: [[0.84, 2.6, 4]],
            upperWindows: [
              [0.29, 1.75, 3],
              [0.51, 2.25, 3],
              [0.72, 1.15, 2],
              [0.89, 2.1, 3],
            ],
            patches: [[0.45, 7.3, 2.58, 5.5, hung]],
            front: entry(0.84, white, [[0.65, 1.05, 2]]),
            add: pair(0.15, -2.47),
            rear: { eaves: 2.67, glazed: true },
            fences: [['hedge', [10.6, -5.6], [14.5, -5.6], 0.82]],
          },
        ],
      ],
    },
    // Across the road. The corner block has a long low return beside
    // the separate path along Gough Way. Face its garages up Wootton Way.
    {
      type: 'lowSemi',
      ...estate,
      homes: [
        [
          'w176193835',
          'L',
          {
            edge: [3, 5],
            main: [-0.09, 12.85],
            depth: 8.5,
            eaves: 5.5,
            ridge: 7,
            door: 9.15,
            wall: 'brick:#94654f',
            lower: [
              [0.072, 1.85, 3],
              [0.193, 1.2, 2],
              [0.301, 1.7, 3],
            ],
            upperWindows: [
              [0.08, 1.9, 3],
              [0.25, 2.3, 4],
              [0.42, 1.35, 2],
              [0.55, 2, 3],
            ],
            patches: [[0.19, 7.55, 2.6, 5.33, hung]],
            front: entry(0.15, '#604339', [[0.34, 1.6, 2]]),
            add: pair(13.73, -3.42),
            side: { eaves: 2.63, walls: { right: { lower: [[0.5, 1.25, 2, 2.1, 0.66]] } } },
            walls: {
              right: {
                upper: [
                  [0.35, 1.25, 2],
                  [0.77, 1.7, 3],
                ],
              },
            },
            fences: [['hedge', [0.35, -6], [5.8, -7.1], 0.88]],
          },
        ],
        [
          'w176193817',
          'L',
          {
            edge: [3, 5],
            main: [2.54, 14],
            depth: 8,
            eaves: 5.7,
            ridge: 6.9,
            door: 8.51,
            // Meet the pavement at the door. The drives need a longer
            // taper at this bend, continued separately in goughApproaches.
            crossing: 4.06,
            lower: [[0.85, 2.48, 4]],
            upperWindows: [
              [0.28, 1.8, 3],
              [0.45, 1.1, 2],
              [0.62, 1.22, 2],
              [0.84, 2.67, 4],
            ],
            patches: [[0.73, 7.3, 2.66, 5.52, 'tile:#63483e']],
            front: entry(0.88, '#3d5950', [[0.66, 1.15, 2]]),
            add: pair(0.1, -2.86),
            paving: 'tarmac',
          },
        ],
        [
          'w176193805',
          'L',
          {
            edge: [3, 5],
            main: [-0.08, 12.04],
            depth: 7.8,
            eaves: 5,
            ridge: 7,
            door: 6.09,
            lower: [[0.16, 2.63, 4]],
            upperWindows: [
              [0.15, 2.4, 4],
              [0.35, 1.12, 2],
              [0.53, 1.8, 3],
              [0.71, 1.7, 3],
            ],
            upper: hung,
            split: 2.62,
            heads: [2.1, 4.7],
            loft: ['lights'],
            roofLights: [0.25, 0.63],
            front: entry(0.13, '#813b33', [[0.31, 1.16, 2]]),
            add: pair(9.04, -3.05),
            fences: [['hedge', [0.45, -9.43], [4.35, -9.46], 0.76]],
          },
        ],
        [
          'w176193830',
          'L',
          {
            edge: [3, 5],
            main: [2.16, 15.1],
            depth: 9.1,
            eaves: 5.6,
            ridge: 7,
            door: 7.07,
            wall: 'brick:#916450',
            lower: [
              [0.68, 1.7, 3],
              [0.87, 2.4, 3],
            ],
            upperWindows: [
              [0.24, 1.65, 3],
              [0.43, 1.12, 2],
              [0.64, 1.98, 3],
              [0.86, 2.4, 4],
            ],
            patches: [[0.41, 7.7, 2.63, 5.36, hung]],
            front: entry(0.85, white, [[0.73, 0.56, 1]]),
            add: pair(0.2, -2.57, '#687d88'),
          },
        ],
      ],
    },
    // Separate doors on either side of the party wall, sharing a flat roof.
    // The pavement bends away farther across the eastern apron.
    {
      type: 'garage',
      edge: 3,
      wall: red,
      paint: white,
      trim: white,
      eaves: 2.4,
      ridge: 2.4,
      drive: 'full',
      paving: 'block',
      garden: 'open',
      bins: false,
      homes: [
        ['w176193849', 'C', { crossing: 4.41 }],
        ['w433968973', 'C', { crossing: 4.17, paint: '#e1dfd6' }],
      ],
    },
  ],
} satisfies StreetStudy
