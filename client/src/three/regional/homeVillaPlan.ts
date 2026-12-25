import type { Vec2 } from '../../geo'
import type { HomePlan } from './homePlan'
import type { Dormer, FrontGable } from './homeVillaTypes'

// Where the gables, dormers and porch posts of a villa stand. Navigation takes
// the posts from here. Types only from the plan, which calls this in turn.

/** Slope of the main roof towards the street: a * u + b * v + c. */
const frontSlope = ({ main }: HomePlan) => main.planes.find((p) => p[1] > 0.05)
const free = ({ joined, wide }: HomePlan, by: number): Vec2 => [
  joined[0] ? 0 : -by,
  joined[1] ? wide : wide + by,
]
/** From 0 at the door end to 1 at the far end. */
function along({ side, wide }: HomePlan, at: number) {
  return side > 0 ? wide * (1 - at) : wide * at
}

export type CrossRoof = {
  u0: number
  u1: number
  /** Distance of the front from the main wall. Negative stands before it. */
  front: number
  /** Foot of the front, the start of the slopes and their top. */
  base: number
  low: number
  apex: number
  /** Party walls and corners which the roof may not pass. */
  within: Vec2
  hip?: boolean
}
/** A gable never crosses a party wall and stays under the ridge. */
export function placeGable(plan: HomePlan, gable: FrontGable, other = false): CrossRoof | undefined {
  const { wide, bay, eaves, ridge } = plan
  if (!frontSlope(plan)) return
  const half = Math.min(gable.wide, wide) / 2
  const over = bay ? (other ? wide - bay.centre : bay.centre) : wide / 2
  const wish = gable.at === undefined ? over : along(plan, gable.at)
  const centre = Math.max(half, Math.min(wide - half, wish))
  const out = gable.out ?? 0
  const low = gable.low ?? eaves
  const apex = Math.min(gable.top ?? Math.min(low + half * 1.7, ridge - 0.12), ridge - 0.04)
  if (apex < low + 0.3) return
  return {
    u0: centre - half,
    u1: centre + half,
    front: -out,
    base: Math.min(low, eaves) - (out > 0.05 ? 0.1 : 0),
    low,
    apex,
    within: free(plan, 0.2),
  }
}
/** Every gable of a home. One without a place of its own stands over each of two bays. */
export const homeGables = (plan: HomePlan): { gable: FrontGable; about: CrossRoof }[] =>
  (plan.options.gables ?? []).flatMap((gable) =>
    (gable.at === undefined && plan.bay?.twin ? [false, true] : [false]).flatMap((other) => {
      const about = placeGable(plan, gable, other)
      return about ? [{ gable, about }] : []
    })
  )
/** Foot, sides and roof of a dormer, or nothing where the roof is too low for one. */
export function placeDormer(plan: HomePlan, dormer: Dormer): CrossRoof | undefined {
  const main = frontSlope(plan)
  if (!main) return
  const { wide = 1.3, high = 1, up = 0.6, roof = 'gable', at = 0.5 } = dormer
  const half = wide / 2
  // Two homes with their doors side by side have one between them. The left one draws it.
  const same = (end: 0 | 1) => {
    const next = plan.joined[end]
    if (!dormer.shared || typeof next !== 'object' || next.roof !== plan.roof) return false
    const beside = end ? plan.side > 0 && next.side < 0 : plan.side < 0 && next.side > 0
    return beside && (next.options.dormers ?? []).some((d) => !Array.isArray(d) && d.shared)
  }
  if (same(0)) return
  const pair = same(1)
  const base = plan.eaves + up
  const low = base + high + 0.16
  let centre = pair ? plan.wide : Math.max(half + 0.15, Math.min(plan.wide - half - 0.15, along(plan, at)))
  // The roof of the house covers its back. Beside a hip it stands a little farther in.
  const covered = (u: number) => {
    const v = (low - main[2] - main[0] * u) / main[1]
    return plan.main.planes.every((p) => p[0] * u + p[1] * v + p[2] > low - 0.02)
  }
  for (let i = 0; !pair && i < 60 && !(covered(centre - half) && covered(centre + half)); i++)
    centre += centre < plan.wide / 2 ? 0.05 : -0.05
  const front = (base - main[2] - main[0] * centre) / main[1]
  const apex = roof === 'flat' ? low : Math.min(low + half * 0.95, plan.ridge - 0.04)
  if (front < 0.05 || low > plan.ridge - 0.1 || apex < low) return
  return {
    u0: centre - half,
    u1: centre + half,
    front,
    base: base - 0.12,
    low,
    apex,
    within: [free(plan, 0)[0], pair ? centre + half + 0.3 : free(plan, 0)[1]],
    hip: roof === 'hip',
  }
}
/** Stretches of the front eaves which a gable breaks. */
export const gableCuts = (plan: HomePlan): Vec2[] =>
  homeGables(plan).flatMap(({ about }): Vec2[] =>
    // One which begins above the eaves leaves the gutter alone.
    about.low < plan.eaves + 0.3 ? [[about.u0 - 0.13, about.u1 + 0.13]] : []
  )

/** Post of a porch or a balcony. */
export const postThick = 0.11
/**
 * Ends of an open porch along the front and how far it stands out. It runs from the bay to the
 * party wall where these are near the door.
 */
export function openPorch(plan: HomePlan) {
  const { options, door, wide, bay, joined } = plan
  if (options.porch !== 'balcony' && !(options.porch === 'lean' && options.fret)) return
  let [l, r] = [door - 0.85, door + 0.85]
  if (joined[0] && l < 0.6) l = 0
  if (joined[1] && r > wide - 0.6) r = wide
  let out = 0.95
  // End which a bay closes.
  let shut: 0 | 1 | undefined
  if (bay) {
    const [a, b] = [bay.centre - bay.wide / 2, bay.centre + bay.wide / 2]
    if (a > door && a < r + 0.9) [r, shut] = [a, 1]
    if (b < door && b > l - 0.9) [l, shut] = [b, 0]
    if (shut !== undefined) out = bay.out
  }
  l = Math.max(l, joined[0] ? 0 : 0.03)
  r = Math.min(r, joined[1] ? wide : wide - 0.03)
  // Two porches side by side share a post. The left home has it.
  const next = joined[0]
  const shared =
    l < 0.01 &&
    typeof next === 'object' &&
    next.options.porch === options.porch &&
    next.options.fret === options.fret &&
    next.side > 0
  return { l, r, out, shut, shared }
}
/**
 * Middle of each free-standing post, from the left end of the front and out of the wall. The post
 * between two porches is drawn once and solid for both.
 */
export function porchPosts(plan: HomePlan, solid = false): Vec2[] {
  const porch = openPorch(plan)
  if (!porch) return []
  const { l, r, out, shut, shared } = porch
  const half = postThick / 2
  const posts: Vec2[] = []
  if (shut !== 0 && (solid || !shared)) posts.push([shared ? 0 : l + half, out - half])
  if (shut !== 1) posts.push([r > plan.wide - 0.01 ? plan.wide : r - half, out - half])
  return posts
}
