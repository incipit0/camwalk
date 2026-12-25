import type { Feature, Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { coat, dim, shaded, panel, sheet, type Point } from './homeFinish'
import { casement, type Hole } from './homeFronts'
import {
  gardenWall,
  laurel,
  leanTo,
  pillarOut,
  pillars,
  reach,
  stores,
  type Store,
  westEnd,
  yardFence,
} from './vineryPlan'
import { hedge } from './selwynIvy'
import { fence, hole, longer, onSite, tiled, verge, wall, type Site } from './vineryWalls'

// Danesbury Court, two ranges of flats round a yard off Vinery Road. Every
// upper flat has a red door at the head of its own spiral stair, which winds
// round a white pillar with a red cap.
// https://www.geograph.org.uk/photo/743121 (Keith Edkins, 29 March 2008)
// shows the west range from the road and the near end of the south range.
// https://www.geograph.org.uk/photo/5694574 (John Sutton, 28 February 2018)
// shows the back of the south range from the recreation ground. The pillars and
// openings were placed from the two views and the 2019 survey, which shows the
// same stairs. Eaves and ridge follow the survey as well.
const brick = coat('gault:#987d64'),
  yard = coat('gault:#86694f')
const pantile = 'pantile:#4e443e',
  crest = '#4c4039',
  fascia = '#c3c3bd',
  gutter = '#2b2b2a',
  white = '#efeee9',
  red = '#73282d',
  cap = 'enamel:#b62b3c',
  concrete = '#918e86',
  iron = '#3a2d28'
export const eaves = 5.4,
  ridge = 7.2,
  upper = 2.85
const over = 0.24,
  porchOut = 0.78,
  recess = 0.95

/** One pair of flats with its doors in a recess. All positions along the front. */
type Bay = {
  recess: Vec2
  door: number
  pillar: number
  /** Side of the pillar where the landing lies. */
  hand: -1 | 1
  large?: number
  small?: number
  /** Downpipe at the party line. */
  joint?: number
}
export type Range = {
  /** Front edge in the original outline. */
  edge: number
  bays: Bay[]
  /** Width of the larger windows. */
  wide: number
  /** Windows before the first stair. */
  first?: Pick<Bay, 'large' | 'small'>
  /** Small window beyond the last stair. */
  last?: number
  back: Hole[]
}
const rear = (x: number, w: number, low: number, top: number, lights = 1): Hole => ({
  ...hole('window', x, w, low, top),
  lights,
})

export const ranges: Record<'west' | 'south', Range> = {
  // Five flats on each floor. The one at the south end is a little narrower.
  west: {
    edge: 0,
    wide: 0.9,
    bays: pillars.west.map((x) => ({
      small: Math.max(0.75, x - 4.13),
      large: x - 1.88,
      recess: [x - 0.82, x + 0.44],
      door: x - 0.36,
      pillar: x,
      hand: -1,
      joint: x + 0.55,
    })),
    last: 26.06,
    // Not seen. It repeats the rhythm of the south range at this spacing.
    back: [0, 5.3, 10.6, 15.9, 21.2].flatMap((x) => [
      rear(x + 0.95, 0.7, 3.9, 5.05),
      rear(x + 2.5, 0.85, 2.7, 5.05, 0),
      rear(x + 4.3, 1.25, 3.85, 5.05, 2),
      rear(x + 1.2, 1.2, 1.1, 2.3, 2),
      rear(x + 4.3, 1.5, 0.12, 2.3, 2),
    ]),
  },
  south: {
    edge: 1,
    wide: 1.25,
    bays: pillars.south.map((x, i) => ({
      ...(i < 2 ? { large: x + 2.97, small: x + 5.57 } : {}),
      recess: [x - 0.46, x + 0.92],
      door: x + 0.44,
      pillar: x,
      hand: 1,
      joint: x - 0.58,
    })),
    // The first stair stands well in from the end nearest the road.
    first: { large: 1.75, small: 4.35 },
    // From the west end, as seen from the recreation ground.
    back: [
      rear(1.7, 1.1, 3.9, 5.05, 2),
      rear(4.1, 0.95, 2.7, 5.05, 0),
      rear(5.8, 1.25, 3.45, 5.05, 2),
      rear(9.6, 1.15, 3.87, 5.05, 2),
      rear(12, 0.95, 2.7, 5.05, 0),
      rear(13.65, 1.05, 3.87, 5.05),
      rear(16.45, 0.95, 2.7, 5.05, 0),
      rear(18.8, 1.2, 3.84, 5.08),
      rear(21.3, 0.75, 3.88, 5.05),
      rear(1.75, 1.6, 1.05, 2.3, 2),
      rear(5.8, 1.25, 1.05, 2.3, 2),
      rear(10.2, 2, 0.12, 2.3, 3),
      rear(13.6, 1, 1.05, 2.3),
      rear(19.2, 2, 0.12, 2.3, 3),
      rear(21.4, 0.9, 1.05, 2.3),
    ],
  },
}
/** Two sashes one above the other, on the stairs of the back rooms. */
function stairWindow(k: Kit, { x, w, low, top }: Hole, seed: number) {
  const mid = low + (top - low) * 0.5
  casement(k, x, mid, w, top - mid, -0.09, 2, 'plain', white, seed)
  casement(k, x, low, w, mid - low, -0.09, 1, 'plain', white, seed + 1)
  sheet(k, x - w / 2 + 0.06, x + w / 2 - 0.06, low + 0.06, mid - 0.06, -0.082, 'glass:#8f9a9c')
}
function windowIn(k: Kit, h: Hole, seed: number) {
  if (!h.lights) stairWindow(k, h, seed)
  else casement(k, h.x, h.low, h.w, h.top - h.low, -h.deep, h.lights, 'plain', white, seed)
  k.box(h.x, h.low - 0.025, 0.005, h.w + 0.07, 0.05, 0.2, white)
}

function redDoor(k: Kit, x: number, y: number, z: number, high: number, side: number) {
  // Dark glass over a red panel, with one narrow light beside it.
  const w = 0.84
  k.box(x, y + high / 2, z + 0.03, w + 0.1, high, 0.06, dim(red, 0.72))
  k.box(x, y + (high - 0.06) / 2, z + 0.066, w, high - 0.06, 0.03, red)
  k.box(x, y + high * 0.72, z + 0.084, w - 0.2, high * 0.44, 0.014, 'glass:#303942')
  k.box(x, y + 0.92, z + 0.09, 0.27, 0.055, 0.02, '#e6e4dc')
  k.box(x - side * 0.33, y + 1.04, z + 0.095, 0.035, 0.15, 0.045, 'metal:#c9c7c0')
}

/** Spiral of concrete treads from the ground to the landing. */
function spiral(k: Kit, x: number, z: number, hand: number, ground: number) {
  k.at(x, 0, z, 0, () => {
    const n = 12,
      rise = (upper - ground) / (n + 1),
      step = (2 * Math.PI) / n
    // Down from the front of the landing, round the outside and under it.
    const at = (t: number, r: number, y: number): Point => [
      hand * r * Math.cos(t * step),
      y,
      r * Math.sin(t * step),
    ]
    const both = (a: Point, b: Point, c: Point, tint: string) =>
      hand > 0 ? k.tri(a, c, b, tint) : k.tri(a, b, c, tint)
    const quad = (a: Point, b: Point, c: Point, d: Point, tint: string) => {
      both(a, b, c, tint)
      both(a, c, d, tint)
    }
    const top = '#a19e95',
      edge = dim(concrete, 0.82)
    for (let i = 0; i < n; i++) {
      const y = upper - (i + 1) * rise,
        low = y - 0.115
      // The nosing runs a little under the tread above.
      const [s, e] = [i - 0.12, i + 1]
      const m = (s + e) / 2
      const [a, b, c, d, f] = [
        [s, 0.1],
        [s, reach],
        [m, reach],
        [e, reach],
        [e, 0.1],
      ] as const
      const upperFace = [a, b, c, d, f].map(([t, r]) => at(t, r, y)),
        lowerFace = [a, b, c, d, f].map(([t, r]) => at(t, r, low))
      for (let j = 2; j < 5; j++) {
        both(upperFace[0], upperFace[j - 1], upperFace[j], top)
        both(lowerFace[0], lowerFace[j], lowerFace[j - 1], edge)
      }
      for (let j = 0; j < 4; j++)
        quad(
          upperFace[j + 1],
          upperFace[j],
          lowerFace[j],
          lowerFace[j + 1],
          j === 0 || j === 3 ? edge : concrete
        )
      k.cyl(0, y + 0.004, 0, 0.158, 0.158, 0.012, '#b9b6ac', 12)
    }
    // Handrail and balusters outside the treads.
    const rail = (t: number): Point => {
      const y = upper - (t + 0.5) * rise
      return at(t, reach - 0.03, Math.min(upper, y) + 0.94)
    }
    const parts = n * 2
    for (let i = 0; i < parts; i++) {
      const [p, q] = [rail((i * n) / parts), rail(((i + 1) * n) / parts)]
      k.rod(...p, ...q, 0.021, iron, 6)
    }
    for (let i = 0; i < n; i++)
      for (const f of [0.18, 0.5, 0.82]) {
        const [px, py, pz] = rail(i + f)
        const foot = upper - (i + 1) * rise
        k.box(px, (py + foot) / 2, pz, 0.014, py - foot, 0.014, iron)
      }
    const [px, py, pz] = rail(n)
    k.box(px, (py + ground) / 2, pz, 0.035, py - ground, 0.035, iron)
    // Pillar in white sections under a red cap.
    k.cyl(0, (3.93 + ground - 0.1) / 2, 0, 0.15, 0.15, 3.93 - ground + 0.1, '#e9e7df', 14)
    for (const y of [upper, 3.21, 3.57]) k.cyl(0, y, 0, 0.155, 0.155, 0.012, '#b9b6ac', 14)
    for (const [y, h, above, below] of [
      [3.955, 0.05, 0.225, 0.21],
      [4.025, 0.09, 0.195, 0.225],
      [4.105, 0.07, 0.135, 0.195],
      [4.16, 0.04, 0.05, 0.135],
    ])
      k.cyl(0, y, 0, above, below, h, cap, 16)
  })
}

/** Landing at the upper door with its railing. */
function landing(k: Kit, b: Bay) {
  const far = b.pillar + b.hand * 1.5,
    near = b.pillar
  const [x0, x1] = [Math.min(far, near), Math.max(far, near)]
  const mid = (x0 + x1) / 2
  k.box(mid, upper - 0.09, pillarOut / 2, x1 - x0, 0.18, pillarOut, concrete)
  k.box(mid, upper - 0.1, pillarOut - 0.01, x1 - x0, 0.2, 0.05, '#4a4744')
  const [r0, r1] = b.recess
  k.box((r0 + r1) / 2, upper - 0.09, -recess / 2, r1 - r0, 0.18, recess, dim(concrete, 0.85))
  // Railing from the wall round the outer corner to the head of the stair, and
  // from the pillar back to the wall.
  const run = (p: Vec2, q: Vec2) => {
    const d = Math.hypot(q[0] - p[0], q[1] - p[1])
    k.at((p[0] + q[0]) / 2, upper, (p[1] + q[1]) / 2, Math.atan2(p[1] - q[1], q[0] - p[0]), () => {
      k.box(0, 0.96, 0, d + 0.04, 0.035, 0.05, iron)
      k.box(0, 0.09, 0, d, 0.025, 0.025, iron)
      const n = Math.max(2, Math.round(d / 0.12))
      for (let i = 0; i <= n; i++) k.box((i / n - 0.5) * d, 0.48, 0, 0.014, 0.96, 0.014, iron)
    })
  }
  const front = pillarOut - 0.05
  run([far - b.hand * 0.03, 0.02], [far - b.hand * 0.03, front])
  run([far - b.hand * 0.03, front], [near + b.hand * (reach - 0.04), front])
  run([near, 0.02], [near, pillarOut - 0.17])
}

function front(k: Kit, s: Site, r: Range) {
  const holes: Hole[] = []
  const { wide } = r
  // The lean-to stands in front of one ground-floor window.
  const hidden = (x: number, w: number) => !r.edge && x + w / 2 > leanTo.from && x - w / 2 < leanTo.to
  const add = (x: number | undefined, w: number, sills: Vec2, lights: number) => {
    if (x === undefined) return
    holes.push(rear(x, w, sills[1], 5.05, lights))
    if (!hidden(x, w)) holes.push(rear(x, w, sills[0], 2.4, lights))
  }
  for (const b of [r.first ?? {}, ...r.bays, { small: r.last }] as Partial<Bay>[]) {
    add(b.large, wide, [1.3, 3.96], wide > 1 ? 2 : 1)
    add(b.small, 0.9, [1.68, 4.3], 1)
  }
  const windows = holes.slice()
  for (const b of r.bays) {
    const [a, c] = b.recess
    holes.push(hole('recess', (a + c) / 2, c - a, s.ground((a + c) / 2, 0.2) - 0.02, 5.02, recess))
  }
  wall(k, s, [0, 0], [s.w, 0], { top: eaves, holes, paint: brick }, () => {
    for (const [i, h] of windows.entries()) windowIn(k, h, i * 5 + r.edge)
    for (const b of r.bays) {
      const [a, c] = b.recess
      const floor = s.ground((a + c) / 2, 0.2)
      panel(k, a, c, floor - 0.02, 5.02, -recess, shaded(brick, 0.62), a)
      redDoor(k, b.door, upper, -recess, 2.1, b.hand)
      redDoor(k, b.door, floor, -recess, 2.08, b.hand)
      // Lamp on a white bracket beside the lower door.
      const lamp = b.hand < 0 ? a - 0.14 : c + 0.14
      k.box(lamp, 2.36, 0.09, 0.07, 0.07, 0.18, white)
      k.ball(lamp, 2.36, 0.22, 0.1, 0.1, 0.1, '#ecebdf')
    }
    for (const b of r.bays)
      if (b.joint && b.joint < s.w - 0.1)
        k.cyl(b.joint, (eaves - 0.2) / 2, 0.06, 0.038, 0.038, eaves - 0.2, gutter, 8)
  })
}

type Span = { from: number; to: number; out: number }
/** The eaves come further down over the doors. */
export function eavesSpans(w: number, r: Range): Span[] {
  const spans: Span[] = []
  let x = -0.1
  for (const b of r.bays) {
    const [a, c] = b.hand < 0 ? [b.recess[0] - 0.52, b.recess[1]] : [b.recess[0], b.recess[1] + 0.52]
    if (a > x) spans.push({ from: x, to: a, out: over })
    spans.push({ from: a, to: Math.min(c, w + 0.1), out: porchOut })
    x = c
  }
  if (x < w + 0.1) spans.push({ from: x, to: w + 0.1, out: over })
  return spans
}

function roof(k: Kit, s: Site, r: Range) {
  const mid = s.d / 2,
    pitch = (ridge - eaves) / mid
  const y = (out: number) => eaves - out * pitch
  const spans = eavesSpans(s.w, r)
  // Courses run on from the lowest eaves, so start every piece there.
  const slope = (x0: number, x1: number, out: number, back: boolean) => {
    const z = (o: number) => (back ? -s.d - o : o)
    const corners: Point[] = [
      [back ? x1 : x0, y(out), z(out)],
      [back ? x0 : x1, y(out), z(out)],
      [back ? x0 : x1, ridge, -mid],
      [back ? x1 : x0, ridge, -mid],
    ]
    tiled(k, corners, pantile, (porchOut - out) * Math.hypot(1, pitch))
    const w = x1 - x0,
      c = (x0 + x1) / 2
    k.box(c, y(out) - 0.1, z(out - 0.02), w, 0.15, 0.03, fascia)
    k.box(c, y(out) - 0.02, z(out + 0.045), w, 0.085, 0.095, gutter)
    k.box(c, y(out) - 0.165, z(out / 2 - 0.01), w, 0.02, out + 0.02, '#a8a79f')
  }
  for (const { from, to, out } of spans) {
    slope(from, to, out, false)
    if (out === porchOut)
      // Close the sides of the lower eaves.
      for (const [x, side] of [
        [from, -1],
        [to, 1],
      ]) {
        const a: Point = [x, y(over) - 0.175, over],
          b: Point = [x, y(out) - 0.175, out],
          c: Point = [x, y(out), out],
          d: Point = [x, y(over), over]
        for (const [p, q, t] of [
          [a, b, c],
          [a, c, d],
        ])
          side > 0 ? k.tri(p, t, q, fascia) : k.tri(p, q, t, fascia)
      }
  }
  slope(-0.1, s.w + 0.1, over, true)
  k.rod(-0.1, ridge + 0.015, -mid, s.w + 0.1, ridge + 0.015, -mid, 0.115, crest, 8)
  // Ridge vents.
  for (let x = 2.1; x < s.w - 1; x += 2.65) k.box(x, ridge + 0.12, -mid, 0.34, 0.12, 0.27, crest)
  for (const [p, q] of [
    [
      [0, -s.d],
      [0, 0],
    ],
    [
      [s.w, 0],
      [s.w, -s.d],
    ],
  ] as [Vec2, Vec2][])
    wall(
      k,
      s,
      p,
      q,
      {
        top: [
          [0, eaves],
          [mid, ridge - 0.02],
          [s.d, eaves],
        ],
        paint: brick,
      },
      () => {
        for (const e of [0, s.d]) {
          const out = e ? s.d + over : -over
          const ends: [Vec2, Vec2] = [
            [out, y(over) + 0.02],
            [mid, ridge + 0.02],
          ]
          if (e) ends.reverse()
          verge(k, ...ends, 0.085, '#6d6157', 0.15)
        }
      }
    )
}

/** Lean-to with a white boarded front, its roof falling along the wall. */
function boardedStore(k: Kit, s: Site) {
  const { from: a, to: b, out } = leanTo
  const [low, high] = [2.15, 2.72]
  const side = shaded(brick, 0.96)
  wall(k, s, [a, out], [b, out], {
    top: [
      [0, low],
      [b - a, high],
    ],
    paint: coat('board:#dfded8'),
  })
  const n = Math.round((b - a) / 0.14)
  for (let i = 1; i < n; i++) {
    const top = low + ((high - low) * i) / n - 0.05
    k.box(a + (i * (b - a)) / n, top / 2, out + 0.004, 0.016, top, 0.012, '#b3b1a9')
  }
  wall(k, s, [a, 0], [a, out], { top: low, paint: side })
  wall(k, s, [b, out], [b, 0], { top: high, paint: side })
  const [l, h] = [low - 0.02, high + 0.05]
  tiled(
    k,
    [
      [a - 0.12, l, 0],
      [a - 0.12, l, out + 0.12],
      [b + 0.06, h, out + 0.12],
      [b + 0.06, h, 0],
    ],
    pantile
  )
  k.at(0, 0, out + 0.1, 0, () => verge(k, [a - 0.12, l], [b + 0.06, h], 0, '#3b3431', 0.13))
  k.box(b + 0.05, h - 0.07, out / 2, 0.04, 0.14, out + 0.2, '#3b3431')
}

/** Brick store in the yard with white gables under a pantiled roof. */
function yardStore(k: Kit, s: Site, { x: [x0, x1], z: [z0, z1], ridge: along }: Store) {
  const [cx, cz] = [(x0 + x1) / 2, (z0 + z1) / 2]
  const turned = along === 'across'
  const l = (turned ? z1 - z0 : x1 - x0) / 2,
    d = (turned ? x1 - x0 : z1 - z0) / 2
  const base = s.ground(cx, cz)
  const low = 2.06,
    top = 3.1
  const paint = shaded(brick, 0.97)
  k.at(cx, base, cz, turned ? Math.PI / 2 : 0, () => {
    const ring: [Vec2, Vec2][] = [
      [
        [-l, d],
        [l, d],
      ],
      [
        [l, d],
        [l, -d],
      ],
      [
        [l, -d],
        [-l, -d],
      ],
      [
        [-l, -d],
        [-l, d],
      ],
    ]
    const pitch = (top - low) / d
    for (const [i, [p, q]] of ring.entries())
      wall(k, s, p, q, { top: low, from: -0.25, paint }, (w) => {
        if (i % 2 === 0) {
          tiled(
            k,
            [
              [-0.13, low - 0.16 * pitch, 0.16],
              [w + 0.13, low - 0.16 * pitch, 0.16],
              [w + 0.13, top, -d],
              [-0.13, top, -d],
            ],
            pantile
          )
          k.box(w / 2, low - 0.12, 0.14, w + 0.2, 0.09, 0.04, fascia)
          return
        }
        k.tri([0, low, 0], [w, low, 0], [w / 2, top - 0.02, 0], '#dedcd5')
        verge(k, [-0.16, low - 0.16 * pitch], [w / 2, top], 0.1, white, 0.15)
        verge(k, [w / 2, top], [w + 0.16, low - 0.16 * pitch], 0.1, white, 0.15)
        if (i === 1) {
          k.box(w / 2, 0.98, 0.01, 0.92, 1.96, 0.05, '#5b4636')
          for (const x of [-0.27, -0.09, 0.09, 0.27])
            k.box(w / 2 + x, 0.98, 0.037, 0.012, 1.9, 0.006, '#3e2f25')
        }
      })
    k.rod(-l - 0.13, top + 0.01, 0, l + 0.13, top + 0.01, 0, 0.1, crest, 8)
  })
}

/** Brick wall with capped piers between the gardens and the recreation ground. */
function gardens(k: Kit, s: Site) {
  const { from, to, z, high } = gardenWall
  terrain(k, () => {
    const n = 7,
      step = (to - from) / n
    for (let i = 0; i < n; i++) {
      const x = from + (i + 0.5) * step
      k.box(x, high / 2 - 0.12, z, step + 0.01, high + 0.24, 0.22, yard.tint)
      k.box(x, high + 0.03, z, step + 0.01, 0.07, 0.27, '#857868')
    }
    for (let i = 0; i <= n; i++) {
      const x = from + i * step
      k.box(x, high / 2 - 0.05, z, 0.44, high + 0.34, 0.44, yard.tint)
      k.box(x, high + 0.16, z, 0.54, 0.09, 0.54, '#8f887b')
    }
    // Back to the corners of the range.
    for (const x of [from, to]) {
      const [near, far] = [-s.d, z]
      k.box(x, high / 2 - 0.12, (near + far) / 2, 0.22, high + 0.24, near - far, yard.tint)
      k.box(x, high + 0.03, (near + far) / 2, 0.27, 0.07, near - far, '#857868')
    }
  })
}

/** Paths along the doors and the asphalt between them and the end of the road. */
function ground(k: Kit, s: Site, r: Range) {
  terrain(k, () => {
    const strip = (x0: number, x1: number, z0: number, z1: number, y: number, tint: string) =>
      k.convexGround(
        [
          [x0, z0],
          [x0, z1],
          [x1, z1],
          [x1, z0],
        ],
        y,
        tint
      )
    strip(0, s.w, 0, 2.3, 0.014, 'pavement:#b5aea2')
    if (r.edge) return
    strip(14.9, 26.9, 2.3, 10.6, 0.006, 'asphalt:#b7b2a9')
  })
}

/** Draw one range and what stands in front of and behind it. */
export function range(k: Kit, site: Feature, name: 'west' | 'south') {
  const r = ranges[name]
  const paint = (s: Site) => {
    front(k, s, r)
    for (const b of r.bays) {
      landing(k, b)
      spiral(k, b.pillar, pillarOut, b.hand, s.ground(b.pillar, pillarOut))
    }
    wall(k, s, [s.w, -s.d], [0, -s.d], { top: eaves, holes: r.back, paint: brick }, () => {
      for (const [i, h] of r.back.entries()) windowIn(k, h, i * 3 + 1)
    })
    roof(k, s, r)
    if (name === 'west') boardedStore(k, s)
    yardStore(k, s, stores[name])
    if (k.scope === 'building') return
    if (name === 'south') {
      gardens(k, s)
      fence(k, ...yardFence, 1.75, '#8a6f55')
      const [x, z] = [(laurel.x[0] + laurel.x[1]) / 2, (laurel.z[0] + laurel.z[1]) / 2]
      k.at(x, s.ground(x, z), z, 0, () =>
        hedge(k, 7, [laurel.x[1] - laurel.x[0], laurel.high, laurel.z[1] - laurel.z[0]], { loose: 0.05 })
      )
    }
    ground(k, s, r)
  }
  onSite(k, site, r.edge, (s) => (name === 'west' ? longer(k, s, westEnd, paint) : paint(s)))
}
