import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { flush, fronted, ledge, rows, volume } from '../regional/regentShopParts'
import { panel } from './botolphMasonry'
import type { BuildingDetail } from './types'

// Geography Building on the Downing Site. The department moved here in 1935 and
// the top floor was extended in the 1980s: https://www.geog.cam.ac.uk/alumni/earlyyears/
// Outline: OpenStreetMap. The three roof levels and the low rear parts:
// Environment Agency 1 m lidar. No photograph of the building was found. Brick,
// bands and windows follow its neighbour of the same years on the site, Geograph
// 7857149 by N Chadwick, about 2023. The door is set where the mapped path ends.
// It stands on private land, so the model stays plain.
// https://www.geograph.org.uk/photo/7857149
const brick = 'brick:#bbaab2',
  stone = 'portland:#d3c8ac',
  light = 'matte:#b3afa4',
  metal = 'metal:#8c9296'
const pitch = 3.2,
  size: Vec2 = [1.4, 2],
  panes: Vec2 = [3, 4]

function entrance(k: Kit, x: number) {
  for (const s of [-1, 1]) k.box(x + s * 1.05, 1.5, 0.06, 0.4, 3.2, 0.2, stone)
  k.box(x, 3.25, 0.1, 2.7, 0.5, 0.3, stone)
  k.box(x, 3.54, 0.16, 2.9, 0.12, 0.42, stone)
  k.box(x, 1.2, 0.03, 1.7, 2.7, 0.06, '#4a3a2e')
  flush(k, x, 2.4, 1.6, 0.55, 4, 1)
  for (const s of [-1, 1]) panel(k, x + s * 0.42, 1.5, 0.075, 0.5, 1.1, 'glass:#4b565c')
  k.box(x, 0, 0.2, 2.5, 0.2, 0.4, stone)
}

const model: BuildingDetail = {
  id: 'w28364981',
  name: 'Geography Building',
  view: [428, 219, 429.5, 227.6, 6],
  wall: brick,
  eaves: 15.9,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 19) return false
    fronted(k, site, 15, (r, foot) => {
      const end = r[16][0],
        /** Party line between the four-storey range and the lower east end. */
        join: Vec2 = [-2, -0.15],
        back: Vec2 = [-2, -11.5]
      const bands = (w: number) => {
        k.box(w / 2, 3.95, 0.03, w + 0.06, 0.24, 0.1, stone)
      }
      volume(k, {
        ring: [join, r[15], r[16], [end, -11.5], back],
        low: foot,
        top: 12.1,
        finish: brick,
        trim: (i, w) => {
          if (w < 3 || i === 4) return
          rows(k, w, i > 1 ? [5.1, 9.1] : [1.1, 5.1, 9.1], pitch, size, panes)
          if (i < 3) bands(w)
          k.box(w / 2, 12.1, 0.03, w + 0.1, 0.22, 0.16, stone)
          if (i === 1) entrance(k, 1.35)
        },
      })
      const inner: Vec2[] = [
        [-1.6, -0.55],
        [end - 0.4, -0.4],
        [end - 0.4, -11.1],
        [-1.6, -11.1],
      ]
      volume(k, {
        ring: [join, r[15], r[16], [end, -11.5], back],
        low: 12.05,
        top: 12.2,
        finish: stone,
        skip: [0, 1, 2, 3, 4],
        cap: stone,
      })
      volume(k, {
        ring: inner,
        low: 11.9,
        top: 15.9,
        finish: light,
        cap: metal,
        trim: (_, w) => rows(k, w, [12.9], pitch, [1.6, 1.9], [3, 2]),
      })
      volume(k, {
        ring: [
          [-1.5, -3.2],
          [18, -3.2],
          [18, -6.9],
          [-1.5, -6.9],
        ],
        low: 15.6,
        top: 17.9,
        finish: metal,
        cap: metal,
      })
      volume(k, {
        ring: [r[13], r[14], join, back, r[12]],
        low: foot,
        top: 12.1,
        finish: brick,
        skip: [2],
        over: { 3: 2 },
        cap: stone,
        trim: (i, w) => {
          rows(k, w, i === 3 ? [5.1, 9.1] : [1.1, 5.1, 9.1], pitch, size, panes)
          if (i !== 3) bands(w)
        },
      })
      // Low parts at the west end and along the south side
      const low = (ring: Vec2[], top: number, skip: number[]) =>
        volume(k, {
          ring,
          low: foot,
          top,
          finish: brick,
          skip,
          cap: stone,
          // Lower parts stand against both ends of the two-storey one.
          trim: (i, w) =>
            top > 3 &&
            w > 4 &&
            rows(k, w, top < 5 ? [1.1] : i % 4 === 1 ? [3.6] : [1.1, 3.6], pitch, [1.4, 1.5], [3, 3]),
        })
      low([r[16], r[17], r[18], r[0], [end, r[0][1]]], 4, [4])
      low([[-1.5, -11.5], [8, -11.5], r[4], r[5], r[6], [-1.5, r[6][1]]], 5.9, [0])
      low([[8, -11.5], [r[2][0], -11.5], r[2], r[3]], 2.6, [0, 3])
      low([r[12], [-1.5, -11.5], [-1.5, r[6][1]], r[7]], 2.2, [0, 1])
      ledge(k, 1.35, 0.1, 2.4, stone)
    })
    return true
  },
}
export default model
