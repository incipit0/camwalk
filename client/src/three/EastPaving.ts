import { city, type Vec2 } from '../geo'
import { region } from '../geo/region'
import { andrewStart, localFootway, roadSection } from './regional/footways'
import { parkCorner, jesusCorner } from './regional/parkStreet'
import { emmanuelStreet } from './regional/emmanuelStreet'
import { pavementEdge } from './pavementEdge'
import type { Kit } from './kit'
import { bicycle } from './furniture'
import { roadStencil } from './roadStencil'
import { kingArtwork, kingPosts } from './KingStreetArt'
import { sussexCourt, sussexFurniture } from './SussexCourt'
import { passage, sussex } from './sidneySurface'
import {
  andrewAxis,
  andrewHalf,
  andrewPoint,
  andrewBays,
  andrewCycles,
  andrewFurniture,
  andrewStops,
} from './AndrewStops'
import { length, yawOf } from './streetPlan'

// Street-level sources and per-view findings are in tools/streets/east.json.
// The vehicular route is a single strip through St Andrew's, Hobson and King
// streets. The turn at Malcolm Street has a separately profiled approach.
export const eastWays = new Set([
  'w3993026',
  'w3993029',
  'w3986778',
  'w123474941',
  'w1288730357',
  'w1288730362',
  'w3384861',
  'w80997314',
  'w1234016410',
  'w1039414785',
  'w147493289',
  'w947874750', // Flush cycle fork in the Emmanuel Street approach
  'w3986777',
  'w37793114',
  'w5137551',
  'w3992966',
  'w100328270',
  'w37793115',
  'w100328264',
])
// Back of the north footway on the mitre shared by Bridge Street and Jesus Lane.
export const bridgeReturn = 5.66
const line = (id: string) => city.roads.find((r) => r.id === id)!.points
type P = [number, number, number]
// Widths in metres from the local centre to the kerb and the two building
// lines, respectively. Varying independently prevents pavement spilling
// into adjoining courts. Offsets are estimated from the mapped wall lines.
type Row = [
  x: number,
  z: number,
  half: number,
  left: number,
  right: number,
  kerb?: { inset?: number; bay?: boolean },
]
function profile(rows: Row[]) {
  const normals = rows.slice(1).map(([x, z], i) => {
    const dx = x - rows[i][0],
      dz = z - rows[i][1],
      d = Math.hypot(dx, dz)
    return [-dz / d, dx / d] as Vec2
  })
  let chain = 0
  return rows.map(([x, z, half, left, right, kerb], i) => {
    if (i) chain += Math.hypot(x - rows[i - 1][0], z - rows[i - 1][1])
    const n = normals[i - 1] ?? normals[0],
      m = normals[i] ?? n
    const q = 1 + n[0] * m[0] + n[1] * m[1]
    const px = (n[0] + m[0]) / q,
      pz = (n[1] + m[1]) / q
    return {
      x,
      z,
      half,
      leftHalf: half - (kerb?.inset ?? 0),
      bay: kerb?.bay,
      left,
      right,
      chain,
      point: (d: number, y: number): P => [x + d * px, y, z + d * pz],
    }
  })
}
type Station = ReturnType<typeof profile>[number]

// Trim skew approaches to the near edge of a regional 5.9 m carriageway.
function sideStreetMouth(a: Station, b: Station, [x, z]: Vec2, [u, v]: Vec2): Station {
  const nx = v - z,
    nz = x - u
  const scale = Math.sign((b.x - x) * nx + (b.z - z) * nz) / Math.hypot(nx, nz)
  const distance = ([px, , pz]: P) => ((px - x) * nx + (pz - z) * nz) * scale
  const cut = (p: P, q: P) => (2.95 - distance(p)) / (distance(q) - distance(p))
  return {
    ...a,
    chain: a.chain + (b.chain - a.chain) * cut(a.point(0, 0), b.point(0, 0)),
    point(r, y) {
      const p = a.point(r, y),
        q = b.point(r, y)
      const t = cut(p, q)
      return [p[0] + (q[0] - p[0]) * t, y, p[2] + (q[2] - p[2]) * t]
    },
  }
}

const stone = 'flags:#deceb1',
  kerb = 'stone:#b3aba0',
  iron = 'metal:#393939'
const white = 'marking:#dfddd3',
  yellow = 'marking:#d1b467'
const road = 'asphalt:#a49e98',
  grate = 'grate:#453f39'

// The shopfronts from the bus stop to the Downing Street corner sit
// five to six metres behind the west pavement of w43407810 (sidewalk=both).
// Continue the same flag courses to the walls. The crossfall is estimated.
// Leave the mapped Front Slips lawn opposite the shops untouched.
function andrewReturn(k: Kit, start: Station) {
  const [x, , z] = start.point(1, 0)
  const u = x - start.x,
    v = z - start.z
  const uv = ([x, , z]: P): Vec2 => [
    0.89 * ((x - start.x) * u + (z - start.z) * v),
    0.89 * ((x - start.x) * v - (z - start.z) * u),
  ]
  const face = (a: P, b: P, c: P) => k.tri(a, b, c, 'flags:#ccbeaa', [uv(a), uv(b), uv(c)])
  const shops = start.point(-start.left, 0.026),
    join: P = [382.27, 0.076, 21.68],
    corner: P = [395.45, 0.076, 46.92]
  // Meet the back of the regional flags at +66 mm, then follow the
  // dropped kerb down to the two mitres of Downing Street w1567465499.
  const way = region.roads.find((f) => f.id === 'w43407810')!
  const { point, half, d } = roadSection(way, 0)
  const back = (s: number, y = 0.066) => point(s / d, half + localFootway, y)
  const limit = andrewStart(1)
  const first = back(5.5),
    north = back(26.32),
    south = back(53.23),
    ramp = back(limit),
    end = back(57.9755, 0.039),
    bend: P = [400.4116, 0.032, 47.26308],
    downing: P = [397.379, 0.032, 48.76182]
  // The skew regional mitre starts inside the bus-stop pavement. Pick up
  // its actual end across the whole width, then carry one set of courses
  // from the kerb to the shop wall. Meet the Downing ramp on its high edge.
  const tie = start.point(-4.7161, 0.026)
  const section = (s: number, rear: P) => ({
    rear,
    front: s ? point(s / d, half, 0.03) : start.point(-start.leftHalf, 0.024),
    cap: s
      ? point(s / d, half + 0.17, 0.03 + (0.036 * 0.17) / localFootway)
      : start.point(-start.leftHalf - 0.162, 0.026),
    line: (inset: number) =>
      s ? point(s / d, half - inset, 0.001) : start.point(inset - start.leftHalf, -0.0015),
  })
  let a = section(0, tie)
  for (const b of [section(5.5, first), section(26.32, north), section(53.23, south), section(limit, ramp)]) {
    face(a.cap, a.rear, b.rear)
    face(a.cap, b.rear, b.cap)
    k.tri(a.front, a.cap, b.cap, 'stone:#b2ada3')
    k.tri(a.front, b.cap, b.front, 'stone:#b2ada3')
    pavementEdge(k, a.front, b.front, 'stone:#807a6f')
    for (const r of [0.185, 0.301]) {
      k.tri(a.line(r), a.line(r + 0.046), b.line(r + 0.046), 'marking:#ccb15e')
      k.tri(a.line(r), b.line(r + 0.046), b.line(r), 'marking:#ccb15e')
    }
    a = b
  }
  face(shops, join, north)
  face(shops, north, first)
  face(shops, first, tie)
  face(join, corner, south)
  face(join, south, north)
  face(corner, downing, bend)
  face(corner, bend, south)
  face(south, bend, ramp)
  face(bend, end, ramp)
  k.tri(end, [end[0], 0.013, end[2]], ramp, 'stone:#8d887c')
  // Return along the south face of w40937939 to the recessed corner.
  const recess: P = [385.9794, 0.032, 53.3161]
  face(corner, [385.46, 0.055, 52.23], recess)
  face(corner, recess, downing)
}

function segment(k: Kit, a: Station, b: Station, straight = false) {
  // UV coordinates measure distance along / across the street, so courses
  // continue through changes of width instead of repeating per segment.
  return (
    from: number,
    to: number,
    y: number,
    finish: string,
    nextFrom = from,
    nextTo = to,
    high = y,
    scale = 1
  ) => {
    const p = a.point(from, y),
      q = a.point(to, high),
      r = b.point(nextTo, high),
      s = b.point(nextFrom, y)
    // A mitre can be several flag widths longer at one wall. Cut
    // courses across it instead of stretching the outer slabs diagonally.
    const course = ([x, , z]: P) =>
      a.chain + ((x - a.x) * (b.x - a.x) + (z - a.z) * (b.z - a.z)) / (b.chain - a.chain)
    const u: Vec2 = [from * scale, (straight ? course(p) : a.chain) * scale],
      v: Vec2 = [to * scale, (straight ? course(q) : a.chain) * scale],
      w: Vec2 = [nextTo * scale, (straight ? course(r) : b.chain) * scale],
      t: Vec2 = [nextFrom * scale, (straight ? course(s) : b.chain) * scale]
    k.tri(p, q, r, finish, [u, v, w])
    k.tri(p, r, s, finish, [u, w, t])
  }
}

// Both lanes have a shallow central drain. At Market Passage the two
// narrow inset courses change direction independently of the walls.
// Offsets from the building line and patch extents are estimates from
// the two opposing August 2010 views by Jo Edkins (lamarket1b, lamarket2b).
// https://theedkins.co.uk/jo/walks/lamarket1b.jpg
// https://theedkins.co.uk/jo/walks/lamarket2b.jpg
type PavingRow = { row: Row; offset?: number; repair?: boolean }
function walk(k: Kit, paving: PavingRow[], y: number, channel: number, finish: string, stoneDrain = false) {
  const nodes = profile(paving.map((p) => p.row))
  for (let i = 1; i < nodes.length; i++) {
    const a = nodes[i - 1],
      b = nodes[i],
      lay = segment(k, a, b, stoneDrain)
    const w = channel / 2,
      d = w + (stoneDrain ? 0.092 : 0.039)
    const start = paving[i - 1].offset ?? 0
    const end = paving[i].offset ?? 0
    const flags = paving[i - 1].repair ? 'setts:#ae9983' : finish
    lay(-a.left, start - d, y, flags, -b.left, end - d)
    lay(start + d, a.right, y, flags, end + d, b.right)
    const strip = (l: number, r: number, mat: string) => lay(start + l, start + r, y, mat, end + l, end + r)
    if (stoneDrain) {
      // Rotate the sett scan along the slot. One of its 29 courses spans
      // each border, so the bed joints stay at the edges through the jog.
      const course = 3.45 / 29
      for (const [l, r] of [
        [-d, -w],
        [w, d],
      ]) {
        const p = a.point(start + l, y),
          q = a.point(start + r, y)
        const s = b.point(end + l, y),
          t = b.point(end + r, y)
        const u = a.chain * 1.26,
          v = b.chain * 1.26
        const kerb = 'setts:#cdc8c1'
        k.tri(p, q, t, kerb, [
          [u, 0],
          [u, course],
          [v, course],
        ])
        k.tri(p, t, s, kerb, [
          [u, 0],
          [v, course],
          [v, 0],
        ])
      }
      strip(-w, w, 'flags:#cec3b1')
      if (b.chain - a.chain > 5) {
        const [x, , z] = a.point(start, y)
        const [u, , v] = b.point(end, y)
        k.at(x, y, z, yawOf([x, z], [u, v]), () => {
          k.box(2.415, 0.002, 0, 0.214, 0.005, channel, 'grate:#4d4c47')
          for (let j = -3; j <= 3; j++)
            k.box(2.415 + j * 0.026, 0.005, 0, 0.012, 0.002, channel - 0.014, '#39342f')
        })
      }
    } else {
      strip(-d, -w, 'flags:#ab9f8d')
      strip(-w, w, grate)
      strip(w, d, 'flags:#ab9f8d')
    }
  }
}

function slabCover(k: Kit, x: number, z: number, y: number, yaw: number, wide = 0.53, deep = 0.69) {
  k.at(x, y, z, yaw, () => {
    k.box(0, 0.003, 0, wide, 0.008, deep, iron)
    k.box(0, 0.006, 0, wide - 0.034, 0.006, deep - 0.034, 'metal:#76716a')
    k.box(0, 0.01, 0, wide - 0.064, 0.005, deep - 0.064, 'stone:#a89f92')
    for (const side of [-1, 1]) k.box(side * (wide / 2 - 0.076), 0.013, 0, 0.035, 0.006, 0.085, iron)
  })
}

// Southbound cycle symbol beside Christ’s Lane, facing the approaching
// rider. The arrow lies south of the bicycle. Street View, September 2020.
function andrewCycle(k: Kit, a: Station, b: Station) {
  const [x, , z] = a.point(a.half - 0.942, 0)
  const [u, , v] = b.point(b.half - 0.942, 0)
  k.at(x + (u - x) * 0.26, 0, z + (v - z) * 0.26, yawOf([u, v], [x, z]), () => {
    roadStencil(k, true, -0.0026)
    k.box(1.265, -0.002, 0, 0.785, 0.002, 0.094, white)
    k.tri([1.637, -0.001, -0.178], [1.637, -0.001, 0.178], [2.061, -0.001, 0], white)
  })
}

// The dropped kerb straddles the small change of bearing at Christ's Lane.
// Interpolate the two actual kerb runs rather than setting a rigid rectangle
// over the joint. Distances are from the lane centre and back from the kerb.
function crossingApron(k: Kit, a: Station, b: Station, y: number) {
  const length = b.chain - a.chain
  const before = b.z === -100.87
  const position = (u: number, v: number, h: number): P => {
    const t = before ? 1 - u / length : u / length
    const p = a.point(a.half + v, h),
      q = b.point(b.half + v, h)
    return [p[0] + (q[0] - p[0]) * t, h, p[2] + (q[2] - p[2]) * t]
  }
  const low = 0.006,
    high = 0.029
  const field = 2.436,
    depth = 0.812,
    flare = 3.16,
    edge = 0.162,
    back = edge + depth
  function band(p: P, q: P, r: P, s: P, finish: string) {
    k.tri(p, q, r, finish)
    k.tri(p, r, s, finish)
  }
  for (const [i, j, h, H] of [
    [0, field, low, low],
    [field, flare, low, high],
    [flare, length, high, high],
  ]) {
    const p = (v: number, level: number): P => position(i, v, level)
    const q = (v: number, level: number): P => position(j, v, level)
    band(p(-0.006, y), p(0, h), q(0, H), q(-0.006, y), 'stone:#766f64')
    band(p(0, h), p(edge, h - 0.003), q(edge, H - 0.003), q(0, H), kerb)
    band(
      p(edge, h - 0.003),
      p(back, 0.026),
      q(back, 0.026),
      q(edge, H - 0.003),
      i === 0 ? 'stone:#797974' : stone
    )
  }
  segment(k, a, b)(a.half + back, a.right, 0.026, stone, b.half + back, b.right, 0.026, 0.89)
  // July 2024, looking towards Post Office Terrace. The cream landing
  // is two metres deep. The darker lane paving starts behind the posts.
  for (const [v, V, finish] of [
    [back, back + 1.998, 'flags:#e9ddc3'],
    [back + 1.998, back + 3.961, 'flags:#ada493'],
  ] as const) {
    band(
      position(0, v, 0.034),
      position(flare, v, 0.034),
      position(flare, V, 0.034),
      position(0, V, 0.034),
      finish
    )
  }
  const ramp = (u: number, v: number) => position(u, edge + v, low - 0.001 + ((high - low) * v) / depth)
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 2; j++) {
      const u = i * 0.406 + 0.003,
        v = j * 0.406 + 0.003
      band(ramp(u, v), ramp(u, v + 0.4), ramp(u + 0.4, v + 0.4), ramp(u + 0.4, v), 'stone:#a2a9af')
      for (let l = 0; l < 5; l++)
        for (let m = 0; m < 5; m++) {
          const p = ramp(u + 0.044 + 0.078 * l, v + 0.044 + 0.078 * m)
          k.cyl(...p, 0.012, 0.016, 0.009, 'stone:#bcbcb5', 7)
        }
    }
  const [x, , z] = position(before ? 1.61 : 0.94, before ? 1.381 : 1.334, 0)
  k.at(x, 0.034, z, yawOf([a.x, a.z], [b.x, b.z]), () => {
    const w = before ? 0.558 : 0.364
    k.box(0, 0.002, 0, w, 0.005, 0.478, iron)
    k.box(0, 0.005, 0, w - 0.034, 0.004, 0.447, 'stone:#534f4a')
    for (let i = -5; i <= 5; i++) k.box(0, 0.008, i * 0.037, w - 0.079, 0.004, 0.012, '#3b3b38')
    for (const s of [-1, 1]) k.box(w * 0.327 * s, 0.008, 0, 0.034, 0.003, 0.076, iron)
  })
  for (let f = 0; f < length - 0.19; f += 0.812) {
    const h = low + (high - low) * Math.min(1, Math.max(0, (f - field) / (flare - field)))
    const p = position(f, 0.081, h - 0.001)
    k.box(...p, 0.008, 0.003, 0.151, '#736e66', 0, yawOf([a.x, a.z], [b.x, b.z]))
  }
}

// White paint on Hobson Street follows the kerbs as they diverge. Work
// back from each actual lip so marks at bends remain in the correct lane.
function kerbRun(a: Station, b: Station, s: number, inset: number) {
  const [x, , z] = a.point(s * (a.half - inset), 0),
    [u, , v] = b.point(s * (b.half - inset), 0)
  const d = b.chain - a.chain
  const at = (t: number): Vec2 => [x + ((u - x) * t) / d, z + ((v - z) * t) / d]
  return { d, at, yaw: yawOf([x, z], [u, v]) }
}

function hobsonMarks(k: Kit, a: Station, b: Station) {
  // September 2020. A separate parking edge outside 29–31, interrupted
  // opposite the driveways. The college flank has no centre marking.
  if (a.z <= -274 && a.z >= -300) {
    const { d, at, yaw } = kerbRun(a, b, -1, 1.51)
    for (let t = 0.36; t < d - 0.23; t += 1.34) {
      const [x, z] = at(t)
      if (z > -280.3 || Math.abs(z + 289.41) < 1.47 || Math.abs(z + 299.5) < 1.33) continue
      k.box(x, -0.002, z, 0.626, 0.002, 0.077, 'marking:#d9d6ca', 0, yaw)
    }
    return
  }
  if (a.z > -147 || a.z < -203) return
  const lane = kerbRun(a, b, 1, 1.289)
  if (a.z <= -150.7) {
    // The southbound contraflow finishes before the St Andrew's bend.
    const period = 4.19
    const start = Math.ceil(a.chain / period) * period - a.chain
    for (let t = start; t < lane.d; t += period) {
      const [x, z] = lane.at(t)
      if (z > -152.1) continue
      k.box(x, -0.002, z, 2.041, 0.003, 0.089, white, 0, lane.yaw)
    }
    if (a.z === -186.02) {
      const kerbside = kerbRun(a, b, 1, 0.816)
      const [x, z] = kerbside.at(7.482)
      k.at(x, 0, z, kerbside.yaw + Math.PI, () => {
        roadStencil(k, true, -0.0019)
        k.box(1.387, -0.002, 0, 1.047, 0.003, 0.087, white)
        for (const side of [-1, 1])
          k.box(1.765, -0.002, side * 0.108, 0.409, 0.003, 0.089, white, 0, side * 0.583)
      })
    }
  }
  // Loading restrictions are short doubled ticks wrapping the vertical
  // kerb face, with the same spacing independent of survey node density.
  for (const s of [-1, 1]) {
    const edge = kerbRun(a, b, s, 0)
    for (let t = Math.ceil(a.chain / 6) * 6 - a.chain; t < edge.d; t += 6) {
      const [x, z] = edge.at(t)
      k.at(x, 0, z, edge.yaw, () => {
        for (const v of [-0.075, 0.075]) {
          k.box(v, 0.03, 0.156 * s, 0.065, 0.004, 0.306, yellow)
          k.box(v, 0.011, -0.006 * s, 0.065, 0.037, 0.01, yellow)
        }
      })
    }
  }
}

// A shallow motorcycle parking box on the pub side. Keep the letters
// in the same local frame as the painted line; they read along the kerb.
function motorcycleBay(k: Kit, a: Station, b: Station) {
  const { at, yaw } = kerbRun(a, b, -1, 1.797)
  const [x, z] = at(14.775)
  k.at(x, -0.002, z, yaw, () => {
    const paint = 'marking:#c5c0b3'
    for (let j = -4; j <= 4; j++) k.box(j * 1.078, 0, 0, 0.469, 0.003, 0.081, paint)
    for (const s of [-1, 1])
      for (const v of [-0.273, -1.472]) k.box(s * 4.976, 0, v, 0.076, 0.003, 0.491, paint)
    const glyph: Record<string, string[]> = {
      M: ['0600234046'],
      '/': ['0640'],
      C: ['40000646'],
      Y: ['002326', '4023'],
      L: ['000646'],
      E: ['40000646', '0333'],
      S: ['400003434606'],
      O: ['0006464000'],
      N: ['06004640'],
    }
    const legend = 'M/CYCLES ONLY'
    for (let i = 0; i < legend.length; i++) {
      for (const line of glyph[legend[i]] ?? []) {
        for (let j = 2; j < line.length; j += 2) {
          const u = (Number(line[j - 2]) - 2) * 0.088 + (i - 6) * 0.512
          const v = Number(line[j - 1]) * 0.106 - 0.909
          const dx = (Number(line[j]) - Number(line[j - 2])) * 0.088
          const dz = (Number(line[j + 1]) - Number(line[j - 1])) * 0.106
          k.box(
            u + dx / 2,
            0,
            v + dz / 2,
            Math.hypot(dx, dz) + 0.036,
            0.003,
            0.061,
            i % 3 ? paint : 'marking:#b7b1a9',
            0,
            Math.atan2(-dz, dx)
          )
        }
      }
    }
  })
}

function roads(k: Kit) {
  const kerbWidth = 0.162
  // The OSM line runs along the through lane beside the three bus stands.
  // Set back the west kerb and keep the east cycle stands on the footway.
  // https://www.geograph.org.uk/photo/7414775
  const platform = (t: number, kerb?: Row[5], right = 9.85): Row => [
    ...andrewPoint(andrewAxis, t),
    andrewHalf,
    9.25,
    right,
    kerb,
  ]
  // The west pavement projects into the road beside each bin. Trace
  // that kerb independently to avoid putting a kink in the opposite side.
  const [s1, s2, s3] = andrewBays
  const betweenStops = (south: number, north: number) =>
    [
      [0, 0],
      [0.11, 0.036],
      [0.23, 0.217],
      [0.436, 0.63],
      [0.54, 0.696],
      [0.76, 0.696],
      [0.86, 0.589],
      [0.96, 0.119],
      [1, 0],
    ].map(([f, inset]) => platform(south + (north - south) * f, { inset, bay: f === 1 }))
  const route: Row[] = [
    [379, -4.33, 3.14, 10, 12.5],
    platform(59.5, undefined, 12.5),
    platform(s3.end, { bay: true }),
    ...betweenStops(s3.start, s2.end),
    ...betweenStops(s2.start, s1.end),
    platform(s1.start),
    platform(-19.547),
    [328.99, -100.87, 3.01, 9.8, 7.8],
    [322.71, -111.05, 2.77, 9.6, 4.39],
    [301.4, -138.2, 2.28, 9.65, 5.5],
    // OSM follows the through lane here. Re-centre the actual kerbs
    // between Lloyds, the old stable and the long wall of Christ's.
    [294.24, -143.84, 2.31, 6.8, 6.5],
    [291.54, -147.47, 2.33, 6.6, 6.45],
    [290.18, -150.73, 2.35, 6.6, 6.45],
    [289.08, -161.88, 2.43, 6.32, 5.91],
    [288.02, -174.8, 2.54, 5.24, 5.56],
    [287.52, -186.02, 2.56, 5.06, 5.46],
    [286.97, -202.71, 2.56, 4.91, 5.47],
    [286.2, -216.61, 2.6, 6.77, 5.1],
    [284.17, -235.71, 2.59, 7.4, 6.99],
    [280.29, -255.22, 2.64, 6.78, 8.79],
    [277.72, -274.03, 2.76, 6.67, 7.22],
    [273.73, -292.22, 2.74, 7.01, 7.98],
    [271.61, -299.29, 2.66, 6.63, 7.15],
    [269.17, -309.73, 2.61, 6.58, 6.66],
    [262.24, -342.5, 2.44, 6.21, 6.77],
    [260.39, -355.59, 2.49, 5.8, 4.85],
    [263.49, -359.54, 2.61, 6.68, 6.56],
    [274.28, -365.05, 2.69, 7.71, 7.79],
    [281, -368.03, 2.66, 7.72, 6.12],
    [289.58, -370.52, 2.66, 6.68, 6.14],
    [297.18, -371.45, 2.69, 7.38, 6.53],
    [304.15, -372.31, 2.72, 8.05, 5.85],
    [307.47, -372.65, 2.75, 6.3, 5.52],
    [318.02, -373.66, 2.83, 6.49, 5.98],
    [338.12, -372.66, 2.82, 6.8, 6.01],
    [365.28, -372.34, 2.85, 6.78, 6.12],
    [411.61, -373.92, 2.95, 7.79, 10.2],
  ]
  // w100328270 continues beyond the central extract to Jesus Lane.
  // Estimate the pinch between w100355793 and w100355794 from their
  // mapped corners. The west terrace reaches furthest at w100322373.
  const malcolm: Row[] = [
    [...line('w100328270').at(-1)!, 2.38, 4.9, 4.44],
    [307.93, -503.1, 2.38, 4.91, 4.74],
    [308.4, -484.7, 2.66, 4.84, 5.91],
    [310.32, -452, 2.66, 5.61, 5.46],
    [312.49, -414.26, 2.66, 6.05, 5.62],
    [312.64, -406.83, 2.66, 5.83, 6.25],
    [311.9, -389.58, 2.75, 6.32, 6.25],
    [312.76, -380.66, 2.95, 6.32, 5.9],
    [313.25, -375.98, 4.61, 5.7, 5.81],
    [313.36, -374.25, 4.55, 5.7, 5.81],
  ]
  const south = profile(route),
    branch = profile(malcolm)
  // Jesus Lane bends at the junction. Carry the asphalt and cycle line
  // to the east arm, then trim the west kerb to the other arm.
  const west = sideStreetMouth(branch[0], branch[1], [306.9, -511.2], [292.7, -513.2]) // w53580498
  branch[0] = sideStreetMouth(branch[0], branch[1], [306.9, -511.2], [349.6, -501.7]) // w3986774
  function surface(nodes: Station[], spur: boolean) {
    for (let i = 1; i < nodes.length; i++) {
      const a = nodes[i - 1],
        b = nodes[i],
        lay = segment(k, a, b)
      const king = !spur && a.z <= -355,
        hobson = !spur && a.z < -143 && !king,
        andrew = !king && !hobson && !spur
      const mouth = spur && i === nodes.length - 1,
        open = king && a.x === 307.47
      const y = spur ? 0 : -0.006
      const byStops = andrew && a.z >= -90
      lay(-a.leftHalf, a.half, y, byStops ? 'asphalt:#94928e' : road, -b.leftHalf, b.half)
      const d = b.chain - a.chain
      const yaw = yawOf([a.x, a.z], [b.x, b.z])
      // The King Street centre line ends at Malcolm Street. The contraflow
      // markings on Hobson hug the college (east) kerb, not the bank.
      if (hobson) hobsonMarks(k, a, b)
      if (king && a.x === 318.02) motorcycleBay(k, a, b)
      if (king && !open && a.x >= 281 && a.x < 307.47) {
        const [x, , z] = a.point(0, 0),
          [u, , v] = b.point(0, 0)
        for (let t = 0.813; t < d - 0.599; t += 4.75)
          k.box(x + ((u - x) * t) / d, y + 0.002, z + ((v - z) * t) / d, 1.579, 0.003, 0.073, white, 0, yaw)
      }
      for (const s of [-1, 1]) {
        if (mouth || (open && s === -1)) continue
        const side = s === -1 ? 'left' : 'right'
        const halfA = s === -1 ? a.leftHalf : a.half,
          halfB = s === -1 ? b.leftHalf : b.half
        if (andrew && i === 1 && s === 1) {
          emmanuelStreet(
            k,
            a.point(a.half, y),
            b.point(b.half, y),
            b.point(b.half + 0.162, 0.026),
            b.point(b.right, 0.026)
          )
          continue
        }
        let origin = a
        if (spur && i === 1 && s === 1) origin = west
        const end =
          king && i === nodes.length - 1 && s < 0 ? sideStreetMouth(b, a, [411.6, -373.9], [411.9, -378.5]) : b
        const edge = origin === a && end === b ? lay : segment(k, origin, end)
        const strip = (l: number, r: number, h: number, color: string, high = h) =>
          edge(s * (halfA + l), s * (halfA + r), h, color, s * (halfB + l), s * (halfB + r), high)
        // A continuous polygonal lip, with the low side on the road surface.
        const apron = andrew && s === 1 && (a.z === -100.87 || b.z === -100.87)
        const kerbHeight = 0.029
        strip(-0.123, -0.006, y + 0.002, 'asphalt:#8f8d85')
        if (apron) crossingApron(k, a, b, y)
        else {
          strip(-0.006, 0, y, 'stone:#766f64', kerbHeight - 0.005)
          strip(0, 0.018, kerbHeight - 0.005, 'stone:#ccc4b5', kerbHeight)
          strip(0.018, kerbWidth, kerbHeight, byStops ? 'stone:#d3c8b6' : kerb, kerbHeight - 0.003)
          // 6–8 King Street after the hoardings came down. CAMRA's
          // March 2026 photo shows small blocks on the road side,
          // with pale rectangular flags continuing to the frontage.
          // https://camra.org.uk/pubs/handsome-prince-cambridge-199489
          const prince = king && s === 1 && a.x >= 297.18 && a.x < 318
          const margin = prince ? 1.018 : kerbWidth
          if (prince) {
            strip(kerbWidth, margin, kerbHeight - 0.003, 'setts:#b3aea3')
            if (d > 4.5) {
              const [x, , z] = a.point(a.half + 0.586, 0)
              slabCover(k, x + 2.41 * Math.cos(yaw), z - 2.41 * Math.sin(yaw), 0.026, yaw, 0.633, 0.437)
            }
          }
          const paving = hobson
            ? a.z > -161 && s === -1
              ? 'flags:#e1d5be'
              : a.z <= -295 && s === 1
                ? 'flags:#bfb5a4'
                : 'asphalt:#827e79'
            : spur
              ? 'flags:#d8d1bf'
              : king && s === 1
                ? prince
                  ? 'york:#cbc3b7'
                  : 'asphalt:#a59f94'
                : byStops
                  ? 'flags:#ccbeaa'
                  : stone
          edge(
            s * (halfA + margin),
            s * a[side],
            kerbHeight - 0.003,
            paving,
            s * (halfB + margin),
            s * b[side],
            kerbHeight - 0.003,
            0.89
          )
          for (let n = 1, count = Math.ceil((end.chain - origin.chain) / 0.898); n < count; n++) {
            const f = n / count
            const [x, , z] = origin.point(s * (halfA + 0.08), 0),
              [u, , v] = end.point(s * (halfB + 0.08), 0)
            k.box(x + (u - x) * f, kerbHeight - 0.0007, z + (v - z) * f, 0.008, 0.003, 0.151, '#736e66', 0, yaw)
          }
        }
        // The taxi rank (node 505363914) sits on a sett apron beside
        // St Andrew the Great. The bank itself has paired yellow lines.
        const rank = andrew && s === -1 && a.z === -111.05
        if (rank) {
          strip(0.163, 2.075, kerbHeight - 0.001, 'setts:#a69a85')
          strip(2.076, 2.202, kerbHeight - 0.001, kerb)
        }
        if (andrew && s === 1) {
          strip(-0.136, -0.006, y + 0.0025, 'setts:#918576')
          if (a.z === -100.87) andrewCycle(k, a, b)
        }
        const parking = hobson && s === -1 && a.z <= -274 && a.z >= -300
        // North-side loading frontage in the February 2026 mural photos.
        // End both yellow strokes at the second short post.
        if (king && s === -1 && a.x < 274.28) {
          if (a.x === 263.49) {
            const ratio = 0.89
            const at = (offset: number, t: number): P => {
              const l = a.point(-a.half + offset, y + 0.0045),
                r = b.point(-b.half + offset, y + 0.0045)
              return [l[0] + (r[0] - l[0]) * t, l[1], l[2] + (r[2] - l[2]) * t]
            }
            const stroke = (l: number, r: number, end: number) => {
              k.tri(at(l, ratio), at(r, ratio), at(r, end), yellow)
              k.tri(at(l, ratio), at(r, end), at(l, end), yellow)
            }
            for (const offset of [0.185, 0.301]) stroke(offset, offset + 0.046, 1)
            stroke(0.181, 0.351, ratio + 0.004)
          }
          continue
        }
        const busBay = s === -1 && a.bay
        if (
          !busBay &&
          !rank &&
          !parking &&
          (!king || a.x < 281 || (s === -1 && a.x < 318) || (s === 1 && a.x >= 318))
        ) {
          for (const l of [0.185, 0.301]) strip(-l, -l - 0.046, y + 0.0045, yellow)
        }
        if (d > 11) {
          const [x, , z] = origin.point(s * (a.half - 0.08), 0),
            [u, , v] = end.point(s * (b.half - 0.08), 0)
          k.at(x + (u - x) * 0.61, y + 0.002, z + (v - z) * 0.61, yaw, () => {
            k.box(0, 0.002, 0, 0.494, 0.008, 0.18, iron)
            for (let j = -7; j <= 7; j++) k.box(0.031 * j, 0.006, 0, 0.015, 0.005, 0.159, '#161715', 0, 0.14)
          })
        }
      }
    }
  }
  surface(south, false)
  andrewReturn(k, south[0])
  surface(branch, true)
  // Short worn white stroke inside the gate-side kerb. See St Andrew's
  // Street Historic Core Appraisal, page 1, lower edge of Entrance Court.
  const gate = south.find((s) => s.z === -138.2)!
  const [x, , z] = gate.point(gate.half - 0.805, 0)
  const angle = yawOf([301.4, -138.2], [294.24, -143.84])
  k.at(x, -0.003, z, angle, () => {
    k.box(0.684, 0, 0, 1.064, 0.002, 0.105, 'marking:#d4d2c8')
    k.box(1.288, 0, -0.009, 0.111, 0.002, 0.078, 'marking:#b8b6af')
  })
  // Utility reinstatements vary in width and tone on the stretch from
  // Lloyds to the loading entrance. Keep all seams within the yellow lines.
  for (const [x, z, d, w, yaw, shade] of [
    [287.832, -182.8, 5.41, 0.623, 1.621, '#918c85'],
    [286.918, -191.73, 11.351, 0.541, 1.604, '#948f8a'],
    [288.408, -193.4, 4.721, 0.317, 1.603, '#9b968f'],
    [286.976, -203.61, 3.52, 1.907, 1.626, '#99948e'],
    [271.611, -302.24, 7.452, 0.62, 1.799, '#958f89'],
    [274.57, -284.81, 8.91, 1.383, 1.796, '#9e9892'],
  ] as const)
    k.at(x, -0.0048, z, yaw, () => {
      // Use the same metre scale as the road for narrow repairs.
      const a: P = [-d / 2, 0, -w / 2],
        b: P = [-d / 2, 0, w / 2],
        c: P = [d / 2, 0, w / 2],
        e: P = [d / 2, 0, -w / 2]
      k.tri(a, b, c, 'asphalt:' + shade)
      k.tri(a, c, e, 'asphalt:' + shade)
    })
  // Southbound cycle lane opposite the flow of motor traffic on Malcolm
  // Street. The line breaks on approach to the T-junction (Geograph 7485252).
  for (let i = 1; i < branch.length - 2; i++) {
    const a = branch[i - 1],
      b = branch[i],
      d = b.chain - a.chain
    const yaw = yawOf([a.x, a.z], [b.x, b.z])
    const [x, , z] = a.point(-a.half + 1.23, 0),
      [u, , v] = b.point(-b.half + 1.23, 0)
    if (b.z <= -414.26)
      segment(k, a, b)(-a.half + 1.19, -a.half + 1.27, 0.003, white, -b.half + 1.19, -b.half + 1.27)
    else
      for (let j = 0.85; j < d - 0.5; j += 2.22)
        k.box(x + ((u - x) * j) / d, 0.003, z + ((v - z) * j) / d, 1.12, 0.003, 0.079, white, 0, yaw)
  }
  for (const [x, z] of [
    [311.1, -404.2],
    [311.95, -394.88],
    [267.6, -306.87],
    [286.16, -182.94],
    [299.38, -139.62],
    [337.3, -84],
    [326.98, -373.8],
    [284, -367.85],
  ])
    slabCover(k, x, z, -0.003, z < -340 ? 0.077 : -0.13)
  // Use the next Bridge Street point for the final mitre only. The
  // north brick footway turns the corner. The south flags and centre
  // line stop before the pedestrian approach from Sidney Street.
  const jesus = line('w3993126')
  const bends = profile([...jesus, line('w9042753')[1]].map(([x, z]) => [x, z, 2.95, x < 143 ? 6.44 : 5, 6.05]))
  // The two outer returns use different mitres at Park Street.
  bends[0].point = (d, y) => (d < 0 ? jesusCorner.point(-d, y) : parkCorner.point(d, y))
  for (let i = 1; i < jesus.length; i++) {
    const a = bends[i - 1],
      b = bends[i],
      corner = i === jesus.length - 1,
      lay = segment(k, a, b)
    // Lap both footways under the outer part of the 46 mm kerb. Keep
    // the existing back edges low at the walls, as on West Road.
    const lip = 0.043
    if (!corner) {
      lay(-a.left, -3.055, 0.004, 'flags:#cfc7b8', -b.left, -3.055, lip)
      pavementEdge(k, a.point(-a.left, 0.004), b.point(-b.left, 0.004))
    }
    const back = corner ? bridgeReturn : b.right
    lay(3.055, a.right, lip, 'pavers:#aaa599', 3.055, back, 0.005, 0.923)
    pavementEdge(k, b.point(back, 0.005), a.point(a.right, 0.005))
    if (corner) continue
    const d = b.chain - a.chain
    for (let j = 0.91; j < d - 0.5; j += 4.26)
      k.box(
        a.x + ((b.x - a.x) * j) / d,
        -0.003,
        a.z + ((b.z - a.z) * j) / d,
        1.94,
        0.002,
        0.091,
        white,
        0,
        yawOf([a.x, a.z], [b.x, b.z])
      )
  }
  const junction = south.findIndex((s) => s.z === -342.5)
  return kerbRun(south[junction - 1], south[junction], -1, -kerbWidth)
}

// Taper the outer bays at the turn into Trinity Street. The Historic Core
// Appraisal records the 1999 setts and riven slabs. The Cambridge BID
// Sky Garden views (April 2025) show paired sett courses along each edge.
const green: Row[] = [
  [172.25, -331.91, 1.71, 3.4, 3.64],
  [163.8, -326.89, 1.54, 3.55, 3.94],
  [108.2, -293.71, 1.56, 4.05, 4.01],
  [96.75, -286.88, 1.58, 4.03, 4.3],
  [85.84, -280.37, 1.51, 3.77, 5.15],
  [77.85, -277.19, 1.44, 3.41, 4.86],
  // Follow the passage centre between Nos 10 and 13 Trinity Street.
  // Its narrowest cross-section is just 3.64 m between the two walls.
  [68.01, -275.26, 1.09, 2.62, 4.91],
  [61.8, -274.69, 1.04, 2.14, 2.47],
  [57.4, -274.39, 1.09, 2.37, 2.41],
  [52.37, -274.09, 1.26, 2.69, 2.81],
]
const greenPosts: Vec2[] = []
const greenNodes = profile(green)
for (const i of [0, 1, 2, 3, 4, 5]) {
  const a = greenNodes[i],
    b = greenNodes[i + 1]
  const n = Math.max(1, Math.floor((b.chain - a.chain) / 9.1))
  for (let j = 0; j < n; j++) {
    const f = (j + 0.67) / n
    for (const side of [-1, 1]) {
      const p = a.point(side * (a.half + 0.35), 0),
        q = b.point(side * (b.half + 0.35), 0)
      greenPosts.push([p[0] + (q[0] - p[0]) * f, p[2] + (q[2] - p[2]) * f])
    }
  }
}

// The cycle stands are on the south walk between the first two post pairs
// west of No. 1. Use the same positions for the bikes and their collisions.
const greenCycles: [number, number, number][] = [
  [156.593, -320.047, -1.077],
  [154.605, -318.874, -0.998],
  [152.665, -317.712, -1.046],
]

// The two granite channels each have a narrow, pale stone lip. Lay separate
// lengths on the mitred cross-sections, so joints follow the turn without
// leaving holes or filling the walking surface with thin box colliders.
function lip(k: Kit, a: Station, b: Station, side: number) {
  const length = b.chain - a.chain
  const n = Math.max(1, Math.round(length / 0.856))
  const corner = (u: number, t: number, y: number): P => {
    const p = a.point(side * (a.half + u), y),
      q = b.point(side * (b.half + u), y)
    return [p[0] + (q[0] - p[0]) * t, y, p[2] + (q[2] - p[2]) * t]
  }
  const tones = ['stone:#978f82', 'stone:#b8aa99', 'stone:#afa08d', 'stone:#847d75', 'stone:#a49b91']
  for (let i = 0; i < n; i++) {
    const start = i / n,
      end = (i + 1) / n - 0.008 / length
    const tint = tones[Math.floor(83 * Math.abs(Math.sin((i + a.chain + side) * 16.73))) % tones.length]
    const p = corner(0.111, start, 0.023),
      q = corner(0.249, start, 0.023)
    const r = corner(0.249, end, 0.023),
      t = corner(0.111, end, 0.023)
    k.tri(p, q, r, tint)
    k.tri(p, r, t, tint)
  }
}

// Unlit festoons visible above the shop signs in the 2023 view of No. 16.
// https://www.geograph.org.uk/photo/7416908
function festoons(k: Kit) {
  for (let i = 0; i < 10; i++) {
    const x = 91.35 + 6.44 * i,
      z = -286.88 - (x - 96.75) * 0.5967
    const dx = i % 2 === 0 ? 0.59 : 0.235,
      dz = i % 2 === 0 ? 0.82 : 1.024
    const height = 5.87 + Math.sin(i * 8.1) * 0.21
    const at = (t: number): P => [x + t * dx, height - 0.67 + 0.67 * (t / 4.4) ** 2, z + t * dz]
    for (let j = -9; j < 9; j++) {
      const p = at(j * 0.5)
      k.rod(...p, ...at((j + 1) * 0.5), 0.009, 'metal:#3a3833', 5)
      if (Math.abs(j) > 7) continue
      k.cyl(p[0], p[1] - 0.04, p[2], 0.018, 0.023, 0.087, iron, 6)
      k.ball(p[0], p[1] - 0.119, p[2], 0.042, 0.049, 0.042, '#e4d9be')
    }
  }
}

function greenStreet(k: Kit) {
  festoons(k)
  for (let i = 1; i < greenNodes.length; i++) {
    const a = greenNodes[i - 1],
      b = greenNodes[i],
      lay = segment(k, a, b)
    const y = i === 1 ? 0.039 : 0.016
    // The scan has 29 transverse courses over 3.45 m. Keep their pitch
    // close to 10 cm and the joints continuous through the change of width.
    const A = a.half - 0.139,
      B = b.half - 0.139
    // Granite is a mix of warm pink and grey. The close foreground in
    // Cambridge BID's 2025 photos also shows a subtle crown towards mid-lane.
    // https://www.cambridgebid.co.uk/news/2025/4/30/brand-new-sky-garden-has-arrived-on-green-street-for-the-summer
    for (const s of [-1, 1]) {
      const side = s < 0 ? 'left' : 'right'
      lay(0, s * A, y + 0.014, 'greenSetts:#d6c2ac', 0, s * B, y, 1.12)
      // Rotate the larger scan to carry two straight 12 cm rows around
      // each curve. Map across the gutter independently of the road width.
      const edge = y - 0.008
      const p = a.point(s * A, y),
        q = a.point(s * (A + 0.24), edge)
      const r = b.point(s * (B + 0.24), edge),
        t = b.point(s * B, y)
      const u = a.chain * 1.12,
        v = b.chain * 1.12,
        d = (2 * 2.15) / 15
      const drain = 'cobble:#eadcc3'
      k.tri(p, q, r, drain, [
        [u, 0],
        [u, d],
        [v, d],
      ])
      k.tri(p, r, t, drain, [
        [u, 0],
        [v, d],
        [v, 0],
      ])
      lay(s * (A + 0.24), s * (A + 0.25), edge, 'stone:#7d726a', s * (B + 0.24), s * (B + 0.25), 0.022)
      lay(
        s * (a.half + 0.111),
        s * (a.half + 0.248),
        0.022,
        'stone:#6d665e',
        s * (b.half + 0.111),
        s * (b.half + 0.248),
        0.022
      )
      lip(k, a, b, s)
      lay(
        s * (a.half + 0.248),
        s * a[side],
        0.022,
        'flags:#dbc7af',
        s * (b.half + 0.248),
        s * b[side],
        0.022,
        0.837
      )
    }
  }
  for (const [x, z, yaw] of greenCycles)
    k.at(x, 0.022, z, yaw, () => {
      const hoop = 'metal:#365042'
      for (const s of [-1, 1]) {
        k.rod(0.153, 0, s * 0.383, 0.153, 0.656, s * 0.383, 0.022, hoop)
        k.rod(0.153, 0.656, s * 0.383, 0.153, 0.748, s * 0.29, 0.022, hoop)
      }
      k.rod(0.153, 0.748, -0.29, 0.153, 0.748, 0.29, 0.022, hoop)
    })
  for (const [x, z] of [...greenPosts, ...christPosts, ...hobsonPosts]) {
    k.cyl(x, 0.088, z, 0.069, 0.082, 0.15, iron, 10)
    k.cyl(x, 0.515, z, 0.038, 0.055, 0.74, iron, 12)
    k.cyl(x, 0.864, z, 0.063, 0.058, 0.044, iron, 12)
    k.cyl(x, 0.91, z, 0.061, 0.066, 0.048, iron, 12)
    k.ball(x, 0.973, z, 0.063, 0.056, 0.063, iron)
  }
}

function lanes(k: Kit) {
  // Christ's Lane. A slot channel runs between pale slabs and tapers to
  // the kerb opening at St Andrew's, with a separate slotted service cover.
  const christ = line('w3986778')
  walk(
    k,
    [
      { row: [333.81, -104.937, 0, 5.38, 7.99] },
      { row: [...christ[1], 0, 4.59, 5.24] },
      { row: [353.04, -123.72, 0, 4.86, 5.92] },
      { row: [...christ[2], 0, 6.1, 5.76] },
      { row: [...christ[3], 0, 5.16, 4.57] },
    ],
    0.031,
    0.127,
    'flags:#e6d7be'
  )
  slabCover(k, 334.91, -104.28, 0.031, 0.765)
  slabCover(k, 342.87, -116.31, 0.031, 0.795, 0.67, 0.82)
  // Along w123474941 the café and the frosted shop windows face each
  // other. The channel swings from the café side to the narrower opening
  // under the shops. A darker inset runs up to the start of the soffit.
  const [, , bend, portal] = line('w123474941')
  const arm = length(bend, portal)
  const section = (along: number, offset: number, repair = false): PavingRow => {
    const t = along / arm
    return {
      row: [
        bend[0] + (portal[0] - bend[0]) * t,
        bend[1] + (portal[1] - bend[1]) * t,
        0,
        1.96 - 0.16 * t,
        1.98 - 0.39 * t,
      ],
      offset,
      repair,
    }
  }
  walk(
    k,
    [
      { row: [passage.x, passage.z, 0, passage.left, passage.right] },
      { row: [passage.u, passage.v, 0, 3.08, 2.95] },
      { row: [180.88, -270.65, 0, 3.43, 3.52] },
      { row: [166.14, -263.83, 0, 2.74, 3.19] },
      { row: [...bend, 0, 1.96, 2.54] },
      section(3.96, -0.14),
      section(8.7, -0.14),
      section(9.84, -0.37),
      section(14.48, -0.37),
      section(15.96, 0.06),
      section(18.57, 0.06),
      section(20.34, -0.12, true),
      section(26.63, -0.12),
      { row: [...portal, 0, 1.74, 1.61], offset: -0.12 },
      { row: [169.26, -230.31, 0, 1.47, 1.45] },
    ],
    0.036,
    0.206,
    'flags:#dfd6c5',
    true
  )
  slabCover(k, 166.23, -264.84, 0.036, 0.407)
  slabCover(k, 194.65, -276.47, 0.036, 0.407, 0.5, 0.42)
  greenStreet(k)
}

const gallery = city.walls.find((f) => f.id === 'w147456632')!.points.slice(5, 14)
const supports = gallery.filter((_, i) => i !== 1 && i !== 6)
const gates: Vec2[] = [
  [253.57, -333.79],
  [253.93, -332.41],
  [255.35, -332.34],
]
const christPosts: Vec2[] = [
  [331.02, -104.992],
  [332.192, -103.014],
  [333.298, -101.011],
]
const hobsonPosts: Vec2[] = [
  [286.61, -154.24],
  [287.04, -151.645],
  [287.487, -149.641],
  [293.35, -150.785],
]
const hobsonRacks: Vec2[] = Array.from({ length: 4 }, (_, i) => [274.02 + 0.31 * i, -304.71 + 1.33 * i])
const christBins: Vec2[] = [
  [330.812, -106.73],
  [331.572, -107.365],
  [155.426, -324.205], // north kerb, Green Street
]
const wayfinder: Vec2 = [335.106, -100.705]
const signalPosts: Vec2[] = [
  [130.63, -423.51],
  [135.12, -416.85],
]
// Small groups beside the wisteria and alongside the railings at
// St Andrew the Great. Include both wheels in the collision footprint.
const cycles: [number, number, number][] = [
  [156.446, -370.638, 0.506],
  [157.657, -368.717, 0.604],
  [161.342, -362.351, 0.433],
  [164.648, -356.948, 0.562],
  [304.041, -128.616, 0.752],
  [305.598, -126.799, 0.662],
  [307.985, -123.662, 0.614],
  [310.276, -120.733, 0.502],
  [321.757, -105.554, 0.555],
  [322.946, -103.578, 0.496],
  [324.462, -100.756, 0.475],
  [332.949, -376.675, 1.448],
  [335.351, -376.741, 1.564],
  [337.652, -376.563, 1.522],
  [335.15, -99.663, 0.471],
  [336.401, -100.474, 0.493],
  ...greenCycles,
  ...andrewCycles,
]
// Measured along the three surveyed frontages. The shop wall is v = 0,
// positive v points out onto the pavement. Keep the pavement slot and
// doors clear. Seating and collision share the same local coordinates.
function terrace(a: Vec2, b: Vec2, type: 'passage' | 'pub' | 'lane', tables: number[]) {
  const yaw = yawOf(a, b)
  const at = (u: number, v: number): Vec2 => [
    a[0] + u * Math.cos(yaw) + v * Math.sin(yaw),
    a[1] - u * Math.sin(yaw) + v * Math.cos(yaw),
  ]
  const obstacles = tables.flatMap((x) => [
    { pos: at(x, 0.916), r: 0.374, h: 0.786 },
    ...[-1, 1].map((s) => ({ pos: at(x + 0.572 * s, 0.916), r: 0.265, h: 0.902 })),
  ])
  const from = tables[0] - 0.976,
    to = tables[tables.length - 1] + 0.976
  const spans = Math.ceil((to - from) / 2.15)
  const posts = Array.from({ length: spans + 1 }, (_, j) => from + ((to - from) * j) / spans)
  if (type === 'passage') {
    for (const u of [from, to])
      for (const v of [0.422, 0.886, 1.35]) obstacles.push({ pos: at(u, v), r: 0.101, h: 0.976 })
  } else {
    for (let j = 0, n = Math.ceil((to - from) / 0.42); j <= n; j++)
      obstacles.push({ pos: at(from + ((to - from) * j) / n, 1.461), r: 0.101, h: 0.935 })
  }
  return { a, yaw, tables, type, from, to, posts, obstacles }
}

const terraces = [
  // Black fabric dividers beside the green café. The doorway is on
  // the chamfer just beyond the last table (sidney-north/market-passage).
  terrace([178.13, -272.75], [196.13, -280.21], 'passage', [11.756, 13.862, 15.968, 18.074]),
  // Town and Gown's short red ropes stop before the double doors.
  terrace([153.75, -261.24], [178.13, -272.75], 'pub', [5.99, 8.226, 10.462]),
  terrace([153.75, -261.24], [178.13, -272.75], 'pub', [17.235, 19.471, 21.707, 23.943]),
  // Timber screens flank the coffee shop door on Christ's Lane.
  terrace([354.97, -118.74], [338.56, -105.3], 'lane', [12.978]),
  terrace([354.97, -118.74], [338.56, -105.3], 'lane', [18.596]),
]

const wrought = 'metal:#282a29',
  brass = 'metal:#bb924e'
function cafeTable(k: Kit, pub: boolean, index: number) {
  const oak = pub ? '#895938' : '#433b35'
  k.cyl(0, 0.04, 0, 0.212, 0.269, 0.064, wrought, 14)
  k.cyl(0, 0.372, 0, 0.046, 0.055, 0.676, wrought)
  k.box(0, 0.706, 0, 0.652, 0.046, 0.672, wrought)
  for (let i = -2; i <= 2; i++) k.box(0, 0.744, i * 0.134, 0.666, 0.031, 0.13, oak)
  for (const side of [-1, 1]) {
    k.at(side * 0.572, 0, 0, side * Math.PI * 0.5 + 0.092 * Math.sin(index + side), () => {
      for (const s of [-1, 1]) {
        k.rod(s * 0.204, 0, -0.219, s * 0.183, 0.444, -0.166, 0.016, wrought)
        k.rod(s * 0.207, 0, 0.195, s * 0.182, 0.444, 0.169, 0.016, wrought)
        k.rod(s * 0.182, 0.444, 0.169, s * 0.186, 0.856, 0.239, 0.016, wrought)
        k.rod(s * 0.182, 0.44, -0.206, s * 0.182, 0.44, 0.18, 0.019, wrought)
      }
      for (let j = -2; j <= 2; j++) k.box(0, 0.466, 0.078 * j, 0.413, 0.032, 0.072, pub ? oak : wrought)
      for (let j = 0; j < 3; j++)
        k.box(0, 0.672 + 0.071 * j, 0.199 + 0.013 * j, 0.398, 0.057, 0.026, pub ? oak : wrought, 0.171)
    })
  }
  if (pub || index % 2 === 0) {
    k.cyl(0.119, 0.831, -0.233, 0.077, 0.051, 0.147, pub ? '#956042' : '#6f7568', 10)
    for (let j = 0; j < 5; j++) {
      const x = 0.119 + 0.069 * Math.cos(j * 2.53),
        z = -0.233 + 0.068 * Math.sin(j * 2.53)
      k.ball(x, 0.923, z, 0.048, 0.079, 0.053, j % 2 ? '#647335' : '#3e4c29')
      if (pub) k.ball(x, 0.985, z, 0.024, 0.032, 0.032, j % 2 ? '#b43d51' : '#f4d8b9')
    }
  } else {
    k.cyl(0, 0.768, 0.031, 0.11, 0.066, 0.014, '#f3eee4', 16)
    k.cyl(0, 0.822, 0.031, 0.061, 0.042, 0.095, '#f3eee4', 16)
    k.cyl(0, 0.87, 0.031, 0.055, 0.055, 0.003, '#664735', 16)
    k.ball(-0.063, 0.823, 0.031, 0.026, 0.021, 0.017, '#f3eee4')
  }
}

function terracesAt(k: Kit) {
  for (const { a, yaw, tables, type, from, to, posts } of terraces)
    k.at(a[0], type === 'lane' ? 0.031 : 0.036, a[1], yaw, () => {
      const pub = type === 'pub'
      for (const [i, u] of tables.entries()) k.at(u, 0, 0.916, 0, () => cafeTable(k, pub, i))
      const post = (x: number, z: number) => {
        k.cyl(x, 0.024, z, 0.112, 0.159, 0.048, wrought)
        k.cyl(x, 0.492, z, 0.021, 0.031, 0.915, wrought)
        k.cyl(x, 0.877, z, 0.044, 0.044, 0.062, pub ? brass : wrought)
        k.ball(x, 0.943, z, 0.044, 0.044, 0.044, pub ? brass : wrought)
      }
      if (type === 'passage') {
        for (const u of [from, to]) {
          post(u, 0.422)
          post(u, 1.35)
          k.box(u, 0.543, 0.886, 0.03, 0.671, 0.895, '#242423')
          for (const s of [-1, 1]) {
            const facing = s * Math.PI * 0.5
            k.sign(u + s * 0.027, 0.597, 0.886, 0.713, 0.117, 'YOUR LOCAL', '#242423', '#eee7d8', facing, {
              pixelsPerMetre: 410,
              border: false,
            })
            k.sign(u + s * 0.027, 0.478, 0.886, 0.747, 0.124, 'INDEPENDENT', '#242423', '#eee7d8', facing, {
              pixelsPerMetre: 410,
              border: false,
            })
          }
        }
      } else {
        for (const u of posts) post(u, 1.461)
        for (let j = 1; j < posts.length; j++) {
          const left = posts[j - 1],
            w = posts[j] - left
          if (pub) {
            const sag = (f: number) => 0.865 - 0.712 * f * (1 - f)
            for (let n = 0; n < 9; n++) {
              const t = n / 9,
                q = (n + 1) / 9
              k.rod(left + w * t, sag(t), 1.461, left + w * q, sag(q), 1.461, 0.023, '#8c2a33')
            }
          } else {
            const x = left + w * 0.5
            for (let i = 0; i < 7; i++)
              k.box(x, 0.177 + i * 0.109, 1.461, w - 0.045, 0.104, 0.042, i % 2 ? '#946840' : '#a3744c')
            k.box(x, 0.511, 1.493, 1.13, 0.287, 0.043, '#1f4b3a')
            k.sign(x, 0.511, 1.521, 1.061, 0.196, 'STARBUCKS', '#1f4b3a', '#f5f0de', 0, {
              border: false,
              pixelsPerMetre: 410,
              font: 'Arial,sans-serif',
            })
          }
        }
      }
      // Dark folding canopies leave the original fascia and corner plaque clear.
      if (type !== 'lane') {
        const shade = pub ? '#272f37' : '#243b32'
        const mid = (from + to) / 2,
          width = to - from
        const upper = pub ? 3.524 : 3.833,
          tilt = pub ? 0.352 : 0.343
        const drop = 1.638 * Math.tan(tilt)
        k.box(mid, upper - drop / 2, 0.969, width, 0.04, 1.638 / Math.cos(tilt), shade, tilt)
        k.box(mid, upper - drop - 0.074, 1.786, width, 0.179, 0.045, shade)
        for (const u of posts) {
          k.rod(u, upper - 0.045, 0.173, u, upper - drop - 0.026, 1.769, 0.019, wrought)
          k.rod(u, upper - 0.879, 0.168, u, upper - drop - 0.051, 1.41, 0.014, wrought)
        }
      }
    })
}

export const eastFurniture = [
  ...andrewFurniture,
  ...kingPosts.map((pos) => ({ pos, r: 0.131, h: 0.973 })),
  ...sussexFurniture,
  ...christBins.map((pos) => ({ pos, r: 0.392, h: 1.215 })),
  { pos: wayfinder, r: 0.287, h: 2.294 },
  ...terraces.flatMap((terrace) => terrace.obstacles),
  ...cycles.flatMap(([x, z, yaw]) =>
    [-0.562, 0, 0.562].map((u) => ({
      pos: [x + u * Math.sin(yaw), z + u * Math.cos(yaw)] as Vec2,
      r: 0.272,
      h: 1.065,
    }))
  ),
  ...[...greenPosts, ...christPosts, ...hobsonPosts].map((pos) => ({ pos, r: 0.075, h: 1.02 })),
  ...hobsonRacks.flatMap(([x, z]) =>
    [-0.28, 0.28].map((u) => ({ pos: [x + u * 0.228, z + u * 0.973] as Vec2, r: 0.168, h: 0.81 }))
  ),
  ...signalPosts.map((pos) => ({ pos, r: 0.075, h: 3.3 })),
  ...gates.map((pos) => ({ pos, r: 0.086, h: 0.98 })),
  ...supports.map((pos) => ({ pos, r: 0.22, h: 3.09 })),
]

function sussexStreet(k: Kit, hobson: ReturnType<typeof kerbRun>) {
  sussexCourt(k, cafeTable)
  const stonework = 'portland:#dac4a1'
  // The rosettes and the channel are visible from both ends of the court.
  // https://theedkins.co.uk/jo/walks/lasussex1b.jpg and lasussex2b.jpg
  const nodes = profile([
    [sussex.x, sussex.z, 0, sussex.left, sussex.right],
    [sussex.u, sussex.v, 0, 2.88, 2.71],
    [217.43, -286.3, 0, 4.15, 3.39],
    [221.52, -291.56, 0, 4.37, 4.11],
    [226.3, -297.63, 0, 4.2, 10.93],
    [240.78, -316, 0, 4.18, 11.91],
    [245.91, -322.53, 0, 4.16, 6.75],
    [250.55, -328.21, 0, 4.24, 3.06],
    [253.81, -332.27, 0, 4.37, 4.53],
    [256.64, -335.71, 0, 4.48, 5.71],
    [259.62, -339.31, 0, 4.14, 4.71],
  ])
  const silver = 'setts:#c9d3e2',
    y = 0.034
  for (let i = 1; i < nodes.length; i++) {
    const a = nodes[i - 1],
      b = nodes[i],
      lay = segment(k, a, b)
    if (i > 8) {
      const brick = 'cobble:#d2ab95',
        scale = 1.58
      if (i < nodes.length - 1) {
        lay(-a.left, a.right, y, brick, -b.left, b.right, y, scale)
        continue
      }
      // The angled approach meets the back of the west kerb. Cut just the
      // projecting corner, interpolating the brick courses along both edges.
      const [x, z] = hobson.at(0),
        [u, v] = hobson.at(hobson.d)
      const distance = (p: P) => (p[0] - x) * (v - z) - (p[2] - z) * (u - x)
      const p = a.point(-a.left, y),
        q = a.point(a.right, y),
        r = b.point(b.right, y),
        s = b.point(-b.left, y)
      const trim = (from: P, offset: number, chain: number): [P, Vec2] => {
        const t = distance(from) / (distance(from) - distance(r))
        return [
          [from[0] + t * (r[0] - from[0]), y, from[2] + t * (r[2] - from[2])],
          [(offset + t * (b.right - offset)) * scale, (chain + t * (b.chain - chain)) * scale],
        ]
      }
      const [near, n] = trim(q, a.right, a.chain),
        [far, f] = trim(s, -b.left, b.chain),
        start: Vec2 = [-a.left * scale, a.chain * scale]
      k.tri(p, q, near, brick, [start, [a.right * scale, a.chain * scale], n])
      k.tri(p, near, far, brick, [start, n, f])
      k.tri(p, far, s, brick, [start, f, [-b.left * scale, b.chain * scale]])
      continue
    }
    lay(-a.left, a.right, y, 'flags:#ded4c3', -b.left, b.right)
    if (i > 6) {
      for (const side of [-1, 1])
        lay(side * 1.05, side * 1.25, y + 0.002, silver, side * 1.05, side * 1.25, y + 0.002, 1.046)
      continue
    }
    lay(-0.08, 0.08, y + 0.002, 'flags:#ada89e')
    for (const s of [-1, 1]) lay(s * 0.08, s * 0.281, y + 0.002, silver, s * 0.08, s * 0.281, y + 0.002, 1.065)
  }
  // Wrap the scan round the drain. Split the concentric courses so that
  // individual stones grow in number, not width, at larger radii.
  const start: Vec2 = [226.3, -297.63],
    end: Vec2 = [245.91, -322.53]
  k.at(start[0], y, start[1], yawOf(start, end), () => {
    for (let i = 0; i < 21; i++) {
      const x = 0.76 + i * 1.5
      for (const side of [-1, 1]) {
        function pt(t: number, r: number): P {
          return [x + r * Math.cos(t), 0.003, side * (0.28 + r * Math.sin(t))]
        }
        for (let j = 0; j < 3; j++) {
          const r = 0.23 * j,
            R = r + 0.23,
            n = 6 + j * 4
          for (let u = 0; u < n; u++) {
            const a = (Math.PI * u) / n,
              b = (Math.PI * (u + 1)) / n
            const p = pt(a, r),
              q = pt(a, R),
              s = pt(b, R),
              t = pt(b, r)
            const run = (1.13 * (r + R)) / 2
            const uv = (angle: number, d: number): Vec2 => [x + angle * run, 1.15 * d]
            k.tri(p, q, s, silver, [uv(a, r), uv(a, R), uv(b, R)])
            if (j) k.tri(p, s, t, silver, [uv(a, r), uv(b, R), uv(b, r)])
          }
        }
      }
    }
    for (const x of [0.29, 8.98, 18.06, 27.02]) {
      k.box(x, 0.003, 0.06, 0.29, 0.005, 0.282, iron)
      for (let j = -2; j <= 2; j++) {
        k.box(x + j * 0.047, 0.006, 0.06, 0.011, 0.004, 0.254, 'metal:#706e67')
        k.box(x, 0.006, 0.06 + j * 0.047, 0.254, 0.004, 0.011, 'metal:#706e67')
      }
    }
  })
  // Staggered light stones set into the brown block paving beyond the
  // centre post. https://theedkins.co.uk/jo/walks/lasussex3b.jpg
  k.at(254.46, y, -333.065, 0.884, () => {
    for (let i = 0; i < 8; i++)
      for (const s of [-1, 1]) {
        k.box(
          0.63 + 0.65 * i,
          0.008,
          s * 0.3 + (i % 2 ? -0.077 : 0.088),
          0.114,
          0.005,
          0.596,
          'marking:#eee5d9'
        )
      }
  })
  // The long curve in the survey is the parapet of the raised walk
  // (OSM layer 1). Keep the arcade open beneath the gallery.
  for (let i = 1; i < gallery.length; i++) {
    const a = gallery[i - 1],
      b = gallery[i],
      w = length(a, b)
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      k.box(w * 0.5, 3.29, 2.51, w + 0.21, 0.32, 5.03, stonework)
      k.box(w * 0.5, 3.428, 0.016, w + 0.074, 0.135, 0.382, stonework)
      k.box(w * 0.5, 3.648, 0.026, w + 0.071, 0.344, 0.26, stonework)
      k.box(w * 0.5, 3.877, 0.04, w + 0.091, 0.12, 0.339, 'stone:#c3af8d')
      k.box(w * 0.5, 3.106, 0.01, w + 0.08, 0.073, 0.241, 'stone:#a7967f')
      for (let d = 0.122; d < w; d += 0.233) k.box(d, 3.144, -0.089, 0.126, 0.12, 0.16, 'portland:#bea98a')
    })
  }
  for (const [x, z] of supports) {
    k.cyl(x, 1.69, z, 0.183, 0.207, 2.84, stonework, 18)
    for (const [y, h, r] of [
      [0.19, 0.31, 0.26],
      [0.355, 0.067, 0.236],
      [2.93, 0.084, 0.212],
      [3.05, 0.16, 0.277],
    ])
      k.cyl(x, y, z, r, r, h, stonework, 16)
  }
  // The arcade is framed by a shallow segmental arch below a brick bridge.
  // The three windows face both Hobson Street and the obelisk courtyard.
  k.at(250.92, 0, -329.53, -0.681, () => {
    const brick = 'brick:#b79b8e'
    k.box(0, 5.69, 0, 6.93, 4.11, 3.24, brick)
    k.box(0, 7.79, 0, 7.12, 0.178, 3.54, stonework)
    k.box(0, 8.018, 0, 7.06, 0.325, 3.38, 'slate:#695e55')
    for (const s of [-1, 1]) {
      k.box(s * 3.018, 1.961, 0, 0.946, 3.92, 3.24, brick)
      k.box(s * 2.593, 1.365, 0, 0.245, 2.73, 3.42, stonework)
      k.box(s * 2.695, 2.541, 0, 0.55, 0.196, 3.51, stonework)
      k.at(0, 0, 0, s === 1 ? 0 : Math.PI, () => {
        for (const x of [-1.89, 0, 1.89]) {
          k.box(x, 5.78, 1.639, 1.02, 1.873, 0.093, '#eee6d8')
          k.box(x, 5.78, 1.701, 0.883, 1.747, 0.065, 'glass:#7c8583')
          for (let j = -1; j <= 1; j++) k.box(x + 0.214 * j, 5.78, 1.743, 0.025, 1.752, 0.028, '#ebe5da')
          for (let j = -2; j <= 2; j++)
            k.box(x, 5.78 + 0.299 * j, 1.743, 0.912, j === 0 ? 0.061 : 0.026, 0.029, '#ebe5da')
          k.box(x, 4.816, 1.668, 1.19, 0.123, 0.227, stonework)
          for (let j = -1; j <= 1; j++)
            k.box(x + j * 0.39, 6.807, 1.669, 0.39, 0.206, 0.172, stonework, 0, 0, j * -0.1)
        }
        k.box(0, 4.414, 1.643, 6.9, 0.086, 0.212, stonework)
        k.box(0, 4.003, 1.76, 0.48, 0.66, 0.22, stonework)
        k.ball(0, 4.034, 1.883, 0.15, 0.213, 0.046, 'metal:#8d7751')
      })
    }
    for (let i = 0; i < 31; i++) {
      const x = (i - 15) * 0.168,
        y = 3.68 - 1.05 * (x / 2.52) ** 2
      k.box(x, (y + 4.16) / 2, 0, 0.17, 4.16 - y, 3.249, brick)
      k.box(x, y, 0, 0.208, 0.315, 3.492, stonework, 0, 0, Math.atan(-0.331 * x))
    }
  })
  for (const [x, z] of gates) {
    k.cyl(x, 0.506, z, 0.054, 0.073, 0.978, iron, 12)
    k.cyl(x, 0.769, z, 0.072, 0.073, 0.048, iron, 12)
    k.ball(x, 1.013, z, 0.078, 0.074, 0.078, iron)
  }
}

export function eastPaving(k: Kit) {
  terracesAt(k)
  andrewStops(k)
  for (const [x, z] of christBins)
    k.at(x, 0.035, z, 0.697, () => {
      const black = 'metal:#222724'
      k.cyl(0, 0.419, 0, 0.39, 0.37, 0.84, black, 16)
      k.cyl(0, 0.934, 0, 0.37, 0.393, 0.243, black, 16)
      k.ball(0, 1.04, 0, 0.381, 0.177, 0.381, black)
      for (const y of [0.079, 0.812, 1.05]) k.cyl(0, y, 0, 0.396, 0.401, 0.032, 'metal:#414039', 16)
      for (let i = 0; i < 3; i++)
        k.at(0, 0, 0, (2 * Math.PI * i) / 3, () => {
          k.box(0, 0.939, 0.359, 0.321, 0.157, 0.068, '#101311')
          k.box(0, 0.539, 0.385, 0.172, 0.18, 0.012, '#a08c54')
          k.box(0, 0.539, 0.394, 0.141, 0.145, 0.011, black)
        })
    })
  k.at(wayfinder[0], 0.03, wayfinder[1], 0.749, () => {
    const face = '#222729'
    k.box(0, 1.139, 0, 0.542, 2.29, 0.151, iron)
    for (const a of [0, Math.PI])
      k.at(0, 0, 0, a, () => {
        k.box(0, 1.411, 0.08, 0.487, 1.617, 0.016, face)
        k.sign(0, 2.049, 0.093, 0.43, 0.086, 'Christ’s Lane', face, '#f2ecd5')
        k.box(0, 1.398, 0.091, 0.419, 0.584, 0.008, '#b3b8ab')
        for (let j = 0; j < 3; j++) {
          k.box(0, 1.255 + j * 0.136, 0.098, 0.391, 0.013, 0.005, '#ece6d9', 0, 0, 0.37)
          k.box(0.091 * j - 0.134, 1.388, 0.098, 0.01, 0.456, 0.006, '#ece6d9', 0, 0, -0.194)
        }
      })
  })
  for (const [i, [x, z, yaw]] of cycles.entries())
    k.at(x, 0.03, z, yaw + (i % 2 ? Math.PI : 0), () => {
      if (x > 320) {
        // A Sheffield stand on the kerb side of each occupied space.
        const u = (i % 2 ? -1 : 1) * (z < -350 ? -0.144 : 0.144)
        for (const s of [-1, 1]) {
          k.cyl(u, 0.352, s * 0.371, 0.025, 0.026, 0.704, iron, 8)
          k.rod(u, 0.701, s * 0.371, u, 0.779, s * 0.293, 0.025, iron, 8)
        }
        k.rod(u, 0.779, -0.294, u, 0.779, 0.294, 0.025, iron, 8)
      }
      bicycle(k, ['#544548', '#2d3339', '#355868', '#624035'][i % 4], i === 1 || i === 6)
    })
  // Along the bend on King Street the college wall screens the ground
  // floor of the residences. Step the coping down at the Malcolm corner.
  const boundary = city.walls.find((f) => f.id === 'w147456628')!.points
  for (const [x, z] of kingPosts) {
    k.at(x, 0, z, 0.394, () => {
      k.box(0, 0.498, 0, 0.196, 0.919, 0.196, iron)
      k.box(0, 0.94, 0, 0.227, 0.073, 0.226, 'metal:#434747')
      for (const s of [-1, 1]) k.box(0.101 * s, 0.792, 0, 0.008, 0.194, 0.137, '#cabfa7')
    })
  }
  for (let i = 1; i < boundary.length - 1; i++) {
    const a = boundary[i - 1],
      b = boundary[i],
      d = length(a, b),
      h = i > 11 ? 2.371 : 2.99
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      k.box(d / 2, h / 2, 0, d + 0.029, h, 0.361, 'brick:#9a8279')
      k.box(d / 2, h + 0.032, 0, d + 0.063, 0.106, 0.399, 'stone:#987f6f')
      kingArtwork(k, i, d, h)
    })
  }
  const garden = city.walls.find((f) => f.id === 'w147458667')!.points
  const run = length(garden[1], garden[0])
  k.at(garden[1][0], 0, garden[1][1], yawOf(garden[1], garden[0]), () => {
    k.box(run / 2, 0.89, 0, run, 1.79, 0.39, 'portland:#dbc8a4')
    k.box(run / 2, 1.8, 0, run, 0.124, 0.427, 'portland:#d7c5a3')
  })
  // College walls on the east side of Hobson Street are high brick
  // enclosures, not the low garden walls used elsewhere.
  for (const id of ['w147488061', 'w147488079', 'w147488083']) {
    const wall = city.walls.find((f) => f.id === id)!.points
    for (let i = 1; i < wall.length; i++) {
      const a = wall[i - 1],
        b = wall[i],
        w = length(a, b)
      k.at(a[0], 0, a[1], yawOf(a, b), () => {
        k.box(w / 2, 1.489, 0, w + 0.009, 2.968, 0.35, 'stock:#a2917a')
        k.box(w / 2, 2.984, 0, w + 0.05, 0.129, 0.405, 'stone:#9c8d7a')
      })
    }
  }
  for (const [x, z] of hobsonRacks)
    k.at(x, 0.028, z, 0.23, () => {
      const hoop = 'metal:#848380'
      for (const s of [-1, 1]) {
        k.rod(0, 0, s * 0.37, 0, 0.7, s * 0.37, 0.024, hoop)
        k.rod(0, 0.7, s * 0.37, 0, 0.79, s * 0.28, 0.024, hoop)
      }
      k.rod(0, 0.79, -0.28, 0, 0.79, 0.28, 0.024, hoop)
    })
  // The Jesus Lane phone kiosk in NorthPaving is mostly seen end-on here.
  k.at(136.38, 0, -412.86, -1.603, () => {
    for (const s of [-1, 1]) k.box(s * 0.506, 1.153, 0.143, 0.045, 2.294, 0.417, '#aa2926')
    k.box(0, 2.373, 0.12, 1.061, 0.099, 0.533, '#ad302c')
  })
  for (const [x, z] of signalPosts)
    k.at(x, 0, z, 2.364, () => {
      k.cyl(0, 1.593, 0, 0.057, 0.078, 3.176, iron, 10)
      k.box(0, 2.849, 0.096, 0.374, 0.948, 0.164, '#28282b')
      for (const i of [-1, 0, 1]) {
        k.cyl(0, 2.848 + i * 0.29, 0.192, 0.101, 0.101, 0.045, i < 0 ? '#3dbd80' : '#3f3835', 18, Math.PI / 2)
        k.box(0, 2.971 + i * 0.29, 0.249, 0.24, 0.031, 0.186, iron)
      }
    })
  const hobson = roads(k)
  lanes(k)
  sussexStreet(k, hobson)
}
