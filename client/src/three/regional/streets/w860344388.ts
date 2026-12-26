import type { HomeChange } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Short paved lane off the bend of Wallace Way, plus the neighbouring
// Howes Place plots. The homes on the green face the arms of Howes Place.
// The formal pale brick pairs, tiled hips and small, high sashes follow
// Greater Cambridge Shared Planning, Howes Place appraisal (2024), §§3.4,
// 6 and 7.2 including the 2018 aerial and the photograph of 6A and 6B.
// https://www.greatercambridgeplanning.org/media/gbmartkj/howes-place-conservation-area-appraisal.pdf
// Wallace Way plan and character, JDCC 20 July 2022, pp. 4 and 10
// https://democracy.cambridge.gov.uk/documents/s59849/21_04431_REM%20Darwin%20Green%20BDW2%20drawing%20pack%202.pdf
// December 2026 OSM footprints. Relative eaves and ridges for the older
// group from EA regional survey, flight date uncertain. Window counts,
// exact porch details and returns are estimates. The lane house, garage
// and small outbuilding lack measured heights.

const stock = 'gault:#d2c7ac'
const tiles = 'plain:#755546'
const pair = {
  roof: 'hip',
  wall: stock,
  cover: tiles,
  overhang: 0.33,
  trim: '#e4e1d7',
  gutter: '#464443',
  porch: 'gable',
  hood: '#ede9de',
  paint: '#243e59',
  doorStyle: 'panel',
  door: 1.34,
  glazing: 'sash',
  frame: '#eeeade',
  sill: '#e3ded0',
  panes: [3, 2],
  tall: [1.65, 1.59],
  lower: [
    [0.48, 1.1, 1],
    [0.79, 1.1, 1],
  ],
  upperWindows: [
    [0.14, 1.05, 1],
    [0.48, 1.1, 1],
    [0.79, 1.1, 1],
  ],
  stack: 'far',
  stackWall: stock,
  pots: 3,
  stackIn: 2.9,
  garden: 'beds',
  drive: 'none',
  paving: 'gravel',
  flatBacks: true,
} satisfies HomeChange

export default {
  homes: [
    // Long pair beyond the end of the green and the hipped return.
    {
      type: 'councilPlain',
      ...pair,
      road: 'w4076071',
      edge: 4,
      // Keep the end bed behind the taper at the north side of the green.
      footway: 5.4,
      eaves: 6.3,
      ridge: 8,
      depth: 5.98,
      rear: [5.8, 7.63, 'hip'],
      homes: [['w166961535', 'RL', { each: { 0: { paint: '#324b50' }, 1: { drive: 'side' } } }]],
    },
    // The two projecting end rooms enclose a deep entrance court.
    {
      type: 'councilPlain',
      ...pair,
      road: 'w4076072',
      edge: [11, 3],
      footway: 2.62,
      crossing: 2.54,
      eaves: 6.2,
      ridge: 7.9,
      depth: 5.5,
      rear: [5.85, 7.3, 'hip'],
      front: {
        eaves: 6.15,
        ridge: 7.88,
        roof: 'hip',
        walls: {
          front: {
            lower: [
              [0.27, 1.12, 1],
              [0.73, 1.12, 1],
            ],
            upper: [
              [0.27, 1.12, 1],
              [0.73, 1.12, 1],
            ],
          },
        },
      },
      lower: [],
      upperWindows: [[0.15, 1.05, 1]],
      stack: 'door',
      stackIn: 1.6,
      garden: 'open',
      // Carry the second path to the gravel shoulder around the bend.
      homes: [['w166961553', 'RL', { each: { 1: { plot: 4.7, footway: 2.57 } } }]],
    },
    // The drive runs straight to the threshold on this side of the green.
    {
      type: 'councilPlain',
      ...pair,
      road: 'w4076072',
      edge: 6,
      depth: 6.1,
      eaves: 6,
      ridge: 8.1,
      rear: [5.85, 7.68, 'hip'],
      garden: 'none',
      homes: [['w166961555', 'RL']],
    },
    // Converted boiler laundry. Two windows on either floor towards
    // the green, a single tall stack and entrances in the end walls.
    {
      type: 'councilPlain',
      ...pair,
      road: 'w4076072',
      edge: 6,
      footway: 2.62,
      crossing: 2.54,
      depth: 4.98,
      eaves: 5.2,
      ridge: 6.7,
      rear: [4.85, 6.36, 'hip'],
      doorStyle: 'none',
      porch: 'none',
      stack: 'middle',
      stackHigh: 1.72,
      pots: 1,
      stackLong: 0.77,
      lower: [
        [0.26, 1.04, 1],
        [0.74, 1.04, 1],
      ],
      upperWindows: [
        [0.26, 1, 1],
        [0.74, 1, 1],
      ],
      walls: { left: { door: 0.47, upper: [[0.47, 0.9, 1]] }, right: { door: 0.53, upper: [[0.53, 0.9, 1]] } },
      garden: 'open',
      drive: 'full',
      homes: [['w166961557', 'C']],
    },
    // The new plot terminating the short drive and its gabled garage.
    {
      type: 'flushRow',
      edge: 0,
      depth: 7.41,
      eaves: 5.5,
      ridge: 8.25,
      rear: [5.12, 6.7, 'gable'],
      wall: 'brick:#ad6852',
      cover: 'plain:#975d45',
      porch: 'hood',
      hood: '#494f50',
      sideLight: true,
      doorStyle: 'tall',
      paint: '#48615a',
      lower: [
        [0.19, 1.86, 3],
        [0.8, 1.4, 2],
      ],
      upperWindows: [
        [0.19, 1.31, 2],
        [0.5, 0.76, 1],
        [0.8, 1.35, 2],
      ],
      // Only part of the facade faces the paved spur. Fit the walk from
      // the doorway to the last few metres of the lane.
      garden: 'open',
      plot: 3.7,
      drive: 'none',
      bins: false,
      paving: 'block',
      flatBacks: true,
      homes: [['w1186053640', 'C']],
    },
    {
      type: 'garage',
      edge: 1,
      eaves: 2.48,
      ridge: 3.61,
      ridges: 'each',
      wall: 'brick:#ad6852',
      cover: 'plain:#975d45',
      paint: '#565854',
      homes: [['w1376248129', 'C']],
    },
  ],
  // Older five-sided garden building behind the end of the lane.
  blocks: [
    [
      'w224021301',
      'store',
      {
        front: 2,
        eaves: 2.58,
        ridge: 2.58,
        roof: 'flat',
        wall: 'brick:#93715d',
        cover: 'felt:#575850',
        trim: '#63594f',
        walls: { 2: ['Lw'], 0: ['.s.'], 4: ['s'] },
        usual: ['.'],
      },
    ],
  ],
} satisfies StreetStudy
