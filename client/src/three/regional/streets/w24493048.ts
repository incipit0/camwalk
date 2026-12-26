import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Vie, Chesterton. The August 2013 account shows shared courts and cycle
// stands. The Scholars Walk particulars show buff brick, darker panels and
// glazed balcony rails. Storeys and frontage sides follow OSM and the EA
// 2022 composite. Door positions, individual lights and roof forms are estimates.
// https://livecambridge.wordpress.com/2013/08/12/the-streetscape-at-new-developments/
// https://media.onthemarket.com/properties/1185666/doc_0_2.pdf
const buff = 'gault:#bea480'
const timber = 'board:#735846'
const rail = '#555e60'
const wing = {
  wall: buff,
  panel: timber,
  rail: 'glass',
  frame: '#42494d',
  trim: rail,
  gutter: rail,
  canopy: 'slab',
  slab: '#71787a',
  balcony: [1.113],
  cover: 'zinc:#707679',
  pitch: 2.98,
  finishes: { t: timber, p: 'render:#e9e5d7' },
} satisfies BlockOptions

export default {
  // Shared surface throughout. Lamps on raised kerbs stop at Church Street.
  homes: [
    // The tall run opposite the first court, in one mapped outline.
    {
      type: 'flushRow',
      edge: 3,
      depth: 10.79,
      eaves: 9.68,
      ridge: 12.905,
      floors: 3,
      wall: buff,
      cover: 'zinc:#677076',
      garden: 'beds',
      paving: 'block',
      frame: '#44494a',
      lower: [[0.681, 1.696, 2]],
      upperWindows: [
        [0.219, 0.85, 1],
        [0.696, 1.673, 2, 5.052, 2.09],
      ],
      juliet: 'glass',
      porch: 'hood',
      hood: rail,
      patches: [
        [0.417, 0.504, 0.34, 2.28, timber],
        [0.417, 0.504, 2.979, 5.08, timber],
      ],
      homes: [
        [
          'w135673347',
          'RLRLRL',
          {
            each: {
              0: { paint: '#433c35', garden: 'open' },
              1: { paint: '#494344' },
              2: { paint: '#425250' },
              3: { paint: '#425250' },
              4: { paint: '#494344' },
              5: { paint: '#423b33', garden: 'open' },
            },
          },
        ],
      ],
    },
    // The narrower group facing the south-west arm of the walk.
    {
      type: 'flushRow',
      edge: 0,
      road: 'w24493053',
      depth: 10.797,
      eaves: 8.49,
      ridge: 11.04,
      floors: 3,
      wall: 'gault:#c7ad84',
      frame: '#4a5356',
      garden: 'open',
      porch: 'hood',
      hood: rail,
      lower: [[0.685, 1.572, 2]],
      upperWindows: [
        [0.237, 0.741, 1],
        [0.715, 1.284, 2, 5.089, 2.09],
      ],
      juliet: 'bars',
      cover: 'zinc:#697375',
      patches: [[0.418, 0.336, 0.234, 5.094, timber]],
      homes: [
        ['w853003497', 'L', { paint: '#503a2c' }],
        ['w853003496', 'R', { paint: '#3e4548', garden: 'beds' }],
        ['w853003495', 'L', { paint: '#3e4548', garden: 'beds' }],
        ['w853003494', 'R', { paint: '#503a2c' }],
      ],
    },
  ],
  blocks: [
    // Three wings about the service court. Entrances from the walk and
    // Church Street, with the vehicle opening off the rear lane.
    [
      'w135673335',
      'slopeFlats',
      {
        ...wing,
        front: 10,
        floors: 3,
        eaves: 9.01,
        ridge: 10.888,
        // The 2.1 m service passage w853003471 meets edge 6 at 10.05 m
        // and runs to the survey point between courtyard edges 3 and 4.
        widths: { 6: [2.65, 2.65, 2.65, 4.2, 2.993, 2.993, 2.993, 2.993, 2.993] },
        sizes: { T: [3.82, 2.1, 0] },
        // The two court doors share the last metre to w853003472. Stop
        // the cross path at the side of the flags before the drive turns.
        paths: [
          [
            [14.694, 8.487],
            [14.694, 17.26],
          ],
          [
            [4.853, 16.241],
            [14.019, 16.241],
          ],
          [
            [7.696, 32.142],
            [7.687, 40.192],
          ],
          [
            [-3.15, 21.127],
            [-11.7, 21.143],
          ],
          [
            [12.424, -0.35],
            [12.424, -1.9],
          ],
        ],
        walls: {
          0: ['JFP', 'wFF'],
          1: ['wPPgPww', 'FFFDwLw'],
          2: ['PWgWP', 'PFDwP'],
          3: ['wPP', 'wF.'],
          4: ['Pww', '.Fw'],
          5: ['FP'],
          6: ['FwBPFwBPF', 'FwFTFDFPF'],
          7: ['FBFwPFBF', 'FFFDwFFF'],
          9: ['wPJ', 'wFw'],
          10: ['PFBFgFBFP', 'PFFwDwFFP'],
        },
        clad: { 7: ['..tt..tt', '..tt..tt', '........'], 10: ['tt..p..tt', 'tt..p..tt', '.........'] },
        usual: ['wFw', 'wwF'],
      },
    ],
    [
      'w853003493',
      'boxFlats',
      {
        ...wing,
        front: 1,
        floors: 3,
        eaves: 9.68,
        ridge: 9.68,
        base: buff,
        wall: buff,
        top: { back: 1.185, high: 2.945, wall: timber, usual: ['FJ'], roof: 'mono', rise: 0.276 },
        walls: {
          0: ['BF', 'FF'],
          1: ['FPBwgPBwF', 'FPFWDwFwF'],
          2: ['PwJ', 'Pww'],
          3: ['nw'],
          4: ['PBwFPBwFPBw', 'PFwFPFwFPFw'],
        },
        clad: { 1: ['.tt..tt..', '.tt..tt..', '.........'] },
      },
    ],
    [
      'w135673331',
      'slopeFlats',
      {
        ...wing,
        front: 1,
        floors: 5,
        eaves: 14.96,
        ridge: 16.839,
        walls: {
          0: ['BFw', 'FFw'],
          1: ['FPBgBPF', 'FJBgBJF', 'wPFDFPw'],
          2: ['nPn', 'wsw'],
          3: ['BFwPBwF', 'FFwPFww'],
        },
        clad: { 1: ['.tt.tt.', '.tt.tt.', '.......'], 3: ['...tt..', '...tt..', '.......'] },
        balcony: [1.314, true],
        sizes: { F: [1.442, 2.152, 2] },
      },
    ],
  ],
} satisfies StreetStudy
