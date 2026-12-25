import { ShapeUtils, Vector2 } from 'three'
import type { Kit } from '../kit'

// Cut stone for All Saints’ Church, Jesus Lane. Every piece is drawn in
// wall space with +Z outdoors. Windows are real openings through the wall,
// with a splayed order, pierced tracery and glass set well behind the face.
export type Pt = [number, number]
type Point = [number, number, number]
export type Arch = { x: number; w: number; sill: number; spring: number; apex: number }

// The belfry photograph shows courses of about 30 cm. The shared sandstone
// scan has 60 cm blocks, so faces of cut stone sample it at half size. Other
// finishes keep their own scale.
const coursing = (tint: string) => (/^(?:portland|stone):/.test(tint) ? 2 : 1)
export function ashlarFace(
  k: Kit,
  a: [number, number, number],
  b: [number, number, number],
  c: [number, number, number],
  tint: string,
  uv: Pt[],
  shade?: [number, number, number]
) {
  const n = coursing(tint)
  k.tri(
    a,
    b,
    c,
    tint,
    uv.map(([u, v]): Pt => [u * n, v * n]),
    shade
  )
}

/** The front, sides and top of a squared block standing against a wall. */
export function block(
  k: Kit,
  x: number,
  low: number,
  high: number,
  w: number,
  back: number,
  front: number,
  tint: string,
  top = false
) {
  const l = x - w / 2,
    r = x + w / 2
  const face = (p: Pt, q: Pt) => {
    // The two plan points run left to right, seen from outside.
    const d = Math.hypot(q[0] - p[0], q[1] - p[1])
    const s = Math.abs(q[0] - p[0]) > Math.abs(q[1] - p[1]) ? p[0] : -p[1]
    const uv: Pt[] = [
      [s, low],
      [s + d, low],
      [s + d, high],
      [s, high],
    ]
    ashlarFace(k, [p[0], low, p[1]], [q[0], low, q[1]], [q[0], high, q[1]], tint, [uv[0], uv[1], uv[2]])
    ashlarFace(k, [p[0], low, p[1]], [q[0], high, q[1]], [p[0], high, p[1]], tint, [uv[0], uv[2], uv[3]])
  }
  face([l, front], [r, front])
  face([r, front], [r, back])
  face([l, back], [l, front])
  if (!top) return
  face([r, back], [l, back])
  const uv: Pt[] = [
    [l, 0],
    [r, 0],
    [r, front - back],
    [l, front - back],
  ]
  ashlarFace(k, [l, high, front], [r, high, front], [r, high, back], tint, [uv[0], uv[1], uv[2]])
  ashlarFace(k, [l, high, front], [r, high, back], [l, high, back], tint, [uv[0], uv[2], uv[3]])
}

const signed = (ring: Pt[]) =>
  ring.reduce((sum, [x, y], i) => {
    const [u, v] = ring[(i + 1) % ring.length]
    return sum + x * v - y * u
  }, 0)
const upright = (ring: Pt[]) => (signed(ring) < 0 ? ring.slice().reverse() : ring)

// Two arcs struck from the spring line. Growing the order keeps the same
// centres, so hood, reveal and tracery stay parallel all the way round.
function arcs({ w, spring, apex }: Arch, grow = 0) {
  const r = w / 2,
    rise = apex - spring
  const c = (rise * rise - r * r) / (2 * r)
  const R = r + c + grow
  return { c, R, half: r + grow, top: Math.asin(Math.min(1, Math.sqrt(Math.max(0, R * R - c * c)) / R)) }
}

/** Right springing, over the apex, to the left springing. */
export function archLine(a: Arch, grow = 0, steps = 7): Pt[] {
  const { c, R, top } = arcs(a, grow)
  const line: Pt[] = []
  for (let i = 0; i <= steps; i++) {
    const t = (top * i) / steps
    line.push([a.x - c + R * Math.cos(t), a.spring + R * Math.sin(t)])
  }
  for (let i = steps - 1; i >= 0; i--) {
    const [x, y] = line[i]
    line.push([2 * a.x - x, y])
  }
  return line
}

export function archRing(a: Arch, grow = 0, drop = grow, steps = 7): Pt[] {
  const half = a.w / 2 + grow
  return [[a.x - half, a.sill - drop], [a.x + half, a.sill - drop], ...archLine(a, grow, steps)]
}

/** Height of the opening at a distance from its centre line. */
export function archTop(a: Arch, x: number) {
  const { c, R } = arcs(a)
  const d = Math.abs(x - a.x) + c
  return a.spring + Math.sqrt(Math.max(0, R * R - d * d))
}

/** A trefoil-headed light. The two cusps are pulled in from a plain arch. */
export function light(x: number, w: number, sill: number, spring: number, apex: number, cusp = 0.17): Pt[] {
  const a = { x, w, sill, spring, apex }
  const line = archLine(a, 0, 6)
  const n = line.length - 1
  const middle = spring + (apex - spring) * 0.36
  return [
    [x - w / 2, sill],
    [x + w / 2, sill],
    ...line.map(([u, v], i): Pt => {
      const near = Math.max(0, 1 - Math.abs((i <= n / 2 ? i : n - i) - n / 4) / 1.25)
      const t = near * cusp
      return [u + (x - u) * t, v + (middle - v) * t]
    }),
  ]
}

/** Overlapping circles, e.g. a quatrefoil with four lobes. */
export function foil(x: number, y: number, r: number, lobes = 4, turn = 0, steps = 4): Pt[] {
  const a = r * 0.52,
    b = r - a
  const ring: Pt[] = []
  for (let i = 0; i < lobes; i++)
    for (let j = 0; j < steps; j++) {
      const f = ((j + 0.5) / steps - 0.5) * 2 * (Math.PI / lobes)
      const d = b * Math.cos(f) + Math.sqrt(Math.max(0, a * a - (b * Math.sin(f)) ** 2))
      const t = turn + (i * 2 * Math.PI) / lobes + f
      ring.push([x + d * Math.cos(t), y + d * Math.sin(t)])
    }
  return ring
}

/** A flat face with real holes, facing +Z. */
export function plate(k: Kit, outline: Pt[], holes: Pt[][], z: number, tint: string) {
  const rings = [upright(outline), ...holes.map((h) => upright(h).slice().reverse())]
  const points = rings.flat()
  const [contour, ...inner] = rings.map((ring) => ring.map(([x, y]) => new Vector2(x, y)))
  for (const [a, b, c] of ShapeUtils.triangulateShape(contour, inner)) {
    const p = points[a],
      q = points[b],
      r = points[c]
    const turn = (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0])
    if (Math.abs(turn) < 1e-9) continue
    const [s, t] = turn > 0 ? [q, r] : [r, q]
    ashlarFace(k, [p[0], p[1], z], [s[0], s[1], z], [t[0], t[1], z], tint, [p, s, t])
  }
}

// The sides of an opening, seen from inside the hole. The two rings have
// matching points, so one order can narrow as it runs back into the wall.
export function reveal(k: Kit, front: Pt[], back: Pt[], z: number, depth: number, tint: string, dark = 0.7) {
  const f = signed(front) < 0
  const outer = f ? front.slice().reverse() : front,
    inner = f ? back.slice().reverse() : back
  const shade = k.scope === 'district'
  let run = 0
  for (let i = 0; i < outer.length; i++) {
    const j = (i + 1) % outer.length
    const [a, b] = outer[i],
      [c, d] = outer[j],
      [e, g] = inner[i],
      [l, m] = inner[j]
    const s = Math.hypot(c - a, d - b)
    const deep = Math.hypot(depth, e - a, g - b)
    ashlarFace(
      k,
      [a, b, z],
      [c, d, z],
      [l, m, z - depth],
      tint,
      [
        [run, 0],
        [run + s, 0],
        [run + s, deep],
      ],
      shade ? [1, 1, dark] : undefined
    )
    ashlarFace(
      k,
      [a, b, z],
      [l, m, z - depth],
      [e, g, z - depth],
      tint,
      [
        [run, 0],
        [run + s, deep],
        [run, deep],
      ],
      shade ? [1, dark, dark] : undefined
    )
    run += s
  }
}

/** A moulding or glazing bar of constant width along a path, square in section. */
export function ribbon(k: Kit, path: Pt[], width: number, back: number, front: number, tint: string) {
  const half = width / 2
  const side = path.map(([x, y], i): Pt => {
    const [a, b] = path[Math.max(0, i - 1)],
      [c, d] = path[Math.min(path.length - 1, i + 1)]
    const l = Math.hypot(c - a, d - b) || 1
    // Open the mitre at a pointed head so the band keeps its width.
    let m = 1
    if (i && i < path.length - 1) {
      const e = Math.hypot(x - a, y - b) || 1
      m = 1 / Math.max(0.5, ((x - a) * (c - a) + (y - b) * (d - b)) / (e * l))
    }
    return [(-(d - b) / l) * half * m, ((c - a) / l) * half * m]
  })
  for (let i = 1; i < path.length; i++) {
    const [x, y] = path[i - 1],
      [u, v] = path[i],
      [a, b] = side[i - 1],
      [c, d] = side[i]
    const l: Pt = [x + a, y + b],
      m: Pt = [u + c, v + d],
      r: Pt = [x - a, y - b],
      s: Pt = [u - c, v - d]
    k.tri([r[0], r[1], front], [s[0], s[1], front], [m[0], m[1], front], tint)
    k.tri([r[0], r[1], front], [m[0], m[1], front], [l[0], l[1], front], tint)
    for (const [p, q] of [
      [l, m],
      [s, r],
    ]) {
      k.tri([p[0], p[1], back], [p[0], p[1], front], [q[0], q[1], front], tint)
      k.tri([p[0], p[1], back], [q[0], q[1], front], [q[0], q[1], back], tint)
    }
  }
}

export type Dressing = { stone: string; glass: string; mould: string }
/** Mullions and tracery as a thin pierced slab standing in front of the glass. */
export function tracery(k: Kit, a: Arch, holes: Pt[][], z: number, finish: Dressing, thick = 0.13) {
  plate(k, archRing(a, 0.012, 0.012), holes, z, finish.stone)
  for (const h of holes) reveal(k, h, h, z, thick, finish.stone, 0.62)
  plate(k, archRing(a, 0.012, 0.012), [], z - thick, finish.glass)
}

// Without holes only the opening and its hood are cut, ready for loose bars.
// The outer order is a broad splay. The bottom runs down as a long stone
// weathering on most of the windows here.
export const order = 0.15
export function windowHole(a: Arch, drop = 0.42) {
  return archRing(a, order, drop)
}
export function pointedWindow(
  k: Kit,
  a: Arch,
  holes: Pt[][] | undefined,
  finish: Dressing,
  { depth = 0.34, drop = 0.42, hood = true, thick = 0.13 } = {}
) {
  reveal(k, windowHole(a, drop), archRing(a, 0, 0), 0, depth, finish.stone, 0.66)
  if (holes) tracery(k, a, holes, -depth, finish, thick)
  if (!hood) return
  const line = archLine(a, order + 0.075)
  const [x, y] = line[0]
  ribbon(k, [[x, y - 0.17], ...line, [2 * a.x - x, y - 0.17]], 0.13, -0.02, 0.105, finish.mould)
  // Small carved stops at each end of the hood mould.
  for (const s of [-1, 1]) k.box(a.x + s * (x - a.x), y - 0.24, 0.074, 0.2, 0.2, 0.19, finish.mould, 0.4, 0.5)
}

// Two or three cusped lights under quatrefoils, all of them fitted to the
// opening so that an even margin of stone is left beneath the arch.
export function decorated(a: Arch, count: number): Pt[][] {
  const pitch = a.w / count
  const wide = pitch - 0.105
  const spring = a.spring - pitch * 0.34
  const apex = spring + wide * 0.92
  const holes: Pt[][] = []
  for (let i = 0; i < count; i++)
    holes.push(light(a.x + (i + 0.5 - count / 2) * pitch, wide, a.sill, spring, apex))
  const circle = (x: number, y: number, limit: number) => {
    const { c, R } = arcs(a)
    const r = Math.min(limit, R - Math.hypot(Math.abs(x - a.x) + c, y - a.spring) - 0.05)
    if (r > 0.07) holes.push(foil(x, y, r))
  }
  if (count === 2) {
    const r = Math.min(pitch * 0.55, (a.apex - apex) * 0.45)
    circle(a.x, apex + r * 0.72, r)
  } else {
    for (const s of [-1, 1]) circle(a.x + (s * pitch) / 2, apex + pitch * 0.18, pitch / 2 - 0.045)
    circle(a.x, apex + pitch * 0.92, pitch * 0.4)
  }
  return holes
}

// Plain mullions whose curves cross in the head, struck to the same radius
// as the arch itself. Used for the west gables and beneath the tower.
export function intersecting(k: Kit, a: Arch, count: number, z: number, finish: Dressing, thick = 0.13) {
  const { c, R } = arcs(a)
  const pitch = a.w / count
  const inside = (x: number, y: number) =>
    Math.hypot(Math.abs(x - a.x) + c, Math.max(0, y - a.spring)) < R - 0.02
  for (let i = 1; i < count; i++) {
    const x = a.x - a.w / 2 + i * pitch
    ribbon(
      k,
      [
        [x, a.sill],
        [x, a.spring],
      ],
      0.115,
      z - thick,
      z,
      finish.stone
    )
    for (const s of [-1, 1]) {
      const centre = x - s * R
      const path: Pt[] = []
      for (let t = 0; t < 1.5; t += 0.09) {
        const u = centre + s * R * Math.cos(t),
          v = a.spring + R * Math.sin(t)
        path.push([u, v])
        if (!inside(u, v)) break
      }
      // Keep the crossing bars a hair apart in depth.
      if (path.length > 1) ribbon(k, path, 0.1, z - thick, z - 0.008 * (s + 1), finish.stone)
    }
  }
  ribbon(k, archLine(a, -0.045), 0.1, z - thick, z + 0.004, finish.stone)
  for (const s of [-1, 1])
    ribbon(
      k,
      [
        [a.x + s * (a.w / 2 - 0.045), a.sill],
        [a.x + s * (a.w / 2 - 0.045), a.spring],
      ],
      0.1,
      z - thick,
      z + 0.004,
      finish.stone
    )
  plate(k, archRing(a, 0.012, 0.012), [], z - thick, finish.glass)
}

/** The sloping head of a stage: a wedge from one projection back to the next. */
export function weathering(
  k: Kit,
  u: number,
  w: number,
  y: number,
  out: number,
  back: number,
  rise: number,
  tint: string
) {
  const l = u - w / 2,
    r = u + w / 2
  const run = Math.hypot(rise, out - back)
  ashlarFace(k, [l, y, out], [r, y, out], [r, y + rise, back], tint, [
    [l, 0],
    [r, 0],
    [r, run],
  ])
  ashlarFace(k, [l, y, out], [r, y + rise, back], [l, y + rise, back], tint, [
    [l, 0],
    [r, run],
    [l, run],
  ])
  for (const s of [-1, 1]) {
    const x = s < 0 ? l : r
    const a: [number, number, number] = [x, y, back],
      b: [number, number, number] = [x, y, out]
    const c: [number, number, number] = [x, y + rise, back]
    const uv: Pt[] = [
      [back, y],
      [out, y],
      [back, y + rise],
    ]
    if (s < 0) ashlarFace(k, a, b, c, tint, uv)
    else ashlarFace(k, b, a, c, tint, [uv[1], uv[0], uv[2]])
  }
}

/** A small gabled cap with its ridge running back into the wall. */
export function gablet(k: Kit, u: number, w: number, y: number, rise: number, out: number, tint: string) {
  const half = w / 2
  const run = Math.hypot(half, rise)
  ashlarFace(k, [u - half, y, out], [u + half, y, out], [u, y + rise, out], tint, [
    [u - half, y],
    [u + half, y],
    [u, y + rise],
  ])
  for (const s of [-1, 1]) {
    const a: [number, number, number] = [u + s * half, y, out],
      b: [number, number, number] = [u + s * half, y, -0.06],
      c: [number, number, number] = [u, y + rise, -0.06],
      d: [number, number, number] = [u, y + rise, out]
    const uv: Pt[] = [
      [0, 0],
      [out, 0],
      [out, run],
      [0, run],
    ]
    if (s > 0) {
      ashlarFace(k, a, b, c, tint, [uv[0], uv[1], uv[2]])
      ashlarFace(k, a, c, d, tint, [uv[0], uv[2], uv[3]])
    } else {
      ashlarFace(k, a, c, b, tint, [uv[0], uv[2], uv[1]])
      ashlarFace(k, a, d, c, tint, [uv[0], uv[3], uv[2]])
    }
  }
}

// Stages run from the foot upwards as [top, projection]. A plain buttress
// dies back into the wall, a capped one ends in a gablet over a niche.
export function buttress(
  k: Kit,
  u: number,
  w: number,
  base: number,
  stages: [number, number][],
  stone: string,
  coping: string,
  cap = 0
) {
  let low = base
  stages.forEach(([top, out], i) => {
    block(k, u, low, top, w, -0.05, out, stone)
    const next = stages[i + 1]?.[1] ?? 0
    if (i === stages.length - 1 && cap) {
      k.box(u, top - 0.04, (out - 0.1) / 2 + 0.03, w + 0.1, 0.09, out + 0.16, coping)
      gablet(k, u, w + 0.06, top, cap, out + 0.03, coping)
      const n = light(u, w * 0.42, top - 1.02, top - 0.42, top - 0.12)
      plate(k, n, [], out + 0.014, '#6b6255')
      low = top
      return
    }
    k.box(u, top - 0.035, (out - 0.1) / 2 + 0.025, w + 0.07, 0.08, out + 0.15, coping)
    const rise = (out - next) * 1.35
    weathering(k, u, w, top, out, next, rise, coping)
    low = top
  })
}

// Sheets run from the eaves to the ridge. Follow the slope with the tile
// courses, whichever way the roof faces. The scan ends in a ridge course
// after 2.8 m, so restart it every 26 courses to keep the slope unbroken.
const courses = 2.701
export function tileSlope(k: Kit, a: Point, b: Point, c: Point, d: Point, tint: string) {
  const w = Math.hypot(b[0] - a[0], b[2] - a[2])
  const run = Math.hypot(d[0] - a[0], d[1] - a[1], d[2] - a[2])
  const step = tint.startsWith('slate:') ? courses : run
  const mix = (p: Point, q: Point, t: number): Point => [
    p[0] + (q[0] - p[0]) * t,
    p[1] + (q[1] - p[1]) * t,
    p[2] + (q[2] - p[2]) * t,
  ]
  for (let v = 0, i = 0; v < run - 1e-6; v += step, i++) {
    const high = Math.min(run, v + step)
    const [e, f, g, h] = [mix(a, d, v / run), mix(b, c, v / run), mix(b, c, high / run), mix(a, d, high / run)]
    const u = i * 1.13,
      l = high - v
    k.tri(e, f, g, tint, [
      [u, 0],
      [u + w, 0],
      [u + w, l],
    ])
    k.tri(e, g, h, tint, [
      [u, 0],
      [u + w, l],
      [u, l],
    ])
  }
}
