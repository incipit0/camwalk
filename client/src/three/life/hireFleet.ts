import { createContext } from 'react'
import { hireBerths, type Pose, type PuntPose, type PuntState } from '@camwalk/shared'

export type Hull = Pick<PuntPose, 'x' | 'z' | 'yaw' | 'speed'>

export const HireTraffic = createContext<readonly Hull[] | undefined>(undefined)

export function copyHull(to: Hull, from: Hull) {
  to.x = from.x
  to.z = from.z
  to.yaw = from.yaw
  to.speed = from.speed
}

export const angle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

// A single rendered transform per berth. Only the person holding the pole
// predicts motion. Everyone else rides the same interpolated transform.
export function hireFleet(me: string) {
  const hulls: PuntState[] = hireBerths.map(({ x, z, yaw }, id) => ({
    id,
    x,
    z,
    yaw,
    speed: 0,
    riders: [],
    seats: [],
  }))
  const targets = new Map<number, Hull>()
  function sync(states: PuntState[]) {
    targets.clear()
    const active = new Map(states.map((b) => [b.id, b]))
    for (const hull of hulls) {
      const state = active.get(hull.id)
      if (state) {
        const driving = hull.driver === me && state.driver === me
        if (!driving) copyHull(hull, state)
        hull.driver = state.driver
        hull.riders = state.riders
        hull.seats = state.seats
      } else {
        const { x, z, yaw } = hireBerths[hull.id]
        Object.assign(hull, { x, z, yaw, speed: 0, driver: undefined, riders: [], seats: [] })
      }
    }
  }
  function moved(id: string, p: Pose) {
    const b = p.punt
    if (b?.control && id !== me && hulls[b.id]?.driver === id) targets.set(b.id, b)
  }
  function step(dt: number) {
    if (!targets.size) return
    const blend = 1 - Math.exp(-15 * dt)
    for (const [id, to] of targets) {
      const b = hulls[id]
      const d = (b.x - to.x) ** 2 + (b.z - to.z) ** 2
      if (d > 25 || (d < 1e-7 && Math.abs(angle(to.yaw - b.yaw)) < 0.0001)) {
        copyHull(b, to)
        targets.delete(id)
      } else {
        b.x += (to.x - b.x) * blend
        b.z += (to.z - b.z) * blend
        b.yaw += angle(to.yaw - b.yaw) * blend
        b.speed = to.speed
      }
    }
  }
  return { hulls, sync, moved, step, me }
}

export type HireFleetState = ReturnType<typeof hireFleet>

// Rotate both a stationary passenger's feet and their view around the boat
// centre. An orbit or a step relative to the deck survives each turn.
export function ride(p: Pose, b: PuntPose, hull: Hull) {
  const delta = angle(hull.yaw - b.yaw)
  const dx = p.x - b.x,
    dz = p.z - b.z
  const c = Math.cos(delta),
    s = Math.sin(delta)
  p.x = hull.x + dx * c + dz * s
  p.z = hull.z + dz * c - dx * s
  p.bodyYaw = (p.bodyYaw ?? p.yaw) + delta
  p.yaw += delta
  copyHull(b, hull)
}

// Actor packets and boat packets can arrive at different times. Interpolate
// footsteps in deck space so a passenger never lags behind a turning boat.
export function rideVisitor(p: Pose, to: Pose, hull: Hull, blend: number) {
  const goal = to.punt!
  const b = p.punt
  if (!b || b.id !== goal.id || b.control !== goal.control || b.seat !== goal.seat) {
    Object.assign(p, to, { punt: { ...goal } })
    ride(p, p.punt!, hull)
    return
  }
  ride(p, b, hull)
  const turn = angle(hull.yaw - goal.yaw)
  const dx = to.x - goal.x,
    dz = to.z - goal.z
  const c = Math.cos(turn),
    s = Math.sin(turn)
  p.x += (hull.x + dx * c + dz * s - p.x) * blend
  p.z += (hull.z + dz * c - dx * s - p.z) * blend
  p.y += (to.y - p.y) * blend
  p.yaw += angle(to.yaw + turn - p.yaw) * blend
  p.pitch += (to.pitch - p.pitch) * blend
  p.bodyYaw = (to.bodyYaw ?? to.yaw) + turn
  const reset = b.drive !== goal.drive || goal.phase < b.phase
  b.drive = goal.drive
  b.phase += (goal.phase - b.phase) * (reset ? 1 : blend)
  b.stroke += (goal.stroke - b.stroke) * (reset ? 1 : blend)
  b.steer += (goal.steer - b.steer) * blend
  b.low += (goal.low - b.low) * blend
}
