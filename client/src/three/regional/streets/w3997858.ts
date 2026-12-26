import type { HomeChange, HomeOptions, Window, Wing } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Gough Way between the two cycle links and the houses in w3997891.
// The front lines, garages and extensions follow the December 2026 OSM
// plans. EA 1 m composite (2022), TL4055 flown on 11 December 2019, for
// the eaves, ridges and relative heights of the more complex wings. The
// north row generally has lower ridges than the row opposite. Fit the
// pitched roof planes back to the walls for the height of the eaves.
// The April 2026 panorama looking east by the cycle path shows a pair
// of green doors under a shared tiled hip, pale fascias, cream render,
// buff brick gables and thick hedges on the north side. Exact colours,
// openings, roof joins and garden edges remain estimates.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=nJmRoyIK5Agj7Ze3CAe35Q&heading=100.27
//
// South Newnham plan evidence, pp. 64–66. Detached houses from the mid
// 1960s, long open or hedged gardens, grass strips and trees by the paths.
// https://www.greatercambridgeplanning.org/media/qmdhk1wj/south-newnham-evidence-base-for-development-policies.pdf#page=64
// The 2017 and c. 2018 particulars describe the south row's broad metal
// windows, canopied entries, brick, weatherboarding and integral garages.
// https://media.onthemarket.com/properties/3411481/401482484/document-0.pdf
// https://media.onthemarket.com/properties/4779156/683236433/document-0.pdf
// Cambridge City Council, 30 October 2008, 08/1296/FUL. Pale brick, render,
// concrete tiles and the garages linking two houses on the south side.
// https://democracy.cambridge.gov.uk/Data/West%20Central%20Area%20Committee/20081030/Agenda/Item%209.4%20-%2031%20Gough%20Way%2C%20Cambridge.pdf
const buff = 'gault:#b09c7c'
const warm = 'brick:#a97c5d'
const red = 'brick:#a8654c'
const white = '#e8e6de'
const hung = 'tile:#5b4138'
const boards = 'board:#e8e6de'
const garage: Wing = { eaves: 2.62, garage: true, paint: white, trim: white }
const blue: Wing = { ...garage, paint: '#637f90' }
// Keep both drives. The shared hip in goughGardens covers the two
// garage ceilings and the low side rooms behind them.
const green: Wing = { ...garage, eaves: 2.42, paint: '#31533f', wall: buff }
const store: Wing = { eaves: 2.42, wall: buff, walls: { front: {}, left: {}, right: {} } }
const estate: HomeChange = {
  wall: buff,
  trim: white,
  gutter: '#dedcd5',
  cover: 'concrete:#5f544a',
  crest: '#5a5047',
  heads: [2.15, 4.98],
  tall: [1.35, 1.19],
  doorStyle: 'half',
  porch: 'canopy',
  hood: white,
  thrift: true,
  flatBacks: true,
  garden: 'open',
  drive: 'garage',
  paving: 'tarmac',
  bins: false,
  crossing: 4.3,
}
const casements: Window[] = [
  [0.14, 2.08, 3],
  [0.39, 1.74, 3],
  [0.593, 1.15, 2],
  [0.827, 2.51, 4],
]
const broad: Window[] = [
  [0.16, 2.26, 3],
  [0.484, 2.38, 4],
  [0.813, 2.68, 4],
]
const picture: Window[] = [[0.819, 2.71, 4, 2.15, 1.69]]
// Two shutters just in front of the brickwork. Bring a drive to each,
// leaving an independent path to the entrance between projecting wings.
function doubleGarage(
  left: number,
  front: number,
  wide: number,
  paint: HomeOptions['paint'] = white
): NonNullable<HomeOptions['add']> {
  const wing: Wing = { eaves: 2.39, garage: true, paint, trim: white }
  return [
    { at: [left, left + wide, front - 0.17, front], wing },
    { at: [left + wide, left + wide * 2, front - 0.17, front], wing },
  ]
}

export default {
  tarmac: true,
  homes: [
    // North side, from the island to the path across to Wootton Way.
    {
      type: 'lowSemi',
      ...estate,
      upperWindows: casements,
      lower: picture,
      homes: [
        [
          'w176193845',
          'R',
          {
            edge: [5, 1],
            depth: 7.65,
            eaves: 5.28,
            ridge: 6.73,
            door: 7.81,
            wall: warm,
            paint: '#3d5e6b',
            front: garage,
            patches: [[0.328, 7.85, 2.71, 5.19, boards]],
            overhang: 0.31,
          },
        ],
        [
          'w176193790',
          'L',
          {
            edge: [7, 1],
            depth: 8.44,
            eaves: 5.15,
            ridge: 6.72,
            heads: [2.15, 4.84],
            door: 8.06,
            paint: white,
            upper: hung,
            split: 2.76,
            front: blue,
            upperWindows: [
              [0.151, 1.9, 3],
              [0.407, 2.29, 3],
              [0.635, 1.1, 2],
              [0.843, 2.28, 3],
            ],
            rear: { eaves: 2.68, ridge: 3.4, roof: 'lean' },
            garden: 'beds',
            divider: 'hedge',
            paving: 'block',
          },
        ],
        [
          'w176193792',
          'L',
          {
            edge: [5, 1],
            main: [5.71, 13.65],
            depth: 10.25,
            eaves: 5.3,
            ridge: 6.8,
            ridges: 'each',
            upperWindows: [
              [0.522, 1.37, 2],
              [0.698, 1.54, 3],
              [0.87, 2.1, 3],
            ],
            door: 7.78,
            wall: red,
            paint: '#4e5558',
            drive: 'none',
            paving: 'block',
            // The lower of two parallel ridges continues over the garage.
            front: {
              eaves: 5.14,
              ridge: 6.2,
              roof: 'gable',
              walls: {
                front: {
                  upper: [
                    [0.29, 1.73, 3],
                    [0.706, 1.91, 3],
                  ],
                },
                left: {},
                right: {},
              },
            },
            side: {
              eaves: 5.14,
              ridge: 6.2,
              roof: 'cross',
              walls: {
                front: {},
                left: {
                  upper: [
                    [0.3, 1.24, 2],
                    [0.69, 1.58, 3],
                  ],
                },
              },
            },
            add: doubleGarage(0.39, -4.81, 2.78),
            patches: [[0.661, 8.76, 2.68, 5.2, hung]],
            overhang: 0.3,
          },
        ],
        [
          'w176193853',
          'R',
          {
            edge: [7, 1],
            depth: 7.73,
            main: [-0.11, 11.12],
            eaves: 5.21,
            ridge: 6.84,
            heads: [2.15, 4.91],
            door: 6.96,
            // The 2.7 m garage roof turns the corner down the path.
            front: { eaves: 2.69, walls: { front: {}, right: {} } },
            side: { eaves: 2.69, walls: { front: {}, right: { lower: [[0.62, 1.1, 2, 2.17, 0.72]] } } },
            drive: 'none',
            add: doubleGarage(7.64, -4.26, 2.69),
            paint: '#743833',
            lower: [
              [0.673, 1.49, 2],
              [0.867, 2.19, 3],
            ],
            patches: [[0.304, 7.72, 2.7, 5.11, boards]],
            rear: { eaves: 2.88, ridge: 3.54, roof: 'lean', wall: warm },
            walls: {
              right: {
                upper: [
                  [0.235, 1.32, 2],
                  [0.717, 1.83, 3],
                ],
              },
            },
          },
        ],
        // East of the cycleway. A second step in the building line
        // leaves a full-height return overlooking the path.
        [
          'w176193855',
          'L',
          {
            edge: [7, 1],
            main: [-0.1, 6.28],
            depth: 12.86,
            eaves: 5.5,
            ridge: 6.8,
            ridgeAt: 7.75,
            // The cross pitch continues back to the rear. The eastern
            // wall is recessed a further 1.9 m beyond the entrance.
            side: {
              eaves: 5.27,
              ridge: 6.79,
              roof: 'cross',
              walls: {
                front: { lower: [[0.48, 3.12, 4, 2.14, 1.74]], upper: [[0.46, 2.71, 4]] },
                right: { lower: [[0.34, 1.38, 2]], upper: [[0.67, 1.64, 3]] },
              },
            },
            door: 5.37,
            crossing: 3.96,
            front: { ...garage, eaves: 2.84, paint: '#65594c' },
            overhang: 0.34,
            wall: warm,
            paint: '#304d57',
            lower: [],
            upperWindows: [
              [0.176, 1.98, 3],
              [0.443, 1.69, 3],
              [0.639, 1.09, 2],
            ],
            patches: [[0.37, 5.97, 2.67, 5.37, hung]],
            rear: { eaves: 2.66, ridge: 3.35, roof: 'lean' },
            walls: {
              left: {
                lower: [
                  [0.4, 2.21, 3],
                  [0.74, 1.48, 2],
                ],
                upper: [
                  [0.31, 2.08, 3],
                  [0.76, 1.5, 2],
                ],
              },
            },
            paving: 'gravel',
          },
        ],
      ],
    },
    // The line of front walls holds its bearing while the road swings
    // north. At the broadest gardens the drive meets the footpath well
    // before the outside of the bend. Set the crossings to the separate
    // footpath. The paired drives on the steepest part of the curve
    // finish in tapered aprons in goughApproaches.
    {
      type: 'lowSemi',
      ...estate,
      drive: 'none',
      pipes: 'stack',
      wall: red,
      homes: [
        [
          'w176193839',
          'L',
          {
            edge: [7, 1],
            main: [2.78, 16.43],
            depth: 9.1,
            eaves: 5.15,
            ridge: 7.21,
            heads: [2.15, 4.84],
            door: 7.36,
            crossing: 2.93,
            lower: [
              [0.621, 1.8, 3],
              [0.84, 2.7, 4],
            ],
            upperWindows: [
              [0.27, 2.1, 3],
              [0.46, 1.24, 2],
              [0.635, 1.7, 3],
              [0.854, 2.76, 4],
            ],
            patches: [[0.406, 7.32, 2.67, 5.07, boards]],
            front: { eaves: 2.62, walls: { front: {} } },
            add: doubleGarage(0.18, -3.68, 2.77),
            paint: '#5f362e',
            paving: 'block',
            overhang: 0.35,
          },
        ],
        [
          'w176193833',
          'L',
          {
            edge: [9, 1],
            main: [2.99, 16.71],
            depth: 9.15,
            eaves: 5.09,
            ridge: 7.22,
            heads: [2.14, 4.78],
            door: 7.15,
            paint: '#41606a',
            wall: buff,
            plot: 19.1,
            crossing: 3.3,
            lower: [
              [0.595, 1.83, 3],
              [0.844, 2.87, 4],
            ],
            upperWindows: [
              [0.277, 2, 3],
              [0.48, 1.7, 3],
              [0.667, 1.28, 2],
              [0.866, 2.38, 4],
            ],
            patches: [[0.711, 8.92, 2.7, 5.01, hung]],
            front: { eaves: 2.62, walls: { front: {} } },
            add: doubleGarage(0.24, -4.03, 2.65, '#617d8f'),
            rear: { eaves: 5.29, ridge: 6.56, roof: 'gable', wall: 'brick:#a47959' },
            overhang: 0.32,
          },
        ],
        // An entry between two forward wings. The wider right wing
        // of the outline encloses a front room, with a garage opposite.
        [
          'w176193851',
          'L',
          {
            edge: [11, 3],
            main: [2.06, 16.03],
            depth: 7.97,
            eaves: 5.6,
            ridge: 6.9,
            door: 6.41,
            paint: '#3e5444',
            plot: 17.54,
            lower: [],
            upperWindows: [
              [0.225, 1.98, 3],
              [0.411, 1.38, 2],
              [0.62, 2.23, 3],
              [0.846, 2.56, 4],
            ],
            patches: [[0.391, 8.2, 2.69, 5.46, boards]],
            front: { eaves: 2.67, walls: { front: { lower: [[0.49, 2.68, 4]] }, left: {}, right: {} } },
            add: doubleGarage(0.1, -6.24, 2.55),
            rear: { eaves: 2.69, glazed: true },
          },
        ],
        [
          'w176193826',
          'L',
          {
            edge: 1,
            depth: 10,
            main: [-0.12, 11.3],
            eaves: 5.32,
            ridge: 7.15,
            drive: 'side',
            crossing: 4.05,
            side: { eaves: 2.68, paint: white, walls: { front: { lower: [[0.58, 2.47, 0]] }, left: {} } },
            rear: { eaves: 2.68, walls: { left: {}, right: {} } },
            paint: '#513b30',
            door: 1.66,
            lower: [
              [0.4, 1.83, 3],
              [0.792, 2.83, 4],
            ],
            upperWindows: broad,
            upper: hung,
            split: 2.72,
          },
        ],
        [
          'w176193850',
          'L',
          {
            edge: [9, 3],
            main: [2.1, 13.42],
            depth: 9.13,
            eaves: 5.29,
            ridge: 7.02,
            door: 6.84,
            paint: white,
            wall: warm,
            paving: 'block',
            lower: [],
            upperWindows: [
              [0.271, 1.91, 3],
              [0.512, 1.27, 2],
              [0.816, 2.62, 4],
            ],
            patches: [[0.728, 7.12, 2.67, 5.18, hung]],
            front: { eaves: 2.6, walls: { front: { lower: [[0.51, 2.54, 4]] } } },
            add: doubleGarage(0.13, -5.24, 2.66, '#536674'),
            overhang: 0.3,
          },
        ],
        [
          'w176193824',
          'L',
          {
            edge: [7, 1],
            main: [2.5, 13.89],
            depth: 10.91,
            eaves: 5.6,
            ridge: 7,
            door: 7.25,
            paint: '#5d3a35',
            lower: [[0.807, 2.95, 4]],
            upperWindows: [
              [0.317, 2.12, 3],
              [0.554, 1.27, 2],
              [0.805, 2.61, 4],
            ],
            patches: [[0.46, 7.23, 2.7, 5.46, boards]],
            front: { eaves: 2.65, walls: { front: {} } },
            add: doubleGarage(0.17, -3.61, 2.78),
          },
        ],
        // The back of this last house runs out at a splay beside the
        // sports field. Keep the high roof over the square part only.
        [
          'w176193843',
          'L',
          {
            edge: [10, 3],
            depth: 10.42,
            ridgeAt: 4.83,
            eaves: 5.4,
            ridge: 6.9,
            door: 7.85,
            wall: buff,
            paint: '#39535f',
            paving: 'gravel',
            lower: [[0.622, 1.32, 2]],
            upperWindows: [
              [0.141, 2.11, 3],
              [0.354, 1.68, 3],
              [0.595, 1.61, 3],
              [0.847, 2.73, 4],
            ],
            patches: [[0.272, 8.02, 2.67, 5.28, hung]],
            front: { eaves: 2.7, walls: { front: {}, left: {}, right: {} } },
            add: [
              ...doubleGarage(0.22, -4.28, 2.76),
              // A gabled upper room over the left garage. The shorter
              // projection on the right has only a low roof.
              {
                at: [0.04, 6.04, -4.17, 0],
                wing: {
                  open: 2.68,
                  eaves: 5.38,
                  ridge: 6.89,
                  roof: 'gable',
                  wall: boards,
                  walls: { front: { upper: [[0.51, 3.25, 4]] }, left: {}, right: {} },
                },
              },
              {
                at: [10.65, 14.78, -1.89, -1.7],
                wing: { eaves: 2.61, walls: { front: { lower: [[0.51, 2.83, 4]] } } },
              },
            ],
            rear: { eaves: 2.74, ridge: 3.46, roof: 'lean', wall: warm },
          },
        ],
      ],
    },

    // South side, from the Bin Brook crossing. The houses here have
    // higher roofs. A garage either stands one step forward or opens
    // beside the door, under the bedrooms.
    {
      type: 'lowSemi',
      ...estate,
      wall: red,
      upper: boards,
      split: 2.69,
      heads: [2.18, 4.97],
      sideLight: true,
      upperWindows: broad,
      homes: [
        // The height summary has no fit here. The underlying samples
        // show a narrow gable rising to 6.5 m beside a 2.6 m garage.
        [
          'w176195881',
          'L',
          {
            edge: 8,
            main: [-0.12, 7.18],
            depth: 11.45,
            eaves: 5.17,
            ridge: 6.54,
            ridges: 'each',
            heads: [2.14, 4.91],
            front: garage,
            side: 2.71,
            pipes: 'stack',
            door: 1.37,
            paint: '#506165',
            lower: [[0.692, 2.71, 4, 2.15, 1.69]],
            upperWindows: [
              [0.169, 1.57, 3],
              [0.449, 1.14, 2],
              [0.783, 2.33, 4],
            ],
            paving: 'gravel',
          },
        ],
        [
          'w176195878',
          'L',
          {
            edge: 1,
            depth: 11.05,
            eaves: 5.58,
            ridge: 7.95,
            drive: 'full',
            paving: 'block',
            door: 4.04,
            paint: white,
            wall: warm,
            stack: 'far',
            stackWall: warm,
            pots: 2,
            lower: [
              [0.158, 2.47, 0],
              [0.756, 2.83, 4, 2.17, 1.87],
            ],
            walls: {
              left: {
                lower: [[0.31, 1.24, 2]],
                upper: [
                  [0.35, 1.15, 2],
                  [0.747, 1.69, 3],
                ],
              },
            },
          },
        ],
        [
          'w176195872',
          'L',
          {
            edge: [1, 3],
            // The first three metres stay below 3.5 m all the way
            // through to the rear. The bedrooms start over the door.
            main: [3.04, 11.8],
            depth: 7.37,
            eaves: 5.49,
            ridge: 7.97,
            door: 4.15,
            lower: [[0.739, 2.96, 4]],
            front: green,
            side: store,
            wall: buff,
            upper: 'render:#e3d9be',
            heads: [2.17, 5.1],
            paint: '#34576c',
            paving: 'block',
            upperWindows: [
              [0.357, 1.5, 2],
              [0.558, 1.97, 3],
              [0.821, 2.65, 4],
            ],
            fences: [['hedge', [6.82, -5.45], [11.25, -5.36], 0.83]],
          },
        ],
        // The tall boundary and shrubs are in goughGardens.
        [
          'w176195846',
          'R',
          {
            edge: 3,
            depth: 8.21,
            main: [-0.11, 9.23],
            eaves: 5.17,
            ridge: 7.9,
            ridgeAt: 4.43,
            heads: [2.16, 4.83],
            overhang: 0.39,
            door: 1.83,
            crossing: 3.84,
            wall: buff,
            upper: 'render:#e2d7bb',
            sides: buff,
            paint: '#57423d',
            side: store,
            front: green,
            pipes: 'stack',
            lower: [
              [0.45, 1.31, 2],
              [0.775, 2.44, 4],
            ],
            paving: 'tarmac',
          },
        ],
      ],
    },
    // A shallow angle between two otherwise independent houses. Their
    // linked garages share edges 2 and 8. Keep the pitched roofs off
    // that boundary, at the fall in the street towards the south.
    {
      type: 'lowSemi',
      ...estate,
      wall: 'gault:#b8a583',
      upper: 'render:#e4ded1',
      split: 2.75,
      heads: [2.18, 4.86],
      overhang: 0.4,
      pipes: 'stack',
      edge: 5,
      homes: [
        [
          'w176195887',
          'L',
          {
            depth: 8.77,
            main: [-0.1, 11.24],
            eaves: 5.19,
            ridge: 7.99,
            sides: 'gault:#b8a583',
            upper: 'render:#e5dbbf',
            door: 1.7,
            sideLight: true,
            paint: '#634539',
            drive: 'side',
            crossing: 3.71,
            paving: 'block',
            side: { eaves: 2.65, garage: true, paint: white, trim: white },
            rear: { eaves: 2.65, walls: { rear: {}, left: {}, right: {} } },
            lower: [
              [0.396, 1.73, 3],
              [0.776, 2.87, 4],
            ],
            upperWindows: broad,
            walls: { right: { upper: [[0.644, 1.21, 2]] } },
          },
        ],
        [
          'w176195873',
          'R',
          {
            depth: 8.5,
            // Here the pitch continues above the garage door. Only
            // the small piece beyond the gable has a low roof.
            main: [-0.6, 14.12],
            eaves: 5.13,
            ridge: 7.99,
            door: 4.56,
            drive: 'none',
            crossing: 4.08,
            paint: '#365664',
            sideLight: true,
            wall: 'gault:#b69e79',
            side: { eaves: 2.65, walls: { front: {}, right: {} } },
            rear: { eaves: 2.65, wall: 'brick:#ad866a' },
            add: [{ at: [11.23, 13.99, -0.17, 0], wing: { ...garage, eaves: 2.43 } }],
            lower: [
              [0.525, 1.56, 3],
              [0.831, 2.81, 4, 2.18, 1.72],
            ],
            upperWindows: [
              [0.114, 1.82, 3],
              [0.337, 2.03, 3],
              [0.602, 2.19, 3],
              [0.85, 2.47, 4],
            ],
            walls: { left: { lower: [[0.372, 1.74, 3]], upper: [[0.697, 1.28, 2]] } },
          },
        ],
      ],
    },
    // Four houses on the concave bend, each with a shallower ridge.
    // Landing windows and broad living-room windows overlook the path.
    {
      type: 'lowSemi',
      ...estate,
      wall: 'brick:#9c5e4a',
      upper: boards,
      split: 2.7,
      heads: [2.16, 4.98],
      upperWindows: broad,
      lower: picture,
      sideLight: true,
      homes: [
        [
          'w176195876',
          'L',
          {
            edge: [2, 4],
            depth: 10.88,
            eaves: 5.35,
            ridge: 7.32,
            ridgeAt: 6.48,
            gables: [{ at: 0.47, wide: 3.75, top: 6.22, wall: boards }],
            sides: 'brick:#a86c4d',
            door: 5.98,
            crossing: 4.12,
            front: garage,
            paint: white,
            stack: 'far',
            stackWall: 'brick:#9c5e4a',
            pots: 2,
            paving: 'block',
          },
        ],
        [
          'w176195852',
          'L',
          {
            edge: [2, 4],
            depth: 8.25,
            eaves: 5.22,
            ridge: 7.48,
            ridgeAt: 4.58,
            heads: [2.15, 4.87],
            door: 5.31,
            front: blue,
            wall: warm,
            paint: '#3f5666',
            upper: 'board:#dadad3',
            frame: '#ebe9e1',
            glazing: 'top',
            fences: [['hedge', [7.42, -5.91], [9.88, -6.59], 0.78]],
          },
        ],
        [
          'w176195886',
          'L',
          {
            edge: 6,
            depth: 10.25,
            ridgeAt: 6.22,
            eaves: 5.6,
            ridge: 7.3,
            door: 4.47,
            lower: [
              [0.167, 2.46, 0],
              [0.775, 2.82, 4, 2.15, 1.8],
            ],
            drive: 'full',
            // The middle of this wide drive faces a bend in the footpath.
            crossing: 3.59,
            paving: 'gravel',
            paint: '#735643',
            wall: buff,
            rear: { eaves: 2.6, ridge: 3.6, roof: 'lean', glazed: true },
            upperWindows: [
              [0.17, 2.07, 3],
              [0.48, 2.15, 3],
              [0.827, 2.44, 4],
            ],
          },
        ],
        [
          'w176195860',
          'L',
          {
            edge: [2, 4],
            depth: 8.3,
            eaves: 5.42,
            ridge: 7.47,
            ridgeAt: 3.38,
            rearEaves: 4.93,
            door: 5.46,
            crossing: 4.12,
            paint: '#455e59',
            front: { ...garage, paint: '#684834' },
            paving: 'block',
            garden: 'beds',
            divider: 'hedge',
            upperWindows: [
              [0.154, 1.92, 3],
              [0.474, 2.36, 3],
              [0.799, 2.61, 4],
            ],
          },
        ],
      ],
    },
    // South-east run back to the bend at Spens Avenue. Garages here
    // alternate sides. Broad pavements and lawns continue eastward.
    {
      type: 'lowSemi',
      ...estate,
      upper: boards,
      split: 2.74,
      heads: [2.18, 4.93],
      drive: 'side',
      side: garage,
      pipes: 'stack',
      upperWindows: broad,
      homes: [
        [
          'w176195861',
          'R',
          {
            edge: 4,
            main: [-0.57, 10.46],
            depth: 8.8,
            eaves: 5.24,
            ridge: 7.99,
            door: 2.03,
            sideLight: true,
            wall: warm,
            paint: '#714039',
            side: { eaves: 2.68, paint: white, walls: { front: { lower: [[0.478, 3.86, 0]] }, right: {} } },
            lower: [
              [0.467, 1.57, 3],
              [0.816, 2.72, 4],
            ],
            paving: 'block',
            rear: { eaves: 2.68, wall: warm },
          },
        ],
        [
          'w176195877',
          'L',
          {
            edge: 5,
            main: [-0.14, 10.39],
            depth: 8.46,
            eaves: 5.26,
            ridge: 8,
            sides: red,
            door: 1.57,
            paint: '#395563',
            wall: red,
            upper: 'render:#e6e2d4',
            lower: [
              [0.431, 1.72, 3],
              [0.79, 2.95, 4],
            ],
            rear: { eaves: 2.62, wall: red },
            garden: 'beds',
          },
        ],
        [
          'w176195851',
          'R',
          {
            edge: 3,
            main: [-0.1, 9.87],
            depth: 7.96,
            eaves: 5.32,
            ridge: 8.02,
            door: 1.87,
            paint: white,
            wall: red,
            drive: 'garage',
            front: garage,
            side: 2.62,
            lower: [
              [0.428, 1.35, 2],
              [0.798, 2.79, 4, 2.18, 1.69],
            ],
            upperWindows: [
              [0.193, 2.12, 3],
              [0.511, 2.1, 3],
              [0.824, 2.26, 3],
            ],
            rear: { eaves: 2.62, walls: { rear: {} } },
            paving: 'gravel',
          },
        ],
        [
          'w176195839',
          'L',
          {
            edge: 3,
            main: [-0.12, 11.87],
            depth: 11.25,
            eaves: 5.6,
            ridge: 7.8,
            door: 1.42,
            paint: '#475d59',
            wall: 'brick:#9e614c',
            side: blue,
            lower: [
              [0.405, 1.85, 3],
              [0.782, 2.79, 4],
            ],
            upperWindows: [
              [0.154, 1.84, 3],
              [0.475, 2.17, 3],
              [0.793, 2.54, 4],
            ],
            patches: [[0.48, 10.09, 2.69, 3.22, 'board:#deddd5']],
            paving: 'block',
            fences: [['hedge', [5.45, -4.2], [10.75, -4.06], 0.83]],
          },
        ],
      ],
    },
  ],
} satisfies StreetStudy
