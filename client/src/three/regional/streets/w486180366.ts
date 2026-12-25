import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// The four eastern houses of Eccleston Place, two joined pairs behind Tenison Avenue which look at
// each other over a paved court. The three western ones are in w4235430.ts and share these colours.
//
// Seen: two and three flat-roofed storeys in pale yellow brick, grey copings and frames, orange
// timber panels, garage and front doors, on the architects' page of 2015 (Hill, Eccleston Place)
// and in the sale photographs of one house (OnTheMarket 16987993, 2024).
// Measured: roofs 6 and 8.7 m above the court, from the Environment Agency 1 m height survey
// flown on 11 December 2019. The third storeys stand where that survey has them.
//
// Estimates: which window is where. The overhanging upper floors are drawn flush, and the sunken
// gardens behind the houses are left out because the ground of the map is level there.
const yellow = 'gault:#c7a56b',
  steel = '#565c60',
  oak = 'board:#b9813f'
const modern = {
  floors: 2,
  eaves: 5.95,
  ridge: 5.95,
  parapet: 0.25,
  wall: yellow,
  base: yellow,
  upper: yellow,
  trim: '#6d7275',
  frame: steel,
  sill: steel,
  door: '#8b6237',
  garageDoor: '#a87339',
  slab: '#6d7275',
  canopy: 'slab',
  usual: ['w.w', '.w.'],
  sizes: { W: [2.3, 1.25, 2], w: [1.1, 1.25, 1], F: [2, 2.1, 2], n: [0.6, 1.25, 1] },
  finishes: { a: oak },
} satisfies BlockOptions
const third = { high: 2.55, wall: yellow, usual: ['w'], overhang: 0.15 } satisfies Partial<BlockOptions['top']>

export default {
  footway: 0,
  homes: [],
  blocks: [
    // The eastern pair looks east over its drive.
    [
      'w486180367',
      'boxFlats',
      {
        ...modern,
        front: 0,
        walls: { 0: ['W.WF', 'GD.F'], 1: ['.w.', '...'], 2: ['W.F', 'F.F'] },
        clad: { 0: ['.a..', '..a.'], 2: ['.a.', '...'] },
        top: undefined,
      },
    ],
    [
      'w486180365',
      'boxFlats',
      {
        ...modern,
        front: 0,
        walls: { 0: ['FW.W', 'F.DG'], 2: ['F.W', 'F.F'], 3: ['.w.w', '..w.'] },
        clad: { 0: ['..a.', '.a..'], 2: ['.a.', '...'] },
        top: { ...third, back: 1.5, keep: [3] },
        stacks: [[1.2, 6.5, 1]],
        stackWall: yellow,
      },
    ],
    // The western pair looks west.
    [
      'w486180362',
      'boxFlats',
      {
        ...modern,
        front: 2,
        walls: { 0: ['F.W', 'F.F'], 1: ['.w.', '...'], 2: ['W.WF', 'GD.F'] },
        clad: { 0: ['.a.', '...'], 2: ['.a..', '..a.'] },
        top: undefined,
      },
    ],
    [
      'w486180364',
      'boxFlats',
      {
        ...modern,
        front: 2,
        walls: { 0: ['W.F', 'F.F'], 2: ['FW.W', 'F.DG'], 3: ['w.w.', '.w..'] },
        clad: { 0: ['.a.', '...'], 2: ['..a.', '.a..'] },
        top: { ...third, back: 2.2, keep: [1] },
      },
    ],
  ],
} satisfies StreetStudy
