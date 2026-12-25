import { terrainHeight } from '@camwalk/shared'
import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import { terrain, type Kit } from '../kit'
import { beam, mapper, plane, prism, rolls, side, slope, type Plan } from '../regional/conduitShell'
import { garageDoor, glazed, pave, sheet, shrub, type P3 } from '../regional/placeParts'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Spring House, an artist's house and studio of 1965 to 1967 by M J Long and
// Colin St John Wilson.
// https://c20society.org.uk/building-of-the-month/cornford-house-cambridge
// https://www.cambridge2000.com/cambridge2000/html/0007/P7281918.html
// https://commons.wikimedia.org/wiki/File:Spring_House,_Conduit_Head_Road,_Cambridge.jpg
// https://www.greatercambridgeplanning.org/media/hrvfkgtz/conduit-head-road-conservation-area-appraisal.pdf
// The court follows photographs of 2022 and before, the garden front one of
// July 2000. Roof planes are fitted to the 1 m Environment Agency survey of
// about December 2019. Opening sizes are read from the photographs. The
// north-east side and the depth of the veranda glazing are estimates.
//
// Local frame: the origin is the open south corner, +X follows the garden
// front north-east and -Z runs back towards the court and the drive.
const brick = 'stock:#ecd6bb',
  tile = 'slate:#6a5f57',
  roll = 'matte:#4b4440',
  timber = 'matte:#33291f',
  boards = 'matte:#855a3a',
  lead = 'metal:#a5abae',
  glass = 'glass:#45525a',
  gravel = 'aggregate:#b9a27e',
  paving = 'pavers:#a08c78'
const foot = -0.7

// Two slopes climb from a low point near the middle of the plan to the south
// corner. The third climbs to the chimney.
const west = (x: number) => 6.6 - 0.25 * x
const south = (z: number) => 6.6 + 0.25 * z
const east = (x: number) => 5.1 + 0.42 * (x - 6)
const strip = (z: number) => 5.85 + 0.21 * z
const studio = (x: number) => 2.7 + 0.51 * x

/** Upright outline on a wall line, anticlockwise from outdoors. */
const face = (k: Kit, x: number, z: number, yaw: number, ring: Vec2[], finish = brick) =>
  k.at(x, 0, z, yaw, () =>
    sheet(
      k,
      ring.map(([u, y]): P3 => [u, y, 0]),
      finish
    )
  )
const tiled = (k: Kit, ring: P3[]) => {
  slope(k, ring, tile, timber)
  rolls(k, ring, roll)
}
/** Odd red, grey and weathered bricks among the buff ones. */
function flecks(k: Kit, [x0, x1, y0, y1]: Vec2 | number[], n: number, seed: number) {
  const next = rng(seed)
  for (let i = 0; i < n; i++) {
    const x = x0 + next(x1 - x0 - 0.22),
      y = y0 + Math.floor(next((y1 - y0) / 0.075)) * 0.075
    const tint = ['#d88f70', '#e0a080', '#b3a08c', '#c98262', '#b9b48c'][Math.floor(next(5))]
    const [a, b, c, d]: P3[] = [
      [x, y, 0.012],
      [x + 0.215, y, 0.012],
      [x + 0.215, y + 0.065, 0.012],
      [x, y + 0.065, 0.012],
    ]
    k.tri(a, b, c, 'stock:' + tint)
    k.tri(a, c, d, 'stock:' + tint)
  }
}
const dark = { frame: timber, sill: '' }

function roofs(k: Kit) {
  const up = (f: (v: number) => number, axis: 0 | 1, ...ring: Vec2[]) =>
    tiled(
      k,
      ring.map(([x, z]): P3 => [x, f(axis ? z : x), z])
    )
  up(west, 0, [-0.3, 0.3], [-0.3, -9.6], [4.5, -9.6], [4.5, -4.5])
  up(west, 0, [4.5, -4.5], [4.5, -8.6], [6, -8.6], [6, -6])
  up(south, 1, [-0.3, 0.3], [10.7, 0.3], [10.7, -6], [6, -6])
  // The stack stands in front of the upper half of this slope.
  up(east, 0, [6, -9.3], [6, -6], [8.4, -6.82], [8.4, -9.3])
  up(east, 0, [8.4, -9.05], [8.4, -6.82], [10.7, -7.6], [10.7, -9.05])
  up(strip, 1, [10.7, 0.1], [13.55, 0.1], [13.55, -6.35], [10.7, -6.35])
  up(studio, 0, [4.75, -9.4], [4.75, -19.5], [-0.35, -19.5], [-0.35, -9.4])
  const top = east(10.7)
  tiled(k, [
    [6, 5.1, -6],
    [10.7, 5.1, -6],
    [10.7, top, -7.6],
  ])
  // Lean-to round the court side, with a deeper bay over the front door.
  tiled(k, [
    [4.5, 2.35, -10.85],
    [13.75, 2.35, -10.85],
    [10.5, 3.4, -9.1],
    [4.5, 3.4, -9.1],
  ])
  tiled(k, [
    [4.5, 3.4, -9.1],
    [6, 3.4, -9.1],
    [6, 3.82, -8.4],
    [4.5, 3.82, -8.4],
  ])
  tiled(k, [
    [13.75, 2.35, -10.85],
    [13.75, 2.35, -6.2],
    [10.5, 3.4, -6.2],
    [10.5, 3.4, -9.1],
  ])
  k.rod(13.75, 2.39, -10.85, 10.5, 3.44, -9.1, 0.08, roll, 6)

  const edges: [P3, P3][] = [
    [
      [-0.3, west(-0.3), 0.32],
      [-0.3, west(-0.3), -9.6],
    ],
    [
      [-0.32, south(0.3), 0.3],
      [10.7, south(0.3), 0.3],
    ],
    [
      [-0.3, west(-0.3), -9.6],
      [4.5, west(4.5), -9.6],
    ],
    [
      [4.5, west(4.5), -8.6],
      [6, 5.1, -8.6],
    ],
    [
      [6, 5.1, -9.3],
      [8.4, east(8.4), -9.3],
    ],
    [
      [10.7, south(0.3), 0.3],
      [10.7, 5.1, -6],
    ],
    [
      [10.7, 5.1, -6],
      [10.7, top, -7.6],
    ],
    [
      [10.7, top, -7.6],
      [10.7, top, -9.05],
    ],
    [
      [10.7, strip(0.1), 0.1],
      [13.55, strip(0.1), 0.1],
    ],
    [
      [13.55, strip(0.1), 0.1],
      [13.55, strip(-6.35), -6.35],
    ],
    [
      [10.7, strip(-6.35), -6.35],
      [13.55, strip(-6.35), -6.35],
    ],
    [
      [4.75, studio(4.75), -8.4],
      [4.75, studio(4.75), -19.5],
    ],
    [
      [4.75, studio(4.75), -19.5],
      [-0.35, studio(-0.35), -19.5],
    ],
    [
      [-0.35, studio(-0.35), -9.4],
      [-0.35, studio(-0.35), -19.5],
    ],
    [
      [4.5, 2.35, -10.85],
      [13.77, 2.35, -10.85],
    ],
    [
      [13.75, 2.35, -10.85],
      [13.75, 2.35, -6.2],
    ],
  ]
  for (const [p, q] of edges) beam(k, [p[0], p[1] - 0.13, p[2]], [q[0], q[1] - 0.13, q[2]], 0.27, 0.05, timber)
  // Pale gutters and flashings show against the dark tiles.
  k.box(9.12, 2.35, -10.92, 9.3, 0.09, 0.1, lead)
  k.box(-0.42, studio(-0.35) - 0.03, -14.45, 0.1, 0.09, 10.1, lead)
  k.box(8.25, 3.48, -9.13, 4.5, 0.18, 0.03, lead)
  k.box(5.25, 3.9, -8.43, 1.5, 0.18, 0.03, lead)
  beam(k, [4.53, 2.5, -10.8], [4.53, 3.5, -9.1], 0.16, 0.03, lead)
  k.box(12, 3.42, -6.22, 3, 0.16, 0.03, lead)
  plane(
    k,
    [
      [4.5, 2.28, -10.85],
      [13.7, 2.28, -10.85],
      [13.7, 2.28, -9.1],
      [4.5, 2.28, -9.1],
    ],
    timber,
    true
  )
  // Splayed skylights beside the valley and at the foot of the stack.
  prism(
    k,
    [
      [4.7, west(4.7)],
      [5.95, west(5.95)],
      [5.95, 5.95],
    ],
    -7.7,
    -6.7,
    lead
  )
  prism(
    k,
    [
      [7.5, east(7.5)],
      [8.4, east(8.4)],
      [8.4, 6.95],
      [7.5, 6.55],
    ],
    -9,
    -8,
    timber
  )
  k.at(7.5, 0, -8.5, -Math.PI / 2, () => k.box(0, 6.13, 0.01, 0.86, 0.6, 0.02, glass))
  face(
    k,
    0,
    -9.015,
    Math.PI,
    [
      [-8.32, 6.18],
      [-7.58, 5.88],
      [-7.58, 6.48],
      [-8.32, 6.8],
    ],
    glass
  )
}

function brickwork(k: Kit) {
  const { PI } = Math
  // Garden front, then the raised end wall and the lower north-east strip.
  k.box(7.95, (6.5 + foot) / 2, -0.15, 5.1, 6.5 - foot, 0.3, brick)
  k.box(11.98, (5.75 + foot) / 2, -0.15, 2.96, 5.75 - foot, 0.3, brick)
  face(k, 10.52, 0, PI / 2, [
    [0, 5.6],
    [6, 4.4],
    [6, 5.1],
    [0, 6.5],
  ])
  face(k, 10.52, 0, PI / 2, [
    [6, 3.2],
    [9.1, 3.2],
    [9.1, 6.9],
    [7.6, 6.9],
    [6, 5],
  ])
  face(k, 13.45, 0, PI / 2, [
    [0, foot],
    [6.2, foot],
    [6.2, 4.4],
    [0, 5.7],
  ])
  face(k, 13.45, 0, PI / 2, [
    [6.2, foot],
    [10.3, foot],
    [10.3, 2.35],
    [6.2, 2.35],
  ])
  face(k, 0, -6.2, PI, [
    [-13.45, 2.2],
    [-10.5, 2.2],
    [-10.5, 4.45],
    [-13.45, 4.45],
  ])
  // Court walls, from the studio round to the garage.
  face(k, 0, -9.1, PI, [
    [-10.5, foot],
    [-4.5, foot],
    [-4.5, 3.35],
    [-10.5, 3.35],
  ])
  face(k, 0, -9.1, PI, [
    [-10.52, 3.35],
    [-6, 3.35],
    [-6, 5],
    [-10.52, 6.85],
  ])
  k.box(6.1, 4.1, -8.76, 0.2, 1.9, 0.72, brick)
  face(k, 0, -8.4, PI, [
    [-6, 3.3],
    [-4.5, 3.3],
    [-4.5, 5.4],
    [-6, 5.05],
  ])
  face(k, 0, -9.4, PI, [
    [-4.5, 2.4],
    [0, 2.4],
    [0, 6.5],
    [-4.5, 5.4],
  ])
  face(k, 4.5, 0, PI / 2, [
    [8.4, 2.4],
    [9.4, 2.4],
    [9.4, 5.4],
    [8.4, 5.4],
  ])
  k.box(4.4, (4.95 + foot) / 2, -14.35, 0.2, 4.95 - foot, 9.9, brick)
  face(k, 0, -19.3, PI, [
    [-4.5, foot],
    [0.02, foot],
    [0.02, studio(0)],
    [-4.5, studio(4.5)],
  ])
  k.box(0.1, (2.62 + foot) / 2, -14.35, 0.2, 2.62 - foot, 9.9, brick)
  k.box(0.15, (6.5 + foot) / 2, -7.4, 0.3, 6.5 - foot, 4, brick)
  // Return walls of the open corner.
  k.box(5.52, (6.1 + foot) / 2, -1.45, 0.24, 6.1 - foot, 2.6, brick)
  k.box(1.45, (6.1 + foot) / 2, -5.52, 2.6, 6.1 - foot, 0.24, brick)

  // One stack stands on the court wall with its top raked like the roofs.
  k.box(9.45, 5.35, -8.56, 2.1, 4, 1.12, brick)
  prism(
    k,
    [
      [8.4, 7.35],
      [10.5, 7.35],
      [10.5, 8.3],
      [10.05, 8.3],
    ],
    -9.12,
    -8,
    brick
  )
  k.cyl(10.24, 8.36, -8.56, 0.14, 0.16, 0.18, '#9c6a4e', 10)

  k.at(8.25, 0, -9.1, PI, () => {
    flecks(k, [-2.2, 2.2, 3.6, 4.9], 60, 11)
    flecks(k, [-2.2, 1.7, 0.1, 1], 16, 12)
  })
  k.at(9.45, 0, -9.12, PI, () => flecks(k, [-1, 1, 3.6, 7.3], 55, 13))
  k.at(4.5, 0, -14.9, PI / 2, () => {
    flecks(k, [-4, 4.3, 0, 2.2], 90, 14)
    flecks(k, [-4.3, -3.2, 2.3, 4.8], 10, 15)
  })
  k.at(2.25, 0, -19.3, PI, () => flecks(k, [-2.2, 2.2, 0, 2.6], 60, 16))
  flecks(k, [6.6, 10.3, 2.6, 4.7], 45, 17)
  flecks(k, [5.5, 8.7, 0, 2.6], 45, 18)
  flecks(k, [10.5, 13.3, 1.95, 3], 16, 19)
  k.at(0, 0, -7.4, -PI / 2, () => flecks(k, [-1.9, 1.9, 0.2, 4.6], 60, 20))
}

function court(k: Kit, ground: (x: number, z: number) => number) {
  const { PI } = Math
  // Four tall lights with a transom, high in the studio wall.
  side(k, [0, 4.5, -18.8, -12.1], 'right', (w) => {
    k.box(0, 3.55, 0.012, w, 2.4, 0.03, glass)
    for (let i = 0; i <= 4; i++) k.box((i / 4 - 0.5) * w, 3.55, 0.045, 0.13, 2.4, 0.09, timber)
    for (const [y, h] of [
      [2.33, 0.2],
      [3.98, 0.1],
      [4.72, 0.14],
    ])
      k.box(0, y, 0.05, w + 0.13, h, 0.1, timber)
    for (let i = 0; i < 4; i++)
      k.box(((i + 0.5) / 4 - 0.5) * w, 3.95, 0.03, w / 4 - 0.16, 0.03, 0.03, 'metal:#b4b6b4')
  })
  k.at(0, 0, -9.1, PI, () => {
    const step = ground(5.8, -9.5)
    k.box(-5.5, step + 1.1, 0.02, 1.98, 2.24, 0.04, timber)
    k.box(-5.82, step + 1.04, 0.05, 1, 2.04, 0.05, timber)
    for (const [x, w] of [
      [-5.82, 0.66],
      [-4.93, 0.62],
    ])
      k.box(x, step + 1.42, 0.08, w, 1.05, 0.02, 'glass:#c3c8c0')
    k.box(-5.42, step + 1, 0.1, 0.05, 0.1, 0.05, 'metal:#b79a5c')
    k.box(-5.5, step + 0.02, 0.3, 1.9, 0.08, 0.6, paving)
    k.box(-8.45, 1.36, 0.02, 3.9, 0.44, 0.04, timber)
    k.box(-7.7, 1.36, 0.045, 1.3, 0.3, 0.02, glass)
  })
  // Log store under a small tiled lid.
  const log = ground(7.5, -9.6)
  k.box(7.5, log + 0.3, -9.43, 1.8, 0.75, 0.66, brick)
  k.box(7.5, log + 0.72, -9.43, 1.86, 0.1, 0.7, timber)
  tiled(k, [
    [6.55, log + 0.78, -9.82],
    [8.45, log + 0.78, -9.82],
    [8.45, log + 1.06, -9.1],
    [6.55, log + 1.06, -9.1],
  ])
  for (const x of [6.4, 8.3, 10.1]) {
    const y = ground(x, -10.4) - 0.1
    k.box(x, (2.3 + y) / 2, -10.42, 0.12, 2.3 - y, 0.12, timber)
  }
  // The garage closes the loggia, with a passage behind its cheek.
  const sill = ground(12.3, -10.7)
  k.box(11.2, 0.8, -9.7, 0.12, 3, 1.2, timber)
  k.box(12.33, 0.8, -10.24, 2.3, 3, 0.12, timber)
  k.at(12.33, 0, -10.31, PI, () => garageDoor(k, 0, sill, 2.05, 'matte:#2b2622', timber))
  k.at(10.85, 0, -9.1, PI, () => k.box(0, 0.8, 0.02, 0.7, 3, 0.04, 'matte:#241f1b'))
  k.at(12, 0, -6.2, PI, () => glazed(k, 0, 3.55, 2.4, 0.75, { ...dark, lights: 3 }))
}

function garden(k: Kit, ground: (x: number, z: number) => number) {
  const { PI } = Math
  glazed(k, 8.28, 4.85, 3.45, 1.6, { ...dark, lights: 2 })
  glazed(k, 9.6, 1.4, 1.25, 0.95, { ...dark, lights: 2 })
  glazed(k, 12.5, 0.85, 1.5, 1, { ...dark, lights: 2 })
  glazed(k, 12.35, 3.15, 1.5, 1.05, { ...dark, lights: 2 })
  k.at(0, 0, -7.85, -PI / 2, () => {
    glazed(k, 0, 4.85, 2.65, 1.6, { ...dark, lights: 2 })
    glazed(k, -0.6, 0.9, 0.7, 1.15, { ...dark, lights: 1 })
  })
  k.at(13.45, 0, -3.2, PI / 2, () => glazed(k, 0, 1.4, 1.2, 1, { ...dark, lights: 2 }))

  // The hall comes to a glazed corner inside the open corner of the roof.
  const hall: Plan = [2.6, 5.4, -5.4, -2.6]
  for (const which of ['front', 'left'] as const)
    side(k, hall, which, (w) => {
      k.box(0, 1.1, -0.02, w, 2.6, 0.04, glass)
      k.box(0, 4.75, -0.02, w, 2.5, 0.04, glass)
      k.box(0, 2.95, 0.02, w, 1.1, 0.1, boards)
      for (let i = 0; i <= 3; i++) k.box((i / 3 - 0.5) * w, 2.9, 0.03, 0.12, 6.3, 0.12, timber)
      for (const y of [0.05, 0.95, 2.38, 3.5, 4.4]) k.box(0, y, 0.035, w, 0.1, 0.1, timber)
    })
  const soffit = (x: number, z: number) => (x < -z ? west(x) : south(z)) - 0.16
  const A: P3[] = [
    [-0.28, soffit(-0.28, -1), 0.28],
    [-0.28, soffit(-0.28, -1), -5.6],
    [5.6, soffit(5.6, -5.6), -5.6],
  ]
  plane(k, A, boards, true)
  plane(k, [A[0], A[2], [5.6, soffit(1, 0.28), 0.28]], boards, true)
  // Board joints run up both slopes, below the dark rafters.
  for (let t = 0.35; t < 5.4; t += 0.35) {
    const h = soffit(t, -t) - 0.012
    k.rod(t, h, -t, t, h, -5.5, 0.012, timber, 3)
    k.rod(t, h, -t, 5.5, h, -t, 0.012, timber, 3)
  }
  beam(k, [-0.1, soffit(0, 0) - 0.1, 0.1], [5.4, soffit(5.4, -5.4) - 0.1, -5.4], 0.2, 0.1, timber)
  for (const t of [1.8, 3.6, 5.2]) {
    beam(k, [-0.2, west(-0.2) - 0.27, -t], [t, west(t) - 0.27, -t], 0.2, 0.09, timber)
    beam(k, [t, south(0.2) - 0.27, 0.2], [t, south(-t) - 0.27, -t], 0.2, 0.09, timber)
  }
  // Post, ties and raking struts carry the roof corner.
  const base = ground(0.42, -0.42) - 0.1
  k.cyl(0.42, (6.3 + base) / 2, -0.42, 0.13, 0.14, 6.3 - base, timber, 12)
  k.cyl(0.42, 1.8, -2.9, 0.1, 0.11, 3.8, timber, 12)
  beam(k, [0.42, 4.45, -0.42], [5.4, 4.45, -0.42], 0.24, 0.12, timber)
  beam(k, [0.42, 4.45, -0.42], [0.42, 4.45, -5.4], 0.24, 0.12, timber)
  for (const [x, z] of [
    [-0.1, 0.1],
    [2.3, -0.1],
    [0.1, -2.3],
    [2, -2],
  ])
    k.rod(0.42, 4.5, -0.42, x, soffit(x, z) - 0.1, z, 0.06, timber, 6)
  for (const [x, z, X, Z] of [
    [5.35, -0.42, 3.2, -0.2],
    [0.42, -5.35, 0.2, -3.2],
  ])
    k.rod(x, 4.5, z, X, soffit(X, Z) - 0.1, Z, 0.055, timber, 6)

  // First-floor balcony with a dark boarded front, and an open stair.
  for (const [x0, x1, z0, z1] of [
    [0.3, 2.6, -5.4, -1.5],
    [2.6, 5.4, -2.6, -1.5],
    [4.1, 5.4, -1.5, -0.3],
  ])
    k.box((x0 + x1) / 2, 2.62, (z0 + z1) / 2, x1 - x0, 0.2, z1 - z0, timber)
  for (const [p, q] of [
    [
      [0.3, -5.4],
      [0.3, -1.5],
    ],
    [
      [0.3, -1.5],
      [4.1, -1.5],
    ],
    [
      [4.1, -0.3],
      [5.4, -0.3],
    ],
  ])
    for (let i = 0; i < 4; i++)
      beam(k, [p[0], 2.8 + i * 0.25, p[1]], [q[0], 2.8 + i * 0.25, q[1]], 0.23, 0.05, timber)
  const low = ground(1.4, -0.8)
  for (const z of [-0.4, -1.2]) {
    beam(k, [1.4, low, z], [4.15, 2.68, z], 0.26, 0.06, timber)
    beam(k, [1.4, low + 0.9, z], [4.15, 3.58, z], 0.07, 0.05, timber)
  }
  for (let i = 1; i < 12; i++)
    k.box(1.4 + (i / 12) * 2.75, low + (i / 12) * (2.68 - low), -0.8, 0.26, 0.05, 0.76, timber)
}

function grounds(k: Kit) {
  terrain(k, () => {
    for (const ring of [
      [
        [-0.1, 0.4],
        [-0.1, -5.4],
        [2.7, -5.4],
        [2.7, 0.4],
      ],
      [
        [2.7, 0.4],
        [2.7, -2.6],
        [5.6, -2.6],
        [5.6, 0.4],
      ],
      [
        [4.5, -9.1],
        [4.5, -10.8],
        [11.2, -10.8],
        [11.2, -9.1],
      ],
    ] as Vec2[][])
      k.convexGround(ring.reverse(), -0.012, paving)
    k.box(7.9, 0, -10.82, 6.7, 0.1, 0.12, paving)
    // Name pier and letter box where the court meets the drive.
    k.box(3.1, 0.62, -20.9, 0.5, 1.5, 0.5, brick)
    k.box(3.1, 1.4, -20.9, 0.6, 0.08, 0.6, 'stone:#b9ae9b')
    k.at(3.1, 0, -21.15, Math.PI, () => {
      k.box(0, 0.95, 0.015, 0.3, 0.24, 0.03, 'enamel:#2b2f2e')
      k.box(0, 1.2, 0.012, 0.36, 0.12, 0.024, '#e8e6dc')
    })
  })
}

const model: BuildingDetail = {
  id: 'w176206720',
  name: 'Spring House',
  aliases: ['Cornford House'],
  view: [-1856, -1274, -1844.9, -1268.6, 3],
  wall: brick,
  roof: tile,
  eaves: 6.5,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 6) return false
    const [a, b] = site.points,
      level = foundationLevel(site),
      map = mapper(a, b)
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      const ground = (x: number, z: number) =>
        k.scope === 'building' ? 0 : terrainHeight(...map(x, z)) - level
      roofs(k)
      brickwork(k)
      court(k, ground)
      garden(k, ground)
      if (k.scope === 'district') grounds(k)
    })
    if (k.scope !== 'district') return true
    const yard = [
      [4.5, -10.7],
      [4.5, -19.4],
      [3.4, -21.9],
      [15.6, -21],
      [14.2, -10.4],
      [11.2, -10.4],
      [11.2, -10.7],
    ]
    pave(
      k,
      yard.map(([x, z]) => map(x, z)),
      -0.022,
      gravel
    )
    for (const [x, z, size, tint] of [
      [5, -18.6, 0.7, '#7d8a50'],
      [4.95, -14.4, 0.9, '#5d7f45'],
      [-0.7, -6.6, 1.1, '#5d7f45'],
      [-0.8, -12, 1.3, '#4f7040'],
      [1.2, 1.7, 1.3, '#6b8a4a'],
      [2.4, 1.9, 1.1, '#5d7f45'],
    ] as const)
      shrub(k, ...map(x, z), size, tint)
    return true
  },
}
export default model
