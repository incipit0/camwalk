import { ShapeUtils, Vector2 } from 'three'
import { foundationLevel } from '../../foundations'
import { rigid, terrain, type Kit } from '../../kit'
import { cycleStand, sheet, type P3 } from '../placeParts'
import type { Place } from '../placePainters'
import {
  bank,
  deckSteps,
  gardenSteps,
  groundAt,
  halfway as landing,
  handrails,
  lowerRamp,
  piazza,
  riser,
  stair,
  stairFoot,
  upperRamp,
  type UV,
} from '../rayDolbyDecks'
import { dolbySite, grid, tint } from '../rayDolbyPlan'
import { columns } from './plans/rayDolbyGrounds'
import { soffit } from '../rayDolbyParts'
import { bush, featherGrass, lavender, leaves } from '../rayDolbyPlants'

// Raised piazza, stair, ramp and gardens of the Ray Dolby Centre.
//
// Plan positions follow the map and the ground and first floor plans in the
// Architects' Journal (September 2025). The stair, glass, benches, planter and bank
// follow photographs on the Jestico + Whiles and Concrete Centre pages (2025) and
// Geograph 7706197 (Hugh Venables, 7 February 2024).
//
// Estimates: wall and step heights, ramp gradient, plant species, rack
// positions, seats beside the rooflights, walls below the deck steps, the north-east
// garden planting and the sizes of new trees. The 2019 terrain dips up to 1.6 m under
// the north end of the deck, so the deck keeps its own level and the garden and
// passage below it follow the ground.

const level = foundationLevel(dolbySite)
const deck = piazza.level - level
const ground = (u: number, v: number) => groundAt(u, v) - level
const mix = (a: number, b: number, t: number) => a + (b - a) * Math.min(1, Math.max(0, t))

const buff = 'plaster:#e3d8c2',
  tread = 'plaster:#e9e6de',
  pale = 'flags:#e6e1d6',
  slab = 'plaster:#ece8df',
  white = tint.concrete,
  steel = tint.steel,
  glass = 'plateGlass:#c3d8d6',
  bark = 'aggregate:#6a5243',
  // Low growth had closed over the soil of the bank by 2025.
  cover = 'grass:#a3a274',
  oak = 'matte:#64584d',
  iron = 'metal:#3a3d3f',
  lawn = 'grass:#8b9d5c'

/** A point by U, V and height above the ground floor. */
type P = [u: number, v: number, y: number]

/** A face looking up, with paving squared to the building. */
function top(k: Kit, ring: P[], finish: string) {
  const [a, b, c] = ring
  const up = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0
  const points = up ? ring : [...ring].reverse()
  for (let i = 2; i < points.length; i++) {
    const face = [points[0], points[i - 1], points[i]]
    const [p, q, r] = face.map(([u, v, y]): P3 => [u, y, -v])
    k.tri(
      p,
      q,
      r,
      finish,
      face.map(([u, v]): UV => [u, v])
    )
  }
}
const side = (k: Kit, ring: P[], finish: string) =>
  sheet(
    k,
    ring.map(([u, v, y]): P3 => [u, y, -v]),
    finish
  )
/** An upright box from its plan and heights. */
const block = (
  k: Kit,
  u0: number,
  u1: number,
  v0: number,
  v1: number,
  low: number,
  high: number,
  finish: string
) => k.box((u0 + u1) / 2, (low + high) / 2, -(v0 + v1) / 2, u1 - u0, high - low, v1 - v0, finish)

/** Paving or grass that follows the ground, given by U and V. */
function drape(k: Kit, outline: UV[], y: number, finish: string) {
  terrain(k, () =>
    grid(k, () => {
      const ring = outline.map(([u, v]) => new Vector2(u, v))
      for (const face of ShapeUtils.triangulateShape(ring, []))
        top(
          k,
          face.map((i): P => [...outline[i], y]),
          finish
        )
    })
  )
}
const rect = (u0: number, u1: number, v0: number, v1: number): UV[] => [
  [u0, v0],
  [u1, v0],
  [u1, v1],
  [u0, v1],
]

/** Frameless glass on a low clamp, with a steel handrail on the walking side. */
function glazedRail(k: Kit, a: P, b: P, rail = 0.12) {
  const run = Math.hypot(b[0] - a[0], b[1] - a[1]),
    n = Math.max(1, Math.round(run / 1.8)),
    du = (b[0] - a[0]) / run,
    dv = (b[1] - a[1]) / run
  const on = (t: number, y: number, off = 0): P => [
    a[0] + (b[0] - a[0]) * t - dv * off,
    a[1] + (b[1] - a[1]) * t + du * off,
    a[2] + (b[2] - a[2]) * t + y,
  ]
  side(k, [on(0, 0.03), on(1, 0.03), on(1, 1.12), on(0, 1.12)], glass)
  const bar = (p: P, q: P, r: number, finish: string) =>
    k.rod(p[0], p[2], -p[1], q[0], q[2], -q[1], r, finish, 5)
  bar(on(0, 1.13), on(1, 1.13), 0.014, steel)
  bar(on(0, 0.04), on(1, 0.04), 0.04, steel)
  bar(on(0, 0.95, rail), on(1, 0.95, rail), 0.022, steel)
  for (let i = 0; i <= n; i++) {
    bar(on(i / n, 0), on(i / n, 1.12), 0.012, steel)
    if (i < n) bar(on((i + 0.5) / n, 0.9), on((i + 0.5) / n, 0.93, rail), 0.012, steel)
  }
}

/** Steps along U or V. Each tread is a separate slab with a dark nosing. */
function flight(
  k: Kit,
  axis: 'u' | 'v',
  [from, to]: [number, number],
  [left, right]: [number, number],
  [low, high]: [number, number],
  count: number
) {
  const go = (to - from) / count,
    rise = (high - low) / count
  for (let i = 0; i < count; i++) {
    const a = from + i * go,
      b = a + go * 1.08,
      y = low + (i + 1) * rise
    const box = (p: number, q: number, y0: number, y1: number, finish: string) =>
      axis === 'u'
        ? block(k, Math.min(p, q), Math.max(p, q), left, right, y0, y1, finish)
        : block(k, left, right, Math.min(p, q), Math.max(p, q), y0, y1, finish)
    // The ground can fall away along the first step.
    box(a, b, y - rise - (i ? 0.06 : 0.16), y, tread)
    box(a - Math.sign(go) * 0.012, a + go * 0.16, y - 0.045, y + 0.006, 'plaster:#a3a099')
  }
}

const foot = stairFoot - level,
  halfway = landing - level,
  turning = piazza.turn - level,
  under = piazza.soffit - level

function piazzaDeck(k: Kit) {
  const [s, n] = [-47.65, -0.04],
    [e, w] = [6, 18.5],
    gap = { s: deckSteps.south, n: deckSteps.north, w: deckSteps.to }
  for (const [a, b, c, d] of [
    [s, gap.s, e, w],
    [gap.s, gap.n, gap.w, w],
    [gap.n, n, e, w],
  ]) {
    block(k, a, b, c, d, under, deck - 0.03, white)
    soffit(
      k,
      rect(a, b, c, d)
        .reverse()
        .map(([u, v]): P3 => [u, under - 0.006, -v])
    )
    top(
      k,
      rect(a, b, c, d).map(([u, v]): P => [u, v, deck]),
      slab
    )
    // Joints between the large pale slabs run on past the steps.
    const lines = (origin: number, from: number, to: number) =>
      Array.from({ length: 40 }, (_, i) => origin + i * 1.2).filter((t) => t > from + 0.05 && t < to - 0.05)
    const line = (ring: UV[]) =>
      top(
        k,
        ring.map(([u, v]): P => [u, v, deck + 0.007]),
        'plaster:#b5b0a5'
      )
    for (const u of lines(s, a, b)) line(rect(u - 0.012, u + 0.012, c, d))
    for (const v of lines(e, c, d)) line(rect(a, b, v - 0.012, v + 0.012))
  }
  glazedRail(k, [n, w - 0.1, deck], [s, w - 0.1, deck])
  glazedRail(k, [-42.5, e + 0.1, deck], [gap.s, e + 0.1, deck])
  glazedRail(k, [gap.n, e + 0.1, deck], [n, e + 0.1, deck])
  glazedRail(k, [gap.s - 0.06, e, deck], [gap.s - 0.06, gap.w, deck])
  glazedRail(k, [gap.n + 0.06, gap.w, deck], [gap.n + 0.06, e, deck])

  // Rooflights over the cycle store, with a seat along the east side of each.
  for (const [a, b] of [
    [-37.8, -30.8],
    [-13.6, -7.4],
  ]) {
    block(k, a, b, 8.5, 10.5, deck, deck + 0.42, 'matte:#aeaeaa')
    block(k, a + 0.08, b - 0.08, 8.58, 10.42, deck + 0.42, deck + 0.6, tint.clear)
    for (let i = 1; i < 5; i++) {
      const u = a + ((b - a) * i) / 5
      block(k, u - 0.03, u + 0.03, 8.55, 10.45, deck + 0.42, deck + 0.625, steel)
    }
  }
  const bench = (u: number, v: number, long = 3) => {
    for (let i = 0; i < 4; i++)
      block(
        k,
        u - long / 2,
        u + long / 2,
        v - 0.26 + i * 0.135,
        v - 0.15 + i * 0.135,
        deck + 0.4,
        deck + 0.46,
        oak
      )
    for (const t of [-0.38, 0, 0.38])
      block(k, u + t * long - 0.05, u + t * long + 0.05, v - 0.2, v + 0.22, deck, deck + 0.4, iron)
  }
  for (const u of [-40.2, -36, -27, -23]) bench(u, 7.1)
  bench(-36, 8.1, 2.6)
  bench(-10.5, 8.1, 2.6)

  // Planter, with grasses and evergreens.
  block(k, -25.8, -19.2, 10.5, 13.1, deck, deck + 0.52, 'matte:#8c8984')
  top(
    k,
    rect(-25.7, -19.3, 10.6, 13).map(([u, v]): P => [u, v, deck + 0.53]),
    bark
  )
  for (let i = 0; i < 26; i++)
    plant(k, -25.3 + (i % 9) * 0.7 + (i % 2) * 0.12, 11 + Math.floor(i / 9) * 0.8, deck + 0.52, i * 3)
  twinBin(k, -2.4, 6.9, deck)
}

/** Two litter bins with white and mint glass in one grey frame. */
function twinBin(k: Kit, u: number, v: number, y: number) {
  block(k, u - 0.62, u + 0.62, v - 0.3, v + 0.3, y, y + 1.12, 'metal:#77797a')
  for (const [s, finish] of [
    [-1, 'enamel:#e7ebe8'],
    [1, 'enamel:#a9cfbd'],
  ] as const)
    for (const t of [-1, 1])
      block(
        k,
        u + s * 0.3 - 0.26,
        u + s * 0.3 + 0.26,
        v + t * 0.305 - 0.01,
        v + t * 0.305 + 0.01,
        y + 0.1,
        y + 0.9,
        finish
      )
}

function grandStair(k: Kit) {
  const { from, landing, to, west, split, east } = stair
  flight(k, 'u', [from, landing[0]], [split, west], [foot, halfway], 8)
  block(k, landing[0], landing[1] + 0.03, split, west, halfway - 0.2, halfway, tread)
  flight(k, 'u', [landing[1], to], [split, west], [halfway, deck], 13)

  // White string wall beside the passage, with glass above.
  const line: [number, number][] = [
    [from - 0.1, foot],
    [landing[0], halfway],
    [landing[1], halfway],
    [to, deck],
  ]
  line.slice(1).forEach(([b, h], i) => {
    const [a, y] = line[i],
      low = ground(a, west) - 0.2
    for (const v of [west, west + 0.2])
      side(
        k,
        [
          [a, v, low],
          [b, v, low],
          [b, v, h + 0.12],
          [a, v, y + 0.12],
        ],
        white
      )
    top(
      k,
      [
        [a, west, y + 0.12],
        [b, west, h + 0.12],
        [b, west + 0.2, h + 0.12],
        [a, west + 0.2, y + 0.12],
      ],
      white
    )
    glazedRail(k, [b, west + 0.1, h + 0.12], [a, west + 0.1, y + 0.12])
    // Two free standing handrails.
    for (const v of handrails) {
      k.rod(a, y + 0.95, -v, b, h + 0.95, -v, 0.024, steel, 6)
      k.rod(a, y + 0.7, -v, b, h + 0.7, -v, 0.018, steel, 6)
      const posts = Math.max(1, Math.round((b - a) / 1.4))
      for (let j = 0; j <= posts; j++) {
        const t = j / posts
        k.rod(mix(a, b, t), mix(y, h, t) - 0.05, -v, mix(a, b, t), mix(y, h, t) + 0.95, -v, 0.022, steel, 6)
      }
    }
  })
  side(
    k,
    [
      [from - 0.1, west, foot - 0.3],
      [from - 0.1, west + 0.2, foot - 0.3],
      [from - 0.1, west + 0.2, foot + 0.12],
      [from - 0.1, west, foot + 0.12],
    ],
    white
  )

  // Terraced seats, then the last eight steps across the same width.
  const depth = 1.3,
    lift = 3.25 * riser
  for (let i = 0; i < 4; i++) {
    const a = -55.45 + i * depth,
      y = foot + (i + 1) * lift
    block(k, a, a + depth + 0.05, east, split - 0.02, foot - 0.4, y - 0.1, 'plaster:#dbd6cb')
    block(k, a - 0.04, a + 0.5, east + 0.5, split - 0.4, y - 0.11, y, oak)
    block(k, a + 0.5, a + depth, east, split - 0.02, y - 0.12, y - 0.015, tread)
  }
  flight(k, 'u', [-50.25, to], [east, split - 0.02], [foot + 4 * lift, deck], 8)
  // Tree pit at the landing and the tall planter at the head of the seats.
  block(k, -53.95, -52.05, 10.1, split - 0.03, foot, halfway + 0.02, 'plaster:#dbd6cb')
  top(
    k,
    rect(-53.8, -52.2, 10.25, split - 0.15).map(([u, v]): P => [u, v, halfway + 0.03]),
    bark
  )
  block(k, -50, -47.7, 10.2, split - 0.03, halfway, deck + 0.42, 'matte:#86847f')
  top(
    k,
    rect(-49.9, -47.8, 10.3, split - 0.12).map(([u, v]): P => [u, v, deck + 0.43]),
    bark
  )
  for (const [u, v] of [
    [-49.4, 10.9],
    [-48.7, 10.7],
    [-48.1, 11.1],
    [-49.3, 11.6],
    [-48.2, 11.7],
  ])
    bush(k, u, deck + 0.4, -v, 1.05, u + v, leaves.green)
  for (const [u, v] of [
    [-53.5, 10.6],
    [-52.5, 10.7],
    [-52.5, 11.6],
  ])
    plant(k, u, v, halfway, 4)
}

// The bank. Two beds climb beside a ramp that turns back on itself.
const kerb = ground(-40, -4.4) + 0.62
const lower = (u: number) => lowerRamp(u) - level
const upper = (u: number) => upperRamp(u) - level
const outerTop = (u: number) => Math.max(kerb, lower(u) + 0.12)
const innerTop = (u: number) => lower(u) + 0.72
const backTop = (u: number) =>
  u < -45 ? mix(1.05, deck - 0.06, (u - bank.south) / 9.6) : Math.max(upper(u) + 0.12, innerTop(u))
const outerBed = (u: number, v: number) => mix(kerb, outerTop(u), (v + 3.7) / (u > bank.end ? 5.4 : 2.3)) - 0.06
const innerBed = (u: number, v: number) =>
  mix(innerTop(u), backTop(u), (v - 0.85) / (u < -45 ? 4.8 : 2.85)) - 0.06

/** Paint on the building grid, with heights above the ground floor. */
const onDeck = (k: Kit, paint: (k: Kit) => void) => rigid(k, level, () => grid(k, () => paint(k)))

/** Even stations along a run, so that each wall and bed follows its slope. */
const stations = (a: number, b: number) => {
  const n = Math.max(1, Math.round(Math.abs(b - a) / 3))
  return Array.from({ length: n }, (_, i): [number, number] => [
    a + ((b - a) * i) / n,
    a + ((b - a) * (i + 1)) / n,
  ])
}
function retaining(
  k: Kit,
  [a, b]: [number, number],
  [v0, v1]: [number, number],
  height: (u: number) => number
) {
  for (const [p, q] of stations(a, b)) {
    for (const v of [v0, v1])
      side(
        k,
        [
          [p, v, -0.4],
          [q, v, -0.4],
          [q, v, height(q)],
          [p, v, height(p)],
        ],
        buff
      )
    top(
      k,
      [
        [p, v0, height(p)],
        [q, v0, height(q)],
        [q, v1, height(q)],
        [p, v1, height(p)],
      ],
      buff
    )
  }
}

/** Feather grass, lavender or a low evergreen, chosen by the seed. */
function plant(k: Kit, u: number, v: number, y: number, seed: number) {
  const kind = seed % 7,
    size = 0.78 + (seed % 5) * 0.11
  if (kind > 4) bush(k, u, y, -v, size, seed, leaves[seed % 2 ? 'green' : 'dark'])
  else if (kind === 3) lavender(k, u, y, -v, size, seed)
  else featherGrass(k, u, y, -v, size * 1.1, seed)
}

function plantedBank(k: Kit) {
  const { south, turn, end, north, front } = bank
  retaining(k, [south, north], [front, front + 0.28], () => kerb)
  retaining(k, [south, end], [-1.42, -1.17], outerTop)
  retaining(k, [south, turn + 0.3], [0.55, 0.85], innerTop)
  retaining(k, [-45, turn + 0.3], [3.68, 3.92], backTop)
  retaining(k, [south, -45], [5.65, 6.35], backTop)
  // Ends facing The Green, the turn and the garden steps.
  const across = (u: number, v0: number, v1: number, a: number, b: number, thick = 0.28) => {
    for (const p of [u, u + thick])
      side(
        k,
        [
          [p, v0, -0.6],
          [p, v1, -0.6],
          [p, v1, b],
          [p, v0, a],
        ],
        buff
      )
    top(
      k,
      [
        [u, v0, a],
        [u + thick, v0, a],
        [u + thick, v1, b],
        [u, v1, b],
      ],
      buff
    )
  }
  across(south, front, -1.17, kerb, kerb)
  across(south, 0.55, 6.35, innerTop(south), backTop(south))
  across(turn + 0.02, 0.55, 3.92, innerTop(turn), backTop(turn))
  across(-45.1, 3.92, 6, deck + 0.1, deck + 0.1, 0.25)
  across(end - 0.02, -1.42, 1.8, 2.22, 2.22, 0.25)
  across(north - 0.25, front, 1.8, kerb, 2.1, 0.25)
  block(k, end, north, 1.6, 1.85, -0.6, 2.15, buff)

  for (const [a, b] of stations(south, end)) {
    top(
      k,
      [
        [a, front + 0.2, kerb - 0.06],
        [b, front + 0.2, kerb - 0.06],
        [b, -1.3, outerTop(b) - 0.06],
        [a, -1.3, outerTop(a) - 0.06],
      ],
      cover
    )
    top(
      k,
      [
        [a, -1.2, lower(a)],
        [b, -1.2, lower(b)],
        [b, 0.6, lower(b)],
        [a, 0.6, lower(a)],
      ],
      pale
    )
  }
  top(
    k,
    [
      [end, front + 0.2, kerb - 0.06],
      [north, front + 0.2, kerb - 0.06],
      [north, 1.7, 2.04],
      [end, 1.7, 2.04],
    ],
    cover
  )
  top(
    k,
    [
      [turn, 0.5, turning],
      [end + 0.02, 0.5, turning],
      [end + 0.02, 6, turning],
      [turn, 6, turning],
    ],
    pale
  )
  for (const [a, b] of stations(-45, turn)) {
    top(
      k,
      [
        [a, 0.7, innerTop(a) - 0.06],
        [b, 0.7, innerTop(b) - 0.06],
        [b, 3.8, backTop(b) - 0.06],
        [a, 3.8, backTop(a) - 0.06],
      ],
      cover
    )
    top(
      k,
      [
        [a, 3.85, upper(a)],
        [b, 3.85, upper(b)],
        [b, 6.02, upper(b)],
        [a, 6.02, upper(a)],
      ],
      pale
    )
  }
  for (const [a, b] of stations(south, -45))
    top(
      k,
      [
        [a, 0.7, innerTop(a) - 0.06],
        [b, 0.7, innerTop(b) - 0.06],
        [b, 5.75, backTop(b) - 0.06],
        [a, 5.75, backTop(a) - 0.06],
      ],
      cover
    )

  // Timber seats on the walls and small lights beside the ramp.
  for (const u of [-51.5, -35, -24])
    block(k, u - 2.4, u + 2.4, front - 0.05, front + 0.5, kerb, kerb + 0.09, oak)
  block(k, -32.4, -28.6, 0.4, 0.95, innerTop(-30.5) + 0.03, innerTop(-30.5) + 0.12, oak)
  for (let u = -53; u < -22; u += 4.8) {
    block(k, u - 0.16, u + 0.16, 0.5, 0.56, lower(u) + 0.3, lower(u) + 0.46, 'metal:#8a8d8d')
    block(k, u - 0.12, u + 0.12, 0.49, 0.5, lower(u) + 0.32, lower(u) + 0.36, '!#ffe9c4')
  }
  k.rod(south + 0.3, lower(south) + 0.95, -0.4, turn, turning + 0.95, -0.4, 0.022, steel, 6)
  for (let u = south + 0.3; u <= turn; u += 3.51)
    k.rod(u, lower(u), -0.4, u, lower(u) + 0.95, -0.4, 0.018, steel, 6)

  // Up from the garden to the turn, then on to the deck.
  const { from, to, east, west } = gardenSteps
  flight(k, 'u', [from, to], [east, west], [ground(-12, 4), turning], 14)
  // A white string wall closes the west side of the lower flight, with glass above.
  const [high, low] = [turning + 0.12, ground(-12, 6) + 0.12]
  for (const v of [5.8, 6])
    side(
      k,
      [
        [end, v, -0.8],
        [north, v, -0.8],
        [north, v, low],
        [end, v, high],
      ],
      white
    )
  top(
    k,
    [
      [end, 5.8, high],
      [north, 5.8, low],
      [north, 6, low],
      [end, 6, high],
    ],
    white
  )
  block(k, north - 0.04, north, 5.8, 6, -1.4, low, white)
  flight(k, 'v', [deckSteps.from, deckSteps.to], [deckSteps.south, deckSteps.north], [turning, deck], 10)
  glazedRail(k, [end, 5.9, high], [north, 5.9, low])
  k.rod(end, turning + 0.95, -2.05, north, ground(-12, 2) + 0.95, -2.05, 0.022, steel, 6)
}

function* planting(k: Kit) {
  let seed = 1,
    row = 0
  for (let u = -55.9; u < -12.8; u += 0.72) {
    onDeck(k, () => {
      for (let v = -3.4; v < (u > bank.end + 0.3 ? 1.4 : -1.5); v += 0.7) {
        seed = (seed * 37 + 11) % 997
        if (seed % 9 === 0 || (u > bank.end - 0.4 && u < bank.end + 0.5)) continue
        plant(k, u + ((seed % 5) - 2) * 0.07, v + ((seed % 7) - 3) * 0.05, outerBed(u, v), seed)
      }
    })
    if (++row % 15 === 0) yield
  }
  for (let u = -55.8; u < bank.turn - 0.2; u += 0.74) {
    onDeck(k, () => {
      for (let v = 1.15; v < (u < -45.3 ? 5.5 : 3.5); v += 0.72) {
        seed = (seed * 37 + 11) % 997
        if (seed % 9 === 0) continue
        plant(k, u + ((seed % 5) - 2) * 0.07, v + ((seed % 7) - 3) * 0.05, innerBed(u, v), seed)
      }
    })
    if (++row % 15 === 0) yield
  }
}

/** A light bicycle outline for the shade of the store. */
function parkedBike(k: Kit, u: number, v: number, paint: string) {
  terrain(k, () =>
    grid(k, () =>
      k.at(u, 0, -v, 0, () => {
        for (const z of [-0.52, 0.52])
          for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI) / 4,
              b = a + Math.PI / 4
            k.rod(
              0,
              0.34 + 0.33 * Math.sin(a),
              z + 0.33 * Math.cos(a),
              0,
              0.34 + 0.33 * Math.sin(b),
              z + 0.33 * Math.cos(b),
              0.017,
              '#262729',
              4
            )
          }
        for (const [y, z, Y, Z] of [
          [0.34, -0.52, 0.86, -0.3],
          [0.8, -0.32, 0.3, 0.02],
          [0.8, -0.32, 0.84, 0.24],
          [0.3, 0.02, 0.88, 0.26],
          [0.34, 0.52, 0.3, 0.02],
          [0.34, 0.52, 0.8, 0.2],
        ])
          k.rod(0, y, z, 0, Y, Z, 0.018, paint, 4)
        k.box(0, 0.93, 0.27, 0.13, 0.06, 0.24, '#28282a')
        k.box(0, 0.95, -0.27, 0.5, 0.03, 0.04, '#28282a')
      })
    )
  )
}

function cycleStore(k: Kit) {
  rigid(k, level, () =>
    grid(k, () => {
      const head = under + 0.02
      block(k, -47.4, deckSteps.south, 6.02, 6.25, -1.4, head, 'plaster:#d9d2c2')
      block(k, deckSteps.south, -16.4, 6.02, 6.25, -1.4, turning - 0.1, 'plaster:#d9d2c2')
      block(k, -47.45, -47.2, 6.2, 18.2, -0.6, head, 'plaster:#d9d2c2')
      // Walls below the edges of the deck around the steps, which stand on solid ground.
      block(k, -18.75, deckSteps.south, 6.2, 9.52, -1.4, head, buff)
      block(k, -18.75, -15.9, 9.32, 9.52, -1.6, head, buff)
      block(k, -16.18, -15.9, 6.05, 11.5, -1.6, head, buff)
      for (const [u, v] of columns) block(k, u - 0.2, u + 0.2, v - 0.2, v + 0.2, ground(u, v) - 0.2, head, buff)
      for (const [u, v] of [
        [-41, 14],
        [-34.5, 14],
        [-26.3, 14],
        [-19.6, 14],
        [-7, 14],
        [-7, 8],
      ])
        block(k, u - 0.7, u + 0.7, v - 0.06, v + 0.06, head - 0.06, head - 0.01, '!#fff2d6')
    })
  )
  // Two tier racks towards the north end, single stands elsewhere.
  for (const u of [-28.65, -24.25, -22.3])
    terrain(k, () =>
      grid(k, () => {
        for (const y of [0.35, 1.45]) k.box(u, y, -9.8, 0.06, 0.06, 6.8, 'metal:#5c6063')
        for (let v = 6.6; v < 13.3; v += 2.15) {
          k.rod(u, -0.1, -v, u, 1.95, -v, 0.035, 'metal:#5c6063', 6)
          k.rod(u - 0.6, 1.45, -v, u + 0.6, 1.62, -v, 0.03, 'metal:#5c6063', 6)
        }
        for (let v = 6.8; v < 13; v += 0.86) k.box(u, 1.55, -v, 1.4, 0.05, 0.1, 'metal:#777c7e')
      })
    )
  terrain(k, () =>
    grid(k, () => {
      for (let u = -45; u < -38; u += 1.1) for (const v of [7.6, 10.6, 16.2]) cycleStand(k, u, -v)
      for (let u = -30.2; u < -17.6; u += 1.2) cycleStand(k, u, -16.2)
    })
  )
  const paints = ['metal:#35516b', 'metal:#7b2f33', 'metal:#3b3d40', 'metal:#58705a']
  for (const [i, [u, v]] of [
    [-44.7, 16.2],
    [-42.5, 16.3],
    [-41.4, 16.1],
    [-38.1, 16.2],
    [-29.9, 16.2],
    [-26.3, 16.3],
    [-25.1, 16.1],
    [-20.3, 16.2],
    [-43.6, 10.6],
    [-39.2, 10.6],
  ].entries())
    parkedBike(k, u + 0.12, v, paints[i % 4])
}

/** Low mixed evergreens inside a rectangle. */
function evergreens(k: Kit, u0: number, u1: number, v0: number, v1: number, step = 1.15) {
  grid(k, () => {
    let seed = 5
    for (let u = u0 + 0.5; u < u1 - 0.3; u += step)
      for (let v = v0 + 0.5; v < v1 - 0.3; v += step) {
        seed = (seed * 41 + 7) % 991
        const x = u + ((seed % 5) - 2) * 0.08,
          z = -v + ((seed % 7) - 3) * 0.06
        rigid(k, k.ground(x, z), () => {
          if (seed % 3 === 0) return plant(k, x, -z, -0.02, seed)
          bush(k, x, -0.02, z, 0.95 + (seed % 5) * 0.13, seed, leaves[seed % 4 ? 'green' : 'dark'])
        })
      }
  })
}

function gardens(k: Kit) {
  // Pocket garden, running under the deck and the open corner to the glass link.
  // It tucks under the first step.
  drape(
    k,
    [
      [-12.75, -4.35],
      [0, -4.35],
      [0, 0],
      [4.6, 0],
      [4.6, 21.7],
      [-17.75, 21.7],
      [-17.75, 21.28],
      [-56, 21.25],
      [-56, 18.35],
      [-47.3, 18.35],
      [-47.3, 5.9],
      [-12.75, 5.9],
    ],
    -0.033,
    'flags:#c9c3b6'
  )
  // The gravel of The Green runs up to the ramp and the first step.
  drape(k, rect(-58.2, -55.3, -4.2, 18.6), -0.034, 'aggregate:#fbe0b4')
  // The 2019 ground falls away below the lobby wall. Carry its foot down to the paving.
  onDeck(k, () => block(k, 4.22, 4.4, 0.6, 21.68, -2.3, -0.9, white))
  for (const [u0, u1, v0, v1] of [
    [-11.6, -7.2, -3.5, 1.2],
    [-10.7, -7.2, 1.2, 4.4],
    [-4.2, -1.4, -3.2, 4],
  ]) {
    drape(k, rect(u0, u1, v0, v1), 0.01, bark)
    evergreens(k, u0, u1, v0, v1)
  }
  grid(k, () => {
    for (const [u, v, size] of [
      [-4.9, 5.3, 1.9],
      [-4.2, 4.7, 1.3],
      [-5.4, 4.7, 1.2],
    ])
      rigid(k, k.ground(u, -v), () => bush(k, u, -0.03, -v, size, u, leaves.dark))
  })
  terrain(k, () =>
    grid(k, () => {
      k.box(-6.6, 0.42, -4.5, 0.55, 0.1, 2.2, oak)
      for (const v of [3.7, 5.3]) k.box(-6.6, 0.18, -v, 0.45, 0.4, 0.14, iron)
      // Lines of light set in the paving.
      for (const [u, v] of [
        [-5.6, -1.8],
        [-5.6, 9],
        [-12, 9],
      ])
        k.box(u, 0.002, -v, 0.07, 0.02, 2.4, '!#fff0cf')
    })
  )
  rigid(k, level + ground(-0.9, -3.4), () => grid(k, () => twinBin(k, -0.75, -3.6, 0)))
}

function northEastGarden(k: Kit) {
  // The path runs round three sides of a planted square and on along the north wing.
  const path = 'flags:#d0cabd'
  drape(
    k,
    [
      [79.7, -4.35],
      [82, -4.35],
      [82, 18.3],
      [126.9, 18.3],
      [126.9, -5.6],
      [129.7, -5.8],
      [129.7, 76.8],
      [127.2, 76.8],
      [127.2, 19.7],
      [97, 19.7],
      [97, 21.6],
      [79.7, 21.6],
    ],
    -0.028,
    path
  )
  drape(k, rect(82, 126.9, -4.1, 18.3), -0.04, lawn)
  // Apron between the yard gate and the path, under the edge of the tarmac
  // yard in conduitSouth.ts.
  drape(
    k,
    [
      [127.2, 76.8],
      [129.7, 76.8],
      [136.2, 80.2],
      [136.2, 89.6],
      [127.2, 89.6],
    ],
    -0.04,
    'asphalt:#a9a69f'
  )
  for (const [u0, u1, v0, v1] of [
    [82.8, 96, 15.6, 17.8],
    [83, 91, -3.4, -0.6],
    [102.6, 111.6, 7.6, 10],
    [97.5, 108, -3.4, -1.2],
    [117.8, 126, 14.2, 17.8],
    [113.5, 126, -3.4, -2.2],
  ]) {
    drape(k, rect(u0, u1, v0, v1), -0.02, bark)
    evergreens(k, u0, u1, v0, v1, 1.2)
  }
  terrain(k, () =>
    grid(k, () => {
      for (const [u, v] of [
        [99.5, 14.6],
        [115, 9],
      ]) {
        k.box(u, 0.43, -v, 2.4, 0.09, 0.55, oak)
        for (const t of [-0.9, 0.9]) k.box(u + t, 0.19, -v, 0.12, 0.42, 0.46, iron)
      }
    })
  )
}

function westLawns(k: Kit) {
  const path = 'flags:#cfcabe'
  // Pale margins at the foot of the plant blocks, then grass between them.
  drape(
    k,
    [
      [-47.2, 87.3],
      [-21.9, 87.3],
      [-21.9, 84.1],
      [-18.6, 84.1],
      [-18.6, 77.6],
      [2.7, 77.6],
      [2.7, 94],
      [26.2, 94],
      [26.2, 90.9],
      [30.2, 90.9],
      [30.2, 78.8],
      [49.9, 78.8],
      [49.9, 101],
      [74.7, 101],
      [74.7, 102.4],
      [47.4, 102.4],
      [47.4, 80.4],
      [34, 80.4],
      [34, 95.5],
      [-0.7, 95.5],
      [-0.7, 80],
      [-13.5, 80],
      [-13.5, 88.8],
      [-47.2, 88.8],
    ],
    -0.036,
    path
  )
  drape(k, rect(-47.2, -0.7, 88.8, 99.6), -0.045, lawn)
  drape(k, rect(-13.5, -0.7, 80, 88.8), -0.045, lawn)
  drape(k, rect(34, 47.4, 80.4, 99.6), -0.045, lawn)
  // The mapped service road turns into the covered yard here.
  drape(k, rect(85.9, 97.3, 80.7, 90), -0.034, 'asphalt:#a9a69f')
  for (const [u0, u1, v0, v1] of [
    [-12.9, -1.3, 80.4, 82.2],
    [34.6, 46.8, 80.8, 82.6],
    [-20.6, -19, 85, 87],
    [81, 82.6, 81.2, 89.4],
  ]) {
    drape(k, rect(u0, u1, v0, v1), -0.02, bark)
    evergreens(k, u0, u1, v0, v1)
  }
}

const place: Place = {
  *paint(k) {
    onDeck(k, piazzaDeck)
    yield
    onDeck(k, grandStair)
    yield
    onDeck(k, plantedBank)
    yield
    yield* planting(k)
    yield
    cycleStore(k)
    yield
    gardens(k)
    yield
    northEastGarden(k)
    yield
    westLawns(k)
  },
}
export default place
