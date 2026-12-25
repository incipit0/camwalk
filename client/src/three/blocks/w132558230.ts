import type { Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { chimneyPot, masonry, mix, opening, panel, type Opening, type Point } from './botolphMasonry'
import { sashWindow } from './sashWindow'
import type { BuildingDetail } from './types'
import { carParkGrounds } from '../regional/sidgwickPrecinct'

// 11 West Road, a buff brick villa beside the University Music School.
// The 2022 surface shows one long ridge with a gable at each end, two steep
// cross gables on the south side and two more to the north. Michael
// Behrend’s October 2014 view shows a south gable, the south-east corner,
// white bargeboards and narrow sashes. Allies and Morrison’s view of the
// English Faculty shows the slate roof and its chimney. The north and west
// fronts were not seen. The mapped outline runs about 5 m farther north
// than the surveyed roof, so the wings are longer here and the main slope
// carries down over the north-west corner.
// https://commons.wikimedia.org/wiki/File:Faculty_of_English%2C_Sidgwick_Site%2C_Cambridge_-_geograph.org.uk_-_4199802.jpg
// https://www.alliesandmorrison.com/projects/faculty-of-english
// Behrend’s view shows pale, even brick. The stock scan has dark headers, so
// only its relief is used.
const brick = 'paintedStock:#cab190',
  slate = 'slate:#8b8d90',
  white = '#efeade',
  stone = 'portland:#e2d9c8',
  iron = 'metal:#34373a',
  plinth = '#a99575',
  course = '#c0a884'
const eaves = 7.4,
  ridge = 11.7,
  ridgeAt = 5.5,
  pitch = (ridge - eaves) / ridgeAt
const verge = 0.32
const both = [-1, 1]
// Height of the main north slope, measured from the south wall.
const north = (v: number) => ridge - pitch * (v - ridgeAt)

type Gable = { at: number; half: number; apex: number; attic?: boolean }

/** Slate courses follow the eaves and climb with the slope. */
function slates(k: Kit, a: Point, b: Point, c: Point, d?: Point) {
  const ux = b[0] - a[0],
    uy = b[1] - a[1],
    uz = b[2] - a[2]
  const w = Math.hypot(ux, uy, uz)
  const uv = (p: Point): [number, number] => {
    const x = p[0] - a[0],
      y = p[1] - a[1],
      z = p[2] - a[2]
    const s = (x * ux + y * uy + z * uz) / w
    return [s, Math.sqrt(Math.max(0, x * x + y * y + z * z - s * s))]
  }
  k.tri(a, b, c, slate, [uv(a), uv(b), uv(c)])
  if (d) k.tri(a, c, d, slate, [uv(a), uv(c), uv(d)])
}

/** White boards under a projecting verge, with a collar and a finial. */
function bargeboards(k: Kit, { at, half, apex }: Gable, collar: boolean, foot = eaves) {
  const rise = apex - foot,
    angle = Math.atan2(rise, half),
    run = Math.hypot(half, rise)
  for (const s of both) {
    const x = at + (s * half) / 2 + s * 0.14 * Math.cos(angle),
      y = foot + rise / 2 - 0.14 * Math.sin(angle)
    k.box(x, y - 0.1, verge - 0.03, run + 0.3, 0.27, 0.05, white, 0, 0, -s * angle)
    k.box(x, y + 0.04, verge + 0.01, run + 0.32, 0.07, 0.05, white, 0, 0, -s * angle)
    // The underside of the boards returns to the brickwork.
    k.box(x, y - 0.02, verge / 2, run + 0.2, 0.04, verge, '#d9d3c4', 0, 0, -s * angle)
    k.box(at + s * (half + 0.18), foot - 0.24, verge - 0.03, 0.2, 0.3, 0.07, white)
  }
  k.cyl(at, apex + 0.18, verge, 0.03, 0.045, 0.85, white, 8)
  if (!collar) return
  const y = apex - 0.95
  k.box(at, y, verge - 0.03, (0.95 / rise) * half * 2, 0.13, 0.05, white)
  k.box(at, apex - 0.5, verge - 0.03, 0.13, 1.1, 0.06, white)
  k.cyl(at, apex - 1.16, verge - 0.03, 0.06, 0.02, 0.24, white, 8)
}

function sash(k: Kit, { x, w, sill, head, depth }: Opening) {
  sashWindow(k, x, (sill + head) / 2, -depth, w, head - sill, w > 1.2 ? 2 : 1, white)
  k.box(x, sill - 0.05, 0.03, w + 0.24, 0.1, 0.22, stone)
  k.box(x, head + 0.11, 0.004, w + 0.26, 0.22, 0.03, stone)
}

type Front = {
  windows: number[]
  gables?: Gable[]
  top?: number
  ground?: number[]
  door?: number
}

const model: BuildingDetail = {
  id: 'w132558230',
  name: '11 West Road',
  view: [-635.7, 203.9, -650.1, 180.5, 6],
  eaves,
  roofRise: ridge - eaves,
  mass(k, site) {
    const p = site.points
    const level = foundationLevel(site)
    // Work from the south-west corner, east along the front and north.
    const w = length(p[0], p[1])
    const ex = (p[1][0] - p[0][0]) / w,
      ez = (p[1][1] - p[0][1]) / w
    const plan = ([x, z]: Vec2): Vec2 => [
      (x - p[0][0]) * ex + (z - p[0][1]) * ez,
      (x - p[0][0]) * ez - (z - p[0][1]) * ex,
    ]
    const q = p.map(plan)
    const place = (u: number, v: number): Vec2 => [p[0][0] + u * ex + v * ez, p[0][1] + u * ez - v * ex]
    const eastAt = (v: number) => q[1][0] + ((q[2][0] - q[1][0]) * v) / q[2][1],
      westAt = (v: number) => (q[7][0] * v) / q[7][1]
    const front: Gable[] = [
      { at: 3.75, half: 3.1, apex: 11.3, attic: true },
      { at: 12.5, half: 2.75, apex: 11.1, attic: true },
    ]
    const wings = [
      { left: q[3][0], right: q[2][0], end: (q[2][1] + q[3][1]) / 2, apex: ridge },
      { left: q[5][0], right: q[4][0], end: (q[4][1] + q[5][1]) / 2, apex: 11 },
    ]

    k.at(p[0][0], 0, p[0][1], yawOf(p[0], p[1]), () => {
      const at = (u: number, v: number, y: number): Point => [u, y, -v]
      // Both ends follow the skew of the mapped side walls.
      const west = (v: number) => westAt(v) - verge,
        east = (v: number) => eastAt(v) + verge
      const W = west(0),
        E = east(0)
      // South slope, then the short overhangs between the two gables.
      slates(
        k,
        at(W, 0, eaves),
        at(E, 0, eaves),
        at(east(ridgeAt), ridgeAt, ridge),
        at(west(ridgeAt), ridgeAt, ridge)
      )
      const stops = [W, ...front.flatMap((g) => [g.at - g.half - 0.2, g.at + g.half + 0.2]), E]
      for (let i = 0; i < stops.length; i += 2) {
        const [l, r] = [stops[i], stops[i + 1]]
        if (r - l < 0.3) continue
        slates(
          k,
          at(l, -0.3, eaves - 0.3 * pitch),
          at(r, -0.3, eaves - 0.3 * pitch),
          at(r, 0, eaves),
          at(l, 0, eaves)
        )
        k.box((l + r) / 2, eaves - 0.27, 0.32, r - l, 0.11, 0.13, iron)
        k.box((l + r) / 2, eaves - 0.2, 0.14, r - l, 0.05, 0.3, white)
      }
      for (const { at: u, half, apex } of front) {
        const back = (apex - eaves) / pitch
        for (const s of both) {
          const drop = (0.2 * (apex - eaves)) / half
          const foot = at(u + s * (half + 0.2), -verge, eaves - drop),
            top = at(u, -verge, apex),
            join = at(u, back, apex),
            base = at(u + s * (half + 0.2), 0, eaves - drop),
            valley = at(u + s * half, 0, eaves)
          if (s > 0) {
            slates(k, foot, base, join, top)
            slates(k, valley, base, join)
          } else {
            slates(k, base, foot, top, join)
            slates(k, base, valley, join)
          }
        }
        k.rod(u, apex + 0.03, verge, u, apex + 0.03, -back, 0.07, 'slate:#8d6f62', 6)
      }
      // The north slope is hidden by the wings down to their valleys. West
      // of them it carries on over the single-storey corner.
      const valley = 2 * ridgeAt,
        low = q[6][1] + 0.25
      slates(
        k,
        at(east(valley), valley, eaves),
        at(west(valley), valley, eaves),
        at(west(ridgeAt), ridgeAt, ridge),
        at(east(ridgeAt), ridgeAt, ridge)
      )
      const inner = q[5][0]
      slates(
        k,
        at(inner, low, north(low)),
        at(west(low), low, north(low)),
        at(west(valley), valley, eaves),
        at(inner, valley, eaves)
      )
      k.box((inner + west(low)) / 2, north(low) - 0.05, -low - 0.05, inner - west(low), 0.11, 0.13, iron)
      k.rod(
        west(ridgeAt),
        ridge + 0.03,
        -ridgeAt,
        east(ridgeAt),
        ridge + 0.03,
        -ridgeAt,
        0.08,
        'slate:#8d6f62',
        6
      )
      for (const [i, { left, right, end, apex }] of wings.entries()) {
        const mid = (left + right) / 2,
          half = (right - left) / 2,
          back = ridgeAt + (ridge - apex) / pitch,
          tip = end + verge
        // The mapped east wall is not square to the ridge. The slates cross
        // the head of that wall and overhang it by the same width all along.
        const over = i ? 0 : 0.25,
          edge = (v: number) => (i ? right : eastAt(v)) + over,
          fall = (v: number) => (over * (apex - eaves)) / (edge(v) - over - mid),
          // Start clear of the main gable, which the overhang would pierce.
          start = i ? valley - 1 : valley + 0.2
        slates(
          k,
          at(edge(start), start, eaves - fall(start)),
          at(edge(tip), tip, eaves - fall(tip)),
          at(mid, tip, apex),
          at(mid, back, apex)
        )
        slates(k, at(left, tip, eaves), at(left, valley - 1, eaves), at(mid, back, apex), at(mid, tip, apex))
        k.rod(mid, apex + 0.03, -tip, mid, apex + 0.03, -back, 0.075, 'slate:#8d6f62', 6)
        if (i) continue
        // The gutter hangs from the slates between the boards of both gables.
        const foot = (v: number): [number, number, number] => [edge(v) + 0.045, eaves - fall(v) - 0.03, -v]
        k.rod(...foot(valley + 0.24), ...foot(tip - 0.03), 0.062, iron, 8)
      }
      // One lead valley serves the two northern wings.
      k.box(
        wings[0].left,
        eaves + 0.02,
        -(valley + wings[1].end) / 2,
        0.36,
        0.05,
        wings[1].end - valley,
        'metal:#74787b'
      )
      // A buff stack with a corbelled cap stands on the main ridge.
      k.at(8.6, 0, -ridgeAt, 0, () => {
        k.box(0, 12.1, 0, 1.55, 2.6, 0.92, brick)
        k.box(0, 13.12, 0, 1.67, 0.16, 1.04, brick)
        k.box(0, 13.42, 0, 1.83, 0.46, 1.2, brick)
        k.box(0, 13.7, 0, 1.7, 0.12, 1.08, stone)
        for (const s of both) chimneyPot(k, s * 0.4, 13.72, 0)
      })
    })

    const wall = (a: Vec2, b: Vec2, spec: Front) => {
      const width = length(a, b)
      const base = k.scope === 'building' ? -0.12 : wallProfile(a, b, level, -0.12).base
      const [x, z] = mix(a, b, 0.5)
      const top = spec.top ?? eaves
      k.at(x, 0, z, yawOf(a, b), () => {
        const holes: Opening[] = []
        for (const u of spec.windows) holes.push(opening(u, 0.98, 4.3, 6.6, 0.13))
        for (const u of spec.ground ?? []) holes.push(opening(u, 1.06, 0.95, 3.3, 0.13))
        const door = spec.door === undefined ? [] : [opening(spec.door, 1.3, 0, 2.95, 0.2)]
        masonry(k, width, base, top, brick, [...holes, ...door])
        for (const o of holes) sash(k, o)
        for (const o of door) entrance(k, o)
        // The plinth stops at each side of the door.
        const ends = [-width / 2, ...door.flatMap((o) => [o.x - o.w / 2, o.x + o.w / 2]), width / 2]
        for (let i = 0; i < ends.length; i += 2)
          ledge(k, (ends[i] + ends[i + 1]) / 2, base, 0.42, ends[i + 1] - ends[i], 0.045, plinth)
        if (top > 6) ledge(k, 0, 3.705, 3.855, width, 0.03, course)
        for (const g of spec.gables ?? []) {
          k.tri([g.at - g.half, eaves, 0], [g.at + g.half, eaves, 0], [g.at, g.apex, 0], brick)
          bargeboards(k, g, true)
          if (g.attic) {
            k.box(g.at, eaves + 1.25, -0.005, 0.86, 1.5, 0.04, stone)
            sashWindow(k, g.at, eaves + 1.25, 0.008, 0.7, 1.34, 1, white)
          }
        }
      })
    }

    // South. The low library link covers the ground floor at the east end.
    const s = (u: number) => u - w / 2
    wall(p[0], p[1], {
      windows: [2.55, 4.95, 8.3, 11.4, 13.6, 17, 19.7].map(s),
      ground: [2.55, 4.95, 8.3, 11.4, 13.6].map(s),
      gables: front.map((g) => ({ ...g, at: s(g.at) })),
    })

    // East. The main gable is followed by the long side of the north wing.
    const we = length(p[1], p[2])
    const e = (v: number) => v - we / 2
    wall(p[1], p[2], {
      windows: [1.5, 5.5, 9.3, 13.2, 16.9].map(e),
      ground: [1.5, 5.5, 9.3, 13.2, 16.9].map(e),
      gables: [{ at: e(ridgeAt), half: ridgeAt, apex: ridge, attic: true }],
    })
    // A white board closes the eaves between the wall and the gutter.
    k.at(...middle(p[1], p[2]), () => {
      const [l, r] = [e(2 * ridgeAt + 0.24), e(we)]
      k.box((l + r) / 2, eaves - 0.33, 0.12, r - l, 0.05, 0.24, white)
      k.box((l + r) / 2, eaves - 0.43, 0.012, r - l, 0.16, 0.035, white)
    })

    // North wings and their short returns, then the low corner.
    const gable = (i: number, attic = true): Gable[] => {
      const { left, right, apex } = wings[i]
      return [{ at: 0, half: (right - left) / 2, apex, attic }]
    }
    wall(p[2], p[3], { windows: [-1.25, 1.25], ground: [-1.25, 1.25], gables: gable(0) })
    wall(p[3], p[4], { windows: [] })
    wall(p[4], p[5], { windows: [-1.6, 1.6], ground: [-1.6], door: 1.5, gables: gable(1) })
    // The side of the second wing rises out of the slope beside it.
    const [side, end] = [q[5][0], q[5][1]]
    const foot = place(side, end),
      head = place(side, 2 * ridgeAt)
    k.at(...middle(foot, head), () => {
      const half = (end - 2 * ridgeAt) / 2
      k.tri([-half, north(end) - 0.1, 0], [half, eaves, 0], [-half, eaves, 0], brick)
    })
    wall(p[5], p[6], { windows: [] })
    const lowTop = north(q[6][1])
    wall(p[6], p[7], { windows: [], ground: [], top: lowTop })
    k.at(...middle(p[6], p[7]), () => {
      for (const u of [-2.6, 0.2, 2.6]) {
        const o = opening(u, 0.9, 1.0, 2.55, 0.02)
        k.box(u, 1.78, 0.0, 1.02, 1.67, 0.05, white)
        sashWindow(k, u, (o.sill + o.head) / 2, 0.01, o.w, o.head - o.sill, 2, white)
        k.box(u, 0.94, 0.05, 1.16, 0.1, 0.2, stone)
      }
    })

    // West. An uneven gable follows both slopes of the main roof. The tall
    // part of the wall stops where the roof meets the window heads.
    const ww = length(p[7], p[0])
    const tall = 11.4,
      split = place(westAt(tall), tall),
      lintel = 6.72
    const roofAt = (n: number) => (n < ridgeAt ? eaves + pitch * n : north(n))
    wall(split, p[0], {
      windows: [tall / 2 - 2.8, tall / 2 - 7.2],
      ground: [tall / 2 - 2.8, tall / 2 - 7.2],
      top: lintel,
    })
    wall(p[7], split, { windows: [], top: lowTop - 0.02 })
    k.at(...middle(p[7], p[0]), () => {
      const x = (n: number) => ww / 2 - n
      const face = (n: number, m: number, low: number) => {
        k.tri([x(n), low, 0], [x(m), low, 0], [x(m), roofAt(m), 0], brick)
        k.tri([x(n), low, 0], [x(m), roofAt(m), 0], [x(n), roofAt(n), 0], brick)
      }
      face(ridgeAt, 0, lintel)
      face(tall, ridgeAt, lintel)
      face(ww, tall, lowTop - 0.03)
      // White boards follow the two slopes, as on the other gables.
      for (const [n, m] of [
        [ww + 0.4, ridgeAt],
        [ridgeAt, -0.3],
      ]) {
        const [y, Y] = [roofAt(n), roofAt(m)]
        const angle = Math.atan2(Y - y, n - m),
          run = Math.hypot(n - m, Y - y)
        k.box((x(n) + x(m)) / 2, (y + Y) / 2 - 0.13, verge - 0.03, run, 0.27, 0.05, white, 0, 0, angle)
        k.box((x(n) + x(m)) / 2, (y + Y) / 2 - 0.05, verge / 2, run, 0.04, verge, '#d9d3c4', 0, 0, angle)
      }
    })
    if (k.scope !== 'building') carParkGrounds(k)
    return true
  },
}

/** A brick course standing `out` metres in front of the wall. */
function ledge(k: Kit, x: number, low: number, high: number, w: number, out: number, tint: string) {
  k.box(x, (low + high) / 2, out / 2 - 0.002, w, high - low, out, 'matte:' + tint)
  panel(k, x, (low + high) / 2, out + 0.001, w, high - low, 'paintedStock:' + tint)
}

function middle(a: Vec2, b: Vec2): [number, number, number, number] {
  const [x, z] = mix(a, b, 0.5)
  return [x, 0, z, yawOf(a, b)]
}

/** A plain four-panel door below a shallow light. Its position is an estimate. */
function entrance(k: Kit, { x, w, head, depth }: Opening) {
  k.box(x, head / 2, -depth - 0.02, w, head, 0.04, white)
  k.box(x, head - 0.28, -depth + 0.02, w - 0.16, 0.42, 0.04, 'glass:#3b454b')
  k.box(x, 1.16, -depth + 0.03, w - 0.18, 2.24, 0.05, 'enamel:#2f3b38')
  for (const s of both)
    for (const [y, h] of [
      [0.62, 0.82],
      [1.68, 0.96],
    ])
      k.box(x + s * 0.27, y, -depth + 0.06, 0.4, h, 0.025, 'enamel:#39463f')
  k.box(x + 0.44, 1.12, -depth + 0.08, 0.05, 0.05, 0.06, 'metal:#b89a5c')
  // One stone step meets the sill at the back of the reveal.
  k.box(x, -0.02, 0.24, w + 0.5, 0.28, 0.48, stone)
  k.box(x, -0.02, -depth / 2, w, 0.28, depth + 0.04, stone)
  k.box(x, head + 0.12, 0.004, w + 0.3, 0.24, 0.03, stone)
}
export default model
