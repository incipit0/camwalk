import type { Vec2 } from '../../geo'
import { rigid, type Kit } from '../kit'
import { coat } from './homeFinish'
import { balustrade } from './homeModern'
import type { HomePlan } from './homePlan'
import { pave } from './placeParts'

const iron = '#2f3438'
export const buff = coat('gault:#b8a48b').tint,
  brown = coat('brick:#6b5a50').tint

/** Paving in steps between two lines, each from the same end, so that it follows the ground. */
export function* apron(k: Kit, near: [Vec2, Vec2], far: [Vec2, Vec2], y: number, finish: string) {
  const d = Math.hypot(near[1][0] - near[0][0], near[1][1] - near[0][1]),
    n = Math.ceil(d / 5)
  const at = ([a, b]: [Vec2, Vec2], i: number): Vec2 => [
    a[0] + ((b[0] - a[0]) * i) / n,
    a[1] + ((b[1] - a[1]) * i) / n,
  ]
  for (let i = 0; i < n; i++) {
    pave(k, [at(near, i), at(near, i + 1), at(far, i + 1), at(far, i)], y, finish)
    if (i % 4 === 3) yield
  }
}

/** Paint in the frame of a house: X from the left of its front, Z out of it, Y from its floor. */
function facing(k: Kit, { frame, datum }: HomePlan, paint: () => void) {
  rigid(k, datum, () => k.at(frame.x, 0, frame.z, Math.atan2(-frame.dz, frame.dx), paint))
}

/** Rainwater pipe. Two hoppers join above the pipe of a pair of houses. */
function downpipe(k: Kit, x: number, z: number, top: number, pair: boolean) {
  const fork = top - (pair ? 0.95 : 0.5)
  k.box(x, fork / 2 + 0.05, z, 0.075, fork - 0.1, 0.07, iron)
  for (const s of pair ? [-1, 1] : [0]) {
    if (s) k.rod(x, fork - 0.02, z, x + s * 0.4, top - 0.52, z, 0.036, iron, 6)
    k.box(x + s * 0.4, top - 0.42, z + 0.02, 0.2, 0.2, 0.15, iron)
  }
}

/**
 * Railing, pipes and brick courses on the half of a narrow house which stands forward.
 * The kit has them for the main wall only.
 */
export function forwardHalf(k: Kit, plan: HomePlan, top: number) {
  const right = plan.door > plan.wide / 2
  // The front wall of that half. Stores beside it are lower.
  const [front] = plan.wings
    .filter((wing) => (wing.wing?.eaves ?? 0) > 6 && !wing.wing?.open)
    .flatMap((wing) => wing.edges)
    .filter(({ p, q }) => p[1] < -0.5 && q[1] < -0.5)
  if (!front) return
  const [l, r] = [front.p[0], front.q[0]].sort((a, b) => a - b),
    out = -Math.min(front.p[1], front.q[1]),
    x = l + (r - l) * (right ? 0.58 : 0.42)
  facing(k, plan, () => {
    balustrade(k, x - 0.56, x + 0.56, 3.05, out + 0.08, iron, 1.08)
    for (const s of [-1, 1])
      for (const y of [3.2, 4.05]) k.box(x + s * 0.54, y, out + 0.04, 0.03, 0.03, 0.1, iron)
    // The right-hand house of a pair draws the pipe on the party line.
    const [left, next] = plan.joined
    if (right) downpipe(k, left ? l : 0.3, out + 0.05, top, !!left)
    else if (!next) downpipe(k, plan.wide - 0.3, out + 0.05, top, false)
    if (top < 8) return
    for (let i = 0; i < 13; i++) k.box(x, 6.1 + i * 0.17, out + 0.012, 1.35, 0.07, 0.035, buff)
  })
}

/** Railing round the terrace behind the top storey. */
export function terraceRail(k: Kit, plan: HomePlan, from: number, back: number) {
  facing(k, plan, () => {
    k.at(plan.wide, 0, -back + 0.1, Math.PI, () => balustrade(k, 0, plan.wide, 6.38, 0, iron, 1.05))
    plan.joined.forEach((neighbour, i) => {
      const x = i ? plan.wide - 0.1 : 0.1
      if (neighbour && i) return
      k.at(x, 0, -from, Math.PI / 2, () => balustrade(k, 0, back - from - 0.1, 6.38, 0, iron, 1.05))
    })
  })
}
