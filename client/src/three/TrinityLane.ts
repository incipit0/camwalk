import type { Vec2 } from '../geo'
import type { Kit } from './kit'
import { coursing, plate, surfaceCover, type Section } from './Stonework'

// Trinity Lane, w3993027. Repair strips and double lines on the asphalt,
// a flagged walk beside Great Court and little more than a gutter below
// the high plinth opposite. The offset of the mapped axis changes at
// each court. Estimate the two margins independently between the walls.
// https://www.greatercambridgeplanning.org/media/yhmj3edc/trinity-lane.pdf pp.1,4–5
// x, south and north edges of bitumen, back of north pavement (metres).
const widths = [
  [42.32, 1.53, 1.54, 3.48],
  [39, 1.48, 1.23, 3.18],
  [35, 1.59, 1.26, 3.18],
  [26, 1.76, 1.52, 3.71],
  [19, 1.89, 1.75, 4.02],
  [9, 2, 1.97, 4.18],
  [0, 2.2, 2.14, 4.42],
  [-4.4, 2.26, 2.11, 4.46],
  [-9.8, 2.12, 2.08, 4.54],
  [-15.63, 2.19, 1.79, 3.98],
  [-22, 2.22, 1.68, 3.77],
  [-31.5, 2.27, 1.26, 3.41],
  [-41.53, 2.32, 0.89, 2.89],
  // Leave the channel in front of the projecting Hall piers.
  [-48.9, 1.5, 1.05, 3.19],
  [-54.38, 2.04, 0.38, 3.14],
  [-58.17, 2.32, 0.41, 3.54],
  [-62.25, 2.36, 0.68, 4.13],
  [-70, 1.92, 1.7, 4.81],
  [-72.6, 1.84, 1.78, 4.86],
  [-77.54, 1.84, 0.99, 5.32],
]

// Insert the width changes on the existing line, keeping every mitre.
// Continue the sett apron around Nevile's Gate before rejoining the flags.
function stations(path: Vec2[]) {
  const points = widths.map(([x]): Vec2 => {
    const i = path.findIndex(([u]) => u <= x)
    const [u, v] = path[i]
    if (u === x) return path[i]
    const [a, b] = path[i - 1]
    return [x, b + ((v - b) * (x - a)) / (u - a)]
  })
  const [x, z] = points.at(-1)!
  const turn = path.findIndex(([u]) => u < x)
  const [u, v] = path[turn]
  for (const y of [-261, -258.25]) points.push([x + ((u - x) * (y - z)) / (v - z), y])
  return [...points, ...path.slice(turn)]
}

// Ease the two kerb ends down to the granite across the closed entrance.
// Carry the same cross-section through the mitre without a vertical crack.
function gateApron(k: Kit, a: Section, b: Section, start: number[], end: number[], span: number) {
  const edge = ([, , r, w]: number[], raised: boolean) =>
    [
      [r, 0.009],
      [r + 0.17, 0.012],
      [r + 0.202, raised ? 0.052 : 0.016],
      [r + 0.33, raised ? 0.052 : 0.017],
      [w, raised ? 0.041 : 0.027],
    ] as Vec2[]
  const near = edge(start, span < 0)
  const far = edge(end, span > 0)
  const uv = (p: Section, q: Vec2): Vec2 => [q[0], p.along]
  for (let j = 1; j < near.length; j++) {
    const mat = j === 1 ? 'stone:#6f6860' : j === 4 ? 'setts:#b7ae9f' : 'stone:#b8b2a3'
    const p = near[j - 1],
      q = near[j],
      s = far[j],
      t = far[j - 1]
    k.tri(a.point(...p), a.point(...q), b.point(...s), mat, [uv(a, p), uv(a, q), uv(b, s)])
    k.tri(a.point(...p), b.point(...s), b.point(...t), mat, [uv(a, p), uv(b, s), uv(b, t)])
  }
}

export function trinityLane(k: Kit, path: Vec2[]) {
  const bend = widths.length - 1
  const cross = (p: Section, i: number) => {
    if (i <= bend) return widths[i]
    const [x, z] = p.centre
    const r = z < -177 ? 1.93 : 1.58
    return [x, r, i === bend + 1 ? 1.52 : r, z < -177 ? 3.92 : 3.36]
  }

  coursing(k, stations(path), (a, b, strip, i) => {
    const start = cross(a, i),
      end = cross(b, i + 1)
    const south = a.centre[1] >= -176.29 && a.centre[0] < -80
    const mouth = i === 0
    const y = mouth ? 0.015 : 0.009
    strip(-start[1], start[2], y, mouth ? 'setts:#bbb4a8' : 'asphalt:#a3a19d', y, -end[1], end[2])
    for (const s of [-1, 1]) {
      const r = start[s > 0 ? 2 : 1],
        R = end[s > 0 ? 2 : 1]
      const at = (u: number) => s * (r + u)
      const to = (u: number) => s * (R + u)
      if (i > bend + 1 && !south) {
        const inner = (along: number) => s * (0.804 + 0.063 * Math.sin(along * 0.37 + s))
        const outer = (along: number) => inner(along) + s * (s === 1 ? 0.26 : 0.407)
        strip(inner(a.along), outer(a.along), 0.012, 'asphalt:#888786', 0.012, inner(b.along), outer(b.along))
      }
      if (!mouth && i < bend - 1) {
        // A darker band of relaid asphalt follows the irregular drain line.
        const repair = (p: Section) => 0.33 + 0.074 * Math.sin(p.along * 1.37 + s)
        strip(at(0), at(-repair(a)), 0.011, 'asphalt:#898580', 0.011, to(0), to(-repair(b)))
      }
      // Short sections of weathered yellow survive on the outer radius
      // beside the gate apron. Leave the inside of the turn unpainted.
      const outside = s > 0 && i >= bend - 1 && i <= bend
      if ((!mouth && i < bend - 1) || outside || (south && s < 0)) {
        const colour = outside ? 'marking:#a29168' : south ? 'marking:#aea581' : 'marking:#cbb16e'
        for (const u of [0.061, 0.161])
          strip(at(-u), at(-u - 0.043), 0.014, colour, 0.014, to(-u), to(-u - 0.043))
      }
      const w = s > 0 ? start[3] : south ? 3.36 : 3.92
      const W = s > 0 ? end[3] : b.centre[1] >= -176.29 ? 3.36 : 3.92
      if (s > 0 && i >= bend - 1 && i <= bend + 1) {
        gateApron(k, a, b, start, end, i - bend)
        continue
      }
      strip(at(0), at(0.17), y, 'stone:#6f6860', 0.012, to(0), to(0.17))
      strip(at(0.17), at(0.202), 0.012, 'stone:#8e817c', 0.052, to(0.17), to(0.202))
      strip(at(0.202), at(0.33), 0.052, 'stone:#b8b2a3', 0.052, to(0.202), to(0.33))
      const flags = i < bend && s > 0 ? 'wornFlags:#ccc6b9' : 'york:#dbd8c7'
      strip(at(0.33), s * w, 0.051, flags, 0.041, to(0.33), s * W, 0.878)
    }
  })
  // A short iron grille just outside the wicket. Keep the casting
  // parallel to the gate and entirely within the dropped setts.
  k.at(-79.44, 0, -266.071, 1.512, () => {
    plate(k, 0, 0.022, 0, 0.694, 0.204, 'metal:#433d34')
    plate(k, 0, 0.025, 0, 0.666, 0.172, '#2f2b26')
    for (let i = -5; i <= 5; i++) plate(k, i * 0.055, 0.028, 0, 0.023, 0.168, 'metal:#887766')
  })
  for (const [x, z, angle] of [
    [-81, -204, 0.08],
    [-78.04, -264.73, -0.23],
    [-76.65, -265.99, 0.157],
    [-78.84, -248, 0.056],
    [-83.4, -182, 0.1],
    [-54.6, -266.28, 0.027],
    [15.12, -257.87, -0.26],
  ])
    surfaceCover(k, x, z, 0.01, angle)
}
