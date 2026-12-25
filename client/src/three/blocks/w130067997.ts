import { brown, house, red, type House } from '../regional/ladyMargaretParts'
import type { BuildingDetail } from './types'

// Strathaird, a villa of 1897 that Lucy Cavendish College uses for meetings and
// conferences. Heights and roof shapes: Environment Agency 1 m LiDAR, December
// 2019. No photograph of the walls was found, so the red brick, the windows and
// the doors are estimates. See tools/buildings/sites/w130067997.json.
const stone = 'stone:#d5cbb9'
const spec: House = {
  eaves: 6.4,
  wall: red,
  cover: brown,
  band: stone,
  split: 3.45,
  sill: stone,
  door: '#25423a',
  usual: {
    step: 3.1,
    w: 1.25,
    lights: 1,
    rows: [
      [0.8, 1.85],
      [3.95, 1.65],
    ],
  },
  sides: {
    0: { high: 3, open: [] },
    1: {
      high: 3,
      open: [
        ['p', 0.35, 0, 1.8, 2.5, 2],
        ['w', 0.72, 0.8, 1.5, 1.7, 2],
      ],
    },
    2: { high: 3 },
    4: { high: 3.9, open: [] },
    5: {
      high: 3.9,
      open: [
        ['w', 0.22, 0.7, 1.5, 1.9, 2],
        ['p', 0.62, 0, 2.4, 2.6, 3],
      ],
    },
    6: {
      high: 3.9,
      open: [
        ['w', 0.16, 0.7, 1.5, 1.9, 2],
        ['w', 0.38, 0.7, 1.5, 1.9, 2],
        ['w', 0.62, 0.7, 1.5, 1.9, 2],
        ['w', 0.84, 0.7, 1.5, 1.9, 2],
      ],
    },
    7: { high: 3.9 },
    9: {
      open: [
        ['d', 0.19, 0, 1, 2.15],
        ['w', 0.5, 0.8, 1.25, 1.85, 1],
        ['w', 0.82, 0.8, 1.25, 1.85, 1],
        ['w', 0.22, 3.95, 1.1, 1.65, 1],
        ['w', 0.52, 3.95, 1.25, 1.65, 1],
        ['w', 0.82, 3.95, 1.25, 1.65, 1],
      ],
    },
    10: { open: [['w', 0.5, 3.95, 0.8, 1.6, 1]] },
    11: {
      open: [
        ['d', 0.45, 0, 1.2, 2.3],
        ['w', 0.45, 3.95, 1.7, 1.65, 2],
      ],
      draw(k) {
        // Stone doorcase
        for (const x of [-1.05, 0.68]) k.box(x, 1.3, 0.08, 0.3, 2.7, 0.18, stone)
        k.box(-0.19, 2.75, 0.14, 2.5, 0.3, 0.34, stone)
      },
    },
  },
  roofs: [
    { at: [-12.4, -2, -11, 4], eaves: 6.4, ridge: 9.9, turn: true, hips: [3, -1], over: 0.4 },
    {
      at: [-14.1, 0, -1.8, 8.6],
      eaves: 6.4,
      ridge: 10.1,
      timber: '#4b4038',
      gable: 'render:#e6e2d6',
      lights: [[['w', 0.5, 7, 1.2, 1.3, 2]], [['w', 0.5, 7, 1.2, 1.3, 2]]],
    },
    { at: [-15.1, -12, -3.2, 0.6], eaves: 6.4, ridge: 8.3, hips: [0, -1] },
  ],
  lids: [
    [3.9, 'felt:#5c5e60', [0.4, 3.9, -10.9], 6, 7, 8],
    [3, 'zinc:#6d7276', 0, 1, 2, 3, [-2, 3, 0]],
  ],
  inner: [
    [
      [-2, 0],
      [-2, -6.6],
      3,
      6.4,
      [
        ['w', 0.3, 3.95, 1.25, 1.6, 1],
        ['w', 0.75, 3.95, 1.25, 1.6, 1],
      ],
    ],
    [
      [-2, -10.95],
      [-12.4, -10.95],
      3.9,
      6.4,
      [
        ['w', 0.2, 4.4, 1.25, 1.3, 1],
        ['w', 0.5, 4.4, 1.25, 1.3, 1],
        ['w', 0.8, 4.4, 1.25, 1.3, 1],
      ],
    ],
  ],
  stacks: [
    [-7.2, -5.6, 12.2, 4],
    [-10.4, 3.4, 12.2, 3, true],
    [-3, 3.4, 12.2, 4, true],
  ],
}

const model: BuildingDetail = {
  id: 'w130067997',
  name: 'Strathaird, Lucy Cavendish College',
  view: [-548, -868, -557, -861, 4],
  eaves: 6.4,
  roofRise: 3.7,
  mass(k, site) {
    house(k, site, spec)
    return true
  },
}
export default model
