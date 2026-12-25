import { terrain, type Kit } from '../kit'
import {
  brickWindow,
  clerestory,
  court,
  course,
  crest,
  curtain,
  eaves,
  facing,
  gableGlass,
  gableRoof,
  pipe,
  plaque,
  sheet,
} from '../regional/stEdmundsCourts'
import { collegeYaw, lamplit, type P3 } from '../regional/stEdmundsShell'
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
/**
 * Entrance bay on the north wall. The porch goes `deep` behind the brick face.
 * The timbers end at `foot`, just below the paving, which falls to the east.
 */
const bay = { u: 16.55, reach: 1.45, gap: 1.15, head: 2.64, foot: -0.1, out: 0.44, deep: 0.9 }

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
const indoors = ['matte:#8d7040', 'matte:#7f6438', 'matte:#977a48']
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

/** Occupied room behind one light, seen low down beside a mullion. Dark glass shows above and beside it. */
const litPane = (k: Kit, x0: number, x1: number, y0: number, y1: number, z: number) =>
  pane(k, x0 + (x1 - x0) * 0.42, x1, y0, y0 + (y1 - y0) * 0.72, z, lamplit)

/** Upright oak boards with dark joints, just in front of z = 0. */
function planks(k: Kit, x: number, w: number, h: number) {
  const n = Math.round(w / 0.17),
    { foot } = bay
  pane(k, x - w / 2, x + w / 2, foot, h, 0.012, timber.joint)
  for (let i = 0; i < n; i++) {
    const a = x + (i / n - 0.5) * w
    pane(k, a + 0.007, a + w / n - 0.007, foot, h, 0.028, lining[(i * 3) % 4])
  }
}

/** Black wall lamp on a bracket, lit at both ends. A white bulkhead light can hang beside it. */
function wallLight(k: Kit, x: number, y: number, side = 0) {
  k.box(x, y, 0.03, 0.06, 0.12, 0.06, court.black)
  k.cyl(x, y, 0.1, 0.055, 0.055, 0.42, court.black, 6)
  k.box(x, y, 0.1, 0.06, 0.43, 0.06, lamp)
  if (side) k.box(x + side, y, 0.05, 0.36, 0.09, 0.09, court.white)
}

/** Rainwater pipe with a swan neck under the rafter feet to the gutter. */
function downpipe(k: Kit, x: number, y0: number) {
  const top = plate - slope * out,
    z = out
  pipe(k, x, y0, 8, 0, false)
  k.rod(x, 8, 0.075, x, 8.33, z, 0.045, court.black, 5)
  k.rod(x, 8.31, z, x, top, z, 0.045, court.black, 5)
}

/** The terrace paving follows the ground on to the door. Its joints keep to the grid of the slabs outside. */
function porchFloor(k: Kit) {
  const { u, reach, out, deep } = bay
  const w = reach + 0.03,
    // Tuck the front edge just under the terrace.
    edge = out + 0.06,
    y = -0.021 - floor
  const [x0, z0] = origin,
    cos = Math.cos(collegeYaw),
    sin = Math.sin(collegeYaw)
  const uv = ([x, , z]: P3): [number, number] => [x0 * cos - z0 * sin + u - x, -(x0 * sin + z0 * cos + v0 - z)]
  const [a, b, c, d]: P3[] = [
    [-w, y, edge],
    [w, y, edge],
    [w, y, -deep],
    [-w, y, -deep],
  ]
  const joint = (x0: number, x1: number, z0: number, z1: number) =>
    k.convexGround(
      [
        [x0, z1],
        [x1, z1],
        [x1, z0],
        [x0, z0],
      ],
      y + 0.005,
      'stone:#8f8370'
    )
  terrain(k, () => {
    for (const face of [
      [a, b, c],
      [a, c, d],
    ])
      k.tri(face[0], face[1], face[2], 'stone:#f4e6cb', face.map(uv))
    for (const at of [15.761, 16.511, 17.261]) joint(u - at - 0.008, u - at + 0.008, -deep, edge)
    for (const at of [0.214, 0.964]) joint(-w, w, v0 - at - 0.008, v0 - at + 0.008)
  })
}

function entrance(k: Kit) {
  const { oak, lead, glass } = court
  const { silver, worn, pale, honey, stain, joint } = timber
  const { reach, gap, head, foot, out, deep } = bay
  const mid = (out - deep) / 2,
    run = out + deep
  const post = (x: number, z: number, w: number, top: number, d: number, finish: string) =>
    k.box(x, (foot + top) / 2, z, w, top - foot, d, finish)
  porchFloor(k)
  for (const s of [-1, 1]) {
    post(s * (reach + gap) * 0.5, out / 2 - 0.02, 0.28, 5.73, out - 0.03, joint)
    post(s * (reach - 0.072), out / 2, 0.144, 5.74, out, silver)
    post(s * (gap + 0.057), out / 2, 0.174, 5.74, out, worn)
    post(s * (reach + 0.07), 0.03, 0.14, 6.28, 0.12, pale)
    k.at(s * gap, 0, mid, (-s * Math.PI) / 2, () => planks(k, 0, run - 0.04, head))
  }
  k.box(0, 6.1, 0.03, reach * 2, 0.36, 0.12, pale)
  k.box(0, 5.9, out / 2 + 0.02, reach * 2 + 0.12, 0.32, out + 0.12, lead)
  k.box(0, 4.6, out - 0.1, gap * 2, 2.1, 0.06, glass)
  // The boarded side wall of the room shows on the right of the large window.
  const n = 7,
    board = (gap + 0.1) / n
  pane(k, -0.1, gap, 3.6, 5.6, out - 0.068, stain, 0.5)
  for (let i = 0; i < n; i++)
    pane(
      k,
      i * board - 0.094,
      (i + 1) * board - 0.106,
      3.6,
      5.1 + ((i + 1) * 0.5) / n,
      out - 0.065,
      indoors[(i * 2) % 3],
      0.5 / n
    )
  k.box(0, 2.95, out / 2, gap * 2, 0.45, out - 0.05, honey)
  k.box(0, 3.35, out / 2, gap * 2, 0.33, out - 0.05, pale)
  k.box(0, 2.67, out - 0.04, gap * 2, 0.1, 0.09, stain)
  for (const y of [3.56, 5.66]) k.box(0, y, out - 0.03, gap * 2 + 0.04, 0.1, 0.09, oak)
  k.box(0, head - 0.02, mid, gap * 2, 0.04, run - 0.06, lining[1])

  // Door with a transom light and one narrow side light. The end behind the
  // left post is out of sight in every photograph.
  k.at(0, 0, -deep, 0, () => {
    planks(k, -0.75, 0.8, head)
    pane(k, -0.35, 1.15, foot, head, 0.03, glass)
    for (const x of [-0.3, 0.8, 1.1]) post(x, 0.06, 0.1, head, 0.1, lining[2])
    for (const [y, h] of [
      [2.15, 0.1],
      [2.56, 0.16],
    ])
      k.box(0.4, y, 0.055, 1.4, h, 0.09, lining[2])
    for (const x of [-0.17, 0.67]) post(x, 0.055, 0.16, 2.1, 0.05, lining[0])
    post(0.25, 0.055, 0.7, 0.34, 0.05, lining[0])
    k.box(0.25, 2.03, 0.055, 0.7, 0.14, 0.05, lining[0])
    k.rod(-0.17, 0.9, 0.13, -0.17, 1.35, 0.13, 0.015, 'metal:#c3c6c8', 5)
    litPane(k, -0.25, 0.75, 2.2, 2.48, 0.036)
  })
  // The narrow brick pier at the corner carries the plaque and lamps.
  plaque(k, -1.88, 1.5, 0, 0.46, 0.56, ['The', 'LUZIO', 'BUILDING'], 0.078)
  wallLight(k, -1.72, 2.42, -0.32)
}

/** White glazed door to the lawn, west of the link, with a lamp towards the corner. */
function sideDoor(k: Kit) {
  const { white } = court
  const low = 0.3,
    head = 2.18
  k.box(0, (low + head) / 2, 0, 1, head - low, 0.08, white)
  k.box(0, (low + head) / 2 - 0.03, 0.03, 0.84, head - low - 0.08, 0.07, white)
  pane(k, -0.27, 0.27, low + 0.42, head - 0.2, 0.069, 'glass:#303a41')
  k.rod(0.34, 1.32, 0.11, 0.34, 1.52, 0.11, 0.014, 'metal:#c3c6c8', 5)
  wallLight(k, 0.85, 2.4)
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
    k.box(s * 1.05 + 0.2, band + 0.06, -0.04, 0.05, 0.05, 0.13, black)
    k.box(s * 1.05 + 0.2, band + 0.1, 0.06, 0.26, 0.17, 0.12, black, 0.45)
    wallLight(k, s * 3, 2.4, -s * 0.45)
  }
  litPane(k, 0.06, quarter - 0.06, 2.47, 3.28, -0.204)
  // Pale green curtains hang in folds inside the tall lights.
  for (const [x, w, upper] of [
    [-1.7, 0.32, 1],
    [-0.87, 0.12, 0],
    [0.44, 0.26, 1],
    [1.55, 0.36, 1],
  ])
    for (const [y0, y1] of [
      [3.62, 6.155],
      [6.245, 7.48],
    ].slice(0, 1 + upper)) {
      curtain(k, x * quarter, y0, w, y1 - y0, -0.206, 'matte:#a3b3a6')
      for (const u of [-0.3, 0.12])
        curtain(k, x * quarter + u * w, y0, w * 0.18, y1 - y0, -0.203, 'matte:#84968a')
    }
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

  // Main roof, gabled at both ends. Each part stops at a valley of the hipped
  // south wing, so that no eaves run on under the wing.
  const m = (wing[0] + wing[1]) / 2,
    r = (wing[1] - wing[0]) / 2,
    ridge = plate + slope * r - 0.08,
    edge = plate - slope * out
  const cut = (back: number) => ({ plate: edge, slope: (ridge - edge) / (r + out), back: back - out })
  const under = (y: number) => y - 0.13
  facing(k, 'E', u1, axis, () => {
    gableRoof(k, { half, plate, slope, verge: 1, out, behind: cut(u1 - wing[1]) })
    glazedEnd(k)
    for (const i of [0, 4])
      litPane(k, lights[i] + 0.045, lights[i + 1] - 0.045, clear + 0.1, plate - 0.31, -0.114)
  })
  facing(k, 'W', u0, axis, () => {
    gableRoof(k, { half, plate, slope, verge: 1, out, behind: cut(wing[0] - u0) })
    // The north slope runs on between the two parts.
    const a = u0 - wing[0] + out,
      b = u0 - wing[1] - out,
      foot = -half - out
    sheet(
      k,
      [
        [foot, edge, a],
        [foot, edge, b],
        [foot + (ridge - edge) / slope, ridge, u0 - m],
      ],
      [0, 1, 0],
      [0, 0, 1],
      slate
    )
    sheet(
      k,
      [
        [foot, under(edge), a],
        [foot, under(edge), b],
        [0.1 - half, under(plate + slope * 0.1), b],
        [0.1 - half, under(plate + slope * 0.1), a],
      ],
      [0, -1, 0],
      [1, 0, 0],
      white
    )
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
    for (const i of [2, 8, 15]) {
      const x = (i - n / 2) * light
      litPane(k, x + 0.045, x + light - 0.045, clear + 0.09, head - 0.12, -0.114)
    }
  })
  facing(k, 'N', bay.u, v0, () => entrance(k))
  facing(k, 'E', u1, v0, () => wallLight(k, -0.9, 2.42, 0.5))
  facing(k, 'N', 11.3, v0, () => oriel(k))
  facing(k, 'N', 2.12, v0, () => sideDoor(k))

  // The valleys of the south wing climb the main slope.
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
    // The soffit is mitred at the valley and at the hip.
    sheet(
      k,
      [
        [x, under(edge), v1 + out],
        [x, edge - 0.09, wing[2] + out],
        [x1, plate - 0.09, wing[2] - 0.05],
        [x1, under(plate), v1],
      ],
      [0, -1, 0],
      [0, 0, 1],
      white
    )
    // The library soffit meets that mitre in the inner corner.
    sheet(
      k,
      [
        [x, under(edge), v1 + out],
        [x, under(plate + slope * 0.1), v1 - 0.1],
        [x1 - s * 0.1, under(plate + slope * 0.1), v1 - 0.1],
        [x1, under(plate), v1],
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
  // The side gutters run from the library gutter to the hip corner.
  const long = wing[2] - v1
  for (const [side, u, s] of [
    ['W', wing[0], 1],
    ['E', wing[1], -1],
  ] as const)
    facing(k, side, u, v1 + long / 2, () => {
      clerestory(k, long, clear, head)
      k.at(s * out, 0, 0, 0, () => eaves(k, long, plate, slope, out, s > 0 ? [0, out] : [out, 0]))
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
  // Short lengths of the library wall either side of the wing. Their gutters
  // stop at the wing eaves.
  for (const [a, b, s] of [
    [u0, wing[0], -1],
    [wing[1], u1, 1],
  ])
    facing(k, 'S', (a + b) / 2, v1, () => {
      clerestory(k, b - a, clear, head)
      k.at((s * out) / 2, 0, 0, 0, () => eaves(k, b - a - out, plate, slope, out))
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
