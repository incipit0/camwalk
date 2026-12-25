import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { skin, triangles } from './stEdmundsChapelStone'
import type { P3 } from './stEdmundsShell'

// Forecourt of the chapel, in metres along the college grid. X runs along
// the south front and Z towards the lawn. The porch is centred on X 5.95
// with its face at Z 20.3. Proportions follow the frontal photograph of
// 17 September 2019, scaled by the surveyed porch. See w147318813.json.
export const floor = 0.27,
  axis = 5.95,
  porchFace = 20.3
const brick = 'brick:#f0cec5',
  cap = 'portland:#cfc6b0',
  nosing = 'portland:#aaa392',
  flags = 'flags:#c9b99f',
  cover = 'grass:#6d7a4c' // low growth between the clumps

// Four risers. Half-widths and depths of the half-ellipses, top first. The
// lowest tread stops short of the mapped path (w136023189) so that a walker
// can pass its foot.
export const treads: Vec2[] = [
  [3.8, 2.32],
  [4.15, 2.65],
  [4.5, 2.98],
  [4.86, 3.31],
]
const riser = 0.145

function steps(k: Kit, base: number) {
  const n = 26
  const at = ([a, b]: Vec2, i: number, y: number, out = 0): P3 => {
    const t = Math.PI * (1 - i / n)
    return [axis + (a + out) * Math.cos(t), y, porchFace + (b + out) * Math.sin(t)]
  }
  treads.forEach((ring, j) => {
    const y = floor - j * riser,
      last = j === treads.length - 1,
      low = last ? base : y - riser
    const inner = treads[j - 1]
    let run = 0
    for (let i = 0; i < n; i++) {
      const p = at(ring, i, y, 0.03),
        q = at(ring, i + 1, y, 0.03)
      const d = Math.hypot(q[0] - p[0], q[2] - p[2])
      if (inner) {
        const r = at(inner, i, y, -0.05),
          s = at(inner, i + 1, y, -0.05)
        k.tri(r, p, q, nosing)
        k.tri(r, q, s, nosing)
      } else {
        // Radial paving, with a stone edge along the top tread.
        const r = at(ring, i, y, -0.3),
          s = at(ring, i + 1, y, -0.3)
        k.tri(r, p, q, nosing)
        k.tri(r, q, s, nosing)
        k.tri([axis, y, porchFace], r, s, flags)
      }
      const face = (a: P3, b: P3, top: number, bottom: number, finish: string) => {
        // Turned a quarter, so the brick risers read as a row set on end.
        const uv: Vec2[] = [
          [top, run],
          [bottom, run],
          [bottom, run + d],
          [top, run + d],
        ]
        const c: P3 = [a[0], bottom, a[2]],
          e: P3 = [b[0], bottom, b[2]]
        const A: P3 = [a[0], top, a[2]],
          B: P3 = [b[0], top, b[2]]
        k.tri(A, c, e, finish, [uv[0], uv[1], uv[2]])
        k.tri(A, e, B, finish, [uv[0], uv[2], uv[3]])
      }
      face(p, q, y, y - 0.05, nosing)
      face(at(ring, i, y), at(ring, i + 1, y), y - 0.05, low, 'brick:#d8b6b0')
      run += d
    }
  })
}

function wall(k: Kit, a: Vec2, b: Vec2, top: number, base: number, t = 0.34) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    d = Math.hypot(dx, dz)
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(-dz, dx), () => {
    k.box(0, (top - 0.07 + base) / 2, 0, d, top - 0.07 - base, t, brick)
    k.box(0, top - 0.035, 0, d + 0.05, 0.07, t + 0.07, cap)
  })
}

/** Wall along a bent line of [x, top, z], mitred at the turns under one coping. */
function bentWall(k: Kit, line: P3[], base: number, t = 0.34) {
  const way = line.slice(1).map(([x, , z], i): Vec2 => {
    const d = Math.hypot(x - line[i][0], z - line[i][2])
    return [(x - line[i][0]) / d, (z - line[i][2]) / d]
  })
  const at = (i: number, off: number, y: number): P3 => {
    const [a, b] = way[Math.max(0, i - 1)],
      [c, d] = way[Math.min(way.length - 1, i)]
    const m = off / (1 + a * c + b * d)
    return [line[i][0] - (b + d) * m, y, line[i][2] + (a + c) * m]
  }
  const quad = (a: P3, b: P3, c: P3, d: P3) => {
    k.tri(a, b, c, cap)
    k.tri(a, c, d, cap)
  }
  const half = t / 2,
    lip = half + 0.035,
    last = line.length - 1
  // Extra length that closes the brickwork on the outside of a turn.
  const close = (i: number) => {
    if (i < 1 || i >= last) return 0
    const [[a, b], [c, d]] = [way[i - 1], way[i]]
    return half * Math.abs(Math.tan(Math.atan2(a * d - b * c, a * c + b * d) / 2))
  }
  for (let i = 1; i <= last; i++) {
    const [x, h, z] = line[i - 1],
      [u, j, v] = line[i],
      d = Math.hypot(u - x, v - z),
      [from, to] = [close(i - 1), close(i)]
    k.at((x + u) / 2, 0, (z + v) / 2, Math.atan2(z - v, u - x), () => {
      const top = (h + j) / 2 - 0.05
      k.box((to - from) / 2, (top + base) / 2, 0, d + from + to, top - base, t, brick)
    })
    for (const s of [-lip, lip]) quad(at(i - 1, s, h - 0.08), at(i, s, j - 0.08), at(i, s, j), at(i - 1, s, h))
    quad(at(i - 1, -lip, h), at(i, -lip, j), at(i, lip, j), at(i - 1, lip, h))
  }
  for (const i of [0, last]) {
    const y = line[i][1]
    quad(at(i, -lip, y - 0.08), at(i, lip, y - 0.08), at(i, lip, y), at(i, -lip, y))
  }
}

function bed(k: Kit, ring: Vec2[], level: (x: number) => number) {
  for (const [a, b, c] of triangles(ring)) {
    const [p, q, r] = [a, b, c].map(([x, z]): P3 => [x, level(x), z])
    k.tri(p, q, r, cover)
  }
}

// The brick walls either side of the porch hold planted beds. The eastern
// pair also contain the step-free ramp from the door of the main range.
export const rampFront: Vec2[] = [
  [10.55, 19.85],
  [16.3, 16.75],
]
// Behind the ramp the wall carries on past its foot, then curves back into
// the range beside the steps of Door A. The ground climbs that way.
export const rampBack: Vec2[] = [
  [8.3, 18.95],
  [11.2, 18.35],
  [15.9, 15.35],
  [16.75, 15.12],
  [17.4, 14.88],
  [17.9, 14.55],
  [18.23, 14.15],
  [18.35, 13.75],
]
const westBed: Vec2[] = [
  [0.25, 16.2],
  [0.25, 19.5],
  [3.75, 20],
  [3.75, 16.2],
]
const eastBed: Vec2[] = [[8.15, 16.2], [8.15, 18.95], ...rampBack.slice(1), [11.36, 13.72], [11.36, 16.2]]
const bank = (x: number) => floor + 0.06 + 0.24 * Math.max(0, Math.min(1, (x - 11.2) / 7))

// Hollow form through elliptical rings. Each ring leans by its tilt, from
// level towards upright, so one form can follow the bend of a seated knee.
type Ring = [y: number, z: number, a: number, b: number, tilt?: number]
function loft(
  k: Kit,
  rings: Ring[],
  color: string,
  n: number,
  /** Folds, as a change of radius at angle t, where 0 faces forward. */
  fold: (j: number, t: number) => number = () => 0,
  /** Extra height of a hem or neckline. */
  lift: (j: number, t: number) => number = () => 0
) {
  skin(
    k,
    rings.length,
    n,
    (j, i) => {
      const [y, z, a, b, tilt = 0] = rings[j],
        t = ((i % n) * 2 * Math.PI) / n,
        r = 1 + fold(j, t)
      const front = b * r * Math.cos(t)
      return [a * r * Math.sin(t), y + lift(j, t) + front * Math.sin(tilt), z + front * Math.cos(tilt)]
    },
    color
  )
}

/** Sleeve or limb along a path of [centre, radius]. */
function limb(k: Kit, path: [P3, number][], color: string, n = 9) {
  const last = path.length - 1
  skin(
    k,
    path.length,
    n,
    (j, i) => {
      const [p, r] = path[j]
      const d = path[Math.min(last, j + 1)][0].map((v, c) => v - path[Math.max(0, j - 1)][0][c])
      const l = Math.hypot(...d),
        flat = Math.hypot(d[0], d[2]) || 1
      const u = [-d[2] / flat, 0, d[0] / flat]
      const v = [(d[1] * u[2]) / l, (d[2] * u[0] - d[0] * u[2]) / l, (-d[1] * u[0]) / l]
      const t = ((i % n) * 2 * Math.PI) / n,
        s = r * (1 + 0.09 * Math.sin(3 * t + 2.3 * j))
      return p.map((c, m) => c + s * (Math.cos(t) * u[m] + Math.sin(t) * v[m])) as P3
    },
    color
  )
}

function bronze(k: Kit) {
  // St Edmund of Abingdon, attributed to Rodney Munday, much simplified:
  // seated in a gown and cowl, one hand on the bench and his head bowed over
  // the open book on his knees. The seat is 0.41 m up and +Z faces the lawn.
  const cast = '#2d2a27',
    fold = '#23201e'
  const near = (t: number, at: number, width: number) =>
    Math.max(0, 1 - Math.abs(Math.atan2(Math.sin(t - at), Math.cos(t - at))) / width)
  // Skirt, from the uneven hem up over the knees to the hips.
  loft(
    k,
    [
      [0.17, 0.4, 0.232, 0.118],
      [0.25, 0.405, 0.24, 0.128, 0.05],
      [0.33, 0.405, 0.232, 0.128, 0.12],
      [0.41, 0.395, 0.222, 0.124, 0.25],
      [0.475, 0.365, 0.214, 0.12, 0.6],
      [0.5, 0.29, 0.205, 0.108, 1.1],
      [0.505, 0.19, 0.198, 0.1, 1.4],
      [0.5, 0.08, 0.205, 0.1, 1.5],
      [0.5, -0.05, 0.19, 0.095, 1.57],
    ],
    cast,
    34,
    (j, t) => {
      const crease = Math.sin(7 * t + 0.35 * j) * [0.14, 0.13, 0.11, 0.085, 0.055, 0.04, 0.03, 0.03, 0][j]
      // The cloth sags between the knees.
      return crease - 0.2 * near(t, 0, 0.55) * [0.5, 0.6, 0.7, 0.85, 1, 0.9, 0.6, 0.2, 0][j]
    },
    (j, t) => (j ? 0 : 0.022 * Math.sin(3 * t + 1) + 0.012 * Math.sin(7 * t))
  )
  // Gown, leaning forward from the bench to the shoulders.
  loft(
    k,
    [
      [0.4, 0, 0.215, 0.165],
      [0.5, 0, 0.2, 0.16],
      [0.6, 0.01, 0.178, 0.142],
      [0.69, 0.025, 0.172, 0.132],
      [0.78, 0.045, 0.184, 0.13],
      [0.87, 0.065, 0.202, 0.125],
      [0.94, 0.08, 0.2, 0.112],
      [1, 0.092, 0.13, 0.085],
      [1.03, 0.1, 0.06, 0.06],
    ],
    cast,
    22,
    (j, t) => 0.075 * Math.sin(6 * t + 0.6 * j) * (j < 7 ? 1 : 0)
  )
  // Cowl. Three ridges droop across the chest from shoulder to shoulder.
  const cowl = 12
  loft(
    k,
    Array.from({ length: cowl + 1 }, (_, j): Ring => {
      const s = j / cowl
      return [1.045 - 0.15 * s ** 1.5, 0.105 - 0.03 * s, 0.062 + 0.166 * s ** 0.75, 0.066 + 0.088 * s ** 0.8]
    }),
    fold,
    24,
    (j, t) => (j === cowl ? -0.12 : 0.075 * Math.cos((j * Math.PI) / 2 + 0.6 * Math.sin(2 * t))),
    (j, t) => -0.13 * (j / cowl) * Math.max(0, Math.cos(t)) ** 1.5 - 0.035 * (j / cowl) * near(t, Math.PI, 1)
  )
  k.rod(0, 0.99, 0.08, 0, 1.09, 0.135, 0.046, cast, 8)
  // Head, as rings from the chin to the crown, bowed by 35 degrees.
  const bow = 0.61
  const head: [h: number, side: number, front: number, back: number, nose: number][] = [
    [-0.118, 0.018, 0.05, -0.02, 0],
    [-0.108, 0.036, 0.074, 0.012, 0],
    [-0.085, 0.052, 0.08, 0.045, 0],
    [-0.062, 0.059, 0.077, 0.062, 0.004],
    [-0.04, 0.063, 0.076, 0.074, 0.022],
    [-0.012, 0.067, 0.077, 0.086, 0.015],
    [0.014, 0.07, 0.076, 0.093, 0.002],
    [0.034, 0.0715, 0.078, 0.096, 0.007],
    [0.066, 0.068, 0.074, 0.092, 0.002],
    [0.095, 0.052, 0.055, 0.071, 0],
    [0.112, 0.029, 0.03, 0.041, 0],
    [0.117, 0.001, 0.001, 0.001, 0],
  ]
  const faces = 22
  skin(
    k,
    head.length,
    faces,
    (j, i) => {
      const [h, side, front, back, nose] = head[j],
        t = ((i % faces) * 2 * Math.PI) / faces
      const socket = j === 5 || j === 6 ? 0.017 * (near(t, 0.44, 0.3) + near(t, -0.44, 0.3)) : 0
      const ear = j > 3 && j < 8 ? 0.014 * (near(t, 1.72, 0.2) + near(t, -1.72, 0.2)) : 0
      const x = (side + ear) * Math.sin(t),
        z = (Math.cos(t) > 0 ? front : back) * Math.cos(t) + nose * near(t, 0, 0.29) - socket
      return [x, 1.145 + h * Math.cos(bow) - z * Math.sin(bow), 0.165 + h * Math.sin(bow) + z * Math.cos(bow)]
    },
    cast
  )
  // One arm is braced on the bench, the other lies along the book.
  const hand = ([x, y, z]: P3, dx: number, dz: number) => {
    k.ball(x, y, z, 0.042, 0.017, 0.038, cast)
    for (let i = -1; i < 3; i++) {
      const u = (i - 0.5) * 0.021
      k.rod(
        x - dz * u,
        y,
        z + dx * u,
        x + dx * 0.085 - dz * u * 1.3,
        y - 0.011,
        z + dz * 0.085 + dx * u * 1.3,
        0.01,
        cast,
        4
      )
    }
  }
  limb(
    k,
    [
      [[-0.15, 0.95, 0.07], 0.05],
      [[-0.21, 0.91, 0.065], 0.066],
      [[-0.27, 0.81, 0.045], 0.058],
      [[-0.325, 0.7, 0.035], 0.055],
      [[-0.4, 0.59, 0.055], 0.05],
      [[-0.46, 0.505, 0.08], 0.051],
      [[-0.47, 0.49, 0.083], 0.026],
      [[-0.52, 0.43, 0.105], 0.024],
    ],
    cast
  )
  hand([-0.535, 0.428, 0.11], -0.94, 0.34)
  limb(
    k,
    [
      [[0.15, 0.95, 0.07], 0.05],
      [[0.21, 0.91, 0.07], 0.066],
      [[0.255, 0.8, 0.07], 0.06],
      [[0.27, 0.69, 0.1], 0.058],
      [[0.215, 0.645, 0.2], 0.054],
      [[0.15, 0.65, 0.28], 0.053],
      [[0.14, 0.652, 0.29], 0.026],
      [[0.1, 0.655, 0.33], 0.024],
    ],
    cast
  )
  hand([0.075, 0.656, 0.345], -0.8, 0.6)
  // Open book: two boards, and pages that rise from the gutter.
  for (const s of [-1, 1]) {
    k.box(s * 0.098 - 0.03, 0.622, 0.345, 0.2, 0.012, 0.27, fold, 0.14, 0, s * 0.1)
    skin(
      k,
      5,
      1,
      (j, i) => {
        const u = j / 4,
          z = i ? 0.465 : 0.225
        return [
          s * (0.004 + 0.18 * u) - 0.03,
          0.632 + 0.019 * u + 0.026 * Math.sin(Math.PI * Math.min(1, u * 1.15)) - (z - 0.345) * 0.14,
          z,
        ]
      },
      '#3b3733'
    )
  }
  // Bare ankles and long shoes, turned slightly out.
  for (const s of [-1, 1]) {
    const z = s > 0 ? 0.03 : -0.02
    limb(
      k,
      [
        [[s * 0.085, 0.27, 0.4], 0.05],
        [[s * 0.088, 0.12, 0.415 + z], 0.036],
        [[s * 0.09, 0.085, 0.42 + z], 0.04],
      ],
      cast,
      8
    )
    limb(
      k,
      [
        [[s * 0.088, 0.075, 0.365 + z], 0.012],
        [[s * 0.09, 0.08, 0.39 + z], 0.036],
        [[s * 0.093, 0.085, 0.43 + z], 0.043],
        [[s * 0.102, 0.072, 0.5 + z], 0.037],
        [[s * 0.112, 0.062, 0.56 + z], 0.031],
        [[s * 0.117, 0.056, 0.59 + z], 0.012],
      ],
      fold,
      8
    )
  }
}

/** Timber troughs and a small stone pillar beside the door. Origin on the porch face. */
export function porchPlanters(k: Kit) {
  const wood = '#5f3a27'
  for (const x of [-1.62, 1.62]) {
    k.box(x, floor + 0.145, 0.2, 1.08, 0.27, 0.3, wood)
    for (const y of [0.02, 0.145, 0.275]) k.box(x, floor + y, 0.2, 1.11, 0.02, 0.33, '#4a2c1e')
    for (let i = 0; i < 3; i++) {
      const u = x + (i - 1) * 0.34
      tussock(
        k,
        [u, floor + 0.27, 0.2],
        [0.17, 0.24 + 0.06 * part(i + x, 0.38), 0.14],
        0.12,
        greens,
        '#7d6fae',
        6,
        0.5
      )
      tussock(k, [u + 0.16, floor + 0.27, 0.3], [0.08, 0.05, 0.06], 0.05, ['#a9a63c', '#c9bd3f'])
    }
  }
  k.box(-0.93, floor + 0.05, 0.16, 0.24, 0.1, 0.24, cap)
  k.box(-0.93, floor + 0.42, 0.16, 0.16, 0.66, 0.16, cap)
  k.box(-0.93, floor + 0.78, 0.16, 0.24, 0.07, 0.24, cap)
}

/** Round recessed light, facing along yaw. */
function lens(k: Kit, [x, y, z]: P3, yaw: number) {
  k.at(x, y, z, yaw, () => {
    for (let i = 0; i < 8; i++) {
      const rim = (j: number): P3 => [
        0.035 * Math.cos((j * Math.PI) / 4),
        0.035 * Math.sin((j * Math.PI) / 4),
        0,
      ]
      k.tri([0, 0, 0], rim(i), rim(i + 1), 'light:#f3ead0')
    }
  })
}

export function chapelTerrace(k: Kit, foot: number) {
  const base = Math.min(foot, -0.12)
  steps(k, base)
  // West of the porch. The taller wall stands on the line of the porch front.
  const high = floor + 0.27
  wall(k, [0.88, porchFace - 0.17], [3.78, porchFace - 0.17], high, base - 0.15)
  wall(k, [0.2, 19.55], [1.2, 19.55], high - 0.1, base - 0.3)
  wall(k, [0.2, 19.55], [0.2, 16.2], high - 0.1, base - 0.3, 0.26)
  k.box(0.52, (base - 0.3 - 0.13) / 2, 19.96, 1.06, 0.17 - base, 0.5, brick)
  k.box(0.52, -0.1, 19.96, 1.12, 0.07, 0.56, cap)
  bed(k, westBed, bank)
  // East of the porch.
  k.box(8.32, (high + 0.05 + base) / 2, 19.1, 0.34, high + 0.05 - base, 0.42, brick)
  k.box(8.32, high + 0.08, 19.1, 0.42, 0.07, 0.5, cap)
  // Short lengths let the coping climb with the ground.
  bentWall(
    k,
    rampBack.flatMap(([x, z], i): P3[] => {
      const [u, v] = rampBack[i + 1] ?? [x, z],
        n = Math.max(1, Math.ceil(Math.hypot(u - x, v - z) / 1.5))
      return Array.from({ length: n }, (_, j): P3 => {
        const a = x + ((u - x) * j) / n
        return [a, bank(a) + 0.15, z + ((v - z) * j) / n]
      })
    }),
    base
  )
  bed(k, eastBed, bank)
  // Pier with a blank stone tablet beside the steps.
  k.box(10.3, (floor + 0.36 + base) / 2, 20.08, 1, floor + 0.36 - base, 0.62, brick)
  k.box(10.3, floor + 0.4, 20.08, 1.1, 0.08, 0.72, cap)
  k.box(10.3, floor + 0.06, 20.395, 0.74, 0.44, 0.022, 'portland:#ddd0b2')
  // Ramp surface, from the landing down to the path.
  const ramp: P3[] = [
    [8.15, floor - 0.004, 20.3],
    [9.75, floor - 0.004, 20.35],
    [10.6, floor - 0.004, 19.9],
    [16.3, 0.14, 16.8],
    [15.9, 0.22, 15.3],
    [11.2, floor - 0.004, 18.3],
    [8.15, floor - 0.004, 18.95],
  ]
  for (const [a, b, c] of [
    [0, 1, 6],
    [1, 5, 6],
    [1, 2, 5],
    [2, 3, 5],
    [3, 4, 5],
  ])
    k.tri(ramp[a], ramp[b], ramp[c], flags)
  const [p, q] = rampFront
  wall(k, p, q, floor + 0.24, base)
  const yaw = Math.atan2(p[1] - q[1], q[0] - p[0])
  k.at(q[0], 0, q[1], yaw, () => {
    k.box(0, (floor + 0.3 + base) / 2, 0, 0.46, floor + 0.3 - base, 0.46, brick)
    k.box(0, floor + 0.33, 0, 0.54, 0.07, 0.54, cap)
  })
  // Seat along the outer face, with the bronze at its east end.
  k.at(p[0], 0, p[1], yaw, () => {
    const seat = 0.22
    k.box(1.2, (seat - 0.07 + base) / 2, 0.37, 1.8, seat - 0.07 - base, 0.42, brick)
    k.box(1.2, seat - 0.035, 0.38, 1.86, 0.07, 0.48, cap)
    k.at(1.74, seat - 0.41, 0.36, 0, () => bronze(k))
    k.box(2.42, 0.2, 0.18, 0.28, 0.28, 0.03, 'metal:#3a3d3e')
    lens(k, [2.43, -0.03, 0.178], 0)
  })
  // Lights recessed into the top riser.
  for (const x of [-2.75, 0, 2.75]) {
    const t = Math.acos(x / treads[0][0]),
      [a, b] = treads[0]
    lens(
      k,
      [axis + x, floor - 0.095, porchFace + b * Math.sin(t) + 0.008],
      Math.atan2(b * Math.cos(t), a * Math.sin(t))
    )
  }
  planting(k)
}

const greens = ['#4c5f34', '#5d7040', '#3f522c', '#71804f'],
  shade = ['#33451f', '#3d5027', '#2b3a1b'],
  silver = ['#5f6b52', '#707d64', '#7f8c74', '#535f48', '#8c9880']
/** Repeatable scatter in 0 to 1. */
const part = (i: number, step: number) => Math.abs(i * step) % 1

// Leaves lying loosely over a dome of half-axes a, h and b. A negative low
// carries them round its underside.
function leaves(k: Kit, [x, y, z]: P3, [a, h, b]: P3, n: number, reach: number, inks: string[], low = 0) {
  for (let i = 0; i < n; i++) {
    const up = low + (1 - low) * part(i + 0.5, 0.7549),
      r = Math.sqrt(1 - up * up),
      t = 2.39996 * i + x
    const out: P3 = [r * Math.cos(t), up, r * Math.sin(t)]
    const l = reach * (0.7 + 0.6 * part(i, 0.5698))
    const lean = [part(i, 0.38) - 0.5, part(i, 0.6711) - 0.36, part(i, 0.2873) - 0.5]
    const [p, q, s] = out.map((v, c) => l * (0.34 * v + 1.5 * lean[c]))
    const root: P3 = [x + a * out[0] - p / 3, y + h * out[1] - q / 3, z + b * out[2] - s / 3]
    // Set the base across the leaf and slightly out of level.
    const f = (0.2 * reach) / (Math.hypot(p, s) || 1),
      g = 0.16 * reach * (part(i, 0.4656) - 0.5)
    k.tri(
      [root[0] - s * f, root[1] - g, root[2] + p * f],
      [root[0] + p, root[1] + q, root[2] + s],
      [root[0] + s * f, root[1] + g, root[2] - p * f],
      inks[i % inks.length]
    )
  }
}

/** Dark, lumpy heart of a clump, so the ground does not show between its leaves. */
function heart(k: Kit, [x, y, z]: P3, [a, h, b]: P3, inks: string[], low = 0, sides = 7) {
  const ups = low ? [low, low, -0.1, 0.2, 0.5, 0.75, 0.93, 1] : [0, 0.62, 1]
  skin(
    k,
    ups.length,
    sides,
    (j, i) => {
      const r = low && !j ? 0 : Math.sqrt(1 - ups[j] ** 2),
        t = ((i % sides) * 2 * Math.PI) / sides + x
      const lump = 0.93 + 0.12 * part((i % sides) * 5 + j * 3 + 1, 0.7549)
      return [x + a * r * lump * Math.cos(t), y + h * ups[j], z + b * r * lump * Math.sin(t)]
    },
    ...inks
  )
}

function tussock(
  k: Kit,
  at: P3,
  size: P3,
  reach: number,
  inks: string[],
  bloom?: string,
  blooms = 8,
  core = 0.8
) {
  heart(k, at, size.map((v) => v * core) as P3, shade)
  leaves(k, at, size, 54, reach, inks)
  if (!bloom) return
  for (let i = 0; i < blooms; i++) {
    const up = 0.25 + 0.7 * part(i + at[0], 0.7549),
      r = Math.sqrt(1 - up * up) + 0.08,
      t = 2.39996 * i + at[2]
    flower(
      k,
      [at[0] + size[0] * r * Math.cos(t), at[1] + size[1] * up + 0.04, at[2] + size[2] * r * Math.sin(t)],
      0.02,
      bloom
    )
  }
}

/** Small open flower, tipped towards the lawn. */
function flower(k: Kit, [x, y, z]: P3, r: number, ink: string, petals = 4) {
  const rim = (i: number): P3 => {
    const t = (i * 2 * Math.PI) / petals + x * 9
    return [x + r * Math.cos(t), y + 0.7 * r * Math.sin(t), z - 0.7 * r * Math.sin(t)]
  }
  for (let i = 1; i < petals - 1; i++) k.tri(rim(0), rim(i), rim(i + 1), ink)
}

// White rose trained loosely against the wall behind it.
function rose(k: Kit, x: number, z: number, y: number) {
  const canes: [number, number, number][] = [
    [-0.72, 0.75, 0.24],
    [-0.42, 1.05, 0.3],
    [-0.05, 0.7, 0.36],
    [0.12, 1.12, 0.27],
    [0.5, 0.86, 0.3],
    [0.78, 0.55, 0.2],
    [-0.3, 0.4, 0.3],
    [0.3, 0.42, 0.3],
  ]
  canes.forEach(([u, h, r], i) => {
    k.rod(x + 0.25 * u, y, z + 0.12, x + u, y + h, z + 0.1, 0.012, '#5b5a36', 4)
    const at: P3 = [x + u, y + h, z + 0.15]
    for (const [f, n] of [
      [1, 42],
      [0.55, 30],
    ])
      leaves(k, at, [r * f, r * f * 0.85, 0.1], n, 0.13, ['#3f5a2c', '#50703a', '#2f4722', '#68803f'], -0.9)
    for (let j = 0; j < 2; j++) {
      const t = 2.4 * (2 * i + j)
      flower(k, [at[0] + 0.8 * r * Math.cos(t), at[1] + 0.6 * r * Math.sin(t), z + 0.3], 0.042, '#f3efe4', 6)
    }
  })
}

// Clipped olive, about 2.4 m across, on a short forked trunk.
function olive(k: Kit, x: number, z: number, ground: number) {
  const bark = '#5f5546',
    size: P3 = [1.12, 1.05, 0.98],
    low = -0.4
  k.rod(x - 0.1, ground - 0.05, z, x - 0.04, ground + 0.62, z + 0.02, 0.06, bark, 6)
  for (const [u, w] of [
    [-0.5, 0.1],
    [0.42, 0.18],
    [0.06, -0.3],
  ])
    k.rod(x - 0.04, ground + 0.55, z + 0.02, x + u, 1.65, z + w, 0.04, bark, 6)
  heart(k, [x, 1.85, z], size.map((v) => v * 0.94) as P3, ['#4d5946', '#5a6650', '#414c3a', '#68745b'], low, 18)
  leaves(k, [x, 1.85, z], size, 1500, 0.17, silver, low)
}

function planting(k: Kit) {
  // Low mounds fill the beds edge to edge, white daisies among them, with a
  // rose under each aisle window. Places follow the photographs, sizes are
  // estimated.
  const inside = ([x, z]: Vec2, ring: Vec2[]) =>
    ring.reduce((odd, [a, b], i) => {
      const [c, d] = ring[(i + ring.length - 1) % ring.length]
      return b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a ? !odd : odd
    }, false)
  const reachOf = ([x, z]: Vec2, [a, b]: Vec2, [c, d]: Vec2) => {
    const l = (c - a) ** 2 + (d - b) ** 2
    const t = l ? Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (d - b)) / l)) : 0
    return Math.hypot(x - a - t * (c - a), z - b - t * (d - b))
  }
  const fill = (ring: Vec2[], step: number, bloom: string) => {
    const [xs, zs] = [0, 1].map((c) => ring.map((p) => p[c]))
    let i = 0
    for (let x = Math.min(...xs) + step / 2; x < Math.max(...xs); x += step)
      for (let z = Math.min(...zs) + step / 2; z < Math.max(...zs); z += step) {
        i++
        const p: Vec2 = [x + step * 0.7 * (part(i, 0.7549) - 0.5), z + step * 0.7 * (part(i, 0.5698) - 0.5)]
        // Keep each clump behind the walls around the bed.
        const edge = Math.min(...ring.map((a, j) => reachOf(p, a, ring[(j + 1) % ring.length])))
        const r = Math.min(step * (0.55 + 0.2 * part(i, 0.38)), edge - 0.1)
        if (!inside(p, ring) || r < 0.14) continue
        tussock(
          k,
          [p[0], bank(p[0]) - 0.03, p[1]],
          [r, 0.2 + 0.2 * part(i, 0.6711), r],
          0.12,
          i % 4 === 3 ? silver : greens,
          i % 5 === 2 ? '#a58bb0' : i % 3 ? bloom : undefined
        )
      }
  }
  fill(westBed, 0.95, '#e9e4d6')
  fill(eastBed, 0.8, '#f4f1e8')
  // Daisies trail over the coping behind the ramp.
  for (const [x, z, r] of [
    [12.3, 17.5, 0.34],
    [13.5, 16.75, 0.26],
    [14.4, 16.2, 0.4],
    [16.5, 15.08, 0.3],
  ])
    tussock(k, [x, bank(x) + 0.13, z], [r, 0.13, 0.2], 0.09, greens, '#f4f1e8', 10)
  rose(k, 1.75, 16.2, bank(0))
  rose(k, 10.05, 16.2, bank(0))
  olive(k, 12.62, 15, bank(12.62))
}
