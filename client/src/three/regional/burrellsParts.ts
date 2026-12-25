import type { Feature, Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import { terrainHeight } from '@camwalk/shared'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { sheet } from './placeParts'
import { level, quad } from './wychfieldParts'

// Parts of the buildings of 1995 at Burrell's Field, Trinity College, by MacCormac Jamieson
// Prichard. Each stands on a square of sandy brick. A bay of dark metal and glass comes out of
// the middle of each side, and a stair tower with a glazed top stands through the roof.
//   Garden side and link, March 2000: https://www.cambridge2000.com/cambridge2000/html/0003/P3040218.html
//   Bridge and towers T and U, December 2000: https://www.cambridge2000.com/cambridge2000/html/0012/PC282995.html
//   P and R from the crossing, 10 November 2011: https://www.geograph.org.uk/photo/3024665
//   O and L from the crossing, October 2018:
//   https://commons.wikimedia.org/wiki/File:Cmglee_Cambridge_Trinity_College_Burrells_Field_axis.jpg
// Plans follow the map. Heights and the stair towers follow the 1 m lidar of December 2019.
// Estimated: every side that no photograph shows, and the small windows of the stairs.
export const brick = 'stock:#f6e8d3',
  stone = 'portland:#e3dac7',
  dark = 'metal:#3b4249',
  lead = 'metal:#5d656b',
  glass = 'glass:#4a5a66'

/** Lowest ground around a building, relative to its floor. */
export function foot(k: Kit, site: Feature) {
  if (k.scope === 'building') return -0.15
  return Math.min(...site.points.map(([x, z]) => terrainHeight(x, z))) - foundationLevel(site) - 0.25
}
/** Ground at a map point, relative to the floor of a building. */
export const groundAt = (k: Kit, site: Feature, [x, z]: Vec2) =>
  k.scope === 'building' ? 0 : terrainHeight(x, z) - foundationLevel(site)

/** Paint in the frame of the wall from a to b. X starts at a, and Z points outdoors. */
export const along = (k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) =>
  k.at(a[0], 0, a[1], yawOf(a, b), () => paint(length(a, b)))

type Side = 'bay' | 'stair' | 'plain'
export type Pavilion = {
  at: Vec2
  /** Direction of side 0. The others follow anticlockwise as seen from above. */
  yaw: number
  sides: [Side, Side, Side, Side]
  /** Half the width of the brick square, and of the bays. */
  half?: number
  bay?: number
  /** Side whose bay starts one storey higher, over brick. */
  raised?: number
  /** Height of the lowest bay, then the storeys above it. */
  base: number
  floors: number
  /** Top of the stair tower. */
  tower?: number
  /** How far the stair stands out of its side, and whether its door is in that end. */
  out?: number
  door?: boolean
}
const storey = 2.72

/** Offset a closed line outwards. It runs left to right as seen from outside, in X and Z. */
function grow(ring: Vec2[], d: number): Vec2[] {
  const normal = (a: Vec2, b: Vec2): Vec2 => [-(b[1] - a[1]) / length(a, b), (b[0] - a[0]) / length(a, b)]
  return ring.map((p, i) => {
    const m = normal(ring[(i || ring.length) - 1], p),
      n = normal(p, ring[(i + 1) % ring.length]),
      s = d / (1 + m[0] * n[0] + m[1] * n[1])
    return [p[0] + (m[0] + n[0]) * s, p[1] + (m[1] + n[1]) * s]
  })
}

/** Thin dark roof with deep eaves over a star-shaped outline around the origin. */
function plate(k: Kit, ring: Vec2[], y: number, over: number, rise: number) {
  const edge = grow(ring, over),
    top = y + 0.17
  ring.forEach((_, i) => {
    const j = (i + 1) % ring.length
    const [a, b, p, q] = [edge[i], edge[j], ring[i], ring[j]]
    sheet(
      k,
      [
        [a[0], y, a[1]],
        [b[0], y, b[1]],
        [b[0], top, b[1]],
        [a[0], top, a[1]],
      ],
      dark
    )
    sheet(
      k,
      [
        [b[0], y, b[1]],
        [a[0], y, a[1]],
        [p[0], y, p[1]],
        [q[0], y, q[1]],
      ],
      dark
    )
    sheet(
      k,
      [
        [a[0], top, a[1]],
        [b[0], top, b[1]],
        [0, top + rise, 0],
      ],
      lead
    )
  })
}

/** Brick beside a bay. Stone caps its top, with a slot window below the eaves. */
function shaft(k: Kit, l: number, r: number, low: number, top: number, outer: 1 | -1) {
  quad(k, l, r, low, top, 0, brick)
  const w = r - l,
    x = (l + r) / 2,
    end = outer > 0 ? r : l
  k.box(x + outer * 0.02, top - 0.32, 0.01, w + 0.04, 0.64, 0.06, stone)
  k.box(end - outer * 0.18, top - 0.85, 0.01, 0.44, 0.44, 0.06, stone)
  if (w > 2) k.box(x - outer * 0.1, top - 0.44, 0.035, w * 0.54, 0.3, 0.04, glass)
}

/** One glazed face of a bay. The louvred strip lies beside the brick. */
function bayFace(k: Kit, w: number, base: number, floors: number, near: 1 | -1) {
  const top = base + floors * storey,
    tall = storey - 0.62
  quad(k, -w / 2, w / 2, base, top, 0, dark)
  const inner = -near * (w / 2 - 0.05),
    split = near * (w / 2 - 0.55)
  const [l, r] = inner < split ? [inner, split] : [split, inner]
  for (let i = 0; i < floors; i++) {
    const y = base + i * storey
    k.box(0, y + 0.02, 0.1, w + 0.3, 0.09, 0.4, dark)
    quad(k, l, r, y + 0.34, y + 0.34 + tall, 0.012, glass)
    for (const x of [l, l + (r - l) * (near > 0 ? 0.42 : 0.58), r])
      k.box(x, y + 0.34 + tall / 2, 0.03, 0.07, tall, 0.06, dark)
    const s = near * (w / 2 - 0.27)
    for (let j = 0; j < 4; j++) {
      const v = y + 0.4 + j * 0.52
      quad(k, s - 0.17, s + 0.17, v, v + 0.4, 0.012, glass)
    }
  }
}

/** Window under a stone lintel between stone posts, as at the top of each stair. */
function lookout(k: Kit, w: number, y: number, h: number) {
  k.box(0, y + h - 0.16, 0.02, w + 0.08, 0.36, 0.08, stone)
  for (const s of [-1, 1]) k.box(s * (w / 2 - 0.17), y + h / 2, 0.02, 0.42, h, 0.08, stone)
  quad(k, -w / 2 + 0.36, w / 2 - 0.36, y + 0.12, y + h - 0.32, 0.03, glass)
  for (const x of [-w / 2 + 0.4, 0, w / 2 - 0.4]) k.box(x, y + h / 2 - 0.1, 0.045, 0.07, h - 0.44, 0.05, dark)
}

/** Dark double door below a thin canopy. The sill is at y. */
export function stairDoor(k: Kit, x: number, y: number, w = 1.5) {
  k.box(x, y + 1.12, 0.02, w + 0.2, 2.3, 0.08, dark)
  for (const s of [-1, 1])
    quad(k, x + (s * w) / 4 - w / 4 + 0.09, x + (s * w) / 4 + w / 4 - 0.09, y + 0.3, y + 2.1, 0.07, glass)
  k.box(x, y + 2.42, 0.5, w + 0.9, 0.1, 1.1, dark)
  k.box(x, y - 0.06, 0.35, w + 0.4, 0.16, 0.8, stone)
}

export function pavilion(k: Kit, site: Feature, plan: Pavilion) {
  const { at, yaw, sides, half = 4.65, bay = 1.55, base, floors, tower, out = 0, door, raised } = plan
  const low = foot(k, site),
    top = base + floors * storey
  const ring = sides.flatMap((side, i): Vec2[] => {
    const turn = ([u, v]: Vec2): Vec2 => {
      const [c, s] = [
        [1, 0],
        [0, 1],
        [-1, 0],
        [0, -1],
      ][i]
      return [u * c + v * s, v * c - u * s]
    }
    const line: Vec2[] =
      side === 'bay'
        ? [
            [-bay, half],
            [0, half + bay],
            [bay, half],
            [half, half],
          ]
        : [[half, half]]
    return line.map(turn)
  })
  k.at(at[0], 0, at[1], yaw, () => {
    plate(k, ring, top, 0.55, 0.45)
    sides.forEach((side, i) =>
      k.at(0, 0, 0, (i * Math.PI) / 2, () => {
        k.at(0, 0, half, 0, () => {
          if (side === 'plain') {
            quad(k, -half, half, low, top, 0, brick)
            k.box(0, top - 0.32, 0.01, half * 2 + 0.06, 0.64, 0.06, stone)
            for (let f = 0; f < floors; f++)
              for (const x of [-2.6, 0, 2.6]) k.box(x, base + f * storey + 1.35, 0.02, 0.7, 0.9, 0.05, glass)
            return
          }
          shaft(k, -half, -bay, low, top, -1)
          shaft(k, bay, half, low, top, 1)
          if (side === 'stair') return
          // The bays hang over a stone panel with a low window.
          const up = i === raised ? 1 : 0,
            foot = base + up * storey
          quad(k, -bay, bay, low, foot, 0, up ? brick : stone)
          if (up)
            for (const x of [-0.62, 0.62]) {
              k.box(x, base + 1.1, 0.02, 1.1, 2.1, 0.08, stone)
              k.box(x, base + 1.1, 0.05, 0.62, 1.8, 0.06, glass)
            }
          else {
            k.box(0, 0.16, 0.03, bay * 2, 0.5, 0.08, brick)
            k.box(0, 0.68, 0.02, bay * 2 - 0.5, 0.42, 0.06, glass)
          }
          k.box(0, foot - 0.22, 0.42, bay * 1.15, 0.44, 0.84, dark)
          k.tri([-bay, foot, 0], [bay, foot, 0], [0, foot, bay], dark)
          for (const s of [-1, 1] as const)
            k.at((s * bay) / 2, 0, bay / 2, (s * Math.PI) / 4, () =>
              bayFace(k, bay * Math.SQRT2, foot, floors - up, s)
            )
          k.box(0, (foot + top) / 2, bay - 0.05, 0.14, top - foot, 0.14, dark)
        })
        if (side !== 'stair' || !tower) return
        const w = bay * 2,
          from = -2.1,
          to = half + out + 0.3,
          mid = (from + to) / 2,
          foothold = top + 0.1
        // Outside the square the shaft stands on the ground.
        k.at(0, 0, to, 0, () => {
          quad(k, -w / 2, w / 2, low, tower, 0, brick)
          for (let f = door ? 1 : 0; f < floors; f++)
            for (const x of [-0.65, 0.65]) k.box(x, base + f * storey + 0.9, 0.02, 0.48, 0.55, 0.05, glass)
          k.box(0, tower - 0.2, 0.02, w + 0.08, 0.4, 0.08, stone)
          const turn = yaw + (i * Math.PI) / 2
          if (door)
            stairDoor(
              k,
              0,
              groundAt(k, site, [at[0] + (to + 0.5) * Math.sin(turn), at[1] + (to + 0.5) * Math.cos(turn)]) +
                0.1
            )
        })
        for (const s of [-1, 1])
          k.at((s * w) / 2, 0, 0, (s * Math.PI) / 2, () => {
            // X runs towards the back on the right hand side and towards the front on the left.
            const x = (v: number) => -s * v
            const span = (a: number, b: number, y: number, Y: number, z: number, finish: string) =>
              quad(k, Math.min(x(a), x(b)), Math.max(x(a), x(b)), y, Y, z, finish)
            span(half, to, low, tower, 0, brick)
            span(from, half, foothold, tower, 0, brick)
            k.box(x(mid), tower - 0.2, 0.02, to - from, 0.4, 0.08, stone)
            k.at(x(from + 1.3), 0, 0, 0, () => lookout(k, 2.6, foothold, tower - foothold))
          })
        k.at(0, 0, from, Math.PI, () => lookout(k, w, foothold, tower - foothold))
        k.at(0, 0, mid, 0, () => {
          const u = w / 2,
            v = (to - from) / 2
          plate(
            k,
            [
              [-u, v],
              [u, v],
              [u, -v],
              [-u, -v],
            ],
            tower,
            0.5,
            0.4
          )
        })
        k.cyl(0, tower + 0.75, mid, 0.03, 0.05, 0.6, dark, 6)
      })
    )
  })
}

/** Low part on any outline, given left to right as seen from outside. A coping hides its flat roof. */
export function lowBlock(k: Kit, site: Feature, outline: Vec2[], high: number, open: number[] = []) {
  const low = foot(k, site)
  outline.forEach((a, i) => {
    if (open.includes(i)) return
    along(k, a, outline[(i + 1) % outline.length], (w) => {
      quad(k, 0, w, low, high, 0, brick)
      k.box(w / 2, high + 0.02, -0.08, w + 0.1, 0.14, 0.36, stone)
    })
  })
  level(k, outline, high - 0.02, lead)
}

/** Wide windows between pairs of stone posts, over a brick apron and below a stone beam. X starts at zero. */
export function postedWindows(k: Kit, l: number, r: number, bays: number, low: number, high: number) {
  const w = (r - l) / bays,
    mid = (low + high) / 2
  k.box((l + r) / 2, low - 0.04, 0.05, r - l + 0.1, 0.12, 0.2, stone)
  k.box((l + r) / 2, high + 0.13, 0.03, r - l + 0.1, 0.3, 0.14, stone)
  quad(k, l, r, low, high, 0.012, glass)
  for (let i = 0; i <= bays; i++)
    for (const s of i % bays ? [-0.24, 0.24] : [i ? -0.12 : 0.12])
      k.box(l + i * w + s, mid, 0.05, 0.24, high - low, 0.14, stone)
  for (let i = 0; i < bays; i++) k.box(l + (i + 0.5) * w, mid, 0.03, 0.08, high - low, 0.05, dark)
}

/** Lead roof over a map outline, with its fascia and a soffit. */
export function leadRoof(k: Kit, outline: Vec2[], y: number, finish = lead) {
  level(k, outline, y + 0.16, finish)
  level(k, outline, y, dark, true)
  outline.forEach((a, i) =>
    along(k, a, outline[(i + 1) % outline.length], (w) => quad(k, 0, w, y, y + 0.16, 0, dark))
  )
}

/** A point given in metres along the line from a to b, and then behind it. */
export function behind(a: Vec2, b: Vec2, s: number, t: number): Vec2 {
  const d = length(a, b),
    [x, z] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
  return [a[0] + x * s + z * t, a[1] + z * s - x * t]
}
