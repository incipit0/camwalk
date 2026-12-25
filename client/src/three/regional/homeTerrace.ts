import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { coat, dim, face, flat, panel, shaded, sheet, type Coat, type Point } from './homeFinish'
import {
  capOver,
  hipOver,
  onFacet,
  paintDoor,
  parapetOver,
  room,
  spandrels,
  voussoirs,
  type Hole,
} from './homeFronts'
import { bayRing, frontBays, type HomePlan, type PlacedBay } from './homePlan'

// Doors, windows, bays and chimneys of the Victorian terraces. A hundred of
// these homes can stand in one square of the walk. Draw only the faces which
// show from the pavement and leave out the edges inside a frame.

const white = '#eeece4'
const stoneStep = '#b3ac9f'
/** How far a segmental arch rises above its springing. */
const rise = (w: number) => Math.min(0.17, 0.05 + w * 0.09)
const ring = 0.225

type Panes = [across: number, down: number]
const panesOf = ({ options, seed }: HomePlan): Panes => options.panes ?? [seed % 3 ? 2 : 1, 1]

/**
 * Two sliding sashes. The upper one slides in front of the lower. Its stiles hide the edges of the
 * glass, so nothing else is drawn.
 */
function sash(
  k: Kit,
  x: number,
  low: number,
  w: number,
  h: number,
  z: number,
  panes: Panes,
  frame: string,
  seed: number
) {
  const f = Math.min(0.055, w * 0.09),
    [l, r, mid, top] = [x - w / 2, x + w / 2, low + h * 0.5, low + h]
  const dark = room(seed)
  for (const [b, t, at] of [
    [mid - 0.02, top, z + 0.034],
    [low, mid, z + 0.004],
  ]) {
    const upper = b > low
    // The room behind the lower sash runs on behind the upper one, and the leaf of a door behind its
    // frame. A slit between two sheets shows the sky from below or along the wall.
    sheet(k, l, r, b, upper ? t : t + 0.08, at - 0.016, dark)
    sheet(k, l, l + f, b, t, at, frame)
    sheet(k, r - f, r, b, t, at, frame)
    if (upper) sheet(k, l + f, r - f, t - f, t, at, frame)
    const rail = upper ? 0.045 : 0.075
    sheet(k, l + f, r - f, b, b + rail, at, frame)
    const [a, c] = [b + rail, upper ? t - f : t]
    for (let i = 1; i < panes[0]; i++) {
      const u = l + f + ((w - 2 * f) * i) / panes[0]
      sheet(k, u - 0.011, u + 0.011, a, c, at - 0.004, frame)
    }
    for (let i = 1; i < panes[1]; i++) {
      const y = a + ((c - a) * i) / panes[1]
      sheet(k, l + f, r - f, y - 0.011, y + 0.011, at - 0.003, frame)
    }
  }
  // Shadow line under the meeting rail.
  sheet(k, l + f, r - f, mid - 0.034, mid - 0.02, z + 0.006, dim(frame, 0.55))
}
/** The same from behind, where nobody comes near: two panes on one white sheet. */
function plainSash(
  k: Kit,
  x: number,
  low: number,
  w: number,
  h: number,
  z: number,
  frame: string,
  seed: number
) {
  const f = 0.06,
    mid = low + h / 2
  sheet(k, x - w / 2, x + w / 2, low, low + h, z, frame)
  sheet(k, x - w / 2 + f, x + w / 2 - f, low + f, mid - 0.02, z + 0.006, room(seed))
  sheet(k, x - w / 2 + f, x + w / 2 - f, mid + 0.025, low + h - f, z + 0.006, room(seed))
}
/** Replacement window with thin bars and an opening light at the top of every second part. */
function flush(
  k: Kit,
  x: number,
  low: number,
  w: number,
  h: number,
  z: number,
  lights: number,
  top: boolean,
  frame: string,
  seed: number
) {
  const f = 0.055,
    each = (w - f) / lights
  sheet(k, x - w / 2, x + w / 2, low, low + h, z + 0.02, frame)
  for (let i = 0; i < lights; i++) {
    const l = x - w / 2 + f + i * each,
      r = l + each - f
    const bar = top && (lights < 3 ? i === seed % 2 || lights === 1 : i !== 1) ? low + h * 0.69 : 0
    if (bar) sheet(k, l + 0.02, r - 0.02, bar + 0.05, low + h - f - 0.02, z + 0.028, room(seed + i))
    sheet(k, l, r, low + f, bar || low + h - f, z + 0.026, room(seed + i))
  }
}

/** Points on a segmental arch from its left to its right springing. */
function segment(x: number, w: number, top: number, up: number, out: number): Vec2[] {
  const c = w / 2,
    r = (c * c + up * up) / (2 * up)
  const a = Math.asin(Math.min(1, c / r))
  return [-1, -0.5, 0, 0.5, 1].map(
    (t): Vec2 => [x + (r + out) * Math.sin(a * t), top - r + (r + out) * Math.cos(a * t)]
  )
}
/** Curved brick head which closes the corners of a square opening and stands a little proud. */
function segmentHead(k: Kit, x: number, w: number, top: number, deep: number, brick: Coat, wall: Coat) {
  const inner = segment(x, w, top, rise(w), 0),
    outer = segment(x, w, top, rise(w), ring)
  const at = ([u, v]: Vec2, z: number): Point => [u, v, z]
  const proud = brick.tint === wall.tint ? 0.004 : 0.012
  for (let i = 0; i < 4; i++) {
    const [a, b, c, d] = [inner[i], inner[i + 1], outer[i + 1], outer[i]]
    const corner: Vec2 = [x + (i < 2 ? -w : w) / 2, top]
    if (Math.max(Math.abs(a[1] - top), Math.abs(b[1] - top)) > 1e-4)
      face(k, [at(corner, 0), at(a, 0), at(b, 0)], wall, [corner, a, b])
    // Bricks on end, with their joints towards the centre.
    const [s, t] = [(i * w) / 4, ((i + 1) * w) / 4]
    face(k, [at(a, proud), at(b, proud), at(c, proud), at(d, proud)], shaded(brick, i % 2 ? 0.95 : 1.02), [
      [0, s],
      [0, t],
      [ring, t],
      [ring, s],
    ])
    face(k, [at(b, proud), at(a, proud), at(a, -deep), at(b, -deep)], shaded(brick, 0.55), [
      [0, t],
      [0, s],
      [deep, s],
      [deep, t],
    ])
  }
}
/** Head over an opening from L to R with its foot at Y. */
function head(k: Kit, plan: HomePlan, o: Hole, wall: Coat, door = false) {
  const { lintel, arch = 'flat', motif, keys } = plan.options
  const { x, w, top: y, deep } = o
  // Right under the eaves the lower part of it shows, or nothing.
  const high = Math.min(arch === 'gauged' ? 0.24 : 0.225, o.room ?? 1)
  if (!lintel || high < 0.03 || (arch === 'segment' && high < 0.2)) return
  const paint = coat(lintel)
  if (arch === 'segment') segmentHead(k, x, w, y, deep, paint, wall)
  else if (arch === 'gauged') {
    // Flat arch of bricks on end between two splayed sides.
    const [l, r] = [x - w / 2, x + w / 2]
    face(
      k,
      [
        [l - 0.02, y, 0.006],
        [r + 0.02, y, 0.006],
        [r + 0.02 + high * 0.375, y + high, 0.006],
        [l - 0.02 - high * 0.375, y + high, 0.006],
      ],
      paint,
      [
        [0, l - 0.02],
        [0, r + 0.02],
        [high, r + 0.02 + high * 0.375],
        [high, l - 0.02 - high * 0.375],
      ]
    )
  } else if (!door) {
    // A beam of stone. Its foot shows as a dark line.
    panel(k, x - w / 2 - 0.1, x + w / 2 + 0.1, y, y + high, 0.018, paint)
    sheet(k, x - w / 2 - 0.1, x + w / 2 + 0.1, y - 0.008, y, 0.012, '#77715f')
    if (motif && high > 0.2)
      for (const [u, v] of [
        [0, 0.15],
        [-0.035, 0.1],
        [0.035, 0.1],
      ])
        k.tri(
          [x + u - 0.022, y + v, 0.021],
          [x + u + 0.022, y + v, 0.021],
          [x + u, y + v + 0.036, 0.021],
          '#8d8778'
        )
  }
  if (keys && !door && high > 0.2)
    k.box(x, y + (arch === 'segment' ? 0.12 : 0.13), 0.02, 0.15, 0.3, 0.07, '#e4ded0')
}

/** Leaf, frame and fanlight. Y is the threshold and Z the back of the leaf. */
function doorLeaf(k: Kit, plan: HomePlan, o: Hole, colour: string) {
  const { options } = plan
  const { x, w, low, top } = o
  const z = -o.deep,
    frame = options.frame ?? white
  const style = o.style ?? options.doorStyle ?? 'panel'
  const [l, r] = [x - w / 2, x + w / 2]
  const f = 0.065,
    tall = Math.min(2.02, top - low - 0.07)
  sheet(k, l, l + f, low, top, z + 0.05, frame)
  sheet(k, r - f, r, low, top, z + 0.05, frame)
  sheet(k, l + f, r - f, top - f, top, z + 0.05, frame)
  if (top - low > tall + 0.2) {
    sheet(k, l + f, r - f, low + tall, low + tall + 0.06, z + 0.05, frame)
    sheet(k, l, r, low + tall, top, z + 0.03, 'glass:#4a5966')
  } else if (top - low > tall + 0.07) sheet(k, l + f, r - f, low + tall, top - f + 0.01, z + 0.048, frame)
  const [a, b] = [l + f, r - f],
    front = z + 0.022
  sheet(k, l, r, low, Math.min(top, low + tall + 0.05), front, colour)
  // Two sheets make a sunk panel with a lit edge.
  const sunk = (u0: number, u1: number, y0: number, y1: number) => {
    sheet(k, u0, u1, low + y0, low + y1, front + 0.004, dim(colour, 0.68))
    sheet(k, u0 + 0.02, u1 - 0.012, low + y0 + 0.012, low + y1 - 0.024, front + 0.008, colour)
  }
  const pane = (u0: number, u1: number, y0: number, y1: number) =>
    sheet(k, u0, u1, low + y0, low + y1, front + 0.005, 'glass:#4b5a66')
  const m = (a + b) / 2
  const sides: Vec2[] = [
    [a + 0.09, m - 0.04],
    [m + 0.04, b - 0.09],
  ]
  if (style === 'plank')
    for (let i = 1; i < 6; i++) {
      const u = a + ((b - a) * i) / 6
      sheet(k, u - 0.006, u + 0.006, low + 0.04, low + tall - 0.04, front + 0.004, dim(colour, 0.55))
    }
  else if (style === 'half') {
    pane(a + 0.12, b - 0.12, 1, tall - 0.16)
    sunk(a + 0.12, b - 0.12, 0.2, 0.84)
  } else if (style === 'fan') {
    pane(a + 0.1, b - 0.1, 1.58, tall - 0.14)
    for (const [s, t] of sides) {
      sunk(s, t, 0.2, 0.76)
      sunk(s, t, 0.96, 1.48)
    }
  } else
    for (const [s, t] of sides) {
      if (style === 'long') sunk(s, t, 0.22, tall - 0.14)
      else {
        sunk(s, t, 0.2, 0.74)
        if (style === 'tall' || plan.seed % 4 === 1) pane(s, t, 0.98, tall - 0.15)
        else sunk(s, t, 0.96, tall - 0.14)
      }
    }
  sheet(k, m - 0.12, m + 0.12, low + 0.83, low + 0.875, front + 0.01, 'metal:#b7b2a4')
  k.box(plan.side < 0 ? b - 0.07 : a + 0.07, low + 1, front + 0.03, 0.05, 0.05, 0.05, 'metal:#b7b2a4')
}
const paints = [
  '#26384d',
  '#7c2528',
  '#2b4537',
  '#1f2022',
  '#e6e4dc',
  '#5d7484',
  '#3a3e42',
  '#5b3a28',
  '#8fa3a0',
  '#2f5a63',
]

/**
 * One door or window of a terrace with its head, sill and step. False hands it back to the other
 * painters, which know passages, porches and garage doors.
 */
export function terraceOpening(k: Kit, plan: HomePlan, o: Hole, paint: (y: number) => Coat, front: boolean) {
  const { options, seed } = plan
  const { frame = white, sill = '#ddd8ca', glazing = 'sash' } = options
  const { x, w, low, top, deep, lights } = o
  const wall = paint(top + 0.05)
  if (o.kind === 'window') {
    if (!lights) return false
    const h = top - low,
      n = seed + Math.round(x * 7 + low * 3)
    if (glazing !== 'sash' || (o.plain && lights > 1 && low < 0.6))
      flush(k, x, low, w, h, -deep, lights, glazing !== 'plain', frame, n)
    else {
      // Two sashes under one head stand on either side of a stone pier.
      const each = (w - (lights - 1) * 0.12) / lights
      for (let i = 0; i < lights; i++) {
        const at = x + (i - (lights - 1) / 2) * (each + 0.12)
        if (o.plain) plainSash(k, at, low, each, h, -deep, frame, n + i)
        else sash(k, at, low, each, h, -deep, each < 0.6 ? [1, 1] : panesOf(plan), frame, n + i)
        // As deep as the wall, or daylight shows past it from the side.
        if (i) k.box(at - each / 2 - 0.06, low + h / 2, -deep / 2 - 0.01, 0.14, h, deep, sill)
      }
    }
    if (low > 0.4) k.box(x, low - 0.035, 0.02 - deep / 2, w + 0.12, 0.07, deep + 0.1, sill)
    if (front && !o.plain) head(k, plan, o, wall)
    return true
  }
  if (o.kind === 'recess' && front) {
    paintDoor(k, plan, o, paint)
    head(k, plan, o, wall, true)
    return true
  }
  if ((o.kind !== 'door' && o.kind !== 'round') || (o.style ?? options.doorStyle) === 'garage') return false
  doorLeaf(k, plan, o, o.colour ?? options.paint ?? paints[seed % paints.length])
  if (o.kind === 'round') {
    const ring = coat(options.lintel ?? options.wall ?? 'gault'),
      r = w / 2
    spandrels(k, x, top - r, r, wall)
    voussoirs(k, x, top - r, r, deep, ring, wall)
    if (options.keystone) k.box(x, top + 0.13, 0.03, 0.17, 0.34, 0.09, ring.tint)
  } else if (front) head(k, plan, o, wall, true)
  k.box(x, low - 0.08, 0.04 - deep / 2, w + 0.1, 0.16, deep + 0.26, stoneStep)
  return true
}

/** Course of bricks from X0 to X1 whose corners stick out, between two plain courses. */
export function cogs(k: Kit, x0: number, x1: number, y: number, high: number, brick: Coat, phase = 0) {
  const c = high / 3
  panel(k, x0, x1, y, y + c, 0.022, brick, phase)
  panel(k, x0, x1, y + 2 * c, y + high, 0.044, brick, phase)
  // The underside of the upper course and the gaps between the corners lie in shadow.
  panel(
    k,
    x0,
    x1,
    y + c,
    y + 2 * c,
    0.003,
    shaded(brick, /^(brick|stock)/.test(brick.tint) ? 0.32 : 0.6),
    phase
  )
  const n = Math.max(1, Math.round((x1 - x0) / 0.225)),
    step = (x1 - x0) / n
  for (let i = 0; i < n; i++) {
    const [a, b] = [x0 + i * step + 0.02, x0 + (i + 0.62) * step]
    face(
      k,
      [
        [a, y + c, 0.004],
        [b, y + c, 0.042],
        [b, y + 2 * c, 0.042],
        [a, y + 2 * c, 0.004],
      ],
      brick,
      [
        [a, y + c],
        [b, y + c],
        [b, y + 2 * c],
        [a, y + 2 * c],
      ]
    )
  }
}
/** Courses under the front gutter: cogged, or small blocks under a plain one. */
export function terraceEaves(k: Kit, plan: HomePlan, w: number, top: number, brick: Coat, phase: number) {
  if (/eaves|both/.test(plan.options.cogged ?? '')) return cogs(k, 0, w, top - 0.31, 0.225, brick, phase)
  panel(k, 0, w, top - 0.19, top - 0.05, 0.05, brick, phase)
  sheet(k, 0, w, top - 0.205, top - 0.19, 0.03, '#4c4438')
  const n = Math.max(2, Math.round(w / 0.24))
  for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) * w) / n
    panel(k, x - 0.055, x + 0.055, top - 0.265, top - 0.19, 0.04, brick, phase)
  }
}

/** Name stone and boot scraper on the front wall. X0 is where the wall starts along the front. */
export function terraceTrifles(k: Kit, plan: HomePlan, x0: number, holes: Hole[], ground: number) {
  const { options, side, wide, door } = plan
  if (options.plaque) {
    const [at, y, w = 0.5, h = 0.3, text] = options.plaque
    const x = (side > 0 ? wide * (1 - at) : wide * at) - x0
    if (!holes.some((o) => Math.abs(o.x - x) < (o.w + w) / 2 && o.low < y + h / 2 && o.top > y - h / 2)) {
      k.box(x, y, 0.01, w, h, 0.05, '#d8cfb9')
      if (text) k.sign(x, y, 0.037, w - 0.06, h - 0.06, text, '#d8cfb9', '#6d6350', 0, { border: false })
      else
        sheet(k, x - w / 2 + 0.035, x + w / 2 - 0.035, y - h / 2 + 0.035, y + h / 2 - 0.035, 0.037, '#cdc3ab')
    }
  }
  if (options.scraper) {
    const x = door - x0 + (side > 0 ? -0.72 : 0.72),
      y = ground + 0.24
    if (holes.some((o) => Math.abs(o.x - x) < o.w / 2 + 0.16 && o.low < y + 0.2)) return
    sheet(k, x - 0.11, x + 0.11, y - 0.12, y + 0.1, 0.006, '#35322c')
    sheet(k, x - 0.11, x + 0.11, y - 0.02, y + 0.01, 0.02, 'metal:#3b3c3c')
  }
}

/** Splayed or square bay with a sash in each side. False leaves the other shapes to `paintBay`. */
export function terraceBay(
  k: Kit,
  plan: HomePlan,
  bay: PlacedBay,
  ground: number,
  heads: { lower: number; upper: number }
) {
  const { options, seed } = plan
  if (!options.thrift || plan.far || bay.shape === 'bow' || /roof|gable|turret/.test(bay.top ?? ''))
    return false
  if (bay.walls || bay.moulded) return false
  const { frame = white, tall: [high, above] = [1.65, 1.5] } = options
  const stone = bay.paint ?? '#e6e2d6'
  const work = bay.brick ? coat(bay.brick) : flat(stone)
  const base = bay.base ? coat(bay.base) : work,
    apron = bay.apron ? coat(bay.apron) : work
  const line = bayRing(bay, bay.centre)
  const bands: Vec2[] = [[heads.lower - high - 0.02, heads.lower]]
  if (bay.storeys === 2) bands.push([heads.upper - above, heads.upper])
  const under = options.porch === 'lean' && bay.storeys === 1 && bay === frontBays(plan)[0]
  const cap = under ? 0.08 : bay.storeys === 2 ? 0.1 : 0.17
  const top = bands.at(-1)![1] + cap
  const pier = bay.pier ?? (bay.brick ? 0.17 : 0.13),
    deep = 0.07
  for (let i = 1; i < 4; i++)
    onFacet(k, line[i - 1], line[i], (l) => {
      let y = ground - 0.25
      if (l < 0.3) return panel(k, 0, l, y, top, 0, base)
      const n = i === 2 ? Math.max(1, bay.lights ?? 1) : 1,
        each = l / n
      const light = i === 2 ? 1 : 0.94
      bands.forEach(([sill, topOf], floor) => {
        panel(k, 0, l, y, sill, 0, floor ? apron : base, 0, (floor ? 1 : 0.84) * light, light)
        for (let j = 0; j < n; j++) {
          const x = (j + 0.5) * each,
            w = each - pier
          const [a, b] = [x - w / 2, x + w / 2]
          panel(k, x - each / 2, a, sill, topOf, 0, work, 0, light)
          panel(k, b, x + each / 2, sill, topOf, 0, work, 0, light)
          // Sides and head of the opening.
          const inner = shaded(work, 0.72)
          const quad = (p: Point, q: Point, r: Point, s: Point) =>
            face(k, [p, q, r, s], inner, [
              [0, 0],
              [deep, 0],
              [deep, 1],
              [0, 1],
            ])
          quad([a, sill, 0], [a, sill, -deep], [a, topOf, -deep], [a, topOf, 0])
          quad([b, sill, -deep], [b, sill, 0], [b, topOf, 0], [b, topOf, -deep])
          quad([b, topOf, 0], [a, topOf, 0], [a, topOf, -deep], [b, topOf, -deep])
          sash(
            k,
            x,
            sill,
            w,
            topOf - sill,
            -deep,
            w < 0.75 ? [1, 1] : panesOf(plan),
            frame,
            seed + i + j + floor * 3
          )
        }
        k.box(l / 2, sill - 0.035, 0.01, l + 0.06, 0.07, 0.16, stone)
        y = topOf
      })
      panel(k, 0, l, y, top, 0, work, 0, light)
      if (bay.brick && !under) panel(k, 0, l, y - 0.01, y + 0.045, 0.012, flat(stone))
    })
  if (under) return true
  if (bay.top === 'hip') hipOver(k, plan, bay, line, top)
  else if (bay.top === 'battlement' || (bay.top === 'parapet' && bay.roundels))
    parapetOver(k, bay, line, top, stone)
  else if (bay.top === 'parapet') {
    // Two mouldings with a plain upstand between them.
    capOver(k, line, top, 0.09, 0.09, stone)
    for (let i = 1; i < 4; i++)
      onFacet(k, line[i - 1], line[i], (l) => panel(k, 0, l, top + 0.09, top + 0.4, 0.02, flat(stone)))
    capOver(k, line, top + 0.4, 0.06, 0.07, stone)
  } else capOver(k, line, top, 0.1, bay.storeys === 2 ? 0.09 : 0.13, options.trim ?? '#dcd8cb')
  return true
}

/** Broad stack on a party wall: plain shaft, three corbelled courses and the pots of both homes. */
export function terraceStack(
  k: Kit,
  plan: HomePlan,
  u: number,
  v: number,
  low: number,
  top: number,
  pots: number
) {
  const { options, seed } = plan
  const rows = options.stackRows ?? 1,
    each = Math.max(1, Math.ceil(pots / rows))
  const wide = rows > 1 ? 0.92 : 0.5,
    long = options.stackLong ?? Math.max(0.6, 0.3 + each * 0.27)
  const wall = coat(options.stackWall ?? options.wall ?? 'gault'),
    band = options.stackBand ? coat(options.stackBand) : wall
  const course = (y0: number, y1: number, out: number, paint: Coat) => {
    for (let i = 0; i < 4; i++) {
      const w = (i % 2 ? long : wide) + 2 * out,
        z = (i % 2 ? wide : long) / 2 + out
      k.at(0, 0, 0, (i * Math.PI) / 2, () =>
        panel(k, -w / 2, w / 2, y0, y1, z, i % 2 ? shaded(paint, 0.92) : paint)
      )
    }
  }
  const level = (y: number, out: number, paint: Coat, up: boolean) => {
    const [a, b] = [wide / 2 + out, long / 2 + out]
    const s = up ? 1 : -1
    face(
      k,
      [
        [-a, y, s * b],
        [a, y, s * b],
        [a, y, -s * b],
        [-a, y, -s * b],
      ],
      paint,
      [
        [0, 0],
        [2 * a, 0],
        [2 * a, 2 * b],
        [0, 2 * b],
      ]
    )
  }
  k.at(u, 0, -v, 0, () => {
    course(low, top - 0.32, 0, wall)
    course(top - 0.32, top - 0.1, 0.045, band)
    level(top - 0.32, 0.045, shaded(band, 0.45), false)
    course(top - 0.1, top, 0.085, band)
    level(top - 0.1, 0.085, shaded(band, 0.45), false)
    level(top, 0.085, flat('#a29b8f'), true)
    for (let i = 0; i < pots; i++) {
      const row = i % rows,
        z = (Math.floor(i / rows) - (each - 1) / 2) * ((long - 0.24) / Math.max(1, each - 1))
      const n = seed + i * 7
      if (n % 9 === 4) continue
      const high = 0.32 + (n % 4) * 0.05
      const clay = seed % 4 === 0 ? '#c3a67e' : n % 5 ? '#a5553c' : '#b9926b'
      k.cyl(rows > 1 ? (row - 0.5) * 0.46 : 0, top + high / 2, z, 0.095, 0.115, high, clay, 6)
    }
  })
}
