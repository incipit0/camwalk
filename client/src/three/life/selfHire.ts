import { clamp, hireBerths, puntSeat, type Pose, type PuntPose } from '@camwalk/shared'
import { copyHull, ride, type HireFleetState } from './hireFleet'
import { overlapsGuide } from './puntSpace'
import { canFloat, puntClearance } from './puntWater'
import { reportStreetSound } from './sources'

type Hull = Pick<PuntPose, 'x' | 'z' | 'yaw'>
const starboard = (p: Pose, b: Hull) => (p.x - b.x) * Math.cos(b.yaw) - (p.z - b.z) * Math.sin(b.yaw)
const aft = (p: Pose, b: Hull) => (p.x - b.x) * Math.sin(b.yaw) + (p.z - b.z) * Math.cos(b.yaw)

const moored = (b: Hull & { id: number }) => b.x === hireBerths[b.id].x && b.z === hireBerths[b.id].z
const bowFirst = (b: PuntPose) => Math.cos(b.yaw - hireBerths[b.id].yaw) > 0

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
  const deck = clamp(Math.max(z - 1.8, -z - 2.6) / 0.38, 0, 1)
  const landing = clamp((Math.abs(z) - 3.55) / 0.45, 0, 1)
  p.y = 0.115 + 0.285 * deck - (0.4 - hireBerths[boat.id].height) * landing
}

function freeSeat(p: Pose, b: PuntPose, fleet?: HireFleetState) {
  const row = aft(p, b)
  const side = starboard(p, b) > 0 ? 1 : 0
  const first = row > 0 ? side : side + 2
  if (Math.abs(row - puntSeat(first).z) > 0.97) return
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

export function togglePunt(p: Pose, fleet?: HireFleetState) {
  const b = p.punt
  if (!b) return
  const mode = puntMode(p, fleet)
  if (b.seat !== undefined) {
    const seat = puntSeat(b.seat)
    delete b.seat
    p.seated = false
    stand(p, b, 0, seat.z)
    return
  }
  if (mode === 'sit') {
    b.seat = freeSeat(p, b, fleet)!
    const seat = puntSeat(b.seat)
    stand(p, b, seat.x, seat.z)
    p.seated = true
    p.yaw = p.bodyYaw = b.yaw + seat.yaw
    p.pitch = -0.09
    return
  }
  if (b.control) {
    if (mode === 'moor') {
      const home = hireBerths[b.id]
      const yaw = bowFirst(b) ? home.yaw : home.yaw + Math.PI
      p.yaw += Math.atan2(Math.sin(yaw - b.yaw), Math.cos(yaw - b.yaw))
      b.x = home.x
      b.z = home.z
      b.yaw = yaw
    }
    b.control = false
    b.speed = b.drive = b.steer = b.phase = b.stroke = b.low = 0
    if (fleet) copyHull(fleet.hulls[b.id], b)
  } else {
    if (mode !== 'till' && mode !== 'berth') return
    p.yaw = b.yaw
    p.pitch = -0.21
    b.control = true
  }
  stand(p, b, 0.27, 2.86)
  p.bodyYaw = b.yaw
}

function clear(id: number, x: number, z: number, yaw: number, fleet?: HireFleetState, from?: Hull) {
  return canFloat(x, z, yaw, id, fleet?.hulls, from) && !overlapsGuide(x, z, yaw)
}

function stroke(p: Pose, b: PuntPose, push: number, turn: number, dt: number, fleet?: HireFleetState) {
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
      b.speed += (b.drive > 0 ? 2.55 : -1.97) * effort * dt
    }
  }
  b.steer += (clamp(turn, -1, 1) - b.steer) * (1 - Math.exp(-10 * dt))
  if (Math.abs(b.steer) < 0.001) b.steer = 0
  if (!b.steer) return
  const delta = -0.74 * b.steer * dt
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
  fleet?: HireFleetState
) {
  const boarding = !p.punt
  const b = p.punt ?? board(p, dx, dz, fleet)
  if (!b) return
  if (fleet && !b.control) ride(p, b, fleet.hulls[b.id])
  if (b.seat !== undefined) return 'aboard'
  const c = Math.cos(b.yaw),
    s = Math.sin(b.yaw)
  let x = starboard(p, b),
    z = aft(p, b)
  if (b.control) stroke(p, b, push, turn, dt, fleet)
  else {
    const step = dt * Math.min(1, 1.95 / Math.hypot(dx, dz))
    const end = moored(b) ? (bowFirst(b) ? -1 : 1) : 0
    const next = clamp(z + (dx * s + dz * c) * step, end < 0 ? -4.25 : -3.38, end > 0 ? 4.25 : 3.38)
    const width = next > 2 || next < -2.8 ? 0.44 : 0.23
    const driver = fleet?.hulls[b.id].driver
    const occupied = next > 2.35 && next < 3.49 && driver && driver !== fleet?.me
    const side = clamp(x + (dx * c - dz * s) * step, -width, occupied ? -0.23 : width)
    if (Math.hypot(side - x, next - z) > 0.0001) p.bodyYaw = b.yaw + Math.atan2(x - side, z - next)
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
    stand(p, b, 0.27, 2.86)
    p.bodyYaw = b.yaw
    if (fleet) copyHull(fleet.hulls[b.id], b)
    const under = puntClearance(p.x, p.z, 3) < Infinity
    b.low = clamp(b.low + (under ? dt : -dt) * 2.7, 0, 1)
  } else stand(p, b, x, z)
  return boarding ? 'boarded' : 'aboard'
}
