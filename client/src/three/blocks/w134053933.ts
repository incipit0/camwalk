import type { Vec2 } from '../../geo'
import { panel } from './botolphMasonry'
import type { Kit } from '../kit'
import { flatArch, georgian, type Hole } from '../regional/downingEast'
import {
  archRing,
  archTop,
  black,
  boxTub,
  curve,
  deck,
  downpipe,
  felt,
  foot,
  framed,
  joinery,
  lead,
  light,
  onWall,
  plate,
  railing,
  slate,
  stack,
  wall as shell,
  white,
} from '../regional/howardParts'
import { sheet } from '../regional/placeParts'
import { railings, steps, tubs } from '../regional/places/plans/hotelRow'
import type { BuildingDetail } from './types'

// Hotel du Vin & Bistro, 15 to 19 Trumpington Street. Three early 19th century houses
// in grey Gault brick, each Grade II.
// https://britishlistedbuildings.co.uk/101126044-18-and-19-trumpington-street-cambridge
// https://historicengland.org.uk/listing/the-list/list-entry/1126043
// No. 17: Smb1001, 12 March 2022, CC BY-SA 4.0,
//   https://commons.wikimedia.org/wiki/File:17_Trumpington_Street,_Cambridge.jpg
// Flags, boards, lanterns, tubs and railings: N Chadwick, 24 December 2021,
//   https://www.geograph.org.uk/photo/7185745
// Nos. 18 and 19 and Nos. 15 and 16: undated views on Wikimedia Commons.
// Party walls and heights: Environment Agency 1 m lidar.
// Estimated: every back wall, the yard buildings and the depth of the coach arch.
const grey = 'stock:#b3b3a6',
  warm = 'stock:#c2bca8',
  rubbed = 'stock:#cbbf9f',
  coping = 'stone:#8f8674',
  green = '#1c3a30',
  letters = '#cfd8d0',
  shopBlue = 'matte:#8fa3ad'
const party: Vec2 = [14.2, 26.9]

// Plain reveals. Brick would stretch along the deep sides of the coach arch.
const wall = (...[k, p, q, band, finish, holes, paint]: Parameters<typeof shell>) =>
  shell(k, p, q, band, finish, holes, paint, 'matte:#6f6452')

const window = (x: number, w: number, sill: number, h: number): Hole => ({ x, w, sill, head: sill + h })
const row = (at: number[], w: number, sill: number, h: number) => at.map((x) => window(x, w, sill, h))

/** Sashes with black sills, flat brick arches and a small iron guard on each sill. */
function sashes(k: Kit, holes: Hole[], guards = true) {
  for (const o of holes) {
    georgian(k, o)
    flatArch(k, o, rubbed, 0.3)
    k.box(o.x, o.sill - 0.06, 0.04, o.w + 0.22, 0.12, 0.2, joinery)
    if (!guards) continue
    const y = o.sill + 0.22
    for (const v of [y, y - 0.13]) panel(k, o.x, v, 0.1, o.w + 0.06, 0.018, black)
    for (let i = 0; i <= 4; i++) panel(k, o.x + (i / 4 - 0.5) * o.w, o.sill + 0.11, 0.1, 0.018, 0.24, black)
  }
}

/** Panelled door in a dark frame, with an optional light above it. */
function door(k: Kit, { x, w, sill, head, depth = 0.2 }: Hole, over = 0) {
  const top = head - over,
    z = -depth
  k.box(x, (sill + head) / 2, z - 0.02, w, head - sill, 0.05, joinery)
  for (const s of [-1, 1])
    for (const [from, to] of [
      [0.06, 0.28],
      [0.34, 0.62],
      [0.68, 0.94],
    ])
      k.box(
        x + s * w * 0.21,
        sill + ((from + to) / 2) * (top - sill),
        z + 0.015,
        w * 0.32,
        (to - from) * (top - sill),
        0.02,
        'matte:#292c2f'
      )
  k.box(x + w * 0.06, sill + 1.05, z + 0.05, 0.05, 0.09, 0.05, 'metal:#b9a26a')
  if (!over) return
  panel(k, x, head - over / 2, z + 0.01, w - 0.16, over - 0.12, 'glass:#4a5660')
  const [half, high] = [w / 2 - 0.08, over / 2 - 0.06]
  for (const s of [-1, 1])
    for (const t of [0, 1])
      k.rod(
        x + (t - 1) * half,
        head - over / 2 - s * high,
        z + 0.03,
        x + t * half,
        head - over / 2 + s * high,
        z + 0.03,
        0.013,
        white,
        4
      )
}

/** Black bay on two floors with a lead roof, before the first window of No. 19. */
function tallBay(k: Kit) {
  const [x, w, out] = [1.75, 2.3, 0.7]
  k.box(x, 4.62, out / 2, w, 5.1, out, joinery)
  k.box(x, 1.84, out / 2 + 0.05, w + 0.14, 0.12, out + 0.1, joinery)
  // Upper floor stands on brackets in front of the lower one.
  k.box(x, 4.96, out / 2 + 0.1, w + 0.24, 0.14, out + 0.2, joinery)
  for (const s of [-1, 1]) k.box(x + s * (w / 2 - 0.02), 4.55, out + 0.06, 0.14, 0.7, 0.18, joinery, 0.18)
  for (const [low, high] of [
    [1.92, 4.12],
    [5.08, 6.98],
  ]) {
    const split = low + 0.67 * (high - low),
      z = out + 0.012
    for (let i = 0; i < 4; i++) {
      const u = x + (i - 1.5) * 0.53
      light(k, { x: u, w: 0.48, sill: low, head: split - 0.03, depth: -z }, { across: 1, up: 1, kind: 'fixed' })
      light(
        k,
        { x: u, w: 0.48, sill: split + 0.03, head: high, depth: -z },
        { across: 3, up: 2, kind: 'fixed' }
      )
    }
    for (const s of [-1, 1])
      k.at(x + s * (w / 2 + 0.012), 0, out / 2, (s * Math.PI) / 2, () => {
        light(
          k,
          { x: 0, w: 0.44, sill: low, head: split - 0.03, depth: 0 },
          { across: 1, up: 1, kind: 'fixed' }
        )
        light(
          k,
          { x: 0, w: 0.44, sill: split + 0.03, head: high, depth: 0 },
          { across: 2, up: 2, kind: 'fixed' }
        )
      })
  }
  k.box(x, 7.2, out / 2 + 0.14, w + 0.5, 0.12, out + 0.28, joinery)
  leadHood(k, x, w + 0.5, out + 0.28, 7.26, 0.42)
}

/** Low lead roof over a bay, hipped at both ends. */
function leadHood(k: Kit, x: number, w: number, out: number, y: number, rise: number) {
  const [l, r, d] = [x - w / 2, x + w / 2, Math.min(out, w / 3)]
  sheet(
    k,
    [
      [l, y, out],
      [r, y, out],
      [r - d, y + rise, 0],
      [l + d, y + rise, 0],
    ],
    lead
  )
  sheet(
    k,
    [
      [r, y, out],
      [r, y, 0],
      [r - d, y + rise, 0],
    ],
    lead
  )
  sheet(
    k,
    [
      [l, y, 0],
      [l, y, out],
      [l + d, y + rise, 0],
    ],
    lead
  )
}

/** Canted black bay on the ground floor of No. 18. */
function lowBay(k: Kit) {
  const [x, half, face, out] = [12.1, 1.05, 0.66, 0.62]
  const plan: Vec2[] = [
    [x - half, 0],
    [x - face, out],
    [x + face, out],
    [x + half, 0],
  ]
  plan.slice(1).forEach((q, i) => {
    const p = plan[i]
    onWall(k, p, q, (w) => {
      panel(k, w / 2, 2.72, 0, w, 2.6, joinery)
      const pane: Hole = { x: w / 2, w: w - 0.2, sill: 1.6, head: 3.78, depth: -0.012 }
      light(k, pane, {
        across: 1,
        up: i === 1 ? 2 : 1,
        kind: i === 1 ? 'sash' : 'fixed',
        frame: i === 1 ? white : joinery,
      })
    })
    // Tapered foot below the sill
    const shrink = ([u, z]: Vec2): Vec2 => [x + (u - x) * 0.72, z * 0.45]
    const [a, b] = [shrink(p), shrink(q)]
    sheet(
      k,
      [
        [a[0], 0.55, a[1]],
        [b[0], 0.55, b[1]],
        [q[0], 1.44, q[1]],
        [p[0], 1.44, p[1]],
      ],
      joinery
    )
  })
  k.box(x, 4.06, out / 2 + 0.03, 2 * half + 0.16, 0.1, out + 0.14, joinery)
  deck(k, { x: [x - half - 0.08, x + half + 0.08], z: [0, out + 0.1] }, 4.112, lead)
}

function lantern(k: Kit, x: number, y: number) {
  k.rod(x, y + 0.42, 0, x, y + 0.42, 0.34, 0.016, black, 5)
  k.cyl(x, y + 0.3, 0.34, 0.03, 0.13, 0.12, black, 4, 0, Math.PI / 4)
  k.cyl(x, y + 0.1, 0.34, 0.12, 0.08, 0.28, 'plateGlass:#d9cfae', 4, 0, Math.PI / 4)
  for (const [u, v] of [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1],
  ])
    k.rod(x + u * 0.06, y - 0.04, 0.34 + v * 0.06, x + u * 0.087, y + 0.24, 0.34 + v * 0.087, 0.009, black, 4)
  k.box(x, y - 0.06, 0.34, 0.13, 0.04, 0.13, black)
}

const serif = { font: 'Georgia,serif', weight: 700, border: false }
const board = (
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  high: number,
  sizes: Vec2,
  clear = 'transparent'
) =>
  ['Hotel du Vin', '& Bistro'].forEach((text, i) =>
    k.sign(x, y - i * high * 1.12, z, w * sizes[i], high, text, clear, letters, 0, {
      ...serif,
      height: 0.78,
      pixelsPerMetre: 420,
    })
  )

/** White pole at 45 degrees with a green flag hanging below it, read from both sides. */
function flag(k: Kit, x: number, y: number) {
  const long = 4.6,
    lean = Math.SQRT1_2
  k.at(x, y, 0.08, -Math.PI / 2, () => {
    k.box(0.02, 0.02, 0, 0.2, 0.2, 0.09, black)
    k.rod(0, 0, 0, long * lean, long * lean, 0, 0.035, '#efeee8', 8)
    k.ball(long * lean, long * lean, 0, 0.055, 0.055, 0.055, '#efeee8')
    const at = (t: number): Vec2 => [t * lean, t * lean - 0.05],
      [a, b] = [at(1.75), at(3.55)]
    const drape: Vec2[] = [
      [a[0], a[1] - 1.18],
      [b[0] + 0.03, b[1] - 1.95],
      [b[0], b[1]],
      [a[0], a[1]],
    ]
    for (const turn of [0, 1])
      k.at(0, 0, 0, turn * Math.PI, () => {
        plate(k, turn ? [...drape].reverse().map(([u, v]): Vec2 => [-u, v]) : drape, 0.008, 'matte:' + green)
        board(k, (turn ? -1 : 1) * (a[0] + b[0]) * 0.5, a[1] - 0.32, 0.014, 1.05, 0.24, [1, 0.7])
      })
  })
}

/** Nos. 18 and 19. */
function north(k: Kit) {
  const high = 9.9,
    upper = [...row([2.1, 4.4], 1, 8, 1.25), window(4.4, 1, 5, 1.85)],
    centre = [window(6.7, 1, 8, 1.25), window(6.7, 1, 5, 1.85)],
    right = [...row([9.2, 11.9], 1, 8, 1.25), ...row([9.2, 11.9], 1, 5, 1.85)]
  const main: Hole = { x: 9.2, w: 1.2, sill: 0.5, head: 3.2, depth: 0.2 },
    left: Hole = { x: 4.2, w: 1.05, sill: 0.18, head: 3.2, depth: 0.2 },
    small: Hole = { x: 0.42, w: 0.8, sill: 0.1, head: 2.25, depth: 0.12 }
  const set = 0.12
  wall(k, [0, 0], [5.5, 0], [foot, high], grey, [...upper, left], () => {
    sashes(k, upper)
    flatArch(k, left, rubbed)
    door(k, left, 0.42)
    k.box(left.x, 0.02, 0.12, 1.3, 0.3, 0.36, coping)
  })
  tallBay(k)
  const shift = (holes: Hole[], by: number) => holes.map((o) => ({ ...o, x: o.x - by }))
  wall(k, [5.5, 0], [5.5, -set], [foot, high], grey)
  wall(k, [5.5, -set], [8, -set], [foot, high], grey, [...shift(centre, 5.5), small], () => {
    sashes(k, shift(centre, 5.5))
    flatArch(k, small, rubbed, 0.24)
    door(k, small)
    k.box(0.5, 2.62, 0.05, 0.34, 0.06, 0.1, white)
  })
  wall(k, [8, -set], [8, 0], [foot, high], grey)
  wall(k, [8, 0], [party[0], 0], [foot, high], grey, [...shift(right, 8), ...shift([main], 8)], () => {
    sashes(k, shift(right, 8))
    flatArch(k, shift([main], 8)[0], rubbed)
    door(k, shift([main], 8)[0])
    k.sign(3, 1.55, 0.02, 0.5, 0.13, '18', green, letters, 0, serif)
  })
  lowBay(k)
  // Two worn steps up to the door of No. 18
  const [, [x, half, out]] = steps
  k.box(x, 0.06, out / 2, 2 * half, 0.42, out, 'stone:#a49b84')
  k.box(x, 0.3, 0.16, 2 * half - 0.1, 0.4, 0.32, 'stone:#b1a88f')
  k.box(party[0] / 2, high + 0.03, -0.09, party[0], 0.16, 0.42, coping)
}

/** No. 17, with the main door of the hotel. */
function centre(k: Kit) {
  const [from, to] = party,
    high = 10.9,
    at = (o: Hole): Hole => ({ ...o, x: o.x - from })
  const glazed = [
      ...row([16.1, 18.8, 21.9, 25.3], 1.1, 8.3, 1.3),
      ...row([16.1, 18.8, 21.9, 25.3], 1.1, 5.05, 2.05),
      ...row([15.8, 18.5, 25.5], 1.15, 1.7, 2.2),
    ].map(at),
    entry = at({ x: 22, w: 2.7, sill: 0.9, head: 4.1, depth: 0.42 }),
    cellar = [15.8, 18.5, 25.5].map((x) => at({ x, w: 1, sill: 0.02, head: 0.42, depth: 0.1 }))
  wall(k, [from, 0], [to, 0], [foot, high], warm, [...glazed, entry, ...cellar], (w) => {
    sashes(k, glazed)
    for (const o of cellar)
      light(k, o, { across: 4, up: 1, kind: 'fixed', frame: joinery, tint: 'glass:#1f2428' })
    // Window boxes with young conifers
    for (const { x, sill } of glazed.slice(8)) {
      k.box(x, sill + 0.14, 0.16, 1.05, 0.24, 0.22, joinery)
      for (let i = 0; i < 5; i++)
        k.cyl(x + (i - 2) * 0.2, sill + 0.42, 0.16, 0, 0.09, 0.36, 'foliage:#8db53f', 6)
    }
    // Elliptical fanlight over double doors and two side lights
    const spring = 3.35,
      { x, depth = 0 } = entry
    archTop(k, entry, entry.head - spring, warm, joinery)
    archRing(k, x, 1.35, spring, entry.head - spring, 0.3, rubbed)
    k.at(x, 0, -depth, 0, () => {
      panel(k, 0, 2.5, 0, 2.7, 3.2, 'matte:#17191a')
      const outer = curve(0, 1.22, spring + 0.06, 0.58, 8)
      plate(k, [...outer].reverse(), 0.02, 'glass:#5b6a72')
      outer.forEach(([u, v], i) => {
        if (i % 8) k.rod(u * 0.24, spring + 0.08, 0.035, u, v, 0.035, 0.013, white, 4)
        if (i) k.rod(...outer[i - 1], 0.035, u, v, 0.035, 0.018, white, 4)
      })
      k.box(0, spring, 0.06, 2.7, 0.14, 0.14, joinery)
      for (const s of [-1, 1]) {
        light(
          k,
          { x: s * 0.95, w: 0.58, sill: 1.95, head: 3.22, depth: -0.03 },
          { across: 2, up: 3, kind: 'fixed', tint: 'glass:#8ea0a8' }
        )
        k.box(s * 0.6, 2.1, 0.07, 0.1, 2.4, 0.12, joinery)
        k.box(s * 0.95, 1.4, 0.03, 0.55, 0.8, 0.05, joinery)
        // Leaves stand open inside the lobby.
        k.box(s * 0.3, 2.08, 0.03, 0.5, 2.3, 0.05, 'matte:#24272a')
        panel(k, s * 0.3, 2.35, 0.06, 0.34, 1.4, 'glass:#5a5548')
      }
      k.box(0, 0.87, 0.2, 2.7, 0.08, 0.44, 'stone:#b9ad95')
    })
    for (const u of [19.7, 23.96]) {
      const s = u - from
      k.box(s, 2.42, 0.05, 1.12, 1.22, 0.07, 'matte:' + green)
      for (const v of [-1, 1]) k.box(s, 2.42 + v * 0.61, 0.06, 1.18, 0.03, 0.09, 'metal:#b9a673')
      board(k, s, 2.62, 0.09, 1, 0.24, [0.94, 0.66])
      lantern(k, s + (u < 22 ? 0.12 : -0.12), 3.18)
    }
    for (const u of [20.05, 23.62]) flag(k, u - from, 4.75)
    k.box(w / 2, high - 0.12, 0.08, w + 0.1, 0.12, 0.24, coping)
    k.box(w / 2, high, 0.03, w + 0.16, 0.14, 0.42, coping)
  })
  const [[x, half, out]] = steps,
    pale = ['stone:#dccfba', 'stone:#cfc4b0']
  for (let i = 0; i < 5; i++) {
    const reach = out - i * 0.3,
      top = (i + 1) * 0.18
    k.box(x, (top + foot) / 2, reach / 2, 2 * (half - i * 0.14), top - foot, reach, pale[i % 2])
  }
  for (const s of [-1, 1]) boxTub(k, x + s * 1.02, 0.86, 0.36, 0.7)
}

/** Nos. 15 and 16: coach arch and two shopfronts. */
function southFront(k: Kit, end: number) {
  const from = party[1],
    high = 10.2,
    at = (o: Hole): Hole => ({ ...o, x: o.x - from })
  const glazed = [...row([30, 34.4, 38.3], 1.1, 6.9, 1.55), ...row([30, 34.4, 38.3], 1.1, 3.95, 1.75)].map(at),
    arch = at({ x: 29.6, w: 2.5, sill: 0, head: 2.95, depth: 2.6 }),
    shops = [
      { x: 33.6, w: 3.9, sill: 0.12, head: 2.75, depth: 0.32 },
      { x: 38.9, w: 4.3, sill: 0.12, head: 2.75, depth: 0.32 },
    ].map(at)
  wall(k, [from, 0], [end, 0], [foot, high], grey, [...glazed, arch, ...shops], (w) => {
    sashes(k, glazed)
    archTop(k, arch, 0.62, grey, 'matte:#4a463d')
    archRing(k, arch.x, 1.25, arch.head - 0.62, 0.62, 0.34, rubbed)
    // Passage with painted brick sides, the open gate and a dark lobby behind
    const back = -2.58
    panel(k, arch.x, 1.5, back, 2.5, 3, 'matte:#23211f')
    panel(k, arch.x, 1.25, back + 0.02, 1.5, 2.3, 'glass:#2c2a26')
    for (const s of [-0.5, 0, 0.5]) k.box(arch.x + s * 1.5, 1.25, back + 0.05, 0.08, 2.4, 0.06, 'matte:#4a3423')
    k.box(arch.x, 2.42, back + 0.05, 1.6, 0.12, 0.06, 'matte:#4a3423')
    deck(k, { x: [arch.x - 1.25, arch.x + 1.25], z: [back, 0] }, 0.02, 'flags:#a69c8c')
    for (const s of [-1, 1]) {
      k.box(arch.x + s * 1.21, 1.18, -1.1, 0.06, 2.3, 1.15, 'matte:#7c8f99')
      k.box(arch.x + s * 1.17, 1.18, -1.1, 0.02, 0.1, 1.1, 'matte:#64757e')
    }
    k.sign(arch.x - 0.45, 3.33, 0.05, 1.35, 0.42, 'Bistro', 'transparent', '#d9d9d4', 0, {
      ...serif,
      height: 0.86,
      pixelsPerMetre: 300,
      raised: true,
    })
    lantern(k, arch.x - 1.75, 2.45)

    shops.forEach((o, i) => {
      const [l, r] = [o.x - o.w / 2, o.x + o.w / 2],
        z = -0.3
      // Fascia between two pilasters, each with a small gabled hood
      k.box(o.x, 3.02, 0.1, o.w + 0.1, 0.56, 0.2, joinery)
      k.box(o.x, 3.34, 0.15, o.w + 0.2, 0.1, 0.34, joinery)
      k.box(o.x, 3.02, 0.205, o.w - 0.5, 0.36, 0.02, 'matte:#2b2e30')
      for (const x of [l - 0.16, r + 0.16]) {
        k.box(x, 1.6, 0.1, 0.32, 3.4, 0.2, joinery)
        k.box(x, 0.25, 0.12, 0.4, 0.5, 0.26, joinery)
        k.box(x, 3.36, 0.18, 0.44, 0.12, 0.38, joinery)
        plate(
          k,
          [
            [x - 0.34, 3.42],
            [x + 0.34, 3.42],
            [x, 3.68],
          ],
          0.36,
          'metal:#6e7478'
        )
        for (const s of [-1, 1]) k.box(x + s * 0.18, 3.57, 0.18, 0.46, 0.04, 0.44, lead, 0, 0, -s * 0.65)
      }
      // Blue-grey folding doors on one side, windows above a planter on the other
      const doors = i ? [r - 1.95, r - 0.1] : [l + 0.1, l + 1.85],
        lights = i ? [l + 0.05, r - 2.0] : [l + 1.9, r - 0.05]
      panel(k, o.x, 1.4, z, o.w, 2.6, shopBlue)
      const leaves = (a: number, b: number, n: number, sill: number) => {
        for (let j = 0; j < n; j++) {
          const x = a + ((j + 0.5) * (b - a)) / n
          light(
            k,
            { x, w: (b - a) / n - 0.05, sill, head: 2.66, depth: -z - 0.02 },
            { across: 3, up: 5, kind: 'fixed', frame: shopBlue, tint: 'glass:#6a675a' }
          )
          if (sill < 1) panel(k, x, 0.42, z + 0.03, (b - a) / n - 0.24, 0.4, 'matte:#7d919b')
        }
      }
      leaves(doors[0], doors[1], 3, 0.72)
      leaves(lights[0], lights[1], 2, 1.1)
      const mid = (lights[0] + lights[1]) / 2,
        wide = lights[1] - lights[0] - 0.1
      k.box(mid, 0.5, 0.02, wide, 0.72, 0.44, joinery)
      for (let j = 0; j < 6; j++)
        k.cyl(mid + ((j + 0.5) / 6 - 0.5) * wide, 1.04, 0.04, 0, 0.1, 0.4, 'foliage:#8db53f', 6)
      k.box(o.x, 0.05, 0.08, o.w, 0.12, 0.4, 'stone:#a49b84')
    })
    k.box(w / 2, high - 0.3, 0.02, w, 0.08, 0.1, rubbed)
    k.box(w / 2, high + 0.03, -0.09, w, 0.14, 0.42, coping)
    k.sign(1.0, 1.75, 0.02, 0.5, 0.13, '17', green, letters, 0, serif)
  })
}

function behind(k: Kit, ring: Vec2[]) {
  const [a, b, c, d, e] = ring,
    deep = -11
  // Flat roofs behind the parapets
  for (const [from, to, y, high] of [
    [0, party[0], 9.35, 9.9],
    [party[0], party[1], 10.35, 10.9],
  ]) {
    deck(k, { x: [from, to], z: [deep, -0.05] }, y, felt)
    const lights = row([2.4, 6.2, 10], 1, 6.2, 1.7)
    wall(k, [to, deep], [from, deep], [4.1, high], grey, lights, () => sashes(k, lights, false))
  }
  wall(k, [0, deep], [0, 0], [foot, 9.9], grey)
  wall(k, [party[0], deep], [party[0], 0], [9.3, 10.9], warm)
  wall(k, [party[1], 0], [party[1], deep], [10, 10.9], warm)
  for (const [x, y] of [
    [0.1, 9.9],
    [party[0] - 0.12, 10.9],
    [party[1] + 0.12, 10.9],
  ])
    k.box(x, y + 0.03, deep / 2, 0.3, 0.12, -deep, coping)

  // Slates behind the parapet of Nos. 15 and 16, with two black dormers
  const [l, r, end, top] = [party[1], a[0], -22, 12.3]
  sheet(
    k,
    [
      [l, 9.9, -0.2],
      [r, 9.9, -0.2],
      [r, top, -3.2],
      [l, top, -3.2],
    ],
    slate
  )
  sheet(
    k,
    [
      [r, 9.9, end],
      [l, 9.9, end],
      [l, top, end + 2.9],
      [r, top, end + 2.9],
    ],
    slate
  )
  deck(k, { x: [l, r], z: [end + 2.9, -3.2] }, top, felt)
  for (const x of [33.2, 38.6]) {
    k.box(x, 11.3, -2.2, 1.7, 1.3, 1.9, joinery)
    light(k, { x, w: 1.35, sill: 10.8, head: 11.78, depth: 1.24 }, { across: 4, up: 2, kind: 'casement' })
  }
  for (const [p, q] of [
    [
      [r, 0],
      [r, end],
    ],
    [
      [l, end],
      [l, deep],
    ],
  ] as [Vec2, Vec2][])
    wall(k, p, q, [foot, 9.95], grey)
  for (const [x, turn] of [
    [r, 1],
    [l, -1],
  ])
    k.at(x, 0, 0, (turn * Math.PI) / 2, () => {
      const at = (z: number, y: number): Vec2 => [-turn * z, y]
      const face = [at(-0.2, 9.9), at(end, 9.9), at(end + 2.9, top), at(-3.2, top)]
      plate(k, turn > 0 ? face : face.reverse(), 0, slate)
    })
  const rows = [...row([3, 7.5, 12], 1.05, 4.6, 1.8), ...row([3, 7.5, 12], 1.05, 7.4, 1.5)]
  wall(k, [r, end], [l, end], [3.8, 9.95], grey, rows, () => sashes(k, rows, false))

  // Yard buildings to the back of the plot
  const yard = (p: Vec2, q: Vec2, high: number, at: number[] = []) =>
    wall(k, p, q, [foot, high], grey, row(at, 1, 1.2, 1.5), (w) => {
      sashes(k, row(at, 1, 1.2, 1.5), false)
      k.box(w / 2, high, -0.1, w, 0.1, 0.3, coping)
    })
  yard(d, e, 4.2, [4, 9, 14, 19, 23.5])
  yard(e, [0, deep], 4.2)
  yard(c, d, 4.2)
  yard(b, c, 4, [3.5, 8, 12])
  yard([r, end], b, 4)
  deck(k, { x: [0, party[1]], z: [e[1], deep] }, 4.1, felt)
  deck(k, { x: [party[1], r], z: [b[1], end] }, 3.9, felt)

  for (const [x, z, base, head, w, depth] of [
    [party[0], -3.4, 9.6, 12.1, 0.75, 1.7],
    [party[1], -3, 10.2, 11.9, 0.75, 1.5],
    [party[1], -8.4, 10.2, 11.9, 0.75, 1.5],
    [35.6, -3.9, 12, 13.1, 1.3, 0.7],
  ])
    stack(k, [x, z], [base, head], [w, depth], grey, { pots: 3, cap: rubbed })
}

const model: BuildingDetail = {
  id: 'w134053933',
  name: 'Hotel du Vin & Bistro',
  aliases: ['Hotel du Vin Cambridge', 'Bistro du Vin'],
  view: [268.2, 545.3, 281, 540, 3.6],
  wall: grey,
  eaves: 9.9,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 6) return false
    framed(k, site, 5, (ring, grade) => {
      // From the south end of the front round the back to its north end
      const order = [ring[0], ring[1], ring[2], ring[3], ring[4]]
      north(k)
      centre(k)
      southFront(k, ring[0][0])
      behind(k, order)
      for (const [x, high] of [
        [0.14, 9.8],
        [party[0] - 0.2, 9.8],
        [party[1] + 0.12, 10.1],
      ])
        downpipe(k, x, [0, high])
      if (k.scope !== 'district') return
      for (const line of railings) {
        const [l, r] = [line[0][0], line[line.length - 1][0]],
          mid = (l + r) / 2
        k.at(0, grade(mid, 1), 0, 0, () => {
          railing(k, line)
          k.box(mid, 0, 0.5, r - l - 0.1, 0.06, 0.94, 'matte:#35332f')
        })
      }
      for (const u of tubs) boxTub(k, u, 0.36, grade(u, 0.36))
    })
    return true
  },
}
export default model
