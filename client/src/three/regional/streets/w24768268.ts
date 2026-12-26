import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Grebe Court. The lettings photograph (consulted Dec 2026) shows buff brick,
// red bands and heads, paired gables, dark tiles, white casements and two
// stacks of iron balconies. Model the shared stair doors on the court.
// https://alto3-alto-media.s3.amazonaws.com/Hc9BvD_P1m36BO2-QHtP1xHU5mI/SqgNf124z7v6SQ83kYcFM5BNnPE/Brochure/%5B0%5D/BigYZA4Y60KBcQ6WeeziZQ.pdf#page=1
// EA composite 2022 on w137335461. Carry the same roof line through the party
// wall and estimate the other two from it, including details hidden from view.
// The southern path turns along the wall to meet the kerb on edge 1.
const grebe = {
  floors: 3,
  roof: 'gable',
  eaves: 8.7,
  ridge: 11.3,
  wall: 'gault:#c8aa77',
  cover: 'concrete:#584b43',
  gutter: '#342f2f',
  trim: '#e8e5de',
  frame: '#eeebe5',
  door: '#4b3832',
  sill: '#b88c6c',
  bands: [
    [2.83, 0.16, 'brick:#994c38'],
    [5.75, 0.16, 'brick:#994c38'],
    [8.39, 0.15, 'brick:#994c38'],
  ],
  lintel: 'brick:#994c38',
  rail: '#272729',
  balcony: [1.12, false],
  slab: '#a7a5a0',
  glazing: 'top',
  gablePosts: false,
  canopy: 'hood',
  sizes: { W: [1.95, 1.39, 3], w: [1.32, 1.39, 2] },
  usual: ['.'],
} satisfies BlockOptions
const east = {
  ...grebe,
  front: 3,
  levels: [13.51, 16.11],
  gablets: [
    [3, 0.214, 4.43, 1.88],
    [3, 0.786, 4.43, 1.88],
  ],
} satisfies BlockOptions

export default {
  blocks: [
    // The two separate blocks turn their gables towards the service court.
    [
      'w137335467',
      'courtFlats',
      {
        ...grebe,
        front: 0,
        gablets: [
          [0, 0.22, 4.4, 1.91],
          [0, 0.78, 4.4, 1.91],
        ],
        walls: { 0: ['wBwgwBw', 'wWwDwWw'], 1: ['wsw'], 2: ['wWwnwWw', 'wWwdwWw'], 3: ['s.w'] },
        fences: [['beds', [0.6, -1.62], [6.3, -1.62], 0.71]],
      },
    ],
    [
      'w137335456',
      'courtFlats',
      {
        ...grebe,
        front: 2,
        gablets: [
          [2, 0.214, 4.36, 1.96],
          [2, 0.786, 4.36, 1.96],
        ],
        walls: { 2: ['wBwgwBw', 'wWwDwWw'], 3: ['w.s'], 0: ['wWwnwWw', 'wWwWwWw'], 1: ['s.w'] },
        mitrePaths: true,
        paths: [
          [
            [9.28, -0.2],
            [9.28, -2.83],
            [2.11, -2.83],
          ],
        ],
        fences: [['beds', [11.91, -1.48], [18.1, -1.48], 0.74]],
      },
    ],
    [
      'w137335463',
      'courtFlats',
      { ...east, walls: { 3: ['wBwgwBw', 'wWwDwWw'], 2: ['ws.w'], 1: ['WwwnswW'], 0: ['.'] } },
    ],
    [
      'w137335461',
      'courtFlats',
      { ...east, walls: { 3: ['wBwgwBw', 'wWwDwWw'], 1: ['WwsnwwW'], 0: ['w.sw'], 2: ['.'] } },
    ],
  ],
} satisfies StreetStudy
