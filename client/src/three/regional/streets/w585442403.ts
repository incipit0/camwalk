import type { BlockOptions } from '../homeBlocks'
import type { WallPlan } from '../homeTypes'
import type { StreetStudy } from '../streetStudies'

// Rudduck Way, the three fan-shaped apartment buildings and the two short
// townhouse terraces opposite. OSM outlines and EA 2022 1 m heights.
// https://alisonbrooksarchitects.com/knights-park-reconnaisance-eddington-cambridge/ (25 August 2023)
// https://www.ribaj.com/buildings/knights-park-cambridge-by-pollard-thomas-edwards-alison-brooks/ (15 May 2025)
// https://www.geograph.org.uk/photo/6317755 (10 November 2019)
// Inset balconies, tall glazing, pale brick piers and a glazed link.
// The short span between Ash and Beech best fits the bridge. Its depth
// and number of floors, the entrance bays, terrace handing and tints are
// estimates. The full ground route on w938363222 stays open below.
const palazzo: BlockOptions = {
  floors: 5,
  eaves: 15.36,
  ridge: 15.36,
  parapet: 0.44,
  ground: 3.34,
  wall: 'brick:#cdc0a6',
  base: 'brick:#ab9a80',
  frame: '#463e36',
  trim: '#76695b',
  head: 2.56,
  pitch: 3.2,
  piers: 0.125,
  rail: '#57483a',
  slab: '#b9aa95',
  usual: ['FPF', 'FFF'],
  panel: 'zinc:#897e6b',
  door: '#55463c',
  bands: [
    [3.21, 0.18, 'brick:#d6c8ac'],
    [15.07, 0.19, 'brick:#d6c8ac'],
  ],
  widths: {},
  sizes: { F: [1.72, 2.27, 2], R: [2.97, 2.36, 3], J: [1.72, 2.26, 2], D: [2.12, 2.58, 2] },
  solar: 16,
}
const rear: WallPlan = {
  lower: [[0.5, 4.21, 3, 2.52, 2.4]],
  upper: [
    [0.24, 1.75, 2],
    [0.74, 1.73, 2],
  ],
}
const flank: WallPlan = {
  lower: [
    [0.2, 1.03, 1],
    [0.72, 2.09, 2],
  ],
  upper: [
    [0.26, 1.32, 1],
    [0.73, 2.17, 2],
  ],
}

export default {
  blocks: [
    // Oak. The two faces looking into Veteran Oak Gardens meet at a fold.
    [
      'w640386509',
      'cityFlats',
      {
        ...palazzo,
        front: 5,
        walls: {
          0: ['RFFJ', 'FFFd'],
          1: ['JFR', 'FFX'],
          2: ['RFF', 'FFd'],
          3: ['FJRF', 'FFFF'],
          4: ['FRFF', 'FFFF'],
          5: ['FPgJ', 'FFDF'],
          6: ['FJFR', 'FFdF'],
          7: ['RFF', 'XFJ'],
        },
        widths: { 0: [1.39, 1, 1, 1], 1: [1, 1, 1.41], 5: [1.1, 1, 1.25, 1] },
        clad: { 5: ['..b.', '..b.', '....'] },
        finishes: { b: 'zinc:#857764' },
      },
    ],
    // Ash. Two rooms on the south-east face open into the high-level link.
    [
      'w640386510',
      'cityFlats',
      {
        ...palazzo,
        front: 3,
        wall: 'brick:#c8baa2',
        walls: {
          0: ['JRF', 'FFF'],
          1: ['RFFJR', 'RFF..', 'RFF..', 'RFFJF', 'FFdFF'],
          2: ['JFRFFJR', 'FFFdFFF'],
          3: ['gF', 'DF'],
          4: ['RFJFFR', 'FFFdFF'],
          5: ['FRFFJ', 'FFdFF'],
          6: ['JFR', 'FFX'],
        },
        widths: { 2: [1, 1, 1.5, 1, 1, 1, 1.5], 4: [1.5, 1, 1, 1, 1, 1.5] },
        clad: { 3: ['b.', '..'] },
        finishes: { b: 'zinc:#736554' },
        // From the five thresholds in face order. Keep the fourth run
        // 10 cm longer to lap both corners under the bend in w938363223.
        paths: [
          [
            [6.257, 29.893],
            [2.88, 32.129],
          ],
          [
            [0.5, 11.214],
            [-12.014, 12.165],
          ],
          [
            [1.476, -0.35],
            [1.476, -0.9],
          ],
          [
            [15.033, 6.285],
            [17.938, 2.338],
          ],
          [
            [25.213, 19.471],
            [29.183, 17.821],
          ],
        ],
      },
    ],
    // Beech. Edge 6 is the west abutment. The shared entrance faces the
    // continuation of Rudduck Way, on edge 3.
    [
      'w640386511',
      'cityFlats',
      {
        ...palazzo,
        front: 6,
        eaves: 15.46,
        ridge: 15.46,
        wall: 'brick:#d3c4a9',
        walls: {
          0: ['FJRF', 'FFdF'],
          1: ['RFFJFRFJ', 'FFFFdFFF'],
          2: ['FJ', 'FF'],
          3: ['JFPgFFR', 'FFFDFLF'],
          4: ['RFFJF', 'FFdFF'],
          5: ['RJF', 'XFF'],
          6: ['RFF', '..F', '..F', 'JFF', 'FFF'],
        },
        widths: { 1: [1.42, 1, 1, 1, 1, 1.42, 1, 1], 3: [1, 1, 1, 1.2, 1, 1, 1.45] },
        clad: { 3: ['...b...', '.......'] },
        finishes: { b: 'zinc:#756554' },
        add: [
          {
            type: 'cityFlats',
            at: [0.42, 6.38, -9.7, 0],
            above: 6.35,
            floors: 2,
            eaves: 12.46,
            ridge: 12.46,
            parapet: 0.24,
            wall: 'zinc:#796c59',
            walls: { 0: ['.'], 1: ['XXX'], 2: ['.'], 3: ['XXX'] },
            bands: [[9.35, 0.16, 'zinc:#655b4e']],
          },
        ],
      },
    ],
  ],
  homes: [
    // Six houses at the Aston end. The long top line is nearly flat.
    {
      type: 'cubeTown',
      edge: 3,
      depth: 11.84,
      eaves: 9.87,
      ridge: 9.87,
      parapet: 0.42,
      wall: 'brick:#b8aa91',
      upper: 'brick:#ccbea1',
      split: 3.05,
      frame: '#454039',
      paint: '#594e42',
      trim: '#6d6359',
      doorStyle: 'tall',
      door: 1.15,
      tall: [2.44, 2.27],
      heads: [2.58, 5.91],
      lower: [[0.655, 2.99, 3]],
      upperWindows: [
        [0.207, 1.26, 1],
        [0.697, 2.52, 2],
      ],
      juliet: 'bars',
      patches: [
        [0.197, 1.71, 0, 3.01, 'zinc:#65584b'],
        [0.697, 2.78, 6.02, 9.43, 'zinc:#a1937d'],
      ],
      garden: 'beds',
      paving: 'flags',
      flatBacks: true,
      walls: { rear },
      homes: [
        ['w640386495', 'R', { garden: 'open', walls: { rear, left: flank } }],
        ['w906215708', 'R'],
        ['w906215707', 'R'],
        ['w906215706', 'R', { paint: '#514741' }],
        ['w906215705', 'R'],
        ['w906215704', 'R', { walls: { rear, right: flank } }],
      ],
    },
    // Across the continuation of Florey Terrace the zinc cap falls back.
    {
      type: 'cubeTown',
      edge: 3,
      depth: 12.0,
      eaves: 9.25,
      ridge: 10.58,
      mono: 'front',
      parapet: 0,
      wall: 'brick:#c3b399',
      frame: '#4b453e',
      trim: '#7a7267',
      cover: 'zinc:#716d64',
      paint: '#4b4035',
      doorStyle: 'tall',
      door: 1.15,
      heads: [2.59, 5.88],
      tall: [2.45, 2.11],
      lower: [[0.668, 3.01, 3]],
      upperWindows: [
        [0.22, 1.49, 1],
        [0.69, 2.7, 2],
      ],
      juliet: 'bars',
      patches: [[0.69, 3.12, 3.28, 8.92, 'board:#a89a84']],
      garden: 'beds',
      paving: 'flags',
      flatBacks: true,
      walls: { rear },
      homes: [
        ['w640386496', 'L', { garden: 'open', walls: { rear, left: flank } }],
        ['w906215716', 'L'],
        ['w906215715', 'L', { paint: '#685943' }],
        ['w906215714', 'L'],
        ['w906215713', 'L', { walls: { rear, right: flank } }],
      ],
    },
  ],
} satisfies StreetStudy
