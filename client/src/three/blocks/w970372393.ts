import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { sheet, type P3 } from '../regional/placeParts'
import { ellipse, segment, arch, deck, downpipe, ribbon, spandrel, wall } from '../regional/regentShopParts'
import {
  band,
  body,
  dormer,
  felt,
  front,
  gablet,
  glass,
  ink,
  paint,
  slate,
  spread,
  stacks,
  type Floor,
} from '../regional/regentTerraceParts'
import { panel } from './botolphMasonry'
import type { BuildingDetail } from './types'

// University Arms, the hotel between Regent Street, Park Terrace and Parker's Piece. The tall
// grey block with copper turrets was built for G. J. Skipper between 1903 and 1927. The pale
// wings and the stone porte-cochere are by John Simpson Architects, 2016 to 2018.
// Outline: OpenStreetMap. Roof heights: Environment Agency 1 m lidar, 11 December 2019.
// Piece front: cambridge2000.com P31116065m, March 2019, Geograph 6414067 and 5737478, and a
// Wikimedia Commons view of 2022 filed under Furness Lodge. Porte-cochere: cambridge2000.com
// P80215517m, August 2018, and Geograph 5737474, 2018.
// Estimated: sizes of windows and mouldings, most of the Park Terrace front, the north-east
// end, and the roofs behind the parapets, where two small light wells are covered.
const pale = 'stock:#ecd2b8',
  grey = 'stock:#b1a68f',
  lime = 'portland:#ead9bd',
  copper = 'metal:#7fc4b4',
  leafy = '#86c3b5',
  low = -0.75
const yaw = 0.6919

/** Curved wall as short faces, each with one window on every floor. */
function bow(k: Kit, line: Vec2[], high: number, finish: string, floors: Omit<Floor, 'at' | 'w'>[]) {
  line.slice(1).forEach((q, i) => {
    const p = line[i],
      l = Math.hypot(q[0] - p[0], q[1] - p[1])
    front(k, p, q, [low, high], finish, {
      floors:
        l > 1
          ? floors.map((f) => ({ ...f, at: [l / 2], w: Math.min(0.95, l - 0.2), over: f.over && 'flat' }))
          : [],
      trim: () => {
        band(k, l + 0.05, 5.95, 0.3, 0.1, lime)
        band(k, l + 0.05, high - 0.05, 0.32, 0.2, lime)
      },
    })
  })
  deck(k, line, high, lime)
}

/** Verdigris balcony rail along a line. */
function rail(k: Kit, line: Vec2[], y: number, tint = leafy) {
  line.slice(1).forEach((q, i) => {
    const p = line[i],
      n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.6))
    for (const v of [0.08, 0.95]) k.rod(p[0], y + v, p[1], q[0], y + v, q[1], 0.03, tint, 4)
    for (let j = 0; j < n; j++) {
      const at = (t: number): Vec2 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
      const a = at(j / n)
      k.box(a[0], y + 0.5, a[1], 0.03, 0.9, 0.03, tint)
    }
  })
}

/** Square turret with arched lights on each side, under a copper ogee and a ball. */
function turret(k: Kit, x: number, z: number, half: number, from: number) {
  const top = 19.4
  k.at(x, 0, z, 0, () => {
    for (let s = 0; s < 4; s++)
      k.at(0, 0, 0, (s * Math.PI) / 2, () =>
        k.at(-half, 0, half, 0, () =>
          front(k, [0, 0], [2 * half, 0], [from, top], grey, {
            floors: [
              {
                at: [half],
                w: 1.05,
                sill: 16.6,
                head: 18.8,
                look: [2, 4],
                over: s < 2 ? 'round' : undefined,
                stone: lime,
                thin: true,
              },
            ],
            trim: (w) => {
              band(k, w + 0.3, top, 0.3, 0.3, lime, -0.3)
              k.box(half, 16.45, 0.35, 1.7, 0.12, 0.7, lime)
            },
          })
        )
      )
    const profile: Vec2[] = [
      [half + 0.35, top + 0.15],
      [half * 0.92, top + 0.55],
      [half * 0.6, top + 1.5],
      [half * 0.45, top + 2.5],
      [half * 0.4, top + 2.9],
      [half * 0.16, top + 3.25],
      [0.03, top + 3.7],
    ]
    for (let i = 1; i < profile.length; i++) {
      const [[a, y], [b, v]] = [profile[i - 1], profile[i]]
      for (let s = 0; s < 4; s++)
        k.at(0, 0, 0, (s * Math.PI) / 2, () =>
          sheet(
            k,
            [
              [-a, y, a],
              [a, y, a],
              [b, v, b],
              [-b, v, b],
            ],
            copper
          )
        )
    }
    k.cyl(0, top + 3.95, 0, 0.05, 0.2, 0.5, copper, 6)
  })
}

/** Stone porch for cars: three arches on paired columns, one opening at each end. */
function porch(k: Kit, a: Vec2, b: Vec2, inner: [Vec2, Vec2]) {
  const base = 0.62,
    top = 8.9,
    w = Math.hypot(b[0] - a[0], b[1] - a[1]),
    span = 3.9,
    spring = 4.6,
    crown = spring + span / 2,
    xs = [w / 2 - 5.05, w / 2, w / 2 + 5.05]
  const joints = (l: number, r: number) => {
    for (let y = base + 0.75; y < top - 1.2; y += 0.62) panel(k, (l + r) / 2, y, 0.006, r - l, 0.035, '#b9a88c')
  }
  k.at(a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
    const ends = [xs[0] - span / 2, xs[2] + span / 2]
    // Both faces of the arcade, then the soffits between them
    for (const [z, turn] of [
      [0, 0],
      [-1.1, Math.PI],
    ])
      k.at(turn ? w : 0, 0, z, turn, () => {
        wall(k, [0, 0], [w, 0], [crown, top + 0.15], lime)
        wall(k, [0, 0], [ends[0], 0], [low, crown], lime)
        wall(k, [ends[1], 0], [w, 0], [low, crown], lime)
        for (const [i, x] of xs.entries()) {
          const curve = arch(x, spring, span, span / 2, ellipse, 13)
          spandrel(k, curve, crown, 0, lime)
          if (!turn) ribbon(k, curve, 0.45, 0.02, 0.06, 'portland:#dcc9a9')
          if (i) panel2(k, xs[i - 1] + span / 2, x - span / 2, spring, crown)
        }
      })
    for (const x of xs) {
      const curve = arch(x, spring, span, span / 2, ellipse, 13)
      for (let i = 1; i < curve.length; i++) {
        const [[p, q], [r, s]] = [curve[i - 1], curve[i]]
        sheet(
          k,
          [
            [p, q, -1.1],
            [r, s, -1.1],
            [r, s, 0],
            [p, q, 0],
          ],
          lime
        )
      }
    }
    for (const x of ends) {
      const s = x < w / 2 ? 1 : -1
      k.at(x, 0, s > 0 ? 0 : -1.1, (s * Math.PI) / 2, () => wall(k, [0, 0], [1.1, 0], [low, spring], lime))
    }
    // Paired Doric columns below an impost block
    for (const x of [(xs[0] + xs[1]) / 2, (xs[1] + xs[2]) / 2]) {
      k.box(x, spring - 0.28, -0.55, 1.35, 0.56, 1.3, lime)
      k.box(x, spring - 0.68, -0.55, 1.15, 0.24, 1.12, lime)
      for (const u of [-0.3, 0.3])
        for (const z of [-0.22, -0.88]) {
          k.cyl(x + u, (base + spring - 0.8) / 2, z, 0.23, 0.29, spring - 0.8 - base, lime, 8)
          k.box(x + u, base + 0.02, z, 0.62, 0.2, 0.62, lime)
        }
      k.at(x, 5.6, 0.32, 0, () => {
        k.cyl(0, 0, 0, 0.24, 0.1, 0.5, ink, 6)
        k.rod(0, -0.25, 0, 0, -0.5, -0.3, 0.03, ink, 5)
      })
    }
    joints(0, ends[0])
    joints(ends[1], w)
    band(k, w, top - 0.42, 0.62, 0.05, 'portland:#dcc9a9')
    k.sign(w / 2, top - 0.42, 0.065, 8.6, 0.46, 'UNIVERSITY ARMS HOTEL', '#dccfb4', '#6d5f49')
    for (let i = 0; i <= 16; i++) k.box(0.2 + (i * (w - 0.4)) / 16, top + 0.02, 0.2, 0.24, 0.2, 0.4, lime)
    band(k, w + 0.4, top + 0.24, 0.24, 0.55, lime, -0.4)
    for (let i = 0; i <= 26; i++) k.cyl((i * w) / 26, top + 0.62, 0.35, 0.09, 0.2, 0.3, copper, 4)
    k.box(w / 2, top + 0.44, 0.35, w + 0.6, 0.14, 0.2, copper)
  })
  // Ends towards Park Terrace and the Piece
  for (const [p, q] of [
    [inner[0], a],
    [b, inner[1]],
  ]) {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]),
      mouth = { x: l / 2, w: 3.3, sill: low, head: 5.7, depth: 1 }
    wall(k, p, q, [low, top + 0.15], lime, {
      holes: [mouth],
      lining: '#d8c7a8',
      trim: () => {
        for (const s of [-1, 1]) k.box(l / 2 + s * 1.95, 5.95, 0.03, 0.5, 0.9, 0.08, lime, 0, 0, s * 0.25)
        k.box(l / 2, 6.05, 0.16, 0.6, 1.15, 0.34, lime)
        band(k, l, top + 0.24, 0.24, 0.55, lime)
        k.box(l / 2, top + 0.44, 0.35, l, 0.14, 0.2, copper)
      },
    })
    wall(k, q, p, [5.7, top + 0.15], lime)
  }
  // Floor of the drive
  terrain(k, () => k.convexGround([inner[0], a, b, inner[1]], -0.012, 'asphalt:#c6c1b7'))
  const roof: P3[] = [a, b, inner[1], inner[0]].map(([x, z]): P3 => [x, top + 0.3, z]),
    crest: P3[] = [0.28, 0.72, 0.72, 0.28].map((t, i): P3 => {
      const [p, q] = i < 2 ? [a, b] : [inner[0], inner[1]]
      const [x, z] = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]
      return [i < 2 ? x + 2.6 : x - 0.2, 10.1, z]
    })
  for (let i = 0; i < 4; i++) sheet(k, [roof[i], roof[(i + 1) % 4], crest[(i + 1) % 4], crest[i]], copper)
  sheet(k, crest, copper)
  // Vault over the drive, seen from below
  sheet(
    k,
    [inner[0], inner[1], b, a].map(([x, z]): P3 => [x, 7.4, z]),
    '#e3d6bf'
  )
}
const panel2 = (k: Kit, l: number, r: number, from: number, to: number) =>
  wall(k, [l, 0], [r, 0], [from, to], lime)

const block: BuildingDetail = {
  id: 'w970372393',
  name: 'University Arms',
  aliases: ['University Arms Hotel'],
  view: [504.5, 231.5, 516.3, 221.3, 5],
  eaves: 16,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 40) return false
    const [sin, cos] = [Math.sin(yaw), Math.cos(yaw)]
    // X runs along the Piece front from Regent Street, +Z faces the Piece
    const r = site.points.map(([x, z]): Vec2 => {
      const [u, v] = [x - 554.9, z - 165.3]
      return [u * cos - v * sin, u * sin + v * cos]
    })
    k.at(554.9, 0, 165.3, yaw, () => {
      oldBlock(k, r)
      oldRange(k, r)
      newWings(k, r)
      porch(k, r[1], r[2], [r[0], r[3]])
    })
    return true
  },
}

/** The tall grey block of the 1920s, with two bows, balconies and three turrets. */
function oldBlock(k: Kit, r: Vec2[]) {
  const top = 16.5,
    left = -19.4
  const main: Omit<Floor, 'at'>[] = [
    { w: 1.15, sill: 1.9, head: 5.4, look: [3, 6], over: 'round', stone: lime, thin: true },
    { w: 1.05, sill: 7.2, head: 9.5, look: 2, thin: true },
    { w: 1.05, sill: 10.5, head: 12.4, look: 2, thin: true },
    { w: 1.05, sill: 13.6, head: 15.4, look: 2, thin: true },
  ]
  const cellar: Omit<Floor, 'at'> = { w: 1.1, sill: 0, head: 0.75, look: [2, 1], ledge: false, thin: true }
  const run = (p: Vec2, q: Vec2, at: number[], from = low) =>
    front(k, p, q, [from, top], grey, {
      floors: [...main, cellar].filter((f) => f.sill > from).map((f) => ({ ...f, at })),
      trim: (w) => {
        if (from < 0) {
          band(k, w, 5.95, 0.3, 0.1, lime)
          band(k, w, 1.25, 0.2, 0.08, lime)
          for (const y of [2.2, 2.9, 3.6, 4.3, 5]) panel(k, w / 2, y, 0.005, w, 0.04, '#8f8672')
        }
        band(k, w, top - 0.15, 0.4, 0.3, lime)
      },
    })
  const start: Vec2 = [left, r[16][1] - 0.35]
  run(start, r[17], [1.1, 3.1])
  run(r[21], r[22], [1.2, 3.2])
  run(r[26], r[27], [1.6, 4.4, 6.3, 8.2, 11, 12.9, 14.8])
  for (const [a, b] of [
    [17, 21],
    [22, 26],
  ]) {
    bow(k, r.slice(a, b + 1), 13.1, grey, main.slice(0, 3))
    run(r[a], r[b], [1.1, 2.2, 3.3], 13.1)
    rail(k, r.slice(a, b + 1), 13.25)
  }
  // Long balcony at the third floor, then smaller ones
  const face = (x: number) => r[26][1] + ((r[27][1] - r[26][1]) * (x - r[26][0])) / (r[27][0] - r[26][0])
  for (const [a, b, y] of [
    [3.2, 10.6, 13.3],
    [-1.2, 0.5, 7],
  ]) {
    k.box((a + b) / 2, y - 0.08, (face(a) + face(b)) / 2 + 0.45, b - a, 0.16, 0.95, lime, 0, 0.149)
    rail(
      k,
      [
        [a, face(a)],
        [a + 0.1, face(a) + 0.85],
        [b + 0.1, face(b) + 0.85],
        [b, face(b)],
      ],
      y
    )
  }
  for (const i of [17, 22]) k.at(r[i][0] - 0.3, 0, r[i][1] + 0.1, 0.149, () => downpipe(k, 0, 0, 16))
  // North-east end with a single-storey bow, and Park Terrace
  run(r[27], r[28], [])
  const end: Vec2[] = [r[28], r[35]]
  run(end[0], end[1], spread(4, 0, 10.3))
  for (let i = 28; i < 35; i++) {
    const [p, q] = [r[i], r[i + 1]],
      l = Math.hypot(q[0] - p[0], q[1] - p[1])
    front(k, p, q, [low, 5.6], lime, {
      floors: l > 1.2 ? [{ at: [l / 2], w: l - 0.55, sill: 1.4, head: 4.5, look: [2, 4], thin: true }] : [],
      trim: () => band(k, l + 0.05, 5.5, 0.3, 0.2, lime),
    })
  }
  deck(k, r.slice(28, 36), 5.6)
  run(r[35], r[36], spread(4, 0, 12.7))
  run(r[36], r[37], spread(4, 0, 11.4))
  wall(k, r[37], r[38], [low, top], grey)
  const back: Vec2[] = [
    [-2, 0],
    [-2, 6],
    [left, 6],
  ]
  wall(k, r[38], back[0], [low, top], grey)
  wall(k, back[0], back[1], [13, top], grey)
  wall(k, back[1], back[2], [15, top], grey)
  wall(k, back[2], start, [12, top], grey)
  deck(k, [start, r[17], r[21], r[22], r[26], r[27], r[28], r[35], r[36], r[37], r[38], ...back], top - 0.1)
  // Attic storey behind the parapet, under a copper edge
  const attic: Vec2[] = [
    [-14.6, 28.6],
    [9.6, 25.1],
    [8.8, 3.4],
    [0.6, 3.4],
    [0.6, 8],
    [-14.6, 8],
  ]
  attic.forEach((p, i) => {
    const q = attic[(i + 1) % attic.length],
      l = Math.hypot(q[0] - p[0], q[1] - p[1])
    front(k, p, q, [top - 0.1, 18.7], 'paintedStock:#e6dfcf', {
      floors:
        l > 6 && i < 2
          ? [
              {
                at: spread(Math.round(l / 2.7), 0, l),
                w: 1.3,
                sill: 16.95,
                head: 18.4,
                look: [2, 2],
                thin: true,
                ledge: false,
              },
            ]
          : [],
      trim: () => band(k, l + 0.1, 19, 0.75, 0.25, copper),
    })
  })
  deck(k, attic, 19.3, copper)
  turret(k, -17.3, 28.9, 2.05, top - 0.2)
  turret(k, 11.9, 23.9, 2.05, top - 0.2)
  turret(k, 9.2, 3.1, 2.05, top - 0.2)
}

/** Older grey range beside it: slate roof, dormers and a pediment over a bowed bay. */
function oldRange(k: Kit, r: Vec2[]) {
  const eaves = 12.6,
    [a, b] = [r[11], r[12]],
    right: Vec2 = [-19.4, r[16][1] - 0.35],
    w = Math.hypot(b[0] - a[0], b[1] - a[1])
  const arches: Omit<Floor, 'at'> = {
    w: 1.15,
    sill: 1,
    head: 4.3,
    look: [3, 5],
    over: 'round',
    stone: lime,
    thin: true,
  }
  const upper = (at: number[]): Floor[] => [
    { at, w: 1.05, sill: 6.1, head: 8.4, look: 2, thin: true },
    { at, w: 1.05, sill: 9.6, head: 11.4, look: 2, thin: true },
  ]
  front(k, a, b, [low, eaves], grey, {
    floors: [{ ...arches, at: [1.7, 3.6, 6.2, 8] }, ...upper([1.9, 3.7, 6.6]), ...upper([9.9])],
    trim: () => {
      band(k, w, 5.1, 0.25, 0.08, lime)
      band(k, w, eaves, 0.36, 0.45, paint)
      for (let x = 0.2; x < w; x += 0.85) k.box(x, eaves - 0.24, 0.2, 0.18, 0.16, 0.36, paint)
      for (const x of [0.25, 5]) downpipe(k, x, 0, eaves - 0.3)
    },
  })
  front(k, b, r[16], [9.6, eaves], grey, {
    floors: [{ at: [2.15], w: 1.7, sill: 9.9, head: 11.7, look: [3, 3], thin: true }],
  })
  bow(k, r.slice(12, 17), 9.6, grey, [arches, { sill: 6.1, head: 8.4, look: 2, thin: true }])
  front(k, r[16], right, [low, eaves], grey, { floors: upper([1.05]) })
  // Pediment over the bow
  const mid: Vec2 = [(b[0] + right[0]) / 2 - 0.3, (b[1] + right[1]) / 2]
  k.at(mid[0], 0, mid[1], Math.atan2(b[1] - right[1], right[0] - b[0]), () => {
    gablet(k, 0, eaves, 0.05, 7.6, 2.9, 8, grey, paint)
    const light = arch(0, eaves + 0.55, 1.5, 0.75, ellipse, 9)
    for (let i = 1; i < light.length; i++)
      k.tri([0, eaves + 0.55, 0.08], [...light[i], 0.08], [...light[i - 1], 0.08], glass)
    ribbon(k, light, 0.12, 0.08, 0.08, paint)
    k.box(0, eaves, 0.18, 7.6, 0.24, 0.36, paint)
  })
  body(k, {
    plan: [a, right, [-19.4, 23.6], [-36.8, 23.6]],
    foot: low,
    roof: [
      [-0.03, eaves + 0.1],
      [0.55, 15.6],
      [1, 15.6],
    ],
    side: grey,
    rear: false,
  })
  k.at(a[0], 0, a[1], Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
    dormer(k, [3, 13.3, -1.4], [1.5, 1.5, 2.2], { look: [2, 3] })
    dormer(k, [7.3, 13.3, -1.4], [2.3, 1.5, 2.2], { look: [4, 3] })
    stacks(k, grey, [[10.6, 2.6, 12.6, 17.4, 2]])
  })
  // Pale block behind, with blind lunettes above its top windows
  front(k, [-36.8, 23.6], [-19.4, 23.6], [13.5, 18], pale, {
    floors: [{ at: spread(5, 0.5, 17), w: 1.1, sill: 15.7, head: 16.6, look: 2, thin: true }],
    trim: (l) => {
      for (const x of [3.6, 8.7, 13.8]) {
        const curve = arch(x, 16.9, 2.6, 0.75, segment, 9)
        for (let i = 1; i < curve.length; i++)
          k.tri([x, 16.9, 0.02], [...curve[i], 0.02], [...curve[i - 1], 0.02], paint)
      }
      band(k, l, 18, 0.2, 0.25, lime)
    },
  })
}

/** Pale brick wings of 2018 along the Piece, Regent Street and Park Terrace. */
function newWings(k: Kit, r: Vec2[]) {
  const thin = true,
    street = 15.2,
    high = 15.9
  // Recessed front with stone columns and an iron veranda
  const [a, b] = [r[10], r[11]],
    w = b[0] - a[0],
    xs = spread(4, 0.2, w - 0.2),
    tall = 17.4
  front(k, a, b, [low, tall], pale, {
    floors: [
      { at: xs, w: 1.7, sill: 0.35, head: 3.7, look: [4, 4], ledge: lime, thin, deep: 0.35 },
      { at: xs, w: 1.25, sill: 5.2, head: 7.5, look: 3, thin },
      { at: xs, w: 1.25, sill: 8.9, head: 10.8, look: 2, thin },
      { at: xs, w: 1.25, sill: 11.9, head: 13.7, look: 2, thin },
      { at: xs, w: 1.25, sill: 14.9, head: 16.2, look: 2, thin },
    ],
    trim: () => {
      k.box(w / 2, 4.35, 0.3, w, 0.85, 0.6, lime)
      k.box(w / 2, 4.82, 0.7, w, 0.14, 1.4, lime)
      for (let i = 0; i <= 4; i++)
        for (const s of i % 4 ? [-0.28, 0.28] : [i ? -0.35 : 0.35])
          k.cyl((i * w) / 4 + s, 2.05, 0.38, 0.19, 0.23, 3.75, lime, 8)
      rail(
        k,
        [
          [0.1, 1.3],
          [w - 0.1, 1.3],
        ],
        4.9
      )
      for (let i = 0; i <= 4; i++) {
        const x = 0.15 + (i * (w - 0.3)) / 4
        for (const s of [-0.12, 0.12]) k.rod(x + s, 4.9, 1.3, x + s, 8.1, 1.3, 0.035, leafy, 5)
        if (i < 4) {
          const curve = arch(x + (w - 0.3) / 8, 7.4, (w - 0.3) / 4 - 0.2, 0.55, segment, 7)
          for (let j = 1; j < curve.length; j++) k.rod(...curve[j - 1], 1.3, ...curve[j], 1.3, 0.03, leafy, 4)
        }
      }
      sheet(
        k,
        [
          [0, 8.1, 1.55],
          [w, 8.1, 1.55],
          [w, 8.65, 0.02],
          [0, 8.65, 0.02],
        ],
        copper
      )
      sheet(
        k,
        [
          [0, 8.08, 0.02],
          [w, 8.08, 0.02],
          [w, 8.08, 1.55],
          [0, 8.08, 1.55],
        ],
        leafy
      )
      band(k, w, tall, 0.4, 0.45, lime)
      downpipe(k, w - 0.2, 8.8, tall - 0.3)
    },
  })
  // Pavilion on the corner of Regent Street: a bowed bay below a great arched window
  const [p5, p9] = [r[5], r[9]],
    line = r.slice(5, 10),
    base = 0.35
  const levels: Omit<Floor, 'at' | 'w'>[] = [
    { sill: base + 0.9, head: base + 3.4, look: [3, 4], over: 'round', stone: lime, thin },
    { sill: base + 4.6, head: base + 6.9, look: 2, thin },
    { sill: base + 8.1, head: base + 9.9, look: 2, thin },
  ]
  line.slice(1).forEach((q, i) => {
    const p = line[i],
      l = Math.hypot(q[0] - p[0], q[1] - p[1])
    front(k, p, q, [low, 11.4], pale, {
      floors: l > 1.5 ? levels.map((f) => ({ ...f, at: [l / 2], w: 1.35 })) : [],
      trim: () => {
        band(k, l + 0.05, 4.4, 0.26, 0.1, lime)
        k.box(l / 2, 11.45, 0.12, l + 0.15, 0.24, 0.34, lime)
        k.box(l / 2, 12.3, 0.05, l + 0.1, 0.14, 0.26, lime)
        for (let x = 0.15; x < l; x += 0.5) k.cyl(x, 11.9, 0.05, 0.07, 0.1, 0.7, lime, 5)
      },
    })
  })
  deck(k, line, 11.5, lime)
  const great = arch(4.3, 14.4, 3.7, 1.5, ellipse, 13)
  front(k, p5, p9, [11.4, high + 0.3], pale, {
    trim: (l) => {
      for (let i = 1; i < great.length; i++) {
        const [[x, y], [u, v]] = [great[i - 1], great[i]]
        k.tri([x, 11.9, 0.02], [u, 11.9, 0.02], [u, v, 0.02], glass)
        k.tri([x, 11.9, 0.02], [u, v, 0.02], [x, y, 0.02], glass)
      }
      ribbon(k, great, 0.24, 0.05, 0.12, lime)
      for (const x of [2.45, 3.55, 5.05, 6.15]) k.box(x, 13.3, 0.05, 0.14, 2.9, 0.08, paint)
      for (const y of [13, 14.3]) k.box(4.3, y, 0.05, 3.7, 0.16, 0.08, paint)
      band(k, l, high + 0.3, 0.4, 0.5, lime)
      gablet(k, 4.3, high + 0.4, 0.3, 6, 1.9, 6, pale, lime)
    },
  })
  const pair = (l: number) => (l > 6 ? [l * 0.27, l * 0.7] : [l / 2])
  const stack4 = (at: number[]): Floor[] => [
    { at, w: 1.35, sill: base + 0.8, head: base + 3.2, look: [3, 4], over: 'arch', stone: lime, thin },
    { at, w: 1.25, sill: base + 4.5, head: base + 6.8, look: 2, thin },
    { at, w: 1.25, sill: base + 8, head: base + 9.8, look: 2, thin },
    { at, w: 1.25, sill: base + 11.6, head: base + 13.2, look: 2, flat: true },
  ]
  const plain = (p: Vec2, q: Vec2, at: number[], eaves: number, from = low) =>
    front(k, p, q, [from, eaves], pale, {
      floors: stack4(at).filter((f) => f.sill > from && f.head < eaves),
      trim: (l) => {
        if (from < 0) band(k, l, 4.4, 0.26, 0.1, lime)
        band(k, l, eaves, 0.42, 0.5, lime)
        if (l > 5) downpipe(k, 0.3, 0.3, eaves - 0.3)
      },
    })
  plain(r[4], p5, [], high + 0.3)
  plain(r[3], r[4], pair(7.5), high + 0.3)
  plain(p9, r[10], [1.5], high + 0.3)
  // Regent Street, over and beside the porch
  const corner = r[39],
    porch: Vec2[] = [corner, r[0], r[3]]
  plain(porch[0], porch[1], spread(3, 0, 9.9), street)
  front(k, porch[1], porch[2], [low, street], pale, {
    floors: [
      { at: spread(5, 0, 18), w: 1.2, sill: 11.4, head: 12.9, look: 2, thin },
      {
        at: spread(3, 1.4, 16.5),
        w: 2.4,
        sill: 0.9,
        head: 4.8,
        look: [4, 5],
        over: 'round',
        stone: lime,
        thin,
      },
    ],
    trim: (l) => band(k, l, street, 0.42, 0.5, lime),
  })
  // Park Terrace
  const end: Vec2 = [-2, 0]
  plain(end, corner, spread(14, 0.5, 55.5), street)
  body(k, {
    plan: [end, corner, [-58.4, 13], [-2, 13]],
    foot: low,
    roof: [
      [-0.02, street],
      [0.45, 17.5],
      [1, 17.3],
    ],
    side: pale,
    right: street - 0.2,
    rear: false,
  })
  k.at(0, 0, 0, Math.PI, () => {
    for (const x of spread(7, 4, 56)) dormer(k, [x, 15.6, -1.1], [1.2, 1.35, 1.9], { look: [2, 2] })
  })
  // Regent Street wing and pavilion roofs behind the cornices
  body(k, {
    plan: [r[0], r[3], [-50.4, 27.6], [-50.4, 9.9]],
    foot: low,
    roof: [
      [-0.04, street],
      [0.45, 17.3],
      [1, 17.3],
    ],
    side: pale,
    left: street,
    rear: false,
  })
  roofOf(k, [r[3], r[4], p5, p9, [-51.4, 27.6]], high + 0.4, 18.2)
  deck(
    k,
    [
      [-51.4, 27.6],
      [-51.4, a[1]],
      [-36.8, b[1]],
      [-36.8, 13],
      [-50.4, 13],
    ],
    tall,
    felt
  )
  deck(
    k,
    [
      [-36.8, 23.6],
      [-19.4, 23.6],
      [-19.4, 6],
      [-2, 6],
      [-2, 13],
      [-36.8, 13],
    ],
    17.9,
    felt
  )
  wall(k, [-36.8, b[1]], [-36.8, 23.6], [low, tall], pale)
  wall(k, [-51.4, 27.6], a, [15, tall], pale)
  for (const [x, z] of [
    [-50.4, 30.5],
    [-37.6, 29.5],
  ])
    k.at(x, 0, z, 0, () => stacks(k, pale, [[0, 0, 15, 20.6, 2]]))
}

/** Slate slopes from any convex ring up to a small level top. */
function roofOf(k: Kit, ring: Vec2[], low: number, top: number) {
  const n = ring.length,
    c = ring.reduce<Vec2>((s, p) => [s[0] + p[0] / n, s[1] + p[1] / n], [0, 0])
  const crown = ring.map(([x, z]): Vec2 => [x + (c[0] - x) * 0.7, z + (c[1] - z) * 0.7])
  ring.forEach((p, i) => {
    const j = (i + 1) % n
    sheet(
      k,
      [
        [p[0], low, p[1]],
        [ring[j][0], low, ring[j][1]],
        [crown[j][0], top, crown[j][1]],
        [crown[i][0], top, crown[i][1]],
      ],
      slate
    )
  })
  deck(k, crown, top)
}

export default block
