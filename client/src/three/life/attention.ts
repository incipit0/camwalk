import type { MarketStall, Pose } from '@camwalk/shared'

type Facing = Pick<Pose, 'x' | 'z' | 'yaw'>
const limit = (n: number, max: number) => Math.max(-max, Math.min(max, n))
function smooth(x: number) {
  const u = Math.max(0, Math.min(1, x))
  return u * u * (3 - 2 * u)
}

// Each live actor remembers a brief encounter independently of its route.
// The pose is sampled afresh every frame. Never write back to it or feed
// the reaction into the clock that drives the queue.
export function attention(id: number, stall?: MarketStall) {
  const s = stall ? Math.sin(stall.yaw) : 0
  const c = stall ? Math.cos(stall.yaw) : 0
  const delay = 0.08 + (id % 5) * 0.037
  const duration = 0.75 + (id % 4) * 0.14
  const result = { focus: 0, turn: 0, nod: 0, wave: 0, sweep: 0 }
  let subject: Pose | undefined
  let last = -Infinity,
    seen = -Infinity,
    noticed = -Infinity,
    greeted = -Infinity

  return (t: number, actor: Facing, players: readonly Pose[], saleAge = Infinity, buyer?: Pose) => {
    const elapsed = t - last
    last = t
    if (elapsed < 0 || elapsed > 0.65) {
      // Off-screen, a weather change, or a suspended tab.
      subject = undefined
      noticed = seen = -Infinity
      if (elapsed < 0) greeted = -Infinity
      result.turn = result.focus = 0
    }
    const dt = Math.min(0.15, Math.max(0, elapsed))
    const forwardX = -Math.sin(actor.yaw),
      forwardZ = -Math.cos(actor.yaw)
    let closest: Pose | undefined
    let best = Infinity
    let facing = false
    for (const p of players) {
      const dx = p.x - actor.x,
        dz = p.z - actor.z
      const d2 = dx * dx + dz * dz
      if (d2 > (stall ? 36 : 7.84)) continue
      let engaged = false
      if (stall) {
        // Keep attention on the buyer while handing over the order.
        // Only people in front of this pitch can attract the trader.
        if (saleAge < 1.9 && p !== buyer) continue
        const x = p.x - stall.x,
          z = p.z - stall.z
        const depth = x * s + z * c
        if (depth < -0.08 || depth > 4.25 || Math.abs(x * c - z * s) > 1.7) continue
        engaged = Math.cos(p.yaw - stall.yaw) > 0.38
      } else if (d2 < 0.12 || dx * forwardX + dz * forwardZ <= 0) continue
      // A small preference for the current person avoids flickering
      // between two friends standing side by side.
      const score = d2 * (engaged ? 0.68 : 1) * (p === subject ? 0.8 : 1)
      if (score < best) {
        best = score
        closest = p
        facing = engaged
      }
    }
    let watching = false
    if (closest) {
      if (subject !== closest || t - seen > 1) {
        subject = closest
        noticed = t
      }
      seen = t
      const age = t - noticed
      watching = age > delay && (stall ? age < 3.4 || saleAge < 2 : age < duration)
      if (stall && facing && age > delay && age < 0.9 && t - greeted > 8 && saleAge > 3) greeted = t
      if (watching) {
        const dx = closest.x - actor.x,
          dz = closest.z - actor.z
        const turn = Math.atan2(dx * forwardZ - dz * forwardX, dx * forwardX + dz * forwardZ)
        result.turn += (limit(turn, 1.04) - result.turn) * (1 - Math.exp(-10 * dt))
      }
    }
    // Shift gaze before turning the shoulders. Finish a wave even if a
    // player walks on, but never start another just because they linger.
    result.focus += (Number(watching) - result.focus) * (1 - Math.exp(-(watching ? 10 : 6) * dt))
    if (result.focus < 0.001) result.focus = 0
    const hello = t - greeted
    result.wave = smooth(hello / 0.36) * smooth((1.63 - hello) / 0.37)
    result.sweep = result.wave ? Math.sin((hello - 0.35) * 11.6) * result.wave : 0
    const nod = stall ? (saleAge < 2 ? saleAge - 1.07 : hello - 0.52) : t - noticed - delay - 0.24
    result.nod = smooth(1 - Math.abs(nod) / 0.31)
    return result
  }
}
