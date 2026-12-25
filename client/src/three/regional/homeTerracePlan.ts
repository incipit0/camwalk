import type { Vec2 } from '../../geo'
import type { Block, Edge, HomePlan } from './homePlan'
import type { HomeOptions } from './homeTypes'

// Ground plans of the Victorian terraces. homePlan.ts asks for them while it
// lays out a street, so keep rendering code out of this file.

type Part = NonNullable<HomeOptions['add']>[number]
/** A wall or way behind a home in its own frame, and how far to keep off it. */
export type Obstacle = { a: Vec2; b: Vec2; clear: number }

/** How far a strip from L to R runs back from V before it meets something. A wall may reach into its sides by ROOM. */
export function freeBehind(l: number, r: number, v: number, obstacles: Obstacle[], room = 0.2) {
  let free = Infinity
  for (const { a, b, clear } of obstacles) {
    const inset = (clear > 0.1 ? 0.2 : room) - clear
    const [l0, r0] = [l + inset, r - inset]
    // Part of the line within the strip.
    let [s, t] = [0, 1]
    const d = b[0] - a[0]
    if (Math.abs(d) < 1e-6) {
      if (a[0] < l0 || a[0] > r0) continue
    } else {
      const [p, q] = [(l0 - a[0]) / d, (r0 - a[0]) / d]
      s = Math.max(s, Math.min(p, q))
      t = Math.min(t, Math.max(p, q))
      if (s >= t) continue
    }
    const at = (f: number) => a[1] + f * (b[1] - a[1])
    const far = Math.max(at(s), at(t))
    if (far > v + 0.25) free = Math.min(free, Math.max(0, Math.min(at(s), at(t)) - v - clear))
  }
  return free
}

/** Pieces behind the house as the data has them, cut short where the ground is not free. */
export function outriggerParts(
  {
    options,
    wide,
    side,
    eaves,
    ridge,
  }: { options: HomeOptions; wide: number; side: number; eaves: number; ridge: number },
  back: (l: number, r: number) => number,
  obstacles: Obstacle[]
): Part[] {
  const { outrigger } = options
  if (!outrigger) return []
  if (Array.isArray(outrigger)) {
    // Two tall ones side by side lean on the house together. Two sheds would meet in a valley.
    const roof = outrigger.filter(({ two = 0 }) => two > 1).length > 1 ? ('lean' as const) : undefined
    return outrigger.flatMap((one) =>
      outriggerParts(
        {
          options: { ...options, outrigger: { wide: wide / outrigger.length, roof, ...one } },
          wide,
          side,
          eaves,
          ridge,
        },
        back,
        obstacles
      )
    )
  }
  const about = outrigger
  const {
    two = 0,
    one = 0,
    side: named = 'door',
    roof = 'shed',
    low = 2.35,
    lowRoof = 'lean',
    wall,
    cover,
  } = about
  const door = side > 0 ? 'right' : 'left'
  const at = named === 'door' ? door : named === 'far' ? (door === 'left' ? 'right' : 'left') : named
  const w = Math.min(wide, about.wide ?? Math.max(2, wide * 0.55))
  const [l, r] = at === 'both' ? [0, wide] : at === 'left' ? [0, w] : [wide - w, wide]
  const from = back(l, r)
  // Party walls a few degrees off the front reach into the strip.
  const room = freeBehind(l, r, from, obstacles, 0.45)
  const parts: Part[] = []
  let v = from
  const deep = Math.min(two, room)
  if (deep > 1) {
    const lean = roof === 'lean'
    const e = about.eaves ?? Math.min(eaves - (lean ? 1.1 : 0.6), 4.9)
    const top =
      about.ridge ??
      (lean ? Math.max(e, eaves - 0.15) : Math.min(ridge - 0.5, e + (at === 'both' ? wide / 2 : w) * 0.42))
    parts.push({
      at: [l, r, v, v + deep],
      wing: { eaves: e, ridge: roof === 'flat' ? e : top, roof, wall, cover },
    })
    v += deep
  }
  const rest = Math.min(one, room - (v - from))
  if (rest > 0.8)
    parts.push({
      at: [l, r, v, v + rest],
      wing: {
        eaves: low,
        ridge: lowRoof === 'flat' ? low : low + Math.min(0.9, rest * 0.3),
        roof: lowRoof,
        wall,
        cover,
      },
    })
  return parts
}

/** Depth of the rooms as the data has them, over all sides. */
export const outriggerDepth = ({ outrigger }: HomeOptions) =>
  Math.max(0, ...[outrigger || []].flat().map(({ two = 0, one = 0 }) => two + one))

const none = { count: 0, going: 0, half: 0, out: 0 }
/** Steps in front of a raised door: how many, how deep each is, half their width and how far they stand out. */
export function stepsOf({ raise = 0 }: HomeOptions) {
  if (raise < 0.1) return none
  const count = Math.max(1, Math.round(raise / 0.18)),
    going = 0.27
  return { count, going, half: 0.72, out: count * going + 0.12 }
}
/** Top of the cellar windows over the pavement. The ground floor begins a little above. */
export const cellarTop = ({ raise = 0 }: HomeOptions) => Math.min(0.75, raise + 0.02)

/**
 * Cut the corner between the front and one side of a main block, as much along the one as along the
 * other. Returns the length cut from the front, or 0 where the walls are too short.
 */
export function cutCorner(block: Block, right: boolean, wish: number) {
  const { edges } = block
  const n = edges.length
  const long = ({ p, q }: Edge) => Math.hypot(q[0] - p[0], q[1] - p[1])
  // The front runs from the left to the right, and the ring goes on round the house.
  const i = edges.findIndex((e, j) =>
    right
      ? e.face === 'front' && edges[(j + 1) % n].face === 'right'
      : e.face === 'left' && edges[(j + 1) % n].face === 'front'
  )
  if (i < 0) return 0
  const [a, b] = [edges[i], edges[(i + 1) % n]]
  const size = Math.min(wish, long(a) - 1.2, long(b) - 1.2)
  if (size < 0.5) return 0
  const along = ({ p, q }: Edge, d: number): Vec2 => [
    p[0] + ((q[0] - p[0]) * d) / long({ p, q } as Edge),
    p[1] + ((q[1] - p[1]) * d) / long({ p, q } as Edge),
  ]
  const [from, to] = [along(a, long(a) - size), along(b, size)]
  const corner = b.p
  a.q = from
  b.p = to
  b.covers = b.covers.map((c) => ({ ...c, from: c.from - size, to: c.to - size }))
  edges.splice(i + 1, 0, { p: from, q: to, face: 'front', covers: [], splay: true })
  block.ring = block.ring.flatMap((p) => (p === corner ? [from, to] : [p]))
  return size
}

type YardItem = { kind: 'wall' | 'fence' | 'screen'; a: Vec2; b: Vec2; height: number }
/** Walls of a yard as far as BACK, with a boarded gate. The house on the left builds the one between two yards. */
export function yardItems({ options, wide, main, wings }: HomePlan, back: number, last: boolean): YardItem[] {
  const { yard } = options
  if (!yard) return []
  const { kind = 'wall', high = 1.75, gate = 'right' } = yard
  const half = kind === 'wall' ? 0.115 : 0.05
  // They begin behind whatever stands at that side of the yard.
  const start = (u: number) =>
    Math.max(
      ...main.ring.filter((p) => Math.abs(p[0] - u) < 0.9).map((p) => p[1]),
      ...wings
        .filter((w) => w.place === 'rear' && w.ring.some((p) => Math.abs(p[0] - u) < 0.4))
        .map((w) => Math.max(...w.ring.map((p) => p[1])))
        // The store at the end of the yard leans on its walls.
        .filter((v) => v < back - 0.4)
    ) + 0.03
  const items: YardItem[] = []
  for (const u of last ? [half, wide - half] : [half])
    if (back - start(u) > 0.6)
      items.push({ kind, a: [u, start(u)], b: [u, back - half * 2 - 0.01], height: high })
  const v = back - half
  const [g0, g1] = gate === 'left' ? [0.3, 1.25] : gate === 'right' ? [wide - 1.25, wide - 0.3] : [wide, wide]
  const add = (from: number, to: number, what: YardItem['kind']) => {
    if (to - from > 0.12)
      items.push({ kind: what, a: [from, v], b: [to, v], height: what === 'screen' ? high - 0.05 : high })
  }
  add(0, g0, kind)
  add(g0, g1, 'screen')
  add(g1, wide, kind)
  return items
}
