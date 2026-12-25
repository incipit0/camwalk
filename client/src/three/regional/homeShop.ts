import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { coat, dim, panel, sheet } from './homeFinish'
import type { Hole } from './homeFronts'
import { doorWidth, type Edge, type HomePlan } from './homePlan'
import { cellarTop, stepsOf } from './homeTerracePlan'

// Shopfronts, front steps and cellar windows of the terraces.

const glass = 'glass:#2b3640'
/** Glass of a shop along the front, beside the house door, or round the free end of the building. */
export function shopOpening(plan: HomePlan, edge: Edge, w: number, sill: number): Hole | undefined {
  const { options, wide, door, joined } = plan
  const { shop, doorStyle, splay, floors = 2 } = options
  if (!shop) return
  const top = Math.min(shop.high ?? 2.95, floors > 1 ? sill - 0.12 : 9)
  const hole = (l: number, r: number): Hole | undefined =>
    r - l < 0.9 ? undefined : { kind: 'shop', x: (l + r) / 2, w: r - l, low: 0, top, deep: 0.12, lights: 1 }
  if (edge.face === 'front') {
    let [l, r] = [0.05, wide - 0.05]
    if (doorStyle !== 'none' && !splay) {
      const half = doorWidth(plan) / 2 + 0.16
      if (door > wide / 2) r = Math.min(r, door - half)
      else l = Math.max(l, door + half)
    }
    return hole(Math.max(l - edge.p[0], 0.05), Math.min(r - edge.p[0], w - 0.05))
  }
  if (!shop.round || edge.face === 'rear') return
  const right = edge.face === 'right'
  if (joined[right ? 1 : 0]) return
  const run = Math.min(shop.round, w - 0.1)
  return right ? hole(0.05, run) : hole(w - run, w - 0.05)
}
/** Openings of a splayed corner. */
export function splayOpenings(
  plan: HomePlan,
  w: number,
  step: number,
  ground: number,
  heads: (floor: number) => number
): Hole[] {
  const { shop, splay, floors = 2, tall: [, high] = [1.35, 1.2], doorStyle } = plan.options
  const holes: Hole[] = []
  const add = (o: Partial<Hole> & Pick<Hole, 'w' | 'low' | 'top'>) =>
    holes.push({ kind: 'window', x: w / 2, deep: 0.09, lights: 1, ...o })
  if (shop)
    add({
      kind: 'shop',
      w: w - 0.1,
      low: step - 0.01,
      top: Math.min(shop.high ?? 2.95, heads(1) - high - 0.12),
      deep: 0.12,
    })
  else if (splay && splay.door && doorStyle !== 'none')
    add({ kind: 'door', w: Math.min(1.05, w - 0.4), low: step, top: Math.max(ground, step + 2.1) })
  if (splay && splay.window)
    for (let i = 1; i < floors; i++) add({ w: Math.min(0.9, w - 0.5), low: heads(i) - high, top: heads(i) })
  return holes
}

/**
 * Shopfront which fills its opening: a stall riser, plate glass between slender bars with small lights
 * above, a door, and the fascia with its cornice over all of it. Without a photograph the fascia is blank.
 */
export function paintShop(k: Kit, plan: HomePlan, { x, w, low, top, deep }: Hole, { face, splay }: Edge) {
  const { shop, paint: door = '#2a3a35' } = plan.options
  if (!shop) return
  const { paint = '#e4e0d4', fascia = paint, stall = 0.55, ink = '#e8e4d8', text, awning } = shop
  const [l, r] = [x - w / 2, x + w / 2]
  const head = top - 0.44,
    transom = head - 0.42,
    // The glass runs up behind the fascia.
    over = head + 0.1,
    z = -deep
  const inSplay = plan.options.splay && plan.options.splay.door
  const place = splay
    ? inSplay
      ? 'middle'
      : 'none'
    : face === 'front' && !inSplay
      ? (shop.door ?? 'middle')
      : 'none'
  if (plan.far) {
    sheet(k, l, r, low - 0.1, over, z, glass)
    sheet(k, l, r, low - 0.1, low + stall, z + 0.02, paint)
    k.box(x, top - 0.21, 0.04, w, 0.42, 0.12, fascia)
    return
  }
  const half = 0.5
  const at = place === 'left' ? l + 0.16 + half : place === 'right' ? r - 0.16 - half : x
  const doors: Vec2[] = place !== 'none' && w > 1.35 ? [[at - half, at + half]] : []
  // Pilasters at both ends carry the fascia.
  for (const u of [l + 0.08, r - 0.08]) {
    k.box(u, (low - 0.1 + head) / 2, 0.02, 0.16, head - low + 0.1, 0.08, paint)
    k.box(u, top - 0.2, 0.07, 0.17, 0.42, 0.18, paint)
  }
  let from = l + 0.16
  for (const [a, b] of [...doors, [r - 0.16, r] as Vec2]) {
    // Behind the pilasters too.
    const [u0, u1] = [from < l + 0.2 ? l : from, a > r - 0.2 ? r : a]
    if (a - from > 0.3) {
      const foot = low + stall
      if (stall > 0.1) {
        panel(k, u0, u1, low - 0.2, foot, z + 0.09, coat('board:' + dim(paint, 0.86)))
        k.box((from + a) / 2, foot, z + 0.08, a - from, 0.06, 0.16, paint)
      }
      sheet(k, u0, u1, low - 0.1, over, z, glass)
      const n = Math.max(1, Math.round((a - from) / 1.15))
      for (let i = 0; i <= n; i++) {
        const u = Math.min(a - 0.025, Math.max(from + 0.025, from + ((a - from) * i) / n))
        sheet(k, u - 0.025, u + 0.025, foot, head, z + 0.03, paint)
      }
      sheet(k, from, a, transom - 0.02, transom + 0.025, z + 0.034, paint)
    } else if (u1 > u0) sheet(k, u0, u1, low - 0.1, over, z, paint)
    from = b
  }
  for (const [a, b] of doors) {
    sheet(k, a, b, low, low + 2.08, z, door)
    sheet(k, a + 0.13, b - 0.13, low + 0.72, low + 1.94, z + 0.006, glass)
    sheet(k, a, b, low + 2.08, over, z, glass)
    for (const u of [a + 0.03, b - 0.03]) sheet(k, u - 0.03, u + 0.03, low, head, z + 0.03, paint)
    sheet(k, a, b, low + 2.07, low + 2.14, z + 0.03, paint)
    k.box(b - 0.12, low + 1.05, z + 0.03, 0.035, 0.24, 0.05, 'metal:#b7b2a4')
    k.box((a + b) / 2, low - 0.08, z / 2 + 0.04, b - a, 0.16, deep + 0.12, '#a9a397')
  }
  // Fascia, tilted boards are rare here. A moulding above keeps the rain off.
  k.box(x, top - 0.22, 0.02, w - 0.32, 0.44, 0.13, fascia)
  k.box(x, top + 0.02, 0.09, w + 0.06, 0.09, 0.22, paint)
  if (text)
    k.sign(x, top - 0.21, 0.088, Math.min(w - 0.5, text.length * 0.24), 0.28, text, fascia, ink, 0, {
      border: false,
    })
  if (awning) {
    // Rolled up under the fascia.
    k.box(x, head - 0.05, 0.1, w - 0.36, 0.1, 0.12, awning)
  }
}

/** Steps up to a raised front door with an iron handrail at each side. */
export function paintSteps(k: Kit, plan: HomePlan, threshold: number) {
  const steps = stepsOf(plan.options)
  if (!steps.count || plan.far) return
  const { door } = plan
  const { count, going, half, out } = steps
  const ground = threshold - 0.07 - (plan.options.raise ?? 0)
  const up = (threshold - ground) / (count + 1)
  for (let i = 0; i < count; i++) {
    // Each slab runs back to the wall below the ones above it.
    const deep = out - i * going
    k.box(
      door,
      ground + (i + 0.5) * up - (i ? 0 : 0.06),
      deep / 2,
      2 * half,
      up + (i ? 0 : 0.12),
      deep,
      i % 2 ? '#b9b2a4' : '#c2bbad'
    )
  }
  if (plan.options.rails === false || count < 2) return
  const iron = 'metal:#24282a'
  for (const s of [-1, 1]) {
    const u = door + s * (half - 0.06)
    const [low, high] = [ground + up + 0.86, threshold + 0.86]
    k.box(u, (ground + low) / 2 + 0.1, out - 0.1, 0.035, low - ground - 0.1, 0.035, iron)
    k.box(u, (threshold + high) / 2, 0.08, 0.035, high - threshold, 0.035, iron)
    const run = out - 0.18
    k.box(
      u,
      (low + high) / 2,
      (out - 0.02) / 2,
      0.045,
      0.035,
      Math.hypot(run, high - low),
      iron,
      Math.atan2(high - low, run)
    )
  }
}

/** Low cellar windows behind bars, just above the pavement. X0 is where the wall starts along the front. */
export function paintCellar(k: Kit, plan: HomePlan, x0: number, wall: number, step: number) {
  const { cellar = [], frame = '#eeece4' } = plan.options
  const { side, wide } = plan
  const ground = step - 0.07 - (plan.options.raise ?? 0)
  const top = ground + cellarTop(plan.options)
  for (const [at, w] of cellar) {
    const x = (side > 0 ? wide * (1 - at) : wide * at) - x0
    if (x - w / 2 < 0.05 || x + w / 2 > wall - 0.05 || top - ground < 0.3) continue
    const low = ground + 0.1
    sheet(k, x - w / 2, x + w / 2, low, top, 0.02, frame)
    sheet(k, x - w / 2 + 0.05, x + w / 2 - 0.05, low + 0.04, top - 0.05, 0.024, '#23272b')
    const bars = Math.max(2, Math.round(w / 0.13))
    for (let i = 1; i < bars; i++) {
      const u = x - w / 2 + (w * i) / bars
      sheet(k, u - 0.009, u + 0.009, low + 0.02, top - 0.03, 0.036, 'metal:#3a3e40')
    }
    panel(k, x - w / 2 - 0.08, x + w / 2 + 0.08, top, top + 0.12, 0.024, coat('render:#e4ded0'))
  }
}
