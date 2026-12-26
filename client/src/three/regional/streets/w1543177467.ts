import type { StreetStudy } from '../streetStudies'
import type { HomeChange } from '../homeTypes'

// Jenyns Drive, beyond the garden blocks either side of the park.
// Cambridge JDCC, 20 July 2022, BDW2 site plan and elevations pp. 9, 12.
// https://democracy.cambridge.gov.uk/documents/s59849/21_04431_REM%20Darwin%20Green%20BDW2%20drawing%20pack%202.pdf
// https://democracy.cambridge.gov.uk/documents/s59857/21_04431_REM%20Darwin%20Green%20BDW2%20committee%20report%20-%20FINAL%201.pdf
// Pairs of tall gables joined by a room over the garage, shallow hoods
// beside the narrower light, and a hipped block at the junction. Height,
// materials within §13.16, planting and hidden walls estimated. Plan
// positions from OSM. The last bend in Jenyns Drive comes very close
// to the block, so keep its entrances and balconies within the wall.
const buff = 'gault:#d4bd96'
const slate = 'slate:#59575a'
const town = {
  road: 'w1493422832',
  floors: 3,
  ridges: 'each',
  eaves: 8.35,
  ridge: 10.75,
  wall: buff,
  cover: slate,
  flatBacks: true,
  frame: '#41474b',
  trim: '#45494a',
  porch: 'hood',
  hood: '#48505a',
  doorStyle: 'tall',
  sideLight: true,
  door: 1.25,
  heads: [2.28, 5.04],
  tall: [1.35, 1.55],
  lower: [[0.74, 1.02, 1]],
  upperWindows: [
    [0.26, 0.89, 1],
    [0.73, 1.25, 2],
  ],
  garden: 'beds',
  divider: 'beds',
  paving: 'block',
  side: {
    eaves: 5.55,
    ridge: 7.48,
    roof: 'cross',
    paint: '#5b6267',
    walls: { front: { lower: [[0.5, 2.57, 0]], upper: [[0.5, 1.32, 2]] } },
  },
} satisfies HomeChange
const light = 'gault:#d9cdb5'
export default {
  homes: [
    {
      type: 'flushRow',
      ...town,
      depth: 9.75,
      homes: [
        ['w1564422405', 'L', { edge: 2, paint: '#3b5057' }],
        [
          'w1564422406',
          'R',
          {
            edge: 6,
            drive: 'side',
            paint: '#3b5057',
            walls: {
              right: {
                lower: [
                  [0.33, 0.79, 1],
                  [0.75, 1.15, 2],
                ],
                upper: [
                  [0.33, 0.79, 1],
                  [0.75, 1.15, 2],
                ],
              },
            },
          },
        ],
        ['w1564422409', 'L', { edge: 2, paint: '#6d4c40' }],
        ['w1564422410', 'R', { edge: 6, drive: 'side', paint: '#6d4c40' }],
      ],
    },
  ],
  blocks: [
    [
      'w1564422415',
      'gardenCourt',
      {
        front: 2,
        roof: 'hip',
        eaves: 8.65,
        ridge: 12.85,
        overhang: 0.16,
        wall: light,
        cover: slate,
        trim: '#515352',
        gutter: '#393d3f',
        frame: '#424547',
        sill: '#736e64',
        door: '#385056',
        glazing: 'plain',
        rail: 'bars',
        canopy: 'none',
        slab: '#635c54',
        piers: 0.06,
        head: 2.38,
        sizes: { n: [0.68, 1.94, 1], F: [1.76, 2.25, 2], J: [1.55, 2.23, 2], w: [1.21, 1.54, 2] },
        bands: [
          [2.82, 0.12, 'gault:#e2d9c6'],
          [5.68, 0.12, 'gault:#e2d9c6'],
        ],
        stacks: [
          [6.4, 6.35, 1],
          [14.4, 6.35, 1],
        ],
        stackWall: light,
        widths: { 2: [1.42, 1, 0.84, 0.84, 1, 1.42] },
        walls: { 2: ['RFnnFR', 'FFnDFF'], 0: ['JwwwwJ', 'FwnnwF'], 1: ['wFnw', 'wFnw'], 3: ['wnFw', 'wnFw'] },
        paths: false,
      },
    ],
  ],
} satisfies StreetStudy
