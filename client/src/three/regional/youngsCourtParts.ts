import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { along, type P3 } from './placeParts'
import { deck, lining, onEdge, pane, pierced, type Hole } from './regentRoad'

// Young's Court by Stanton Williams for Emmanuel College, finished in 2023.
// The bay follows cambridge2000.com/cambridge2000/html/2023/P5283198o.html
// (28 May 2023). Heights: the planning report of 21 July 2020.
export const brick = 'stock:#ffc49c',
  precast = 'matte:#d6c4a2',
  bronze = 'matte:#33302e',
  panel = 'matte:#3d3733'
const panes = ['glass:#6f8a7a', 'glass:#3d4a4c', 'glass:#7d9684', 'glass:#46545a']
export const top = 11.2
const foot = -0.45,
  recess = 0.35,
  splay = 0.42
const rows: Vec2[] = [
  [1.85, 4.3],
  [4.6, 7.6],
  [7.9, 10.85],
]

/** One window: a tall vent, a thin mullion, then a pane over a metal panel. One side slants in. */
function light(k: Kit, hole: Hole, seed: number, upper: boolean) {
  lining(k, hole, recess, { left: brick, right: brick, sill: precast, head: precast }, [splay, 0])
  const x = hole.x + splay,
    right = hole.x + hole.w,
    { y, h } = hole
  const Y = y + h,
    head = upper ? Y - 0.75 : Y
  k.at(0, 0, -recess, 0, () => {
    pierced(k, [x, x + 0.44], [y, head], [], bronze)
    if (upper) pierced(k, [x, right], [head, Y], [], precast)
    pierced(k, [x + 0.54, right], [y, y + 0.85], [], panel)
    k.box(x + 0.49, (y + head) / 2, 0.04, 0.1, head - y, 0.12, precast)
    k.box(x + 0.22, (y + head) / 2, 0.012, 0.03, head - y - 0.1, 0.02, '#1d1b1a')
  })
  const glass = { x: x + 0.54, y: y + 0.85, w: right - x - 0.54, h: head - y - 0.85 }
  pane(k, glass, recess, bronze, panes[seed % panes.length], 0.05)
}

/** Upright bricks that stand out by turns, as under the sills and in the gables. */
function uprights(k: Kit, l: number, r: number, low: number, high: number | ((x: number) => number)) {
  const n = Math.round((r - l) / 0.22)
  for (let i = 0; i < n; i++) {
    const x = l + ((i + 0.5) * (r - l)) / n,
      h = (typeof high === 'number' ? high : high(x)) - low - (i % 3) * 0.08
    if (h > 0.1) k.box(x, low + h / 2, 0.012, 0.1, h, 0.05, brick)
  }
}

export type Run = [from: number, to: number, bays: number]
/** Three storeys of one side. Each run has its own even bays, and the rest is plain brick. */
export function storeys(k: Kit, w: number, runs: Run[], seed = 0, doors: number[] = []) {
  const bays = runs.flatMap(([a, b, n]) =>
    Array.from({ length: n }, (_, i) => a + ((i + 0.5) * (b - a)) / n - 1)
  )
  const holes = rows.map(([y, Y]) => bays.map((x): Hole => ({ x, y, w: 2, h: Y - y })))
  for (const i of doors) {
    // A stair door takes the place of the lowest window.
    const { x } = holes[0][i]
    holes[0][i] = { x: x + 0.1, y: -0.05, w: 1.8, h: 4.35 }
  }
  pierced(k, [0, w], [foot, top - 0.3], holes.flat(), brick)
  holes.forEach((row, i) =>
    row.forEach((hole, j) => {
      if (!i && doors.includes(j)) return door(k, hole)
      light(k, hole, seed + i * 3 + j * 5, i === 2)
      if (i) return
      k.box(hole.x + 1, 1.77, 0.02, 2.24, 0.16, 0.14, precast)
      uprights(k, hole.x, hole.x + 2, 0.82, 1.66)
    })
  )
  for (const y of [4.45, 7.75]) k.box(w / 2, y, -0.02, w + 0.12, 0.3, 0.16, precast)
}
function door(k: Kit, hole: Hole) {
  lining(k, hole, 0.5, { left: brick, right: brick, sill: precast, head: precast })
  k.at(0, 0, -0.5, 0, () => {
    pierced(k, [hole.x, hole.x + hole.w], [2.5, hole.y + hole.h], [], bronze)
    pierced(k, [hole.x, hole.x + hole.w], [hole.y, 2.5], [], 'matte:#4a433d')
    k.box(hole.x + 0.9, 1.25, 0.02, 0.03, 2.5, 0.04, '#1d1b1a')
    k.box(hole.x + 0.45, 1.4, 0.015, 0.5, 1.9, 0.03, 'glass:#4b5a58')
    k.box(hole.x + 1.12, 1.1, 0.06, 0.03, 0.7, 0.06, 'metal:#b5a88e')
  })
}

/** Pale coping, planted roof and two rooflights. */
export function planted(k: Kit, ring: Vec2[], lights: Vec2[]) {
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]
    onEdge(k, a, b, (w) => {
      k.box(w / 2, top - 0.15, -0.2, w + 0.1, 0.3, 0.52, precast)
      // The parapet hides the drop to the plants from the ground.
      k.box(w / 2, top - 0.32, -0.42, w - 0.4, 0.3, 0.08, 'matte:#8f8064')
    })
  })
  // Just above the heads of the top windows, which would show it otherwise
  deck(k, ring, top - 0.33, 'matte:#868c50')
  for (const [x, z] of lights) {
    k.box(x, top - 0.2, z, 1.5, 0.4, 1.1, 'metal:#8f9496', 0, 0.9)
    k.box(x, top + 0.02, z, 1.3, 0.05, 0.9, 'glass:#7b8f98', 0, 0.9)
  }
}

/** East side of the south block: a bay by the street, blind brick, then a lattice before the stair. */
export function stairSide(k: Kit, w: number) {
  const bay = { x: 0.7, w: 1.9 }
  const holes = rows.map(([y, Y]): Hole => ({ ...bay, y, h: Y - y }))
  const [l, r] = [w - 6.4, w - 1.2]
  const screen = { x: l, y: 0.9, w: r - l, h: 6.7 }
  pierced(k, [0, w], [foot, top - 0.3], [...holes, screen], brick)
  holes.forEach((hole, i) => light(k, hole, i * 3 + 1, i === 2))
  k.box(1.65, 1.77, 0.02, 2.14, 0.16, 0.14, precast)
  for (const y of [4.45, 7.75]) k.box(l / 2, y, -0.02, l + 0.06, 0.3, 0.16, precast)
  k.box((l + w) / 2, 7.75, -0.02, w - l, 0.3, 0.16, precast)
  lining(k, screen, 0.3, brick)
  k.at(0, 0, -0.3, 0, () => pierced(k, [l, r], [0.9, 7.6], [], 'matte:#4a3a30'))
  // Courses of headers with a gap between every pair, over the dark stair
  const pitch = 0.44
  for (let i = 0; i < 17; i++) {
    const y = 1.1 + i * 0.39
    k.box((l + r) / 2, y - 0.195, -0.14, r - l, 0.09, 0.12, brick)
    for (let x = l + (i % 2 ? 0.11 : 0.33); x < r; x += pitch) k.box(x, y, -0.14, 0.2, 0.3, 0.12, brick)
  }
  for (let x = l + 0.1; x < r; x += 0.3) k.box(x, 9.35, 0.03, 0.12, 2.9, 0.09, brick)
}

const seam = 'metal:#7a7f81'
/** Two storeys under a metal roof whose ridge bends with the plan. */
export function eastRange(k: Kit, ring: Vec2[]) {
  const [eaves, ridge] = [6.2, 8.8]
  const mid = (a: Vec2, b: Vec2, t = 0.5): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  const [a, b, c, d, e, f, g] = ring
  const crest = [mid(mid(g, e), mid(a, d), 0.18), mid(a, d), mid(b, c)]
  const rise = (p: Vec2): P3 => [p[0], eaves, p[1]],
    peak = (p: Vec2): P3 => [p[0], ridge, p[1]]
  const slopes: [Vec2, Vec2, Vec2, Vec2][] = [
    [g, a, crest[1], crest[0]],
    [a, b, crest[2], crest[1]],
    [c, d, crest[1], crest[2]],
    [d, e, crest[0], crest[1]],
  ]
  for (const [p, q, r, s] of slopes) {
    k.tri(rise(p), rise(q), peak(r), 'metal:#6f7374')
    k.tri(rise(p), peak(r), peak(s), 'metal:#6f7374')
    const n = Math.round(length(p, q) / 0.6)
    for (let i = 0; i <= n; i++) {
      const [x, z] = mid(p, q, i / n),
        [X, Z] = mid(s, r, i / n)
      k.rod(x, eaves + 0.03, z, X, ridge + 0.03, Z, 0.022, seam, 4)
    }
  }
  k.tri(rise(e), rise(f), peak(crest[0]), 'metal:#6f7374')
  k.tri(rise(f), rise(g), peak(crest[0]), 'metal:#6f7374')
  for (const [p, q] of [crest.slice(0, 2), crest.slice(1)])
    k.rod(p[0], ridge + 0.04, p[1], q[0], ridge + 0.04, q[1], 0.06, seam, 6)

  // Windows as distance along the side, sill, width and height
  const plan: Record<number, [number, number, number, number][]> = {
    0: [
      [1, 1, 1.4, 1.6],
      [4.3, 1, 1.4, 1.6],
      [2.6, 4, 1.4, 1.4],
    ],
    1: [
      [2.3, 0.45, 2.8, 2.1],
      [3.1, 3.9, 1.2, 1.4],
    ],
    2: [
      [1.4, 1, 1.4, 1.6],
      [5.6, 1, 1.4, 1.6],
      [3.6, 4, 1.4, 1.4],
      [7.2, 4, 1.4, 1.4],
    ],
    3: [
      [1.6, 1, 1.4, 1.6],
      [6.4, 1, 1.4, 1.6],
      [4, 4, 1.4, 1.4],
    ],
    6: [
      [1.5, 1, 1.4, 1.6],
      [6, -0.05, 1.3, 2.5],
      [3.8, 4, 1.4, 1.4],
    ],
  }
  ring.forEach((p, i) =>
    onEdge(k, p, ring[(i + 1) % ring.length], (w) => {
      const holes = (plan[i] ?? []).map(([x, y, w, h]): Hole => ({ x, y, w, h }))
      pierced(k, [0, w], [foot, eaves], holes, brick)
      holes.forEach((hole, j) => {
        const deep = hole.w > 2 ? 0.7 : 0.22
        lining(k, hole, deep, { left: brick, right: brick, sill: precast, head: precast })
        pane(k, hole, deep, bronze, hole.y < 0 ? 'matte:#4a433d' : panes[(i + j) % 4], 0.07)
        if (hole.y > 0) k.box(hole.x + hole.w / 2, hole.y - 0.06, 0.02, hole.w + 0.24, 0.12, 0.14, precast)
      })
      if (i !== 1) {
        k.box(w / 2, eaves, 0.1, w + 0.1, 0.1, 0.16, 'metal:#5e6365')
        return
      }
      // Gable to Park Terrace, with upright bricks up to the verge
      const slope = (x: number) => eaves + (ridge - eaves) * (1 - Math.abs((2 * x) / w - 1))
      k.tri([0, eaves, 0], [w, eaves, 0], [w / 2, ridge, 0], brick)
      uprights(k, 0.5, w - 0.5, eaves - 0.1, (x) => slope(x) - 0.12)
      const tilt = Math.atan2(ridge - eaves, w / 2),
        run = Math.hypot(ridge - eaves, w / 2)
      for (const s of [-1, 1])
        k.box(
          w / 2 + (s * w) / 4,
          (eaves + ridge) / 2,
          0.06,
          run + 0.1,
          0.16,
          0.2,
          'metal:#5e6365',
          0,
          0,
          -s * tilt
        )
    })
  )
}

/** Garden wall with a pale coping. Upright bricks stand out from the lane side. */
export function brickwork(k: Kit, line: Vec2[], height: number, depth: number, ribbed = false) {
  along(k, line, 3, (w) => {
    k.box(0, height / 2 - 0.15, 0, w + 0.02, height + 0.3, depth, brick)
    k.box(0, height + 0.05, 0, w + 0.02, 0.1, depth + 0.08, precast)
    if (!ribbed) return
    const n = Math.round(w / 0.3)
    for (let i = 0; i < n; i++)
      for (const s of [-1, 1])
        k.box(((i + 0.5) / n - 0.5) * w, height / 2 + 0.25, (s * depth) / 2, 0.11, height - 0.7, 0.05, brick)
  })
  // Each length stops on the line of the next, so a pier closes the corner.
  line.slice(1, -1).forEach((p, i) =>
    terrain(k, () =>
      k.at(p[0], 0, p[1], yawOf(line[i], p), () => {
        k.box(0, height / 2 - 0.15, 0, depth + 0.02, height + 0.3, depth + 0.02, brick)
        k.box(0, height + 0.05, 0, depth + 0.1, 0.104, depth + 0.1, precast)
      })
    )
  )
}
/** The same wall with a wide pale stone on its street face, left without its words. */
export function tablet(k: Kit, line: Vec2[], height: number, depth: number) {
  brickwork(k, line, height, depth)
  along(k, line.slice(0, 2), Infinity, (w) => {
    k.box(w * 0.22, height * 0.58, 0.02, w * 0.58, height * 0.86, depth + 0.03, precast)
  })
}
/** Closed bronze gate of upright slats. */
export function slats(k: Kit, line: Vec2[], height: number) {
  along(k, line, Infinity, (w) => {
    for (const s of [-1, 1]) k.box((s * w) / 2, height / 2, 0, 0.09, height + 0.1, 0.09, bronze)
    for (const y of [0.12, height - 0.06]) k.box(0, y, 0, w, 0.08, 0.05, bronze)
    const n = Math.round(w / 0.1)
    for (let i = 1; i < n; i++) k.box((i / n - 0.5) * w, height / 2, 0, 0.05, height - 0.1, 0.03, panel)
  })
}
