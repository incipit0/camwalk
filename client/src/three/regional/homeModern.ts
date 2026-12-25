import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { coat, colourOf, dim, panel, shaded, sheet } from './homeFinish'
import { casement, glass, type Hole } from './homeFronts'
import { heightAt, roofHeight, type Block, type Edge, type HomePlan, type Plane } from './homePlan'
import { alongEdge, gablet, wallTop } from './homeRoof'

// Parts of houses and flats built since about 1980: dormers in a mansard,
// parapets, party walls raised above the tiles, railings in front of tall
// windows, and panels of metal, timber or tiles on a brick wall.
// homeBlockPaint.ts uses the same pieces for whole blocks.

/** Free parts of a strip from Y0 to Y1 between the openings. */
export function between(l: number, r: number, y0: number, y1: number, holes: Hole[]): Vec2[] {
  let runs: Vec2[] = [[l, r]]
  for (const o of holes) {
    if (o.low >= y1 - 1e-4 || o.top <= y0 + 1e-4) continue
    const [a, b] = [o.x - o.w / 2, o.x + o.w / 2]
    runs = runs.flatMap(([s, t]): Vec2[] => [
      [s, Math.min(t, a)],
      [Math.max(s, b), t],
    ])
    runs = runs.filter(([s, t]) => t - s > 0.004)
  }
  return runs
}
/** Panel on a wall, open where there are windows. Metal has upright seams and `plank` its joints. */
export function cladding(
  k: Kit,
  [l, r]: Vec2,
  [low, high]: Vec2,
  z: number,
  finish: string,
  holes: Hole[] = [],
  phase = 0,
  detail = true
) {
  const paint = coat(finish)
  const ys = [low, high, ...holes.flatMap((o) => [o.low, o.top])]
    .filter((y) => y >= low && y <= high)
    .sort((a, b) => a - b)
  for (let i = 1; i < ys.length; i++)
    if (ys[i] - ys[i - 1] > 1e-3)
      for (const [a, b] of between(l, r, ys[i - 1], ys[i], holes))
        panel(k, a, b, ys[i - 1], ys[i], z, paint, phase)
  const kind = finish.split(':')[0]
  if (!detail || (kind !== 'zinc' && kind !== 'plank')) return
  // One line per seam, stopped at the openings.
  const [step, half, tone] = kind === 'zinc' ? [0.45, 0.014, 1.5] : [0.2, 0.007, 0.55]
  const count = Math.max(1, Math.round((r - l) / step))
  for (let i = kind === 'zinc' ? 0 : 1; i < (kind === 'zinc' ? count + 1 : count); i++) {
    const x = Math.max(l + half, Math.min(r - half, l + ((r - l) * i) / count))
    let from = low
    const seam = (to: number) => {
      if (to - from > 0.05) sheet(k, x - half, x + half, from, to, z + 0.012, dim(colourOf(finish), tone))
    }
    for (const o of holes
      .filter((h) => Math.abs(h.x - x) < h.w / 2 + half && h.top > low && h.low < high)
      .sort((a, b) => a.low - b.low)) {
      seam(o.low)
      from = o.top
    }
    seam(high)
  }
}

export type Rail = 'glass' | 'bars' | `#${string}` | `glass:#${string}`
/** Balustrade facing +Z from X0 to X1: a sheet of glass or upright bars, in a colour. */
export function balustrade(k: Kit, x0: number, x1: number, y: number, z: number, kind: Rail, high = 1.1) {
  const w = x1 - x0,
    x = (x0 + x1) / 2
  if (kind.startsWith('glass')) {
    const iron = kind.split(':')[1] ?? '#55595c'
    const pane = 'plateGlass:#a9c4c6'
    sheet(k, x0, x1, y + 0.03, y + high - 0.03, z, pane)
    k.at(x, 0, z - 0.012, Math.PI, () => sheet(k, -w / 2, w / 2, y + 0.03, y + high - 0.03, 0, pane))
    k.box(x, y + high, z, w, 0.045, 0.055, iron)
    return
  }
  const iron = kind === 'bars' ? '#2f3336' : kind
  k.box(x, y + high, z, w, 0.045, 0.05, iron)
  k.box(x, y + 0.09, z, w, 0.035, 0.03, iron)
  const count = Math.max(2, Math.round(w / 0.12))
  for (let i = 0; i <= count; i++) {
    const at = x0 + 0.012 + ((w - 0.024) * i) / count
    sheet(k, at - 0.009, at + 0.009, y + 0.09, y + high, z, iron)
  }
}

/** Dormer over a slope. U runs along the wall, V into the roof. */
export type Dormer = {
  u: number
  w: number
  low: number
  high: number
  lights: number
  /** Where its front stands, where its roof meets the slope, and the foot of its front. */
  v: number
  back: number
  foot: number
  frame: string
  wall: string
  glazing: 'plain' | 'top' | 'bars'
  seed: number
  far: boolean
  /** Without the flat lead roof, for a small gable. */
  open?: boolean
}
export function dormer(k: Kit, { u, w, low, high, lights, v, back, foot, frame, wall, ...o }: Dormer) {
  const clad = coat(wall)
  const top = low + high,
    half = w / 2 + 0.09,
    level = top + 0.09
  k.at(u, 0, -v, 0, () => {
    if (o.far) {
      k.box(0, (foot + level) / 2, -0.3, 2 * half, level - foot, 0.6, frame)
      sheet(k, -w / 2 + 0.06, w / 2 - 0.06, low + 0.06, top - 0.06, 0.004, glass)
      return
    }
    panel(k, -half, half, foot, low, 0, clad)
    for (const s of [-1, 1]) panel(k, s < 0 ? -half : w / 2, s < 0 ? -w / 2 : half, low, level, 0, clad)
    panel(k, -w / 2, w / 2, top, level, 0, clad)
    casement(k, 0, low, w, high, -0.05, lights, o.glazing, frame, o.seed)
    k.box(0, low - 0.025, 0.03, w + 0.12, 0.05, 0.12, frame)
  })
  const cheeks: [Vec2, Vec2][] = [
    [
      [u - half, back],
      [u - half, v],
    ],
    [
      [u + half, v],
      [u + half, back],
    ],
  ]
  for (const [a, b] of cheeks)
    alongEdge(k, a, b, (long) => panel(k, 0, long, foot, level, 0, shaded(clad, 0.92)))
  if (o.open) return
  k.box(u, level + 0.05, -(v - 0.14 + back) / 2, 2 * half + 0.2, 0.1, back - v + 0.14, '#5f6365')
  if (!o.far) k.box(u, level + 0.045, -(v - 0.15), 2 * half + 0.22, 0.12, 0.03, frame)
}
/** Dormers in the front slope, each with a window like those below. */
function paintDormers(k: Kit, plan: HomePlan) {
  const { options, eaves, ridge, side, wide, far, seed, depth } = plan
  const { dormers = [], knee, dormerRoof = 'flat', frame = '#f0efea' } = options
  const front = plan.main.planes.find((p) => p[1] > 0.05)
  if (!front) return
  const wall = options.dormerWall ?? 'board:#6b6e70'
  // Those with a roof of their own come from homeVilla.ts.
  const boxes = dormers.filter((d) => Array.isArray(d))
  boxes.forEach(
    (
      [at, w, lights = 2, head = knee ? eaves + knee[0] - 0.16 : Math.min(ridge - 0.5, eaves + 2), high = 1.2],
      i
    ) => {
      const u = side > 0 ? wide * (1 - at) : wide * at
      const low = head - high,
        level = head + 0.09
      // The front stands where the slope comes up to the sill, and the roof runs back into the slope.
      const v = Math.max(0.04, (low - 0.1 - front[2]) / front[1])
      let back = v + 0.3
      while (back < depth * 0.6 && roofHeight(plan.main.planes, [u, back]) < level + 0.02) back += 0.1
      const open = dormerRoof === 'gable' && !knee && !far
      dormer(k, {
        u,
        w,
        low,
        high,
        lights,
        v,
        back,
        foot: heightAt(front, [u, v]) - 0.12,
        frame,
        wall,
        glazing: options.glazing === 'bars' ? 'bars' : options.glazing === 'sash' ? 'top' : 'plain',
        seed: seed + i,
        far,
        open,
      })
      if (!open) return
      const half = w / 2 + 0.09
      gablet(k, plan, {
        u0: u - half,
        u1: u + half,
        front: v,
        eaves: level,
        apex: Math.min(ridge - 0.08, level + half * 0.95),
        wall,
        from: level - 0.02,
      })
    }
  )
}

/** Heights of a wall under its roof, or up to the top of a parapet. */
export function raised({ options, main }: HomePlan, block: Block, edge: Edge): Vec2[] {
  const tops = wallTop(block.planes, edge)
  if (options.parapet && block === main) return tops.map(([x, y]) => [x, y + options.parapet!])
  if (!options.knee || !steepOver(block.planes, edge)) return tops
  return tops.map(([x, y]) => [x, y - 0.03])
}
/** A mansard slope passes so close to the top of its wall that the bricks would show through. */
export function steepOver(planes: Plane[], { p, q }: Pick<Edge, 'p' | 'q'>) {
  const long = Math.hypot(q[0] - p[0], q[1] - p[1])
  const middle: Vec2 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
  const within: Vec2 = [middle[0] - (0.1 * (q[1] - p[1])) / long, middle[1] + (0.1 * (q[0] - p[0])) / long]
  return roofHeight(planes, within) - roofHeight(planes, middle) > 0.15
}
/** Party and end walls raised above the tiles under a coping. */
function paintUpstands(k: Kit, plan: HomePlan) {
  const { options, wide, joined, main, far } = plan
  const tint = options.upstand!
  const ends = ([0, 1] as const).filter((end) => {
    const next = joined[end]
    // The left home of two builds what they share.
    return end || typeof next !== 'object' || !next.options.upstand || k.scope === 'building'
  })
  const vs = main.ring.map((p) => p[1])
  const [from, to] = [Math.min(...vs) - 0.12, Math.max(...vs) + 0.12]
  for (const end of ends) {
    const next = joined[end]
    const u = end ? wide - (next ? 0 : 0.14) : next ? 0 : 0.14
    const edge: Pick<Edge, 'p' | 'q'> = { p: [u, from], q: [u, to] }
    const tops = wallTop(main.planes, edge)
    alongEdge(k, edge.p, edge.q, () => {
      for (let i = 1; i < tops.length; i++) {
        const [[x0, y0], [x1, y1]] = [tops[i - 1], tops[i]]
        const d = Math.hypot(x1 - x0, y1 - y0)
        if (d < 0.05) continue
        const turn = Math.atan2(y1 - y0, x1 - x0)
        k.box((x0 + x1) / 2, (y0 + y1) / 2 + 0.06, 0, d + 0.04, 0.3, 0.32, tint, 0, 0, turn)
      }
      // A kneeler closes the foot of each slope.
      if (!far)
        for (const [x, y] of [tops[0], tops.at(-1)!])
          k.box(x + (x ? -0.1 : 0.1), y + 0.02, 0, 0.26, 0.38, 0.33, tint)
    })
  }
}

/** Everything above for one home. The openings are those of its front wall. */
export function paintModern(k: Kit, plan: HomePlan, fronts: { edge: Edge; holes: Hole[] }[]) {
  const { options, far, side, wide } = plan
  const { dormers, upstand, juliet, patches } = options
  if (dormers) paintDormers(k, plan)
  if (upstand) paintUpstands(k, plan)
  if (!juliet && !patches) return
  for (const { edge, holes } of fronts)
    alongEdge(k, edge.p, edge.q, (long) => {
      const phase = plan.frame.x * plan.frame.dx + plan.frame.z * plan.frame.dz + edge.p[0]
      for (const [at, w, low, high, finish] of patches ?? []) {
        const x = (side > 0 ? wide * (1 - at) : wide * at) - edge.p[0]
        const [l, r] = [Math.max(0, x - w / 2), Math.min(long, x + w / 2)]
        if (r - l > 0.05) cladding(k, [l, r], [low, high], 0.022, finish, holes, phase, !far)
      }
      if (!juliet) return
      for (const o of holes)
        if (o.kind === 'window' && o.low > 2 && o.top - o.low > 1.85)
          if (far) k.box(o.x, o.low + 0.5, 0.06, o.w + 0.1, 0.05, 0.04, '#55595c')
          else balustrade(k, o.x - o.w / 2 - 0.06, o.x + o.w / 2 + 0.06, o.low - 0.04, 0.1, juliet)
    })
}
