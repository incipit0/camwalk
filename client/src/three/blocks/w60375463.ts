import type { Kit } from '../kit'
import {
  brickWindow,
  clerestory,
  court,
  course,
  crest,
  eaves,
  facing,
  gableGlass,
  gableRoof,
  pipe,
  plaque,
  sheet,
} from '../regional/stEdmundsCourts'
import { collegeYaw, type P3 } from '../regional/stEdmundsShell'
import type { BuildingDetail } from './types'

// Luzio Building, St Edmund's College, opened in 2007 as the Library Building.
// A library under one long slate roof with glazed gables, a clerestory below
// the rafter feet and a timber entrance bay on the court. The ridge, eaves and
// hipped south wing follow the 1 m survey. The south walls have not been
// photographed. See tools/buildings/sites/w60375463.json.
const origin = [-655.8, -959.6] as const
const floor = 0.03
const [u0, u1, v0, v1] = [0.12, 18.8, 0.45, 9.45]
const wing = [5.1, 14.1, 14.45] as const
const plate = 9.25,
  slope = 0.85,
  out = 0.72
const clear = 7.75,
  head = plate - 0.16
const c = (u0 + u1) / 2,
  half = (v1 - v0) / 2,
  axis = (v0 + v1) / 2
// The gable mullions run on from the four tall lights on the lawn.
const strip = 4.2
const quarter = (strip - 0.12) / 4
const lights = [-3.25, ...[-2, -1, 0, 1, 2].map((i) => i * quarter), 3.25]
/** Entrance bay on the north wall. The porch goes `deep` behind the brick face. */
const bay = { u: 16.55, reach: 1.45, gap: 1.15, head: 2.64, out: 0.44, deep: 0.9 }

// Oak, silvered where the rain reaches it and still honey under cover.
const timber = {
  silver: 'matte:#8d877e',
  worn: 'matte:#a58c6c',
  pale: 'matte:#cdb083',
  honey: 'matte:#c5a06f',
  stain: 'matte:#5d4b3a',
  joint: 'matte:#3f3831',
}
const lining = ['matte:#b98552', 'matte:#ad7a49', 'matte:#c4915d', 'matte:#b27f4e']
const lamp = 'light:#f0dfb4'

/** Upright panel facing +Z. */
const pane = (k: Kit, x0: number, x1: number, y0: number, y1: number, z: number, finish: string, drop = 0) =>
  sheet(
    k,
    [
      [x0, y0, z],
      [x1, y0, z],
      [x1, y1, z],
      [x0, y1 - drop, z],
    ],
    [0, 0, 1],
    [1, 0, 0],
    finish
  )

/** Occupied room behind the glass: dim warm walls and one ceiling lamp. */
function litPane(k: Kit, x0: number, x1: number, y0: number, y1: number, z: number, drop = 0) {
  pane(k, x0, x1, y0, y1, z, 'light:#46351f', drop)
  const w = (x1 - x0) * 0.32,
    y = y1 - drop - 0.17
  pane(k, x1 - w * 1.4, x1 - w * 0.4, y, y + 0.045, z + 0.004, 'light:#e6d3a2')
}

/** Upright oak boards with dark joints, just in front of z = 0. */
function planks(k: Kit, x: number, w: number, h: number) {
  const n = Math.round(w / 0.17)
  pane(k, x - w / 2, x + w / 2, 0, h, 0.012, timber.joint)
  for (let i = 0; i < n; i++) {
    const foot = x + (i / n - 0.5) * w
    pane(k, foot + 0.007, foot + w / n - 0.007, 0, h, 0.028, lining[(i * 3) % 4])
  }
}

/** Black wall lamp, lit at both ends, with a white bulkhead light beside it. */
function wallLight(k: Kit, x: number, y: number, side: number) {
  k.cyl(x, y, 0.1, 0.055, 0.055, 0.42, court.black, 6)
  k.box(x, y, 0.1, 0.06, 0.43, 0.06, lamp)
  k.box(x + side, y, 0.05, 0.36, 0.09, 0.09, court.white)
}

/** Rainwater pipe with a swan neck under the rafter feet to the gutter. */
function downpipe(k: Kit, x: number, y0: number) {
  const top = plate - slope * out,
    z = out
  pipe(k, x, y0, 8, 0, false)
  k.rod(x, 8, 0.075, x, 8.33, z, 0.045, court.black, 5)
  k.rod(x, 8.31, z, x, top, z, 0.045, court.black, 5)
}

/** The terrace slabs run on to the door, in step with their joints outside. */
function porchFloor(k: Kit) {
  const { u, reach, out, deep } = bay
  const w = reach + 0.03,
    edge = out + 0.025,
    y = -0.015
  k.box(0, y - 0.205, (edge - deep) / 2, w * 2, 0.4, edge + deep, court.paving)
  const [x0, z0] = origin,
    cos = Math.cos(collegeYaw),
    sin = Math.sin(collegeYaw)
  const uv = ([x, , z]: P3): [number, number] => [
    (x0 * cos - z0 * sin + u - x) / 1.8,
    -(x0 * sin + z0 * cos + v0 - z) / 1.8,
  ]
  const [a, b, c, d]: P3[] = [
    [-w, y, edge],
    [w, y, edge],
    [w, y, -deep],
    [-w, y, -deep],
  ]
  for (const face of [
    [a, b, c],
    [a, c, d],
  ])
    k.tri(face[0], face[1], face[2], 'flags:#ffe9c4', face.map(uv))
}

function entrance(k: Kit) {
  const { oak, lead, glass } = court
  const { silver, worn, pale, honey, stain, joint } = timber
  const { reach, gap, head, out, deep } = bay
  const mid = (out - deep) / 2,
    run = out + deep
  porchFloor(k)
  for (const s of [-1, 1]) {
    k.box(s * (reach + gap) * 0.5, 2.86, out / 2 - 0.02, 0.28, 5.74, out - 0.03, joint)
    k.box(s * (reach - 0.072), 2.86, out / 2, 0.144, 5.76, out, silver)
    k.box(s * (gap + 0.057), 2.86, out / 2, 0.174, 5.76, out, worn)
    k.box(s * (reach + 0.07), 3.13, 0.03, 0.14, 6.3, 0.12, pale)
    k.at(s * gap, 0, mid, (-s * Math.PI) / 2, () => planks(k, 0, run - 0.04, head))
  }
  k.box(0, 6.1, 0.03, reach * 2, 0.36, 0.12, pale)
  k.box(0, 5.9, out / 2 + 0.02, reach * 2 + 0.12, 0.32, out + 0.12, lead)
  k.box(0, 4.6, out - 0.1, gap * 2, 2.1, 0.06, glass)
  // The timber lined room shows on the right of the large window.
  litPane(k, 0.2, gap - 0.04, 3.62, 5.6, out - 0.066, 0.4)
  k.box(0, 2.95, out / 2, gap * 2, 0.45, out - 0.05, honey)
  k.box(0, 3.35, out / 2, gap * 2, 0.33, out - 0.05, pale)
  k.box(0, 2.67, out - 0.04, gap * 2, 0.1, 0.09, stain)
  for (const y of [3.56, 5.66]) k.box(0, y, out - 0.03, gap * 2 + 0.04, 0.1, 0.09, oak)
  k.box(0, head - 0.02, mid, gap * 2, 0.04, run - 0.06, lining[1])

  // Door with a transom light and one narrow side light. The end behind the
  // left post is out of sight in every photograph.
  k.at(0, 0, -deep, 0, () => {
    planks(k, -0.75, 0.8, head)
    pane(k, -0.35, 1.15, 0, head, 0.03, glass)
    for (const x of [-0.3, 0.8, 1.1]) k.box(x, head / 2, 0.06, 0.1, head, 0.1, lining[2])
    for (const [y, h] of [
      [2.15, 0.1],
      [2.56, 0.16],
    ])
      k.box(0.4, y, 0.055, 1.4, h, 0.09, lining[2])
    for (const x of [-0.17, 0.67]) k.box(x, 1.05, 0.055, 0.16, 2.1, 0.05, lining[0])
    k.box(0.25, 0.17, 0.055, 0.7, 0.34, 0.05, lining[0])
    k.box(0.25, 2.03, 0.055, 0.7, 0.14, 0.05, lining[0])
    k.rod(-0.17, 0.9, 0.13, -0.17, 1.35, 0.13, 0.015, 'metal:#c3c6c8', 5)
    litPane(k, -0.24, 0.74, 2.21, 2.47, 0.036)
  })
  // The narrow brick pier at the corner carries the plaque and lamps.
  plaque(k, -1.88, 1.5, 0, 0.46, 0.56, ['The', 'LUZIO', 'BUILDING'], 0.078)
  wallLight(k, -1.72, 2.42, -0.32)
}

function oriel(k: Kit) {
  const { lead, glass } = court
  const wood = 'matte:#8b7358'
  k.box(0, 5.17, 0.03, 2.18, 1.9, 0.12, timber.pale)
  k.box(0, 5.02, 0.2, 1.9, 1.35, 0.4, wood)
  k.box(0, 5.02, 0.2, 1.62, 1.16, 0.43, glass)
  k.box(0.12, 5.02, 0.4, 0.11, 1.3, 0.08, wood)
  k.box(0, 5.8, 0.2, 2.04, 0.24, 0.52, lead)
}

function glazedEnd(k: Kit) {
  gableGlass(k, half - 0.03, plate, slope, lights, 0, clear)
  for (const s of [-1, 1])
    k.box(s * (half - 0.16), (clear + plate) / 2 - 0.1, -0.12, 0.32, plate - clear - 0.05, 0.32, court.white)
  k.box(0, clear + 0.05, -0.05, half * 2, 0.1, 0.13, court.white)
  k.box(0, plate - 0.17, -0.045, half * 2 - 0.1, 0.28, 0.12, court.white)
  for (const i of [-2, 1])
    litPane(k, i * quarter + 0.05, (i + 1) * quarter - 0.05, clear + 0.1, plate - 0.31, -0.114)
}

/** Two pairs of white doors under four tall lights that rise into the gable. */
function lawnGlass(k: Kit) {
  const { white, glass, stone, black } = court
  const foot = 0.24,
    head = 2.42,
    band = 3.45
  k.box(0, (foot + clear) / 2, -0.24, strip, clear - foot, 0.06, glass)
  for (const i of [-2, -1, 0, 1, 2]) {
    const y = i % 2 ? head : foot
    k.box(i * quarter, (y + clear) / 2, -0.17, 0.12, clear - y, 0.13, white)
  }
  for (const [y, h] of [
    [head, 0.1],
    [band, 0.34],
    [6.2, 0.09],
    [clear - 0.13, 0.28],
  ])
    k.box(0, y, -0.16, strip, h, 0.12, white)
  for (const s of [-1, 1]) {
    for (const x of [0.545, 1.495]) {
      k.box(s * x, (foot + head) / 2, -0.19, 0.93, head - foot, 0.06, white)
      pane(k, s * x - 0.23, s * x + 0.23, foot + 0.32, head - 0.14, -0.154, 'glass:#303a41')
    }
    // Panic bars cross the glass of each pair.
    k.box(s * 1.02, foot + 0.95, -0.14, 1.5, 0.04, 0.03, 'matte:#9a9c9c')
    k.box(s * 1.05 + 0.2, band + 0.1, 0.06, 0.26, 0.17, 0.12, black, 0.45)
    wallLight(k, s * 3, 2.4, -s * 0.45)
  }
  for (const [x, y0, y1] of [
    [-1.5, 3.66, 6.12],
    [0.5, 3.66, 6.12],
    [0.5, 2.5, 3.26],
  ])
    litPane(k, x * quarter - 0.44, x * quarter + 0.44, y0, y1, -0.204)
  k.box(0, foot - 0.2, -0.1, strip, 0.4, 0.5, stone)
}

function paint(k: Kit) {
  const { brick, stone, white, glass, slate } = court
  const low = k.scope === 'building' ? -0.3 : -0.75
  const inner = 0.5
  const band = 3.47
  const wall = (a: number, b: number, p: number, q: number, foot = low) => {
    const u = (a + b) / 2,
      v = (p + q) / 2,
      w = b - a,
      d = q - p
    k.box(u, (foot + clear - 0.25) / 2, v, w, clear - 0.25 - foot, d, brick)
    course(k, u, clear, v, w, d)
    k.box(u, 4.55, v, w + 0.14, 0.09, d + 0.14, court.sill)
    k.box(u, 4.45, v, w + 0.07, 0.11, d + 0.07, court.soldier)
    k.box(u, band, v, w + 0.03, 0.34, d + 0.03, stone)
  }
  wall(inner, u1, v0, v1, band)
  // Below the stone band the brick opens for the porch.
  const base = (a: number, b: number, p: number, q: number, foot = low) =>
    k.box((a + b) / 2, (foot + band) / 2, (p + q) / 2, b - a, band - foot, q - p, brick)
  const [left, right, back] = [bay.u - bay.gap, bay.u + bay.gap, v0 + bay.deep]
  base(inner, right, back, v1)
  base(right, u1, v0, v1)
  base(inner, left, v0, back)
  base(left, right, v0, back, bay.head)
  wall(u0, inner + 0.1, v0, axis - strip / 2)
  wall(u0, inner + 0.1, axis + strip / 2, v1)
  wall(wing[0], wing[1], v1 - 0.3, wing[2])
  k.box((inner + u1) / 2, (clear + head) / 2, axis, u1 - inner - 0.24, head - clear, half * 2 - 0.24, glass)
  k.box(
    (wing[0] + wing[1]) / 2,
    (clear + head) / 2,
    (v1 + wing[2]) / 2 - 0.22,
    wing[1] - wing[0] - 0.24,
    head - clear,
    wing[2] - v1 + 0.2,
    glass
  )

  // Main roof, gabled at both ends.
  facing(k, 'E', u1, axis, () => {
    gableRoof(k, { half, plate, slope, verge: 1, out, end: c - u1 })
    glazedEnd(k)
  })
  facing(k, 'W', u0, axis, () => {
    gableRoof(k, { half, plate, slope, verge: 1, out, end: u0 - c })
    glazedEnd(k)
    lawnGlass(k)
  })
  facing(k, 'N', c, v0, () => {
    clerestory(k, u1 - u0, clear, head)
    eaves(k, u1 - u0, plate, slope, out)
    // Both pipes stand on the fifth mullion from their end of the roof.
    const n = 18,
      light = (u1 - u0) / n
    for (const s of [-1, 1]) downpipe(k, s * (n / 2 - 5) * light, 3.8)
    for (const i of [1, 2, 7, 11, 12, 15]) {
      const x = (i - n / 2) * light
      litPane(k, x + 0.06, x + light - 0.06, clear + 0.09, head - 0.12, -0.114)
    }
  })
  facing(k, 'N', bay.u, v0, () => entrance(k))
  facing(k, 'E', u1, v0, () => wallLight(k, -0.9, 2.42, 0.5))
  facing(k, 'N', 11.3, v0, () => oriel(k))

  // The south wing is hipped. Its valleys climb the main slope.
  const m = (wing[0] + wing[1]) / 2,
    r = (wing[1] - wing[0]) / 2,
    ridge = plate + slope * r - 0.08,
    edge = plate - slope * out
  const tip = wing[2] + out - (r + out)
  const valley = (y: number) => v1 - (y - plate) / slope
  for (const s of [-1, 1]) {
    const x = m + s * (r + out),
      x1 = m + s * (r - 0.05)
    const ring: P3[] = [
      [x, edge, valley(edge)],
      [x, edge, wing[2] + out],
      [m, ridge, tip],
      [m, ridge, valley(ridge)],
    ]
    sheet(k, ring, [0, 1, 0], [0, 0, 1], slate)
    sheet(
      k,
      [
        [x, edge - 0.09, v1],
        [x, edge - 0.09, wing[2] + out],
        [x1, plate - 0.09, wing[2] - 0.05],
        [x1, plate - 0.09, v1],
      ],
      [0, -1, 0],
      [0, 0, 1],
      white
    )
  }
  const z = wing[2] + out
  sheet(
    k,
    [
      [m - r - out, edge, z],
      [m + r + out, edge, z],
      [m, ridge, tip],
    ],
    [0, 1, 0],
    [1, 0, 0],
    slate
  )
  sheet(
    k,
    [
      [m - r - out, edge - 0.09, z],
      [m + r + out, edge - 0.09, z],
      [m + r - 0.05, plate - 0.09, wing[2] - 0.05],
      [m - r + 0.05, plate - 0.09, wing[2] - 0.05],
    ],
    [0, -1, 0],
    [1, 0, 0],
    white
  )
  crest(k, [m, ridge, valley(ridge)], [m, ridge, tip])
  const long = wing[2] - v1
  for (const [side, u] of [
    ['W', wing[0]],
    ['E', wing[1]],
  ] as const)
    facing(k, side, u, v1 + long / 2, () => {
      clerestory(k, long, clear, head)
      eaves(k, long, plate, slope, out)
      brickWindow(k, 0, 0.85, 1.7, 1.55)
    })
  facing(k, 'S', m, wing[2], () => {
    clerestory(k, r * 2, clear, head)
    eaves(k, r * 2 + out * 2, plate, slope, out, [out, out])
    for (const x of [-2.7, 0, 2.7]) {
      brickWindow(k, x, 0.85, 1.7, 1.55)
      brickWindow(k, x, 4.85, 1.7, 1.55)
    }
    for (const s of [-1, 1]) downpipe(k, s * 4.1, low)
  })
  // Short lengths of the library wall either side of the wing.
  for (const [a, b] of [
    [u0, wing[0]],
    [wing[1], u1],
  ])
    facing(k, 'S', (a + b) / 2, v1, () => {
      clerestory(k, b - a, clear, head)
      eaves(k, b - a, plate, slope, out)
      brickWindow(k, 0, 0.85, 1.7, 1.55)
    })
}

const model: BuildingDetail = {
  id: 'w60375463',
  name: 'Luzio Building',
  aliases: [
    'Luzio Library',
    'St Edmund’s College Library',
    'St Edmund’s Library',
    'Library Building, St Edmund’s College',
    'Garden Room, St Edmund’s College',
  ],
  view: [-635.6, -959.2, -639.9, -954, 3],
  eaves: plate + floor,
  roofRise: 3.83,
  wall: court.brick,
  roof: court.slate,
  mass(k) {
    k.at(origin[0], floor, origin[1], collegeYaw, () => paint(k))
    return true
  },
}
export default model
