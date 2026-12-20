import { city, type Vec2 } from '../geo'

type P = [number, number, number]
type Face = (a: P, b: P, c: P, finish: string, uv: Vec2[]) => void

// OSM divides the gently curving shopping street into five ways, directed
// from St Andrew’s towards Bridge Street. Use a common centreline for the
// paving, drainage channels and street furniture so corners meet exactly.
const ways = ['w760780336', 'w147493283', 'w3993033', 'w3993125', 'w24446571']
const axis = ways.flatMap((id, i) => city.roads.find((f) => f.id === id)!.points.slice(i ? 1 : 0))
// End at the footways rather than the far carriageway. Trimming the two
// ends leaves the surveyed knots and all intermediate fittings untouched.
axis[0] = [289.43, -145.97]
axis[axis.length - 1] = [129.09, -414.23]
const spans = axis.slice(1).map(([x, z], i) => {
  const dx = x - axis[i][0],
    dz = z - axis[i][1],
    l = Math.hypot(dx, dz)
  return { l, nx: -dz / l, nz: dx / l }
})
let chain = 0
const knots = axis.map(([x, z], i) => {
  const a = spans[i - 1] ?? spans[0],
    b = spans[i] ?? a
  const d = 1 + a.nx * b.nx + a.nz * b.nz
  if (i) chain += a.l
  // The outside corner beside the tree is a mitred return onto Hobson.
  // Pull the eastern edge back along the street before joining the bend.
  // Keep the same offsets for the pavement, slots and kerb joints.
  const trim = i === 0 ? 1.128 : i === 1 ? 0.568 : 0
  return {
    x,
    z,
    nx: (a.nx + b.nx) / d,
    nz: (a.nz + b.nz) / d,
    trimX: trim * b.nz,
    trimZ: -trim * b.nx,
    along: chain,
    half: z < -242 ? 1.844 : z < -185 ? 2.66 : 2.4,
  }
})
function edgePoint(j: (typeof knots)[number], r: number, h: number): P {
  return [j.x + j.nx * r + Math.max(0, r) * j.trimX, h, j.z + j.nz * r + Math.max(0, r) * j.trimZ]
}

export const sidney = { axis, knots, spans }

// Share the *exact* end sections with the three adjoining streets. Their
// centre channels stop behind the Sidney Street flags (east survey e12–14,
// Geograph 7393569). Heights are local offsets in metres, estimated from
// the photographs. The same faces feed the terrain drape and walking mesh.
function endSection([x, z]: Vec2, [u, v]: Vec2, left: number, right: number) {
  const l = Math.hypot(u - x, v - z),
    dx = (u - x) / l,
    dz = (v - z) / l
  function point(across: number, y: number, along = 0): P {
    return [x - dz * across + dx * along, y, z + dx * across + dz * along]
  }
  return { x, z, u, v, dx, dz, left, right, point }
}
const market = city.roads.find((f) => f.id === 'w169385438')!.points
const ramp = endSection(market[6], market[5], 5.1, 8.38)
const run = 0.87
const [mx, , mz] = ramp.point(0, 0, run)
export const marketEnd: [number, number, number, number] = [mx, mz, ramp.right, ramp.left]
export const passage = endSection([198.37, -278.65], [197.96, -278.55], 2.94, 3.15)
export const sussex = endSection([208.37, -280.38], [208.81, -280.56], 3.56, 3.49)

const lane = 0.003,
  flags = 0.033
const york = 'york:#e7cfaf'
function edge(i: number, side: number, offset: number, height = flags) {
  const node = knots[i]
  return edgePoint(node, side * (node.half + offset), height)
}

function outer(i: number, side: number, span = i): P {
  // Carry the flags right up to the Holy Trinity railing. The K6 kiosks
  // and six cycle stands outside the churchyard sit on this apron.
  if (side < 0 && i === 6) return [217.03, flags, -198.75]
  if (side < 0 && i === 7) return [206.203, flags, -231.56]
  // Two courses of contrasting setts across Market Passage. The flags
  // between these and the drain remain continuous through the crossing.
  if (i === 11 || i === 12) {
    if (side < 0) return passage.point(i === 11 ? -passage.left : passage.right, flags, -0.19)
    return sussex.point(i === 11 ? sussex.right : -sussex.left, 0.034)
  }
  // Follow the shop line around the recess opposite Waterstones.
  if (side > 0 && i === 9) return edge(i, side, 7.59)
  if (side > 0 && i === 10) return edge(i, side, 4.72)
  return edge(i, side, span < 3 ? (side === 1 ? 1.9 : 5.4) : i < 9 ? 7.64 : 3.95)
}

// Dropped edges opposite Market Street and on the line of the passage
// across to Sussex Street. Each tuple is the start and end of a flush run.
// The two wings taper over 820 mm, the flags recover over 720 mm.
const crossings = [
  [knots[8].along - 3.08, knots[8].along - 0.82],
  [knots[11].along - 0.56, knots[12].along + 0.46],
]
const wing = 0.82
const breaks = crossings.flatMap(([a, b]) => [a - wing, a, b, b + wing])
function rise(s: number) {
  for (const [a, b] of crossings) if (s >= a - wing && s <= b + wing) return Math.max(0, a - s, s - b) / wing
  return 1
}

export function eachSidneySurface(visit: (a: P, b: P, c: P) => void) {
  laySidney(visit, false)
}
export function paveSidney(draw: Face) {
  laySidney(draw, true)
}

function laySidney(emit: Face, detail: boolean) {
  // The left and right sides run in opposite winding orders.
  function tri(a: P, b: P, c: P, mat: string, u: Vec2, v: Vec2, w: Vec2) {
    if ((b[0] - a[0]) * (c[2] - a[2]) < (c[0] - a[0]) * (b[2] - a[2])) emit(a, b, c, mat, [u, v, w])
    else emit(a, c, b, mat, [u, w, v])
  }
  function quad(a: P, b: P, c: P, d: P, mat: string, u: Vec2, v: Vec2, w: Vec2, t: Vec2) {
    tri(a, b, c, mat, u, v, w)
    tri(a, c, d, mat, u, w, t)
  }
  for (const [i, { l, nx, nz }] of spans.entries()) {
    const a = knots[i],
      b = knots[i + 1]
    const north = i >= 8
    const brick = north ? 'brindle:#dbb9aa' : 'brindle:#cfc3bc'
    const sandstone = north ? york : i === 4 || i === 5 ? 'york:#eed6b0' : 'york:#d9cbb7'
    // One level plane supports the lane, soldier course and both drains.
    const margin = detail ? -0.229 : 0.018
    const w = a.half + margin,
      v = b.half + margin
    // Project the herringbone onto each span's laying direction so the
    // bricks stay the same size through the sharp bend by Waterstones.
    const bond = ([x, , z]: P): Vec2 => [
      (x - a.x) * nx + (z - a.z) * nz,
      a.along + (x - a.x) * nz - (z - a.z) * nx,
    ]
    const p = edgePoint(a, -w, lane),
      q = edgePoint(a, w, lane)
    const r = edgePoint(b, v, lane),
      s = edgePoint(b, -v, lane)
    if (detail && i === 8) {
      // Close both cuts of the herringbone with one flush soldier course
      // at the Market Street bend. Estimate its width from the side courses.
      const length = Math.hypot(q[0] - p[0], q[2] - p[2])
      const dx = (q[0] - p[0]) / length,
        dz = (q[2] - p[2]) / length
      const inset = (start: P, end: P): P => {
        const x = end[0] - start[0],
          z = end[2] - start[2]
        const t = 0.102 / (x * dz - z * dx)
        return [start[0] + x * t, lane, start[2] + z * t]
      }
      const c = inset(q, r),
        d = inset(p, s)
      const course = ([x, , z]: P, v: number): Vec2 => [2.98 * ((x - p[0]) * dx + (z - p[2]) * dz), v]
      quad(p, q, c, d, 'flags:#b89686', course(p, 0), course(q, 0), course(c, 0.45), course(d, 0.45))
      quad(d, c, r, s, brick, bond(d), bond(c), bond(r), bond(s))
    } else quad(p, q, r, s, brick, bond(p), bond(q), bond(r), bond(s))
    const cuts = [a.along, ...breaks.filter((s) => s > a.along + 1e-6 && s < b.along - 1e-6), b.along]
    for (const side of [-1, 1]) {
      const start = edge(i, side, 0),
        end = edge(i + 1, side, 0)
      const length = Math.hypot(end[0] - start[0], end[2] - start[2])
      const dx = (end[0] - start[0]) / length,
        dz = (end[2] - start[2]) / length
      // Keep the size of the flags fixed even where the footway splays
      // to meet a shop threshold. Use the kerb as the local laying line.
      const uv = ([x, , z]: P): Vec2 => [
        side * ((z - start[2]) * dx - (x - start[0]) * dz) - 0.195,
        a.along + (x - start[0]) * dx + (z - start[2]) * dz,
      ]
      const point = (s: number, offset: number, height: number): P => {
        const p = edge(i, side, offset),
          q = edge(i + 1, side, offset)
        const t = (s - a.along) / l
        return [p[0] + t * (q[0] - p[0]), height, p[2] + t * (q[2] - p[2])]
      }
      // Single soldier course and a continuous metal channel with two
      // flanges. Geograph 7375663, 7393569 and survey e18.
      function channel(lo: number, hi: number, material: string, soldier = false) {
        const h = soldier ? 0.45 : hi - lo,
          r = soldier ? 2.98 : 1
        const t = a.along * r,
          u = t + length * r
        const map = (x: number, y: number): Vec2 => (soldier ? [y, x] : [x, y])
        quad(
          edge(i, side, lo, lane),
          edge(i, side, hi, lane),
          edge(i + 1, side, hi, lane),
          edge(i + 1, side, lo, lane),
          material,
          map(0, t),
          map(h, t),
          map(h, u),
          map(0, u)
        )
      }
      if (detail) {
        channel(-0.229, -0.127, north ? 'flags:#b89686' : 'flags:#a3988d', true)
        channel(-0.127, -0.116, 'metal:#796e63')
        channel(-0.116, 0.007, 'grate:#58514a')
        channel(0.007, 0.018, 'metal:#4a433b')
      }

      // The church railing, dropped runs and mitred Market Street return
      // have splayed edges. Keep their inner corners aligned across spans.
      // Merge the other flat strips into a single plane for collision.
      const corner = side < 0 && i >= 7 && i <= 9
      const ramped = (side < 0 && i >= 5 && i <= 9) || cuts.length > 2 || rise((a.along + b.along) / 2) < 1
      for (let n = 1; n < cuts.length; n++) {
        const s = cuts[n - 1],
          t = cuts[n]
        const h = (along: number, y: number) => lane + rise(along) * (y - lane)
        function strip(lo: number, hi: number, y: number, z: number, mat: string, level = false) {
          const p = point(s, lo, h(s, y)),
            q = point(s, hi, level ? z : h(s, z)),
            r = point(t, hi, level ? z : h(t, z)),
            u = point(t, lo, h(t, y))
          quad(p, q, r, u, mat, uv(p), uv(q), uv(r), uv(u))
        }
        strip(0.018, 0.024, lane, 0.025, 'stone:#625c54')
        strip(0.024, 0.036, 0.025, flags, 'stone:#c5bca8')
        if (!detail && !ramped) continue
        // A joint is part of the stone's UVs, never a floating box at
        // constant height. Split only the rendered cap at stone boundaries.
        const count = detail ? Math.max(1, Math.round(length / 0.91)) : 1
        const pitch = l / count
        for (let j = Math.floor((s - a.along) / pitch); j < count; j++) {
          const base = a.along + j * pitch
          if (base >= t) break
          const left = Math.max(s, base),
            right = Math.min(t, base + pitch)
          if (right - left < 1e-6) continue
          const phase = 1.8 * (j % 17)
          const m = phase + (0.61 * (left - base)) / pitch,
            u = phase + (0.61 * (right - base)) / pitch
          const low = h(left, flags),
            high = h(right, flags)
          quad(
            point(left, 0.036, low),
            point(left, 0.195, low),
            point(right, 0.195, high),
            point(right, 0.036, high),
            'flags:#c0baaf',
            [m, 0],
            [m, 0.45],
            [u, 0.45],
            [u, 0]
          )
        }
        if (ramped) strip(0.195, 0.915, flags, flags, sandstone, true)
      }
      if (corner) continue
      const startFlags = ramped ? 0.915 : detail ? 0.195 : 0.036
      const p = edge(i, side, startFlags),
        q = outer(i, side),
        r = outer(i + 1, side, i),
        s = edge(i + 1, side, startFlags)
      quad(p, q, r, s, sandstone, uv(p), uv(q), uv(r), uv(s))
    }
  }
  quad(
    outer(11, -1),
    passage.point(-passage.left, 0.036),
    passage.point(passage.right, 0.036),
    outer(12, -1),
    'setts:#87796a',
    [0, 0],
    [0.19, 0],
    [0.19, passage.left + passage.right],
    [0, passage.left + passage.right]
  )

  // The Market Street brick lane rises to the sandstone at the bend.
  // Match its final profile exactly, including the two grating lips.
  const corner = edge(8, -1, 0.915)
  const { dx, dz } = ramp
  const uv = ([x, , z]: P): Vec2 => [
    (z - ramp.z) * dx - (x - ramp.x) * dz,
    (x - ramp.x) * dx + (z - ramp.z) * dz,
  ]
  const fan = (p: P, q: P, r: P) => tri(p, q, r, york, uv(p), uv(q), uv(r))
  for (const side of [-1, 1]) {
    const width = side < 0 ? ramp.left : ramp.right
    const profile = [
      [0, 0.002],
      [1.442, 0.002],
      [1.455, 0.003],
      [1.568, 0.003],
      [1.581, 0.002],
      [1.588, 0.023],
      [1.602, 0.032],
      [1.812, 0.031],
      [width, 0.031],
    ]
    for (let j = 1; j < profile.length; j++) {
      const [l, y] = profile[j - 1],
        [r, h] = profile[j]
      const p = ramp.point(side * l, y, run),
        q = ramp.point(side * r, h, run),
        u = ramp.point(side * r, flags),
        v = ramp.point(side * l, flags)
      const mat = j === 1 ? 'brindle:#d2c7bb' : j === 3 ? 'grate:#5b534b' : j === 8 ? york : 'flags:#beb8ab'
      quad(p, q, u, v, mat, uv(p), uv(q), uv(u), uv(v))
      fan(corner, u, v)
    }
  }
  const south = ramp.point(-ramp.left, flags),
    north = ramp.point(ramp.right, flags)
  const before = edge(7, -1, 0.915),
    after = edge(9, -1, 0.915)
  fan(corner, south, before)
  fan(before, south, outer(7, -1))
  fan(outer(7, -1), south, ramp.point(-ramp.left, 0.031, run))
  fan(corner, after, north)
  fan(north, after, outer(10, -1))
  fan(outer(10, -1), after, edge(10, -1, 0.915))
}
