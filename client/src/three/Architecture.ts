import type { RoofSampler } from '../surveyMesh'
import { buildingDetails } from './blocks'
import { blueBoarShells } from './BlueBoar'
import { gibbsId, wallSegments } from './blocks/gibbsPassage'
import { walks, underStorey, coveredWalk } from './coveredWalks'
import { eastFacade } from './EastFrontages'
import { surveyHeight, surveyLift } from '../geo/heights'
import { trinityFront, trinityHeight } from './TrinityPhoto'
import { benetEaves, benetFront } from './BenetStreet'
import { northSidneyHeight, northSidneyFront } from './NorthSidney'
import { southSidneyFront, southSidneyHeight } from './SouthernSidney'
import { senateHouse } from './Senate'
import { hillDetail, replacesHillWall } from './SenateHill'
import { guildReturn } from './Guildhall'
import { hasParadePhoto } from './ParadePhoto'
import { ShapeUtils, Vector2 } from 'three'
import { city, type Feature, type Vec2 } from '../geo'
import type { Kit } from './kit'
import { buildings, length, nearest, yawOf } from './streetPlan'
import { regionalFacades } from './regionalSites'

type Point = [number, number, number]
function triangulate(f: Feature, y: number) {
  const rings = [f.points, ...(f.holes ?? [])].map((ps) => ps.map((p) => new Vector2(...p)))
  const triangles = ShapeUtils.triangulateShape(rings[0], rings.slice(1))
  const flat = rings.flat().map((v) => [v.x, y, v.y] as Point)
  return { flat, triangles }
}

export function plane(k: Kit, f: Feature, y: number, tint: string) {
  const { flat, triangles } = triangulate(f, y)
  for (const [a, b, c] of triangles) k.tri(flat[a], flat[c], flat[b], tint)
}

// Lift only the inside of the triangulated footprint. The distance to its
// nearest wall gives a hip on a corner and a valley around an inner court.
function roof(k: Kit, b: Feature, h: number, rise: number, finish: string, sample?: RoofSampler) {
  if (!rise) return plane(k, b, h, finish)
  const { flat, triangles } = triangulate(b, h)
  const edges: number[] = []
  const across: Point[] = []
  for (const p of [b.points, ...(b.holes ?? [])]) {
    let prev = p[p.length - 1]
    for (const next of p) {
      const dx = next[0] - prev[0],
        dz = next[1] - prev[1]
      edges.push(prev[0], prev[1], dx, dz, 1 / (dx * dx + dz * dz || 1))
      prev = next
    }
  }
  function lift(x: number, z: number): Point {
    let d = 14
    for (let i = 0; i < edges.length; i += 5) {
      const a = x - edges[i],
        c = z - edges[i + 1],
        dx = edges[i + 2],
        dz = edges[i + 3]
      const t = Math.min(1, Math.max(0, (a * dx + c * dz) * edges[i + 4]))
      d = Math.min(d, (a - dx * t) ** 2 + (c - dz * t) ** 2)
    }
    const measured = surveyLift(b.id, x, z, h)
    const offset = Math.sqrt(d)
    const y = measured === undefined ? h + Math.min(rise, offset * 0.79) : Math.min(h + offset * 2, measured)
    return [x, y, z]
  }
  if (sample) return sample(k, finish, flat, triangles, lift)
  const mid = (a: Point, b: Point) => lift((a[0] + b[0]) / 2, (a[2] + b[2]) / 2)
  // Split across a ridge rather than building a rectangular roof per wall.
  // The same edge on adjacent triangles gets the same heights.
  function fill(a: Point, b: Point, c: Point, depth = 0) {
    if (depth < 6) {
      const p = mid(a, b),
        q = mid(b, c),
        r = mid(c, a)
      const u = Math.abs(p[1] - (a[1] + b[1]) / 2)
      const v = Math.abs(q[1] - (b[1] + c[1]) / 2)
      const w = Math.abs(r[1] - (c[1] + a[1]) / 2)
      const max = Math.max(u, v, w)
      if (max > 0.24) {
        if (max === u) {
          fill(a, p, c, depth + 1)
          fill(p, b, c, depth + 1)
        } else if (max === v) {
          fill(b, q, a, depth + 1)
          fill(q, c, a, depth + 1)
        } else {
          fill(c, r, b, depth + 1)
          fill(r, a, b, depth + 1)
        }
        return
      }
    }
    // The kit uses local X / Y for non-horizontal mapped triangles. Use the
    // slope's longer horizontal axis to prevent smearing rows of slate.
    const dyB = b[1] - a[1],
      dyC = c[1] - a[1]
    const nx = dyB * (c[2] - a[2]) - dyC * (b[2] - a[2])
    const nz = dyC * (b[0] - a[0]) - dyB * (c[0] - a[0])
    if (Math.abs(nx) > Math.abs(nz)) {
      for (const p of [a, b, c]) across.push([-p[2], p[1], p[0]])
    } else k.tri(a, b, c, finish)
  }
  for (const [i, j, l] of triangles) {
    const a = flat[i],
      b = flat[l],
      c = flat[j]
    const centre = lift((a[0] + b[0] + c[0]) / 3, (a[2] + b[2] + c[2]) / 3)
    fill(a, b, centre)
    fill(b, c, centre)
    fill(c, a, centre)
  }
  if (across.length)
    k.at(0, 0, 0, Math.PI / 2, () => {
      for (let i = 0; i < across.length; i += 3) k.tri(across[i], across[i + 1], across[i + 2], finish)
    })
}

const stone = 'stone:#fffbf5',
  rim = 'stone:#fff6df',
  lead = 'metal:#464544'
const paints = ['#2c352f', '#2b323e', '#382e28', '#203733', '#6d352e', '#e0d9c6', '#26374b', '#35302b']
const blocks = [
  'brick:#e2bb9b',
  'stock:#e3d6c2',
  'stock:#c0b8b0',
  'plaster:#f0ebe4',
  'stone:#fffdf4',
  'brick:#d5c1b1',
  'plaster:#ddd6c7',
]
function cornice(k: Kit, w: number, y: number, colour: string) {
  k.box(0, y - 0.14, 0.07, w, 0.15, 0.24, colour)
  k.box(0, y - 0.04, 0.12, w, 0.05, 0.32, colour)
  k.box(0, y + 0.06, 0.16, w + 0.04, 0.13, 0.39, colour)
}

const honey = '#d2c1a3',
  chalk = '#efe5d0',
  joint = '#584a3e'
const fired = 'brick:#e3a588',
  clay = 'slate:#cf8967',
  oak = '#463125'

function stack(k: Kit, x: number, y: number, z: number, h: number, tudor: boolean) {
  const w = tudor ? 1.54 : 1.02
  k.box(x, y + h / 2, z, w, h, 0.864, fired)
  k.box(x, y + h - 0.21, z, w + 0.111, 0.13, 0.984, 'brick:#a66b53')
  k.box(x, y + h - 0.061, z, w + 0.219, 0.148, 1.066, fired)
  for (const s of [-1, 0, 1]) {
    const u = x + s * w * 0.324
    if (tudor) {
      k.box(u, y + h + 0.513, z, 0.308, 1.056, 0.308, fired, 0, Math.PI / 4)
      k.box(u, y + h + 0.93, z, 0.372, 0.197, 0.372, 'brick:#ca886a', 0, Math.PI / 4)
      k.box(u, y + h + 1.06, z, 0.448, 0.108, 0.448, fired, 0, Math.PI / 4)
    } else {
      k.cyl(u, y + h + 0.23, z, 0.118, 0.144, 0.46, '#994e38', 8)
      k.cyl(u, y + h + 0.437, z, 0.139, 0.139, 0.077, '#ad6a4f', 8)
    }
  }
}

function arch(k: Kit, x: number, y: number, z: number, w: number, rise: number, col: string, trim: string) {
  const point = (i: number, r: number): Point => {
    const a = (Math.PI * i) / 14
    return [x + Math.cos(a) * (w * 0.5 + r), y + Math.sin(a) * (rise + r), z]
  }
  for (let i = 0; i < 14; i++) {
    const a = point(i, 0),
      b = point(i + 1, 0),
      c = point(i + 1, 0.182),
      d = point(i, 0.182)
    k.tri([x, y, z], a, b, col)
    const block = i % 2 ? trim : honey
    k.tri(a, b, c, block)
    k.tri(a, c, d, block)
  }
}

function doorway(k: Kit, x: number, width: number, college: boolean, paint: string) {
  const y = college ? 2.124 : 2.31,
    w = Math.min(width - 0.38, college ? 2.15 : 1.23)
  k.at(x, 0, 0, 0, () => {
    k.box(0, y / 2, 0.042, w + 0.355, y, 0.141, joint)
    k.box(0, y / 2, 0.117, w - 0.088, y, 0.067, paint)
    if (college) arch(k, 0, y, 0.158, w, 0.694, paint, chalk)
    else {
      k.box(0, y + 0.082, 0.102, w + 0.44, 0.16, 0.29, honey)
      k.box(0, y + 0.18, 0.143, w + 0.543, 0.082, 0.364, chalk)
      k.box(0, y - 0.294, 0.155, w - 0.212, 0.372, 0.052, 'glass:#6f858f')
    }
    for (const s of [-1, 1]) {
      const u = s * (w / 2 + 0.086)
      k.box(u, y / 2, 0.118, 0.176, y, 0.234, honey)
      k.box(u, y - 0.052, 0.148, 0.266, 0.104, 0.267, chalk)
      k.box(u, 0.19, 0.154, 0.254, 0.38, 0.294, 'stone:#a79f8e')
      for (const t of [0.495, 1.365]) {
        k.box(s * w * 0.223, t, 0.164, w * 0.351, 0.724, 0.039, joint)
        k.box(s * w * 0.223, t, 0.191, w * 0.309, 0.658, 0.039, paint)
      }
    }
    k.box(0, 0.045, 0.152, w + 0.41, 0.09, 0.339, 'stone:#b9b5ad')
    k.box(college ? 0.114 : w * 0.344, 1.014, 0.248, 0.078, 0.162, 0.071, '#bb9251')
    if (college) {
      k.box(0, 1.357, 0.22, 0.036, 2.714, 0.041, joint)
      k.box(0, y + 0.674, 0.178, 0.232, 0.269, 0.201, chalk)
    }
  })
}

function surround(k: Kit, x: number, y: number, w: number, h: number, timber = false) {
  const col = timber ? oak : honey
  k.box(x, y, 0.062, w + 0.256, h + 0.265, 0.137, col)
  k.box(x, y, 0.142, w, h, 0.061, 'lattice:#f5eedf')
  for (const s of [-1, 1]) k.box(x + s * w * 0.166, y, 0.191, 0.063, h, 0.086, col)
  k.box(x, y + h * 0.195, 0.213, w, 0.062, 0.082, col)
  k.box(x, y - h * 0.5 - 0.089, 0.144, w + 0.452, 0.117, 0.322, col)
  k.box(x, y + h * 0.5 + 0.092, 0.136, w + 0.422, 0.109, 0.265, timber ? oak : chalk)
}

// Two distinct roofs meet at the corner of the riverside range. Work in
// metres along each measured elevation, keeping their ridges inside the walls.
function gable(k: Kit, left: number, right: number, h: number, depth: number, rise: number) {
  const run = depth * 0.5,
    slope = Math.atan2(rise, run)
  for (const s of [-1, 1]) {
    k.box(
      (left + right) / 2,
      h + rise / 2,
      -run + (s * run) / 2,
      right - left,
      0.13,
      Math.hypot(run, rise) + 0.166,
      clay,
      s * slope
    )
    const x = s < 0 ? left : right
    k.at(x, h, 0, Math.PI / 2, () => k.tri([0, 0, 0], [depth, 0, 0], [run, rise, 0], fired))
  }
  k.box((left + right) / 2, h + rise, -run, right - left + 0.04, 0.173, 0.239, '#87503c')
}

function queens(k: Kit, h: number) {
  // The President's Lodge presents its timber framing to Cloister Court.
  k.at(-158.35, 0, 178.52, 0.37724, () => {
    gable(k, 0.54, 24.042, h, 4.881, 2.534)
    for (const x of [4.291, 18.588]) stack(k, x, h, -2.29, 3.201, true)
    for (const [left, right] of [
      [0.33, 8.764],
      [12.999, 24.179],
    ]) {
      const width = right - left,
        n = Math.round(width / 2.8),
        step = width / n
      k.box((left + right) / 2, (h + 3.296) / 2, 0.158, width, h - 3.296, 0.511, '#e7dbbe')
      for (const y of [3.244, 3.581, 4.338, 6.791, h - 0.118])
        k.box((left + right) / 2, y, 0.423, width, 0.156, 0.157, oak)
      for (let i = 0; i < n; i++) {
        const u = left + step * (i + 0.5)
        k.box(u, 1.085, 0.018, step - 0.477, 2.226, 0.096, '#685444')
        arch(k, u, 2.19, 0.072, step - 0.477, 0.729, '#685444', fired)
        k.box(u, 0.074, 0.155, step, 0.148, 0.384, 'stone:#a69e8e')
        if (i === 1) k.at(u, 0, 0.061, 0, () => doorway(k, 0, 1.689, false, oak))
        else {
          k.box(u, 1.432, 0.084, 1.065, 1.42, 0.063, joint)
          k.box(u, 1.432, 0.128, 0.928, 1.305, 0.052, 'lattice:#a39780')
          k.box(u, 0.701, 0.118, 1.199, 0.096, 0.159, honey)
        }
        for (const s of [-1, 1]) {
          k.box(u + s * (step / 2 - 0.152), 1.107, 0.15, 0.182, 2.224, 0.446, fired)
          k.box(u + s * (step / 2 - 0.071), (h + 3.266) / 2, 0.451, 0.133, h - 3.266, 0.181, oak)
          k.box(u + s * step * 0.227, 3.958, 0.452, step * 0.526, 0.096, 0.136, oak, 0, 0, s * 0.511)
          k.box(u + s * step * 0.223, 7.216, 0.455, step * 0.516, 0.096, 0.141, oak, 0, 0, -s * 0.486)
        }
        k.at(u, 0, 0.411, 0, () => surround(k, 0, 5.562, 1.869, 1.921, true))
      }
    }
  })
}

// The Michaelhouse block outlines overlap Nos. 1–6 Trinity Street. Render
// the surveyed individual shops so the block does not mask their frontages.
// w131625063 is the Sedgwick stair, rendered with its parent w40900608.
const custom = new Set(['w164848633', 'w164708972', 'w26344507', 'w137017428', 'w137017430', 'w131625063'])
const doors = new Set(city.entrances.filter((p) => p.tags.entrance).map((p) => p.point.join(',')))
const shared = new Map<string, number>()
const edgeId = (a: Vec2, b: Vec2) => (a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]) ? a + '|' + b : b + '|' + a)

// Disregard intermediate survey points on straight runs when laying out bays.
// Retain the exact original rings for the roof, the walls and collision.
function straight(points: Vec2[], tolerance = 0.06) {
  const line = points.filter(
    (v, i, p) =>
      nearest(v[0], v[1], p[(i + p.length - 1) % p.length], p[(i + 1) % p.length]) > tolerance * tolerance
  )
  return line.length < 3 ? points : line
}

// These façades are registered against photographs. Keep the masonry behind
// each with the same eave height, even if the LiDAR hit a recessed attic.
const photoEaves: Record<string, number> = {
  // At St Andrew's, the low survey sample came from a shop extension.
  w274090660: 9.85,
  // Low bicycle store on Senate House Passage, estimated from the college photo.
  w137017437: 3.6,
  w147456528: 3.24,
  w134519868: 12.5,
  w134519870: 10.4,
  w134519873: 10.8,
  w1211948487: 12,
  w1211948488: 12,
  w1211951054: 13.25,
  r14376982: 9.32,
  w5094872: 17.6,
}

// For buildings outside the detailed core, use the actual surveyed footprint
// and tagged dimensions. Only the elevation facing a street gets a doorway.
export function regionalBuilding(k: Kit, b: Feature, front?: Vec2) {
  const site = regionalFacades[b.id]
  const t = b.tags,
    id = Number.parseInt(b.id.slice(1)) || 0
  const college = ['church', 'chapel', 'university', 'college'].includes(t.building)
  const house = ['house', 'residential', 'terrace', 'semidetached_house', 'detached'].includes(t.building)
  const ancillary = ['shed', 'garage', 'garages', 'outbuilding', 'hut', 'greenhouse'].includes(t.building)
  const industrial = ['industrial', 'warehouse', 'hangar'].includes(t.building)
  const levels = Number(t['building:levels'])
  const floors = Math.max(
    1,
    Math.min(14, Math.round(levels || (ancillary || industrial ? 1 : college ? 3 : 2 + (house ? 0 : id % 2))))
  )
  const h =
    site?.height ??
    Math.max(
      1.8,
      Math.min(
        62,
        Number.parseFloat(t.height) ||
          (ancillary ? 2.3 : industrial ? 6.5 : (college ? 3.85 : 3.05) * floors + 0.64)
      )
    )
  const tint =
    site?.wall ??
    (t['building:material'] === 'brick' ? 'brick:#cfaa8b' : college ? stone : blocks[id % blocks.length])
  // Do not subdivide huge estates into thousands of tiny roof triangles.
  const flat =
    !!site || t['roof:shape'] === 'flat' || t.building === 'commercial' || b.points.length > 24 || industrial
  const rise = flat ? 0 : ancillary ? 0.62 : house ? 2.2 : 1.75
  roof(k, b, h, rise, t['roof:material'] === 'tile' ? clay : 'slate:#b6b3af')
  for (const loop of [b.points, ...(b.holes ?? [])]) {
    const signed = loop.reduce((s, [x, z], i) => {
      const [u, v] = loop[(i + 1) % loop.length]
      return s + x * v - z * u
    }, 0)
    const ring = signed > 0 === (loop === b.points) ? loop.slice().reverse() : loop
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        v = ring[(i + 1) % ring.length],
        w = length(a, v)
      if (w < 0.01) continue
      k.at((a[0] + v[0]) / 2, 0, (a[1] + v[1]) / 2, yawOf(a, v), () => {
        k.box(0, (h - 0.12) / 2, -0.1, w + 0.04, h + 0.12, 0.2, tint)
        if (site && site.face(k, ring === loop ? a : v, w)) return
        if (ancillary || w < 1.8) return
        k.box(0, h - 0.05, 0.028, w, 0.17, 0.26, 'stone:#a99e90')
        if (industrial) return
        // The street normal is always the local positive Z axis. A front
        // point is the first endpoint in the original, un-reversed ring.
        const facade = (ring === loop ? a : v) === front
        if (facade) {
          k.box(0, 0.154, 0.047, w, 0.326, 0.157, 'stone:#91877a')
          k.box(0, h - 0.254, 0.081, w, 0.088, 0.224, 'metal:#4e4841')
          k.cyl(0.198 - w / 2, h / 2 - 0.135, 0.103, 0.054, 0.054, h - 0.27, 'metal:#4e4841', 7)
          if (house && rise && w > 4.5) {
            const cx = (id % 2 ? 1 : -1) * w * 0.322
            k.box(cx, h + 0.95, -1.245, 0.69, 2.16, 0.824, tint)
            k.box(cx, h + 2.038, -1.245, 0.815, 0.174, 0.978, 'stone:#c8b8a1')
            for (const s of [-1, 1]) k.cyl(cx + s * 0.148, h + 2.35, -1.245, 0.105, 0.132, 0.52, '#915844', 8)
          }
        }
        const bays = Math.max(1, Math.round(w / 3.18))
        const door = house ? (id % 2 ? 0 : bays - 1) : Math.floor(bays / 2)
        for (let j = 0; j < bays; j++)
          for (let l = 0; l < floors; l++) {
            const x = w * ((j + 0.5) / bays - 0.5),
              y = (h * (l + 0.53)) / floors
            if (facade && !l && j === door && h / floors >= 2.54) {
              doorway(k, x, w / bays, college, paints[id % paints.length])
              continue
            }
            const width = Math.min(1.45, (w / bays) * 0.55),
              height = Math.min((h / floors) * 0.55, 2.32)
            k.box(x, y, 0.028, width, height, 0.089, 'sash:#eadfc8')
            k.box(x, y - height / 2, 0.05, width + 0.24, 0.116, 0.224, 'stone:#bdb6a5')
            if (facade) k.box(x, y + height / 2 + 0.054, 0.052, width + 0.142, 0.144, 0.143, 'stone:#dac6a9')
          }
      })
    }
  }
}

function building(k: Kit, b: Feature, sample?: RoofSampler) {
  const model = buildingDetails.get(b.id)
  // Existing hand-built sites (including bridges and Pembroke) still accept
  // independent map-space additions without producing another shell.
  const addition = () => {
    model?.extra?.(k, b, model.eaves ?? surveyHeight(b.id)?.eaves ?? (Number.parseFloat(b.tags.height) || 0))
  }
  if (!ordinary.has(b)) return addition()
  // St Bene’t’s has separate roofs on its aisles, nave, porch and tower.
  // The Friar House wing is also tagged as a redundant university block.
  if (b.id === 'w134521042' || b.id === 'w500921624') return addition()
  if (b.id === 'w5094870') {
    senateHouse(k)
    return addition()
  }
  hillDetail(k, b.id)
  if (custom.has(b.id) || b.tags.building === 'roof') return addition()
  if (b.id === 'w400160677' || b.id === 'w400160686') {
    // The Trailer of Life outline starts on a short end. Its serving hatches
    // face along the long edges, towards Market Street and the stalls.
    const [a, c, d] =
      length(b.points[0], b.points[1]) < length(b.points[1], b.points[2]) ? b.points.slice(1) : b.points
    const w = length(a, c),
      depth = length(c, d)
    // Market concessions are two-sided mobile counters.
    k.at((a[0] + d[0]) / 2, 0, (a[1] + d[1]) / 2, yawOf(a, c), () => {
      const paint = b.id === 'w400160677' ? '#15433b' : '#7d2d20'
      k.box(0, 1.27, 0, w, 2.32, depth - 0.08, paint)
      k.box(0, 2.5, 0, w + 0.21, 0.18, depth + 0.21, 'metal:#d5d2bb')
      for (const side of [-1, 1])
        k.at(0, 0, side * depth * 0.5, side === 1 ? 0 : Math.PI, () => {
          k.box(0, 1.46, 0, w - 0.73, 1.07, 0.07, 'restaurantWindow:#c9af8a')
          for (const sign of [-1, 1]) {
            k.box(sign * (w / 2 - 0.57), 1.51, 0.063, 0.5, 1.045, 0.066, '#352e2a')
            for (let i = 0; i < 9; i++)
              k.box(
                sign * (w / 2 - 0.57),
                1.882 - 0.092 * i,
                0.101,
                0.347 - (i % 3) * 0.043,
                0.019,
                0.008,
                '#ecdbb9'
              )
            k.box(sign * (w / 2 - 1.09), 1.136, 0.105, 0.115, 0.283, 0.121, sign > 0 ? '#b02d1a' : '#dfae36')
            k.cyl(sign * (w / 2 - 1.09), 1.311, 0.105, 0.012, 0.057, 0.078, '#eee4cc')
            k.cyl(sign * (w / 2 - 1.411), 1.893, 0.17, 0.045, 0.095, 0.158, 'metal:#c9b498')
            k.ball(sign * (w / 2 - 1.411), 1.817, 0.17, 0.081, 0.035, 0.081, '!#ffc15b')
          }
          k.box(0, 0.94, 0.14, w - 0.58, 0.11, 0.5, 'metal:#c6beb2')
          k.box(0, 2.07, 0.14, w - 0.48, 0.076, 0.54, '#e2d8c7')
          k.sign(0, 2.27, 0.05, w - 0.28, 0.391, b.tags.name.toUpperCase(), paint, '#ffedc2')
          for (const dx of [-1, 1])
            k.cyl(dx * w * 0.32, 0.27, -0.15, 0.27, 0.27, 0.26, '#3b3c3b', 12, Math.PI / 2)
        })
    })
    return addition()
  }
  const footprint = b
  b = model?.shell?.(b) ?? b
  const id = Number(b.id.slice(1)),
    t = b.tags
  const college = ['chapel', 'church', 'university'].includes(t.building)
  const parade = t['addr:street'] === "King's Parade"
  const ref = t.ref ?? '',
    lodge = ref === 'QUEENS014',
    queen = ref.startsWith('QUEENS')
  const old = queen && ['QUEENS014', 'QUEENS016', 'QUEENS017', 'QUEENS018', 'QUEENS025'].includes(ref)
  const guild = b.id === 'w5094872'
  const warm =
    ref.startsWith('CATHS') || ref.startsWith('DAR') || ref.startsWith('PET') || ref.startsWith('PEM')
  // The Market Hostel footprint overlaps the separately mapped shop units
  // on King's Parade. Keep its shell behind the individually modelled fronts.
  // Spalding Hostel overlaps the individually surveyed houses at 6–7
  // Peas Hill. Keep the hostel skin behind those facades at the theatre.
  const spalding = b.id === 'w134519982'
  const hostel = b.id === 'r14376982'
  // The library is mapped a second time as an upper floor of CATHS015.
  // Inset the range behind it to avoid coplanar masonry at the court.
  const recessed = hostel || spalding || b.id === 'w157588865'
  const marketCorner = b.id === 'w1211948487' || b.id === 'w1211948488'
  const marketHouse = b.id === 'w1211951054'
  const heightOverride =
    model?.eaves ??
    southSidneyHeight[b.id] ??
    northSidneyHeight[b.id] ??
    trinityHeight[b.id] ??
    benetEaves[b.id] ??
    (lodge ? 7.771 : photoEaves[b.id])
  const survey = old || heightOverride || t.height ? undefined : surveyHeight(b.id)
  const floors = Number(t['building:levels'])
  const n = old
    ? 2
    : survey
      ? Math.min(
          Math.max(1, Math.floor(survey.eaves / 2.35)),
          floors || Math.max(1, Math.round(survey.eaves / (college ? 3.9 : 3.2)))
        )
      : floors || (college ? 3 : 3 + Number(id % 4 === 0))
  const h =
    heightOverride ??
    survey?.eaves ??
    (Number.parseFloat(t.height) || Math.max(3.6, n * (college ? 3.95 : 3.08) + 0.68 + (id % 3) * 0.26))
  const wall =
    model?.wall ??
    (old
      ? fired
      : queen
        ? ref === 'QUEENS015'
          ? 'brick:#d4ba98'
          : 'brick:#ddc2a9'
        : warm
          ? 'brick:#d5a894'
          : guild
            ? 'stone:#afa493'
            : college
              ? id % 5 === 0 && t.building === 'university' && !ref.startsWith('KINGS')
                ? 'stock:#d6cdbd'
                : stone
              : blocks[id % blocks.length])
  const flat =
    b.id === 'w137017437' ||
    marketHouse ||
    lodge ||
    guild ||
    hostel ||
    t['roof:shape'] === 'flat' ||
    t['roof:levels'] === '0' ||
    (survey ? survey.ridge === survey.eaves : b.points.length > 46 && !old)
  const rise = flat ? 0 : survey ? survey.ridge - h : old ? 3.1 : parade ? 2.48 : 1.52 + (id % 4) * 0.29
  const top = guild ? { ...b, points: b.points.filter(([x, z]) => !(x >= 114 && x <= 122 && z < -111)) } : b
  const material = t['roof:material'],
    shade = t['roof:colour']
  const slate =
    material === 'copper' || shade === 'green'
      ? '#a8c4ab'
      : shade === 'red' || material === 'roof_tiles'
        ? '#e1a18a'
        : ['#c3c4c9', '#c2b8ac', '#cfcdc7', '#b7c0cb', '#d3d0cb'][id % 5]
  roof(k, top, h, rise, model?.roof ?? (old ? clay : 'slate:' + slate), sample)
  model?.extra?.(k, footprint, h)
  coveredWalk(k, b.id, wall)
  if (lodge) queens(k, h)
  const entrances = b.points.filter((p) => doors.has(p.join(',')))
  for (const loop of [b.points, ...(b.holes ?? [])]) {
    const signed = loop.reduce((s, [x, z], i) => {
      const [a, c] = loop[(i + 1) % loop.length]
      return s + x * c - z * a
    }, 0)
    const outline = signed > 0 === (loop === b.points) ? loop.slice().reverse() : loop
    for (let i = 0; i < outline.length; i++) {
      const a = outline[i],
        v = outline[(i + 1) % outline.length]
      if (ref === 'SID010' && a[0] < 172.6 && v[0] < 172.6) continue
      if (length(a, v) > 0.015)
        wallSegments(b.id, a, v, (a, v, bottom) =>
          k.at((a[0] + v[0]) / 2, 0, (a[1] + v[1]) / 2, yawOf(a, v), () => {
            const base = walks[b.id]?.clearance ?? bottom
            if (guild && a[0] >= 114 && v[0] >= 114 && a[0] <= 122 && v[0] <= 122 && a[1] < -111 && v[1] < -111)
              return
            k.box(
              0,
              (h + base) / 2 - 0.04,
              recessed ? -0.151 : -0.105,
              length(a, v) + 0.035,
              h - base + 0.08,
              0.21,
              wall
            )
          })
        )
    }
    const ring = straight(outline, b.id === gibbsId ? 0.126 : 0.06)
    const west = Math.min(...ring.map((p) => p[0]))
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        v = ring[(i + 1) % ring.length],
        w = length(a, v)
      if (w < 1.7) continue
      const x = (a[0] + v[0]) / 2,
        z = (a[1] + v[1]) / 2,
        yaw = yawOf(a, v)
      k.at(x, 0, z, yaw, () => {
        if (spalding && x > 91 && z < -26.86) return
        // King's Parade 14–18 occupy the west wall of the hostel relation.
        // Its generic windows otherwise cut through the individual sashes.
        if (hostel && x < 23 && Math.sin(yaw) < -0.92) return
        if (model?.facade?.(k, { a, b: v, w, h, x, z, yaw })) return
        if (underStorey(b.id, x, z, 0.35)) return
        if (eastFacade(k, b.id, w, h, x, z, yaw)) return
        if (replacesHillWall(b.id, x, z, yaw) || trinityFront(b.id, x, z, yaw)) return
        // Photographic faces on the two sides of Free School Lane.
        if ((ref === 'M024' || ref === 'M025') && Math.sin(yaw) < -0.79 && x < 95 && z > 43) return
        if (ref === 'CORPUS022' && Math.sin(yaw) > 0.87 && x > 73.7 && z > 49) return
        if (benetFront(b.id, x, z, yaw)) return
        if (southSidneyFront(b.id, x, z, yaw) || northSidneyFront(b.id, x, z, yaw)) return
        if (['SID010', 'SID013', 'SID019', 'SID020'].includes(ref) && Math.sin(yaw) < -0.77 && x < 210) return
        if (ref === 'SID020' && z > -291 && Math.cos(yaw) > 0.54) return
        if (
          x < 202 &&
          ((ref === 'SID010' && Math.abs(Math.cos(yaw)) > 0.75) ||
            (ref === 'SID013' && Math.cos(yaw) > 0.75) ||
            (ref === 'SID019' && Math.cos(yaw) < -0.75))
        )
          return
        if (b.id === 'w1099847939' && (Math.sin(yaw) < -0.89 || Math.cos(yaw) > 0.89)) return
        if (b.id === 'w1099847940' && Math.cos(yaw) > 0.89) return
        if (['w1211948489', 'w1211948490', 'w1211948491'].includes(b.id) && Math.sin(yaw) < -0.9 && w > 4.8)
          return
        if (
          (b.id === 'w13864148' && Math.cos(yaw) > 0.7 && z > -194) ||
          (b.id === 'w229680560' && Math.sin(yaw) < -0.85 && x < 138 && z > -190) ||
          (b.id === 'w1288730360' && Math.cos(yaw) > 0.7 && z > -200) ||
          (b.id === 'w212711605' && Math.cos(yaw) > 0.75 && z > -206 && w > 10)
        )
          return
        if (b.id === 'w136330946' && (Math.sin(yaw) < -0.79 || Math.cos(yaw) < -0.84)) return
        if (guild) {
          if (z >= -107.5) guildReturn(k, w, h)
          else if (w < 2 && Math.abs(Math.sin(yaw)) > 0.8) k.box(0, h / 2, 0, w, h, 0.18, 'stone:#aba294')
          return
        }
        if ((marketCorner || marketHouse) && Math.sin(yaw) < -0.9 && w > 5) return
        const river = lodge && Math.sin(yaw) < -0.72 && Math.cos(yaw) > 0.32 && x < -151
        const timber = lodge && x > -159 && x < -133 && z > 166 && Math.cos(yaw) > 0.87
        if (river || timber) return
        if (ref === 'QUEENS015' && z > 209 && Math.cos(yaw) > 0.35) return
        if (ref === 'QUEENS016' && z > 194 && Math.cos(yaw) > 0.9) return
        if (ref === 'QUEENS011' && x > -212 && z > 165 && z < 214 && Math.sin(yaw) > 0.75) return
        if (parade && Math.sin(yaw) < -0.69 && x - west < 4 && hasParadePhoto(b.id)) return
        // Omit the glazing, trim and signs inside party walls.
        if ((shared.get(edgeId(a, v)) ?? 0) > 1) return
        const detail = (Math.abs(x) < 165 && z > -210 && z < 42) || queen || ref.startsWith('KINGS')
        const rich = detail && college && w > 4.2
        if (rich) {
          cornice(k, w, h - 0.046, old ? honey : rim)
          for (let y = 1; y < n; y++) {
            k.box(0, (h * y) / n - 0.089, 0.076, w, 0.12, 0.196, joint)
            k.box(0, (h * y) / n, 0.101, w, 0.123, 0.263, old ? honey : rim)
          }
          if (flat && !queen) {
            k.box(0, h + 0.324, 0, w, 0.688, 0.351, wall)
            k.box(0, h + 0.677, 0, w, 0.102, 0.474, rim)
          }
        } else k.box(0, h - 0.14, 0.042, w, 0.24, 0.255, college ? rim : '#60584f')
        // Keep architectural relief on side streets outside the core too.
        // Batch the cast iron and stone across the district.
        if (w > 4.2 && !old && !queen) {
          const pipe = -w / 2 + 0.214
          k.box(0, h - 0.126, 0.166, w, 0.097, 0.121, lead)
          k.cyl(pipe, h / 2, 0.198, 0.049, 0.052, h - 0.112, lead, 8)
          k.box(pipe, h - 0.36, 0.201, 0.204, 0.278, 0.19, lead)
          k.box(pipe, 0.226, 0.174, 0.143, 0.452, 0.161, 'metal:#393738')
          for (let l = 1; l < n; l++) k.box(pipe, (h * l) / n, 0.154, 0.172, 0.069, 0.223, lead)
          k.box(0, 0.531, 0.081, w, 0.059, 0.163, college ? 'stone:#c5b698' : '#888077')
        }
        k.box(0, 0.27, 0.035, w, 0.54, 0.141, college ? 'stone:#afa699' : '#716861')
        const bays = Math.max(1, Math.round(w / (college ? 3.44 : 2.85)))
        const step = w / bays
        const height = h / n
        const win = Math.min(step * 0.62, 1.53)
        // Only surveyed frontage modules place shop signs. POIs near a wall
        // can belong to a neighbouring unit or to the opposite side of a lane.
        const door = entrances.find((p) => nearest(p[0], p[1], a, v) < 0.025)
        const entry =
          step < 1.74
            ? -1
            : door
              ? Math.min(bays - 1, Math.floor(length(a, door) / step))
              : (w > 14 && college && detail) || (!college && w > 5 && id % 3 === 0)
                ? Math.floor(bays / 2)
                : -1
        for (let j = 0; j < bays; j++) {
          const u = (j + 0.5) * step - w / 2
          if (j === entry) doorway(k, u, step - 0.154, college, college ? oak : paints[id % paints.length])
          for (let l = j === entry ? 1 : 0; l < n; l++) {
            const y = (l + 0.53) * height,
              wh = Math.max(0.86, Math.min(height * 0.58, 2.65) - l * 0.076)
            if (old && w > 3.34) {
              surround(k, u, y, win, wh)
              continue
            }
            const framed = !rich && step > 1.63 && wh > 1.05
            if (rich) k.box(u, y, 0.039, win + 0.272, wh + 0.293, 0.114, old ? joint : honey)
            else if (framed) {
              // Recess the photographic light inside a dark rebate. The
              // head, sill and drip edge cast shadows as the view turns.
              k.box(u, y, 0.018, win + 0.128, wh + 0.132, 0.078, '#615649')
              const head = college ? 'portland:#dfd2bc' : id % 3 ? 'portland:#d5c8ac' : 'brick:#e1cab4'
              k.box(u, y + wh * 0.5 + 0.157, 0.072, win + 0.427, 0.209, 0.171, head)
              if (l === 0) k.box(u, y + wh * 0.5 + 0.162, 0.147, 0.214, 0.274, 0.074, 'portland:#cfc1a6')
              if (!college) k.box(u, y + 0.03, 0.127, win, 0.055, 0.057, '#c1b9a7')
            }
            k.box(
              u,
              y,
              rich ? 0.111 : 0.033,
              win,
              wh,
              0.12,
              (college ? 'lattice:' : 'sash:') + ['#edebe3', '#dbdbe3', '#eaebee'][(j + l + id) % 3]
            )
            if (detail || framed) k.box(u, y - wh / 2 - 0.098, 0.132, win + 0.31, 0.122, 0.281, rim)
            if (rich) k.box(u, y + wh / 2 + 0.122, 0.139, win + 0.44, 0.139, 0.287, rim)
          }
          if (rich && !old) k.box(u - step / 2, h / 2, 0.102, 0.231, h, 0.296, rim)
        }
        if (w > 8 && rise > 0 && id % 4 !== 1) {
          const u = -w * 0.223
          const px = x + u * Math.cos(yaw) - 1.8 * Math.sin(yaw),
            pz = z - u * Math.sin(yaw) - 1.8 * Math.cos(yaw)
          // Keep each chimney on the footprint, even on narrow wings.
          if (!outline.some((p, j) => nearest(px, pz, p, outline[(j + 1) % outline.length]) < 1.06)) {
            if (old || (detail && w > 14)) stack(k, u, h, -1.8, rise + 0.78, old)
            else k.box(u, h + 1.148, -1.8, 0.736, 2.503, 0.827, wall)
          }
        }
      })
    }
  }
}

// Group buildings spatially to let Three cull distant streets together.
const grid = new Map<string, Feature[]>()
const ordinary = new Set(buildings.flatMap(blueBoarShells))
const special = city.buildings.filter((b) => buildingDetails.has(b.id) && !buildings.includes(b))
for (const b of [...ordinary, ...special]) {
  if (ordinary.has(b) && !custom.has(b.id) && b.tags.building !== 'roof') {
    const ring = straight(b.points)
    for (let i = 0; i < ring.length; i++) {
      const key = edgeId(ring[i], ring[(i + 1) % ring.length])
      shared.set(key, (shared.get(key) ?? 0) + 1)
    }
  }
  const [x, z] = b.points[0]
  const key = Math.floor(x / 100) + ',' + Math.floor(z / 100)
  if (!grid.has(key)) grid.set(key, [])
  grid.get(key)!.push(b)
}
export const districts = [...grid].map(([key, group]) => {
  const [x, z] = key.split(',').map(Number)
  return {
    key,
    x: (x + 0.5) * 100,
    z: (z + 0.5) * 100,
    paint: (k: Kit, sample?: RoofSampler) => group.forEach((b) => building(k, b, sample)),
  }
})
