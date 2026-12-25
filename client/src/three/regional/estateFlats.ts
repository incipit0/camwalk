import * as T from 'three'
import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import { paintedSheet, terrain, type Kit } from '../kit'
import { walkHeight } from '../walkHeight'
import { coat, dim, shaded, sheet, type Coat, type Point } from './homeFinish'
import { casement, paintWall, type Hole } from './homeFronts'
import { clip, heightAt, toWorld, type HomePlan, type Plane } from './homePlan'
import { alongEdge, tiles, wallTop } from './homeRoof'
import { homeTypes, type HomeOptions } from './homeTypes'
import { kitchenRamp, screen as slats } from './lichfieldPlan'
import {
  barPlanes,
  depthAt,
  endPlanes,
  even,
  flight,
  fromFlight,
  halves,
  headroom,
  planFlats,
  store,
  storey,
  upperHead,
  type Flats,
  type Profile,
} from './estatePlan'

// Council flats on the Lichfield Road estate, about 1970. Six homes share one
// open stair. The path runs through the bar under a glazed stair box and out
// below a first-floor bridge, which leads to the square unit behind.
//
// The photographs show the stair side, the bridge, a side of an end unit,
// three gables and the kitchen side of 161–171:
// https://www.cambridge.gov.uk/lichfield-road-sheltered-housing-scheme
// https://www.guildproperty.co.uk/property-for-sale/cambridge/cb1-3tr/4439122
// https://www.geograph.org.uk/photo/8100718 (July 2025)
// https://www.geograph.org.uk/photo/7716014 (February 2024)
// https://www.geograph.org.uk/photo/7112953 (March 2022)
// All three gables have a tall narrow window on each floor. The other gables
// which stand free have them as an estimate. No outer wall of an end unit is
// photographed, so those stay blank.
// The Environment Agency survey of 2022 gives the roofs and the flat top of
// the bridge at 5.1 m. The council's site plan of September 2023 shows the
// stair, the store in its back corner and the numbers.
// https://democracy.cambridge.gov.uk/documents/s63539/Rooftop%20Development%20with%20associated%20retrofit%20to%20high%20efficiency%20standards%20report.pdf
// The agent's photographs also show the back of a neighbouring block, where the
// kitchens are. Doors and the brown screen behind the bridge are estimates.

export type FlatOptions = {
  /** Edge of the original outline with the stair. */
  edge: number
  /** Side with the flight as seen from the stair side. The store has the opposite back corner. */
  flight?: -1 | 1
  /** First and last number. The upper flats have the higher ones. */
  numbers?: [first: number, last: number]
  bar?: Profile
  end?: Profile
  /** Number plate on a gable, as seen from the stair side, and its corner, as seen facing that gable. */
  plate?: [gable: 'left' | 'right', corner: 'left' | 'right']
  /** Slatted timber screen past the rear corner of the right-hand gable. */
  screen?: true
  /** Small kitchen windows and garden doors at the back, with a ramp to one of them. */
  gardenDoors?: true
}

// Share the colours with the terraces, which stand against these blocks.
const {
  wall = 'gault:#b3a187',
  cover = 'pantile:#453d3a',
  frame: white = '#f0efea',
  sill = '#7c4236',
  gutter: black = '#232424',
  trim: dark = '#2b2a29',
}: HomeOptions = homeTypes.estateFlats
const brick = coat(wall)
const within = shaded(brick, 0.74)
const pale = '#dcd8cc',
  slab = '#b8b2a5',
  deck = '#bfbbb0',
  slat = '#5b4032',
  screen = '#3d2c24',
  cream = '#c9c5b8',
  teal = '#1f5f6b'
const pane = 'plateGlass:#a1b7be'
const doors = ['#26384d', '#7c2528', '#e8e7e1', '#3a3e42', '#2b4537']
// Heads and sills measured against the 5.4 m wall in the council's photograph.
const ground = { low: 0.98, top: 2.4 },
  upper = { low: 3.6, top: 5.02 }

const length = ([a, b]: Vec2, [c, d]: Vec2) => Math.hypot(c - a, d - b)

/** The two floors have the same windows above each other. */
function pair(x: number, w: number, lights: number): Hole[] {
  return [ground, upper].map(({ low, top }): Hole => ({ kind: 'window', x, w, low, top, deep: 0.08, lights }))
}
// Sizes come from the photographs of 70–80 and 98–108. Both flats beside the
// stair have the same rooms on the same side.
/** Living room and bedroom on the stair side, from the outer end towards the stair. */
const living = (outer: number, inner: number, turn: 1 | -1) => [
  ...pair(outer + turn * 1.9, 2.04, 3),
  ...pair(inner - turn * 2.08, 1.22, 2),
]
/** Kitchen and small bedroom at the back of the same flat. */
const kitchen = (outer: number, inner: number, turn: 1 | -1) => [
  ...pair(outer + turn * 1.3, 1.5, 3),
  ...pair(inner - turn * 2.4, 1.12, 2),
]

/**
 * The same side of 161–171: a window with two lights, a door to the garden and
 * a short window. Upstairs has no door.
 */
const garden = (outer: number, turn: 1 | -1, floor: number): Hole[] => {
  const hole = (d: number, w: number, low: number, top: number, kind: Hole['kind'] = 'window'): Hole => ({
    kind,
    x: outer + turn * d,
    w,
    low,
    top,
    deep: 0.08,
    lights: 2,
  })
  return [
    hole(1.2, 1.12, 1.24, 2.32),
    hole(1.2, 1.12, 3.88, 4.96),
    hole(4.75, 1.1, 1.62, 2.3),
    hole(4.75, 1.1, 4.24, 4.92),
    hole(kitchenRamp.door, 0.92, floor, floor + 2.08, 'door'),
  ]
}
/** White door with one tall pane. */
function gardenDoor(k: Kit, { x, w, low, top, deep }: Hole) {
  const z = -deep,
    high = top - low
  k.box(x, low + high / 2, z + 0.02, w, high, 0.04, '#dcdbd5')
  for (const s of [-1, 1]) k.box(x + s * (w / 2 - 0.03), low + high / 2, z + 0.05, 0.06, high, 0.08, white)
  k.box(x, top - 0.03, z + 0.05, w - 0.12, 0.06, 0.08, white)
  k.box(x, low + 0.42, z + 0.046, w - 0.16, 0.76, 0.02, white)
  k.box(x, low + 1.42, z + 0.046, 0.62, 1.2, 0.02, white)
  sheet(k, x - 0.26, x + 0.26, low + 0.87, low + 1.97, z + 0.061, 'glass:#4b5a66')
  k.box(x + 0.32, low + 0.98, z + 0.07, 0.035, 0.16, 0.03, 'metal:#b7b2a4')
  k.box(x, low - 0.03, 0.02, w + 0.06, 0.06, deep + 0.12, '#a9a59b')
}
/** Concrete ramp from the corner of the building up to one of these doors, with white rails. */
function doorRamp(k: Kit, corner: number, turn: 1 | -1) {
  const { landing, foot, out, floor, rail } = kitchenRamp
  const [a, b] = landing
  const x = (d: number) => corner + turn * d
  const slab = '#8d8980'
  const level = (d: number) => (d >= a ? floor : (floor * (d - foot)) / (a - foot))
  k.box(x((a + b) / 2), floor / 2 - 0.05, out / 2, b - a, floor + 0.1, out, slab)
  const run = Math.hypot(a - foot, floor),
    slope = turn * Math.atan2(floor, a - foot)
  k.box(x((a + foot) / 2), floor / 2 - 0.05, out / 2, run, 0.1, out, slab, 0, 0, slope)
  k.box(x((a + foot) / 2), floor / 2 + 0.03, out - 0.05, run, 0.08, 0.08, '#c9c5ba', 0, 0, slope)
  const edge = out - 0.05
  const post = (d: number, z: number) => k.rod(x(d), level(d), z, x(d), level(d) + rail, z, 0.024, white, 7)
  const line = (d: number, z: number, e: number, y: number, high: number) =>
    k.rod(x(d), level(d) + high, z, x(e), level(e) + high, y, 0.024, white, 7)
  for (const d of [b - 0.05, (a + b) / 2, a, (a + foot) / 2, foot + 0.05]) post(d, edge)
  post(b - 0.05, 0.12)
  for (const high of [0.5, rail]) {
    line(b - 0.05, 0.12, b - 0.05, edge, high)
    line(b - 0.05, edge, a, edge, high)
    line(a, edge, foot + 0.05, edge, high)
  }
}

function openWindow(k: Kit, { x, w, low, top, deep, lights }: Hole, seed: number) {
  const tall = top - low > 2
  casement(k, x, low, w, top - low, -deep, lights, lights === 2 ? 'plain' : 'top', white, seed)
  if (tall) k.box(x, low + (top - low) * 0.41, -deep + 0.03, w - 0.1, 0.055, 0.066, white)
  k.box(x, low - 0.03, 0.02, w + 0.08, 0.06, deep + 0.1, sill)
}
function openDoor(k: Kit, { x, w, low, top, deep }: Hole, paint: string, glazed = false) {
  const high = top - low,
    z = -deep
  for (const s of [-1, 1]) k.box(x + s * (w / 2 - 0.03), low + high / 2, z + 0.04, 0.06, high, 0.08, white)
  k.box(x, top - 0.03, z + 0.04, w - 0.12, 0.06, 0.08, white)
  k.box(x, low + high / 2 - 0.03, z + 0.02, w - 0.12, high - 0.06, 0.04, paint)
  if (glazed) {
    sheet(k, x - 0.24, x + 0.24, low + 1.02, top - 0.2, z + 0.043, white)
    sheet(k, x - 0.21, x + 0.21, low + 1.05, top - 0.23, z + 0.047, 'glass:#4b5a66')
  }
  k.box(x + 0.3, low + 1, z + 0.055, 0.035, 0.13, 0.04, 'metal:#b7b2a4')
}

type Wall = {
  from: Vec2
  to: Vec2
  planes?: Plane[]
  /** Level top where the wall does not reach a roof. */
  top?: number
  base?: number
  holes?: Hole[]
  paint?: Coat
}
function paintSide(k: Kit, plan: Flats, wall: Wall, finish?: (w: number) => void) {
  const { from, to, planes, holes = [], paint = brick } = wall
  const [a, b] = [toWorld(plan.frame, from), toWorld(plan.frame, to)]
  const w = length(from, to)
  const foot = k.scope === 'district' ? wallProfile(a, b, foundationLevel(plan.site), -0.12).base : 0
  const base = wall.base ?? foot
  // Keep the bond running from one block to the next.
  const phase = (a[0] * (b[0] - a[0]) + a[1] * (b[1] - a[1])) / w
  const tops: Vec2[] =
    wall.top === undefined
      ? wallTop(planes!, { p: from, q: to })
      : [
          [0, wall.top],
          [w, wall.top],
        ]
  alongEdge(k, from, to, () => {
    paintWall(k, { w, base, tops, holes, paint: () => paint, phase })
    holes.forEach((o, i) => {
      if (o.kind === 'window') openWindow(k, o, Math.floor(Math.abs(phase)) + i)
    })
    finish?.(w)
  })
}

/** Outline moved outwards by its own distance on every side. */
export function spread(ring: Vec2[], outs: number[]): Vec2[] {
  const lines = ring.map((p, i) => {
    const q = ring[(i + 1) % ring.length],
      d = length(p, q)
    const u = (q[0] - p[0]) / d,
      v = (q[1] - p[1]) / d
    return { x: p[0] + v * outs[i], y: p[1] - u * outs[i], u, v }
  })
  return lines.map((b, i) => {
    const a = lines[(i + lines.length - 1) % lines.length]
    const t = ((b.x - a.x) * b.v - (b.y - a.y) * b.u) / (a.u * b.v - a.v * b.u)
    return [a.x + a.u * t, a.y + a.v * t]
  })
}
const overhang = 0.24
/** Slopes of one gabled roof with its gutters, verges and ridge tiles. */
function gabled(k: Kit, plan: Flats, ring: Vec2[], planes: [Plane, Plane], eave: 0 | 1, verges: boolean[]) {
  const outs = ring.map((_, i) => (i % 2 === eave ? overhang : verges[i] ? 0.07 : 0))
  const outline = spread(ring, outs)
  // The shared tiler only needs the frame and the eaves of a home.
  const base = { frame: plan.frame, eaves: 5.4 } as HomePlan
  const ends: Point[] = []
  planes.forEach((plane, i) => {
    const other = planes[1 - i]
    const part = clip(outline, [other[0] - plane[0], other[1] - plane[1], other[2] - plane[2]])
    tiles(k, base, { ring: part, plane }, cover)
    // Two pale tile vents on every slope.
    const long = eave ? [ring[0], ring[3]] : [ring[0], ring[1]]
    const steep = Math.atan(Math.hypot(plane[0], plane[1]))
    if (i) return
    for (const t of [0.22, 0.78]) {
      const p: Vec2 = [
        long[0][0] + t * (long[1][0] - long[0][0]) + (eave ? 1.5 : 0),
        long[0][1] + t * (long[1][1] - long[0][1]) + (eave ? 0 : 1.5),
      ]
      k.at(p[0], heightAt(plane, p) + 0.03, -p[1], eave ? -Math.PI / 2 : 0, () =>
        k.box(0, 0, 0, 0.26, 0.06, 0.2, '#7d766b', steep)
      )
    }
    ends.push(
      ...part
        .filter((p) => Math.abs(heightAt(plane, p) - heightAt(other, p)) < 1e-4)
        .map((p): Point => [p[0], heightAt(plane, p) + 0.02, -p[1]])
    )
  })
  if (ends.length > 1) k.rod(...ends[0], ...ends[1], 0.1, '#3b3431', 6)
  outline.forEach((p, i) => {
    const q = outline[(i + 1) % 4]
    const tops = wallTop(planes, { p, q })
    alongEdge(k, p, q, (w) => {
      if (i % 2 === eave) {
        const y = (tops[0][1] + tops.at(-1)![1]) / 2
        k.box(w / 2, y - 0.055, -overhang / 2, w, 0.11, overhang, dark)
        k.box(w / 2, y - 0.03, 0.04, w, 0.07, 0.08, black)
        return
      }
      if (!verges[i]) return
      for (let j = 1; j < tops.length; j++) {
        const [[a, y], [b, h]] = [tops[j - 1], tops[j]]
        const d = Math.hypot(b - a, h - y)
        if (d > 0.1)
          k.box((a + b) / 2, (y + h) / 2 - 0.05, -0.03, d, 0.1, 0.07, dark, 0, 0, Math.atan2(h - y, b - a))
      }
    })
  })
}

function downpipe(k: Kit, x: number, top: number, tint: string, foot = 0) {
  k.cyl(x, (top - 0.25 + foot) / 2, 0.055, 0.036, 0.036, top - 0.25 - foot, tint, 6)
  k.rod(x, top - 0.26, 0.055, x, top - 0.06, overhang, 0.036, tint, 6)
}

/** White box in front of the landing: five tall lights, one on each return. */
function stairBox(k: Kit, plan: Flats) {
  const w = 2 * plan.half + 0.14,
    out = 0.56
  const low = 2.2,
    glass = 2.56,
    top = 5.02
  k.box(0, (low + glass) / 2, out / 2, w, glass - low, out, '#eeede8')
  // A thin shadow gap, then the lead cap under the gutter.
  k.box(0, glass + 0.015, out / 2 + 0.02, w + 0.06, 0.03, out + 0.04, '#cfcec8')
  k.box(0, top + 0.05, out / 2 + 0.03, w + 0.16, 0.1, out + 0.06, '#7b746a')
  const mid = (glass + top) / 2,
    high = top - glass
  for (const s of [-1, 1]) {
    k.box(s * (w / 2 - 0.04), mid, out - 0.04, 0.08, high, 0.08, white)
    k.box(s * (w / 2 - 0.04), mid, 0.03, 0.08, high, 0.06, white)
    k.at(s * (w / 2 - 0.02), 0, out / 2, (s * Math.PI) / 2, () => {
      sheet(k, -out / 2 + 0.05, out / 2 - 0.05, glass + 0.05, top - 0.04, 0, pane)
      for (const y of [glass + 0.05, top - 0.04]) k.box(0, y, -0.02, out - 0.1, 0.07, 0.05, white)
    })
  }
  for (const y of [glass + 0.05, top - 0.04]) k.box(0, y, out - 0.04, w - 0.16, 0.08, 0.07, white)
  const inner = w - 0.16
  for (let i = 1; i < 5; i++) k.box((i / 5 - 0.5) * inner, mid, out - 0.04, 0.055, high, 0.07, white)
  sheet(k, -inner / 2, inner / 2, glass + 0.08, top - 0.08, out - 0.045, pane)
  // Handrail across the glass.
  k.box(0, storey + 0.88, out - 0.12, inner, 0.045, 0.045, white)
  for (const s of [-1, 1]) k.box(s * (inner / 2 - 0.02), storey + 0.88, 0.2, 0.045, 0.045, 0.52, white)
}

/** Flight, landings and walls of the open stair. */
function stairHall(k: Kit, plan: Flats, seed: number) {
  const { half, stair } = plan
  const back = depthAt(plan, stair)
  const inStreet = k.scope === 'district'
  const step = (v: number) =>
    inStreet ? walkHeight(...toWorld(plan.frame, [stair, v])) - foundationLevel(plan.site) : 0
  const [left, right] = halves(plan)
  for (const s of [-1, 1] as const) {
    const [from, to] = s < 0 ? [left[1], left[2]] : [right[3], right[0]]
    const deep = length(from, to)
    // Positions along the wall count from the front on the left and from the back on the right.
    const u = (v: number) => (s < 0 ? v : deep - v)
    const climbing = s === plan.flight
    const at = u(climbing ? 4.95 : 3.75)
    const holes = [step(climbing ? 4.95 : 3.75) + 0.02, storey + 0.02].map(
      (low, i): Hole => ({
        kind: 'door',
        x: at,
        w: 0.94,
        low,
        top: low + 2.08,
        deep: 0.07,
        lights: i,
      })
    )
    paintSide(k, plan, { from, to, top: upperHead, holes, paint: within }, (w) => {
      holes.forEach((o, i) => openDoor(k, o, doors[(seed + i + (climbing ? 2 : 0)) % doors.length], i > 0))
      // Dark red tiles let into the brickwork as a rail.
      const [a, b] = [at - 0.52, at + 0.52]
      sheet(k, 0, a, 1.5, 1.61, 0.006, '#5f2a26')
      sheet(k, b, w, 1.5, 1.61, 0.006, '#5f2a26')
    })
  }
  // Everything below lies in the frame of the block, with Z towards the viewer.
  const f = plan.flight
  const span = (d0: number, d1: number, v0: number, v1: number, y: number, h: number, tint: string) =>
    k.box(fromFlight(plan, (d0 + d1) / 2), y, -(v0 + v1) / 2, Math.abs(d1 - d0), h, Math.abs(v1 - v0), tint)
  const { wide, top, foot, risers } = flight
  const floor = (headroom + storey) / 2,
    thick = storey - headroom
  span(0, 2 * half, -0.5, top, floor, thick, pale)
  span(wide + 0.04, 2 * half, top, back, floor, thick, pale)
  span(0, wide + 0.04, foot + 0.15, back, floor, thick, pale)
  for (const [d0, d1, v0, v1] of [
    [0, 2 * half, -0.5, top],
    [wide + 0.04, 2 * half, top, back],
    [0, wide + 0.04, foot + 0.15, back],
  ])
    span(d0, d1, v0, v1, storey + 0.004, 0.012, '#8a857b')
  span(0, 2 * half, -0.02, back, upperHead + 0.03, 0.06, pale)
  const run = foot - top,
    slope = Math.atan2(storey, run)
  k.box(
    fromFlight(plan, wide / 2 + 0.03),
    storey / 2 - 0.16,
    -(foot + top) / 2,
    wide - 0.06,
    0.16,
    Math.hypot(run, storey) - 0.1,
    pale,
    -slope
  )
  for (let i = 1; i < risers; i++) {
    const y = (storey * i) / risers,
      v = foot - (run * (i - 0.5)) / (risers - 1)
    span(0.05, wide, v - run / (2 * risers - 2), v + run / (2 * risers - 2), y - 0.095, 0.19, '#9b968b')
  }
  // Painted rail up the open side of the flight and round the well.
  const x = fromFlight(plan, wide + 0.02)
  const rail = (v: number, y: number, V: number, Y: number) => k.rod(x, y, -v, x, Y, -V, 0.024, white, 6)
  rail(foot, 0.95, top, storey + 0.95)
  rail(foot, 0.5, top, storey + 0.5)
  rail(top, storey + 0.95, foot + 0.15, storey + 0.95)
  rail(top, storey + 0.5, foot + 0.15, storey + 0.5)
  for (const t of [0, 0.33, 0.67, 1]) {
    const v = foot - t * run,
      y = t * storey
    k.box(x, y + 0.46, -v, 0.035, 0.98, 0.035, white)
    k.box(x, storey + 0.46, -(top + t * (run + 0.15)), 0.035, 0.98, 0.035, white)
  }
  k.box(fromFlight(plan, wide / 2), storey + 0.95, -(foot + 0.15), wide, 0.045, 0.045, white)
  // The store fills the back corner and its painted doors stand out below the bridge.
  const far = 2 * half,
    near = far - store.wide
  span(near, far, back - store.deep, back + store.out, store.high / 2 + 0.01, store.high, teal)
  k.at(fromFlight(plan, near), 0, 0, 0, () => {
    const edge = -f * 0.006
    for (const v of [back - 0.62, back + 0.27])
      k.box(edge, store.high / 2 + 0.02, -v, 0.016, store.high - 0.12, 0.014, dim(teal, 0.6))
    k.box(edge * 2, 1.05, -(back - 0.5), 0.03, 0.12, 0.03, 'metal:#b7b2a4')
  })
  // Dark boards behind the bridge on the side of the flight, open beside them.
  k.box(
    fromFlight(plan, half * 0.52),
    (storey + upperHead) / 2,
    -(back - 0.05),
    half * 1.04,
    upperHead - storey,
    0.08,
    screen
  )
  for (let i = 1; i < 7; i++)
    k.box(
      fromFlight(plan, (half * 1.04 * i) / 7),
      (storey + upperHead) / 2,
      -(back - 0.005),
      0.014,
      upperHead - storey,
      0.014,
      dim(screen, 0.6)
    )
  k.box(
    fromFlight(plan, 2 * half - 0.04),
    (storey + upperHead) / 2,
    -(back - 0.05),
    0.08,
    upperHead - storey,
    0.08,
    screen
  )
  k.box(fromFlight(plan, half * 1.5), upperHead - 0.12, -(back - 0.05), half, 0.24, 0.08, screen)
}

/** Deck and flat roof between the bar and the end unit. */
function bridge(k: Kit, plan: Flats) {
  const [a, b, c, d] = plan.bridge
  const v0 = depthAt(plan, plan.stair),
    v1 = (plan.end[0][1] + plan.end[1][1]) / 2
  const l = (a[0] + d[0]) / 2,
    r = (b[0] + c[0]) / 2
  const mid = (l + r) / 2,
    wide = r - l,
    deep = v1 - v0,
    z = -(v0 + v1) / 2
  k.box(mid, (headroom + storey) / 2 + 0.01, z, wide, storey - headroom, deep, deck)
  k.box(mid, storey + 0.024, z, wide - 0.1, 0.012, deep, '#8a857b')
  k.box(mid, upperHead + 0.08, z, wide + 0.16, 0.16, deep, '#8d8a83')
  k.box(mid, upperHead + 0.17, z, wide + 0.1, 0.03, deep, '#5b5b59')
  k.box(mid, upperHead - 0.006, z, wide, 0.012, deep, '#d5d5cf')
  // Horizontal timber slats under a white rail. The colder side also has tall uprights.
  const north = plan.frame.dz > 0 ? -1 : 1
  for (const s of [-1, 1]) {
    const x = s < 0 ? l + 0.05 : r - 0.05
    for (let i = 0; i < 8; i++) k.box(x, storey + 0.13 + i * 0.112, z, 0.03, 0.062, deep, slat)
    k.box(x, storey + 1.04, z, 0.06, 0.05, deep, white)
    const posts = s === north ? 4 : 3
    for (let i = 0; i < posts; i++) {
      const v = v0 + 0.05 + (i * (deep - 0.1)) / (posts - 1)
      const high = s === north ? upperHead - storey : 1.02
      k.box(x - s * 0.04, storey + high / 2, -v, 0.045, high, 0.045, s === north ? '#2e2c2b' : slat)
    }
  }
}

// Two lines of black figures on a pale enamelled plate.
function plate(k: Kit, x: number, y: number, z: number, numbers: Vec2 | undefined) {
  k.box(x, y, z, 0.46, 0.24, 0.016, '#dfe0c8')
  if (!numbers || typeof document === 'undefined') return
  const [first, last] = numbers
  const step = (last - first) / 5
  const lines = [3, 0].map((from) => [0, 1, 2].map((i) => first + (from + i) * step).join('  '))
  const { map, onBeforeRender } = paintedSheet(256, 128, (ctx) => {
    ctx.fillStyle = '#e2e3cb'
    ctx.fillRect(0, 0, 256, 128)
    ctx.fillStyle = '#23241f'
    ctx.font = '700 50px Arial,sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    lines.forEach((line, i) => ctx.fillText(line, 128, 36 + i * 58, 236))
  })
  const material = new T.MeshStandardMaterial({ map, roughness: 0.5 })
  material.onBeforeRender = onBeforeRender
  const mesh = new T.Mesh(new T.PlaneGeometry(0.44, 0.22), material)
  mesh.position.set(x, y, z + 0.01)
  k.mountSign(mesh)
}

export function paintFlats(k: Kit, site: Feature, options: FlatOptions) {
  const plan = planFlats(site, options.edge, options.flight ?? -1)
  const { frame, bar, end, half, stair, joined } = plan
  const profile = options.bar ?? even,
    cross = options.end ?? even
  const seed = Number.parseInt(site.id.slice(1)) || 0
  const planes = barPlanes(plan, profile),
    over = endPlanes(plan, cross)
  const [left, right] = halves(plan)
  k.at(frame.x, 0, frame.z, Math.atan2(-frame.dz, frame.dx), () => {
    // Stair side. From outside, every long side has its living rooms on the left.
    const l = stair - half,
      r = stair + half
    paintSide(k, plan, { from: left[0], to: left[1], planes, holes: living(0, l, 1) }, () => {
      plate(k, l - 0.42, 1.86, 0.01, options.numbers)
      k.box(l - 4.2, 0.24, 0.006, 0.23, 0.16, 0.02, '#97938a')
      if (joined.left) downpipe(k, 0.12, profile.near, cream)
    })
    paintSide(
      k,
      plan,
      { from: right[0], to: right[1], planes, holes: living(length(right[0], right[1]), 0, -1) },
      (w) => {
        downpipe(k, 0.42, profile.near, black, 0.9)
        k.cyl(0.42, 0.48, 0.055, 0.036, 0.036, 0.9, cream, 6)
        if (joined.right) downpipe(k, w - 0.12, profile.near, cream)
      }
    )
    paintSide(k, plan, { from: left[1], to: right[0], base: 5.02, planes })
    alongEdge(k, left[1], right[0], (w) => k.at(w / 2, 0, 0, 0, () => stairBox(k, plan)))
    stairHall(k, plan, seed)
    // Far side, broken by the passage and the bridge.
    const level = ([u, v]: Vec2) =>
      k.scope === 'district' ? walkHeight(...toWorld(frame, [u, v])) - foundationLevel(site) : 0
    const doorways = (holes: Hole[]) => {
      for (const o of holes) if (o.kind === 'door') gardenDoor(k, o)
    }
    const rear = length(right[2], right[3]),
      far = length(left[2], left[3])
    const near = options.gardenDoors
      ? garden(0, 1, level([bar[2][0] - kitchenRamp.door, bar[2][1] + 0.3]) + 0.03)
      : kitchen(0, rear, 1)
    paintSide(k, plan, { from: right[2], to: right[3], planes, holes: near }, (w) => {
      doorways(near)
      downpipe(k, w - 0.12, profile.far, black)
    })
    const lawn = level([bar[3][0] + kitchenRamp.door, bar[3][1] + 0.3])
    const away = options.gardenDoors ? garden(far, -1, lawn + kitchenRamp.floor + 0.03) : kitchen(far, 0, -1)
    paintSide(k, plan, { from: left[2], to: left[3], planes, holes: away }, () => {
      doorways(away)
      if (options.gardenDoors) k.at(0, lawn, 0, 0, () => doorRamp(k, far, -1))
      downpipe(k, 0.12, profile.far, black)
    })
    paintSide(k, plan, { from: right[3], to: left[2], base: upperHead, planes })
    // Gables of the bar. The windows stand just behind the middle.
    for (const side of ['left', 'right'] as const) {
      const [from, to] = side === 'left' ? [bar[3], bar[0]] : [bar[1], bar[2]]
      const free = !joined[side],
        w = length(from, to)
      const x = w * (side === 'left' ? 0.45 : 0.55)
      const tall = [0.1, 2.76].map(
        (low): Hole => ({ kind: 'window', x, w: 0.6, low, top: low + 2.24, deep: 0.08, lights: 1 })
      )
      paintSide(k, plan, { from, to, planes, holes: free ? tall : [] }, () => {
        // A dark joint runs across at the eaves of the plain roofs.
        if (free && profile === even) k.box(w / 2, profile.near + 0.01, 0, w - 0.02, 0.022, 0.012, '#5d5346')
        if (options.plate?.[0] === side)
          plate(k, options.plate[1] === 'left' ? 0.42 : w - 0.42, 1.8, 0.01, options.numbers)
        if (options.gardenDoors && side === 'left') k.box(w * 0.15, 2.34, 0.006, 0.2, 0.16, 0.02, '#26262a')
        if (!options.screen || side === 'left') return
        // Slatted timber screen at the corner of the path.
        const { from: a, to: b, back, height } = slats
        for (let i = 0; i < 9; i++)
          k.box(w + (a + b) / 2, 0.16 + i * 0.185, -back, b - a, 0.11, 0.035, '#5d4336')
        for (const u of [a + 0.04, b - 0.04])
          k.box(w + u, height / 2 - 0.01, -back - 0.04, 0.05, height, 0.05, '#4c362b')
      })
    }
    gabled(k, plan, bar, planes, 0, [false, !joined.right, false, !joined.left])

    // End unit. Its living rooms look to the sunnier side.
    const door = (low: number): Hole => ({
      kind: 'door',
      x: stair - end[0][0],
      w: 0.94,
      low,
      top: low + 2.08,
      deep: 0.07,
      lights: 0,
    })
    const step =
      k.scope === 'district'
        ? walkHeight(...toWorld(frame, [stair, end[0][1] - 0.3])) - foundationLevel(site)
        : 0
    const entries = [door(step + 0.03), door(storey + 0.03)]
    paintSide(k, plan, { from: end[0], to: end[1], planes: over, holes: entries }, () =>
      entries.forEach((o, i) => openDoor(k, o, doors[(seed + 3 * i + 1) % doors.length], true))
    )
    const sunny = frame.dz > 0
    const sideWindows = (deep: number, fromBridge: boolean, sun: boolean) => {
      const x = (v: number) => (fromBridge ? v : deep - v)
      return sun
        ? [...pair(x(Math.min(2.6, deep * 0.32)), 1.22, 2), ...pair(x(deep - 1.7), 2.04, 3)]
        : [...pair(x(2.1), 1.12, 2), ...pair(x(deep - 1.45), 1.5, 3)]
    }
    const e = length(end[1], end[2]),
      w = length(end[3], end[0])
    paintSide(k, plan, { from: end[1], to: end[2], planes: over, holes: sideWindows(e, true, sunny) }, (x) =>
      downpipe(k, x - 0.14, cross.far, black)
    )
    const low = options.gardenDoors
      ? garden(0, 1, level([end[3][0] - 0.3, end[3][1] - kitchenRamp.door]) + 0.03)
      : sideWindows(w, false, !sunny)
    paintSide(k, plan, { from: end[3], to: end[0], planes: over, holes: low }, () => {
      doorways(low)
      downpipe(k, 0.14, cross.near, black)
    })
    paintSide(k, plan, { from: end[2], to: end[3], planes: over })
    gabled(k, plan, end, over, 1, [true, false, !joined.outer, false])
    bridge(k, plan)
  })
  // Tarmac through the stair and below the bridge.
  terrain(k, () =>
    k.at(frame.x, 0, frame.z, Math.atan2(-frame.dz, frame.dx), () => {
      const v = depthAt(plan, stair)
      const strip = (ring: Vec2[]) =>
        k.convexGround(
          ring.map(([x, y]): [number, number] => [x, -y]),
          0.004,
          'asphalt:#8d8a85'
        )
      strip([
        [stair - half, 0],
        [stair + half, 0],
        [stair + half, v],
        [stair - half, v],
      ])
      const { bridge: b } = plan
      strip([[b[0][0], v], [b[1][0], v], b[2], b[3]])
    })
  )
}
