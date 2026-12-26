import type { BlockOptions } from '../homeBlocks'
import type { StreetStudy } from '../streetStudies'

// Vie, Chesterton. The August 2013 account shows shared courts and cycle
// stands. The Scholars Walk particulars show buff brick, darker panels and
// glazed balcony rails. Storeys and frontage sides follow OSM and the EA
// 2022 composite. Door positions, individual lights and roof forms are estimates.
// https://livecambridge.wordpress.com/2013/08/12/the-streetscape-at-new-developments/
// https://media.onthemarket.com/properties/1185666/doc_0_2.pdf
// The distinctive four high houses have a top terrace in the sales account.
// https://rah.co.uk/property/scholars-walk-cambridge-2/
const gault = 'gault:#c4ab84'
const panel = 'board:#795943'
const joinery = '#42494b'
const walk = {
  front: 2,
  floors: 3,
  levels: [10.95, 13.076],
  ridges: 'along',
  wall: gault,
  panel,
  frame: joinery,
  overhang: 0.127,
  rail: 'glass',
  slab: '#777b7a',
  balcony: [1.089],
  canopy: 'none',
  walls: { 2: ['wPw', 'wDw'], 0: ['FBF', 'Fww'] },
  usual: ['Pw', 'ww'],
} satisfies BlockOptions
const tall = {
  front: 0,
  levels: [10.883, 10.883],
  floors: 3,
  wall: gault,
  base: gault,
  panel,
  frame: joinery,
  rail: 'glass',
  balcony: [1.018],
  slab: '#696f72',
  usual: ['ns', 'ww'],
  top: {
    back: 1.194,
    high: 2.681,
    keep: [1, 3],
    wall: panel,
    usual: ['F'],
    walls: { 0: ['FF'], 1: ['.'], 3: ['.'] },
    overhang: 0.175,
  },
} satisfies BlockOptions
export default {
  homes: [
    // The back-to-back paths are not the same street. The narrow terraces
    // meet w65696384 directly, with their gardens inside the court.
    {
      type: 'flushRow',
      edge: 1,
      road: 'w65696384',
      depth: 10.302,
      floors: 3,
      eaves: 8.47,
      ridge: 11.023,
      wall: gault,
      upper: 'gault:#c4ad8b',
      cover: 'zinc:#737677',
      frame: joinery,
      garden: 'none',
      porch: 'none',
      juliet: 'bars',
      doorStyle: 'panel',
      paint: '#4d4a43',
      lower: [[0.674, 1.316, 2]],
      upperWindows: [
        [0.214, 0.738, 1],
        [0.697, 1.38, 2, 5.054, 2.047],
      ],
      patches: [[0.426, 0.397, 0.306, 5.059, panel]],
      homes: [
        ['w853003508', 'L', { paint: '#465053' }],
        ['w853003509', 'R'],
        ['w853003510', 'L'],
        ['w853003511', 'R', { paint: '#39474a' }],
        ['w853003512', 'L', { paint: '#39474a' }],
        ['w853003513', 'R'],
        ['w853003514', 'L'],
        ['w135673330', 'R', { paint: '#465053' }],
      ],
    },
    // Deeper row facing the north-west side of the shared drive.
    {
      type: 'flushRow',
      edge: 2,
      depth: 14.58,
      levels: [10.51, 12.022],
      floors: 3,
      wall: 'gault:#c6ad82',
      cover: 'zinc:#727779',
      frame: joinery,
      porch: 'hood',
      hood: '#525958',
      garden: 'paved',
      paving: 'block',
      juliet: 'glass',
      doorStyle: 'half',
      lower: [[0.683, 1.903, 2]],
      upperWindows: [
        [0.27, 0.93, 1],
        [0.706, 1.796, 2, 5.108, 2.056],
      ],
      patches: [
        [0.436, 0.482, 0.06, 2.344, panel],
        [0.436, 0.482, 3.001, 5.109, panel],
      ],
      homes: [
        ['w853003515', 'R', { paint: '#424b4b' }],
        ['w853003516', 'L', { paint: '#4c3c36' }],
        ['w853003517', 'R', { paint: '#4c3c36' }],
        ['w853003518', 'L', { paint: '#484d4c' }],
        ['w853003519', 'R', { paint: '#484d4c' }],
        ['w135673341', 'L', { paint: '#424b4b' }],
      ],
    },
  ],
  blocks: [
    // These four share a roof and open onto the parallel footpath at the
    // north-west side. Place the projecting balconies towards the court.
    ['w853003500', 'slopeFlats', { ...walk, walls: { ...walk.walls, 3: ['nwF', 'nwF'] } }],
    ['w853003501', 'slopeFlats', { ...walk, walls: { 2: ['Pww', 'Fdw'], 0: ['BFF', 'wwF'] } }],
    [
      'w853003502',
      'slopeFlats',
      {
        ...walk,
        paths: [
          [
            [3.748, -0.35],
            [3.748, -1.27],
          ],
        ],
        walls: { 2: ['wwP', 'wdF'], 0: ['FFB', 'Fww'] },
      },
    ],
    ['w853003503', 'slopeFlats', { ...walk, walls: { ...walk.walls, 1: ['Fwn', 'Fwn'] } }],
    [
      'w853003499',
      'slopeFlats',
      {
        ...walk,
        levels: [11.15, 13.06],
        front: 0,
        // The path reaches the oblique edge of w65696384.
        paths: [
          [
            [4.987, -0.35],
            [4.987, -5.55],
          ],
        ],
        ridges: 'across',
        walls: { 0: ['wJ', 'wD'], 1: ['BPwF', 'FPwF'], 2: ['nw'], 3: ['wPBw', 'wPFw'] },
      },
    ],
    // Terrace-facing penthouses and individual ground-floor doors.
    ['w135673334', 'boxFlats', { ...tall, walls: { 0: ['JPw', 'BPw', 'dFw'], 2: ['FBw', 'wFw'] } }],
    ['w853003507', 'boxFlats', { ...tall, walls: { 0: ['wPJ', 'wPB', 'wFd'], 2: ['wBF', 'wFw'] } }],
    ['w853003506', 'boxFlats', { ...tall, walls: { 0: ['wPJ', 'wPB', 'wFd'], 2: ['wBF', 'wFw'] } }],
    ['w853003505', 'boxFlats', { ...tall, walls: { 0: ['JPw', 'BPw', 'dFw'], 2: ['FBw', 'wFw'] } }],
    // The larger corner stair beside the turn into Pepys Court.
    [
      'w135675119',
      'slopeFlats',
      {
        front: 2,
        floors: 4,
        eaves: 12,
        ridge: 13.5,
        wall: gault,
        panel,
        frame: joinery,
        rail: 'glass',
        canopy: 'none',
        overhang: 0.15,
        walls: { 2: ['PJFgFJP', 'wFFDFwF'], 1: ['BFw', 'FFw'], 0: ['BFwPBFw', 'FFwPFwF'], 3: ['wnF', 'wwF'] },
      },
    ],
  ],
} satisfies StreetStudy
