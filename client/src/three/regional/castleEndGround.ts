import { ShapeUtils, Vector2 } from 'three'
import type { Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { rng } from '../../art/pixel'
import { terrain, type Kit } from '../kit'
import { length, nearest, roadWidth, yawOf } from '../streetPlan'
import { localFootway } from './roadSection'
import { broadTree, greenTrees, peterTrees } from './castleEndTrees'

// Ground, walls and planting between the buildings of Castle End and the
// Magdalene village. Every piece keeps clear of the mapped paths.
type Point = [number, number, number]

/** Fill beneath the mapped lawns and paths, which stand higher. */
export const under = -0.07
export const lawn = 'grass:#78a556'
export const flags = 'pavement:#cbc5b9'
// Round pebbles set in earth. The flint scan at half scale has their size.
export const cobble = 'flint:#a89777'
const grain = 2.1
const stock = 'stock:#c6b99c',
  cap = 'stock:#a89b80',
  iron = 'metal:#232629'

export function pave(k: Kit, ring: Vec2[], y: number, tint: string) {
  const flat = ring.map(([x, z]) => new Vector2(x, z))
  terrain(k, () => {
    for (const face of ShapeUtils.triangulateShape(flat, [])) {
      const [a, b, c] = face.map((i): Point => [ring[i][0], y, ring[i][1]])
      const uv = ([x, , z]: Point): Vec2 => [x * grain, -z * grain]
      const lay = (p: Point, q: Point, r: Point) =>
        k.tri(p, q, r, tint, tint === cobble ? [p, q, r].map(uv) : undefined)
      if (rise(a, b, c) > 0) lay(a, b, c)
      else lay(a, c, b)
    }
  })
}

const rise = (a: Point, b: Point, c: Point) => (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])

// `face` sets the courses of the strip that ends at this ray.
type Ray = { from: Vec2; out: Vec2; face: Vec2; along: number; depth: number }
// Look out from a wall towards the street and stop just under the back of the
// raised pavement. The wall runs from left to right as seen from the street.
export function kerbRays(line: Vec2[], ids: string[], limit = 9): Ray[] {
  const spans = ids.flatMap((id) => {
    const f = region.roads.find((r) => r.id === id)!
    const path = f.tags.highway === 'footway'
    const edge =
      roadWidth(f) / 2 +
      (path
        ? 0
        : /primary|tertiary/.test(f.tags.highway)
          ? 1.88
          : f.tags.highway === 'service'
            ? 0
            : localFootway)
    return f.points.slice(1).map((q, i) => ({ p: f.points[i], q, edge }))
  })
  const reach = ([x, z]: Vec2, [u, v]: Vec2) => {
    for (let d = 0; d < limit; d += 0.08)
      if (spans.some(({ p, q, edge }) => nearest(x + d * u, z + d * v, p, q) < edge ** 2)) return d && d + 0.14
    return 0
  }
  const normals = line.slice(1).map((b, i): Vec2 => {
    const a = line[i],
      d = length(a, b)
    return [(a[1] - b[1]) / d, (b[0] - a[0]) / d]
  })
  const rays: Ray[] = []
  let along = 0
  const add = (from: Vec2, out: Vec2, face = out) =>
    rays.push({ from, out, face, along, depth: reach(from, out) })
  for (let i = 0; i < normals.length; i++) {
    const a = line[i],
      b = line[i + 1],
      n = normals[i],
      before = normals[i - 1]
    if (before) {
      // Fan round an outside corner. Share one direction at an inside corner.
      const turn = Math.atan2(before[0] * n[1] - before[1] * n[0], before[0] * n[0] + before[1] * n[1])
      const steps = turn < 0 ? Math.max(1, Math.ceil(-turn / 0.3)) : 1
      const swing = (angle: number): Vec2 => {
        const c = Math.cos(angle),
          s = Math.sin(angle)
        return [before[0] * c - before[1] * s, before[0] * s + before[1] * c]
      }
      for (let j = turn < 0 ? 0 : 1; j <= steps; j++)
        add(a, swing(turn * (turn < 0 ? j / steps : 0.5)), j && turn < 0 ? swing(turn / 2) : before)
    } else add(a, n)
    const d = length(a, b),
      m = Math.ceil(d / 1.1)
    for (let j = 1; j < m + (i === normals.length - 1 ? 1 : 0); j++) {
      along += d / m
      add([a[0] + ((b[0] - a[0]) * j) / m, a[1] + ((b[1] - a[1]) * j) / m], n)
    }
    if (i < normals.length - 1) along += d / m
  }
  return rays
}

// Public paving carried from the kerbside courses to the foot of a wall.
export function kerbside(k: Kit, line: Vec2[], ids: string[], tint = flags, limit?: number) {
  const rays = kerbRays(line, ids, limit),
    y = -0.032
  const end = ({ from, out, depth }: Ray): Point => [from[0] + out[0] * depth, y, from[1] + out[1] * depth]
  terrain(k, () => {
    for (let i = 1; i < rays.length; i++) {
      const a = rays[i - 1],
        b = rays[i]
      if (!a.depth || !b.depth) continue
      const p: Point = [a.from[0], y, a.from[1]],
        q: Point = [b.from[0], y, b.from[1]],
        r = end(b),
        s = end(a)
      // Lay whole flags square to the wall. The rays fan round a corner, so
      // the courses cannot follow them without stretching.
      const [u, v] = b.face
      const uv = ([x, , z]: Point): Vec2 => {
        const dx = x - a.from[0],
          dz = z - a.from[1]
        return [a.along + dx * v - dz * u, dx * u + dz * v]
      }
      // Rays cross at an inside corner. The faces around the fold cover it.
      if (length(a.from, b.from) > 1e-6 && rise(p, r, q) > 0) k.tri(p, r, q, tint, [p, r, q].map(uv))
      if (rise(p, s, r) > 0) k.tri(p, s, r, tint, [p, s, r].map(uv))
    }
  })
}

export type Course = { h: number; depth?: number; tint?: string; cap?: string; over?: number }
/** A garden wall in short lengths, so that its foot follows the ground. */
export function gardenWall(k: Kit, line: Vec2[], o: Course) {
  const depth = o.depth ?? 0.33
  terrain(k, () => {
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1],
        b = line[i],
        d = length(a, b),
        n = Math.ceil(d / 2.4)
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
        for (let j = 0; j < n; j++) {
          const x = -d / 2 + ((j + 0.5) * d) / n
          // The body runs down past any fall between the two ends.
          k.box(x, o.h / 2 - 0.15, 0, d / n + 0.03, o.h + 0.3, depth, o.tint ?? stock)
          k.box(x, o.h + 0.04, 0, d / n + 0.03, 0.09, depth + (o.over ?? 0.08), o.cap ?? cap)
        }
      })
    }
  })
}

const greens = ['#66804a', '#577141', '#738a52', '#4c6539']
// A shrub of several rounded lobes with cut-out leaf sprays over a dark heart.
export function bush(k: Kit, x: number, z: number, r: number, h: number, seed: number, tints = greens) {
  const random = rng(seed),
    lobes = Math.round(3 + r * 1.6)
  terrain(k, () =>
    k.at(x, 0, z, 0, () => {
      for (let j = 0; j < lobes; j++) {
        const yaw = j * 2.4 + random(0.8),
          off = j ? r * (0.34 + random(0.2)) : 0
        const wide = r * (j ? 0.5 + random(0.16) : 0.68),
          tall = h * (j ? 0.42 + random(0.2) : 0.5)
        k.at(off * Math.sin(yaw), 0, off * Math.cos(yaw), 0, () =>
          lobe(k, wide, tall, j ? tall * 0.86 : h * 0.5)
        )
      }
    })
  )
  function lobe(k: Kit, r: number, half: number, y: number) {
    const count = Math.round(16 + 34 * r * half)
    k.ball(0, y, 0, r * 0.82, half * 0.82, r * 0.82, '#2f3f26')
    for (let i = 0; i < count; i++) {
      // Even directions over a sphere, thinned out below the skirt.
      const v = 1 - (1.7 * (i + 0.5)) / count,
        yaw = i * 2.39996 + random(0.4),
        flat = Math.sqrt(1 - v * v),
        size = 0.19 + random(0.1) + 0.04 * r,
        puff = 0.84 + random(0.22)
      k.at(r * puff * flat * Math.sin(yaw), y + half * puff * v, r * puff * flat * Math.cos(yaw), yaw, () => {
        const tilt = Math.asin(v) * 0.8 + random(0.6) - 0.3,
          spin = random(Math.PI * 2)
        const corner = (u: number, t: number): Point => {
          const p = size * (u * Math.cos(spin) - t * Math.sin(spin)),
            q = size * (u * Math.sin(spin) + t * Math.cos(spin))
          return [p, q * Math.cos(tilt), -q * Math.sin(tilt)]
        }
        const [a, b, c, d] = [corner(-1, -0.7), corner(1, -0.7), corner(1, 0.7), corner(-1, 0.7)]
        const tint = 'xuLeaves:' + tints[Math.floor(random(tints.length))]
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
      })
    }
  }
}

/** A cast nameplate on two short posts. */
export function nameplate(k: Kit, x: number, z: number, yaw: number, text: string, w: number) {
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      for (const s of [-1, 1]) k.box(s * (w / 2 - 0.1), 0.33, -0.035, 0.06, 0.78, 0.05, iron)
      k.box(0, 0.62, -0.012, w + 0.04, 0.22, 0.02, '#202326')
      k.sign(0, 0.62, 0.001, w, 0.18, text, '#e9e7dc', '#23262a', 0, { height: 0.62, border: true })
    })
  )
}

// St Peter’s churchyard is held behind a tall wall of mixed old brick that
// curves from Honey Hill around to the Kettle’s Yard steps. The pavement runs
// up to its foot. The line and height are estimates from these views.
// https://www.geograph.org.uk/photo/6958080 and /6949911 (October 2020)
// https://www.geograph.org.uk/photo/3969306 (15 March 2014)
// https://www.geograph.org.uk/photo/5905322 (24 August 2018, the south end)
export const peterWall: Vec2[] = [
  [-206.6, -785.8],
  [-219.7, -798.9],
  [-222.9, -801.3],
  [-225.6, -802.2],
  [-232.8, -803.1],
  [-240, -803.1],
  [-248.6, -801.9],
  [-251.1, -798.1],
]
// Low cheek beside the broad steps up from Castle Street.
// https://www.geograph.org.uk/photo/5905399 (24 August 2018)
export const peterCheek: Vec2[] = [
  [-209.9, -784.75],
  [-206.6, -785.8],
]
/** Tapered stone posts along the back of the pavement at Honey Hill. */
export const honeyPosts: Vec2[] = [
  [-247.2, -804.5],
  [-249.2, -804.85],
  [-251.2, -805.2],
  [-253, -804.6],
]
export const honeyBench: Vec2 = [-250.4, -801.6]

export function peterYard(k: Kit) {
  pave(
    k,
    [
      ...peterWall,
      [-258.4, -789.5],
      [-265, -780.8],
      [-259.4, -779.8],
      [-252.8, -775.6],
      [-243, -771.8],
      [-229.6, -767.6],
      [-226, -770.6],
      [-223.4, -772.5],
      [-209.6, -782.2],
    ],
    under,
    lawn
  )
  kerbside(k, peterWall.slice(0, 7), ['w148815865', 'w431083496', 'w148815880'])
  // The recess in front of the bungalow is paved out to the lane.
  pave(
    k,
    [
      [-242, -802.9],
      [-248.6, -801.9],
      [-251.1, -798.1],
      [-251.4, -797],
      [-257.4, -801.7],
      [-255.4, -804.6],
      [-251.5, -806],
      [-242, -804.8],
    ],
    -0.034,
    flags
  )
  gardenWall(k, peterWall, { h: 1.55, tint: 'stock:#ddd2bb', cap: 'stock:#b9a58c' })
  gardenWall(k, peterCheek, { h: 0.5, depth: 0.42, tint: 'stock:#a99d88', cap: 'stone:#b3ab9b' })
  terrain(k, () => {
    for (const [x, z] of honeyPosts) {
      k.cyl(x, 0.42, z, 0.085, 0.125, 1.04, 'portland:#aaa598', 8)
      k.cyl(x, 1.02, z, 0.02, 0.085, 0.18, 'portland:#aaa598', 8)
    }
    // Timber bench facing the lane
    k.at(...([honeyBench[0], 0, honeyBench[1]] as Point), Math.PI + 0.12, () => {
      const oak = 'wood:#8a7a67'
      for (const s of [-1, 1]) {
        k.box(s * 0.68, 0.2, 0.2, 0.07, 0.52, 0.07, oak)
        k.box(s * 0.68, 0.42, -0.2, 0.07, 0.96, 0.07, oak, -0.12)
        k.box(s * 0.68, 0.64, 0.03, 0.06, 0.05, 0.52, oak)
      }
      for (let i = 0; i < 4; i++) k.box(0, 0.44, 0.2 - i * 0.125, 1.44, 0.035, 0.1, oak)
      for (let i = 0; i < 4; i++) k.box(0, 0.58 + i * 0.105, -0.2 - i * 0.013, 1.44, 0.075, 0.03, oak, -0.12)
    })
  })
  // The plate stands against the wall on the St Peter’s Street side.
  nameplate(k, -229.6, -803.05, Math.PI + 0.12, 'ST PETERS STREET', 1.3)
  nameplate(k, -254.9, -803.2, Math.PI - 0.35, 'HONEY HILL', 0.95)
  // One wide yew hides most of the north wall of the church from the street.
  const yew = ['#4f6b41', '#46603a', '#5b7748', '#3d5634']
  bush(k, -238.4, -796.1, 2.5, 4.1, 7, yew)
  bush(k, -241.6, -796.6, 1.9, 3.1, 8, yew)
  bush(k, -248.4, -795.1, 1.4, 1.9, 9)
  bush(k, -250.1, -799.2, 0.8, 1.3, 10)
  bush(k, -227.4, -797.6, 1, 1.2, 11)
  bush(k, -215.6, -791.6, 1.1, 1.4, 12)
  for (const t of peterTrees) broadTree(k, t)
}

// Open green beside Kettle’s Yard. A low wall of coursed stone divides it
// from the broad pavement, with a gap for the steps.
// https://www.geograph.org.uk/photo/783920 (14 April 2008)
// https://www.geograph.org.uk/photo/5874210 (15 August 2018, cycles and laurel)
// https://www.geograph.org.uk/photo/4435706 (18 April 2015, lamp and shrubs)
export const greenWalls: Vec2[][] = [
  [
    [-268.9, -736.6],
    [-264, -737.62],
    [-253.1, -740],
    [-253, -741.3],
    [-248.3, -741.5],
    [-248.2, -740.2],
    [-223.5, -741],
    [-224, -743.4],
  ],
  [
    [-221.2, -744],
    [-220.5, -741.1],
    [-217.7, -741.25],
  ],
]
/** Sheffield stands between the walking line and the kerb. */
export const greenStands: Vec2[] = [0, 1, 2, 3, 4, 5].map((i) => [-238.3 - i * 1.05, -737.05])
export const greenLamp: Vec2 = [-231.9, -755.7]

// Thin courses of buff walling stone, laid with broken joints.
function coursedWall(k: Kit, line: Vec2[]) {
  const tints = ['stone:#b8a988', 'stone:#a99a7c', 'stone:#c4b593', 'stone:#9d9077']
  const random = rng(77)
  terrain(k, () => {
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1],
        b = line[i],
        d = length(a, b),
        n = Math.max(1, Math.round(d / 3))
      // Each length sits level on its own piece of ground.
      for (let j = 0; j < n; j++) {
        const t = (j + 0.5) / n,
          w = d / n + 0.02
        k.at(a[0] + (b[0] - a[0]) * t, 0, a[1] + (b[1] - a[1]) * t, yawOf(a, b), () => {
          k.box(0, 0.16, 0, w, 0.7, 0.28, 'stone:#7f745f')
          for (let row = 0; row < 5; row++)
            for (let x = -w / 2; x < w / 2 - 0.01; ) {
              const long = Math.min(w / 2 - x, 0.42 + random(0.5))
              const tint = tints[Math.floor(random(4))]
              k.box(x + long / 2, 0.045 + row * 0.095, 0, long - 0.012, 0.084, 0.32 + random(0.04), tint)
              x += long
            }
          k.box(0, 0.525, 0, w, 0.065, 0.4, 'stone:#b3a78f')
        })
      }
    }
  })
}

export function honeyGreen(k: Kit, bicycle: (k: Kit, tint: string, basket: boolean) => void) {
  pave(
    k,
    [
      [-268.9, -736.6],
      [-264, -737.62],
      [-253.1, -740],
      [-223.5, -741],
      [-217.4, -741.4],
      [-217, -742.8],
      [-227.5, -758],
      [-232, -758],
      [-231.5, -764.5],
      [-235, -764.5],
      [-243, -767.2],
      [-247, -769.5],
      [-251.8, -767],
      [-257, -760.2],
      [-263.6, -765.8],
      [-268.4, -761],
      [-283, -744.5],
      [-276, -737.4],
    ],
    under,
    lawn
  )
  for (const line of greenWalls) coursedWall(k, line)
  kerbside(
    k,
    [
      [-268.9, -736.6],
      [-264, -737.62],
      [-253.1, -740],
      [-223.5, -741],
      [-217.7, -741.25],
    ],
    ['w3792618']
  )
  terrain(k, () => {
    greenStands.forEach(([x, z], i) => {
      const steel = '#5b6163'
      for (const s of [-1, 1]) k.rod(x, -0.05, z + s * 0.36, x, 0.76, z + s * 0.36, 0.026, steel, 8)
      k.rod(x, 0.76, z - 0.36, x, 0.76, z + 0.36, 0.026, steel, 8)
      if (i === 2 || i === 5) return
      k.at(x + 0.19, 0, z, i % 2 ? Math.PI : 0, () =>
        bicycle(k, ['#2d5a7c', '#7b2f33', '', '#3c4a3d', '#30343a'][i], i % 3 === 0)
      )
    })
    // Black column with a shallow white lantern beside the path
    const [x, z] = greenLamp
    k.cyl(x, 0.55, z, 0.075, 0.1, 1.2, iron, 10)
    k.cyl(x, 2.35, z, 0.045, 0.06, 2.6, iron, 10)
    k.cyl(x, 3.72, z, 0.3, 0.17, 0.2, '#e6e5dc', 12)
    k.cyl(x, 3.88, z, 0.33, 0.33, 0.13, iron, 12)
  })
  // Shrubs against the gallery and the big laurels at the Honey Hill end
  bush(k, -225.6, -753.3, 0.8, 1.7, 21)
  bush(k, -223.6, -750.2, 0.7, 1.2, 22)
  bush(k, -221.5, -747.2, 0.85, 2.1, 23)
  bush(k, -263.4, -741.4, 2, 2.6, 24)
  bush(k, -266.6, -740.6, 1.7, 2.2, 25)
  bush(k, -265.2, -744.2, 1.9, 2.5, 26)
  // Evergreens beside the garden of the House
  bush(k, -250.7, -763.2, 1.25, 2.1, 27)
  bush(k, -248.8, -762.4, 0.9, 1.4, 28, ['#b7ad4a', '#8d9a49', '#a3a24b', '#7c8f45'])
  for (const t of greenTrees) broadTree(k, t)
}

// Castle Street in front of Kettle’s Yard and round the Museum corner. The
// pavement on both sides reaches the walls.
// https://www.geograph.org.uk/photo/5905322 (24 August 2018)
// https://www.geograph.org.uk/photo/3501978 (Museum corner)
export const castleFront: Vec2[] = [
  [-183.8, -750.4],
  [-179.3, -753.5],
  [-186.2, -763.2],
  [-187.1, -762.9],
  [-204.8, -783.1],
]
export function castleStreetPaving(k: Kit) {
  kerbside(k, castleFront, ['w148815865', 'w431083496', 'w3792618'], flags, 7)
  // Flags round the brick box into the lane
  pave(
    k,
    [
      [-203.7, -785.3],
      [-204.8, -783.1],
      [-209, -779.8],
      [-216.1, -773.6],
      [-216.8, -775.2],
      [-216.6, -777.2],
      [-209.8, -781.9],
      [-209.9, -784.6],
      [-206.6, -785.7],
      [-205.3, -787.1],
    ],
    -0.032,
    'pavement:#dbd6cb'
  )
}
