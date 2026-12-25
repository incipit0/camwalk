import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import { on, type Grid } from './churchillCollegeGrids'
import { quad } from './churchillGlass'

export { on, type Grid }

// Shared parts of the buildings of Churchill College by Richard Sheppard, Robson
// and Partners, 1959 to 1968. Each building is a set of upright blocks in its own
// grid, where u runs along the ranges towards Storey's Way and v runs south.
// Heights are metres above the floor of the building.
export const brick = 'stock:#cfcac2',
  concrete = 'portland:#c4c0b8',
  shaded = 'portland:#969289',
  copper = 'matte:#8fb3a3',
  timber = 'matte:#8f6444',
  pane = 'glass:#3a4650',
  curtain = 'matte:#8b8a84',
  felt = 'matte:#7b7973',
  dark = 'matte:#2d2b29'

export const within = (k: Kit, { at: [x, z], yaw }: Grid, paint: () => void) => k.at(x, 0, z, yaw, paint)

type Side = 'n' | 'e' | 's' | 'w'
export type Block = {
  /** West, north, east and south limits. */
  at: [u: number, v: number, U: number, V: number]
  top: number
  /** Underside of a part that overhangs. */
  base?: number
  /** Part of a neighbour. It hides walls and is not drawn. */
  ghost?: boolean
  /** Elevation of its walls, by name. */
  look?: string
  roof?: string | false
}
export type Wall = {
  side: Side
  /** Fixed coordinate of the wall, then its limits along the other axis. */
  line: number
  from: number
  to: number
  w: number
  low: number
  top: number
  /** Whether it stands on the ground. */
  ground: boolean
  look: string
  /** Distance from the left end for a coordinate along the wall. */
  x: (along: number) => number
}

const flat = (s: Side) => s === 'n' || s === 's'
/** Every exposed stretch of wall. Those of blocks in one plane join up. */
function exposed(blocks: Block[]) {
  const found: Omit<Wall, 'w' | 'x'>[] = []
  for (const b of blocks) {
    if (b.ghost) continue
    const [u, v, U, V] = b.at
    for (const side of ['n', 'e', 's', 'w'] as const) {
      const line = { n: v, e: U, s: V, w: u }[side],
        [a, z] = flat(side) ? [u, U] : [v, V],
        out = line + (side === 'n' || side === 'w' ? -0.06 : 0.06)
      const beside = blocks.filter(({ at: [p, q, P, Q] }) =>
        flat(side)
          ? q < out && Q > out && P > a + 0.01 && p < z - 0.01
          : p < out && P > out && Q > a + 0.01 && q < z - 0.01
      )
      const span = ({ at }: Block): Vec2 => (flat(side) ? [at[0], at[2]] : [at[1], at[3]])
      const cuts = [a, z, ...beside.flatMap(span).filter((c) => c > a + 0.01 && c < z - 0.01)]
      cuts.sort((p, q) => p - q)
      for (let i = 1; i < cuts.length; i++) {
        const [from, to] = [cuts[i - 1], cuts[i]],
          mid = (from + to) / 2
        if (to - from < 0.02) continue
        let open: Vec2[] = [[b.base ?? 0, b.top]]
        for (const n of beside) {
          const [l, r] = span(n)
          if (mid < l || mid > r) continue
          const [low, high] = [n.base ?? 0, n.top]
          open = open.flatMap(([p, q]): Vec2[] =>
            [[p, Math.min(q, low)] as Vec2, [Math.max(p, high), q] as Vec2].filter(([y, Y]) => Y - y > 0.05)
          )
        }
        for (const [low, top] of open)
          found.push({ side, line, from, to, low, top, ground: low === 0, look: b.look ?? '' })
      }
    }
  }
  const joined: typeof found = []
  for (const f of found.sort((p, q) => p.from - q.from)) {
    const before = joined.find(
      (j) =>
        j.side === f.side &&
        j.look === f.look &&
        Math.abs(j.line - f.line) < 0.02 &&
        Math.abs(j.to - f.from) < 0.02 &&
        Math.abs(j.low - f.low) < 0.02 &&
        Math.abs(j.top - f.top) < 0.02
    )
    if (before) before.to = f.to
    else joined.push({ ...f })
  }
  return joined.map(
    (f): Wall => ({
      ...f,
      w: f.to - f.from,
      x: (along) => (f.side === 's' || f.side === 'w' ? along - f.from : f.to - along),
    })
  )
}

/**
 * Draw the walls and flat roofs of a set of blocks. The painter of a wall has X from
 * its left end as seen from outdoors, and Z pointing outdoors.
 */
export function shell(
  k: Kit,
  site: Feature,
  grid: Grid,
  blocks: Block[],
  paint: (wall: Wall, base: number) => void
) {
  const level = foundationLevel(site)
  within(k, grid, () => {
    for (const wall of exposed(blocks)) {
      const { side, line, from, to, low, ground } = wall
      const ends = (
        flat(side) ? [on(grid, from, line), on(grid, to, line)] : [on(grid, line, from), on(grid, line, to)]
      ) as [Vec2, Vec2]
      const base = ground ? (k.scope === 'building' ? -0.12 : wallProfile(...ends, level, -0.12).base) : low
      const frame = {
        s: [from, line, 0],
        n: [to, line, Math.PI],
        e: [line, to, Math.PI / 2],
        w: [line, from, -Math.PI / 2],
      }[side]
      k.at(frame[0], 0, frame[1], frame[2], () => paint(wall, base))
    }
    for (const { at, top, base, ghost, roof = felt } of blocks) {
      if (ghost) continue
      if (roof) lid(k, at, top - 0.12, roof)
      if (base) lid(k, at, base, shaded, true)
    }
  })
}

/** Level face over part of a grid. It looks down when `under` is set. */
export function lid(k: Kit, [u, v, U, V]: Block['at'], y: number, finish: string, under = false) {
  const ring: [number, number, number][] = [
    [u, y, V],
    [U, y, V],
    [U, y, v],
    [u, y, v],
  ]
  if (under) ring.reverse()
  k.tri(ring[0], ring[1], ring[2], finish)
  k.tri(ring[0], ring[2], ring[3], finish)
}

/** Timber lights between two heights: one sheet of glass, posts and two rails. */
export function lights(
  k: Kit,
  l: number,
  r: number,
  y: number,
  Y: number,
  { pitch = 1.25, z = 0, drawn = 0, glass = pane, frame = timber, deep = 0.1 } = {}
) {
  if (r - l < 0.2) return
  quad(k, l, r, y, Y, z, glass)
  const n = Math.max(1, Math.round((r - l) / pitch)),
    w = (r - l) / n
  // Drawn curtains or blinds behind some of the panes
  if (drawn)
    for (let i = 0; i < n; i++)
      if ((i * 7 + Math.round(l * 3) + drawn) % 5 < 2)
        quad(k, l + i * w, l + (i + 1) * w, y + (i % 2 ? 0.25 * (Y - y) : 0), Y, z + 0.008, curtain)
  for (let i = 0; i <= n; i++)
    k.box(
      Math.min(r - 0.04, Math.max(l + 0.04, l + i * w)),
      (y + Y) / 2,
      z + deep / 2,
      0.08,
      Y - y,
      deep,
      frame
    )
  for (const v of [y + 0.04, Y - 0.04]) k.box((l + r) / 2, v, z + deep / 2, r - l, 0.09, deep + 0.02, frame)
}

/** Board-marked concrete band, which stands a little proud. */
export const band = (k: Kit, w: number, y: number, Y: number, out = 0.1, finish = concrete) =>
  k.box(w / 2, (y + Y) / 2, out / 2 - 0.05, w + 2 * out, Y - y, out + 0.1, finish)

/** Two storeys of timber glazing between concrete bands, for the bays of the central buildings. */
export function bay(k: Kit, { w, low, top }: Wall, base: number, seed: number) {
  // What shows above a lower neighbour is the concrete head alone.
  if (low > 3.5) return band(k, w, low, top)
  band(k, w, top - 1.25, top)
  const first = Math.max(low, 2.8)
  lights(k, 0, w, first + 2.3, top - 1.25 - 0.02, { pitch: 1.6, z: 0.02 })
  lights(k, 0, w, first + 1.55, first + 2.3, { pitch: 1.6, z: 0.02, drawn: seed })
  quad(k, 0, w, first + 1, first + 1.55, 0.03, 'matte:#77736b')
  band(k, w, first, first + 1.05)
  if (low > 1) return
  // Ground floor of the parts that come down to the lawn
  band(k, w, base, 1)
  quad(k, 0, w, 1, 1.45, 0.03, 'matte:#4c4843')
  lights(k, 0, w, 1.45, first, { pitch: 1.6, z: 0.02, drawn: seed + 2 })
}

/** Plain brick with a concrete coping. */
export function blank(k: Kit, { w, top }: Wall, base: number, cope = 0.14) {
  quad(k, 0, w, base, top - cope, 0, brick)
  k.box(w / 2, top - cope / 2, -0.1, w + 0.06, cope, 0.28, concrete)
}

/** Upright concrete blades in front of a wall, in panels between broad posts. */
export function blades(k: Kit, wall: Wall, base: number) {
  const { w, top, low } = wall
  if (low > 1 || top < 4) return blank(k, wall, base)
  const foot = 0.55,
    head = top - 0.55,
    panels = Math.max(1, Math.round(w / 9))
  k.box(w / 2, (base + foot) / 2, 0.06, w, foot - base, 0.24, concrete)
  k.box(w / 2, (head + top) / 2, 0.12, w + 0.24, top - head, 0.4, concrete)
  quad(k, 0, w, foot, head, -0.02, shaded)
  for (let p = 0; p < panels; p++) {
    const l = (w * p) / panels,
      r = (w * (p + 1)) / panels,
      n = Math.round((r - l - 0.5) / 0.44),
      pitch = (r - l - 0.5) / n
    for (const x of p ? [l] : [l + 0.12]) k.box(x, (foot + top) / 2, 0.16, 0.3, top - foot, 0.4, concrete)
    for (let i = 0; i < n; i++) {
      // Each blade is a sharp ridge: two faces meeting in front.
      const a = l + 0.25 + i * pitch,
        m = a + pitch * 0.42,
        b = a + pitch * 0.84
      k.tri([a, foot, -0.02], [m, foot, 0.24], [m, head, 0.24], concrete)
      k.tri([a, foot, -0.02], [m, head, 0.24], [a, head, -0.02], concrete)
      k.tri([m, foot, 0.24], [b, foot, -0.02], [b, head, -0.02], concrete)
      k.tri([m, foot, 0.24], [b, head, -0.02], [m, head, 0.24], concrete)
    }
  }
  k.box(w - 0.12, (foot + top) / 2, 0.16, 0.3, top - foot, 0.4, concrete)
}

const storey = 2.82,
  plinth = 0.42
type Glass = [l: number, r: number]
/**
 * Brick panel of a study that stands out from the wall on a concrete lip. Its windows wrap
 * round the ends, below a strip of copper.
 */
function oriel(k: Kit, l: number, r: number, y: number, glass: Glass[], out: number, seed: number) {
  const sill = y + 0.98,
    head = y + 2.36,
    face = out + 0.02
  // Lip
  quad(k, l, r, y - 0.26, y + 0.03, face, concrete)
  for (const s of [-1, 1])
    k.at(s < 0 ? l : r, 0, 0, (s * Math.PI) / 2, () => {
      const [a, b] = s < 0 ? [0, out] : [-out, 0]
      quad(k, a, b, y - 0.26, y + 0.03, 0.02, concrete)
      quad(k, a, b, y + 0.03, sill, 0, brick)
      const open = glass.some(([p, q]) => Math.abs((s < 0 ? p : q) - (s < 0 ? l : r)) < 0.01)
      quad(k, a, b, sill, head, 0, open ? pane : brick)
      // Post on the corner
      if (open) quad(k, s < 0 ? b - 0.08 : a, s < 0 ? b : a + 0.08, sill, head, 0.012, timber)
    })
  // The lowest lip is too near the ground to be seen from below.
  if (y > 1) {
    k.tri([l, y - 0.26, 0], [r, y - 0.26, 0], [r, y - 0.26, face], shaded)
    k.tri([l, y - 0.26, 0], [r, y - 0.26, face], [l, y - 0.26, face], shaded)
  }
  quad(k, l, r, y + 0.03, sill, out, brick)
  let x = l
  for (const [p, q] of [...glass, [r, r] as Glass]) {
    quad(k, x, p, sill, head, out, brick)
    x = q
    if (q - p < 0.1) continue
    quad(k, p, q, sill, head, out - 0.03, pane)
    const n = Math.max(1, Math.round((q - p) / 0.68)),
      w = (q - p) / n
    if ((seed * 5) % 7 < 5)
      for (const i of seed % 2 ? [0, n - 1] : [0, 1])
        if (i < n) quad(k, p + i * w, p + (i + 1) * w, sill, head, out - 0.022, curtain)
    for (let i = 0; i <= n; i++) {
      const c = Math.min(q - 0.04, Math.max(p + 0.04, p + i * w))
      quad(k, c - 0.04, c + 0.04, sill, head, out + 0.012, timber)
    }
    for (const v of [sill + 0.03, head - 0.03]) quad(k, p, q, v - 0.035, v + 0.035, out + 0.016, timber)
  }
  hood(k, l - 0.07, r + 0.07, head, head + 0.13, out + 0.09)
}

/** Strip of copper on top of a panel, without its hidden faces. */
function hood(k: Kit, l: number, r: number, y: number, Y: number, out: number) {
  quad(k, l, r, y, Y, out, copper)
  for (const s of [-1, 1])
    k.at(s < 0 ? l : r, 0, 0, (s * Math.PI) / 2, () =>
      quad(k, s < 0 ? 0 : -out, s < 0 ? out : 0, y, Y, 0, copper)
    )
  k.tri([l, Y, out], [r, Y, out], [r, Y, 0], copper)
  k.tri([l, Y, out], [r, Y, 0], [l, Y, 0], copper)
}

/** Tall narrow light, flush with the brick. */
function slit(k: Kit, x: number, y: number, seed: number, door = false) {
  const low = door ? y - 0.05 : y + 0.5,
    head = y + 2.36
  k.box(x, (low + head) / 2, 0.02, 0.86, head - low, 0.07, timber)
  quad(k, x - 0.36, x + 0.36, low + 0.07, head - 0.07, 0.06, seed % 3 && !door ? curtain : pane)
  if (door) quad(k, x - 0.36, x + 0.36, low + 0.07, low + 0.95, 0.064, timber)
}

/** Openings under a range, by their limits along the wall. */
export type Court = { bays?: boolean; seed: number; open?: Glass[]; clear?: Glass[] }
/**
 * Study ranges of the residential courts. Panels of brick with corner windows stand out from
 * each floor, and shift from one floor to the next.
 */
export function rooms(k: Kit, { w, low, top }: Wall, base: number, { seed, open = [], clear = [] }: Court) {
  const head = top - 0.62
  // Under and beside the passages
  let x = 0
  if (low < 1)
    for (const [l, r] of [...open].sort((a, b) => a[0] - b[0]).concat([[w, w]])) {
      quad(k, x, l, base, plinth, 0.03, concrete)
      quad(k, x, l, plinth, plinth + storey - 0.32, 0, brick)
      x = r
    }
  const count = Math.round((top - 0.55 - plinth) / storey)
  for (let i = 0; i < count; i++) {
    const y = plinth + i * storey
    if (y + storey < low + 0.4) continue
    if (i) quad(k, 0, w, Math.max(low, y), Math.min(head, y + storey - 0.32), 0, brick)
    if (i) quad(k, 0, w, y - 0.32, y, 0.025, concrete)
    if (y < low - 0.4) continue
    const n = Math.max(1, Math.round(w / 6.3)),
      pitch = w / n,
      room = (l: number, r: number, gaps: Glass[]) => gaps.every(([p, q]) => r < p - 0.1 || l > q + 0.1)
    for (let j = 0; j < n; j++) {
      const a = j * pitch,
        s = seed + 3 * i + j * 2 + (j >> 1),
        shut = i ? clear : [...clear, ...open],
        out = 0.46
      const span = (from: number, to: number): Glass => [a + from * pitch, a + to * pitch]
      const put = ([l, r]: Glass, glass: Glass[]) => {
        if (l > 0.12 && r < w - 0.12 && room(l, r, shut)) oriel(k, l, r, y, glass, out, s)
      }
      const narrow = (at: number, door = false) => {
        const c = a + at * pitch
        if (c > 0.6 && c < w - 0.6 && room(c - 0.45, c + 0.45, shut)) slit(k, c, y, s, door)
      }
      const kind = s % 4
      if (kind === 0) {
        const p = span(0.1, 0.52)
        put(p, [p])
        narrow(0.8, !i)
      } else if (kind === 1) {
        const p = span(0.06, 0.84)
        put(p, [
          [p[0], p[0] + 0.72],
          [p[1] - 2.6, p[1]],
        ])
      } else if (kind === 2) {
        const p = span(0.48, 0.9)
        put(p, [p])
        narrow(0.22)
      } else {
        const p = span(0.16, 0.94)
        put(p, [
          [p[0], p[0] + 2.6],
          [p[1] - 0.72, p[1]],
        ])
      }
    }
  }
  quad(k, 0, w, head - 0.02, head + 0.1, 0.02, concrete)
  k.box(w / 2, head + 0.29, 0.02, w + 0.1, 0.4, 0.16, copper)
  k.box(w / 2, top - 0.06, -0.06, w + 0.02, 0.14, 0.26, shaded)
}

/** Way under a range, from one wall to the other, seen from both ends. */
export function passage(k: Kit, at: Block['at'], along: 'u' | 'v', head = 2.5, floor?: string) {
  const [u, v, U, V] = at
  if (along === 'u') {
    k.at(u, 0, v, 0, () => quad(k, 0, U - u, -0.4, head, 0, brick))
    k.at(U, 0, V, Math.PI, () => quad(k, 0, U - u, -0.4, head, 0, brick))
  } else {
    k.at(u, 0, V, Math.PI / 2, () => quad(k, 0, V - v, -0.4, head, 0, brick))
    k.at(U, 0, v, -Math.PI / 2, () => quad(k, 0, V - v, -0.4, head, 0, brick))
  }
  lid(k, at, head, shaded, true)
  if (floor) lid(k, at, 0.02, floor)
}
