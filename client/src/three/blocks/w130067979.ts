import { house, type House } from '../regional/ladyMargaretParts'
import type { BuildingDetail } from './types'

// Warburton Hall of Lucy Cavendish College, opened in 1993: the dining hall in
// a high north range and lower rooms to the south, in red brick under tiles.
// Its south gable shows beside the New Building in a photograph by R H
// Partnership, 2022. Heights and roof shapes: Environment Agency 1 m LiDAR,
// December 2019. See tools/buildings/sites/w130067979.json for what is estimated.
const red = 'brick:#94604c',
  stone = 'stone:#d5cbb9'
const spec: House = {
  eaves: 6.1,
  wall: red,
  cover: 'plain:#6b473b',
  trim: '#54463c',
  frame: '#4b4038',
  door: '#5b4632',
  sill: stone,
  usual: {
    step: 3.3,
    w: 1.7,
    lights: 2,
    rows: [
      [0.8, 1.6],
      [3.7, 1.5],
    ],
  },
  sides: {
    0: {
      high: 6.1,
      open: [
        ['w', 0.1, 0.8, 1.7, 1.6, 2],
        ['w', 0.27, 0.8, 1.7, 1.6, 2],
        ['p', 0.45, 0, 2.2, 2.4, 2],
        ['w', 0.65, 0.8, 1.7, 1.6, 2],
        ['w', 0.85, 0.8, 1.7, 1.6, 2],
        ['w', 0.1, 3.7, 1.7, 1.5, 2],
        ['w', 0.27, 3.7, 1.7, 1.5, 2],
        ['w', 0.45, 3.7, 1.7, 1.5, 2],
        ['w', 0.65, 3.7, 1.7, 1.5, 2],
        ['w', 0.85, 3.7, 1.7, 1.5, 2],
      ],
      draw: (k, w) => k.box(-0.05 * w, 2.75, 0.5, 3, 0.16, 1, '#54463c'),
    },
    1: { high: 6 },
    // Tall windows of the hall
    2: {
      high: 6,
      open: [
        ['w', 0.2, 1, 1.5, 4.2, 2],
        ['w', 0.5, 1, 1.5, 4.2, 2],
        ['w', 0.8, 1, 1.5, 4.2, 2],
      ],
    },
    3: { high: 6 },
    4: {
      high: 5.3,
      open: [
        ['w', 0.64, 0.8, 1.6, 1.6, 2],
        ['w', 0.88, 0.8, 1.6, 1.6, 2],
        ['w', 0.2, 1, 1.5, 4, 2],
      ],
    },
    5: { high: 5.3 },
    6: {
      top: [
        [0, 4.85],
        [1, 3],
      ],
    },
    7: { high: 3.1 },
    8: {
      top: [
        [0, 3],
        [1, 4.85],
      ],
    },
    9: { high: 4 },
    10: { high: 1.05, open: [] },
    11: { high: 1.05, open: [] },
    12: { high: 1.05, open: [] },
    13: { high: 1.05, open: [] },
    14: { high: 1.05, open: [] },
    15: { high: 1.05, open: [] },
    16: { high: 1.05, open: [] },
    17: { high: 1.05, open: [] },
    18: { high: 5.5 },
    19: { high: 5.7 },
  },
  roofs: [
    {
      at: [-28.6, -15.8, 0.35, 14.3],
      eaves: [9, 7.6],
      ridge: 13.7,
      gable: red,
      lights: [[['w', 0.5, 9.4, 1.6, 1.6, 2]], [['w', 0.5, 11, 1.3, 1.2, 2]]],
    },
    { at: [-32, -28, 0.4, 14.4], eaves: [5.3, 4], ridge: 8.6, off: 0.45, hips: [0, -1] },
    {
      at: [-16, 0.4, 0, 14.2],
      eaves: [6.1, 5.5],
      ridge: 11.3,
      hips: [-1, 0],
      lights: [[], [['w', 0.5, 6.6, 1.9, 1.7, 3]]],
    },
  ],
  inner: [
    // The hall above the lower parts on either side
    [
      [-15.8, 0.32],
      [-28.6, 0.32],
      0,
      9,
      [
        ['w', 0.62, 1, 1.5, 4.6, 2],
        ['w', 0.1, 6.7, 1.5, 1.5, 2],
        ['w', 0.3, 6.7, 1.5, 1.5, 2],
        ['w', 0.5, 6.7, 1.5, 1.5, 2],
      ],
    ],
    [
      [-28.6, 14.35],
      [-15.8, 14.35],
      1.05,
      7.6,
      [
        ['p', 0.5, 1.1, 2.4, 2.4, 3],
        ['w', 0.18, 2, 1.5, 4.2, 2],
        ['w', 0.82, 2, 1.5, 4.2, 2],
      ],
    ],
    [[-31.8, 14.4], [-28.6, 14.4], 1.05, 4],
    [[-28.6, 0.35], [-28.6, 14.3], 4, 7.6],
    [[-15.8, 14.3], [-15.8, 0.3], 5.5, 7.6],
  ],
  lids: [
    [0, 'plain:#6b473b', [-34.95, 3, 4.1], [-31.9, 4.9, 4.1], [-31.9, 4.9, 11.3], [-34.95, 3, 11.3]],
    [1.05, 'stone:#bdb5a6', [-31.7, 1.05, 14.4], [-16.6, 1.05, 14.3], [-16.6, 1.05, 15.9], [-30.9, 1.05, 15.9]],
    [1.05, 'stone:#bdb5a6', 13, 14, 15, 16],
    // The hall stands forward under its own strip of roof on the east side.
    [0, 'plain:#6b473b', [-22.7, 6, -1.4], [-15.6, 6, -1.4], [-15.6, 7.1, 0.4], [-22.7, 7.1, 0.4]],
  ],
}

const model: BuildingDetail = {
  id: 'w130067979',
  name: 'Warburton Hall, Lucy Cavendish College',
  view: [-536, -812, -546, -822, 4],
  eaves: 7.6,
  roofRise: 6.1,
  mass(k, site) {
    house(k, site, spec)
    return true
  },
}
export default model
