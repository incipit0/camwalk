import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import type { Plan, Side } from '../regional/conduitShell'
import { framed, on, saddle, shell } from '../regional/huntingdonShell'
import { hedge, pave, shrub, sheet, stack, type P3 } from '../regional/placeParts'
import { beaufort } from '../regional/places/plans/storeysWayHomes'
import { dormer, quoins, sixPane } from '../regional/storeysWayParts'
import type { BuildingDetail } from './types'

// Beaufort House, 57 Storey's Way, a student house of Murray Edwards College.
// West front, quoins, segmental sashes, tiled gable, bargeboards, chimneys, lamp
//   and garden: Storey's Way Photographic Survey, 6 April 2016.
// South wing, attic light and black railings: Geograph 2369340 by Marathon,
//   19 March 2011, https://www.geograph.org.uk/photo/2369340
// Name: college site plan, about 2009. Eaves, ridges, the hipped wing and the
//   east bay: Environment Agency 1 m lidar, 11 December 2019.
// Estimated: the depth of the ground floor front, the north and east sides, the
//   forecourt outline and the length of the railings.
const brick = 'stock:#b3a099',
  arch = 'brick:#c9a79a',
  gold = 'stone:#f8e8c4',
  tile = 'slate:#b58f78',
  bark = '#2f2823',
  white = '#efece2',
  gutter = 'metal:#2b2b2a',
  iron = 'metal:#232527'

/** Six over six sash under a segmental head. */
function sash(k: Kit, x: number, y: number, w: number, h: number) {
  const rise = 0.17,
    n = 6
  sixPane(k, x, y + h / 2, w, h, white)
  const curve = (i: number, up: number, wide: number): P3 => {
    const t = i / n - 0.5
    return [x + t * wide, y + h + up + rise * (1 - 4 * t * t), 0]
  }
  const raised = (p: P3, z: number): P3 => [p[0], p[1], z]
  sheet(
    k,
    [
      [x - w / 2 - 0.07, y + h, 0.04],
      [x + w / 2 + 0.07, y + h, 0.04],
      ...Array.from({ length: n - 1 }, (_, i) => raised(curve(n - 1 - i, 0, w + 0.14), 0.04)),
    ],
    white
  )
  for (let i = 0; i < n; i++)
    sheet(
      k,
      [
        raised(curve(i, 0, w + 0.14), 0.02),
        raised(curve(i + 1, 0, w + 0.14), 0.02),
        raised(curve(i + 1, 0.24, w + 0.36), 0.02),
        raised(curve(i, 0.24, w + 0.36), 0.02),
      ],
      arch
    )
  k.box(x, y - 0.05, 0.07, w + 0.24, 0.1, 0.18, white)
}

/** Garden, forecourt, lamp and railings in map coordinates. */
function setting(k: Kit) {
  const { forecourt, box, rails, lamp, bed } = beaufort
  pave(k, forecourt, -0.034, 'aggregate:#c9a987')
  pave(k, bed, -0.04, 'aggregate:#7d6a55')
  for (const line of box) hedge(k, line, 0.65, 0.6, '#6f8f4d')
  for (const [x, z, size, tint] of beaufort.shrubs) shrub(k, x, z, size, tint)
  terrain(k, () => {
    const [x, z] = lamp
    k.cyl(x, 2.4, z, 0.055, 0.07, 4.8, 'metal:#a9b0b8', 10)
    k.cyl(x, 4.95, z, 0.1, 0.06, 0.4, '#e6e4d8', 10)
    k.cyl(x, 5.2, z, 0.12, 0.42, 0.14, 'metal:#a9b0b8', 14)
    for (const line of rails) {
      const [a, b] = line,
        d = Math.hypot(b[0] - a[0], b[1] - a[1]),
        n = Math.round(d / 2.4)
      k.at(a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
        for (let i = 0; i < n; i++) {
          const w = d / n
          for (const y of [0.18, 2.12]) k.box((i + 0.5) * w, y, 0, w, 0.05, 0.03, iron)
          for (let j = 1; j < 18; j++) k.box((i + j / 18) * w, 1.2, 0, 0.018, 2.3, 0.018, iron)
        }
        for (let i = 0; i <= n; i++) k.box((i * d) / n, 1.2, 0, 0.07, 2.5, 0.07, iron)
      })
    }
  })
}

const model: BuildingDetail = {
  id: 'w155165973',
  name: 'Beaufort House',
  aliases: ['57 Storey’s Way'],
  view: [-828, -1116, -814.5, -1113.5, 3.5],
  wall: brick,
  roof: tile,
  eaves: 5.4,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 8) return false
    // X runs south along the west front from its north corner.
    framed(
      k,
      [
        [-811.1, -1120.7],
        [-0.413, 0.911],
      ],
      () => {
        const main: Plan = [0, 11, -6.9, 0],
          wing: Plan = [11, 15.3, -6.9, 0],
          east: Plan = [7.5, 11.7, -8.8, -6.9],
          h = 5.4
        shell(k, main, h, brick, ['front', 'left', 'back'])
        shell(k, wing, 5.3, brick, ['front', 'right', 'back'])
        shell(k, east, 5, brick, ['back', 'left', 'right'])
        const roof = { finish: tile, wall: brick, trim: bark, gutter, over: 0.4 }
        saddle(k, main, { ...roof, ridge: [-3.45, 8.7], eaves: h, from: 5.2 })
        saddle(k, wing, { ...roof, ridge: [-3.45, 6.35], eaves: 5.3, ends: ['joined', [5.3, 2.9]] })
        saddle(k, [7.5, 11.7, -8.8, -4.5], {
          ...roof,
          axis: 'z',
          ridge: [9.6, 7.2],
          eaves: 5,
          ends: ['joined', 'gable'],
        })
        // Dentils below the eaves
        for (let i = 0; i < 42; i++) k.box(0.2 + i * 0.36, 5.12, 0.07, 0.16, 0.14, 0.14, bark)

        // The ground floor steps forward on each side of the door, under a parapet.
        const parts: Vec2[] = [
          [0.7, 3.75],
          [5.25, 10.1],
        ]
        const deep = 0.8
        for (const [l, r] of parts) {
          const plan: Plan = [l, r, 0, deep]
          shell(k, plan, 3.35, brick, ['front', 'left', 'right'])
          k.box((l + r) / 2, 3.38, 0.42, r - l + 0.12, 0.1, 0.92, gold)
          on(k, plan, 'front', 0, () => {
            quoins(k, l, 1, [0, 3.3], [gold], [0.46, 0.28])
            quoins(k, r, -1, [0, 3.3], [gold], [0.46, 0.28])
          })
          on(k, plan, 'left', deep, () => quoins(k, 0, -1, [0, 3.3], [gold], [0.28, 0.46]))
          on(k, plan, 'right', deep, () => quoins(k, 0, 1, [0, 3.3], [gold], [0.28, 0.46]))
        }
        on(k, main, 'front', 0, () => {
          k.at(0, 0, deep, 0, () => {
            for (const x of [1.55, 2.9, 6.6, 8.75]) sash(k, x, 0.75, x < 4 ? 0.85 : 1.05, 1.75)
          })
          k.box(4.5, 2.95, 0.4, 1.5, 0.9, 0.8, brick)
          k.box(4.5, 2.44, 0.44, 1.5, 0.12, 0.8, gold)
          k.box(4.5, 1.1, 0.03, 1.12, 2.24, 0.06, '#3b2f28')
          k.box(4.5, 1.05, 0.065, 0.92, 2.05, 0.02, '#5a3f2e')
          for (const x of [4.28, 4.72])
            for (const [y, tall] of [
              [0.6, 0.7],
              [1.55, 0.75],
            ])
              k.box(x, y, 0.08, 0.32, tall, 0.02, '#6b4c37')
          k.box(4.5, 0.02, 0.45, 1.5, 0.14, 0.9, 'stone:#b9ae99')
          for (const x of [1.5, 3, 6.6, 8.75]) sash(k, x, 3.62, x < 4 ? 0.8 : 1, 1.22)
          sash(k, 4.5, 3.62, 0.8, 1.22)
          quoins(k, 0, 1, [0, 5], [gold], [0.46, 0.28])
          quoins(k, 15.3, -1, [0, 5.1], [gold], [0.46, 0.28])
          for (const y of [0.75, 3.55]) sash(k, 13.3, y, 1.05, y < 1 ? 1.75 : 1.2)
          k.box(10.95, 2.6, 0.06, 0.09, 5.2, 0.09, gutter)
        })
        // A small tiled gable over the window above the door
        on(k, [0, 11, 0, 0.02], 'front', 4.5, () =>
          dormer(
            k,
            {
              w: 1.7,
              low: 5.38,
              top: 5.6,
              pitch: 0.957,
              side: brick,
              roof: tile,
              hat: [1.45, 0],
              over: 0.36,
              trim: bark,
            },
            () => undefined
          )
        )
        const row = (plan: Plan, side: Side, list: [at: number, y: number, h: number][], w = 1.05) =>
          list.forEach(([at, y, tall]) => on(k, plan, side, at, () => sash(k, 0, y, w, tall)))
        row(wing, 'right', [
          [-1.6, 0.75, 1.75],
          [-5.2, 0.75, 1.75],
          [-1.6, 3.55, 1.2],
          [-5.2, 3.55, 1.2],
        ])
        row(main, 'back', [
          [2.2, 0.75, 1.75],
          [5.4, 0.75, 1.75],
          [2.2, 3.62, 1.22],
          [5.4, 3.62, 1.22],
        ])
        row(east, 'back', [
          [9.6, 0.75, 1.75],
          [9.6, 3.3, 1.2],
        ])
        row(main, 'left', [
          [-1.7, 3.7, 1.4],
          [-5.2, 3.7, 1.4],
          [-5.2, 0.75, 1.75],
        ])
        on(k, main, 'left', 0, () => quoins(k, 0, -1, [0, 5], [gold], [0.28, 0.46]))
        on(k, wing, 'right', 0, () => quoins(k, 0, 1, [0, 5.1], [gold], [0.28, 0.46]))
        on(k, wing, 'right', -6.9, () => quoins(k, 0, -1, [0, 5.1], [gold], [0.46, 0.28]))
        // Attic light in the south gable, above the roof of the wing
        on(k, main, 'right', -2.1, () => {
          sixPane(k, 0, 6.95, 0.62, 0.86, white)
        })
        k.box(10.9, 8.2, -3.75, 1.15, 5.2, 1.35, brick)
        k.box(10.9, 10.2, -3.75, 1.3, 0.16, 1.5, brick)
        k.box(10.9, 10.72, -3.75, 1.3, 0.18, 1.5, brick)
        stack(k, 0.45, -3.45, 8.2, 9.7, brick, 1)
      }
    )
    if (k.scope === 'district') setting(k)
    return true
  },
}
export default model
