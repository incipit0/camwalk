import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { on } from '../regional/groveParts'
import { chimney, deck, gutter, onSite, pipe, sash, wall, type Opening } from '../regional/hillsVillas'
import { black, door, foot, side, slate } from '../regional/pantonSouthParts'
import { pantileUV, pitched, sheet, type P3 } from '../regional/placeParts'
import { spray } from './planting'
import type { BuildingDetail } from './types'

// The Panton Arms. The yard front, spring 2022: https://www.thepantonarms.co.uk/
// Trading under new management since October 2024:
// https://camra.org.uk/pubs/panton-arms-cambridge-131230
// It was the venue of a meeting on 6 July 2026:
// https://www.cardiovascular.cam.ac.uk/events/cafe-synthetique-4
// Eaves, ridges and the width of each range: Environment Agency 1 m lidar,
// December 2019. The sizes of the yard windows are scaled from the photographs.
// The wall to Coronation Street and the rear of the east range are estimated.
const paint = 'paintedStock:#eceae4',
  tile = 'pantile:#b8957a',
  white = '#f0eee8',
  board = '#1f4035',
  brick = 'brick:#8f6b52'
const eaves = 5.35,
  ridge = 7.85,
  low = 3.35
// Plan along Coronation Street from the corner of Panton Street, then towards the yard.
const [house, east, deep, lean] = [18, 25.42, 8.93, 9.93]

const small = (x: number, y: number, w: number, h: number, across: number): Opening => ({
  ...sash(x, y, w, h, { panes: [across, 3] }),
  sill: black,
})
const upper = (x: number) => sash(x, 3.6, 1, 1.3, { panes: [2, 2], sill: black })

function basket(k: Kit, x: number, y: number) {
  k.rod(x, y + 0.55, 0.02, x, y + 0.55, 0.36, 0.014, black, 4)
  k.rod(x, y + 0.55, 0.34, x, y + 0.1, 0.34, 0.008, black, 4)
  for (const tint of ['#d8932f', '#c9527a'])
    spray(k, x + (tint === '#d8932f' ? 0.08 : -0.08), y, 0.3, 0.32, tint)
}
function lantern(k: Kit, x: number, y: number) {
  k.rod(x, y + 0.3, 0, x, y + 0.42, 0.42, 0.018, black, 5)
  k.cyl(x, y, 0.42, 0.15, 0.09, 0.36, 'glass:#a9b7ae', 6)
  k.cyl(x, y + 0.24, 0.42, 0.03, 0.19, 0.14, black, 6)
}

/** The white front to the yard, over the tiled lean-to. */
function yardFront(k: Kit, base: number) {
  on(k, [0, deep], [house, deep], (w) => {
    const porch = 8.7
    wall(
      k,
      [
        [0, base],
        [porch, base],
        [porch, low - 0.1],
        [w, low - 0.1],
        [w, eaves],
        [0, eaves],
      ],
      paint,
      [
        small(1.75, 0.95, 1.9, 1.25, 6),
        small(4.65, 0.95, 1.7, 1.25, 6),
        ...[2.3, 6, 8.4, 11.6, 14.8].map(upper),
      ]
    )
    k.box(3.3, base / 2 + 0.15, 0.015, 6.6, 0.3 - base, 0.05, black)
    k.box(2.75, 2.95, 0.04, 3.3, 0.56, 0.07, 'enamel:' + board)
    k.sign(2.75, 2.95, 0.08, 3.1, 0.46, 'PANTON ARMS', board, '#efece2', 0, {
      font: 'Gill Sans,Trebuchet MS,sans-serif',
      weight: 700,
      height: 0.62,
      border: false,
      tracking: 0.05,
    })
    door(k, 7.75, 0.05, [0.95, 2.05], black, '#3a3d3e')
    pipe(k, 7.2, low, eaves)
    lantern(k, 0.75, 3.75)
    for (const x of [0.55, 5]) basket(k, x, 2.35)
    for (const x of [1.75, 4.65]) {
      k.box(x, 0.8, 0.14, 1.7, 0.16, 0.2, black)
      for (const u of [-0.5, 0, 0.5]) spray(k, x + u, 0.9, 0.16, 0.24, u ? '#e0b23a' : undefined)
    }
  })
  on(k, [8.7, lean], [20.42, lean], (w) => {
    wall(k, [0, w, base, 2.4], paint, [
      ...[1.5, 3.7, 5.9].map((x) => small(x, 0.95, 1.7, 1.15, 5)),
      { ...sash(8.6, 0.08, 1.9, 2.02, { panes: [4, 4] }), sill: undefined },
      small(10.7, 0.95, 1.2, 1.15, 4),
    ])
    k.box(w / 2, base / 2 + 0.12, 0.015, w, 0.25 - base, 0.05, black)
  })
  side(k, [8.7, deep], [8.7, lean], [base, 2.35], paint)
  k.box(6.85, 1.2, lean - 0.1, 0.13, 2.4, 0.13, black)
  k.box(7.75, 2.36, lean - 0.08, 2, 0.14, 0.12, black)
  tiles(k, [6.6, 20.42], [lean + 0.25, 2.32], [deep, low - 0.05])
}
/** A single slope of pantiles between two depths, each with its height. */
function tiles(k: Kit, [l, r]: Vec2, [front, y]: Vec2, [back, top]: Vec2) {
  const run = Math.hypot(front - back, top - y),
    wide = (r - l) / 0.29
  const p: P3[] = [
    [l, y, front],
    [r, y, front],
    [r, top, back],
    [l, top, back],
  ]
  const uv = [pantileUV(0, 0), pantileUV(wide, 0), pantileUV(wide, run), pantileUV(0, run)]
  k.tri(p[0], p[1], p[2], tile, [uv[0], uv[1], uv[2]])
  k.tri(p[0], p[2], p[3], tile, [uv[0], uv[2], uv[3]])
  k.box((l + r) / 2, y - 0.05, front, r - l, 0.1, 0.08, gutter)
}

const model: BuildingDetail = {
  id: 'w172029720',
  name: 'The Panton Arms',
  view: [503.6, 857, 507.8, 847.4, 2.8],
  wall: paint,
  roof: slate,
  eaves,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 8) return false
    const base = foot(k)
    onSite(k, p[7], p[6], () => {
      yardFront(k, base)
      // Coronation Street, from the east end
      side(k, [east, 0], [0, 0], [base, low], paint, {
        openings: () =>
          [3, 9.6, 12.8, 16.2, 21.4].map((x) => sash(x, 1, 1.05, 1.5, { panes: [2, 2], sill: black })),
      })
      side(k, [house, 0], [0, 0], [low, eaves], paint, { openings: () => [2.6, 6, 9.4, 14].map(upper) })
      on(k, [east, 0], [0, 0], (w) => k.box(w / 2, base / 2 + 0.15, 0.015, w, 0.3 - base, 0.05, black))
      side(k, [0, 0], [0, deep], [base, eaves], paint, { ridge })
      on(k, [0, 0], [0, deep], (w) => {
        k.box(w / 2, base / 2 + 0.15, 0.015, w, 0.3 - base, 0.05, black)
        for (const [text, y, h] of [
          ['GREENE KING', 4.75, 0.42],
          ['PANTON ARMS', 4.15, 0.5],
        ] as const)
          k.sign(w / 2, y, 0.02, 3.6, h, text, '#faf8f2', '#2b3330', 0, {
            weight: 700,
            height: 0.7,
            border: false,
          })
      })
      side(k, [house, deep], [house, 0], [low, eaves], paint, { ridge })
      k.at(house / 2, 0, deep / 2, 0, () =>
        pitched(k, {
          w: house / 2,
          d: deep / 2,
          eaves,
          ridge,
          finish: slate,
          wall: paint,
          over: 0.18,
          verge: 0.06,
          trim: black,
        })
      )
      chimney(k, [8.9, deep / 2 - 0.1], [0.95, 0.62], [7.2, 9.7], brick, { pots: 2, clay: '#b5714a' })

      // Low ranges at the east end, the southern one tiled
      const [l, back, front] = [20.42, 6, 15.28]
      deck(
        k,
        [
          [house, 0],
          [house, lean],
          [l, lean],
          [l, back],
          [east, back],
          [east, 0],
        ],
        low,
        'matte:#5d5f60'
      )
      side(k, [east, front], [east, 0], [base, 2.95], paint)
      side(k, [east, back], [east, 0], [2.95, low], paint)
      side(k, [l, front], [east, front], [base, 2.95], paint)
      side(k, [l, lean], [l, front], [base, 2.95], paint, {
        openings: () => [
          { ...sash(1.4, 0.08, 1.7, 2.02, { panes: [4, 4] }), sill: undefined },
          small(3.8, 0.95, 1.7, 1.15, 5),
        ],
      })
      k.at((l + east) / 2, 0, (back + front) / 2, Math.PI / 2, () =>
        pitched(k, {
          w: (front - back) / 2,
          d: (east - l) / 2,
          eaves: 2.95,
          ridge: 4.4,
          finish: tile,
          wall: paint,
          over: 0.12,
          verge: 0.06,
          trim: black,
        })
      )
      canopy(k, l, [lean + 0.3, front - 0.2])
    })
    return true
  },
}
export default model

/** Glass roof on iron posts in front of the east range. */
function canopy(k: Kit, wallAt: number, [back, front]: Vec2) {
  const edge = wallAt - 1.9
  sheet(
    k,
    [
      [edge, 2.25, back],
      [edge, 2.25, front],
      [wallAt, 2.75, front],
      [wallAt, 2.75, back],
    ],
    'glass:#7d97ab'
  )
  for (let i = 0; i <= 5; i++) {
    const z = back + (i / 5) * (front - back)
    k.rod(edge, 2.27, z, wallAt, 2.77, z, 0.022, black, 4)
  }
  k.box(edge, 2.2, (back + front) / 2, 0.08, 0.1, front - back + 0.1, black)
  for (const z of [back + 0.1, (back + front) / 2, front - 0.1])
    k.cyl(edge, 1.1, z, 0.045, 0.045, 2.2, black, 6)
}
