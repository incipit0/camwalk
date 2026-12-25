import { ShapeUtils, Vector2 } from 'three'
import type { Feature, Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { foundationLevel, wallProfile } from '../foundations'
import { terrain, type Kit } from '../kit'
import { northCourtWall } from '../regional/emmanuelWallWork'
import {
  ashlar,
  beam,
  dormer,
  face,
  finialPier,
  parapet,
  pierced,
  pipe,
  rough,
  sooty,
  stack,
  stairTower,
  string,
  tile,
  tower,
  worn,
  zone,
  type Bay,
  type Point,
} from '../regional/northCourt'
import { length, yawOf } from '../streetPlan'
import { walkHeight } from '../walkHeight'
import type { BuildingDetail } from './types'

// North Court, Emmanuel College, by Leonard Stokes, 1910–14. Five wings, each
// with its own ridge and parapet, and seven staircase towers.
// https://britishlistedbuildings.co.uk/101332196-north-court-emmanuel-college-cambridge
// West range: https://cambridge2000.com/cambridge2000/html/2003/P41111167.html
// and https://www.geograph.org.uk/photo/634080. North range: /photo/634079.
// Street wing: /photo/7818482, /photo/4390217 and /photo/5337125.
// South-west hip and the stacks: /photo/4681803 and /photo/4813096.
// The 2022 survey surface sets the ridges. The backs have no photographs.
const westTop = 10.3,
  northTop = 7.6,
  streetTop = 10.05,
  backTop = 9.95
const blue = 'metal:#8d979b',
  black = 'metal:#2c2b29'
const both = [-1, 1]

/** Distance along a wall, depth behind it and height, as map coordinates. */
function plan(a: Vec2, b: Vec2) {
  const w = length(a, b),
    x = (b[0] - a[0]) / w,
    z = (b[1] - a[1]) / w
  return (t: number, s: number, h: number): Point => [a[0] + x * t + z * s, h, a[1] + z * t - x * s]
}
const west = plan([398.2, -83.8], [426.7, -123.5])
const north = plan([426.7, -123.5], [449.8, -108.8])
const street = plan([454.9, -99], [465.1, -113.1])
const back = plan([421.8, -143.3], [413.5, -131.4])
type Plan = typeof west
const slab = (k: Kit, at: Plan, ring: [number, number, number][], tint = tile) =>
  face(
    k,
    ring.map(([t, s, h]) => at(t, s, h)),
    tint,
    1.7
  )

const upper = (x: number, storeys: number, count = 4): Bay => ({
  x,
  w: count * 0.44 + 0.38,
  low: 3.68,
  high: storeys === 2 ? 9.33 : 6.52,
  recess: 0.13,
  ribs: true,
  windows: [
    { sill: 4.55, head: 6.2, count, transom: 0.54 },
    { sill: 7.4, head: 9.05, count, transom: 0.54 },
  ].slice(0, storeys),
})
const lower = (x: number, count: number, sill = 1.45, head = 3.25): Bay => ({
  x,
  w: count * 0.44 + 0.26,
  low: sill - 0.12,
  high: head + 0.13,
  recess: 0.035,
  windows: [{ sill, head, count, transom: 0.56 }],
})
/** A small window with its own label, cut straight into the rough stone. */
const single = (x: number, sill: number, head: number, count: number, transom = 0, light = 0.46): Bay => ({
  x,
  w: count * light + 0.22,
  low: sill - 0.07,
  high: head + 0.11,
  recess: 0.03,
  light,
  hood: true,
  windows: [{ sill, head, count, transom }],
})

type Court = {
  storeys: number
  panels: number[]
  narrow?: number
  pipes: number[]
  dormers: number[]
  /** Two lights beside the south-west end pier. */
  slit?: number
}
function courtFront(k: Kit, w: number, base: number, spec: Court, seed: number) {
  const { storeys, panels, narrow, pipes, dormers, slit } = spec
  const top = storeys === 2 ? westTop : northTop,
    crown = top - 0.93
  const l = -w / 2,
    r = w / 2
  const ground = panels.map((x) => lower(x, 4)),
    walling = panels.map((x) => upper(x, storeys))
  if (narrow !== undefined) {
    ground.push(lower(narrow, 1))
    walling.push(single(narrow, 4.6, 6.15, 1, 0.54, 0.44), single(narrow, 7.45, 9.05, 1, 0.54, 0.44))
  }
  if (slit !== undefined) ground.push(lower(slit, 2))
  zone(k, l, r, base, 3.5, storeys === 2 ? ashlar : rough, ground, seed, worn)
  zone(k, l, r, 3.5, crown, rough, walling, seed + 1)
  k.box(0, (base + 0.92) / 2, -0.03, w, 0.92 - base, 0.2, ashlar)
  k.box(0, 0.945, -0.045, w, 0.06, 0.2, worn)
  string(k, 0, w, 3.57)
  string(k, 0, w, crown + 0.02, 0.13)
  parapet(k, 0, w, crown, top)
  for (const x of pipes) pipe(k, x, base, crown + 0.14, blue)
  for (const x of dormers) dormer(k, x, top - 0.06, 1.95)
}

/** Unphotographed walls at the back: the same storeys, strings and small lights. */
function backFront(k: Kit, l: number, r: number, base: number, top: number, xs: number[], drains: number[]) {
  const crown = top - 0.85,
    x = (l + r) / 2,
    w = r - l
  const floors = crown > 8.5 ? 3 : 2
  const bays = xs.flatMap((u, i) => {
    const count = i % 3 === 1 ? 1 : 2
    return [1.5, 4.6, 7.4].slice(0, floors).map((y) => single(u, y, y + 1.5, count, 0.54))
  })
  zone(k, l, r, base, crown, rough, bays, xs.length)
  k.box(x, (base + 0.92) / 2, -0.03, w, 0.92 - base, 0.2, ashlar)
  string(k, x, w, 3.57)
  string(k, x, w, crown + 0.02)
  parapet(k, x, w, crown, top)
  for (const u of drains) pipe(k, u, base, crown + 0.1, black)
}

/** A steep coped gable over a wall of width l…r, with its apex at x. */
function gable(k: Kit, l: number, r: number, low: number, left: number, apex: Vec2, right: number) {
  const [x, y] = apex
  const ring: Point[] = [
    [l, low, 0],
    [r, low, 0],
    [r, right, 0],
    [x, y, 0],
    [l, left, 0],
  ]
  face(k, ring, ashlar)
  face(k, ring.map(([a, b]): Point => [a, b, -0.36]).reverse(), ashlar)
  beam(k, [l - 0.12, left - 0.05, -0.17], [x, y + 0.04, -0.17], 0.52, 0.13, worn)
  beam(k, [x, y + 0.04, -0.17], [r + 0.12, right - 0.05, -0.17], 0.52, 0.13, worn)
  k.box(x, y + 0.1, -0.17, 0.26, 0.24, 0.5, worn)
  for (const [u, v] of [
    [l + 0.2, left],
    [r - 0.2, right],
  ])
    k.box(u, v - 0.13, -0.16, 0.56, 0.24, 0.5, ashlar)
}
/** T-shaped slit in the head of both street gables. */
function slit(k: Kit, x: number, y: number) {
  k.box(x, y, 0.005, 0.13, 0.66, 0.03, '#2d2a27')
  k.box(x, y + 0.27, 0.005, 0.34, 0.12, 0.03, '#2d2a27')
  k.box(x, y - 0.4, 0.05, 0.36, 0.08, 0.16, worn)
}

// Both gable ends: a recessed panel up the middle, tall single lights each side.
function gableFront(k: Kit, l: number, r: number, base: number, middle: number, sides: Vec2) {
  const crown = 9.35
  const flank = sides.flatMap((x) => [single(x, 4.6, 6.15, 1, 0.54, 0.48), single(x, 7.45, 9, 1, 0.54, 0.48)])
  const panel: Bay = { ...upper(middle, 2, 3), hood: true, high: 9.22 }
  zone(
    k,
    l,
    r,
    base,
    3.5,
    rough,
    [lower(middle, 3, 1.3, 3.1), ...sides.map((x) => lower(x, 1, 1.3, 3.1))],
    2,
    worn
  )
  zone(k, l, r, 3.5, crown, rough, [panel, ...flank], 4)
  const w = r - l,
    x = (l + r) / 2
  k.box(x, (base + 0.95) / 2, -0.03, w, 0.95 - base, 0.2, ashlar)
  string(k, x, w - 0.5, 3.57)
}

// Two lights in front and one on each canted side, on both floors, over a
// solid apron. The mouldings turn all three faces.
function oriel(k: Kit, x: number) {
  const half = 0.68,
    foot = 1.36,
    out = 0.58,
    run = Math.hypot(foot - half, out)
  const paint = (w: number, count: number) => {
    zone(
      k,
      -w / 2,
      w / 2,
      3.86,
      9.34,
      ashlar,
      [
        {
          x: 0,
          w: w - 0.1,
          low: 3.98,
          high: 9.3,
          recess: 0.025,
          light: count === 2 ? 0.51 : 0.44,
          windows: [
            { sill: 4.55, head: 6.2, count, transom: 0.54 },
            { sill: 7.4, head: 9.05, count, transom: 0.54 },
          ],
        },
      ],
      x
    )
    string(k, 0, w + 0.1, 3.83, 0.1, 0.16)
    string(k, 0, w + 0.12, 9.42, 0.13, 0.13)
    k.box(0, 9.56, -0.1, w + 0.08, 0.14, 0.22, ashlar)
  }
  k.at(x, 0, 0.02, 0, () => {
    k.at(0, 0, out, 0, () => paint(2 * half, 2))
    for (const s of both)
      k.at((s * (foot + half)) / 2, 0, out / 2, Math.atan2(s * out, foot - half), () => paint(run, 1))
    // Corbelled underside and a leaded top.
    const outline: Vec2[] = [
      [-foot, 0],
      [-half, out],
      [half, out],
      [foot, 0],
    ]
    for (let i = 0; i < 3; i++) {
      const [a, b] = outline[i],
        [c, d] = outline[i + 1]
      face(
        k,
        [
          [a, 3.78, b],
          [a * 0.9, 3.5, b * 0.12],
          [c * 0.9, 3.5, d * 0.12],
          [c, 3.78, d],
        ],
        worn
      )
    }
    face(
      k,
      outline.map(([u, v]): Point => [u, 9.63, v]),
      'metal:#8b8d8b'
    )
  })
}

function streetFront(k: Kit, w: number, base: number) {
  const at = (u: number) => u - w / 2
  const l = at(0.95),
    r = w / 2,
    crown = 9.35
  const ends = [at(3), at(14.6)],
    centres = [at(7.3), at(10.4)],
    middle = at(8.85)
  const lintels = ends.map((x): Bay => single(x, 0.95, 2.6, 1, 0, 0.42))
  zone(k, l, r, base, 3.5, sooty, [...lintels, ...centres.map((x) => lower(x, 4, 1.15, 3.15))], 8, worn)
  zone(
    k,
    l,
    r,
    3.5,
    crown,
    rough,
    [
      ...ends.flatMap((x) => [single(x, 4.6, 5.9, 2, 0, 0.5), single(x, 7.45, 8.75, 2, 0, 0.5)]),
      { x: middle, w: 6.2, low: 3.62, high: crown, recess: 0.02, windows: [] },
    ],
    9
  )
  // The plinth is ashlar to about a metre and heavily stained by the road.
  k.box((l + r) / 2, (base + 0.72) / 2, -0.03, r - l, 0.72 - base, 0.2, 'portland:#ab9c80')
  k.box((l + r) / 2, 0.75, -0.04, r - l, 0.07, 0.18, worn)
  // The string stops short of the corners. A flush band of ashlar carries its
  // line round both of them.
  for (const [a, b] of [
    [l, at(1.65)],
    [at(16.15), r],
  ])
    band(k, (a + b) / 2, b - a)
  string(k, at(2.9), 2.5, 3.57, 0.12)
  string(k, middle, 7.4, 3.57, 0.12)
  string(k, at(14.7), 2.9, 3.57, 0.12)
  for (const x of centres) oriel(k, x)
  // Four sunk panels fill the strip between the oriels.
  for (const y of [4.75, 5.75, 7.55, 8.55]) {
    k.box(middle, y, 0.03, 0.36, 0.74, 0.03, worn)
    k.box(middle, y, 0.036, 0.27, 0.65, 0.03, ashlar)
  }
  for (const x of [at(4.95), at(12.75)]) pipe(k, x, base, 9, black, 0.14, 0.42)
  for (const [a, b] of [
    [l, at(5.75)],
    [at(11.95), r],
  ]) {
    string(k, (a + b) / 2, b - a, crown + 0.05, 0.12)
    parapet(k, (a + b) / 2, b - a, crown, streetTop)
  }
  parapet(k, at(16.35), 2.1, streetTop, streetTop + 0.24)
  // A small coped gable stands over each oriel, flush with the wall.
  k.box(middle, 9.67, -0.17, 6.2, 0.66, 0.36, ashlar)
  k.box(middle, crown + 0.07, 0.02, 6.2, 0.12, 0.2, worn)
  for (const x of centres) gable(k, x - 1.46, x + 1.46, 9.95, 10.02, [x, 11.62], 10.02)
  for (const s of both) k.box(middle + s * 3.02, 10.04, -0.17, 0.3, 0.3, 0.5, worn)
  k.sign(at(14.6), 3.31, 0.035, 1.36, 0.17, 'EMMANUEL STREET', '#eeece2', '#262522', 0, {
    border: false,
    font: 'Arial, sans-serif',
    weight: 600,
  })
}

function walls(k: Kit, site: Feature) {
  const p = site.points,
    level = foundationLevel(site)
  const span = (a: Vec2, b: Vec2, paint: (w: number, base: number) => void, lift = 0) => {
    const base = k.scope === 'building' ? -0.12 : wallProfile(a, b, level, -0.12).base
    k.at((a[0] + b[0]) / 2, lift, (a[1] + b[1]) / 2, yawOf(a, b), () => paint(length(a, b), base - lift))
  }
  const edge = (i: number, paint: (w: number, base: number) => void, lift = 0) =>
    span(p[i], p[(i + 1) % p.length], paint, lift)

  // Court side of the west range, from the gatehouse to the inner corner.
  const pair = { storeys: 2, panels: [-1.36, 1.36], pipes: [0], dormers: [-1.72, 1.72] }
  edge(0, (w, base) => {
    const at = (u: number) => u - w / 2
    courtFront(
      k,
      w,
      base,
      { ...pair, panels: [at(4.1), at(6.75)], slit: at(2), pipes: [at(5.42)], dormers: [at(6.6)] },
      1
    )
    // The end pier stands a little above the parapet, under the hip.
    k.at(at(0.5), 0, 0.05, 0, () => {
      pierced(k, -0.51, 0.51, 3.6, 9.9, 0, rough)
      for (const s of both)
        k.at(s * 0.51, 0, -0.17, (s * Math.PI) / 2, () => pierced(k, -0.17, 0.17, 3.6, 9.9, 0, rough))
    })
    k.box(at(0.5), 10.35, -0.14, 1.02, 0.9, 0.42, ashlar)
    k.box(at(0.5), 10.84, -0.14, 1.14, 0.1, 0.54, worn)
  })
  edge(4, (w, base) => {
    const at = (u: number) => (u - 0.5) * w
    courtFront(
      k,
      w,
      base,
      {
        storeys: 2,
        panels: [at(0.25), at(0.69)],
        narrow: at(0.475),
        pipes: [at(0.415), at(0.9)],
        dormers: [at(0.27), at(0.68)],
      },
      2
    )
  })
  edge(8, (w, base) => courtFront(k, w, base, pair, 3))
  edge(12, (w, base) => courtFront(k, w, base, pair, 4))
  edge(16, (w, base) => courtFront(k, w, base, { ...pair, panels: [0.55], pipes: [-0.8], dormers: [] }, 5))
  // The north range is one storey lower, as its towers and dormers show.
  const lowPair = { ...pair, storeys: 1 }
  edge(17, (w, base) => courtFront(k, w, base, { ...lowPair, panels: [-0.55], pipes: [0.8], dormers: [] }, 6))
  edge(21, (w, base) => courtFront(k, w, base, lowPair, 7))
  edge(25, (w, base) => courtFront(k, w, base, lowPair, 8))
  edge(29, (w, base) => courtFront(k, w, base, { ...lowPair, panels: [], pipes: [], dormers: [] }, 9))
  for (const i of [1, 5, 9, 13, 18, 22, 26]) {
    const a = p[i],
      b = p[i + 3],
      yaw = yawOf(a, b)
    const x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2,
      d = tower.out + 0.4
    const step = k.scope === 'building' ? 0 : walkHeight(x + d * Math.sin(yaw), z + d * Math.cos(yaw)) - level
    const base = Math.min(-0.12, step - 0.2)
    const attic = i < 16
    k.at(x, 0, z, yaw, () =>
      stairTower(k, { base, step: step + 0.05, top: attic ? 11.45 : 9.55, dress: attic ? 9.45 : 7.05, attic })
    )
  }

  // Street wing. Its floors sit on the higher ground of Emmanuel Street.
  const lift = 0.2
  edge(
    30,
    (w, base) => {
      zone(k, -w / 2, w / 2, base, 9.2, rough, [single(-0.85, 1.5, 2.6, 2), single(-0.85, 4.5, 5.55, 2)], 3)
      cornerTrim(k, w, base)
    },
    lift
  )
  edge(
    31,
    (w, base) => {
      pierced(k, -w / 2, w / 2, base, 9.2, 0, rough)
      cornerTrim(k, w, base)
    },
    lift
  )
  edge(
    32,
    (w, base) => {
      const l = -w / 2,
        r = w / 2 - 0.9
      gableFront(k, l, r, base, -0.45, [-2.45, 1.55])
      gable(k, l, r, 9.35, 11.15, [-0.45, 13.92], 10.38)
      slit(k, -0.45, 11.3)
    },
    lift
  )
  const corner = street(0, 0.9, 0),
    turn = street(0.95, 0, 0)
  span(
    [corner[0], corner[2]],
    [turn[0], turn[2]],
    (w, base) => {
      pierced(k, -w / 2, w / 2, base, 9.2, 0, sooty)
      cornerTrim(k, w, base)
    },
    lift
  )
  edge(33, (w, base) => streetFront(k, w, base), lift)
  edge(
    34,
    (w, base) => {
      pierced(k, -w / 2, w / 2, base, 9.2, 0, sooty)
      cornerTrim(k, w, base, 0.24)
    },
    lift
  )
  edge(
    35,
    (w, base) => {
      gableFront(k, -w / 2, w / 2, base, -0.15, [-2.1, 1.85])
      gable(k, -w / 2, w / 2, 9.35, 10.92, [-0.15, 13.92], 10.02)
      slit(k, -0.15, 11.3)
      pipe(k, 0.2 - w / 2, base, 10.2, black, 0.12, 0.36)
    },
    lift
  )
  edge(36, (w, base) => backFront(k, -w / 2, w / 2, base, streetTop, [0], []), lift)
  // The street wing rises above the roof of the north range.
  span(
    p[36 + 1],
    p[30],
    (w) => {
      pierced(k, -w / 2, w / 2, 6, 9.2, 0, rough)
      parapet(k, 0, w, 9.2, streetTop)
    },
    lift
  )

  // Backs of the ranges, all estimated from the plan and roof survey.
  edge(37, (w, base) => backFront(k, -w / 2, w / 2, base, northTop, [-6, -3.6, -1.2, 1.2, 3.6, 6], [-4.8, 2.4]))
  for (const i of [38, 40]) edge(i, (w, base) => pierced(k, -w / 2, w / 2, base, 8.9, 0, rough))
  edge(39, (w, base) => {
    const l = -w / 2,
      r = w / 2
    zone(k, l, r, base, 8.6, rough, [single(0, 1.5, 3, 3, 0.54), single(0, 4.6, 6.2, 3, 0.54)], 6)
    k.box(0, (base + 0.92) / 2, -0.03, w, 0.92 - base, 0.2, ashlar)
    string(k, 0, w, 3.57)
    gable(k, l, r, 8.6, 9.02, [0, 12.45], 9.02)
  })
  edge(41, (w, base) => {
    const split = 7.5 - w / 2
    backFront(k, -w / 2, split, base, northTop, [-5.6, -3.4, -1.2], [-4.5])
    backFront(k, split, w / 2, base, westTop, [split + 2, split + 5], [split + 0.3])
  })
  edge(42, (w, base) => backFront(k, -w / 2, w / 2, base, backTop, [0], []))
  edge(43, (w, base) => {
    const l = -w / 2,
      r = w / 2
    zone(
      k,
      l,
      r,
      base,
      9.3,
      rough,
      [1.5, 4.6, 7.4].flatMap((y) => [single(-1.7, y, y + 1.5, 2, 0.54), single(1.7, y, y + 1.5, 2, 0.54)]),
      4
    )
    k.box(0, (base + 0.92) / 2, -0.03, w, 0.92 - base, 0.2, ashlar)
    string(k, 0, w, 3.57)
    gable(k, l, r, 9.3, 9.72, [0, 13.4], 9.72)
  })
  edge(44, (w, base) =>
    backFront(k, -w / 2, w / 2, base, backTop, [-5.6, -3.4, -1.2, 1.2, 3.4, 5.6], [-2.3, 4.5])
  )
  edge(45, (w, base) => {
    const l = -w / 2,
      r = w / 2
    pierced(k, l, r, base, 9.3, 0, rough)
    gable(k, l, r + 1.4, 9.3, 9.72, [3.8 - w / 2, 13.4], 11.45)
  })
  edge(46, (w, base) => {
    const xs = Array.from({ length: 18 }, (_, i) => (i - 8.5) * 2.62)
    backFront(k, -w / 2, w / 2, base, westTop, xs, [-20.96, -13.1, -5.24, 5.24, 13.1, 20.96])
  })
  // Above the north range the end of the west range shows as a bare return.
  const end = west(59.2, 0, 0)
  span(p[17], [end[0], end[2]], (w) => {
    pierced(k, -w / 2, w / 2, 6, westTop - 0.93, 0, rough)
    string(k, 0, w, westTop - 0.9, 0.13)
    parapet(k, 0, w, westTop - 0.93, westTop)
  })
  edge(47, (w, base) => hipEnd(k, w, base))
}

// Smooth stone level with the string and flush with the rough face.
const band = (k: Kit, x: number, w: number) => k.box(x, 3.52, -0.042, w, 0.27, 0.1, 'portland:#cfc3ab')
function cornerTrim(k: Kit, w: number, base: number, extra = 0) {
  band(k, 0, w)
  k.box(0, (base + 0.72) / 2, -0.03, w + 0.06, 0.72 - base, 0.2, 'portland:#ab9c80')
  k.box(0, 9.55, -0.17, w + 0.04, 0.78, 0.36, ashlar)
  if (extra) k.box(0, streetTop + extra / 2 - 0.05, -0.17, w + 0.04, extra, 0.36, ashlar)
  k.box(0, streetTop + extra - 0.045, -0.17, w + 0.1, 0.09, 0.47, worn)
}

// Pitches of the west range. The survey puts its ridge 6.2 m behind the court
// face at 15.8 m, and the south-west hip is short and swept out at the eaves.
const ridge = 15.8,
  crest = 6.2,
  gutter = 9.6
const front = (h: number) => crest - ((ridge - h) * (crest - 0.4)) / (ridge - gutter)
const rear = (h: number) => crest + ((ridge - h) * (11.5 - crest)) / (ridge - gutter)
const sweep: Vec2[] = [
  [1.5, ridge],
  [0.95, 14.2],
  [0.35, 12.75],
  [-0.42, 11.9],
]

// Party wall with the gatehouse range. A band of leaded lights under the hip
// looks over the neighbour’s roof.
function hipEnd(k: Kit, w: number, base: number) {
  const x = (s: number) => w / 2 - s
  const low = westTop - 0.05,
    high = 11.84
  const l = x(rear(high)),
    r = x(front(high))
  pierced(k, -w / 2, w / 2, base, 9.4, 0, rough)
  pierced(k, -w / 2, w / 2, 9.4, low, 0, ashlar)
  const band = [-1.5, 1.25].map(
    (u): Bay => ({
      x: u + (l + r) / 2,
      w: 2.05,
      low: low + 0.1,
      high: high - 0.06,
      recess: 0.02,
      windows: [{ sill: low + 0.18, head: high - 0.12, count: 4, transom: 0.52 }],
    })
  )
  zone(k, l, r, low, high, ashlar, band, 7)
  face(
    k,
    [
      [r, low, 0],
      [x(front(low)), low, 0],
      [r, high, 0],
    ],
    ashlar
  )
  face(
    k,
    [
      [l, low, 0],
      [l, high, 0],
      [x(rear(low)), low, 0],
    ],
    ashlar
  )
  k.box((l + r) / 2, high - 0.03, 0.17, r - l + 0.1, 0.1, 0.52, '#5a4a3c')
  // Coped verges run down from the eaves of the hip to each parapet.
  beam(k, [r + 0.05, high - 0.06, -0.12], [x(0.2), gutter + 0.1, -0.12], 0.42, 0.14, worn)
  beam(k, [l - 0.05, high - 0.06, -0.12], [x(11.7), gutter + 0.1, -0.12], 0.42, 0.14, worn)
}

function roofs(k: Kit) {
  const hip = (at: (h: number) => number): [number, number, number][] => sweep.map(([t, h]) => [t, at(h), h])
  const east = 54.3,
    eave = 58.7
  slab(k, west, [
    [0, 0.4, gutter],
    [eave, 0.4, gutter],
    [east, crest, ridge],
    ...hip(front),
    [0, front(11.9), 11.9],
  ])
  slab(k, west, [
    [east, crest, ridge],
    [eave, 10.4, gutter],
    [0, 11.5, gutter],
    [0, rear(11.9), 11.9],
    ...hip(rear).reverse(),
  ])
  slab(k, west, [
    [eave, 0.4, gutter],
    [eave, 10.4, gutter],
    [east, crest, ridge],
  ])
  for (let i = 1; i < sweep.length; i++) {
    const [t, h] = sweep[i - 1],
      [u, v] = sweep[i]
    const ring: [number, number, number][] = [
      [t, front(h), h],
      [t, rear(h), h],
      [u, rear(v), v],
      [u, front(v), v],
    ]
    slab(k, west, i === 1 ? ring.slice(1) : ring)
  }
  const cap = 'slate:#a57a64'
  beam(k, west(1.4, crest, ridge + 0.02), west(east, crest, ridge + 0.02), 0.26, 0.1, cap)
  for (const at of [front, rear])
    for (let i = 1; i < sweep.length; i++) {
      const [t, h] = sweep[i - 1],
        [u, v] = sweep[i]
      beam(k, west(t, at(h), h + 0.02), west(u, at(v), v + 0.02), 0.2, 0.08, cap)
    }
  beam(k, west(east, crest, ridge + 0.02), west(eave, 0.4, gutter + 0.02), 0.2, 0.08, cap)
  beam(k, west(east, crest, ridge + 0.02), west(eave, 10.4, gutter + 0.02), 0.2, 0.08, cap)

  // The north range runs into the taller ranges at both ends.
  const n = 12.7,
    low = 6.95,
    mid = 5.5
  slab(k, north, [
    [-0.2, 0.4, low],
    [29.5, 0.4, low],
    [33, mid, n],
    [-3.6, mid, n],
  ])
  slab(k, north, [
    [-3.6, mid, n],
    [33, mid, n],
    [29.5, 9.9, low],
    [-0.2, 9.9, low],
  ])
  beam(k, north(-3.5, mid, n + 0.02), north(33, mid, n + 0.02), 0.26, 0.1, cap)
  // Gabled projection at the back, seen as a taller bay in the 2022 surface.
  const [l, c, r] = [7.65, 10.8, 13.95]
  slab(k, north, [
    [l, 8.2, 8.75],
    [c, 5.6, 12.2],
    [c, 10.95, 12.2],
    [l, 10.95, 8.75],
  ])
  slab(k, north, [
    [c, 5.6, 12.2],
    [r, 8.2, 8.75],
    [r, 10.95, 8.75],
    [c, 10.95, 12.2],
  ])
  beam(k, north(c, 5.8, 12.22), north(c, 10.9, 12.22), 0.24, 0.1, cap)

  // Street wing. The ridge follows the middle of the two end gables.
  k.at(0, 0.2, 0, 0, () => {
    const top = 13.6,
      foot = 9.6,
      line = (t: number) => 3.8 + t * 0.06
    const near = (t: number, s: number): [number, number, number] => [
      t,
      s,
      foot + ((top - foot) * (s - 0.4)) / (line(t) - 0.4),
    ]
    const far = (t: number, s: number): [number, number, number] => [
      t,
      s,
      foot + ((top - foot) * (8.1 - s)) / (8.1 - line(t)),
    ]
    const a = 0.3,
      b = 18.5
    slab(k, street, [
      near(1.1, 0.4),
      near(17, 0.4),
      near(b, 1.95),
      [b, line(b), top],
      [a, line(a), top],
      near(a, 1.2),
    ])
    slab(k, street, [[a, line(a), top], [b, line(b), top], far(b, 8.2), far(2, 7.85), far(a, 6.5)])
    beam(k, street(a, line(a), top + 0.02), street(b, line(b), top + 0.02), 0.26, 0.1, cap)
    // Short roofs behind the two oriel gables die into the main slope.
    for (const t of [7.3, 10.4]) {
      const depth = (h: number) => 0.4 + ((h - foot) * (line(t) - 0.4)) / (top - foot)
      for (const s of both) {
        const ring: [number, number, number][] = [
          [t, 0.2, 11.5],
          [t, depth(11.5) + 0.1, 11.5],
          [t + s * 1.45, depth(9.95) + 0.1, 9.95],
          [t + s * 1.45, 0.2, 9.95],
        ]
        slab(k, street, s < 0 ? ring : ring.reverse())
      }
    }
  })

  // North-west wing, with a coped gable at each end.
  slab(k, back, [
    [0.2, 0.4, 9.5],
    [14.3, 0.4, 9.5],
    [14.3, 3.8, 13.1],
    [0.2, 3.8, 13.1],
  ])
  slab(k, back, [
    [0.2, 3.8, 13.1],
    [14.3, 3.8, 13.1],
    [14.3, 7.2, 9.5],
    [0.2, 7.2, 9.5],
  ])
  beam(k, back(0.2, 3.8, 13.12), back(14.3, 3.8, 13.12), 0.26, 0.1, cap)
}

function chimneys(k: Kit) {
  const on = (at: Plan, t: number, s: number, paint: () => void) => {
    const [x, , z] = at(t, s, 0),
      [u, , v] = at(t + 1, s, 0)
    k.at(x, 0, z, yawOf([x, z], [u, v]), paint)
  }
  // The broad south-west stack stands on two legs. The tiles run up under the
  // arch between them, and swept shoulders tie it to the parapet.
  on(west, 5.2, 4.8, () => archedStack(k))
  for (const t of [16.6, 28.9, 39.7]) on(west, t, 5.6, () => stack(k, 1.05, 1.85, 13.6, 17.4))
  on(north, -0.6, 6.1, () => stack(k, 1.2, 1.35, 12.4, 16.4))
  for (const t of [9.6, 21.2]) on(north, t, 5.7, () => stack(k, 0.95, 1.5, 11, 15))
  on(back, 12.5, 3.6, () => stack(k, 0.95, 1.4, 11.4, 15.5))
  on(street, 6.6, 4.2, () => stack(k, 1, 1.45, 11.8, 15.9))
  on(street, 14, 4.2, () => stack(k, 1.3, 1.75, 11.8, 16.3))
}
function archedStack(k: Kit) {
  const w = 2.7,
    d = 3.8,
    open = 0.62,
    spring = 13.35,
    crown = spring + open,
    front = d / 2
  k.at(0, 0, -0.45, 0, () => stack(k, w, d - 0.9, 11, 17.4))
  // The front leaf carries the arch. Its cap repeats the main stack’s.
  const leaf = 0.9,
    z = front - leaf / 2
  for (const s of both) {
    k.box((s * (w / 2 + open)) / 2, 12.2, z, w / 2 - open, 2.7, leaf, ashlar)
    k.box(
      (s * (w / 2 + open)) / 2,
      (spring + 0.2 + 16.48) / 2,
      z,
      w / 2 - open,
      16.48 - spring + 0.2,
      leaf,
      ashlar
    )
  }
  k.box(0, (crown + 16.48) / 2, z, 2 * open + 0.02, 16.48 - crown, leaf, ashlar)
  const n = 10
  for (let i = 0; i < n; i++) {
    const point = (j: number, r: number): Vec2 => [
      -r * Math.cos((Math.PI * j) / n),
      spring + r * Math.sin((Math.PI * j) / n),
    ]
    const [a, b] = point(i, open),
      [c, e] = point(i + 1, open)
    face(
      k,
      [
        [a, b, front],
        [c, e, front],
        [c, crown, front],
        [a, crown, front],
      ],
      ashlar
    )
    face(
      k,
      [
        [a, b, front],
        [a, b, front - leaf],
        [c, e, front - leaf],
        [c, e, front],
      ],
      worn
    )
    const [f, g] = point(i, open + 0.09),
      [m, o] = point(i + 1, open + 0.09)
    k.rod(f, g, front + 0.02, m, o, front + 0.02, 0.055, worn, 5)
  }
  for (const [y, out, h, tint] of [
    [16.54, 0.1, 0.12, worn],
    [16.65, 0.19, 0.11, worn],
    [16.74, 0.08, 0.08, ashlar],
    [17.01, -0.01, 0.5, ashlar],
    [17.31, 0.065, 0.1, worn],
    [17.38, -0.025, 0.06, worn],
  ] as const)
    k.box(0, y, z + out / 2, w + 2 * out, h, leaf + out, tint)
  for (let i = 0; i < 2; i++)
    for (let j = 0; j < 5; j++) k.cyl((j - 2) * 0.5, 17.49, z - 0.1 - i * 1.6, 0.13, 0.15, 0.2, '#a8694e', 8)
  // Concave shoulders fall from each leg towards the gutter.
  const profile: Vec2[] = [
    [front - 0.1, 14],
    [front + 0.18, 13.25],
    [front + 0.6, 12.7],
    [front + 1.15, 12.42],
    [front + 1.5, 12.38],
  ]
  for (const s of both) {
    const x = s * (open + 0.36),
      half = 0.3
    const side = (u: number): Point[] => [
      ...profile.map(([v, y]): Point => [u, y, v]),
      [u, 9.7, front + 1.5],
      [u, 9.7, front - 0.1],
    ]
    face(k, side(x - half), ashlar)
    face(k, side(x + half).reverse(), ashlar)
    face(
      k,
      [
        [x - half, 9.7, front + 1.5],
        [x + half, 9.7, front + 1.5],
        [x + half, 12.38, front + 1.5],
        [x - half, 12.38, front + 1.5],
      ],
      ashlar
    )
    for (let i = 1; i < profile.length; i++) {
      const [a, b] = profile[i - 1],
        [c, e] = profile[i]
      beam(k, [x, b, a], [x, e, c], 2 * half + 0.14, 0.1, worn)
    }
  }
}

// The oval lawn lies a little below a broad ring of brick setts and flags.
// https://www.geograph.org.uk/photo/5553379 (2017) and P41111167 (2003).
const lawn = region.grass.find((f) => f.id === 'w161131154')!.points
const steps = [
  { centre: [433.2, -107.35] as Vec2, inner: [432.6, -105.9] as Vec2 },
  { centre: [412.7, -78.75] as Vec2, inner: [413.8, -80] as Vec2 },
]
const outer: Vec2[] = [
  [398.3, -83.9],
  [426.7, -123.4],
  [451.2, -107.8],
  [449.5, -103],
  [444.6, -97.4],
  [434.2, -82.6],
  [438.6, -78.2],
  [436.2, -74.4],
  [427.9, -66.6],
  [422.7, -70.3],
  [420.6, -67.5],
]
function ground(k: Kit) {
  const loop = lawn.map(([x, z]) => new Vector2(x, z)),
    rim = outer.map(([x, z]) => new Vector2(x, z))
  const points = [...rim, ...loop]
  for (const [a, b, c] of ShapeUtils.triangulateShape(rim, [loop])) {
    const [p, q, r] = [points[a], points[b], points[c]]
    const up = (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x) < 0
    const [s, t] = up ? [q, r] : [r, q]
    k.tri([p.x, -0.014, p.y], [s.x, -0.014, s.y], [t.x, -0.014, t.y], 'herringbone:#d0c8b2')
  }
  // A band of large flags follows the west and north fronts, past every door.
  const flags = 'flags:#bdb5a5'
  for (const [at, from, to, near, far] of [
    [west, 0.6, 46.4, -1.95, -3.1],
    [north, 2.6, 26.5, -2.4, -4.1],
  ] as const) {
    const q = [at(from, far, 0), at(to, far, 0), at(to, near, 0), at(from, near, 0)]
    k.convexGround(q.map(([x, , z]): Vec2 => [x, z]).reverse(), -0.006, flags)
  }
  // Low stone kerb round the lawn, open at both flights of steps.
  lawn.forEach((a, i) => {
    const b = lawn[(i + 1) % lawn.length],
      w = length(a, b),
      yaw = yawOf(a, b)
    const parts: Vec2[] = [[0, w]]
    for (const { centre } of steps) {
      const t = ((centre[0] - a[0]) * (b[0] - a[0]) + (centre[1] - a[1]) * (b[1] - a[1])) / w
      const off = Math.abs((centre[0] - a[0]) * (b[1] - a[1]) - (centre[1] - a[1]) * (b[0] - a[0])) / w
      if (off < 1 && t > 0 && t < w) parts.splice(0, 1, [0, t - 0.95], [t + 0.95, w])
    }
    for (const [from, to] of parts) {
      if (to - from < 0.05) continue
      const t = (from + to) / 2 / w
      k.at(a[0] + (b[0] - a[0]) * t, 0, a[1] + (b[1] - a[1]) * t, yaw, () =>
        k.box(0, 0.02, 0, to - from + 0.12, 0.2, 0.36, 'portland:#c2b8a4')
      )
    }
  })
  for (const { centre, inner } of steps) {
    const yaw = Math.atan2(inner[0] - centre[0], inner[1] - centre[1])
    k.at(centre[0], 0, centre[1], yaw, () => {
      for (let i = 0; i < 3; i++)
        k.box(0, -0.01 - i * 0.03, -0.1 + i * 0.36, 1.7, 0.16, 0.35, 'portland:#c9bfac')
    })
    for (const s of both)
      finialPier(k, centre[0] + s * 1.2 * Math.cos(yaw), centre[1] - s * 1.2 * Math.sin(yaw), yaw)
  }
  // Plain hoops for bicycles between the doors.
  for (const [from, n] of [
    [12.6, 7],
    [23.4, 6],
    [34.6, 6],
  ])
    for (let i = 0; i < n; i++) {
      const [x, , z] = west(from + i * 0.92, -1.2, 0)
      k.at(x, 0, z, yawOf([398.2, -83.8], [426.7, -123.5]), () => {
        for (const s of both) {
          k.rod(0, -0.05, s * 0.36, 0, 0.7, s * 0.36, 0.024, 'metal:#8b9092', 6)
          k.rod(0, 0.7, s * 0.36, 0, 0.77, s * 0.29, 0.024, 'metal:#8b9092', 6)
        }
        k.rod(0, 0.77, -0.29, 0, 0.77, 0.29, 0.024, 'metal:#8b9092', 6)
      })
    }
}

const model: BuildingDetail = {
  id: 'w161131041',
  name: 'North Court, Emmanuel College',
  view: [476.5, -109, 460, -106, 6],
  wall: rough,
  roof: tile,
  eaves: westTop,
  mass(k, site) {
    walls(k, site)
    roofs(k)
    chimneys(k)
    if (k.scope !== 'building')
      terrain(k, () => {
        ground(k)
        northCourtWall(k)
      })
    return true
  },
}
export default model
