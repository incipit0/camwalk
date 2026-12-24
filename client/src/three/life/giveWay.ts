import { allTrees } from '../../geo/trees'
import { cafe, chairs, fountain, marketFurniture } from '../CitySurface'
import { streetObstacles } from '../fixtures'
import { sidneyFurniture } from '../SidneyPaving'
import { nearest, streetAxes, streetClear } from '../streetPlan'
import { pedestrians } from './pedestrians'

type Point = { x: number; z: number }

// Share a lazy, flat index of point obstacles between walkers. Use the
// streetPlan cell size, padding each entry by the widest shoulder check.
const cell = (x: number) => Math.floor(x / 16)
function surroundings() {
  const fittings = new Map<number, number[]>()
  function add(x: number, z: number, r: number) {
    for (let i = cell(x - r - 1); i <= cell(x + r + 1); i++)
      for (let j = cell(z - r - 1); j <= cell(z + r + 1); j++) {
        const key = i * 2048 + j
        const bucket = fittings.get(key)
        if (bucket) bucket.push(x, z, r)
        else fittings.set(key, [x, z, r])
      }
  }
  for (const group of [streetObstacles, sidneyFurniture, marketFurniture])
    for (const { pos, r } of group) add(pos[0], pos[1], r)
  for (const { point } of allTrees) add(point[0], point[1], 0.22)
  for (const pos of cafe) add(pos[0], pos[1], 0.53)
  for (const { x, z } of chairs) add(x, z, 0.29)
  add(fountain[0], fountain[1], 2.32)
  const lanes = streetAxes.filter(
    (road) => road.id === 'w3993048' || road.id === 'w3993069' || road.tags.name === 'Silver Street'
  )
  return { fittings, lanes }
}
let cache: ReturnType<typeof surroundings> | undefined

// Keep a disc clear around the authored path, including where the walker
// turns. Reserve 30 cm for shoulders and 15 cm for the next few steps.
function space(x: number, z: number) {
  let radius = streetClear(x, z, 1) ? 1 : streetClear(x, z, 0.71) ? 0.71 : 0
  if (!radius) return 0
  const { fittings, lanes } = (cache ??= surroundings())
  const nearby = fittings.get(cell(x) * 2048 + cell(z))
  for (let i = 0; nearby && i < nearby.length; i += 3) {
    const r = nearby[i + 2]
    const d2 = (nearby[i] - x) ** 2 + (nearby[i + 1] - z) ** 2
    if (d2 < (radius + r) ** 2) radius = Math.sqrt(d2) - r
  }
  for (const { points } of lanes)
    for (let i = 1; i < points.length; i++) {
      const d2 = nearest(x, z, points[i - 1], points[i])
      if (d2 < (radius + 2) ** 2) radius = Math.sqrt(d2) - 2
    }
  return Math.max(0, radius - 0.45)
}

// A short local detour never changes the route clock or place in line.
// Return world offsets and the weight transfer for the existing skeleton.
export function giveWay(id: number, customer: boolean) {
  const plan = !customer && pedestrians[id]
  const offset = { x: 0, z: 0, stride: 0, lean: 0 }
  let then = -Infinity,
    side = 0,
    checkedX = Infinity,
    checkedZ = Infinity,
    room = 0

  return (t: number, pose: Point & { yaw: number; walk: number }, players?: readonly Point[], route = plan) => {
    const dt = t - then
    then = t
    if (dt < 0 || dt > 0.5) {
      side = offset.x = offset.z = offset.stride = offset.lean = 0
      return offset
    }
    if (!dt || (!players?.length && !side)) return offset
    const { x, z, yaw, walk } = pose
    const s = Math.sin(yaw),
      c = Math.cos(yaw)
    // The person blocking this lane can be different from the person
    // we're looking at, especially with two friends at a counter.
    let shift = 0,
      nearest = Infinity,
      lateral = 0,
      strength = 0
    for (let i = 0; players && i < players.length; i++) {
      const player = players[i]
      const dx = player.x - x,
        dz = player.z - z
      const d2 = dx * dx + dz * dz
      if (d2 > 6 || d2 >= nearest) continue
      const ahead = -dx * s - dz * c
      const across = dx * c - dz * s
      // Anticipate someone in the walking lane. A stationary shopper
      // waits until a player is within a step, including from behind.
      const weight = Math.min(1, (1.28 + walk - ahead) / 0.86, (ahead + 1.16 - walk * 0.52) / 0.49)
      if (weight > 0 && Math.abs(across) < 0.73) {
        nearest = d2
        lateral = across
        strength = weight
      }
    }
    if (strength) {
      const pair = route && route.lane ? Math.sign(route.lane * Math.cos(yaw - route.yaw)) : 0
      // Keep the chosen shoulder through small changes of heading.
      if (!side || side * lateral > 0.18)
        side = Math.abs(lateral) > 0.1 ? -Math.sign(lateral) : pair || (id % 2 ? 1 : -1)
      const limit = pair === -side ? 0.18 : customer ? 0.4 : 0.55
      shift = side * strength * Math.min(limit, 0.73 - Math.abs(lateral))
    }
    if (!side) return offset
    // Only check the surroundings while yielding and after actually
    // moving. A stationary queue keeps its clearance between encounters.
    if ((x - checkedX) ** 2 + (z - checkedZ) ** 2 > 0.14 ** 2) {
      checkedX = x
      checkedZ = z
      room = space(x, z)
    }
    const target = Math.max(-room, Math.min(room, shift))
    const dx = target * c - offset.x,
      dz = -target * s - offset.z
    const distance = Math.sqrt(dx * dx + dz * dz)
    if (!target && distance < 0.002) {
      side = offset.x = offset.z = offset.lean = offset.stride = 0
      return offset
    }
    const blend = Math.min(1 - Math.exp(-(target ? 8 : 6) * dt), (1.2 * dt) / (distance || 1))
    offset.x += dx * blend
    offset.z += dz * blend
    offset.stride = Math.min(1, (distance * blend) / dt)
    offset.lean = (dz * s - dx * c) * blend * (0.08 / dt)
    return offset
  }
}
