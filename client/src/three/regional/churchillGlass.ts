import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { leafCard } from '../plants'
import { yawOf } from '../streetPlan'
import type { P3 } from './placeParts'

// Parts shared by the Music Centre, the Study Centre and the Pavilion of
// Churchill College, and by the terraces round them.
// Both plans measure u westwards along the building and v southwards, in metres.
type Plan = { origin: Vec2; west: Vec2 }
export const music: Plan = { origin: [-1095, -1111.2], west: [-0.8701, -0.4929] }
export const study: Plan = { origin: [-1102.6, -1086.2], west: [-0.9152, -0.4031] }

/** Map position of a point in a plan. */
export const on = ({ origin: [x, z], west: [c, s] }: Plan, u: number, v: number): Vec2 => [
  x + c * u + s * v,
  z + s * u - c * v,
]

/** Draw in the frame of a plan, where X is u and Z is -v. */
export const within = (k: Kit, { origin: [x, z], west: [c, s] }: Plan, paint: () => void) =>
  k.at(x, 0, z, Math.atan2(-s, c), paint)

/** Visit a wall from its left end as seen from outdoors, given in the plan. X starts at that end and Z points outdoors. */
export function side(k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) {
  const [p, q]: Vec2[] = [
    [a[0], -a[1]],
    [b[0], -b[1]],
  ]
  k.at(p[0], 0, p[1], yawOf(p, q), () => paint(Math.hypot(q[0] - p[0], q[1] - p[1])))
}

/** Upright face at depth z, seen from +Z. */
export function quad(k: Kit, l: number, r: number, y: number, Y: number, z: number, finish: string) {
  if (r - l < 1e-3 || Y - y < 1e-3) return
  k.tri([l, y, z], [r, y, z], [r, Y, z], finish)
  k.tri([l, y, z], [r, Y, z], [l, Y, z], finish)
}

/** Level face over part of a plan. It looks down when `under` is set. */
export function level(k: Kit, [u, U]: Vec2, [v, V]: Vec2, y: number, finish: string, under = false) {
  const ring: P3[] = [
    [u, y, -v],
    [u, y, -V],
    [U, y, -V],
    [U, y, -v],
  ]
  // V is further south, which is -Z here.
  if (!under) ring.reverse()
  k.tri(ring[0], ring[1], ring[2], finish)
  k.tri(ring[0], ring[2], ring[3], finish)
}

const black = 'glass:#14161a',
  sheen = 'plateGlass:#23282e',
  hairline = 'matte:#0b0c0e'
/** Dark brown brick of the Study Centre and the Pavilion. */
export const brick = 'stock:#7e746e'
export const coping = 'metal:#24262a'

/**
 * Black glass in tall panes with hairline joints. Each pane leans by a few
 * millimetres, so its reflection breaks at the joints as it does on the building.
 */
export function skin(k: Kit, l: number, r: number, low: number, high: number, pitch = 1.1) {
  const n = Math.max(1, Math.round((r - l) / pitch)),
    w = (r - l) / n
  for (let i = 0; i < n; i++) {
    const a = l + i * w,
      b = a + w,
      turn = (((i * 5) % 7) - 3) * 0.0011,
      tip = (((i * 3) % 5) - 2) * 0.0016
    // A dark clear sheet over the black one brings out the sky at a low angle.
    for (const [z, finish] of [
      [0, black],
      [0.005, sheen],
    ] as const) {
      const [p, q]: P3[] = [
        [a, low, turn - tip + z],
        [b, high, tip - turn + z],
      ]
      k.tri(p, [b, low, z - turn - tip], q, finish)
      k.tri(p, q, [a, high, turn + tip + z], finish)
    }
    if (i) k.box(a, (low + high) / 2, 0.005, 0.012, high - low, 0.016, hairline)
  }
}

/** Clear panes between two heights, with oak posts just behind the joints. */
export function clear(k: Kit, l: number, r: number, low: number, high: number, n: number, tint = '#a3b5b0') {
  quad(k, l, r, low, high, 0, 'plateGlass:' + tint)
  for (let i = 0; i <= n; i++) {
    const x = l + ((r - l) * i) / n
    k.box(x, (low + high) / 2, 0.002, 0.014, high - low, 0.012, hairline)
    k.box(Math.min(r - 0.06, Math.max(l + 0.06, x)), (low + high) / 2, -0.11, 0.1, high - low, 0.16, oak)
  }
}
export const oak = 'matte:#c79a5e'

/** Glazed double doors in black frames, centred at x. */
export function glassDoors(k: Kit, x: number, y: number, w: number, h: number, pane = 'plateGlass:#b9ccc6') {
  const frame = 'metal:#1d1f21'
  k.box(x, y + h + 0.03, 0.02, w + 0.12, 0.09, 0.09, frame)
  for (const s of [-1, 1]) {
    const mid = x + (s * w) / 4,
      half = w / 4
    quad(k, mid - half, mid + half, y, y + h, 0.022, pane)
    for (const t of [-1, 1]) k.box(mid + t * (half - 0.035), y + h / 2, 0.02, 0.07, h, 0.06, frame)
    for (const v of [0.06, h - 0.04]) k.box(mid, y + v, 0.02, 2 * half - 0.14, v < 1 ? 0.12 : 0.08, 0.06, frame)
    k.rod(x + s * 0.12, y + 0.7, 0.1, x + s * 0.12, y + 1.6, 0.1, 0.014, 'metal:#c3c7c8', 6)
  }
}

type Row = { y: number; Y: number; holes: Vec2[]; deep?: number; pane?: string; frame?: string }
/** Wall with one row of real openings. Each has a reveal, dark glass, a frame and one or more lights. */
export function pierced(k: Kit, w: number, low: number, high: number, finish: string, row: Row) {
  const { y, Y, holes, deep = 0.12, pane = 'glass:#2b3338', frame = 'metal:#2c2e2f' } = row
  quad(k, 0, w, low, y, 0, finish)
  quad(k, 0, w, Y, high, 0, finish)
  let x = 0
  for (const [l, r] of [...holes, [w, w]]) {
    quad(k, x, l, y, Y, 0, finish)
    x = r
    if (l === r) continue
    const mid = (l + r) / 2
    quad(k, l, r, y, Y, -deep, pane)
    for (const s of [-1, 1])
      k.at(s < 0 ? l : r, 0, -deep / 2, (-s * Math.PI) / 2, () => quad(k, -deep / 2, deep / 2, y, Y, 0, finish))
    k.box(mid, y - 0.01, 0.01 - deep / 2, r - l, 0.03, deep + 0.05, 'stone:#7d746c')
    k.box(mid, Y - 0.03, 0.03 - deep, r - l, 0.06, 0.06, frame)
    const n = Math.max(1, Math.round((r - l) / 0.9))
    for (let i = 0; i <= n; i++)
      k.box(l + 0.025 + ((r - l - 0.05) * i) / n, (y + Y) / 2, 0.03 - deep, 0.05, Y - y, 0.06, frame)
  }
}

/** Bamboo in one clump, rooted at the given point. */
export function bamboo(k: Kit, [x, y, z]: P3, height: number, seed: number, canes = 6) {
  for (let i = 0; i < canes; i++) {
    const a = seed + i * 2.4,
      h = height * (0.72 + ((i * 0.618) % 1) * 0.34),
      [c, s] = [Math.cos(a), Math.sin(a)]
    const point = (t: number): P3 => [
      x + c * (0.12 + 0.42 * t * t) * (0.6 + i * 0.07),
      y - 0.05 + h * t,
      z + s * (0.12 + 0.42 * t * t) * (0.6 + i * 0.07),
    ]
    const [p, q, r] = [point(0), point(0.55), point(1)]
    k.rod(...p, ...q, 0.013, 'matte:#8f9a4e', 4)
    k.rod(...q, ...r, 0.009, 'matte:#8f9a4e', 4)
    for (let j = 0; j < 9; j++) {
      const [X, Y, Z] = point(0.24 + j * 0.088),
        b = a + j * 2.1,
        reach = 0.55 + ((j * 0.37) % 1) * 0.3
      leafCard(
        k,
        (across, up) => [
          X + Math.cos(b) * up * reach * 0.6 - Math.sin(b) * across * 0.13,
          Y + up * reach * 0.55 - across * 0.05,
          Z + Math.sin(b) * up * reach * 0.6 + Math.cos(b) * across * 0.13,
        ],
        ['#c9d58a', '#b4c878', '#dadf9c'][j % 3],
        [0.7, 1.1]
      )
    }
  }
}

const aluminium = 'metal:#cfd3d4'
/** Tubular aluminium cafe chair facing +Z. */
function chair(k: Kit) {
  k.box(0, 0.45, 0.01, 0.42, 0.02, 0.4, aluminium)
  for (const s of [-1, 1]) {
    k.rod(s * 0.24, 0, 0.21, s * 0.25, 0.66, 0.2, 0.013, aluminium, 5)
    k.rod(s * 0.2, 0, -0.24, s * 0.22, 0.66, -0.2, 0.013, aluminium, 5)
    k.rod(s * 0.25, 0.66, 0.21, s * 0.25, 0.7, -0.12, 0.013, aluminium, 5)
    k.rod(s * 0.25, 0.7, -0.12, s * 0.14, 0.8, -0.25, 0.013, aluminium, 5)
  }
  k.rod(-0.14, 0.8, -0.25, 0.14, 0.8, -0.25, 0.013, aluminium, 5)
  for (const y of [0.58, 0.69]) k.box(0, y, -0.235, 0.36, 0.05, 0.012, aluminium)
}
/** Small square aluminium table with a chair at each of the given angles. */
export function cafeSet(k: Kit, angles: number[]) {
  k.box(0, 0.72, 0, 0.7, 0.03, 0.7, 'metal:#b9bdbd')
  k.cyl(0, 0.36, 0, 0.03, 0.03, 0.7, aluminium, 6)
  for (const a of [0.785, -0.785]) k.box(0, 0.02, 0, 0.72, 0.03, 0.05, aluminium, 0, a)
  angles.forEach((a, i) => k.at(0, 0, 0, a, () => k.at(i % 2 ? 0.05 : -0.04, 0, -0.62, 0, () => chair(k))))
}
