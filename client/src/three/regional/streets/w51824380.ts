import type { HomeRow, WallPlan } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Lensfield Road, north side between Tennis Court Road and Panton Street: six
// pairs of red-brick villas of about 1902, all Buildings of Local Interest.
// https://www.greatercambridgeplanning.org/media/1513/historic-core-appraisal-2016-lensfield-road.pdf
//
// Measured: eaves, ridges and depths from the Environment Agency 1 m height
// survey flown on 11 December 2019.
// Seen: geograph 1615901 and 1569473 of 19 February 2009, 3922356 of 12 January
// 2014, 5391582 of 17 February 2017 and 6430641 of 26 October 2018.
// The curved gables of the first three pairs are drawn by the place pantonNorth.
// Estimates: side doors, side windows and the backs.
const road = 'w874663932'
const red = 'brick:#94604c'
const stone = 'render:#e6e0d2'
const wing: [number, number, 'gable'] = [6.7, 7.9, 'gable']
/** The way in is at the outer side, in the passage between two pairs. */
const side: WallPlan = {
  door: 0.62,
  lower: [[0.3, 0.9, 1]],
  upper: [
    [0.3, 0.9, 1],
    [0.66, 0.7, 1],
  ],
}
const west = { walls: { left: side } }
const east = { walls: { right: { ...side, door: 0.38 } } }

const pair = {
  type: 'stoneBayVilla',
  overhang: 0.1,
  road,
  roof: 'hip',
  eaves: 7.1,
  ridge: 10.8,
  wall: red,
  stackWall: red,
  crest: '#9a4f3b',
  trim: '#7f4d40',
  lintel: stone,
  bandAt: [],
  doorStyle: 'none',
  porch: 'none',
  heads: [2.95, 6.15],
  tall: [1.95, 1.8],
  lower: [[0.18, 1.05, 1]],
  upperWindows: [[0.18, 1.05, 1]],
  stack: 'both',
  stackHigh: 1.9,
  pots: 2,
  rear: wing,
  garden: 'wall',
  gardenWall: 'brick:#8c5647',
  piers: 'cap',
  divider: 'wall',
} satisfies Omit<HomeRow, 'homes'>

export default {
  homes: [
    {
      // Slate, with a small gable over the outer window and a large one over the bay.
      ...pair,
      roof: 'gable',
      ridge: 10.4,
      cover: 'slate:#5d5f64',
      paving: 'flags',
      bay: { wide: 3.1, at: 0.68, out: 0.85, top: 'parapet', paint: '#ddd2ba', base: red, apron: red },
      gables: [
        { wide: 3.5, at: 0.68, top: 10.3, wall: red, window: [1.2, 2, 1.35, 0.55] },
        { wide: 2.3, at: 0.17, top: 9.6, wall: red, window: [0.85, 1, 1.1, 0.4] },
      ],
      homes: [
        // The low tower to Tennis Court Road stands on the side of the outline.
        [
          'w134800792',
          'L',
          {
            ...west,
            main: [0, 8.08],
            side: {
              eaves: 6.1,
              wall: red,
              walls: { left: { lower: [[0.7, 1.1, 2]], upper: [[0.5, 1.1, 2]] } },
            },
          },
        ],
        ['w134800791', 'R', east],
        ['w134800790', 'L', { ...west, bay: { paint: '#f0eee6' } }],
        ['w134800789', 'R', { ...east, bay: { paint: '#f0eee6' } }],
      ],
    },
    {
      // Brown tiles and one curved gable over each white bay. Cars stand in front.
      ...pair,
      ridge: 10.4,
      cover: 'plain:#6b5146',
      dentil: 'brick:#a0675a',
      bay: {
        wide: 3.2,
        at: 0.68,
        out: 0.9,
        top: 'battlement',
        paint: '#eeebe2',
        base: 'render:#eeebe2',
        apron: 'render:#eeebe2',
      },
      gables: [{ wide: 3.4, at: 0.68, top: 10.2, wall: red, window: [1.05, 1, 1.5, 0.5] }],
      garden: 'open',
      drive: 'full',
      paving: 'tarmac',
      homes: [
        ['w134800788', 'L', { ...west, garden: 'wall', drive: 'front' }],
        ['w134800787', 'R', east],
      ],
    },
    {
      // Orange tiles, plain pointed gables and bays of brick with narrow stone-dressed lights.
      ...pair,
      ridge: 10.9,
      cover: 'plain:#93573f',
      bay: {
        wide: 3.1,
        out: 0.85,
        top: 'flat',
        walls: red,
        base: red,
        apron: red,
        lights: 2,
        paint: '#e0d8c4',
      },
      gables: [{ wide: 3.5, out: 0.3, top: 10.5, wall: red, window: [1.15, 2, 1.3, 0.5] }],
      homes: [
        ['w134800786', 'L', west],
        ['w134800784', 'R', east],
      ],
    },
    {
      // Black and white gables over white bays, with a timbered panel between the floors.
      ...pair,
      ridge: 11.4,
      trim: '#ece8dc',
      cover: 'plain:#7b5243',
      paving: 'flags',
      dentil: undefined,
      bay: { wide: 3.2, out: 0.9, top: 'flat', paint: '#f0eee6', base: red, apron: 'render:#ece8dc' },
      gables: [
        {
          wide: 3.8,
          out: 0.5,
          top: 10.9,
          wall: 'render:#ece8dc',
          timber: '#2b2724',
          window: [1.3, 3, 1.2, 0.5],
        },
      ],
      homes: [
        ['w134800783', 'L', { walls: { left: { ...west.walls.left, upper: [[0.3, 0.9, 1]] } } }],
        ['w134800782', 'R', { ...east, edge: 2 }],
        ['w134800781', 'L', west],
        ['w134800780', 'R', east],
      ],
    },
  ],
} satisfies StreetStudy
