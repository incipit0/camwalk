import type { Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { terrain, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { walkHeight } from '../walkHeight'
import { along, dress, iron, inward, weathered } from './magdaleneCourt'

// Courts, garden walls, borders and paving of Magdalene College between its
// buildings. The walls follow the edges of the mapped gardens and lawns. The
// public pavements, the drives and the mapped college paths all stay open.
// Heights, planting and lamp positions are estimated from dated photographs.
// Second Court, 27 December 2018:
// https://commons.wikimedia.org/wiki/File:Brights_Building_and_Second_Court_Wall,_Magdalene_College.jpg
// https://commons.wikimedia.org/wiki/File:Magdalene_Second_Court,_wall_towards_Master%27s_Lodge.jpg
// First Court, 22 July 2014:
// https://commons.wikimedia.org/wiki/File:Magdalene_College_First_Court,_Cambridge,_UK_-_Diliff.jpg
// River Court, 10 December 2016: https://www.geograph.org.uk/photo/5342419
// Chesterton Lane, 4 July 2007: https://www.geograph.org.uk/photo/492489
// The lane wall is buff brick with a dentil course, eighteenth or nineteenth
// century and much rebuilt: https://historicengland.org.uk/listing/the-list/list-entry/1125503
type Point = [number, number, number]
const mottled = 'stock:#c6b5a4',
  edging = 'stock:#a89884',
  bedding = 'plaster:#7d6a52',
  patched = 'stock:#c0a894',
  pebble = 'cobble:#fff8e2',
  gravel = 'asphalt:#c9b08b',
  footway = 'flags:#b8b3a9',
  soil = 'asphalt:#5c4936'
const both = [-1, 1]
const buff = ['#c9ad83', '#b8996f', '#d2ba92', '#a5876a', '#c19f80', '#b39168', '#9b8573'].map(
    (c) => 'plaster:' + c
  ),
  pale = ['#f4ead2', '#e6d8ba', '#fbf3e2', '#dccaa6', '#efe1c5'].map((c) => 'plaster:' + c)
const spread = (i: number, j: number) => {
  const s = Math.abs(Math.sin(i * 12.9898 + j * 78.233)) * 43758.5453
  return s - Math.floor(s)
}

/** Height of the walking surface over the foundation of the owning model. */
export type Ground = (x: number, z: number) => number
export const groundOver =
  (level: number): Ground =>
  (x, z) =>
    walkHeight(x, z) - level

// Each line runs from left to right as seen from its public side.
/** Chesterton Lane and the head of Magdalene Street, as far as the lodge gates. */
export const laneWall: Vec2[] = [
  [-30.9, -877.6],
  [-76.4, -848.7],
  [-93.2, -835.3],
  [-103.8, -825.9],
  [-110.1, -817.7],
  // The wall takes in the corner of the lodge annexe.
  [-120.72, -801.57],
  [-129.44, -786.48],
  [-137.5, -773.4],
  [-150.5, -755.8],
  [-152.7, -750.5],
  [-152.7, -747.8],
  [-151.3, -744.7],
  [-145.55, -739.35],
]
/** From the north corner of the Hall to the garden path behind the Pepys Building. */
export const mastersWall: Vec2[] = [
  [-76.5, -735.9],
  [-59.7, -752.5],
  [-62.1, -754.7],
  [-58.5, -758.6],
]
/** From the Pepys Building to the kitchens, in front of Bright’s Building. */
export const kitchenWall: Vec2[] = [
  [-34.75, -731.34],
  [-50.35, -715.05],
]
/** Open gateway over the mapped path to the river. */
export const riverDoor: [Vec2, Vec2] = [
  [-33.28, -734.05],
  [-34.75, -731.34],
]
/** Low walls of the garden court, below the terrace of the New Library and
 * beside the path, as drawn on the architects’ site plan. */
export const courtWall: Vec2[] = [
  [-73.2, -776.15],
  [-59.45, -785.95],
  [-48.3, -770.75],
  [-52.4, -765.8],
]
/** Low wall between the two gardens, up to the entrance of the New Library. */
export const libraryWall: Vec2[] = [
  [-58.5, -758.6],
  [-75.9, -775.9],
]

type Panel = { w: number; from: number; low: number; rise: number; at: (x: number) => number }
// Short panels follow the slope of the lane. Each one paints in its own wall
// frame, with x = 0 at the middle and +Z towards the public side.
function panels(
  k: Kit,
  a: Vec2,
  b: Vec2,
  ground: Ground,
  paint: (p: Panel) => void,
  from = 0,
  to = length(a, b)
) {
  const n = Math.max(1, Math.round((to - from) / 3)),
    w = (to - from) / n,
    yaw = yawOf(a, b)
  for (let i = 0; i < n; i++) {
    const start = from + i * w
    const p = along(a, b, start),
      q = along(a, b, start + w)
    const l = ground(...p),
      r = ground(...q)
    k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, yaw, () =>
      paint({
        w,
        from: start,
        low: (l + r) / 2,
        rise: Math.atan2(r - l, w),
        at: (x) => (l + r) / 2 + ((r - l) * x) / w,
      })
    )
  }
}
const course = (k: Kit, p: Panel, y: number, h: number, d: number, tint: string, z = 0) =>
  k.box(0, p.low + y, z, p.w + 0.03, h, d, tint, 0, 0, p.rise)

// Ground pieces lie on the terrain, under the mapped flags. Each strip reaches
// out in front of the line from a to b and back behind it.
function strip(k: Kit, a: Vec2, b: Vec2, front: number, back: number, y: number, tint: string) {
  const ring = [inward(a, b, a, -front), inward(a, b, b, -front), inward(a, b, b, back), inward(a, b, a, back)]
  terrain(k, () => k.convexGround(ring, y, tint))
}
function disc(k: Kit, [x, z]: Vec2, r: number, y: number, tint: string) {
  const ring = Array.from({ length: 12 }, (_, i): Vec2 => {
    const a = (-i * Math.PI) / 6
    return [x + r * Math.cos(a), z + r * Math.sin(a)]
  })
  terrain(k, () => k.convexGround(ring, y, tint))
}

export function streetWall(k: Kit, ground: Ground) {
  laneWall.slice(1).forEach((b, i) => {
    const a = laneWall[i]
    // The wall stands a little higher beside the lodge gates.
    const h = i > 8 ? 2.5 : 2.2
    // Flags fill the gap between the mapped footway and the foot of the wall.
    const reach = i > 7 ? 4.6 : 1.5
    // The last strip carries on across the mouth of the lodge drive.
    strip(k, a, i === laneWall.length - 2 ? along(a, b, length(a, b) + 3.6) : b, reach, 0, -0.041, footway)
    if (i) disc(k, a, i > 8 ? 4.6 : 1.5, -0.041, footway)
    panels(k, a, b, ground, (p) => {
      course(k, p, (h - 0.35) / 2, h + 0.35, 0.34, mottled)
      course(k, p, h - 0.215, 0.05, 0.4, mottled)
      const n = Math.round(p.w / 0.226)
      for (let j = 0; j < n; j++) {
        const x = p.w * ((j + 0.5) / n - 0.5)
        k.box(x, p.at(x) + h - 0.15, 0, 0.112, 0.08, 0.42, mottled)
      }
      course(k, p, h - 0.075, 0.07, 0.44, mottled)
      course(k, p, h + 0.015, 0.11, 0.4, edging)
    })
  })
  // A plain pier finishes the wall at the end of the Fellows’ Garden.
  const [x, z] = laneWall[0]
  k.at(x, ground(x, z), z, yawOf(laneWall[0], laneWall[1]), () => {
    k.box(0, 1.1, 0, 0.56, 2.9, 0.56, mottled)
    k.box(0, 2.58, 0, 0.66, 0.09, 0.66, edging)
    k.box(0, 2.66, 0, 0.52, 0.08, 0.52, edging)
  })
}

// Thin split stones in wandering courses. Each face is a flat piece with its
// corners pulled about, a little proud of the mortar. Some lengths are laid
// aslant, as in the wall below Bright’s Building.
function rubble(k: Kit, p: Panel, bottom: number, top: number, face: number, stones: string[], patches = true) {
  const rows = Math.max(3, Math.round((top - bottom) / 0.1)),
    high = (top - bottom) / rows
  // Heights depend on the distance along the wall, so that courses meet
  // between panels.
  const bed = (j: number, x: number) => {
    const s = p.from + p.w / 2 + x
    const sway =
      j === 0 || j === rows ? 0 : 0.028 * Math.sin(s * 1.9 + j * 2.3) + 0.016 * Math.sin(s * 5.3 + j * 4.1)
    return p.at(x) + bottom + j * high + sway
  }
  for (let j = 0; j < rows; j++) {
    const lap = [0.09, -0.04, 0.05, -0.08][j % 4],
      end = p.w / 2 + lap
    const aslant = patches && Math.sin((p.from + 3) * 0.55 + Math.floor(j / 2) * 1.7) > 0.86
    let x = lap - p.w / 2
    for (let i = 0; x < end - 0.02; i++) {
      const s = spread(p.from * 7 + i, j + face * 3),
        t = spread(j * 5 + i, p.from + face)
      let w = aslant ? 0.1 + 0.07 * s : 0.12 + 0.27 * s * s + 0.1 * t
      if (end - x - w < 0.09) w = end - x
      const gap = 0.007 + 0.007 * t,
        lean = aslant ? (j % 2 ? 0.05 : -0.05) : 0.02 * (s - 0.5)
      const corner = (u: number, v: number, q: number): Point => {
        const wild = spread(i * 3 + q, j * 7 + p.from)
        const e = u > 0 ? x + w - gap - 0.018 * wild : x + gap + 0.018 * wild
        const y = v > 0 ? bed(j + 1, e) - gap * (0.7 + wild) : bed(j, e) + gap * (0.7 + wild)
        return [e + v * lean, y, face * (0.225 + 0.016 * t + 0.014 * (wild - 0.5))]
      }
      const ring = [corner(-1, -1, 1), corner(1, -1, 2), corner(1, 1, 3), corner(-1, 1, 4)]
      if (face < 0) ring.reverse()
      const tint = stones[Math.floor(s * 97 + j) % stones.length]
      k.tri(ring[0], ring[1], ring[2], tint)
      k.tri(ring[0], ring[2], ring[3], tint)
      x += w
    }
  }
}

// Rough stone patched with brick, under a weathered brick coping.
function rubbleWall(k: Kit, a: Vec2, b: Vec2, ground: Ground, h: number, from = 0, to = length(a, b)) {
  panels(
    k,
    a,
    b,
    ground,
    (p) => {
      const top = h - 0.34
      course(k, p, (top - 0.3) / 2, top + 0.3, 0.42, bedding)
      for (const s of both) rubble(k, p, 0.02, top, s, buff)
      course(k, p, top + 0.12, 0.26, 0.4, patched)
      course(k, p, top + 0.27, 0.06, 0.5, edging)
      course(k, p, top + 0.34, 0.09, 0.36, edging)
    },
    from,
    to
  )
}

/** Closed plank door in a plain late seventeenth-century stone surround. */
function wallDoor(k: Kit, a: Vec2, b: Vec2, d: number, ground: Ground, h: number) {
  const [x, z] = along(a, b, d)
  const y = ground(...inward(a, b, [x, z], -0.4))
  k.at(x, y, z, yawOf(a, b), () => {
    k.box(0, 1.02, -0.02, 0.92, 2.06, 0.08, '#3c2d22')
    for (const u of [-0.3, 0, 0.3]) k.box(u, 1.02, 0.024, 0.018, 2, 0.02, '#251b14')
    for (const v of [0.45, 1.6]) k.box(0, v, 0.028, 0.86, 0.05, 0.02, iron)
    k.ball(0.33, 1.05, 0.05, 0.03, 0.03, 0.03, 'metal:#8a7a55')
    for (const s of both) {
      k.box(s * 0.57, 1.05, 0, 0.24, 2.3, 0.5, dress)
      k.box(s * 0.57, 0.12, 0, 0.3, 0.3, 0.56, weathered)
      k.box(s * 0.485, 1.05, 0.255, 0.05, 2.1, 0.03, weathered)
    }
    k.box(0, 2.2, 0, 1.38, 0.24, 0.5, dress)
    k.box(0, 2.38, 0, 1.5, 0.1, 0.62, dress)
    k.box(0, 2.46, 0, 1.64, 0.07, 0.72, weathered)
    k.box(0, (h + 2.5) / 2, 0, 1.38, h - 2.46, 0.4, patched)
    k.box(0, h + 0.02, 0, 1.42, 0.09, 0.44, edging)
    k.box(0, -0.03, 0.2, 1.1, 0.1, 0.5, 'portland:#a99d89')
  })
}

const path = (id: string) => region.roads.find((f) => f.id === id)!.points

// Strips of pebbles lie on both sides of the flags across each lawn.
function pebbles(k: Kit, id: string, front = 1.36, back = 1.36) {
  const line = path(id)
  for (let i = 1; i < line.length; i++) strip(k, line[i - 1], line[i], front, back, -0.036, pebble)
}

/** A low clump of leaves with an optional flower head. */
function tuft(k: Kit, x: number, y: number, z: number, r: number, h: number, seed: number, bloom?: string) {
  const greens = ['#4b6b2b', '#5d7d36', '#3f5c28', '#74903f']
  for (let i = 0; i < 5; i++) {
    const t = seed * 7.1 + i * 2.51,
      c = Math.cos(t),
      s = Math.sin(t),
      w = r * 0.42
    const tip: Point = [x + c * r, y + h * (0.72 + 0.28 * Math.sin(seed * 3 + i * 5)), z + s * r]
    const l: Point = [x - s * w, y + h * 0.1, z + c * w],
      q: Point = [x + s * w, y + h * 0.1, z - c * w]
    k.tri(l, tip, q, greens[(i + Math.round(seed * 5)) & 3])
    k.tri(q, tip, l, greens[(i + 1 + Math.round(seed * 5)) & 3])
  }
  if (bloom)
    for (const u of both)
      k.ball(x + u * r * 0.42, y + h * 0.92, z + u * r * 0.3 * Math.sin(seed), 0.055, 0.04, 0.055, bloom)
}

/** Narrow border of low planting along a wall or the edge of a lawn. */
export function border(k: Kit, a: Vec2, b: Vec2, depth: number, ground: Ground, blooms: string[]) {
  strip(k, a, b, depth, 0, -0.016, soil)
  const w = length(a, b),
    n = Math.round(w / 0.3),
    rows = Math.max(2, Math.round(depth / 0.3))
  for (let i = 0; i < n; i++)
    for (let j = 0; j < rows; j++) {
      const seed = Math.abs(Math.sin(i * 12.9898 + j * 78.233 + w)) * 43
      const s = seed - Math.floor(seed)
      const p = inward(a, b, along(a, b, ((i + 0.25 + s * 0.5) * w) / n), -depth * ((j + 0.55) / rows))
      const patch = Math.floor((i / n) * blooms.length * 1.999) % blooms.length
      // Taller plants stand at the back.
      const h = 0.2 + 0.16 * (1 - j / rows) + 0.08 * s
      tuft(k, p[0], ground(...p) - 0.02, p[1], 0.19, h, s * 6.28 + i, s > 0.42 ? blooms[patch] : undefined)
    }
}

/** A loose evergreen shrub. Leaves overlap like shingles around a dark heart.
 * Thicker foliage suits a shrub that people walk right past. */
export function shrub(k: Kit, x: number, z: number, r: number, h: number, ground: Ground, warm = 0, thick = 1) {
  const y = ground(x, z)
  const greens = ['#45602c', '#54743a', '#3a5429', '#67843f', '#7d944b', '#8aa055'].slice(warm, warm + 5)
  for (let j = 0; j < 7; j++) {
    const a = j * 2.4 + x,
      low = j > 0 && j < 4,
      out = low ? 0.5 : j ? 0.34 + 0.1 * Math.sin(j * 5 + z) : 0
    // Three lobes rest on the ground. The others build up an uneven crown.
    const size = r * (low ? 0.6 : j ? 0.45 + 0.1 * Math.sin(j * 3 + x) : 0.72),
      tall = h * (low ? 0.27 : j ? 0.19 + 0.06 * Math.sin(j * 4 + z) : 0.4)
    const cx = x + out * r * Math.cos(a),
      cz = z + out * r * Math.sin(a),
      cy = y + h * (low ? 0.2 + 0.04 * j : j ? 0.06 + 0.13 * j : 0.5)
    k.ball(cx, cy, cz, size * 0.86, tall * 0.88, size * 0.86, '#2a3c1d')
    const n = Math.round((44 + 150 * size * tall) * thick)
    for (let i = 0; i < n; i++) {
      const g = 0.97 - (1.75 * (i + 0.5)) / n,
        t = i * 2.39996 + j,
        m = Math.sqrt(1 - g * g)
      const nx = m * Math.cos(t),
        nz = m * Math.sin(t),
        s = spread(i, j + r)
      const reach = 0.93 + 0.2 * s
      const c: Point = [cx + nx * size * reach, cy + g * tall * reach, cz + nz * size * reach]
      if (c[1] < y + 0.08) continue
      // Tips hang down over the next leaf and stand away from the heart.
      const l = 0.14 + 0.09 * s,
        w = 0.045 + 0.028 * s,
        sway = (spread(j, i) - 0.5) * 1.3
      const fall = 0.35 + 0.5 * m,
        push = 0.42 * (1 - 0.5 * m) + 0.16
      const tip: Point = [
        c[0] + (nx * push - nz * sway) * l,
        c[1] - fall * l,
        c[2] + (nz * push + nx * sway) * l,
      ]
      const root: Point = [c[0] - nx * 0.04, c[1] + 0.3 * l, c[2] - nz * 0.04]
      const side = (q: number): Point => [
        (root[0] + tip[0]) / 2 - nz * q * w + nx * 0.03,
        (root[1] + tip[1]) / 2 + 0.03,
        (root[2] + tip[2]) / 2 + nx * q * w + nz * 0.03,
      ]
      const ink = Math.floor(s * 61) % greens.length
      k.tri(root, side(-1), tip, greens[ink])
      k.tri(root, tip, side(1), greens[(ink + 1) % greens.length])
    }
  }
}

/** Black cast-iron lamp with a tapered square lantern. */
function lamp(k: Kit, x: number, z: number, ground: Ground) {
  k.at(x, ground(x, z), z, 0.5, () => {
    k.cyl(0, 0.12, 0, 0.13, 0.17, 0.32, iron, 10)
    k.cyl(0, 0.62, 0, 0.075, 0.1, 0.8, iron, 10)
    k.cyl(0, 1.05, 0, 0.1, 0.1, 0.06, iron, 10)
    k.cyl(0, 1.95, 0, 0.038, 0.058, 1.8, iron, 8)
    k.box(0, 2.72, 0, 0.62, 0.03, 0.03, iron)
    for (const s of both) k.ball(s * 0.32, 2.72, 0, 0.035, 0.035, 0.035, iron)
    k.cyl(0, 2.9, 0, 0.1, 0.04, 0.12, iron, 8)
    k.cyl(0, 3.17, 0, 0.19, 0.11, 0.42, 'glass:#d9dcc8', 4)
    for (let i = 0; i < 4; i++) {
      const a = (i * Math.PI) / 2,
        c = Math.cos(a),
        s = Math.sin(a)
      k.rod(c * 0.112, 2.96, s * 0.112, c * 0.194, 3.38, s * 0.194, 0.012, iron, 4)
    }
    k.cyl(0, 3.46, 0, 0.05, 0.23, 0.16, iron, 4)
    k.cyl(0, 3.58, 0, 0.02, 0.055, 0.1, iron, 6)
  })
}

/** Lawns, pebble edges, borders and the cobbled drive of the two older courts. */
export function firstCourt(k: Kit, ground: Ground) {
  // Flags under the west range reach to the wall. The rest cross the lawns.
  pebbles(k, 'w137975157', 1.36, 1.95)
  for (const id of ['w137975158', 'w137975154', 'w137975150', 'w137975149', 'w137975148', 'w137975152'])
    pebbles(k, id)
  pebbles(k, 'w137975155', 1.36, 0.72)
  const gold = '#e3b52c',
    violet = '#7d5fa6',
    cream = '#efe9d2',
    rose = '#b65a72'
  // Along the lawn below the Old Library, then below the Chapel and the Hall.
  border(k, [-103.1, -704.24], [-95.4, -712.45], 0.62, ground, [gold, violet, gold, cream])
  border(k, [-92.55, -716.95], [-83.1, -726.75], 0.85, ground, [gold, violet, rose, violet, gold])
  border(k, [-82.35, -726.65], [-73.55, -718.35], 0.8, ground, [cream, violet, cream])
}

/** Two lamps stand by the drive, one by the kitchens and two at the river. */
export const lamps: Vec2[] = [
  [-62.4, -682.7],
  [-65.1, -688.7],
  [-44.9, -687.5],
  [-32.1, -699.72],
  [-25.31, -711.59],
]
// Convex pieces. They run on under the buildings, where nobody sees them.
const kitchenYard: Vec2[][] = [
  [
    [-53.4, -690.8],
    [-62.4, -698.4],
    [-62.1, -700.5],
    [-50.7, -691.2],
  ],
  [
    [-55.2, -688.6],
    [-54, -691.2],
    [-50.7, -691.6],
    [-46.4, -691.8],
    [-46.4, -688.6],
  ],
  [
    [-56.4, -686.6],
    [-65.6, -695.4],
    [-64.2, -697.3],
    [-54.6, -689.3],
  ],
  [
    [-65.8, -694.2],
    [-68.7, -696],
    [-62.1, -702.8],
    [-60.8, -701],
    [-62.2, -697.6],
  ],
]

/** The setts, stone kerbs and lamps inside the river gates. */
export function riverCourt(k: Kit, ground: Ground) {
  const drive: Vec2[] = [[-77.05, -668.85], path('w128363771').at(-1)!]
  const yard = path('w128363769').slice(1)
  const half = 1.79,
    setts = 'setts:#e3eef6'
  for (const line of [drive, yard])
    for (let i = 1; i < line.length; i++) strip(k, line[i - 1], line[i], half, half, -0.003, setts)
  // Round off the bends. The scan keeps to one grid, so the pieces match.
  for (const p of [drive[1], ...yard.slice(1, 3)]) disc(k, p, half, -0.003, setts)
  const [a, b] = drive
  for (const s of both) {
    const p = inward(a, b, a, s * 1.86),
      q = inward(a, b, b, s * 1.86)
    panels(k, p, q, ground, (f) => course(k, f, 0, 0.16, 0.13, 'portland:#aaa294'), 1.9, s < 0 ? 22.4 : 23.2)
  }
  for (const [x, z] of lamps) lamp(k, x, z, ground)
  // Setts fill the yard round the kitchens, up to every wall.
  for (const ring of kitchenYard) terrain(k, () => k.convexGround(ring, -0.004, setts))
}

/** Garden walls, gateways, borders and gravel around Second Court. */
export function secondCourt(k: Kit, ground: Ground) {
  const h = 2.78
  const [hall, corner, back, end] = mastersWall
  wallDoor(k, hall, corner, 1.12, ground, h)
  rubbleWall(k, hall, corner, ground, h, 0, 0.44)
  rubbleWall(k, hall, corner, ground, h, 1.8)
  rubbleWall(k, corner, back, ground, h)
  rubbleWall(k, back, end, ground, h)
  // This wall hides the ground floor of Bright’s Building from the court.
  const [left, right] = kitchenWall,
    w = length(left, right),
    tall = 3.08
  const door = w - 1.75
  rubbleWall(k, left, right, ground, tall, 0, door - 0.68)
  wallDoor(k, left, right, door, ground, tall)
  rubbleWall(k, left, right, ground, tall, door + 0.68)
  // The river gateway keeps a clear width of two and a half metres.
  const [a, b] = riverDoor,
    gap = length(a, b),
    [x, z] = along(a, b, gap / 2)
  k.at(x, ground(x, z), z, yawOf(a, b), () => {
    for (const [u, s] of [
      [-gap / 2 + 0.16, 0.32],
      [gap / 2 - 0.12, 0.46],
    ]) {
      k.box(u, 1.12, 0, s, 2.5, 0.52, dress)
      k.box(u, 0.1, 0, s + 0.08, 0.4, 0.6, weathered)
      k.box(u, 2.27, 0, s + 0.08, 0.1, 0.6, weathered)
    }
    k.box(0, 2.49, 0, gap + 0.1, 0.36, 0.46, dress)
    k.box(0, 2.71, 0, gap + 0.2, 0.09, 0.62, dress)
    k.box(0, 2.79, 0, gap + 0.24, 0.07, 0.7, weathered)
  })
  for (const id of ['w137975145', 'w137975156']) pebbles(k, id)
  // Gravel runs from the lawns to the foot of the Pepys Building.
  const front: Vec2[] = [
    [-57.7, -756.8],
    [-33.4, -734.4],
  ]
  strip(k, front[0], front[1], 2.75, 0, -0.038, gravel)
  // Shrubs and climbers fill the bed below the wall to Bright’s Building.
  const bed: [Vec2, Vec2] = [
    inward(left, right, along(left, right, 0.7), -0.2),
    inward(left, right, along(left, right, w - 3.1), -0.2),
  ]
  border(k, ...bed, 1.25, ground, ['#d9d2b4', '#8f7ab0', '#c9b25a'])
  const plant = (d: number, off: number, r: number, height: number, warm = 0) => {
    const [u, v] = inward(left, right, along(left, right, d), -off)
    shrub(k, u, v, r, height, ground, warm)
  }
  plant(1.7, 0.75, 1, 2.7)
  plant(3.2, 0.7, 1, 2.9, 1)
  plant(4.7, 0.65, 0.85, 2.5)
  plant(8.6, 0.8, 1.05, 2.9, 1)
  plant(10, 0.7, 0.7, 1.4)
  plant(15.4, 0.75, 0.95, 2.4)
  plant(16.7, 0.8, 0.8, 1.7, 1)
  border(
    k,
    inward(hall, corner, along(hall, corner, 2.1), -0.2),
    inward(hall, corner, along(hall, corner, 22.6), -0.2),
    0.8,
    ground,
    ['#d9d2b4', '#a8b36a']
  )
  for (const [d, r, height, warm] of [
    [3, 0.7, 1, 1],
    [9.6, 0.6, 1.5, 0],
    [16.8, 0.95, 2.5, 1],
    [18.4, 0.85, 2.1, 0],
    [20.4, 0.9, 1.2, 0],
  ]) {
    const [u, v] = inward(hall, corner, along(hall, corner, d), -0.75)
    shrub(k, u, v, r, height, ground, warm)
  }
}

/** Pale rubble under a stone coping, below the entrance of the New Library. */
export function gardenWall(k: Kit, ground: Ground) {
  for (const line of [libraryWall, courtWall])
    for (let i = 1; i < line.length; i++)
      panels(k, line[i - 1], line[i], ground, (p) => {
        course(k, p, 0.2, 0.9, 0.42, 'plaster:#c9bb9f')
        for (const s of both) rubble(k, p, 0, 0.64, s, pale, false)
        course(k, p, 0.7, 0.1, 0.54, 'portland:#d6ccb8')
      })
}

const annexeApron: Vec2[] = [
  [-117.3, -797],
  [-113.7, -792],
  [-116.6, -790.2],
  [-121, -792.4],
  [-120, -795.2],
]

/** Evergreens behind the lane wall, and gravel over the lodge drive. */
export function lodgeGrounds(k: Kit, ground: Ground) {
  for (const [x, z, r, h, warm] of [
    [-148.6, -746.4, 1.9, 4, 0],
    [-149.9, -751, 1.7, 3.4, 1],
    [-145.4, -758.6, 1.8, 3.7, 0],
    [-140.6, -766.4, 1.5, 3, 1],
    [-112.6, -810.6, 1.7, 3.6, 0],
    [-105.5, -821, 1.9, 3.9, 1],
  ])
    shrub(k, x, z, r, h, ground, warm)
  const drive = path('w137975159').slice(1)
  for (let i = 1; i < drive.length; i++) {
    // The gravel narrows where the lane wall comes close.
    const half = i > 2 ? 1.55 : 1.8
    strip(k, drive[i - 1], drive[i], half, half, -0.004, gravel)
    if (i > 1) disc(k, drive[i - 1], half, -0.004, gravel)
  }
  // The apron in front of the annexe doors is an estimate, like the doors.
  terrain(k, () => k.convexGround(annexeApron, -0.004, gravel))
}
