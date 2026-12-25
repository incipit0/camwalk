import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { rigid, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'

// Hedges, beds, climbers and garden furniture for the grounds of Newnham
// College. Leaves are cards cut from the shared photographed twig. Every
// plant is set level at its own root, so no stem bends over a change of slope.
export type Random = ReturnType<typeof rng>
type V = [number, number, number]
type Rect = [x0: number, x1: number, y0: number, y1: number]

export const creeper = ['#8fa878', '#7f9a6c', '#9fb584', '#6f8a60', '#a3ae78'],
  evergreen = ['#6c8a62', '#5b7a55', '#7d9a6c'],
  yew = ['#7d9670', '#6b8560', '#8ca47a'],
  deepYew = ['#7d9670', '#64805c', '#8ca47a'],
  laurel = ['#a3bd84', '#8fae76', '#b4c68e']
const iron = 'enamel:#1f2424'

// One twig from its root towards the tip, with its flat side across `side`.
function twig(k: Kit, root: V, tip: V, side: V, tint: string) {
  const at = (p: V, t: number): V => [p[0] + side[0] * t, p[1] + side[1] * t, p[2] + side[2] * t]
  // The stem of the cutout meets the lower edge a third of the way along.
  const a = at(root, -0.33),
    b = at(root, 0.67),
    c = at(tip, 0.67),
    d = at(tip, -0.33)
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

// A climber on a wall in the space of a façade painter: x to the right, z
// outwards. It grows up to `reach` and stays off every opening in `holes`.
export function climber(
  k: Kit,
  seed: number,
  [x0, x1]: Vec2,
  reach: (x: number) => number,
  holes: Rect[],
  tints: string[],
  { z = 0.03, density = 17, size = 0.56, foot = 0 } = {}
) {
  const r = rng(seed)
  const steps = Math.max(4, Math.ceil((x1 - x0) * 3))
  const top = Math.max(...Array.from({ length: steps + 1 }, (_, i) => reach(x0 + ((x1 - x0) * i) / steps)))
  const open = (x: number, y: number) =>
    holes.every(([a, b, c, d]) => x < a - 0.02 || x > b + 0.02 || y < c - 0.02 || y > d + 0.02)
  const count = Math.round((x1 - x0) * (top - foot) * density)
  for (let i = 0; i < count; i++) {
    const x = x0 + r(x1 - x0),
      y = foot + r(top - foot)
    if (y > reach(x) || !open(x, y)) continue
    // Try shorter twigs where an opening or the edge of the growth is near.
    for (let n = 0; n < 4; n++) {
      const turn = (r() - 0.5) * 3.8,
        l = size * (0.75 + r(0.6)) * 0.8 ** n,
        w = l * 0.46
      const u = x + l * Math.sin(turn),
        v = y + l * Math.cos(turn)
      const points = [0, 0.5, 1].flatMap((t) =>
        [-0.33, 0.67].map(
          (s): Vec2 => [x + (u - x) * t + s * w * Math.cos(turn), y + (v - y) * t - s * w * Math.sin(turn)]
        )
      )
      if (
        points.some(
          ([p, q]) => p < x0 - 0.1 || p > x1 + 0.1 || q > reach(p) + 0.1 || q < foot - 0.15 || !open(p, q)
        )
      )
        continue
      const d = z + r(0.07)
      twig(
        k,
        [x, y, d],
        [u, v, d + 0.05 + r(0.17)],
        [w * Math.cos(turn), -w * Math.sin(turn), 0],
        pick(r, tints)
      )
      break
    }
  }
}

// A clipped hedge between two points in map metres. The solid core is
// broken by twigs on every face and along the top. Yew is fine and dense,
// and laurel has larger leaves with more space between them.
export function hedge(k: Kit, a: Vec2, b: Vec2, h: number, depth: number, tints = yew, core = 'grass:#6b8452') {
  const w = length(a, b),
    r = rng(Math.round(Math.abs(a[0]) * 31 + Math.abs(b[1]) * 7))
  const bays = Math.max(1, Math.round(w / 2.2)),
    step = w / bays
  const [size, density] = tints === yew ? [0.17, 21] : [0.27, 12]
  // Twigs over one upright face of the core, in a frame facing outwards.
  const face = (x: number, z: number, yaw: number, width: number) =>
    k.at(x, 0, z, yaw, () => {
      for (let j = 0; j < Math.round(width * h * density); j++) {
        const u = (r() - 0.5) * width,
          y = 0.05 + r(h - size * 0.8),
          t = (r() - 0.5) * 2.4,
          l = size + r(size * 0.5),
          e = size * 0.62
        twig(
          k,
          [u, y, -0.02],
          [u + l * Math.sin(t), y + l * Math.cos(t), 0.07],
          [e * Math.cos(t), -e * Math.sin(t), 0],
          pick(r, tints)
        )
      }
    })
  k.at(a[0], 0, a[1], yawOf(a, b), () => {
    for (let i = 0; i < bays; i++) {
      const x = (i + 0.5) * step
      rigid(k, k.ground(x, 0), () => {
        k.box(x, h / 2 - 0.12, 0, step + 0.02, h + 0.2, depth, core)
        face(x, depth / 2, 0, step)
        face(x, -depth / 2, Math.PI, step)
        if (!i) face(-0.01, 0, -Math.PI / 2, depth)
        if (i === bays - 1) face(w + 0.01, 0, Math.PI / 2, depth)
        for (let j = 0; j < Math.round(step * depth * density * 1.8); j++) {
          const u = x + (r() - 0.5) * step,
            v = (r() - 0.5) * depth,
            t = r(6.283),
            l = size * 0.8 + r(0.06),
            e = size * 0.6
          twig(
            k,
            [u, h - 0.04, v],
            [u + l * Math.cos(t), h + 0.03, v + l * Math.sin(t)],
            [-e * Math.sin(t), 0, e * Math.cos(t)],
            pick(r, tints)
          )
        }
      })
    }
  })
}

// A rounded bush. Short twigs overlap on a leafy core like shingles, and
// lean out a little, so the outline is leaf and not a smooth ball.
export function bush(
  k: Kit,
  r: Random,
  x: number,
  z: number,
  w: number,
  h: number,
  tints = laurel,
  core = 'grass:#6b8452'
) {
  const a = w * 0.44,
    b = h * 0.52
  rigid(k, k.ground(x, z), () => {
    k.ball(x, h * 0.42, z, a * 0.88, b * 0.9, a * 0.88, core)
    const n = Math.round(14 + 2 * Math.PI * a * (a + 2 * b) * 13)
    for (let i = 0; i < n; i++) {
      // Even cover from just above the ground to the crown.
      const s = -0.62 + (1.62 * (i + 0.5)) / n,
        c = Math.sqrt(1 - Math.min(1, s * s)),
        t = i * 2.39996 + r(0.6),
        l = 0.2 + r(0.13) + 0.05 * Math.min(2, w)
      const out: V = [c * Math.cos(t), s, c * Math.sin(t)]
      // Up the slope of the crown, turned at random and leaning outwards.
      const roll = (r() - 0.5) * 2.2,
        lean = 0.3 + r(0.35)
      const up: V = [-s * Math.cos(t), c, -s * Math.sin(t)],
        across: V = [-Math.sin(t), 0, Math.cos(t)]
      const along = up.map((v, j) => v * Math.cos(roll) + across[j] * Math.sin(roll)),
        e = up.map((v, j) => (across[j] * Math.cos(roll) - v * Math.sin(roll)) * l * 0.5)
      const p: V = [x + a * 0.86 * out[0], h * 0.42 + b * 0.88 * out[1], z + a * 0.86 * out[2]]
      const q = p.map((v, j) => v + l * (along[j] * 0.85 + out[j] * lean))
      twig(k, [p[0], Math.max(0.03, p[1]), p[2]], [q[0], Math.max(0.05, q[1]), q[2]], e as V, pick(r, tints))
    }
  })
}

// Upright yews that have grown into one mass, each given by its root, height
// and radius. Every crown has several leading shoots, so the top is uneven.
// Twigs climb the surface and none is drawn inside a neighbour.
export function yewClump(k: Kit, crowns: [x: number, z: number, h: number, w: number][]) {
  // Radius at a share of the height, broad below and drawn in at the head.
  const spread = (t: number) =>
    t < 0.1 ? 0.84 + 1.6 * t : t < 0.45 ? 1 : Math.sqrt(Math.max(0, 1 - ((t - 0.45) / 0.57) ** 1.7))
  const swell = (a: number, x: number) => 1 + 0.1 * Math.sin(3 * a + x) + 0.06 * Math.sin(5 * a - 2 * x)
  for (const [x, z, h, w] of crowns) {
    const r = rng(Math.round(Math.abs(x * 13 + z * 5)))
    rigid(k, k.ground(x, z), () => {
      const steps = [0, 0.1, 0.45, 0.62, 0.76, 0.87, 0.95]
      for (let i = 1; i < steps.length; i++) {
        const a = steps[i - 1],
          b = steps[i]
        k.cyl(
          x,
          h * ((a + b) / 2),
          z,
          w * 0.8 * spread(b),
          w * 0.8 * spread(a),
          h * (b - a) + 0.02,
          '#33452c',
          10
        )
      }
      const count = Math.round(2 * Math.PI * w * h * 9)
      for (let i = 0; i < count; i++) {
        const v = (i + r()) / count,
          t = i * 2.39996 + r(0.5)
        const d = w * spread(v) * swell(t, x) * (0.9 + r(0.12)),
          c = Math.cos(t),
          s = Math.sin(t)
        const p: V = [x + d * c, Math.max(0.05, h * v * 0.97), z + d * s]
        if (
          crowns.some(
            ([a, b, e, f]) =>
              a !== x && p[1] < e * 0.9 && Math.hypot(p[0] - a, p[2] - b) < f * 0.8 * spread(p[1] / e)
          )
        )
          continue
        // Shoots stand up and lean in with the crown.
        const l = 0.58 + r(0.4),
          lean = v > 0.6 ? -0.42 * v : 0.03 + r(0.12),
          roll = (r() - 0.5) * 0.7
        twig(
          k,
          p,
          [p[0] + l * (c * lean - s * roll), p[1] + l, p[2] + l * (s * lean + c * roll)],
          [-0.44 * s, 0.05 * roll, 0.44 * c],
          pick(r, deepYew)
        )
      }
      // Leading shoots at the head.
      for (let i = 0; i < 18; i++) {
        const t = i * 2.39996,
          d = w * 0.42 * Math.sqrt(i / 18),
          y = h * (0.95 - 0.13 * (d / w))
        twig(
          k,
          [x + d * Math.cos(t), y, z + d * Math.sin(t)],
          [x + d * 1.1 * Math.cos(t), y + 0.5 + r(0.55), z + d * 1.1 * Math.sin(t)],
          [-0.34 * Math.sin(t), 0, 0.34 * Math.cos(t)],
          pick(r, deepYew)
        )
      }
    })
  }
}

// Upright stems from one crown. Lavender, catmint and grasses differ only
// in height, spread and the colour of the upper part.
export function tuft(
  k: Kit,
  r: Random,
  x: number,
  z: number,
  h: number,
  spread: number,
  leaf: string,
  flower?: string,
  stems = 16
) {
  rigid(k, k.ground(x, z), () => {
    if (spread > 0.3) k.ball(x, 0.03, z, spread * 0.62, h * 0.24, spread * 0.62, 'grass:#6c7a55')
    for (let i = 0; i < stems; i++) {
      const t = i * 2.39996 + r(0.5),
        q = spread * Math.sqrt((i + 0.5) / stems),
        l = h * (0.72 + r(0.36))
      const c = Math.cos(t),
        s = Math.sin(t)
      const root: V = [x + q * 0.4 * c, 0, z + q * 0.4 * s],
        tip: V = [x + q * 1.1 * c, l, z + q * 1.1 * s]
      const e = 0.018 + h * 0.014
      k.tri([root[0] - s * e, 0, root[2] + c * e], [root[0] + s * e, 0, root[2] - c * e], tip, leaf)
      if (!flower) continue
      const m: V = [root[0] + (tip[0] - root[0]) * 0.6, l * 0.6, root[2] + (tip[2] - root[2]) * 0.6],
        g = 0.016 + h * 0.009
      k.tri(
        [m[0] - s * g, m[1], m[2] + c * g],
        [m[0] + s * g, m[1], m[2] - c * g],
        [tip[0], l * 1.05, tip[2]],
        flower
      )
      k.tri(
        [m[0] - c * g, m[1], m[2] - s * g],
        [m[0] + c * g, m[1], m[2] + s * g],
        [tip[0], l * 1.05, tip[2]],
        flower
      )
    }
  })
}
const lavender = (k: Kit, r: Random, x: number, z: number, h = 0.52) =>
  tuft(k, r, x, z, h, 0.36, '#74826a', r() > 0.35 ? '#7f74ab' : '#978fbb', 22)

export type Planting = 'court' | 'border' | 'rose' | 'lavender' | 'shade'
// Plant a convex bed on a loose grid. The mix follows the photographs only
// in height and colour, not species by species.
export function plant(k: Kit, ring: Vec2[], mix: Planting, seed: number, pitch = 0.78) {
  const r = rng(seed)
  const inside = (x: number, z: number) => {
    let sign = 0
    return ring.every(([a, b], i) => {
      const [c, d] = ring[(i + 1) % ring.length]
      const side = ((c - a) * (z - b) - (d - b) * (x - a)) / Math.hypot(c - a, d - b)
      if (Math.abs(side) < 0.24) return false
      if (!sign) sign = Math.sign(side)
      return Math.sign(side) === sign
    })
  }
  const xs = ring.map((p) => p[0]),
    zs = ring.map((p) => p[1])
  for (let x = Math.min(...xs) + 0.3; x < Math.max(...xs); x += pitch)
    for (let z = Math.min(...zs) + 0.3; z < Math.max(...zs); z += pitch) {
      const u = x + (r() - 0.5) * pitch * 0.6,
        v = z + (r() - 0.5) * pitch * 0.6,
        n = r()
      if (!inside(u, v)) continue
      if (mix === 'lavender') lavender(k, r, u, v, 0.55)
      else if (mix === 'court') {
        // Low grey mounds with bare soil between them.
        if (n < 0.4) lavender(k, r, u, v, 0.46)
        else if (n < 0.58) tuft(k, r, u, v, 0.5, 0.2, '#5f7a45', undefined, 12)
        else if (n < 0.68) bush(k, r, u, v, 0.75, 0.6, evergreen)
      } else if (mix === 'shade') {
        if (n < 0.45) bush(k, r, u, v, 0.8, 0.55 + r(0.3), n < 0.2 ? evergreen : laurel)
        else if (n < 0.8) tuft(k, r, u, v, 0.55, 0.28, '#54713f', undefined, 14)
      } else {
        const tall = mix === 'rose' ? 0.8 : 0.95
        if (n < 0.34) bush(k, r, u, v, 0.8, tall * (0.75 + r(0.3)), laurel)
        else if (n < 0.56) lavender(k, r, u, v)
        else if (n < 0.76)
          tuft(k, r, u, v, tall, 0.26, '#5d7a42', ['#d9d4c6', '#b88fc0', '#d99a4e'][Math.floor(r(3))], 14)
        else if (n < 0.88) tuft(k, r, u, v, 0.45, 0.24, '#6b8a4c', '#d7b45a', 14)
      }
    }
}

// Long backless seat with pale slats on a black frame, as in Dennis
// Gilbert's photographs of the Garrod court. Its length runs along local X.
export function slatBench(k: Kit, x: number, z: number, yaw: number, w = 2.6) {
  k.at(x, 0, z, yaw, () =>
    rigid(k, k.ground(0, 0), () => {
      for (let i = 0; i < 6; i++)
        k.box(0, 0.44, (i - 2.5) * 0.112, w, 0.04, 0.094, i % 2 ? '#b39a7c' : '#a98f72')
      for (const s of [-1, 1]) {
        for (const t of [-1, 1]) k.box(s * (w / 2 - 0.08), 0.18, t * 0.29, 0.045, 0.5, 0.045, iron)
        k.box(s * (w / 2 - 0.08), 0.4, 0, 0.045, 0.045, 0.6, iron)
        k.box(0, 0.4, s * 0.29, w - 0.12, 0.045, 0.045, iron)
      }
      k.box(0, 0.18, 0.29, 0.045, 0.5, 0.045, iron)
      k.box(0, 0.18, -0.29, 0.045, 0.5, 0.045, iron)
    })
  )
}

// A square metal table and four chairs on the café terrace.
export function tableSet(k: Kit, x: number, z: number, yaw: number) {
  const dark = '#54585c'
  k.at(x, 0, z, yaw, () =>
    rigid(k, k.ground(0, 0), () => {
      k.box(0, 0.73, 0, 0.8, 0.03, 0.8, dark)
      for (const s of [-1, 1])
        for (const t of [-1, 1]) k.box(s * 0.35, 0.34, t * 0.35, 0.035, 0.78, 0.035, dark)
      for (let i = 0; i < 4; i++)
        k.at(0, 0, 0, (i * Math.PI) / 2 + 0.12 * Math.sin(x * 3 + i * 2), () => {
          const d = 0.72 + 0.09 * Math.sin(z * 5 + i)
          k.box(0, 0.44, d, 0.42, 0.03, 0.42, dark)
          k.box(0, 0.74, d + 0.2, 0.42, 0.24, 0.025, dark)
          for (const s of [-1, 1]) {
            k.box(s * 0.19, 0.2, d - 0.18, 0.028, 0.5, 0.028, dark)
            k.box(s * 0.19, 0.4, d + 0.2, 0.028, 0.9, 0.028, dark)
          }
        })
    })
  )
}

/** Low path light. Black tube with a lit collar near the top. */
export function pathLight(k: Kit, x: number, z: number) {
  rigid(k, k.ground(x, z), () => {
    k.cyl(x, 0.4, z, 0.055, 0.055, 1, '#222526', 10)
    k.cyl(x, 0.84, z, 0.052, 0.052, 0.07, '#e8e2cf', 10)
    k.cyl(x, 0.93, z, 0.057, 0.057, 0.09, '#222526', 10)
  })
}

// Sheffield stands across the line from a to b, some with a bicycle.
export function stands(
  k: Kit,
  a: Vec2,
  b: Vec2,
  count: number,
  bikes: [index: number, paint: (k: Kit) => void][]
) {
  k.at(a[0], 0, a[1], yawOf(a, b), () => {
    for (let i = 0; i < count; i++) {
      const x = (length(a, b) * (i + 0.5)) / count
      rigid(k, k.ground(x, 0), () => {
        for (const s of [-1, 1]) {
          k.rod(x, -0.1, s * 0.36, x, 0.72, s * 0.36, 0.025, '#9da2a3', 8)
          k.rod(x, 0.72, s * 0.36, x, 0.79, s * 0.29, 0.025, '#9da2a3', 8)
        }
        k.rod(x, 0.79, -0.29, x, 0.79, 0.29, 0.025, '#9da2a3', 8)
        for (const [n, paint] of bikes)
          if (n === i) k.at(x + 0.13, 0, 0.03, i % 2 ? 0.05 : Math.PI - 0.06, () => paint(k))
      })
    }
  })
}

// Plain estate railing of flat rails and square bars. Rails are at the foot
// and the top unless their heights are given.
export function rail(k: Kit, a: Vec2, b: Vec2, h: number, posts = true, rails = [0.16, h - 0.1]) {
  const w = length(a, b),
    bays = Math.max(1, Math.round(w / 2.3)),
    step = w / bays
  k.at(a[0], 0, a[1], yawOf(a, b), () => {
    for (let i = 0; i < bays; i++) {
      const x = (i + 0.5) * step
      for (const y of rails) k.box(x, y, 0, step, 0.045, 0.02, iron)
      const n = Math.round(step / 0.125)
      for (let j = 0; j < n; j++)
        k.box((i + (j + 0.5) / n) * step, h / 2 + 0.02, 0, 0.016, h - 0.1, 0.016, iron)
    }
    if (posts) for (let i = 0; i <= bays; i++) k.box(i * step, h / 2 - 0.04, 0, 0.06, h + 0.12, 0.06, iron)
  })
}

// Free-standing garden wall in map metres, broken into short level bays so
// that its courses follow the ground.
export function gardenWall(k: Kit, a: Vec2, b: Vec2, h: number, depth: number, brick: string, coping: string) {
  const w = length(a, b),
    bays = Math.max(1, Math.round(w / 3)),
    step = w / bays
  k.at(a[0], 0, a[1], yawOf(a, b), () => {
    for (let i = 0; i < bays; i++) {
      const x = (i + 0.5) * step
      k.box(x, h / 2 - 0.12, 0, step, h + 0.24, depth, brick)
      k.box(x, h + 0.03, 0, step, 0.075, depth + 0.07, coping, 0, 0, 0)
      k.box(x, h - 0.09, 0, step, 0.06, depth + 0.03, coping)
    }
  })
}
