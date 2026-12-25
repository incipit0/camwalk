import { landingHeight, terrainHeight, withinCity } from '@camwalk/shared'
import { arcadeEntrance } from './arcadePlan'
import { hiltonDoors, hiltonPorch } from './hiltonPlan'
import { apronRun, bankOpening } from './bridgeProfile'
import { channels, hostelSlip, rails } from './causeway'
import { pembrokeIds, pembrokeClear } from './pembrokePlan'
import { gibbsId, gateRadius, offset } from './blocks/gibbsPassage'
import { walks } from './coveredWalks'
import { streetTrees } from '../geo/streetTrees'
import { boundarySpan } from './regional/boundarySpan'
import { parkingGuards } from './regional/parkingPlan'
import { openRings } from './regional/openings'
import { sidgwickWall } from './regional/sidgwickWall'
import { gardenEdges } from './regional/terracePlan'
import { stationEntrances, stationFurniture, stationPiers } from './stationAccess'
import { fitzBoundary } from './regional/fitzBoundary'
import { homertonRails } from './regional/homerton'
import { emmanuelRails } from './regional/emmanuelBoundary'
import { johnsRails } from './regional/johnsRails'
import { city, type Feature, type Vec2 } from '../geo'
import { region } from '../geo/region'
import { xuZhimo } from '../geo/xuZhimo'
import { target, type Place } from './layout'

export const marketRoofs = city.buildings.filter((b) => b.tags.building === 'roof' && b.id.startsWith('w400'))
export const buildings = city.buildings.filter(
  // The college cycle court is mapped as a building despite covered=no.
  // Only its boundary wall has height. See blocks/w147487987.ts.
  (b) => b.id !== 'w147487987' && !pembrokeIds.has(b.id) && !['bridge', 'pedestrian'].includes(b.tags.building)
)
export const bridges = city.bridges.filter((f) => !!f.tags.highway)

// Closed entrances project beyond the walls. Keep walkers outside
// the first tread or, at the level entrance, the timber doors.
export const closedSteps: Feature[] = []
function closedFlight(f: Feature, i: number, a: number, b: number, half: number, depth: number, offset = 0) {
  const p = f.points,
    [x, z] = p[i]
  const yaw = yawOf(p[a], p[b]),
    c = Math.cos(yaw),
    s = Math.sin(yaw)
  const at = (u: number, v: number): Vec2 => [x + (offset + u) * c + v * s, z - (offset + u) * s + v * c]
  closedSteps.push({
    id: f.id + '-steps-' + i,
    tags: {},
    points: [at(-half, depth), at(-half, -0.08), at(half, -0.08), at(half, depth)],
  })
}

// On Green Street the corner doors project about 23 cm from the chamfered
// walls. Keep the survey vertices for rendering and the map. Blue Boar
// shares Marvin's old square corner, with the opposite ring direction.
const entranceRings = new Map(stationEntrances)
const marvins: Vec2[] = [
  [108.116, -299.081],
  [109.441, -298.75],
]
for (const b of buildings) {
  const p = b.points
  if (b.id === 'w164708968') {
    // Wilkins Hall has the two wider flights. At the west return the
    // door sits 4 cm behind the surveyed entrance point.
    for (const i of [10, 15]) closedFlight(b, i, i + 1, i - 1, 1.695, 1.269)
    for (const i of [31, 33, 44, 47, 48]) closedFlight(b, i, i + 1, i - 1, 1.365, 1.269)
    closedFlight(b, 0, 1, 57, 1.365, 1.23)
    closedFlight(b, 25, 25, 24, 1.268, 0.25)
  }
  // Include the projecting piers beside the Corpus gate.
  if (b.id === 'w148880379') closedFlight(b, 46, 53, 39, 2.675, 0.635, 0.139)
  // The shopfront rails and corner door turn the mapped square corner.
  // Follow their outer edges and the two entrance steps on Silver Street.
  if (b.id === 'w157588880')
    entranceRings.set(b, [
      p[0],
      [10.216, 165.476],
      [11.696, 174.439],
      [11.94, 174.554],
      [11.327, 175.482],
      [10.896, 175.374],
      [-0.504, 178.375],
      [-0.601, 178.002],
      [-1.273, 178.179],
      [-1.19, 178.496],
      [-2.596, 178.867],
      [-2.679, 178.549],
      [-13.242, 181.33],
      [-13.158, 181.648],
      [-14.565, 182.018],
      [-14.648, 181.7],
      ...p.slice(2),
    ])
  if (b.id === hiltonPorch.roofId) entranceRings.set(b, hiltonDoors)
  if (b.id === 'w273015950') entranceRings.set(b, arcadeEntrance(p))
  if (b.id === 'w1288648592')
    entranceRings.set(b, [...p.slice(0, 4), [100.783, -285.269], [100.255, -283.577], ...p.slice(5)])
  if (b.id === 'w1288644221') entranceRings.set(b, [...p.slice(0, -1), ...marvins])
  if (b.id === 'w166139209') entranceRings.set(b, [...p.slice(0, 10), marvins[1], marvins[0], ...p.slice(11)])
}
// The oak leaves of Nevile’s Gate project from the mapped fence in
// Trinity Lane. Follow the rear stonework, both piers and the closed
// doors of w166155937, keeping the original map centreline.
export const nevileGate = city.walls.find((f) => f.id === 'w166156228')!
entranceRings.set(nevileGate, [
  [-80.66, -261.906],
  [-80.239, -261.881],
  [-80.153, -263.345],
  [-79.943, -263.333],
  [-79.558, -263.402],
  [-79.523, -264.006],
  [-79.783, -264.178],
  [-79.559, -267.991],
  [-79.28, -268.131],
  [-79.245, -268.735],
  [-79.618, -268.849],
  [-79.828, -268.862],
  [-79.742, -270.326],
  nevileGate.points[2],
  [-80.141, -270.73],
])
// The projecting Fitzwilliam portico is part of the walkable street
// silhouette. Keep the imported survey intact for the map.
const museum = region.buildings.find((b) => b.id === 'w5649709')
if (museum) {
  const index = museum.points.findIndex(([x, z]) => x === 161 && z === 420.8)
  if (index >= 0) {
    const ring = museum.points.slice()
    ring.splice(index + 1, 0, [163.35, 418.73], [146.75, 399.83])
    entranceRings.set(museum, ring)
  }
}
export const collisionRing = (f: Feature) => entranceRings.get(f) ?? openRings.get(f.id) ?? f.points

export const streetAxes = city.roads.map((f): Feature => {
  // At numbers 1–5 the nominal width of King's Parade left almost no
  // footway against the shop windows. Offset the two inner nodes of the
  // vehicle lane within the street, keeping the surveyed junctions fixed.
  if (f.id === 'w3993048')
    return {
      ...f,
      points: f.points.map(([x, z], i): Vec2 => [x - (i === 1 ? 1.91 : i === 2 ? 1.66 : 0), z]),
    }
  // The mapped path comes within 1.73 m of the centre of the 8 m road.
  // Keep the crossing at Burrell's Walk and follow the west verge about
  // 6.2 m from the road axis, clear of the lamp bases, up to the spur.
  if (f.id === 'w80993449')
    return {
      ...f,
      points: [
        ...f.points.slice(0, 8),
        [-432.11, -200.45],
        [-443.64, -307.11],
        [-446.26, -314.84],
        [-463.31, -363.24],
        [-469.45, -393.84],
        [-466.72, -422.74],
        [-449.31, -490.26],
        [-446.92, -504.17],
        [-443.73, -522.49],
        [-443.72, -530.2],
        region.roads.find((r) => r.id === 'w1564060112')!.points[0],
      ],
    }
  return f
})
export function roadWidth({ id, tags }: Feature) {
  // Keep a footway between the narrow lane and the mapped churchyard rail.
  if (id === 'w3993082') return 3.08
  // The tagged width includes footways through the Trumpington junction.
  if (id === 'w3993100') return 7.04
  if (id === 'w365877271') return 3.05
  // Both pavements on Magdalene Bridge lack bridge tags. Use the
  // combined span for landings and cuts in the Cam bank walls.
  if (id === 'w3992971') return 9.24
  // Thornton Road and St Margaret's Road, from kerb to kerb in the intensity
  // of the Environment Agency lidar flown in December 2019 and February 2023.
  if (id === 'w4076056') return 6.5
  if (id === 'w4076061') return 5.4
  if (tags.bridge) {
    const widths: Record<string, number> = {
      "King's College Bridge": 5.24,
      'Clare Bridge': 5.8,
      'Trinity Bridge': 4.3,
      'Garret Hostel Lane Bridge': 3.8,
      // Clear band between parapets in the regional 1 m DSM profiles.
      'Wren Bridge': 3.7,
    }
    if (widths[tags.name]) return widths[tags.name]
  }
  const explicit = Number.parseFloat(tags.width)
  if (explicit > 0 && explicit < 15) return explicit
  switch (tags.highway) {
    case 'pedestrian':
      return 5
    case 'residential':
    case 'living_street':
    case 'unclassified':
    case 'tertiary':
      return 5.9
    case 'motorway':
    case 'trunk':
      return 10
    case 'motorway_link':
    case 'trunk_link':
    case 'primary_link':
    case 'secondary_link':
      return 5
    case 'secondary':
      return 7
    case 'primary':
      return 8
    case 'cycleway':
      return 2.9
    case 'service':
      return 3.6
    default:
      return tags.name === 'Mathematical Bridge' ? 2.8 : 1.64
  }
}
export const length = ([x, z]: Vec2, [a, b]: Vec2) => Math.hypot(x - a, z - b)

// The bus gate is a single carriageway which widens around a short central
// refuge. The two mapped lane axes share endpoints. Their inner kerbs would
// otherwise turn into long spikes as the lanes merge. Use the midpoint of
// each opposing pair and estimate 2 m from each axis to its outside kerb.
// Keep both original axes for navigation, the U1 route and street queries.
const roadPoints = (id: string) => city.roads.find((f) => f.id === id)!.points
const toQueensRoad = roadPoints('w53662296')
const gateWidths = new Map<Vec2, number>()
export const gateAxis = roadPoints('w53662295').map((p, i) => {
  const q = toQueensRoad.at(-1 - i)!
  const centre: Vec2 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
  gateWidths.set(centre, Math.max(5.9, length(p, q) + 4))
  return centre
})
export const gatePavement = { left: 1.88, right: 2.33, widths: gateWidths }

export function yawOf([x, z]: Vec2, [a, b]: Vec2) {
  return Math.atan2(z - b, a - x)
}
export function nearest(x: number, z: number, a: Vec2, b: Vec2) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1]
  const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)))
  return (x - a[0] - dx * t) ** 2 + (z - a[1] - dz * t) ** 2
}
// Disregard intermediate survey points on straight runs when laying out bays.
// Retain the original survey for the roof and wall footprint.
export function facadeRing(points: Vec2[], tolerance = 0.06, lower?: Vec2[]) {
  const line = points.filter((v, i, p) => {
    const prev = p[(i + p.length - 1) % p.length],
      next = p[(i + 1) % p.length]
    // A straight upper wall can span a passage. Keep the jamb where the
    // shared ground-floor outline leaves it, even on a collinear edge.
    if (lower?.includes(v) && (!lower.includes(prev) || !lower.includes(next))) return true
    return nearest(v[0], v[1], prev, next) > tolerance * tolerance
  })
  return line.length < 3 ? points : line
}

function inside(x: number, z: number, loop: Vec2[], r: number) {
  let result = false
  for (let i = 0, j = loop.length - 1; i < loop.length; j = i++) {
    const a = loop[i],
      b = loop[j]
    if (r > 0 && nearest(x, z, a, b) < r * r) return true
    if (a[1] > z !== b[1] > z && x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]) result = !result
  }
  return result
}
export function occupies(x: number, z: number, f: Feature, r = 0) {
  const walk = walks[f.id]
  if (walk) return inside(x, z, walk.lower, r)
  if (f.id === gibbsId && Math.abs(offset(x, z)) < gateRadius - 0.174 - r) return false
  if (f.id === 'w164708972' && Math.abs(z + 38.375 + 0.108 * (x + 17.705)) < 1.68 - r) return false
  if (stationPiers.get(f)?.some((ring) => inside(x, z, ring, r))) return true
  return inside(x, z, collisionRing(f), r) && !f.holes?.some((h) => inside(x, z, h, 0))
}
function cells(features: Feature[], margin = 1, width = 16) {
  const grid = new Map<number, readonly Feature[]>()
  const cell = (x: number) => Math.floor(x / width)
  for (const f of features) {
    // Scan the ring once. Long river polygons can cover thousands of cells.
    let west = Infinity,
      north = Infinity,
      east = -Infinity,
      south = -Infinity
    for (const [x, z] of collisionRing(f)) {
      west = Math.min(west, x)
      north = Math.min(north, z)
      east = Math.max(east, x)
      south = Math.max(south, z)
    }
    // Most cells contain just one feature. Share that list along the
    // whole road or river and only copy where footprints overlap.
    const single = [f]
    const lastX = cell(east + margin),
      firstZ = cell(north - margin),
      lastZ = cell(south + margin)
    for (let x = cell(west - margin); x <= lastX; x++)
      for (let z = firstZ; z <= lastZ; z++) {
        const key = x * 2048 + z
        const bucket = grid.get(key)
        grid.set(key, bucket ? bucket.concat(single) : single)
      }
  }
  return (x: number, z: number) => grid.get(cell(x) * 2048 + cell(z))
}
// The Lammas Land bridge occupies its own mapped water polygon. Only the
// two adjoining reaches are open water at walking height. Their shared
// edges give CitySurface the two rail guards across the channel.
export const lammasSpan = 'w431162577'
export const waterAreas = [...city.water, ...region.water.filter((f) => f.id !== lammasSpan)]
// The tree renderer streams the regional canopy. Reserve the same stems
// for landing, routing and walking even before those cells arrive.
const trunks = Array.from(streetTrees, ([key, [x, z]]) => ({
  ...boundarySpan([x - 0.22, z], [x + 0.22, z], 'square'),
  height: 3,
  id: 'tree-' + key,
}))
export const regionalFurniture = [
  ...trunks,
  ...stationFurniture,
  ...gardenEdges,
  ...sidgwickWall,
  ...parkingGuards,
  ...homertonRails,
  ...emmanuelRails,
  ...johnsRails,
  ...fitzBoundary,
]
const solid = cells([...buildings, nevileGate, ...region.buildings, ...region.railReserves]),
  furniture = cells([...regionalFurniture, ...closedSteps]),
  water = cells(waterAreas),
  regionalDecks = cells(
    region.roads.filter((f) => f.tags.bridge),
    9
  )
export { solid as mappedSolids, water as mappedWater }
// Two floors can share a map position. What stands under a deck leaves the deck
// clear, and the reverse. Both count while the level of the feet is unknown.
const levels = new Map(parkingGuards.flatMap((f) => ('level' in f && f.level ? [[f.id, f.level]] : [])))
function onLevel({ id }: Feature, x: number, z: number, feet?: number) {
  const level = levels.get(id)
  return !level || feet === undefined || feet > terrainHeight(x, z) + 1.5 === (level === 'deck')
}

// The outside face of these spans points towards the public footway.
// A pin blocked by the stone or ironwork should be approached on that
// side, keeping the open gates and the grounds behind them selectable.
const streetRails = [...emmanuelRails, ...fitzBoundary]
export function railApproach(x: number, z: number): Vec2 | undefined {
  const nearby = furniture(x, z)
  const span = nearby && streetRails.find((r) => nearby.includes(r) && occupies(x, z, r, 0.36))
  if (!span) return
  const [cx, cz] = span.centre
  const s = Math.sin(span.yaw),
    c = Math.cos(span.yaw)
  // The broadest museum pier projects 74 cm from the centre line.
  const d = 1.25 - ((x - cx) * s + (z - cz) * c)
  return [x + d * s, z + d * c]
}
export function regionalCrossing(x: number, z: number, margin: number, accept?: (way: Feature) => boolean) {
  return regionalDecks(x, z)?.some(
    (f) =>
      (!accept || accept(f)) &&
      f.points.some((v, i) => i > 0 && nearest(x, z, v, f.points[i - 1]) < (roadWidth(f) * 0.5 + margin) ** 2)
  )
}
const lowWalls = city.walls.filter((w) => ['w95406723', 'w95406726', 'w147488083', 'w158932507'].includes(w.id))
// The enclosed Bridge of Sighs joins two private college buildings.
// Its centre must not become an isolated public route or landing.
export const privateGallery = 'w172186487'
const publicCrossing = (way: Feature) => way.id !== privateGallery
// The OSM endpoints at Garret Hostel and Trinity are over water.
// Allow the narrow landward extension used by the physical deck.
const aprons = bridges.filter(apronRun).map(bankOpening)
const crossing = (x: number, z: number) =>
  bridges.some((b) =>
    b.points.some((v, i) => i > 0 && nearest(x, z, v, b.points[i - 1]) < (roadWidth(b) * 0.5 + 0.35) ** 2)
  )
export function onWater(x: number, z: number, r: number) {
  return water(x, z)?.some((b) => occupies(x, z, b, r)) ?? false
}
export function streetClear(x: number, z: number, r = 0.33, camera = false, feet?: number) {
  if (!withinCity(x, z, r)) return false
  if (!pembrokeClear(x, z, r)) return false
  if (solid(x, z)?.some((b) => occupies(x, z, b, r))) return false
  if (camera) return true
  if (furniture(x, z)?.some((f) => inside(x, z, f.points, r) && onLevel(f, x, z, feet))) return false
  if (x > -233 && x < -209 && z > -230 && z < -208)
    for (const [a, b] of hostelSlip.rails) if (nearest(x, z, a, b) < (r + 0.08) ** 2) return false
  if (x < -249 && x > -405 && z > -206 && z < -186) {
    for (const line of rails) if (nearest(x, z, line[0], line[1]) < (r + 0.064) ** 2) return false
    for (const line of channels)
      for (let i = 1; i < line.length; i++)
        if (nearest(x, z, line[i - 1], line[i]) < (r + 0.85) ** 2) return false
  }
  if (
    lowWalls.some((w) => w.points.some((a, i) => i > 0 && nearest(x, z, a, w.points[i - 1]) < (r + 0.14) ** 2))
  )
    return false
  if (
    onWater(x, z, r) &&
    landingHeight(x, z) === undefined &&
    !crossing(x, z) &&
    !aprons.some((span) => span.covers(x, z, r)) &&
    !regionalCrossing(x, z, 0.22, publicCrossing)
  )
    return false
  return true
}

// The approach to the memorial crosses King's College Bridge. Both paths
// adjoining its named deck are unnamed in OSM.
const namedWays = streetAxes.filter((f) => f.tags.name && (!f.tags.bridge || f.id === 'w12727892'))
// Street labels are looked up occasionally. Use larger cells than for
// collision and retain the same search margin and survey order.
const regionalStreets = cells(
  region.roads.filter((f) => f.tags.name),
  11,
  48
)
const streetSegments = namedWays.flatMap((f) =>
  f.points.slice(1).map((b, i) => ({
    name: f.tags.name.replaceAll("'", '’'),
    a: f.points[i],
    b,
    range: roadWidth(f) / 2 + (f.tags.bridge ? 0.35 : 2.85),
  }))
)
// The HUD shows the actual street. The wider multiplayer zones
// are deliberately left unchanged so nearby visitors can keep chatting.
export function nearbyStreet({ x, z }: { x: number; z: number }) {
  if (Math.hypot(x - xuZhimo.view[0], z - xuZhimo.view[1]) <= 4.5) return xuZhimo.name
  if (x > 80 && x < 134 && z < -123 && z > -188) return 'Market Square'
  if (x > -111 && x < -100 && z > 270 && z < 283) return 'Mill Lane'
  let best = Infinity,
    label = ''
  for (const { a, b, range, name } of streetSegments) {
    if (
      x < Math.min(a[0], b[0]) - range ||
      x > Math.max(a[0], b[0]) + range ||
      z < Math.min(a[1], b[1]) - range ||
      z > Math.max(a[1], b[1]) + range
    )
      continue
    const d = nearest(x, z, a, b)
    if (d < best && d <= range * range) {
      best = d
      label = name
    }
  }
  for (const f of regionalStreets(x, z) ?? []) {
    const half = roadWidth(f) / 2
    const range = half + 2.85
    for (let i = 1; i < f.points.length; i++) {
      const d = nearest(x, z, f.points[i - 1], f.points[i])
      if (d < best && d <= range * range) {
        best = d
        label = f.tags.name.replaceAll("'", '’')
        // On Hills Road the nearest named line from the college pavement
        // is the bike lane. Show its qualifier only on the lane itself.
        if (f.tags.highway === 'cycleway' && d > half * half) label = label.replace(/ \(cycleway\)$/, '')
      }
    }
  }
  return label
}
export const streetTargets: Place[] = [
  target('lore', 'King’s College', -13.2, 2, -38.9, 1, 4.6, 4.2, 7),
  target('lore', 'The Corpus Clock', 12.8, 1.5, 26.8, 3.7, 3, 4, 6),
]
