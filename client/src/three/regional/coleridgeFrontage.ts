import type { Kit } from '../kit'
import { broadTree } from './castleEndTrees'
import {
  board,
  coleridgeFurniture,
  fence,
  gate,
  shelter,
  shelters,
  toMap,
  trees,
  type Piece,
  type Spot,
} from './coleridgePlan'
import { ground, onPlan, paving } from './coleridgeSchool'

// Railings, gate piers, hedge, shelters and trees between the school and the
// road. Sources and measurements are in coleridgePlan.ts. Heights scale to the
// piers, estimated at 1.75 m. The kinds of tree, the ground under the shelters
// and the wording kept from the entrance sign rest on the view of 2016.
const iron = 'metal:#24282b',
  blue = 'metal:#24305a'
const both = [-1, 1]

/** A piece of the plan in its own frame, on the ground at its middle. */
function on(k: Kit, level: number, { a, b }: Pick<Piece, 'a' | 'b'>, paint: (w: number) => void) {
  const spot: Spot = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
  const yaw = Math.atan2(b[1] - a[1], b[0] - a[0])
  k.at(spot[0], ground(k, spot, level), -spot[1], yaw, () => paint(Math.hypot(b[0] - a[0], b[1] - a[1])))
}

/** Square bars on two rails, with plain spikes or joined in pairs by a bow. */
function panel(k: Kit, w: number, bow: boolean) {
  const n = 2 * Math.round(w / 0.29),
    top = bow ? 1.16 : 1.32
  for (const y of [0.16, bow ? 1.02 : 1.17]) k.box(0, y, 0, w, 0.045, 0.012, iron)
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n - 0.5) * w
    k.box(x, (top - 0.06) / 2, 0, 0.019, top + 0.06, 0.019, iron)
    if (bow && i % 2 === 0) {
      const next = x + w / n
      for (const [s, foot] of [
        [1, x],
        [-1, next],
      ])
        k.box(foot + s * 0.018, top + 0.042, 0, 0.019, 0.096, 0.019, iron, 0, 0, -s * 0.4)
      k.box((x + next) / 2, top + 0.084, 0, w / n - 0.06, 0.019, 0.019, iron)
    }
  }
  k.box(-w / 2, 0.64, 0, 0.05, 1.42, 0.05, iron)
}

const leaf = ['grass:#4d6237', 'grass:#57683b', 'grass:#475b34']
function hedge(k: Kit, w: number, seed: number) {
  for (const [i, s] of both.entries()) {
    const n = (seed * 2 + i) * 2.399
    const high = 1.36 + 0.07 * Math.sin(n),
      deep = 1.06 + 0.1 * Math.cos(n * 1.7)
    const tint = leaf[(seed * 3 + i * 2) % 3]
    k.box((s * w) / 4, high / 2 - 0.1, 0, w / 2 + 0.04, high, deep, tint)
    k.box((s * w) / 4, high - 0.06, 0, w / 2 - 0.12, 0.14, deep - 0.22, tint)
  }
}

/** White pier with a base course and a weathered stone cap. */
function pier(k: Kit) {
  const paint = '#e6e5df'
  k.box(0, 0.12, 0, 0.6, 0.48, 0.6, paint)
  k.box(0, 0.98, 0, 0.55, 1.3, 0.55, paint)
  k.box(0, 1.67, 0, 0.59, 0.1, 0.59, 'stone:#b5b1a2')
  k.box(0, 1.73, 0, 0.42, 0.05, 0.42, 'stone:#aaa695')
}

/** Curved roof on three frames. Each frame fans out from one foot. */
function cover(k: Kit, level: number, { from, to }: (typeof shelters)[number]) {
  const w = to - from,
    n = 7
  // From the high side by the drive to the low side.
  const height = (f: number) => 2.58 - 0.12 * (1 - f) ** 6 - 0.78 * f ** 2.1
  const foot = ground(k, [from + w * shelter.stem, (shelter.front + shelter.back) / 2], level)
  const at = (f: number, drop = 0): [number, number] => [from + w * f, foot + height(f) - drop]
  const [z0, z1] = [-shelter.back, -shelter.front]
  for (let i = 0; i < n; i++) {
    const [x, y] = at(i / n),
      [u, v] = at((i + 1) / n)
    const long = Math.hypot(u - x, v - y) + 0.02
    k.at((x + u) / 2, (y + v) / 2, (z0 + z1) / 2, 0, () =>
      k.box(
        0,
        0,
        0,
        long,
        0.035,
        z1 - z0,
        i % 2 ? 'metal:#2c3a68' : 'metal:#28345f',
        0,
        0,
        Math.atan((v - y) / (u - x))
      )
    )
  }
  for (const z of [z0 + 0.25, (z0 + z1) / 2, z1 - 0.25]) {
    const base: [number, number] = [from + w * shelter.stem, foot - 0.08]
    k.box(base[0], foot + 0.02, z, 0.42, 0.04, 0.24, blue)
    for (const [f, bend] of [
      [0.1, 0.42],
      [0.42, 0.55],
      [0.93, 0.72],
    ]) {
      const [x, y] = at(f, 0.03)
      // The arms leave the foot steeply and lean out near the top.
      const knee: [number, number] = [base[0] + (x - base[0]) * bend, foot + (y - foot) * 0.66]
      k.rod(...base, z, ...knee, z, 0.036, blue, 8)
      k.rod(...knee, z, x, y, z, 0.034, blue, 8)
    }
    for (let i = 0; i < n; i += 2) {
      const [x, y] = at(i / n, 0.05),
        [u, v] = at(Math.min(1, (i + 2) / n), 0.05)
      k.rod(x, y, z, u, v, z, 0.026, blue, 6)
    }
  }
  // Hoops for bicycles along the middle.
  for (let z = z0 + 0.7; z < z1 - 0.3; z += 0.8) {
    const x = from + w * shelter.stem,
      steel = 'metal:#9ea3a6'
    for (const s of both) k.rod(x + s * 0.38, foot - 0.05, z, x + s * 0.38, foot + 0.72, z, 0.022, steel, 6)
    k.rod(x - 0.38, foot + 0.72, z, x + 0.38, foot + 0.72, z, 0.022, steel, 6)
  }
}

function entranceSign(k: Kit, level: number) {
  on(k, level, { a: board[0], b: board[1] }, () => {
    for (const s of both) k.box(s * 0.47, 1.3, 0, 0.06, 2.7, 0.06, 'metal:#b9bdbf')
    k.box(0, 2.21, 0.035, 1.02, 0.86, 0.03, '#eceff0')
    k.box(0, 1.86, 0.052, 1.02, 0.17, 0.006, '#2467ad')
    k.sign(0, 1.86, 0.057, 0.8, 0.12, 'Main Entrance', '#2467ad', '#f2f5f6')
  })
}

export function coleridgeFrontage(k: Kit, level: number) {
  if (k.scope === 'building') return
  onPlan(k, () => {
    coleridgeFurniture.forEach((p, i) => {
      if (p.part === 'rail' || p.part === 'bow' || p.part === 'gate')
        on(k, level, p, (w) => panel(k, w, p.part === 'bow'))
      if (p.part === 'hedge') on(k, level, p, (w) => hedge(k, w, i))
      if (p.part === 'pier') on(k, level, p, () => pier(k))
    })
    for (const s of shelters) cover(k, level, s)
    entranceSign(k, level)
    // Tarmac between the gate and the canopy.
    paving(
      k,
      [
        [gate.at - 11, fence + 0.3],
        [gate.at + 10.2, fence + 0.3],
        [gate.at + 10.2, -6],
        [gate.at - 11, -6],
      ],
      'asphalt:#8b8985'
    )
  })
  for (const { at, h, r, birch } of trees)
    broadTree(k, {
      at: toMap(at),
      h,
      r,
      clear: birch ? 2.4 : h * 0.26,
      girth: birch ? 0.15 : h / 38,
      tints: birch ? ['#a3b56c', '#8fa45c', '#b5c27c'] : ['#7f9c5c', '#6f8c4f', '#8da566', '#5f7c46'],
      bark: birch ? '#dad8cf' : '#5f564b',
      limbs: birch ? 13 : Math.round(8 + r),
      sprays: birch ? 40 : 78,
      size: birch ? 0.56 : 0.54,
      weep: birch ? 0.5 : undefined,
      stems: birch ? 1 : 2,
    })
}
