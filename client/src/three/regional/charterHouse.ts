import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'
import { lid } from './forumFrame'
import { sheet, type P3 } from './placeParts'
import { panel } from './westCambridgeLabs'

// Charter House, 62 to 74 Hills Road, in two wings. Each bay is a shallow prow:
// a wide window between two canted ones, with a precast rib in the groove
// before the next bay. The positions of the bays were counted in photographs.
// https://www.geograph.org.uk/photo/6493127 (31 May 2020) and 5030108 (2016),
// 974281 (Norwich Street, 2008), 6020915 (2018), 7646239 (3 March 2023)
export const brick = 'stock:#dcc79c'
const precast = 'matte:#d8d0bf',
  rib = 'matte:#e0d9ca',
  course = 'matte:#8b969a',
  fascia = 'matte:#62727c',
  post = 'matte:#5f7485',
  frame = 'metal:#dfe0dc',
  glass = 'glass:#5f7078',
  dark = 'glass:#3c484d',
  blind = 'glass:#c5cfd0',
  felt = 'matte:#6f716f'
/** Underside of the first floor, storey height and roof. */
export const first = 4.1,
  storey = 3.3,
  roof = 14
const out = 0.6,
  run = 1.1

/** One facet between two points of the front, with its windows on three floors. */
function facet(k: Kit, [u, v]: Vec2, [U, V]: Vec2, lights: number[], seed: number) {
  const w = Math.hypot(U - u, V - v)
  k.at((u + U) / 2, 0, (v + V) / 2, Math.atan2(v - V, U - u), () => {
    // Painted courses cover the edge of each floor. Their ends overlap at the ribs.
    for (let i = 0; i < 4; i++)
      k.box(0, first - 0.3 + i * storey, -0.03, w + 0.03, 0.62, 0.18, i ? course : fascia)
    for (const s of [-1, 1])
      k.box((s * (w - 0.13)) / 2, (first + roof) / 2 - 0.3, -0.06, 0.13, 9.3, 0.12, precast)
    for (let i = 0; i < 3; i++) {
      const y = first + i * storey,
        sill = y + 0.78,
        h = storey - 1.38,
        inner = w - 0.26
      k.box(0, y + 0.39, -0.06, inner, 0.78, 0.12, precast)
      k.box(0, sill + 0.02, -0.02, inner, 0.05, 0.12, rib)
      panel(k, 0, sill + h / 2, -0.09, inner, h, glass)
      // Blinds stand at a few heights behind the glass.
      const drop = [0, 0, 0.3, 0, 0.55, 0, 1][(seed * 5 + i * 3) % 7]
      if (drop) panel(k, 0, sill + h * (1 - drop / 2), -0.082, inner - 0.1, h * drop, blind)
      for (const s of [-1, 1]) k.box(0, sill + h / 2 + (s * (h - 0.06)) / 2, -0.05, inner, 0.06, 0.07, frame)
      let x = -inner / 2
      const whole = lights.reduce((sum, n) => sum + n, 0)
      for (const n of [0, ...lights]) {
        x += (n / whole) * inner
        k.box(
          Math.max(-inner / 2 + 0.03, Math.min(inner / 2 - 0.03, x)),
          sill + h / 2,
          -0.05,
          0.06,
          h,
          0.07,
          frame
        )
      }
    }
  })
}

type Run = {
  from: number
  to: number
  bays: number
  /** Leave out the first canted light where a tower covers it. */
  square?: boolean
  /** Ribs at the first and last groove, unless the next wall draws them. */
  ends?: [boolean, boolean]
}
/** Upper floors between two distances along the current wall. */
export function prows(k: Kit, w: number, { from, to, bays, square, ends = [true, true] }: Run) {
  const bay = (to - from) / bays
  for (let i = 0; i < bays; i++) {
    const a = from + i * bay - w / 2,
      b = a + bay,
      near: Vec2 = square ? [a, out] : [a + run, out],
      far: Vec2 = [b - run, out],
      seed = i + Math.round(from + w)
    if (!square) facet(k, [a + 0.08, 0], near, [1], seed)
    facet(k, near, far, [0.32, 1, 1, 0.32], seed + 2)
    facet(k, far, [b - 0.08, 0], [1], seed + 4)
    const ring: Vec2[] = [[a, 0], near, far, [b, 0]]
    const at = (y: number, points: Vec2[]) => points.map(([x, z]): P3 => [x, y, z])
    sheet(k, at(roof - 0.05, ring), felt)
    sheet(k, at(first - 0.6, [...ring].reverse()), 'matte:#d6d5cf')
  }
  for (let i = 0; i <= bays; i++) {
    if ((!i && !ends[0]) || (i === bays && !ends[1])) continue
    const x = from + i * bay - w / 2
    k.box(x, (first + roof) / 2 + 0.06, -0.02, 0.26, roof - first + 1.32, 0.3, rib)
  }
  // Concrete rail between the ribs, and a steel one above it
  const mid = (from + to - w) / 2
  k.box(mid, roof + 0.5, -0.12, to - from, 0.24, 0.16, rib)
  k.box(mid, roof + 0.98, -0.06, to - from, 0.05, 0.05, frame)
  for (let i = 0; i <= bays; i++) k.box(from + i * bay - w / 2, roof + 0.84, -0.06, 0.05, 0.3, 0.05, frame)
}

type Shop = {
  from: number
  to: number
  bays: number
  /** How far the glass stands behind the columns, and the level of the floor. */
  depth: number
  floor: number
  /** Trim of both ends of the glass where it meets the next front. */
  trim?: Vec2
  bank?: boolean
}
/** Recessed ground floor behind one column to each bay. */
export function undercroft(k: Kit, w: number, { from, to, bays, depth, floor, trim = [0, 0], bank }: Shop) {
  const bay = (to - from) / bays,
    top = first - 0.6,
    mid = (from + to - w) / 2
  const flat = (y: number, a: number, b: number): P3[] => [
    [from - w / 2, y, a],
    [from - w / 2, y, b],
    [to - w / 2, y, b],
    [to - w / 2, y, a],
  ]
  sheet(k, flat(top, -depth, 0).reverse(), 'matte:#d6d5cf')
  sheet(k, flat(floor, -depth, 0), 'stone:#b5b0a5')
  for (let i = 0; i <= bays; i++)
    k.box(from + i * bay - w / 2, top / 2, -0.22, 0.38, top + 0.3, 0.38, bank || i % bays ? post : rib)
  const l = from - w / 2 + trim[0],
    r = to - w / 2 - trim[1],
    x = (l + r) / 2,
    long = r - l
  k.at(0, 0, -depth, 0, () => {
    const white = bank ? '#e4e3dc' : 'matte:#4a565d'
    panel(k, x, (floor + top) / 2, 0, long, top - floor, bank ? glass : dark)
    k.box(x, floor + 0.17, 0.03, long, 0.34, 0.06, white)
    // A red strip runs behind the glass, just above the sill.
    k.box(x, floor + 0.5, 0.008, long - 0.1, bank ? 0.2 : 0.34, 0.012, 'matte:#a8322e')
    k.box(x, floor + 2.25, 0.05, long, 0.42, 0.1, bank ? white : fascia)
    k.box(x, top - 0.05, 0.03, long, 0.1, 0.06, white)
    const n = Math.round(long / 1.45)
    for (let i = 0; i <= n; i++)
      k.box(
        l + (i / n) * long,
        (floor + top) / 2,
        0.03,
        bank && i % 4 === 0 ? 0.3 : 0.07,
        top - floor,
        0.06,
        white
      )
  })
  // The side of the floor slab, below the feet of the columns
  k.box(mid, floor / 2 - 0.1, -0.05, to - from, floor + 0.18, 0.1, 'stone:#a7a297')
}

/** Plain rear or side wall of buff brick, with a window to each bay on every upper floor. */
export function plainSide(k: Kit, w: number, base: number, from: number, to: number, bays: number) {
  const mid = (from + to - w) / 2,
    long = to - from,
    bay = long / bays
  k.box(mid, (roof + 0.3 + base) / 2, -0.12, long, roof + 0.3 - base, 0.24, brick)
  for (let i = 1; i < 5; i++) k.box(mid, first - 0.3 + (i - 1) * storey, 0.02, long, 0.4, 0.06, course)
  for (let i = 0; i < bays; i++)
    for (let j = 0; j < 3; j++) {
      const x = from - w / 2 + (i + 0.5) * bay,
        y = first + j * storey + 1.75
      k.box(x, y, 0.01, 2.7, 1.9, 0.05, frame)
      panel(k, x, y, 0.046, 2.56, 1.76, glass)
      for (const u of [-0.45, 0.45]) k.box(x + u, y, 0.04, 0.06, 1.8, 0.05, frame)
    }
}

/** Vertical strip of narrow lights and white panels in a brick tower. */
export function slit(k: Kit, x: number, z: number, from: number, to: number) {
  k.box(x, (from + to) / 2, z, 0.34, to - from, 0.03, '#d9d9d2')
  for (let y = from + 0.15, i = 0; y + 0.9 < to; y += 1.1, i++)
    panel(k, x, y + 0.45, z + 0.018, 0.26, i % 3 === 2 ? 0.5 : 0.92, dark)
}

/** Flat roof behind the ribs. */
export function flatRoof(k: Kit, site: Feature, y = roof) {
  lid(k, site.points, y, felt)
}

/** Box on the roof, turned with a wall. */
export function plant(
  k: Kit,
  [x, z]: Vec2,
  a: Vec2,
  b: Vec2,
  w: number,
  d: number,
  top: number,
  finish = brick
) {
  k.at(x, 0, z, yawOf(a, b), () => {
    k.box(0, (roof + top) / 2, 0, w, top - roof, d, finish)
    k.box(0, top + 0.03, 0, w + 0.12, 0.08, d + 0.12, course)
  })
}
