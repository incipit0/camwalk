import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { openBlocks } from './homeBlockPlan'
import { area, openHomes, toLocal, toWorld, type Frame, type OpenFloor, type Plane } from './homePlan'

// Plan of one block of flats on the Lichfield Road estate. Every outline has
// a long bar with an open stair in the middle, a square end unit behind it and
// a narrow bridge between the two. Nothing in this file draws anything, so that
// navigation can read the open ground floor from `openGround`.
//
// U runs along the stair side from the viewer's left. V runs into the block.

/** Where the ridge runs across a roof and how high its two walls stand. */
export type Profile = {
  /** Wall height at the stair side of a bar, or at the low U side of an end unit. */
  near: number
  ridge: number
  far: number
  /** Ridge as a share of the depth. */
  at: number
}
export const even: Profile = { near: 5.4, ridge: 6.9, far: 5.4, at: 0.5 }
export const storey = 2.62
/** Clear height of the passage. */
export const headroom = 2.3
/** Underside of the bridge roof and of the stair ceiling. */
export const upperHead = 4.98

/**
 * Every block: the edge of its original outline on the stair side, and the side of the flight as
 * seen from there. The store has the opposite back corner.
 */
export const estate: Record<string, [edge: number, flight: -1 | 1]> = {
  w172664131: [9, -1],
  w172664145: [9, -1],
  w172664168: [4, 1],
  w172664173: [10, -1],
  w172664187: [10, -1],
  w173044313: [10, -1],
  w173044314: [11, -1],
  w173044319: [12, -1],
  w173044322: [10, -1],
  w173045548: [9, -1],
  w173045549: [4, 1],
  w173045550: [4, 1],
  w173045552: [10, -1],
  w173045553: [10, -1],
  w173045554: [11, 1],
  w173045555: [10, -1],
  w173045558: [11, 1],
  w173047010: [11, -1],
  w173047011: [11, -1],
}

export type Flats = {
  id: string
  site: Feature
  frame: Frame
  /** Corners in order: stair side left and right, then the far side right and left. */
  bar: Vec2[]
  /** Corners in order: beside the bridge left and right, then the outer side right and left. */
  end: Vec2[]
  /** Corners in order: at the bar left and right, then at the end unit right and left. */
  bridge: Vec2[]
  /** Middle and half width of the open stair. */
  stair: number
  half: number
  /** Side with the flight of stairs, as seen from the stair side. */
  flight: -1 | 1
  /** Walls which another building stands against. */
  joined: { left: boolean; right: boolean; outer: boolean }
}

function inside([x, z]: Vec2, ring: Vec2[]) {
  let result = false
  ring.forEach(([a, b], i) => {
    const [c, d] = ring[(i + 1) % ring.length]
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) result = !result
  })
  return result
}
const between = ([a, b]: Vec2, [c, d]: Vec2, t: number): Vec2 => [a + t * (c - a), b + t * (d - b)]

export function planFlats(site: Feature): Flats {
  const { points } = site
  const [edge, flight] = estate[site.id]
  const a = points[edge],
    b = points[(edge + 1) % points.length]
  const d = Math.hypot(b[0] - a[0], b[1] - a[1])
  const frame = { x: a[0], z: a[1], dx: (b[0] - a[0]) / d, dz: (b[1] - a[1]) / d }
  const order = points.map((_, i) => points[(edge + i) % points.length])
  // One outline has a survey point in the middle of a party wall.
  const ring = order
    .filter((p, i) => {
      const q = order[(i + order.length - 1) % order.length],
        r = order[(i + 1) % order.length]
      const long = Math.hypot(r[0] - q[0], r[1] - q[1])
      return Math.abs((r[0] - q[0]) * (p[1] - q[1]) - (r[1] - q[1]) * (p[0] - q[0])) / long > 0.15
    })
    .map((p) => toLocal(frame, p))
  if (ring.length !== 12 || area(ring) < 0) throw new Error('Not an estate block: ' + site.id)
  const [p0, p1, p2, p3, p4, p5, p6, p7, p8, p9, p10, p11] = ring
  const bridge = [p10, p3, p4, p9]
  const near = region.buildings.filter(
    ({ id, points: [p] }) => id !== site.id && Math.hypot(p[0] - a[0], p[1] - a[1]) < 80
  )
  const taken = (p: Vec2, q: Vec2) => {
    // Just outside the wall, at a quarter, a half and three quarters.
    const long = Math.hypot(q[0] - p[0], q[1] - p[1])
    const out = 0.35 / long
    const hits = [0.25, 0.5, 0.75].filter((t) => {
      const [u, v] = between(p, q, t)
      const at = toWorld(frame, [u + (q[1] - p[1]) * out, v - (q[0] - p[0]) * out])
      return near.some((o) => inside(at, o.points))
    })
    return hits.length > 1
  }
  return {
    id: site.id,
    site,
    frame,
    bar: [p0, p1, p2, p11],
    end: [p8, p5, p6, p7],
    bridge,
    stair: (p10[0] + p3[0]) / 2,
    half: Math.max(1.4, Math.min(1.5, (p3[0] - p10[0]) / 2)),
    flight,
    joined: { left: taken(p11, p0), right: taken(p1, p2), outer: taken(p6, p7) },
  }
}

/** Point across the stair, measured from the wall with the flight. */
export const fromFlight = (plan: Flats, d: number) => plan.stair + plan.flight * (plan.half - d)
export const flight = { wide: 1.06, top: 0.8, foot: 4.05, risers: 14 }
export const store = { wide: 1.2, deep: 2.1, out: 0.33, high: 1.96 }
/** Depth of the bar beside the stair. */
export const depthAt = ({ bar }: Flats, u: number) => {
  const [, , c, d] = bar
  return d[1] + ((c[1] - d[1]) * (u - d[0])) / (c[0] - d[0])
}

const turned = (ring: Vec2[]) => (area(ring) < 0 ? ring.slice().reverse() : ring)
/** The two halves of the bar on either side of the stair. */
export function halves(plan: Flats): [Vec2[], Vec2[]] {
  const [a, b, c, d] = plan.bar
  const l = plan.stair - plan.half,
    r = plan.stair + plan.half
  return [
    [a, [l, 0], [l, depthAt(plan, l)], d],
    [[r, 0], b, c, [r, depthAt(plan, r)]],
  ]
}
/** The cupboard at the back of the passage. Its doors stand proud of the wall. */
export function storeRing(plan: Flats): Vec2[] {
  const wall = fromFlight(plan, 2 * plan.half),
    side = fromFlight(plan, 2 * plan.half - store.wide)
  const back = depthAt(plan, plan.stair)
  return turned([
    [wall, back - store.deep],
    [side, back - store.deep],
    [side, back + store.out],
    [wall, back + store.out],
  ])
}
function flightRing(plan: Flats): Vec2[] {
  // The first metre and a half below the top landing has room to walk under.
  const wall = fromFlight(plan, 0),
    side = fromFlight(plan, flight.wide)
  return turned([
    [wall, flight.top + 0.7],
    [side, flight.top + 0.7],
    [side, flight.foot],
    [wall, flight.foot],
  ])
}
/** Solid parts of the ground floor in map metres. The passage and the ground under the bridge stay open. */
export const lowerStorey = (plan: Flats): Vec2[][] =>
  [...halves(plan), plan.end, storeRing(plan), flightRing(plan)].map((ring) =>
    ring.map((p) => toWorld(plan.frame, p))
  )

/** Ceilings over the stair and under the bridge, in map metres. */
const ceilings = (plan: Flats): Vec2[][] => {
  const [left, right] = halves(plan)
  return [[left[1], right[0], right[3], left[2]], plan.bridge].map((ring) =>
    ring.map((p) => toWorld(plan.frame, p))
  )
}
/** The way in beside the flight and past the store, and the way below the bridge from side to side. */
function walks(plan: Flats): [stair: Vec2[], bridge: Vec2[]] {
  const back = depthAt(plan, plan.stair)
  // Between the bar and the end unit, which are not quite parallel. The store
  // stands a little way out, so keep to the far side where there is room.
  const [a, b, c, d] = plan.bridge
  const wide = Math.min(d[1] - a[1], c[1] - b[1])
  const aside = Math.min(store.out / 2, (wide - 0.8) / 2)
  const [left, right] = [between(a, d, 0.5), between(b, c, 0.5)]
  const under = (u: number): Vec2 => {
    const [, v] = between(left, right, (u - left[0]) / (right[0] - left[0]))
    return [u, v + aside]
  }
  // Past both corners of the end unit.
  const out = (side: -1 | 1) => under(side < 0 ? plan.end[0][0] - 1 : plan.end[1][0] + 1)
  const beside = (flight.wide + 2 * plan.half) / 2,
    past = (2 * plan.half - store.wide) / 2
  const stair: Vec2[] = [
    [plan.stair, -1.5],
    [fromFlight(plan, beside), 0.5],
    [fromFlight(plan, beside), flight.foot + 0.35],
    [fromFlight(plan, past), back - store.deep - 0.3],
    under(fromFlight(plan, past)),
    out(plan.flight),
  ]
  const world = (line: Vec2[]) => line.map((p) => toWorld(plan.frame, p))
  return [world(stair), world([out(-1), out(1)])]
}
const flats = new Map<Feature, OpenFloor>()
for (const site of region.buildings)
  if (site.id in estate) {
    const plan = planFlats(site)
    flats.set(site, { solid: lowerStorey(plan), ceilings: ceilings(plan), walks: walks(plan) })
  }
/**
 * What navigation needs of each block, and of the homes over a passage: the solid parts of the
 * ground floor, the ceilings of the open rest and the ways through it.
 */
export const openGround = {
  get: (site: Feature) => flats.get(site) ?? openHomes.get(site) ?? openBlocks.get(site),
  *[Symbol.iterator](): Generator<[Feature, OpenFloor]> {
    yield* openHomes
    yield* openBlocks
    yield* flats
  },
}

/** Two slopes over a bar, rising from its long walls. */
export function barPlanes({ bar }: Flats, { near, ridge, far, at }: Profile): [Plane, Plane] {
  const [, , c, d] = bar
  const deep = (c[1] + d[1]) / 2
  const front = (ridge - near) / (at * deep),
    back = (ridge - far) / ((1 - at) * deep)
  // The far wall is not quite parallel to the front.
  const lean = (c[1] - d[1]) / (c[0] - d[0])
  return [
    [0, front, near],
    [back * lean, -back, far + back * (d[1] - lean * d[0])],
  ]
}
/** Two slopes over an end unit, with the ridge running away from the bar. */
export function endPlanes({ end }: Flats, { near, ridge, far, at }: Profile): [Plane, Plane] {
  const [a, b, c, d] = end
  const wide = (b[0] + c[0] - a[0] - d[0]) / 2
  const left = (ridge - near) / (at * wide),
    right = (ridge - far) / ((1 - at) * wide)
  const lean = (d[0] - a[0]) / (d[1] - a[1]),
    tilt = (c[0] - b[0]) / (c[1] - b[1])
  return [
    [left, -left * lean, near - left * (a[0] - lean * a[1])],
    [-right, right * tilt, far + right * (b[0] - tilt * b[1])],
  ]
}
