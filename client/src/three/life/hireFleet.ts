import { createContext } from 'react'
import { hireBerths, type Pose, type PuntPose, type PuntState } from '@camwalk/shared'

// Keep the driver's network target and their animated pole on the rendered
// hull only. copyHull deliberately copies just the four movement fields.
export type Hull = Pick<PuntPose, 'x' | 'z' | 'yaw' | 'speed'> & {
  driver?: string
  expectedDriverPose?: PuntPose
  pole?: PuntPose
  localDriver?: boolean
}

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
  const hulls: (PuntState & Hull)[] = hireBerths.map(({ x, z, yaw }, id) => ({
    id,
    x,
    z,
    yaw,
    speed: 0,
    riders: [],
    seats: [],
  }))
  const targets = new Map<number, { x: number; z: number; yaw: number; to: Hull }>()
  function follow(hull: PuntState, to: Hull) {
    const current = targets.get(hull.id)
    if (current) current.to = to
    else targets.set(hull.id, { x: hull.x, z: hull.z, yaw: hull.yaw, to })
  }
  let rider: Pose | undefined
  let claim: PuntPose | undefined
  let lost = false
  function lostClaim(b: PuntPose) {
    const driver = hulls[b.id].driver
    return (lost && claim === b) || (b.control && !!driver && driver !== me)
  }
  function aboard(p: Pose, b: PuntPose) {
    const hull = hulls[b.id]
    rider = p
    claim = b.control ? b : undefined
    lost = false
    if (b.control) {
      hull.localDriver = true
      hull.expectedDriverPose = undefined
      hull.pole = b
      copyHull(hull, b)
    } else ride(p, b, hull)
  }
  function sync(states: PuntState[]) {
    const active = new Map(states.map((b) => [b.id, b]))
    // Another rider can take and release the pole between two local frames.
    // An unowned snapshot alone may just acknowledge our own earlier release.
    const driver = claim && active.get(claim.id)?.driver
    if (driver) lost = driver !== me
    // A warp replaces the local pose. Drop its previous camera anchor.
    if (rider?.punt && !active.get(rider.punt.id)?.riders.includes(me)) rider = undefined
    for (const hull of hulls) {
      const state = active.get(hull.id)
      const continuing = state?.driver && state.driver === (hull.localDriver ? me : hull.driver)
      if (!continuing) {
        targets.delete(hull.id)
        hull.expectedDriverPose = undefined
        hull.pole = undefined
      }
      hull.localDriver = state?.driver === me
      if (state) {
        // A change of seat or zone sends a whole-fleet snapshot. Do not
        // jump a moving passenger to the latest network pose on that frame.
        if (!continuing) copyHull(hull, state)
        else if (!hull.localDriver) follow(hull, state)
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
    if (!b?.control || id === me) return
    const hull = hulls[b.id]
    if (hull?.driver !== id || hull.localDriver) return
    hull.expectedDriverPose = b
    follow(hull, b)
  }
  function advance(dt: number) {
    // A critically damped filter smooths the change in camera speed at
    // each ~20 Hz packet, without a separate playback buffer.
    const response = 28 * dt
    const decay = Math.exp(-response)
    const blend = 1 - decay
    const carry = response * decay
    for (const [id, mid] of targets) {
      const to = mid.to
      const b = hulls[id]
      const d = (b.x - to.x) ** 2 + (b.z - to.z) ** 2
      if (d > 25 || (d < 1e-7 && Math.abs(angle(to.yaw - b.yaw)) < 0.0001)) {
        copyHull(b, to)
        targets.delete(id)
      } else {
        const turn = angle(to.yaw - mid.yaw)
        b.x += (to.x - b.x) * blend - (to.x - mid.x) * carry
        b.z += (to.z - b.z) * blend - (to.z - mid.z) * carry
        b.yaw += angle(to.yaw - b.yaw) * blend - turn * carry
        mid.x += (to.x - mid.x) * blend
        mid.z += (to.z - mid.z) * blend
        mid.yaw += turn * blend
        b.speed = to.speed
      }
    }
  }
  function step(dt: number) {
    if (targets.size) advance(dt)
    // A render can send before the next physics tick. A losing claimant
    // must already be a passenger on the winner's deck in that packet.
    if (lost && claim) claim.control = false
    if (rider?.punt && !rider.punt.control) ride(rider, rider.punt, hulls[rider.punt.id])
  }
  return { hulls, sync, moved, step, aboard, lostClaim, me }
}

export type HireFleetState = ReturnType<typeof hireFleet>

// Rotate both a stationary passenger's feet and their view around the boat
// centre. An orbit or a step relative to the deck survives each turn.
export function ride(p: Pose, b: PuntPose, hull: Hull) {
  if (hull.yaw === b.yaw && hull.x === b.x && hull.z === b.z) {
    b.speed = hull.speed
    return
  }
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
  // Both socket listeners receive the same target. A previous punter can
  // still be rendered during a handover but cannot reclaim the water effect.
  const holdsPole = goal === hull.expectedDriverPose
  if (!b || b.id !== goal.id || b.control !== goal.control || b.seat !== goal.seat) {
    Object.assign(p, to, { punt: { ...goal } })
    ride(p, p.punt!, hull)
    if (holdsPole) hull.pole = p.punt
    return
  }
  if (holdsPole) hull.pole = b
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
