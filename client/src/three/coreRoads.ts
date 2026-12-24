import type { Vec2, Feature } from '../geo'
import { region } from '../geo/region'
import { raised, silverFootway } from './bridgeProfile'
import { silverApproach } from './silverApproach'
import { length, roadWidth, streetAxes, yawOf } from './streetPlan'
import { shoppingWays } from './ShoppingStreets'
import { downingTurn } from './MarketLanes'
import { passageWays } from './SenatePassage'
import { bridgeReturn, eastWays } from './EastPaving'
import { northWays } from './NorthPaving'
import { westWays, westVerge, backsRoad, westRoad, greenKerb, coachBay, crossingKerb } from './WestPaving'
import { southWays, southRoad, southVerge, southSegments, southKerb } from './SouthPaving'
import type { Kit } from './kit'
import { paradeVerge } from './ParadePaving'
import { pavementEdge } from './pavementEdge'

export function along(f: Feature, callback: (a: Vec2, b: Vec2, w: number, angle: number) => void) {
  for (let j = 1; j < f.points.length; j++) {
    const a = f.points[j - 1],
      b = f.points[j],
      w = length(a, b)
    if (w > 0.02) callback(a, b, w, yawOf(a, b))
  }
}
function asphalt(r: Feature) {
  return (
    ['asphalt', 'tarmac'].includes(r.tags.surface) ||
    ['primary', 'tertiary', 'residential', 'living_street', 'unclassified'].includes(r.tags.highway)
  )
}
const tarmac = 'asphalt:#c8c3b7'
// These pedestrian approaches share the flush Sidney Street pavement.
// Their mapped axes reach its centre, so car-lane kerbs would protrude
// across both the shopfront footway and the herringbone paving.
const sidneyApproach = (r: Feature) => r.tags.name === 'Market Passage' || r.tags.name === 'Green Street'

// Minor paths and bridges do not carry kerbs or road markings.
function path(k: Kit, r: Feature) {
  const w = roadWidth(r)
  // The service road's round end underlaps Tennis Court Road at the
  // regional link w131625083. Recess it 6 mm below the through asphalt.
  const y = r.tags.bridge ? 0.02 : r.id === 'w358213637' ? -0.014 : asphalt(r) ? -0.008 : -0.019
  const m = r.tags.name === 'Green Street' ? 'pavers:#d4bdba' : asphalt(r) ? tarmac : 'pavement:#ded6c9'
  along(r, (a, b, d, yaw) => {
    const l = w / 2 + 0.02,
      a0 = Math.sin(yaw) * l,
      a1 = Math.cos(yaw) * l
    const p: Vec = [a[0] - a0, y, a[1] - a1]
    const q: Vec = [b[0] - a0, y, b[1] - a1]
    const s: Vec = [a[0] + a0, y, a[1] + a1]
    const t: Vec = [b[0] + a0, y, b[1] + a1]
    k.tri(p, s, t, m)
    k.tri(p, t, q, m)
    if (d > 0.3 && w > 2.2) {
      for (let i = 0; i < 12; i++) {
        const v = (i * 2 * Math.PI) / 12,
          v1 = ((i + 1) * 2 * Math.PI) / 12
        k.tri(
          [a[0], y, a[1]],
          [a[0] + l * Math.sin(v), y, a[1] + l * Math.cos(v)],
          [a[0] + l * Math.sin(v1), y, a[1] + l * Math.cos(v1)],
          m
        )
      }
    }
  })
}

type Vec = [number, number, number]
type Corner = (offset: number, y: number) => Vec
type Arm = {
  point: Vec2
  angle: number
  width: number
  distance: number
  left: Corner
  right: Corner
  lift: number
  tie?: 'east' | 'west'
}

// Bridge Street w9042753. Between the shop rows (w965378225 opposite
// w1288738590 and w965378226) the full 5.9 m street includes the footways.
// Estimated half carriageway and back edges along the mitres at the mapped
// bends, in metres. Retain the widths at Jesus Lane and Round Church.
// See docs/places/bridge-approaches.md for the shop and door positions.
function bridgeStreet([x]: Vec2) {
  if (x > 126) return { half: 2.97, southWest: 3.68, northEast: bridgeReturn }
  if (x > 123) return { half: 2.97, southWest: 4.77, northEast: 5.66 }
  if (x > 120) return { half: 1.59, southWest: 3.1, northEast: 5.05 }
  if (x > 110) return { half: 1.59, southWest: 3.32, northEast: 3.18 }
  if (x > 80) return { half: 1.59, southWest: 4.26, northEast: 3.7 }
  return { half: 2.97, southWest: 4.78, northEast: 4.54 }
}

function carriageways(k: Kit, roads: Feature[]) {
  const nodes = new Map<string, Arm[]>()
  const spans: { a: Arm; b: Arm; king: boolean; id: string }[] = []
  const degree = new Map<string, number>()
  for (const road of roads)
    road.points.forEach((p, i) => {
      const ends = i === 0 || i === road.points.length - 1
      degree.set(String(p), (degree.get(String(p)) ?? 0) + (ends ? 1 : 2))
    })

  function arm(point: Vec2, end: Vec2, width: number, distance: number, lift: number): Arm {
    const key = String(point),
      angle = -yawOf(point, end)
    const edge =
      (side: number): Corner =>
      (offset, y) => [
        point[0] - side * (width + offset) * Math.sin(angle),
        y,
        point[1] + side * (width + offset) * Math.cos(angle),
      ]
    const branch = { point, angle, width, distance, left: edge(-1), right: edge(1), lift }
    if (!nodes.has(key)) nodes.set(key, [])
    nodes.get(key)!.push(branch)
    return branch
  }
  for (const r of roads) {
    // Absorb short, nearly collinear survey segments before a junction.
    // Otherwise the inside kerb can fold back on itself at e.g. Market Hill.
    const points = r.points.slice()
    for (let i = 1; i < points.length - 1; i++) {
      const a = points[i - 1],
        p = points[i],
        b = points[i + 1]
      // Jesus Lane’s kerbs follow the same short bends as the graded
      // footways in EastPaving, including the turn into Bridge Street.
      if (r.id === 'w3993126') continue
      if (degree.get(String(p)) !== 2 || Math.min(length(a, p), length(p, b)) >= 6) continue
      const area = (p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])
      if (Math.abs(area) < 0.43 * length(a, b)) points.splice(i--, 1)
    }
    const profile = southRoad[r.id]
    const width = profile?.width ?? roadWidth(r)
    const halfWidth = (p: Vec2) => {
      if (r.id === 'w9042753') return bridgeStreet(p).half
      // Meet the regional 2.95 m half-width exactly at Park Street.
      const overlap = r.id === 'w3993126' && p === points[0] ? 0 : 0.02
      return (profile?.widths?.get(p) ?? width) / 2 + overlap
    }
    // Estimate a 91 mm upstand at the river streets, matching Silver's deck.
    // Elsewhere retain the existing shop thresholds and dropped kerbs.
    const treatment = profile?.treatment
    const lift = treatment === 'mill' || treatment === 'silver' ? silverFootway.kerb - 0.046 : 0
    along({ ...r, points }, (a, b, d) => {
      const start = arm(a, b, halfWidth(a), d, lift)
      const end = arm(b, a, halfWidth(b), d, lift)
      if (b === points.at(-1)) {
        if (r.id === 'w762083761') end.tie = 'east'
        if (r.id === 'w143469263') end.tie = 'west'
        // Ease the flags and kerb down to St John's Street w3993020.
        if (r.id === 'w9042753') end.lift = -0.036
      }
      spans.push({ a: start, b: end, king: r.id === 'w3993048', id: r.id })
    })
  }

  // The neighbours of the centre exits are drawn by Region. Include
  // their incident arms when mitring the last *core* kerb, or a stone edge
  // closes the road across the join (notably Silver Street at Queen's Road).
  // The two surveys store the same points to 0.01 and 0.1 m respectively.
  const joins = new Set([
    'w4604369',
    'w3812661',
    'w1215368844',
    'w43407810',
    'w947874751',
    'w147495430',
    'w1094374095',
    'w3993103',
    'w3993102', // Grove Lane and Fitzwilliam Street at Trumpington
    'w369785840',
    'w3373129', // Madingley Road and Northampton Street
    'w3792618',
    'w27421489', // Grange Road at West Road
    'w87286677',
    'w3992990',
    'w53580498', // Park Street and Jesus Lane
    'w586117612', // Granta Place at Little St Mary’s Lane
  ])
  for (const f of region.roads) {
    if (!joins.has(f.id)) continue
    for (const end of [false, true]) {
      const p = end ? f.points.at(-1)! : f.points[0]
      const next = end ? f.points.at(-2)! : f.points[1]
      for (const arms of nodes.values()) {
        const origin = arms[0].point
        if (length(origin, p) > 0.08) continue
        arm(origin, next, roadWidth(f) / 2, length(origin, next), 0)
        break
      }
    }
  }

  // A narrow fork can run out of room for two full-width carriageways.
  // Limit its two inside edges before they cross the shared bisector.
  const allowance = new Map<Arm, number>()
  const corners: { a: Arm; b: Arm; half: number }[] = []
  for (const arms of nodes.values()) {
    if (arms.length === 1) continue
    // A shared corner drops to the lower of the approaching profiles.
    if (arms.some((arm) => !arm.lift)) for (const arm of arms) arm.lift = 0
    arms.sort((a, b) => a.angle - b.angle)
    for (let i = 0; i < arms.length; i++) {
      const a = arms[i],
        b = arms[(i + 1) % arms.length]
      const half = (b.angle - a.angle + (i === arms.length - 1 ? 2 * Math.PI : 0)) / 2
      corners.push({ a, b, half })
      if (half < Math.PI / 4) {
        for (const arm of [a, b])
          allowance.set(arm, Math.min(allowance.get(arm) ?? Infinity, 0.7 * arm.distance * Math.tan(half)))
      }
    }
  }
  for (const { a, b } of spans) {
    a.width = Math.min(a.width, allowance.get(b) ?? Infinity)
    b.width = Math.min(b.width, allowance.get(a) ?? Infinity)
  }
  // Adjacent arms share a single mitre. At a T-junction the wide street
  // and the narrow lane need different distances to that same corner.
  for (const { a, b, half } of corners) {
    const angle = a.angle + half,
      width = (a.width + b.width) / 2
    // Bound the mitre at acute forks or very short blocks.
    const scale = Math.min(
      1 / Math.sin(half),
      2.5,
      Math.hypot(1, (0.75 * Math.min(a.distance, b.distance)) / (width + 0.135))
    )
    const x = Math.cos(angle) * scale,
      z = Math.sin(angle) * scale
    // Intersect the two offset lines in the bisector basis. Blend widths
    // across nearly straight joins to avoid a very long or inverted kerb.
    const shift = Math.abs(Math.cos(half)) > 0.42 ? (a.width - b.width) / (2 * Math.cos(half)) : 0
    const cx = a.point[0] - Math.sin(angle) * shift
    const cz = a.point[1] + Math.cos(angle) * shift
    a.right = b.left = (offset, y) => [cx + x * (width + offset), y, cz + z * (width + offset)]
  }

  function quad(a: Vec, b: Vec, c: Vec, d: Vec, color: string) {
    k.tri(a, b, c, color)
    k.tri(a, c, d, color)
  }
  const exchange = spans.filter(({ id }) => id === 'w3993051').slice(0, 3)
  for (const edge of ['left', 'right'] as const) {
    const east = edge === 'right'
    const street = east ? southRoad.w55217185 : southRoad.w3993066
    downingTurn(
      k,
      exchange.map(({ a }) => a[edge]),
      east,
      street.left
    )
  }
  // On the Mill Lane turn the generic carriageway reaches the ticket
  // office. Reserve the last dry metre for the raised sett pavement.
  // Move only the water-side mitres shared with Granta Place.
  function millEdge(edge: Corner): Corner {
    const [x, , z] = edge(0.135, 0)
    if (x > -103.88 || z < 273 || z > 282) return edge
    const shift = (z < 275 ? -103.67 : -103.89) - x
    return (offset, y) => {
      const p = edge(offset, y)
      p[0] += shift
      return p
    }
  }
  const kerb = 'stone:#b7b2a9'
  function cap(edge: Corner, top: number) {
    quad(edge(-0.065, -0.086), edge(-0.065, top - 0.017), edge(0.135, top), edge(0.135, -0.086), kerb)
    k.tri(edge(-0.065, top - 0.017), edge(-0.048, top), edge(0.135, top), kerb)
  }

  // Tennis Court Road has two drives and a regional junction with no
  // matching raised verge. Cut the flags and paint on the entrance edges.
  // A shared mitre would leave a diagonal strip of grass on each corner.
  const tennis = spans.find(({ id }) => id === 'w1463083908')!
  const before = nodes.get(String(tennis.a.point))!.find((arm) => arm !== tennis.a)!
  const { left, right, asphalt: finish } = southRoad[tennis.id]
  function entrance(arm: Arm, side: 1 | -1, drive: Feature, width: number, reverse = false): Corner {
    const p = drive.points.at(reverse ? -1 : 0)!,
      q = drive.points.at(reverse ? -2 : 1)!
    const d = length(p, q)
    const dx = (q[0] - p[0]) / d,
      dz = (q[1] - p[1]) / d
    const half = roadWidth(drive) / 2
    const x = p[0] + side * dz * half,
      z = p[1] - side * dx * half
    const across = (u: number, v: number) => side * (v * Math.cos(arm.angle) - u * Math.sin(arm.angle))
    const gap = arm.width - across(x - arm.point[0], z - arm.point[1])
    const rate = across(dx, dz)
    const end: Corner = (offset, y) => [x + (dx * (gap + offset)) / rate, y, z + (dz * (gap + offset)) / rate]
    pavementEdge(k, end(width, 0.032), end(0.135, 0.043), kerb)
    return end
  }
  const peterhouse = streetAxes.find((f) => f.id === 'w157556267')!
  before.left = entrance(before, -1, peterhouse, right, true)
  tennis.a.right = entrance(tennis.a, 1, peterhouse, right, true)
  cap(before.left, 0.046)
  cap(tennis.a.right, 0.046)
  // Carry the through asphalt over the end of the lower driveway.
  const [x, z] = tennis.a.point
  k.tri([x, -0.008, z], before.left(0, -0.008), tennis.a.right(0, -0.008), finish!)
  const service = streetAxes.find((f) => f.id === 'w358213637')!
  const fitz = region.roads.find((f) => f.id === 'w3993097')!
  tennis.b.right = entrance(tennis.b, 1, service, left)
  tennis.b.left = entrance(tennis.b, -1, fitz, right)

  for (const arms of nodes.values()) {
    if (arms.length !== 1 || arms[0].tie) continue
    const top = 0.046 + arms[0].lift
    // Close the exposed stone ends where the carriageway meets a footway.
    for (const edge of [arms[0].left, arms[0].right]) cap(edge, top)
  }
  function rim(a: Corner, b: Corner, p: number, q: number) {
    quad(a(-0.065, -0.009), a(-0.065, p - 0.017), b(-0.065, q - 0.017), b(-0.065, -0.009), kerb)
    quad(a(-0.065, p - 0.017), a(-0.048, p), b(-0.048, q), b(-0.065, q - 0.017), kerb)
    quad(a(-0.048, p), a(0.135, p), b(0.135, q), b(-0.048, q), kerb)
    quad(a(0.135, p), a(0.135, -0.086), b(0.135, -0.086), b(0.135, q), kerb)
  }
  const hill = roads.find((r) => r.id === 'w147493268')?.points ?? []
  function marketVerge(from: Arm, to: Arm, side: 1 | -1) {
    // Market Hill, proceeding clockwise from Market House. Estimated
    // distances from the road edge to the pitches and the shops. The
    // mapped footway axes run partly inside the road. Continue the same
    // mitres around the turns. See public/market-hill/42.jpg, 82.jpg,
    // 145.jpg, 20.jpg and 199.jpg.
    const a = from.right,
      b = to.left
    const stalls = side === 1
    const reach = stalls
      ? [0.55, 0.55, 0.91, 1.29, 1.34, 1.53, 1.83, 2.22, 2.09]
      : [4.55, 5.28, 1.57, 7.61, 9.81, 1.52, 3.02, 1.83, 0.75]
    const i = hill.indexOf(from.point),
      j = hill.indexOf(to.point)
    const surface = stalls ? 'asphalt:#ae9c90' : 'flags:#cbbda6'
    // Low returns at Petty Cury, Peas Hill and St Mary’s Passage.
    // Allow about 1.06 m either side of the join with 0.77 m wings.
    const low = (station: number) => station === 2 || station === 5 || station === 7
    const [x, , z] = a(0, 0),
      [u, , v] = b(0, 0)
    const r = Math.min(0.44, 1.06 / Math.hypot(u - x, v - z))
    const cuts = low(i) ? [0, r, 1.73 * r, 1] : low(j) ? [0, 1 - 1.73 * r, 1 - r, 1] : [0, 1]
    const rows = cuts.map((t, n) => {
      const at: Corner = (offset, y) => {
        const [x, , z] = a(offset, y),
          [u, , v] = b(offset, y)
        return [x + (u - x) * t, y, z + (v - z) * t]
      }
      const y = (low(i) && n < 2) || (low(j) && n >= 2) ? 0.011 : 0.046
      const width = reach[i] + (reach[j] - reach[i]) * t
      return { at, y, edge: at(0.134, y - 0.003), back: at(width, 0.002), foot: at(width + 0.3, -0.092) }
    })
    for (let n = 1; n < rows.length; n++) {
      const s = rows[n - 1],
        t = rows[n]
      rim(s.at, t.at, s.y, t.y)
      quad(s.edge, s.back, t.back, t.edge, surface)
      quad(s.back, s.foot, t.foot, t.back, surface)
    }
    // Return the exposed ends below the stone at the two low approaches.
    const start = rows[0],
      end = rows.at(-1)!
    if (i === 0 || i === hill.length - 1) quad(start.edge, a(0.134, -0.092), start.foot, start.back, surface)
    if (j === 0 || j === hill.length - 1) quad(end.edge, end.back, end.foot, b(0.134, -0.092), surface)
  }
  function verge(from: Arm, to: Arm, king: boolean, id: string, side: 1 | -1) {
    let a = from.right,
      b = to.left
    if (king) return paradeVerge(k, a, b, side === 1)
    if (southRoad[id]) {
      const ends = southKerb(k, id, a, b, side)
      if (!ends) return
      ;[a, b] = ends
    }
    function band(inner: number, outer: number, low: number, high: number, color: string) {
      quad(a(inner, low), a(outer, high), b(outer, high), b(inner, low), color)
    }
    band(-0.21, -0.065, -0.003, -0.003, '#57534d')
    const profile = southRoad[id]
    const stand = id === 'w53601936' && side === -1 && coachBay(a, b)
    if (!profile?.unlined && (!backsRoad.has(id) || (id === 'w53601936' && !stand))) {
      // Older, thin paint near the church and the Pitt Building. Follow the
      // actual kerb mitres through the bend with a single pair of strokes.
      const worn = profile?.treatment === 'mary' || profile?.treatment === 'mill' || id === 'w53601936'
      const r = worn ? 0.018 : 0.025
      const tailors = id === 'w143724342' && side === 1 && a(0, 0)[0] > -23
      for (const inset of tailors ? [0.31] : [0.31, 0.445])
        band(-inset - r, -inset + r, 0.001, 0.001, worn || tailors ? 'marking:#baa46e' : 'marking:#d7b653')
    }

    if (id === 'w147493268') return marketVerge(from, to, side)
    const p = 0.046 + from.lift,
      q = 0.046 + to.lift
    if (!backsRoad.has(id) || !crossingKerb(from.point, to.point, a, b, rim)) rim(a, b, p, q)
    // Close the backs of the three returns above the adjoining grass.
    if (id === tennis.id || to === before) {
      const width = side === 1 ? right : left
      pavementEdge(k, b(width, 0.032), a(width, 0.032), kerb)
    }
    if (profile) southVerge(k, profile, a, b, side, from.lift, to.lift)
    if (backsRoad.has(id) || id === westRoad) westVerge(k, id, a, b, side)
    if (id === 'w9042753') {
      const back = ({ point, width }: Arm) => {
        const section = bridgeStreet(point)
        return (side === 1 ? section.northEast : section.southWest) - width
      }
      const l = back(from),
        r = back(to)
      quad(a(0.12, p - 0.004), a(l, 0.004), b(r, 0.004), b(0.12, q - 0.004), 'flags:#cfc7b8')
      // The rear edge runs beside grass at the Round Church.
      quad(a(l, 0.004), a(l, -0.06), b(r, -0.06), b(r, 0.004), kerb)
    }
  }
  for (const { a, b, king, id } of spans) {
    if (b.tie) {
      silverApproach(k, b.tie, a)
      continue
    }
    const start: Vec = [a.point[0], -0.008, a.point[1]],
      end: Vec = [b.point[0], -0.008, b.point[1]]
    // Splitting at the centreline fills the shared junction without a fan
    // of overlapping coplanar discs.
    const surface = king
      ? 'aggregate:#b8aea2'
      : backsRoad.has(id) || id === westRoad || id === 'w9042753' || id === 'w3993126'
        ? 'asphalt:#9c9e9f'
        : (southRoad[id]?.asphalt ?? tarmac)
    if (id === 'w53601936') {
      a.left = greenKerb(a.left, a.point[1])
      b.right = greenKerb(b.right, b.point[1])
    }
    if (id === 'w762083762' || id === 'w3993079') {
      a.right = millEdge(a.right)
      b.left = millEdge(b.left)
    }
    quad(start, a.right(0, -0.008), b.left(0, -0.008), end, surface)
    quad(end, b.right(0, -0.008), a.left(0, -0.008), start, surface)
    verge(a, b, king, id, 1)
    verge(b, a, king, id, -1)
  }
}

// Rendering also fills minor paths and the garden. All raised verge profiles
// share this selection, including the shortened kerbs at pedestrian streets.
export function coreRoads(k: Kit, garden?: (points: Vec2[]) => void) {
  const main: Feature[] = []
  for (const f of streetAxes) {
    // The two garden branches and loop share edges with the bridge approach.
    if (f.id === 'w785727625' || f.id === 'w1053163073') continue
    if (f.id === 'w228254616') {
      garden?.(f.points)
      continue
    }
    if (southWays.has(f.id) || eastWays.has(f.id) || northWays.has(f.id) || westWays.has(f.id)) continue
    if (f.tags.name === 'Sidney Street' || shoppingWays.has(f.id) || passageWays.has(f.id)) continue
    if (f.id === 'w147493268') {
      // At both ends the last span meets flush paving. Stop the kerbs
      // before the brick bend at Market House and the flags by the lamp
      // at St Mary’s Street. The latter span otherwise cuts across them.
      const tags = { ...f.tags, surface: 'paving_stones', highway: 'pedestrian' }
      for (const points of [f.points.slice(0, 2), f.points.slice(-2)])
        if (garden) path(k, { ...f, tags, points })
      main.push({ ...f, points: f.points.slice(1, -1) })
      continue
    }
    if (f.tags.highway === 'steps' || (f.tags.bridge && raised(f))) continue
    if (
      f.tags.name &&
      (roadWidth(f) >= 4.8 || southRoad[f.id]) &&
      asphalt(f) &&
      !f.tags.bridge &&
      !sidneyApproach(f)
    )
      main.push(...southSegments(f))
    else if (garden) path(k, f)
  }
  carriageways(k, main)
}
