import { visibleWall, raised } from './CitySurface'
import { city, type Vec2, type Feature } from '../geo'
import { cityBounds } from '@camwalk/shared'
import { plane } from './Architecture'
import { length, roadWidth, streetAxes, yawOf } from './streetPlan'
import { bicycle } from './furniture'
import { fixtures, streetObstacles, surveyedLamps } from './fixtures'
import { sidneyLights, sidneyPaving } from './SidneyPaving'
import { shoppingStreets, shoppingWays } from './ShoppingStreets'
import { senatePassage, passageWays } from './SenatePassage'
import { eastPaving, eastWays } from './EastPaving'
import { northPaving, northWays } from './NorthPaving'
import {
  westPaving,
  westWays,
  westVerge,
  backsRoad,
  westRoad,
  boundaryBoards,
  greenKerb,
  coachBay,
} from './WestPaving'
import { southWays, southRoad, southPaving, southVerge, southSegments, southKerb } from './SouthPaving'
import { wayfinding } from './Wayfinding'
import type { Kit } from './kit'
import { makeShelter } from './surfaceWear'
import { walks } from './coveredWalks'
import { xuPaths } from './XuPaths'

const metal = 'metal:#363a38'
const stone = 'stone:#e7ddcf'
const slate = '#3c3a37'

function along(f: Feature, callback: (a: Vec2, b: Vec2, w: number, angle: number) => void) {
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
  const y = r.tags.bridge ? 0.02 : asphalt(r) ? -0.008 : -0.019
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
type Arm = { point: Vec2; angle: number; width: number; distance: number; left: Corner; right: Corner }

function carriageways(k: Kit, roads: Feature[]) {
  const nodes = new Map<string, Arm[]>()
  const spans: { a: Arm; b: Arm; king: boolean; id: string }[] = []
  const degree = new Map<string, number>()
  for (const road of roads)
    road.points.forEach((p, i) => {
      const ends = i === 0 || i === road.points.length - 1
      degree.set(String(p), (degree.get(String(p)) ?? 0) + (ends ? 1 : 2))
    })

  function arm(point: Vec2, end: Vec2, width: number, distance: number) {
    const key = String(point),
      angle = -yawOf(point, end)
    const edge =
      (side: number): Corner =>
      (offset, y) => [
        point[0] - side * (width + offset) * Math.sin(angle),
        y,
        point[1] + side * (width + offset) * Math.cos(angle),
      ]
    const branch = { point, angle, width, distance, left: edge(-1), right: edge(1) }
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
      if (degree.get(String(p)) !== 2 || Math.min(length(a, p), length(p, b)) >= 6) continue
      const area = (p[0] - a[0]) * (b[1] - a[1]) - (p[1] - a[1]) * (b[0] - a[0])
      if (Math.abs(area) < 0.43 * length(a, b)) points.splice(i--, 1)
    }
    const width = (southRoad[r.id]?.width ?? roadWidth(r)) / 2 + 0.02
    along({ ...r, points }, (a, b, d) => {
      spans.push({ a: arm(a, b, width, d), b: arm(b, a, width, d), king: r.id === 'w3993048', id: r.id })
    })
  }

  // A narrow fork can run out of room for two full-width carriageways.
  // Limit its two inside edges before they cross the shared bisector.
  const allowance = new Map<Arm, number>()
  const corners: { a: Arm; b: Arm; half: number }[] = []
  for (const arms of nodes.values()) {
    if (arms.length === 1) continue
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
  const kerb = 'stone:#b7b2a9'
  for (const arms of nodes.values()) {
    if (arms.length !== 1) continue
    // Close the exposed stone ends where the carriageway meets a footway.
    for (const edge of [arms[0].left, arms[0].right]) {
      quad(edge(-0.065, -0.086), edge(-0.065, 0.029), edge(0.135, 0.046), edge(0.135, -0.086), kerb)
      k.tri(edge(-0.065, 0.029), edge(-0.048, 0.046), edge(0.135, 0.046), kerb)
    }
  }
  function verge(a: Corner, b: Corner, king: boolean, id: string, side: 1 | -1) {
    if (southRoad[id]) {
      const ends = southKerb(k, id, a, b, side)
      if (!ends) return
      ;[a, b] = ends
    }
    function band(inner: number, outer: number, low: number, high: number, color: string) {
      quad(a(inner, low), a(outer, high), b(outer, high), b(inner, low), color)
    }
    // King's Parade runs from south to north. The shop side has a broad
    // inset of darker setts, opposite a narrow channel against the lawn.
    if (king) {
      const wide = side === 1 ? 1.68 : 0.34
      band(-wide, -0.065, -0.003, -0.003, 'cobble:#bca9a1')
      band(-wide - 0.104, -wide, -0.002, -0.002, 'stone:#aba399')
    } else band(-0.21, -0.065, -0.003, -0.003, '#57534d')
    const profile = southRoad[id]
    const stand = id === 'w53601936' && side === -1 && coachBay(a, b)
    if (!king && !profile?.unlined && (!backsRoad.has(id) || (id === 'w53601936' && !stand))) {
      // Older, thin paint near the church and the Pitt Building. Follow the
      // actual kerb mitres through the bend with a single pair of strokes.
      const worn = profile?.treatment === 'mary' || profile?.treatment === 'mill' || id === 'w53601936'
      const r = worn ? 0.018 : 0.025
      const tailors = id === 'w143724342' && side === 1 && a(0, 0)[0] > -23
      for (const inset of tailors ? [0.31] : [0.31, 0.445])
        band(-inset - r, -inset + r, 0.001, 0.001, worn || tailors ? 'marking:#baa46e' : 'marking:#d7b653')
    }

    band(-0.065, -0.065, -0.009, 0.029, kerb)
    band(-0.065, -0.048, 0.029, 0.046, kerb)
    band(-0.048, 0.135, 0.046, 0.046, kerb)
    band(0.135, 0.135, 0.046, -0.086, kerb)
    if (profile) southVerge(k, profile, a, b, side)
    if (backsRoad.has(id) || id === westRoad) westVerge(k, id, a, b, side)
    if (!king) return
    band(0.135, 3.948, 0.041, 0.024, 'york:#d6cbb8')
    const start = a(0.035, 0),
      end = b(0.035, 0)
    const dx = end[0] - start[0],
      dz = end[2] - start[2],
      d = Math.hypot(dx, dz)
    const count = Math.ceil(d / 0.92),
      yaw = Math.atan2(-dz, dx)
    for (let i = 1; i < count; i++)
      k.box(
        start[0] + (dx * i) / count,
        0.046,
        start[2] + (dz * i) / count,
        0.012,
        0.002,
        0.18,
        'stone:#817a71',
        0,
        yaw
      )
    if (d > 8) {
      const from = a(-0.17, 0),
        to = b(-0.17, 0)
      for (let j = 0; j < 10; j++) {
        const u = 0.15 + (j * 0.038) / d
        k.box(
          from[0] + (to[0] - from[0]) * u,
          0.013,
          from[2] + (to[2] - from[2]) * u,
          0.021,
          0.013,
          0.24,
          metal,
          0,
          yaw
        )
      }
    }
  }
  for (const { a, b, king, id } of spans) {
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
    quad(start, a.right(0, -0.008), b.left(0, -0.008), end, surface)
    quad(end, b.right(0, -0.008), a.left(0, -0.008), start, surface)
    verge(a.right, b.left, king, id, 1)
    verge(b.right, a.left, king, id, -1)
  }
}

export function ground(k: Kit) {
  // Carry the ground beyond the far plane even at the walkable boundary.
  // Restrict the historic centre's stone infill to its original survey.
  const { west, north, east, south } = cityBounds
  const [[x, z], [u, v]] = city.bounds
  for (const [left, back, right, forward, y, base] of [
    [west - 410, north - 410, east + 410, south + 410, -0.1, 'grass:#84994d'],
    [x, z, u, v, -0.085, 'pavement:#dbd8cc'],
  ] as const) {
    k.tri([left, y, back], [left, y, forward], [right, y, forward], base)
    k.tri([left, y, back], [right, y, forward], [right, y, back], base)
  }
  for (const f of city.plazas)
    plane(
      k,
      f,
      -0.059,
      f.id === 'r8117433' ? 'setts:#ae9089' : f.id === 'w674008067' ? 'york:#d1cbc0' : 'pavement:#e6dcc9'
    )
  for (const f of city.grass) plane(k, f, -0.04, f.id === 'w229900115' ? 'aggregate:#ac9177' : 'grass:#70a34e')
  const main: Feature[] = []
  let gardenEdges: Vec2[][] = []
  for (const f of streetAxes) {
    // The two garden branches and loop share edges with the bridge approach.
    if (f.id === 'w785727625' || f.id === 'w1053163073') continue
    if (f.id === 'w228254616') {
      gardenEdges = xuPaths(k, f.points)
      continue
    }
    if (southWays.has(f.id) || eastWays.has(f.id) || northWays.has(f.id) || westWays.has(f.id)) continue
    if (f.tags.name === 'Sidney Street' || shoppingWays.has(f.id) || passageWays.has(f.id)) continue
    if (f.id === 'w147493268') {
      // The edge of the Market House crossing is flush brick. A tall
      // kerb here would cut right across the curved Market Street run.
      path(k, {
        ...f,
        tags: { ...f.tags, surface: 'paving_stones', highway: 'pedestrian' },
        points: f.points.slice(0, 2),
      })
      main.push({ ...f, points: f.points.slice(1) })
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
    else path(k, f)
  }
  carriageways(k, main)
  southPaving(k)
  eastPaving(k)
  northPaving(k)
  westPaving(k)
  shoppingStreets(k)
  senatePassage(k)
  sidneyPaving(k)
  makeShelter((line) => {
    for (const edge of gardenEdges) for (let i = 1; i < edge.length; i++) line(edge[i - 1], edge[i], 0.67, 189)
    for (const [x, z, u, v] of k.kerbs()) line([x, z], [u, v], 0.72, 138)
    for (const f of city.walls.filter(visibleWall)) along(f, (a, b) => line(a, b, 0.95, 174))
    for (const f of city.buildings)
      for (const ring of [walks[f.id]?.lower ?? f.points, ...(f.holes ?? [])]) {
        ring.forEach((a, i) => {
          const b = ring[(i + 1) % ring.length]
          line(a, b, 2.85, 95)
          line(a, b, 1.06, 242)
        })
      }
    for (const { pos, r } of streetObstacles) line(pos, pos, r + 0.53, 173)
  })
  for (const f of city.water) plane(k, f, -0.015, 'water:#365854')
  for (const f of city.walls) {
    if (!visibleWall(f)) continue
    // Detailed college masonry uses the same collision lines.
    if (f.id === 'w147458665' || f.id === 'w147458667') continue
    if (f.id === 'w137017535') continue // Gate of Honour and flanking walls, w137017447
    const low = f.id === 'w95406723' || f.id === 'w95406726'
    const fence = f.tags.barrier === 'fence'
    const edward = f.id === 'w134521039' || f.id === 'w134521031'
    const h = low ? 0.54 : edward ? 0.837 : Math.min(2.3, parseFloat(f.tags.height) || 1.48)
    along(f, (a, b, w, yaw) => {
      if (f.id === 'w4273267' && a[1] > -424 && a[0] < 153) return
      if (f.id === 'w134521031' && Math.max(a[0], b[0]) > 82) return
      if (f.id === 'w166139327') return
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yaw, () => {
        if (f.id === 'w137041095')
          return boundaryBoards(k, w, Math.min(a[1], b[1]) > 115 && a[1] - b[1] > 50 && a[1] < 190)
        // St Botolph's west boundary is open ironwork. The brick return
        // belongs to the same survey way. Historic England 1126050.
        const churchyard = f.id === 'w157558420' || f.id === 'w1193313883'
        if (churchyard || (f.id === 'w133550242' && Math.abs(a[0] - b[0]) < 4)) {
          const iron = 'metal:#303535'
          k.box(0, 0.106, 0, w, 0.212, 0.362, 'portland:#b6ab9a')
          k.box(0, 0.244, 0, w, 0.075, 0.414, 'portland:#d2c6b0')
          for (const y of [0.39, 1.276]) k.box(0, y, 0, w, 0.037, 0.065, iron)
          const bays = Math.max(1, Math.round(w / 2.6))
          const bars = Math.max(2, Math.round(w / bays / 0.162))
          for (let i = 0; i <= bays * bars; i++) {
            const x = w * (i / (bays * bars) - 0.5)
            if (i % bars === 0) {
              k.cyl(x, 0.874, 0, 0.046, 0.061, 1.25, iron, 8)
              k.cyl(x, 1.477, 0, 0.082, 0.065, 0.063, iron, 8)
              k.ball(x, 1.616, 0, 0.093, 0.12, 0.093, iron)
              k.cyl(x, 1.746, 0, 0.075, 0.047, 0.052, iron, 8)
            } else {
              k.box(x, 0.848, 0, 0.025, 1.14, 0.025, iron)
              k.cyl(x, 1.455, 0, 0.003, 0.034, 0.121, iron, 6)
            }
          }
        } else if (fence) {
          if (edward || (f.id === 'w134521036' && a[0] > 79 && b[0] < 47)) {
            const n = Math.ceil(w / 0.148)
            const top = edward ? h : 1.317
            for (const y of [0.461, top]) k.box(0, y, 0, w, 0.034, 0.042, metal)
            for (let i = 0; i < n; i++) {
              const x = w * (i / n - 0.5)
              k.box(x, top * 0.5 + 0.043, 0, 0.021, top + 0.071, 0.021, metal)
              if (!edward) k.cyl(x, top + 0.153, 0, 0.001, 0.032, 0.154, metal, 5)
            }
            return
          }
          k.box(0, h, 0.0, w, 0.08, 0.09, metal)
          k.box(0, 0.12, 0, w, 0.22, 0.115, stone)
          const n = Math.ceil(w / (f.id === 'w229900115' ? 0.137 : 0.42))
          for (let i = 0; i < n; i++) k.box(-w / 2 + (i * w) / n, h / 2, 0, 0.032, h + 0.04, 0.032, metal)
        } else if (f.tags.barrier === 'hedge') k.box(0, 0.59, 0, w, 1.27, 0.44, 'grass:#50763c')
        else {
          const botolph = f.id === 'w133550242'
          const finish = botolph
            ? 'stock:#9f927b'
            : low
              ? 'stone:#d7c19f'
              : f.tags.material === 'stone'
                ? 'rubble:#fdf6e7'
                : 'brick:#f8f3e9'
          k.box(0, h / 2 - 0.035, 0, w + 0.045, h + 0.07, 0.295, finish)
          const n = low || botolph ? Math.ceil(w / 0.84) : 1
          for (let i = 0; i < n; i++) k.box(w * ((i + 0.5) / n - 0.5), h, 0, w / n - 0.009, 0.107, 0.42, stone)
        }
      })
    })
  }
}

export const lamps: Vec2[] = [
  ...surveyedLamps,
  ...sidneyLights,
  [1.94, -19],
  [4.1, -51.2],
  [9, -88.4],
  [14.1, -121],
  [28, -134],
  [28, -165.6],
  [86, -124],
  [129, -125],
  [125, -189],
  [84, -171],
  [-133, 227],
  [-151, 235],
]
// The bronze fluted posts and tubular glass were designed for Cambridge
// by Sir Albert Richardson (Historic England list entry 1400896).
function candle(k: Kit) {
  const bronze = 'metal:#514539'
  k.cyl(0, 0.32, 0, 0.113, 0.164, 0.793, bronze, 16)
  k.cyl(0, 2.239, 0, 0.053, 0.094, 3.23, bronze, 16)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    const x = Math.sin(a),
      z = Math.cos(a)
    k.rod(0.089 * x, 0.75, 0.089 * z, 0.051 * x, 3.765, 0.051 * z, 0.009, bronze, 5)
  }
  for (const y of [0.125, 0.625, 0.777, 3.706, 3.786]) k.cyl(0, y, 0, 0.121, 0.129, 0.049, bronze, 16)
  k.cyl(0, 3.896, 0, 0.168, 0.077, 0.191, bronze, 16)
  k.cyl(0, 4.716, 0, 0.134, 0.134, 1.476, '!#fdf3da', 16)
  for (const y of [3.994, 5.438]) k.cyl(0, y, 0, 0.159, 0.159, 0.073, bronze, 16)
  k.cyl(0, 5.525, 0, 0.07, 0.151, 0.141, bronze, 16)
}

function post(k: Kit) {
  k.cyl(0, 0.29, 0, 0.112, 0.167, 0.67, metal)
  k.cyl(0, 2.25, 0, 0.054, 0.087, 3.68, metal)
  for (const y of [0.13, 0.5, 0.67, 0.74, 3.72, 3.95, 4.04])
    k.cyl(0, y, 0, y < 0.7 ? 0.14 : 0.085, y < 0.7 ? 0.16 : 0.105, 0.08, metal)
  k.cyl(0, 4.1, 0, 0.23, 0.085, 0.16, metal)
  k.cyl(0, 4.46, 0, 0.272, 0.195, 0.57, '!#f8dda4', 8)
  for (let n = 0; n < 8; n++)
    k.at(0, 0, 0, (n * Math.PI) / 4, () => k.rod(0, 4.16, 0.205, 0, 4.75, 0.278, 0.016, metal))
  k.cyl(0, 4.78, 0, 0.317, 0.317, 0.094, metal, 8)
  k.cyl(0, 4.95, 0, 0.061, 0.335, 0.29, metal, 8)
  k.ball(0, 5.14, 0, 0.055, 0.11, 0.055, metal)
}

function pillar(k: Kit) {
  const red = '#a81b13'
  k.cyl(0, 0.19, 0, 0.32, 0.34, 0.39, metal, 22)
  k.cyl(0, 0.87, 0, 0.305, 0.305, 1.04, red, 22)
  for (const y of [0.39, 1.37, 1.43]) k.cyl(0, y, 0, 0.335, 0.335, 0.055, red, 22)
  k.cyl(0, 1.484, 0, 0.17, 0.341, 0.104, red, 22)
  k.box(0, 1.214, 0.297, 0.37, 0.145, 0.087, red)
  k.box(0, 1.181, 0.345, 0.313, 0.054, 0.01, '#161417')
  k.box(0, 0.941, 0.295, 0.158, 0.232, 0.029, '#e3e1d1')
  k.sign(0, 1.29, 0.342, 0.267, 0.06, 'POST OFFICE', red, '#f6e8c4')
}

export function details(k: Kit) {
  wayfinding(k)
  fixtures(k, pillar)
  for (const [x, z] of lamps) k.at(x, 0, z, 0, () => (x < 30 && z < 0 ? candle(k) : post(k)))
  k.at(-10.28, 0, -43.77, 1.8, () => pillar(k))
  for (const [x, z, count, angle] of [
    [2.75, -4, 4, -0.08],
    [3.6, -45, 4, -0.07],
    [7.26, -67, 7, -0.11],
    [13.31, -112, 5, -0.08],
    [86, -156, 4, 0.09],
    [132, -152, 6, 0.11],
    [-125, 215, 4, 0.86],
  ]) {
    for (let j = 0; j < count; j++) {
      const a = j * 2.09
      k.at(x - a * Math.sin(angle), 0, z - a * Math.cos(angle), angle, () => {
        for (const v of [-0.33, 0.33]) k.rod(0, 0, v, 0, 0.78, v, 0.026, metal)
        k.rod(0, 0.78, -0.33, 0, 0.78, 0.33, 0.026, metal)
        if (j > 0)
          k.at(-0.19, 0, 0.075, j % 2 ? 3.2 : -0.07, () =>
            bicycle(k, [slate, '#605c58', '#5c312a', '#163a4d'][j % 4], j % 4 === 0)
          )
      })
    }
  }
  for (const [x, z] of [
    [3.68, -28.3],
    [2.32, -26.3],
    [1.94, -23.3],
    [5.38, -52.7],
    [5.69, -55.85],
    [14.5, -120.1],
    [15.35, -125.6],
  ]) {
    k.cyl(x, 0.48, z, 0.068, 0.088, 0.97, metal)
    k.cyl(x, 0.825, z, 0.075, 0.075, 0.04, '#cecec1')
    k.ball(x, 0.969, z, 0.076, 0.064, 0.076, metal)
  }
  // Cast-iron pavement covers and inset access panels.
  for (const [x, z] of [
    [6, -18],
    [9, -29],
    [4.5, -42],
    [10, -74],
    [16, -118],
    [56, -122],
    [99, -120],
    [-78, 201],
  ]) {
    k.cyl(x, 0.016, z, 0.327, 0.327, 0.015, '#4d4b45', 32)
    for (let i = -4; i < 5; i++)
      k.box(x + i * 0.057, 0.026, z, 0.024, 0.01, 0.53 - Math.abs(i) * 0.043, '#32332f')
  }
}
