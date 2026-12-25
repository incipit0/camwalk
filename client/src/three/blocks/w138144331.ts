import type { Vec2 } from '../../geo'
import { onSide, rect, ring } from '../regional/judgeParts'
import { step, white, wing, zinc, type Skin } from '../regional/leysParts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Swimming pool of the Leys School. Geograph 3861218 (27 October 2013) and 3922387
// (12 January 2014) show the wide brick gable with a louvred opening, a pale metal
// roof, and the low entrance with its steps, blue signs and a small gable with a
// round window behind. The 1 m survey gives the roofs. The south side is an
// estimate.
// https://www.geograph.org.uk/photo/3861218
// https://www.geograph.org.uk/photo/3922387
const brick = 'brick:#b39384',
  stone = 'stone:#d9c4a4',
  blue = '#1f8fae'
const skin: Skin = { wall: brick, dress: stone, bars: '#3b4248' }

export default {
  id: 'w138144331',
  name: 'Swimming Pool, The Leys School',
  partOf: 'w138144307',
  view: [157.9, 738.3, 157.6, 748.3, 3.5],
  wall: brick,
  eaves: 4.3,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 13 || !near(p[0], 154.4, 783.3)) return false
    const nw = step(p[9], p[8], 3.7),
      sw: Vec2 = [150.5, 783.2],
      se: Vec2 = [166.6, 783.9]
    // Hall of the pool
    wing(k, site, {
      at: [sw, se, p[8], nw],
      eaves: 4.2,
      ridge: 8.7,
      along: 1,
      skin,
      sides: [
        {},
        { rows: [{ y: 2.2, h: 1.2, w: 2.2, at: [15.5, 20, 24.5, 29], lights: 3, plain: true }] },
        {
          bands: [[4.1, 0.12]],
          paint(w) {
            const c = w / 2
            rect(k, c - 1.9, c + 1.9, 4.9, 5.75, 0.01, '#5d3f36')
            for (let i = 0; i < 6; i++)
              rect(k, c - 1.86, c + 1.86, 4.95 + i * 0.135, 5.03 + i * 0.135, 0.02, '#7a5a4e')
          },
        },
        3.6,
      ],
      roof: { finish: zinc, cope: stone, over: 0.12, gutter: zinc },
    })
    const w0 = step(p[11], p[12], 4),
      w1 = step(p[11], p[12], 12)
    const inner = (z: number): Vec2 => [nw[0] - (z - 748) * 0.03, z]
    wing(k, site, {
      at: [p[12], sw, inner(758.7), p[11]],
      eaves: 4.6,
      parapet: 0.2,
      skin,
      sides: [
        { rows: [{ y: 1.2, h: 1.5, w: 1.3, at: 2, lights: 2, plain: true }] },
        null,
        null,
        { rows: [{ y: 2.3, h: 0.9, w: 1.8, at: 6, lights: 3, plain: true }] },
      ],
    })
    wing(k, site, {
      at: [p[11], inner(758.7), nw, p[10]],
      eaves: 4.2,
      parapet: 0.25,
      skin,
      sides: [null, null, null, {}],
    })
    onSide(k, w0, w1, (w) => {
      rect(k, 0, w, 4.6, 4.9, 0.01, brick)
    })
    // Small gable with a round window over the entrance
    const g0 = step(p[11], p[12], 0.3)
    wing(k, site, {
      at: [step(p[11], p[12], 8), inner(767), inner(759), g0],
      eaves: 4.8,
      ridge: 6.6,
      along: 1,
      skin,
      sides: [
        4.7,
        null,
        {
          from: 4.3,
          paint: (w) => {
            rect(k, w / 2 - 0.34, w / 2 + 0.34, 5.2, 5.88, 0.012, 'glass:#4b5864')
            ring(k, w / 2, 5.54, 0.022, 0.34, 0.6, stone, 12)
          },
        },
        4.7,
      ],
      roof: { finish: zinc, cope: stone, over: 0.05, gutter: false },
    })
    // The entrance, with four steps up to a dark porch
    onSide(k, nw, p[9], (w) => {
      rect(k, 0, w, 3.25, 4.45, 0, brick)
      for (const [a, b] of [
        [0, 0.55],
        [2.35, w],
      ])
        rect(k, a, b, -0.4, 3.25, 0, brick)
      rect(k, 0.55, 2.35, -0.4, 3.25, -1.6, '#4b3f3a')
      rect(k, 0.85, 2.05, 0.75, 2.9, -1.585, 'glass:#3c4752')
      for (const x of [0.55, 2.35]) k.box(x + (x < 1 ? -0.02 : 0.02), 1.4, -0.8, 0.04, 3.7, 1.6, brick)
      for (let i = 0; i < 4; i++)
        k.box(1.45, 0.08 + i * 0.09, 0.14 - i * 0.3, 1.8, 0.18 + i * 0.18, 0.3, '#b9a83e')
      k.box(1.45, 0.36, -1.3, 1.8, 0.72, 0.7, '#8d8577')
      rect(k, 0.5, 2.4, 3.4, 4.1, 0.03, blue)
      k.sign(1.45, 3.75, 0.045, 1.8, 0.5, 'Swimming Pool', blue, white, 0, {
        font: 'Arial,sans-serif',
        weight: 600,
        height: 0.4,
        border: false,
      })
    })
    onSide(k, p[9], p[10], (w) => {
      rect(k, 0, w, -0.4, 4.45, 0, brick)
      rect(k, 0.8, 2.9, 1.9, 3.2, 0.02, '#3b4248')
      rect(k, 0.9, 2.8, 2, 3.1, 0.034, 'glass:#4b5864')
    })
    // Changing rooms on the south-east side
    wing(k, site, {
      at: [se, p[4], p[5], [166.8, 770.4]],
      eaves: 4.5,
      parapet: 0.2,
      skin,
      sides: [{}, { rows: [{ y: 2.4, h: 0.9, w: 1.8, at: 4, lights: 3, plain: true }] }, {}, null],
    })
    return true
  },
} satisfies BuildingDetail
