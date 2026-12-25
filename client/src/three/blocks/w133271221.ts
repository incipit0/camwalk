import type { Vec2 } from '../../geo'
import { coat, dim, sheet } from '../regional/homeFinish'
import { casement } from '../regional/homeFronts'
import { boarding, hole, onSite, tiled, verge, wall } from '../regional/vineryWalls'
import type { BuildingDetail } from './types'

// The hut behind the hall, mapped as the Christadelphian Sunday School. No
// photograph was found. The 2019 survey gives a long, nearly flat gable, 3.0 m
// at the eaves and 3.6 m at the ridge. Boarding, felt and openings are
// estimates for a sectional hut of that shape.
const paint = '#8a8069',
  frame = '#e3e0d4',
  cover = 'felt:#4b4c4c'
const eaves = 3,
  ridge = 3.62

const model: BuildingDetail = {
  id: 'w133271221',
  name: 'Christadelphian Sunday School',
  partOf: 'w133271223',
  view: [2394.6, 210.5, 2405.5, 212, 1.8],
  wall: paint,
  roof: '#4b4c4c',
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    onSite(k, site, 2, (s) => {
      const gable: Vec2[] = [
        [0, eaves],
        [s.d / 2, ridge - 0.02],
        [s.d, eaves],
      ]
      const floor = s.ground(s.w - 2.1, 0.3) + 0.12
      const corners: Vec2[] = [
        [0, 0],
        [s.w, 0],
        [s.w, -s.d],
        [0, -s.d],
      ]
      for (const [i, p] of corners.entries()) {
        const q = corners[(i + 1) % 4],
          long = i % 2 === 0
        const w = long ? s.w : s.d
        const xs = long ? (i ? [1.7, 4.4, 7.1, 9.8] : [1.7, 4.3, 6.9]) : [w / 2]
        const holes = xs.map((x) => ({ ...hole('window', x, long ? 1.5 : 1.8, 1.25, 2.35, 0.05), lights: 2 }))
        if (!i) holes.push(hole('door', s.w - 2.1, 1.5, floor, floor + 2.05, 0.05))
        wall(k, s, p, q, { top: long ? eaves : gable, holes, paint: coat('board:' + dim(paint, 0.55)) }, () => {
          // Lapped boards between the openings, on a brick base.
          const base = 0.3
          const cuts = [0.02, ...holes.flatMap((h) => [h.x - h.w / 2, h.x + h.w / 2]), w - 0.02]
          for (let j = 0; j < cuts.length; j += 2)
            boarding(k, cuts[j], cuts[j + 1], base, eaves, 0.012, paint, 0.17)
          for (const h of holes) {
            boarding(k, h.x - h.w / 2, h.x + h.w / 2, h.top, eaves, 0.012, paint, 0.17)
            if (h.kind === 'door') {
              for (const e of [-1, 1]) {
                k.box(h.x + e * 0.37, (h.low + h.top) / 2, -0.02, 0.72, h.top - h.low, 0.05, '#4c5d57')
                k.box(h.x + e * 0.37, h.low + 1.5, 0.008, 0.42, 0.6, 0.02, 'glass:#35404a')
              }
              k.box(h.x, h.low - 0.08, 0.32, 1.7, 0.16, 0.62, '#a5a197')
              continue
            }
            boarding(k, h.x - h.w / 2, h.x + h.w / 2, base, h.low, 0.012, paint, 0.17)
            casement(k, h.x, h.low, h.w, h.top - h.low, -0.05, 2, 'top', frame, i * 3)
            k.box(h.x, h.low - 0.02, 0.03, h.w + 0.08, 0.05, 0.12, frame)
          }
          k.box(w / 2, 0.08, 0.02, w + 0.04, 0.5, 0.05, 'brick:#a5796a')
          for (const x of [0.04, w - 0.04]) k.box(x, (eaves + 0.3) / 2, 0.03, 0.1, eaves - 0.3, 0.05, frame)
          if (long) return
          sheet(k, 0.2, w - 0.2, eaves - 0.02, eaves, 0.02, paint)
          k.tri([0, eaves, 0.022], [w, eaves, 0.022], [w / 2, ridge - 0.02, 0.022], dim(paint, 0.96))
        })
      }
      const mid = -s.d / 2,
        out = 0.25,
        pitch = (ridge - eaves) / (s.d / 2)
      const [x0, x1] = [-0.18, s.w + 0.18]
      const low = eaves - out * pitch + 0.03
      tiled(
        k,
        [
          [x0, low, out],
          [x1, low, out],
          [x1, ridge, mid],
          [x0, ridge, mid],
        ],
        cover
      )
      tiled(
        k,
        [
          [x1, low, -s.d - out],
          [x0, low, -s.d - out],
          [x0, ridge, mid],
          [x1, ridge, mid],
        ],
        cover
      )
      for (const z of [out, -s.d - out]) {
        k.box((x0 + x1) / 2, low - 0.07, z, x1 - x0, 0.14, 0.03, frame)
        k.box((x0 + x1) / 2, low - 0.13, z - Math.sign(z - mid) * 0.13, x1 - x0, 0.02, 0.26, '#8f8c82')
      }
      for (const [x, turn] of [
        [x1 - 0.01, 1],
        [x0 + 0.01, -1],
      ])
        k.at(x, 0, mid, (turn * Math.PI) / 2, () => {
          verge(k, [-s.d / 2 - out, low], [0, ridge], 0, frame, 0.15)
          verge(k, [0, ridge], [s.d / 2 + out, low], 0, frame, 0.15)
        })
    })
    return true
  },
}
export default model
