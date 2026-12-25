import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { walkHeight } from '../walkHeight'
import { iron, type Point } from './magdaleneCourt'
import { groundOver, type Ground } from './magdaleneGrounds'

// The buff brick river wall below Bright’s Building and the Pepys garden,
// and the trees that frame the river front and the New Library. The wall is
// a facing in front of the shared bank, on the same mapped shore. It stands
// low beside the drive and hides the foot of the garden further on.
// 5 October 2020: https://www.geograph.org.uk/photo/6958110
// 29 August 2017: https://www.geograph.org.uk/photo/5633827
// 10 December 2016: https://www.geograph.org.uk/photo/5342419
// 14 March 2024: https://commons.wikimedia.org/wiki/File:New_Library,_Magdalene_College_2024-03-14_(1).jpg
// The yew is placed from the architects’ site plan of the garden court:
// https://www.archdaily.com/986471/new-library-magdalene-college-niall-mclaughlin-architects
// The wall is ±0.3 m. Tree sizes and the places of the maples are estimates.
const facing = 'stock:#d9c8a6',
  wet = 'stock:#8f8467',
  capping = 'stock:#b3a184'

/** Left to right as seen from the river, with the height above the ground. */
export const riverWall: [Vec2, number][] = [
  [[-64, -665.14], 0.45],
  [[-62.9, -666.3], 0.45],
  [[-60.83, -668.83], 0.45],
  [[-53.62, -677.62], 0.45],
  [[-50.6, -681.3], 0.45],
  [[-45.67, -685.67], 0.4],
  [[-34.1, -695.9], 0.4],
  [[-29.3, -702.1], 0.4],
  [[-24.13, -712.13], 0.4],
  [[-18.7, -722.7], 0.4],
  [[-17, -726], 1],
  [[-13.11, -736], 1.05],
  [[-9.44, -745.44], 1.05],
  [[-8.6, -747.6], 0.5],
  [[-3.92, -755.92], 0.5],
  [[-2.3, -758.8], 0.5],
]

export function riverFacing(k: Kit, level: number) {
  const water = -level
  for (let i = 1; i < riverWall.length; i++) {
    const [a, rise] = riverWall[i - 1],
      [b, next] = riverWall[i]
    const w = length(a, b),
      n = Math.max(1, Math.round(w / 3.2)),
      yaw = yawOf(a, b)
    for (let j = 0; j < n; j++) {
      const at = (t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
      const p = at(j / n),
        q = at((j + 1) / n)
      // The coping steps where the garden wall rises beside the river path.
      const lift = Math.abs(rise - next) > 0.3 ? rise : rise + ((next - rise) * (j + 0.5)) / n
      const [l, r] = [p, q].map((v) => walkHeight(...v) - level + lift)
      const d = length(p, q),
        lean = Math.atan2(r - l, d),
        top = (l + r) / 2,
        foot = water - 0.3
      k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, yaw, () => {
        k.box(0, (top + foot) / 2 - 0.05, -0.1, d + 0.04, top - foot - 0.1, 0.36, facing)
        k.box(0, water + 0.05, -0.09, d + 0.05, 0.36, 0.38, wet)
        k.box(0, top - 0.09, -0.1, d + 0.06, 0.06, 0.42, facing, 0, 0, lean)
        k.box(0, top - 0.02, -0.1, d + 0.07, 0.11, 0.48, capping, 0, 0, lean)
        // Round tie plates and weep holes, one of each to a length.
        if (rise < 0.5 && j % 2 === 0) {
          k.cyl(-0.6, water + 0.72, 0.09, 0.11, 0.11, 0.03, iron, 10, Math.PI / 2)
          k.box(0.7, water + 0.42, 0.083, 0.09, 0.11, 0.01, '#2c2a24')
        }
      })
    }
  }
}

/** Small street maples beside the drive, and one on the lawn of River Court. */
export const maples: [number, number, number, number][] = [
  [-33, -698.77, 1.5, 1],
  [-28.75, -705.12, 1.6, 2],
  [-26.38, -709.63, 1.45, 3],
  [-23.4, -715.46, 1.5, 4],
  [-56.3, -682.7, 1.7, 5],
]
/** The spreading yew of the garden court. */
export const yew: [number, number] = [-63.02, -771.48]

const wild = (i: number, j: number) => {
  const s = Math.abs(Math.sin(i * 12.9898 + j * 78.233)) * 43758.5453
  return s - Math.floor(s)
}

// The trunk forks low into rising boughs. The crown is open enough to show
// the branches and the windows behind, in summer leaf.
function maple(k: Kit, [x, z, r, seed]: [number, number, number, number], ground: Ground) {
  const y = ground(x, z),
    bark = '#5f5346',
    greens = ['#4f6b30', '#5f7d39', '#44602c', '#72904a', '#808f48']
  k.cyl(x, y + 0.75, z, 0.07, 0.105, 1.7, bark, 9)
  const boughs = 6
  for (let i = 0; i < boughs; i++) {
    const a = seed * 1.7 + (i * 2 * Math.PI) / boughs + 0.4 * wild(i, seed),
      out = r * (i % 2 ? 0.42 : 0.62)
    const elbow = [x + out * 0.5 * Math.cos(a), y + 2.35 + 0.15 * (i % 2), z + out * 0.5 * Math.sin(a)]
    k.rod(x, y + 1.45 + 0.05 * i, z, elbow[0], elbow[1], elbow[2], 0.036, bark, 6)
    // Three twigs leave each bough, and each carries a loose tuft of leaves.
    for (let t = 0; t < 3; t++) {
      const b = a + (t - 1) * 0.72,
        far = out * (t === 1 ? 1 : 1.18)
      const tip = [
        x + far * Math.cos(b),
        y + (t === 1 ? 3.75 : 2.75) + 0.55 * (i % 2) + 0.35 * wild(i * 3 + t, seed),
        z + far * Math.sin(b),
      ]
      k.rod(elbow[0], elbow[1], elbow[2], tip[0], tip[1], tip[2], 0.018, bark, 4)
      const size = r * 0.36
      for (let n = 0; n < 76; n++) {
        const g = 1 - (2 * (n + 0.5)) / 76,
          m = Math.sqrt(1 - g * g),
          turn = n * 2.39996 + i + t,
          deep = 0.35 + 0.75 * Math.sqrt(wild(n, i * 5 + t + seed))
        const c = [
          tip[0] + size * deep * m * Math.cos(turn),
          tip[1] + size * deep * g * 1.05,
          tip[2] + size * deep * m * Math.sin(turn),
        ]
        // Broad leaves lie nearly level and tilt a little each way.
        const s = wild(n * 7 + t, i + seed),
          l = 0.11 + 0.05 * s,
          w = 0.055 + 0.025 * s,
          q = turn + s * 2.4,
          u = Math.cos(q),
          v = Math.sin(q),
          roll = 0.09 * (wild(n, t + 9) - 0.5)
        const base: Point = [c[0] - u * l, c[1] + 0.045, c[2] - v * l],
          end: Point = [c[0] + u * l, c[1] - 0.06, c[2] + v * l]
        const ink = Math.floor(s * 61) % greens.length
        k.tri(base, [c[0] - v * w, c[1] + 0.03 + roll, c[2] + u * w], end, greens[ink])
        k.tri(base, end, [c[0] + v * w, c[1] + 0.03 - roll, c[2] - u * w], greens[(ink + 1) % 5])
      }
    }
  }
}

// Boughs leave the trunk in level sprays that droop at the ends.
function spreadingYew(k: Kit, [x, z]: [number, number], ground: Ground) {
  const y = ground(x, z) - 0.1,
    tall = 10.6,
    bark = '#4d3a2e'
  const greens = ['#24361f', '#2d4225', '#1f2f1c', '#374d2b', '#2a3d27']
  k.cyl(x, y + 1.6, z, 0.34, 0.52, 3.4, bark, 9)
  k.cyl(x, y + 5.4, z, 0.1, 0.34, 4.6, bark, 8)
  const rows = 11
  for (let j = 0; j < rows; j++) {
    const t = j / (rows - 1),
      h = y + 1.5 + (tall - 1.7) * t
    // Widest a third of the way up, with a loose uneven outline.
    const reach = 5 * (1 - t) ** 0.62 * (0.72 + 0.28 * Math.min(1, t * 5)) + 0.35
    const boughs = Math.max(4, Math.round(10 - 6 * t))
    for (let i = 0; i < boughs; i++) {
      const a = i * ((2 * Math.PI) / boughs) + j * 1.17,
        long = reach * (0.84 + 0.16 * Math.sin(i * 5.1 + j * 2.3))
      const c = Math.cos(a),
        s = Math.sin(a),
        drop = 0.2 + 0.12 * long
      k.rod(x, h - 0.25, z, x + c * long * 0.75, h, z + s * long * 0.75, 0.045, bark, 4)
      const heart = Math.max(0.4, long * 0.2)
      for (const [u, size] of [
        [0.48, 1.12],
        [0.8, 0.86],
      ])
        k.ball(
          x + c * long * u,
          h - drop * u * u * 0.8,
          z + s * long * u,
          heart * size,
          0.36,
          heart * size,
          '#1b2917'
        )
      const sprays = Math.round(26 + 17 * long)
      for (let m = 0; m < sprays; m++) {
        const u = 0.22 + 0.78 * Math.sqrt((m + 0.5) / sprays),
          q = Math.sin(m * 12.99 + i * 78.2 + j * 37.7),
          side = q * (0.42 + 0.34 * long * u * (1.15 - 0.6 * u)),
          up = 0.26 * Math.sin(m * 7.7 + j)
        const p: [number, number, number] = [
          x + c * long * u - s * side,
          h - drop * u * u + up + 0.12,
          z + s * long * u + c * side,
        ]
        const turn = a + q * 1.1,
          l = 0.42 + 0.16 * Math.sin(m * 3.3),
          w = 0.11,
          dx = Math.cos(turn),
          dz = Math.sin(turn)
        const tip: [number, number, number] = [p[0] + dx * l, p[1] - 0.2 - 0.12 * u, p[2] + dz * l]
        const wing = (e: number): [number, number, number] => [
          p[0] + dx * l * 0.45 - dz * w * e,
          p[1] - 0.07,
          p[2] + dz * l * 0.45 + dx * w * e,
        ]
        const ink = (m + i * 3 + j) % greens.length
        k.tri(p, wing(1), tip, greens[ink])
        k.tri(p, tip, wing(-1), greens[(ink + 1) % greens.length])
      }
    }
  }
}

export function riverTrees(k: Kit, level: number) {
  const ground = groundOver(level)
  for (const m of maples) maple(k, m, ground)
}

export function gardenTree(k: Kit, level: number) {
  spreadingYew(k, yew, groundOver(level))
}
