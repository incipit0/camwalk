import { house, type House } from '../regional/ladyMargaretParts'
import type { BuildingDetail } from './types'

// Cockcroft Hall, the single-storey hall of the Cockcroft Place estate of 1976 to 1982. Its two hipped
// roofs are measured from the Environment Agency 1 m survey flown on 11 December 2019. No photograph
// was found. Walls and tiles follow the flats beside it, seen in 2025 in
// https://www.rightmove.co.uk/properties/174693254, and all windows and doors are estimates.
const spec: House = {
  eaves: 3.05,
  wall: 'brick:#97604a',
  cover: 'concrete:#5f473b',
  trim: '#40312a',
  frame: '#40312a',
  door: '#40312a',
  usual: { step: 3, w: 1.8, lights: 3, rows: [[0.9, 1.35]] },
  sides: {
    1: {
      open: [
        ['w', 0.3, 0.9, 1.8, 1.35, 3],
        ['w', 0.72, 0.9, 1.8, 1.35, 3],
      ],
    },
    2: { open: [['d', 0.5, 0, 1.1, 2.1]] },
    // Double doors towards the road through the estate
    4: {
      open: [
        ['w', 0.14, 0.9, 1.8, 1.35, 3],
        ['p', 0.42, 0, 1.9, 2.2, 2],
        ['w', 0.68, 0.9, 1.8, 1.35, 3],
        ['w', 0.88, 0.9, 1.8, 1.35, 3],
      ],
    },
    5: {
      open: [
        ['w', 0.1, 0.9, 1.8, 1.35, 3],
        ['w', 0.25, 0.9, 1.8, 1.35, 3],
        ['w', 0.47, 0.9, 1.8, 1.35, 3],
        ['p', 0.66, 0, 2.4, 2.2, 3],
        ['w', 0.86, 0.9, 1.8, 1.35, 3],
      ],
    },
  },
  roofs: [
    { at: [-18.9, -9.3, -13.45, 0], eaves: 3.05, ridge: 4.85, turn: true, hips: [3.6, 4.4], over: 0.45 },
    { at: [-14, 0, -9.5, 0], eaves: 3.05, ridge: 5, hips: [-1, 4.5], over: 0.45 },
  ],
}

const model: BuildingDetail = {
  id: 'w146352469',
  name: 'Cockcroft Hall',
  view: [-855, -466, -848.4, -462.5, 2],
  eaves: 3.05,
  roofRise: 1.9,
  mass(k, site) {
    if (site.points.length !== 6) return false
    house(k, site, spec)
    return true
  },
}
export default model
