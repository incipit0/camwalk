import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Wedgewood Avenue, corner beside Pavilion Green and first run along
// the garden boundary with Woodlark Road. Contemporary secondary-street
// types from plan p. 4 and elevations p. 10 in the July 2022 drawings.
// Cambridge JDCC, 20 July 2022, Darwin Green BDW2
// https://democracy.cambridge.gov.uk/documents/s59849/21_04431_REM%20Darwin%20Green%20BDW2%20drawing%20pack%202.pdf
// https://democracy.cambridge.gov.uk/documents/s59857/21_04431_REM%20Darwin%20Green%20BDW2%20committee%20report%20-%20FINAL%201.pdf
// December 2026 OSM outlines distinguish the protruding end rooms and
// the much narrower side garages. Roof heights, exact finishes, lamps and
// window/door positions are estimates. The older pair behind them has
// EA ranges of 6.4–8.4 m and 6.6–8.5 m, local flight date unknown.

const buff = 'gault:#d4bd96'
const red = 'brick:#ad6852'
const slate = 'slate:#59575a'
const tile = 'plain:#975d45'
const narrow = {
  eaves: 5.6,
  ridge: 8.45,
  ridges: 'each',
  wall: buff,
  cover: slate,
  flatBacks: true,
  door: 1.33,
  doorStyle: 'tall',
  sideLight: true,
  porch: 'hood',
  hood: '#494e50',
  upperWindows: [
    [0.28, 1.16, 2],
    [0.71, 1.39, 2],
  ],
  lower: [[0.71, 1.72, 2]],
  side: { eaves: 2.6, ridge: 3.74, roof: 'cross', garage: true, paint: '#575e61' },
  paving: 'block',
  garden: 'beds',
  drive: 'side',
} satisfies HomeChange
const wing = {
  wall: buff,
  cover: slate,
  edge: [0, 2],
  eaves: 5.52,
  ridge: 8.3,
  depth: 8.9,
  flatBacks: true,
  front: {
    eaves: 5.52,
    ridge: 8.26,
    roof: 'gable',
    walls: {
      front: { lower: [[0.5, 1.92, 3, 2.25, 1.85]], upper: [[0.5, 1.39, 2]] },
    },
  },
  porch: 'hood',
  hood: '#494e50',
  doorStyle: 'tall',
  sideLight: true,
  door: 3.74,
  lower: [[0.18, 1.36, 2]],
  upperWindows: [
    [0.17, 1.22, 2],
    [0.41, 0.75, 1, 5, 1.2],
  ],
  paving: 'block',
  garden: 'beds',
  drive: 'side',
} satisfies HomeChange
const wide = {
  wall: red,
  cover: tile,
  eaves: 5.5,
  ridge: 8.32,
  edge: 2,
  depth: 6,
  lower: [
    [0.19, 1.97, 3, 2.25, 1.8],
    [0.82, 1.35, 2],
  ],
  upperWindows: [
    [0.2, 1.35, 2],
    [0.5, 0.76, 1, 4.95, 1.01],
    [0.81, 1.34, 2],
  ],
  porch: 'hood',
  doorStyle: 'tall',
  hood: '#4b5155',
  sideLight: true,
  garden: 'beds',
  paving: 'block',
  flatBacks: true,
  drive: 'side',
} satisfies HomeChange
export default {
  tarmac: true,
  footway: 1.68,
  posts: [
    [0, 1, 24, 'lamp'],
    [5, -1, 28.2, 'lamp'],
    [5, 1, 62.7, 'lamp'],
  ],
  homes: [
    // Two pairs beside the green. The side windows of the first house
    // look back towards the junction with Jenyns Drive.
    {
      type: 'flushRow',
      ...narrow,
      homes: [
        [
          'w1564407112',
          'R',
          {
            edge: 7,
            depth: 9.1,
            garden: 'paved',
            paint: '#405356',
            walls: { left: { lower: [[0.55, 0.84, 1]], upper: [[0.55, 0.84, 1]] } },
          },
        ],
        ['w1564407109', 'L', { edge: 3, depth: 10.3, garden: 'paved', paint: '#405356' }],
        ['w1564407106', 'R', { edge: 3, depth: 10.3, paint: '#6e4737' }],
        ['w1564407113', 'L', { edge: 1, depth: 9.1, paint: '#6e4737' }],
      ],
    },
    {
      type: 'flushRow',
      ...wide,
      homes: [['w1564407089', 'C', { edge: 0, depth: 7.42, paint: '#395051', rear: [4.95, 6.55, 'gable'] }]],
    },
    // Projecting rooms to the outside and entrances facing one another.
    {
      type: 'flushRow',
      ...wing,
      homes: [
        ['w1564407090', 'R', { paint: '#48595d' }],
        ['w1564407091', 'L', { paint: '#48595d' }],
        ['w1564407092', 'R', { paint: '#524139', wall: 'gault:#cbad84' }],
        ['w1564407093', 'L', { paint: '#524139', wall: 'gault:#cbad84' }],
      ],
    },
    {
      type: 'flushRow',
      ...narrow,
      homes: [
        ['w1583630288', 'R', { edge: 0, depth: 11.35, paint: '#43514b' }],
        ['w1583630287', 'L', { edge: 4, depth: 10.42, paint: '#43514b' }],
      ],
    },
    // Backing onto Woodlark Road, with a straight eaves line over three
    // upper lights. Only the five full plots inside these batches.
    {
      type: 'flushRow',
      ...wide,
      homes: [
        ['w1564407105', 'C', { paint: '#3f5055' }],
        ['w1564407104', 'C', { paint: '#374d58', garden: 'open' }],
        ['w1564407103', 'C', { paint: '#5d483d' }],
        ['w1564407102', 'C', { paint: '#4f5e55' }],
        ['w1564407101', 'C', { paint: '#4c4840', drive: 'none' }],
      ],
    },
    // The separate Woodlark Road service court. Companion to w174748900.
    {
      type: 'detached',
      road: 'w126289952',
      edge: [0, 2],
      eaves: 6.5,
      ridge: 8.45,
      depth: 8.7,
      roof: 'hip',
      wall: 'brick:#9e7057',
      cover: 'plain:#6d5145',
      bay: false,
      front: [6.5, 8.15, 'gable'],
      porch: 'hood',
      stack: 'none',
      // The projecting gable almost touches the private court.
      garden: 'open',
      plot: 0.98,
      drive: 'none',
      door: 1.45,
      lower: [[0.36, 1.7, 3]],
      upperWindows: [
        [0.15, 1.02, 2],
        [0.36, 1.38, 2],
      ],
      homes: [['w174748899', 'L', { paint: '#435355' }]],
    },
  ],
} satisfies StreetStudy
