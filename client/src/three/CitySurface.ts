import { allTrees } from '../geo/trees'
import { xuFence } from '../geo/xuZhimo'
import { parsonsGate, parsonsGateHeight } from '../geo/coreJunctions'
import { anchorSteps, bankApron, bankOpening, bridgeSection, deckSteps, raised } from './bridgeProfile'
import { grantaPlinth, southLanding, southOpening } from './southLanding'
import { rails, railTop, channels, hostelSlip } from './causeway'
import { terrainBreaks } from './terrainDrape'
import { sidneyFurniture } from './SidneyPaving'
import { universityBays } from './SouthPaving'
import { arcadeFrontLevel, arcadeLip, arcadePoint, arcadeSoffit, lobbyDepth, lobbyWidth } from './arcadePlan'
import { hiltonDoors, hiltonPoint, hiltonPorch } from './hiltonPlan'
import { streetObstacles } from './fixtures'
import { gibbsId, gateRadius, spring, passageEdge, wallSegments } from './blocks/gibbsPassage'
import { walks } from './coveredWalks'
import * as THREE from 'three'
import type Rapier from '@dimforge/rapier3d-compat'
import { city, type Vec2, type Feature } from '../geo'
import {
  anchorPorch,
  anchorTerraces,
  dock,
  dockPoint,
  millGate,
  millPoint,
  millLanding,
  millQuay,
  millQuayAt,
  millQuayFaces,
  millQueue,
  millCheeks,
  millOfficeWall,
  millOffice,
  millParapet,
  millPavement,
  millPavingLevel,
  millStair,
  millStairPoint,
  terrainHeight,
} from '@camwalk/shared'
import { terrainMesh, fieldDescriptor, type TerrainField } from './terrainMesh'
import { eachPavementTriangle } from './pavementHeight'
import { walkHeight } from './walkHeight'
import { waterBoundary } from './waterBoundary'
import { forEachRegionalDeck, placedWays, regionalDeck, regionalDeckHeight } from './regional/bridgeDecks'
import { overhead, tallWalls } from './regional/openings'
import { groundRailLimits, riversideWalk, roadSection } from './regional/roadSection'
import { railFenceJoins } from './regional/railBoundary'
import { classicsLink } from './regional/classicsLink'
import { johnsCoping } from './regional/johnsRails'
import { perimeter } from './Perimeter'
import { region } from '../geo/region'
import { closedSteps, onWater, regionalCrossing, regionalFurniture, waterAreas } from './streetPlan'
import { headroom, openGround } from './regional/estatePlan'
import { homeGround } from './homeGround'
import { addNearGround } from './nearGround'
import { foundationLevel } from './foundations'
import { stationPiers } from './stationAccess'
import { andrewHalfRoof, andrewShelters } from './AndrewStops'
import { bridges, buildings, collisionRing, nevileGate, roadWidth, nearest, length } from './streetPlan'

export { bridgeSection, woodenRise, raised } from './bridgeProfile'

export { dock }
export const fountain: Vec2 = [108.7, -152.44]
// Keep both boxes on the church footway as in Geograph 5030770.
// The mapped n66556231 sits in the lane. Its 1.02 m setback is estimated.
export const marketPillars: Vec2[] = [
  [81.78, -131.92],
  [81.56, -130.55],
]
export const marketFurniture: { pos: Vec2; r: number; h: number }[] = [
  ...marketPillars.map((pos) => ({ pos, r: 0.31, h: 1.38 })),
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
function meshBuffer<T extends Float32Array | Uint32Array>(Type: new (length: number) => T, terrain: T) {
  // A vertex or triangle always fits within one page.
  const capacity = 3 * 16384
  let page = new Type(capacity)
  const pages: T[] = [page]
  let cursor = 0
  return {
    get length() {
      return terrain.length + (pages.length - 1) * capacity + cursor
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
    // Paving arrives as pairs of triangles sharing a diagonal, often
    // also sharing the previous strip's outer edge. Scan only the last
    // few vertices in this page, with the same precision as Rapier.
    vertex(point: [number, number, number]) {
      const x = Math.fround(point[0]),
        y = Math.fround(point[1]),
        z = Math.fround(point[2])
      const end = this.length
      for (let i = cursor - 3; i >= 0 && cursor - i <= 24; i -= 3)
        if (page[i] === x && page[i + 1] === y && page[i + 2] === z) return (end - cursor + i) / 3
      this.push(x, y, z)
      return end / 3
    },
    finish() {
      const used = this.length
      const data = new Type(used)
      data.set(terrain)
      for (const [i, page] of pages.entries()) {
        const offset = terrain.length + i * capacity
        data.set(page.subarray(0, used - offset), offset)
      }
      return data
    },
  }
}

// Use the same mapped edges as the visual model. Keep rendering details
// (sills, flowers, roof tracery) out of the broad phase. Dense detail
// can then stream in and out without ever changing a physical boundary.
export function collisionTrimesh(fields?: TerrainField[]) {
  // Use the terrain indices directly. The cut along the Cam leaves the
  // navigable channel clear below each bridge, including the low banks.
  const ground = terrainMesh(true, fields)
  const p = meshBuffer(Float32Array, ground.vertices),
    faces = meshBuffer(Uint32Array, ground.indices)
  const bankVertices = meshBuffer(Float32Array, new Float32Array(0))
  const bankFaces = meshBuffer(Uint32Array, new Uint32Array(0))
  const cityMesh = { points: p, indices: faces }
  const bankMesh = fields ? { points: bankVertices, indices: bankFaces } : cityMesh
  function quadFaces(a: number, b: number, c: number, d: number, indices = faces) {
    indices.push(a, b, c)
    indices.push(a, c, d)
  }
  function quad(a: Vec2, b: Vec2, c: Vec2, d: Vec2, lo: number, hi: number) {
    const n = p.length / 3
    p.push(a[0], lo, a[1])
    p.push(b[0], lo, b[1])
    p.push(c[0], hi, c[1])
    p.push(d[0], hi, d[1])
    quadFaces(n, n + 1, n + 2, n + 3)
  }
  function absoluteWall(a: Vec2, b: Vec2, h: number, base = -0.25, endHeight = h, endBase = base) {
    if (length(a, b) <= 0.004) return
    const n = p.length / 3
    p.push(a[0], base, a[1])
    p.push(b[0], endBase, b[1])
    p.push(b[0], endHeight, b[1])
    p.push(a[0], h, a[1])
    quadFaces(n, n + 1, n + 2, n + 3)
  }
  function landingGuard(a: Vec2, b: Vec2, height: number) {
    if (length(a, b) <= 0.004) return
    const { points, indices } = bankMesh
    const n = points.length / 3
    points.push(a[0], -0.25, a[1])
    points.push(b[0], -0.25, b[1])
    points.push(b[0], height, b[1])
    points.push(a[0], height, a[1])
    quadFaces(n, n + 1, n + 2, n + 3, indices)
  }
  // Keep the bottom buried along rising streets. Split long fences so
  // they follow a change of grade between their mapped endpoints.
  function wall(
    a: Vec2,
    b: Vec2,
    h: number,
    base = -0.25,
    spacing: number | 'terrain' = 8,
    { points, indices } = cityMesh
  ) {
    const len = length(a, b)
    if (len <= 0.004) return
    function post(t: number) {
      const x = a[0] + (b[0] - a[0]) * t
      const z = a[1] + (b[1] - a[1]) * t
      const y = terrainHeight(x, z)
      const n = points.length / 3
      points.push(x, y + base, z)
      points.push(x, y + h, z)
      if (t > 0) quadFaces(n - 2, n, n + 1, n - 1, indices)
    }
    post(0)
    if (spacing === 'terrain') {
      terrainBreaks({ x: a[0], z: a[1] }, { x: b[0], z: b[1] }, post)
    } else {
      const pieces = Math.ceil(len / spacing)
      for (let i = 1; i < pieces; i++) post(i / pieces)
    }
    post(1)
  }
  function loop(points: Vec2[], height: number, base?: number) {
    for (const [i, a] of points.entries()) wall(a, points[(i + 1) % points.length], height, base)
  }
  // Clear the maximum jump (0.84 m) plus the controller's autostep
  // allowance (0.29 m) while leaving sight lines over the rails clear.
  // Slender triangles can lose a capsule contact immediately above
  // their internal diagonal. Keep the aspect ratio close to one.
  for (const [a, b] of perimeter) wall(a, b, 1.25, -1.25, 3)
  // Reuse each vertex for adjacent faces, including detached arcade piers.
  // Sweeps can miss a thin triangle across a long facade. Split only long
  // walls, interpolating their original top and bottom without changing grade.
  const wallSpan = 24
  function regionalRing(ring: Vec2[], height = 5) {
    const first = p.length / 3
    for (let i = 0; i < ring.length; i++) {
      const [x, z] = ring[i]
      const y = terrainHeight(x, z)
      p.push(x, y - 0.5, z)
      p.push(x, y + height, z)
      const [u, v] = ring[(i + 1) % ring.length]
      const d2 = (u - x) ** 2 + (v - z) ** 2
      if (d2 <= wallSpan ** 2) continue
      const count = Math.ceil(Math.sqrt(d2) / wallSpan)
      const dy = terrainHeight(u, v) - y
      for (let j = 1; j < count; j++) {
        const t = j / count,
          a = x + (u - x) * t,
          b = z + (v - z) * t,
          h = y + dy * t
        p.push(a, h - 0.5, b)
        p.push(a, h + height, b)
      }
    }
    const end = p.length / 3
    for (let a = first; a < end; a += 2) {
      const b = a + 2 === end ? first : a + 2
      quadFaces(a, b, b + 1, a + 1)
    }
  }
  for (const f of region.buildings) {
    // The stairs and the ground below the bridges of these flats are open, and so
    // are the passages of some homes. The storey above starts at their clear height.
    const open = openGround.get(f)
    if (open) {
      open.solid.forEach((ring) => regionalRing(ring))
      if (open.ceilings.length)
        for (const [i, a] of f.points.entries()) wall(a, f.points[(i + 1) % f.points.length], 5, headroom)
      const y = foundationLevel(f) + headroom
      for (const [a, b, c, d] of open.ceilings) quad(a, b, c, d, y, y)
      continue
    }
    regionalRing(collisionRing(f), tallWalls.get(f.id))
    f.holes?.forEach((ring) => regionalRing(ring))
    stationPiers.get(f)?.forEach((ring) => regionalRing(ring))
  }
  const stairGuards: number[] = []
  // These faces constrain the controller. Camera queries ignore sensors.
  function guardWall([x, z]: Vec2, [u, v]: Vec2, top: number, base: number, end = base) {
    stairGuards.push(x, base, z, u, end, v, u, top, v)
    stairGuards.push(x, base, z, u, top, v, x, top, z)
  }
  // The steps on these closed facades are too shallow for the capsule
  // to settle on. Keep its centre clear while the camera looks over them.
  for (const { points } of closedSteps) {
    const [a, , c] = points
    const y = walkHeight((a[0] + c[0]) / 2, (a[1] + c[1]) / 2)
    points.forEach((p, i) => guardWall(p, points[(i + 1) % 4], y + 1.25, y - 0.25))
  }
  for (const f of regionalFurniture) {
    const { points, height } = f
    const [a, b, c, d] = points
    const x = (a[0] + c[0]) / 2,
      z = (a[1] + c[1]) / 2
    // Racks below a deck stand on the ground under it.
    const y = 'level' in f && f.level === 'ground' ? terrainHeight(x, z) : walkHeight(x, z)
    points.forEach((point, i) => absoluteWall(point, points[(i + 1) % 4], y + height, y - 0.25))
    quad(d, c, b, a, y + height, y + height)
  }
  for (const reserve of region.railReserves) {
    for (const ring of [reserve.points, ...(reserve.holes ?? [])]) loop(ring, 1.35)
  }
  for (const [a, b] of railFenceJoins) wall(a, b, 1.35)
  function shelter(roof: Vec2[], low: number, high: number) {
    const [a, b, c, d] = roof
    quad(a, b, c, d, low, low)
    quad(d, c, b, a, high, high)
    roof.forEach((point, i) => absoluteWall(point, roof[(i + 1) % 4], high, low))
  }
  shelter(classicsLink.points, classicsLink.low, classicsLink.high)
  for (const { roof, low, high } of overhead) shelter(roof, low, high)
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
    const y = walkHeight(x, z)
    shelter(roof, y + 2.43, y + 2.57)
  }
  // The Hilton roof and all three doors follow the street, well above
  // the hotel's median foundation. Protect the vaults from the camera.
  const { posts, width, depth, offset, thickness, centre } = hiltonPorch
  const dropOff = walkHeight(...hiltonPoint(5, posts)) + centre - thickness / 2
  const porchHalf = width / 2,
    porchEnd = offset + depth / 2
  for (let i = 1; i < hiltonDoors.length; i++)
    absoluteWall(hiltonDoors[i - 1], hiltonDoors[i], dropOff, dropOff - 3.6)
  shelter(
    [
      hiltonPoint(-porchHalf, 0),
      hiltonPoint(porchHalf, 0),
      hiltonPoint(porchHalf, porchEnd),
      hiltonPoint(-porchHalf, porchEnd),
    ],
    dropOff,
    dropOff + 1.52
  )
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
  // The glazed doors and returns belong to the footprint. Close the
  // ceiling and its outer edge to the camera above the walkable recess.
  const lobbyLeft = arcadePoint(-lobbyWidth, arcadeLip)
  const lobbyRight = arcadePoint(lobbyWidth, arcadeLip)
  const ceiling = arcadeFrontLevel() + arcadeSoffit
  quad(
    lobbyRight,
    lobbyLeft,
    arcadePoint(-lobbyWidth, -lobbyDepth),
    arcadePoint(lobbyWidth, -lobbyDepth),
    ceiling,
    ceiling
  )
  absoluteWall(lobbyLeft, lobbyRight, ceiling + 6, ceiling)
  // At the University Centre the upper storeys project over the pavement.
  // Leave the full ground-floor recess open below the soffit.
  for (const { a, b, left, right, low, high } of universityBays) {
    quad(a, b, right, left, low, low)
    absoluteWall(a, left, high, low)
    absoluteWall(left, right, high, low)
    absoluteWall(right, b, high, low)
  }
  // These island crossings and the riverside walkway follow the ground, so they have no deck walls.
  // Carry each handrail along both stair flights. At the bend allow another
  // 18 cm for a capsule turning the corner in the narrow path.
  for (const f of region.roads) {
    if (!riversideWalk(f) && !['w143469267', 'w143469277', 'w143469285', 'w143469289'].includes(f.id)) continue
    for (let i = 0; i + 1 < f.points.length; i++) {
      if (regionalDeck(f, i)) continue
      const { point, half, d } = roadSection(f, i)
      const offset = half + (f.id === 'w143469267' ? 0.28 : 0.1)
      for (const side of [-1, 1]) {
        const limits = groundRailLimits(f, i, side, d)
        if (!limits) continue
        const [x, , z] = point(limits[0], side * offset, 0)
        const [u, , v] = point(limits[1], side * offset, 0)
        wall([x, z], [u, v], 1.5, -0.25, riversideWalk(f) ? 'terrain' : 8)
      }
    }
  }
  // The causeway rail crosses a series of shallow dips. Its collision
  // edge follows every change of grade, including near the end posts.
  for (const [a, b] of rails) wall(a, b, railTop, -0.25, 'terrain')
  for (const [a, b] of hostelSlip.rails) wall(a, b, 0.93, -0.25, 'terrain')
  wall(...xuFence, 1.23)
  wall(...parsonsGate, parsonsGateHeight)
  for (const line of channels) for (let i = 1; i < line.length; i++) wall(line[i - 1], line[i], 0.97)
  for (const f of city.walls.filter(visibleWall)) {
    if (f === nevileGate) {
      loop(collisionRing(f), 3.94)
      continue
    }
    if (f.id === 'w158932507') {
      // Match the coping chord at St John's. A sensor above the stone
      // keeps the jump guard without pulling in the chase camera.
      const [a, b] = f.points
      const h = terrainHeight(...a) + johnsCoping.top
      const rise = terrainHeight(...b) + johnsCoping.top - h
      const spans = Math.ceil(length(a, b) / 4)
      let prev = a,
        top = h
      for (let i = 1; i <= spans; i++) {
        const t = i / spans
        const next: Vec2 = [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])]
        const end = h + t * rise
        absoluteWall(prev, next, top, top - 1, end, end - 1)
        guardWall(prev, next, Math.max(top, end) + 0.76, top, end)
        prev = next
        top = end
      }
      continue
    }
    const low = f.id === 'w95406723' || f.id === 'w95406726'
    const height = f.id === 'w166139327' ? 4.2 : low ? 0.62 : 1.48
    for (let i = 1; i < f.points.length; i++) wall(f.points[i - 1], f.points[i], height)
    // The centreline stops the player at the Granta Place rail, but a
    // low camera reaches the coping first. Follow both plinth faces.
    if (f.id === grantaPlinth.id) {
      const [a, b] = f.points
      const { width, base, top, spacing } = grantaPlinth
      const s = width / (2 * length(a, b))
      const dx = (b[1] - a[1]) * s
      const dz = (a[0] - b[0]) * s
      for (const side of [-1, 1]) {
        const offset = ([x, z]: Vec2): Vec2 => [x + side * dx, z + side * dz]
        wall(offset(a), offset(b), top, base, spacing)
      }
    }
  }
  // A downhill jump puts even the centre of the capsule's lower
  // sphere above a 1.15 m rail. Continue the bank guard at its full
  // height across each span, below standing eye level.
  const bridgeRail = 1.5
  for (const f of bridges) {
    if (!raised(f)) continue
    const { soffit } = bridgeSection(f)
    const apron = bankApron(f)
    if (apron) {
      const { a, b, c, d, y, end } = apron
      quad(a, b, c, d, y, end)
      absoluteWall(a, d, y + bridgeRail, -0.25, end + bridgeRail)
      absoluteWall(b, c, y + bridgeRail, -0.25, end + bridgeRail)
    }
    deck(f, (a, b, c, d, l, h, t, u) => {
      quad(a, b, c, d, l, h)
      const approach = t < 0 || u > 1
      // A camera swinging up from a punt meets the underside before
      // the road. Keep the ceiling between the abutments only.
      if (!approach) quad(b, a, d, c, soffit(t), soffit(u))
      // The sides of the arch end at the soffit, clear of the river.
      // The short road approaches have solid retaining walls to ground.
      for (const [start, end] of [
        [a, d],
        [b, c],
      ]) {
        const rail = approach ? 0 : bridgeRail
        absoluteWall(
          start,
          end,
          l + rail,
          approach ? terrainHeight(...start) - 0.25 : soffit(t),
          h + rail,
          approach ? terrainHeight(...end) - 0.25 : soffit(u)
        )
      }
    })
  }
  // The regional decks include their approaches. Leave the ground
  // below them open for towpaths and make the soffit a real ceiling.
  const wetSteps: { foot: Vec2; top: number }[] = []
  forEachRegionalDeck((a, b, c, d, way, rails, under, cover) => {
    const corners = [a, b, c, d]
    const n = p.length / 3
    for (const point of corners) p.push(...point)
    quadFaces(n, n + 1, n + 2, n + 3)
    corners.forEach(([x, , z], i) => p.push(x, under[i], z))
    quadFaces(n + 4, n + 7, n + 6, n + 5)
    if (cover) {
      for (const [x, y, z] of corners) p.push(x, y + cover, z)
      quadFaces(n + 8, n + 11, n + 10, n + 9)
    }
    if (!rails) return
    // As on the central bridges, allow for downhill jumps and
    // autostep. Covered passages extend all the way to the ceiling.
    const rail = cover || 1.5
    function edge(i: number, j: number) {
      const start = corners[i],
        end = corners[j]
      absoluteWall([start[0], start[2]], [end[0], end[2]], start[1] + rail, under[i], end[1] + rail, under[j])
      // A raised square has flights on several sides. A jump from the top of one
      // passes well above the rails of its landing and of the ramp beside it.
      if (placedWays.has(way.id) && !cover)
        guardWall(
          [start[0], start[2]],
          [end[0], end[2]],
          Math.max(start[1], end[1]) + rail + 3,
          start[1] + rail,
          end[1] + rail
        )
      // A downhill jump can clear a descending handrail. Guard flights
      // at the water and beside the retaining wall on Hills Road.
      if (way.tags.highway === 'steps') {
        const [low, high] = start[1] < end[1] ? [start, end] : [end, start]
        const wet = onWater(low[0], low[2], 0)
        if (high[1] > low[1] + 0.01 && (wet || way.id === 'w108856416')) {
          const top = high[1] + rail
          stairGuards.push(high[0], top, high[2], low[0], low[1] + rail, low[2], low[0], top, low[2])
          if (wet) wetSteps.push({ foot: [low[0], low[2]], top })
        }
      }
    }
    if (rails & 1) edge(0, 3)
    if (rails & 2) edge(1, 2)
    if (rails & 4) edge(0, 1)
  })
  // A continuous slope under the treads avoids snagging the capsule
  // on every riser when descending to the Anchor landing.
  const { side, rise, foot } = anchorSteps
  quad(side(-1, 0), side(1, 0), side(1, 1), side(-1, 1), rise, foot)
  for (const s of [-1, 1]) absoluteWall(side(s, 0), side(s, 1), rise + 0.95, -0.25, foot + 0.95)
  // A circular cut around the centreline endpoint also removes the
  // bank behind the parapet at King's. Cut only across the real deck
  // width. Allow 25 cm along the span for survey skew and sample error
  // (42 cm pitch), less than the radius of a walking character.
  const spans = bridges.map((f) => {
    if (raised(f)) return bankOpening(f)
    const a = f.points[0],
      b = f.points[f.points.length - 1]
    const r = roadWidth(f) * 0.5 + 0.52
    return {
      west: Math.min(a[0], b[0]) - r,
      east: Math.max(a[0], b[0]) + r,
      covers: (x: number, z: number) => nearest(x, z, a, b) < r ** 2,
    }
  })
  const { u, halfWidth, ramp, height, edge } = millGate
  const [gateX, gateZ] = millPoint(u, 0.32) // mapped bank of r1943297
  const dc = Math.cos(dock.yaw),
    ds = Math.sin(dock.yaw)
  const flatCrossing = (way: Feature) => !regionalDeck(way, 0)
  function meetsBank(x: number, z: number) {
    const y = regionalDeckHeight(x, z)
    return y !== undefined && y - terrainHeight(x, z) < 1.8
  }
  function opening(x: number, z: number) {
    if (southOpening(x, z) || millQuayAt(x, z)) return true
    // Remove the bank wall only where the Anchor's long deck overlaps it.
    const dx = x - dock.x,
      dz = z - dock.z
    const along = dx * dc - dz * ds
    if (along > dock.left && along < dock.right && Math.abs(dx * ds + dz * dc) < dock.edge) return true
    if (Math.abs(x - gateX) < halfWidth && (x - gateX) ** 2 + (z - gateZ) ** 2 < halfWidth ** 2) return true
    // Keep the bank below a tall bridge to protect the towpath. Only
    // cut the wall where it would actually obstruct the upper deck.
    if (regionalCrossing(x, z, 0.84)) {
      if (regionalCrossing(x, z, 0.84, flatCrossing)) return true
      // Allow half a bank sample for the small offset between a mapped
      // abutment and the actual water outline, e.g. at Wren Bridge.
      if (
        meetsBank(x, z) ||
        meetsBank(x - 0.21, z) ||
        meetsBank(x + 0.21, z) ||
        meetsBank(x, z - 0.21) ||
        meetsBank(x, z + 0.21)
      )
        return true
    }
    for (const span of spans) if (x >= span.west && x <= span.east && span.covers(x, z)) return true
    return false
  }
  function bank(a: Vec2, b: Vec2) {
    if (length(a, b) <= 0.004) return
    wall(a, b, 1.5, -0.25, 8, bankMesh)
    // A running jump can carry beyond the last tread before landing.
    // Continue the same controller-only guard over the adjoining bank.
    for (const { foot, top } of wetSteps) {
      if (nearest(...foot, a, b) > 1) continue
      const h = terrainHeight(...a) + 1.5,
        k = terrainHeight(...b) + 1.5
      guardWall(a, b, top, h, k)
    }
  }
  for (const { a, b } of waterBoundary(waterAreas)) {
    const n = Math.ceil(length(a, b) / 0.42)
    let from = a
    for (let j = 0; j < n; j++) {
      const t = (j + 0.5) / n
      if (!opening(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)) continue
      bank(from, [a[0] + ((b[0] - a[0]) * j) / n, a[1] + ((b[1] - a[1]) * j) / n])
      from = [a[0] + ((b[0] - a[0]) * (j + 1)) / n, a[1] + ((b[1] - a[1]) * (j + 1)) / n]
    }
    bank(from, b)
  }
  // The Mill Lane stair follows w165371914. Keep the raised approaches
  // separate from the level landing, leaving the walk north along the
  // Laundress Lane building open between the retaining wall and hire rail.
  const { top, half, apron } = millStair
  const [a, b] = millQuay
  const south = millStairPoint(top, -half)
  const north = millStairPoint(top, half)
  quad(south, north, b, a, apron, height)
  const guard = apron + 1.5
  // Fill the retained upper pavement back to the carriageway.
  const paved = ([x, z]: Vec2) => p.vertex([x, millPavingLevel(z), z])
  for (const [a, b, c] of millPavement) faces.push(paved(a), paved(b), paved(c))
  absoluteWall(millQuay[millQuay.length - 1], millQueue[3], guard)

  const low = ([x, z]: Vec2) => p.vertex([x, height, z])
  for (const [a, b, c] of millQuayFaces) faces.push(low(a), low(b), low(c))
  const [corner, outside, inside, hatch] = millQueue
  quad(corner, outside, inside, hatch, height, height)
  // A sprint jump from the top of the stair can clear both rails of
  // the hire walk. Leave the camera free to look out over the water.
  function millRail(a: Vec2, b: Vec2, h = 1.6, end = h) {
    absoluteWall(a, b, h, -0.25, end)
    guardWall(a, b, guard, h, end)
  }
  // Let the arm see over the coping on the stairs and street.
  for (const line of [...millCheeks, millOfficeWall]) {
    for (let i = 1; i < line.length; i++) {
      const a = line[i - 1],
        b = line[i]
      const w = length(a, b)
      const dx = (b[1] - a[1]) / w,
        dz = (a[0] - b[0]) / w
      const inset = ([x, z]: Vec2, width: number): Vec2 => [x + dx * width, z + dz * width]
      // The back and coping are visible to cameras pitched up from
      // the road, even when the arm never crosses the stair-side wall.
      const { width, coping, height } = millParapet
      const ay = millPavingLevel(a[1]),
        by = millPavingLevel(b[1])
      absoluteWall(inset(a, width), inset(b, width), ay + height, ay - 0.08, by + height, by - 0.08)
      millRail(a, b, ay + height, by + height)
      const lip = (width + coping) / 2
      quad(inset(a, lip), a, b, inset(b, lip), ay + height, by + height)
    }
  }
  const { x: mx, z: mz, roofWidth, roofDepth, top: roof } = millOffice
  const r = roofWidth / 2,
    s = roofDepth / 2
  const office: Vec2[] = [
    [mx - r, mz - s],
    [mx - r, mz + s],
    [mx + r, mz + s],
    [mx + r, mz - s],
  ]
  quad(office[0], office[1], office[2], office[3], roof, roof)
  office.forEach((a, i) => absoluteWall(a, office[(i + 1) % 4], roof, height))
  millRail(millPoint(0, 0), corner)
  millRail(corner, outside)
  millRail(outside, inside)
  absoluteWall(inside, hatch, guard)

  // Keep a single level entrance onto the long pontoon.
  const left = (v: number) => millPoint(u - halfWidth, v)
  const right = (v: number) => millPoint(u + halfWidth, v)
  quad(left(ramp), right(ramp), right(0), left(0), height, height)
  const end = millLanding.length
  quad(millPoint(0, 0), millPoint(end, 0), millPoint(end, edge), millPoint(0, edge), height, height)
  for (const side of [left, right]) millRail(side(ramp), side(0))
  millRail(millPoint(0, 0), left(0))
  millRail(right(0), millPoint(end, 0))
  for (const a of [0, end]) millRail(millPoint(a, 0), millPoint(a, edge))
  landingGuard(millPoint(0, edge), millPoint(end, edge), 1.6)
  guardWall(millPoint(0, edge), millPoint(end, edge), guard, 1.6)

  // The pub doorway stays at street level. The lower paved terrace
  // bridges the turn from the foot of the stairs onto the timber.
  for (const p of anchorTerraces) {
    const a = dockPoint(p.left, p.back(p.left)),
      b = dockPoint(p.left, p.front(p.left)),
      c = dockPoint(p.right, p.front(p.right)),
      d = dockPoint(p.right, p.back(p.right))
    quad(a, b, c, d, p.height, p.height)
    if (p === anchorPorch) {
      absoluteWall(b, c, p.height + 1)
      absoluteWall(c, d, p.height + 1)
    }
  }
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
  absoluteWall(dockPoint(dock.left, -dock.edge), dockPoint(dock.left, dock.edge), 1.6)
  absoluteWall(dockPoint(dock.left, dock.edge), dockPoint(dock.corner, dock.edge), 1.6)
  landingGuard(dockPoint(dock.corner, dock.edge), dockPoint(dock.right, dock.edge), 1.6)
  absoluteWall(dockPoint(dock.right, dock.edge), dockPoint(dock.right, dock.apron), 1.6)
  southLanding(quad, landingGuard)
  // A level foundation for each rigid object. Reuse the vertices down
  // both sides of each segment for the many posts and tree trunks.
  const unit = Array.from({ length: 10 }, (_, i) => [Math.sin(0.2 * Math.PI * i), Math.cos(0.2 * Math.PI * i)])
  function barrier(x: number, z: number, r: number, h: number, y = walkHeight(x, z)) {
    const first = p.length / 3
    for (const [u, v] of unit) {
      const n = p.length / 3
      p.push(x + r * u, y - 0.25, z + r * v)
      p.push(x + r * u, y + h, z + r * v)
      if (n > first) quadFaces(n - 2, n, n + 1, n - 1)
    }
    const last = p.length / 3 - 2
    quadFaces(last, first, first + 1, last + 1)
  }
  for (const [x, z] of cafe) barrier(x, z, 0.5, 0.76)
  for (const { x, z } of chairs) barrier(x, z, 0.245, 0.81)
  barrier(...fountain, 1.95, 1.36)
  // The camera can clear the trough after a Blink and still hit the
  // narrow conduit head. Match the top stone in MarketStonework.
  barrier(...fountain, 0.44, 2.38, terrainHeight(...fountain))
  for (const { pos, r, h } of marketFurniture) barrier(...pos, r, h)
  for (const t of allTrees) barrier(...t.point, 0.17, 3, terrainHeight(...t.point))
  for (const { pos, r, h } of sidneyFurniture) barrier(...pos, r, h)
  // The Silver Street piers, benches and cart already include the grade.
  for (const { pos, r, h, absolute } of streetObstacles) {
    const y = walkHeight(...pos)
    barrier(...pos, r, absolute ? h - y : h, y)
  }
  eachPavementTriangle((a, b, c) => {
    const i = p.vertex(a),
      j = p.vertex(b),
      k = p.vertex(c)
    if (i !== j && j !== k && k !== i) faces.push(i, j, k)
  })
  return {
    vertices: p.finish(),
    indices: faces.finish(),
    stairGuards,
    bankVertices: bankVertices.finish(),
    bankIndices: bankFaces.finish(),
  }
}

// Rapier copies the fixed city into WASM. Its descriptor would otherwise
// keep a second copy of every vertex and index alive for the whole walk.
// World queries use WASM. Direct access to the JS shape can recreate the
// exact pair once, even after the world has gone away. Only the immutable
// city can do this. Keep this closure outside the original buffers' scope.
function releaseCityBuffers(mesh: Rapier.TriMesh) {
  function restore() {
    const { vertices, indices } = collisionTrimesh([])
    Object.defineProperties(mesh, {
      vertices: { value: vertices, writable: true },
      indices: { value: indices, writable: true },
    })
  }
  for (const key of ['vertices', 'indices'] as const) {
    Object.defineProperty(mesh, key, {
      get() {
        restore()
        return mesh[key]
      },
      set(value) {
        restore()
        mesh[key] = value
      },
    })
  }
}

// Keep the virtual water barrier active for walking and camera queries.
// Shore jumps sweep the real banks, decks, walls and rails separately.
const riverGuards = new WeakMap<Rapier.World, number>()
export function isRiverGuard(world: Rapier.World, collider: Rapier.Collider) {
  return riverGuards.get(world) === collider.handle
}

// Install exactly the same fixed surfaces in the game and the walk audits.
// Keep mesh preparation separate from Rapier installation for startup timings.
export function cityCollision() {
  const fields: TerrainField[] = []
  const { vertices, indices, stairGuards, bankVertices, bankIndices } = collisionTrimesh(fields)
  return {
    attach(world: Rapier.World, rapier: typeof Rapier, body?: Rapier.RigidBody) {
      // Static scenery needs no mass or inertia integration.
      const city = world.createCollider(rapier.ColliderDesc.trimesh(vertices, indices).setDensity(0), body)
      if (city.shape instanceof rapier.TriMesh) releaseCityBuffers(city.shape)
      for (const field of fields) world.createCollider(fieldDescriptor(rapier, field), body)
      addNearGround(world, homeGround(world, rapier, body))
      const bank = world.createCollider(
        rapier.ColliderDesc.trimesh(bankVertices, bankIndices).setDensity(0),
        body
      )
      riverGuards.set(world, bank.handle)
      // The character controller queries sensors. The camera arm
      // ignores them, keeping the view over the handrail clear.
      if (stairGuards.length) {
        const ids = new Uint32Array(stairGuards.length / 3).map((_, i) => i)
        world.createCollider(
          rapier.ColliderDesc.trimesh(new Float32Array(stairGuards), ids).setSensor(true),
          body
        )
      }
    },
  }
}

// Older offline probes still consume a single Three geometry. In this
// path the terrain is expanded into triangles instead of heightfields.
export function collisionSurface() {
  const { vertices, indices } = collisionTrimesh()
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.BufferAttribute(vertices, 3))
  geometry.setIndex(new THREE.BufferAttribute(indices, 1))
  return geometry
}
