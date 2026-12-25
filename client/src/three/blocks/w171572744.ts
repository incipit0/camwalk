import type { BuildingDetail } from './types'
import { thorntonCourt, type Front, type Wing } from '../regional/thorntonCourt'

// Thornton Court, Girton, flats 26 to 49, behind the wings on Thornton Road.
// Heights come from the Environment Agency 1 m surface model (2022 composite),
// flat numbers and the paths to the doors from
// https://www.openstreetmap.org/way/171572744.
// No open photograph shows this block. Its materials and openings repeat the
// road side of the first block, https://www.geograph.org.uk/photo/685535 (11
// February 2008), and are estimates.
const wings: Wing[] = [
  { ring: [0, 1, 2, 3, 4, 5, 6], top: 8.3, storeys: 3, vent: true },
  { ring: [39, 0, 6, 37, 38], top: 8.25, storeys: 3, vent: true },
  { ring: [6, 7, 36, 37], top: 8.2, storeys: 3 },
  { ring: [7, 8, 9, 34, 35, 36], top: 8.3, storeys: 3, vent: true },
  { ring: [9, 10, 11, 31, 32, 33, 34], top: 8.25, storeys: 3, vent: true },
  { ring: [11, 12, 13, 14], top: 9.6, storeys: 3, plain: true },
  { ring: [11, 14, 15, 29, 30, 31], top: 8.3, storeys: 3, vent: true },
  { ring: [15, 16, 23, 24], top: 8.2, storeys: 3 },
  { ring: [29, 15, 24, 25, 26, 27, 28], top: 8.3, storeys: 3, vent: true },
  { ring: [16, 17, 18, 19, 20, 21, 22, 23], top: 8.35, storeys: 3, vent: true },
]
// Each number is the first mapped corner of a wall. Walls left out are blank.
const fronts: Record<number, Front> = {
  0: { open: [['single', 2]] },
  1: {
    open: [
      ['single', 1.1],
      ['living', 3.8],
      ['pipe', 5.1],
      ['bed', 7.2],
      ['single', 9.7],
    ],
  },
  2: { open: [['bed', 2.4]] },
  4: { open: [['living', 3]] },
  5: {
    door: 2.04,
    open: [
      ['bed', 4.6],
      ['pipe', 5.8],
      ['kitchen', 7.1],
    ],
  },
  6: { stair: [2.4, 4.45, '26-34'], tower: [0.04, 2.42, 0.1, -3.6, 9.7] },
  8: {
    open: [
      ['single', 1.2],
      ['kitchen', 3.2],
      ['pipe', 4.5],
      ['bed', 6.2],
      ['living', 9.2],
    ],
  },
  9: { open: [['bath', 1.8]] },
  10: {
    open: [
      ['living', 2.2],
      ['bed', 5.2],
    ],
  },
  13: { stair: [0.8, 2.9, '35-40'] },
  14: {
    open: [
      ['bed', 2.2],
      ['living', 5.2],
      ['pipe', 6.6],
      ['kitchen', 8.2],
      ['panel', 9.7, 1.6, 1.24],
      ['bath', 10.9],
      ['single', 12.3],
      ['pipe', 13.4],
      ['living', 15.6],
    ],
  },
  15: {
    stair: [0.5, 2.55, '41-49'],
    tower: [2.55, 5.25, 0.12, -2.9, 9.6],
    slot: [5.25, 6.15],
    finish: 'stock:#c6d1dc',
  },
  17: {
    open: [
      ['single', 1.2],
      ['living', 4],
      ['pipe', 5.3],
      ['bed', 7.6],
    ],
  },
  18: { open: [['single', 1.7]] },
  20: { open: [['living', 3.2]] },
  21: {
    open: [
      ['bed', 1.8],
      ['living', 4.8],
      ['pipe', 6.2],
      ['kitchen', 8],
      ['single', 10.3],
    ],
  },
  23: { open: [['single', 1.4]] },
  24: {
    open: [
      ['single', 1.1],
      ['bed', 3.3],
      ['pipe', 4.6],
      ['living', 6.7],
    ],
  },
  25: { open: [['bed', 2.2]] },
  27: { open: [['single', 2.2]] },
  28: {
    open: [
      ['living', 2],
      ['bed', 5],
      ['pipe', 6.3],
      ['kitchen', 7.9],
      ['single', 9.6],
    ],
  },
  30: {
    open: [
      ['living', 2.2],
      ['bed', 5],
      ['kitchen', 7.2],
      ['panel', 8.7, 1.6, 1.24],
      ['bath', 9.9],
      ['single', 11.4],
      ['pipe', 12.6],
      ['single', 13.8],
      ['bed', 15.8],
      ['living', 19.4],
    ],
  },
  31: { open: [['single', 2]] },
  32: {
    open: [
      ['living', 2],
      ['pipe', 3.5],
      ['bed', 5.2],
      ['single', 7.6],
    ],
  },
  34: {
    open: [
      ['single', 1.2],
      ['bed', 3.4],
      ['pipe', 4.8],
      ['living', 6.9],
    ],
  },
  35: { open: [['single', 2.1]] },
  36: { open: [['single', 1.8]] },
  37: {
    open: [
      ['single', 1.1],
      ['bed', 3.3],
      ['pipe', 4.6],
      ['kitchen', 6.2],
      ['living', 8.9],
    ],
  },
  38: {
    open: [
      ['bed', 2.2],
      ['living', 5.8],
    ],
  },
  39: {
    open: [
      ['living', 2.2],
      ['bed', 5],
      ['pipe', 6.3],
      ['single', 8.6],
    ],
  },
}

const model: BuildingDetail = {
  id: 'w171572744',
  name: 'Thornton Court, flats 26 to 49',
  partOf: 'w171572772',
  view: [-1808.6, -2404.6, -1816.75, -2410.05, 4],
  wall: 'stock:#e2d0d3',
  eaves: 8.3,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 40) return false
    thorntonCourt(k, site, wings, fronts)
    return true
  },
}
export default model
