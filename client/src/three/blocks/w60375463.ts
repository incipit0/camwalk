import type { Kit } from '../kit'
import {
  boards,
  brickWindow,
  clerestory,
  court,
  course,
  crest,
  doors,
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
const lights = [-3.3, -2.05, -0.7, 0.7, 2.05, 3.3]

function entrance(k: Kit) {
  const { oak, lead, glass, white } = court
  const out = 0.44,
    reach = 1.45
  const grey = 'matte:#857868',
    honey = 'matte:#977650'
  for (const s of [-1, 1]) {
    k.box(s * (reach - 0.15), 2.87, out / 2, 0.3, 5.75, out, grey)
    k.box(s * (reach - 0.31), 2.87, out / 2 - 0.03, 0.03, 5.75, out, honey)
  }
  k.box(0, 5.9, out / 2 + 0.02, reach * 2 + 0.12, 0.32, out + 0.12, lead)
  k.box(0, 4.6, out - 0.1, 2.3, 2.1, 0.06, glass)
  k.box(0, 3.1, out / 2, 2.3, 0.9, out - 0.04, honey)
  for (const y of [2.68, 3.56, 5.66]) k.box(0, y, out - 0.03, 2.34, 0.1, 0.09, oak)
  // Timber entrance door, left of the boarded lining.
  boards(k, 0.55, 0, 2.64, 1.2, 0.07, 'warm')
  k.box(-0.6, 1.32, 0.03, 1.1, 2.64, 0.08, honey)
  k.box(-0.6, 1.28, 0.07, 0.62, 1.86, 0.04, glass)
  for (const x of [-0.98, -0.22]) k.box(x, 1.15, 0.09, 0.14, 2.3, 0.05, oak)
  k.box(-0.6, 2.28, 0.09, 1.1, 0.09, 0.06, oak)
  k.rod(-0.32, 0.9, 0.16, -0.32, 1.35, 0.16, 0.015, 'metal:#c3c6c8', 5)
  // The narrow brick pier at the corner carries the plaque and lamps.
  plaque(k, -1.88, 1.5, 0, 0.46, 0.56, ['The', 'LUZIO', 'BUILDING'], 0.078)
  k.cyl(-1.62, 2.3, 0.1, 0.055, 0.055, 0.42, court.black, 10)
  k.box(-2, 2.42, 0.05, 0.36, 0.09, 0.09, white)
}

function oriel(k: Kit) {
  const { lead, glass } = court
  const wood = 'matte:#8b7358'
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
}

function paint(k: Kit) {
  const { brick, stone, white, glass, slate } = court
  const low = k.scope === 'building' ? -0.3 : -0.75
  const inner = 0.5
  const wall = (a: number, b: number, p: number, q: number) => {
    const u = (a + b) / 2,
      v = (p + q) / 2,
      w = b - a,
      d = q - p
    k.box(u, (low + clear - 0.25) / 2, v, w, clear - 0.25 - low, d, brick)
    course(k, u, clear, v, w, d)
    k.box(u, 4.55, v, w + 0.14, 0.09, d + 0.14, court.sill)
    k.box(u, 4.45, v, w + 0.07, 0.11, d + 0.07, court.soldier)
    k.box(u, 3.47, v, w + 0.03, 0.34, d + 0.03, stone)
  }
  wall(inner, u1, v0, v1)
  const strip = 4.2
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
    // Four tall lights drop from the gable to white doors on the lawn.
    const foot = 0.2
    k.box(0, (foot + clear) / 2, -0.24, strip, clear - foot, 0.06, glass)
    for (let i = 0; i <= 4; i++)
      k.box((i / 4 - 0.5) * (strip - 0.12), (foot + clear) / 2, -0.17, 0.12, clear - foot, 0.13, white)
    for (const [y, h] of [
      [2.42, 0.1],
      [3.45, 0.34],
      [5.05, 0.08],
      [6.45, 0.08],
    ])
      k.box(0, y, -0.16, strip, h, 0.12, white)
    k.at(0, 0, -0.19, 0, () => doors(k, 2.1, 2.2, foot))
    k.box(0, foot - 0.2, -0.1, strip, 0.4, 0.5, stone)
  })
  facing(k, 'N', c, v0, () => {
    clerestory(k, u1 - u0, clear, head)
    eaves(k, u1 - u0, plate, slope, out)
    for (const u of [6.6, 13.1]) pipe(k, c - u, 3.8, plate - 0.75, 0, false)
  })
  facing(k, 'N', 16.55, v0, () => entrance(k))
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
    for (const s of [-1, 1]) pipe(k, s * 4.1, low, plate - 0.75, 0, false)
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
  aliases: ['Luzio Library'],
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
