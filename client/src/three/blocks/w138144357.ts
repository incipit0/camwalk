import type { Vec2 } from '../../geo'
import { block, onSide, rect } from '../regional/judgeParts'
import {
  elevation,
  hallDoor,
  lean,
  rooflights,
  slate,
  step,
  volume,
  wing,
  type Light,
  type Skin,
} from '../regional/leysParts'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Clapham Building of the Leys School, by Bland, Brown and Cole, 2001 to 2002.
// Cambridge 2000 P9038302 (3 September 2002) shows the side to the playing field:
// pale brick, a tall stair window between cream panels under a slate slope, two
// outer roofs edged in terracotta and an entrance behind four pale posts. The 1 m
// survey gives the roofs. The other sides are estimates.
// https://www.cambridge2000.com/cambridge2000/html/2002/P9038302.html
const brick = 'stock:#e6d6bd',
  black = '#2c3033',
  cream = '#e9e4d0',
  clay = 'matte:#b8673c'
const skin: Skin = { wall: brick, dress: cream, bars: black, bands: [[3.35, 0.2]] }
const wide = (y: number, at: number | number[], w = 2.9): Light => ({
  y,
  h: 1.5,
  w,
  at,
  lights: 4,
  rails: [0.4],
  plain: true,
})

export default {
  id: 'w138144357',
  name: 'Clapham Building, The Leys School',
  partOf: 'w138144307',
  view: [113.5, 949.4, 104.3, 945.5, 5],
  wall: brick,
  eaves: 9.9,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 6 || !near(p[0], 96.5, 957.2)) return false
    const ne: Vec2 = [106.6, 934],
      nw = p[4],
      se = p[0],
      sw = p[5]
    const [e1, e2] = [step(se, ne, 7.4), step(se, ne, 17.9)],
      [w1, w2] = [step(sw, nw, 7.4), step(sw, nw, 17.9)],
      outer: Skin = { ...skin, dress: clay, bands: [] }
    const three = [wide(1, 4), wide(4.4, 4), wide(7.4, 4)]
    lean(
      k,
      site,
      [sw, se, e1, w1],
      [9.9, 12.6],
      [
        { rows: three },
        { rows: [wide(4.4, [3.8]), wide(7.4, [3.8])] },
        8.7,
        { rows: [wide(1, [3.6]), wide(4.4, [3.6]), wide(7.4, [3.6])] },
      ],
      outer,
      slate
    )
    lean(
      k,
      site,
      [ne, nw, w2, e2],
      [9.9, 12.6],
      [
        { rows: three },
        { rows: [wide(1, [3.6]), wide(4.4, [3.6]), wide(7.4, [3.6])] },
        8.7,
        { rows: [wide(4.4, [3.6]), wide(7.4, [3.6])] },
      ],
      outer,
      slate
    )
    // Middle part with the ridge along the front
    wing(k, site, {
      at: [w1, e1, e2, w2],
      eaves: 8.9,
      ridge: 13.4,
      along: 1,
      skin,
      sides: [8.8, null, 8.8, { rows: [wide(1, 3, 2.4), wide(4.4, 3, 2.4), { ...wide(7.2, 3, 2.4), h: 1.2 }] }],
      roof: { finish: slate, cope: false, over: 0.1, ridge: clay },
    })
    onSide(k, e1, e2, (w) => {
      const [l, r] = [2.5, w - 2.5]
      rect(k, 0, w, 3.2, 8.9, 0, cream)
      rect(k, l, r, 3.7, 8.5, 0.05, black)
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 4; j++) {
          const x = l + 0.1 + ((r - l - 0.1) * i) / 4,
            y = 3.8 + j * 1.17
          rect(k, x, x + (r - l) / 4 - 0.12, y, y + 1.07, 0.064, 'glass:#4b5864')
        }
      for (const x of [1.25, w - 1.25]) k.ball(x, 7.6, 0.12, 0.16, 0.16, 0.16, cream)
      rooflights(k, [w / 2], [1.5, 0.9], 8.9, 0.49, 3)
      // Dark lantern strip along the ridge
      const z = -9.1
      k.box(w / 2, 13.5, z, w - 0.6, 1, 2.2, black)
      k.box(w / 2, 14.05, z, w - 0.2, 0.12, 2.8, clay)
    })

    // Ground floor across the front, with the entrance set back behind posts
    onSide(k, p[2], p[3], (w) => {
      const [l, r] = [6.3, w - 6.3]
      elevation(k, [0, l], [-0.4, 3.3], [wide(1, [3.2], 3)], outer)
      elevation(k, [r, w], [-0.4, 3.3], [wide(1, [w - 3.2], 3)], outer)
      rect(k, l, r, 2.75, 3.3, 0, brick)
      rect(k, l, r, -0.4, 2.75, -1.9, 'glass:#3c4752')
      for (const x of [l, l + (r - l) / 3, r - (r - l) / 3, r]) k.box(x, 1.3, -0.1, 0.2, 2.9, 0.2, cream)
      block(k, [l, r], [2.6, 2.8], [-1.9, 0.06], cream, 'fu')
      for (let i = 1; i < 8; i++)
        rect(k, l + ((r - l) * i) / 8 - 0.03, l + ((r - l) * i) / 8 + 0.03, 0, 2.75, -1.88, black)
      k.at((l + r) / 2, 0, -1.88, 0, () => hallDoor(k, 0, 0.05, 2.2, 2.3, black))
      for (const [x, s] of [
        [l, 1],
        [r, -1],
      ])
        k.box(x + s * 0.02, 1.2, -1, 0.04, 3.2, 1.9, brick)
      rect(k, 0, w, 3.12, 3.3, 0.015, cream)
    })
    volume(k, site, [p[1], p[2], p[3], ne], 3.3, [{}, null, {}, null], outer, {
      cap: cream,
      roof: '#8b8a84',
      parapet: 0.02,
    })
    return true
  },
} satisfies BuildingDetail
