import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { rigid, type Kit } from '../kit'
import { broadTree } from './castleEndTrees'
import {
  beacons,
  crossing,
  forecourtCar,
  kneeRail,
  lampColumn,
  litterBin,
  parkFrame,
  parkPoint,
  parkTrees,
  pier,
  poles,
  pollards,
  railings,
  redBox,
  type ParkTree,
} from './vineryParkPlan'

// Railings, crossing, trees and street furniture along Romsey Recreation
// Ground. Places and sources are in vineryParkPlan.ts. The old lamps and the
// trees further inside the park are not drawn, and the poles have no wires.
type V = [number, number, number]
type Random = ReturnType<typeof rng>
const iron = 'enamel:#1b1e1e',
  timber = 'matte:#4a433b',
  white = 'marking:#d9d7c7'

export function paintPark(k: Kit) {
  const { x, z, yaw } = parkFrame
  k.at(x, 0, z, yaw, () => {
    pavedStrip(k)
    zebra(k)
    fence(k)
    furniture(k)
    for (const [i, t] of parkTrees.entries()) grown(k, t, i)
    for (const p of pollards) pollard(k, p)
  })
}

/** The black car at 89, in the terms of a parked car on the road. */
export const forecourt = {
  centre: parkPoint(forecourtCar.at),
  // Its nose points west, square to the road.
  yaw: parkFrame.yaw,
  scale: forecourtCar.scale,
  height: forecourtCar.height,
  paint: forecourtCar.paint,
}

/** Tarmac from the back of the footway to the railings, falling to the level of the paths. */
function pavedStrip(k: Kit) {
  const finish = 'asphalt:#aaa6a0',
    [near, far] = [4.42, railings.west + 0.1],
    [high, low] = [0.067, -0.012]
  const ends = [pier.at[0] - 0.4, ...railings.runs.flat().slice(1)]
  for (let i = 1; i < ends.length; i++) {
    const [a, b] = [ends[i - 1], ends[i]],
      n = Math.max(1, Math.round((b - a) / 8))
    for (let j = 0; j < n; j++) {
      const s = a + ((b - a) * j) / n,
        t = a + ((b - a) * (j + 1)) / n
      k.tri([s, high, near], [t, low, far], [t, high, near], finish)
      k.tri([s, high, near], [s, low, far], [t, low, far], finish)
    }
  }
}

function zebra(k: Kit) {
  const y = -0.002,
    { from, to, zigzags } = crossing
  const mark = (a: Vec2, b: Vec2, w: number) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]),
      [u, v] = [((b[1] - a[1]) / l) * (w / 2), ((b[0] - a[0]) / l) * (w / 2)]
    k.convexGround(
      [
        [a[0] - u, a[1] + v],
        [b[0] - u, b[1] + v],
        [b[0] + u, b[1] - v],
        [a[0] + u, a[1] - v],
      ],
      y,
      white
    )
  }
  for (const v of [-2.36, -1.18, 0, 1.18, 2.36]) mark([from, v], [to, v], 0.59)
  for (const [start, turn] of [
    [from, -1],
    [to, 1],
  ]) {
    // Give-way line in short dashes, then the zigzags at the kerbs and in the middle.
    const line = start + turn * 1.1
    for (let v = -2.5; v < 2.6; v += 1) mark([line, v - 0.25], [line, v + 0.25], 0.2)
    for (const v of [-2.55, 0, 2.55])
      for (let i = 0; i < zigzags; i++) {
        const s = line + turn * (0.4 + i * 2.15),
          e = v * 0.98 + (i % 2 ? 0.16 : -0.16)
        mark([s, e], [s + turn * 2, v * 0.98 * 2 - e], 0.1)
      }
  }
}

function fence(k: Kit) {
  const { west, high, runs } = railings
  for (const [a, b] of runs) {
    const bays = Math.round((b - a) / 2.6),
      step = (b - a) / bays,
      n = Math.round(step / 0.118)
    for (let i = 0; i < bays; i++) {
      const s = a + i * step
      for (const y of [0.13, high - 0.2]) k.box(s + step / 2, y, west, step, 0.045, 0.02, iron)
      for (let j = 1; j < n; j++)
        k.box(s + (j * step) / n, high / 2 + 0.03, west, 0.018, high - 0.06, 0.018, iron)
    }
    for (let i = 0; i <= bays; i++) k.box(a + i * step, high / 2, west, 0.07, high + 0.1, 0.07, iron)
  }
  const { runs: knee, west: near, high: low } = kneeRail
  for (const [a, b] of knee) {
    const bays = Math.round((b - a) / 2.5),
      step = (b - a) / bays
    for (let i = 0; i < bays; i++) k.box(a + (i + 0.5) * step, low - 0.045, near, step, 0.09, 0.09, timber)
    for (let i = 0; i <= bays; i++) {
      const s = a + i * step
      k.box(s, low / 2 - 0.05, near, 0.1, low - 0.08, 0.1, timber)
    }
  }
  // Pier in buff brick with an oversailing stone and a block on top of it.
  const [s, v] = pier.at,
    w = pier.wide
  rigid(k, k.ground(s, v), () => {
    k.box(s, 0.02, v, w + 0.08, 0.34, w + 0.08, 'stock:#b8ab93')
    k.box(s, (pier.high - 0.3) / 2 + 0.05, v, w, pier.high - 0.3, w, 'stock:#cbbfa6')
    k.box(s, pier.high - 0.27, v, w + 0.16, 0.12, w + 0.16, 'stone:#9c9788')
    k.box(s, pier.high - 0.18, v, w + 0.06, 0.07, w + 0.06, 'stone:#a8a393')
    k.box(s, pier.high - 0.05, v, w - 0.08, 0.2, w - 0.08, 'stone:#9c9788')
  })
}

function furniture(k: Kit) {
  for (const [s, v] of beacons)
    rigid(k, k.ground(s, v), () => {
      k.cyl(s, 0.45, v, 0.068, 0.072, 1, iron, 12)
      for (let i = 0; i < 6; i++)
        k.cyl(s, 1.1 + i * 0.29, v, 0.043, 0.043, 0.29, i % 2 ? 'enamel:#22282d' : 'enamel:#e6e4da', 12)
      k.cyl(s, 2.7, v, 0.09, 0.06, 0.06, iron, 12)
      k.ball(s, 2.87, v, 0.17, 0.17, 0.17, 'enamel:#e0a51e')
    })
  const [s, v] = lampColumn
  rigid(k, k.ground(s, v), () => {
    k.cyl(s, 0.6, v, 0.075, 0.08, 1.25, '#8f989b', 12)
    k.cyl(s, 3.6, v, 0.04, 0.055, 4.8, '#98a1a4', 10)
    k.box(s, 6.02, v - 0.4, 0.17, 0.08, 0.9, '#a9b1b2')
    k.box(s, 5.97, v - 0.5, 0.12, 0.02, 0.5, '#e8e6da')
  })
  for (const {
    at: [a, b],
    tint,
  } of poles)
    rigid(k, k.ground(a, b), () => {
      k.cyl(a, 3.9, b, 0.1, 0.14, 8.1, 'matte:' + tint, 10)
      k.cyl(a, 7.96, b, 0.105, 0.105, 0.05, iron, 10)
      for (let i = 0; i < 9; i++)
        k.rod(a, 3.1 + i * 0.42, b, a + (i % 2 ? 0.26 : -0.26), 3.1 + i * 0.42, b, 0.011, iron, 5)
      k.box(a, 7.3, b + 0.13, 0.13, 0.34, 0.09, iron)
    })
  const [p, q] = redBox
  rigid(k, k.ground(p, q), () => {
    k.box(p + 0.13, 0.55, q, 0.07, 1.2, 0.07, iron)
    k.box(p - 0.03, 0.92, q, 0.34, 0.5, 0.28, 'enamel:#a52620')
    k.box(p - 0.03, 1.19, q, 0.38, 0.05, 0.33, 'enamel:#8f211c')
    k.box(p - 0.03, 0.88, q - 0.143, 0.23, 0.3, 0.01, '#dfddd2')
  })
  const [c, d] = litterBin
  rigid(k, k.ground(c, d), () => {
    k.box(c, 0.44, d, 0.5, 0.92, 0.5, iron)
    k.box(c, 0.94, d, 0.55, 0.08, 0.55, 'enamel:#2b2f2f')
    for (const e of [-1, 1]) k.box(c, 0.73, d + e * 0.252, 0.36, 0.15, 0.01, '#0b0c0c')
  })
}

const lime = ['#86a45c', '#769550', '#95b069', '#678747'],
  plane = ['#a3b46c', '#93a660', '#b2c07c', '#839856'],
  corner = ['#7f9c58', '#90aa66', '#6f8d4b', '#9db574']
function grown(k: Kit, { at, h, r, kind, lean }: ParkTree, i: number) {
  // The straight limes carry a tall, narrow head. The plane forks low and spreads.
  const spec = {
    lime: {
      clear: 3.6 + (i % 3) * 0.6,
      girth: 0.3 + h * 0.008,
      limbs: Math.round(12 + h * 0.4),
      stems: 1 + (i % 2),
    },
    plane: { clear: 2.6, girth: 0.42, limbs: 19, stems: 3 },
    corner: { clear: 2.2, girth: 0.17, limbs: 12, stems: 2 },
  }[kind]
  const bark = { lime: '#5d574c', plane: '#8b8064', corner: '#5f564a' }[kind]
  broadTree(k, {
    at,
    h,
    r,
    lean,
    ...spec,
    tints: { lime, plane, corner }[kind],
    bark,
    sprays: kind === 'corner' ? 54 : 62,
    size: kind === 'corner' ? 0.72 : 0.98 + h * 0.012,
  })
  // The stem tapers into its first boughs.
  const [s, v] = at,
    { clear, girth } = spec
  rigid(k, k.ground(s, v), () => k.cyl(s, clear + 0.44, v, girth * 0.84, girth * 1.085, 0.9, bark, 9))
}

// One leafy shoot from its root to its tip, `half` metres to either side.
function shoot(k: Kit, root: V, tip: V, half: V, tint: string, light: number) {
  const at = (p: V, t: number): V => [p[0] + half[0] * t, p[1] + half[1] * t, p[2] + half[2] * t]
  const [a, b, c, d] = [at(root, -0.66), at(root, 1.34), at(tip, 1.34), at(tip, -0.66)],
    shade: V = [light, light, light]
  k.tri(
    a,
    b,
    c,
    'xuLeaves:' + tint,
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    shade
  )
  k.tri(
    a,
    c,
    d,
    'xuLeaves:' + tint,
    [
      [0, 0],
      [1, 1],
      [0, 1],
    ],
    shade
  )
}
const pick = (r: Random, tints: string[]) => tints[Math.floor(r(tints.length))]
const ivy = ['#6c8a52', '#5d7b48', '#7a9660', '#546f42']

/** Old lime or poplar, cut back every few years to fists on three or four boughs. */
function pollard(k: Kit, { at: [s, v], h, r: wide, ivy: clad }: (typeof pollards)[number]) {
  const r = rng(Math.round(Math.abs(s * 61 + h * 17))),
    bark = '#6d6354'
  rigid(k, k.ground(s, v), () =>
    k.at(s, 0, v, 0, () => {
      const fork = h * 0.4,
        // It leans away from the traffic a little.
        bend = -0.06 - r(0.12),
        turned = r(Math.PI * 2)
      // The foot swells towards the kerb and the roots.
      k.cyl(bend * 0.05, 0.42, bend * 0.2, 0.268, 0.32, 0.6, bark, 10)
      k.cyl(0, 0.05, 0, 0.32, 0.45, 0.24, bark, 10)
      k.rod(0, 0, 0, bend * 0.4, fork * 0.55, bend, 0.27, bark, 10)
      k.rod(bend * 0.4, fork * 0.55, bend, 0, fork, bend * 0.6, 0.25, bark, 10)
      for (let i = 0; i < 6; i++) {
        // Shallow burrs
        const a = i * 2.4 + r(0.6)
        k.ball(
          0.09 * Math.cos(a),
          0.6 + i * fork * 0.15,
          bend * 0.6 + 0.09 * Math.sin(a),
          0.225,
          0.36,
          0.225,
          bark
        )
      }
      const boughs = wide > 1.9 ? 4 : 3,
        base = h - 2.6
      for (let i = 0; i <= boughs; i++) {
        // The last one goes straight up.
        const out = i < boughs ? wide * (0.42 + r(0.14)) : 0.1,
          a = turned + (i * Math.PI * 2) / boughs + r(0.4)
        const fist: V = [out * Math.cos(a), base - (i < boughs ? 0.35 + r(0.4) : 0), out * Math.sin(a)]
        const elbow: V = [fist[0] * 0.7, fork + (fist[1] - fork) * 0.55, fist[2] * 0.7]
        k.rod(0, fork - 0.12, bend * 0.6, ...elbow, 0.15, bark, 8)
        k.rod(...elbow, ...fist, 0.12, bark, 8)
        k.ball(...fist, 0.27, 0.23, 0.27, bark)
        for (let j = 0; j < 4; j++) {
          const b = a + j * 1.7 + r(0.5),
            e = 0.35 + r(0.5)
          k.rod(
            ...fist,
            fist[0] + e * Math.cos(b),
            fist[1] + 1.3 + r(0.6),
            fist[2] + e * Math.sin(b),
            0.02,
            bark,
            4
          )
        }
      }
      // This year's shoots close into one round head that reaches down past the fists.
      const low = fork * 0.92 + 0.25,
        tall = h - low,
        n = Math.round(wide * tall * 50)
      k.ball(0, low + tall * 0.6, 0, wide * 0.5, tall * 0.26, wide * 0.5, 'grass:#5d7440')
      for (let i = 0; i < n; i++) {
        const f = (i + r()) / n,
          a = i * 2.39996 + r(0.8),
          rim = wide * Math.min(1, 0.42 + f * 1.5) * Math.sqrt(Math.max(0.04, 1 - f ** 3.2)),
          e = rim * (0.62 + 0.42 * Math.sqrt(r()))
        const l = 0.62 + r(0.34),
          tilt = f * 1.2 - 0.25 + (r() - 0.5) * 0.9,
          turn = a + (r() - 0.5) * 1.5,
          roll = (r() - 0.5) * 2.2,
          w = l * 0.36
        const [c, d] = [Math.cos(turn), Math.sin(turn)]
        const root: V = [e * Math.cos(a) - c * l * 0.4, low + tall * f * 0.94, e * Math.sin(a) - d * l * 0.4]
        shoot(
          k,
          root,
          [root[0] + l * Math.cos(tilt) * c, root[1] + l * Math.sin(tilt), root[2] + l * Math.cos(tilt) * d],
          [-d * Math.cos(roll) * w, Math.sin(roll) * w, c * Math.cos(roll) * w],
          pick(r, lime),
          0.5 + 0.5 * Math.min(1, e / Math.max(0.4, rim))
        )
      }
      if (!clad) return
      for (let i = 0; i < 130; i++) {
        const y = 0.35 + (fork + 0.2) * (i / 130),
          a = i * 2.39996 + r(0.6),
          l = 0.26 + r(0.16),
          e = 0.3 + r(0.1)
        const [c, d] = [Math.cos(a), Math.sin(a)]
        shoot(
          k,
          [e * c, y + 0.1, bend * 0.6 + e * d],
          [(e + 0.12) * c, y - l * 0.8, bend * 0.6 + (e + 0.12) * d],
          [-d * l * 0.42, 0, c * l * 0.42],
          pick(r, ivy),
          0.7 + r(0.3)
        )
      }
    })
  )
}
