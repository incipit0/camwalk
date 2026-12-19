import { allTrees } from '../geo/trees'
import { xuFence } from '../geo/xuZhimo'
import { parsonsGate, parsonsGateHeight } from '../geo/coreJunctions'
import { anchorSteps, bridgeSection, deckSteps, raised, camDeckHeight } from './bridgeProfile'
import { southLanding, southOpening } from './southLanding'
import { rails, channels } from './causeway'
import { sidneyFurniture } from './SidneyPaving'
import { streetObstacles } from './fixtures'
import { gibbsId, gateRadius, spring, passageEdge, wallSegments } from './blocks/gibbsPassage'
import { walks } from './coveredWalks'
import * as THREE from 'three'
import { city, type Vec2, type Feature } from '../geo'
import { cityBounds, dock, dockPoint, millGate, millPoint, millLanding } from '@camwalk/shared'
import { perimeter } from './Perimeter'
import { region } from '../geo/region'
import { regionalCrossing, regionalFurniture, waterAreas } from './streetPlan'
import { stationPiers } from './stationAccess'
import { andrewHalfRoof, andrewShelters } from './AndrewStops'
import { bridges, buildings, collisionRing, streetAxes, roadWidth, nearest, length, yawOf } from './streetPlan'

export { bridgeSection, woodenRise, raised } from './bridgeProfile'

export { dock }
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

export function deck(
  f: Feature,
  segment: (a: Vec2, b: Vec2, c: Vec2, d: Vec2, low: number, high: number, t: number, u: number) => void
) {
  const { point, w, height, approach } = bridgeSection(f)
  for (let i = -approach; i < deckSteps + approach; i++) {
    const t = i / deckSteps,
      u = (i + 1) / deckSteps
    segment(point(t, -w), point(t, w), point(u, w), point(u, -w), height(t), height(u), t, u)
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
  function loop(points: Vec2[], height: number, base?: number) {
    for (const [i, a] of points.entries()) wall(a, points[(i + 1) % points.length], height, base)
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
    if (!raised(f)) continue
    const { soffit } = bridgeSection(f)
    deck(f, (a, b, c, d, l, h, t, u) => {
      quad(a, b, c, d, l, h)
      const approach = t < 0 || u > 1
      // The sides of the arch end at the soffit, clear of the river.
      // The short road approaches have solid retaining walls to ground.
      for (const [start, end] of [
        [a, d],
        [b, c],
      ]) {
        const n = p.length / 3
        p.push(start[0], approach ? -0.25 : soffit(t), start[1])
        p.push(end[0], approach ? -0.25 : soffit(u), end[1])
        p.push(end[0], h + (approach ? 0 : 1.15), end[1])
        p.push(start[0], l + (approach ? 0 : 1.15), start[1])
        quadFaces(n, n + 1, n + 2, n + 3)
      }
    })
  }
  // A continuous slope under the treads avoids snagging the capsule
  // on every riser when descending to the Anchor landing.
  const { side, rise } = anchorSteps
  quad(side(-1, 0), side(1, 0), side(1, 1), side(-1, 1), rise, 0)
  for (const s of [-1, 1]) wall(side(s, 0), side(s, 1), rise + 0.95)
  // Test bank samples every 42 cm. Resolve each approach width once and
  // skip bridges outside the sample's easting before the distance test.
  const spans = bridges.map((f) => {
    const a = f.points[0],
      b = f.points[f.points.length - 1]
    const r = f.tags.name === 'Silver Street' ? 5.6 : roadWidth(f) * 0.5 + 0.52
    return { a, b, radiusSq: r ** 2, west: Math.min(a[0], b[0]) - r, east: Math.max(a[0], b[0]) + r }
  })
  const { u, halfWidth, ramp, height, edge } = millGate
  const [gateX, gateZ] = millPoint(u, 0.32) // mapped bank of r1943297
  const dc = Math.cos(dock.yaw),
    ds = Math.sin(dock.yaw)
  function opening(x: number, z: number) {
    if (southOpening(x, z)) return true
    // Remove the bank wall only where the Anchor's long deck overlaps it.
    const dx = x - dock.x,
      dz = z - dock.z
    const along = dx * dc - dz * ds
    if (along > dock.left && along < dock.right && Math.abs(dx * ds + dz * dc) < dock.edge) return true
    if (Math.abs(x - gateX) < halfWidth && (x - gateX) ** 2 + (z - gateZ) ** 2 < halfWidth ** 2) return true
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
  // Mill Lane's short ramp and pontoon. The outer edge keeps pedestrians
  // clear of the water even when the hire boat has left the berth.
  const left = (v: number) => millPoint(u - halfWidth, v)
  const right = (v: number) => millPoint(u + halfWidth, v)
  quad(left(ramp), right(ramp), right(0), left(0), 0, height)
  const end = millLanding.length
  quad(millPoint(0, 0), millPoint(end, 0), millPoint(end, edge), millPoint(0, edge), height, height)
  for (const side of [left, right]) wall(side(ramp), side(0), 1.6)
  wall(millPoint(0, 0), left(0), 1.6)
  wall(right(0), millPoint(end, 0), 1.6)
  for (const a of [0, end]) wall(millPoint(a, 0), millPoint(a, edge), 1.6)
  wall(millPoint(0, edge), millPoint(end, edge), 1.6)

  // The Anchor has a square head at the steps and a narrower east arm.
  for (const [a, b, v] of [
    [dock.left, dock.corner, -dock.edge],
    [dock.corner, dock.right, dock.apron],
  ]) {
    quad(
      dockPoint(a, v),
      dockPoint(a, dock.edge),
      dockPoint(b, dock.edge),
      dockPoint(b, v),
      dock.height,
      dock.height
    )
  }
  wall(dockPoint(dock.left, -dock.edge), dockPoint(dock.left, dock.edge), 1.6)
  wall(dockPoint(dock.left, dock.edge), dockPoint(dock.right, dock.edge), 1.6)
  wall(dockPoint(dock.right, dock.edge), dockPoint(dock.right, dock.apron), 1.6)
  southLanding(quad, wall)
  function barrier(x: number, z: number, r: number, h: number, base?: number) {
    loop(
      Array.from(
        { length: 10 },
        (_, i): Vec2 => [x + r * Math.sin(0.2 * Math.PI * i), z + r * Math.cos(0.2 * Math.PI * i)]
      ),
      h,
      base
    )
  }
  for (const [x, z] of cafe) barrier(x, z, 0.5, 0.76)
  for (const { x, z } of chairs) barrier(x, z, 0.245, 0.81)
  barrier(...fountain, 1.95, 1.36)
  for (const { pos, r, h } of marketFurniture) barrier(...pos, r, h)
  for (const t of allTrees) barrier(...t.point, 0.17, 3)
  for (const { pos, r, h } of sidneyFurniture) barrier(...pos, r, h)
  // Only the deck carries the Silver Street benches, piers and cart.
  for (const { pos, r, h } of streetObstacles) barrier(...pos, r, h, (camDeckHeight(...pos) ?? 0) - 0.25)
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
