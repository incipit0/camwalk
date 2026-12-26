import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { gateAxis, length, roadWidth } from '../roadPlan'
import { pathJoints } from './pathJoints'
import { unraised } from './places'
import { residentialKerbs, type KerbFit } from './residentialKerbs'
import { studies } from './streetStudies'

type Point = [number, number, number]
export const localFootway = 1.48
export const streets = new Set([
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
// At the three hand-modelled exits, taper to the surveyed kerb position
// and carry the double yellow lines to the next junction.
const exits: Record<string, { start?: number; end?: number; lines: number[] } | undefined> = {
  w4604369: { lines: [0.31, 0.445] }, // Silver Street
  w43407810: { start: 3.14, lines: [0.208, 0.324] }, // St Andrew's Street
  w947874751: { end: 3.14, lines: [] }, // Shared mitre with Emmanuel Street
  w1094374095: { end: 3.52, lines: [0.31, 0.445] }, // Trumpington Street
}

// A continuous strip shares both edges at a bend. Limit mitres on short,
// sharp switchbacks. Neighbouring chunks compute identical joint vertices.
function joint(points: Vec2[], i: number, profile?: Profile): Vec2 {
  const last = points.length - 1
  if ((points === northWalk.points && !i) || (points === southWalk.points && i === last)) return walkJoint
  const loop = last > 2 && length(points[0], points[last]) < 0.005
  const a = i ? points[i - 1] : (profile?.before ?? points[loop ? last - 1 : i])
  const b = points[i]
  const c = i < last ? points[i + 1] : (profile?.after ?? points[loop ? 1 : i])
  const d = length(a, b) || 1,
    e = length(b, c) || 1
  const x = (a[1] - b[1]) / d,
    z = (b[0] - a[0]) / d
  const u = (b[1] - c[1]) / e,
    v = (c[0] - b[0]) / e
  const scale = 1 / Math.max(0.65, 1 + x * u + z * v)
  return [(x + u) * scale, (z + v) * scale]
}

// The two timber spans follow the bank from Quayside towards Jesus Green.
// Their connecting way w1421108252 is a 94 cm link across the landward edge.
const southWalk = region.roads.find((f) => f.id === 'w1421108253')!
const northWalk = region.roads.find((f) => f.id === 'w48650737')!
const walkJoint = joint([southWalk.points.at(-2)!, northWalk.points[0], northWalk.points[1]], 1)
const pathEnds = pathJoints(region.roads, joint)
export const riversideWalk = (f: Feature) => f.id === southWalk.id || f.id === northWalk.id

// The walking surface over this reach is the uncut terrain. Place timber
// at that level. The painted finishes on both banks already sit lower.
export const boardwalkLevel = 0

// The flags meet both timber edges at the rail ends and share the mitre
// between them. A straight chord here would leave a triangular gap.
export function boardwalkOpening() {
  const last = southWalk.points.length - 2
  const south = roadSection(southWalk, last)
  const north = roadSection(northWalk, 0)
  const from = groundRailLimits(northWalk, 0, 1, north.d)![0]
  const to = groundRailLimits(southWalk, last, 1, south.d)![1]
  return [
    north.point(from, north.half + 0.1, boardwalkLevel),
    north.point(0, north.half + 0.1, boardwalkLevel),
    south.point(to, south.half + 0.1, boardwalkLevel),
  ]
}

export function groundRailLimits(f: Feature, i: number, side: number, d: number): [number, number] | undefined {
  const south = f.id === southWalk.id
  // No transverse rail across the side entrance or the half-metre elbow
  // at Quayside. Estimate a 1.22 m setback for turning off the boardwalk.
  if (f.id === 'w1421108252' || (south && i === 0)) return
  if (side < 0 || !riversideWalk(f)) return [0, 1]
  return [i === (south ? 1 : 0) ? 1.22 / d : 0, south && i === f.points.length - 2 ? 1 - 1.22 / d : 1]
}

export function roadSection(f: Feature, index: number, rail = false) {
  // The regional survey rounds the Silver Street endpoint to decimetres.
  // Share the core bus gate's centre and mitre, keeping the mapped stations
  // for the dropped kerbs and lines at the opposite end.
  const gate = f.id === 'w4604369' && index === 0
  const { points } = f,
    a = gate ? gateAxis[0] : points[index],
    b = points[index + 1]
  const profile = profiles.get(f)
  const path = rail || profile ? undefined : pathEnds.get(f)
  const n = gate ? joint([gateAxis[1], a, b], 1) : (index === 0 && path?.start) || joint(points, index, profile)
  const m = (index + 2 === points.length && path?.end) || joint(points, index + 1, profile)
  const d = length(points[index], b)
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
  function point(t: number, r: number, h: number): Point {
    return [
      a[0] + n[0] * r + t * (b[0] - a[0] + (m[0] - n[0]) * r),
      h,
      a[1] + n[1] * r + t * (b[1] - a[1] + (m[1] - n[1]) * r),
    ]
  }
  // Keep the full flag width outside the kerbs. Interpolate the
  // carriageway between them, including the low crossing at Hooper St.
  const start = profile?.kerbs?.[index]
  const end = profile?.kerbs?.[index + 1]
  if (!start && !end) return { point, d, half, exit, gate, taper: 0, fade: 0, bends: undefined }
  const fade = start && !end && profile.fade ? Math.min(1, profile.fade / d) : 0
  const taper = !start && (end?.[0] || end?.[1]) ? Math.max(0, 1 - clearance / d) : fade
  // The offsets at a bend use the same mitre as the original section.
  // Interpolate their displacement vectors, so the kerb between bends is
  // straight even where the two end normals differ. A simple taper has
  // one intermediate point at the original kerb.
  function edge(t: number, left = 0, right = 0) {
    const x = n[0] + t * (m[0] - n[0])
    const z = n[1] + t * (m[1] - n[1])
    return { t, left, right, x, z }
  }
  const interior =
    profile?.bends?.[index]?.map(([s, l, r]) => edge(s / d, l, r)) ??
    (taper > 0 && taper < 1 ? [edge(taper)] : undefined)
  const row = [edge(0, start?.[0], start?.[1]), ...(interior ?? []), edge(1, end?.[0], end?.[1])]
  function shifted(t: number, r: number, h: number): Point {
    let i = 1
    while (i < row.length - 1 && t > row[i].t) i++
    const a = row[i - 1],
      b = row[i]
    const k = (t - a.t) / (b.t - a.t)
    const p = point(t, r, h)
    const q = Math.max(0, Math.min(1, (r / half + 1) / 2))
    const u = (1 - k) * (a.left + q * (a.right - a.left))
    const v = k * (b.left + q * (b.right - b.left))
    p[0] += u * a.x + v * b.x
    p[2] += u * a.z + v * b.z
    return p
  }
  return { point: shifted, d, half, exit, gate, taper, fade, bends: interior?.map((e) => e.t) }
}

type Profile = Partial<KerbFit> & {
  stations: number[]
  cuts: number[]
  before?: Vec2
  after?: Vec2
}
// These footways lie behind a verge. Carry the walking height to the garden
// line, 6.2 m from the axis in the lidar cited at roadWidth.
const behindVerge: Record<string, number | undefined> = { w4076056: 2.95, w4076061: 3.5 }
export const footWidth = (f: Feature) =>
  behindVerge[f.id] ??
  studies.get(f.id)?.footway ??
  (/^(primary|secondary|tertiary)$/.test(f.tags.highway) ? 1.88 : localFootway)
const node = ([x, z]: Vec2) => Math.round(x * 10) * 131072 + Math.round(z * 10)
export const clearance = 4.6,
  ramp = 1.5

// A mapped way can end at an ordinary bend. Continue a matching pair of
// pavements around it, sharing the mitre across separately loaded cells.
// Drop the edge at junctions, including streets that end at an interior node.
function streetProfiles() {
  const profiles = new Map<Feature, Profile>()
  const ends = new Map<number, Feature[]>()
  const interior = new Set<number>()
  for (const f of region.roads) {
    const { tags, points } = f
    if (!streets.has(tags.highway) && tags.highway !== 'service') continue
    if (tags.tunnel === 'yes' || (tags.bridge && tags.bridge !== 'no')) continue
    for (const p of [points[0], points.at(-1)!]) {
      const key = node(p)
      const neighbours = ends.get(key)
      if (neighbours) neighbours.push(f)
      else ends.set(key, [f])
    }
    for (let i = 1; i < points.length - 1; i++) interior.add(node(points[i]))
    // Mill Road and Station Place have bespoke flush aprons. The guided
    // busway's parallel pedestrian/cycle path has its own mapped axis.
    if (f.id === 'w1530338643' || f.id === 'w89361669' || tags.name === 'Cambridgeshire Guided Busway') continue
    if (/^(trunk|motorway|service|living_street)/.test(tags.highway)) continue
    if (tags.sidewalk === 'no' || tags.sidewalk === 'separate' || tags.junction === 'roundabout') continue
    if (unraised.has(f.id)) continue
    const stations = [0]
    for (let i = 1; i < points.length; i++) stations.push(stations[i - 1] + length(points[i - 1], points[i]))
    profiles.set(f, { stations, cuts: [], ...residentialKerbs[f.id] })
  }
  for (const [f, profile] of profiles) {
    const { stations, cuts } = profile
    for (let i = 0; i < stations.length; i++) {
      // A change of survey at the bus gate is a through pavement.
      if (f.id === 'w4604369' && i === 0) continue
      const key = node(f.points[i])
      const neighbours = ends.get(key)
      if (i && i < stations.length - 1) {
        if (neighbours) cuts.push(stations[i])
        continue
      }
      const other = neighbours?.length === 2 && !interior.has(key) && neighbours.find((g) => g !== f)
      if (
        other &&
        profiles.has(other) &&
        roadWidth(other) === roadWidth(f) &&
        footWidth(other) === footWidth(f) &&
        !/^(left|right)$/.test(f.tags.sidewalk) &&
        !/^(left|right)$/.test(other.tags.sidewalk)
      ) {
        const next = node(other.points[0]) === key ? other.points[1] : other.points.at(-2)!
        if (i) profile.after = next
        else profile.before = next
      } else cuts.push(stations[i])
    }
  }
  // Align the two kerbs at Gwydir Cottages and through the narrower rows
  // towards the cycle cut-through. These are estimates in metres to the
  // right of the usual left and right edges, fitted to the mapped fronts.
  // Keep the junction drops but share their mitres across the side roads.
  const run: [string, (Vec2 | undefined)[]][] = [
    ['w1113762764', [undefined, undefined, undefined, [1.57, 1.38]]],
    [
      'w3128387',
      [
        [1.57, 1.38],
        [-0.32, -0.31],
        [0.63, 0.59],
        [1.45, 1.3],
        [1.58, 1.17],
        [1.67, 0.19],
        [-0.26, -0.44],
      ],
    ],
    [
      'w177429419',
      [
        [-0.26, -0.44],
        [-0.21, -0.37],
      ],
    ],
  ]
  let previous: Feature | undefined
  for (const [id, kerbs] of run) {
    const way = region.roads.find((f) => f.id === id)!
    const profile = profiles.get(way)!
    profile.kerbs = kerbs
    if (previous) {
      profiles.get(previous)!.after = way.points[1]
      profile.before = previous.points.at(-2)
    }
    previous = way
  }
  // Where Seymour Street leaves Vinery Road the mapped line runs 3 m from the end
  // house on the north side (w484549828) and 6.2 m from the one on the south
  // (w134016447). The telegraph pole of https://www.geograph.org.uk/photo/8037795
  // (5 May 2025) stands a metre north of that line, on the pavement. Lay the street
  // between the two houses and bring it back to its line past the first gardens.
  const seymour = profiles.get(region.roads.find((f) => f.id === 'w3959621')!)!
  seymour.kerbs = [[2.4, 2.2]]
  seymour.fade = 40
  return profiles
}
export const profiles = streetProfiles()
