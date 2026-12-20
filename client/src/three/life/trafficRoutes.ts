import { Vector3 } from 'three'
import { terrainHeight } from '@camwalk/shared'
import { city, type Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { roadDeckHeight } from '../walkHeight'
import { onStreet, type StreetObserver } from './streetObserver'

// Only these complete ways supply traffic. In particular the 24-hour
// Silver Street bus gate and the pedestrian core never carry private cars.
// https://www.cambridgeshire.gov.uk/residents/travel-roads-and-parking/parking-services/bus-lane-and-bus-gate-enforcement
// https://www.queens.cam.ac.uk/visiting-the-college/getting-to-queens/
// https://www.robinson.cam.ac.uk/contact-us/visiting-robinson/directions
// https://www.greatercambridge.org.uk/projects/comberton-greenway/sidgwick-avenue-1
// Keep both directions on the same axes. The approaches and arms at the
// Newnham roundabout use their own one-way geometry. Use the signed
// through route via Barton Road (visible beyond the walkable boundary)
// instead of cutting through the bollards halfway along Sidgwick Avenue.
const queens = ['w3792612', 'w862944906', 'w1215347038', 'w53601936']
const madingley = ['w3373129', 'w1065951994', 'w169131674']
const grange = ['w3997905', 'w143413259', 'w143413260', 'w87286677', 'w27421489', 'w48549549']
const silver = ['w143724342', 'w762083761', 'w13488289', 'w143469263', 'w53662296', 'w4604369']
const trumpington = ['w1094374095', 'w3993100', 'w24448524']
const approachRoad = ['w1094374094', 'w87281506', 'w87281507']
const newnham = ['w44960951', 'w3997872', 'w1234017325']
const ways = new Set([
  ...queens,
  ...madingley,
  ...grange,
  ...silver,
  ...trumpington,
  ...approachRoad,
  'w51824379',
  ...newnham,
  'w3812661',
  'w143469262',
  'w143469261',
  'w3993089',
  'w143475565',
])

// A few dozen small axis polylines, built once when live traffic mounts.
// Offset to the UK left before rounding bends. Leave the original roads alone.
export function trafficRoutes() {
  const points = new Map<string, Vec2[]>()
  for (const roads of [city.roads, region.roads])
    for (const f of roads) {
      if (ways.has(f.id)) points.set(f.id, f.points)
    }
  function line(ids: string[], reverse = false) {
    const path = ids.flatMap((id, i) => points.get(id)!.slice(i ? 1 : 0))
    return reverse ? path.reverse() : path
  }
  const ring = points.get('w3993089')!
  const west = [
    ...line(madingley),
    ...line(grange.slice(0, 4)).slice(1),
    ...line(grange.slice(4).reverse(), true).slice(1),
    ...line(newnham).slice(1),
  ]
  const east = [...line(queens), ...line(['w3812661']).slice(1)]
  // Follow the clockwise roundabout from each approach to its own exit.
  const north = lane(
    [...west, ...ring.slice(3, 8), ...line(['w143469262']).slice(1, -1), ...east.slice(1).reverse()],
    false
  )
  const south = lane(
    [...east, ...line(['w143469261']).slice(1), ...ring.slice(12), ring[1], ...west.slice(1).reverse()],
    false
  )

  // Whippet Universal U1 towards Girton Corner via Silver Street. Stop
  // positions estimated along the kerb from NaPTAN 0500CCITY422, 420,
  // 418 and 412. Illustrative headways, running times and dwell.
  // https://www.whippetbus.co.uk/media/vnpljh5u/universal-route-map-apr24-a4.pdf
  // https://www.whippetbus.co.uk/media/d3eomvlk/universal-a4-tt-sep26.pdf#page=3
  // https://bustimes.org/services/u1-girton-corner-biomedical-campus
  const through = line(silver.slice(0, 3))
  // Skip two short straight segments at the corners so the bend can
  // start smoothly. Return to the nearside 20 m into Queen's Road.
  const bus = lane(
    [
      ...line(approachRoad, true),
      ...line(['w51824379', ...trumpington]).slice(1),
      ...through.slice(2),
      ...line(['w143469263'], true).slice(1),
      ...line(silver.slice(4)).slice(1),
      [-308.83, 355.67],
      ...line(['w53601936'], true).slice(1),
      ...line(['w143475565']).slice(2),
    ],
    true
  )
  const stops = [
    [254, 505],
    [63, 274],
    [-178, 273],
    [-575, 134],
  ].map(([x, z]) => bus.nearest(x, z) - 4.9)
  return { north, south, bus, stops }
}

// Silver Street has its own absolute deck. The short Grange Road crossing
// is a 4 cm lip on the regional tarmac. Ease each tyre over it in a metre.
const [northLip, southLip] = region.roads.find((f) => f.id === 'w143413259')!.points
const lipX = southLip[0] - northLip[0],
  lipZ = southLip[1] - northLip[1],
  span = Math.hypot(lipX, lipZ)
export function carriageHeight(x: number, z: number, route: ReadonlySet<string> = ways) {
  const deck = roadDeckHeight(x, z, route)
  if (deck !== undefined) return deck + 0.005
  const road = terrainHeight(x, z) - 0.008
  if (Math.abs(x - northLip[0]) > 5) return road
  const along = ((x - northLip[0]) * lipX + (z - northLip[1]) * lipZ) / span
  return road + 0.04 * Math.max(0, Math.min(1, along + 0.5, span - along + 0.5))
}

// The U1 has over three metres of body behind the back axle. Lift the
// suspension at changes in slope so the 21 cm skirt clears the road.
export function busSuspension(x: number, z: number, y: number, yaw: number, pitch: number) {
  const reach = 5.96 * Math.cos(pitch)
  const dx = reach * Math.sin(yaw),
    dz = reach * Math.cos(yaw),
    rise = 5.96 * Math.sin(pitch)
  const road = Math.max(
    carriageHeight(x - dx, z - dz) + rise,
    carriageHeight(x + dx, z + dz) - rise,
    carriageHeight(x, z)
  )
  return Math.max(0, road - y - 0.15)
}

// Arc length in metres keeps a steady speed across very unequal OSM segments.
// Average the incoming and outgoing normals. Reduce the offset on the narrow
// Silver Street carriageway and pin each one-way arm to its own centre.
function lane(axis: Vec2[], bus: boolean) {
  const centre = axis.map(([x, z], i) => {
    const [u, v] = axis[i - 1] ?? (bus ? axis[i] : axis.at(-1)!)
    const [a, b] = axis[i + 1] ?? (bus ? axis[i] : axis[0])
    const l = Math.hypot(x - u, z - v) || 1
    const r = Math.hypot(x - a, z - b) || 1
    const left = new Vector3((z - v) / l + (b - z) / r, 0, (u - x) / l + (x - a) / r)
    let offset = 1.7
    if (bus) {
      if (x <= 21.44 && x > -223) offset = x > -116 ? 0.78 : 1.17
      if (x <= -223 && x >= -264) offset = 0.52
      if (x < -378) offset = 2.5
      if (x > 21.44) offset = z >= 595 ? 1.5 : 1.91
      // Allow the inside tyre to clear the raised kerbs at the
      // Trumpington Street curve and the tight turn by the Pitt Building.
      if (x === 247.09) offset = 1.78
      if (x === 21.44) return new Vector3(22.16, 0, 178.47)
      if (x === -303.3) offset = -0.48
      if (x === -373.28) offset = 0.64
    } else if (z >= 598 && z <= 646 && x > -350 && z !== 640.8) offset = 0
    else if (x <= -749 && z < 796) offset = 1.43
    // Intersect offset lines, so even the opposing turns at the north
    // end of Grange Road retain their separation.
    const miter = bus && (!i || i === axis.length - 1) ? 1 : 2 / left.lengthSq()
    return new Vector3(x, 0, z).addScaledVector(left, offset * miter)
  })
  const positions: Vector3[] = []
  const distances: number[] = []
  let length = 0
  function add(p: Vector3) {
    if (positions.length) length += positions.at(-1)!.distanceTo(p)
    positions.push(p)
    distances.push(length)
  }
  for (const [i, p] of centre.entries()) {
    if (bus && (!i || i === centre.length - 1)) {
      add(p)
      continue
    }
    const before = centre.at(i - 1)!,
      after = centre[(i + 1) % centre.length]
    const trim = bus ? 9.5 : 5
    const a = p.clone().lerp(before, Math.min(0.47, trim / before.distanceTo(p)))
    const b = p.clone().lerp(after, Math.min(0.47, trim / after.distanceTo(p)))
    // Local quadratic corners avoid bowing long straights into the footway.
    const steps = bus ? 8 : 5
    for (let j = 0; j <= steps; j++) {
      const t = j / steps,
        s = 1 - t
      add(
        a
          .clone()
          .multiplyScalar(s * s)
          .addScaledVector(p, 2 * t * s)
          .addScaledVector(b, t * t)
      )
    }
  }
  if (!bus) add(positions[0])
  function nearest(x: number, z: number) {
    let closest = Infinity,
      at = 0
    for (let i = 1; i < positions.length; i++) {
      const a = positions[i - 1],
        b = positions[i]
      const dx = b.x - a.x,
        dz = b.z - a.z
      const u = Math.max(0, Math.min(1, ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz)))
      const d = (x - a.x - u * dx) ** 2 + (z - a.z - u * dz) ** 2
      if (d < closest) {
        closest = d
        at = distances[i - 1] + u * (distances[i] - distances[i - 1])
      }
    }
    return at
  }
  function point(at: number, out: Vector3) {
    if (!bus) at = (at + length) % length
    let lo = 0,
      hi = positions.length - 1
    while (hi - lo > 1) {
      const i = (lo + hi) >> 1
      if (at < distances[i]) hi = i
      else lo = i
    }
    return out.lerpVectors(positions[lo], positions[hi], (at - distances[lo]) / (distances[hi] - distances[lo]))
  }
  function sample(at: number, out: Vector3) {
    point(at, out)
    out.y = carriageHeight(out.x, out.z)
    return out
  }
  // Cache the walking position once per lane even when a queue builds.
  // The loop seam at Madingley Road can itself be a crossing point.
  const mark = new Vector3()
  let wx = NaN,
    wz = NaN,
    obstruction = Infinity
  function yieldDistance(x: number, z: number, at: number) {
    if (x !== wx || z !== wz) {
      wx = x
      wz = z
      const d = nearest(x, z)
      point(d, mark)
      obstruction = (x - mark.x) ** 2 + (z - mark.z) ** 2 < (bus ? 1.97 : 1.55) ** 2 ? d : Infinity
    }
    const ahead = obstruction - at
    return ahead < 0 && !bus ? length + ahead : ahead
  }
  // Hold both lanes when the player is using the marked crossing.
  const bars = (
    bus
      ? [[31.53, 215.08, 3.9]] // Pitt Building
      : [
          [-425.57, -194.92, 5.4],
          [-379.82, 83.85, 3.4],
        ]
  ) // Burrell’s Walk, King's
    .map(([x, z, gap]) => ({ x, z, gap, at: nearest(x, z) }))
  return {
    point,
    sample,
    nearest,
    yieldDistance,
    bars,
    length,
    junction: nearest(-303.3, 374.9),
    west: nearest(-373.28, 109.5),
  }
}

type Lane = ReturnType<typeof lane>
function vehicle(path: Lane, at: number, id: number) {
  const bus = id === 0
  return {
    path,
    at,
    id,
    kind: bus ? ('bus' as const) : ('car' as const),
    speed: 0,
    braking: false,
    clearing: false,
    doors: 0,
    length: bus ? 12 : 4.4,
    pos: path.sample(at, new Vector3()),
    front: new Vector3(),
    rear: new Vector3(),
  }
}
type Vehicle = ReturnType<typeof vehicle>

function approach(v: Vehicle, walker: StreetObserver, dt: number, pace: number, gap: number) {
  const { path, at, pos } = v
  if ((pos.x - walker.x) ** 2 + (pos.z - walker.z) ** 2 < 38 ** 2 && onStreet(walker, ways)) {
    const ahead = path.yieldDistance(walker.x, walker.z, at)
    if (ahead >= 0) gap = Math.min(gap, ahead - v.length / 2 - 1.45)
    for (const bar of path.bars)
      if ((walker.x - bar.x) ** 2 + (walker.z - bar.z) ** 2 < 4.6 ** 2) {
        const d = bar.at - at
        if (d > v.length / 2) gap = Math.min(gap, d - v.length / 2 - bar.gap)
      }
  }
  const speed = Math.min(
    pace,
    v.speed + dt * (v.id ? 2.2 : 1.36),
    Math.sqrt(Math.max(0, gap) * (v.id ? 5.6 : 3.6))
  )
  v.braking = speed < v.speed - 0.012 || speed < 0.1
  v.speed = speed
  v.at = (at + Math.min(speed * dt, Math.max(0, gap))) % path.length
  path.sample(v.at, pos)
}

// Simulate a small fixed cast independently of physics. Vehicle order is
// stable on each loop, so following distance needs only the next car.
export function trafficMotion() {
  const { north, south, bus, stops } = trafficRoutes()
  const service = vehicle(bus, stops[1] - 12, 0)
  const lanes = [north, south].map((path, side) => {
    const cars = Array.from({ length: 8 }, (_, i) =>
      vehicle(path, (path.length * (i + 0.14 + 0.26 * side + Math.sin(i * 7) * 0.12)) / 8, i + 1 + 8 * side)
    )
    const turns = [
      [-391, -676],
      [-749, -797],
      [-869, 795],
      [-481, 831],
      [-324, 632],
    ].map(([x, z]) => path.nearest(x, z))
    return { path, cars, turns }
  })
  const bend = bus.nearest(21.44, 178.39),
    gate = bus.nearest(-235, 330)
  const vehicles = [service, ...lanes.flatMap((l) => l.cars)]
  const start = bus.sample(7, new Vector3())
  let next = 1,
    reserved = false,
    dwell = 0
  function advance(delta: number, walker: StreetObserver, rain: boolean, night: boolean) {
    const dt = Math.min(0.25, delta)
    const scale = (rain ? 0.85 : 1) * (night ? 0.94 : 1)
    // Give the long tail room to swing at Silver Street and West Road.
    // Cars already inside braking distance clear the junction first.
    const along = service.at - bus.junction
    const west = along > 100
    const turn = west ? service.at - bus.west : along
    const turning = turn > -42 && turn < 18
    const merging = along >= 0 && service.at < bus.west + 10
    const toStop = (stops[next] ?? bus.length - 15) - service.at
    let busGap = toStop
    for (const { path, cars, turns } of lanes)
      for (let i = 0; i < cars.length; i++) {
        const car = cars[i]
        let gap = ((cars[(i + 1) % cars.length].at - car.at + path.length) % path.length) - 7
        if (turning && (!west || path === south)) {
          const d = car.at - (west ? path.west : path.junction)
          const bar = west ? 12 : path === north ? 11 : 20
          if (!reserved) car.clearing = d > -bar - 15 && d < 23
          if (d >= 23) car.clearing = false
          if (car.clearing) busGap = Math.min(busGap, -turn - 13)
          else if (d <= -bar) gap = Math.min(gap, -d - bar)
        }
        if (merging && path === north && car.at > path.junction - 50 && car.at < path.west + 30) {
          // The bus cuts the corner. Match its position on Queen's Road
          // only once it has passed the queue at the Silver Street bar.
          const d = car.at - path.junction - along - 2.62
          if (d < 0) gap = Math.min(gap, -d - 12)
          else busGap = Math.min(busGap, d - 12)
        }
        let pace = 8.6 - (car.id % 4) * 0.21
        for (let j = 0; j < turns.length; j++) {
          const d = Math.abs(turns[j] - car.at)
          const distance = Math.min(d, path.length - d)
          pace = Math.min(pace, 3.9 + Math.max(0, distance - (j === 4 ? 43 : 6)) * 0.25)
        }
        approach(car, walker, dt, pace * scale, gap)
      }
    reserved = turning
    if (toStop <= 0.001) {
      service.speed = 0
      service.braking = true
      dwell += dt
      if (next < stops.length) {
        const wait = 8 + (next % 2) * 2
        service.doors = Math.max(0, Math.min(1, (dwell - 0.4) * 1.5, (wait - dwell - 0.55) * 1.5))
        if (dwell >= wait) {
          dwell = 0
          next++
        }
      } else if (
        dwell > (night ? 80 : 24) &&
        (walker.x - start.x) ** 2 + (walker.z - start.z) ** 2 > 280 ** 2 &&
        (walker.x - service.pos.x) ** 2 + (walker.z - service.pos.z) ** 2 > 215 ** 2
      ) {
        // Keep both ends distant without suppressing the next run for
        // a walker waiting at either the museum or University Library.
        next = 0
        dwell = 0
        service.at = 7
        service.pos.copy(start)
      }
    } else {
      const d = service.at
      const corner = Math.min(Math.abs(d - bend), Math.abs(d - gate), Math.abs(along), Math.abs(d - bus.west))
      const pace = Math.min(d > bend && d < gate ? 4.6 : 7.2, 2.7 + Math.max(0, corner - 8) * 0.21)
      approach(service, walker, dt, pace * scale, busGap)
    }
  }
  return { vehicles, advance }
}
