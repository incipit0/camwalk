import type { Kit } from '../kit'
import { boards, house, type House, type Side } from '../regional/ladyMargaretParts'
import type { BuildingDetail } from './types'

// Library of Lucy Cavendish College, Freeland Rees Roberts, 1998 to 1999. Brick
// below, weathered upright boards above and in the gables, and bands of dark
// glass in timber frames. From the west: photograph by R H Partnership, 2022.
// Heights and roof shapes: Environment Agency 1 m LiDAR, December 2019.
// See tools/buildings/sites/w151911585.json for what is estimated.
const grey = 'plank:#8b8781',
  cover = 'plain:#57483d'
const band: House['usual'] = {
  step: 3.1,
  w: 2.6,
  lights: 4,
  rows: [
    [0.7, 1.6],
    [3.9, 2],
  ],
}
const boarded =
  (from: number, to: number) =>
  (k: Kit, w: number): void =>
    boards(k, -w / 2, w / 2, from, to, 0.034)
/** The low round ends of the ground floor. */
const low: Side = { high: 3.3, wall: 'brick:#94604c', open: [['w', 0.5, 0.9, 0.62, 1.5, 1]] }
const plain: Side = { high: 3.3, wall: 'brick:#94604c', open: [] }

const spec: House = {
  eaves: 7.6,
  wall: 'brick:#94604c',
  upper: grey,
  split: 3.6,
  cover,
  trim: '#6f6a63',
  frame: '#6d6359',
  door: '#4d463f',
  usual: band,
  sides: {
    3: { high: 9.7, draw: boarded(3.6, 9.7) },
    4: { high: 9.7, open: [], draw: boarded(3.6, 9.7) },
    5: {
      high: 12.9,
      open: [
        ['w', 0.5, 0.7, 3, 1.6, 4],
        ['w', 0.5, 3.9, 3, 2.2, 4],
        ['w', 0.5, 7, 3, 2.2, 4],
        ['w', 0.5, 10.3, 3, 1.7, 4],
      ],
      draw: boarded(3.6, 12.9),
    },
    6: { high: 12.9, open: [], draw: boarded(3.6, 12.9) },
    7: { high: 9.7, draw: boarded(3.6, 9.7) },
    8: { open: [], draw: boarded(3.6, 7.6) },
    17: {
      open: [
        ['d', 0.3, 0, 1, 2.1],
        ['w', 0.55, 3.9, 2.6, 2, 4],
      ],
      draw: boarded(3.6, 7.6),
    },
    18: { draw: boarded(3.6, 7.6) },
    22: { draw: boarded(3.6, 7.6) },
    23: { draw: boarded(3.6, 7.6) },
    24: { draw: boarded(3.6, 7.6) },
    25: {
      open: [
        ['p', 0.5, 0, 1.7, 2.4, 2],
        ['w', 0.5, 3.9, 2.4, 2, 3],
      ],
      draw: boarded(3.6, 7.6),
    },
    2: { draw: boarded(3.6, 7.6) },
    1: plain,
    26: plain,
    0: low,
    ...Object.fromEntries([27, 28, 29, 30, 31, 32, 10, 11, 12, 13, 14, 15].map((i) => [i, low])),
    9: plain,
    16: plain,
    19: plain,
    20: { ...plain, open: [['p', 0.5, 0, 2.2, 2.3, 2]] },
    21: plain,
  },
  roofs: [
    { at: [-16.4, -3.5, -3.5, 7.1], eaves: [9.7, 7.7], ridge: 13, off: 0.4, gable: grey },
    {
      at: [-37.4, -21.9, 2.7, 13.5],
      eaves: [9.7, 7.6],
      ridge: 13,
      off: 0.37,
      gable: grey,
      lights: [[['w', 0.42, 8.6, 2.2, 1.8, 4]], []],
    },
    // Stair tower
    { at: [-22.95, -16.2, -0.72, 7.25], eaves: 12.9, ridge: 15.8, turn: true, gable: grey, cover },
  ],
  lids: [
    [3.3, 'zinc:#7d8388', 0, 1, 2, 26, 27, 28, 29, 30, 31, 32],
    [3.3, 'zinc:#7d8388', 9, 10, 11, 12, 13, 14, 15, 16, 17],
    [3.3, 'zinc:#7d8388', 19, 20, 21, 22],
  ],
  inner: [
    [
      [-21.85, 7.22],
      [-16.2, 7.22],
      0,
      12.9,
      [
        ['w', 0.5, 0.7, 3.4, 1.8, 4],
        ['w', 0.5, 4.2, 3.4, 2.2, 4],
        ['w', 0.5, 7.4, 3.4, 2, 4],
        ['w', 0.5, 10.4, 3.4, 1.7, 4],
      ],
      grey,
    ],
    [[-16.2, 7.22], [-16.2, -0.7], 7.6, 12.9, [], grey],
    [[-22.9, 2.7], [-22.9, 7.22], 9, 12.9, [], grey],
    // Upper walls behind the low round ends and the porch
    [
      [-37.4, 2.7],
      [-37.4, 13.55],
      3.3,
      7.7,
      [
        ['w', 0.25, 3.9, 2.6, 2.6, 4],
        ['w', 0.75, 3.9, 2.6, 2.6, 4],
      ],
      grey,
    ],
    [[-3.52, 3.5], [-3.52, -0.3], 3.3, 7.8, [['w', 0.5, 3.9, 2, 2.4, 3]], grey],
    [[-30.45, 13.5], [-27.4, 13.5], 3.3, 7.6, [['w', 0.5, 3.9, 2, 2, 3]], grey],
  ],
  extra: (k) =>
    k.at(-19.03, 0, 7.22, 0, () => {
      boards(k, -2.95, -1.8, 0.2, 12.9, 0.004)
      boards(k, 1.8, 2.95, 0.2, 12.9, 0.004)
    }),
}

const model: BuildingDetail = {
  id: 'w151911585',
  name: 'Lucy Cavendish College Library',
  view: [-556, -796, -562, -781, 5],
  eaves: 7.6,
  roofRise: 8.2,
  mass(k, site) {
    house(k, site, spec)
    return true
  },
}
export default model
