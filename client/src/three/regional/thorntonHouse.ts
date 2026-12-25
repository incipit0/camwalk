import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import { garageDoor, glazed, houseDoor, pitched, sheet, type P3 } from './placeParts'

// One interwar house or half of a pair. U runs outwards from the shared wall
// and V back from the front wall, so that both halves of a pair mirror each
// other. Sizes are metres above one floor level for the whole pair.
type Light = [u: number, width: number, lights: number]
type End = 'hip' | 'gable' | 'party'
export type Spot = { at: Vec2; yaw: number }
export type Range = {
  u: Vec2
  v: Vec2
  /** Wall height, then the top of any slope. */
  h: number
  top?: number
  /** Direction in which a sloping roof falls. Ranges without one are flat. */
  falls?: 'back' | 'out'
  /** A two-storey wing under its own hip, with its ridge along this axis. */
  hip?: 'u' | 'v'
  front?: 'garage' | 'window'
  finish?: string
}
export type House = {
  /** Right or left of the shared wall, as seen from the road. */
  side: 1 | -1
  /** Inner and outer ends. A half starts at zero. */
  u: Vec2
  ends?: [End, End]
  /** Ground floor and upper floor. */
  walls: [string, string]
  bay?: number
  porch: 'arch' | 'recess' | 'hood' | 'canopy' | 'room'
  door: number
  paint: string
  low?: Light[]
  high?: Light[]
  ranges?: Range[]
  /** Flat-topped rear dormer. */
  dormer?: Vec2
  /** Boarded side gate out to this distance. */
  gate?: number
  /** Stack along the ridge, or against the outer wall. */
  stack?: number | 'outside'
  aerial?: boolean
}
export type Pair = {
  spot: Spot
  eaves?: number
  ridge: number
  depth?: number
  brick: string
  tile: string
  /** Ridge and hip tiles. */
  crest: string
  bay: 'square' | 'canted' | 'bow'
  gable?: boolean
  panel: string
  trim?: string
  homes: Record<string, House>
}

export const brick = {
  red: 'brick:#c3a595',
  brown: 'brick:#b5a193',
  plum: 'brick:#ac978b',
  orange: 'brick:#cfae98',
}
/** Plain tiles, then their ridge and hip tiles. */
export const tiles = {
  clay: { tile: 'slate:#9d7763', crest: 'slate:#c08a70' },
  russet: { tile: 'slate:#a86f58', crest: 'slate:#c98567' },
  umber: { tile: 'slate:#8d6d5d', crest: 'slate:#b08672' },
}
const plinth = 'brick:#a88b7d',
  rubbed = 'brick:#d59b80',
  tileSill = 'brick:#b08a7a',
  pot = '#b0644a',
  pipe = 'metal:#d9d6cd'
const floor = 2.66,
  over = 0.35,
  foot = -0.7
const shapes: Record<Pair['bay'], Vec2[]> = {
  square: [
    [-1.4, 0],
    [-1.4, 0.55],
    [1.4, 0.55],
    [1.4, 0],
  ],
  canted: [
    [-1.5, 0],
    [-1, 0.55],
    [1, 0.55],
    [1.5, 0],
  ],
  bow: [
    [-1.4, 0],
    [-0.96, 0.36],
    [-0.35, 0.54],
    [0.35, 0.54],
    [0.96, 0.36],
    [1.4, 0],
  ],
}
const sites = new Map(region.buildings.map((f) => [f.id, f]))

export function paintHouse(k: Kit, site: Feature, pair: Pair) {
  const home = pair.homes[site.id]
  const { eaves: E = 5.3, ridge: R, depth: D = 8.2, brick: body, tile, crest, trim = '#eeebe2' } = pair
  const { side: m, u, ends = ['party', 'hip'], walls, door, ranges = [] } = home
  const [near, far] = u,
    half = D / 2,
    pitch = (R - E) / half,
    drop = E - pitch * over
  const ids = Object.keys(pair.homes)
  const level = ids.reduce((sum, id) => sum + foundationLevel(sites.get(id)!), 0) / ids.length
  const ground = (x: number, z: number) => (k.scope === 'building' ? 0 : k.ground(x, z) - level)

  const box = (a: number, b: number, y: number, Y: number, z: number, Z: number, finish: string) =>
    k.box((m * (a + b)) / 2, (y + Y) / 2, (z + Z) / 2, b - a, Y - y, Z - z, finish)
  // Mirror a face about the shared wall, keeping its first edge level.
  const face = (points: P3[], finish: string) => {
    if (m > 0) return sheet(k, points, finish)
    const [p, q, ...rest] = points.map(([a, y, z]): P3 => [-a, y, z])
    sheet(k, [q, p, ...rest.reverse()], finish)
  }
  const outside = (at: number, paint: (x: (v: number) => number) => void, out = 1) =>
    k.at(m * at, 0, 0, (m * out * Math.PI) / 2, () => paint((v) => m * out * v))
  const behind = (v: number, paint: (x: (a: number) => number) => void) =>
    k.at(0, 0, -v, Math.PI, () => paint((a) => -m * a))
  const light = (x: number, y: number, w: number, h: number, lights: number, rendered = false) =>
    glazed(k, x, y, w, h, {
      lights,
      transom: h > 0.9 ? 0.72 : 0,
      sill: rendered ? 'stone:#d9d3c6' : tileSill,
      lintel: rendered ? '' : rubbed,
    })
  const [lower, upper] = walls
  const pale = walls.map((w) => !w.startsWith('brick'))

  function shell() {
    const [p, q] = [door - 0.65, door + 0.65]
    const open = home.porch === 'arch' || home.porch === 'recess'
    if (open) {
      const g = ground(m * door, 0.3) + 0.1,
        spring = g + 1.62,
        crown = spring + 0.65
      box(near, far, foot, floor, -D, -1, lower)
      box(near, p, foot, floor, -1, 0, lower)
      box(q, far, foot, floor, -1, 0, lower)
      box(p, q, home.porch === 'arch' ? crown : g + 2.2, floor, -1, 0, lower)
      box(p, q, foot, g, -1, 0.06, plinth)
      k.at(0, 0, -1, 0, () => houseDoor(k, m * door, g, home.paint))
      if (home.porch === 'recess') box(p - 0.12, q + 0.12, g + 2.2, g + 2.42, 0, 0.03, pale[0] ? trim : rubbed)
      else {
        const at = (i: number): Vec2 => [
          door - 0.65 * Math.cos((Math.PI * i) / 8),
          spring + 0.65 * Math.sin((Math.PI * i) / 8),
        ]
        for (let i = 0; i < 8; i++) {
          const [a, y] = at(i),
            [b, Y] = at(i + 1)
          face(
            [
              [a, y, 0],
              [b, Y, 0],
              [b, crown, 0],
              [a, crown, 0],
            ],
            lower
          )
          face(
            [
              [b, Y, 0],
              [a, y, 0],
              [a, y, -1],
              [b, Y, -1],
            ],
            lower
          )
          const t = (Math.PI * (i + 0.5)) / 8
          k.box(
            m * (door - 0.77 * Math.cos(t)),
            spring + 0.77 * Math.sin(t),
            0.015,
            0.32,
            0.24,
            0.05,
            rubbed,
            0,
            0,
            m * (Math.PI / 2 - t)
          )
        }
        for (const s of [-0.77, 0.77]) box(door + s - 0.12, door + s + 0.12, foot, spring, -0.01, 0.04, rubbed)
      }
    } else box(near, far, foot, floor, -D, 0, lower)
    box(near, far, floor, E, -D, 0, upper)
    // A brick plinth and a string course turn the free corners.
    const free = ends[0] === 'party' ? 0 : 0.03
    for (const [y, Y, d, finish] of [
      [foot, 0.32, 0.025, plinth],
      ...(lower === upper ? [] : [[floor - 0.05, floor + 0.05, 0.045, pale[1] ? upper : body] as const]),
    ] as [number, number, number, string][]) {
      const gaps = y < 0 && open ? [near - free, p - 0.25, q + 0.25, far + d] : [near - free, far + d]
      for (let i = 0; i < gaps.length; i += 2) box(gaps[i], gaps[i + 1], y, Y, 0, d, finish)
      box(near - free, far + d, y, Y, -D - d, -D, finish)
      box(far, far + d, y, Y, -D, 0, finish)
      if (free) box(near - d, near, y, Y, -D, 0, finish)
    }
  }

  function roof() {
    const hip = Math.min(half, (far - near) / (ends[0] === 'party' ? 1 : 2) - 0.6)
    const [a, b] = ends.map((end, i) => {
      const s = i ? 1 : -1,
        wall = u[i]
      return end === 'hip'
        ? [wall + s * over, wall - s * hip]
        : [wall + (end === 'gable' ? s * 0.15 : 0), wall + (end === 'gable' ? s * 0.15 : 0)]
    })
    const [Z, B] = [over, -D - over]
    face(
      [
        [a[0], drop, Z],
        [b[0], drop, Z],
        [b[1], R, -half],
        [a[1], R, -half],
      ],
      tile
    )
    face(
      [
        [b[0], drop, B],
        [a[0], drop, B],
        [a[1], R, -half],
        [b[1], R, -half],
      ],
      tile
    )
    for (const z of [Z, B]) {
      const s = z > 0 ? 1 : -1,
        wall = z > 0 ? 0 : -D
      box(a[0], b[0], drop - 0.05, drop - 0.01, Math.min(z, wall), Math.max(z, wall), trim)
      box(a[0], b[0], drop - 0.12, drop + 0.05, z - 0.02, z + 0.02, trim)
      k.box((m * (a[0] + b[0])) / 2, drop + 0.02, z + s * 0.07, b[0] - a[0], 0.09, 0.1, pipe)
    }
    k.rod(m * a[1], R + 0.02, -half, m * b[1], R + 0.02, -half, 0.09, crest, 6)
    ends.forEach((end, i) => {
      const s = i ? 1 : -1,
        [edge, top] = i ? b : a,
        wall = u[i]
      if (end === 'party')
        // Closed, so that a half also stands alone.
        return face(
          [
            [wall, E, -D],
            [wall, E, 0],
            [wall, R, -half],
          ],
          body
        )
      if (end === 'hip') {
        const [first, last] = i ? [Z, B] : [B, Z]
        face(
          [
            [edge, drop, first],
            [edge, drop, last],
            [top, R, -half],
          ],
          tile
        )
        box(Math.min(edge, wall), Math.max(edge, wall), drop - 0.05, drop - 0.01, B, Z, trim)
        box(edge - 0.02, edge + 0.02, drop - 0.12, drop + 0.05, B, Z, trim)
        k.box(m * (edge + s * 0.07), drop + 0.02, -half, 0.1, 0.09, Z - B, pipe)
        for (const z of [Z, B]) k.rod(m * top, R, -half, m * edge, drop + 0.03, z, 0.075, crest, 6)
        return
      }
      const [first, last] = i ? [0, -D] : [-D, 0]
      face(
        [
          [wall, E, first],
          [wall, E, last],
          [wall, R, -half],
        ],
        i ? tile : upper
      )
      const run = Math.hypot(R - drop, half + over),
        lean = Math.atan2(R - drop, half + over)
      for (const t of [-1, 1])
        k.box(
          m * (wall + s * 0.15),
          (R + drop) / 2 - 0.09,
          -half + (t * (half + over)) / 2,
          0.04,
          0.2,
          run,
          trim,
          t * lean
        )
      outside(wall, (x) => light(x(half), E + 0.75, 0.8, 0.95, 1, true), s)
    })
    if (home.dormer) {
      const [p, q] = home.dormer,
        back = D - 0.55
      box(p, q, E, R - 0.12, -back, -half, tile)
      box(p - 0.12, q + 0.12, R - 0.12, R, -back - 0.15, -half, 'metal:#4d4c4a')
      box(p - 0.12, q + 0.12, R - 0.26, R - 0.12, -back - 0.12, -back, trim)
      behind(back, (x) => {
        const n = q - p > 4 ? 2 : 1
        for (let i = 0; i < n; i++)
          light(x(p + ((q - p) * (i + 0.5)) / n), E + 0.95, n > 1 ? 1.6 : 1.7, 1.25, 3, true)
      })
    }
  }

  function bay(c: number) {
    const outline = shapes[pair.bay]
    outline.slice(1).forEach(([x, z], i) => {
      const [X, Z] = outline[i],
        w = Math.hypot(x - X, z - Z),
        lights = Math.max(1, Math.round(w / 0.66))
      k.at(m * c + (x + X) / 2, 0, (z + Z) / 2, Math.atan2(Z - z, x - X), () => {
        k.box(0, (foot + floor) / 2, -0.1, w, floor - foot, 0.2, lower)
        k.box(0, (floor + drop) / 2, -0.1, w, drop - floor, 0.2, upper)
        k.box(0, 2.73, 0.015, w + 0.02, 1, 0.05, pair.panel)
        glazed(k, 0, 0.82, w - 0.02, 1.4, { lights, transom: 0.72, sill: 'stone:#d9d3c6' })
        glazed(k, 0, 3.28, w - 0.02, Math.min(1.45, drop - 3.36), {
          lights,
          transom: 0.72,
          sill: pair.panel.startsWith('slate') ? 'stone:#d9d3c6' : trim,
        })
      })
      if (!i) return
      // A post closes each corner between two frames.
      const [px, pz] = outline[i - 1],
        l = Math.hypot(X - px, Z - pz)
      const [a, b] = [(pz - Z) / l + (Z - z) / w, (X - px) / l + (x - X) / w],
        out = 0.06 / (a * a + b * b)
      k.at(m * c + X + a * out, 0, Z + b * out, Math.atan2(pz - Z, X - px), () => {
        for (const [y, h] of [
          [0.82, 1.4],
          [3.28, Math.min(1.45, drop - 3.36)],
        ])
          k.box(0, y + h / 2, 0, 0.1, h, 0.1, '#eceae3')
      })
    })
    const w = 1.68,
      Z = 0.55 + 0.3
    box(c - w, c + w, drop - 0.06, drop - 0.02, 0, Z, trim)
    if (pair.gable) {
      // The small gable runs back until it meets the main slope.
      const G = drop + w * 0.92,
        back = (E - G) / pitch
      face(
        [
          [c + w, drop, Z],
          [c + w, drop, over],
          [c, G, back],
          [c, G, Z],
        ],
        tile
      )
      face(
        [
          [c - w, drop, over],
          [c - w, drop, Z],
          [c, G, Z],
          [c, G, back],
        ],
        tile
      )
      face(
        [
          [c - w + 0.05, drop, 0.75],
          [c + w - 0.05, drop, 0.75],
          [c, G - 0.05, 0.75],
        ],
        '#efece3'
      )
      box(c - w, c + w, drop - 0.12, drop + 0.08, 0.73, 0.81, trim)
      for (let i = -3; i < 4; i++)
        box(c + i * 0.4 - 0.03, c + i * 0.4 + 0.03, drop, G - Math.abs(i) * 0.37 - 0.12, 0.74, 0.78, '#d8d4c8')
      const run = Math.hypot(w, G - drop),
        lean = Math.atan2(G - drop, w)
      for (const s of [-1, 1])
        k.box(m * c + (s * w) / 2, (G + drop) / 2 - 0.07, Z, run + 0.1, 0.2, 0.05, trim, 0, 0, -s * lean)
      k.rod(m * c, G + 0.02, back, m * c, G + 0.02, Z, 0.07, crest, 6)
      return
    }
    // A shallower slope carries the main roof over the bay.
    const flat = pitch * 0.62,
      back = (pitch * over - flat * Z) / (pitch - flat),
      top = E - pitch * back
    const inner = w - 0.75
    face(
      [
        [c - w, drop, Z],
        [c + w, drop, Z],
        [c + inner, top, back],
        [c - inner, top, back],
      ],
      tile
    )
    face(
      [
        [c + w, drop, Z],
        [c + w, drop, over],
        [c + inner, top, back],
      ],
      tile
    )
    face(
      [
        [c - w, drop, over],
        [c - w, drop, Z],
        [c - inner, top, back],
      ],
      tile
    )
    box(c - w, c + w, drop - 0.12, drop + 0.05, Z - 0.02, Z + 0.02, trim)
    box(c - w, c + w, drop - 0.03, drop + 0.07, Z + 0.02, Z + 0.12, pipe)
    for (const s of [-w, w]) box(c + s - 0.02, c + s + 0.02, drop - 0.12, drop + 0.05, over, Z, trim)
  }

  /** Lean-to tiles from the wall to a lower edge, closed at both ends. */
  function lean(a: number, b: number, top: number, low: number, z: number, wall = 0) {
    face(
      [
        [a, low, wall + z],
        [b, low, wall + z],
        [b, top, wall],
        [a, top, wall],
      ],
      tile
    )
    for (const [s, first, last] of [
      [b, z, 0],
      [a, 0, z],
    ])
      face(
        [
          [s, low, wall + first],
          [s, low, wall + last],
          [s, top, wall],
        ],
        trim
      )
    box(a, b, low - 0.12, low, wall, wall + z, trim)
    box(a, b, low - 0.05, low + 0.05, wall + z, wall + z + 0.09, pipe)
  }

  function porch() {
    if (home.porch === 'arch' || home.porch === 'recess') return
    const g = ground(m * door, 0.35) + 0.1
    if (home.porch === 'room') {
      // Enclosed porch with a low brick wall and glazing.
      const [a, b, z] = [door - 1.15, door + 1.15, 1.5]
      box(a, b, foot, g + 0.7, 0, z, lower)
      box(a + 0.03, b - 0.03, g + 0.7, 2.45, 0, z - 0.03, 'glass:#5b666c')
      for (const s of [a + 0.06, b - 0.06]) box(s - 0.06, s + 0.06, g + 0.7, 2.45, z - 0.12, z, trim)
      box(a, b, 2.33, 2.5, 0, z + 0.01, trim)
      k.at(0, 0, z, 0, () => houseDoor(k, m * (door + 0.25), g, home.paint))
      k.at(0, 0, z, 0, () => glazed(k, m * (door - 0.78), g + 0.72, 0.62, 1.5, { lights: 1, sill: '' }))
      lean(a - 0.12, b + 0.12, 3.1, 2.5, z + 0.18)
      return
    }
    houseDoor(k, m * door, g, home.paint)
    if (home.porch === 'canopy') {
      lean(door - 1, door + 1, 3, 2.55, 0.85)
      for (const s of [-0.85, 0.85]) {
        box(door + s - 0.04, door + s + 0.04, 1.85, 2.44, 0, 0.08, trim)
        k.rod(m * (door + s), 1.95, 0.05, m * (door + s), 2.44, 0.68, 0.035, trim, 6)
      }
      return
    }
    box(door - 0.8, door + 0.8, g + 2.38, g + 2.5, 0, 0.75, trim)
    box(door - 0.83, door + 0.83, g + 2.5, g + 2.54, 0, 0.78, 'metal:#6d7072')
    for (const s of [-0.68, 0.68]) box(door + s - 0.04, door + s + 0.04, g + 2.12, g + 2.38, 0, 0.42, trim)
  }

  function openings() {
    for (const [a, w, n] of home.low ?? []) light(m * a, 0.95, w, 1.27, n, pale[0])
    for (const [a, w, n] of home.high ?? []) light(m * a, 3.42, w, 1.27, n, pale[1])
    // A tall stair light and the side door face the drive.
    const sides = ends[0] === 'party' ? [far] : [near, far]
    for (const at of sides) {
      const cover = ranges.find(
        ({ u: [a, b], v }) => v[0] < D && (at === far ? a <= at && b > at + 1 : b >= at && a < at - 1)
      )
      const top = cover?.top ?? cover?.h ?? 0
      if (top > 3.4) continue
      outside(
        at,
        (x) => {
          const sill = Math.max(2.75, top + 0.35)
          light(x(3.3), sill, 0.75, 4.1 - Math.min(3.2, sill), 1, pale[1])
          light(x(6.6), 3.6, 0.9, 1, 2, pale[1])
          if (at !== far || cover || home.stack === 'outside') return
          const g = ground(m * (at + 0.4), -5) + 0.08
          houseDoor(k, x(5), g, trim)
          light(x(1.5), 1.35, 0.55, 0.75, 1, pale[0])
        },
        at === far ? 1 : -1
      )
    }
    const clear = (a: number, w: number, y: number) =>
      !ranges.some((r) => r.v[0] === D && r.u[0] < a + w / 2 && r.u[1] > a - w / 2 && (r.top ?? r.h) > y)
    const width = far - near
    behind(D, (x) => {
      const g = ground(m * (near + width * 0.3), -D - 0.4)
      const [a, b] = [near + width * 0.29, near + width * 0.74]
      if (clear(a, 1.9, 1)) glazed(k, x(a), g + 0.08, 1.8, 2.1, { lights: 2, sill: '' })
      if (clear(b, 1.4, 1)) light(x(b), 1.05, 1.3, 1.1, 2, pale[0])
      if (clear(a, 1.9, 3.6)) light(x(a), 3.42, 1.75, 1.25, 3, pale[1])
      if (clear(b, 1.4, 3.6)) light(x(b), 3.42, 1.25, 1.25, 2, pale[1])
    })
  }

  function range({ u: [a, b], v: [v, V], h, top = h, falls, hip, front, finish = body }: Range) {
    const w = b - a
    if (hip) {
      // Bury the inner end in the main house and its roof.
      const along = hip === 'u'
      const [p, q, r, s] = along ? [a - 2, b, v, V] : [a, b, v - 2, V]
      box(a, b, foot, h, -V, -v, finish)
      const [x, z] = [(m * (p + q)) / 2, -(r + s) / 2]
      const [long, wide] = along ? [q - p, s - r] : [s - r, q - p]
      k.at(x, 0, z, along ? 0 : Math.PI / 2, () =>
        pitched(k, {
          w: long / 2,
          d: wide / 2,
          eaves: h,
          ridge: top,
          finish: tile,
          wall: finish,
          hips: along && m < 0 ? [wide / 2, 0] : [0, wide / 2],
          over: 0.25,
          trim,
        })
      )
    } else {
      box(a, b, foot, h, -V, -v, finish)
      if (falls === 'back')
        k.at(0, 0, -v, Math.PI, () => {
          const d = V - v,
            [l, r] = m > 0 ? [-b, -a] : [a, b],
            // No overhang across the shared wall.
            [p, q] = m > 0 ? [l - 0.12, a ? r + 0.12 : r] : [a ? l - 0.12 : l, r + 0.12]
          sheet(
            k,
            [
              [p, h - 0.06, d + 0.2],
              [q, h - 0.06, d + 0.2],
              [q, top, 0],
              [p, top, 0],
            ],
            tile
          )
          for (const [s, first, last] of [
            [r, d, 0],
            [l, 0, d],
          ])
            sheet(
              k,
              [
                [s, h, first],
                [s, h, last],
                [s, top - 0.06, 0],
              ],
              finish
            )
          k.box((p + q) / 2, h - 0.14, d + 0.12, q - p, 0.14, 0.2, trim)
        })
      else if (falls === 'out') {
        face(
          [
            [b + 0.22, h - 0.1, 0.12 - v],
            [b + 0.22, h - 0.1, -V - 0.12],
            [a, top, -V - 0.12],
            [a, top, 0.12 - v],
          ],
          tile
        )
        face(
          [
            [a, h, -v],
            [b, h, -v],
            [a, top - 0.08, -v],
          ],
          finish
        )
        face(
          [
            [b, h, -V],
            [a, h, -V],
            [a, top - 0.08, -V],
          ],
          finish
        )
        box(b, b + 0.24, h - 0.24, h - 0.1, -V - 0.12, 0.12 - v, trim)
      } else {
        const reach = v === D ? 0 : 0.12,
          left = a ? a - 0.12 : 0
        box(left, b + 0.12, h, h + 0.17, -V - 0.12, reach - v, trim)
        box(left, b + 0.06, h + 0.17, h + 0.19, -V - 0.06, reach - v, 'metal:#5d5c59')
      }
    }
    const plaster = !finish.startsWith('brick')
    if (front)
      k.at(0, 0, -v, 0, () => {
        const x = (m * (a + b)) / 2
        if (front === 'garage') return garageDoor(k, x, ground(x, -v + 0.4), Math.min(2.3, w - 0.3), '#e6e3da')
        light(x, 0.95, Math.min(1.5, w - 1), 1.2, 2, plaster)
        if (h > 4) light(x, 3.42, Math.min(1.4, w - 1), 1.2, 2, plaster)
      })
    if (hip === 'u') outside(b, (x) => light(x((v + V) / 2), 3.42, 0.9, 1.1, 2, plaster))
    behind(V, (x) => {
      const g = ground((m * (a + b)) / 2, -V - 0.4)
      if (h > 4)
        for (const at of w > 5 ? [0.27, 0.73] : [0.5])
          light(x(a + w * at), 3.42, Math.min(1.5, w - 1), 1.2, 2, plaster)
      if (ranges.some((r) => r.v[0] === V && r.u[0] < b && r.u[1] > a)) return
      if (w > 5) {
        glazed(k, x(a + w * 0.3), g + 0.08, 2.4, 2.1, { lights: 3, sill: '' })
        light(x(a + w * 0.76), 1.05, 1.4, 1.1, 2, plaster)
      } else if (w > 2.6) glazed(k, x((a + b) / 2), g + 0.08, 1.8, 2.1, { lights: 2, sill: '' })
      else light(x((a + b) / 2), 1.1, 0.9, 1, 1, plaster)
    })
  }

  function chimney() {
    const { stack } = home
    if (stack === 'outside') {
      // Broad breast at the foot, one tall shaft above the eaves.
      box(far, far + 0.42, foot, 3.4, -5.8, -4.4, body)
      box(far - 0.2, far + 0.38, 3.4, R + 0.9, -5.55, -4.65, body)
      box(far - 0.26, far + 0.44, R + 0.7, R + 0.84, -5.61, -4.59, body)
      for (const z of [-5.35, -4.85]) k.cyl(m * (far + 0.1), R + 1.1, z, 0.1, 0.12, 0.42, pot, 8)
      return
    }
    // Each half carries its own side of the shared stack.
    const [a, b] = stack === undefined ? [0, 0.52] : [stack - 0.4, stack + 0.4]
    const top = R + 1.15
    box(a, b, R - 1, top, -half - 0.34, -half + 0.34, body)
    const edge = stack === undefined ? 0 : 0.05
    box(a - edge, b + 0.05, top - 0.2, top - 0.06, -half - 0.39, -half + 0.39, body)
    for (let i = 0; i < 2; i++) {
      const at = stack === undefined ? 0.14 + i * 0.25 : stack - 0.18 + i * 0.36
      k.cyl(m * at, top + 0.18, -half, 0.095, 0.115, 0.4, pot, 8)
    }
    if (!home.aerial) return
    const x = m * (b - 0.08),
      steel = 'metal:#a9acab'
    k.rod(x, top - 0.6, -half - 0.36, x, top + 1.5, -half - 0.36, 0.02, steel, 5)
    k.box(x, top + 1.42, -half - 0.36, 1.1, 0.025, 0.025, steel)
    for (let i = 0; i < 5; i++) k.box(x - 0.5 + i * 0.24, top + 1.42, -half - 0.36, 0.015, 0.015, 0.36, steel)
  }

  const { at, yaw } = pair.spot
  k.at(at[0], level - foundationLevel(site), at[1], yaw, () => {
    shell()
    roof()
    if (home.bay !== undefined) bay(home.bay)
    porch()
    openings()
    ranges.forEach(range)
    chimney()
    // Rainwater pipes on the free front corner and behind.
    for (const [a, z] of [
      [far - 0.14, 0.07],
      [far - 0.14, -D - 0.07],
    ])
      k.rod(m * a, ground(m * a, z), z, m * a, drop - 0.04, z, 0.04, pipe, 6)
    if (home.gate) {
      const g = ground(m * (far + 0.5), -1.2)
      box(far, home.gate, g + 0.05, g + 1.75, -1.25, -1.2, 'matte:#7d6a50')
      for (const y of [0.35, 1.4]) box(far, home.gate, g + y, g + y + 0.12, -1.2, -1.17, 'matte:#6c5b44')
      box(home.gate - 0.12, home.gate, foot, g + 1.9, -1.28, -1.16, 'matte:#6c5b44')
    }
  })
}
