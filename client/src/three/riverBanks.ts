import { terrainHeight } from '@camwalk/shared'
import { rng } from '../art/pixel'
import type { Vec2 } from '../geo'
import { absolute, type Kit } from './kit'
import { length, yawOf } from './streetPlan'

// West bank, upstream order so local +Z always points into the land.
// The quay follows Mill Pond r1943297. The other reaches follow the
// Cam w148187173, with breaks for both bridges and the ironwork.
const quay: Vec2[] = [
  [-145.56, 241.7],
  [-142.84, 244.97],
  [-143.01, 249.09],
  [-143.66, 250.64],
  [-146.79, 254.4],
  [-151.37, 259.97],
  [-163.89, 277.38],
]
const gate: Vec2[] = [
  [-153.72, 231.6],
  [-152.09, 233.81],
]
const garden: Vec2[] = [
  [-172.34, 204.19],
  [-167.29, 211.88],
  [-161.2, 220.48],
  [-157.19, 226.48],
  [-154.05, 231.15],
]
const lawn: Vec2[] = [
  [-190.855, 167],
  [-189.084, 170.482],
  [-182, 184.41],
  [-176.44, 197.94],
  [-174.51, 200.86],
]
const banks = { quay, gate, garden, lawn }
// Willows n4639199591, t1848, t1842, t1824 and t1827 in Trees.
// Retain more moss beneath their crowns. Moving shade comes from Trees.
const willows: Vec2[] = [
  [-154.86, 260.84],
  [-167, 278],
  [-158, 230],
  [-181, 192],
  [-194, 169],
]
type Point = [number, number, number]
type Random = ReturnType<typeof rng>
type Level = (x: number, z: number) => number

function blades(k: Kit, random: Random, level: Level, x: number, y: number, z: number, h: number) {
  y += level(x, z)
  for (let j = -1; j <= 1; j++) {
    const tilt = j * h * (0.28 + random(0.42))
    const side = random(0.11) - 0.055
    k.tri(
      [x - 0.04, y, z + side],
      [x + 0.04, y, z - side],
      [x + tilt, y + (j === 0 ? h : h * (0.56 + random(0.35))), j ? z + random(0.2) - 0.1 : z],
      j === 0 ? '#719242' : j < 0 ? '#3e672d' : '#587430'
    )
  }
}

// The narrow planted verge opens out into w222746537 at the timber
// bridge. Keep the narcissi in uneven drifts, with cream flowers mixed
// through the taller clumps by the abutment (see /queens/bridge.jpg).
function narcissi(k: Kit, random: Random, level: Level, width: number, byBridge: boolean) {
  const count = Math.round(width * (byBridge ? 2.1 : 1.55))
  for (let i = 0; i < count; i++) {
    const centre = ((i + 0.26 + random(0.48)) * width) / count
    const height = 0.19 + random(0.18) + (byBridge ? 0.06 : 0)
    const colour = random() < (byBridge ? 0.37 : 0.11) ? '#fff8d5' : i % 3 ? '#ffe65c' : '#ffd229'
    for (let j = 0; j < 6; j++) {
      const x = Math.min(width - 0.06, Math.max(0.06, centre + random(0.58) - 0.29))
      const z = 0.31 + random(0.39 + (byBridge ? 0.25 * (1 - x / width) : 0))
      const h = height * (0.74 + random(0.43))
      blades(k, random, level, x, 0.142, z, h)
      const y = level(x, z) + 0.142 + h
      const radius = 0.056 + random(0.031)
      const turn = random(1.7) - 0.64
      const sin = Math.sin(turn),
        cos = Math.cos(turn)
      const cup = (u: number, v: number, depth: number): Point => [
        x + u * cos - depth * sin,
        y + v,
        z + u * sin + v * 0.28 + depth * cos,
      ]
      const petal = (angle: number, depth: number): Point => {
        return cup(Math.cos(angle) * radius, Math.sin(angle) * radius, depth)
      }
      for (let p = 0; p < 6; p++) {
        const a = (p * Math.PI) / 3 + turn
        k.tri([x, y, z], petal(a, -0.012), petal(a + 0.94, -0.029), colour)
      }
      k.tri(cup(-0.028, 0.022, -0.03), cup(0.028, 0.022, -0.03), cup(0, -0.03, -0.046), '#e88c21')
    }
  }
}

// Low stone posts just inside the flowerbed. Keep the chains clear of
// w148215624, the footway approaching the western end of the bridge.
function gardenCorner(k: Kit, random: Random, level: Level) {
  for (let n = 0; n < 48; n++) {
    blades(k, random, level, 1.1 + random(5.8), -0.052, 1.08 + random(1.65), 0.32 + random(0.26))
  }
  k.at(0.132, 0, 0.54, -0.172, () => {
    const gap = 1.76
    const post = (z: number) => level(0.132 + Math.sin(-0.172) * z, 0.54 + Math.cos(-0.172) * z)
    for (let i = 0; i < 3; i++) {
      const z = i * gap
      const y = post(z)
      k.box(0, y + 0.353, z, 0.153, 0.85, 0.153, 'stone:#e1dbca')
      k.box(0, y + 0.788, z, 0.185, 0.068, 0.185, 'stone:#f4efdf')
      k.box(0, y + 0.867, z, 0.113, 0.108, 0.113, 'stone:#eae6d6', 0, Math.PI / 4)
      if (i === 2) break
      const rise = post(z + gap) - y
      const chain = (t: number) => y + rise * t + 0.685 - 0.79 * t * (1 - t)
      for (let j = 0; j < 5; j++) {
        const a = chain(j / 5),
          b = chain((j + 1) / 5)
        const span = gap / 5
        k.box(
          0,
          (a + b) / 2,
          z + (j + 0.5) * span,
          0.027,
          0.027,
          Math.hypot(span, a - b),
          'metal:#554c38',
          Math.atan2(a - b, span)
        )
      }
    }
  })
}

function edge(k: Kit, kind: keyof typeof banks, random: Random) {
  const points = banks[kind]
  const flowers = kind === 'garden'
  const height = flowers ? 0.177 : kind === 'lawn' ? 0.132 : 0.102
  let stain = 0.04
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i],
      b = points[i + 1]
    const width = length(a, b),
      yaw = yawOf(a, b)
    // Mitre the coping and soil so the two strips share the same edge
    // at each mapped bend, even at the tight turn south of Silver Street.
    const start = i ? Math.tan((yawOf(points[i - 1], a) - yaw) / 2) : 0
    const end = i + 2 < points.length ? Math.tan((yawOf(b, points[i + 2]) - yaw) / 2) : 0
    // Let the last stones settle into the turf under willow t1827.
    const fall = kind === 'lawn' && i === 0 ? 0.187 : 0
    const c = Math.cos(yaw),
      s = Math.sin(yaw)
    const level: Level = (x, z) => terrainHeight(a[0] + c * x + s * z, a[1] - s * x + c * z)
    const plan = (x: number, z: number) => x + z * (start + ((end - start) * x) / width)
    function point(x: number, y: number, z: number): Point {
      const u = plan(x, z)
      return [u, level(u, z) + y - fall * (1 - x / width), z]
    }
    // The coping climbs with the bank, while the footing and water
    // stain stay tied to the river on both sides of each mitred joint.
    const water = (x: number, y: number): Point => [plan(x, -0.046), y, -0.046]
    k.at(a[0], 0, a[1], yaw, () => {
      function quad(p: Point, q: Point, r: Point, s: Point, tint: string) {
        k.tri(p, q, r, tint)
        k.tri(p, r, s, tint)
      }
      const count = Math.round(width / (flowers ? 0.77 : 1.12))
      const depth = flowers ? 0.81 : 0.22
      const near = flowers && i === 0 ? 1.08 : depth
      const rear = flowers ? 0.151 : height
      const back = (x: number) => near + (depth - near) * (x / width)
      let previous = 0
      for (let j = 1; j <= count; j++) {
        const x = j === count ? width : (width * (j - 0.18 + random(0.36))) / count
        const wet = height * (0.2 + random(0.27))
        function strip(y: number, z: number, top: number, back: number, tint: string) {
          quad(point(previous, y, z), point(x, y, z), point(x, top, back), point(previous, top, back), tint)
        }
        const t = (previous + x) / (2 * width)
        const centre: Vec2 = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
        const underWillow = willows.some((tree) => length(tree, centre) < 5.6)
        const moss = random() < (underWillow ? 0.77 : 0.22)
        // Split the stone face at an irregular water stain, keeping the
        // edge opaque for the reflection pass.
        const left = point(previous, height - 0.049, -0.046)
        const right = point(x, height - 0.049, -0.046)
        const low = water(previous, Math.min(stain, left[1] - 0.012))
        const high = water(x, Math.min(wet, right[1] - 0.012))
        quad(water(previous, -0.16), water(x, -0.16), high, low, moss ? '#45502a' : '#504130')
        // The west face is almost always in shade. Leave headroom for
        // the rubble scan's own dark mortar beneath the pale coping.
        quad(low, high, right, left, moss ? 'rubble:#b2ac89' : 'rubble:#cebea0')
        strip(height - 0.049, -0.046, height - 0.019, -0.063, moss ? '#948866' : '#b29f82')
        strip(height - 0.019, -0.063, height, -0.04, moss ? '#938c6b' : '#c7bea3')
        strip(height, -0.04, height, 0.22, moss ? '#78775b' : j % 3 ? '#a49983' : '#b9ac92')
        // Follow the slope piece by piece. A single face across the long
        // quay would bridge the fall from Silver Street into Mill Pond.
        const p = back(previous),
          q = back(x)
        if (flowers)
          quad(
            point(previous, height, 0.22),
            point(x, height, 0.22),
            point(x, rear, q),
            point(previous, rear, p),
            i === 0 ? '#504727' : '#486329'
          )
        quad(
          point(previous, rear, p),
          point(x, rear, q),
          point(x, -0.14, q + 0.14),
          point(previous, -0.14, p + 0.14),
          '#65583e'
        )
        previous = x
        stain = wet
      }
      if (flowers) {
        // Low foliage in w222746536 beneath the willow by Silver Street.
        if (i === points.length - 2) {
          for (let n = 0; n < 21; n++) {
            blades(k, random, level, random(width - 0.22), 0.142, 0.34 + random(0.31), 0.15 + random(0.21))
          }
        } else narcissi(k, random, level, width, i === 0)
        if (i === 0) gardenCorner(k, random, level)
      }
      function close(x: number, d: number) {
        const foot = water(x, -0.16)
        const lip = point(x, height, -0.04)
        const back = point(x, rear, d)
        quad(point(x, height - 0.049, -0.046), point(x, height - 0.019, -0.063), lip, foot, '#8b7157')
        k.tri(foot, lip, point(x, height, 0.22), '#8b7157')
        if (flowers) k.tri(foot, point(x, height, 0.22), back, '#65583e')
        k.tri(foot, back, point(x, -0.14, d + 0.14), '#65583e')
      }
      if (i === 0) close(0, near)
      if (i === points.length - 2) close(width, depth)
      // The Backs lawn r1999158 ends before the paved bridge approach.
      if (kind === 'lawn' && i < points.length - 2) {
        for (let j = 0; j < width / 2.1; j++) {
          const x = random(width - 0.43)
          for (let n = 0; n < 5; n++)
            blades(k, random, level, x + random(0.43), -0.052, 0.35 + random(0.27), 0.21 + random(0.24))
        }
      }
    })
  }
}

export function riverBanks(k: Kit) {
  absolute(k, () => {
    edge(k, 'quay', rng(1943297))
    edge(k, 'gate', rng(222625220))
    edge(k, 'garden', rng(222746537))
    edge(k, 'lawn', rng(148187173))
  })
}
