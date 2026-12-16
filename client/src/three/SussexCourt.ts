import { city, type Vec2 } from '../geo'
import type { Kit } from './kit'
import { length, yawOf, streetClear } from './streetPlan'

// The council views in both directions show the raised gallery and stone
// stair parapets. The two flights of each private stair follow OSM steps.
// https://theedkins.co.uk/jo/walks/lasussex2b.jpg
const stone = 'portland:#dcc7a5',
  light = 'portland:#ede1c6',
  worn = 'stone:#b7a688',
  iron = 'metal:#323335'
const post = ([x, z]: Vec2, yaw: number, u: number, v: number): Vec2 => [
  x + u * Math.cos(yaw) + v * Math.sin(yaw),
  z - u * Math.sin(yaw) + v * Math.cos(yaw),
]
const court: Vec2 = [221.52, -291.56],
  facing = yawOf(court, [245.91, -322.53])
const seating = [
  [10.94, 4.835],
  [13.083, 4.996],
  [19.862, 5.54],
  [22.086, 5.518],
  [24.308, 5.276],
]
const tree: Vec2 = [234.82, -303.64]
const benchAt = (t: number) => post(tree, -0.726 + t, 0, 1.324)
const stairs = ['w147456609', 'w147456613'].map((id) => {
  const [a, b, c, d, e] = city.roads.find((w) => w.id === id)!.points
  const angle = yawOf(a, b),
    hand = (c[0] - b[0]) * Math.sin(angle) + (c[1] - b[1]) * Math.cos(angle) > 0 ? 1 : -1
  const offset = hand * length(b, d),
    run = length(a, b),
    back = length(d, e)
  return { a, angle, offset, run, back }
})
export const sussexFurniture = [
  ...Array.from({ length: 7 }, (_, i) => ({ pos: benchAt((i - 3) * 0.289), r: 0.276, h: 0.515 })),
  ...seating.flatMap(([u, v]) =>
    [-0.577, 0, 0.577].map((t) => ({ pos: post(court, facing, u + t, v), r: t ? 0.274 : 0.409, h: 0.91 }))
  ),
  ...stairs.flatMap(({ a, angle, offset, run }) => {
    const out = []
    for (let u = 0.1; u < run + 0.797; u += 0.471)
      for (let i = 0; i <= 6; i++)
        out.push({
          pos: post(a, angle, u, -Math.sign(offset) * 0.53 + ((offset + Math.sign(offset) * 1.06) * i) / 6),
          r: 0.294,
          h: 2.7,
        })
    // End posts which meet the private building return already collide
    // with its shell.
    return out.filter(({ pos }) => streetClear(...pos, 0.08))
  }),
]

function crescent(k: Kit) {
  for (let i = -14; i <= 14; i++) {
    // The midpoint is the mapped bench n12051094287.
    const t = i * 0.066,
      [x, z] = benchAt(t)
    k.at(x, 0.034, z, -0.726 + t, () => {
      k.box(0, 0.421, 0, 0.067, 0.058, 0.514, i % 3 ? '#926443' : '#855938')
      for (const s of [-1, 1]) {
        k.box(0, 0.367, 0.167 * s, 0.109, 0.057, 0.044, iron)
        k.cyl(0, 0.452, 0.168 * s, 0.006, 0.006, 0.006, iron, 6)
      }
      if (i % 6 === 0) {
        k.box(0, 0.19, 0, 0.083, 0.366, 0.143, iron)
        k.box(0, 0.04, 0, 0.109, 0.077, 0.437, iron)
        k.box(0, 0.361, 0, 0.104, 0.064, 0.473, iron)
      }
    })
  }
  for (const [x, z] of [tree, [238.84, -308.91]])
    k.at(x, 0.036, z, facing, () => {
      k.box(0, 0, 0, 1.28, 0.003, 1.247, '#514238')
      for (const s of [-1, 1]) {
        k.box(0.638 * s, 0.003, 0, 0.038, 0.009, 1.289, iron)
        k.box(0, 0.003, 0.627 * s, 1.284, 0.009, 0.034, iron)
      }
    })
}

function stair(k: Kit, { a, angle, offset, run, back }: (typeof stairs)[number]) {
  // The second flight turns back above the first landing. Each stair
  // reaches the same gallery level despite different runs and widths.
  const w = Math.min(Math.abs(offset), 1.8),
    landing = 1.744
  k.at(a[0], 0, a[1], angle, () => {
    const tread = (origin: number, z: number, d: number, base: number, h: number) => {
      const n = 10
      for (let i = 0; i < n; i++) {
        const u = origin + (d * (i + 0.5)) / n,
          y = base + ((i + 1) * h) / n
        k.box(u, y / 2, z, Math.abs(d) / n + 0.003, y, w - 0.157, stone)
        k.box(u, y - 0.019, z, Math.abs(d) / n + 0.031, 0.049, w - 0.15, worn)
      }
      for (const s of [-1, 1]) {
        const r = z + (s * w) / 2
        for (let i = 0; i < n; i++) {
          const u = origin + (d * (i + 0.5)) / n,
            y = base + ((i + 0.5) * h) / n
          k.box(u, (y + 0.276) / 2, r, Math.abs(d) / n + 0.004, y + 0.276, 0.166, stone)
          k.cyl(u, y + 0.54, r, 0.049, 0.052, 0.532, stone, 8)
          k.cyl(u, y + 0.493, r, 0.071, 0.058, 0.216, light, 8)
        }
        for (const dy of [0.288, 0.817]) {
          k.box(
            origin + d / 2,
            base + h / 2 + dy,
            r,
            Math.hypot(d, h) + 0.067,
            0.103,
            0.229,
            light,
            0,
            0,
            Math.atan2(h, d)
          )
        }
      }
    }
    tread(0, 0, run, 0.034, landing - 0.034)
    tread(run, offset, -back, landing, 3.45 - landing)
    const full = w + Math.abs(offset)
    if (full > 2 * w) k.box(run / 2, landing / 2, offset / 2, run, landing, full - 2 * w, stone)
    k.box(run + 0.443, landing / 2, offset / 2, 0.892, landing, full + 0.16, stone)
    k.box(run + 0.843, landing + 0.383, offset / 2, 0.165, 0.831, full + 0.14, stone)
    k.box(run + 0.843, landing + 0.837, offset / 2, 0.223, 0.121, full + 0.19, light)
    for (const s of [-1, 1]) {
      const z = offset / 2 + (s * full) / 2
      k.box(run + 0.434, landing + 0.407, z, 0.878, 0.808, 0.172, stone)
      k.box(run + 0.437, landing + 0.855, z, 0.937, 0.116, 0.218, light)
    }
    for (const [u, v, y] of [
      [0, -w / 2, 0.034],
      [0, w / 2, 0.034],
      [run - back, offset + Math.sign(offset) * w * 0.5, 3.45],
    ]) {
      k.box(u, y + 0.443, v, 0.298, 0.898, 0.298, stone)
      k.box(u, y + 0.884, v, 0.351, 0.091, 0.351, light)
      k.ball(u, y + 1.049, v, 0.138, 0.135, 0.138, worn)
    }
    // Continue the first floor walkway from the return to the curved deck.
    const d = run - back + 3.166
    const centre = (run - back - 3.166) / 2,
      edge = offset - Math.sign(offset) * w * 0.5
    k.box(centre, 3.297, offset * 0.987, d, 0.306, w + 0.23, stone)
    k.box(centre, 3.532, edge, d, 0.174, 0.239, stone)
    k.box(centre, 3.984, edge, d, 0.093, 0.285, light)
    const count = Math.ceil(d / 0.238)
    for (let i = 0; i < count; i++) {
      const u = -3.166 + ((i + 0.5) * d) / count
      k.cyl(u, 3.672, edge, 0.086, 0.061, 0.123, stone, 8)
      k.cyl(u, 3.788, edge, 0.042, 0.086, 0.112, light, 8)
      k.cyl(u, 3.893, edge, 0.074, 0.042, 0.106, stone, 8)
    }
    for (const u of [-3.165, run - back]) {
      k.box(u, 3.693, edge, 0.258, 0.546, 0.267, stone)
      k.box(u, 3.993, edge, 0.292, 0.121, 0.316, light)
    }
  })
}

export function sussexCourt(k: Kit, table: (k: Kit, pub: boolean, i: number) => void) {
  for (const s of stairs) stair(k, s)
  crescent(k)
  for (const [i, [u, v]] of seating.entries()) {
    const [x, z] = post(court, facing, u, v)
    k.at(x, 0.034, z, facing + 0.037 * Math.sin(i * 3), () => table(k, true, i))
  }
  // Green shade above the small tables, leaving the stone channel clear.
  const [x, z] = post(court, facing, 22.086, 5.518)
  k.cyl(x, 1.692, z, 0.028, 0.038, 1.94, iron, 8)
  k.cyl(x, 2.502, z, 0.163, 1.418, 0.348, '#425d47', 8)
  k.cyl(x, 2.273, z, 1.417, 1.421, 0.131, '#394f3e', 8)
  for (let i = 0; i < 8; i++) {
    const t = (Math.PI * i) / 4
    k.rod(x, 2.634, z, x + 1.401 * Math.sin(t), 2.298, z + 1.401 * Math.cos(t), 0.017, iron)
  }
}
