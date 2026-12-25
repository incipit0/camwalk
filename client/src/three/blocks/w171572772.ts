import type { BuildingDetail } from './types'
import { thorntonCourt, type Front, type Wing } from '../regional/thorntonCourt'

// Thornton Court, Girton, flats 1 to 25. A chain of flat-roofed wings, probably 1960s.
// Seen: the road side, looking north on 11 February 2008, Keith Edkins,
// https://www.geograph.org.uk/photo/685535. Wing and tower heights come from the
// Environment Agency 1 m surface model (2022 composite), flat numbers from
// https://www.openstreetmap.org/way/171572772.
// Estimated: the west and north walls, the openings at the entrances to flats
// 1 to 8 and 17 to 25, and everything that has changed since 2008.
const wings: Wing[] = [
  { ring: [0, 1, 2, 3, 42, 43, 44, 45], top: 8.3, storeys: 3, vent: true },
  { ring: [3, 4, 40, 41, 42], top: 8.1, storeys: 3 },
  { ring: [4, 5, 6, 7, 8], top: 8.33, storeys: 3, vent: true },
  { ring: [8, 9, 37, 38, 39, 40, 4], top: 8.2, storeys: 3 },
  { ring: [9, 10, 15, 16], top: 5.75, storeys: 2, plain: true },
  { ring: [10, 11, 12, 13, 14, 15], top: 5.94, storeys: 2 },
  { ring: [9, 16, 17, 35, 36, 37], top: 8.25, storeys: 3, vent: true },
  { ring: [17, 18, 19, 33, 34, 35], top: 8.25, storeys: 3, vent: true },
  { ring: [33, 19, 28, 29, 30, 31, 32], top: 8.3, storeys: 3, vent: true },
  { ring: [19, 20, 27, 28], top: 8.1, storeys: 3 },
  { ring: [20, 21, 22, 23, 24, 25, 26, 27], top: 5.8, storeys: 2 },
]
// Each number is the first mapped corner of a wall. Walls left out are blank.
const fronts: Record<number, Front> = {
  1: {
    open: [
      ['single', 1],
      ['living', 3.7],
      ['pipe', 5],
      ['bed', 7],
      ['single', 9.6],
    ],
  },
  2: { open: [['single', 2]] },
  3: {
    open: [
      ['kitchen', 1.6],
      ['single', 4.2],
    ],
  },
  4: {
    open: [
      ['single', 1.9],
      ['bed', 4],
      ['living', 7.3],
    ],
  },
  6: {
    open: [
      ['pipe', 0.3],
      ['living', 2.35],
      ['bed', 5.5],
      ['panel', 6.72, 0.96, 1.36],
      ['single', 7.62],
    ],
  },
  7: { open: [['bath', 2]] },
  8: {
    stair: [0.35, 2.55, '17-25'],
    tower: [0.9, 4.6, -1.05, -4.3, 10.2],
    open: [
      ['bed', 4.4],
      ['living', 7.4],
      ['pipe', 8.9],
      ['living', 11],
      ['pipe', 12.4],
      ['bed', 14.85],
      ['kitchen', 17.15],
      ['panel', 18.7, 1.6, 1.24],
      ['bath', 19.9],
      ['single', 21.8],
    ],
  },
  9: { stair: [0.12, 1.55, '9-16'], tower: [1.55, 5.2, 0.12, -2.05, 9.4], slot: [5.2, 6.5] },
  11: {
    open: [
      ['single', 0.96],
      ['living', 3.6],
      ['pipe', 4.78],
      ['bed', 6.7],
    ],
  },
  12: {
    open: [
      ['bed', 2.1],
      ['kitchen', 5.4],
    ],
  },
  13: {
    open: [
      ['bed', 2],
      ['living', 5.2],
      ['pipe', 6.6],
      ['single', 7.9],
    ],
  },
  15: { open: [['single', 1.3]] },
  16: {
    open: [
      ['single', 1.2],
      ['kitchen', 3.3],
      ['pipe', 4.5],
      ['bed', 5.9],
      ['living', 8.3],
    ],
  },
  18: {
    open: [
      ['living', 1.9],
      ['pipe', 3.3],
      ['bed', 4.9],
      ['kitchen', 7.3],
      ['single', 9.2],
    ],
  },
  19: {
    stair: [3.9, 6.2, '1-8'],
    open: [
      ['single', 1],
      ['bath', 2.5],
    ],
  },
  21: {
    open: [
      ['single', 1.2],
      ['kitchen', 3.3],
      ['living', 6.3],
      ['pipe', 7.75],
      ['bed', 9.7],
    ],
  },
  22: { open: [['bed', 1.9]] },
  24: { open: [['living', 2.8]] },
  25: {
    open: [
      ['bed', 2],
      ['kitchen', 4.5],
      ['bath', 6.2],
      ['single', 7.8],
      ['bed', 9.8],
    ],
  },
  26: { tower: [-0.1, 5.35, 0.1, -2.4, 9.8] },
  27: { open: [['single', 1]] },
  28: {
    open: [
      ['single', 1.2],
      ['bed', 3.4],
      ['pipe', 4.8],
      ['living', 6.9],
    ],
  },
  29: { open: [['bed', 2]] },
  31: { open: [['living', 2.5]] },
  32: {
    open: [
      ['living', 2],
      ['bed', 4.8],
      ['pipe', 6.1],
      ['kitchen', 7.6],
      ['bath', 9.5],
    ],
  },
  33: { open: [['single', 2.1]] },
  34: {
    open: [
      ['living', 2],
      ['pipe', 3.4],
      ['bed', 4.9],
      ['panel', 6.15, 1.1, 1.36],
      ['single', 7.1],
    ],
  },
  35: { open: [['single', 1.5]] },
  36: {
    open: [
      ['single', 1],
      ['kitchen', 3],
      ['pipe', 4.3],
      ['bed', 6],
      ['living', 9.3],
    ],
  },
  37: { open: [['single', 1.8]] },
  38: {
    open: [
      ['living', 2.2],
      ['bed', 5],
      ['kitchen', 7.2],
      ['panel', 8.7, 1.6, 1.24],
      ['bath', 9.9],
      ['single', 11.4],
      ['pipe', 12.6],
      ['bed', 14.2],
      ['living', 17.5],
    ],
  },
  41: { open: [['single', 1.8]] },
  43: {
    open: [
      ['living', 2],
      ['bed', 5],
      ['pipe', 6.3],
      ['kitchen', 7.9],
      ['bath', 9.6],
      ['single', 11.2],
    ],
  },
  44: {
    open: [
      ['bed', 2],
      ['single', 5.2],
    ],
  },
}

const model: BuildingDetail = {
  id: 'w171572772',
  name: 'Thornton Court flats',
  view: [-1783.6, -2339.6, -1792.85, -2360.75, 4],
  wall: 'stock:#e2d0d3',
  eaves: 8.3,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 46) return false
    thorntonCourt(k, site, wings, fronts)
    return true
  },
}
export default model
