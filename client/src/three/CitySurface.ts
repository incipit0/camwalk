import { allTrees } from '../geo/trees'
import { xuFence } from '../geo/xuZhimo'
import { parsonsGate, parsonsGateHeight } from '../geo/coreJunctions'
import { bridgeSection } from './bridgeProfile'
import { rails, channels } from './causeway'
import { sidneyFurniture } from './SidneyPaving'
import { streetObstacles } from './fixtures'
import { gibbsId, gateRadius, spring, passageEdge, wallSegments } from './blocks/gibbsPassage'
import { walks } from './coveredWalks'
import * as THREE from 'three'
import { city, type Vec2, type Feature } from '../geo'
import { cityBounds } from '@camwalk/shared'
import { perimeter } from './Perimeter'
import { region } from '../geo/region'
import { regionalCrossing, regionalFurniture, waterAreas } from './streetPlan'
import { stationPiers } from './stationAccess'
import { andrewHalfRoof, andrewShelters } from './AndrewStops'
import { bridges, buildings, collisionRing, streetAxes, roadWidth, nearest, length, yawOf } from './streetPlan'
import type { Kit } from './kit'

export { bridgeSection, woodenRise } from './bridgeProfile'

export const dock = { x: -131.8, z: 234.4, yaw: -0.65 }
export const fountain: Vec2 = [108.7, -152.44]
export const marketFurniture: { pos: Vec2; r: number; h: number }[] = [
  { pos: [82.8, -131.92], r: 0.31, h: 1.38 },
  { pos: [81.56, -130.55], r: 0.31, h: 1.38 },
  { pos: [135.39, -115.27], r: 0.4, h: 2.77 },
]
export const cafe: Vec2[] = [
  [87.6, -139],
  [87.3, -145],
  [89, -131],
]
export const chairs = cafe.flatMap(([x, z]) => [
  { x, z: z - 0.98, yaw: Math.PI },
  { x, z: z + 0.98, yaw: 0 },
])

export const raised = (f: Feature) =>
  f.tags.name === 'Garret Hostel Lane Bridge' ||
  f.tags.name === "King's College Bridge" ||
  f.tags.name === 'Silver Street' ||
  f.tags.name === 'Mathematical Bridge'
export function deck(
  f: Feature,
  segment: (a: Vec2, b: Vec2, c: Vec2, d: Vec2, low: number, high: number) => void
) {
  const { point, w, height } = bridgeSection(f)
  for (let i = 0; i < 20; i++) {
    const t = i / 20,
      u = (i + 1) / 20
    segment(point(t, -w), point(t, w), point(u, w), point(u, -w), height(t), height(u))
  }
}
export function stoneBridge(k: Kit, f: Feature) {
  const { angle } = bridgeSection(f)
  const stone = 'stone:#eddfc8'
  deck(f, (a, b, c, d, y0, y1) => {
    k.tri([a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y1, c[1]], 'pavement:#ddcdb8')
    k.tri([a[0], y0, a[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], 'pavement:#ddcdb8')
    for (const [from, to] of [
      [a, d],
      [b, c],
    ]) {
      const len = length(from, to),
        l = Math.hypot(len, y1 - y0),
        tilt = Math.atan2(y1 - y0, len)
      k.at(from[0], y0, from[1], angle, () => {
        const h = (y1 - y0) * 0.5
        k.box(len * 0.5, h - 0.182, 0, l + 0.01, 0.43, 0.42, stone, 0, 0, tilt)
        // Silver Street uses its own turned balusters in SouthPaving.
        if (f.id === 'w13488289') return
        k.box(len * 0.5, h + 0.115, 0, l + 0.012, 0.21, 0.36, stone, 0, 0, tilt)
        k.box(len * 0.5, h + 0.92, 0, l + 0.02, 0.19, 0.34, stone, 0, 0, tilt)
        k.box(len * 0.5, h + 1.055, 0, l + 0.023, 0.087, 0.424, '#ebdfc5', 0, 0, tilt)
        k.box(0, 0.55, 0, 0.175, 1.065, 0.31, stone)
        for (const side of [-1, 1]) {
          k.rod(len * 0.5 + side * len * 0.48, h + 0.48, 0, len * 0.5, h + 0.89, 0, 0.077, stone, 8)
          k.box(len * 0.5 + side * len * 0.39, h + 0.343, 0, 0.09, 0.32, 0.215, stone)
        }
      })
    }
  })
  for (const v of [-1, 1])
    for (const t of [0, 1]) {
      const { point, w } = bridgeSection(f),
        [x, z] = point(t, v * w)
      k.box(x, 0.63, z, 0.64, 1.29, 0.63, stone, 0, angle)
      k.box(x, 1.32, z, 0.74, 0.14, 0.72, '#e1d2b5', 0, angle)
    }
}
export function visibleWall(f: Feature) {
  // The rail follows the upper gallery of Sussex Street, above the arcade.
  if (f.id === 'w147456632') return false
  if (f.tags.barrier === 'gate' || !f.id.startsWith('w')) return false
  return (
    ['w95406723', 'w95406726'].includes(f.id) ||
    !f.points.some(([x, z]) => x > -25 && x < 6 && z > -51 && z < -25)
  )
}

// The shoreline cuts and passages determine the final size as we build.
// Stage the values in small typed pages to avoid growing two large JS
// arrays, then join them once into exact-size buffers for Rapier.
function meshBuffer<T extends Float32Array | Uint32Array>(Type: new (length: number) => T) {
  // A vertex or triangle always fits within one page.
  const capacity = 3 * 16384
  let page = new Type(capacity)
  const pages: T[] = [page]
  let cursor = 0
  return {
    get length() {
      return (pages.length - 1) * capacity + cursor
    },
    push(a: number, b: number, c: number) {
      if (cursor === capacity) {
        page = new Type(capacity)
        pages.push(page)
        cursor = 0
      }
      page[cursor++] = a
      page[cursor++] = b
      page[cursor++] = c
    },
    finish() {
      const used = this.length
      const data = new Type(used)
      for (const [i, page] of pages.entries()) {
        const offset = i * capacity
        data.set(page.subarray(0, used - offset), offset)
      }
      return data
    },
  }
}

// Use the same mapped edges as the visual model. Keep rendering details
// (sills, flowers, roof tracery) out of the broad phase. Dense detail
// can then stream in and out without ever changing a physical boundary.
export function collisionTrimesh() {
  const p = meshBuffer(Float32Array),
    faces = meshBuffer(Uint32Array)
  function quadFaces(a: number, b: number, c: number, d: number) {
    faces.push(a, b, c)
    faces.push(a, c, d)
  }
  function quad(a: Vec2, b: Vec2, c: Vec2, d: Vec2, lo: number, hi: number) {
    const n = p.length / 3
    p.push(a[0], lo, a[1])
    p.push(b[0], lo, b[1])
    p.push(c[0], hi, c[1])
    p.push(d[0], hi, d[1])
    quadFaces(n, n + 1, n + 2, n + 3)
  }
  function wall(a: Vec2, b: Vec2, h: number, base = -0.25) {
    if (length(a, b) > 0.004) quad(a, b, b, a, base, h)
  }
  // Short triangles avoid GJK precision loss on a single city-size cuboid.
  // Share vertices at cell edges so the capsule can traverse them smoothly.
  // Keep the original 8 m centre mesh. Larger outer cells share their
  // edges with the central grid so there is no gap at the old boundary.
  function axis(min: number, max: number, centreEnd: number) {
    const values: number[] = []
    for (
      let n = -448 - 32 * Math.ceil((-448 - min) / 32);
      n < max + 32;
      n += n >= -448 && n < centreEnd ? 8 : 32
    )
      values.push(n)
    return values
  }
  const xs = axis(cityBounds.west, cityBounds.east, 384)
  const zs = axis(cityBounds.north, cityBounds.south, 336)
  const nx = xs.length - 1
  for (let i = 0; i < zs.length; i++) {
    for (let j = 0; j < xs.length; j++) {
      const n = p.length / 3
      p.push(xs[j], 0, zs[i])
      if (i && j) quadFaces(n - nx - 2, n - 1, n, n - nx - 1)
    }
  }
  function loop(points: Vec2[], height: number) {
    for (const [i, a] of points.entries()) wall(a, points[(i + 1) % points.length], height)
  }
  // Clear the maximum jump (0.84 m) plus the controller's autostep
  // allowance (0.29 m) while leaving sight lines over the rails clear.
  // Slender triangles can lose a capsule contact immediately above
  // their internal diagonal. Keep the aspect ratio close to one.
  for (const [a, b] of perimeter) {
    const pieces = Math.ceil(length(a, b) / 3)
    let p = a
    for (let j = 1; j <= pieces; j++) {
      const v: Vec2 =
        j === pieces ? b : [a[0] + ((b[0] - a[0]) * j) / pieces, a[1] + ((b[1] - a[1]) * j) / pieces]
      wall(p, v, 1.25, -1.25)
      p = v
    }
  }
  // Reuse each vertex for adjacent faces, including detached arcade piers.
  function regionalRing(ring: Vec2[]) {
    const first = p.length / 3
    for (const [x, z] of ring) {
      p.push(x, -0.25, z)
      p.push(x, 5, z)
    }
    for (let i = 0; i < ring.length; i++) {
      const a = first + 2 * i,
        b = first + 2 * ((i + 1) % ring.length)
      quadFaces(a, b, b + 1, a + 1)
    }
  }
  for (const f of region.buildings) {
    regionalRing(collisionRing(f))
    f.holes?.forEach(regionalRing)
    stationPiers.get(f)?.forEach(regionalRing)
  }
  for (const { points, height } of regionalFurniture) {
    loop(points, height)
    quad(points[3], points[2], points[1], points[0], height, height)
  }
  for (const reserve of region.railReserves) {
    for (const ring of [reserve.points, ...(reserve.holes ?? [])]) loop(ring, 1.35)
  }
  // The glazed sides have their own standing obstacles. Leave the floor
  // open to walking, while blocking jumps through each low shelter roof.
  for (const { x, z, yaw } of andrewShelters) {
    const at = (u: number, v: number): Vec2 => [
      x + u * Math.cos(yaw) + v * Math.sin(yaw),
      z - u * Math.sin(yaw) + v * Math.cos(yaw),
    ]
    const roof = [
      at(-andrewHalfRoof, -0.18),
      at(andrewHalfRoof, -0.18),
      at(andrewHalfRoof, 1.53),
      at(-andrewHalfRoof, 1.53),
    ]
    const [a, b, c, d] = roof
    quad(a, b, c, d, 2.43, 2.43)
    quad(d, c, b, a, 2.57, 2.57)
    roof.forEach((point, i) => wall(point, roof[(i + 1) % 4], 2.57, 2.43))
  }
  for (const f of buildings) {
    if (f.tags.building === 'roof' && !f.id.startsWith('w400')) continue
    const h =
      f.id === 'w400160677' || f.id === 'w400160686'
        ? 2.58
        : f.tags.building === 'roof'
          ? 2.25
          : Math.max(5, Number(f.tags['building:levels'] || 3) * 3.4)
    for (const ring of [collisionRing(f), ...(f.holes ?? [])]) {
      const walk = walks[f.id]
      if (walk) {
        loop(walk.lower, walk.clearance)
        for (const [i, p] of ring.entries()) wall(p, ring[(i + 1) % ring.length], h, walk.clearance)
        continue
      }
      if (f.id === gibbsId) {
        for (const [i, a] of ring.entries())
          wallSegments(f.id, a, ring[(i + 1) % ring.length], (u, v, base) =>
            wall(u, v, h, base ? spring : -0.25)
          )
        for (const s of [-1, 1]) wall(...passageEdge(s * (gateRadius - 0.174)), spring)
        continue
      }
      if (f.id !== 'w164708972') {
        loop(ring, h)
        continue
      }
      // The porters' lodge forms a tunnel across Wilkins' Screen.
      const local = ([x, z]: Vec2) => z + 38.375 + 0.108 * (x + 17.705)
      for (const [i, a] of ring.entries()) {
        const b = ring[(i + 1) % ring.length]
        const cuts = [
          0,
          1,
          ...[-1.68, 1.68].map((v) => (v - local(a)) / (local(b) - local(a))).filter((t) => t > 0 && t < 1),
        ].sort((x, y) => x - y)
        const at = (t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
        for (let j = 1; j < cuts.length; j++) {
          const u = at(cuts[j - 1]),
            v = at(cuts[j])
          wall(u, v, h, Math.abs(local(u) + local(v)) < 3.36 ? 3.7 : -0.25)
        }
      }
      for (const dz of [-1.68, 1.68]) wall([-22.3, -37.88 + dz], [-13.1, -38.87 + dz], 4)
    }
  }
  for (const [a, b] of rails) wall(a, b, 1.03)
  wall(...xuFence, 1.23)
  wall(...parsonsGate, parsonsGateHeight)
  for (const line of channels) for (let i = 1; i < line.length; i++) wall(line[i - 1], line[i], 0.97)
  for (const f of city.walls.filter(visibleWall)) {
    const low = f.id === 'w95406723' || f.id === 'w95406726'
    const height = f.id === 'w166139327' ? 4.2 : low ? 0.62 : 1.48
    for (let i = 1; i < f.points.length; i++) wall(f.points[i - 1], f.points[i], height)
  }
  for (const f of bridges) {
    if (raised(f)) {
      deck(f, (a, b, c, d, l, h) => {
        quad(a, b, c, d, l, h)
        for (const [u, v] of [
          [a, d],
          [b, c],
        ])
          wall(u, v, Math.max(l, h) + 1.15)
      })
    } else if (f.tags.name) {
      const { point, w } = bridgeSection(f)
      for (const v of [-w, w]) wall(point(0, v), point(1, v), 1.12)
    }
  }
  // Test bank samples every 42 cm. Resolve each approach width once and
  // skip bridges outside the sample's easting before the distance test.
  const spans = bridges.map((f) => {
    const a = f.points[0],
      b = f.points[f.points.length - 1]
    const r = f.tags.name === 'Silver Street' ? 5.6 : roadWidth(f) * 0.5 + 0.52
    return { a, b, radiusSq: r ** 2, west: Math.min(a[0], b[0]) - r, east: Math.max(a[0], b[0]) + r }
  })
  function opening(x: number, z: number) {
    if (Math.abs(x - dock.x) < 3.25 && Math.hypot(x - dock.x, z - dock.z) < 3.25) return true
    if (regionalCrossing(x, z, 0.84)) return true
    for (const span of spans)
      if (x >= span.west && x <= span.east && nearest(x, z, span.a, span.b) < span.radiusSq) return true
    return false
  }
  for (const f of waterAreas) {
    for (const [i, a] of f.points.entries()) {
      const b = f.points[(i + 1) % f.points.length],
        n = Math.ceil(length(a, b) / 0.42)
      let from = a
      for (let j = 0; j < n; j++) {
        const t = (j + 0.5) / n
        if (!opening(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)) continue
        wall(from, [a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n], 1.5)
        from = [a[0] + ((b[0] - a[0]) * (j + 1)) / n, a[1] + ((b[1] - a[1]) * (j + 1)) / n]
      }
      wall(from, b, 1.5)
    }
  }
  function barrier(x: number, z: number, r: number, h: number) {
    loop(
      Array.from(
        { length: 10 },
        (_, i): Vec2 => [x + r * Math.sin(0.2 * Math.PI * i), z + r * Math.cos(0.2 * Math.PI * i)]
      ),
      h
    )
  }
  for (const [x, z] of cafe) barrier(x, z, 0.5, 0.76)
  for (const { x, z } of chairs) barrier(x, z, 0.245, 0.81)
  barrier(...fountain, 1.95, 1.36)
  for (const { pos, r, h } of marketFurniture) barrier(...pos, r, h)
  for (const t of allTrees) barrier(...t.point, 0.17, 3)
  for (const { pos, r, h } of sidneyFurniture) barrier(...pos, r, h)
  for (const { pos, r, h } of streetObstacles) barrier(...pos, r, h)
  // Raised strips alongside the Parade. Their upper surfaces coincide
  // with the bevelled stone kerb in Streets.ts.
  const road = streetAxes.find((r) => r.id === 'w3993048')!
  for (let i = 1; i < road.points.length; i++) {
    const a = road.points[i - 1],
      b = road.points[i],
      angle = yawOf(a, b)
    const shift = (p: Vec2, w: number): Vec2 => [p[0] + w * Math.sin(angle), p[1] + w * Math.cos(angle)]
    for (const sign of [-1, 1]) {
      const w = (sign * roadWidth(road)) / 2
      quad(shift(a, w - 0.09), shift(a, w + 0.11), shift(b, w + 0.11), shift(b, w - 0.09), 0.046, 0.046)
    }
  }
  return { vertices: p.finish(), indices: faces.finish() }
}

// Keep the geometry interface used by the walk audits and reconstruction tests.
export function collisionSurface() {
  const { vertices, indices } = collisionTrimesh()
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3))
  geometry.setIndex(new THREE.BufferAttribute(indices, 1))
  return geometry
}
