import type { Kit } from '../kit'
import {
  bow,
  boards,
  centreBay,
  court,
  depth,
  doors,
  eaves,
  facing,
  gableBay,
  gableRoof,
  light,
  linkWall,
  longRoof,
  louvredGable,
  pipe,
  plaque,
  sill,
  slot,
  soffit,
  stack,
  stairGlass,
} from '../regional/stEdmundsCourts'
import { collegeYaw } from '../regional/stEdmundsShell'
import type { BuildingDetail } from './types'

// Brian Heap Building, St Edmund's College. Bland, Brown and Cole, 2005–2006.
// A twin of Richard Laws with weathered boarding in its gables, a glazed bow
// at each end and the single-storey Garden Room running on to the Luzio
// Building. The lowest of its five storeys looks into a sunken garden that the
// smoothed walking surface does not contain, so floors are set out from the
// entrance at the footbridge. See tools/buildings/sites/w147318816.json.
const origin = [-639.2, -1007.2] as const
const floor = 0
const east = 17.15,
  west = 1.9
const [w, e] = [west + depth, east - depth]
const north = 5.2,
  south = 43.9
const plate = 10.2,
  slope = 0.84
const middle = 24.65
const bays = [9.95, 18.05, 31.25, 39.35]
const half = 2.75

function entrance(k: Kit) {
  const { brick, black, paving } = court
  const head = sill(0) + light,
    gap = 4.2,
    back = -1.86
  for (const s of [-1, 1]) {
    const pier = 2.75 - gap / 2
    k.box(s * (gap / 2 + pier / 2), (head - 1.2) / 2, -1.5, pier, head + 1.2, 1.2, brick)
    k.box(s * (gap / 2 - 0.05), 1.45, -1.06, 0.1, 0.42, 0.12, black)
  }
  k.box(0, -0.6, -0.32, 4.6, 1.2, 3.1, paving)
  k.at(0, 0, back, 0, () => doors(k, gap, head - 0.02))
  soffit(k, 0, head - 0.02, -1.4, gap, 1)
  plaque(k, -gap / 2 - 0.33, 1.1, -0.9, 0.52, 0.52, ['The', 'Brian', 'Heap', 'Building'], 0.075)
  // Steel entry post beside the bridge head.
  k.box(-1.2, 0.68, 0.7, 0.2, 1.36, 0.13, 'metal:#a7abae')
  k.box(-1.2, 1.12, 0.77, 0.11, 0.24, 0.015, 'metal:#5b6063')
}

// The narrower ends have a louvred gable over a tall glazed bow.
function end(k: Kit, wide: number, top: number, back: number, shift: number, foot: number) {
  k.at(shift, 0, -0.35, 0, () => bow(k, 2.2, foot, 9.35))
  louvredGable(k, wide, top, slope)
  gableRoof(k, { half: wide, plate: top, slope, verge: 0.8, out: 0.5, behind: { plate, slope, back } })
}

function gardenRoom(k: Kit) {
  const { brick, stone, sill: worn, lead } = court
  const [u0, u1, v0, v1] = [4.2, 13.7, 46.5, 50.79]
  const head = 2.35,
    roof = 3.3,
    top = 3.65
  const u = (u0 + u1) / 2,
    v = (v0 + v1) / 2
  k.box(u, (head + roof) / 2, v, u1 - u0, roof - head, v1 - v0, brick)
  k.box(u, roof + 0.02, v, u1 - u0 - 0.4, 0.04, v1 - v0, lead)
  for (const x of [u0 + 0.16, u1 - 0.16]) {
    k.box(x, (roof + top) / 2 - 0.03, v, 0.32, top - roof - 0.06, v1 - v0, brick)
    k.box(x, top - 0.01, v, 0.46, 0.1, v1 - v0, worn)
  }
  k.box(u, head + 0.16, v, u1 - u0 + 0.03, 0.33, v1 - v0 - 0.02, stone)
  soffit(k, u, head, v, u1 - u0, v1 - v0 - 0.04)
  // Dark sliding doors and warm boarding face the court, and again the field.
  for (const side of ['E', 'W'] as const) {
    const face = side === 'E' ? u1 : u0,
      foot = side === 'E' ? -0.92 : -0.42
    facing(k, side, face, v, () => {
      const s = side === 'E' ? 1 : -1
      const wood = 1.85,
        w = v1 - v0
      const x = s * (w / 2 - wood / 2)
      k.box(x, (head + foot) / 2 - 0.2, -0.75, wood, head - foot + 0.4, 1.3, brick)
      boards(k, x, foot, head, wood, -0.06, side === 'E' ? 'warm' : 'weathered')
      const glass = w - wood
      const g = -s * (w / 2 - glass / 2)
      k.box(g, (head + foot) / 2, -0.9, glass, head - foot, 0.06, 'glass:#2c363c')
      k.box(g, foot - 0.3, -0.5, glass, 0.6, 1, court.paving)
      for (const y of [foot + 0.04, foot + 2.2, head - 0.05])
        k.box(g, y, -0.84, glass, 0.09, 0.1, 'matte:#30353a')
      for (let i = 0; i <= 3; i++)
        k.box(
          g + (i / 3 - 0.5) * (glass - 0.06),
          (head + foot) / 2,
          -0.84,
          0.06,
          head - foot,
          0.09,
          'matte:#30353a'
        )
    })
  }
}

function paint(k: Kit) {
  const low = k.scope === 'building' ? -0.3 : -1.3
  const { brick, sill: worn, white } = court
  const c = (w + e) / 2
  const tall = (u0: number, u1: number, v0: number, v1: number, top: number) =>
    k.box((u0 + u1) / 2, (low + top) / 2, (v0 + v1) / 2, u1 - u0, top - low, v1 - v0, brick)
  tall(w, e, north, south, plate)
  const { ridge } = longRoof(k, [w, e, north, south], plate, slope)
  for (const v of [18.2, 31]) stack(k, c, ridge, v)

  for (const side of ['E', 'W'] as const) {
    const face = side === 'E' ? east : west
    const wall = side === 'E' ? e : w
    const plain = side === 'W'
    bays.forEach((v, i) =>
      facing(k, side, face, v, () =>
        gableBay(k, {
          half,
          low,
          plate,
          ridge: 12.8,
          behind: { plate, slope, back: depth },
          panel: 'boards',
          clear: [0.9, 0.9],
          plain,
          seed: i + (plain ? 1 : 0),
        })
      )
    )
    for (const v of [14, 35.3]) {
      facing(k, side, face, v, () =>
        linkWall(k, { half: 1.3, low, plate, flush: true, slots: [-0.72, 0.72], drain: 0, top: 'weathered' })
      )
      facing(k, side, wall, v, () => eaves(k, 2.6, plate, slope))
    }
    facing(k, side, wall, middle, () => eaves(k, 7.7, plate, slope))
    // The last short wall at each end drops to a lower ledge.
    const back = plain ? 1.15 : 1.35
    facing(k, side, face, 6.2, () =>
      linkWall(k, {
        half: 1,
        low,
        plate,
        flush: false,
        slots: [],
        back,
        drain: plain ? -0.6 : 0.6,
        top: 'weathered',
      })
    )
    facing(k, side, face, 43, () =>
      linkWall(k, {
        half: 0.9,
        low,
        plate,
        flush: false,
        slots: [],
        back: plain ? 1.15 : 0.9,
        drain: plain ? 0.5 : -0.5,
        top: 'weathered',
      })
    )
    facing(k, side, wall, 5.9, () => eaves(k, 2.5, plate, slope, undefined, plain ? [0.55, 0] : [0, 0.55]))
    facing(k, side, wall, 43.3, () => eaves(k, 2.3, plate, slope, undefined, plain ? [0, 0.55] : [0.55, 0]))
  }
  for (const s of [-1, 1]) {
    facing(k, 'E', east, middle - s * 3.3, () =>
      linkWall(k, {
        half: 0.55,
        low,
        plate,
        flush: false,
        slots: [s * 0.16],
        drain: -s * 0.36,
        top: 'weathered',
      })
    )
    facing(k, 'W', west, middle + s * 3.4, () =>
      linkWall(k, {
        half: 0.45,
        low,
        plate,
        flush: false,
        slots: [s * 0.12],
        drain: -s * 0.3,
        top: 'weathered',
      })
    )
  }
  facing(k, 'E', east, middle, () => {
    centreBay(k, { half: 2.75, out: 1.22, plate, middle: 'weathered' })
    entrance(k)
  })
  facing(k, 'W', w, middle, () => stairGlass(k, 3.5, -0.42, plate - 0.32, false))

  for (const [side, u, v, wide] of [
    ['N', 14.77, north, 1.76],
    ['N', 4.35, north, 1.9],
    ['S', 14.67, south, 1.96],
    ['S', 3.8, south, 0.8],
  ] as const)
    facing(k, side, u, v, () =>
      eaves(k, wide, plate, slope, undefined, (side === 'S') === u > c ? [0, 0.55] : [0.55, 0])
    )

  // North end, with a fire door on the ledge wall and slots up the stair.
  tall(5.3, 13.9, 1.85, north + 0.1, 10)
  tall(13.8, 15.8, 4.3, north + 0.1, sill(3) - 0.2)
  k.box(14.85, sill(3) - 0.14, 4.75, 2, 0.12, 1, worn)
  facing(k, 'E', 15.8, 5.6, () => {
    k.box(0, 1.55, 0.02, 1.02, 2.14, 0.07, white)
    k.box(0, 1.53, 0.05, 0.86, 2, 0.04, 'matte:#dcdad2')
  })
  facing(k, 'N', 9.6, 1.85, () => {
    end(k, 4.3, 10, north - 1.85, 0.2, 0.55)
    for (const s of [-1, 1]) pipe(k, s * 3.6, 0.3, 9.5, 0, false)
  })
  for (const [side, u] of [
    ['E', 13.9],
    ['W', 5.3],
  ] as const) {
    facing(k, side, u, 3.1, () => {
      for (const level of [1, 2, 3]) slot(k, 0, sill(level) + 0.08, 0)
    })
    facing(k, side, u, 3.2, () => eaves(k, 2.7, 10, slope, 0.5))
  }

  // South end, standing over the Garden Room.
  tall(4.2, 13.7, south - 0.1, 46.6, 9.6)
  facing(k, 'S', 8.95, 46.6, () => end(k, 4.75, 9.6, 46.6 - south, 0.35, 3.3))
  for (const [side, u] of [
    ['E', 13.7],
    ['W', 4.2],
  ] as const) {
    facing(k, side, u, 45.2, () => {
      for (const level of [0, 1, 2]) slot(k, 0.2, sill(level) + 0.3, 0)
      pipe(k, side === 'E' ? 1.05 : -1.05, low, 9, 0, false)
    })
    facing(k, side, u, 45.4, () => eaves(k, 2.3, 9.6, slope, 0.5))
  }
  k.at(0, -0.05, 0, 0, () => gardenRoom(k))
}

const model: BuildingDetail = {
  id: 'w147318816',
  name: 'Brian Heap Building',
  aliases: [],
  view: [-612.5, -971.4, -629.8, -977.9, 4.5],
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
