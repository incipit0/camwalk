import { ShapeUtils, Vector2 } from 'three'
import { terrainHeight } from '@camwalk/shared'
import type { Vec2 } from '../../geo'
import { absolute, rigid, terrain, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { thicket } from './ruralParts'

// Rails, stone baskets and planting shared by the square, the pond and the
// yard east of the Hauser Forum. Levels are metres above the Cam.

/** Level outline, concave or convex, at an absolute height. */
export function flat(k: Kit, outline: Vec2[], y: number, finish: string) {
  const ring = outline.map(([x, z]) => new Vector2(x, z))
  absolute(k, () => {
    for (const face of ShapeUtils.triangulateShape(ring, [])) {
      const [a, b, c] = face.map((i) => outline[i])
      const down = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0
      const [p, q, r] = down ? [a, c, b] : [a, b, c]
      k.tri([p[0], y, p[1]], [q[0], y, q[1]], [r[0], y, r[1]], finish)
    }
  })
}

/** Visit even lengths of a line, with +X along it and the lowest ground below each length. */
export function pieces(
  k: Kit,
  line: Vec2[],
  step: number,
  paint: (size: number, ground: number, i: number, side: number) => void,
  reach = 0
) {
  // At a bend both sides run on by enough to close the outer corner of a strip
  // whose outer face is `reach` from the line.
  const extra = (j: number) => {
    if (!reach || j < 1 || j > line.length - 2) return 0
    const [p, q, r] = [line[j - 1], line[j], line[j + 1]],
      turn = Math.abs(yawOf(p, q) - yawOf(q, r)) % (2 * Math.PI)
    return Math.max(0, reach * Math.tan(Math.min(turn, 2 * Math.PI - turn) / 2) - 0.006)
  }
  line.slice(1).forEach((end, j) => {
    const start = line[j],
      l = length(start, end),
      on = (s: number): Vec2 => [
        start[0] + ((end[0] - start[0]) * s) / l,
        start[1] + ((end[1] - start[1]) * s) / l,
      ],
      a = on(-extra(j)),
      b = on(l + extra(j + 1)),
      d = length(a, b),
      n = Math.max(1, Math.ceil(d / step - 0.01))
    const at = (t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
    for (let i = 0; i < n; i++) {
      const [x, z] = at((i + 0.5) / n)
      const ground = Math.min(...[i / n, (i + 1) / n].map((t) => terrainHeight(...at(t))))
      absolute(k, () => k.at(x, 0, z, yawOf(a, b), () => paint(d / n, ground, i, j)))
    }
  })
}

/**
 * Buff limestone in wire baskets, with a level top. The foot runs into the ground.
 * The nodular scan reads as loose stone at this tint. The rubble scan shows courses.
 */
export function stoneBaskets(k: Kit, line: Vec2[], top: number, depth: number, tint = 'flint:#ffe2a8') {
  pieces(
    k,
    line,
    2.4,
    (size, ground, _i, side) => {
      const foot = ground - 0.15,
        h = top - foot
      k.box(0, foot + h / 2, 0, size + 0.01, h, depth, tint)
      const wire = 'metal:#6b665a'
      for (let y = top - 0.5; y > ground + 0.1; y -= 0.5) k.box(0, y, 0, size, 0.014, depth + 0.02, wire)
      k.box(-size / 2, foot + h / 2, 0, 0.016, h, depth + 0.02, wire)
      // The lids of two sides overlap at a corner, so they differ slightly in level.
      k.box(0, top + (side % 2) * 0.004, 0, size, 0.014, depth + 0.02, wire)
    },
    depth / 2
  )
}

const steel = 'metal:#b3b7b8',
  post = 'metal:#9ea3a5'

/** Steel posts with thin level rods. The rail follows the ground unless a deck level is given. */
export function steelRail(
  k: Kit,
  line: Vec2[],
  { level, timber, plates = 0 }: { level?: number; timber?: boolean; plates?: number } = {}
) {
  line.slice(1).forEach((b, j) => {
    const a = line[j],
      d = length(a, b),
      n = Math.max(1, Math.round(d / 4.4)),
      posts = Math.max(1, Math.round(d / 1.46)),
      last = j === line.length - 2
    const paint = () =>
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
        for (let i = 0; i < n; i++) {
          const x = ((i + 0.5) / n - 0.5) * d
          for (let y = 0.16; y < 1; y += 0.112) k.box(x, y, 0, d / n, 0.016, 0.016, steel)
          if (timber) k.box(x, 1.12, 0, d / n + 0.01, 0.085, 0.13, 'wood:#80776a')
          else k.box(x, 1.1, 0, d / n + 0.01, 0.042, 0.05, steel)
        }
        for (let i = 0; i < posts + (last ? 1 : 0); i++) {
          const x = (i / posts - 0.5) * d
          k.box(x, 0.5, 0, 0.05, 1.18, 0.085, post)
          // White plates stand off the inner face of every third post.
          if (plates && i % 3 === 1)
            for (const y of [0.5, 0.92]) k.box(x, y, plates * 0.09, 0.06, 0.16, 0.12, 'metal:#e9eae7')
        }
      })
    if (level === undefined) terrain(k, paint)
    else rigid(k, level, paint)
  })
}

/** Even random points inside an outline. */
export function scatter(outline: Vec2[], n: number, r: (range?: number) => number) {
  const xs = outline.map(([x]) => x),
    zs = outline.map(([, z]) => z)
  const [l, b] = [Math.min(...xs), Math.min(...zs)],
    [w, d] = [Math.max(...xs) - l, Math.max(...zs) - b]
  const points: Vec2[] = []
  for (let tries = 0; points.length < n && tries < n * 20; tries++) {
    const x = l + r(w),
      z = b + r(d)
    let inside = false
    outline.forEach(([px, pz], i) => {
      const [qx, qz] = outline[(i + outline.length - 1) % outline.length]
      if (pz > z !== qz > z && x < ((qx - px) * (z - pz)) / (qz - pz) + px) inside = !inside
    })
    if (inside) points.push([x, z])
  }
  return points
}

export type Leaves = {
  height: number
  width: number
  /** Half width of a leaf at its root. */
  blade: number
  /** Leaves in each of the two fans. */
  count: number
  tints: string[]
  plume?: string
}
export const reeds: Leaves = {
  height: 1.5,
  width: 1.05,
  blade: 0.021,
  count: 9,
  tints: ['#5b7539', '#6a8243', '#77874b', '#4f6a33', '#8a8653'],
  plume: '#8d7c62',
}
export const flags: Leaves = {
  height: 0.8,
  width: 0.55,
  blade: 0.019,
  count: 7,
  tints: ['#5d8037', '#6d8d42', '#4d6f31', '#7d8b48'],
}
export const dryGrass: Leaves = {
  height: 0.72,
  width: 1.1,
  blade: 0.018,
  count: 7,
  tints: ['#a3945f', '#918752', '#7f844b', '#ad9d6c', '#6f7a42'],
}
export const strapGrass: Leaves = {
  height: 0.6,
  width: 0.85,
  blade: 0.016,
  count: 7,
  tints: ['#4f6d36', '#5d7a40', '#425f31', '#6f8050'],
}

/** One clump of upright leaves in two crossed fans. */
export function clump(
  k: Kit,
  [x, z]: Vec2,
  { height, width, blade, count, tints, plume }: Leaves,
  r: (range?: number) => number,
  level = terrainHeight(x, z)
) {
  rigid(k, level - 0.06, () =>
    k.at(x, 0, z, r(Math.PI), () => {
      for (const turn of [0, Math.PI / 2])
        k.at(0, 0, 0, turn, () => {
          for (let i = 0; i < count; i++) {
            const u = ((i + r(0.8)) / (count - 0.2) - 0.5) * width,
              v = (r() - 0.5) * width * 0.4,
              h = height * (0.62 + r(0.5)),
              tip = u * 1.3 + (r() - 0.5) * 0.3 * height,
              lean = v + (r() - 0.5) * 0.3 * height
            k.tri(
              [u - blade, 0, v],
              [u + blade, 0, v],
              [tip, h, lean],
              'matte:' + tints[Math.floor(r(tints.length))]
            )
            if (plume && i % 3 === 1)
              k.tri(
                [tip - 0.028, h * 0.84, v + (lean - v) * 0.84],
                [tip + 0.02, h * 0.87, v + (lean - v) * 0.87],
                [tip + 0.035, h * 1.1, lean],
                'matte:' + plume
              )
          }
        })
    })
  )
}

/** Bushes seen from both sides. One thicket has leaves on its right only. */
export function bushes(
  k: Kit,
  line: Vec2[],
  depth: number,
  height: number,
  look: Parameters<typeof thicket>[4] = {}
) {
  for (const run of [line, [...line].reverse()])
    thicket(k, run, depth, height, { size: 0.55, sprays: 12, rough: 0.3, ...look })
}
