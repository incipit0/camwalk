import type { Kit } from '../kit'
import { along, both, chimney, door, paned, sheet, tiled, type Hole, type P2, type V3 } from './castleEndTimber'
import { climber } from './magdaleneVillage'

// The brick front of 18A Magdalene Street towards the Mallory Court lawn.
// Everything is in the space of that wall: x runs from the garden wall at the
// north end to the white corner by the passage, and +Z faces the lawn. Sizes
// are scaled from two photographs taken from the lawn.
// https://commons.wikimedia.org/wiki/File:Magdalene_Cambridge_Mallory_Court.jpg (14 May 2010)
// https://commons.wikimedia.org/wiki/File:Cmglee_Cambridge_Magdalene_College_Mallory_Court.jpg (uploaded 2024)
export const parapet = 5.9
const gault = 'stock:#fbf0d2',
  white = '#ece9df',
  leadwork = '#7d858a',
  slate = 'slate:#b0b6bb',
  iron = 'metal:#242527',
  tarred = '#201f1e',
  stone = 'stone:#a99f8b',
  red = '#a9553c'
/** Bays and the upper sashes over them, in metres from the north end. */
export const bays = [7.7, 11.68]
const porch = { x: 4.53, half: 0.74, out: 0.9 }

export function lawnFront(k: Kit, w: number, base: number, grade: (x: number, out: number) => number) {
  const sashes: Hole[] = [
    { x: 2.2, y: 3.26, w: 0.84, h: 1.56 },
    { x: 2.2, y: 0.5, w: 0.84, h: 1.56 },
    ...bays.map((x): Hole => ({ x, y: 3.28, w: 1, h: 1.6 })),
  ]
  sheet(
    k,
    [
      [0, base],
      [w, base],
      [w, parapet],
      [0, parapet],
    ],
    0,
    gault,
    sashes
  )
  k.box(w / 2, parapet - 0.3, -0.16, w - 0.04, 0.6, 0.28, gault)
  k.box(w / 2, parapet + 0.04, -0.14, w + 0.08, 0.09, 0.4, stone)
  sashes.forEach(({ x, y, w, h }, i) => {
    // Dark brick reveals and a worn stone sill
    for (const s of both) k.box(x + s * (w / 2 + 0.01), y + h / 2, -0.07, 0.03, h, 0.14, '#5d5142')
    k.box(x, y + h + 0.01, -0.07, w, 0.03, 0.14, '#4b4136')
    paned(k, x, y, w, h, {
      cols: 3,
      rows: 4,
      sash: true,
      set: 0.12,
      f: 0.045,
      sill: false,
      drape: i % 2 ? 'net' : 'sides',
    })
    k.box(x, y - 0.045, 0.02, w + 0.2, 0.09, 0.26, stone)
  })
  bays.forEach((x, i) => bay(k, x, base, i > 0))
  trellisPorch(k, base, grade)
  fittings(k, w, base)
  // Roses reach the lower sash. The stems and leaves are illustrative.
  climber(k, 0.95, 1.5, grade(0.95, 0.2), 3.2, 63, 44, '#e9e4dc')
}

// Three sashes on a low brick base under a coved lead hood.
function bay(k: Kit, x: number, base: number, net: boolean) {
  const half = 1.22,
    front = 0.73,
    out = 0.52,
    sill = 0.42,
    head = 2.36
  const plan: P2[] = [
    [x - half, 0],
    [x - front, out],
    [x + front, out],
    [x + half, 0],
  ]
  const wide: P2[] = [
    [x - half - 0.26, 0],
    [x - front - 0.09, out + 0.2],
    [x + front + 0.09, out + 0.2],
    [x + half + 0.26, 0],
  ]
  for (let i = 0; i < 3; i++) {
    along(k, plan[i], plan[i + 1], (w) => {
      sheet(
        k,
        [
          [0, base],
          [w, base],
          [w, sill],
          [0, sill],
        ],
        -0.03,
        gault
      )
      k.box(w / 2, sill - 0.03, 0.02, w + 0.05, 0.09, 0.16, stone)
      k.box(w / 2, (sill + head) / 2, -0.02, w, head - sill, 0.03, white)
      const m = i === 1 ? 0.17 : 0.12,
        lit = w - m,
        h = head - sill - 0.2
      paned(k, w / 2, sill + 0.08, lit, h, {
        cols: i === 1 ? 4 : 2,
        rows: 4,
        sash: true,
        f: 0.05,
        sill: false,
      })
      // Net curtains cover all of one bay and the lower sashes of the other.
      const drop = net ? h - 0.14 : h * 0.47
      k.box(w / 2, sill + 0.15 + drop / 2, 0.0125, lit - 0.13, drop, 0.004, '#aeb0aa')
    })
    // Cove, lip and top of the hood
    const at = ([u, z]: P2, y: number): V3 => [u, y, z]
    const [a, b, c, d] = [plan[i], plan[i + 1], wide[i + 1], wide[i]]
    k.tri(at(a, head - 0.02), at(b, head - 0.02), at(c, head + 0.2), leadwork)
    k.tri(at(a, head - 0.02), at(c, head + 0.2), at(d, head + 0.2), leadwork)
    k.tri(at(d, head + 0.2), at(c, head + 0.2), at(c, head + 0.26), leadwork)
    k.tri(at(d, head + 0.2), at(c, head + 0.26), at(d, head + 0.26), leadwork)
  }
  const y = head + 0.26,
    [l, m, n, r] = wide
  const wall = (u: number): V3 => [u, y + 0.07, 0]
  k.tri(wall(l[0]), [m[0], y, m[1]], wall(m[0]), leadwork)
  k.tri(wall(m[0]), [m[0], y, m[1]], [n[0], y, n[1]], leadwork)
  k.tri(wall(m[0]), [n[0], y, n[1]], wall(n[0]), leadwork)
  k.tri(wall(n[0]), [n[0], y, n[1]], wall(r[0]), leadwork)
}

// Open black timber porch. Crossed laths fill the top and bottom of each side
// with upright bars between them.
function trellisPorch(k: Kit, base: number, grade: (x: number, out: number) => number) {
  const { x, half, out } = porch,
    foot = grade(x, 0.5),
    eave = 2.14,
    rise = 0.5
  door(k, x, grade(x, 0.15), 0.94, 2.08, '#26282a', { frame: white, kind: 'panel', knob: -1 })
  for (const s of both) {
    const u = x + s * half
    for (const z of [0.06, out]) k.box(u, (base + eave) / 2, z, 0.075, eave - base, 0.075, tarred)
    for (const y of [foot + 0.1, 0.8, 1.45, eave - 0.03])
      k.box(u, y, (out + 0.06) / 2, 0.055, 0.06, out - 0.06, tarred)
    for (let i = 1; i < 6; i++) k.box(u, 1.125, 0.06 + ((out - 0.06) * i) / 6, 0.026, 0.65, 0.032, tarred)
    const tier = (lo: number, hi: number) => {
      const run = (out - 0.06) / 2,
        h = hi - lo
      for (let i = 0; i < 2; i++)
        for (const t of both)
          k.box(
            u,
            (lo + hi) / 2,
            0.06 + run * (i + 0.5),
            0.028,
            Math.hypot(run, h),
            0.034,
            tarred,
            t * Math.atan2(run, h)
          )
      k.box(u, (lo + hi) / 2, 0.06 + run, 0.03, h, 0.036, tarred)
    }
    tier(foot + 0.13, 0.77)
    tier(1.48, eave - 0.06)
    // Lead-covered slope with a dark edge below it
    const reach = half + 0.17,
      long = Math.hypot(reach, rise),
      a = Math.atan2(rise, reach)
    k.box(
      x + (s * reach) / 2,
      eave + rise / 2 - 0.02,
      out / 2 + 0.03,
      long,
      0.05,
      out + 0.2,
      leadwork,
      0,
      0,
      -s * a
    )
    k.box(x + (s * reach) / 2, eave + rise / 2 - 0.09, out + 0.06, long, 0.12, 0.05, tarred, 0, 0, -s * a)
  }
  k.box(x, eave, out, 2 * half, 0.08, 0.07, tarred)
  k.box(x, eave + rise + 0.02, out / 2 + 0.03, 0.12, 0.04, out + 0.2, leadwork)
}

function fittings(k: Kit, w: number, base: number) {
  const pipe = (x: number, top: number, low: number) => {
    k.cyl(x, (top + low) / 2, 0.075, 0.042, 0.042, top - low, iron, 8)
    for (let y = low + 0.4; y < top - 0.3; y += 1.7) k.box(x, y, 0.05, 0.13, 0.05, 0.09, iron)
  }
  // The pipe beside the porch steps round the end of its roof.
  pipe(5.36, 5.46, 2.75)
  pipe(5.58, 2.6, base)
  k.rod(5.36, 2.78, 0.075, 5.58, 2.58, 0.075, 0.04, iron, 8)
  k.box(5.36, 5.5, 0.09, 0.22, 0.2, 0.16, iron)
  const waste = 9.76
  pipe(waste, 2.3, base)
  k.box(waste, 2.36, 0.09, 0.2, 0.24, 0.17, iron)
  for (const [x, u] of [
    [bays[0] + 1.2, waste],
    [waste, bays[1] - 1.2],
  ])
    k.rod(x, 2.36, 0.07, u, 2.36, 0.07, 0.032, iron, 7)
  for (const s of both) k.rod(waste + s * 0.07, 2.45, 0.06, waste + s * 0.07, 2.98, 0.06, 0.02, iron, 6)
  // Round iron vents and one slack cable below the upper sills
  for (const x of [4.36, waste]) {
    k.cyl(x, 3.72, 0.02, 0.135, 0.135, 0.05, iron, 16, Math.PI / 2)
    k.cyl(x, 3.72, 0.04, 0.05, 0.05, 0.05, '#3a3b3c', 10, Math.PI / 2)
  }
  const cable = [3.02, 3.0, 3.05, 3.07, 3.13, 3.16]
  for (let i = 1; i < cable.length; i++) {
    const at = (j: number) => 2.7 + ((w - 2.7) * j) / (cable.length - 1)
    k.rod(at(i - 1), cable[i - 1], 0.015, at(i), cable[i], 0.015, 0.011, '#37322c', 4)
  }
  lantern(k, w)
}

// A glazed street lantern on a bracket at the corner of the passage.
function lantern(k: Kit, w: number) {
  const x = w + 0.3,
    y = 3.3,
    z = 0.07
  for (const h of [0.2, -0.16]) k.rod(w - 0.4, y + h, z, x - 0.05, y + h, z, 0.014, iron, 6)
  k.cyl(x, y - 0.02, z, 0.17, 0.1, 0.42, 'glass:#8d958f', 6)
  for (let i = 0; i < 6; i++) {
    const c = Math.cos((i * Math.PI) / 3),
      s = Math.sin((i * Math.PI) / 3)
    k.rod(x + 0.1 * s, y - 0.23, z + 0.1 * c, x + 0.175 * s, y + 0.19, z + 0.175 * c, 0.011, iron, 4)
  }
  k.cyl(x, y - 0.24, z, 0.11, 0.11, 0.03, iron, 6)
  k.cyl(x, y + 0.26, z, 0.07, 0.21, 0.13, iron, 6)
  k.cyl(x, y + 0.36, z, 0.05, 0.05, 0.09, iron, 8)
  k.cyl(x, y + 0.45, z, 0.008, 0.045, 0.12, iron, 8)
}

// Low hipped slates behind the parapet. A large stack rises through them and
// a smaller one stands near the garden wall. Depths behind the front are
// estimates because both views are taken from the ground.
export function lawnRoofs(k: Kit, w: number) {
  const crest = 6.62,
    foot = parapet - 0.42
  const hipped = (l: number, r: number, front: number, back: number, top: number, end: number) => {
    const mid = (front + back) / 2
    const [a, b, c, d]: V3[] = [
      [l, foot, -front],
      [r, foot, -front],
      [r, foot, -back],
      [l, foot, -back],
    ]
    const p: V3 = [l + end, top, -mid],
      q: V3 = [r - end, top, -mid]
    tiled(k, [a, b, q, p], slate)
    tiled(k, [c, d, p, q], slate)
    tiled(k, [b, c, q], slate)
    tiled(k, [d, a, p], slate)
    for (const [u, v] of [
      [a, p],
      [d, p],
      [b, q],
      [c, q],
      [p, q],
    ])
      k.rod(...u, ...v, 0.055, 'metal:#a5abae', 6)
  }
  hipped(5.9, w - 0.3, 0.3, 5.2, crest, 1.25)
  hipped(2.5, 5.2, 0.3, 5.4, crest - 0.3, 1.1)
  chimney(k, {
    x: 5.42,
    z: -1.15,
    w: 0.98,
    d: 1.6,
    foot,
    top: 8.55,
    pots: [1, 3],
    pot: red,
    tall: 0.62,
    tint: 'stock:#e2cfaa',
  })
  chimney(k, {
    x: 1.55,
    z: -0.85,
    w: 1.2,
    d: 0.7,
    foot,
    top: 7.5,
    pots: [4, 1],
    pot: '#98604a',
    tall: 0.42,
    tint: 'stock:#d9bd96',
  })
}
