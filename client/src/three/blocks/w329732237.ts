import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  brickFace,
  laneApron,
  lead,
  oakGrey,
  oakPost,
  oakShade,
  oakWarm,
  wesleyStone,
} from '../regional/wesleyCourt'
import { elevation, opening, panel, sheet, type Point } from './botolphMasonry'
import type { BuildingDetail } from './types'

// The Rank Building of 1973, refaced and raised by two floors for West Court
// by Níall McLaughlin Architects in 2015 to 2017. Nine oak frames stand
// between buff brick piers over a plinth of split Clipsham fins.
// https://architecturetoday.co.uk/?p=98102 (Nick Kane and Peter Cook, 2017)
// https://commons.wikimedia.org/wiki/File:The_Rank_Building,_Jesus_Lane,_Cambridge_-_geograph.org.uk_-_8137622.jpg (August 2025)
// https://www.cowpergriffith.co.uk/wesley-college/ (2017, east bays and court tower)
const buff = 'stock:#e9e2d2',
  clipsham = 'portland:#ecd9b8',
  rail = 'metal:#77694f',
  dark = 'metal:#3d3a37',
  glass = 'glass:#262d30',
  curtain = 'glass:#7d8788'
const roof = 11.9,
  pierTop = 10.7,
  balcony = 1.4,
  bays = 9
const both = [-1, 1]

function noise(n: number) {
  const s = Math.sin(n * 127.1) * 43758.5453
  return s - Math.floor(s)
}

// Three split blocks stand on a sawn foot. Both edges are sawn straight and
// level with the brick piers. The narrow face between them is broken and
// swells up to 3 cm forward, in facets a few centimetres across.
export function fin(k: Kit, x: number, seed: number, foot: number) {
  const w = 0.112,
    back = -0.31,
    top = 3.13
  const l = x - w / 2,
    r = x + w / 2
  const cheek = 'portland:#d2bd9b'
  const lit = k.scope === 'district'
  for (const [a, b, tone] of [
    [foot, 0.3, 0.84],
    [0.3, top, 1],
  ]) {
    const deep = lit ? 0.72 * tone : 1,
      near = lit ? tone : 1
    for (const s of both) {
      const u = s < 0 ? l : r
      const ring: Point[] = [
        [u, a, back],
        [u, a, 0],
        [u, b, 0],
        [u, b, back],
      ]
      const light = [deep, near, near, deep]
      const order = s < 0 ? [0, 1, 2, 3] : [1, 0, 3, 2]
      const uv = (n: number): Vec2 => [ring[n][2], ring[n][1]]
      for (const m of [1, 2]) {
        const f = [order[0], order[m], order[m + 1]]
        k.tri(
          ring[f[0]],
          ring[f[1]],
          ring[f[2]],
          cheek,
          [uv(f[0]), uv(f[1]), uv(f[2])],
          [light[f[0]], light[f[1]], light[f[2]]]
        )
      }
    }
  }
  panel(k, x, (foot + 0.3) / 2, 0, w, 0.3 - foot, clipsham, 0.78, 0.86)
  const block = (top - 0.3) / 3,
    steps = 13
  for (let b = 0; b < 3; b++) {
    const low = 0.3 + b * block
    // Four nodes across. The two inside wander, the edges stay put.
    const row = (j: number): { p: Point; light: number }[] => {
      const bed = j === 0 || j === steps
      const n = (c: number) => noise(seed + 31.7 * b + 5.3 * j + 1.9 * c)
      const y = low + (block * j) / steps
      return [0, 1, 2, 3].map((c) => {
        const edge = c === 0 || c === 3
        return {
          p: [
            edge ? (c ? r : l) : x + (c - 1.5) * 0.042 + 0.02 * (n(c) - 0.5),
            edge || bed ? y : y + 0.036 * (n(c + 7) - 0.5),
            edge ? 0 : bed ? -0.012 : 0.034 * n(c + 3) - 0.004,
          ],
          light: !lit ? 1 : bed ? 0.72 : 0.78 + 0.42 * n(c + 11),
        }
      })
    }
    for (let j = 0; j < steps; j++) {
      const p = row(j),
        q = row(j + 1)
      for (let c = 0; c < 3; c++)
        for (const [u, v, t] of [
          [p[c], p[c + 1], q[c + 1]],
          [p[c], q[c + 1], q[c]],
        ])
          k.tri(u.p, v.p, t.p, clipsham, undefined, [u.light, v.light, t.light])
    }
  }
}

// Shallow scallops, cut into the back of each recess between the fins.
function flutes(k: Kit, x: number, w: number, foot: number) {
  const n = 6,
    d = w / n
  panel(k, x, (foot + 0.3) / 2, -0.24, w, 0.3 - foot, clipsham, 0.7, 0.86)
  for (let i = 0; i < n; i++) {
    const l = x - w / 2 + i * d
    for (const [a, b, p, q, s] of [
      [l, l + d / 2, -0.285, -0.325, 0.8],
      [l + d / 2, l + d, -0.325, -0.285, 1],
    ])
      sheet(k, [a, 0.3, p], [b, 0.3, q], [b, 3.13, q], [a, 3.13, p], clipsham, s, s * 0.72)
  }
}

function plinth(k: Kit, bay: number, f: number, foot: number) {
  const pitch = (f - 0.112) / 8
  const x = (i: number) => (i - 4) * pitch
  // The second bay from the west has a service door in place of one fin.
  // Dark slots light the ground floor in the last two bays.
  const door = bay === 1,
    slots = bay > 6
  for (let i = 0; i <= 8; i++) if (!door || i !== 3) fin(k, x(i), bay * 131 + i * 7.3, foot)
  for (let i = 0; i < 8; i++) {
    if (door && (i === 2 || i === 3)) continue
    const mid = x(i + 0.5),
      w = pitch - 0.112
    if (!slots) flutes(k, mid, w, foot)
    else {
      panel(k, mid, (foot + 3.13) / 2, -0.29, w, 3.13 - foot, clipsham, 0.8, 0.72)
      panel(k, mid + 0.04, 1.6, -0.28, 0.2, 2.3, glass)
      k.box(mid + 0.04, 0.44, -0.27, 0.21, 0.03, 0.05, dark)
    }
  }
  if (door) {
    const w = 2 * pitch - 0.112
    panel(k, x(3), (foot + 3.13) / 2, -0.29, w, 3.13 - foot, 'metal:#5b5a55')
    k.box(x(3), 2.62, -0.27, w, 0.05, 0.06, dark)
    for (const s of both) k.box(x(3) + s * (w / 2 - 0.03), 1.6, -0.26, 0.05, 3.1, 0.08, dark)
    k.box(x(3) - w * 0.32, 1.14, -0.25, 0.035, 0.3, 0.05, 'metal:#b7b6b0')
  }
  // Metal drip and the oak sill of the first floor.
  k.box(0, 3.175, -0.145, f, 0.075, 0.41, dark)
  k.box(0, 3.24, -0.15, f, 0.07, 0.4, oakGrey)
}

function firstFloor(k: Kit, bay: number, f: number) {
  const pitch = (f - 0.112) / 4
  for (let i = 0; i <= 4; i++) oakPost(k, (i - 2) * pitch, 0.112, 3.27, 6.35, -0.36, 0.03)
  for (let i = 0; i < 4; i++) {
    const x = (i - 1.5) * pitch,
      w = pitch - 0.112
    if (bay > 6) {
      panel(k, x, 4.81, -0.34, w, 3.08, oakWarm, 0.94, 0.72)
      panel(k, x, 4.81, -0.335, 0.012, 3.08, '#6b4a30')
    } else {
      panel(k, x, 4.81, -0.34, w, 3.08, dark)
      panel(k, x, 4.8, -0.33, w - 0.07, 2.98, glass, 1, 0.8)
    }
  }
  sheet(k, [-f / 2, 6.35, -0.36], [-f / 2, 6.35, 0.03], [f / 2, 6.35, 0.03], [f / 2, 6.35, -0.36], '#5e4630')
  k.box(0, 6.405, -0.16, f + 0.02, 0.11, 0.42, oakGrey)
  k.box(0, 6.472, -0.155, f + 0.04, 0.024, 0.45, dark)
}

function balconies(k: Kit, f: number) {
  // Oak posts run past both floors to carry the pergola.
  for (const x of [-f / 2 + 0.065, 0, f / 2 - 0.065])
    oakPost(k, x, x ? 0.13 : 0.11, 6.484, 12.06, -0.24, 0.07, oakShade)
  const half = f / 2 - 0.13 - 0.055
  for (const [deck, head] of [
    [6.76, 8.95],
    [9.3, 11],
  ]) {
    k.box(0, deck - 0.145, -0.73, f, 0.29, 1.34, oakGrey)
    panel(k, 0, (deck + head) / 2, -balcony + 0.02, f, head - deck, dark)
    const pane = (f - 0.3) / 4
    for (let i = 0; i < 4; i++) {
      const x = (i - 1.5) * (pane + 0.06),
        y = (deck + head - 0.22) / 2 + 0.03
      panel(k, x, y, -balcony + 0.05, pane - 0.05, head - deck - 0.34, i % 3 ? glass : curtain, 1, 0.74)
      k.box(x + pane / 2 + 0.03, (deck + head) / 2, -balcony + 0.06, 0.06, head - deck, 0.09, dark)
    }
    for (const s of both) {
      const mid = s * (0.055 + half / 2)
      for (const [y, d] of [
        [deck + 0.09, 0.03],
        [deck + 1.12, 0.042],
      ])
        k.box(mid, y, -0.1, half, d, 0.046, rail)
      for (let i = 0; i < 16; i++)
        k.box(mid + ((i + 0.5) / 16 - 0.5) * half, deck + 0.6, -0.1, 0.013, 1, 0.042, rail)
    }
  }
  // Pale wall head behind the open slats.
  panel(k, 0, (roof + 11) / 2, -balcony + 0.05, f, roof - 11, '#b3a48d')
  k.box(0, 12.11, -0.085, f, 0.1, 0.33, oakGrey)
  k.box(0, 12.172, -0.085, f + 0.03, 0.024, 0.36, dark)
  for (let i = 0; i < 5; i++) k.box(0, 12.07, -0.38 - i * 0.215, f, 0.036, 0.085, oakGrey)
  for (const x of [-f / 2 + 0.05, -f / 4, 0, f / 4, f / 2 - 0.05])
    k.box(x, 11.96, -0.82, 0.07, 0.17, 1.16, oakGrey)
}

function pier(k: Kit, x: number, w: number, base: number) {
  k.box(x, (pierTop + base) / 2, -balcony / 2, w, pierTop - base, balcony, buff)
  k.box(x, pierTop + 0.02, -balcony / 2 + 0.01, w + 0.03, 0.05, balcony, wesleyStone)
  k.box(x, (roof + pierTop) / 2 + 0.1, -0.98, w, roof - pierTop + 0.2, 0.86, buff)
  k.box(x, roof + 0.22, -0.98, w + 0.05, 0.05, 0.92, wesleyStone)
}

function street(k: Kit, w: number, base: number) {
  // Nine frames, with a pier at either end of the row.
  const f = w / (bays + 0.121 * (bays + 1)),
    p = 0.121 * f
  for (let i = 0; i <= bays; i++) pier(k, -w / 2 + p / 2 + i * (f + p), p, base)
  for (let i = 0; i < bays; i++)
    k.at(-w / 2 + p + f / 2 + i * (f + p), 0, 0, 0, () => {
      plinth(k, i, f, base)
      firstFloor(k, i, f)
      balconies(k, f)
    })
}

// Court bays. A tall frame lights the lecture theatre foyer, a smaller one
// holds two floors of rooms. Oak panels fill either side of the windows.
function courtBay(k: Kit, f: number, base: number) {
  const glazed = 0.96
  for (const [low, high, out, wide, lights, bands] of [
    [
      0.08,
      6.45,
      0,
      f,
      [
        [0.24, 2.95],
        [3.6, 6.31],
      ],
      [[2.95, 3.6]],
    ],
    [
      6.68,
      11.74,
      -0.06,
      f - 0.07,
      [
        [7.55, 9.02],
        [10.1, 11.55],
      ],
      [
        [6.8, 7.55],
        [9.02, 10.1],
      ],
    ],
  ] as [number, number, number, number, number[][], number[][]][]) {
    k.at(0, 0, out, 0, () => {
      const h = high - low,
        y = (high + low) / 2
      const d = low < 1 ? 0.55 : 0.5
      panel(k, 0, y, -d + 0.01, wide, h, oakWarm, 0.86, 0.7)
      for (const s of both) {
        k.box(s * (wide / 2 - 0.06), y, -d / 2, 0.12, h, d, '#ad8c62')
        k.box(s * (glazed + 0.055), y, -d / 2 + 0.02, 0.11, h - 0.1, d - 0.04, '#ad8c62')
        const side = (wide / 2 - 0.12 + glazed + 0.11) / 2,
          room = wide / 2 - 0.12 - glazed - 0.11
        const rail = low < 1 ? 3.28 : 9.2
        k.box(s * side, rail, -d / 2 - 0.05, room, low < 1 ? 0.44 : 0.33, d - 0.12, '#a5835b')
        for (const [a, b] of [
          [low + 0.12, rail - 0.2],
          [rail + 0.2, high - 0.12],
        ])
          k.box(s * side, (a + b) / 2, -d + 0.055, room - 0.1, b - a - 0.07, 0.05, '#93683f')
      }
      for (const s of both)
        k.box(
          0,
          s < 0 ? low + 0.05 : high - 0.06,
          -d / 2 + 0.01,
          wide + 0.03,
          s < 0 ? 0.1 : 0.12,
          d + 0.04,
          '#a4917a'
        )
      k.box(0, high + 0.012, -d / 2 + 0.02, wide + 0.05, 0.026, d + 0.07, dark)
      for (const [a, b] of bands) {
        const n = Math.max(2, Math.round((b - a) / 0.2))
        for (let i = 0; i < n; i++) {
          const v = a + ((i + 0.5) * (b - a)) / n
          k.box(0, v, -0.13, 2 * glazed, (b - a) / n - 0.012, 0.09, i % 2 ? '#a98459' : '#b18d62')
        }
      }
      for (const [a, b] of lights) {
        k.box(0, (a + b) / 2, -0.3, 2 * glazed, b - a, 0.04, dark)
        panel(
          k,
          0,
          (a + b) / 2,
          -0.27,
          2 * glazed - 0.09,
          b - a - 0.09,
          low < 1 ? glass : 'glass:#5e7482',
          1,
          0.8
        )
        if (low > 1) panel(k, 0.62, (a + b) / 2, -0.262, 0.56, b - a - 0.12, curtain, 1, 0.8)
      }
    })
  }
  k.box(0, 12, -0.18, f, 0.34, 0.5, oakGrey)
  k.box(0, 12.18, -0.17, f + 0.1, 0.035, 0.58, lead)
  k.box(0, (0.1 + base) / 2, -0.25, f, 0.1 - base, 0.6, 'stone:#a08e7c')
}

function courtPier(k: Kit, x: number, w: number, base: number) {
  k.box(x, (12.05 + base) / 2, -0.45, w, 12.05 - base, 0.5, 'stock:#c9b6a4')
  for (const [a, b] of [
    [6.06, 6.7],
    [9.27, 9.9],
    [11.5, 12.21],
  ])
    k.box(x, (a + b) / 2, -0.42, w + 0.02, b - a, 0.56, wesleyStone)
}

// The stair tower stands proud of the court bays, with an oak lantern on top.
function tower(k: Kit, w: number, base: number, floor: number) {
  const deep = 5.9,
    top = 12.02
  brickFace(k, w, base, top, [opening(0, 1.5, floor, 2.55, 0.34)], 'brick:#a98f85')
  for (const s of both) k.at((s * w) / 2, 0, -0.6, (s * Math.PI) / 2, () => brickFace(k, 1.2, base, top))
  for (const s of both) {
    k.box(s * 0.36, 1.27 + floor / 2, -0.31, 0.68, 2.5 - floor, 0.05, dark)
    panel(k, s * 0.36, 1.28 + floor / 2, -0.28, 0.5, 2.24 - floor, glass)
    k.box(s * 0.09, 1.2, -0.24, 0.03, 0.9, 0.05, 'metal:#b7b6b0')
  }
  k.box(0.02, 2.82, 0.005, 1.8, 0.52, 0.08, wesleyStone)
  k.sign(0.02, 2.82, 0.049, 0.5, 0.36, '5', 'transparent', '#4e4a44', 0, {
    font: 'Georgia,serif',
    height: 0.74,
    weight: 400,
    border: false,
  })
  // The four sides of the lantern above the brickwork and the main roof.
  k.box(0, top + 0.05, -deep / 2, w + 0.05, 0.1, deep + 0.05, dark)
  const lantern = (width: number, lights: number) => {
    const h = 3.52,
      y = top + 0.1 + h / 2
    panel(k, 0, y, -0.2, width, h, 'glass:#46606c', 1, 0.7)
    for (let i = 0; i <= lights; i++) {
      const end = !i || i === lights
      const x = (i / lights - 0.5) * (width - 0.3)
      k.box(x, y, -0.1, end ? 0.3 : 0.12, h, 0.32, '#b39a75')
    }
    for (const s of both) k.box(0, y + s * (h / 2 - 0.08), -0.09, width, 0.16, 0.32, '#b39a75')
  }
  lantern(w - 0.2, 3)
  k.at(0, 0, -deep, Math.PI, () => lantern(w - 0.2, 3))
  for (const s of both)
    k.at((s * w) / 2 - s * 0.1, 0, -deep / 2, (s * Math.PI) / 2, () => lantern(deep - 0.2, 5))
  k.box(0, top + 3.7, -deep / 2, w + 0.08, 0.15, deep + 0.08, dark)
}

function court(k: Kit, w: number, base: number, grade: (x: number) => number) {
  const left = -w / 2,
    f = (w - 4.6) / (6 + 7 * 0.115),
    p = 0.115 * f
  courtPier(k, left + 0.18, 0.36, base)
  k.at(left + 0.36 + 2.1, 0, 0, 0, () => tower(k, 4.2, base, grade(left + 2.4)))
  for (let i = 0; i <= 6; i++) courtPier(k, left + 4.6 + p / 2 + i * (f + p), p, base)
  for (let i = 0; i < 6; i++)
    k.at(left + 4.6 + p + f / 2 + i * (f + p), 0, -0.02, 0, () => courtBay(k, f, base))
}

const model: BuildingDetail = {
  id: 'w329732237',
  name: 'Rank Building, West Court',
  view: [281, -509, 280, -521.3, 5.2],
  mass(k, site) {
    const p = site.points
    const front = (t: number, d: number): Point => {
      // Along the street front, then back into the plan. Used by the flat roof.
      const [a, b] = [p[5], p[0]]
      const w = Math.hypot(b[0] - a[0], b[1] - a[1])
      const dx = (b[0] - a[0]) / w,
        dz = (b[1] - a[1]) / w
      return [a[0] + t * w * dx + d * dz, roof, a[1] + t * w * dz - d * dx]
    }
    laneApron(k, p[5], p[0])
    elevation(k, site, p[5], p[0], (w, base) => street(k, w, base))
    elevation(k, site, p[1], p[2], (w, base, grade) => court(k, w, base, grade))
    const plain = (a: Vec2, b: Vec2, from: number, to: number, high = roof + 0.25) =>
      elevation(k, site, a, b, (w, base) => {
        const x = (from - to) / 2,
          run = w - from - to
        k.box(x, (high + base) / 2, -0.13, run, high - base, 0.26, buff)
        k.box(x, high + 0.02, -0.14, run, 0.05, 0.32, wesleyStone)
      })
    // East party wall, seen above the lower Gutteridge roof, and the west return.
    plain(p[0], p[1], balcony, 0.02)
    plain(p[4], p[5], 0, balcony)
    // Oak link at the west end of the court with its garden door.
    plain(p[2], p[3], 0.2, 0)
    elevation(k, site, p[3], p[4], (w, base) => {
      k.box(0, (roof + base) / 2, -0.13, w, roof - base, 0.26, buff)
      k.at(-w / 2 + 1.2, 0, 0, 0, () => {
        for (let i = 0; i < 11; i++)
          k.box((i - 5) * 0.215, (9.4 + base) / 2, 0.03, 0.206, 9.4 - base, 0.07, i % 2 ? '#a98459' : '#b08b60')
        k.box(0, 9.44, 0.03, 2.42, 0.09, 0.14, lead)
        for (const s of both) {
          k.box(0.3 + s * 0.4, 1.17, 0.075, 0.77, 2.3, 0.05, '#8d623c')
          panel(k, 0.3 + s * 0.4, 1.3, 0.105, 0.11, 1.5, glass)
        }
      })
    })
    // Single-ply roof inside the parapets, then two low plant housings.
    const grey = 'metal:#9a9c99'
    const [A, B] = [front(0, balcony), front(1, balcony)]
    const [C, D, E, F] = [p[1], p[2], p[3], p[4]].map(([x, z]): Point => [x, roof, z])
    // The step in the north-west corner splits the plan into two strips.
    const S = front((E[0] - p[5][0]) / (p[0][0] - p[5][0]), balcony)
    k.tri(S, B, C, grey)
    k.tri(S, C, D, grey)
    k.tri(S, D, E, grey)
    k.tri(A, S, E, grey)
    k.tri(A, E, F, grey)
    const [x, , z] = front(0.42, 6.4)
    k.at(x, 0, z, Math.atan2(p[5][1] - p[0][1], p[0][0] - p[5][0]), () => {
      for (const [u, w] of [
        [-6.2, 9],
        [5.1, 5.6],
      ]) {
        k.box(u, roof + 0.36, 0, w, 0.72, 2.8, 'metal:#777b7b')
        k.box(u, roof + 0.74, 0, w + 0.1, 0.05, 2.9, lead)
      }
    })
    return true
  },
}
export default model
