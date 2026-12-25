import { brown, house, red, type House } from '../regional/ladyMargaretParts'
import type { BuildingDetail } from './types'

// One of the former villas of St John's College School in Grange Road. The map
// marks it as part of the school, and no source seen here gives it a name of its
// own. Heights and roof shapes: Environment Agency 1 m LiDAR, December 2019.
// No photograph of its walls was found, so brick, windows and doors are
// estimates. See tools/buildings/sites/w166259622.json.
const stone = 'stone:#d5cbb9'
const spec: House = {
  eaves: 6.2,
  wall: red,
  upper: 'tile:#8d4f3b',
  split: 3.4,
  cover: brown,
  sill: stone,
  door: '#7a2b2b',
  usual: {
    step: 3.2,
    w: 1.7,
    lights: 3,
    rows: [
      [0.85, 1.6],
      [3.9, 1.45],
    ],
  },
  sides: {
    0: { high: 3.4, open: [] },
    1: { high: 3.4, open: [] },
    2: { high: 3.4, open: [] },
    3: { high: 3.4 },
    4: { high: 3.4, open: [] },
    // Between the two gabled wings on the street side
    8: {
      open: [
        ['w', 0.18, 0.85, 1.7, 1.6, 3],
        ['d', 0.5, 0, 1.2, 2.2],
        ['w', 0.82, 0.85, 1.7, 1.6, 3],
        ['w', 0.18, 3.9, 1.5, 1.45, 3],
        ['w', 0.5, 3.9, 1.1, 1.45, 2],
        ['w', 0.82, 3.9, 1.5, 1.45, 3],
      ],
      draw: (k) => k.box(0, 2.7, 0.5, 2.1, 0.16, 1, '#4b4038'),
    },
    5: { high: 6 },
    6: { high: 6 },
    7: { high: 6 },
    9: { high: 5.7 },
    10: {
      top: [
        [0, 5.7],
        [0.795, 5.7],
        [0.8, 4.4],
        [1, 3.25],
      ],
    },
    11: { high: 3.3 },
    12: { high: 3.2, open: [] },
    13: {
      top: [
        [0, 3.25],
        [0.66, 3.65],
        [1, 2.55],
      ],
    },
    14: {
      high: 2.6,
      open: [
        ['w', 0.25, 0.8, 1.7, 1.3, 3],
        ['w', 0.7, 0.8, 1.7, 1.3, 3],
      ],
    },
    15: { high: 2.6, open: [] },
    16: {
      high: 2.6,
      open: [
        ['p', 0.5, 0, 2.6, 2.2, 4],
        ['w', 0.15, 0.8, 1.7, 1.3, 3],
        ['w', 0.85, 0.8, 1.7, 1.3, 3],
      ],
    },
    17: {
      top: [
        [0, 2.5],
        [0.73, 3.8],
        [1, 3.8],
      ],
    },
  },
  roofs: [
    { at: [-19.4, -0.85, -6.1, 1.3], eaves: 6.2, ridge: 9.4, over: 0.4 },
    {
      at: [-7.45, -0.85, -10.95, -2],
      eaves: 6,
      ridge: 8.6,
      turn: true,
      hips: [0, -1],
      lights: [[['w', 0.5, 6.5, 1, 0.9, 2]], []],
    },
    {
      at: [-22, -15.4, -12, -2],
      eaves: 5.7,
      ridge: 8.5,
      turn: true,
      hips: [0, 0],
      lights: [[['w', 0.5, 6.2, 1, 0.9, 2]], []],
    },
  ],
  lids: [
    [0, brown, [-10, 2.5, 5], [0.2, 2.5, 5], [0.2, 3.9, 1.3], [-10, 3.9, 1.3]],
    [0, brown, [-22.4, 2.6, 3.5], [-9.9, 2.6, 3.5], [-9.9, 3.7, 1.3], [-22.4, 3.7, 1.3]],
    [3.3, 'felt:#5c5e60', [-22.3, 3.3, -3], [-19.4, 3.3, -3], [-19.4, 3.3, 1.4], [-22.3, 3.3, 1.4]],
    [0, brown, [-23.8, 3.2, -12.1], [-22, 4.4, -12.1], [-22, 4.4, -2.9], [-23.8, 3.2, -2.9]],
    [3.4, 'zinc:#6d7276', [-0.8, 3.4, 0], [-0.8, 3.4, -4.2], [0.6, 3.4, -4.2], [0.6, 3.4, -0.6]],
  ],
  inner: [
    [
      [-19.4, 1.3],
      [-0.85, 1.3],
      3.6,
      6.2,
      [
        ['w', 0.15, 4.3, 1.5, 1.3, 3],
        ['w', 0.4, 4.3, 1.5, 1.3, 3],
        ['w', 0.65, 4.3, 1.5, 1.3, 3],
        ['w', 0.88, 4.3, 1.5, 1.3, 3],
      ],
    ],
    [[-0.85, 1.3], [-0.85, -6.1], 3.4, 6.2, [['w', 0.6, 4, 1.5, 1.4, 3]]],
    [[-22, -12], [-22, -2], 4.2, 5.7],
    [[-22, -2], [-19.4, -2], 3.3, 5.7],
    [[-19.4, -2], [-19.4, 1.3], 3.3, 6.2],
  ],
  stacks: [
    [-6, -2.4, 11.2, 3, true],
    [-14, -2.4, 11.2, 4, true],
  ],
}

const model: BuildingDetail = {
  id: 'w166259622',
  name: 'St John’s College School, Grange Road',
  view: [-772, -683.3, -783.85, -683.5, 4],
  eaves: 6.2,
  roofRise: 3.2,
  mass(k, site) {
    house(k, site, spec)
    return true
  },
}
export default model
