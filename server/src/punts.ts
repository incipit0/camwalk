import {
  area,
  clamp,
  hireBerths,
  hullGap,
  inStreetView,
  puntArrival,
  puntReturnMs,
  puntSeat,
  puntTread,
  type Player,
  type Pose,
  type PuntPose,
  type PuntState,
  type Room,
} from '@camwalk/shared'

type Hull = Pick<PuntState, 'id' | 'x' | 'z' | 'yaw' | 'speed'>
type Boat = {
  hull: Hull
  crew: Set<Player>
  timer?: ReturnType<typeof setTimeout>
  due?: boolean
}
const angle = (r: number) => Math.atan2(Math.sin(r), Math.cos(r))
const distance = (a: Pick<Pose, 'x' | 'z'>, b: Pick<Pose, 'x' | 'z'>) => Math.hypot(a.x - b.x, a.z - b.z)

function cleanPunt(p: PuntPose, point: Pose): PuntPose | undefined {
  if (
    !Number.isInteger(p.id) ||
    !hireBerths[p.id] ||
    typeof p.control !== 'boolean' ||
    (p.seat !== undefined && (!Number.isInteger(p.seat) || p.seat < 0 || p.seat >= 4 || p.control)) ||
    ![p.x, p.z, p.yaw, p.phase, p.stroke, p.drive, p.steer, p.low, p.speed].every(Number.isFinite) ||
    distance(p, point) > 4.4
  )
    return
  const s = Math.sin(p.yaw),
    c = Math.cos(p.yaw)
  const x = (point.x - p.x) * c - (point.z - p.z) * s
  const z = (point.x - p.x) * s + (point.z - p.z) * c
  if (Math.abs(x) > 0.6 || Math.abs(z) > 4.3 || (p.control && (z < 2 || z > 3.75))) return
  return {
    id: p.id,
    seat: p.seat,
    x: p.x,
    z: p.z,
    yaw: angle(p.yaw),
    phase: clamp(p.phase, 0, 1),
    stroke: clamp(p.stroke, 0, 10),
    drive: clamp(p.drive, -1, 1),
    steer: clamp(p.steer, -1, 1),
    low: clamp(p.low, 0, 1),
    control: p.control,
    speed: clamp(p.speed, -4, 4),
  }
}

// A passenger sends their position relative to their last view of the hull.
// Preserve that offset even if a steering packet was processed in between.
function anchor(point: Pose, hull: Hull) {
  const p = point.punt!
  const turn = angle(hull.yaw - p.yaw)
  point.yaw = angle(point.yaw + turn)
  if (p.seat !== undefined) {
    const seat = puntSeat(p.seat)
    const s = Math.sin(hull.yaw),
      c = Math.cos(hull.yaw)
    point.x = hull.x + seat.x * c + seat.z * s
    point.z = hull.z - seat.x * s + seat.z * c
    point.y = puntTread.floor
    point.bodyYaw = angle(hull.yaw + seat.yaw)
  } else {
    const s = Math.sin(turn),
      c = Math.cos(turn)
    const x = point.x - p.x,
      z = point.z - p.z
    point.x = hull.x + x * c + z * s
    point.z = hull.z - x * s + z * c
    if (point.bodyYaw !== undefined) point.bodyYaw = angle(point.bodyYaw + turn)
  }
  Object.assign(p, hull)
}

export function hireFleet(changed: () => void) {
  // Idle boats at their original moorings need no server objects or packets.
  const fleet = new Map<number, Boat>()
  const aboard = new Map<Player, Boat>()
  function berth(id: number) {
    const { x, z, yaw } = hireBerths[id]
    const boat: Boat = { hull: { id, x, z, yaw, speed: 0 }, crew: new Set() }
    fleet.set(id, boat)
    return boat
  }
  function remove(boat: Boat) {
    clearTimeout(boat.timer)
    fleet.delete(boat.hull.id)
  }
  function board(player: Player, boat: Boat) {
    clearTimeout(boat.timer)
    boat.timer = undefined
    boat.due = false
    boat.crew.add(player)
    aboard.set(player, boat)
  }
  // If two empty punts have traded places, return them together once both
  // their timers have expired. A crew or a fresh vacancy blocks the group.
  function clearToReturn(boat: Boat, group: Set<Boat>): boolean {
    if (!boat.due) return false
    group.add(boat)
    const home = hireBerths[boat.hull.id]
    const c = Math.cos(home.yaw),
      s = Math.sin(home.yaw)
    for (const other of fleet.values()) {
      if (group.has(other)) continue
      const { x, z, yaw } = other.hull
      const gap = hullGap(home.x - x, home.z - z, c, s, Math.cos(yaw), Math.sin(yaw))
      if (gap <= 0 && !clearToReturn(other, group)) return false
    }
    return true
  }
  function returnAfter(boat: Boat, delay: number) {
    boat.timer = setTimeout(() => {
      boat.due = true
      const group = new Set<Boat>()
      if (!clearToReturn(boat, group)) return returnAfter(boat, 5000)
      for (const returning of group) remove(returning)
      changed()
    }, delay).unref()
  }
  function leave(player: Player) {
    const boat = aboard.get(player)
    if (!boat) return false
    aboard.delete(player)
    boat.crew.delete(player)
    const hull = boat.hull
    if (player.punt?.control) {
      hull.speed = 0
      for (const other of boat.crew) other.punt!.speed = 0
    }
    if (!boat.crew.size) {
      const home = hireBerths[hull.id]
      if (distance(home, hull) < 0.001 && Math.abs(angle(home.yaw - hull.yaw)) < 0.001) remove(boat)
      else returnAfter(boat, puntReturnMs)
    }
    return true
  }

  // Teleporting to a teammate is a passenger arrival, never a client
  // claim on the boat's position, pole or a seat. Validate before leaving.
  function meet(player: Player, point: Pose, friend?: Player) {
    const boat = friend && aboard.get(friend)
    if (!friend || friend === player || !boat || boat.hull.id !== point.punt?.id)
      return 'Your teammate is no longer on that punt.'
    if (point.seated || point.punt.control || point.punt.seat !== undefined)
      return 'Join the punt as a standing passenger first.'
    leave(player)
    board(player, boat)
    Object.assign(point, puntArrival(friend, player.slot))
    return true
  }

  // Return an error for the sender, or indicate a change to the crew list.
  // All checks run before giving up a previous boat, seat or pole.
  function move(player: Player, point: Pose) {
    if (!point.punt) return leave(player)
    const p = cleanPunt(point.punt, point)
    if (!p) return 'That position is outside the punt.'
    const old = aboard.get(player)
    const current = fleet.get(p.id)
    const home = hireBerths[p.id]
    const hull = current?.hull ?? home
    const entering = !old || current !== old
    if (entering) {
      if (distance(point, player) > 2 || distance(p, hull) > 0.6) return 'Move closer to the punt to board.'
      if (!old) {
        const gate = { x: home.x - 4.1 * Math.sin(home.yaw), z: home.z - 4.1 * Math.cos(home.yaw) }
        if (distance(home, hull) > 0.1 || distance(gate, point) > 0.95)
          return 'This punt has already left the landing.'
      } else if (player.punt?.control || player.seated || p.control || p.seat !== undefined)
        return 'Stand up and release the pole before changing punts.'
    }
    const driving = !entering && !!player.punt?.control
    if (distance(p, hull) > 4.5 || (!driving && p.control && distance(p, hull) > 0.6))
      return 'The punt moved too far.'
    if (current && ((!driving && p.control) || (p.seat !== undefined && player.punt?.seat !== p.seat)))
      for (const rider of current.crew) {
        if (rider === player) continue
        if (p.control && rider.punt?.control) return 'Someone else is steering this punt.'
        if (p.seat !== undefined && rider.punt?.seat === p.seat)
          return 'That seat is taken. Try another cushion.'
      }
    if (entering) {
      if (old) leave(player)
      board(player, current ?? berth(p.id))
    }
    const boat = aboard.get(player)!
    const updated = entering || player.punt?.control !== p.control || player.punt?.seat !== p.seat
    point.punt = p
    point.seated = p.seat !== undefined
    if (driving) {
      Object.assign(boat.hull, { x: p.x, z: p.z, yaw: p.yaw, speed: p.control ? p.speed : 0 })
      for (const passenger of boat.crew) {
        if (passenger === player) continue
        anchor(passenger, boat.hull)
        passenger.zone = area(p.x, p.z)
      }
    }
    anchor(point, boat.hull)
    return updated
  }

  function snapshot(room: Room, viewer: Player): PuntState[] {
    const boats: PuntState[] = []
    for (const { hull, crew } of fleet.values()) {
      const state: PuntState = { ...hull, riders: [], seats: [null, null, null, null] }
      for (const member of crew) {
        if (!room.members.includes(member) && !inStreetView(member, viewer)) continue
        state.riders.push(member.id)
        if (member.punt?.control) state.driver = member.id
        if (member.punt?.seat !== undefined) state.seats[member.punt.seat] = member.id
      }
      boats.push(state)
    }
    return boats
  }

  function close() {
    for (const boat of fleet.values()) clearTimeout(boat.timer)
    fleet.clear()
    aboard.clear()
  }
  return {
    move,
    meet,
    leave,
    snapshot,
    close,
    riders: (player: Player) => aboard.get(player)?.crew,
  }
}
