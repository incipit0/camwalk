import { terrainHeight } from '@camwalk/shared'
import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { length } from '../streetPlan'
import type { Floor } from './placeFloors'
import { rayDolbyFloors } from './rayDolbyDecks'
import { footWidth, roadSection } from './roadSection'

type Point = [number, number, number]
type Lane = {
  id: string
  before?: string[]
  after?: string[]
  reverse?: boolean
  // Use the through road for short paths ending in a junction on the ramp.
  parallel?: [axis: string, offset: number]
  // Metres of adjoining way inside a common span when parallel ways
  // change their bridge tag at different places.
  extend?: [number, number]
}
type Profile = {
  // Parallel paths are ordered across the same deck, from -half to +half.
  lanes: Lane[]
  levels: number[]
  // Metres along each connecting way. Zero meets the ground in the final
  // span. Omitted ends share an elevated node with another bridge.
  start?: number
  end?: number
  tie?: number
  arch?: number
  walks?: number
  cover?: number
}

export const regionalDeckDepth = 0.25
// The enclosed gallery floor is inferred from the roof at 13.98 m ODN.
export const sighsLevel = 3.64

// Absolute metres over the in-game Cam. Samples follow the mapped way in
// equal fractions of its length, including the curved paths at Equiano.
// Environment Agency 1 m last-return DSM, using the local water convention
// in tools/terrain. The bare-earth DTM removes the decks. Parapets,
// soffits and untied lengths over dry land are estimates.
const magdalene = { id: 'w3992971', before: ['w24443713'], after: ['w3992970'] }
const profiles: Profile[] = [
  { lanes: [{ id: 'w26201064' }], levels: [2.57, 2.79, 2.83, 2.7, 2.38], arch: 0 }, // Wren
  {
    lanes: [{ id: 'w172186487', after: ['w1352786952'] }],
    levels: [1.84, 3.17, sighsLevel, sighsLevel, sighsLevel, sighsLevel, sighsLevel],
    start: 0,
    end: 13,
    arch: 0.3,
    cover: 4.21,
  },
  {
    // The west walk turns into the carriageway before the dry tie.
    // Fit both paths along the road, with estimated widths from their
    // mapped offsets, the 1 m DSM and the Quayside corner at +4.96 m.
    lanes: [
      { ...magdalene, id: 'w1447831381', parallel: [magdalene.id, -3.4] },
      magdalene,
      { ...magdalene, id: 'w1447830675', parallel: [magdalene.id, 4.2] },
    ],
    levels: [2.5, 2.66, 2.77, 2.66, 2.44],
    tie: 0.071,
    start: 9,
    end: 9,
  }, // Bridge Street
  {
    lanes: [{ id: 'w3986910', before: ['w1328818226', 'w421620854'], after: ['w1328818223', 'w1328818227'] }],
    levels: [4.97, 5.32, 5.42, 5.37, 5.15],
    start: 32,
    end: 37,
  }, // Victoria Avenue
  // Jesus Lock. Fit shorter runs to the sharp turns at both landings,
  // keeping the steps crossing beneath the north end clear.
  {
    lanes: [{ id: 'w30335817' }],
    levels: [1.92, 3.5, 4.75, 4.77, 4.79, 4.79, 4.77, 4.65, 2.48],
    start: 0,
    end: 0,
  },
  {
    lanes: [{ id: 'w30163293', before: ['w143760238'], after: ['w30163294'] }],
    levels: [3.81, 4.77, 4.84, 4.83, 4.21],
    start: 28,
    end: 23,
  }, // Fort St George
  { lanes: [{ id: 'w397798569' }], levels: [0.99, 4.23], start: 0 },
  { lanes: [{ id: 'w30163306' }], levels: [4.23, 4.51, 4.64, 4.65, 4.28] }, // Cutter Ferry
  { lanes: [{ id: 'w30163307', after: ['w397798565'] }], levels: [4.28, 1.42], end: 4 },
  // Both carriageways and flanking paths of Elizabeth Way.
  {
    lanes: [
      { id: 'w42282142', before: ['w42282139'], after: ['w397798568'] },
      { id: 'w23207128', before: ['w1134560899'], after: ['w397798559'] },
      { id: 'w397798560', before: ['w3994633'], after: ['w3994622'], reverse: true },
      { id: 'w42282141', before: ['w4861639'], after: ['w397798566'] },
    ],
    levels: [4.84, 5.97, 6.69, 6.88, 7.03, 6.9, 6.56, 6.32, 6.11],
    start: 41,
    end: 39,
  },
  // Equiano. Two separate paths join at the same elevated forks.
  { lanes: [{ id: 'w24493042', before: ['w136121568'] }], levels: [1.86, 2.31, 2.91, 3.5, 4.09], start: 6 },
  { lanes: [{ id: 'w24493044' }], levels: [4.09, 4.62, 4.93, 4.78, 4.27] },
  { lanes: [{ id: 'w24493046' }], levels: [4.09, 4.24, 4.31, 4.32, 4.27] },
  { lanes: [{ id: 'w43790734', after: ['w24493047'] }], levels: [4.27, 3.67, 3.15, 2.6, 2.13], end: 7.8 },
  {
    lanes: [{ id: 'w4008103', before: ['w56051015'], after: ['w274497182'] }],
    levels: [3.75, 4.17, 4.18, 3.13, 1.75],
    start: 33,
    end: 5,
  }, // Green Dragon
  // Upstream of Mill Pond. Keep the game water plane at zero.
  // Western Fen Causeway. Project the staggered footway, carriageway
  // and cycleway onto a common 32.3 m span. The 7.37–7.41 m ODN road
  // must stay level across the lanes. Meet the raised pavement at the
  // dry ties with 5 mm clearance over the 66 mm back edge.
  {
    lanes: [
      { id: 'w1430230234', before: ['w1430230228'], after: ['w1430230233'], reverse: true, extend: [0, 15.4] },
      { id: 'w37779165', before: ['w53456163'], after: ['w37779166'], extend: [2.6, 13.1] },
      { id: 'w87285858', before: ['w1383083465'], after: ['w87285856'], reverse: true, extend: [13.3, 0] },
    ],
    levels: [2.03, 2, 1.99, 1.99, 1.98],
    start: 34,
    end: 30,
    tie: 0.071,
  },
  {
    lanes: [
      { id: 'w1430230230', before: ['w1430230233'], after: ['w1430230231'], reverse: true },
      { id: 'w3993075', before: ['w37779166'], after: ['w4276106'] },
      { id: 'w87285860', before: ['w87285856'], after: ['w87285863'], reverse: true },
    ],
    levels: [4.07, 4.36, 4.44, 4.29, 3.95],
    start: 20,
    end: 17,
  },
  {
    lanes: [{ id: 'w3997774', before: ['w26810260'], after: ['w3997770', 'w586098453'] }],
    levels: [3.12, 3.33, 3.32, 3.17, 2.86],
    start: 16,
    end: 12,
  }, // Sheep's Green
  // Crusoe Bridge is one level span between two runs of steps.
  { lanes: [{ id: 'w3993093' }], levels: [1.75, 3.58], start: 0 },
  { lanes: [{ id: 'w104111894' }], levels: [3.58, 3.61, 3.64, 3.64, 3.6] },
  { lanes: [{ id: 'w104111897' }], levels: [3.6, 1.75], end: 0 },
  // Railway crossings. Leave the guided busway and cycle path below
  // Hills Road. Keep the mapped side paths and fill the remaining
  // pavement widths from the same section used on the adjoining street.
  {
    lanes: [
      { id: 'w1558210078', before: ['w1558210077'], after: ['w1558210076'], reverse: true },
      { id: 'w53664089', before: ['w108856417'], after: ['w4678116'] },
    ],
    levels: [15.19, 15.43, 15.65, 15.8, 15.93, 16.02, 16.02, 15.98, 15.88],
    start: 65.75,
    end: 95,
    walks: 2,
  },
  {
    lanes: [{ id: 'w4241931', before: ['w108165636'], after: ['w819481581'] }],
    levels: [15.55, 15.75, 15.85, 15.87, 15.82, 15.69, 15.5, 15.24, 14.95],
    start: 65,
    end: 48,
    walks: 3,
  },
  {
    lanes: [
      { id: 'w1408673477', before: ['w1408673476'], after: ['w914460206'], reverse: true },
      { id: 'w4276093', before: ['w440482898'], after: ['w3030888'] },
      { id: 'w4276095', before: ['w4276096'], after: ['w3753023'], reverse: true },
    ],
    levels: [7.2, 7.82, 8.43, 9.02, 9.16, 8.62, 8.01, 7.38, 6.71],
    start: 64,
    end: 93,
  },
  // Carter. The measured step at each portal separates roof height from
  // the inferred cycle deck. Its two ramps outside the cover remain open.
  {
    lanes: [{ id: 'w3709356', before: ['w5236371'], after: ['w4276098'] }],
    levels: [13.87, 15.31, 16.73, 17.8, 18.13, 17.73, 16.63, 15.1, 13.52],
    start: 62,
    end: 56,
    cover: 2.47,
  },
]

type Under = [number, number, number, number]
type Strip = {
  a: Point
  b: Point
  c: Point
  d: Point
  way: Feature
  rails: number
  walks: number
  start: number
  end: number
  under: Under
  cover: number
  tie?: number
  centre?: [number, number]
}
const spans = new Map<Feature, Strip[][]>()
const cells = new Map<number, Strip[]>()
const key = (x: number, z: number) => Math.floor(x / 16) * 2048 + Math.floor(z / 16)

function register(parts: Strip[], piece: Strip) {
  parts.push(piece)
  const { a, b, c, d } = piece
  const right = Math.max(a[0], b[0], c[0], d[0])
  const last = Math.max(a[2], b[2], c[2], d[2])
  for (let x = Math.floor(Math.min(a[0], b[0], c[0], d[0]) / 16) * 16; x <= right; x += 16)
    for (let z = Math.floor(Math.min(a[2], b[2], c[2], d[2]) / 16) * 16; z <= last; z += 16) {
      const id = key(x, z)
      const cell = cells.get(id)
      if (cell) cell.push(piece)
      else cells.set(id, [piece])
    }
}

// Use the actual adjoining trail, even when the approach turns through a
// corner. An extension of the bridge chord would land beside the path.
function approach(roads: Map<string, Feature>, p: Vec2, ids: string[] = [], remaining = 0) {
  const pts: Vec2[] = []
  for (const id of ids) {
    const { points } = roads.get(id)!
    const path = length(p, points[0]) < 0.01 ? points : [...points].reverse()
    for (const q of path.slice(1)) {
      const d = length(p, q)
      if (remaining <= d + 0.001) {
        pts.push([p[0] + ((q[0] - p[0]) * remaining) / d, p[1] + ((q[1] - p[1]) * remaining) / d])
        return pts
      }
      remaining -= d
      pts.push(q)
      p = q
    }
  }
  return pts
}

function track(roads: Map<string, Feature>, lane: Lane, profile: Profile) {
  const way = roads.get(lane.id)!
  const [id, offset] = lane.parallel ?? [lane.id, 0]
  const pointsOnRoad = roads.get(id)!.points
  const main = lane.reverse ? [...pointsOnRoad].reverse() : pointsOnRoad
  const [lead, trail] = lane.extend ?? [0, 0]
  const before = approach(roads, main[0], lane.before, (profile.start ?? 0) + lead)
  const after = approach(roads, main.at(-1)!, lane.after, (profile.end ?? 0) + trail)
  const points = [...before.reverse(), ...main, ...after]
  const axis = { ...way, points }
  const parts: Strip[][] = main.slice(1).map(() => [])
  spans.set(way, parts)
  const sections = points.slice(1).map((_, i) => roadSection(axis, i))
  const stops = [0]
  for (const { d } of sections) stops.push(stops.at(-1)! + d)
  const origin = stops[before.length] - lead
  const finish = stops[before.length + main.length - 1] + trail
  const total = finish - origin
  // Stations are fractions over water and metres along each dry approach.
  const stations = stops.map((v) =>
    v < origin ? v - origin : v > finish ? 1 + (v - finish) : (v - origin) / total
  )
  const distance = (t: number) => (t < 0 ? t : t > 1 ? total + t - 1 : t * total)
  function segment(t: number) {
    let i = 0
    while (i < sections.length - 1 && stations[i + 1] <= t) i++
    return i
  }
  function sample(t: number, side: number, extra = 0): Point {
    const i = segment(t)
    const { point, half, d } = sections[i]
    return point((origin + distance(t) - stops[i]) / d, offset + side * (half + extra), 0)
  }
  function part(t: number) {
    const i = Math.max(0, Math.min(parts.length - 1, segment(t) - before.length))
    return parts[lane.reverse ? parts.length - 1 - i : i]
  }
  return { way, stations, sample, part, total, distance, node: (i: number) => stations[before.length + i] }
}

function makeDeck(roads: Map<string, Feature>, profile: Profile) {
  const { levels, start = 0, end = 0, arch, walks = 0 } = profile
  const tracks = profile.lanes.map((l) => track(roads, l, profile))
  const knots = levels.map((_, i) => i / (levels.length - 1))
  // At Equiano the walking and cycle decks part at a fork. Split the
  // approach across its middle and meet at the intersection of the two
  // inner kerbs. Only the outside rail continues over a fork.
  const first = tracks[0]
  const fork = first.way.id === 'w24493044' ? 2 : first.way.id === 'w24493046' ? 1 : 0
  const south = 4.65 / first.total,
    north = 1 - 2.78 / first.total
  if (fork) knots.push(south, north)
  const portal = first.way.id === 'w3709356' ? 1.8 / first.total : 0
  if (portal) knots.push(portal)
  // Cut the rail and join each stair or platform to the actual outer
  // edge. A mapped node in the middle of a lane is not the kerb.
  type Join = (a: Point, b: Point) => void
  const gates: { lane: number; side: number; slot: number; start: number; end: number; join: Join }[] = []
  tracks.forEach(({ way, total, node }, lane) => {
    function gate(side: number, start: number, end: number, join: Join) {
      gates.push({ lane, side, slot: side < 0 ? lane : lane + 1, start, end, join })
      knots.push(start, end)
    }
    function branch(side: number, at: number, join: Join) {
      gate(side, node(at) - 0.92 / total, node(at) + 0.92 / total, join)
    }
    if (way.id === 'w4241931') gate(-1, 1 + 3.2, 1 + 5.2, (a, b) => millSteps(roads, a, b))
    if (way.id === 'w3709356') gate(1, 1 + 2.4, 1 + 4.04, (a, b) => carterSteps(roads, a, b))
    if (way.id === 'w42282141') branch(1, 1, (a, b) => sideFlight(roads, a, b, 'w272542830', 'w272542825'))
    if (way.id === 'w1558210078')
      gate(-1, 1 + 11.23, 1 + 13.07, (a, b) => sideFlight(roads, a, b, 'w108856416'))
    if (way.id === 'w3986910') {
      // Victoria Avenue. Both paths meet on the approach above the
      // towpath. The 1 m last-return DSM puts each flight partly on
      // the mapped footway. Estimate the tread ends between its breaks
      // in grade, tying to the modelled road and the lower approach.
      gate(1, 1 + 7.01, 1 + 8.85, (a, b) =>
        sideFlight(roads, a, b, 'w1131980869', 'w127722320', {
          foot: [551.7, 1.83, -1009.2],
          turn: [557.2, -1008.0],
        })
      )
      gate(-1, 1 + 8.64, 1 + 10.48, (a, b) =>
        sideFlight(roads, a, b, 'w127722319', 'w1131980868', {
          foot: [575.2, 1.72, -1004.06],
          turn: [569.05, -1005.5],
        })
      )
    }
    if (way.id === 'w43790734') {
      branch(-1, 1, (a, b) => lookout(roads, 'w24493056', a, b))
      branch(1, 4, (a, b) => lookout(roads, 'w24493055', a, b))
    }
  })
  for (const { stations } of tracks) knots.push(...stations)
  if (arch !== undefined) for (let i = 0; i <= 18; i++) knots.push(arch + ((1 - arch) * i) / 18)
  // A short return to each bank closes the end of the retaining wall.
  if (start) knots.push(-Math.min(start / 2, 2))
  if (end) knots.push(1 + Math.min(end / 2, 2))
  const stops = knots.sort((a, b) => a - b).filter((s, i) => !i || s - knots[i - 1] > 0.00001)
  function edges(t: number) {
    // Share the boundaries of neighbouring paths. Keep mapped footway
    // widths and split any median between the two carriageways.
    const last = tracks.at(-1)!
    if (fork && (t === 0 || t === 1)) {
      const ramp = roads.get(t === 0 ? 'w24493042' : 'w43790734')!
      const { point, half } = roadSection(ramp, t === 0 ? ramp.points.length - 2 : 0)
      const r = fork === 2 ? 0 : -half
      return [point(1 - t, r, 0), point(1 - t, r + half, 0)]
    }
    const row = [first.sample(t, -1, walks & 1 ? footWidth(first.way) : 0)]
    if (tracks.length > 1) {
      row.push(first.sample(t, 1))
      if (tracks.length === 4) {
        const [x, , z] = tracks[1].sample(t, 0),
          [u, , v] = tracks[2].sample(t, 0)
        row.push([(x + u) / 2, 0, (z + v) / 2])
      }
      if (tracks.length > 2) row.push(last.sample(t, -1))
    }
    row.push(last.sample(t, 1, walks & 2 ? footWidth(last.way) : 0))
    // Straighten the short chord across a mitre to share the landing seam.
    for (const g of gates)
      if (t > g.start && t < g.end) {
        const { sample } = tracks[g.lane]
        const [x, , z] = sample(g.start, g.side),
          [u, , v] = sample(g.end, g.side)
        const k = (t - g.start) / (g.end - g.start)
        row[g.slot] = [x + (u - x) * k, 0, z + (v - z) * k]
      }
    if (fork && (t === south || t === north))
      row[fork === 2 ? 0 : 1] = t === south ? [1747.19, 4.2, -1049.68] : [1734.07, 4.32, -1085.57]
    return row
  }
  // Allow for crossfall on the wide roads with raised pavement at the tie.
  const ground = (p: Point) => terrainHeight(p[0], p[2]) + (profile.tie ?? (walks ? 0.061 : 0.032))
  const firstRow = edges(-start),
    lastRow = edges(1 + end)
  const foot = firstRow.map(ground),
    tail = lastRow.map(ground)
  // Where two mapped side paths set the kerbs, their midpoint can
  // be a metre or more away from the approach centreline.
  // Taper the paint out to that line, staying centred on the span.
  const lineOffset = (row: Point[], t: number) => {
    if (tracks.length !== 3) return 0
    const [x, , z] = row[1],
      [u, , v] = row[2],
      [a, , b] = tracks[1].sample(t, 0)
    return ((a - (x + u) / 2) * (u - x) + (b - (z + v) / 2) * (v - z)) / Math.hypot(u - x, v - z)
  }
  const entry = lineOffset(firstRow, -start),
    exit = lineOffset(lastRow, 1 + end)
  const centre = (t: number) => (t < 0 ? (-t / start) * entry : t > 1 ? ((t - 1) / end) * exit : 0)
  function cross(t: number) {
    const points = edges(t)
    const below = points.map((p, i) => {
      const s = Math.max(0, Math.min(t, 1)) * (levels.length - 1),
        j = Math.min(levels.length - 2, Math.floor(s))
      let y = levels[j] + (levels[j + 1] - levels[j]) * (s - j)
      if (fork && p[1]) y = p[1]
      if (t <= 0 && profile.start !== undefined) y = start ? y + (foot[i] - y) * (-t / start) : foot[i]
      if (t >= 1 && profile.end !== undefined) y = end ? y + (tail[i] - y) * ((t - 1) / end) : tail[i]
      p[1] = y
      const thin = y - regionalDeckDepth
      if (arch !== undefined) {
        const u = (2 * (t - arch)) / (1 - arch) - 1
        return -0.15 + (thin + 0.15) * Math.sqrt(Math.max(0, 1 - u * u))
      }
      return t < 0 || t > 1 ? Math.min(thin, ground(p) - 0.25) : thin
    })
    return { points, below }
  }
  let prev = cross(stops[0])
  for (let k = 1; k < stops.length; k++) {
    const s = stops[k - 1],
      u = stops[k],
      next = cross(u)
    tracks.forEach(({ way, distance, part }, i) => {
      const { points: p, below: l } = prev,
        { points: q, below: h } = next
      let rails = (i === 0 ? 1 : 0) | (i === tracks.length - 1 ? 2 : 0)
      if (fork && (s === 0 || u === 1)) rails = fork
      const paving = walks & rails
      for (const g of gates)
        if (g.lane === i && s >= g.start && u <= g.end) {
          rails &= g.side < 0 ? 2 : 1
          if (s === g.start) {
            const a = p[g.slot],
              b = cross(g.end).points[g.slot]
            if (g.side < 0) g.join(a, b)
            else g.join(b, a)
          }
        }
      register(part((s + u) / 2), {
        a: p[i],
        b: p[i + 1],
        c: q[i + 1],
        d: q[i],
        way,
        rails,
        walks: paving,
        start: distance(s),
        end: distance(u),
        tie: (k === 1 && start ? 1 : 0) | (k === stops.length - 1 && end ? 2 : 0),
        centre: i === 1 && tracks.length === 3 ? [centre(s), centre(u)] : undefined,
        cover: s >= portal && u <= 1 ? (profile.cover ?? 0) : 0,
        under: [l[i], l[i + 1], h[i + 1], h[i]],
      })
    })
    prev = next
  }
}

function connection(
  way: Feature,
  a: Point,
  b: Point,
  c: Point,
  d: Point,
  rails: number,
  open = false,
  index = 0,
  { soffit, cover = 0 }: Pick<Floor, 'soffit' | 'cover'> = {}
) {
  const pieces: Strip[][] = spans.get(way) ?? []
  spans.set(way, pieces)
  const parts = (pieces[index] ??= [])
  const bottom = ([x, y, z]: Point) => soffit ?? (open ? y : terrainHeight(x, z)) - regionalDeckDepth
  register(parts, {
    a,
    b,
    c,
    d,
    way,
    rails,
    walks: 0,
    cover,
    start: 0,
    end: Math.hypot(d[0] - a[0], d[2] - a[2]),
    under: [bottom(a), bottom(b), bottom(c), bottom(d)],
  })
}

// The two closed eight-sided ways on Equiano are solid lookouts in the
// survey. Fill their centres and leave a chord open toward the path.
function lookout(roads: Map<string, Feature>, id: string, a: Point, b: Point) {
  const loop = roads.get(id + '.2')!
  const y = (a[1] + b[1]) / 2
  const slots = loop.points.slice(1).map(() => [] as Strip[])
  spans.set(loop, slots)
  const ring = slots.map((_, i) => roadSection(loop, i).point(0, -0.44, y))
  const [x, z] = loop.points.slice(1).reduce<Vec2>(([x, z], [u, v]) => [x + u / 8, z + v / 8], [0, 0])
  ring[0] = [(ring[1][0] + ring[7][0]) / 2, y, (ring[1][2] + ring[7][2]) / 2]
  connection(roads.get(id)!, a, b, ring[7], ring[1], 3, true)
  for (let i = 0; i < 8; i += 2)
    connection(loop, ring[i], ring[(i + 7) % 8], [x, y, z], ring[i + 1], i === 0 ? 0 : 5, true, i)
}

// The upper path and the stair share one mitred turn. Follow the
// surveyed way down from the deck edge to the actual ground at each
// foot. At Hills Road the upper return is part of the same way.
function sideFlight(
  roads: Map<string, Feature>,
  a: Point,
  b: Point,
  stairId: string,
  landingId?: string,
  survey?: { foot: Point; turn: Vec2 }
) {
  const stairs = roads.get(stairId)!,
    landing = landingId ? roads.get(landingId)! : stairs
  const [start, corner, end] = stairs.points
  const foot: Vec2 = survey ? [survey.foot[0], survey.foot[2]] : start
  const turn = survey?.turn ?? corner
  const axis = { ...stairs, points: [landingId ? landing.points[1] : end, turn, foot] }
  const { point, half } = roadSection(axis, 1)
  // At Hills Road the inside edge follows the retaining wall. A
  // symmetric flight would leave a narrow pocket between the two.
  const inner = stairs.id === 'w108856416' ? 1.5 : half
  const y = (a[1] + b[1]) / 2
  const l = point(0, -half, y),
    r = point(0, inner, y)
  const open = landing.tags.bridge === 'yes',
    index = landingId ? 0 : 1
  connection(landing, a, b, r, l, 3, open, index)
  const base = (offset: number): Point => {
    const [x, , z] = point(1, offset, 0)
    return [x, survey?.foot[1] ?? terrainHeight(x, z) + 0.032, z]
  }
  const d = base(-half),
    c = base(inner)
  // Keep the first tread square. A mitre carried straight into the
  // stair can put the centre of a tread 24 cm above its collision plane.
  const run = Math.min(Math.hypot(l[0] - d[0], l[2] - d[2]), Math.hypot(r[0] - c[0], r[2] - c[2])) - 0.15
  const t = run / length(foot, turn)
  const head = ([x, , z]: Point): Point => [x + (turn[0] - foot[0]) * t, y, z + (turn[1] - foot[1]) * t]
  const left = head(d),
    right = head(c)
  connection(landing, l, r, right, left, 3, open, index)
  connection(stairs, left, right, c, d, 3)
  if (survey) {
    // The mapped way includes a gently sloping apron before the flight.
    const approach = roadSection(stairs, 0)
    const toe = (offset: number): Point => {
      const [x, , z] = approach.point(0, offset, 0)
      return [x, terrainHeight(x, z) + 0.032, z]
    }
    connection(stairs, d, c, toe(-half), toe(half), 3)
  }
}

// Only the first 5.17 m of the mapped steps descend. The second leg
// turns onto the level station path and uses its regular draped surface.
function carterSteps(roads: Map<string, Feature>, left: Point, right: Point) {
  const stairs = roads.get('w32048795')!
  const { point, half } = roadSection({ ...stairs, points: stairs.points.slice(0, 2) }, 0)
  const y = (left[1] + right[1]) / 2
  const a = point(0, -half, y),
    b = point(0, half, y)
  const base = (r: number): Point => {
    const [x, , z] = point(1, r, 0)
    return [x, terrainHeight(x, z) + 0.032, z]
  }
  connection(roads.get('w401628783')!, left, right, b, a, 3)
  connection(stairs, a, b, base(half), base(-half), 3)
}

// OSM runs the upper footway to the road centre. End it at the kerb
// instead, leaving a shared two-metre opening in the north parapet.
function millSteps(roads: Map<string, Feature>, left: Point, right: Point) {
  const stairs = roads.get('w101848416')!
  const [foot, top] = stairs.points
  const run = length(foot, top)
  const nx = (foot[1] - top[1]) / run,
    nz = (top[0] - foot[0]) / run
  const outer = ([x, y, z]: Point): Point => [x + nx * 1.96, y, z + nz * 1.96]
  const base = (r: number): Point => {
    const x = foot[0] + nx * r,
      z = foot[1] + nz * r
    return [x, terrainHeight(x, z) + 0.032, z]
  }
  const p = outer(right)
  connection(roads.get('w101836400')!, outer(left), left, right, p, 5)
  connection(stairs, p, right, base(-0.96), base(0.96), 3)
}

/** Raised squares, ramps and flights in the western places. */
export const placedFloors = rayDolbyFloors
export const placedWays: ReadonlySet<string> = new Set(placedFloors.map((floor) => floor.way))

function build() {
  const ids = new Set(
    profiles.flatMap((p) => p.lanes.flatMap((l) => [l.id, ...(l.before ?? []), ...(l.after ?? [])]))
  )
  for (const id of [
    'w101836400',
    'w101848416',
    'w32048795',
    'w401628783',
    'w24493055',
    'w24493055.2',
    'w24493056',
    'w24493056.2',
    'w108856416',
    'w1131980869',
    'w127722320',
    'w127722319',
    'w1131980868',
    'w272542825',
    'w272542830',
    ...placedWays,
  ])
    ids.add(id)
  const roads = new Map<string, Feature>()
  for (const way of region.roads) if (ids.has(way.id)) roads.set(way.id, way)
  for (const profile of profiles) makeDeck(roads, profile)
  for (const { way: id, corners, rails, ...rest } of placedFloors) {
    // Steps outside the map need no more than a tag.
    const way = roads.get(id) ?? { id, points: [], tags: { highway: 'steps' } }
    roads.set(id, way)
    connection(way, ...corners, rails, false, 0, rest)
  }
}
build()

export const regionalDeck = (way: Feature, index: number) => spans.get(way)?.[index]

// A deck can follow the adjacent road for up to 95 m beyond the mapped
// bridge. Include that geometry in its owner's streaming distance.
export function expandDeckBounds(
  bounds: { left: number; back: number; right: number; forward: number },
  way: Feature,
  index: number
) {
  const deck = regionalDeck(way, index)
  if (!deck) return
  for (const { a, b, c, d } of deck) {
    bounds.left = Math.min(bounds.left, a[0], b[0], c[0], d[0])
    bounds.right = Math.max(bounds.right, a[0], b[0], c[0], d[0])
    bounds.back = Math.min(bounds.back, a[2], b[2], c[2], d[2])
    bounds.forward = Math.max(bounds.forward, a[2], b[2], c[2], d[2])
  }
}

// Rail bits 1, 2 and 4 stand for edges a–d, b–c and a–b.
export function forEachRegionalDeck(
  visit: (
    a: Point,
    b: Point,
    c: Point,
    d: Point,
    f: Feature,
    rails: number,
    under: Under,
    cover: number
  ) => void
) {
  for (const parts of spans.values())
    for (const strip of parts)
      for (const { a, b, c, d, way, rails, under, cover } of strip) visit(a, b, c, d, way, rails, under, cover)
}

// Use the actual mitred triangle boundaries, including crossfall where
// each end ties to sloping land. The same diagonal is used by Rapier.
function height(
  x: number,
  z: number,
  a: Point,
  b: Point,
  c: Point,
  h: number,
  k: number,
  l: number,
  head?: number
) {
  const u = b[0] - a[0],
    v = b[2] - a[2],
    s = c[0] - a[0],
    t = c[2] - a[2]
  const det = u * t - v * s
  const i = ((x - a[0]) * t - (z - a[2]) * s) / det
  const j = (u * (z - a[2]) - v * (x - a[0])) / det
  if (
    i >= -1e-7 &&
    j >= -1e-7 &&
    i + j <= 1 + 1e-7 &&
    (head === undefined || head > h + i * (k - h) + j * (l - h))
  )
    return a[1] + i * (b[1] - a[1]) + j * (c[1] - a[1])
}

export function regionalDeckHeight(x: number, z: number, head?: number, route?: ReadonlySet<string>) {
  const cell = cells.get(key(x, z))
  if (!cell) return
  let top: number | undefined
  for (const {
    a,
    b,
    c,
    d,
    way,
    under: [l, r, s, t],
  } of cell) {
    if (route && !route.has(way.id)) continue
    const y = height(x, z, a, b, c, l, r, s, head) ?? height(x, z, a, c, d, l, s, t, head)
    if (y !== undefined && (top === undefined || y > top)) top = y
  }
  return top
}
