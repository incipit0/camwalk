import { clamp, hireBerths, puntSeat, type Pose, type PuntPose } from '@camwalk/shared'
import { copyHull, type HireFleetState } from './hireFleet'
import { till, tread } from './puntDeck'
import { overlapsGuide } from './puntSpace'
import { canFloat, puntClearance } from './puntWater'
import { reportStreetSound } from './sources'

type Hull = Pick<PuntPose, 'x' | 'z' | 'yaw'>
const starboard = (p: Pose, b: Hull) => (p.x - b.x) * Math.cos(b.yaw) - (p.z - b.z) * Math.sin(b.yaw)
const aft = (p: Pose, b: Hull) => (p.x - b.x) * Math.sin(b.yaw) + (p.z - b.z) * Math.cos(b.yaw)

const moored = (b: Hull & { id: number }) => b.x === hireBerths[b.id].x && b.z === hireBerths[b.id].z
const bowFirst = (b: PuntPose) => Math.cos(b.yaw - hireBerths[b.id].yaw) > 0

const tuckSeconds = 0.85

function overShoulder(p: Pose, b: PuntPose, reach = 2.5, margin = 3) {
  return puntClearance(p.x + reach * Math.sin(b.yaw), p.z + reach * Math.cos(b.yaw), margin) < Infinity
}

// Allow room for the pole ahead and for the shoulder view astern. Look
// further back in reverse. Half a metre of extra space while tucked keeps
// small corrections at the edge from repeatedly lifting the pole.
function underArch(p: Pose, b: PuntPose) {
  const margin = 3 + 0.5 * b.low
  const reach = 2.5 + tuckSeconds * Math.max(0, -b.speed)
  return (
    puntClearance(p.x, p.z, Math.max(margin, 2.2 + 0.5 * b.speed)) < Infinity ||
    overShoulder(p, b, reach, margin)
  )
}

// Stand smoothly from the current tuck, even looking to one side. The
// shoulder arm must level out as it rises to clear the arch. Keep small
// look adjustments relative to the moving view. A deliberate look away
// (over two degrees) cancels the assist.
const defaultView = { yaw: 0, rest: 0.05, slope: 0.26 }
const releaseViews = new WeakMap<PuntPose, typeof defaultView>()
const lookLimit = Math.PI / 90
const facingLimit = Math.cos(lookLimit)
function releaseArc(p: Pose, b: PuntPose) {
  if (!b.low) return
  const view = b.control ? defaultView : releaseViews.get(b)
  if (!view) return
  const error = p.pitch - (view.rest - view.slope * b.low)
  // With the pole already in hand only reverse an exact match. Otherwise
  // a normal approach would start tilting the camera near full tuck.
  if (Math.abs(error) < (b.control ? 1e-6 : lookLimit) && Math.cos(p.yaw - b.yaw - view.yaw) > facingLimit)
    return view
  // A rising camera can cross the chosen pitch again a few ticks later.
  // Once the player takes over, leave their view alone for this release.
  if (!b.control) releaseViews.delete(b)
}

const steppingAside = new WeakSet<PuntPose>()
const passingSide = -0.34

// Bring the last few feet alongside when the player lets go of the pole.
// Accept either end first, but only in the open slot opposite the gate.
function canMoor(b: PuntPose, fleet?: HireFleetState) {
  const home = hireBerths[b.id]
  return (
    Math.abs(Math.cos(b.yaw - home.yaw)) > 0.91 &&
    Math.hypot(b.x - home.x, b.z - home.z) < 1.6 &&
    clear(b.id, home.x, home.z, home.yaw, fleet)
  )
}

function stand(p: Pose, boat: PuntPose, x: number, z: number) {
  p.x = boat.x + x * Math.cos(boat.yaw) + z * Math.sin(boat.yaw)
  p.z = boat.z - x * Math.sin(boat.yaw) + z * Math.cos(boat.yaw)
  const deck = clamp(1 + Math.max(z - tread.stern, tread.bow - z) / tread.run, 0, 1)
  const landing = clamp((Math.abs(z) - 3.55) / 0.45, 0, 1)
  p.y = tread.floor + (till.height - tread.floor) * deck - (till.height - hireBerths[boat.id].height) * landing
}

const bowRow = puntSeat(2).z
const sternRow = puntSeat(0).z

function freeSeat(p: Pose, b: PuntPose, fleet?: HireFleetState) {
  const row = aft(p, b)
  const side = starboard(p, b) > 0.001 ? 1 : 0
  const first = row > 0 ? side : side + 2
  if (Math.abs(row - (row > 0 ? sternRow : bowRow)) > 0.97) return
  const seats = fleet?.hulls[b.id].seats
  if (!seats?.[first]) return first
  if (!seats[first ^ 1]) return first ^ 1
}

export function puntMode(p: Pose, fleet?: HireFleetState) {
  const b = p.punt
  if (!b) return
  if (b.control) {
    if (moored(b)) return bowFirst(b) ? 'launch' : 'helm'
    return canMoor(b, fleet) ? 'moor' : 'helm'
  }
  if (b.seat !== undefined) return 'seated'
  const driver = fleet?.hulls[b.id].driver
  const z = aft(p, b)
  if (z >= 2 && z <= 3.75 && (!driver || driver === fleet?.me)) return moored(b) ? 'berth' : 'till'
  if (freeSeat(p, b, fleet) !== undefined) return 'sit'
  if (driver && driver !== fleet?.me) return 'riding'
  return moored(b) && bowFirst(b) ? 'bow' : 'deck'
}

export type PuntMode = ReturnType<typeof puntMode>

export function puntReadyForShore(b: PuntPose, fleet?: HireFleetState) {
  const hull = fleet?.hulls[b.id]
  // Releasing the pole stops the hull in place. Passengers jump from a
  // stopped punt, but the driver can tie up while still drifting alongside.
  const speedLimit = b.control ? 0.75 : 0.15
  return Math.abs(b.speed) <= speedLimit && (!hull?.driver || hull.driver === fleet?.me)
}

export function canMoorByBank(
  p: Pose,
  b: PuntPose,
  reachesShore: (from: Pick<Pose, 'x' | 'y' | 'z'>) => boolean
) {
  const from = { ...p }
  for (const z of [till.z, -3.35, 0, 3.35]) {
    stand(from, b, 0, z)
    if (reachesShore(from)) return true
  }
  return false
}

function releasePole(p: Pose, b: PuntPose) {
  b.control = false
  b.speed = b.drive = b.steer = b.phase = b.stroke = 0
  if (b.low > 0 && overShoulder(p, b)) {
    // Cap the correction on a partial tuck and leave upward views alone.
    const slope = clamp((defaultView.rest - p.pitch) / b.low, 0, 0.55)
    releaseViews.set(b, { yaw: p.yaw - b.yaw, rest: p.pitch + slope * b.low, slope })
  }
}

// A tab can sleep between taking the pole and sending the claim. If another
// rider won, join their moving deck before a stroke or release can rewind it.
function yieldToDriver(p: Pose, b: PuntPose, fleet?: HireFleetState) {
  if (!fleet?.lostClaim(b)) return false
  releasePole(p, b)
  fleet.aboard(p, b)
  // Leave room for both the punter and the sidestep after a release.
  stand(p, b, 0, tread.stern + 0.25)
  return true
}

export function togglePunt(p: Pose, fleet?: HireFleetState) {
  const b = p.punt
  if (!b || yieldToDriver(p, b, fleet)) return
  const mode = puntMode(p, fleet)
  if (b.seat !== undefined) {
    const seat = puntSeat(b.seat)
    delete b.seat
    p.seated = false
    stand(p, b, 0, seat.z)
    return
  }
  if (mode === 'sit') {
    b.low = 0
    b.seat = freeSeat(p, b, fleet)!
    const seat = puntSeat(b.seat)
    stand(p, b, seat.x, seat.z)
    p.seated = true
    p.yaw = p.bodyYaw = b.yaw + seat.yaw
    // Start close to level so the shoulder camera clears Silver Street.
    p.pitch = 0.02
    return
  }
  const arc = releaseArc(p, b)
  if (b.control) {
    if (mode === 'moor') {
      const home = hireBerths[b.id]
      const yaw = bowFirst(b) ? home.yaw : home.yaw + Math.PI
      p.yaw += Math.atan2(Math.sin(yaw - b.yaw), Math.cos(yaw - b.yaw))
      b.x = home.x
      b.z = home.z
      b.yaw = yaw
    }
    releasePole(p, b)
    if (fleet) {
      const hull = fleet.hulls[b.id]
      copyHull(hull, b)
      hull.expectedDriverPose = undefined
      hull.pole = undefined
      hull.localDriver = false
      if (hull.riders.some((id) => id !== fleet.me)) steppingAside.add(b)
    }
  } else {
    if (mode !== 'till' && mode !== 'berth') return
    steppingAside.delete(b)
    releaseViews.delete(b)
    p.yaw = b.yaw
    p.pitch = -0.21
    b.control = true
  }
  stand(p, b, till.x, till.z)
  if (b.control && underArch(p, b)) {
    // A quick retake can reverse the rise, but the shaft must fit at once.
    b.low = arc ? Math.max(0.6, b.low) : 1
    if (arc) p.pitch = defaultView.rest - defaultView.slope * b.low
  }
  p.bodyYaw = b.yaw
  fleet?.aboard(p, b)
}

function clear(id: number, x: number, z: number, yaw: number, fleet?: HireFleetState, from?: Hull) {
  return canFloat(x, z, yaw, id, fleet?.hulls, from) && !overlapsGuide(x, z, yaw)
}

function stroke(
  p: Pose,
  b: PuntPose,
  push: number,
  turn: number,
  dt: number,
  fleet: HireFleetState | undefined,
  sprinting: boolean
) {
  // Holding walk-forward while taking the pole must not nudge the bow
  // into the landing and close boarding for the next passenger.
  if (moored(b) && (bowFirst(b) ? push > 0 : push < 0)) push = 0
  // A tap completes a stroke. Only the planted part adds thrust. During
  // recovery the punt coasts, and steering trails the pole like a rudder.
  const drive = Math.abs(push) > 0.12 ? Math.sign(push) : 0
  if (drive && (!b.drive || b.drive !== drive)) {
    b.drive = drive
    b.phase = b.stroke = 0
  }
  if (b.drive) {
    b.phase += dt / 2.1
    if (b.phase >= 1) {
      b.phase = b.stroke = 0
      b.drive = 0
    } else if (b.phase < 0.53) {
      const effort = Math.sin((Math.PI * b.phase) / 0.53)
      const thrust = b.drive > 0 ? 2.55 : -1.97
      const boost = sprinting && drive ? 1.8 : 1
      b.speed += thrust * boost * effort * dt
    }
  }
  b.steer += (clamp(turn, -1, 1) - b.steer) * (1 - Math.exp(-10 * dt))
  if (Math.abs(b.steer) < 0.001) b.steer = 0
  if (!b.steer) return
  // A/D push the stern left/right. With the bow along -Z, pushing the
  // stern left decreases yaw and turns the bow clockwise.
  const delta = 0.74 * b.steer * dt
  if (clear(b.id, b.x, b.z, b.yaw + delta, fleet, b)) {
    b.yaw += delta
    p.yaw += delta
  }
}

function embark(p: Pose, id: number, boat: Hull) {
  p.punt = {
    id,
    x: boat.x,
    z: boat.z,
    yaw: boat.yaw,
    control: false,
    phase: 0,
    stroke: 0,
    drive: 0,
    steer: 0,
    speed: 0,
    low: 0,
  }
  return p.punt
}

const west = Math.min(...hireBerths.map((b) => b.x)) - 5
const east = Math.max(...hireBerths.map((b) => b.x)) + 5
const north = Math.min(...hireBerths.map((b) => b.z)) - 5
const south = Math.max(...hireBerths.map((b) => b.z)) + 5

function board(p: Pose, dx: number, dz: number, fleet?: HireFleetState) {
  if ((!dx && !dz) || p.x < west || p.x > east || p.z < north || p.z > south) return
  for (const [id, home] of hireBerths.entries()) {
    if (Math.abs(p.x - home.x) > 5 || Math.abs(p.z - home.z) > 5 || Math.abs(p.y - home.height) > 0.18) continue
    // The landing stays at the home bow even after a stern-first return.
    const forward = -aft(p, home)
    if (
      forward < 3.7 ||
      forward > 4.23 ||
      Math.abs(starboard(p, home)) > 0.59 ||
      dx * Math.sin(home.yaw) + dz * Math.cos(home.yaw) <= 0.05
    )
      continue
    const boat = fleet?.hulls[id]
    // A waiting passenger can step onto an occupied punt until it leaves.
    if (!boat || moored(boat)) return embark(p, id, boat ?? home)
  }
}

// An empty boat can be recovered before its return timer runs out.
// Only transfer at touching ends, by deliberately walking past the end.
function crossDeck(p: Pose, b: PuntPose, dir: number, fleet: HireFleetState) {
  for (const boat of fleet.hulls) {
    if (boat.id === b.id || boat.speed || moored(boat) || (boat.x - p.x) ** 2 + (boat.z - p.z) ** 2 > 4.6 ** 2)
      continue
    const z = aft(p, boat),
      x = starboard(p, boat)
    if (Math.abs(z) < 3.55 || Math.abs(z) > 4.46 || Math.abs(x) > 0.56) continue
    if (dir * z * Math.cos(b.yaw - boat.yaw) > 0) continue
    const next = embark(p, boat.id, boat)
    stand(p, next, x, Math.sign(z) * 3.34)
    return
  }
}

// Fixed-step local deck movement. Rapier owns the shore and the pontoons.
// The hull positions are shared by everyone aboard, including on foot.
export function updatePunt(
  p: Pose,
  dx: number,
  dz: number,
  push: number,
  turn: number,
  dt: number,
  fleet?: HireFleetState,
  sprinting = false
) {
  const boarding = !p.punt
  const b = p.punt ?? board(p, dx, dz, fleet)
  if (!b) return
  if (yieldToDriver(p, b, fleet)) return 'aboard'
  if (!b.control) fleet?.aboard(p, b)
  if (b.seat !== undefined) return 'aboard'
  const c = Math.cos(b.yaw),
    s = Math.sin(b.yaw)
  let x = starboard(p, b),
    z = aft(p, b)
  if (b.control) stroke(p, b, push, turn, dt, fleet, sprinting)
  else {
    const step = dt * Math.min(1, 1.95 / Math.hypot(dx, dz))
    const end = moored(b) ? (bowFirst(b) ? -1 : 1) : 0
    let next = clamp(z + (dx * s + dz * c) * step, end < 0 ? -4.25 : -3.38, end > 0 ? 4.25 : 3.38)
    let side = x + (dx * c - dz * s) * step
    // Make room as soon as the pole is released on a shared trip.
    // Walking away takes precedence over the short shuffle to port.
    if (steppingAside.has(b)) {
      if (dx || dz) steppingAside.delete(b)
      else {
        side = Math.max(passingSide, x - 1.5 * dt)
        next = Math.min(till.z + 0.3, z + 0.75 * dt)
        if (side === passingSide) steppingAside.delete(b)
      }
    }
    // The cushion backs start 26 cm from centre. Funnel the boots into
    // that gap before each row, leaving room to choose either seat.
    const row = Math.min(Math.abs(next - bowRow), Math.abs(next - sternRow))
    const width = Math.min(
      next > tread.stern || next < tread.bow ? 0.44 : 0.23,
      0.045 + 0.47 * Math.max(0, row - 0.83)
    )
    const driver = fleet?.hulls[b.id].driver
    if (driver && driver !== fleet?.me) {
      // Pass the punter on the left. A mid-deck handover can put a new
      // driver right beside us, so ease out of their way over several steps.
      const limit = Math.max(passingSide, (Math.abs(next - till.z) - 0.83) * 0.5)
      side = Math.min(side, Math.max(limit, x - 1.5 * dt))
    }
    side = clamp(side, -width, width)
    if ((dx || dz) && Math.hypot(side - x, next - z) > 0.0001)
      p.bodyYaw = b.yaw + Math.atan2(x - side, z - next)
    x = side
    z = next
    if (!end && !b.speed && fleet && Math.abs(z) >= 3.379 && (dx * s + dz * c) * z > 1)
      crossDeck(p, b, Math.sign(z), fleet)
    if (p.punt !== b) return 'aboard'
    if (end * z >= 4.24) {
      stand(p, b, x, z)
      p.punt = undefined
      return 'landed'
    }
  }
  if (b.control && b.speed) {
    b.speed *= Math.exp(-(0.22 + Math.abs(b.speed) * 0.135) * dt)
    const distance = Math.abs(b.speed) < 0.015 ? 0 : b.speed * dt
    const nx = b.x - distance * Math.sin(b.yaw),
      nz = b.z - distance * Math.cos(b.yaw)
    if (distance && clear(b.id, nx, nz, b.yaw, fleet, b)) {
      b.x = nx
      b.z = nz
      if (b.drive) b.stroke += Math.abs(distance)
      reportStreetSound('punt', b.x, b.z, Math.abs(b.speed))
    } else b.speed = 0
  }
  if (b.control) {
    stand(p, b, till.x, till.z)
    p.bodyYaw = b.yaw
    fleet?.aboard(p, b)
  } else stand(p, b, x, z)
  if (b.control || b.low) {
    const down = b.control && underArch(p, b)
    if (b.low !== (down ? 1 : 0)) {
      const arc = !b.control || down ? releaseArc(p, b) : undefined
      // Recover the phase from the existing pose, so a reversal can run
      // the same half-cosine back without resetting or storing a timer.
      const phase = Math.acos(1 - 2 * b.low) / Math.PI
      const next = clamp(phase + (down ? dt : -dt) / tuckSeconds, 0, 1)
      const low = 0.5 - 0.5 * Math.cos(next * Math.PI)
      if (arc) p.pitch += (b.low - low) * arc.slope
      b.low = low
    }
  }
  return boarding ? 'boarded' : 'aboard'
}
