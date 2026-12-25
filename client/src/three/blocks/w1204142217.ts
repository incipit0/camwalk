import type { Vec2 } from '../../geo'
import { foundationLevel, roofProfiles } from '../foundations'
import type { Kit } from '../kit'
import { footing, frame, pitch, plate, rect, wall, white, type Point } from '../regional/magdaleneRiver'
import type { BuildingDetail } from './types'

// Walled garden court by the river. The brewhouse of 1629, later the bath
// house, stood on this ground until about 1969. Its present use is not
// verified. High walls sweep down to a lower stretch across the open side,
// with glazed lean-to roofs around the middle.
// https://www.geograph.org.uk/photo/3853270
// https://www.geograph.org.uk/photo/4344633
// https://www.geograph.org.uk/photo/6453659
// https://www.british-history.ac.uk/rchme/cambs/pp137-147
// The walls are too thin for the 1 m lidar surface, so their heights are
// estimates from the photographs.
const brick = 'stock:#bfbdb2',
  old = 'stock:#cdc9bb',
  ridgeTile = '#4b4540'
const glass = 'glass:#86a3a2',
  slate = 'slate:#7d7a77'
const high = 3.35,
  low = 2.25

// Top of the river wall, in metres from its middle.
export function sweep(x: number) {
  const ease = (t: number) => (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, t)))) / 2
  const left = ease((-4.1 - x) / 2.2),
    right = ease((x - 4) / 2.6)
  return low + (high - low) * Math.max(left, right)
}

// Two faces and a tile coping. The wall behind the face is 0.36 m thick.
function freeWall(k: Kit, w: number, base: number, top: (x: number) => number, tint: string) {
  const n = Math.max(1, Math.round(w / 0.45))
  const points = Array.from({ length: n + 1 }, (_, i): Vec2 => {
    const x = w * (i / n - 0.5)
    return [x, top(x)]
  })
  const outline: Vec2[] = [[-w / 2, base], [w / 2, base], ...points.slice().reverse()]
  plate(k, outline, [], tint)
  k.at(0, 0, -0.36, Math.PI, () =>
    plate(
      k,
      outline.map(([x, y]): Vec2 => [-x, y]),
      [],
      tint
    )
  )
  for (let i = 1; i <= n; i++) {
    const [a, b] = points[i - 1],
      [c, d] = points[i]
    k.box(
      (a + c) / 2,
      (b + d) / 2 + 0.05,
      -0.18,
      Math.hypot(c - a, d - b) + 0.03,
      0.11,
      0.46,
      ridgeTile,
      0,
      0,
      Math.atan2(d - b, c - a)
    )
  }
}

const leaves = ['#4a6129', '#5f7834', '#74883d', '#3f5627', '#68803a']

// Thin canes in one clump, with narrow drooping leaves towards the top.
function bamboo(k: Kit) {
  for (let i = 0; i < 34; i++) {
    const turn = i * 2.39996,
      out = Math.sqrt(i / 34)
    const x = Math.cos(turn) * out * 2.9,
      z = Math.sin(turn) * out * 1.7
    const tall = 5.4 - out * 1.5 + Math.sin(i * 4.1) * 0.35
    const dx = Math.cos(turn) * out * 0.7,
      dz = Math.sin(turn) * out * 0.35
    k.rod(x, -0.1, z, x + dx * 0.4, tall * 0.62, z + dz * 0.4, 0.018, '#8b8c4c', 4)
    k.rod(x + dx * 0.4, tall * 0.62, z + dz * 0.4, x + dx, tall, z + dz, 0.011, '#8b8c4c', 4)
    for (let j = 0; j < 34; j++) {
      const t = 0.3 + (0.7 * j) / 34,
        bend = t < 0.62 ? (t / 0.62) * 0.4 : 0.4 + ((t - 0.62) / 0.38) * 0.6
      const spin = turn + j * 2.39996,
        long = 0.5 + 0.14 * Math.sin(j * 5.3 + i),
        drop = 0.1 + 0.14 * Math.sin(j * 3.7 + i * 1.3)
      const c = Math.cos(spin),
        s = Math.sin(spin)
      const at = (r: number, side: number, y: number): Point => [
        x + dx * bend + c * r - s * side,
        tall * t + y,
        z + dz * bend + s * r + c * side,
      ]
      const tint = leaves[(i + j * 3) % leaves.length]
      const stem = at(0.02, 0, 0),
        tip = at(long, 0, -drop - 0.1),
        fold = at(long * 0.45, 0, 0.05)
      k.tri(stem, at(long * 0.4, 0.075, 0), fold, tint)
      k.tri(fold, at(long * 0.4, 0.075, 0), tip, tint)
      k.tri(at(long * 0.4, -0.075, 0), stem, fold, tint)
      k.tri(at(long * 0.4, -0.075, 0), fold, tip, tint)
    }
  }
}

const model: BuildingDetail = {
  id: 'w1204142217',
  name: 'Walled garden court, Magdalene College',
  partOf: 'w137975134',
  view: [4, -734, -5.6, -755.2, 2.2],
  wall: brick,
  roof: slate,
  eaves: high,
  mass(k, site) {
    const f = frame(site.points[2], site.points[3])
    const p = site.points.map(f.local)
    const [a, b, c, d, e, g, h, i] = p
    const foot = (u: Vec2, v: Vec2) => footing(k, site, f, u, v)
    if (k.scope === 'district') {
      const level = foundationLevel(site)
      roofProfiles.set(site, () => level + high)
    }
    k.at(f.x, 0, f.z, f.yaw, () => {
      const straight = () => high
      wall(k, h, i, (w) => {
        freeWall(k, w, foot(h, i), straight, brick)
        // Flat piers divide the long garden face.
        for (const x of [-0.5, -0.17, 0.17, 0.5]) k.box(x * (w - 0.36), 1.6, 0.05, 0.36, 3.24, 0.1, brick)
      })
      wall(k, g, h, (w) => freeWall(k, w, foot(g, h), straight, brick))
      wall(k, i, a, (w) => freeWall(k, w, foot(i, a), straight, brick))
      // One continuous river wall closes the open side of the plan.
      wall(k, a, g, (w) => {
        const base = foot(a, g) - 0.1
        freeWall(k, w, base, sweep, old)
        k.box(0, 0.42, 0.03, w, 0.1, 0.09, brick)
        const x = -w / 2 + 1.35
        k.box(x, (3.9 + base) / 2, 0.02, 0.52, 3.9 - base, 0.62, brick)
        k.box(x, 3.94, 0.02, 0.66, 0.1, 0.76, 'portland:#aa9f8a')
        k.cyl(x, 4.05, 0.02, 0.09, 0.17, 0.14, 'portland:#aa9f8a', 10)
        k.ball(x, 4.31, 0.02, 0.22, 0.22, 0.22, 'portland:#aa9f8a')
      })

      // Lean-to roofs fall from the high walls to the open middle.
      const upper = high - 0.12,
        lower = 2.35,
        front = 5.72
      const at = ([x, z]: Vec2, y: number): Point => [x, y, z]
      const back: Point[] = [
        at([i[0] + 0.2, i[1] + 0.3], upper),
        at([h[0] - 0.2, h[1] + 0.3], upper),
        at(d, lower),
        at(c, lower),
      ]
      const east: Point[] = [back[1], at([g[0] - 0.2, front], upper), at([e[0], front], lower), back[2]]
      const west: Point[] = [back[0], at([a[0] + 0.2, front], upper), at([b[0], front], lower), back[3]]
      pitch(k, back, glass)
      pitch(k, east, glass)
      pitch(k, west, slate)
      const bars = (from: Point, to: Point, footA: Point, footB: Point, n: number) => {
        for (let j = 0; j <= n; j++) {
          const t = j / n
          const mix = (u: Point, v: Point): Point => [
            u[0] + (v[0] - u[0]) * t,
            u[1] + 0.03,
            u[2] + (v[2] - u[2]) * t,
          ]
          k.rod(...mix(from, to), ...mix(footA, footB), 0.02, white, 4)
        }
      }
      bars(back[0], back[1], back[3], back[2], 22)
      bars(east[0], east[1], east[3], east[2], 13)
      for (const [u, v] of [
        [back[1], back[2]],
        [back[0], back[3]],
      ])
        k.rod(u[0], u[1] + 0.04, u[2], v[0], v[1] + 0.04, v[2], 0.05, '#777b79', 6)

      // Low brick and white glazed fronts face the plants in the middle.
      for (const [u, v] of [
        [[c[0], c[1]], d],
        [d, [e[0], front]],
        [[b[0], front], c],
      ] as [Vec2, Vec2][])
        wall(k, u, v, (w) => {
          const base = foot(u, v)
          plate(k, rect(-w / 2, base, w / 2, 0.75), [], brick)
          k.box(0, 1.52, -0.04, w, 1.55, 0.03, glass)
          k.box(0, 0.78, 0, w, 0.07, 0.14, white)
          k.box(0, 2.28, 0, w, 0.12, 0.12, white)
          k.box(0, 1.85, -0.01, w, 0.04, 0.05, white)
          const n = Math.round(w / 0.75)
          for (let j = 0; j <= n; j++) k.box(w * (j / n - 0.5), 1.53, 0, 0.05, 1.5, 0.07, white)
        })

      // The clump stood well above the low wall in the 2013 and 2015 views.
      k.at(0, 0, 2.95, 0, () => bamboo(k))
    })
    return true
  },
}
export default model
