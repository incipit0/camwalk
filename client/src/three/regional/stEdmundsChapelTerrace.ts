import type { Vec2 } from '../../geo'
import { spray } from '../blocks/planting'
import type { Kit } from '../kit'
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
  soil = '#4a3a2c'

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
        const uv: Vec2[] = [
          [run, top],
          [run, bottom],
          [run + d, bottom],
          [run + d, top],
        ]
        const c: P3 = [a[0], bottom, a[2]],
          e: P3 = [b[0], bottom, b[2]]
        const A: P3 = [a[0], top, a[2]],
          B: P3 = [b[0], top, b[2]]
        k.tri(A, c, e, finish, [uv[0], uv[1], uv[2]])
        k.tri(A, e, B, finish, [uv[0], uv[2], uv[3]])
      }
      face(p, q, y, y - 0.05, nosing)
      face(at(ring, i, y), at(ring, i + 1, y), y - 0.05, low, brick)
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

function bed(k: Kit, ring: Vec2[], y: number) {
  for (let i = 2; i < ring.length; i++) {
    const [a, b, c] = [ring[0], ring[i - 1], ring[i]].map(([x, z]): P3 => [x, y, z])
    k.tri(a, b, c, soil)
  }
}

// The brick walls either side of the porch hold planted beds. The eastern
// pair also contain the step-free ramp from the door of the main range.
export const rampFront: Vec2[] = [
  [10.55, 19.85],
  [16.3, 16.75],
]
export const rampBack: Vec2[] = [
  [8.3, 18.95],
  [11.2, 18.35],
  [15.9, 15.35],
]

// Faceted tube through elliptical rings: x, y, z, half-width, half-depth.
type Ring = [number, number, number, number, number]
function loft(k: Kit, rings: Ring[], color: string, n = 10) {
  const at = ([x, y, z, a, b]: Ring, i: number): P3 => {
    const t = (i * 2 * Math.PI) / n
    return [x + a * Math.sin(t), y, z + b * Math.cos(t)]
  }
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < n; i++) {
      const p = at(rings[j - 1], i),
        q = at(rings[j - 1], i + 1),
        r = at(rings[j], i + 1),
        s = at(rings[j], i)
      k.tri(p, q, r, color)
      k.tri(p, r, s, color)
    }
}

function bronze(k: Kit) {
  // St Edmund of Abingdon by Rodney Munday, much simplified: seated in a
  // gown and cowl, one hand on the bench and an open book across the knees.
  // The seat is 0.41 m above the feet and +Z faces the lawn.
  const cast = 'metal:#4a433b',
    fold = 'metal:#393430'
  loft(
    k,
    [
      [0.02, 0.17, 0.4, 0.23, 0.12],
      [0.02, 0.32, 0.41, 0.2, 0.13],
      [0.01, 0.5, 0.37, 0.2, 0.16],
      [0, 0.62, 0.2, 0.19, 0.17],
      [0, 0.64, 0.1, 0.12, 0.1],
    ],
    cast
  )
  loft(
    k,
    [
      [0, 0.4, 0.02, 0.23, 0.2],
      [0, 0.6, 0.02, 0.19, 0.16],
      [0, 0.8, 0.03, 0.2, 0.135],
      [0, 0.95, 0.05, 0.225, 0.12],
      [0, 1.02, 0.06, 0.13, 0.1],
      [0, 1.06, 0.07, 0.05, 0.05],
    ],
    cast
  )
  loft(
    k,
    [
      [0, 0.86, 0.075, 0.17, 0.13],
      [0, 0.94, 0.07, 0.235, 0.15],
      [0, 1.03, 0.06, 0.14, 0.13],
      [0, 1.06, 0.06, 0.08, 0.08],
    ],
    fold
  )
  k.box(0, 0.5, 0.17, 0.36, 0.2, 0.36, cast)
  for (const s of [-1, 1]) {
    k.rod(s * 0.1, 0.26, 0.42, s * 0.11, 0.05, 0.43, 0.052, fold, 6)
    k.box(s * 0.115, 0.04, 0.49, 0.095, 0.08, 0.24, fold)
    k.box(s * 0.105, 0.665, 0.33, 0.21, 0.022, 0.25, fold, 0.16, 0, s * 0.17)
  }
  k.rod(-0.2, 0.96, 0.05, -0.33, 0.71, 0.03, 0.062, cast, 7)
  k.rod(-0.33, 0.71, 0.03, -0.5, 0.45, 0.08, 0.05, cast, 7)
  k.ball(-0.53, 0.43, 0.1, 0.07, 0.025, 0.05, cast)
  k.rod(0.2, 0.96, 0.05, 0.28, 0.69, 0.12, 0.065, cast, 7)
  k.rod(0.28, 0.69, 0.12, 0.13, 0.67, 0.36, 0.05, cast, 7)
  k.cyl(0, 1.08, 0.07, 0.05, 0.06, 0.1, cast, 8)
  k.ball(0, 1.17, 0.105, 0.078, 0.105, 0.092, cast)
  k.ball(0, 1.195, 0.075, 0.084, 0.086, 0.084, fold)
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
  bed(
    k,
    [
      [0.25, 16.2],
      [0.25, 19.5],
      [3.75, 20],
      [3.75, 16.2],
    ],
    floor + 0.06
  )
  // East of the porch.
  k.box(8.32, (high + 0.05 + base) / 2, 19.1, 0.34, high + 0.05 - base, 0.42, brick)
  k.box(8.32, high + 0.08, 19.1, 0.42, 0.07, 0.5, cap)
  wall(k, rampBack[0], rampBack[1], high - 0.06, base)
  wall(k, rampBack[1], rampBack[2], high - 0.06, base)
  const yard: Vec2[] = [
    [8.15, 16.2],
    [8.15, 18.95],
    [11.2, 18.35],
    [15.9, 15.35],
    [15.9, 13.72],
    [11.36, 13.72],
    [11.36, 16.2],
  ]
  bed(k, yard.slice(0, 3).concat([[11.36, 16.2]]), floor + 0.06)
  bed(k, [yard[6], yard[2], yard[3], yard[4], yard[5]], floor + 0.06)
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
  })
  // Lights recessed into the top riser.
  for (const x of [-2.75, 0, 2.75]) {
    const t = Math.acos(x / treads[0][0])
    k.ball(
      axis + x,
      floor - 0.095,
      porchFace + treads[0][1] * Math.sin(t) + 0.004,
      0.035,
      0.035,
      0.012,
      '#f3ead0'
    )
  }
  planting(k)
}

function planting(k: Kit) {
  // Low evergreens, a climbing rose on the west aisle and an olive beside
  // the main range. Their places follow the photographs, sizes are estimated.
  const leaf = (x: number, y: number, z: number, r: number, bloom?: string) => {
    spray(k, x, y, z, r)
    if (!bloom) return
    for (let i = 0; i < 4; i++) {
      const a = i * 1.7 + x * 9,
        u = x + 0.6 * r * Math.cos(a),
        v = y + 0.6 * r * Math.sin(a),
        w = z + r * 0.75
      for (let j = 0; j < 5; j++) {
        const b = j * 1.2566,
          c = b + 1.2566
        k.tri(
          [u, v, w + 0.012],
          [u + 0.045 * Math.cos(b), v + 0.045 * Math.sin(b), w],
          [u + 0.045 * Math.cos(c), v + 0.045 * Math.sin(c), w],
          bloom
        )
      }
    }
  }
  for (let i = 0; i < 20; i++) {
    const u = 0.62 + ((i * 0.7549) % 1) * 2.9
    leaf(u, floor + 0.14 + 0.2 * ((i * 0.38) % 1), 16.75 + ((i * 0.5698) % 1) * 2.6, 0.22)
  }
  // The rose fans out over the brickwork below the aisle window.
  for (let i = 0; i < 26; i++) {
    const t = (i * 0.7549) % 1,
      u = 1.05 + t * 1.75
    const reach = 0.35 + 1.25 * Math.sin(Math.PI * Math.min(1, 0.25 + t * 0.8))
    leaf(u, floor + 0.3 + reach * ((i * 0.5698) % 1), 16.27, 0.21, i % 5 ? undefined : '#f3efe4')
  }
  for (let i = 0; i < 11; i++)
    leaf(
      8.62 + ((i * 0.7549) % 1) * 2.4,
      floor + 0.2 + 0.5 * ((i * 0.38) % 1),
      16.36 + ((i * 0.5698) % 1) * 1.1,
      0.22,
      i % 5 ? undefined : '#f3e3e0'
    )
  for (let i = 0; i < 20; i++) {
    const t = i / 19
    leaf(
      11.6 + t * 3.9,
      floor + 0.15 + 0.13 * ((i * 0.38) % 1),
      17.6 - t * 2.5 - ((i * 0.7549) % 1) * 1.1,
      0.2,
      i % 3 ? undefined : '#e7e2ee'
    )
  }
  k.rod(12.35, floor, 15.35, 12.42, 1.7, 15.3, 0.045, '#5f5546', 6)
  for (let i = 0; i < 34; i++) {
    const h = (i + 0.5) / 34,
      a = i * 2.4
    const r = 0.82 * Math.sqrt(Math.max(0.05, 1 - (2 * h - 1) ** 2)) * (0.45 + 0.55 * ((i * 0.7549) % 1))
    leaf(12.42 + r * Math.cos(a), 1.1 + h * 1.75, 15.35 + r * 0.75 * Math.sin(a), 0.25)
  }
}
