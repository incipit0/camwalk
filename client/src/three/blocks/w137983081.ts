import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import {
  board,
  bracket,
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
import { shopKerb, upperRow } from '../regional/magdalenePlan'
import { length, yawOf } from '../streetPlan'
import { walkHeight } from '../walkHeight'
import { masonry, opening } from './botolphMasonry'
import { sashWindow } from './sashWindow'
import type { BuildingDetail } from './types'

// Nos 21–25a Magdalene Street and the timber range behind them in Benson
// Court. One mapped outline holds five fronts of different dates, so each
// plot has its own walls and roof. The street line in the map is one to two
// metres behind the real one. Jetties and bays lean out over that strip.
// Photographs of the fronts are listed in magdaleneStreet.ts. The rear range:
// https://www.geograph.org.uk/photo/5679743
// https://www.geograph.org.uk/photo/5342307
// https://commons.wikimedia.org/wiki/File:Benson_Court_Magdalene.jpg
// https://www.geograph.org.uk/photo/6480679
const both = [-1, 1]
// The fronts have smooth fresh masonry paint, so they take no surface scan.
const cream = '#e8d9b3',
  tan = '#a88a5f',
  tanStone = '#b89a70'
const yellow = 'paintedStock:#ecd89e',
  sill = '#b07a56'
const pink = '#ecd2ca',
  red = '#a8443a'
const green = '#dcdfc8',
  blue = '#467397'
const limewash = '#e9e5da',
  stud = '#4a3d32'
const buff = 'stock:#cfc9b8',
  yard = '#ddd7c9'
/** Plot boundaries along the street, in metres from the carriageway side. */
export const plots = [0, 9.6, 14.6, 21.2]
const rear = -5.02

type Grade = (x: number) => number

/** Early C17, double-jettied, with a carriageway and two canted bays. */
function no25(k: Kit, grade: Grade) {
  const w = plots[1],
    back = -5.75,
    first = 3,
    second = 5.55,
    eave = 7.85,
    ridge = 10.65
  const z1 = 0.42,
    z2 = 0.78,
    lip = z2 + 0.17,
    mid = (lip + back - 0.12) / 2
  const base = -0.35
  // Upper walls step out over each other. The ends show above the neighbours.
  wall(k, [0, z1], [w, z1], first, second, cream)
  wall(k, [0, z2], [w, z2], second, eave, cream)
  k.box(w / 2, first - 0.05, z1 / 2, w, 0.12, z1 + 0.06, timber)
  k.box(w / 2, second - 0.03, (z1 + z2) / 2, w, 0.1, z2 - z1 + 0.06, cream)
  for (const [y, z] of [
    [first + 0.03, z1],
    [second + 0.04, z2],
  ]) {
    k.box(w / 2, y, z + 0.035, w + 0.08, 0.17, 0.1, tan)
    k.box(w / 2, y + 0.09, z + 0.06, w + 0.12, 0.05, 0.14, tanStone)
  }
  wall(k, [0, back], [0, 0.02], base, eave, cream)
  wall(k, [0, 0], [0, z1], first, second, cream)
  wall(k, [0, 0], [0, z2], second, eave, cream)
  wall(k, [w, 0.02], [w, back], 2.9, eave, cream)
  wall(k, [w, z1], [w, 0], first, second, cream)
  wall(k, [w, z2], [w, 0], second, eave, cream)
  wall(k, [w, back], [0, back], base, eave, yard)
  const foot = eave - 0.03,
    slope = (ridge - foot) / (lip - mid)
  const at = (z: number) => ridge - Math.abs(z - mid) * slope
  facet(
    k,
    [
      [0, eave - 0.1, back],
      [0, eave - 0.1, z2],
      [0, at(z2), z2],
      [0, ridge, mid],
      [0, at(back), back],
    ],
    cream
  )
  facet(
    k,
    [
      [w, eave - 0.1, z2],
      [w, eave - 0.1, back],
      [w, at(back), back],
      [w, ridge, mid],
      [w, at(z2), z2],
    ],
    yard
  )
  // A small light in the south-east gable looks over the lower roofs.
  k.at(0, 0, mid, -Math.PI / 2, () => casements(k, 0, 8.72, 0.72, 0.62, tan, 1, 2, 2, 0.06))
  facet(
    k,
    [
      [-0.12, foot, lip],
      [w + 0.1, foot, lip],
      [w + 0.1, ridge, mid],
      [-0.12, ridge, mid],
    ],
    tile
  )
  facet(
    k,
    [
      [w + 0.1, foot, 2 * mid - lip],
      [-0.12, foot, 2 * mid - lip],
      [-0.12, ridge, mid],
      [w + 0.1, ridge, mid],
    ],
    tile
  )
  for (const x of [-0.07, w + 0.05])
    for (const z of [lip, 2 * mid - lip]) rake(k, x, [z, foot - 0.09], [mid, ridge - 0.09], 0.18, 0.09, timber)
  k.rod(-0.12, ridge + 0.02, mid, w + 0.1, ridge + 0.02, mid, 0.09, verge, 6)
  k.box(w / 2, foot - 0.06, lip - 0.09, w + 0.1, 0.05, 0.24, timber)
  k.rod(-0.1, foot - 0.02, lip + 0.03, w + 0.12, foot - 0.02, lip + 0.03, 0.06, iron, 6)
  stack(k, 3.9, mid - 0.35, 1.25, 0.72, 8.6, 12, 'brick:#a9a09c', 3)
  // Second floor, two sashes in plain plaster.
  k.at(0, 0, z2, 0, () => {
    for (const x of [3.35, 8.05]) framedSash(k, x, 6.72, 0.86, 1.3, tan, 3, 0.08)
  })
  // First floor, black posts and rails around the canted bays.
  k.at(0, 0, z1, 0, () => {
    const post = (x: number, pw: number) =>
      k.box(x, (first + second) / 2, 0.02, pw, second - first - 0.1, 0.08, timber)
    for (const [x, pw] of [
      [0.13, 0.26],
      [1.52, 0.16],
      [4.62, 0.16],
      [5.55, 0.2],
      [6.5, 0.16],
      [9.12, 0.12],
      [w - 0.1, 0.2],
    ])
      post(x, pw)
    for (const [l, r] of [
      [0.2, 1.5],
      [4.65, 6.45],
      [9.1, 9.5],
    ]) {
      for (const y of [first + 0.19, second - 0.13]) k.box((l + r) / 2, y, 0.015, r - l, 0.12, 0.07, timber)
      k.box((l + r) / 2, 4.78, 0.012, r - l, 0.09, 0.06, timber)
    }
    for (const [x, bw] of [
      [3.07, 2.9],
      [7.82, 2.5],
    ])
      k.at(x, 0, 0, 0, () => {
        // Three glazed sides on a splayed plaster apron.
        const out = 0.4,
          half = bw / 2 - 0.42,
          lo = first + 0.1,
          ledge = 3.86,
          top = second - 0.05
        const sides: [Vec2, Vec2][] = [
          [
            [-bw / 2, 0],
            [-half, out],
          ],
          [
            [-half, out],
            [half, out],
          ],
          [
            [half, out],
            [bw / 2, 0],
          ],
        ]
        sides.forEach(([a, b], i) => {
          const run = length(a, b)
          wall(k, a, b, lo, ledge, cream)
          wall(k, a, b, ledge, top, tan)
          k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
            k.box(0, ledge, 0.025, run + 0.06, 0.09, 0.13, tan)
            k.box(0, top - 0.05, 0.02, run + 0.05, 0.12, 0.11, tanStone)
            k.box(0, lo - 0.02, 0.02, run + 0.05, 0.12, 0.12, tan)
            if (i === 1) {
              const main = run - 0.84
              sashWindow(k, 0, 4.66, 0.004, main, 1.42, 3, white)
              for (const s of both) sashWindow(k, s * (run / 2 - 0.21), 4.66, 0.004, 0.24, 1.42, 1, white)
            } else sashWindow(k, 0, 4.66, 0.004, run - 0.24, 1.42, 1, white)
          })
        })
        facet(
          k,
          [
            [-bw / 2, lo - 0.05, 0],
            [bw / 2, lo - 0.05, 0],
            [half, lo - 0.05, out],
            [-half, lo - 0.05, out],
          ],
          timber
        )
      })
  })
  // Carved brackets under both jetties.
  for (const x of [0.13, 3.42, w - 0.1]) bracket(k, x, first - 0.08, 0, z1 + 0.02, 0.62, 0.2, timber)
  for (const x of [0.13, 5.55, w - 0.1]) bracket(k, x, second - 0.06, z1 + 0.05, z2 + 0.02, 0.5, 0.2, timber)
  // Carriageway, closed by its old boarded doors.
  k.box(4.8, 1.35, -0.42, w - 0.06, 3.2, 0.05, '#2f2924')
  for (const x of [0.14, 3.2, w - 0.1])
    k.box(x, (first + base) / 2, 0.01, x > 3 && x < 4 ? 0.34 : 0.24, first - base, 0.26, timber)
  k.box(1.65, 2.82, 0, 2.9, 0.28, 0.2, timber)
  const low = grade(1.6)
  for (const s of both) {
    const x = 1.65 + s * 0.7
    k.box(x, (low + 2.72) / 2, -0.17, 1.38, 2.68 - low, 0.07, '#40342a')
    for (const y of [low + 0.16, low + 1.18, 2.58]) k.box(x, y, -0.12, 1.36, 0.19, 0.05, '#352a21')
    for (let i = 0; i < 4; i++)
      k.box(x + (i - 1.5) * 0.43, (low + 2.72) / 2, -0.12, 0.09, 2.6 - low, 0.045, '#352a21')
  }
  // Tan shopfront under the jetty.
  const step = grade(6.9) + 0.09,
    head = 2.5
  shopWindow(k, {
    x: 4.86,
    w: 2.16,
    sill: 0.62,
    top: head,
    cols: 4,
    bars: [2.08],
    foot: grade(4.8),
    riser: '#dccfa9',
    ledge: tan,
    stock: 'home',
    seed: 25,
  })
  shopWindow(k, {
    x: 8.42,
    w: 1.76,
    sill: 0.62,
    top: head,
    cols: 4,
    bars: [2.08],
    foot: grade(8.4),
    riser: '#dccfa9',
    ledge: tan,
    stock: 'folds',
    seed: 5,
  })
  streetDoor(k, { x: 6.77, w: 1.14, foot: step, top: head, paint: tan, leaves: 2, glass: 0.95 })
  for (const x of [3.62, 6.08, 7.44, 9.38])
    k.box(x, (head + base) / 2, 0.03, x === 3.62 ? 0.3 : 0.2, head - base, 0.17, tan)
  fascia(k, 3.45, w - 0.2, head, 2.9, 'matte:#c4aa7c', [
    [3.95, '25'],
    [9.02, '25'],
  ])
  // The rainwater pipe keeps to the flank and steps back under each jetty.
  const flank = w + 0.065
  const bends: Vec2[] = [
    [foot - 0.04, lip + 0.02],
    [eave - 0.42, 0.64],
    [second - 0.12, 0.64],
    [second - 0.44, 0.29],
    [first - 0.02, 0.29],
    [first - 0.3, 0.19],
    [grade(w), 0.19],
  ]
  for (let i = 1; i < bends.length; i++) {
    const [y, z] = bends[i - 1],
      [v, u] = bends[i]
    if (z === u) pipe(k, flank, z, v, y)
    else k.rod(flank, y, z, flank, v, u, 0.045, iron)
    if (i < bends.length - 1) k.ball(flank, v, u, 0.055, 0.055, 0.055, iron)
  }
}

/** Early C19 painted brick with a parapet, two sashes to each floor. */
function no24(k: Kit, grade: Grade) {
  const [l, r] = [plots[1], plots[2]],
    mid = (l + r) / 2,
    w = r - l,
    top = 9,
    ground = 3.36
  k.at(mid, 0, 0, 0, () => {
    const holes = [-0.93, 0.93].flatMap((x) => [
      opening(x, 0.92, 4.12, 5.72, 0.13),
      opening(x, 0.88, 6.8, 8, 0.13),
    ])
    masonry(k, w, ground, top, yellow, holes, '#cfae72')
    for (const o of holes) {
      sashWindow(k, o.x, (o.sill + o.head) / 2, -0.125, o.w, o.head - o.sill, 3, white)
      k.box(o.x, o.sill - 0.04, 0.02, o.w + 0.22, 0.1, 0.24, sill)
      for (const s of both)
        k.box(o.x + s * (o.w / 2 - 0.01), (o.sill + o.head) / 2, -0.045, 0.03, o.head - o.sill, 0.08, '#c08a63')
    }
    // Wall ties.
    for (const y of [6.15, 7.32]) k.box(0, y, 0.02, 0.12, 0.12, 0.05, '#c7a868')
    // Moulded cornice carried across under a plain parapet.
    k.box(0, 8.42, 0.09, w + 0.12, 0.12, 0.22, '#dcbd77')
    k.box(0, 8.53, 0.16, w + 0.24, 0.1, 0.36, '#e4c883')
    k.box(0, 8.6, 0.17, w + 0.26, 0.035, 0.4, 'metal:#7f8488')
    k.box(0, top + 0.03, -0.09, w + 0.06, 0.1, 0.3, '#dcc183')
  })
  // White flanks and a low roof behind the parapet.
  wall(k, [r, 0], [r, rear], 5, top, 'paintedStock:#ddd6c4')
  wall(k, [l, rear], [l, 0], 5, top, 'paintedStock:#ddd6c4')
  wall(k, [r, rear], [l, rear], -0.35, 8.35, buff)
  facet(
    k,
    [
      [l, 8.45, -0.2],
      [r, 8.45, -0.2],
      [r, 9.35, -2.6],
      [l, 9.35, -2.6],
    ],
    tile
  )
  facet(
    k,
    [
      [r, 8.3, rear - 0.12],
      [l, 8.3, rear - 0.12],
      [l, 9.35, -2.6],
      [r, 9.35, -2.6],
    ],
    tile
  )
  facet(
    k,
    [
      [r, 8.3, -0.2],
      [r, 8.3, rear],
      [r, 9.35, -2.6],
    ],
    'paintedStock:#ddd6c4'
  )
  facet(
    k,
    [
      [l, 8.3, rear],
      [l, 8.3, -0.2],
      [l, 9.35, -2.6],
    ],
    'paintedStock:#ddd6c4'
  )
  stack(k, r - 0.45, -3.5, 0.62, 0.95, 7.4, 10.5, 'brick:#c2aea4', 2)
  // Tan shopfront, the door between two eight-pane lights.
  const step = grade(mid) + 0.13,
    head = 2.86
  const light = { sill: 0.78, top: head, cols: 3, bars: [2.36], riser: yellow, ledge: sill }
  k.box(mid, 1.4, -0.4, w - 0.04, 3.4, 0.05, '#2f2924')
  shopWindow(k, { ...light, x: l + 1.06, w: 1.52, foot: grade(l + 1), stock: 'fashion', seed: 24 })
  shopWindow(k, { ...light, x: r - 1.06, w: 1.52, foot: grade(r - 1), stock: 'fashion', seed: 7 })
  streetDoor(k, { x: mid, w: 0.96, foot: step, top: head, paint: '#a87c50', glass: 0.72 })
  for (const x of [l + 0.17, mid - 0.58, mid + 0.58, r - 0.17])
    k.box(x, (head - 0.35) / 2, 0.035, 0.18, head + 0.35, 0.17, '#b58d64')
  for (const x of [l + 0.04, r - 0.04]) k.box(x, 1.4, -0.02, 0.1, 3.5, 0.16, yellow)
  fascia(k, l + 0.04, r - 0.04, head, 3.24, 'matte:#e2cdb8', [
    [l + 0.42, '24'],
    [r - 0.42, '24'],
  ])
  k.box(mid, 3.29, 0.08, w - 0.02, 0.08, 0.28, '#7a6d5d')
}

/** Late C16, jettied, with a broad front gable over a long sliding window. */
function no23(k: Kit, grade: Grade) {
  const [l, r] = [plots[2], plots[3]],
    w = r - l,
    first = 3.1,
    eave = 5.52,
    ridge = 8.85,
    z1 = 0.4,
    lip = 0.58
  const back = rear - 0.13,
    mid = (lip + back) / 2,
    axis = l + 3.6,
    half = 2.6
  wall(k, [l, z1], [r, z1], first, eave, pink)
  wall(k, [l, 0], [l, z1], first, eave, pink)
  wall(k, [r, z1], [r, 0], first, eave, pink)
  k.box((l + r) / 2, first - 0.02, z1 / 2, w, 0.08, z1 + 0.04, '#e3c0b7')
  wall(k, [r, rear], [l, rear], -0.35, eave, buff)
  const profile = (x: number, right: boolean): Point[] => {
    const p: Point[] = [
      [x, 4.6, lip - 0.12],
      [x, 4.6, rear],
      [x, eave, rear],
      [x, ridge, mid],
      [x, eave, lip - 0.12],
    ]
    return right ? p : p.reverse()
  }
  facet(k, profile(r, true), pink)
  facet(k, profile(l, false), pink)
  // The gable's roof runs back until it meets the ridge along the street.
  const A: Point = [axis, ridge, mid],
    F: Point = [axis, ridge, lip],
    L: Point = [axis - half, eave, lip],
    R: Point = [axis + half, eave, lip]
  facet(k, [F, R, A], tile)
  facet(k, [L, F, A], tile)
  facet(k, [[l, eave, lip], L, A, [l, ridge, mid]], tile)
  facet(k, [R, [r, eave, lip], [r, ridge, mid], A], tile)
  facet(
    k,
    [
      [r, eave, back],
      [l, eave, back],
      [l, ridge, mid],
      [r, ridge, mid],
    ],
    tile
  )
  k.rod(l, ridge + 0.02, mid, r, ridge + 0.02, mid, 0.09, verge, 6)
  k.rod(axis, ridge + 0.02, lip + 0.02, axis, ridge + 0.02, mid, 0.09, verge, 6)
  facet(
    k,
    [
      [axis - half, eave, z1],
      [axis + half, eave, z1],
      [axis, ridge, z1],
    ],
    pink
  )
  for (const s of both) {
    board(k, [axis + s * half, eave - 0.03, lip - 0.03], [axis, ridge - 0.03, lip - 0.03], 0.1, 0.1, verge)
    board(
      k,
      [axis + s * (half - 0.09), eave - 0.03, lip - 0.09],
      [axis, ridge - 0.14, lip - 0.09],
      0.09,
      0.08,
      '#d9d2c4'
    )
  }
  k.box((l + r) / 2, eave + 0.02, lip - 0.04, w, 0.09, 0.16, timber)
  k.rod(l, eave - 0.06, lip + 0.05, r, eave - 0.06, lip + 0.05, 0.055, iron, 6)
  k.box((l + r) / 2, eave - 0.2, z1 + 0.04, w, 0.17, 0.1, red)
  // The verge against the lower roof of No. 22.
  rake(k, r + 0.02, [lip, eave - 0.02], [mid, ridge], 0.08, 0.07, '#a89e8f')
  stack(k, r - 0.7, mid - 0.75, 0.62, 0.95, 7.6, 10, 'brick:#a89a94', 3)
  k.at(0, 0, z1, 0, () => {
    casements(k, axis - 0.22, 4.48, 2.66, 1.2, red, 4, 2, 4)
    k.box(axis - 0.22, 4.48, 0.045, 0.09, 1.24, 0.09, red)
    casements(k, axis, 6.92, 1.6, 1.1, red, 3, 2, 4, 0.07)
    // Raised plaster panels, each outlined by a thin batten.
    const frame = (a: number, b: number, lo: number, hi: number) => {
      for (const x of [a, b]) k.box(x, (lo + hi) / 2, 0.008, 0.025, hi - lo, 0.02, '#dcbab1')
      for (const y of [lo, hi]) k.box((a + b) / 2, y, 0.008, b - a, 0.025, 0.02, '#dcbab1')
    }
    frame(l + 0.12, axis - 1.75, 3.35, 5.14)
    frame(axis + 1.4, r - 0.14, 3.35, 5.14)
    frame(axis - 1.64, axis + 1.2, 3.35, 3.72)
    frame(axis - 0.85, axis + 0.85, 5.68, 6.24)
  })
  // Red posts, white glazing and a painted brick stall riser.
  const step = grade(l + 0.95) + 0.14,
    head = 2.68
  k.box((l + r) / 2, 1.3, -0.4, w - 0.04, 3.2, 0.05, '#332b27')
  const light = { sill: 1.12, top: head, riser: 'paintedStock:#eeebe6', ledge: red }
  shopWindow(k, {
    ...light,
    x: l + 2.72,
    w: 2.3,
    cols: 3,
    bars: [1.92],
    foot: grade(l + 2.7),
    stock: 'home',
    seed: 23,
  })
  shopWindow(k, { ...light, x: l + 5.24, w: 2.36, cols: 1, foot: grade(l + 5.2), stock: 'home', seed: 9 })
  streetDoor(k, { x: l + 0.95, w: 0.98, foot: step, top: 3, paint: red, glass: 1.08 })
  for (const [x, pw] of [
    [l + 0.24, 0.42],
    [l + 1.5, 0.12],
    [l + 3.97, 0.2],
    [r - 0.09, 0.2],
  ])
    k.box(x, (first - 0.35) / 2, 0.03, pw, first + 0.29, 0.18, red)
  for (const x of [l + 0.24, l + 3.4, r - 0.09]) bracket(k, x, first - 0.04, 0.05, z1, 0.3, 0.14, red)
  fascia(k, l + 1.5, r - 0.18, head, 3.06, 'matte:#d9d5c9', [[l + 1.85, '23']])
  pipe(k, r + 0.02, z1 + 0.06, first - 0.2, eave - 0.1)
  pipe(k, r + 0.02, 0.17, grade(r), first - 0.1)
}

/** C16 and C18, two low storeys under one long tiled roof. */
function nos21and22(k: Kit, grade: Grade, end: number) {
  const l = plots[3],
    r = end,
    lip = 0.32,
    back = rear - 0.13,
    mid = (lip + back) / 2,
    ridge = 8.4
  const eave = (x: number) => 5.52 + (0.14 * (x - l)) / (r - l)
  const low = 3.06
  facet(
    k,
    [
      [l, low, 0],
      [r, low, 0],
      [r, eave(r), 0],
      [l, eave(l), 0],
    ],
    green
  )
  wall(k, [r, rear], [l, rear], -0.35, 5.6, buff)
  facet(
    k,
    [
      [r, -0.3, 0],
      [r, -0.3, rear],
      [r, 5.6, rear],
      [r, ridge, mid],
      [r, 5.66, 0],
    ],
    yard
  )
  facet(
    k,
    [
      [l - 0.04, eave(l), lip],
      [r + 0.08, eave(r), lip],
      [r + 0.08, ridge + 0.1, mid],
      [l - 0.04, ridge, mid],
    ],
    tile
  )
  facet(
    k,
    [
      [r + 0.08, eave(r), back],
      [l - 0.04, eave(l), back],
      [l - 0.04, ridge, mid],
      [r + 0.08, ridge + 0.1, mid],
    ],
    tile
  )
  k.rod(l, ridge + 0.02, mid, r + 0.08, ridge + 0.12, mid, 0.09, verge, 6)
  rake(k, r + 0.05, [lip, eave(r) - 0.08], [mid, ridge + 0.02], 0.17, 0.07, timber)
  board(k, [l, eave(l) - 0.12, 0.03], [r, eave(r) - 0.12, 0.03], 0.16, 0.07, blue)
  k.rod(l, eave(l) - 0.05, lip + 0.05, r, eave(r) - 0.05, lip + 0.05, 0.055, iron, 6)
  // Old lead brackets still hang from the eaves.
  for (let x = l + 0.8; x < r; x += 1.45) k.rod(x, eave(x) - 0.22, 0.02, x, eave(x) - 0.3, 0.24, 0.012, iron, 5)
  const at = (x: number) => l + x
  framedSash(k, at(2.05), 4.18, 0.92, 1.52, blue, 3, 0.14)
  framedSash(k, at(6.85), 4.24, 0.92, 1.52, blue, 3, 0.14)
  casements(k, at(10), 4.42, 1.52, 1.18, blue, 3, 1, 2, 0.13)
  // A window blocked and plastered over long ago.
  for (const s of both) {
    k.box(at(4.45) + s * 0.48, 4.2, 0.02, 0.07, 1.62, 0.05, '#d3d8bf')
    k.box(at(4.45), 4.2 + s * 0.78, 0.02, 1.02, 0.07, 0.05, '#d3d8bf')
  }
  // Three small shops share a leaded blue cornice.
  k.box((l + r) / 2, 1.4, -0.4, r - l - 0.04, 3.4, 0.05, '#2c2a28')
  k.box((l + r) / 2, low - 0.05, 0.1, r - l, 0.12, 0.28, blue)
  k.box((l + r) / 2, low + 0.03, 0.13, r - l, 0.04, 0.36, 'metal:#4d5052')
  const g = (x: number) => grade(at(x))
  const shop = { ledge: blue }
  shopWindow(k, {
    ...shop,
    x: at(1.5),
    w: 2.3,
    sill: 0.78,
    top: 2.52,
    cols: 4,
    foot: g(1.5),
    riser: '#d5d9c3',
    stock: 'home',
    seed: 22,
  })
  shopWindow(k, {
    ...shop,
    x: at(4.62),
    w: 1.68,
    sill: 0.8,
    top: 2.52,
    cols: 3,
    foot: g(4.6),
    riser: '#d5d9c3',
    stock: 'shelves',
    seed: 4,
  })
  shopWindow(k, {
    ...shop,
    x: at(6.4),
    w: 1.2,
    sill: 0.8,
    top: 2.52,
    cols: 2,
    foot: g(6.4),
    riser: '#d5d9c3',
    stock: 'prints',
    seed: 2,
  })
  shopWindow(k, {
    ...shop,
    x: at(10.24),
    w: 1.94,
    sill: 1.2,
    top: 2.48,
    cols: 1,
    foot: g(10),
    riser: '#d5d9c3',
    stock: 'shelves',
    seed: 21,
  })
  for (const [x, w, glass] of [
    [3.23, 0.94, 0.62],
    [7.58, 0.86, 0.5],
    [8.74, 0.86, 1.05],
  ])
    streetDoor(k, { x: at(x), w, foot: g(x) + 0.1, top: 2.52, paint: blue, glass })
  for (const [x, w] of [
    [0.14, 0.28],
    [2.71, 0.12],
    [5.64, 0.26],
    [7.07, 0.12],
    [8.16, 0.28],
    [9.22, 0.1],
    [r - l - 0.09, 0.18],
  ])
    k.box(at(x), 1.16, 0.035, w, 2.95, 0.17, blue)
  fascia(k, at(0.05), at(5.6), 2.56, 2.96, '#ebe8de', [
    [at(0.5), '22A'],
    [at(5.1), '22A'],
  ])
  fascia(k, at(5.64), at(8.12), 2.56, 2.96, '#ebe8de', [[at(7.8), '22']])
  fascia(k, at(8.2), r - 0.05, 2.5, 2.96, '#ebe8de', [
    [at(8.6), '21'],
    [r - 0.45, '21'],
  ])
}

/** Yard elevations behind the shops. Openings here are estimates. */
function yardSide(k: Kit, right: number) {
  k.at((9.6 + right) / 2, 0, rear, Math.PI, () => {
    const at = (x: number) => (9.6 + right) / 2 - x
    for (const x of [16.2, 19.4, 22.9, 26, 29]) {
      framedSash(k, at(x), 4.35, 0.92, 1.25, '#d9d3c3', 3, 0.07)
      if (x !== 19.4 && x !== 26) framedSash(k, at(x), 1.62, 0.92, 1.4, '#d9d3c3', 3, 0.07)
    }
    for (const x of [10.9, 13.3])
      for (const y of [1.6, 4.5, 6.9]) framedSash(k, at(x), y, 0.9, 1.35, '#d9d3c3', 3, 0.07)
    for (const x of [19.4, 26])
      streetDoor(k, { x: at(x), w: 0.92, foot: 0.32, top: 2.4, paint: '#39453f', z: 0.05 })
    k.rod(at(14.55), 0, 0.09, at(14.55), 8.2, 0.09, 0.05, iron)
    k.rod(at(21.2), 0, 0.09, at(21.2), 5.4, 0.09, 0.05, iron)
    k.rod(at(9.7), 5.46, 0.18, at(right), 5.52, 0.18, 0.06, iron, 6)
  })
}

// Lead covers the joint where the timber range meets the back of No. 25. It
// follows the wall up to the eaves and then the valley between the tiles.
function flashing(k: Kit, r: Roof, plane: { wall: number; eave: number; foot: number; slope: number }) {
  const toWall = (u: number, v: number) => r.z - u * Math.sin(r.yaw) + v * Math.cos(r.yaw)
  for (const s of both) {
    const seam = Array.from({ length: 13 }, (_, i): Point => {
      const v = r.mid + (s * r.half * i) / 12,
        y = r.ridge - ((r.ridge - r.eave) * i) / 12
      const z = y > plane.foot ? plane.eave + (y - plane.foot) / plane.slope : plane.wall - 0.02
      // Move along the range until its slope reaches the wall or the tiles.
      const u = (toWall(0, v) - z) / Math.sin(r.yaw)
      return [u, y + 0.03, v]
    })
    for (let i = 1; i < seam.length; i++) k.rod(...seam[i - 1], ...seam[i], 0.07, 'metal:#73787a', 6)
  }
}
type Roof = { z: number; yaw: number; mid: number; half: number; ridge: number; eave: number }

/** The early C16 timber range, jettied towards Benson Court. */
function range(k: Kit, corners: [Vec2, Vec2, Vec2, Vec2], grade: (x: number, z: number) => number) {
  const [a, b, c, d] = corners
  const yaw = yawOf(a, b),
    w = length(a, b)
  const first = 2.68,
    eave = 5.06,
    ridge = 8.5,
    out = 0.42,
    lip = out + 0.2
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yaw, () => {
    const local = ([x, z]: Vec2): Vec2 => {
      const dx = x - (a[0] + b[0]) / 2,
        dz = z - (a[1] + b[1]) / 2
      return [dx * Math.cos(yaw) - dz * Math.sin(yaw), dx * Math.sin(yaw) + dz * Math.cos(yaw)]
    }
    const [, br] = local(c),
      [dl, bl] = local(d)
    const l = -w / 2,
      // Carry the roof into the back of No. 25.
      r = w / 2 + 1.25
    const mid = (lip + (bl + br) / 2 - 0.15) / 2,
      far = 2 * mid - lip,
      base = -0.35
    wall(k, [l, 0], [w / 2, 0], base, first, limewash)
    wall(k, [l, out], [w / 2, out], first, eave, limewash)
    // The mapped end wall is slightly out of square.
    wall(k, [dl, bl], [l, 0], base, first, limewash)
    facet(
      k,
      [
        [dl, first, bl],
        [l, first, out],
        [l, eave, out],
        [(dl + l) / 2, ridge - 0.12, mid],
        [dl, eave, bl],
      ],
      limewash
    )
    wall(k, [w / 2, br], [dl, bl], base, eave, limewash)
    facet(
      k,
      [
        [l - 0.14, eave - 0.06, lip],
        [r, eave - 0.06, lip],
        [r, ridge, mid],
        [l - 0.14, ridge, mid],
      ],
      tile
    )
    facet(
      k,
      [
        [r, eave - 0.06, far],
        [l - 0.14, eave - 0.06, far],
        [l - 0.14, ridge, mid],
        [r, ridge, mid],
      ],
      tile
    )
    k.rod(l - 0.14, ridge + 0.02, mid, r - 0.4, ridge + 0.02, mid, 0.09, verge, 6)
    flashing(
      k,
      { z: (a[1] + b[1]) / 2, yaw, mid, half: lip - mid, ridge, eave: eave - 0.06 },
      { wall: -5.75, eave: -5.87, foot: 7.82, slope: 0.83 }
    )
    for (const z of [lip, far]) rake(k, l - 0.09, [z, eave - 0.13], [mid, ridge - 0.08], 0.15, 0.08, stud)
    k.rod(l, eave - 0.06, lip + 0.05, w / 2, eave - 0.06, lip + 0.05, 0.055, iron, 6)
    k.box(0, eave - 0.1, out + 0.1, w, 0.05, 0.24, stud)
    stack(k, l + 3.9, mid - 0.1, 1.1, 0.62, 7.8, 9.05, 'stock:#b3a88f', 0)
    // Buff brick plinth, bressumer and the ends of the floor joists.
    k.box(0, 0.02, 0.02, w, 0.74, 0.1, 'stock:#c4ad86')
    k.box(0, first + 0.03, out / 2 + 0.05, w, 0.16, out + 0.12, stud)
    for (let x = l + 0.35; x < w / 2; x += 0.44)
      k.box(x, first - 0.1, out / 2 + 0.06, 0.13, 0.13, out + 0.06, '#5a4c3f')
    for (const x of [0.16, 4.15, 10.3, w - 0.2]) bracket(k, l + x, first - 0.1, 0, out + 0.02, 0.72, 0.17, stud)
    pipe(k, l + 1.15, 0.12, grade(l + 1, 0), first)
    pipe(k, l + 0.95, out + 0.09, first, eave - 0.1)
    // Close studs, interrupted by the windows.
    k.at(0, 0, out, 0, () => {
      const mids = (first + eave) / 2,
        full = eave - first - 0.1
      const post = (x: number, lo = first + 0.1, hi = eave) =>
        k.box(l + x, (lo + hi) / 2, 0.005, 0.15, hi - lo, 0.05, stud)
      for (const x of [0.08, 0.5, 3.9, 4.48, 5.74, 6.34, 6.98, 9.62, 10.24, 10.86, 11.5, 13.3, 13.9, w - 0.08])
        post(x)
      k.box(l + 3.42, mids, 0.002, 0.05, full, 0.02, stud)
      post(5.1, first + 0.1, 3.95)
      k.box(l + 5.1, 4.02, 0.005, 1.2, 0.12, 0.05, stud)
      for (const x of [7.68, 8.32, 9]) post(x, first + 0.1, 3.7)
      k.box(l + 8.3, 3.76, 0.005, 2.55, 0.13, 0.05, stud)
      framedSash(k, l + 2.3, 4.16, 1.12, 1.42, timber, 3, 0.1)
      casements(k, l + 5.1, 4.5, 0.94, 0.7, timber, 2, 2, 3, 0.08)
      casements(k, l + 8.3, 4.42, 2.24, 1.08, timber, 2, 4, 4, 0.08)
      framedSash(k, l + 12.4, 4.2, 1.1, 1.34, timber, 3, 0.09)
    })
    framedSash(k, l + 2.6, 1.55, 1.08, 1.42, timber, 3, 0.09)
    framedSash(k, l + 8.75, 1.6, 1.2, 1.56, timber, 3, 0.1)
    for (const x of [10.1, 10.75, 11.4, 12.05, 12.7, 13.35, 14])
      k.box(l + x, 1.45, 0.004, 0.14, 2.1, 0.045, stud)
    const step = Math.max(0.12, grade(l + 6.2, 0) + 0.12)
    k.box(l + 6.2, (step + 2.22) / 2, 0.02, 1.02, 2.22 - step, 0.09, '#171a1c')
    for (const y of [0.42, 1.05, 1.72]) k.box(l + 6.2, step + y, 0.07, 0.72, 0.5, 0.02, '#23272a')
    k.box(l + 6.52, step + 1.02, 0.09, 0.06, 0.1, 0.05, 'metal:#b5b0a4')
    k.box(l + 6.2, step - 0.12, 0.16, 1.2, 0.24, 0.42, 'stone:#b1a794')
    // One gabled dormer sits forward on the slope.
    k.at(l + 5.6, 0, 0.24, 0, () => {
      const half = 1.12,
        lo = eave + 0.02,
        hi = 7.1,
        top = 8.42
      const reach = (y: number) => mid - 0.24 + ((ridge - y) / (ridge - eave)) * (lip - mid)
      facet(
        k,
        [
          [-half, lo, 0],
          [half, lo, 0],
          [half, hi, 0],
          [0, top, 0],
          [-half, hi, 0],
        ],
        limewash
      )
      facet(
        k,
        [
          [half, lo, 0],
          [half, hi, reach(hi)],
          [half, hi, 0],
        ],
        limewash
      )
      facet(
        k,
        [
          [-half, lo, 0],
          [-half, hi, 0],
          [-half, hi, reach(hi)],
        ],
        limewash
      )
      const e = half + 0.16,
        drop = hi - 0.19,
        f = 0.16
      facet(
        k,
        [
          [e, drop, f],
          [e, drop, reach(drop)],
          [0, top, reach(top)],
          [0, top, f],
        ],
        tile
      )
      facet(
        k,
        [
          [-e, drop, reach(drop)],
          [-e, drop, f],
          [0, top, f],
          [0, top, reach(top)],
        ],
        tile
      )
      for (const s of both)
        board(k, [s * e, drop - 0.06, f - 0.04], [0, top - 0.06, f - 0.04], 0.12, 0.08, verge)
      casements(k, 0.05, 6.5, 1.2, 1.12, timber, 2, 2, 4, 0.08)
    })
    // Quiet yard side and end, estimated from the plan.
    on(k, [w / 2, br], [dl, bl], (run) => {
      for (const x of [-4.6, -1.2, 3.4]) framedSash(k, x, 4.05, 0.92, 1.2, '#4b4238', 3, 0.07)
      for (const x of [-4.6, 3.4]) framedSash(k, x, 1.5, 0.92, 1.25, '#4b4238', 3, 0.07)
      streetDoor(k, { x: -1.2, w: 0.92, foot: 0.16, top: 2.26, paint: '#30363a', z: 0.05 })
      k.rod(-run / 2, eave - 0.1, 0.18, run / 2, eave - 0.1, 0.18, 0.055, iron, 6)
    })
    on(k, [dl, bl], [l, 0], () => {
      framedSash(k, 0.4, 4.05, 0.92, 1.2, '#4b4238', 3, 0.07)
      casements(k, 0.2, 6.5, 0.72, 0.8, '#4b4238', 2, 1, 3, 0.07)
    })
  })
}

const model: BuildingDetail = {
  id: 'w137983081',
  name: '21–25A Magdalene Street',
  aliases: [
    '21 Magdalene Street',
    '22 Magdalene Street',
    '23 Magdalene Street',
    '24 Magdalene Street',
    '25 Magdalene Street',
  ],
  // The college-side pavement, looking down the row towards the bridge.
  view: [-124.6, -711.7, -120.7, -693.7, 4.5],
  wall: cream,
  roof: tile,
  eaves: 7.85,
  mass(k, site) {
    const p = site.points
    const a = p[6],
      b = p[7]
    const yaw = yawOf(a, b),
      c = Math.cos(yaw),
      s = Math.sin(yaw)
    const level = foundationLevel(site)
    const local = ([x, z]: Vec2): Vec2 => [(x - a[0]) * c - (z - a[1]) * s, (x - a[0]) * s + (z - a[1]) * c]
    const ground = (x: number, z: number) =>
      k.scope === 'building' ? 0 : walkHeight(a[0] + x * c + z * s, a[1] - x * s + z * c) - level
    const grade: Grade = (x) => ground(x, 0.35)
    const end = length(a, b)
    if (k.scope === 'district') bollards(k, groundOver(level), upperRow, shopKerb)
    k.at(a[0], 0, a[1], yaw, () => {
      forecourt(k, a, b)
      no25(k, grade)
      no24(k, grade)
      no23(k, grade)
      nos21and22(k, grade, end)
      yardSide(k, end)
      range(k, [local(p[3]), local(p[4]), local(p[1]), local(p[2])], (_x, _z) => ground(1.5, -13))
    })
    return true
  },
}
export default model
