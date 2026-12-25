import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { rigid, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'

// Trees, clipped yew and low planting for the courts of the Sidgwick Site.
// Leaves are cards cut from the shared photographed twig. Every plant stands
// level at its own root, so no stem bends over a change of slope.
type V = [number, number, number]
type Random = ReturnType<typeof rng>

// One twig from its root to its tip, `half` metres to either side.
function twig(k: Kit, root: V, tip: V, half: V, tint: string) {
  // The stem of the cutout meets the lower edge a third of the way along.
  const at = (p: V, t: number): V => [p[0] + half[0] * t, p[1] + half[1] * t, p[2] + half[2] * t]
  const a = at(root, -0.66),
    b = at(root, 1.34),
    c = at(tip, 1.34),
    d = at(tip, -0.66)
  k.tri(a, b, c, tint, [
    [0, 0],
    [1, 0],
    [1, 1],
  ])
  k.tri(a, c, d, tint, [
    [0, 0],
    [1, 1],
    [0, 1],
  ])
}
const pick = (r: Random, tints: string[]) => 'xuLeaves:' + tints[Math.floor(r(tints.length))]

export type Species = {
  /** Height of the tree and clear stem under the crown, in metres. */
  height: number
  clear: number
  radius: number
  /** Share of the radius reached at a height from 0 to 1 in the crown. */
  profile: (t: number) => number
  leaves: number
  size: number
  tints: string[]
  bark: string
  girth: number
  /** Dark centre for an evergreen that nobody can see through. */
  core?: string
}

const round = (t: number) => Math.sqrt(Math.max(0, 1 - (2 * t - 0.92) ** 2 / 1.17))
/** Young ginkgo: an upright leader with short ascending branches. */
export const ginkgo: Species = {
  height: 8.6,
  clear: 2,
  radius: 1.75,
  profile: (t) => Math.min(1, 0.45 + t * 2.4) * (1 - t * 0.86),
  leaves: 420,
  size: 0.52,
  tints: ['#eef2a0', '#dfe892', '#f8f6b4', '#cfdd86'],
  bark: 'matte:#8b8272',
  girth: 0.1,
}
/** Round-headed grey-green trees in the entrance court. */
export const court: Species = {
  height: 5.9,
  clear: 2.05,
  radius: 1.95,
  profile: round,
  leaves: 520,
  size: 0.5,
  tints: ['#c3d6b4', '#d2dfc2', '#adc6a0', '#dde2bd'],
  bark: 'matte:#7a7264',
  girth: 0.075,
}
/** Narrow street trees standing in the West Road hedge. */
export const upright: Species = {
  height: 9.4,
  clear: 2.5,
  radius: 1.45,
  profile: (t) => Math.min(1, 0.5 + t * 1.9) * Math.sqrt(1 - t * 0.93),
  leaves: 480,
  size: 0.54,
  tints: ['#cfe093', '#bcd284', '#dfe8a4', '#a9c274'],
  bark: 'matte:#6d6659',
  girth: 0.12,
}
/** The protected holm oak: a broad dark dome with little clear stem. */
export const holmOak: Species = {
  height: 9.8,
  clear: 2.45,
  radius: 5.3,
  profile: (t) => Math.min(1, 0.76 + t * 1.5) * Math.sqrt(Math.max(0, 1 - t ** 2.1)),
  leaves: 1700,
  size: 0.86,
  tints: ['#8fa984', '#7f9b76', '#a3b892', '#728d69'],
  bark: 'matte:#4c463e',
  girth: 0.34,
  core: 'grass:#43573a',
}
/** Retained pines in the garden court. */
export const pine: Species = {
  height: 13.5,
  clear: 3.6,
  radius: 2.9,
  profile: (t) => (1 - t * 0.8) * (0.74 + 0.26 * Math.cos(t * 31)) * Math.min(1, 0.6 + t * 4),
  leaves: 800,
  size: 0.76,
  tints: ['#9ab88e', '#86a67c', '#abc499', '#78976f'],
  bark: 'matte:#7c5c45',
  girth: 0.2,
}
/** A first-year tree with a thin head. */
export const sapling: Species = {
  ...court,
  height: 4.4,
  clear: 1.9,
  radius: 0.85,
  leaves: 110,
  size: 0.4,
  girth: 0.03,
}

export function tree(k: Kit, x: number, z: number, kind: Species, scale = 1, staked = false) {
  const r = rng(Math.round(Math.abs(x * 97 + z * 53)))
  const h = kind.height * scale,
    foot = kind.clear * Math.min(1, scale),
    crown = h - foot,
    radius = kind.radius * scale
  const lean = r(0.24) - 0.12
  rigid(k, k.ground(x, z), () => {
    // The stem tapers in three lengths and leaves the vertical a little.
    const stem = (t: number): V => [x + lean * t * t, h * t - 0.1, z + lean * 0.7 * t * t]
    const stops = [0, 0.3, 0.62, 0.93],
      thick = (t: number) => kind.girth * scale * (1.12 - t)
    for (let i = 1; i < stops.length; i++)
      k.rod(...stem(stops[i - 1]), ...stem(stops[i]), thick(stops[i - 1]), kind.bark, i === 1 ? 9 : 6)
    k.cyl(x, 0.02, z, kind.girth * scale * 1.1, kind.girth * scale * 1.6, 0.24, kind.bark, 9)
    if (kind.core) {
      k.ball(x, foot + crown * 0.4, z, radius * 0.74, crown * 0.42, radius * 0.74, kind.core)
      k.ball(x + 0.5, foot + crown * 0.62, z - 0.4, radius * 0.55, crown * 0.3, radius * 0.55, kind.core)
    }
    // Branches climb towards the crown from alternate sides of the stem.
    const limbs = Math.round(9 + kind.leaves / 60)
    for (let i = 0; i < limbs; i++) {
      const t = (i + 0.4) / limbs,
        a = i * 2.39996 + r(0.5),
        out = radius * kind.profile(t) * 0.76
      const y = foot + crown * t,
        rise = Math.min(out * 0.62, y - foot * 0.8)
      const p = stem(Math.min(0.9, (y - rise + 0.1) / h))
      k.rod(...p, x + out * Math.cos(a), y, z + out * Math.sin(a), 0.1 * thick(t) + 0.012, kind.bark, 5)
    }
    for (let i = 0; i < kind.leaves; i++) {
      // Even cover by height, drawn towards the outside of the crown.
      const t = (i + r()) / kind.leaves,
        a = i * 2.39996 + r(0.9)
      const q = radius * kind.profile(t) * (0.55 + 0.45 * Math.sqrt(r()))
      const l = kind.size * (0.7 + r(0.6)) * (0.8 + 0.2 * scale),
        turn = a + (r() - 0.5) * 1.7,
        tilt = 0.75 * t - 0.25 + (r() - 0.5) * 1.3
      const c = Math.cos(turn),
        s = Math.sin(turn),
        roll = (r() - 0.5) * 2.2
      const root: V = [
        x + q * Math.cos(a) - c * l * 0.45,
        foot + crown * t - Math.sin(tilt) * l * 0.3,
        z + q * Math.sin(a) - s * l * 0.45,
      ]
      const tip: V = [
        root[0] + l * Math.cos(tilt) * c,
        root[1] + l * Math.sin(tilt),
        root[2] + l * Math.cos(tilt) * s,
      ]
      const w = l * 0.33
      const half: V = [-s * Math.cos(roll) * w, Math.sin(roll) * w, c * Math.cos(roll) * w]
      twig(k, root, tip, half, pick(r, kind.tints))
    }
    if (!staked) return
    for (let i = 0; i < 4; i++) {
      const a = 0.68 + (i * Math.PI) / 2
      k.rod(
        x + 0.3 * Math.cos(a),
        -0.1,
        z + 0.3 * Math.sin(a),
        x + 0.25 * Math.cos(a),
        1.75,
        z + 0.25 * Math.sin(a),
        0.026,
        'matte:#a98f6d',
        6
      )
    }
  })
}

const yew = ['#a5bd8c', '#93ad7e', '#b5c895', '#c0bd80']
// Clipped yew with a level top between two points in map metres. Twigs break
// the edges of a solid core. It steps with the pavement every two metres.
export function yewHedge(k: Kit, a: Vec2, b: Vec2, h: number, depth: number) {
  const w = length(a, b),
    r = rng(Math.round(Math.abs(a[0] * 31 + b[1] * 7))),
    bays = Math.max(1, Math.round(w / 2.1)),
    step = w / bays
  k.at(a[0], 0, a[1], yawOf(a, b), () => {
    for (let i = 0; i < bays; i++) {
      const x = (i + 0.5) * step
      rigid(k, k.ground(x, 0), () => {
        k.box(x, h / 2 - 0.12, 0, step + 0.02, h + 0.16, depth - 0.08, 'grass:#94ab78')
        // The street is on the left from a to b. The other side is only seen
        // from the narrow walk behind the hedge.
        const sides: [number, number][] = [
          [-1, Math.round(step * h * 46)],
          [1, Math.round(step * h * 16)],
        ]
        for (const [s, n] of sides)
          for (let j = 0; j < n; j++) {
            const u = x + (r() - 0.5) * step,
              y = 0.02 + r(h - 0.16),
              t = (r() - 0.5) * 2.6,
              l = 0.15 + r(0.1)
            twig(
              k,
              [u, y, s * (depth / 2 - 0.05)],
              [u + l * Math.sin(t), y + l * Math.cos(t), s * (depth / 2 + 0.05)],
              [s * 0.055 * Math.cos(t), -s * 0.055 * Math.sin(t), 0],
              pick(r, yew)
            )
          }
        for (let j = 0; j < Math.round(step * depth * 30); j++) {
          const u = x + (r() - 0.5) * step,
            v = (r() - 0.5) * (depth - 0.1),
            t = r(6.283),
            l = 0.16 + r(0.1)
          twig(
            k,
            [u, h - 0.05, v],
            [u + l * Math.cos(t), h + 0.03 + r(0.05), v + l * Math.sin(t)],
            [-0.055 * Math.sin(t), 0, 0.055 * Math.cos(t)],
            pick(r, yew)
          )
        }
      })
    }
  })
}

const mixed = [
  ['#c6dc9c', '#d3e4a8', '#b1cb8b'],
  ['#9bb88a', '#a9c295', '#89a879'],
  ['#e6e696', '#d8dc8c', '#f0eeb0'],
]
/** A low bush. Twigs overlap on a leafy core and break its outline. */
export function shrub(k: Kit, x: number, z: number, w: number, h: number, seed = 0) {
  const r = rng(Math.round(Math.abs(x * 61 + z * 37)) + seed),
    tints = mixed[Math.floor(r(mixed.length))],
    a = w * 0.5,
    b = h * 0.62,
    squash = 0.8 + r(0.35)
  rigid(k, k.ground(x, z), () => {
    k.ball(x, h * 0.26, z, a * 0.86, b * 0.88, a * 0.86 * squash, 'grass:#6d8354')
    const n = Math.round(20 + 105 * a * (a + b))
    for (let i = 0; i < n; i++) {
      // Even cover from the ground to the crown, leaning outwards and up.
      const s = -0.34 + (1.34 * (i + 0.5)) / n,
        c = Math.sqrt(1 - Math.min(1, s * s)),
        t = i * 2.39996 + r(0.7),
        l = 0.17 + r(0.15),
        roll = (r() - 0.5) * 2.4
      const u = c * Math.cos(t),
        v = c * Math.sin(t) * squash
      const root: V = [x + a * 0.82 * u, Math.max(0.02, h * 0.26 + b * 0.84 * s), z + a * 0.82 * v]
      const tip: V = [
        root[0] + l * (0.5 * u - Math.sin(t) * Math.sin(roll)),
        root[1] + l * (0.35 + 0.5 * c * Math.cos(roll)),
        root[2] + l * (0.5 * v + Math.cos(t) * Math.sin(roll)),
      ]
      twig(k, root, tip, [-Math.sin(t) * 0.07, 0.02, Math.cos(t) * 0.07], pick(r, tints))
    }
  })
}

/** Bushes on a loose grid inside a convex bed, clear of its edges. */
export function bed(k: Kit, ring: Vec2[], pitch: number, tall: number) {
  const r = rng(Math.round(Math.abs(ring[0][0] * 17 + ring[0][1] * 5)))
  const inside = (x: number, z: number) => {
    let sign = 0
    return ring.every(([a, b], i) => {
      const [c, d] = ring[(i + 1) % ring.length]
      const side = ((c - a) * (z - b) - (d - b) * (x - a)) / Math.hypot(c - a, d - b)
      if (!sign) sign = Math.sign(side)
      return Math.abs(side) > 0.42 && Math.sign(side) === sign
    })
  }
  const xs = ring.map((p) => p[0]),
    zs = ring.map((p) => p[1])
  for (let x = Math.min(...xs) + pitch / 3; x < Math.max(...xs); x += pitch)
    for (let z = Math.min(...zs) + pitch / 3; z < Math.max(...zs); z += pitch) {
      const u = x + (r() - 0.5) * pitch * 0.5,
        v = z + (r() - 0.5) * pitch * 0.5,
        n = r()
      if (inside(u, v) && n > 0.12) shrub(k, u, v, 0.75 + r(0.3), tall * (0.65 + n * 0.45))
    }
}
