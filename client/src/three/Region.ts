import { withinCity } from '@camwalk/shared'
import type { Feature, Marker, Vec2 } from '../geo'
import { rng } from '../art/pixel'
import { region } from '../geo/region'
import { plane } from './Architecture'
import { buildingDetails } from './blocks'
import { partyWalls, regionalBuilding } from './regionalBuilding'
import { isStationSquare, paveStationSquare, stationRoadApron } from './regional/stationSquare'
import { isEddingtonSquare, paveEddingtonSquare } from './regional/eddington'
import { cemeteryDrive, petersfieldStreet } from './regional/millPetersfield'
import { millFootways, millJunction } from './regional/millStreet'
import { sighs } from './regionalSites'
import { perimeter, paintPerimeter } from './Perimeter'
import { inSections, type Kit } from './kit'
import { length, nearest, occupies, roadWidth } from './streetPlan'

type Point = [number, number, number]
type Span = { f: Feature; index: number; start: number; rail: boolean }
const streets = new Set([
  'trunk',
  'trunk_link',
  'motorway',
  'motorway_link',
  'primary',
  'primary_link',
  'secondary',
  'secondary_link',
  'tertiary',
  'tertiary_link',
  'unclassified',
  'residential',
  'living_street',
])
const hard = new Set(['asphalt', 'concrete', 'paved', 'tarmac'])
const localFootway = 1.48
const soft = new Set(['fine_gravel', 'gravel', 'dirt', 'earth', 'unpaved', 'compacted', 'grass'])
// At the three hand-modelled exits, taper to the surveyed kerb position
// and carry the double yellow lines to the next junction.
const exits: Record<string, { start?: number; end?: number; lines: number[] } | undefined> = {
  w4604369: { lines: [0.31, 0.445] }, // Silver Street
  w43407810: { start: 3.14, lines: [0.208, 0.324] }, // St Andrew's Street
  w1094374095: { end: 3.52, lines: [0.31, 0.445] }, // Trumpington Street
}

// A continuous strip shares both edges at a bend. Limit mitres on short,
// sharp switchbacks. Neighbouring chunks compute identical joint vertices.
function joint(points: Vec2[], i: number): Vec2 {
  const last = points.length - 1
  const loop = last > 2 && length(points[0], points[last]) < 0.005
  const a = points[i ? i - 1 : loop ? last - 1 : i]
  const b = points[i]
  const c = points[i < last ? i + 1 : loop ? 1 : i]
  const d = length(a, b) || 1,
    e = length(b, c) || 1
  const x = (a[1] - b[1]) / d,
    z = (b[0] - a[0]) / d
  const u = (b[1] - c[1]) / e,
    v = (c[0] - b[0]) / e
  const scale = 1 / Math.max(0.65, 1 + x * u + z * v)
  return [(x + u) * scale, (z + v) * scale]
}

function ribbon(k: Kit, { f, index, rail, start }: Span) {
  const { points, tags } = f,
    a = points[index],
    b = points[index + 1]
  const n = joint(points, index),
    m = joint(points, index + 1)
  const d = length(a, b)
  const bridge = !!tags.bridge && tags.bridge !== 'no'
  const road = streets.has(tags.highway),
    cycle = tags.highway === 'cycleway'
  const half = rail ? 1.83 : roadWidth(f) / 2
  const exit = exits[f.id]
  if (exit?.start && index === 0) {
    n[0] *= exit.start / half
    n[1] *= exit.start / half
  }
  if (exit?.end && index === points.length - 2) {
    m[0] *= exit.end / half
    m[1] *= exit.end / half
  }
  const y = bridge ? 0.031 : rail ? -0.023 : road ? -0.009 : cycle ? -0.017 : -0.021
  function point(t: number, r: number, h: number): Point {
    return [
      a[0] + n[0] * r + t * (b[0] - a[0] + (m[0] - n[0]) * r),
      h,
      a[1] + n[1] * r + t * (b[1] - a[1] + (m[1] - n[1]) * r),
    ]
  }
  function band(left: number, right: number, height: number, finish: string, t = 0, u = 1) {
    const p = point(t, left, height),
      q = point(t, right, height)
    const s = point(u, left, height),
      r = point(u, right, height)
    k.tri(p, q, r, finish)
    k.tri(p, r, s, finish)
  }
  // Keep a constant metric pitch along the whole way, including across a
  // chunk boundary. At a split, the last sleeper or dash is shared.
  function repeat(step: number, size: number, startAt: number, paint: (a: number, b: number) => void) {
    let t = Math.floor((start - startAt) / step) * step + startAt - start
    for (; t < d; t += step) if (t + size > 0) paint(Math.max(0, t / d), Math.min(1, (t + size) / d))
  }
  if (rail) {
    band(-half, half, y, 'asphalt:#a79584')
    repeat(0.71, 0.222, 0, (s, t) => band(-1.204, 1.204, y + 0.006, 'marking:#64564c', s, t))
    for (const r of [-0.7175, 0.7175]) {
      band(r - 0.078, r + 0.078, y + 0.009, 'marking:#674738')
      band(r - 0.037, r + 0.037, y + 0.015, 'marking:#b3ac9e')
    }
    return
  }
  const surface = tags.surface
  const finish =
    soft.has(surface) || tags.highway === 'track'
      ? 'aggregate:#baa382'
      : surface === 'paving_stones' || tags.highway === 'pedestrian'
        ? 'flags:#e3dacc'
        : surface === 'cobblestone' || surface === 'sett'
          ? 'setts:#beb5a8'
          : road || cycle || hard.has(surface) || tags.highway === 'service'
            ? 'asphalt:#c6c1b7'
            : 'pavement:#dbd6cb'
  if (isEddingtonSquare(f)) return
  // Keep a narrow foundation below the mapped surfaces at the edges of
  // the plazas, where the estimated road widths can miss the kerb.
  if (isStationSquare(f)) {
    band(-half, half, -0.061, finish)
    return
  }
  // A contrasting flush band follows the cycle route through the hotel
  // plaza. Keep the original strip beneath the carriageway at both ends.
  if (f.id === 'w455716257') {
    band(-half, half, y, finish)
    const from = index === 0 ? 3.32 / d : 0
    const end = index === points.length - 2 ? 1 - 3.55 / d : 1
    band(-half, half, 0.003, 'flags:#c8c4b6', from, end)
    for (const side of [-1, 1]) band(side * (half - 0.12), side * half, 0.006, 'flags:#aba69a', from, end)
    return
  }
  // The asphalt service lane at the south end of the ticket hall is
  // separately mapped across the paved area. The walking paths are flush.
  band(-half, half, f.id === 'w636422252' ? 0.003 : y, finish)
  const arterial = /^(trunk|primary|secondary|tertiary|motorway)$/.test(tags.highway)
  // The narrow carriageway opposite Willis Road has no centre dashes.
  const millParade = f.id === 'w1530338643' && [a, b].some(([x, z]) => x === 1072.5 && z === 262)
  if (!millParade && arterial && half > 2.64 && tags.oneway !== 'yes' && tags.junction !== 'roundabout') {
    repeat(6, 1.985, 1.86, (s, t) => band(-0.055, 0.055, y + 0.006, 'marking:#d9d7c7', s, t))
  }
  // Use a lower layer for the side walk and gutter so a crossing road
  // cleanly cuts through both. An independently mapped footway wins too.
  if (road && !bridge && !/^(trunk|motorway)/.test(tags.highway)) {
    for (const side of [-1, 1]) {
      const r = half * side
      if (tags.sidewalk !== 'no' && tags.sidewalk !== 'separate')
        band(r, r + side * (arterial ? 1.88 : localFootway), -0.037, 'pavement:#cbc5b9')
      band(r, r + side * 0.198, -0.031, 'pavement:#a49b8e')
      band(r, r + side * 0.039, -0.026, 'asphalt:#655f58')
      if (exit)
        for (const inset of exit.lines) {
          const offset = side * (half - inset)
          band(offset - 0.023, offset + 0.023, y + 0.01, 'marking:#ccb15e')
        }
    }
  }
  if (f.id === 'w1530338643') {
    millFootways(k, a, b, half, point)
    petersfieldStreet(k, a, b, half, point)
  }
  if (f.id === 'w3987082' && index === 1) cemeteryDrive(k, a, b)
  if (f.id === 'w3987087' && index === points.length - 2) millJunction(k, b, a, half, false)
  if (f.id === 'w3987083' && index === 0) millJunction(k, a, b, half, true)
  if (bridge) {
    if (f.id === 'w172186487') {
      sighs(k, a, b, half)
      return
    }
    // The initial outer bridge deck is level with the walking plane. The
    // railings and stone coping indicate which way crosses the water.
    for (const side of [-1, 1]) {
      const r = side * (half + 0.1)
      for (const h of [0.114, 0.568, 1.03]) {
        const p = point(0, r, h),
          q = point(1, r, h)
        k.rod(...p, ...q, h < 0.2 ? 0.123 : 0.037, h < 0.2 ? 'stone:#beb39c' : 'metal:#414440', 8)
      }
      const count = Math.ceil(d / 1.45)
      for (let i = 0; i < count; i++) {
        const [x, , z] = point(i / count, r, 0)
        k.cyl(x, 0.542, z, 0.037, 0.049, 1.082, 'metal:#414440', 7)
      }
    }
  }
}

// Choose a front from the measured outline and nearby carriageways. Test
// which side faces the road to avoid doors on the back of terraced rows.
function frontage({ points }: Feature, nearby: Span[]) {
  const orientation = Math.sign(
    points.reduce((total, [x, z], i) => {
      const [u, v] = points[(i + 1) % points.length]
      return total + x * v - u * z
    }, 0)
  )
  let best = 24 ** 2,
    front: Vec2 | undefined,
    road: Span | undefined
  for (let i = 0; i < points.length; i++) {
    const a = points[i],
      b = points[(i + 1) % points.length],
      w = length(a, b)
    if (w < 2.41 || partyWalls.has(a)) continue
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2
    const nx = (orientation * (b[1] - a[1])) / w,
      nz = (orientation * (a[0] - b[0])) / w
    for (const span of nearby) {
      const { f, index } = span
      const p = f.points[index],
        q = f.points[index + 1]
      const d = nearest(x, z, p, q)
      if (d < best && nearest(x + nx, z + nz, p, q) < d - Math.sqrt(d)) {
        front = a
        road = span
        best = d
      }
    }
  }
  if (road) {
    const { f, index } = road
    const { highway, sidewalk, bridge } = f.tags
    if (highway === 'residential' && sidewalk !== 'no' && sidewalk !== 'separate' && !bridge) {
      return {
        front,
        pavement: {
          p: f.points[index],
          q: f.points[index + 1],
          edge: roadWidth(f) / 2 + localFootway,
          sidewalk,
        },
      }
    }
  }
  return { front }
}

type Tile = {
  buildings: Feature[]
  grass: Feature[]
  water: Feature[]
  squares: Feature[]
  spans: Span[]
  fences: [Vec2, Vec2][]
  edges: [Vec2, Vec2][]
  left: number
  right: number
  back: number
  forward: number
}

const cells = new Map<string, Tile>()
const roads = new Map<string, Span[]>()

function distanceSq(c: Tile, x: number, z: number) {
  const dx = Math.max(c.left - x, 0, x - c.right),
    dz = Math.max(c.back - z, 0, z - c.forward)
  return dx * dx + dz * dz
}

function nearbyRoads(key: string) {
  return roads.get(key.split(':')[1]) ?? []
}

function paintBuilding(k: Kit, b: Feature, nearby: Span[]) {
  const { front, pavement } = frontage(b, nearby)
  regionalBuilding(k, b, front, pavement)
}

// Keep the district's street context for doorways without painting scenery.
export function paintRegionalBuilding(k: Kit, id: string) {
  for (const [key, cell] of cells) {
    const b = cell.buildings.find((b) => b.id === id)
    if (b) return paintBuilding(k, b, nearbyRoads(key))
  }
}

function chunks() {
  const size = 135
  function bucket(left: number, back: number, right: number, forward: number) {
    const x = Math.floor(((left + right) * 0.5) / size),
      z = Math.floor(((back + forward) * 0.5) / size)
    // A long river polygon should never keep a dense city block resident.
    const key = (right - left > size || forward - back > size ? 'area:' : 'block:') + x + ',' + z
    let cell = cells.get(key)
    if (!cell) {
      cell = {
        buildings: [],
        grass: [],
        water: [],
        squares: [],
        spans: [],
        fences: [],
        edges: [],
        left,
        right,
        back,
        forward,
      }
      cells.set(key, cell)
    } else {
      cell.left = Math.min(cell.left, left)
      cell.right = Math.max(cell.right, right)
      cell.back = Math.min(cell.back, back)
      cell.forward = Math.max(cell.forward, forward)
    }
    return cell
  }
  for (const [a, b] of perimeter) {
    bucket(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])).edges.push([
      a,
      b,
    ])
  }
  const squares = region.roads.filter((f) => isStationSquare(f) || isEddingtonSquare(f))
  for (const kind of ['buildings', 'grass', 'water', 'squares'] as const) {
    for (const f of kind === 'squares' ? squares : region[kind]) {
      if (f.points.length < 3) continue
      let left = Infinity,
        back = Infinity,
        right = -Infinity,
        forward = -Infinity
      for (const [x, z] of f.points) {
        left = Math.min(x, left)
        back = Math.min(z, back)
        right = Math.max(x, right)
        forward = Math.max(z, forward)
      }
      bucket(left, back, right, forward)[kind].push(f)
    }
  }
  for (const rail of [false, true])
    for (const f of rail ? region.railways : region.roads) {
      if (f.tags.tunnel === 'yes') continue
      let start = 0
      for (let index = 0; index < f.points.length - 1; index++) {
        const a = f.points[index],
          b = f.points[index + 1],
          d = length(a, b)
        if (d < 0.01) continue
        const span = { f, index, start, rail }
        start += d
        const left = Math.min(a[0], b[0]),
          back = Math.min(a[1], b[1])
        const right = Math.max(a[0], b[0]),
          forward = Math.max(a[1], b[1])
        bucket(left, back, right, forward).spans.push(span)
        if (rail || (!streets.has(f.tags.highway) && f.tags.highway !== 'pedestrian')) continue
        for (let x = Math.floor((left - 24) / size); x <= Math.floor((right + 24) / size); x++)
          for (let z = Math.floor((back - 24) / size); z <= Math.floor((forward + 24) / size); z++) {
            const key = x + ',' + z
            if (!roads.has(key)) roads.set(key, [])
            roads.get(key)!.push(span)
          }
      }
    }
  // The collision contours are already cut around road and pedestrian
  // crossings. Leave the rail mouths open too, including long diagonals
  // crossing several tracks at once.
  const tracks = region.railways.flatMap((f) => f.points.slice(1).map((q, i) => [f.points[i], q] as const))
  for (const f of region.railReserves)
    for (const ring of [f.points, ...(f.holes ?? [])]) {
      ring.forEach((a, i) => {
        const b = ring[(i + 1) % ring.length],
          d = length(a, b)
        if (d < 0.1) return
        const left = Math.min(a[0], b[0]),
          back = Math.min(a[1], b[1])
        const right = Math.max(a[0], b[0]),
          forward = Math.max(a[1], b[1])
        if (
          tracks.some(([p, q]) => {
            if (
              Math.max(p[0], q[0]) < left - 1.6 ||
              Math.min(p[0], q[0]) > right + 1.6 ||
              Math.max(p[1], q[1]) < back - 1.6 ||
              Math.min(p[1], q[1]) > forward + 1.6
            )
              return false
            const cross = (u: Vec2, v: Vec2, w: Vec2) =>
              (v[0] - u[0]) * (w[1] - u[1]) - (v[1] - u[1]) * (w[0] - u[0])
            return (
              (cross(a, b, p) * cross(a, b, q) < 0 && cross(p, q, a) * cross(p, q, b) < 0) ||
              nearest(...p, a, b) < 2.25 ||
              nearest(...q, a, b) < 2.25 ||
              nearest(...a, p, q) < 2.25 ||
              nearest(...b, p, q) < 2.25
            )
          })
        )
          return
        bucket(left, back, right, forward).fences.push([a, b])
      })
    }
  return Array.from(cells, ([key, c]) => ({
    key,
    detail: buildingDetails.tile(c.buildings),
    // The neighbourhood centre moves in 45 m increments. Keep one extra
    // interval beyond the visible fog range so a walking turn never reveals
    // a missing strip. Distance uses the complete bounds of each feature.
    near(x: number, z: number, radius = 344) {
      return distanceSq(c, x, z) < radius ** 2
    },
    distance(x: number, z: number) {
      return Math.sqrt(distanceSq(c, x, z))
    },
    ...inSections(function* (k: Kit) {
      for (const f of c.grass) {
        const field = ['meadow', 'farmland', 'grassland'].includes(f.tags.landuse)
        plane(k, f, field ? -0.054 : -0.046, field ? 'grass:#9cac59' : 'grass:#78a556')
      }
      for (const f of c.water) plane(k, f, -0.025, 'water:#365854')
      for (const f of c.squares) {
        if (isEddingtonSquare(f)) paveEddingtonSquare(k, f)
        else paveStationSquare(k, f)
        if (f.id === 'w1442894849') stationRoadApron(k)
      }
      for (const span of c.spans) ribbon(k, span)
      if (c.edges.length) paintPerimeter(k, c.edges, cells)
      for (const [a, b] of c.fences) {
        const d = length(a, b),
          count = Math.ceil(d / 3.2),
          iron = 'metal:#354145'
        const yaw = Math.atan2(a[1] - b[1], b[0] - a[0])
        for (const h of [0.46, 1.04])
          k.box((a[0] + b[0]) / 2, h, (a[1] + b[1]) / 2, d + 0.023, 0.062, 0.051, iron, 0, yaw)
        for (let i = 0; i < count; i++) {
          const t = i / count
          k.box(a[0] + t * (b[0] - a[0]), 0.504, a[1] + t * (b[1] - a[1]), 0.084, 1.221, 0.077, iron, 0, yaw)
        }
      }
      // A tile can have a long section of road and no buildings.
      yield
      const nearby = nearbyRoads(key)
      for (const b of c.buildings) {
        paintBuilding(k, b, nearby)
        yield
      }
    }),
  }))
}

export const regionalDistricts = chunks()

// The OSM extract contains both individual trees and larger wooded areas.
// Fill in the latter only behind the playable edge. Reuse the road tiles
// above so that a path running through a wood still has a clear sightline.
export function outerWood(i: number, j: number, width: number, measured: Marker[]) {
  const x0 = i * width,
    z0 = j * width
  if (withinCity(x0 + width / 2, z0 + width / 2, width * 0.71)) return
  const nearby = Array.from(cells.values()).filter(
    (c) => c.left < x0 + width + 11 && c.right > x0 - 11 && c.back < z0 + width + 11 && c.forward > z0 - 11
  )
  const woods = nearby.flatMap((c) =>
    c.grass.filter(({ tags: t }) => t.natural === 'wood' || t.natural === 'scrub' || t.landuse === 'forest')
  )
  if (!woods.length) return
  const r = rng(i * 4096 + j)
  const step = width / 8
  for (let u = 0; u < 8; u++)
    for (let v = 0; v < 8; v++) {
      const x = x0 + (u + 0.17 + r(0.66)) * step,
        z = z0 + (v + 0.17 + r(0.66)) * step
      if (withinCity(x, z)) continue
      const wood = woods.find((f) => occupies(x, z, f))
      if (!wood || measured.some(({ point: [a, b] }) => (x - a) ** 2 + (z - b) ** 2 < 16)) continue
      if (
        nearby.some((c) =>
          c.spans.some(
            ({ f, index, rail }) =>
              nearest(x, z, f.points[index], f.points[index + 1]) < (rail ? 3.5 : roadWidth(f) * 0.5 + 1.6) ** 2
          )
        )
      )
        continue
      const scrub = wood.tags.natural === 'scrub'
      measured.push({
        id: 'f' + Math.floor(r(2 ** 31)),
        point: [x, z],
        tags: { height: String(scrub ? 2 + r(2.1) : 9.1 + r(5.6)) },
      })
    }
}
