import { ShapeUtils, Vector2 } from 'three'
import { terrainHeight } from '@camwalk/shared'
import type { Feature, Vec2 } from '../../geo'
import type { Elevation } from '../blocks/types'
import { foundationLevel, wallProfile } from '../foundations'
import { absolute, rigid, terrain, type Kit } from '../kit'
import { foliage, leafyShrub } from '../plants'
import { length, yawOf } from '../streetPlan'

// Shared parts for homes, gardens and paving in places/. Sizes are metres.
export type P3 = [number, number, number]

/** Visit each wall of a ring. +X runs left to right and +Z faces outdoors. */
export function walls(
  k: Kit,
  site: Feature,
  h: number,
  paint: (face: Elevation, base: number, i: number) => void,
  ring: Vec2[] = site.points
) {
  const level = foundationLevel(site)
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]
    const w = length(a, b)
    if (w < 0.01) return
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2,
      yaw = yawOf(a, b)
    const base = k.scope === 'building' ? -0.12 : wallProfile(a, b, level, -0.12).base
    k.at(x, 0, z, yaw, () => paint({ a, b, w, h, x, z, yaw }, base, i))
  })
}

/** Ground just outside a door at local x, relative to the building floor. */
export function threshold(k: Kit, site: Feature, { x, z, yaw }: Elevation, u: number) {
  if (k.scope === 'building') return 0
  const px = x + u * Math.cos(yaw) + 0.3 * Math.sin(yaw),
    pz = z - u * Math.sin(yaw) + 0.3 * Math.cos(yaw)
  return terrainHeight(px, pz) - foundationLevel(site)
}

/** Convex planar face with metric UVs along its first edge. Repeated corners are skipped. */
export function sheet(k: Kit, corners: P3[], finish: string) {
  const gap = (p: P3, q: P3) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2])
  const ring = corners.filter((p, i) => gap(p, corners[(i || corners.length) - 1]) > 1e-3)
  if (ring.length < 3) return
  const [o, p] = ring,
    d = gap(o, p)
  const uv = ring.map((q): Vec2 => {
    const s =
      ((q[0] - o[0]) * (p[0] - o[0]) + (q[1] - o[1]) * (p[1] - o[1]) + (q[2] - o[2]) * (p[2] - o[2])) / d
    return [s, Math.sqrt(Math.max(0, gap(q, o) ** 2 - s * s))]
  })
  const fan = (points: P3[], map: Vec2[]) => {
    for (let i = 2; i < points.length; i++)
      k.tri(points[0], points[i - 1], points[i], finish, [map[0], map[i - 1], map[i]])
  }
  const top = Math.max(...uv.map(([, v]) => v))
  if (!finish.startsWith('slate') || top <= lift) return fan(ring, uv)
  // Start the scan again at each lift, below the lead course along its top.
  const count = Math.ceil(top / lift),
    step = top / count
  for (let i = 0; i < count; i++) {
    const [points, map] = between(ring, uv, i * step, (i + 1) * step)
    fan(
      points,
      map.map(([u, v]) => [u, v - i * step])
    )
  }
}
const lift = 2.72

/** The part of a planar outline whose second UV lies between two values. */
function between(ring: P3[], uv: Vec2[], low: number, high: number): [P3[], Vec2[]] {
  let points = ring,
    map = uv
  for (const [limit, side] of [
    [low, 1],
    [high, -1],
  ]) {
    const kept: P3[] = [],
      keptMap: Vec2[] = []
    points.forEach((p, i) => {
      const j = (i + 1) % points.length,
        a = (map[i][1] - limit) * side,
        b = (map[j][1] - limit) * side
      // A corner on the limit can fall just short of it by rounding. Dropping
      // it would leave a hole along the top of the slope.
      if (a >= -1e-6) {
        kept.push(p)
        keptMap.push(map[i])
      }
      if (a * b >= 0 || Math.min(Math.abs(a), Math.abs(b)) < 1e-6) return
      const t = a / (a - b)
      kept.push(p.map((n, axis) => n + (points[j][axis] - n) * t) as P3)
      keptMap.push([map[i][0] + (map[j][0] - map[i][0]) * t, limit])
    })
    points = kept
    map = keptMap
  }
  return [points, map]
}

/**
 * Position in the `pantile` scan for a distance in tiles along the eaves and in metres
 * up the slope. Eleven tiles by six courses fill the 3.2 m scan. The courses are
 * drawn closer to the usual 0.33 m, and a tile starts with its pan.
 */
export const pantileUV = (tile: number, up: number): Vec2 => [0.19 + tile * (3.2 / 11), 0.36 + up * 1.6]

type Roof = {
  /** Half length along local X and half depth along local Z, at the walls. */
  w: number
  d: number
  eaves: number
  ridge: number
  finish: string
  /** Gable wall finish. */
  wall: string
  /** Distance of each hip along X, left then right. Zero gives a gable. */
  hips?: Vec2
  over?: number
  verge?: number
  trim?: string
}
/** A pitched roof centred on the local origin, with its ridge along X. */
export function pitched(k: Kit, roof: Roof) {
  const { w, d, eaves, ridge, finish, wall, hips = [0, 0], over = 0.3, verge = 0.15, trim = '#e9e6dc' } = roof
  const slope = (ridge - eaves) / d,
    drop = eaves - slope * over,
    z = d + over
  const [l, r] = hips.map((hip) => (hip ? w - hip : w + verge))
  const ends = hips.map((hip) => w + (hip ? over : verge))
  for (const s of [-1, 1]) {
    const left: P3 = [-ends[0], drop, s * z],
      right: P3 = [ends[1], drop, s * z],
      b: P3 = [r, ridge, 0],
      a: P3 = [-l, ridge, 0]
    sheet(k, s > 0 ? [left, right, b, a] : [right, left, a, b], finish)
    // The soffit closes the eaves as seen from below.
    const back = s * (d - 0.02)
    const soffit: P3[] = [
      [-ends[0], drop - 0.02, s * z],
      [ends[1], drop - 0.02, s * z],
      [ends[1], drop - 0.02, back],
      [-ends[0], drop - 0.02, back],
    ]
    sheet(k, s > 0 ? soffit.reverse() : soffit, trim)
    k.box((ends[1] - ends[0]) / 2, drop - 0.03, s * (z + 0.02), ends[0] + ends[1], 0.17, 0.04, trim)
    k.box((ends[1] - ends[0]) / 2, drop + 0.01, s * (z + 0.08), ends[0] + ends[1], 0.09, 0.1, 'metal:#3b3b3a')
  }
  hips.forEach((hip, i) => {
    const s = i ? 1 : -1,
      x = s * ends[i]
    if (hip) {
      sheet(
        k,
        [
          [x, drop, s * z],
          [x, drop, -s * z],
          [s * (w - hip), ridge, 0],
        ],
        finish
      )
      k.box(x + s * 0.02, drop - 0.03, 0, 0.04, 0.17, 2 * z, trim)
      return
    }
    k.at(s * w, 0, 0, (s * Math.PI) / 2, () => {
      sheet(
        k,
        [
          [-d, eaves, 0],
          [d, eaves, 0],
          [0, ridge, 0],
        ],
        wall
      )
      // Barge boards follow both slopes, just inside the verge.
      const pitch = Math.atan2(ridge - drop, z),
        run = Math.hypot(ridge - drop, z)
      for (const t of [-1, 1])
        k.box((t * z) / 2, (ridge + drop) / 2 - 0.09, verge, run, 0.18, 0.04, trim, 0, 0, -t * pitch)
    })
  })
  k.rod(-l, ridge + 0.02, 0, r, ridge + 0.02, 0, 0.09, finish, 6)
}

/** A flush or casement window on the current wall, sill height at y. */
export function glazed(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  {
    frame = '#eceae3',
    lights = 2,
    transom = 0,
    sill = 'stone:#d5cbb9',
    lintel = '',
  }: { frame?: string; lights?: number; transom?: number; sill?: string; lintel?: string } = {}
) {
  const mid = y + h / 2
  k.box(x, mid, 0.012, w - 0.04, h - 0.04, 0.03, 'glass:#46505a')
  for (let i = 0; i <= lights; i++)
    k.box(x + (i / lights - 0.5) * (w - 0.06), mid, 0.032, i % lights ? 0.07 : 0.06, h, 0.06, frame)
  for (const v of [0.03, h - 0.03, ...(transom ? [h * transom] : [])])
    k.box(x, y + v, 0.034, w, 0.06, 0.062, frame)
  if (sill) k.box(x, y - 0.04, 0.05, w + 0.12, 0.08, 0.14, sill)
  if (lintel) k.box(x, y + h + 0.1, 0.012, w + 0.24, 0.2, 0.04, lintel)
}

/** A panelled house door with its frame, step and optional side light. */
export function houseDoor(k: Kit, x: number, y: number, paint: string, frame = '#eceae3', light = true) {
  k.box(x, y + 1.05, 0.02, 1.06, 2.14, 0.05, frame)
  k.box(x, y + 1.02, 0.05, 0.88, 2.02, 0.04, paint)
  if (light) k.box(x, y + 1.6, 0.072, 0.5, 0.55, 0.012, 'glass:#5b666c')
  for (const v of light ? [0.55] : [0.55, 1.5]) k.box(x, y + v, 0.073, 0.62, 0.62, 0.014, paint)
  k.box(x + 0.34, y + 1.02, 0.09, 0.05, 0.1, 0.05, 'metal:#b9b4a6')
  k.box(x, y - 0.05, 0.22, 1.15, 0.16, 0.5, 'stone:#bdb5a6')
}

/** An up-and-over garage door with shallow ribs. */
export function garageDoor(k: Kit, x: number, y: number, w: number, paint: string, frame = '#eceae3') {
  k.box(x, y + 1.08, 0.015, w + 0.14, 2.2, 0.04, frame)
  k.box(x, y + 1.05, 0.04, w, 2.1, 0.04, paint)
  for (let i = 1; i < 7; i++) k.box(x, y + i * 0.3, 0.064, w - 0.06, 0.025, 0.014, paint)
}

/** Brick stack from the given height to its top, with clay pots along X. */
export function stack(k: Kit, x: number, z: number, from: number, top: number, brick: string, pots = 2) {
  const w = 0.35 + pots * 0.28
  k.box(x, (from + top) / 2, z, w, top - from, 0.62, brick)
  k.box(x, top - 0.12, z, w + 0.1, 0.16, 0.72, brick)
  for (let i = 0; i < pots; i++)
    k.cyl(x + (i - (pots - 1) / 2) * 0.32, top + 0.2, z, 0.1, 0.12, 0.42, '#a5644a', 8)
}

/** Drape any simple outline, concave or convex, at a small offset from the ground. */
export function pave(k: Kit, outline: Vec2[], y: number, finish: string) {
  const ring = outline.map(([x, z]) => new Vector2(x, z))
  terrain(k, () => {
    for (const face of ShapeUtils.triangulateShape(ring, [])) {
      const [a, b, c] = face.map((i) => outline[i])
      const down = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0
      const p = down ? [a, c, b] : [a, b, c]
      k.tri([p[0][0], y, p[0][1]], [p[1][0], y, p[1][1]], [p[2][0], y, p[2][1]], finish)
    }
  })
}

/** Visit even lengths of a line at ground level, with +X along it. Pauses after each. */
export function* alongParts(
  k: Kit,
  line: Vec2[],
  step: number,
  paint: (size: number, i: number, last: boolean) => void
) {
  for (const [j, b] of line.slice(1).entries()) {
    const a = line[j],
      d = length(a, b),
      n = Math.max(1, Math.round(d / step))
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n
      terrain(k, () =>
        k.at(a[0] + (b[0] - a[0]) * t, 0, a[1] + (b[1] - a[1]) * t, yawOf(a, b), () =>
          paint(d / n, i, j === line.length - 2 && i === n - 1)
        )
      )
      yield
    }
  }
}
export function along(...run: Parameters<typeof alongParts>) {
  for (const _ of alongParts(...run)) continue
}

// Section of a clipped hedge from left to right: share of the depth, then of the
// height, then the light. A cut edge catches the sun instead of a hard corner.
const clip = [
  [-0.5, 0, 0.7],
  [-0.5, 0.9, 1],
  [-0.4, 1, 1],
  [0.4, 1, 1],
  [0.5, 0.9, 1],
  [0.5, 0, 0.7],
]

/** Clipped hedge in one piece. Heights vary slightly so that a long run does not look extruded. */
export function hedge(k: Kit, line: Vec2[], height = 1.3, depth = 0.6, tint = '#50763c') {
  const finish = 'foliage:' + tint
  const stops = line.slice(1).flatMap((b, j) => {
    const a = line[j],
      n = Math.max(1, Math.round(length(a, b) / 1.6))
    return Array.from(
      { length: n },
      (_, i): Vec2 => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]
    )
  })
  stops.push(line[line.length - 1])
  const side = (a: Vec2, b: Vec2): Vec2 => [(a[1] - b[1]) / length(a, b), (b[0] - a[0]) / length(a, b)]
  let run = 0
  const rings = stops.map((p, i) => {
    const [m, n] = [
      side(stops[i && i - 1], stops[i || 1]),
      side(stops[i < stops.length - 1 ? i : i - 1], stops[i + 1] ?? p),
    ]
    // Meet in the middle of a bend.
    const mitre = 1 / Math.max(0.4, 1 + m[0] * n[0] + m[1] * n[1]),
      wide = depth * (1 - ((i * 3) % 4) * 0.02) * mitre,
      high = height * (1 - ((i * 7) % 5) * 0.012)
    if (i) run += length(stops[i - 1], p)
    const points = clip.map(([u, v]): P3 => {
      const x = p[0] + (m[0] + n[0]) * u * wide,
        z = p[1] + (m[1] + n[1]) * u * wide
      return [x, k.ground(x, z) + (v ? v * high : -0.16), z]
    })
    let up = 0
    const uv = points.map((q, j): Vec2 => {
      if (j) up += Math.hypot(...q.map((c, axis) => c - points[j - 1][axis]))
      return [run, up]
    })
    return { points, uv }
  })
  const face = (corners: [ring: number, j: number][]) => {
    const [p, q, r] = corners.map(([i, j]) => rings[i].points[j])
    const uv = corners.map(([i, j]) => rings[i].uv[j])
    k.tri(p, q, r, finish, uv, corners.map(([, j]) => clip[j][2]) as P3)
  }
  absolute(k, () => {
    for (let i = 1; i < rings.length; i++)
      for (let j = 1; j < clip.length; j++) {
        face([
          [i - 1, j - 1],
          [i, j],
          [i, j - 1],
        ])
        face([
          [i - 1, j - 1],
          [i - 1, j],
          [i, j],
        ])
      }
    const last = rings.length - 1
    // Across the end the leaves run on from the side.
    for (const ring of [rings[0], rings[last]])
      ring.uv.forEach((_, j) => (ring.uv[j] = [clip[j][0] * depth, clip[j][1] * height]))
    for (let j = 2; j < clip.length; j++) {
      face([
        [0, 0],
        [0, j],
        [0, j - 1],
      ])
      face([
        [last, 0],
        [last, j - 1],
        [last, j],
      ])
    }
  })
}

/** Low brick wall with a coping, or any plain wall. */
export function gardenWall(
  k: Kit,
  line: Vec2[],
  height: number,
  finish: string,
  coping = 'stone:#c9c0b0',
  depth = 0.22
) {
  along(k, line, 3, (size) => {
    k.box(0, height / 2 - 0.15, 0, size + 0.01, height + 0.3, depth, finish)
    k.box(0, height + 0.03, 0, size + 0.01, 0.06, depth + 0.06, coping)
  })
}

/** Close-boarded fence with posts and a gravel board. */
export function boardFence(k: Kit, line: Vec2[], height = 1.8, tint = '#8a7558') {
  const bay = 1.83
  along(k, line, bay, (size, _, last) => {
    for (const x of last ? [-size / 2, size / 2] : [-size / 2])
      k.box(x, height / 2, 0, 0.1, height + 0.2, 0.1, 'matte:' + tint)
  })
  // The boards run on past each post until the ground bends by 15 mm.
  const bends = (ground: number[]) => {
    const n = ground.length - 1
    return ground.some((y, i) => Math.abs(y - ground[0] - ((ground[n] - ground[0]) * i) / n) > 0.015)
  }
  line.slice(1).forEach((b, j) => {
    const a = line[j],
      n = Math.max(1, Math.round(length(a, b) / bay))
    const at = (i: number): Vec2 => [a[0] + ((b[0] - a[0]) * i) / n, a[1] + ((b[1] - a[1]) * i) / n]
    // Heights at each post and halfway between.
    const ground = Array.from({ length: 2 * n + 1 }, (_, i) => k.ground(...at(i / 2)))
    for (let from = 0, to = 1; from < n; from = to++) {
      while (to < n && !bends(ground.slice(2 * from, 2 * to + 3))) to++
      along(k, [at(from), at(to)], Infinity, (size) => {
        k.box(0, height / 2 + 0.05, 0, size, height - 0.1, 0.03, 'matte:' + tint)
        for (const y of [0.4, height - 0.3]) k.box(0, y, 0.03, size, 0.08, 0.03, 'matte:' + tint)
        k.box(0, 0.06, 0, size, 0.2, 0.04, 'stone:#a8a297')
      })
    }
  })
}

/** Rounded leafy shrub, about as high as its size. The tint is its colour in daylight. */
export function shrub(k: Kit, x: number, z: number, size: number, tint = '#5d7f45') {
  rigid(k, k.ground(x, z), () =>
    leafyShrub(k, [x, -0.03, z], 1.2 * size, 0.95 * size, foliage(tint), { seed: (x * 7 + z * 3) % 6 })
  )
}

/** Street lamp on a slim column. The arm reaches along local +Z. */
export function lampColumn(k: Kit, x: number, z: number, yaw: number, height = 6, paint = 'metal:#8d9292') {
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      k.cyl(0, 0.6, 0, 0.075, 0.085, 1.4, paint, 10)
      k.cyl(0, height / 2 + 0.6, 0, 0.04, 0.06, height - 1.2, paint, 10)
      k.box(0, height + 0.02, 0.3, 0.07, 0.06, 0.6, paint)
      k.box(0, height, 0.62, 0.2, 0.09, 0.46, paint)
      k.box(0, height - 0.05, 0.62, 0.15, 0.02, 0.36, '#e8e4d2')
    })
  )
}

/** Sheffield stand in the local YZ plane, 80 cm high. */
export function cycleStand(k: Kit, x: number, z: number, steel = 'metal:#8d9292') {
  for (const s of [-1, 1]) k.rod(x, -0.1, z + s * 0.36, x, 0.78, z + s * 0.36, 0.024, steel, 6)
  k.rod(x, 0.78, z - 0.372, x, 0.78, z + 0.372, 0.024, steel, 6)
}
