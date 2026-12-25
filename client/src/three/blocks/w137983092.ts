import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import {
  casements,
  facet,
  fascia,
  framedSash,
  forecourt,
  iron,
  on,
  pipe,
  rake,
  shopWindow,
  stack,
  streetDoor,
  tile,
  timber,
  verge,
  wall,
  white,
  type Point,
} from '../regional/magdaleneStreet'
import { groundOver } from '../regional/magdaleneGrounds'
import { bollards } from '../regional/magdaleneKerb'
import { lowerRow, shopKerb } from '../regional/magdalenePlan'
import { length, yawOf } from '../streetPlan'
import { walkHeight } from '../walkHeight'
import type { BuildingDetail } from './types'

// Nos 26–28A Magdalene Street, C16 and altered in the late C18. A steep
// tiled mansard with three white dormers over ochre plaster and two shops.
// The rear and the flank to Cross Keys Yard are estimates.
// https://commons.wikimedia.org/wiki/File:27-28_Magdalene_Street,_Cambridge.jpg
// https://www.geograph.org.uk/photo/7797455
// https://historicengland.org.uk/listing/the-list/list-entry/1101458
const ochre = '#e6cb9c',
  brick = 'paintedStock:#dfcda6',
  green = '#5b665f',
  buff = 'stock:#cfc9b8'
const both = [-1, 1]
/** Wall head, break of the mansard and ridge over the foundation. */
export const profile = { eave: 4.98, knee: 7.1, ridge: 8.95 }

const model: BuildingDetail = {
  id: 'w137983092',
  name: '26–28A Magdalene Street',
  aliases: ['26 Magdalene Street', '27 Magdalene Street', '28 Magdalene Street'],
  // The pavement outside the college's street range.
  view: [-94.6, -681, -106, -679.8, 4],
  wall: ochre,
  roof: tile,
  eaves: profile.eave,
  mass(k, site) {
    const [q, a, b, r] = site.points
    const yaw = yawOf(a, b),
      c = Math.cos(yaw),
      s = Math.sin(yaw),
      w = length(a, b)
    const level = foundationLevel(site)
    const local = ([x, z]: Vec2): Vec2 => [(x - a[0]) * c - (z - a[1]) * s, (x - a[0]) * s + (z - a[1]) * c]
    const grade = (x: number) =>
      k.scope === 'building' ? 0 : walkHeight(a[0] + x * c + 0.35 * s, a[1] - x * s + 0.35 * c) - level
    const { eave, knee, ridge } = profile
    const base = -0.35
    if (k.scope === 'district') bollards(k, groundOver(level), lowerRow, shopKerb)
    k.at(a[0], 0, a[1], yaw, () => {
      forecourt(k, a, b)
      const [ql, qd] = local(q),
        [rl, rd] = local(r)
      const back = (qd + rd) / 2,
        mid = back / 2
      const lip = 0.24,
        set = -0.72
      wall(k, [0, 0], [w, 0], 2.6, eave, ochre)
      wall(k, [rl, rd], [ql, qd], base, eave, buff)
      wall(k, [ql, qd], [0, 0], base, 2.6, brick)
      wall(k, [ql, qd], [0, 0], 2.6, eave, ochre)
      wall(k, [w, 0], [rl, rd], base, eave, ochre)
      // Both slopes break at the knee, closed by a plastered gable at each end.
      const shape = (x: number): Point[] => [
        [x, eave - 0.05, back],
        [x, eave - 0.05, 0],
        [x, eave, 0],
        [x, knee, set],
        [x, ridge, mid],
        [x, knee, back - set],
        [x, eave, back],
      ]
      facet(k, shape(0), ochre)
      facet(k, shape(w).reverse(), ochre)
      const L = -0.1,
        R = w + 0.02
      const slope = (p: [number, number], n: [number, number], front: boolean) => {
        const [l, r] = front ? [L, R] : [R, L]
        facet(
          k,
          [
            [l, p[1], p[0]],
            [r, p[1], p[0]],
            [r, n[1], n[0]],
            [l, n[1], n[0]],
          ],
          tile
        )
      }
      slope([lip, eave - 0.1], [set, knee], true)
      slope([set, knee], [mid, ridge], true)
      slope([back - lip, eave - 0.1], [back - set, knee], false)
      slope([back - set, knee], [mid, ridge], false)
      for (const [p, n] of [
        [
          [lip, eave - 0.16],
          [set, knee - 0.05],
        ],
        [
          [set, knee - 0.05],
          [mid, ridge - 0.05],
        ],
        [
          [back - lip, eave - 0.16],
          [back - set, knee - 0.05],
        ],
        [
          [back - set, knee - 0.05],
          [mid, ridge - 0.05],
        ],
      ] as [Vec2, Vec2][])
        rake(k, L + 0.04, p, n, 0.13, 0.08, timber)
      k.rod(L, ridge + 0.02, mid, R, ridge + 0.02, mid, 0.09, verge, 6)
      for (const z of [set, back - set]) k.rod(L, knee + 0.01, z, R, knee + 0.01, z, 0.055, 'metal:#5d6063', 6)
      k.box(w / 2, eave - 0.1, 0.09, w, 0.17, 0.16, green)
      k.rod(0, eave - 0.07, lip + 0.05, w, eave - 0.07, lip + 0.05, 0.058, iron, 6)
      k.rod(0, eave - 0.07, back - lip - 0.05, w, eave - 0.07, back - lip - 0.05, 0.058, iron, 6)
      stack(k, w - 1.1, mid - 0.1, 0.62, 1.15, 8.2, 10.1, 'brick:#a9a09c', 3)
      // Lead-topped dormers stand upright on the steep lower slope.
      for (const [x, z, turn] of [
        [2.65, 0, 0],
        [6.75, 0, 0],
        [10.35, 0, 0],
        [4.3, back, Math.PI],
        [9.2, back, Math.PI],
      ])
        k.at(x, 0, z, turn, () => {
          const lo = 5.78,
            hi = 7
          k.box(0, (lo + hi) / 2, -0.72, 1.06, hi - lo + 0.1, 1.1, 'metal:#6c6f70')
          k.box(0, hi + 0.08, -0.66, 1.24, 0.08, 1.34, 'metal:#63676a')
          k.at(0, 0, -0.16, 0, () => casements(k, 0, (lo + hi) / 2, 0.9, hi - lo - 0.12, white, 2, 1, 3, 0.07))
        })
      // Sashes tucked up under the eaves.
      for (const x of [2.72, 6.95, 10.95]) framedSash(k, x, 4.03, 1.02, 1.36, green, 3, 0.12)
      // Two shops share the long white fascia over painted brick.
      k.box(w / 2, 1.3, -0.4, w - 0.04, 2.9, 0.05, '#2d2b28')
      const top = 2.42
      const shop = { top, ledge: green }
      shopWindow(k, {
        ...shop,
        x: 1.86,
        w: 2.5,
        sill: 0.72,
        cols: 2,
        foot: grade(1.9),
        riser: green,
        stock: 'prints',
        seed: 28,
      })
      shopWindow(k, {
        ...shop,
        x: 6.45,
        w: 1.96,
        sill: 1.02,
        cols: 3,
        bars: [1.55],
        foot: grade(6.4),
        riser: brick,
        stock: 'shelves',
        seed: 27,
      })
      shopWindow(k, {
        ...shop,
        x: 11.02,
        w: 3,
        sill: 0.62,
        cols: 3,
        foot: grade(11),
        riser: green,
        stock: 'shelves',
        seed: 26,
      })
      streetDoor(k, { x: 3.98, w: 0.98, foot: grade(4) + 0.1, top, paint: green, glass: 1.12 })
      streetDoor(k, { x: 8.36, w: 0.98, foot: grade(8.4) + 0.08, top, paint: green, glass: 0.8 })
      for (const [x, pw, tint] of [
        [0.24, 0.52, brick],
        [0.55, 0.14, green],
        [3.3, 0.36, green],
        [4.55, 0.18, green],
        [5.05, 0.84, brick],
        [7.62, 0.4, green],
        [9.12, 0.56, green],
        [w - 0.2, 0.42, green],
      ] as [number, number, string][])
        k.box(x, (top + base) / 2 + 0.05, 0.03, pw, top - base + 0.1, 0.17, tint)
      fascia(k, 0, w, 2.46, 2.86, '#e9e6dc', [
        [0.42, '28'],
        [5.55, '28'],
        [6.05, '27'],
        [w - 0.4, '26'],
      ])
      k.box(w / 2, 2.9, 0.07, w + 0.04, 0.06, 0.26, green)
      pipe(k, -0.04, 0.08, grade(0), eave)
      // Yard flank and back.
      on(k, [ql, qd], [0, 0], () => {
        framedSash(k, -1.6, 4, 0.92, 1.25, green, 3, 0.09)
        framedSash(k, 1.9, 6.35, 0.8, 1, green, 3, 0.08)
        streetDoor(k, { x: -0.2, w: 0.9, foot: 0.05, top: 2.2, paint: green, z: 0.05 })
      })
      on(k, [rl, rd], [ql, qd], () => {
        for (const x of [-4.4, -0.2, 4.2]) framedSash(k, x, 3.95, 0.92, 1.25, '#d9d3c3', 3, 0.07)
        for (const x of [-4.4, 4.2]) framedSash(k, x, 1.55, 0.92, 1.35, '#d9d3c3', 3, 0.07)
        streetDoor(k, { x: -0.2, w: 0.92, foot: 0.1, top: 2.25, paint: '#3a443f', z: 0.05 })
        for (const x of both)
          k.rod(x * (w / 2 - 0.25), 0, 0.08, x * (w / 2 - 0.25), eave - 0.1, 0.08, 0.05, iron)
      })
    })
    return true
  },
}
export default model
