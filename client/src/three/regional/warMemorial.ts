import { terrainHeight } from '@camwalk/shared'
import type { Vec2 } from '../../geo'
import { rigid, terrain, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { alongParts, type P3 } from './placeParts'
import { panel, quad } from './stationTerrace'

// The Homecoming by R. Tait McKenzie, 1922, with the garden railings, gate, bench
// and milestone round it. Sizes come from people beside it in photographs of 2016
// and 2023, so they are estimates. The carving is suggested, not copied.
// https://www.geograph.org.uk/photo/7646236
// https://www.geograph.org.uk/photo/5209580
// https://www.geograph.org.uk/photo/3609716
const bronze = 'metal:#6d8a80',
  shadow = 'metal:#55706a',
  stone = 'portland:#d3cec0',
  worn = 'portland:#c2bba9',
  carved = 'portland:#b5ae9d',
  paint = 'enamel:#2b3a32'

/** Centre of one section of a limb, then its half width across X and its half depth. */
type Section = [x: number, y: number, z: number, across: number, deep?: number]
/** A closed form through oval sections, for limbs and cloth. */
function loft(k: Kit, sections: Section[], finish: string, n = 8) {
  const rings = sections.map(([x, y, z, a, b = a], i) => {
    const p = sections[Math.max(0, i - 1)],
      q = sections[Math.min(sections.length - 1, i + 1)]
    const t = [q[0] - p[0], q[1] - p[1], q[2] - p[2]],
      size = Math.hypot(...t)
    const [u, v, w] = t.map((c) => c / size)
    // One axis stays as near to X as the limb allows.
    const flat = Math.hypot(1 - u * u, u * v, u * w)
    const s = [(1 - u * u) / flat, (-u * v) / flat, (-u * w) / flat]
    const f = [v * s[2] - w * s[1], w * s[0] - u * s[2], u * s[1] - v * s[0]]
    return Array.from({ length: n }, (_, j): P3 => {
      const c = Math.cos((j / n) * Math.PI * 2) * a,
        d = Math.sin((j / n) * Math.PI * 2) * b
      return [x + s[0] * c + f[0] * d, y + s[1] * c + f[1] * d, z + s[2] * c + f[2] * d]
    })
  })
  for (let i = 1; i < rings.length; i++)
    for (let j = 0; j < n; j++) {
      const m = (j + 1) % n
      quad(k, rings[i - 1][j], rings[i - 1][m], rings[i][m], rings[i][j], finish)
    }
  const [low, high] = [rings[0], rings[rings.length - 1]]
  for (let j = 2; j < n; j++) k.tri(high[0], high[j - 1], high[j], finish)
  // The foot is hollow, like the skirt of a tunic.
  const [x, y, z, a] = sections[0],
    [u, v, w] = sections[1]
  const t = (a * 0.35) / Math.hypot(u - x, v - y, w - z)
  const hub: P3 = [x + (u - x) * t, y + (v - y) * t, z + (w - z) * t]
  for (let j = 0; j < n; j++) k.tri(hub, low[(j + 1) % n], low[j], finish)
}

/** The soldier in metres of a man 1.8 m tall. He strides along +Z, bareheaded, with his right arm out. */
function soldier(k: Kit, scale: number) {
  const part = (sections: Section[], n = 8, finish = bronze) =>
    loft(
      k,
      sections.map((s) => s.map((v = 0) => v * scale) as Section),
      finish,
      n
    )
  // Left leg under him, right leg far behind with the heel up
  part([
    [0.1, 0.94, 0.03, 0.1, 0.115],
    [0.11, 0.72, 0.15, 0.092, 0.105],
    [0.11, 0.5, 0.23, 0.066, 0.075],
    [0.11, 0.36, 0.25, 0.066, 0.078],
    [0.11, 0.1, 0.27, 0.045, 0.05],
  ])
  part([
    [-0.1, 0.94, -0.02, 0.1, 0.115],
    [-0.11, 0.73, -0.14, 0.092, 0.105],
    [-0.11, 0.51, -0.26, 0.066, 0.075],
    [-0.11, 0.38, -0.37, 0.064, 0.076],
    [-0.11, 0.17, -0.58, 0.045, 0.05],
  ])
  part([
    [0.11, 0.05, 0.2, 0.045, 0.05],
    [0.11, 0.055, 0.3, 0.055, 0.055],
    [0.12, 0.035, 0.48, 0.05, 0.035],
  ])
  part([
    [-0.11, 0.17, -0.66, 0.042, 0.045],
    [-0.11, 0.1, -0.57, 0.052, 0.055],
    [-0.12, 0.03, -0.42, 0.048, 0.032],
  ])
  // Tunic with its skirt, belt, chest and shoulders, leaning into the stride
  part(
    [
      [0, 0.7, -0.02, 0.215, 0.2],
      [0, 0.86, 0, 0.185, 0.155],
      [0, 0.98, 0.02, 0.165, 0.125],
      [0, 1.02, 0.025, 0.172, 0.132],
      [0, 1.18, 0.05, 0.185, 0.128],
      [0, 1.36, 0.08, 0.205, 0.13],
      [0, 1.45, 0.09, 0.17, 0.1],
      [0, 1.5, 0.1, 0.08, 0.075],
    ],
    10
  )
  for (const s of [-1, 1])
    k.box(s * 0.1 * scale, 1.29 * scale, 0.21 * scale, 0.11 * scale, 0.12 * scale, 0.03 * scale, shadow, -0.1)
  // Head turned a little to the road
  part([
    [0, 1.48, 0.105, 0.055, 0.058],
    [-0.005, 1.56, 0.125, 0.062, 0.07],
    [-0.01, 1.62, 0.135, 0.075, 0.092],
    [-0.01, 1.7, 0.13, 0.078, 0.1],
    [-0.008, 1.76, 0.12, 0.064, 0.082],
    [-0.008, 1.795, 0.115, 0.025, 0.035],
  ])
  k.box(-0.025 * scale, 1.635 * scale, 0.235 * scale, 0.025 * scale, 0.05 * scale, 0.035 * scale, bronze, -0.3)
  // Right arm reaching ahead with the helmet
  part([
    [-0.19, 1.43, 0.08, 0.07, 0.075],
    [-0.27, 1.3, 0.19, 0.06, 0.06],
    [-0.31, 1.19, 0.32, 0.05, 0.05],
    [-0.31, 1.12, 0.48, 0.042, 0.042],
    [-0.3, 1.08, 0.6, 0.032, 0.032],
    [-0.3, 1.06, 0.7, 0.045, 0.03],
  ])
  k.at(-0.3 * scale, 1.01 * scale, 0.78 * scale, 0, () => {
    k.cyl(0, 0, 0, 0.155 * scale, 0.165 * scale, 0.02 * scale, bronze, 14, 0.35)
    k.ball(0, 0.02 * scale, 0.01 * scale, 0.115 * scale, 0.09 * scale, 0.115 * scale, bronze)
  })
  // Left arm bent to hold the rifle over his shoulder
  part([
    [0.19, 1.43, 0.08, 0.07, 0.075],
    [0.29, 1.28, 0.09, 0.06, 0.062],
    [0.31, 1.15, 0.14, 0.052, 0.052],
    [0.25, 1.2, 0.27, 0.042, 0.042],
    [0.19, 1.27, 0.36, 0.04, 0.04],
  ])
  const line = (t: number): P3 => [0.17 * scale, (1.24 + 0.6 * t) * scale, (0.52 - 1.28 * t) * scale]
  k.rod(...line(0.2), ...line(1), 0.021 * scale, shadow, 6)
  k.rod(...line(0), ...line(0.32), 0.04 * scale, bronze, 6)
  // Pack, rolled blanket, haversack and bottle
  part(
    [
      [0, 1.08, -0.14, 0.15, 0.075],
      [0, 1.12, -0.16, 0.18, 0.1],
      [0, 1.36, -0.15, 0.185, 0.11],
      [0, 1.42, -0.12, 0.15, 0.08],
    ],
    8,
    shadow
  )
  k.rod(
    -0.24 * scale,
    1.47 * scale,
    -0.14 * scale,
    0.24 * scale,
    1.47 * scale,
    -0.14 * scale,
    0.075 * scale,
    bronze,
    8
  )
  k.box(0.21 * scale, 0.84 * scale, -0.06 * scale, 0.09 * scale, 0.24 * scale, 0.22 * scale, shadow)
  k.box(-0.2 * scale, 0.86 * scale, -0.08 * scale, 0.09 * scale, 0.19 * scale, 0.13 * scale, bronze)
}

/** Shield between figures and foliage, in low relief on a sunk panel facing local +Z. */
function relief(k: Kit, w: number, h: number, wide: boolean) {
  panel(k, -w / 2, -h / 2, w / 2, h / 2, 0.004, carved)
  for (const s of [-1, 1]) {
    k.box(0, (s * h) / 2, 0.02, w + 0.1, 0.06, 0.04, stone)
    k.box((s * w) / 2, 0, 0.02, 0.06, h, 0.04, stone)
  }
  loft(
    k,
    [
      [0, -0.3 * h, 0.02, 0.03, 0.03],
      [0, -0.12 * h, 0.03, 0.17, 0.05],
      [0, 0.16 * h, 0.03, 0.21, 0.055],
      [0, 0.32 * h, 0.02, 0.18, 0.03],
    ],
    stone
  )
  if (!wide) return
  for (const s of [-1, 1]) {
    // A standing figure, then scrolls towards the end
    loft(
      k,
      [
        [s * 0.37, -0.42 * h, 0.01, 0.09, 0.035],
        [s * 0.35, -0.05 * h, 0.02, 0.075, 0.045],
        [s * 0.34, 0.18 * h, 0.025, 0.095, 0.045],
        [s * 0.34, 0.27 * h, 0.02, 0.035, 0.03],
      ],
      stone,
      6
    )
    k.ball(s * 0.34, 0.36 * h, 0.03, 0.05, 0.06, 0.035, stone)
    for (const [u, v, r] of [
      [0.55, -0.2, 0.1],
      [0.6, 0.12, 0.085],
      [0.52, 0.34, 0.06],
    ])
      k.cyl(s * u, v * h, 0.02, r * 0.7, r, 0.045, stone, 9, Math.PI / 2)
  }
}

function wreath(k: Kit, x: number, z: number, yaw: number, leafy: boolean) {
  const n = 9,
    r = 0.17
  k.at(x, 0.35, z, yaw, () => {
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5) / n) * Math.PI * 2
      k.box(
        Math.cos(a) * r,
        0.22 + Math.sin(a) * r,
        0.09 - Math.sin(a) * 0.05,
        0.09,
        0.13,
        0.08,
        leafy ? '#3e5a35' : i % 3 ? '#b3202a' : '#8f1720',
        -0.3,
        0,
        a
      )
    }
  })
}

/** Plinth and statue in the local frame, with the long side along Z and the soldier facing +Z. */
export function homecoming(k: Kit, [x, z]: Vec2, yaw: number) {
  rigid(k, terrainHeight(x, z), () =>
    k.at(x, 0, z, yaw, () => {
      const block = (w: number, d: number, y: number, h: number, finish = stone) =>
        k.box(0, y + h / 2, 0, w, h, d, finish)
      block(2.2, 3.3, -0.2, 0.55, worn)
      block(1.72, 2.72, 0.35, 0.16, worn)
      block(1.6, 2.6, 0.51, 1.01)
      block(1.46, 2.46, 1.52, 0.12)
      block(1.28, 2.2, 1.64, 1.1)
      block(1.4, 2.32, 2.74, 0.1)
      block(1.62, 2.54, 2.84, 0.16)
      block(1.36, 2.28, 3, 0.2, worn)
      block(1.1, 2.02, 3.2, 0.12, shadow)
      for (const turn of [0, 1, 2, 3])
        k.at(0, 0, 0, (turn * Math.PI) / 2, () => {
          const side = turn % 2,
            [out, wide] = side ? [0.64, 1.5] : [1.1, 0.74]
          k.at(0, 2.2, out, 0, () => relief(k, wide, 0.78, !!side))
          // Worn lines of the inscription
          if (side)
            for (let i = 0; i < 6; i++) {
              const half = [0.86, 0.72, 0.8, 0.82, 0.3, 0.66][i]
              panel(k, -half, 1.36 - i * 0.125, half, 1.4 - i * 0.125, 0.804, worn)
            }
        })
      // Poppies at the foot of the side that faces the road
      for (const [i, v] of [-0.95, -0.55, -0.12, 0.32, 0.72, 1.08].entries())
        wreath(k, -0.88, v, -Math.PI / 2, i === 1)
      k.at(0, 3.3, 0, 0, () => soldier(k, 1.3))
    })
  )
}

/** Spear-topped railings on a stone kerb, one bar every 13 cm. */
export function* railings(k: Kit, line: Vec2[]) {
  yield* alongParts(k, line, 2.4, (size, _, last) => {
    const n = Math.max(1, Math.round(size / 0.13))
    k.box(0, 0.02, 0, size, 0.22, 0.2, 'stone:#a9a294')
    for (const y of [0.28, 1.5]) k.box(0, y, 0, size, 0.05, 0.03, paint)
    for (let i = 1; i < n; i++) bar(k, (i / n - 0.5) * size, 1.68)
    for (const x of last ? [-size / 2, size / 2] : [-size / 2]) {
      k.box(x, 0.92, 0, 0.06, 1.86, 0.06, paint)
      k.ball(x, 1.89, 0, 0.055, 0.055, 0.055, paint)
    }
  })
}
function bar(k: Kit, x: number, top: number, foot = 0.12) {
  k.box(x, (top + foot) / 2, 0, 0.018, top - foot, 0.018, paint)
  // The spear is a flat blade.
  for (const s of [-1, 1])
    k.tri([x - s * 0.026, top - 0.01, 0], [x + s * 0.026, top - 0.01, 0], [x, top + 0.13, 0], paint)
}

/** Open double gate between tall posts, with an iron band overhead. */
export function gate(k: Kit, leaves: Vec2[][]) {
  terrain(k, () => {
    for (const [a, b] of leaves) {
      const w = length(a, b),
        n = Math.round(w / 0.13)
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
        for (const y of [0.16, 0.95, 1.45]) k.box(0, y, 0, w, 0.05, 0.035, paint)
        // The tops sweep up towards the post.
        for (let i = 0; i <= n; i++) bar(k, (i / n - 0.5) * w, 1.62 + 0.42 * (1 - i / n) ** 2, 0.08)
      })
      k.box(a[0], 1.25, a[1], 0.13, 2.6, 0.13, paint)
      k.ball(a[0], 2.62, a[1], 0.095, 0.11, 0.095, paint)
    }
    const [[p], [q]] = leaves,
      w = length(p, q)
    k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, yawOf(p, q), () => {
      for (const y of [2.3, 2.48]) k.box(0, y, 0, w, 0.035, 0.035, paint)
      for (let i = 1; i < 14; i++) k.box((i / 14 - 0.5) * w, 2.39, 0, 0.016, 0.16, 0.016, paint)
    })
  })
}

/** Long bench of timber slats on low stone piers. */
export function* longBench(k: Kit, line: Vec2[]) {
  yield* alongParts(k, line, 3.2, (size, _, last) => {
    for (const z of [-0.17, 0, 0.17]) k.box(0, 0.45, z, size, 0.06, 0.14, 'matte:#8d8577')
    for (const x of last ? [-size / 2, size / 2] : [-size / 2]) k.box(x, 0.2, 0, 0.62, 0.44, 0.46, stone)
  })
}

/** Milestone of 1731: a worn slab with a rounded top that widens upwards. */
export function milestone(k: Kit, [x, z]: Vec2, yaw: number) {
  terrain(k, () =>
    k.at(x, 0, z, yaw, () =>
      loft(
        k,
        [
          [0, -0.08, 0, 0.21, 0.16],
          [0, 0.55, 0, 0.26, 0.18],
          [0, 0.78, 0, 0.27, 0.185],
          [0, 0.88, 0, 0.23, 0.15],
          [0, 0.91, 0, 0.13, 0.09],
        ],
        'stone:#c4bcab',
        8
      )
    )
  )
}

/** Tall fabric banner and a framed notice board beside the gate, both without words. */
export function gateSigns(k: Kit, banner: Vec2, notice: Vec2) {
  terrain(k, () => {
    k.at(...([banner[0], 0, banner[1]] as const), 1.1, () => {
      k.cyl(0, 2.4, 0, 0.035, 0.045, 5, 'metal:#9da2a3', 8)
      k.box(0.36, 4.75, 0, 0.72, 0.03, 0.03, 'metal:#9da2a3')
      for (const [y, h, tint] of [
        [3.95, 1.5, '#7a5a8c'],
        [2.95, 0.5, '#2f7f9c'],
      ] as const)
        k.box(0.38, y, 0, 0.66, h, 0.015, tint)
      k.ball(0.36, 4.2, 0.012, 0.2, 0.2, 0.008, '#c8b3d2')
      k.ball(0.45, 3.75, 0.012, 0.16, 0.16, 0.008, '#e0c25a')
    })
    k.at(...([notice[0], 0, notice[1]] as const), 0.9, () => {
      for (const s of [-1, 1]) k.box(s * 0.48, 0.9, 0, 0.08, 2, 0.08, 'matte:#5f4a37')
      k.box(0, 1.35, 0, 0.9, 1.05, 0.06, 'matte:#6f5640')
      k.box(0, 1.35, 0.035, 0.76, 0.9, 0.01, '#dcdccf')
      k.box(-0.17, 1.42, 0.044, 0.32, 0.6, 0.006, '#7f9a6c')
      k.box(0.19, 1.5, 0.044, 0.28, 0.4, 0.006, '#a9b7a0')
      k.box(0, 1.96, 0, 1.12, 0.07, 0.2, 'enamel:#4c6b4a')
    })
  })
}
