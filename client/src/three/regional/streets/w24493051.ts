import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Pepys Court. A May 2026 view from the Equiano Bridge identifies dark
// timber penthouses over the trees. The estate particulars show shared
// gardens and undercroft parking. EA 2022 composite levels, top-storey
// setbacks, cladding modules, rails and individual doors estimated.
// https://docs.planning.org.uk/20260527/179/TFA7VHDX0BI00/dodf3n0kf4sbrckh.pdf#page=4
// https://media.onthemarket.com/properties/1094661/doc_0_1.pdf
const panel = 'board:#6f5341'
const court = {
  base: 'gault:#b49b70',
  wall: 'gault:#c4ad86',
  panel,
  frame: '#484f50',
  slab: '#757974',
  rail: 'glass',
  balcony: [1.245],
  pitch: 3.135,
  canopy: 'slab',
  finishes: { t: panel, r: 'render:#e3e1d5' },
  sizes: { F: [1.483, 2.143, 2] },
} satisfies BlockOptions

export default {
  homes: [
    {
      type: 'flushRow',
      edge: 3,
      depth: 13.51,
      floors: 3,
      eaves: 8.59,
      ridge: 10.055,
      wall: 'gault:#c7ad80',
      cover: 'zinc:#767775',
      frame: '#43494a',
      porch: 'hood',
      hood: '#464946',
      garden: 'open',
      plot: 2.08,
      lower: [[0.659, 2.082, 2]],
      upperWindows: [
        [0.247, 1.075, 1],
        [0.695, 1.955, 2, 5.124, 2.102],
      ],
      patches: [[0.438, 0.63, 0.235, 5.125, panel]],
      juliet: 'glass',
      homes: [
        ['w853003523', 'R', { paint: '#413a35' }],
        ['w853003524', 'L', { paint: '#374548' }],
        ['w135673336', 'R', { paint: '#3b4547' }],
      ],
    },
    {
      type: 'flushRow',
      edge: 3,
      depth: 12.482,
      floors: 3,
      eaves: 8.402,
      ridge: 9.97,
      wall: 'gault:#bda681',
      frame: '#4a4f52',
      cover: 'zinc:#716f68',
      garden: 'paved',
      porch: 'hood',
      hood: '#756b5e',
      juliet: 'glass',
      lower: [
        [0.57, 1.36, 2],
        [0.828, 0.87, 1],
      ],
      upperWindows: [
        [0.241, 1.278, 1],
        [0.689, 2.043, 2, 5.145, 2.189],
      ],
      patches: [[0.434, 0.637, 0.177, 5.145, panel]],
      homes: [
        ['w853003525', 'L', { paint: '#534039' }],
        ['w135673332', 'R', { paint: '#4c3c38' }],
      ],
    },
  ],
  blocks: [
    // The street side meets the long paved approach, while the lower
    // balcony elevation faces the central green.
    [
      'w135685357',
      'boxFlats',
      {
        ...court,
        front: 1,
        floors: 3,
        eaves: 9.61,
        parapet: 0.446,
        parking: 5.321,
        top: {
          back: 2.13,
          high: 3.049,
          wall: panel,
          usual: ['FJF'],
          roof: 'mono',
          rise: 0.816,
          overhang: 0.412,
        },
        walls: {
          0: ['FBFPgFBF', 'FFFPDFFF'],
          1: ['PFJBwgFPPFJBgFPPFwgBJF', 'PFFUwDFPPFFwDFPPFwDUFF'],
          2: ['PFwPJFwP', 'PFwPFFwP'],
          3: ['BFPwBFFwPBFFBPFwBFPwBF', 'FFPwFFFwPFFFFPFwFFPwFF'],
        },
        clad: {
          1: ['..tt...r..tt...r...tt.', '..tt...r..tt...r...tt.', '......................'],
          3: ['tt...rr..tt..tt...rr..', 'tt...rr..tt..tt...rr..', '......................'],
        },
      },
    ],
    [
      'w135685359',
      'boxFlats',
      {
        ...court,
        front: 2,
        eaves: 14.235,
        floors: 5,
        balcony: [1.413],
        top: { back: 1.602, wall: panel, high: 3.051, usual: ['FJ'], overhang: 0.53 },
        walls: {
          2: ['BPwFgFPB', 'FPwFDFPF'],
          0: ['BFBBwBFB', 'FFwFFwFF'],
          1: ['FBw', 'FFw'],
          3: ['nPw', 'nFw'],
        },
        clad: { 0: ['t.tt.t.t', '........'], 2: ['.t.r.r.t', '........'] },
      },
    ],
    [
      'w135685371',
      'boxFlats',
      {
        ...court,
        front: 11,
        eaves: 12.86,
        floors: 4,
        top: { back: 1.039, high: 2.59, wall: panel, usual: ['FP'], overhang: 0.285 },
        walls: {
          11: ['wBgF', 'wFDF'],
          2: ['B', 'F'],
          4: ['Fw'],
          5: ['BFBF', 'FFFF'],
          8: ['FwB', 'FwF'],
          10: ['Pw'],
          12: ['wP'],
        },
        usual: ['n'],
      },
    ],
  ],
} satisfies StreetStudy
