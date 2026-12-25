import type { Vec2 } from '../../geo'
import { block, onSide, rect } from '../regional/judgeParts'
import { hallDoor, lean, rooflights, volume, white, zinc, type Light, type Skin } from '../regional/leysParts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Rugg Centre of the Leys School, by Lyster, Grillet and Harding, 1987. Cambridge
// 2000 P7181682 (18 July 2000) shows the side to the playing field: buff brick
// with small square windows, two grey metal roofs that fall to a valley, a glazed
// hall between the two halves and a white spiral stair at the glazed corner. The 1
// m survey gives every slope. The west side is an estimate.
// https://www.cambridge2000.com/cambridge2000/html/0007/P7181682.html
const brick = 'stock:#f0d9a8',
  black = '#2f3437'
const skin: Skin = { wall: brick, dress: zinc, bars: black }
const square = (y: number, at: number | number[], w = 0.95): Light => ({ y, h: 0.95, w, at, plain: true })

export default {
  id: 'w138144299',
  name: 'Rugg Centre, The Leys School',
  partOf: 'w138144307',
  view: [125.9, 929.2, 116.5, 925.5, 5],
  wall: brick,
  eaves: 9.4,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 10 || !near(p[0], 113, 934.6)) return false
    const sw: Vec2 = [101, 929.5],
      ve: Vec2 = [115.75, 927.6],
      vw: Vec2 = [103.75, 922.5],
      ne: Vec2 = [118.5, 920.6],
      nw: Vec2 = [106.5, 915.5]
    // Two slopes with a valley between them
    lean(
      k,
      site,
      [ve, vw, sw, p[0]],
      [9.2, 11.9],
      [
        null,
        { rows: [square(7.4, 1)] },
        { rows: [square(1.2, 4), square(4.2, 4), square(7.4, 4)] },
        {
          rows: [square(1.2, [2.2, 4.4]), square(4.2, [2.2, 4.4]), square(7.2, [4.4])],
          paint() {
            // Tall lights in the high corner
            for (const x of [0.5, 0.95, 1.4])
              rect(k, x - 0.18, x + 0.18, 9.3, 10.9 - x * 0.35, 0.02, 'glass:#4b5864')
          },
        },
      ],
      skin,
      zinc
    )
    lean(
      k,
      site,
      [vw, ve, ne, nw],
      [9.2, 11.7],
      [
        null,
        {
          rows: [square(1.2, [2.4, 4.6], 1.2)],
          paint(w) {
            for (const y of [4, 7.3]) {
              rect(k, 0.5, w - 0.5, y, y + 1.35, 0.02, white)
              for (let i = 0; i < 8; i++) {
                const c = 0.62 + ((w - 1.24) * (i + 0.5)) / 8
                rect(k, c - 0.3, c + 0.3, y + 0.12, y + 1.23, 0.034, 'glass:#4b5864')
              }
            }
          },
        },
        { from: 4, rows: [square(6.8, 3)] },
        { rows: [square(7.4, 1)] },
      ],
      skin,
      zinc
    )
    // Low rooms on the west
    const wn: Vec2 = [106.9, 911.3]
    lean(
      k,
      site,
      [wn, p[8], p[9], sw],
      [3.2, 6.2],
      [{ rows: [square(1.2, 2)] }, { rows: [square(1.2, 5)] }, { rows: [square(1.2, 3), square(4, 3)] }, null],
      skin,
      zinc
    )
    // North half, with its glazed corner and spiral stair
    const s0: Vec2 = [101.4, 906.8]
    lean(
      k,
      site,
      [p[6], s0, p[4], p[5]],
      [7.7, 10.7],
      [
        { rows: [square(1.2, 3), square(4.4, 3)] },
        null,
        { rows: [square(1.2, [2.5, 5]), square(4.4, [2.5, 5]), square(7.6, [5])] },
        { rows: [square(1.2, 4), square(4.4, 4)] },
      ],
      skin,
      zinc
    )
    onSide(k, p[4], p[5], (w) => {
      rect(k, w - 3.4, w - 0.15, 7.7, 10.4, 0.02, white)
      for (let i = 0; i < 4; i++)
        rect(k, w - 3.3 + i * 0.8, w - 2.62 + i * 0.8, 7.85, 10.25, 0.034, 'glass:#4b5864')
      const x = w - 1.8,
        z = 1.05
      k.rod(x, 0, z, x, 8.4, z, 0.07, white, 6)
      for (let i = 0; i < 36; i++) {
        const a = i * 0.42,
          y = 0.2 + i * 0.205
        k.box(x + Math.cos(a) * 0.45, y, z + Math.sin(a) * 0.45, 0.86, 0.05, 0.26, white, 0, -a)
        if (i % 2 === 0)
          k.rod(
            x + Math.cos(a) * 0.86,
            y,
            z + Math.sin(a) * 0.86,
            x + Math.cos(a) * 0.86,
            y + 0.95,
            z + Math.sin(a) * 0.86,
            0.015,
            white,
            4
          )
      }
      block(k, [x - 1, x + 1], [7.5, 7.65], [0, 2], white, 'flru')
    })
    // Glazed hall between the halves
    volume(
      k,
      site,
      [nw, ne, p[1], p[2], p[3], p[4], s0, wn],
      5.6,
      [
        null,
        {
          paint(w) {
            for (let i = 0; i <= 5; i++) rect(k, (w * i) / 5 - 0.04, (w * i) / 5 + 0.04, 0, 5.6, 0.03, white)
            for (const y of [0.1, 2.5, 4]) rect(k, 0, w, y, y + 0.09, 0.034, white)
            hallDoor(k, w / 2, 0.08, 1.9, 2.3, white)
          },
        },
        {},
        {},
        {},
        null,
        null,
        null,
      ],
      { wall: 'glass:#4b5864', dress: white },
      { roof: 'glass:#8fa3ad', parapet: 0.05 }
    )
    onSide(k, sw, p[0], () => rooflights(k, [4, 6, 9], [0.8, 1.2], 11.9, -0.36, 1.6))
    return true
  },
} satisfies BuildingDetail
