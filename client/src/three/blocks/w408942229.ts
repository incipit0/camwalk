import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import {
  brickFace,
  bronze,
  laneApron,
  lead,
  leadFlat,
  oakGrey,
  slope,
  stoneLight,
  wesleyBrick,
  wesleySlate,
  wesleyStone,
  zinc,
} from '../regional/wesleyCourt'
import { length, yawOf } from '../streetPlan'
import { elevation, opening, panel, sheet, stroke, type Point } from './botolphMasonry'
import type { BuildingDetail } from './types'

// The Gutteridge Building by Cowper Griffith Architects, built for Wesley
// House over two years from early 2015 and opened in 2016 to 2017. A carriage
// arch with cut-letter gates runs below a bronze oriel on the street and the
// court alike.
// https://www.cowpergriffith.co.uk/wesley-college/ (2017)
// https://www.geograph.org.uk/photo/7342595 (16 November 2022)
// https://en.wikipedia.org/wiki/Wesley_House (opening)
// The college announced a move from this site for August 2025. The gates
// record the lettering in the photographs, not a present occupier.
// https://www.wesley.cam.ac.uk/faq/ (planned move, read December 2026)
const red = 'enamel:#bd1a10',
  glass = 'glass:#2c3438',
  seam = 'metal:#4a413e'
const coping = 8.25,
  eaves = 10.45,
  crown = 11.8
const both = [-1, 1]

// The cut letters fill each row from rail to rail. Coordinates run from
// zero to one across the letter and up the row.
const glyphs: Record<string, [number, number][][]> = {
  W: [
    [
      [0, 1],
      [0.24, 0],
      [0.5, 0.82],
      [0.76, 0],
      [1, 1],
    ],
  ],
  E: [
    [
      [0.95, 1],
      [0.35, 0.93],
      [0.08, 0.7],
      [0.08, 0.3],
      [0.35, 0.07],
      [0.95, 0],
    ],
    [
      [0.08, 0.52],
      [0.8, 0.52],
    ],
  ],
  S: [
    [
      [0.9, 1],
      [0.4, 0.94],
      [0.14, 0.76],
      [0.35, 0.58],
      [0.7, 0.42],
      [0.88, 0.22],
      [0.6, 0.05],
      [0.1, 0],
    ],
  ],
  L: [
    [
      [0.1, 1],
      [0.1, 0.12],
      [0.35, 0],
      [0.95, 0],
    ],
  ],
  Y: [
    [
      [0, 1],
      [0.5, 0.46],
      [1, 1],
    ],
    [
      [0.5, 0.46],
      [0.5, 0],
    ],
  ],
  H: [
    [
      [0.1, 1],
      [0.1, 0],
    ],
    [
      [0.9, 1],
      [0.9, 0],
    ],
    [
      [0.1, 0.52],
      [0.9, 0.52],
    ],
  ],
  O: [
    [
      [0.5, 1],
      [0.14, 0.82],
      [0.05, 0.5],
      [0.14, 0.18],
      [0.5, 0],
      [0.86, 0.18],
      [0.95, 0.5],
      [0.86, 0.82],
      [0.5, 1],
    ],
  ],
  U: [
    [
      [0.08, 1],
      [0.08, 0.2],
      [0.35, 0],
      [0.65, 0],
      [0.92, 0.2],
      [0.92, 1],
    ],
  ],
}

export function gateLeaf(k: Kit, x: number, w: number, low: number, high: number, rows: number) {
  const text = 'WESLEYHOUSE'
  for (const s of both) k.box(x + s * (w / 2 - 0.028), (low + high) / 2, 0, 0.056, high - low, 0.05, red)
  const step = (high - low) / rows
  for (let r = 0; r <= rows; r++) k.box(x, low + r * step, 0, w, 0.05, 0.048, red)
  const inner = w - 0.112
  const cell = inner / (text.length + 0.6)
  for (let r = 0; r < rows; r++) {
    let left = x - inner / 2
    for (const letter of text) {
      const wide = letter === 'W' ? 1.6 * cell : cell
      const point = ([u, v]: [number, number]) =>
        [left + wide * (0.1 + 0.8 * u), low + step * (r + 0.05 + 0.9 * v)] as const
      for (const line of glyphs[letter])
        for (let i = 1; i < line.length; i++) {
          const [a, b] = point(line[i - 1]),
            [c, d] = point(line[i])
          stroke(k, a, b, c, d, 0.008, Math.min(0.028, cell * 0.24), red)
        }
      left += wide
    }
  }
}

// The same arrangement faces the street and the court. The gate sits 3.07 m
// from the Rank Building on both sides, so side is -1 on the street.
function face(k: Kit, w: number, base: number, floor: number, side: number) {
  const gate = side * (w / 2 - 3.07)
  const slit = opening(side * -(w / 2 - 1.12), 0.3, 0.68, 2.92, 0.22)
  const arch = opening(gate, 3.3, base, 6.98, 0.3)
  brickFace(k, w, base, coping, [arch, slit])
  panel(k, slit.x, 1.8, -0.2, slit.w, 2.24, glass, 1, 0.8)
  // One brick course in six steps back below the string.
  const runs = [
    [-w / 2, gate - 1.65],
    [gate + 1.65, w / 2],
  ]
  for (const [a, b] of runs) {
    const x = (a + b) / 2,
      run = b - a
    k.box(x, 3.45, 0.012, run, 0.2, 0.07, wesleyStone)
    k.box(x, (0.22 + base) / 2, 0.012, run, 0.22 - base, 0.09, wesleyStone)
    for (let i = 0; i < 7; i++) {
      const y = 0.55 + i * 0.42
      const cut = slit.x > a && slit.x < b && y > slit.sill && y < slit.head
      for (const [l, r] of cut
        ? [
            [a, slit.x - slit.w / 2],
            [slit.x + slit.w / 2, b],
          ]
        : [[a, b]]) {
        panel(k, (l + r) / 2, y, 0.007, r - l, 0.052, 'brick:#5d5450')
        panel(k, (l + r) / 2, y + 0.034, 0.008, r - l, 0.014, 'brick:#3f3a39')
      }
    }
  }
  k.box(0, coping + 0.085, -0.13, w + 0.02, 0.17, 0.42, wesleyStone)
  k.at(gate, 0, 0, 0, () => {
    // Stone lining, open to the passage behind.
    for (const s of both) k.box(s * 1.525, (2.8 + base) / 2, -0.3, 0.25, 2.8 - base, 0.66, wesleyStone)
    k.box(0, 2.88, -0.3, 3.3, 0.17, 0.66, wesleyStone)
    panel(k, 0, 3.5, -0.14, 3.3, 1.12, bronze, 1, 0.75)
    for (let i = 0; i <= 6; i++) k.box((i - 3) * 0.54, 3.42, -0.12, 0.022, 0.92, 0.05, seam)
    // The oriel tips forward of the brickwork on a folded metal tray.
    const l = 1.56,
      out = 0.38
    sheet(k, [-l, 3.84, -0.1], [l, 3.84, -0.1], [l, 4.06, out], [-l, 4.06, out], bronze, 0.55, 0.8)
    for (const s of both)
      if (s < 0) k.tri([-l, 3.84, -0.1], [-l, 4.06, out], [-l, 4.06, -0.1], bronze)
      else k.tri([l, 3.84, -0.1], [l, 4.06, -0.1], [l, 4.06, out], bronze)
    panel(k, 0, 5.5, -0.13, 3.3, 2.95, bronze, 0.8, 0.6)
    for (const y of [4.12, 6.88]) k.box(0, y, 0.12, 2 * l, 0.13, 0.52, bronze)
    for (const s of both) {
      k.box(s * (l - 0.06), 5.5, 0.12, 0.12, 2.86, 0.52, bronze)
      k.box(s * 0.055, 5.5, 0.3, 0.1, 2.86, 0.18, bronze)
      const x = s * 0.78
      for (const t of both) {
        k.box(x + t * 0.62, 5.5, 0.35, 0.07, 2.6, 0.07, seam)
        k.box(x, 5.5 + t * 1.27, 0.35, 1.3, 0.07, 0.07, seam)
      }
      panel(k, x, 5.5, 0.34, 1.24, 2.52, glass, 1, 0.82)
      k.at(s * (l + 0.002), 5.5, 0.11, (s * Math.PI) / 2, () => panel(k, 0, 0, 0, 0.3, 2.5, glass))
    }
    if (side < 0) {
      // Keep the gates shut. The way through belongs to the core routes.
      const low = floor + 0.05
      k.at(0, 0, -0.42, 0, () => {
        gateLeaf(k, -0.92, 0.94, low, 2.7, 6)
        gateLeaf(k, 0.47, 1.82, low, 2.7, 3)
      })
      k.box(1.42, 1.3, -0.34, 0.12, 0.34, 0.03, 'metal:#a9aaa5')
    }
  })
  if (side < 0) {
    // The stone panel beside the slit carried a painted sign. Leave it blank.
    k.box(slit.x - 0.6, 1.79, 0.03, 0.88, 2.26, 0.08, 'portland:#efe9dc')
  }
}

// The set-back top floor: oak boards, slats and sliding glass under wide eaves.
function loggia(k: Kit, w: number, side: number) {
  const z = -1.45,
    top = 10.3
  const l = side * (w / 2 - 0.12)
  // Work from the Rank Building towards the far end on either front.
  const place = (a: number, b: number) => ({ x: l - (side * (a + b)) / 2, w: b - a })
  k.box(0, coping - 0.02, z / 2 - 0.15, w, 0.12, -z, '#8f7b65')
  panel(k, 0, (top + coping) / 2, z, w, top - coping, '#a98b6a', 0.9, 0.62)
  const boards = (a: number, b: number, n: number, slat: boolean) => {
    const p = place(a, b)
    for (let i = 0; i < n; i++)
      k.box(
        p.x + ((i + 0.5) / n - 0.5) * p.w,
        9.24,
        z + 0.05,
        (p.w / n) * (slat ? 0.5 : 0.93),
        1.86,
        slat ? 0.09 : 0.06,
        i % 2 ? '#b79a78' : '#ad8f6d'
      )
  }
  boards(0.05, 1.22, 3, false)
  boards(4.42, 5.62, 14, true)
  boards(5.66, w - 0.3, 4, false)
  const g = place(1.28, 4.36)
  k.box(g.x, 9.24, z + 0.04, g.w, 1.92, 0.06, seam)
  for (const s of both)
    panel(k, g.x + (s * g.w) / 4, 9.24, z + 0.08 + s * 0.006, g.w / 2 - 0.09, 1.8, glass, 1, 0.8)
  k.box(0, top + 0.02, z + 0.13, w, 0.18, 0.2, oakGrey)
  // Stainless handrail along the back of the coping.
  k.box(0, coping + 0.62, -0.3, w - 0.1, 0.045, 0.045, 'metal:#a9aaa5')
  for (let i = 0; i <= 5; i++)
    k.box((i / 5 - 0.5) * (w - 0.3), coping + 0.38, -0.3, 0.035, 0.46, 0.035, 'metal:#a9aaa5')
}

const model: BuildingDetail = {
  id: 'w408942229',
  name: 'Gutteridge Building',
  aliases: ['Wesley House Jesus Lane'],
  view: [304.5, -508.3, 303.4, -519.55, 4.6],
  mass(k, site) {
    const p = site.points,
      [A, B] = [p[10], p[0]]
    const yaw = yawOf(A, B)
    // Survey axes from the west corner of the street front.
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    const local = ([x, z]: Vec2): Vec2 => [(x - A[0]) * c - (z - A[1]) * s, -((x - A[0]) * s + (z - A[1]) * c)]
    const wide = length(A, B)
    laneApron(k, A, B)
    elevation(k, site, A, B, (w, base, grade) => {
      face(k, w, base, grade(-w / 2 + 3.07), -1)
      loggia(k, w, -1)
    })
    const inset = 0.28,
      strip = 2.3
    let floor = 0,
      north = 0
    elevation(k, site, A, B, (w, _base, grade) => {
      floor = grade(-w / 2 + 3.07)
    })
    elevation(k, site, p[8], p[9], (w, base, grade) => {
      const main = w - strip
      north = grade(w / 2 - 3.07)
      k.at(strip / 2, 0, 0, 0, () => {
        face(k, main, base, north, 1)
        loggia(k, main, 1)
      })
      k.box(w / 2 - 0.12, 4.1, 0.1, 0.1, 8, 0.1, zinc)
      // Offices beside the chapel range, set a little way back.
      k.at((strip - w) / 2, 0, -inset, 0, () => {
        const lights = [
          [0.86, 2.78],
          [4.2, 5.96],
          [7.66, 9.2],
        ].map(([a, b]) => opening(0.08, 1.32, a, b, 0.17))
        brickFace(k, strip, base, eaves, lights)
        for (const o of lights) stoneLight(k, o)
        k.box(0, (0.22 + base) / 2, 0.012, strip, 0.22 - base, 0.09, wesleyStone)
      })
      for (const [x, z, run, low, high, turn] of [
        [strip - w / 2, -inset / 2, inset, base, coping, -Math.PI / 2],
        [-w / 2, -inset / 2, inset, base, eaves - 0.1, Math.PI / 2],
        [strip - w / 2, -inset - 0.58, 1.17, coping, eaves, Math.PI / 2],
      ])
        k.at(x, 0, z, turn, () => brickFace(k, run, low, high))
    })
    // Plain party walls. No. 31 and the Rank Building hide most of them.
    elevation(k, site, p[9], p[10], (w, base) =>
      k.box(0, (coping + base) / 2, -0.2, w - 0.6, coping - base, 0.1, 'brick:#ccb6aa')
    )
    for (const i of [0, 1, 2, 3, 4, 5])
      elevation(k, site, p[i], p[i + 1], (w, base) => {
        const high = i === 5 ? 8.7 : i === 4 ? 10.3 : eaves
        if (i !== 5 && i !== 4) return brickFace(k, w, base, high)
        const lights = (i === 4 ? [0.85, 4.2, 7.7] : [0.85, 4.2]).map((y) => opening(0, 1.32, y, y + 1.6, 0.17))
        brickFace(k, w, base, high, lights)
        for (const o of lights) stoneLight(k, o)
      })
    // Court return, in line with the chapel front.
    elevation(k, site, p[7], p[8], (w, base) => {
      const lights = [opening(-0.1, 1.5, 0.8, 2.75, 0.17), opening(-0.1, 1.5, 4.1, 6.2, 0.17)]
      brickFace(k, w, base, 8, lights)
      for (const o of lights) stoneLight(k, o)
      k.box(0, 6.7, 0.02, w, 0.18, 0.08, wesleyStone)
      k.box(0, 7.92, 0.36, w, 0.12, 0.14, bronze)
      k.box(w / 2 - 0.3, 4, 0.1, 0.09, 7.9, 0.1, bronze)
    })
    k.at(A[0], 0, A[1], yaw, () => {
      const at = (u: number, v: number, y: number): Point => [u, y, -v]
      const q = p.map(local)
      const roof = (...points: Point[]) => slope(k, wesleySlate, ...points)
      const back = q[9][1]
      // Street and court eaves, with one flat lead top between the pitches.
      roof(at(0, 0.32, eaves), at(wide, 0.32, eaves), at(wide, 2.6, crown), at(0, 2.6, crown))
      const D = at(q[8][0] - 0.02, back - 0.05, eaves),
        E = at(q[9][0], back - 0.05, eaves)
      roof(D, E, at(q[9][0], back - 2.3, crown), at(q[8][0], back - 2.3, crown))
      const [R, T] = [at(q[5][0], q[5][1], eaves - 0.15), at(q[4][0], q[4][1], eaves - 0.15)]
      const ridge = back - 2.3
      roof(at(...q[8], eaves), R, at(16.4, ridge, crown), at(q[8][0], ridge, crown))
      roof(R, T, at(16.4, q[3][1], crown), at(16.4, ridge, crown))
      roof(at(wide, q[1][1], eaves), at(q[2][0], q[2][1], eaves), at(q[2][0], 6.4, crown), at(wide, 6.4, crown))
      const flat = (...points: Point[]) => slope(k, leadFlat, ...points)
      flat(at(0, 2.6, crown), at(wide, 2.6, crown), at(wide, ridge, crown), at(0, ridge, crown))
      flat(at(wide, 6.4, crown), at(16.4, 6.4, crown), at(16.4, ridge, crown), at(wide, ridge, crown))
      flat(at(q[9][0], ridge, crown), at(0, ridge, crown), at(0, ridge - 0.3, crown))
      for (const [a, b] of [
        [at(0, 0.32, eaves), at(wide, 0.32, eaves)],
        [E, D],
      ])
        k.box((a[0] + b[0]) / 2, eaves - 0.05, (a[2] + b[2]) / 2, Math.abs(a[0] - b[0]), 0.2, 0.13, zinc)
      // Soffits close the gap between the eaves and the oak wall.
      for (const [near, far, l, r] of [
        [0.3, 1.5, 0, wide],
        [back - 1.6, back - 0.04, q[9][0], q[8][0]],
      ])
        sheet(
          k,
          at(l, far, eaves - 0.12),
          at(r, far, eaves - 0.12),
          at(r, near, eaves - 0.12),
          at(l, near, eaves - 0.12),
          '#7a6a59'
        )
      // Fill the shoulders above No. 31 and above the lower chapel range.
      const wall = 'slate:#8f9a98'
      const w1 = q[1][1]
      k.tri(at(wide, 0.32, 8), at(wide, w1, 8), at(wide, w1, crown), wall, [
        [0, 0],
        [w1, 0],
        [w1, 3.8],
      ])
      k.tri(at(wide, 0.32, 8), at(wide, w1, crown), at(wide, 2.6, crown), wall, [
        [0, 0],
        [w1, 3.8],
        [2.3, 3.8],
      ])
      k.tri(at(wide, 0.32, 8), at(wide, 2.6, crown), at(wide, 0.32, eaves), wall, [
        [0, 0],
        [2.3, 3.8],
        [0, 2.4],
      ])
      k.tri(at(wide, w1, eaves), at(wide, 6.4, crown), at(wide, w1, crown), wall, [
        [0, 2.4],
        [1.8, 3.8],
        [0, 3.8],
      ])
      const u = q[2][0],
        [v, V] = [q[2][1], q[3][1]]
      sheet(k, at(u, v, 9), at(u, V, 9), at(u, V, crown), at(u, v, crown), wall)
      k.tri(at(u, V, 9), at(q[4][0], V, 9), at(q[4][0], V, eaves - 0.15), wall)
      k.tri(at(u, V, 9), at(q[4][0], V, eaves - 0.15), at(16.4, V, crown), wall)
      k.tri(at(u, V, 9), at(16.4, V, crown), at(u, V, crown), wall)
      const [n, m] = [at(...q[5], 7), at(...q[8], 7)]
      sheet(k, n, m, [m[0], eaves, m[2]], [n[0], eaves - 0.15, n[2]], wesleyBrick)
      // Glazed zinc lantern over the common room and stair.
      const [a, b] = [2.7, 10]
      k.at(3.6, 0, -(a + b) / 2, 0, () => {
        const deep = b - a,
          half = 1.28
        k.box(0, crown + 0.1, 0, 2 * half + 0.1, 0.24, deep + 0.1, zinc)
        k.box(0, crown + 1.93, 0, 2 * half + 0.14, 0.2, deep + 0.14, zinc)
        k.box(0, crown + 2.06, 0, 2 * half - 0.3, 0.09, deep - 0.3, zinc)
        for (const s of both) {
          k.at(0, 0, (s * deep) / 2, s < 0 ? Math.PI : 0, () => {
            panel(k, 0, crown + 1.03, -0.05, 2 * half, 1.64, 'glass:#5a6d74', 1, 0.8)
            for (const x of [-half + 0.1, 0, half - 0.1])
              k.box(x, crown + 1.03, 0, x ? 0.2 : 0.05, 1.66, 0.1, zinc)
          })
          k.at(s * half, 0, 0, (s * Math.PI) / 2, () => {
            panel(k, 0, crown + 1.03, -0.05, deep, 1.64, 'glass:#5a6d74', 1, 0.8)
            for (let i = 1; i < 6; i++) k.box((i / 6 - 0.5) * deep, crown + 1.03, 0, 0.09, 1.66, 0.1, zinc)
          })
        }
      })
      // The gate passage, lined in stone and brick, seen through the letters.
      const near = [1.67, 4.47],
        far = [q[9][0] + 1.67, q[9][0] + 4.47],
        lo = Math.min(floor, north)
      const Q = (i: number, y: number) => at(far[i], back - 0.55, y),
        P = (i: number, y: number) => at(near[i], 0.6, y)
      sheet(k, P(0, lo - 0.1), Q(0, lo - 0.1), Q(0, 2.8), P(0, 2.8), 'portland:#d8c4a8', 0.72, 0.6)
      sheet(k, Q(1, lo - 0.1), P(1, lo - 0.1), P(1, 2.8), Q(1, 2.8), 'portland:#d8c4a8', 0.72, 0.6)
      sheet(k, P(0, 2.8), Q(0, 2.8), Q(1, 2.8), P(1, 2.8), '#b9a78f', 0.55, 0.55)
      const step = (i: number, v: number) => at(near[i] + ((far[i] - near[i]) * v) / back, v, -0.03)
      terrain(k, () => {
        k.tri(step(0, -0.02), step(1, -0.02), step(1, back + 0.02), 'flags:#c9c1b1')
        k.tri(step(0, -0.02), step(1, back + 0.02), step(0, back + 0.02), 'flags:#c9c1b1')
      })
    })
    // North wing between the passage and the chapel. It keeps its own ridge.
    const [N, S] = [p[7], p[8]]
    const run = yawOf(N, S)
    const w = length(N, S)
    k.at(N[0], 0, N[1], run, () => {
      const at = (x: number, d: number, y: number): Point => [x, y, -d]
      slope(
        k,
        wesleySlate,
        at(0, -0.42, 7.92),
        at(w + 0.8, -0.42, 7.92),
        at(w + 0.8, 3.7, 10.9),
        at(0, 3.7, 10.9)
      )
      slope(k, wesleySlate, at(0, 6.4, 8.7), at(w + 0.6, 6.4, 8.7), at(w + 0.6, 3.7, 10.9), at(0, 3.7, 10.9))
      slope(k, leadFlat, at(0, 6.4, 8.7), at(w + 0.4, 6.4, 8.7), at(w + 0.4, 10.2, 8.7), at(0, 10, 8.7))
      k.box((w + 0.4) / 2, 10.93, -3.7, w + 0.4, 0.09, 0.2, lead)
      k.tri(at(0, 6.4, 7), at(0, -0.3, 7), at(0, 3.7, 10.88), wesleyBrick)
      sheet(k, at(w, -0.42, 7.86), at(0, -0.42, 7.86), at(0, 0.02, 7.86), at(w, 0.02, 7.86), '#5d5a56')
    })
    return true
  },
}
export default model
