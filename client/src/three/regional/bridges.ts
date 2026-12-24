import { terrainHeight } from '@camwalk/shared'
import type { Feature } from '../../geo'
import { absolute, rigid, type Kit } from '../kit'
import { sighs } from '../regionalSites'
import { inCam } from '../terrainMesh'
import { terrainBreaks } from '../terrainDrape'
import { classicsLink } from './classicsLink'
import { regionalDeck, sighsLevel } from './bridgeDecks'
import {
  boardwalkLevel,
  boardwalkOpening,
  footWidth,
  groundRailLimits,
  riversideWalk,
  type roadSection,
} from './roadSection'

type Point = [number, number, number]
const metal = 'metal:#414440'
const stone = 'stone:#beb39c'

function move(a: Point, b: Point, t: number, y = 0): Point {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + y, a[2] + (b[2] - a[2]) * t]
}

function parapet(k: Kit, a: Point, b: Point, last: boolean) {
  for (const h of [0.083, 0.537, 0.999]) {
    k.rod(a[0], a[1] + h, a[2], b[0], b[1] + h, b[2], h < 0.2 ? 0.123 : 0.037, h < 0.2 ? stone : metal, 8)
  }
  const count = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.45)
  for (let i = 0; i < count + (last ? 1 : 0); i++) {
    const [x, y, z] = move(a, b, i / count)
    k.cyl(x, y + 0.511, z, 0.037, 0.049, 1.082, metal, 7)
  }
}

function quad(k: Kit, a: Point, b: Point, c: Point, d: Point, finish: string) {
  k.tri(a, b, c, finish)
  k.tri(a, c, d, finish)
}

// The crown of Carter's cover sits about 2.65 m above the cycle surface.
// A shallow folded profile spans both rails, with estimated steel ribs.
function canopy(k: Kit, a: Point, b: Point, c: Point, d: Point, cover: number) {
  const steel = 'metal:#627a78'
  const roof = (a: Point, b: Point, t: number) => move(a, b, t, cover + 0.18 - 0.72 * (t - 0.5) ** 2)
  for (const t of [-0.18, 0, 0.25, 0.5, 0.75, 1]) {
    const u = t === -0.18 ? 0 : t === 1 ? 1.18 : t + 0.25
    quad(k, roof(a, b, t), roof(a, b, u), roof(d, c, u), roof(d, c, t), 'metal:#a6b4ad')
  }
  const n = Math.ceil(Math.hypot(d[0] - a[0], d[2] - a[2]) / 4.2)
  for (const [p, q] of [
    [a, d],
    [b, c],
  ]) {
    k.rod(...move(p, p, 0, cover), ...move(q, q, 0, cover), 0.075, steel, 6)
    for (let i = 0; i < n; i++) {
      const v = i / n,
        u = (i + 1) / n
      k.rod(...move(p, q, v), ...move(p, q, v, cover), 0.061, steel, 6)
      k.rod(...move(p, q, v, i % 2 ? cover : 0.1), ...move(p, q, u, i % 2 ? 0.1 : cover), 0.041, steel, 5)
    }
  }
}

// Keep the smooth walking plane midway through each visible riser.
function steps(k: Kit, a: Point, b: Point, c: Point, d: Point) {
  // A mapped flight can include its level turn and lower apron.
  // Keep those surfaces continuous on the same collision diagonal.
  const rise = Math.max(Math.abs(a[1] - d[1]), Math.abs(b[1] - c[1]))
  const run = Math.hypot(a[0] - d[0], a[2] - d[2])
  if (rise < 0.12 * run) return quad(k, a, b, c, d, 'stone:#bfb9a9')
  const count = Math.ceil(rise / 0.15)
  // A narrow stone nosing keeps consecutive treads distinct looking down.
  // Split the existing surface to keep both finishes on the same plane.
  const nose = Math.min(0.22, (0.035 * count) / run)
  let l = a,
    r = b
  for (let i = 0; i < count; i++) {
    const v = i / count,
      u = (i + 1) / count,
      t = (v + u) / 2
    const p = move(a, d, v),
      q = move(b, c, v)
    p[1] = move(a, d, t)[1]
    q[1] = move(b, c, t)[1]
    quad(k, l, r, q, p, 'stone:#948e80')
    l = move(a, d, u)
    r = move(b, c, u)
    l[1] = p[1]
    r[1] = q[1]
    const edge = move(l, p, nose),
      far = move(r, q, nose)
    quad(k, p, q, far, edge, 'stone:#bfb9a9')
    quad(k, edge, far, r, l, 'stone:#8a8376')
  }
  quad(k, l, r, c, d, 'stone:#948e80')
}

// Fit a stone edge and a shaded drainage channel inside the road, leaving
// the mapped cycle and foot paths at their full widths. Intersect each
// band with the deck diagonal so a change of crossfall cannot bury it.
function verge(k: Kit, a: Point, b: Point, c: Point, d: Point, walk: number, median: boolean) {
  const first = Math.hypot(b[0] - a[0], b[2] - a[2])
  const last = Math.hypot(c[0] - d[0], c[2] - d[2])
  const edge = (width: number, y: number) => {
    const u = width / first,
      v = width / last
    return [move(a, b, u, y), move(a, c, u / (1 + u - v), y), move(d, c, v, y)]
  }
  let offset = 0,
    previous = edge(0, walk ? 0.009 : median ? 0.034 : 0.003)
  function band(width: number, y: number, finish: string) {
    const next = edge(offset + width, y)
    const [p, q, r] = previous,
      [u, v, w] = next
    k.tri(p, u, v, finish)
    if (offset) k.tri(p, v, q, finish)
    quad(k, q, v, w, r, finish)
    previous = next
    offset += width
  }
  if (walk) band(walk - 0.18, 0.009, 'pavement:#cbc5b9')
  if (median) band(0.27, 0.034, 'stone:#928d82')
  band(0.16, median ? 0.043 : 0.029, 'stone:#c6bfae')
  band(0.035, 0.006, 'stone:#746e64')
  band(0.115, 0.005, 'asphalt:#696765')
  // Paint in the same asphalt batch as the one-way surface.
  if (median) band(0.105, 0.006, 'asphalt:#eae7da')
  return offset
}

function groundRail(k: Kit, sample: (t: number) => Point, last: boolean) {
  const at = (t: number) => {
    const p = sample(t)
    p[1] += terrainHeight(p[0], p[2])
    return p
  }
  let a = at(0)
  const b = at(1)
  terrainBreaks({ x: a[0], z: a[2] }, { x: b[0], z: b[2] }, (t) => {
    const q = at(t)
    parapet(k, a, q, false)
    a = q
  })
  parapet(k, a, b, last)
}

// The five approaching ways have no bridge tags. Keep their continuous
// asphalt, paint and kerbs atop one slab spanning the surveyed channel.
export function lammasDeck(k: Kit, f: Feature) {
  const [a, b, c, d] = f.points.map<Point>(([x, z]) => [x, -0.04, z])
  const [l, r, s, t] = f.points.map<Point>(([x, z]) => [x, -0.34, z])
  quad(k, a, b, c, d, 'asphalt:#a8a49d')
  quad(k, l, t, s, r, 'stone:#8b8274')
  quad(k, b, a, l, r, stone)
  quad(k, d, c, s, t, stone)
  absolute(k, () => {
    groundRail(k, (v) => move(a, b, v, 0.04), true)
    groundRail(k, (v) => move(c, d, v, 0.04), true)
  })
}

// Ease the 21 mm change from timber to the ordinary paving over the
// first metre of the alley. The mapped link starts at the deck centre.
export function boardwalkApron(k: Kit, section: ReturnType<typeof roadSection>, y: number, finish: string) {
  const { point, d, half } = section
  const t = 1 / d
  const p = point(t, -half, y),
    q = point(t, half, y)
  const [a, b, c] = boardwalkOpening()
  k.tri(a, b, p, finish)
  k.tri(b, q, p, finish)
  k.tri(b, c, q, finish)
  const toe = ([x, , z]: Point): Point => [x, -0.105, z]
  k.groundWall(toe(a), a, p, toe(p), 'flags:#8b8274')
  k.groundWall(c, toe(c), toe(q), q, 'flags:#8b8274')
  return t
}

// The only ground ribbon here is the north-south path under the link.
// Glazing, frame divisions and cladding are estimates.
function linkGallery(k: Kit) {
  const {
    centre: [x, z],
    yaw,
    width: w,
    low,
    high,
  } = classicsLink
  const h = high - low
  absolute(k, () =>
    k.at(x, low, z, yaw, () => {
      k.box(0, h / 2, 0, w, h - 0.324, 2.04, 'metal:#595551')
      k.box(0, 0.148, 0, w, 0.296, 2.26, 'stone:#adac9f')
      k.box(0, h - 0.118, 0, w, 0.236, 2.26, 'metal:#bbbdb7')
      for (const side of [0, Math.PI])
        k.at(0, 0, 0, side, () => {
          k.box(0, 0.635, 1.03, w, 0.678, 0.08, 'metal:#655047')
          k.box(0, 1.84, 1.029, w, 1.715, 0.05, 'glass:#455462')
          for (let i = 0; i < 6; i++)
            k.box(((i - 2.5) * w) / 6, h / 2, 1.087, 0.062, h - 0.43, 0.102, '#473d36')
          for (const y of [0.978, 2.313]) k.box(0, y, 1.075, w, 0.067, 0.07, '#483d38')
        })
    })
  )
}

export function bridgeRibbon(
  k: Kit,
  f: Feature,
  index: number,
  section: ReturnType<typeof roadSection>,
  finish: string,
  dashed: boolean
) {
  if (f.id === classicsLink.id) {
    linkGallery(k)
    return true
  }
  const deck = regionalDeck(f, index)
  const last = index === f.points.length - 2
  if (!deck) {
    const level = riversideWalk(f) ? boardwalkLevel : 0.031
    // Small culverts and dry crossings still use the ordinary road surface.
    // Fit *both* ends of every rail to it, including intermediate grade breaks.
    absolute(k, () => {
      for (const side of [-1, 1]) {
        const limits = groundRailLimits(f, index, side, section.d)
        if (!limits) continue
        const [a, b] = limits
        // The next span supplies the shared river-side post.
        const cap = last && (side > 0 || f.id !== 'w1421108253')
        groundRail(k, (t) => section.point(a + (b - a) * t, side * (section.half + 0.1), level), cap)
      }
    })
    // Where the ordinary path crosses open water its painted top needs
    // a finite edge. Carry it to each rail centre and turn down an
    // estimated 18 cm slab, draped on the same terrain as the rails.
    if (dashed || (f.tags.highway !== 'footway' && f.tags.highway !== 'steps')) return false
    const { point, half } = section
    const [x, , z] = point(0.5, 0, 0)
    if (!inCam(x, z) && !inCam(...f.points[index]) && !inCam(...f.points[index + 1])) return false
    const edge = half + 0.1
    const a = point(0, -edge, level),
      b = point(0, edge, level)
    const c = point(1, edge, level),
      d = point(1, -edge, level)
    const lower = ([x, y, z]: Point): Point => [x, y - 0.18, z]
    const l = lower(a),
      r = lower(b),
      s = lower(c),
      t = lower(d)
    const fascia = finish.split(':')[0] + ':#8b8274'
    if (f.tags.surface === 'wood') {
      // Quayside to Jesus Green. Stretch the joint-free width of one
      // column of the shared paving scan into a weathered grain. Its
      // three rows per 1.74 m repeat give three estimated 15 cm boards.
      // Project along the way to keep the joints straight across mitres.
      const [x, z] = f.points[index]
      const [u, v] = f.points[index + 1]
      const uv = ([p, , q]: Point, across: number): [number, number] => [
        across,
        (((p - x) * (u - x) + (q - z) * (v - z)) * 1.74) / (section.d * 0.45),
      ]
      const grain = 'pavement:#c6a88b'
      k.tri(a, b, c, grain, [uv(a, 0.19), uv(b, 0.54), uv(c, 0.54)])
      k.tri(a, c, d, grain, [uv(a, 0.19), uv(c, 0.54), uv(d, 0.19)])
    } else quad(k, a, b, c, d, finish)
    quad(k, l, t, s, r, fascia)
    quad(k, a, d, t, l, fascia)
    quad(k, c, b, r, s, fascia)
    if (!index) quad(k, b, a, l, r, fascia)
    if (last) quad(k, d, c, s, t, fascia)
    return true
  }
  const gallery = f.id === 'w172186487'
  // Both Elizabeth Way carriageways are built north to south. Their
  // adjacent edges form one median between the opposing directions.
  const median = f.id === 'w23207128' ? 2 : f.id === 'w397798560' ? 1 : 0
  const road = dashed || median !== 0
  const surface = road && !deck[0]?.centre ? (median === 1 ? 'asphalt:#8d8b87' : 'asphalt:#93918d') : finish
  if (gallery && index === 1)
    rigid(k, sighsLevel - 0.031, () => sighs(k, f.points[index], f.points[index + 1], section.half))
  absolute(k, () => {
    for (const strip of deck) {
      const { a, b, c, d, rails, walks, start, end, under, cover, tie = 0, centre } = strip
      if (cover && !gallery) canopy(k, a, b, c, d, cover)
      if (f.tags.highway === 'steps') steps(k, a, b, c, d)
      else quad(k, a, b, c, d, surface)
      const lower = ([x, , z]: Point, y: number): Point => [x, y, z]
      const l = lower(a, under[0]),
        r = lower(b, under[1]),
        s = lower(c, under[2]),
        t = lower(d, under[3])
      quad(k, l, t, s, r, 'stone:#8b8274')
      if (rails & 1) quad(k, a, d, t, l, stone)
      if (rails & 2) quad(k, c, b, r, s, stone)
      if (rails & 4) quad(k, b, a, l, r, stone)
      // Seal the exposed lip at each dry approach without adding a
      // handrail or obstructing the path of the walking controller.
      if (tie & 1) quad(k, b, a, l, r, surface)
      if (tie & 2) quad(k, d, c, s, t, surface)
      if ((!gallery || !cover) && rails) {
        // Flights run down from the deck. At Hills Road the upper
        // return shares this way and occupies the next source segment.
        const cap =
          strip === deck.at(-1) && (f.tags.highway === 'steps' ? index === 0 : !regionalDeck(f, index + 1))
        if (rails & 1) parapet(k, a, d, cap)
        if (rails & 2) parapet(k, b, c, cap)
        if (rails & 4) parapet(k, b, a, false)
      }
      // A residential carriageway between separately mapped paths can
      // have kerbs and channels without a dashed centre line.
      if (road || centre) {
        const left = verge(k, a, b, c, d, walks & 1 ? footWidth(f) : 0, median === 1)
        const right = verge(k, c, d, a, b, walks & 2 ? footWidth(f) : 0, median === 2)
        if (!road) continue
        // Centre a stripe in the remaining carriageway. Elizabeth Way
        // has a lane divider on each side of the median.
        const first = Math.hypot(b[0] - a[0], b[2] - a[2])
        const last = Math.hypot(c[0] - d[0], c[2] - d[2])
        const mark = (dist: number, offset: number) => {
          const v = (dist - start) / (end - start)
          if (centre) offset += centre[0] + (centre[1] - centre[0]) * v
          const u = 0.5 + ((left - right) / 2 + offset) / (first + (last - first) * v)
          return v <= u ? move(a, move(b, c, v / u), u, 0.006) : move(a, move(d, c, u / v), v, 0.006)
        }
        for (let x = Math.floor((start - 1.86) / 6) * 6 + 1.86; x < end; x += 6) {
          if (x + 1.985 <= start) continue
          const p = Math.max(x, start),
            q = Math.min(x + 1.985, end)
          quad(
            k,
            mark(p, -0.055),
            mark(p, 0.055),
            mark(q, 0.055),
            mark(q, -0.055),
            median ? 'asphalt:#eae7da' : 'marking:#d9d7c7'
          )
        }
      }
    }
  })
  return true
}
