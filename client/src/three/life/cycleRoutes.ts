import { Box3, Vector3 } from 'three'
import { region } from '../../geo/region'
import { bridgeSection } from '../bridgeProfile'
import { streetAxes } from '../streetPlan'

// Camcycle's city map and Autumn 2026 p28 show two-way cycling on King's Parade.
// https://www.camcycle.org.uk/files/resources/citycentre/CityCentreMap.pdf
// https://www.camcycle.org.uk/images/blog/Camcycle-Autumn2026.pdf#page=28
// The 2016 appraisal shows mixed traffic on the narrow lanes by the bridge.
// https://greatercambridgeplanning.org/media/1502/historic-core-appraisal-2016-garret-hostel-lane.pdf#page=2
// Follow the rendered street axes. Rider numbers, left offsets, speeds (m/s)
// and turnbacks before junctions are estimates. No crossing of Queen's Road.
const routes = [
  { ways: ['w3993048', 'w3993069'], name: "King's Parade", offset: 1.1, pace: 3.8, count: 8 },
  {
    ways: ['w143623495', 'w143623493', 'w1243707570', 'w143623494'],
    name: 'Garret Hostel Lane',
    offset: 0.76,
    pace: 4.3,
    count: 6,
  },
  { ways: ['w42691276'], name: "Burrell's Walk", offset: 0.79, pace: 4.6, count: 4 },
  // Only marked cycleways beyond the centre. Leave space for Reality Checkpoint
  // where the two diagonals cross on Parker's Piece.
  // https://democracy.cambridge.gov.uk/documents/s21213/PP%20Cambridge%20Rules%20Public%20Art%20Commission%20Project%20Appraisal_FINAL%20Oct%2013.pdf#page=16
  { ways: ['w3986760', 'w584422381'], name: "Parker's Piece", offset: 0.81, pace: 4.3, count: 6 },
  { ways: ['w3992975'], name: 'Jesus Green', offset: 0.74, pace: 4.4, count: 4 },
  { ways: ['w1210617018', 'w923185429'], name: 'Coton Path', offset: 0.75, pace: 5.1, count: 6 },
  { ways: ['w83030632'], name: 'New Bit', offset: 0.68, pace: 4.2, count: 4 },
]

type Location = { x: number; z: number }

function route({ ways, name, offset, pace, count }: (typeof routes)[number]) {
  const line: Vector3[] = []
  // Match the visible surfaces in WestPaving, Streets and Region.
  const floor: Record<string, number> = {
    w42691276: 0.017,
    w143623495: 0.015,
    w143623494: 0.009,
    w1243707570: 0.009,
  }
  for (const id of ways) {
    const way = streetAxes.find((f) => f.id === id) ?? region.roads.find((f) => f.id === id)!
    const points = id === 'w3993048' ? [...way.points].reverse() : way.points
    if (way.tags.bridge) {
      // Follow the same twenty deck sections as the actual bridge, including
      // both landings. Sample each wheel separately so it crests naturally.
      const { point, height } = bridgeSection(way)
      line.at(-1)!.y = height(0)
      for (let i = 1; i <= 20; i++) {
        const [x, z] = point(i / 20, 0)
        line.push(new Vector3(x, height(i / 20), z))
      }
    } else {
      const y = floor[id] ?? (way.tags.highway === 'cycleway' ? -0.017 : -0.008)
      for (const [x, z] of points.slice(line.length ? 1 : 0)) line.push(new Vector3(x, y, z))
    }
  }
  // Turn well before the bus lane on Silver Street, the signal poles at
  // Burrell's Walk and the busy entrances to the commons.
  function trim(m: number) {
    while (line[0].distanceTo(line[1]) <= m) {
      m -= line[0].distanceTo(line[1])
      line.shift()
    }
    line[0].lerp(line[1], m / line[0].distanceTo(line[1]))
  }
  trim(6)
  line.reverse()
  trim(16)
  line.reverse()

  const lane: Vector3[] = []
  const distances: number[] = []
  let length = 0
  function add(p: Vector3) {
    if (lane.length) length += p.distanceTo(lane.at(-1)!)
    lane.push(p)
    distances.push(length)
  }
  // Smooth corners locally, without bowing long straight sections into the
  // footway. Ease out to a wider radius for the two low-speed half circles.
  const bends: number[] = []
  for (let side = 0; side < 2; side++) {
    for (const [i, p] of line.entries()) {
      const a = line[i - 1] ?? p,
        b = line[i + 1] ?? p
      const direction = new Vector3().subVectors(b, a).setY(0).normalize()
      const left = new Vector3(direction.z, 0, -direction.x)
      const turn = Math.max(offset, 0.99)
      if (!i) {
        if (!side) add(p.clone().addScaledVector(left, turn))
      } else if (i === line.length - 1) {
        for (let j = 0; j <= 12; j++) {
          const angle = (j * Math.PI) / 12
          add(
            p
              .clone()
              .addScaledVector(left, turn * Math.cos(angle))
              .addScaledVector(direction, turn * Math.sin(angle))
          )
          if (j === 6) bends.push(length)
        }
      } else {
        // Cut in by the drain at the west landing. Leave room at spawn.
        let width = offset
        if (ways[0] === 'w143623495' && p.x >= -263.1 && p.x < -254) width = side ? 0.6 : 0.45
        if (ways[0] === 'w3993048' && p.z === -13.49 && !side) width = 1.6
        const centre = p.clone().addScaledVector(left, width)
        const entry = centre
          .clone()
          .lerp(a.clone().addScaledVector(left, width), Math.min(0.28, 2 / a.distanceTo(p)))
        const exit = centre
          .clone()
          .lerp(b.clone().addScaledVector(left, width), Math.min(0.28, 2 / b.distanceTo(p)))
        if (p.y < 0.035) {
          add(entry)
          add(centre.multiplyScalar(0.75).addScaledVector(entry, 0.125).addScaledVector(exit, 0.125))
          add(exit)
        } else add(centre)
      }
    }
    line.reverse()
  }
  function sample(at: number, out: Vector3) {
    at = (at + length) % length
    let lo = 0,
      hi = lane.length - 1
    while (hi - lo > 1) {
      const mid = (hi + lo) >> 1
      if (at < distances[mid]) hi = mid
      else lo = mid
    }
    out.lerpVectors(lane[lo], lane[hi], (at - distances[lo]) / (distances[hi] - distances[lo]))
  }
  function speed(at: number, p: Vector3, slope: number) {
    const d = Math.min(Math.abs(at - bends[0]), Math.abs(at - bends[1]), length - bends[1] + at)
    let v = Math.min(pace, 1.15 + 0.35 * Math.max(0, d - 1.8))
    if (p.y > 0.035) v = Math.min(v, slope > 0 ? 2.8 : 3.9)
    if (ways[0] === 'w3986760') v = Math.min(v, 2.45 + 0.18 * Math.abs(p.z - 200.8))
    return v
  }
  return { name, ways, count, sample, speed, length, bounds: new Box3().setFromPoints(lane) }
}

export function cycleRoutes() {
  return routes.map(route)
}

// Arc distance is the common clock for the wheels, pedals and position.
// Keep the queue in lane order even when a walker stops in front of it.
export function cycleTraffic() {
  let id = 0
  return cycleRoutes().map((path) => {
    const riders = Array.from({ length: path.count }, (_, i) => ({
      id: id++,
      visible: true,
      at: (path.length * (i + 0.31 + 0.12 * Math.sin(i * 8))) / path.count,
      speed: 0,
      rolled: 0,
      crank: i,
      rear: new Vector3(),
      front: new Vector3(),
      pos: new Vector3(),
    }))
    function locate(r: (typeof riders)[number]) {
      path.sample(r.at, r.pos)
      path.sample(r.at - 0.53, r.rear)
      path.sample(r.at + 0.53, r.front)
    }
    for (const r of riders) {
      locate(r)
      r.speed = path.speed(r.at, r.pos, r.front.y - r.rear.y)
    }
    function advance(dt: number, walker: Location, rain: boolean, night = false) {
      for (let i = 0; i < riders.length; i++) {
        const r = riders[i]
        // Keep a place in lane order when the weather changes. Hidden
        // riders must not start a queue behind an invisible bicycle.
        r.visible = (!night || r.id % 3 === 0) && (!rain || r.id % 4 !== 3)
        const next = riders[(i + 1) % riders.length]
        const gap = (path.length + next.at - r.at) % path.length
        const dx = (r.front.x - r.rear.x) / 1.06,
          dz = (r.front.z - r.rear.z) / 1.06
        const x = walker.x - r.pos.x,
          z = walker.z - r.pos.z
        const ahead = x * dx + z * dz
        const slope = r.front.y - r.rear.y
        const target =
          path.speed(r.at, r.pos, slope) * (rain ? 0.81 : 1) * (1 + 0.055 * Math.sin(r.at * 0.047 + r.id))
        let clearance = gap - 2.6
        if (r.visible && ahead > 0 && Math.abs(x * dz - z * dx) < 0.8)
          clearance = Math.min(clearance, ahead - 1.8)
        const speed = Math.min(target, Math.max(0, clearance))
        r.speed += Math.min(1.6 * dt, Math.max(-3.4 * dt, speed - r.speed))
        if (clearance <= 0) r.speed = 0
        const moved = Math.min(r.speed * dt, Math.max(0, clearance))
        r.at = (r.at + moved) % path.length
        locate(r)
        r.rolled += moved
        // Coast on descents and while applying the brakes.
        if (slope > -0.03 && r.speed <= speed + 0.15) r.crank += moved / (0.68 + (r.id % 4) * 0.025)
      }
    }
    return { riders, advance, bounds: path.bounds }
  })
}
