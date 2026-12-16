import type { Vec2 } from '../geo'
import type { Kit } from './kit'
import { length, yawOf } from './streetPlan'

// Public street references
// https://www.greatercambridgeplanning.org/media/ambp0xt2/downing-place.pdf#page=1
// https://www.greatercambridgeplanning.org/media/tgnpsg3y/tennis-court-road.pdf#page=2
// https://www.accessable.co.uk/university-of-cambridge/downing-site/access-guides/department-of-biochemistry-hopkins-building
type V = [number, number, number]
type Edge = (n: number, y: number) => V

// Project into the street's tangent frame. The northern mitre runs at a
// pronounced angle to the chapel, and using its length for UVs skews
// every cross joint from there to the Old Music School.
export function chapelFlags(k: Kit, a: Edge, b: Edge, outer: number, finish: string) {
  const p = a(0.135, 0.043),
    q = a(outer, 0.036)
  const r = b(outer, 0.036),
    t = b(0.135, 0.043)
  const d = Math.hypot(t[0] - p[0], t[2] - p[2])
  const x = (t[0] - p[0]) / d,
    z = (t[2] - p[2]) / d
  const uv = ([u, , v]: V): Vec2 => [(u - p[0]) * z - (v - p[2]) * x, (u - p[0]) * x + (v - p[2]) * z]
  k.tri(p, q, r, finish, [uv(p), uv(q), uv(r)])
  k.tri(p, r, t, finish, [uv(p), uv(r), uv(t)])
}

// The Sedgwick boundary has an asphalt lip, low coping, gravel and grass,
// with a second gravel strip beneath the lab windows. No raised flag walk.
export function sedgwickMargin(k: Kit, a: Edge, b: Edge) {
  const [x, , z] = a(0, 0),
    [u, , v] = b(0, 0)
  const d = Math.hypot(u - x, v - z),
    angle = yawOf([x, z], [u, v])
  k.at(x, 0, z, angle, () => {
    function lay(l: number, r: number, from: number, to: number, y: number, m: string) {
      k.tri([l, y, from], [l, y, to], [r, y, to], m)
      k.tri([l, y, from], [r, y, to], [r, y, from], m)
    }
    const lo = 2.63,
      hi = Math.min(51.5, d)
    lay(0, d, 0, 0.41, -0.008, 'asphalt:#999697')
    for (const offset of [0.31, 0.445]) lay(0, d, -offset - 0.024, -offset + 0.024, 0.001, 'marking:#c7a963')
    lay(0, lo, 0.41, 9.45, -0.005, 'asphalt:#a8a5a1')
    lay(lo, hi, 0.39, 9.54, 0.028, 'aggregate:#c0aa89')
    lay(lo, hi, 1.81, 6.77, 0.042, 'grass:#819353')
    lay(hi, d, 0.41, 6.91, 0.004, 'aggregate:#b5a995')
    const count = Math.ceil((hi - lo) / 1.22),
      width = (hi - lo) / count
    for (let i = 0; i < count; i++) {
      const c = lo + width * (i + 0.5)
      const stone = i % 3 ? 'stone:#75746b' : 'stone:#817f75'
      k.box(c, 0.053, 0.437, width - 0.012, 0.136, 0.313, stone)
      k.box(c, 0.117, 0.437, width - 0.012, 0.048, 0.241, stone)
      for (const s of [-1, 1]) k.box(c, 0.114, 0.437 + s * 0.132, width - 0.012, 0.05, 0.046, stone, s * 0.75)
    }
  })
}

// A short length of the Pembroke garden boundary meets the north corner
// of Foundress Court. Leave The Avenue gate open. The Hopkins rail stops
// before the mapped pedestrian entrance at the south end of the garden.
const edges: [Vec2, Vec2, number][] = [
  [[241.13, 211.11], [244.84, 221.55], 2.06],
  [[251.923, 223.07], [255.375, 242.51], 1.63],
]
export const downingFurniture = edges.flatMap(([a, b, h]) => {
  const n = Math.ceil(length(a, b) / 0.35)
  return Array.from({ length: n + 1 }, (_, i) => ({
    pos: [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n] as Vec2,
    r: 0.21,
    h,
  }))
})

export function downingStreet(k: Kit) {
  for (const [a, b, h] of edges) {
    const d = length(a, b)
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      if (h > 2) {
        k.box(d / 2, 1, 0, d, 2.01, 0.316, 'stock:#e3c890')
        k.box(d / 2, 2.029, 0, d, 0.09, 0.378, 'stone:#a89375')
        for (const x of [0.19, d - 0.192]) k.box(x, 1, 0, 0.384, 2.084, 0.395, 'stock:#dbc59e')
        return
      }
      const iron = 'metal:#252c29'
      k.box(d / 2, 0.211, 0, d, 0.456, 0.354, 'stone:#968578')
      k.box(d / 2, 0.462, 0, d, 0.078, 0.385, 'stone:#c8b7a0')
      for (const y of [0.593, 1.49]) k.box(d / 2, y, 0, d, 0.038, 0.046, iron)
      const n = Math.round(d / 1.86)
      for (let i = 0; i <= n * 13; i++) {
        const x = (i * d) / (n * 13),
          r = i % 13 === 0 ? 0.031 : 0.012
        k.cyl(x, 1.023, 0, r, r, 1.117, iron, 6)
        k.cyl(x, 1.612, 0, 0.002, r * 1.47, 0.068, iron, 6)
      }
      // Local negative Z is the laboratory side of this southbound edge.
      k.box(d / 2, 0.026, -1.464, d, 0.063, 2.96, 'grass:#65804b')
      for (let i = 0; i < 25; i++) {
        const x = 0.47 + i * 0.774
        k.ball(
          x,
          0.58,
          -0.825,
          0.633,
          0.54 + 0.182 * Math.sin(1.24 * i),
          0.454,
          i % 3 ? 'grass:#415730' : 'grass:#5e753d'
        )
      }
    })
  }
}
