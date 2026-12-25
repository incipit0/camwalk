import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { deck, flat, onSite, wall, type Opening } from '../regional/hillsVillas'
import { coat } from '../regional/homeFinish'
import { foot, side } from '../regional/pantonSouthParts'
import { length } from '../streetPlan'
import type { BuildingDetail } from './types'

// Two-storey range of Stephen Perse Senior School on Coronation Street, at the
// back of the Union Road site. Address of the school, December 2026:
// https://www.stephenperse.com/contact
// Roof levels, the raised stair and the low porch: Environment Agency 1 m
// lidar, December 2019. No photograph of this side was found. The brick, the
// windows and the doors are estimated.
const brick = coat('gault:#b08d68').tint,
  band = 'stone:#cfc6b3',
  frame = 'metal:#3a3f42',
  glass = 'glass:#43525c'
const top = 6.45,
  stair = 8.5,
  low = 3.35

const pane = (x: number, y: number, w: number, h: number, across: number): Opening => ({
  ring: [
    [x - w / 2, y],
    [x + w / 2, y],
    [x + w / 2, y + h],
    [x - w / 2, y + h],
  ],
  cols: Array.from({ length: across - 1 }, (_, i) => (i + 1) / across),
  rows: [0.72],
  bar: 0.06,
  deep: 0.13,
  frame,
  glass,
})

const model: BuildingDetail = {
  id: 'w172029689',
  name: 'Stephen Perse Senior School, Coronation Street range',
  view: [547, 826.4, 552.4, 817.6, 3.4],
  wall: brick,
  roof: 'matte:#5d5f60',
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 8) return false
    const base = foot(k),
      [a, b, c, d, e, f, g, h] = p
    const wallAt = (from: Vec2, to: Vec2, high: number, openings?: (w: number) => Opening[]) =>
      side(k, from, to, [base, high], brick, { openings })

    // Street front: a stair of 2.6 m, with three bays to its right and one to its left
    wallAt(a, b, top, () => [
      pane(1.75, 0.9, 1.9, 1.55, 3),
      pane(1.75, 4.05, 1.9, 1.55, 3),
      ...[7.9, 10.8, 13.7].flatMap((x) => [pane(x, 0.9, 2.2, 1.55, 3), pane(x, 4.05, 2.2, 1.55, 3)]),
    ])
    onSite(k, a, b, () => {
      const w = Math.hypot(b[0] - a[0], b[1] - a[1])
      k.box(w / 2, top + 0.03, -0.12, w + 0.1, 0.14, 0.36, band)
      for (const [l, r] of [
        [0, 3.4],
        [6.2, w],
      ])
        k.box((l + r) / 2, 3.3, 0.02, r - l, 0.22, 0.08, band)
      k.at(4.8, 0, 0.12, 0, () => {
        wall(k, [-1.4, 1.4, base, stair], brick, [
          { ...pane(0, 3.1, 1.5, 4.7, 2), rows: [0.25, 0.5, 0.75], deep: 0.08 },
          { ...pane(0, 0.05, 1.7, 2.3, 2), rows: [0.86], deep: 0.08 },
        ])
        k.box(0, 2.66, 0.45, 2.6, 0.16, 0.95, frame)
        for (const s of [-1, 1])
          k.at(s * 1.4, 0, 0, (s * Math.PI) / 2, () => {
            const [l, r] = s > 0 ? [0, 5] : [-5, 0]
            flat(k, s > 0 ? 0 : -0.13, s > 0 ? 0.13 : 0, base, top, 0, brick)
            flat(k, l, r, top, stair, 0, brick)
          })
        k.at(0, 0, -5, Math.PI, () => flat(k, -1.4, 1.4, top, stair, 0, brick))
        deck(
          k,
          [
            [-1.4, 0],
            [1.4, 0],
            [1.4, -5],
            [-1.4, -5],
          ],
          stair,
          'matte:#5d5f60'
        )
        k.box(0, stair + 0.03, -2.5, 2.94, 0.14, 5.14, band)
      })
    })
    // The porch is lower than the range behind it.

    wallAt(b, c, low)
    wallAt(c, d, low, (w) => [{ ...pane(w / 2, 0.05, w - 0.6, 2.35, 2), rows: [0.86] }])
    wallAt(d, e, low)
    wallAt(e, f, low)
    deck(k, [b, c, d, e, f], low, 'matte:#5d5f60')
    onSite(k, c, d, () => k.box(length(c, d) / 2, low + 0.03, -0.1, length(c, d) + 0.1, 0.16, 0.34, band))
    side(k, b, f, [low, top], brick)
    wallAt(f, g, top)
    wallAt(g, h, top)
    wallAt(h, a, top)
    deck(k, [a, b, f, g, h], top, 'matte:#5d5f60')
    return true
  },
}
export default model
