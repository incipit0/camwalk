import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { coat, colourOf, dim, face, flat, panel, shaded, sheet, type Coat, type Point } from './homeFinish'
import { casement, leanRoof, onFacet, paintWall, paintWindow, room, type Hole } from './homeFronts'
import { clip, frontBays, roofHeight, type HomePlan, type PlacedBay, type Plane } from './homePlan'
import { alongEdge, creases, tiles, type Slope } from './homeRoof'
import type { Finish } from './homeTypes'
import { homeGables, openPorch, placeDormer, porchPosts, postThick, type CrossRoof } from './homeVillaPlan'

// Front gables, dormers, turrets, balconies and the white joinery of the
// Edwardian villas. Everything is cut to the slope of the main roof, so the
// roof stays closed behind it.

const lead = '#84898c'
const white = '#e9e8e1'
/** How far the tiles of a gable run past its wall at the sides and in front. */
const beside = 0.13,
  ahead = 0.16

/** A finish which counts its courses from the foot of the wall. */
function hung(finish: string, foot: number): Coat {
  const paint = coat(finish)
  return finish.startsWith('tile') ? { ...paint, drop: foot } : paint
}
/** Roof across the main slope, with its ridge, valleys, barge boards and side walls. */
function crossRoof(k: Kit, plan: HomePlan, about: CrossRoof, sides: Coat) {
  const { options, far } = plan
  const { u0, u1, front, base, low, apex, within, hip } = about
  const main = plan.main.planes.find((p) => p[1] > 0.05)!
  const mid = (u0 + u1) / 2,
    half = (u1 - u0) / 2,
    slope = (apex - low) / half
  const trim = options.trim ?? white
  /** Where the main slope reaches a height. */
  const meets = (u: number, y: number) => (y - main[2] - main[0] * u) / main[1]
  // Side walls, mostly hidden below the main slope.
  for (const s of [0, 1]) {
    const u = s ? u1 : u0
    const back = meets(u, low)
    if (back - front < 0.04 || low - base < 0.02) continue
    const [a, b]: Vec2[] = s
      ? [
          [u, front],
          [u, back],
        ]
      : [
          [u, back],
          [u, front],
        ]
    alongEdge(k, a, b, (w) => panel(k, 0, w, base, low, 0, shaded(sides, 0.92), a[1]))
  }
  if (apex - low < 0.02) {
    // Lead flat with a white edge.
    const back = meets(mid, low) + 0.3
    const deep = back - front + 0.12
    k.box(mid, low + 0.05, (front - 0.12 + back) / -2, u1 - u0 + 0.22, 0.14, deep, trim)
    k.box(mid, low + 0.13, (front - 0.12 + back) / -2, u1 - u0 + 0.16, 0.03, deep - 0.05, lead)
    return
  }
  const planes: Plane[] = [
    [slope, 0, low - slope * u0],
    [-slope, 0, low + slope * u1],
  ]
  if (hip) planes.push([0, slope, low - slope * (front - 0.02)])
  const [l, r] = [Math.max(u0 - beside, within[0]), Math.min(u1 + beside, within[1])]
  const near = front - ahead
  let back = Math.min(plan.depth, meets(mid, apex) + 0.05)
  // Near a hip the main roof is lower than this ridge, which then runs on to the slope at the back.
  const rear = plan.main.planes.find((p) => p[1] < -0.05)
  if (rear && roofHeight(plan.main.planes, [mid, back]) < apex - 0.05) {
    planes.push(rear)
    back = plan.depth
  }
  const outline: Vec2[] = [
    [l, near],
    [r, near],
    [r, back],
    [l, back],
  ]
  // The main roof is the lowest of its slopes. Take what stands above each of them in its own part.
  const below = plan.main.planes.filter((p) => p[1] > -0.05)
  const over = ([a, b, c]: Plane, [d, e, f]: Plane): Plane => [a - d, b - e, c - f]
  const parts: Slope[] = []
  planes.forEach((plane, i) => {
    let whole = outline
    planes.forEach((other, j) => {
      if (i !== j && whole.length) whole = clip(whole, over(other, plane))
    })
    below.forEach((under, n) => {
      let ring = whole.length ? clip(whole, over(plane, under)) : whole
      below.forEach((other, m) => {
        if (n !== m && ring.length) ring = clip(ring, over(other, under))
      })
      if (ring.length) parts.push({ ring, plane })
    })
  })
  for (const part of parts) tiles(k, plan, part, options.cover ?? 'plain', 0.004)
  for (const { p, q } of creases(parts)) {
    const crest = options.crest ?? '#7d4c3b'
    k.rod(p[0], p[1] + 0.02, p[2], q[0], q[1] + 0.02, q[2], 0.085, crest, far ? 4 : 6)
    if (options.crested && !far && Math.abs(p[1] - q[1]) < 0.02) paintCrest(k, p, q, crest)
  }
  if (far) return
  // Lead in the valleys.
  for (const s of [0, 1]) {
    const u = s ? r : l
    const y = low - slope * (s ? u - u1 : u0 - u)
    const v = Math.max(near, meets(u, y))
    const end = meets(mid, apex)
    // The other side of the ridge meets a hip along another line, which stays without.
    if (roofHeight(plan.main.planes, [(u + mid) / 2, (v + end) / 2]) > (y + apex) / 2 - 0.1)
      k.rod(u, y + 0.02, -v, mid, apex, -end, 0.05, lead, 4)
    // Closed eaves along the side.
    const deep = v - near
    if (!hip && deep > 0.2) k.box(u + (s ? -1 : 1) * 0.07, y - 0.03, -(v + near) / 2, 0.15, 0.1, deep, trim)
  }
  k.at(0, 0, -front, 0, () => {
    if (hip) {
      k.box(mid, low - slope * beside - 0.01, ahead / 2, u1 - u0 + 2 * beside, 0.1, ahead, trim)
      return
    }
    const turn = Math.atan(slope)
    for (const s of [-1, 1]) {
      const reach = s < 0 ? mid - l : r - mid
      const long = reach * Math.hypot(1, slope)
      const [x, y] = [mid + (s * reach) / 2, apex - (slope * reach) / 2]
      // Board and moulding in front, soffit behind.
      k.box(x, y - 0.1, ahead - 0.02, long, 0.2, 0.045, trim, 0, 0, -s * turn)
      k.box(x, y - 0.035, ahead / 2 + 0.02, long, 0.07, ahead + 0.02, trim, 0, 0, -s * turn)
    }
  })
}
/** Face of a gable between its slopes, open for a window. */
function gableFace(k: Kit, { u0, u1, base, low, apex }: CrossRoof, paint: Coat, hole?: Hole) {
  const mid = (u0 + u1) / 2
  const ring: Vec2[] = [
    [u0, base],
    [u1, base],
    [u1, low],
    [mid, apex],
    [u0, low],
  ]
  const parts: Vec2[][] = []
  if (!hole) parts.push(ring)
  else {
    const [l, r] = [hole.x - hole.w / 2, hole.x + hole.w / 2]
    const middle = clip(clip(ring, [1, 0, -l]), [-1, 0, r])
    parts.push(
      clip(ring, [-1, 0, l]),
      clip(ring, [1, 0, -r]),
      clip(middle, [0, -1, hole.low]),
      clip(middle, [0, 1, -hole.top])
    )
  }
  for (const part of parts)
    if (part.length)
      face(
        k,
        part.map(([x, y]): Point => [x, y, 0]),
        paint,
        part
      )
}
/** Timbers over a gable: a sill, a collar, posts between them and one up to the top. */
function gableTimber(k: Kit, { u0, u1, base, low, apex }: CrossRoof, tint: string, hole?: Hole) {
  const mid = (u0 + u1) / 2,
    half = (u1 - u0) / 2
  const reach = (y: number) => half * Math.min(1, (apex - y) / (apex - low))
  const beam = (y: number, h: number) => k.box(mid, y, 0.02, 2 * reach(y + h / 2) - 0.05, h, 0.05, tint)
  const collar = hole ? hole.top + 0.08 : low + (apex - low) * 0.48
  beam(base + 0.08, 0.15)
  beam(collar, 0.13)
  const top = (x: number) => Math.min(collar, apex - (Math.abs(x) / half) * (apex - low) - 0.05)
  const count = Math.max(2, Math.round(half / 0.5))
  for (let i = 1; i < count; i++)
    for (const s of [-1, 1]) {
      const x = (s * i * half) / count
      if (hole && Math.abs(x + mid - hole.x) < hole.w / 2 + 0.06) continue
      const high = top(x) - base - 0.15
      if (high > 0.15) k.box(mid + x, base + 0.15 + high / 2, 0.02, 0.12, high, 0.045, tint)
    }
  if (hole)
    for (const s of [-1, 1])
      k.box(hole.x + s * (hole.w / 2 + 0.06), (base + collar) / 2, 0.022, 0.12, collar - base, 0.05, tint)
  if (apex - collar > 0.5) k.box(mid, (collar + apex) / 2 - 0.06, 0.02, 0.12, apex - collar - 0.2, 0.045, tint)
}
/** Spike on a gable or a turret. */
function spike(k: Kit, x: number, y: number, z: number, tint: string) {
  k.box(x, y + 0.07, z, 0.12, 0.09, 0.12, tint)
  k.cyl(x, y + 0.32, z, 0.008, 0.055, 0.44, tint, 6)
}
/** Pierced crests on a ridge, as a line of teeth seen from both sides. */
export function paintCrest(k: Kit, p: Point, q: Point, tint: string) {
  const long = Math.hypot(q[0] - p[0], q[2] - p[2])
  const yaw = Math.atan2(p[2] - q[2], q[0] - p[0])
  const count = Math.max(1, Math.round(long / 0.3))
  k.at((p[0] + q[0]) / 2, p[1] + 0.09, (p[2] + q[2]) / 2, yaw, () => {
    for (let i = 0; i < count; i++) {
      const [a, b] = [(i / count - 0.5) * long, ((i + 1) / count - 0.5) * long]
      const top: Point = [(a + b) / 2, 0.15, 0]
      // Two leaves a little apart, or each would show the back of the other.
      const [f, g]: Point[] = [
        [a, 0, 0.006],
        [b, 0, 0.006],
      ]
      k.tri(f, g, [top[0], top[1], 0.006], tint)
      k.tri([b, 0, -0.006], [a, 0, -0.006], [top[0], top[1], -0.006], tint)
    }
  })
}
/** Spikes at the free ends of the main ridge. */
export function paintSpikes(k: Kit, plan: HomePlan, ridge: { p: Point; q: Point }[]) {
  const { options, joined, wide, far } = plan
  if (!options.finial || far) return
  for (const { p, q } of ridge) {
    if (Math.abs(p[1] - q[1]) > 0.02) continue
    for (const e of [p, q])
      if ((e[0] < 0.4 && !joined[0]) || (e[0] > wide - 0.4 && !joined[1]))
        spike(k, Math.max(0, Math.min(wide, e[0])), e[1] + 0.04, e[2], options.finial)
  }
}

/** Leave the main eaves out where a gable stands on the front wall, or they would show through it. */
export function aroundGables(plan: HomePlan, parts: Slope[]): Slope[] {
  let result = parts
  for (const { about } of homeGables(plan)) {
    if (about.front < -0.4 || about.low > plan.eaves + 0.3) continue
    result = result.flatMap(({ ring, plane }) =>
      [
        clip(ring, [0, 1, -0.01]),
        ...[clip(ring, [0, -1, 0.01])].flatMap((strip) =>
          strip.length ? [clip(strip, [-1, 0, about.u0]), clip(strip, [1, 0, -about.u1])] : []
        ),
      ]
        .filter((piece) => piece.length)
        .map((piece) => ({ ring: piece, plane }))
    )
  }
  return result
}

export function paintGables(k: Kit, plan: HomePlan) {
  const { options, far, seed } = plan
  const { frame = white, trim = white } = options
  for (const { gable, about } of homeGables(plan)) {
    const { u0, u1, front, base, low, apex } = about
    const mid = (u0 + u1) / 2,
      half = (u1 - u0) / 2
    const wall = gable.wall ?? options.upper ?? options.wall ?? 'brick'
    const paint = hung(wall, base)
    let hole: Hole | undefined
    if (gable.window && !far) {
      const [wide, lights, high = 1.05, sill = 0.42] = gable.window
      const from = base + sill
      const w = Math.min(wide, 2 * half - 0.5)
      // The corners keep a hand's breadth below the slopes.
      const most = apex - ((w / 2 + 0.2) / half) * (apex - low)
      const top = Math.min(from + high, most)
      if (top - from > 0.4)
        hole = { kind: 'window', x: mid, w, low: from, top, deep: 0.045, lights, plain: true }
    }
    crossRoof(k, plan, about, paint)
    k.at(0, 0, -front, 0, () => {
      gableFace(k, about, paint, hole)
      if (hole) {
        const { x, w, low: a, top: b, lights } = hole
        const glazing = options.glazing === 'sash' ? 'plain' : (options.glazing ?? 'mixed')
        casement(k, x, a, w, b - a, -0.045, lights, glazing, frame, seed)
        k.box(x, a - 0.03, 0.03, w + 0.12, 0.055, 0.1, frame)
      } else if (gable.window) {
        const [wide, , high = 1.05, sill = 0.42] = gable.window
        const top = Math.min(base + sill + high, apex - ((wide / 2 + 0.2) / half) * (apex - low))
        if (top > base + sill + 0.3)
          k.box(mid, (base + sill + top) / 2, 0.01, wide, top - base - sill, 0.03, room(seed))
      }
      if (gable.timber && !far) gableTimber(k, about, gable.timber, hole)
      if (options.finial && !far) spike(k, mid, apex, ahead - 0.06, options.finial)
    })
    if (front > -0.05) continue
    // Boarded underside back to the wall.
    k.tri([u0, base, 0], [u1, base, 0], [u1, base, -front], dim(trim, 0.8))
    k.tri([u0, base, 0], [u1, base, -front], [u0, base, -front], dim(trim, 0.8))
    if (far || frontBays(plan).some((bay) => bay.storeys === 2 && Math.abs(bay.centre - mid) < 0.8)) continue
    for (const u of [u0 + 0.12, u1 - 0.12]) {
      k.box(u, base - 0.05, -front / 2, 0.1, 0.1, -front, trim)
      k.box(u, base - 0.32, 0.06, 0.1, 0.56, 0.1, trim)
    }
  }
}
export function paintDormers(k: Kit, plan: HomePlan) {
  const { options, far } = plan
  for (const dormer of options.dormers ?? []) {
    if (Array.isArray(dormer)) continue
    const about = placeDormer(plan, dormer)
    if (!about) continue
    const { u0, u1, front, base, low } = about
    const cover = options.cover ?? 'plain'
    const kind = cover.startsWith('slate') ? 'tile:#5d6064' : 'tile:' + colourOf(cover)
    const paint = hung(dormer.wall ?? kind, base)
    crossRoof(k, plan, about, paint)
    k.at(0, 0, -front, 0, () => {
      const [x, w] = [(u0 + u1) / 2, u1 - u0 - 0.16]
      const [from, to] = [base + 0.12, low - 0.08]
      if (far) {
        gableFace(k, { ...about, apex: about.hip ? low + 0.001 : about.apex }, flat(options.frame ?? white))
        sheet(k, x - w / 2 + 0.08, x + w / 2 - 0.08, from + 0.08, to - 0.08, 0.01, room(plan.seed))
        return
      }
      const hole: Hole = { kind: 'window', x, w, low: from, top: to, deep: 0.045, lights: 1 }
      gableFace(
        k,
        { ...about, apex: about.hip || about.apex - low < 0.02 ? low + 0.001 : about.apex },
        dormer.wall ? paint : flat(options.frame ?? white),
        hole
      )
      casement(k, x, from, w, to - from, -0.045, dormer.lights ?? 2, 'plain', options.frame, plan.seed)
      k.box(x, from - 0.03, 0.03, w + 0.14, 0.06, 0.12, lead)
      if (options.finial && !about.hip && about.apex - low > 0.3) spike(k, x, about.apex, 0.1, options.finial)
    })
  }
}

/** Slated turret over a bay. Its back runs into the main roof. */
export function turretOver(k: Kit, plan: HomePlan, bay: PlacedBay, line: Vec2[], y: number) {
  const { options, far, eaves } = plan
  const trim = options.trim ?? white
  const c = bay.centre
  const ring = line.map(([u, out], i): Vec2 => {
    const end = i === 0 || i === line.length - 1
    return [u + Math.sign(u - c) * 0.14 * (Math.abs(u - c) > 0.05 ? 1 : 0), end ? 0 : out + 0.14]
  })
  const cover = !options.hood || options.hood.startsWith('#') ? (options.cover ?? 'plain') : options.hood
  const paint = coat(cover)
  const top: Point = [c, eaves + (bay.rise ?? 1.7), 0.02]
  const foot = y + 0.05
  const all = [
    ...ring,
    ...ring
      .slice(1, -1)
      .map(([u, z]): Vec2 => [u, -z])
      .reverse(),
  ]
  all.forEach(([u, z], i) => {
    const [v, w] = all[(i + 1) % all.length]
    const l = Math.hypot(v - u, w - z)
    const at = ((top[0] - u) * (v - u) + (top[2] - z) * (w - z)) / l
    const off = Math.abs((top[0] - u) * (w - z) - (top[2] - z) * (v - u)) / l
    face(k, [[u, foot, z], [v, foot, w], top], paint, [
      [0, 0],
      [l, 0],
      [at, Math.hypot(off, top[1] - foot)],
    ])
  })
  if (!far) {
    const crest = cover.startsWith('slate') ? '#8b8f92' : (options.crest ?? '#7d4c3b')
    for (const [u, z] of ring.slice(1, -1)) k.rod(u, foot + 0.01, z, ...top, 0.04, crest, 4)
    if (options.finial) spike(k, top[0], top[1] - 0.05, top[2], options.finial)
  }
  for (let i = 1; i < ring.length; i++) {
    onFacet(k, ring[i - 1], ring[i], (l) => {
      sheet(k, 0, l, y - 0.06, foot + 0.01, 0, trim)
      if (!far) k.box(l / 2, foot - 0.01, 0.045, l + 0.03, 0.075, 0.09, options.gutter ?? '#dedcd5')
    })
    if (i > 1)
      k.tri(
        [ring[0][0], y - 0.06, ring[0][1]],
        [ring[i][0], y - 0.06, ring[i][1]],
        [ring[i - 1][0], y - 0.06, ring[i - 1][1]],
        dim(trim, 0.8)
      )
  }
}
/** One side of a bay in solid brick, with a sash on each floor where there is room. */
export function brickSide(
  k: Kit,
  plan: HomePlan,
  walls: Finish,
  { l, from, top, lights, phase }: { l: number; from: number; top: number; lights: number; phase: number },
  bands: Vec2[]
) {
  const { band, bandAt = [], bandHigh = 0.15, plinth } = plan.options
  const paint = coat(walls)
  const holes: Hole[] = []
  const n = l > 1.5 ? Math.max(1, Math.min(2, lights)) : 1
  const each = l / n
  const w = Math.min(each - 0.4, 1.2)
  if (w > 0.28)
    for (const [low, head] of bands)
      for (let i = 0; i < n; i++)
        holes.push({ kind: 'window', x: (i + 0.5) * each, w, low, top: head, deep: 0.09, lights: 1 })
  paintWall(k, {
    w: l,
    base: from,
    tops: [
      [0, top],
      [l, top],
    ],
    holes,
    paint: () => paint,
    phase,
  })
  for (const o of holes) paintWindow(k, plan, o, l)
  if (plinth) panel(k, 0, l, from, 0.38, 0.014, coat(plinth), phase)
  if (band)
    for (const y of bandAt)
      if (y + bandHigh < top && holes.every((o) => o.low > y + bandHigh + 0.05 || o.top + 0.22 < y))
        panel(k, 0, l, y, y + bandHigh, 0.012, coat(band), phase)
}

/** Cornice and sunk panel between the two floors of a stone bay. */
export function mouldBay(k: Kit, l: number, [low, high]: Vec2, stone: string) {
  k.box(l / 2, low + 0.1, 0.045, l + 0.07, 0.09, 0.13, stone)
  const [a, b] = [low + 0.28, high - 0.16]
  if (l < 0.5 || b - a < 0.25) return
  sheet(k, 0.13, l - 0.13, a, b, 0.004, dim(stone, 0.78))
  sheet(k, 0.155, l - 0.145, a + 0.015, b - 0.03, 0.007, stone)
}

/** Small roof round a bay over its lower windows. */
export function skirtBay(k: Kit, plan: HomePlan, line: Vec2[], [low, high]: Vec2) {
  const { options, far } = plan
  const trim = options.trim ?? white
  const paint = coat(options.cover ?? 'plain')
  const c = (line[0][0] + line.at(-1)![0]) / 2
  const by = 0.2
  const rise = Math.min(0.85, (high - low) * 0.68)
  const ring = line.map(([u, out], i): Vec2 => {
    const end = i === 0 || i === line.length - 1
    return [u + Math.sign(u - c) * by * (Math.abs(u - c) > 0.05 ? 1 : 0), end ? 0 : out + by]
  })
  for (let i = 1; i < line.length; i++) {
    const [a, b, s, t] = [ring[i - 1], ring[i], line[i], line[i - 1]]
    const l = Math.hypot(b[0] - a[0], b[1] - a[1])
    const along = (p: Vec2) => ((p[0] - a[0]) * (b[0] - a[0]) + (p[1] - a[1]) * (b[1] - a[1])) / l
    const up = Math.hypot(rise, by)
    face(
      k,
      [
        [a[0], low + 0.05, a[1]],
        [b[0], low + 0.05, b[1]],
        [s[0], low + rise, s[1]],
        [t[0], low + rise, t[1]],
      ],
      paint,
      [
        [0, 0],
        [l, 0],
        [along(s), up],
        [along(t), up],
      ]
    )
    if (far) continue
    onFacet(k, a, b, (w) => sheet(k, 0, w, low - 0.04, low + 0.06, 0, trim))
    const under = dim(trim, 0.8)
    const y = low - 0.04
    k.tri([a[0], y, a[1]], [s[0], y, s[1]], [b[0], y, b[1]], under)
    k.tri([a[0], y, a[1]], [t[0], y, t[1]], [s[0], y, s[1]], under)
  }
}
/** Stone between two windows of a bay, from the wall face back to the glass. */
export function bayPier(k: Kit, a: number, b: number, low: number, high: number, long: number, stone: string) {
  sheet(k, a, b, low, high, 0.006, stone)
  const side = dim(stone, 0.86)
  if (a > 0.01) {
    k.tri([a, low, -0.07], [a, low, 0.006], [a, high, 0.006], side)
    k.tri([a, low, -0.07], [a, high, 0.006], [a, high, -0.07], side)
  }
  if (b < long - 0.01) {
    k.tri([b, low, 0.006], [b, low, -0.07], [b, high, -0.07], side)
    k.tri([b, low, 0.006], [b, high, -0.07], [b, high, 0.006], side)
  }
}
/** Front and both sides of a thin upright. Its ends run into the rails. */
function slat(k: Kit, x: number, y: number, z: number, w: number, h: number, tint: string) {
  const [l, r, b, t, near, back] = [x - w / 2, x + w / 2, y - h / 2, y + h / 2, z + w / 2, z - w / 2]
  sheet(k, l, r, b, t, near, tint)
  k.tri([l, b, back], [l, b, near], [l, t, near], tint)
  k.tri([l, b, back], [l, t, near], [l, t, back], tint)
  k.tri([r, b, near], [r, b, back], [r, t, back], tint)
  k.tri([r, b, near], [r, t, back], [r, t, near], tint)
}

/** Window at the back of a villa. Its frame and panes lie flat in the opening. */
export function backWindow(
  k: Kit,
  { x, w, low, top, deep, lights }: Pick<Hole, 'x' | 'w' | 'low' | 'top' | 'deep' | 'lights'>,
  frame: string,
  sash: boolean,
  seed: number
) {
  sheet(k, x - w / 2, x + w / 2, low, top, -deep, frame)
  const n = Math.max(1, lights)
  const each = (w - 0.05) / n
  const mid = (low + top) / 2
  for (let i = 0; i < n; i++) {
    const l = x - w / 2 + 0.05 + i * each,
      r = l + each - 0.05
    const pane = room(seed + i + x * 7 + low * 3)
    // A door to the garden has one tall pane.
    if (sash && low > 0.4) {
      sheet(k, l, r, low + 0.05, mid - 0.025, -deep + 0.012, pane)
      sheet(k, l, r, mid + 0.025, top - 0.05, -deep + 0.012, pane)
    } else sheet(k, l, r, low + (low > 0.4 ? 0.05 : 0.16), top - 0.05, -deep + 0.012, pane)
  }
}

/** Small panes in the upper sash or the top lights of a window whose glazing is there already. */
export function smallPanes(
  k: Kit,
  [across, down]: [number, number],
  { x, w, low, top, z, lights, sash }: Vec4 & { z: number; lights: number; sash: boolean },
  frame: string
) {
  const h = top - low
  const [from, to] = sash ? [low + h / 2, top - 0.05] : [top - Math.min(0.4, h * 0.31), top - 0.05]
  const n = sash ? 1 : Math.max(1, lights)
  const inner = w - 0.11
  for (let i = 1; i < across * n; i++) {
    if (i % across === 0) continue
    const u = x - inner / 2 + (i * inner) / (across * n)
    sheet(k, u - 0.011, u + 0.011, from, to, z, frame)
  }
  for (let i = 1; i < down; i++) {
    const y = from + (i * (to - from)) / down
    sheet(k, x - inner / 2, x + inner / 2, y - 0.011, y + 0.011, z, frame)
  }
}
type Vec4 = { x: number; w: number; low: number; top: number }

const lights = ['glass:#8a3b34', 'glass:#b58a3c', 'glass:#4f7a5b', 'glass:#4b6b8c']
/** Leaded glass in the upper half of a front door: a coloured border round a lozenge. */
export function stainedGlass(k: Kit, x: number, low: number, top: number, w: number, z: number, seed: number) {
  const [l, r, mid] = [x - w / 2, x + w / 2, (low + top) / 2]
  const strip = 0.07
  sheet(k, l, r, low, top, z, 'glass:#9aa69a')
  const colour = (n: number) => lights[(seed + n) % lights.length]
  for (const s of [-1, 1]) {
    const u = s < 0 ? l + strip / 2 : r - strip / 2
    sheet(k, u - strip / 2, u + strip / 2, low + strip, top - strip, z + 0.002, colour(0))
    const y = s < 0 ? low + strip / 2 : top - strip / 2
    sheet(k, l + strip, r - strip, y - strip / 2, y + strip / 2, z + 0.002, colour(1))
  }
  const [a, b] = [w * 0.2, (top - low) * 0.24]
  const corners: Point[] = [
    [x, mid - b, z + 0.003],
    [x + a, mid, z + 0.003],
    [x, mid + b, z + 0.003],
    [x - a, mid, z + 0.003],
  ]
  k.tri(corners[0], corners[1], corners[3], colour(2))
  k.tri(corners[1], corners[2], corners[3], colour(3))
  const came = '#3b4042'
  for (const s of [-1, 1]) {
    sheet(k, x + s * (w / 2 - strip) - 0.005, x + s * (w / 2 - strip) + 0.005, low, top, z + 0.004, came)
    const y = mid + s * ((top - low) / 2 - strip)
    sheet(k, l, r, y - 0.005, y + 0.005, z + 0.004, came)
  }
}

/** Posts, lattice and brackets below the edge of a porch roof or a balcony. */
export function paintFret(k: Kit, plan: HomePlan, step: number, top: number) {
  const { options, far } = plan
  const porch = openPorch(plan)
  if (!porch || !options.fret) return
  const { l, r, out, shut } = porch
  const tint = options.fret
  const z = out - postThick / 2
  const from = step - 0.12
  for (const [u, d] of porchPosts(plan)) {
    if (far) {
      k.box(u, (from + top) / 2, d, postThick, top - from, postThick, tint)
      continue
    }
    // Square foot and head with a turned shaft between them.
    const [a, b] = [step + 0.75, top - 0.62]
    k.box(u, (from + a) / 2, d, postThick, a - from, postThick, tint)
    k.cyl(u, (a + b) / 2, d, 0.034, 0.05, b - a, tint, 7)
    k.box(u, (b + top) / 2, d, postThick, top - b, postThick, tint)
  }
  if (far) return
  const long = r - l,
    x = (l + r) / 2
  const [high, low] = [top - 0.05, top - 0.36]
  for (const y of [high, low]) k.box(x, y, z, long, 0.06, 0.05, tint)
  const count = Math.max(3, Math.round(long / 0.15))
  for (let i = 1; i < count; i++) slat(k, l + (i * long) / count, (high + low) / 2, z, 0.03, high - low, tint)
  // Quarter round from each end up to the lattice.
  const size = Math.min(0.38, long * 0.3)
  for (const s of [-1, 1]) {
    const edge = s < 0 ? l + (shut === 0 ? 0.02 : postThick / 2) : r - (shut === 1 ? 0.02 : postThick / 2)
    const at = (t: number): Vec2 => [size * (1 - Math.cos(t)), low - size * (1 - Math.sin(t))]
    for (const t of [0, Math.PI / 4]) {
      const [a, b] = [at(t), at(t + Math.PI / 4)]
      const [x, y] = [edge - (s * (a[0] + b[0])) / 2, (a[1] + b[1]) / 2]
      const turn = Math.atan2(b[1] - a[1], b[0] - a[0])
      k.box(x, y, z, Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.02, 0.045, 0.045, tint, 0, 0, -s * turn)
    }
  }
}
/** Balcony over the front door, between the bay and the party wall. */
export function paintBalcony(k: Kit, plan: HomePlan, step: number) {
  const porch = openPorch(plan)
  if (!porch) return
  const { options, far } = plan
  const { l, r, out, shut } = porch
  const tint = options.fret ?? options.trim ?? white
  const deck = step + 2.62
  const [x, long] = [(l + r) / 2, r - l]
  k.box(x, deck + 0.07, (out + 0.05) / 2, long, 0.18, out + 0.05, tint)
  k.box(x, deck + 0.17, out / 2, long - 0.02, 0.02, out - 0.1, lead)
  paintFret(k, plan, step, deck)
  k.box(x, step - 0.12, out / 2, long - 0.02, 0.24, out - 0.04, '#8e4a38')
  if (options.loggia) paintLoggia(k, plan, deck + 0.16, porch)
  const [foot, rail] = [deck + 0.24, deck + 0.92]
  const runs: [Vec2, Vec2][] = [
    [
      [l, out - 0.06],
      [r, out - 0.06],
    ],
  ]
  if (shut !== 0 && !plan.joined[0])
    runs.unshift([
      [l + 0.05, 0.02],
      [l + 0.05, out - 0.06],
    ])
  if (shut !== 1 && !plan.joined[1])
    runs.push([
      [r - 0.05, out - 0.06],
      [r - 0.05, 0.02],
    ])
  for (const [a, b] of runs)
    onFacet(k, a, b, (w) => {
      k.box(w / 2, rail, 0, w, 0.06, 0.09, tint)
      k.box(w / 2, foot, 0, w, 0.05, 0.06, tint)
      if (far) return k.box(w / 2, (rail + foot) / 2, 0, w, 0.4, 0.02, tint)
      if (options.crossed) {
        // Two rails from corner to corner between each pair of posts.
        const fields = Math.max(1, Math.round(w / 0.85))
        const h = rail - foot
        for (let i = 0; i <= fields; i++)
          k.box(
            Math.max(0.045, Math.min(w - 0.045, (i * w) / fields)),
            (rail + foot) / 2 + 0.06,
            0,
            0.09,
            h + 0.16,
            0.09,
            tint
          )
        for (let i = 0; i < fields; i++)
          for (const s of [-1, 1]) {
            const x = ((i + 0.5) * w) / fields
            k.box(
              x,
              (rail + foot) / 2,
              s * 0.004,
              Math.hypot(w / fields, h) - 0.06,
              0.045,
              0.03,
              tint,
              0,
              0,
              s * Math.atan2(h, w / fields)
            )
          }
        return
      }
      const count = Math.max(2, Math.round(w / 0.15))
      for (let i = 0; i <= count; i++) {
        const u = Math.max(0.05, Math.min(w - 0.05, (i * w) / count))
        if (i > 0 && i < count) slat(k, u, (rail + foot) / 2, 0, 0.038, rail - foot, tint)
        else k.box(u, (rail + foot) / 2 + 0.06, 0, 0.09, rail - foot + 0.16, 0.09, tint)
      }
    })
}

/** Posts on a balcony which carry a small roof below the eaves. */
function paintLoggia(
  k: Kit,
  plan: HomePlan,
  deck: number,
  { l, r, out }: { l: number; r: number; out: number }
) {
  const { options, far, eaves } = plan
  const tint = options.fret ?? options.trim ?? white
  const deep = out + 0.12
  const high = eaves - 0.1,
    low = high - Math.min(0.55, deep * 0.55)
  if (low < deck + 1.9) return
  leanRoof(k, plan, l, r, deep, low, high, options.cover ?? 'plain')
  const size = Math.min(0.5, (r - l) * 0.36)
  for (const [u, d] of porchPosts(plan)) {
    const from = deck + 0.98
    k.box(u, (deck + low) / 2, d, 0.09, low - deck, 0.09, tint)
    if (far) continue
    k.box(u, from, d, 0.13, 0.06, 0.13, tint)
    // Brackets which bend away from the post on both sides.
    for (const s of [-1, 1]) {
      // The post between two homes has them for both.
      const beyond = s > 0 ? u + size > r + 0.05 : u - size < l - 0.05
      if (beyond && !(s > 0 && r > plan.wide - 0.01 && plan.joined[1])) continue
      const at = (t: number): Vec2 => [size * (1 - Math.cos(t)), low - 0.08 - size * (1 - Math.sin(t))]
      for (const t of [0, Math.PI / 4]) {
        const [a, b] = [at(t), at(t + Math.PI / 4)]
        k.box(
          u + (s * (a[0] + b[0])) / 2,
          (a[1] + b[1]) / 2,
          d,
          Math.hypot(b[0] - a[0], b[1] - a[1]) + 0.02,
          0.05,
          0.045,
          tint,
          0,
          0,
          s * Math.atan2(b[1] - a[1], b[0] - a[0])
        )
      }
    }
  }
}

/** Red, black and buff tiles laid in lozenges between two borders. */
export function paintTiledPath(k: Kit, ring: Vec2[]) {
  const [a, b, c, d] = ring
  if (ring.length !== 4 || b[0] - a[0] > 1.7) return
  const at = (s: number, t: number): Vec2 => {
    const mix = (p: Vec2, q: Vec2, f: number): Vec2 => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]
    const [u, v] = mix(mix(a, b, s), mix(d, c, s), t)
    return [u, -v]
  }
  const y = -0.006
  const wide = b[0] - a[0],
    long = Math.max(0.3, (c[1] + d[1] - a[1] - b[1]) / 2)
  const band = (from: number, to: number, tint: string) =>
    k.convexGround([at(from, 0), at(to, 0), at(to, 1), at(from, 1)], y, tint)
  const edge = 0.075 / wide
  for (const s of [0, 1]) {
    const [p, q] = s ? [1 - edge, 1] : [0, edge]
    band(p, q, '#33302e')
    band(s ? p - edge * 0.6 : q, s ? p : q + edge * 0.6, '#b5a27c')
  }
  const free = 1 - 3.4 * edge
  const rows = Math.max(1, Math.round(long / 0.34)),
    columns = Math.max(1, Math.round((wide * free) / 0.3))
  for (let j = 0; j < Math.min(rows, 40); j++)
    for (let i = 0; i < columns; i++) {
      const s = 0.5 + ((i + 0.5) / columns - 0.5) * free,
        t = (j + 0.5) / rows
      const [e, f] = [(free / columns) * 0.36, 0.36 / rows]
      k.convexGround(
        [at(s, t - f), at(s + e, t), at(s, t + f), at(s - e, t)],
        y,
        (i + j) % 2 ? '#2f2d2c' : '#a9936e'
      )
    }
}
/** Piers at both sides of the gate, on the ends of the front wall. */
export function paintPiers(k: Kit, plan: HomePlan) {
  const { garden, options } = plan
  if (!garden || !options.piers) return
  const brick = coat(options.gardenWall ?? 'gault').tint
  const cap = '#bdb4a2'
  for (const { kind, a, b, thick } of garden.items) {
    if (!/^(wall|rail|privet)$/.test(kind) || Math.abs(a[0] - b[0]) < Math.abs(a[1] - b[1])) continue
    for (const end of [a, b]) {
      if (!garden.gates.some((g) => g.some((u) => Math.abs(u - end[0]) < 0.12))) continue
      const inward = Math.sign(a[0] + b[0] - 2 * end[0])
      const size = Math.min(0.34, thick + 0.11)
      k.at(end[0] + inward * (size / 2), 0, -end[1], 0, () => {
        k.box(0, 0.6, 0, size, 1.24, size, brick)
        k.box(0, 1.25, 0, size + 0.09, 0.07, size + 0.09, cap)
        if (options.piers === 'ball') {
          k.box(0, 1.32, 0, 0.14, 0.09, 0.14, cap)
          k.ball(0, 1.48, 0, 0.13, 0.13, 0.13, cap)
        } else k.cyl(0, 1.35, 0, 0.02, (size + 0.05) * 0.7, 0.14, cap, 4, 0, Math.PI / 4)
      })
    }
  }
}
