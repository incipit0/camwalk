import { Box3, Vector3 } from 'three'
import { terrainHeight } from '@camwalk/shared'
import { region } from '../../geo/region'
import { bridgeSection, deckSteps } from '../bridgeProfile'
import { regionalDeck } from '../regional/bridgeDecks'
import { roadSection } from '../regional/roadSection'
import { roadDeckHeight, walkHeight } from '../walkHeight'
import { bridges, streetAxes } from '../streetPlan'
import { terrainBreaks } from '../terrainDrape'
import { onStreet, type StreetObserver } from './streetObserver'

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

// Eddington Avenue has a one-way track on each side, seen in 2020. Riders keep
// the road on their right. North of the west track the path is signed for shared
// use as far as the staggered crossing. By Milne Avenue the track meets the
// cycle route w906215676. Riders turn back over both crossings, which is an
// estimate like their number and pace.
// https://therantyhighwayman.blogspot.com/2020/01/so-near-so-far.html
// Offsets lie to the right along each way. A leg runs between two distances in
// metres, against the way if the first is greater.
type Leg = [way: string, offset: number, from?: number, to?: number]
const circuits: { name: string; pace: number; count: number; legs: Leg[] }[] = [
  {
    name: 'Eddington Avenue',
    pace: 4.6,
    count: 7,
    legs: [
      ['w1388500401', 1.02, 103.8],
      ['w448966838', 1.02],
      ['w920892977', 1.02],
      ['w501347257', 0],
      ['w1388500400', 0.3, Infinity, 0],
      ['w1002088705', 0, Infinity, 0],
      ['w1388500399', 0.6, Infinity, 0],
      ['w430429949', -0.6, 34.2],
      ['w1002078859', 1.02],
      ['w1002078860', 1.02],
      ['w1388501060', 1.02],
      ['w430429945', 1.02, 0, 108.9],
      ['w1127507076', 0, Infinity, 0],
    ],
  },
]

// Arc lengths along a closed line, and the point at any distance round it.
function measure(lane: Vector3[], distances: number[], length: number) {
  return (at: number, out: Vector3) => {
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
}

function leg([id, offset, from = 0, to = Infinity]: Leg) {
  const way = region.roads.find((f) => f.id === id)!
  const points: Vector3[] = []
  let start = 0
  for (let i = 0; i < way.points.length - 1; i++) {
    const { point, d } = roadSection(way, i)
    const a = Math.max(0, Math.min(from, to) - start),
      b = Math.min(d, Math.max(from, to) - start)
    start += d
    if (b - a < 0.01) continue
    if (!points.length) points.push(new Vector3(...point(a / d, offset, 0)))
    points.push(new Vector3(...point(b / d, offset, 0)))
  }
  return from > to ? points.reverse() : points
}

const up = new Vector3(0, 1, 0)
function circuit({ name, pace, count, legs }: (typeof circuits)[number]) {
  // Two legs meet where their offset lines cross. Nearly straight joins have
  // no such point, so share the middle of the gap.
  const parts = legs.map(leg)
  const line: Vector3[] = []
  parts.forEach((part, i) => {
    const before = parts.at(i - 1)!,
      a = before.at(-1)!,
      b = part[0]
    const u = a.clone().sub(before.at(-2)!).normalize(),
      v = part[1].clone().sub(b).normalize()
    const cross = u.x * v.z - u.z * v.x
    const t = ((b.x - a.x) * v.z - (b.z - a.z) * v.x) / cross
    line.push(
      Math.abs(cross) > 0.3 && Math.abs(t) < 5 ? a.clone().addScaledVector(u, t) : a.clone().lerp(b, 0.5),
      ...part.slice(1, -1)
    )
  })
  // Round every corner on an arc of up to 3.2 m, which stays on the paving
  // where a track meets a crossing. Then drape the line on the ground.
  const bends: Vector3[] = []
  line.forEach((p, i) => {
    const a = line.at(i - 1)!,
      b = line[(i + 1) % line.length]
    const u = p.clone().sub(a).normalize(),
      v = b.clone().sub(p).normalize()
    const angle = Math.atan2(u.z * v.x - u.x * v.z, u.dot(v)),
      half = Math.tan(Math.abs(angle) / 2)
    if (half < 0.002) return void bends.push(p)
    const cut = Math.min(0.48 * a.distanceTo(p), 0.48 * b.distanceTo(p), Math.max(2, 3.2 * half))
    const from = p.clone().addScaledVector(u, -cut)
    const spoke = new Vector3(-u.z, 0, u.x).multiplyScalar((Math.sign(angle) * cut) / half)
    const centre = from.clone().sub(spoke)
    for (let j = 0; j <= 10; j++)
      bends.push(centre.clone().add(spoke.clone().applyAxisAngle(up, (angle * j) / 10)))
  })
  bends.push(bends[0].clone())
  const lane: Vector3[] = [],
    distances: number[] = []
  let length = 0
  const append = (p: Vector3) => {
    p.y = walkHeight(p.x, p.z) - 0.012 // the red track in places/eddingtonAvenue
    const step = lane.length ? p.distanceTo(lane.at(-1)!) : 0
    if (lane.length && step < 0.001) return
    distances.push((length += step))
    lane.push(p)
  }
  bends.forEach((p, i) => {
    if (i) terrainBreaks(bends[i - 1], p, (t) => append(new Vector3().lerpVectors(bends[i - 1], p, t)))
    append(p.clone())
  })
  const sample = measure(lane, distances, length)
  // Lean no further than a relaxed rider does, and brake before each bend.
  const n = Math.ceil(length)
  const [p, q, r] = [new Vector3(), new Vector3(), new Vector3()]
  const limits = Array.from({ length: n }, (_, i) => {
    const at = (i * length) / n
    sample(at - 0.7, p)
    sample(at, q)
    sample(at + 0.7, r)
    const turn = p.sub(q).setY(0).angleTo(q.sub(r).setY(0))
    return Math.min(pace, Math.max(1.3, Math.sqrt(1.6 / Math.max(turn / 0.7, 0.01))))
  })
  for (let i = 2 * n; i--; )
    limits[i % n] = Math.min(limits[i % n], Math.sqrt(limits[(i + 1) % n] ** 2 + (2.4 * length) / n))
  const ways = legs.map(([id]) => id)
  return {
    name,
    ways,
    ids: new Set(ways),
    count,
    sample,
    speed(at: number, _p: Vector3, _slope: number) {
      const i = Math.floor((((at + length) % length) * n) / length) % n
      return Math.min(limits[i], limits[(i + 1) % n])
    },
    length,
    bounds: new Box3().setFromPoints(lane),
  }
}

function route({ ways, name, offset, pace, count }: (typeof routes)[number]) {
  const line: Vector3[] = []
  const deck = new Map<Vector3, Vector3>()
  const ids = new Set(ways)
  let regional = false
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
    if (way.tags.bridge && bridges.some((f) => f.id === id)) {
      // Keep the deck vertices, including both landings, out of the
      // corner smoothing. Altitude alone no longer identifies a bridge.
      const { point, s, c } = bridgeSection(way)
      const across = new Vector3(s, 0, c)
      deck.set(line.at(-1)!, across)
      for (let i = 1; i <= deckSteps; i++) {
        const [x, z] = point(i / deckSteps, 0)
        const p = new Vector3(x, 0, z)
        line.push(p)
        deck.set(p, across)
      }
    } else {
      if (way.tags.bridge && regionalDeck(way, 0)) regional = true
      const y = floor[id] ?? (way.tags.highway === 'cycleway' ? -0.017 : -0.008)
      if (line.length && deck.has(line.at(-1)!)) line.at(-1)!.y = y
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
  const previous = new Vector3()
  const hasDeck = regional || deck.size > 0
  let wasDeck = false
  let length = 0
  function append(q: Vector3) {
    const y = hasDeck ? roadDeckHeight(q.x, q.z, ids) : undefined
    q.y = y ?? terrainHeight(q.x, q.z) + q.y
    if (lane.length) length += q.distanceTo(lane.at(-1)!)
    lane.push(q)
    distances.push(length)
  }
  function add(p: Vector3, onDeck = false) {
    // Drape the offset tyre line once, after smoothing, so even long straight
    // ways follow the survey. Each wheel then samples the same 3D arc.
    if (lane.length && !(wasDeck && onDeck)) {
      // Join the 2–3 cm survey lip over one wheel radius on the land side.
      const ramp = wasDeck !== onDeck ? Math.min(0.35 / previous.distanceTo(p), 0.5) : 0
      const a = wasDeck ? previous.clone().lerp(p, ramp) : previous
      const b = onDeck ? p.clone().lerp(previous, ramp) : p
      if (wasDeck) append(a.clone())
      terrainBreaks(a, b, (t) => append(new Vector3().lerpVectors(a, b, t)))
      if (onDeck) append(b)
    }
    append(p.clone())
    previous.copy(p)
    wasDeck = onDeck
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
        // Use the span normal right up to the ends. The mean direction
        // of a crooked approach can otherwise put a wheel below the lip.
        const across = deck.get(p)
        if (across) {
          add(p.clone().addScaledVector(across, side ? width : -width), true)
          continue
        }
        const centre = p.clone().addScaledVector(left, width)
        const entry = centre
          .clone()
          .lerp(a.clone().addScaledVector(left, width), Math.min(0.28, 2 / a.distanceTo(p)))
        const exit = centre
          .clone()
          .lerp(b.clone().addScaledVector(left, width), Math.min(0.28, 2 / b.distanceTo(p)))
        add(entry)
        add(centre.multiplyScalar(0.75).addScaledVector(entry, 0.125).addScaledVector(exit, 0.125))
        add(exit)
      }
    }
    line.reverse()
  }
  const locate = measure(lane, distances, length)
  function sample(at: number, out: Vector3) {
    locate(at, out)
    if (regional) out.y = roadDeckHeight(out.x, out.z, ids) ?? out.y
  }
  function speed(at: number, p: Vector3, slope: number) {
    const d = Math.min(Math.abs(at - bends[0]), Math.abs(at - bends[1]), length - bends[1] + at)
    let v = Math.min(pace, 1.15 + 0.35 * Math.max(0, d - 1.8))
    if (hasDeck && roadDeckHeight(p.x, p.z, ids) !== undefined) v = Math.min(v, slope > 0 ? 2.8 : 3.9)
    if (ways[0] === 'w3986760') v = Math.min(v, 2.45 + 0.18 * Math.abs(p.z - 200.8))
    return v
  }
  return { name, ways, ids, count, sample, speed, length, bounds: new Box3().setFromPoints(lane) }
}

export function cycleRoutes() {
  return [...routes.map(route), ...circuits.map(circuit)]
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
    function advance(dt: number, walker: StreetObserver, rain: boolean, night = false) {
      const canBlock = onStreet(walker, path.ids)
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
        if (canBlock && r.visible && ahead > 0 && Math.abs(x * dz - z * dx) < 0.8)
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
