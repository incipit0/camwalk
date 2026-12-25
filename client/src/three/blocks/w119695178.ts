import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import {
  both,
  brickwork,
  crest,
  downpipe,
  type Hole,
  panedWindow,
  rain,
  reveals,
  survey,
  tiles,
} from '../regional/selwynRange'
import type { BuildingDetail } from './types'

// White Cottage, built for the college manciple. The archive catalogue has a
// plan by T. H. Lyon dated 11 July 1932, seen only as a search result.
// https://capturingcambridge.org/newnham/sidgwick-avenue/white-cottage-sidgwick-avenue/
// No photograph was found. The L plan follows the survey, both ridges the 2022
// surface, and the white walls, tiled hips, chimney and front door the 2023
// college map. Eaves, window sizes and all joinery are plain estimates.
const origin: Vec2 = [-687.8, 388.2],
  turn = (1.6 * Math.PI) / 180
const render = 'matte:#e9e5da',
  tile = 'slate:#c29a85',
  white = '#ece9e0',
  foot = 4.9
// The front range runs the full width. The west arm goes back to the north.
const west = -5.93,
  east = 6.13,
  front = 3.0,
  inner = -2.45,
  arm = 2.05,
  rear = -5.03
const ridge = 7.95,
  low = 7.4

function windows(k: Kit, holes: Hole[], panes: [number, number][]) {
  holes.forEach((o, i) => {
    const { x, w, sill, head } = o,
      h = head - sill
    reveals(k, o, 0.14, render)
    panedWindow(k, x, sill, w, h, panes[i][0], panes[i][1], -0.12, white)
    // One mullion between the opening casements.
    k.box(x, (sill + head) / 2, -0.08, 0.07, h, 0.08, white)
    k.box(x, sill - 0.035, 0.01, w + 0.16, 0.07, 0.28, '#d6d1c5')
  })
}

function paint(k: Kit, level: number) {
  const wall = survey(k, origin, turn, level)
  const plinth = (w: number, base: number) =>
    k.box(0, (base + 0.28) / 2, 0.012, w + 0.03, 0.28 - base, 0.06, '#5b5852')
  const gutter = (w: number, x = 0) => {
    k.box(x, foot - 0.27, 0.3, w, 0.09, 0.1, rain)
    k.box(x, foot - 0.3, 0.14, w, 0.04, 0.3, white)
  }

  wall('s', west, east, front, ({ w, base }) => {
    const door = -0.2
    const ground = [-3.6, 3.3].map((x): Hole => ({ x, w: 1.75, sill: 0.95, head: 2.2 }))
    const upper = [-3.6, door, 3.3].map((x, i): Hole => ({ x, w: i === 1 ? 1.0 : 1.5, sill: 3.3, head: 4.4 }))
    brickwork(
      k,
      w,
      base,
      foot,
      foot,
      [...ground, ...upper, { x: door, w: 0.96, sill: base, head: 2.12 }],
      render
    )
    windows(
      k,
      [...ground, ...upper],
      [
        [6, 4],
        [6, 4],
        [4, 3],
        [4, 3],
        [4, 3],
      ]
    )
    reveals(k, { x: door, w: 0.96, sill: base, head: 2.12 }, 0.14, render)
    k.box(door, 1.08, -0.1, 0.96, 2.1, 0.06, 'matte:#6e4e36')
    for (const s of both) k.box(door + s * 0.445, 1.08, -0.055, 0.07, 2.1, 0.06, white)
    k.box(door, 2.08, -0.055, 0.96, 0.08, 0.06, white)
    for (const u of [-0.24, 0, 0.24]) k.box(door + u, 1.08, -0.066, 0.014, 2.05, 0.01, '#4a3324')
    k.box(door + 0.36, 1.05, -0.05, 0.04, 0.12, 0.05, 'metal:#3a3d3e')
    k.box(door, 0.05, 0.12, 1.2, 0.14, 0.5, 'stone:#c4bdb0')
    plinth(w, base)
    gutter(w)
    downpipe(k, w / 2 - 0.25, foot - 0.2, base + 0.1)
  })
  wall('e', inner, front, east, ({ w, base }) => {
    const holes = [{ x: -0.1, w: 1.5, sill: 0.95, head: 2.2 }]
    brickwork(k, w, base, foot, foot, holes, render)
    windows(k, holes, [[4, 4]])
    plinth(w, base)
    gutter(w)
  })
  wall('n', arm, east, inner, ({ w, base }) => {
    const holes = [
      { x: 0.2, w: 1.2, sill: 1.05, head: 2.2 },
      { x: 0.2, w: 1.2, sill: 3.35, head: 4.4 },
    ]
    brickwork(k, w, base, foot, foot, holes, render)
    windows(k, holes, [
      [4, 4],
      [4, 3],
    ])
    plinth(w, base)
    gutter(w)
  })
  wall('e', rear, inner, arm, ({ w, base }) => {
    const holes = [{ x: 0, w: 1.0, sill: 1.05, head: 2.2 }]
    brickwork(k, w, base, foot, foot, holes, render)
    windows(k, holes, [[4, 4]])
    plinth(w, base)
    gutter(w)
  })
  wall('w', rear, front, west, ({ w, base }) => {
    brickwork(k, w, base, foot, foot, [], render)
    plinth(w, base)
    gutter(w)
    downpipe(k, -w / 2 + 0.25, foot - 0.2, base + 0.1)
  })
  const centre = (west + arm) / 2,
    half = (arm - west) / 2
  wall('n', west, arm, rear, ({ w, base }) => {
    const holes = [
      { x: 1.6, w: 1.2, sill: 1.05, head: 2.2 },
      { x: 0, w: 1.4, sill: 3.4, head: 4.5 },
    ]
    brickwork(k, w, base, foot, low - 0.04, holes, render)
    windows(k, holes, [
      [4, 4],
      [4, 3],
    ])
    plinth(w, base)
    // Tiles turn over the plain verge on a thin white board.
    const a = Math.atan2(low - foot, half)
    for (const s of both)
      k.box(
        (s * w) / 4,
        (low + foot) / 2 - 0.02,
        0.06,
        Math.hypot(half, low - foot) + 0.3,
        0.16,
        0.05,
        white,
        0,
        0,
        -s * a
      )
  })

  // Both roofs share one eaves line and meet in open valleys.
  const over = 0.3
  const mid = (front + inner) / 2,
    t = (ridge - foot) / (front - mid),
    drip = foot - over * t
  const e = east + over,
    w = west - over,
    f = front + over,
    n = inner - over
  const run = (ridge - drip) / t
  tiles(
    k,
    [
      [w, drip, f],
      [e, drip, f],
      [e - run, ridge, mid],
      [w + run, ridge, mid],
    ],
    tile
  )
  tiles(
    k,
    [
      [e, drip, n],
      [w, drip, n],
      [w + run, ridge, mid],
      [e - run, ridge, mid],
    ],
    tile
  )
  tiles(
    k,
    [
      [e, drip, f],
      [e, drip, n],
      [e - run, ridge, mid],
    ],
    tile
  )
  tiles(
    k,
    [
      [w, drip, n],
      [w, drip, f],
      [w + run, ridge, mid],
    ],
    tile
  )
  k.box((e + w) / 2, ridge + 0.02, mid, e - w - run * 2, 0.1, 0.2, crest)
  for (const [x, z, X] of [
    [e, f, e - run],
    [e, n, e - run],
    [w, f, w + run],
  ])
    k.rod(x, drip + 0.02, z, X, ridge + 0.01, mid, 0.075, crest, 6)
  const slope = (low - foot) / half,
    lip = foot - over * slope,
    back = rear - 0.12
  tiles(
    k,
    [
      [w, lip, back],
      [w, lip, 0.4],
      [centre, low, 0.4],
      [centre, low, back],
    ],
    tile
  )
  tiles(
    k,
    [
      [arm + over, lip, back],
      [arm + over, lip, 0.4],
      [centre, low, 0.4],
      [centre, low, back],
    ],
    tile
  )
  k.box(centre, low + 0.02, (back + 0.4) / 2, 0.2, 0.1, 0.4 - back, crest)
  // Brick stack on the west slope with a row of four pots.
  const stackZ = -1.75
  k.box(-4.35, 7.05, stackZ, 0.62, 2.9, 1.5, 'brick:#dabaa3')
  for (const [y, d] of [
    [8.3, 0.08],
    [8.42, 0.16],
  ])
    k.box(-4.35, y, stackZ, 0.62 + d, 0.1, 1.5 + d, 'brick:#c9a190')
  for (let i = 0; i < 4; i++) k.cyl(-4.35, 8.62, stackZ + (i - 1.5) * 0.34, 0.1, 0.13, 0.34, '#a86044', 8)
}

const model: BuildingDetail = {
  id: 'w119695178',
  name: 'White Cottage',
  partOf: 'w112682557',
  view: [-694, 396.2, -688, 391.2, 2.8],
  wall: render,
  roof: tile,
  eaves: foot,
  mass(k, site) {
    const level = foundationLevel(site)
    k.at(origin[0], 0, origin[1], -turn, () => paint(k, level))
    return true
  },
}
export default model
