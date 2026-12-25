import type { Kit } from '../kit'
import { collegeYaw } from '../regional/stEdmundsShell'
import {
  centreBay,
  court,
  depth,
  doors,
  eaves,
  facing,
  gableBay,
  light,
  linkWall,
  longRoof,
  pipe,
  railing,
  sill,
  slot,
  soffit,
  stack,
  stairGlass,
  storey,
} from '../regional/stEdmundsCourts'
import type { BuildingDetail } from './types'

// Richard Laws Building, St Edmund's College. Bland, Brown and Cole, 2000–2001.
// Four storeys of brick with paired gables on both long sides, a stair behind
// glass on the field front and an entrance under the middle bay on the lawn.
// Ridge, eaves, stacks and gable centres follow the 1 m survey. Storey heights
// and joinery are scaled from photographs of 2002–2024. The north end has not
// been photographed. See tools/buildings/sites/w60375457.json.
const origin = [-626.6, -1049.9] as const
const floor = -0.25
const east = 19,
  west = 3.35,
  north = 0.85,
  south = 35.4
// The tall body behind the bays.
const [w, e] = [west + depth, east - depth]
const plate = 9.85,
  slope = 0.82
const bays = [5, 12.4, 24.8, 32.2]
const half = 2.72

// Kitchens at each end look out through a deep slot in blank brick.
function slotEnd(k: Kit, low: number, from: number, to: number, deep: number, foot: number) {
  const { white, brick, glass, black } = court
  const x = (from + to) / 2,
    wide = to - from
  k.box(x + 0.35, (foot + plate - 0.3) / 2, -deep + 0.03, wide - 0.7, plate - 0.3 - foot, 0.08, glass)
  for (const s of [-1, 1])
    k.box(
      x + 0.35 + s * (wide / 2 - 0.41),
      (foot + plate - 0.3) / 2,
      -deep + 0.08,
      0.13,
      plate - 0.3 - foot,
      0.12,
      white
    )
  for (let level = 0; level < 4; level++) {
    const y = level * storey
    if (y < foot - 0.1) continue
    const head = Math.min(plate - 0.35, y + 2.2)
    k.box(x + 0.35, y - 0.12, -deep + 0.09, wide - 0.7, 0.3, 0.12, white)
    k.box(x + 0.35, head, -deep + 0.09, wide - 0.7, 0.1, 0.12, white)
    k.box(x + 0.12, (y + head) / 2, -deep + 0.09, 0.1, head - y, 0.11, white)
    k.box(x - 0.24, y + 0.95, -deep + 0.09, 0.62, 0.07, 0.1, white)
    if (level) k.at(x + 0.35, 0, 0, 0, () => railing(k, wide - 0.72, y + 0.05, -deep + 0.3, 1.02, 0.15))
  }
  k.box(from + 0.35, (low + plate) / 2 - 0.1, -deep / 2 - 0.1, 0.7, plate - low - 0.2, deep - 0.4, brick)
  for (const s of [-1, 1]) pipe(k, x + s * (wide / 2 + 0.16), low, plate - 0.35, 0, false)
  k.cyl(from - 1.05, 2.05, 0.05, 0.17, 0.17, 0.09, 'matte:#d9d8cf', 16, Math.PI / 2)
  k.box(x, 0.03, -deep / 2, wide, 0.06, deep, 'stone:#bdb6a8')
  k.box(x, plate - 0.26, -deep / 2, wide, 0.08, deep, white)
  k.box(from - 0.35, 3.4, 0.03, 0.1, 0.16, 0.06, black)
}

// The recess nearly fills the middle bay. Brick lines it, and two oak posts
// stand free just behind the front.
function entrance(k: Kit) {
  const { brick, stone, oak } = court
  const head = sill(0) + light,
    gap = 4.1,
    wide = 4.4,
    back = -1.5
  for (const s of [-1, 1]) {
    k.box(s * (gap + wide) * 0.25, (head - 1.2) / 2, back / 2, (wide - gap) / 2, head + 1.2, -back, brick)
    k.box(s * 1.4, head / 2, -0.42, 0.24, head, 0.24, oak)
  }
  k.box(0, -0.6, back / 2 + 0.02, gap, 1.2, -back - 0.04, stone)
  k.at(0, 0, back, 0, () => {
    k.box(0, head / 2, -0.1, gap, head, 0.1, brick)
    doors(k, 2.5, head - 0.03)
  })
  soffit(k, 0, head - 0.04, back / 2, gap, -back)
  // The lintel is deeper than the band and takes in the hopper blocks.
  k.box(0, head + 0.225, -0.02, 5.4, 0.45, 0.13, stone)
}

function paint(k: Kit) {
  const low = k.scope === 'building' ? -0.3 : -1.15
  const { brick, stone, sill: worn } = court
  const c = (w + e) / 2
  const [a, b] = [9.9, 12.45]
  const deep = 1.5
  const tall = (u0: number, u1: number, v0: number, v1: number) =>
    k.box((u0 + u1) / 2, (low + plate) / 2, (v0 + v1) / 2, u1 - u0, plate - low, v1 - v0, brick)
  tall(w, e, north + deep, south - deep)
  for (const v of [north, south - deep]) {
    tall(w, a, v, v + deep)
    tall(b, e, v, v + deep)
  }
  const { ridge } = longRoof(k, [w, e, north, south], plate, slope)
  for (const v of [12.6, 24.3]) stack(k, c, ridge, v)

  for (const side of ['E', 'W'] as const) {
    const face = side === 'E' ? east : west
    const wall = side === 'E' ? e : w
    bays.forEach((v, i) => {
      // The end bays return further, to the blank brick of each end wall.
      const outer = i === 0 || i === 3
      const right = (side === 'E') === i < 2
      const clear: [number, number] = outer ? (right ? [0.9, depth] : [depth, 0.9]) : [0.9, 0.9]
      facing(k, side, face, v, () =>
        gableBay(k, {
          half,
          low,
          plate: plate + 0.1,
          ridge: 12.62,
          behind: { plate, slope, back: depth },
          panel: 'brick',
          clear,
          flush: outer ? [right, !right] : [true, true],
          plain: side === 'W',
          seed: i + (side === 'E' ? 0 : 2),
        })
      )
    })
    for (const v of [8.7, 28.5]) {
      facing(k, side, face, v, () =>
        linkWall(k, { half: 0.98, low, plate, flush: true, slots: [-0.56, 0.56], drain: 0, top: 'sheltered' })
      )
      facing(k, side, wall, v, () => eaves(k, 1.96, plate, slope))
    }
    for (const [v, s] of [
      [1.3, 1],
      [35.2, -1],
    ] as const)
      facing(k, side, wall, v + s * 0.05, () =>
        eaves(k, 1.5, plate, slope, undefined, (side === 'E') === s > 0 ? [0, 0.5] : [0.5, 0])
      )
    facing(k, side, wall, 18.6, () => eaves(k, 6.96, plate, slope))
  }
  for (const v of [15.76, 21.44])
    facing(k, 'E', east, v, () =>
      linkWall(k, {
        half: 0.64,
        low,
        plate,
        flush: true,
        slots: [v < 18 ? 0.2 : -0.2],
        drain: v < 18 ? -0.36 : 0.36,
        top: 'sheltered',
      })
    )
  for (const v of [15.985, 21.215])
    facing(k, 'W', west, v, () =>
      linkWall(k, {
        half: 0.865,
        low,
        plate,
        flush: true,
        slots: [v < 18 ? -0.4 : 0.4],
        drain: v < 18 ? 0.2 : -0.2,
        top: 'brick',
      })
    )
  facing(k, 'E', east, 18.6, () => {
    centreBay(k, { half: 2.2, out: 0, plate, middle: 'glass' })
    entrance(k)
  })

  // Field front: the stair rises behind three lights of glass. Its doors open
  // at the half landing, above the coping of a flat-roofed store.
  const landing = 1.37
  facing(k, 'W', w, 18.6, () => stairGlass(k, 3.5, -0.2, plate - 0.32, landing))
  k.box((west + w) / 2, (low + landing) / 2, 18.6, depth, landing - low, 3.52, worn)
  // It stops short of the south pipe, which runs clear to the ground.
  const [front, a0, a1] = [0.02, 15.85, 20.75]
  const height = 1.95,
    mid = (a0 + a1) / 2
  k.box((front + west) / 2, (low + height) / 2, mid, west - front, height - low, a1 - a0, brick)
  k.box((front + west) / 2, height + 0.05, mid, west - front + 0.1, 0.12, a1 - a0 + 0.1, worn)
  // Four panels of square trellis on the brick.
  facing(k, 'W', front, mid, () => {
    const lath = 'matte:#b5a596'
    for (let i = 0; i <= 16; i++)
      k.box((i / 16 - 0.5) * 3.1, 0.85, 0.035, i % 4 ? 0.03 : 0.07, 1.8, i % 4 ? 0.03 : 0.05, lath)
    for (let i = 0; i <= 9; i++)
      k.box(0, 0.85 + (i / 9 - 0.5) * 1.8, 0.03, 3.1, i % 9 ? 0.03 : 0.07, 0.03, lath)
  })

  facing(k, 'S', 0, south, () => slotEnd(k, low, a, b, deep, 0))
  facing(k, 'S', c, south, () => eaves(k, e - w + 1.1, plate, slope, undefined, [0.55, 0.55]))
  // Estimated: a mirrored slot over the low lobby on the mapped outline.
  facing(k, 'N', 0, north, () => slotEnd(k, low, -b, -a, deep, storey))
  facing(k, 'N', c, north, () => eaves(k, e - w + 1.1, plate, slope, undefined, [0.55, 0.55]))
  facing(k, 'N', (a + b) / 2, 0.02, () => {
    // The ground here is about 0.4 m above the entrance floor.
    k.box(0, (low + 2.85) / 2, -1.1, b - a, 2.85 - low, 2.2, brick)
    k.box(0, 2.9, -1.1, b - a + 0.12, 0.12, 2.3, worn)
    k.box(0, 2.64, 0, b - a + 0.03, 0.26, 0.05, stone)
    k.box(0, 1.46, -0.01, 1.3, 2.1, 0.08, court.white)
    k.box(0, 1.51, 0.02, 1.02, 1.8, 0.06, court.glass)
    k.box(0, 1.46, 0.05, 0.07, 2.02, 0.04, court.white)
  })
  for (const side of ['E', 'W'] as const)
    facing(k, 'N', side === 'E' ? 14.4 : 7.9, north, () => {
      for (const level of [1, 2]) slot(k, 0, sill(level) + 0.08, 0)
    })

  // A low brick wall with a stone coping runs along the lawn and covers the
  // falling plinth at the south-east. The real one passes in front of the porch
  // and opens at its north end. Drawn this close, it has to leave the porch clear.
  const guard = (u0: number, u1: number, v0: number, v1: number) => {
    k.box((u0 + u1) / 2, (low + 0.24) / 2, (v0 + v1) / 2, u1 - u0, 0.24 - low, v1 - v0, brick)
    k.box((u0 + u1) / 2, 0.29, (v0 + v1) / 2, u1 - u0 + 0.08, 0.1, v1 - v0 + 0.08, worn)
  }
  guard(east, east + 0.36, 4.2, 16.1)
  guard(east, east + 0.36, 21, south + 0.36)
  guard(13.2, east, south, south + 0.36)
}

const model: BuildingDetail = {
  id: 'w60375457',
  name: 'Richard Laws Building',
  aliases: [],
  view: [-594, -1021.6, -614.7, -1026.1, 5],
  eaves: plate + floor,
  roofRise: 4.7,
  wall: court.brick,
  roof: court.slate,
  mass(k) {
    k.at(origin[0], floor, origin[1], collegeYaw, () => paint(k))
    return true
  },
}
export default model
