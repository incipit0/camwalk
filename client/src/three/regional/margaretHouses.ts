import type { Feature, Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import type { Elevation } from '../blocks/types'
import { length, yawOf } from '../streetPlan'
import { garageDoor, glazed, houseDoor, pitched, sheet, stack, threshold, walls, type P3 } from './placeParts'

// Interwar homes at the end of St Margaret's Road, Girton. Plans are metres
// to the right of a corner or the middle of a front, then metres behind it.
export type Spot = { x: number; z: number; yaw: number }
export const tile = 'slate:#a27a65',
  redBrick = 'brick:#b98a73',
  white = '#efede6'

/** The middle of one mapped wall, facing outdoors. */
export function facing({ points }: Feature, edge: number): Spot {
  const a = points[edge],
    b = points[(edge + 1) % points.length]
  return { x: (a[0] + b[0]) / 2, z: (a[1] + b[1]) / 2, yaw: yawOf(a, b) }
}
export const inFrame = (k: Kit, { x, z, yaw }: Spot, paint: () => void) => k.at(x, 0, z, yaw, paint)

type Wall = {
  /** Index of the edge in the plan, before any reflection. */
  j: number
  face: Elevation
  base: number
  /** Local x at a distance along the edge. */
  at: (q: number) => number
}
/**
 * Walls round a plan. A turn of -1 reflects it for the left half of a pair.
 * Return true from the painter to leave out the plain wall of that edge.
 */
export function body(
  k: Kit,
  site: Feature,
  { x, z, yaw }: Spot,
  plan: Vec2[],
  top: number,
  finish: string,
  paint?: (wall: Wall) => boolean | void,
  turn = 1
) {
  const c = Math.cos(yaw),
    s = Math.sin(yaw),
    n = plan.length
  const ring = plan.map(([t, d]): Vec2 => [x + turn * t * c - d * s, z - turn * t * s - d * c])
  if (turn < 0) ring.reverse()
  walls(
    k,
    site,
    top,
    (face, low, i) => {
      // The two halves of a pair share one level, so reach a little deeper.
      const base = low - 0.16,
        { w } = face
      const j = turn < 0 ? (2 * n - 2 - i) % n : i
      if (paint?.({ j, face, base, at: (q) => turn * (q - w / 2) })) return
      k.box(0, (top + base) / 2, -0.1, w, top - base, 0.2, finish)
    },
    ring
  )
}
export const box4 = (t: number, u: number, d: number, e: number): Vec2[] => [
  [t, d],
  [u, d],
  [u, e],
  [t, e],
]

/** Casement with optional small panes, in rows across every light. */
export function casement(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  lights = 2,
  rows = 0,
  frame = white
) {
  glazed(k, x, y, w, h, { lights, frame, sill: 'stone:#d9d3c6' })
  if (!rows) return
  for (let i = 0; i < lights; i++)
    k.box(x + ((i + 0.5) / lights - 0.5) * w, y + h / 2, 0.03, 0.025, h, 0.02, frame)
  for (let i = 1; i < rows; i++) k.box(x, y + (h * i) / rows, 0.03, w, 0.025, 0.02, frame)
}

/** Flat roof with a painted fascia, over a plan rectangle. */
export function flatRoof(k: Kit, t: number, u: number, d: number, e: number, y: number, fascia = white) {
  const x = (t + u) / 2,
    z = -(d + e) / 2,
    w = Math.abs(u - t),
    l = Math.abs(e - d)
  k.box(x, y, z, w + 0.24, 0.2, l + 0.24, fascia)
  k.box(x, y + 0.11, z, w + 0.18, 0.06, l + 0.18, 'matte:#77756f')
}

/**
 * Lean-to roof with its lower edge from a to b, left to right as seen from
 * outdoors. Cheeks and verge boards close both ends, except where the roof
 * continues over a neighbour.
 */
export function leanTo(
  k: Kit,
  a: Vec2,
  b: Vec2,
  depth: number,
  low: number,
  high: number,
  roof: string,
  cheek: string,
  joined?: -1 | 1
) {
  const p: Vec2 = [a[0], -a[1]],
    q: Vec2 = [b[0], -b[1]],
    w = length(p, q) / 2,
    drop = ((high - low) / depth) * 0.2
  k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, yawOf(p, q), () => {
    const [l, r] = [-1, 1].map((s) => s * (w + (s === joined ? 0 : 0.12)))
    sheet(
      k,
      [
        [l, low - drop, 0.2],
        [r, low - drop, 0.2],
        [r, high, -depth],
        [l, high, -depth],
      ],
      roof
    )
    // Close the roof as seen from below.
    sheet(
      k,
      [
        [l, high - 0.06, -depth],
        [r, high - 0.06, -depth],
        [r, low - drop - 0.06, 0.2],
        [l, low - drop - 0.06, 0.2],
      ],
      white
    )
    k.box((l + r) / 2, low - drop - 0.03, 0.22, r - l, 0.13, 0.04, white)
    for (const s of [-1, 1]) {
      if (s === joined) continue
      const side: P3[] = [
        [s * w, low - 0.05, 0],
        [s * w, low - 0.05, -depth],
        [s * w, high - 0.05, -depth],
      ]
      sheet(k, s > 0 ? side : [side[1], side[0], side[2]], cheek)
      const pitch = Math.atan2(high - low + drop, depth + 0.2)
      k.box(
        s * (w + 0.13),
        (low - drop + high) / 2 - 0.05,
        (0.2 - depth) / 2,
        0.03,
        0.14,
        Math.hypot(depth + 0.2, high - low + drop),
        white,
        pitch
      )
    }
  })
}

// An equilateral arch springs from the brick dado. Its head stands clear of
// the door by a little over half a metre.
const archHalf = 0.6,
  spring = 1.5,
  crown = spring + archHalf * Math.sqrt(3)
function pointedArch(k: Kit, x: number, wall: string) {
  const steps = 6,
    r = 2 * archHalf,
    R = r + 0.23
  for (const s of [-1, 1]) {
    const inner = (i: number): P3 => {
      const a = ((Math.PI / 3) * i) / steps
      return [x + s * (r * Math.cos(a) - archHalf), spring + r * Math.sin(a), 0]
    }
    const outer = (i: number): P3 => {
      const a = (Math.acos(archHalf / R) * i) / steps
      return [x + s * (R * Math.cos(a) - archHalf), spring + R * Math.sin(a), 0.03]
    }
    const face = (p: P3, q: P3, t: P3, finish: string) =>
      s > 0 ? k.tri(p, q, t, finish) : k.tri(p, t, q, finish)
    for (let i = 0; i < steps; i++) {
      const a = inner(i),
        b = inner(i + 1)
      face([x + s * archHalf, crown + 0.02, 0], b, a, wall)
      const c: P3 = [a[0], a[1], 0.03],
        d: P3 = [b[0], b[1], 0.03]
      face(c, outer(i), outer(i + 1), redBrick)
      face(c, outer(i + 1), d, redBrick)
      // Soffit of the arch, back to the inner face of the wall.
      const e: P3 = [a[0], a[1], -0.22],
        f: P3 = [b[0], b[1], -0.22]
      sheet(k, s > 0 ? [c, d, f, e] : [e, f, d, c], redBrick)
    }
  }
}

export type Half = {
  /** Whole width from the party wall, and the depth of the two-storey wing. */
  width: number
  wing: number
  wall: string
  door: string
  /** A tiled canopy across the bay and the door, or a pointed brick porch. */
  porch: 'canopy' | 'arch'
  quoins?: boolean
  garage?: string
  flank?: string
  /** What lies behind the wing: a two-storey flat, a flat annexe or a lean-to. */
  back: 'tall' | 'flat' | 'lean'
  /** Later single storey behind the main range, flat unless it has a high side. */
  rear?: { from: number; to: number; depth: number; low: number; high?: number }
}
const main = 6.7,
  eaves = 5.6,
  ridge = 8.5,
  set = 0.5,
  deep = 8.7

/**
 * Half of a pair. The left half also carries the shared roof and stack. The
 * origin is the front corner on the party line, and both halves use one level.
 */
export function half(k: Kit, site: Feature, other: Feature, spot: Spot, turn: 1 | -1, style: Half) {
  const lift = k.scope === 'building' ? 0 : (foundationLevel(other) - foundationLevel(site)) / 2
  const { width, wing, wall, door, porch, quoins, garage, back } = style,
    flank = style.flank ?? wall
  const step = (face: Elevation, x: number) => threshold(k, site, face, x) - lift
  const put = (plan: Vec2[], top: number, paint?: (w: Wall) => boolean | void, finish = wall) =>
    body(k, site, spot, plan, top, finish, paint, turn)

  k.at(0, lift, 0, 0, () => {
    // Two-storey bay under the main eaves, continuous across the pair.
    put(box4(0, 3.3, 0, set), 5.35, ({ j, face, base, at }) => {
      if (j > 1) return true
      if (j === 1) return
      const x = at(1.72)
      casement(k, x, 0.62, 2.5, 1.6, 3, 3)
      casement(k, x, 3.55, 2.5, 1.3, 3, 3)
      k.box(0, (0.5 + base) / 2, 0.012, face.w + 0.03, 0.5 - base, 0.04, redBrick)
      k.box(x, 2.95, 0.012, 0.17, 0.17, 0.03, '#6f5a4b', 0, 0, Math.PI / 4)
      k.box(at(0.02), 2.65, 0.05, 0.07, 5.3, 0.07, white)
    })
    put(box4(0, main, set, deep), eaves - 0.05, ({ j, face, base, at }) => {
      const x = at(4.9),
        top = eaves - 0.05
      if (j === 3) return true
      if (j === 0) {
        casement(k, x, 3.72, 0.8, 1.1, 2, 3)
        if (quoins)
          for (let i = 0; i < 13; i++)
            k.box(
              at(main - (i % 2 ? 0.11 : 0.16)),
              1.9 + i * 0.27,
              0.01,
              i % 2 ? 0.22 : 0.33,
              0.22,
              0.03,
              redBrick
            )
        if (porch === 'canopy') {
          houseDoor(k, x, step(face, x), door)
          casement(k, at(5.95), 1.25, 0.6, 0.9, 1, 3)
          return
        }
        for (const [a, b, low] of [
          [0, 4.9 - archHalf, base],
          [4.9 + archHalf, main, base],
          [4.9 - archHalf, 4.9 + archHalf, crown],
        ])
          k.box(at((a + b) / 2), (low + top) / 2, -0.1, b - a, top - low, 0.2, wall)
        for (const [a, b] of [
          [3.3, 4.9 - archHalf],
          [4.9 + archHalf, main],
        ])
          k.box(at((a + b) / 2), (base + 1.72) / 2, 0.005, b - a, 1.72 - base, 0.05, redBrick)
        pointedArch(k, x, wall)
        const floor = step(face, x)
        k.at(x, floor, -1.02, 0, () => houseDoor(k, 0, 0, door))
        k.box(x, floor - 0.08, -0.5, 1.2, 0.14, 1.16, 'brick:#a0735c')
        k.box(x, 1.35, -1.12, 1.4, 2.9, 0.12, wall)
        for (const s of [-1, 1]) k.box(x + s * 0.7, 1.2, -0.64, 0.2, 3, 0.86, wall)
        k.box(x, crown + 0.06, -0.64, 1.5, 0.12, 0.86, wall)
        return true
      }
      if (j === 1) {
        if (back !== 'tall') casement(k, at(6.3), 3.7, 0.9, 1.1, 2)
        // Stop just inside the corners, where another finish would share a face.
        k.box(0, (top + base) / 2, -0.1, face.w - 0.03, top - base, 0.2, back === 'tall' ? wall : flank)
        return true
      }
      casement(k, at(1.6), 3.5, 1.7, 1.2, 3)
      casement(k, at(4.7), 3.5, 1.7, 1.2, 3)
      casement(k, at(4.6), 0.15, 2, 2.05, 3)
      if (!style.rear) casement(k, at(1.7), 1, 1.5, 1.15, 2)
      return
    })
    // The lower wing stands back from the front under its own small hip.
    put(box4(main, width, 1.05, wing), 5.42, ({ j, face, base, at }) => {
      if (j === 3) return true
      if (j === 0) {
        const x = at((width - main) / 2)
        casement(k, x, 3.6, 1.15, 1.1, 2, 3)
        if (garage) garageDoor(k, x, step(face, x), 2.15, garage)
        else casement(k, x, 1.05, 1.15, 1.05, 2, 2)
      }
      if (j === 1) {
        k.box(at(0.35), 2.7, 0.06, 0.08, 5.2, 0.08, white)
        if (back === 'tall') casement(k, at(5), 3.7, 0.9, 1, 2)
        else casement(k, at(2.4), 1.3, 0.7, 0.9, 1)
        k.box(0, (5.42 + base) / 2, -0.1, face.w - 0.03, 5.42 - base, 0.2, flank)
        return true
      }
      if (j === 2 && back === 'tall') casement(k, at(1.5), 3.6, 1.2, 1.1, 2)
    })
    const lean = width - 0.15
    if (back !== 'tall')
      put(
        box4(main, lean, wing, 8.5),
        back === 'lean' ? 2.5 : 2.95,
        ({ j, face, at }) => {
          if (j === 0 || j === 3) return true
          if (j === 1) {
            houseDoor(k, at(1), step(face, at(1)), '#d9d6cc')
            casement(k, at(2.6), 1.15, 0.9, 0.95, 2)
          }
        },
        flank
      )
    const { rear } = style
    if (rear)
      put(box4(rear.from, rear.to, deep, rear.depth), rear.low, ({ j, face }) => {
        if (j === 0) return true
        if (j === 2) casement(k, 0, 0.1, Math.min(3, face.w - 1), 2.1, 4)
      })

    inFrame(k, spot, () => {
      const over = 5
      k.at((turn * (over + width)) / 2, 0, -2.95, 0, () =>
        pitched(k, {
          w: (width - over) / 2,
          d: 1.9,
          eaves: 5.45,
          ridge: 6.65,
          finish: tile,
          wall,
          hips: turn > 0 ? [0, 1.7] : [1.7, 0],
          over: 0.34,
          trim: white,
        })
      )
      if (back === 'tall') flatRoof(k, turn * main, turn * width, 4.75, wing, 5.5)
      if (back === 'flat') flatRoof(k, turn * main, turn * lean, wing, 8.5, 3)
      if (back === 'lean') {
        const a: Vec2 = [turn * lean, wing],
          b: Vec2 = [turn * lean, 8.5]
        leanTo(k, turn > 0 ? a : b, turn > 0 ? b : a, lean - main, 2.55, 3.9, tile, flank)
      }
      if (rear) {
        const { from, to, depth, low, high } = rear
        if (high) {
          const a: Vec2 = [turn * to, depth],
            b: Vec2 = [turn * from, depth]
          leanTo(k, turn > 0 ? a : b, turn > 0 ? b : a, depth - deep, low + 0.05, high, tile, wall)
        } else flatRoof(k, turn * from, turn * to, deep, depth, low + 0.05)
      }
      if (porch === 'canopy') {
        const a: Vec2 = [0, -0.6],
          b: Vec2 = [turn * 6.05, -0.6]
        leanTo(k, turn > 0 ? a : b, turn > 0 ? b : a, 1.1, 2.42, 3.05, tile, wall, turn > 0 ? -1 : 1)
        for (const t of [3.65, 5.9]) k.box(turn * t, 1.1, 0.48, 0.11, 2.7, 0.11, white)
      }
      if (turn > 0) return
      k.at(0, 0, -(set + deep) / 2, 0, () => {
        const d = (deep - set) / 2
        pitched(k, { w: main, d, eaves, ridge, finish: tile, wall, hips: [3.6, 3.6], over: 0.42, trim: white })
        k.at(0, 0, 0.15, Math.PI / 2, () => stack(k, 0, 0, 7.6, 9.75, redBrick, 4))
      })
    })
  })
}

type Opening = [x: number, y: number, w: number, h: number, lights: number, rows?: number]
export const windows = (k: Kit, list: Opening[] = []) => list.forEach((o) => casement(k, ...o))

export type BayHouse = {
  /** Left and right ends of the main range, and its depth. */
  main: [number, number, number]
  bay: number
  /** How far the bay stands forward. */
  out: number
  hips: Vec2
  wall: string
  lower?: string
  panel: string
  door: [x: number, paint: string]
  front: Opening[]
  back: Opening[]
  left?: Opening[]
  right?: Opening[]
  stack: [x: number, d: number, top: number]
  garage?: { to: number; from: number; front: number; paint: string }
}
/** Detached house of the 1930s with a square two-storey bay and a hipped roof. */
export function bayHouse(k: Kit, site: Feature, edge: number, h: BayHouse) {
  const spot = facing(site, edge),
    [l, r, depth] = h.main,
    mid = (l + r) / 2
  const plinth = (face: Elevation, base: number, top: number) =>
    k.box(0, (base + top) / 2, 0.012, face.w + 0.03, top - base, 0.05, h.lower ?? redBrick)
  const level = h.lower ? 2.75 : 0.5
  body(k, site, spot, box4(l, r, 0, depth), eaves - 0.03, h.wall, ({ j, face, base }) => {
    plinth(face, base, level)
    k.at(0, 0, h.lower ? 0.036 : 0, 0, () => {
      if (j === 0) {
        windows(k, h.front)
        const [x, paint] = h.door,
          y = threshold(k, site, face, x)
        houseDoor(k, x, y, paint)
        // Flat hood on two brackets.
        k.box(x, y + 2.4, 0.36, 1.7, 0.1, 0.72, white)
        for (const s of [-1, 1]) k.box(x + s * 0.7, y + 2.2, 0.2, 0.08, 0.34, 0.4, white)
        k.box(l - mid + 0.3, 2.7, 0.06, 0.08, 5.2, 0.08, white)
      } else windows(k, [h.right, h.back, h.left][j - 1])
    })
  })
  body(k, site, spot, box4(h.bay - 1.5, h.bay + 1.5, -h.out, 0), 5.5, h.wall, ({ j, face, base }) => {
    if (j === 2) return true
    plinth(face, base, j ? level : 0.5)
    if (j) return
    casement(k, 0, 0.62, 2.55, 1.55, 4, 3)
    casement(k, 0, 3.5, 2.55, 1.3, 4, 3)
    k.box(0, 2.84, 0.02, 2.9, 1.02, 0.05, h.panel)
  })
  const g = h.garage
  if (g)
    body(k, site, spot, box4(g.to, g.from, g.front, depth), 2.45, h.lower ?? redBrick, ({ j, face }) => {
      if (j === 1) return true
      if (!j) garageDoor(k, 0, threshold(k, site, face, 0), Math.min(2.6, face.w - 0.9), g.paint)
      if (j === 2) casement(k, 0, 1.05, 1.2, 1, 2)
    })
  inFrame(k, spot, () => {
    k.at(mid, 0, -depth / 2, 0, () =>
      pitched(k, {
        w: (r - l) / 2,
        d: depth / 2,
        eaves,
        ridge: 7.9,
        finish: tile,
        wall: h.wall,
        hips: h.hips,
        over: 0.38,
        trim: white,
      })
    )
    // The bay has its own hip, which dies into the main slope.
    const back = 2.6
    k.at(h.bay, 0, (h.out - back) / 2, Math.PI / 2, () =>
      pitched(k, {
        w: (h.out + back) / 2,
        d: 1.5,
        eaves: 5.52,
        ridge: 6.65,
        finish: tile,
        wall: h.wall,
        hips: [1.4, 0],
        over: 0.3,
        trim: white,
      })
    )
    const [x, d, top] = h.stack
    k.at(x, 0, -d, Math.PI / 2, () => stack(k, 0, 0, 5.8, top, redBrick, 2))
    if (g) flatRoof(k, g.to, g.from, g.front, depth, 2.5)
  })
}
