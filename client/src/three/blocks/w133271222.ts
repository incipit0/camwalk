import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { coat, panel, sheet, shaded } from '../regional/homeFinish'
import { casement, type Hole } from '../regional/homeFronts'
import { northFence, oldGarages } from '../regional/vineryPlan'
import { boarding, fence, hole, onSite, tiled, wall, type Site } from '../regional/vineryWalls'
import type { BuildingDetail } from './types'

// 188 to 196 Vinery Road, five flat-roofed homes at the Coldham’s Lane end.
// Brick boxes come forward and boarded links stand back between them, over
// open carports. Hugh Venables photographed the row from both ends:
// https://www.geograph.org.uk/photo/6744169 (24 June 2012, from the north)
// https://www.geograph.org.uk/photo/7818870 (20 December 2017, from the south)
// The 2022 survey gives one level roof at 5.3 m and the place and depth of
// each set-back. The openings were scaled from the two views. The date of
// the row was not found and the back is an estimate.
const brick = coat('brick:#a96f55'),
  infill = coat('brick:#946a55')
const board = '#5b5448',
  white = '#eeede8',
  trim = '#52534d',
  concrete = '#c9c4b8',
  felt = '#58595a'
const high = 5.35
/** Under the first floor of the links. */
const soffit = 2.27
/** Boarded slots in the brick: the middle of the home and the stair. */
const slot = 0.9,
  slit = 0.45
const windows = { sill: 3.64, head: 4.63, stairSill: 2.8, stairHead: 4.6 }

// A home from its left corner: stair slit, blank brick, boarded slot over the
// door and a small window at the end. The north home is the other way round.
type Home = { from: number; to: number; flip?: boolean; back?: number; dark?: boolean }
const homes: Home[] = [
  { from: 0, to: 5.6, flip: true },
  { from: 10.6, to: 16.4 },
  { from: 18.5, to: 24.3 },
  { from: 26.5, to: 32.3 },
  // Behind the later room on its left, with a tiled lean-to across the front.
  { from: 35.9, to: 40.41, back: 0.6, dark: true },
]
// The wide link shows its windows and part of the ground floor in 2012. The
// two narrow ones cannot be seen in either view and follow it.
const links = [
  { from: 5.6, to: 10.6, back: 1.5 },
  { from: 16.4, to: 18.5, back: 1.6 },
  { from: 24.3, to: 26.5, back: 1.6 },
]
const room = { from: 32.3, to: 35.9, out: 0.08 }

function doorway(k: Kit, x: number, floor: number, z: number, top: number, dark = false) {
  const w = slot,
    h = top - floor
  const paint = dark ? '#3b3836' : white
  k.box(x, floor + h / 2, z + 0.03, w, h, 0.05, white)
  k.box(x, floor + h / 2 + 0.01, z + 0.062, w - 0.13, h - 0.09, 0.03, paint)
  if (dark) {
    for (const y of [0.55, 1.5])
      for (const s of [-1, 1]) k.box(x + s * 0.18, floor + y, z + 0.08, 0.25, 0.72, 0.012, '#4a4744')
  } else
    for (const s of [-1, 1]) {
      k.box(x + s * 0.14, floor + 1.42, z + 0.08, 0.15, 1.02, 0.012, '#d9d8d2')
      k.box(x + s * 0.14, floor + 1.42, z + 0.083, 0.115, 0.98, 0.012, 'glass:#3a434b')
    }
  k.box(x, floor + 0.86, z + 0.085, 0.27, 0.05, 0.02, 'metal:#c7a659')
  k.box(x + (dark ? -0.32 : 0.32), floor + 1.04, z + 0.095, 0.03, 0.19, 0.045, 'metal:#c9c7c0')
  k.box(x, floor - 0.05, z + 0.16, w + 0.1, 0.12, 0.42, concrete)
}

/** Brick front of one home with its slots, windows and door. */
function front(k: Kit, s: Site, home: Home, seed: number) {
  const z = -(home.back ?? 0)
  const w = home.to - home.from
  const at = (x: number) => (home.flip ? w - x : x)
  const stair = at(home.back ? 0.32 : 0.63),
    middle = at(w - (home.back ? 1.41 : 1.75)),
    small = at(w - 0.66)
  const floor = s.ground(home.from + middle, 0.3)
  const holes = [
    hole('window', stair, slit, windows.stairSill, high, 0.08),
    hole('door', middle, slot, floor, high, 0.08),
  ]
  // Hidden by the lean-to on the south home.
  if (home.back) holes.push(hole('window', stair + 0.05, 0.42, 0.95, 2.2))
  else holes.push(hole('window', small, 0.42, 1.5, 2.26))
  wall(k, s, [home.from, z], [home.to, z], { top: high, holes, paint: brick }, () => {
    const { sill, head, stairSill, stairHead } = windows
    const left = (x: number, wide: number): Vec2 => [x - wide / 2 + 0.005, x + wide / 2 - 0.005]
    boarding(k, ...left(stair, slit), stairHead, high, -0.075, board)
    casement(k, stair, stairSill, slit, stairHead - stairSill, -0.08, 0, 'plain', white, seed)
    k.box(stair, (stairSill + stairHead) / 2, -0.03, slit - 0.08, 0.06, 0.07, white)
    k.box(stair, stairSill - 0.025, 0, slit + 0.06, 0.05, 0.2, white)
    const lintel = home.back ? 2.62 : 2.42
    boarding(k, ...left(middle, slot), lintel - 0.02, sill, -0.075, board)
    boarding(k, ...left(middle, slot), head, high, -0.075, board)
    casement(k, middle, sill, slot, head - sill, -0.08, 1, seed % 2 ? 'plain' : 'top', white, seed + 1)
    k.box(middle, sill - 0.025, 0, slot + 0.05, 0.05, 0.2, white)
    doorway(k, middle, floor, -0.08, home.back ? 2.3 : 2.25, home.dark)
    if (home.back) {
      k.box(middle, 2.46, -0.04, slot, 0.34, 0.06, board)
      casement(k, stair + 0.05, 0.95, 0.42, 1.25, -0.09, 1, 'plain', white, seed)
      return
    }
    // Thin concrete canopy on the brickwork over the door.
    k.box(middle, 2.335, 0.31, slot + 0.32, 0.15, 0.72, concrete)
    k.box(middle, 2.415, 0.31, slot + 0.3, 0.02, 0.7, '#8b8981')
    casement(k, small, 1.5, 0.42, 0.76, -0.09, 1, 'top', white, seed + 2)
    k.box(small, 1.475, 0, 0.48, 0.05, 0.2, white)
  })
}

/** Boarded first floor between two homes over an open bay. */
function link(k: Kit, s: Site, { from, to, back }: (typeof links)[number], seed: number) {
  const w = to - from,
    wide = w > 3
  const rear = -back - 1.35
  k.at(from, 0, -back, 0, () => {
    boarding(k, 0, w, 4.65, high, 0, board)
    boarding(k, 0, w, soffit, 3.72, 0, board)
    // The boarding is jointed at the party line, under the brick between the windows.
    if (wide) k.box(2.68, (soffit + 3.72) / 2, 0.02, 0.05, 3.72 - soffit, 0.02, '#2b2c2a')
    const bays: [number, number, number][] = wide
      ? [
          [1.8, 2.36, 1],
          [3, 4.96, 2],
        ]
      : [[0.35, w - 0.35, 2]]
    let x = 0
    for (const [a, b] of [...bays, [w, w]]) {
      if (a - x > 0.02) panel(k, x, a, 3.72, 4.65, 0, brick, from)
      x = b
    }
    for (const [i, [a, b, lights]] of bays.entries()) {
      casement(k, (a + b) / 2, 3.72, b - a, 0.93, -0.05, lights, i ? 'plain' : 'mixed', white, seed + i)
      k.box((a + b) / 2, 3.705, 0.03, b - a + 0.04, 0.045, 0.16, white)
    }
    k.box(w / 2, soffit - 0.02, -0.68, w, 0.05, 1.4, '#b9b6ac')
  })
  // The bay stays open on the north side of the wide link. The other half has a
  // window and a side door, just behind the boards.
  const near = -back - 0.35,
    split = from + 1.9
  const infront = (x: number) => s.ground(x, -back)
  if (wide) {
    const holes = [hole('window', 1.22, 0.66, 1.05, 2.05), hole('door', 2.64, 0.78, infront(from + 4.5), 2.12)]
    wall(k, s, [split, near], [to, near], { top: soffit, holes, paint: brick }, () => {
      const [win, door] = holes
      casement(k, win.x, win.low, win.w, win.top - win.low, -0.09, 1, 'plain', white, seed)
      k.box(win.x, win.low - 0.025, 0, win.w + 0.06, 0.05, 0.2, white)
      sideDoor(k, door)
    })
    wall(k, s, [split, rear], [split, near], { top: soffit, paint: shaded(brick, 0.8) })
    wall(k, s, [from, rear], [split, rear], { top: soffit, paint: shaded(brick, 0.7) })
  } else {
    const door = hole('door', w / 2, 0.82, infront((from + to) / 2), 2.12)
    wall(k, s, [from, rear], [to, rear], { top: soffit, holes: [door], paint: shaded(brick, 0.78) }, () =>
      sideDoor(k, door)
    )
  }
  if (k.scope !== 'building')
    terrain(k, () =>
      k.convexGround(
        [
          [from, rear],
          [from, 0.02],
          [to, 0.02],
          [to, rear],
        ],
        0.015,
        'pavement:#b9b4aa'
      )
    )
}
function sideDoor(k: Kit, { x, w, low, top }: Hole) {
  k.box(x, (low + top) / 2, -0.06, w, top - low, 0.05, white)
  k.box(x, low + 1.52, -0.034, w - 0.28, 0.86, 0.02, 'glass:#39424a')
  k.box(x + w / 2 - 0.09, low + 1, -0.02, 0.03, 0.16, 0.04, 'metal:#c9c7c0')
}

function back(k: Kit, s: Site) {
  // Seen from the gardens, right to left along the front.
  const holes: Hole[] = [],
    panels: Vec2[] = []
  for (const { from, to } of homes) {
    const c = s.w - (from + to) / 2
    holes.push(hole('window', c + 0.5, 2.1, 0.15, 2.2), hole('window', c + 0.4, 1.7, 3.5, 4.63))
    holes.push(hole('window', c - 1.55, 0.6, 3.64, 4.63))
  }
  for (const { from, to } of [...links, room]) panels.push([s.w - to + 0.25, s.w - from - 0.25])
  for (const [a, b] of panels) holes.push(hole('window', (a + b) / 2, b - a, 2.3, high, 0.06))
  wall(k, s, [s.w, -s.d], [0, -s.d], { top: high, holes, paint: brick }, () => {
    for (const [i, h] of holes.entries()) {
      if (h.top === high) continue
      const lights = h.w > 2 ? 3 : h.w > 1 ? 2 : 1
      casement(k, h.x, h.low, h.w, h.top - h.low, -0.09, lights, h.low < 1 ? 'plain' : 'mixed', white, i)
      k.box(h.x, h.low - 0.025, 0, h.w + 0.06, 0.05, 0.2, white)
    }
    for (const [i, [a, b]] of panels.entries()) {
      const w = Math.min(2.4, b - a - 0.3)
      boarding(k, a, b, 2.3, 3.64, -0.05, board)
      boarding(k, a, b, 4.63, high, -0.05, board)
      sheet(k, a, b, 3.6, 4.67, -0.058, board)
      casement(k, (a + b) / 2, 3.64, w, 0.99, -0.055, w > 2 ? 3 : 2, 'mixed', white, i + 3)
    }
  })
}

const model: BuildingDetail = {
  id: 'w133271222',
  name: '188–196 Vinery Road',
  view: [2423.6, 142.2, 2426.6, 157, 2.7],
  wall: 'brick:#a96f55',
  roof: 'metal:#66676a',
  eaves: high,
  roofRise: 0,
  mass(k, site) {
    onSite(k, site, 2, (s) => {
      const deep = -s.d
      for (const [i, home] of homes.entries()) front(k, s, home, i * 3 + 2)
      for (const [i, l] of links.entries()) link(k, s, l, i * 2 + 1)
      // Returns between the boxes and the links, down to the carport.
      const returns: [x: number, near: number, far: number, left: boolean][] = [
        [5.6, 0, -2.85, false],
        [10.6, 0, -2.85, true],
        [16.4, 0, -2.95, false],
        [18.5, 0, -2.95, true],
        [24.3, 0, -2.95, false],
        [26.5, 0, -2.95, true],
        [room.from, room.out, 0, true],
        [room.to, room.out, -0.6, false],
      ]
      for (const [x, near, far, left] of returns)
        wall(k, s, left ? [x, far] : [x, near], left ? [x, near] : [x, far], {
          top: high,
          paint: x === room.from || x === room.to ? infill : brick,
        })
      // The room between the two south homes, in a browner brick.
      const rooms = [hole('window', 1.65, 1.1, 1.22, 2.3), hole('window', 1.65, 1.1, 3.55, 4.63)]
      wall(k, s, [room.from, room.out], [room.to, room.out], { top: high, holes: rooms, paint: infill }, () => {
        for (const [i, h] of rooms.entries()) {
          casement(k, h.x, h.low, h.w, h.top - h.low, -0.09, 1, 'plain', white, i + 2)
          k.box(h.x, h.low - 0.025, 0, h.w + 0.08, 0.05, 0.2, white)
        }
      })
      back(k, s)
      // North end: one slot with the stair window over a small one.
      const depth = s.d - 3.2
      const end = [hole('window', depth, slit, 1.15, high, 0.08)]
      wall(k, s, [0, deep], [0, 0], { top: high, holes: end, paint: brick }, () => {
        const [a, b] = [depth - slit / 2 + 0.005, depth + slit / 2 - 0.005]
        boarding(k, a, b, windows.stairHead, high, -0.075, board)
        boarding(k, a, b, 2.17, windows.stairSill, -0.075, board)
        casement(k, depth, windows.stairSill, slit, 1.8, -0.08, 0, 'plain', white, 4)
        casement(k, depth, 1.15, slit, 1.02, -0.08, 0, 'plain', white, 9)
        k.box(depth, windows.stairSill - 0.02, 0.01, slit + 0.05, 0.05, 0.2, white)
      })
      // South end: blank but for a vent.
      wall(k, s, [s.w, -0.6], [s.w, deep], { top: high, paint: brick }, () =>
        k.box(1.75, 4.55, 0.01, 0.16, 0.13, 0.03, '#d8d6cd')
      )
      roof(k, s)
      leanTo(k)
      if (k.scope === 'building') return
      // Timber fence at the garden corner, 2012. Its length is an estimate.
      northFence.slice(1).forEach((q, i) => fence(k, northFence[i], q, 1.75, '#a08c6c'))
      garages(k, s)
      terrain(k, () =>
        // Herringbone brick in front of the south home, 2017.
        k.convexGround(
          [
            [36.2, -0.6],
            [36.2, 2.6],
            [s.w + 0.2, 2.6],
            [s.w + 0.2, -0.6],
          ],
          0.012,
          'brindle:#b79a8a'
        )
      )
    })
    return true
  },
}
export default model

function roof(k: Kit, s: Site) {
  const deep = -s.d
  const bays: [from: number, to: number, front: number][] = []
  for (const { from, to, back = 0 } of homes) bays.push([from, to, -back])
  for (const { from, to, back } of links) bays.push([from, to, -back])
  bays.push([room.from, room.to, room.out])
  for (const [a, b, z] of bays) {
    const y = high - 0.03
    k.tri([a, y, z], [b, y, z], [b, y, deep], felt)
    k.tri([a, y, z], [b, y, deep], [a, y, deep], felt)
    // Metal edge over the brick and the boards.
    k.box((a + b) / 2, high + 0.005, z - 0.03, b - a + 0.05, 0.075, 0.13, trim)
  }
  const side = (x: number, near: number, far: number) =>
    k.box(x, high + 0.005, (near + far) / 2, 0.13, 0.075, near - far + 0.05, trim)
  side(0.03, 0, deep)
  side(s.w - 0.03, -0.6, deep)
  for (const { from, to, back } of links) {
    side(from - 0.03, 0, -back)
    side(to + 0.03, 0, -back)
  }
  side(room.to - 0.03, room.out, -0.6)
  k.box(s.w / 2, high + 0.005, deep + 0.03, s.w + 0.05, 0.075, 0.13, trim)
  // Vent pipes and aerials, seen above both ends.
  for (const x of [1.4, 13.9, 21.6, 29.6, 38.1]) k.cyl(x, high + 0.12, -4.4, 0.06, 0.06, 0.34, '#77787a', 7)
  for (const x of [2.2, 37.4]) {
    k.rod(x, high - 0.05, deep + 0.6, x, high + 1.25, deep + 0.6, 0.017, 'metal:#a5a7a6', 5)
    k.rod(x - 0.1, high + 1.2, deep + 0.6, x + 0.75, high + 1.2, deep + 0.6, 0.011, 'metal:#a5a7a6', 4)
    for (let i = 0; i < 6; i++)
      k.box(x + 0.04 + i * 0.12, high + 1.2, deep + 0.6, 0.008, 0.008, 0.34 - i * 0.02, 'metal:#a5a7a6')
  }
}

/** Tiled roof over the door of the south home, carried from the later room. */
function leanTo(k: Kit) {
  const [a, b] = [room.to, 40.5]
  const [wall, front] = [-0.6, 0.2]
  const [low, top] = [2.6, 3.04]
  tiled(
    k,
    [
      [a, low, front],
      [b, low, front],
      [b, top, wall],
      [a, top, wall],
    ],
    'concrete:#4b4541'
  )
  k.tri([b, low - 0.2, front], [b, low - 0.2, wall], [b, top, wall], '#c9c8c1')
  k.tri([b, low - 0.2, front], [b, top, wall], [b, low, front], '#c9c8c1')
  k.box((a + b) / 2, low - 0.11, front - 0.02, b - a, 0.2, 0.04, '#5c4837')
  k.box((a + b) / 2, low - 0.2, (wall + front) / 2, b - a, 0.02, front - wall, '#a9a59b')
  k.box((a + b) / 2, low - 0.02, front + 0.05, b - a, 0.075, 0.09, '#2c2c2b')
  k.box((a + b) / 2, top + 0.02, wall + 0.03, b - a, 0.09, 0.06, 'metal:#6d6f71')
  k.rod(a + 0.1, 0.05, front - 0.09, a + 0.1, low - 0.06, front - 0.09, 0.033, '#2c2c2b', 7)
  // White waste pipe down the side of the room and on to the tiles.
  k.rod(a + 0.06, 3.35, -0.2, a + 0.06, 4.9, -0.2, 0.034, white, 7)
  k.rod(a + 0.06, 3.35, -0.2, a + 0.06, 2.97, 0.02, 0.034, white, 7)
}

/**
 * Old garages with their end to the street: stained panels over a few courses of
 * brick, open fronts and one door hanging in its frame. Seen from the south in
 * 2017. The survey of 2022 gives their place and height. Five bays are an estimate.
 */
function garages(k: Kit, s: Site) {
  const [a, b, c, d] = oldGarages
  const low = 2.06,
    high = 2.24
  const panels = coat('render:#aeb195'),
    base = coat('brick:#8a5341'),
    moss = '#5d6048',
    post = '#4c4f3e'
  terrain(k, () => {
    k.convexGround([d, a, b, c], 0.01, 'asphalt:#6d685d')
    // Bare ground in front of them.
    k.convexGround([c, b, [b[0] + 4.2, b[1]], [c[0] + 4.2, c[1]]], 0.008, 'aggregate:#a59880')
  })
  const floor = Math.min(...oldGarages.map(([x, z]) => s.ground(x, z)))
  k.at(0, floor, 0, 0, () => {
    // Closed end, back and the wall beside the home.
    for (const [p, q, tops] of [
      [a, b, [high, low]],
      [c, d, [low, high]],
      [d, a, [high, high]],
    ] as [Vec2, Vec2, Vec2][]) {
      const w = Math.hypot(q[0] - p[0], q[1] - p[1])
      wall(k, s, p, q, { top: 0.72, from: -0.3, paint: base })
      wall(
        k,
        s,
        p,
        q,
        {
          from: 0.72,
          top: [
            [0, tops[0]],
            [w, tops[1]],
          ],
          paint: panels,
        },
        () => {
          const n = Math.round(w / 1.05)
          for (let i = 0; i <= n; i++)
            k.box((i * w) / n, (0.72 + low) / 2, 0.012, 0.035, low - 0.72, 0.024, '#8d8f7b')
          k.box(w / 2, 0.74, 0.015, w, 0.05, 0.05, '#9a9b86')
        }
      )
    }
    // Lining, partitions and posts of the open side.
    const long = Math.hypot(c[0] - b[0], c[1] - b[1]),
      deep = Math.hypot(b[0] - a[0], b[1] - a[1])
    k.at(b[0], 0, b[1], Math.atan2(b[1] - c[1], c[0] - b[0]), () => {
      sheet(k, 0, long, -0.1, low, 0.1 - deep, '#3c3e35')
      const bays = 5
      for (let i = 0; i <= bays; i++) {
        const x = Math.max(0.06, Math.min(long - 0.06, (i * long) / bays))
        k.box(x, low / 2, -deep / 2, 0.06, low, deep - 0.12, '#55574a')
        k.box(x, low / 2 - 0.05, -0.02, 0.11, low, 0.11, post)
      }
      k.box(long / 2, low - 0.09, -0.02, long, 0.17, 0.08, moss)
      // One door is left, half open.
      k.box(1.5 * (long / bays), 1.62, 0.02, long / bays - 0.3, 0.04, 1.35, '#4f6b66', 0.42)
    })
    // Sheet roof with moss, a little over the edges.
    const over = 0.1
    tiled(
      k,
      [
        [b[0] + over, low + 0.03, b[1] + over],
        [c[0] + over, low + 0.03, c[1] - over],
        [d[0], high + 0.03, d[1] - over],
        [a[0], high + 0.03, a[1] + over],
      ],
      'felt:#64664f'
    )
    k.rod(a[0], high, a[1] + over, b[0] + over, low, b[1] + over, 0.035, moss, 5)
    k.rod(b[0] + over, low, b[1] + over, c[0] + over, low, c[1] - over, 0.035, moss, 5)
  })
}
