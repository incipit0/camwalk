import { step, wing, type Light } from '../regional/leysParts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Kitchens behind the Hall of Peterhouse. The outline is mapped and the 1 m
// survey gives a flat roof near 3.6 m with a higher part near 6.6 m. The Royal
// Commission's survey of 1959 mentions the kitchen block here. No photograph
// was found, so the brick and the openings are estimates.
// https://www.british-history.ac.uk/rchme/cambs/pp156-167
const wall = 'stock:#cdb99a',
  dress = 'stone:#d6c8ac'
const windows = (n: number): Light[] => [
  { y: 1.2, h: 1.25, w: 1.3, at: n, lights: 2, plain: true, bars: '#ece8dd' },
]
export default {
  id: 'w157556174',
  name: 'Kitchens, Peterhouse',
  partOf: 'w157556168',
  view: [48.5, 393.4, 44.8, 385.5, 2.4],
  wall,
  eaves: 3.5,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 6 || !near(p[0], 35.3, 396.2)) return false
    const skin = { wall, dress },
      inner = step(p[5], p[0], 4.6),
      far = step(p[2], p[1], 0.05)
    wing(k, site, {
      at: [p[0], p[1], far, inner],
      eaves: 3.5,
      skin,
      sides: [{ rows: windows(4) }, { rows: windows(3) }, 0, { rows: windows(3) }],
    })
    wing(k, site, {
      at: [inner, p[3], p[4], p[5]],
      eaves: 3.5,
      skin,
      sides: [null, {}, null, { rows: windows(1) }],
    })
    // The higher part has a band of windows to the garden.
    const [a, b, c, d] = [
      step(p[0], p[1], 1.2),
      step(p[0], p[1], 10.6),
      step(p[2], p[1], 4),
      step(p[5], p[0], 6.4),
    ]
    wing(k, site, {
      at: [a, b, c, d],
      eaves: 6.3,
      skin,
      sides: [
        { from: 3.5, rows: [{ y: 4.5, h: 1.1, w: 1.8, at: 4, lights: 3, plain: true, bars: '#ece8dd' }] },
        3.5,
        3.5,
        3.5,
      ],
    })
    return true
  },
} satisfies BuildingDetail
