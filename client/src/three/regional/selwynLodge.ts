import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import { terrain, type Kit } from '../kit'
import { boards, lantern } from './selwynChapel'
import {
  both,
  cames,
  cusped,
  dark,
  darkBrick,
  fill,
  hood,
  iron,
  lead,
  lichen,
  leaf,
  light,
  lodgeBrick,
  lodgeTile,
  niche,
  pane,
  panel,
  pierced,
  pitch,
  prism,
  quad,
  railing,
  rake,
  shade,
  sheet,
  shrub,
  stone,
  toothing,
  weathered,
  weathering,
  type Light,
  type Point,
} from './selwynStone'

// The Master’s Lodge and the present G staircase were built as one house.
// Both models use this frame, with u east of the court front and v south
// of the wing beside the Chapel, so their walls and roofs meet exactly.
const turn = Math.atan(0.0745)
const origin: Vec2 = [-746, 348.1]
export function lodgePoint(u: number, v: number): Vec2 {
  const c = Math.cos(turn),
    s = Math.sin(turn)
  return [origin[0] + u * c - v * s, origin[1] + u * s + v * c]
}

// The recessed court wall is midway between the survey and the photograph.
export const lodgeWall = 1.3
export const party = 17.07
const north = { east: 13.84, south: 7.25, eaves: 8.2, ridge: 12.1 }
const middle = { east: 9.9, eaves: 7.7, ridge: 11.8, axis: 5.6 }
export const staircase = { west: -2.94, east: 8.3, south: 24.04, eaves: 10.6, ridge: 14.2 }
// The two foundations differ by about 20 cm. Heights in each model are
// above its own. This brings the taller roof into the Lodge’s datum.
export const step = 0.2

const garden = 'brick:#dcb29e'
const pale = 'matte:#c3cdd2'
const casement = 'matte:#d9dcd8'
const glass = 'glass:#3d484f'
const tileHung = 'slate:#c79a84'

type Foot = (a: Vec2, b: Vec2) => number

/** Paint a wall between two points of the plan, left to right from outside. */
function wall(k: Kit, foot: Foot, a: Vec2, b: Vec2, paint: (w: number, base: number) => void) {
  const base = foot(lodgePoint(...a), lodgePoint(...b))
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () =>
    paint(Math.hypot(b[0] - a[0], b[1] - a[1]), base)
  )
}

type Window = {
  x: number
  w: number
  sill: number
  head: number
  lights: number
  transom?: number
  label?: boolean
}
const hole = (o: Window, depth = 0.2): Light => light(o.x, o.w, o.sill, o.head, 0, depth)

// Vitrified headers appear as broken dark lines on alternate courses.
// They follow the courses of the shared English-bond scan.
export function flecks(
  k: Kit,
  l: number,
  r: number,
  low: number,
  top: (x: number) => number,
  holes: Light[],
  seed: number,
  density = 1
) {
  const course = 0.1536
  let n = seed
  const next = () => (n = (n * 16807) % 2147483647) / 2147483647
  for (let row = Math.ceil((low - 0.116) / course); ; row++) {
    const y = row * course + 0.116
    if (y > top((l + r) / 2) && y > top(l) && y > top(r)) break
    let x = l + next() * 0.4
    while (x < r - 0.1) {
      const run = 0.12 * (1 + Math.floor(next() * 5 * density)),
        end = Math.min(x + run, r)
      const covered = holes.some(
        (o) =>
          end > o.x - o.w / 2 - 0.26 &&
          x < o.x + o.w / 2 + 0.26 &&
          y > o.sill - 0.2 &&
          y < o.spring + o.rise + 0.25
      )
      if (!covered && y + 0.04 < Math.min(top(x), top(end)) - 0.12)
        panel(k, x, end, y - 0.031, y + 0.031, 0.007, darkBrick)
      x = end + 0.13 * (1 + Math.floor((next() * 4) / density))
    }
  }
}

// Stone mullions and transoms with a slim casement in each light.
export function mullioned(k: Kit, o: Window, z = 0, frames = casement) {
  const { x, w, sill, head, lights } = o,
    back = z - 0.2,
    h = head - sill
  panel(k, x - w / 2, x + w / 2, sill, head, back + 0.05, glass)
  const pitchOf = w / lights
  const tiers = o.transom ? [sill, o.transom, head] : [sill, head]
  for (let i = 0; i < lights; i++) {
    const u = x + (i - (lights - 1) / 2) * pitchOf,
      half = pitchOf / 2 - (lights > 1 ? 0.055 : 0.01)
    for (let j = 1; j < tiers.length; j++) {
      const low = tiers[j - 1] + (j > 1 ? 0.05 : 0),
        high = tiers[j] - (j < tiers.length - 1 ? 0.05 : 0),
        d = back + 0.066
      for (const s of both) {
        panel(k, u + s * (half - 0.02) - 0.02, u + s * (half - 0.02) + 0.02, low, high, d, frames)
        const y = (s > 0 ? high : low) - s * 0.02
        panel(k, u - half, u + half, y - 0.02, y + 0.02, d + 0.001, frames)
      }
      if (high - low > 1.05)
        panel(k, u - half, u + half, (low + high) / 2 - 0.011, (low + high) / 2 + 0.011, d, frames)
    }
    if (i) {
      k.box(u - pitchOf / 2, sill + h / 2, back + 0.09, 0.11, h, 0.14, stone)
      k.box(u - pitchOf / 2, sill + h / 2, back + 0.17, 0.055, h, 0.05, stone)
    }
  }
  if (o.transom) k.box(x, o.transom, back + 0.1, w, 0.1, 0.15, stone)
  // Dressed surround, long and short jambs and a sloping sill.
  for (const s of both) {
    k.box(x + s * (w / 2 + 0.06), sill + h / 2, z, 0.12, h + 0.02, 0.05, stone)
    toothing(k, x + s * (w / 2 + 0.1), s, sill - 0.1, head + 0.16, z)
  }
  k.box(x, head + 0.09, z, w + 0.24, 0.18, 0.05, stone)
  k.box(x, sill - 0.09, z + 0.005, w + 0.24, 0.18, 0.06, stone)
  weathering(k, x, w, sill - 0.05, sill + 0.03, z + 0.05, back + 0.05, weathered)
  if (o.label) {
    k.box(x, head + 0.24, z + 0.06, w + 0.5, 0.07, 0.14, weathered)
    k.box(x, head + 0.19, z + 0.03, w + 0.44, 0.05, 0.08, shade)
    for (const s of both) k.box(x + s * (w / 2 + 0.21), head + 0.16, z + 0.05, 0.08, 0.2, 0.12, weathered)
  }
}

function string(k: Kit, l: number, r: number, y: number, z = 0) {
  k.box((l + r) / 2, y, z + 0.04, r - l, 0.06, 0.12, shade)
  weathering(k, (l + r) / 2, r - l, y + 0.03, y + 0.11, z + 0.1, z, lichen)
}

// Small brick dentils under a black gutter.
function eaves(k: Kit, l: number, r: number, y: number, dentils = true) {
  k.box((l + r) / 2, y - 0.08, 0.05, r - l, 0.09, 0.12, lodgeBrick)
  if (dentils)
    for (let x = l + 0.12; x < r - 0.05; x += 0.24) k.box(x, y - 0.18, 0.04, 0.115, 0.11, 0.1, lodgeBrick)
  k.box((l + r) / 2, y + 0.02, 0.17, r - l, 0.1, 0.13, iron)
}

function drain(k: Kit, x: number, low: number, high: number, z = 0.09) {
  k.rod(x, low, z, x, high, z, 0.05, iron)
  for (let y = low + 0.5; y < high; y += 2.4) k.box(x, y, z - 0.01, 0.15, 0.09, 0.13, iron)
  k.box(x, high - 0.05, z + 0.02, 0.24, 0.24, 0.2, iron)
}

function plinth(k: Kit, l: number, r: number, base: number) {
  k.box((l + r) / 2, (base + 0.4) / 2, 0.02, r - l, 0.4 - base, 0.07, lodgeBrick)
  weathering(k, (l + r) / 2, r - l, 0.4, 0.5, 0.055, 0, lodgeBrick)
}

// Coped brick gable with stone kneelers, tucked stones and a ball finial.
// The middle may be off centre where a low range shares the elevation.
function gable(k: Kit, x: number, w: number, low: number, ridge: number, ball = true) {
  const slope = (ridge - low) / (w / 2),
    angle = Math.atan(slope)
  for (const s of both) {
    const foot = x + (s * w) / 2
    rake(k, foot + s * 0.12, low - 0.12 * slope + 0.24, x, ridge + 0.24, 0.16, -0.1, 0.52, weathered)
    rake(k, foot + s * 0.1, low - 0.1 * slope + 0.12, x, ridge + 0.12, 0.1, 0.02, 0.3, stone)
    // Kneeler with a moulded foot.
    k.box(foot + s * 0.04, low - 0.02, -0.02, 0.36, 0.36, 0.34, stone)
    k.box(foot + s * 0.03, low - 0.26, -0.02, 0.26, 0.14, 0.32, stone)
    k.box(foot + s * 0.16, low + 0.14, -0.08, 0.32, 0.1, 0.5, weathered, 0, 0, -s * 0.2)
    for (const f of [0.36, 0.66]) {
      const y = low + f * (ridge - low),
        u = foot - (s * f * w) / 2,
        h = 0.3,
        tip: Point = [u - s * 0.02, y, 0.012],
        inner: Point = [u - (s * h) / slope - s * 0.12, y + h, 0.012],
        foot2: Point = [u - (s * h) / slope - s * 0.12, y, 0.012],
        head: Point = [u - (s * h) / slope, y + h, 0.012]
      if (s > 0) quad(k, foot2, tip, head, inner, stone)
      else quad(k, tip, foot2, inner, head, stone)
    }
  }
  k.box(x, ridge + 0.26, -0.1, 0.36, 0.26, 0.54, weathered, 0, 0, 0)
  if (ball) {
    prism(k, 4, x, -0.1, ridge + 0.38, ridge + 0.56, 0.12, 0.08, weathered)
    k.cyl(x, ridge + 0.6, -0.1, 0.12, 0.12, 0.06, weathered, 10)
    k.cyl(x, ridge + 0.74, -0.1, 0.06, 0.1, 0.22, weathered, 10)
    k.ball(x, ridge + 0.97, -0.1, 0.15, 0.16, 0.15, weathered)
  }
  return angle
}

/** Pale timber dormer with pierced boards. The local origin is on the wall face at the eaves. */
function dormer(k: Kit, x: number, y: number, slope: number) {
  const wide = 0.68,
    sill = y + 0.12,
    head = y + 1.42,
    apex = y + 2.45,
    over = 0.13
  const back = (h: number) => -(h - y) / slope - 0.02
  // Tile-hung cheeks follow the slope of the main roof.
  for (const s of both) {
    const a: Point = [x + s * wide, sill - 0.2, 0],
      b: Point = [x + s * wide, head, 0],
      c: Point = [x + s * wide, head, back(head) - 0.1]
    const uv: [number, number][] = [
      [0, 0],
      [0, 1.4],
      [1.4, 1.4],
    ]
    if (s > 0) k.tri(a, c, b, tileHung, [uv[0], uv[2], uv[1]])
    else k.tri(a, b, c, tileHung, uv)
  }
  k.at(x, 0, 0, 0, () => {
    k.box(0, sill - 0.03, 0.05, 1.62, 0.1, 0.24, pale)
    k.box(0, sill - 0.12, 0.02, 1.5, 0.1, 0.12, pale)
    pierced(
      k,
      -wide,
      wide,
      sill,
      head,
      pale,
      both.map((s) => ({ ...light(s * 0.29, 0.42, sill + 0.1, head - 0.42, 0.27, 0.08, pale) })),
      0.04
    )
    for (const s of both) {
      fill(k, { x: s * 0.29, w: 0.42, sill: sill + 0.1, spring: head - 0.42, rise: 0.27 }, -0.03, glass)
      k.box(s * 0.29, sill + 0.55, -0.015, 0.4, 0.022, 0.02, pale)
      k.box(s * (wide - 0.05), (sill + head) / 2, 0.06, 0.1, head - sill, 0.08, pale)
    }
    // Pierced panels behind the bargeboards.
    k.tri([-wide - 0.05, head, 0.03], [wide + 0.05, head, 0.03], [0, apex - 0.1, 0.03], '#cabfae')
    k.box(0, head + 0.02, 0.07, 1.5, 0.1, 0.14, pale)
    for (let i = -5; i <= 5; i++) k.box(i * 0.12, head - 0.06, 0.08, 0.05, 0.07, 0.04, pale)
    k.box(0, head + 0.42, 0.05, 0.07, 0.78, 0.04, pale)
    for (const s of both) {
      k.box(s * 0.2, head + 0.28, 0.05, 0.05, 0.48, 0.04, pale, 0, 0, -s * 0.45)
      k.box(s * 0.38, head + 0.2, 0.05, 0.04, 0.28, 0.04, pale, 0, 0, -s * 0.8)
      rake(k, s * (wide + over), head - 0.14, 0, apex, 0.17, 0.13, 0.09, pale)
      rake(k, s * (wide + over + 0.03), head - 0.07, 0, apex + 0.1, 0.05, 0.12, 0.16, pale)
      const e = wide + over,
        low = head - 0.1
      const a: Point = [s * e, low, 0.17],
        b: Point = [s * e, low, back(low)],
        c: Point = [0, apex + 0.05, back(apex + 0.05)],
        d: Point = [0, apex + 0.05, 0.17]
      if (s > 0) pitch(k, a, b, c, d, lodgeTile)
      else pitch(k, b, a, d, c, lodgeTile)
    }
    k.rod(0, apex + 0.06, 0.16, 0, apex + 0.06, back(apex), 0.07, lodgeTile, 6)
  })
}

function pot(k: Kit, x: number, y: number, z: number, h = 0.34) {
  k.cyl(x, y + h / 2, z, 0.12, 0.15, h, '#a45c42', 10)
  k.cyl(x, y + h - 0.02, z, 0.15, 0.15, 0.07, '#b0664a', 10)
  k.cyl(x, y + h + 0.018, z, 0.1, 0.1, 0.012, dark, 10)
}

// Oversailing courses finish each stack below its pots.
function crown(k: Kit, x: number, z: number, y: number, w: number, d: number, tint = lodgeBrick) {
  for (const [low, high, more] of [
    [0, 0.12, 0.05],
    [0.12, 0.24, 0.1],
    [0.24, 0.42, 0.15],
  ])
    k.box(x, y + (low + high) / 2, z, w + 2 * more, high - low, d + 2 * more, tint)
  k.box(x, y + 0.45, z, w + 0.36, 0.07, d + 0.36, weathered)
}

/** A row of joined octagonal shafts on a square base. */
function cluster(k: Kit, x: number, z: number, low: number, neck: number, top: number, n: number, r: number) {
  const pitchOf = 1.86 * r,
    w = n * pitchOf + 0.1
  k.box(x, (low + neck) / 2, z, w + 0.1, neck - low, 2 * r + 0.2, lodgeBrick)
  weathering(k, x, w + 0.1, neck, neck + 0.18, z + r + 0.1, z + r - 0.06, lodgeBrick)
  k.at(x, 0, z, Math.PI, () => weathering(k, 0, w + 0.1, neck, neck + 0.18, r + 0.1, r - 0.06, lodgeBrick))
  k.box(x, (neck + top) / 2, z, w - 2 * r, top - neck, 1.2 * r, darkBrick)
  for (let i = 0; i < n; i++) {
    const u = x + (i - (n - 1) / 2) * pitchOf
    prism(k, 8, u, z, neck, top, r, r, i % 2 ? darkBrick : lodgeBrick)
    // Raised ribs catch the light between the shafts.
    for (const s of both)
      k.box(u + pitchOf / 2, (neck + top) / 2, z + s * r * 0.62, 0.1, top - neck, 0.09, darkBrick)
  }
  crown(k, x, z, top, w, 2 * r)
  return top + 0.48
}

// Battlemented parapet of a corridor or porch. Coordinates are in wall space.
function battlement(k: Kit, w: number, low: number, top: number, z = 0) {
  const bottom = low + (top - low) * 0.46
  k.box(0, (low + bottom) / 2, z - 0.12, w, bottom - low, 0.24, lodgeBrick)
  const n = Math.max(1, Math.round(w / 0.62)),
    p = w / n
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * p
    k.box(x, (bottom + top) / 2 - 0.03, z - 0.12, p * 0.58, top - bottom - 0.06, 0.24, lodgeBrick)
    weathering(k, x, p * 0.68, top - 0.09, top + 0.03, z + 0.07, z - 0.18, lichen)
    k.box(x, top - 0.12, z - 0.09, p * 0.66, 0.07, 0.32, lichen)
    weathering(k, x + p / 2, p * 0.42, bottom - 0.02, bottom + 0.09, z + 0.05, z - 0.2, lichen)
    // Pale stones line the sides of the embrasures.
    for (const s of both) k.box(x + s * p * 0.27, bottom + 0.1, z - 0.11, 0.07, 0.2, 0.25, stone)
  }
}

function corridor(k: Kit, w: number, base: number, lights: [number, number][], top = 2.94) {
  const openings = lights.map(([x, wide]) => light(x, wide, 1.18, 1.74, 0.26, 0.14))
  panel(k, -w / 2, w / 2, base, 1.02, 0, lodgeBrick)
  plinth(k, -w / 2, w / 2, base)
  pierced(k, -w / 2, w / 2, 1.02, 2.26, stone, openings)
  for (const o of openings) {
    fill(k, o, -0.11, pane)
    k.box(o.x, 1.6, -0.1, 0.012, 0.8, 0.012, cames)
    hood(k, { ...o, w: o.w + 0.02 }, 0.005, 0.06, 0.05, weathered, 4)
    for (const s of both) k.box(o.x + s * (o.w / 2 + 0.07), 1.62, 0.012, 0.045, 0.98, 0.05, stone)
    k.box(o.x, 2.12, 0.012, o.w + 0.2, 0.05, 0.05, stone)
  }
  weathering(k, 0, w, 1.0, 1.14, 0.09, 0, weathered)
  k.box(0, 2.3, 0.05, w, 0.08, 0.16, shade)
  weathering(k, 0, w, 2.34, 2.42, 0.13, 0, lichen)
  battlement(k, w, 2.34, top)
}

// Two storeys of stone tracery stand in front of the brick porch.
function porchFront(k: Kit, w: number, base: number) {
  const door = light(0, 1.08, 0.3, 1.5, 0.78, 0.42)
  const edge = 0.83
  pierced(k, -w / 2, -edge, base, 5, lodgeBrick)
  pierced(k, edge, w / 2, base, 5, lodgeBrick)
  plinth(k, -w / 2, -edge, base)
  plinth(k, edge, w / 2, base)
  const upper = light(0, 1.14, 3.32, 4.72, 0, 0.24)
  pierced(k, -edge, edge, base, 5, stone, [door, upper], 0.03)
  boards(k, door, -0.34)
  for (const [more, z, t] of [
    [0.24, 0.06, 0.08],
    [0.06, -0.06, 0.07],
    [-0.08, -0.19, 0.06],
  ]) {
    const o = { ...door, w: door.w + more }
    hood(k, { ...o, w: o.w - t }, z, t, 0.12, more > 0.2 ? weathered : stone, 6)
    for (const s of both)
      k.box((s * o.w) / 2, (door.sill + door.spring) / 2 + 0.04, z, t, door.spring - door.sill, 0.12, stone)
  }
  for (const s of both) {
    // The ogee label climbs through a screen of small panels.
    k.rod(s * 0.44, 2.06, 0.1, s * 0.17, 2.42, 0.1, 0.05, weathered, 6)
    k.rod(s * 0.17, 2.42, 0.1, 0, 2.86, 0.1, 0.042, weathered, 6)
    for (const [u, y] of [
      [0.56, 1.98],
      [0.4, 2.24],
      [0.22, 2.46],
    ])
      leaf(k, s * u, y, 0.13, 0.12, weathered, -s * 0.5)
    for (const [u, low] of [
      [0.17, 2.62],
      [0.35, 2.4],
      [0.53, 2.2],
    ])
      niche(k, s * u, low, 3.06, 0.16, 0.03, 0.05)
    // Slim shafts end in crocketed pinnacles beside the window.
    k.box(s * 0.74, 1.7, 0.07, 0.09, 2.9, 0.12, stone)
    k.box(s * 0.74, 0.42, 0.08, 0.19, 0.42, 0.2, stone)
    k.box(s * 0.74, 1.56, 0.08, 0.14, 0.1, 0.16, weathered)
    prism(k, 4, s * 0.74, 0.1, 3.18, 4.12, 0.055, 0.015, weathered, true)
    for (let i = 0; i < 4; i++) leaf(k, s * 0.74, 3.36 + i * 0.2, 0.13, 0.13 - i * 0.012)
    // Buttresses clasp the outer corners.
    const x = s * (w / 2 - 0.06)
    k.box(x, (base + 3.1) / 2, 0.09, 0.36, 3.1 - base, 0.34, lodgeBrick)
    k.box(x, 2.94, 0.1, 0.4, 0.09, 0.38, weathered)
    k.box(x, 3.5, 0.05, 0.32, 0.9, 0.26, lodgeBrick)
    k.box(x - s * 0.02, 3.62, 0.055, 0.28, 0.22, 0.27, stone)
    weathering(k, x, 0.36, 3.88, 4.36, 0.2, 0, stone)
    lantern(k, s * 0.98, 2.3, 0.22)
  }
  leaf(k, 0, 2.92, 0.1, 0.2)
  string(k, -w / 2 - 0.08, w / 2 + 0.08, 3.12, 0.03)
  // Six cusped lights, with carved shields at the foot left blank.
  const back = 0.03 - upper.depth
  panel(k, -0.57, 0.57, 3.32, 4.72, back + 0.02, pane)
  for (const i of [-1, 0, 1]) {
    for (const y of [3.74, 4.4]) cusped(k, i * 0.38, y, 0.31, 0.3, back + 0.13, stone, 0.05)
    const x = i * 0.38,
      z = back + 0.12
    panel(k, x - 0.11, x + 0.11, 3.52, 3.68, z, weathered)
    k.tri([x - 0.11, 3.52, z], [x, 3.36, z], [x + 0.11, 3.52, z], weathered)
  }
  for (const s of both) {
    k.box(s * 0.19, 4.02, back + 0.1, 0.075, 1.4, 0.16, stone)
    k.box(s * 0.56, 4.02, back + 0.1, 0.06, 1.4, 0.16, stone)
    toothing(k, s * 0.82, s, 3.3, 4.8, 0.02)
  }
  k.box(0, 4.08, back + 0.1, 1.14, 0.08, 0.17, stone)
  k.box(0, 3.27, 0.09, 1.3, 0.1, 0.2, weathered)
  k.box(0, 3.24, 0.17, 0.28, 0.26, 0.14, weathered)
}

function creeper(k: Kit, strokes: [number, number, number, number, number][]) {
  // Leaves hang in loose clumps from the string and leave the window clear.
  let n = 7919
  const next = () => (n = (n * 16807) % 2147483647) / 2147483647
  const greens = ['grass:#6d8a45', 'grass:#7e994e', 'grass:#5d793d', 'grass:#8fa65a']
  for (const [x, y, u, v, count] of strokes) {
    k.rod(x, y, 0.03, u, v, 0.03, 0.018, '#6b5442', 5)
    for (let i = 0; i < count; i++) {
      const t = next(),
        s = 0.14 + 0.13 * next()
      k.box(
        x + (u - x) * t + (next() - 0.5) * 0.52,
        y + (v - y) * t + (next() - 0.6) * 0.5,
        0.05 + 0.16 * next(),
        s,
        s * 0.72,
        0.05,
        greens[i % 4],
        next() - 0.5,
        next() - 0.5,
        next() * 3
      )
    }
  }
}

function ridgeTiles(k: Kit, a: Point, b: Point, tint = lodgeTile) {
  const n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.45))
  for (let i = 0; i < n; i++) {
    const f = i / n,
      g = (i + 0.96) / n
    k.rod(
      a[0] + (b[0] - a[0]) * f,
      a[1],
      a[2] + (b[2] - a[2]) * f,
      a[0] + (b[0] - a[0]) * g,
      b[1],
      a[2] + (b[2] - a[2]) * g,
      0.11,
      tint,
      6
    )
  }
}

// Closed slopes either side of a ridge that runs along u or v. The ends
// may be skew, which carries a lower ridge into the slope of its neighbour.
function roof(k: Kit, left: [Point, Point], ridge: [Point, Point], right: [Point, Point], tint = lodgeTile) {
  pitch(k, left[0], left[1], ridge[1], ridge[0], tint)
  pitch(k, right[1], right[0], ridge[0], ridge[1], tint)
}

const footing = (k: Kit, site: Feature): Foot => {
  const level = foundationLevel(site)
  return (a, b) => (k.scope === 'building' ? 0 : wallProfile(a, b, level, -0.12).base)
}
const inFrame = (k: Kit, paint: () => void) => k.at(origin[0], 0, origin[1], -turn, paint)

function northWing(k: Kit, foot: Foot) {
  const { east, south, eaves: eave, ridge } = north,
    mid = south / 2,
    slope = (ridge - eave) / mid
  const line = (x: number) => ridge - Math.abs(x) * slope
  // West gable.
  wall(k, foot, [0, 0], [0, south], (w, base) => {
    const windows: Window[] = [
      { x: 0, w: 2.2, sill: 1.1, head: 3.2, lights: 3, transom: 2.45 },
      { x: 0, w: 1.95, sill: 4.8, head: 6.65, lights: 3, transom: 5.9, label: true },
      { x: 0, w: 1.95, sill: 8.1, head: 9.6, lights: 3 },
    ]
    const holes = windows.map((o) => hole(o))
    pierced(
      k,
      -w / 2,
      w / 2,
      base,
      [
        [-w / 2, eave + 0.1],
        [0, ridge + 0.1],
        [w / 2, eave + 0.1],
      ],
      lodgeBrick,
      holes
    )
    for (const o of windows) mullioned(k, o)
    flecks(k, -w / 2 + 0.1, w / 2 - 0.05, 0.6, line, [...holes, light(0, 0.6, 10.2, 11.2)], 4219)
    plinth(k, -w / 2, w / 2, base)
    string(k, -w / 2, w / 2, 4.46)
    const at = (ridge - 9.92) / slope
    string(k, -at, at, 9.88)
    slits(k, 10.32)
    gable(k, 0, w, eave, ridge)
    creeper(k, [
      [-3.1, 0.3, -2.7, 3.6, 34],
      [-3.3, 3.75, -0.2, 4.0, 92],
      [-0.2, 4.0, 2.6, 3.8, 70],
      [2.2, 3.7, 1.9, 0.6, 58],
      [2.7, 3.7, 3.1, 2.4, 40],
      [-1.7, 3.6, -1.6, 2.5, 22],
    ])
  })
  // Chapel side. The boarded door stands beside a transomed window.
  wall(k, foot, [east, 0], [0, 0], (w, base) => {
    const X = (u: number) => w / 2 - u
    const door = light(X(1.36), 0.96, 0.12, 1.62, 0.6, 0.3)
    const window: Window = { x: X(3.72), w: 1.25, sill: 1.1, head: 3.2, lights: 2, transom: 2.45 }
    pierced(k, -w / 2, w / 2, base, eave + 0.05, lodgeBrick, [door, hole(window)])
    mullioned(k, window)
    boards(k, door, -0.24)
    hood(k, { ...door, w: door.w - 0.02 }, 0.02, 0.16, 0.09, stone, 5)
    for (const s of both) {
      k.box(door.x + s * 0.55, 0.88, 0.01, 0.16, 1.5, 0.07, stone)
      toothing(k, door.x + s * 0.6, s, 0.14, 1.7, 0.003)
    }
    k.box(door.x, 0.05, 0.14, 1.2, 0.12, 0.5, weathered)
    flecks(k, X(5.6), w / 2 - 0.05, 0.6, () => eave - 0.1, [door, hole(window)], 811, 0.8)
    plinth(k, -w / 2, door.x - 0.7, base)
    plinth(k, door.x + 0.7, w / 2, base)
    string(k, -w / 2, w / 2, 3.62)
    string(k, -w / 2, w / 2, 4.46)
    eaves(k, -w / 2 + 0.2, w / 2 - 0.25, eave)
    drain(k, w / 2 - 0.3, base, eave - 0.1)
    // Wide external stack, with narrow recessed panels above the eaves.
    const x = X(8.9),
      top = 15.2
    k.box(x, (base + 7.4) / 2, 0.24, 2.7, 7.4 - base, 0.7, lodgeBrick)
    weathering(k, x, 2.7, 7.4, 7.9, 0.59, 0.42, stone)
    k.box(x, (7.4 + top) / 2, 0.02, 2.2, top - 7.4, 0.8, lodgeBrick)
    k.box(x, 11.7, 0.02, 2.26, 0.1, 0.86, lodgeBrick)
    for (const z of [0.42, -0.38])
      for (let i = 0; i < 6; i++) k.box(x + (i - 2.5) * 0.34, 12.5, z, 0.1, 1.2, 0.012, dark)
    crown(k, x, 0.02, top, 2.2, 0.8)
    for (let i = 0; i < 7; i++) pot(k, x + (i - 3) * 0.32, top + 0.48, 0.02, 0.3)
  })
  // Garden gable, seen above the hedges from Sidgwick Avenue.
  wall(k, foot, [east, south], [east, 0], (w, base) => {
    const windows: Window[] = [
      { x: 0, w: 2.3, sill: 4.8, head: 6.65, lights: 4, transom: 5.9 },
      { x: 0, w: 2.3, sill: 8.1, head: 9.6, lights: 4 },
    ]
    const holes = windows.map((o) => hole(o))
    pierced(
      k,
      -w / 2,
      w / 2,
      base,
      [
        [-w / 2, eave + 0.1],
        [0, ridge + 0.1],
        [w / 2, eave + 0.1],
      ],
      lodgeBrick,
      holes
    )
    for (const o of windows) mullioned(k, o)
    flecks(k, -w / 2 + 0.1, w / 2 - 0.05, 4.8, line, [...holes, light(0, 0.6, 10.2, 11.2)], 977, 0.6)
    plinth(k, -w / 2, w / 2, base)
    string(k, -w / 2, w / 2, 3.62)
    string(k, -w / 2, w / 2, 4.46)
    string(k, -w / 2, w / 2, 6.98)
    const at = (ridge - 9.92) / slope
    string(k, -at, at, 9.88)
    slits(k, 10.32)
    gable(k, 0, w, eave, ridge)
  })
  // Short south walls either side of the middle range.
  wall(k, foot, [0, south], [lodgeWall + 0.1, south], (w, base) => {
    panel(k, -w / 2, w / 2, base, eave + 0.05, 0, lodgeBrick)
    string(k, -w / 2, w / 2, 4.46)
    eaves(k, -w / 2 + 0.3, w / 2, eave, false)
  })
  wall(k, foot, [middle.east, south], [east, south], (w, base) => {
    const window: Window = { x: -w / 2 + 0.95, w: 1.1, sill: 4.8, head: 6.4, lights: 2 },
      lower: Window = { x: -w / 2 + 0.95, w: 1.1, sill: 1.1, head: 3, lights: 2, transom: 2.3 }
    pierced(k, -w / 2, w / 2, base, eave + 0.05, lodgeBrick, [hole(window), hole(lower)])
    mullioned(k, window)
    mullioned(k, lower)
    plinth(k, -w / 2, w / 2, base)
    string(k, -w / 2, w / 2, 3.62)
    string(k, -w / 2, w / 2, 4.46)
    string(k, -w / 2, w / 2, 6.98)
    eaves(k, -w / 2, w / 2 - 0.25, eave)
    drain(k, 0.3, base, eave - 0.1)
    dormer(k, -w / 2 + 1.05, eave - 0.05, slope)
  })
  const o = 0.16,
    d = o * slope
  const l = 0.14,
    r = east - 0.14
  roof(
    k,
    [
      [r, eave - d, -o],
      [l, eave - d, -o],
    ],
    [
      [r, ridge, mid],
      [l, ridge, mid],
    ],
    [
      [r, eave - d, south + o],
      [l, eave - d, south + o],
    ]
  )
  ridgeTiles(k, [l + 0.25, ridge + 0.01, mid], [r - 0.25, ridge + 0.01, mid])

  // Low canted window at the garden end. Its glazing is an estimate.
  const bay: Vec2[] = [
    [east, 6.09],
    [14.96, 5.6],
    [15.07, 1.79],
    [east, 1.28],
  ]
  for (let i = 1; i < bay.length; i++)
    wall(k, foot, bay[i - 1], bay[i], (w, base) => {
      const n = i === 2 ? 4 : 1,
        window: Window = { x: 0, w: i === 2 ? 2.6 : 0.62, sill: 0.95, head: 1.95, lights: n }
      pierced(k, -w / 2, w / 2, base, 2.2, lodgeBrick, [hole(window, 0.18)])
      mullioned(k, window)
      k.box(0, 2.24, 0.03, w + 0.12, 0.12, 0.2, stone)
      k.box(0, 2.36, -0.04, w + 0.04, 0.14, 0.2, weathered)
    })
  k.tri([east, 2.34, 6.09], [14.96, 2.34, 5.6], [15.07, 2.34, 1.79], sheet)
  k.tri([east, 2.34, 6.09], [15.07, 2.34, 1.79], [east, 2.34, 1.28], sheet)
}

function slits(k: Kit, y: number) {
  for (const s of both) k.box(s * 0.13, y + 0.38, 0.004, 0.085, 0.78, 0.02, dark)
  k.box(0, y + 0.72, 0.01, 0.56, 0.2, 0.05, stone)
  k.box(0, y + 0.02, 0.01, 0.56, 0.18, 0.05, stone)
  for (const s of both) k.box(s * 0.13, y + 0.68, 0.032, 0.075, 0.13, 0.012, dark)
}

export const dormers = [9.05, 12.2, 15.4]

function middleRange(k: Kit, foot: Foot) {
  const { east, eaves: eave, ridge, axis } = middle,
    south = north.south
  const slope = (ridge - eave) / (axis - lodgeWall)
  // The main court wall stands behind the porch and corridor.
  wall(k, foot, [lodgeWall, south], [lodgeWall, party], (w, base) => {
    const X = (v: number) => v - (south + party) / 2
    const five: Window = { x: X(13.65), w: 2.45, sill: 4.62, head: 6.12, lights: 5 }
    const stair = light(X(8.32), 1.02, 3.02, 6.92, 0, 0.18)
    const holes = [hole(five), stair]
    pierced(k, -w / 2, w / 2, base, eave, lodgeBrick, holes)
    mullioned(k, five)
    // Tall stair light. Blind arches separate its two pairs of windows.
    k.at(stair.x, 0, 0, 0, () => {
      panel(k, -0.51, 0.51, 3.02, 6.92, -0.16, stone)
      for (const s of both) {
        panel(k, s * 0.25 - 0.2, s * 0.25 + 0.2, 5.72, 6.86, -0.15, glass)
        panel(k, s * 0.25 - 0.2, s * 0.25 + 0.2, 3.06, 4.1, -0.15, pane)
        panel(k, s * 0.25 - 0.18, s * 0.25 + 0.18, 4.36, 5.3, -0.15, '#8d765d')
        cusped(k, s * 0.25, 3.78, 0.41, 0.34, -0.07, stone, 0.05)
        cusped(k, s * 0.25, 5.06, 0.41, 0.4, -0.07, stone, 0.05)
        k.box(s * 0.57, 4.97, 0, 0.13, 3.96, 0.05, stone)
        toothing(k, s * 0.61, s, 2.9, 7.05, 0)
        k.box(s * 0.25, 6.3, -0.13, 0.4, 0.025, 0.02, casement)
      }
      k.box(0, 4.97, -0.09, 0.1, 3.9, 0.14, stone)
      for (const y of [4.22, 5.58]) k.box(0, y, -0.09, 1.02, 0.2, 0.15, stone)
      k.box(0, 7.0, 0, 1.28, 0.18, 0.06, stone)
      k.box(0, 2.93, 0.01, 1.28, 0.18, 0.08, stone)
    })
    flecks(k, -w / 2 + 0.05, w / 2 - 0.05, 3, () => eave - 0.2, holes, 1597)
    string(k, X(9.05), w / 2, 6.62)
    eaves(k, -w / 2, w / 2, eave)
    for (const v of dormers) dormer(k, X(v), eave - 0.05, slope)
    // The hopper turns down on to the porch roof.
    k.rod(X(11.45), 7.5, 0.12, X(11.45), 7.05, 0.12, 0.05, iron)
    k.rod(X(11.45), 7.05, 0.12, X(11.62), 6.8, 0.12, 0.05, iron)
    k.rod(X(11.62), 6.8, 0.12, X(11.62), 5.4, 0.12, 0.05, iron)
  })

  // Garden side: a short recess, then a cross gable of the same height.
  const cross = { mid: 14.03, half: 3.04, ridge: 11.45 }

  wall(k, foot, [east, party], [east, south], (w, base) => {
    const X = (v: number) => (south + party) / 2 - v,
      c = X(cross.mid)
    const windows: Window[] = [
      { x: c, w: 2.3, sill: 1.1, head: 3.1, lights: 4, transom: 2.35 },
      { x: c, w: 2.3, sill: 4.7, head: 6.5, lights: 4, transom: 5.75 },
      { x: c, w: 2.2, sill: 7.75, head: 9.15, lights: 4 },
      { x: X(9.1), w: 1.05, sill: 1.1, head: 3, lights: 2, transom: 2.3 },
      { x: X(9.1), w: 1.05, sill: 4.7, head: 6.4, lights: 2 },
    ]
    const holes = windows.map((o) => hole(o))
    pierced(
      k,
      -w / 2,
      w / 2,
      base,
      [
        [-w / 2, eave],
        [c, cross.ridge + 0.1],
        [c + cross.half, eave],
        [w / 2, eave],
      ],
      lodgeBrick,
      holes
    )
    for (const o of windows) mullioned(k, o)
    plinth(k, -w / 2, w / 2, base)
    string(k, -w / 2, w / 2, 3.62)
    string(k, -w / 2, w / 2, 4.42)
    string(k, -w / 2, w / 2, 6.98)
    gable(k, c, 2 * cross.half, eave, cross.ridge)
    eaves(k, c + cross.half + 0.2, w / 2, eave)
    dormer(k, X(9.15), eave - 0.05, slope)
  })
  // The house beyond the party wall starts a little to the west.
  wall(k, foot, [staircase.east, party], [east, party], (w, base) => {
    // Its verge closes the end of the roof where the range stands forward.
    const top: Vec2[] = [
      [-w / 2, ridge - (staircase.east - axis) * slope + 0.02],
      [w / 2, eave + 0.02],
    ]
    pierced(k, -w / 2, w / 2, base, top, lodgeBrick)
    string(k, -w / 2, w / 2, 4.42)
    string(k, -w / 2, w / 2, 6.98)
  })

  const o = 0.16,
    d = o * slope
  // Carry the ridge below both neighbouring roofs before it stops.
  const into = (y: number) =>
    north.south / 2 + (north.ridge - y) / ((north.ridge - north.eaves) / (north.south / 2)) - 0.12
  const tall = (y: number) =>
    party + Math.max(0, (y - (staircase.eaves - step)) / ((staircase.ridge - staircase.eaves) / 3.485)) + 0.12
  roof(
    k,
    [
      [lodgeWall - o, eave - d, south],
      [lodgeWall - o, eave - d, party],
    ],
    [
      [axis, ridge, into(ridge)],
      [axis, ridge, tall(ridge)],
    ],
    [
      [east + o, eave - d, south],
      [east + o, eave - d, party],
    ]
  )
  ridgeTiles(k, [axis, ridge + 0.01, into(ridge) + 0.2], [axis, ridge + 0.01, tall(ridge) - 0.2])
  const inner = axis + (ridge - cross.ridge) / slope - 0.15,
    foot2 = axis + (ridge - (eave - 0.18)) / slope - 0.4
  roof(
    k,
    [
      [east - 0.14, eave - 0.18, cross.mid - cross.half - 0.14],
      [foot2, eave - 0.18, cross.mid - cross.half - 0.14],
    ],
    [
      [east - 0.14, cross.ridge, cross.mid],
      [inner, cross.ridge, cross.mid],
    ],
    [
      [east - 0.14, eave - 0.18, cross.mid + cross.half + 0.14],
      [foot2, eave - 0.18, cross.mid + cross.half + 0.14],
    ]
  )

  ridgeTiles(k, [inner, cross.ridge + 0.01, cross.mid], [east - 0.4, cross.ridge + 0.01, cross.mid])

  const top = cluster(k, 5.05, 15.85, 9.5, 12.0, 14.3, 3, 0.36)
  for (let i = 0; i < 6; i++) pot(k, 5.05 + (i - 2.5) * 0.33, top, 15.85 + (i % 2 ? 0.14 : -0.14))
  // A small stack rises beyond the ridge.
  k.box(7.4, 11.4, 10.4, 0.9, 3, 0.62, lodgeBrick)
  crown(k, 7.4, 10.4, 12.6, 0.9, 0.62)
  for (const s of both) pot(k, 7.4 + s * 0.22, 13.08, 10.4, 0.28)
}

const porch = { mid: 10.45, half: 1.35, front: -1.15 }
export const lodgePorch = porch

function entrance(k: Kit, foot: Foot) {
  const line = -0.75,
    a = porch.mid - porch.half,
    b = porch.mid + porch.half
  const top = 6
  // The corridor turns back to the north gable in a canted light.
  wall(k, foot, [0.02, 7.24], [line, 8.05], (w, base) => corridor(k, w, base, [[0.05, 0.5]]))
  wall(k, foot, [line, 8.05], [line, a], (w, base) =>
    corridor(k, w, base, [
      [-0.24, 0.36],
      [0.26, 0.36],
    ])
  )
  wall(k, foot, [line, b], [line, 13.42], (w, base) =>
    corridor(k, w, base, [
      [-0.16, 0.36],
      [0.42, 0.36],
    ])
  )
  wall(k, foot, [line + 0.1, 13.42], [line + 0.1, 15.45], (w, base) =>
    corridor(
      k,
      w,
      base,
      [
        [-0.5, 0.36],
        [0.42, 0.36],
      ],
      2.92
    )
  )
  wall(k, foot, [line + 0.1, 15.45], [lodgeWall, 15.45], (w, base) => corridor(k, w, base, [], 2.92))
  // Lead flats drain behind the parapets.
  const flat = (points: Vec2[], y: number) => {
    for (let i = 2; i < points.length; i++) {
      const [p, q, r] = [points[0], points[i - 1], points[i]].map(([u, v]): Point => [u, y, v])
      k.tri(p, r, q, sheet)
    }
  }
  flat(
    [
      [lodgeWall, 7.24],
      [0.02, 7.24],
      [line, 8.05],
      [line, a],
      [lodgeWall, a],
    ].reverse() as Vec2[],
    2.5
  )
  flat(
    [
      [lodgeWall, b],
      [line, b],
      [line, 15.45],
      [lodgeWall, 15.45],
    ].reverse() as Vec2[],
    2.5
  )
  flat(
    [
      [lodgeWall, a],
      [porch.front, a],
      [porch.front, b],
      [lodgeWall, b],
    ].reverse() as Vec2[],
    5.3
  )
  wall(k, foot, [porch.front, a], [porch.front, b], (w, base) => {
    porchFront(k, w, base)
    k.box(0, 4.98, 0.08, w + 0.2, 0.1, 0.24, shade)
    weathering(k, 0, w + 0.2, 5.03, 5.16, 0.2, 0, lichen)
    // The gutters end in small carved spouts at the corners.
    for (const s of both) k.box(s * (w / 2 + 0.16), 4.98, 0.18, 0.13, 0.13, 0.42, weathered, 0, s * 0.8)
    battlement(k, w, 5.1, top)
    k.box(0, 0.1, 0.32, 1.7, 0.22, 0.9, weathered)
    k.box(0, 0.22, 0.2, 1.4, 0.16, 0.6, weathered)
  })
  for (const s of both) {
    const v = s < 0 ? a : b
    const [p, q]: Vec2[] =
      s < 0
        ? [
            [lodgeWall, v],
            [porch.front, v],
          ]
        : [
            [porch.front, v],
            [lodgeWall, v],
          ]
    wall(k, foot, p, q, (w, base) => {
      panel(k, -w / 2, w / 2, base, 5.05, 0, lodgeBrick)
      flecks(k, -w / 2 + 0.05, w / 2 - 0.05, 3, () => 4.9, [], 313 + s, 0.5)
      string(k, -w / 2, w / 2, 3.12)
      k.box(0, 4.98, 0.06, w, 0.1, 0.2, shade)
      weathering(k, 0, w, 5.03, 5.16, 0.16, 0, lichen)
      battlement(k, w, 5.1, top)
      const x = (-s * w) / 2 + s * 0.2
      k.box(x, (base + 2.96) / 2, 0.1, 0.4, 2.96 - base, 0.3, lodgeBrick)
      weathering(k, x, 0.42, 2.96, 3.14, 0.26, 0.12, weathered)
      k.box(x, 3.5, 0.04, 0.36, 0.86, 0.2, lodgeBrick)
      weathering(k, x, 0.38, 3.9, 4.36, 0.15, 0, stone)
    })
  }
}

// Hypericum and hydrangea in front of the corridor, and three half barrels.
function planting(k: Kit) {
  const put = (u: number, v: number, paint: () => void) => {
    const [x, z] = lodgePoint(u, v)
    k.at(x, 0, z, 0, paint)
  }
  terrain(k, () => {
    for (const [u, v, h, r, tint] of [
      [-0.75, 1.3, 1.05, 0.62, 'grass:#7f9d5a'],
      [-0.8, 4.6, 0.85, 0.6, 'grass:#93b265'],
      [-0.85, 6.3, 0.95, 0.68, 'grass:#a3c26b'],
      [-1.6, 8.35, 1.3, 0.86, 'grass:#87a558'],
      [-1.55, 13.2, 1.35, 0.95, 'grass:#83a056'],
      [-1.4, 15.1, 1.0, 0.66, 'grass:#8dab5f'],
    ] as [number, number, number, number, string][])
      put(u, v, () => shrub(k, 0, 0, h, r, [tint, 'grass:#779453', 'grass:#9dba68']))
    for (const [u, v] of [
      [-3.55, 15.7],
      [-3.7, 17],
      [-3.8, 18.3],
    ])
      put(u, v, () => {
        k.cyl(0, 0.2, 0, 0.33, 0.27, 0.4, '#5a4a3d', 14)
        for (const y of [0.08, 0.3]) k.cyl(0, y, 0, 0.32, 0.31, 0.035, iron, 14)
        k.cyl(0, 0.395, 0, 0.3, 0.3, 0.02, '#3b2f26', 14)
        k.rod(0, 0.4, 0, 0, 0.95, 0, 0.02, '#6d5a45', 5)
        shrub(k, 0, 0, 0.74, 0.36, ['#a8344e', 'grass:#64803f', '#c14a62', 'grass:#718c48'], 40)
        k.at(0, 0.62, 0, 0, () => shrub(k, 0, 0, 0.8, 0.27, ['grass:#9aa865', 'grass:#83974f'], 34))
      })
  })
}

export function mastersLodge(k: Kit, site: Feature) {
  const foot = footing(k, site)
  inFrame(k, () => {
    northWing(k, foot)
    middleRange(k, foot)
    entrance(k, foot)
  })
  if (k.scope === 'district') planting(k)
}

// Fourteen-metre staircase block, formerly the servants’ end of the Lodge.
function tallBlock(k: Kit, foot: Foot) {
  const { west, east, south, eaves: eave, ridge } = staircase,
    mid = (party + south) / 2,
    slope = (ridge - eave) / (mid - party)
  const line = (x: number) => ridge - Math.abs(x) * slope
  const centre = (west + east) / 2
  // The part beside the corridor faces the court. The rest is covered.
  wall(k, foot, [east, party], [west, party], (w, base) => {
    const X = (u: number) => centre - u
    const windows: Window[] = [
      { x: X(-2.02), w: 1.42, sill: 1.35, head: 2.95, lights: 3, transom: 2.42 },
      { x: X(-1.15), w: 1.02, sill: 4.45, head: 5.8, lights: 2 },
      { x: X(-1.15), w: 1.02, sill: 7.45, head: 8.75, lights: 2 },
    ]
    const holes = windows.map((o) => hole(o))
    pierced(k, -w / 2, w / 2, base, eave + 0.05, lodgeBrick, holes)
    for (const o of windows) mullioned(k, o)
    flecks(k, X(lodgeWall) + 0.02, w / 2 - 0.05, 0.6, () => eave - 0.2, holes, 6007)
    plinth(k, X(lodgeWall), w / 2, base)
    string(k, X(lodgeWall), w / 2, 4.0)
    string(k, X(lodgeWall), w / 2, 7.18)
    eaves(k, X(middle.axis), w / 2 - 0.25, eave)
    eaves(k, -w / 2 + 0.2, X(middle.axis), eave, false)
    drain(k, w / 2 - 0.17, base, eave - 0.05)
  })
  wall(k, foot, [west, party], [west, south], (w, base) => {
    const door = light(1.72, 0.92, 0.42, 2.72, 0, 0.3)
    const windows: Window[] = [
      { x: 1.62, w: 0.42, sill: 4.3, head: 5.8, lights: 1 },
      { x: 1.86, w: 0.8, sill: 7.35, head: 8.35, lights: 2 },
      { x: 0.1, w: 1.95, sill: 9.95, head: 11.3, lights: 4 },
      { x: 0.1, w: 0.42, sill: 12.35, head: 13.05, lights: 2 },
    ]
    const holes = [...windows.map((o) => hole(o)), door]
    pierced(
      k,
      -w / 2,
      w / 2,
      base,
      [
        [-w / 2, eave + 0.1],
        [0, ridge + 0.1],
        [w / 2, eave + 0.1],
      ],
      lodgeBrick,
      holes
    )
    for (const o of windows) mullioned(k, o)
    flecks(k, -w / 2 + 0.05, w / 2 - 0.05, 0.6, line, holes, 7919)
    plinth(k, -w / 2, 1.1, base)
    plinth(k, 2.34, w / 2, base)
    string(k, -w / 2, w / 2, 4.0)
    string(k, -w / 2, w / 2, 7.18)
    const at = (ridge - 11.6) / slope
    string(k, -at, at, 11.56)
    // Dark panelled door behind a square stone frame.
    panel(k, 1.26, 2.18, 0.42, 2.72, -0.26, '#463b33')
    for (const y of [1.0, 1.9]) k.box(1.72, y, -0.25, 0.62, 0.68, 0.02, '#53463c')
    for (const s of both) {
      k.box(1.72 + s * 0.53, 1.6, 0, 0.14, 2.34, 0.07, stone)
      k.box(1.72 + s * 0.44, 1.57, -0.1, 0.05, 2.3, 0.1, weathered)
    }
    k.box(1.72, 2.82, 0.005, 1.2, 0.2, 0.09, stone)
    k.box(1.72, 2.96, 0.05, 1.3, 0.08, 0.17, weathered)
    lantern(k, -w / 2 + 0.33, 3.5, 0.2)
    gable(k, 0, w, eave, ridge)
    if (k.scope === 'district') ramp(k, base)
  })
  wall(k, foot, [west, south], [east, south], (w, base) => {
    const X = (u: number) => u - centre
    const windows: Window[] = [
      { x: X(-1.75), w: 0.6, sill: 4.55, head: 5.85, lights: 1 },
      { x: X(-0.45), w: 0.6, sill: 7.62, head: 8.7, lights: 1 },
      { x: X(3.0), w: 1.05, sill: 6.75, head: 7.95, lights: 2 },
    ]
    const holes = windows.map((o) => hole(o))
    pierced(k, -w / 2, w / 2, base, eave + 0.05, lodgeBrick, holes)
    for (const o of windows) mullioned(k, o)
    flecks(
      k,
      -w / 2 + 0.05,
      w / 2 - 0.05,
      5,
      () => eave - 0.2,
      [...holes, light(X(5.3), 3.2, 0, 11)],
      3571,
      0.6
    )
    string(k, -w / 2, X(3.7), 7.18)
    string(k, X(6.95), w / 2, 7.18)
    eaves(k, -w / 2 + 0.25, w / 2 - 0.25, eave)
    for (const x of [-w / 2 + 0.24, -w / 2 + 0.52]) drain(k, x, base, eave - 0.05)
    drain(k, X(7.35), 5, eave - 0.05)
    // Stepped external chimney. The upper half overhangs on stone corbels.
    const stage = (l: number, r: number, low: number, high: number, d: number) =>
      k.box(X((l + r) / 2), (low + high) / 2, d / 2 - 0.4, r - l, high - low, d + 0.8, lodgeBrick)
    stage(4.72, 6.86, base, 8.3, 0.52)
    stage(3.78, 6.86, 8.3, 10.7, 0.52)
    stage(3.78, 6.4, 10.7, 11.25, 0.52)
    stage(3.78, 6.0, 11.25, 11.9, 0.52)
    for (let i = 0; i < 4; i++) k.box(X(4.7 - i * 0.23), 7.72 + i * 0.17, 0.26, 0.3, 0.19, 0.56, stone)
    for (let i = 0; i < 5; i++) {
      const u = 6.83 - i * 0.19,
        y = 10.62 + i * 0.27
      k.box(X(u - 0.1), y + 0.1, 0.24, 0.3, 0.24, 0.6, stone, 0, 0, 0.12)
    }
    k.box(X(4.88), 13.5, -0.14, 2.14, 3.4, 1.18, lodgeBrick)
    for (let i = 0; i < 9; i++) k.box(X(3.95 + i * 0.233), 13.75, 0.455, 0.07, 2.2, 0.02, darkBrick)
    k.box(X(4.88), 12.45, -0.14, 2.24, 0.1, 1.28, lodgeBrick)
    crown(k, X(4.88), -0.14, 14.95, 2.14, 1.18)
    for (let i = 0; i < 7; i++) pot(k, X(4.88 + (i - 3) * 0.31), 15.42, -0.14, 0.2)
    k.box(X(5.65), 7.2, 0.53, 0.42, 0.24, 0.03, stone)
    // Low metal dormer beside the stack, and a small skylight.
    k.at(X(2.55), 0, 0, 0, () => {
      k.box(0, 11.15, -0.72, 1.96, 1.06, 1.1, pale)
      panel(k, -0.86, 0.86, 10.82, 11.5, -0.165, glass)
      for (const i of [-1, 0, 1, 2]) k.box((i - 0.5) * 0.58, 11.16, -0.15, 0.09, 0.72, 0.06, pale)
      for (const y of [10.78, 11.52]) k.box(0, y, -0.14, 1.96, 0.1, 0.1, pale)
      k.box(0, 11.72, -0.78, 2.16, 0.09, 1.36, sheet)
      k.box(0, 10.66, -0.13, 2.1, 0.07, 0.3, lead)
    })
    k.box(X(-0.75), 11.22, -0.52, 0.52, 0.06, 0.62, 'glass:#6f7f88', slope > 0 ? Math.atan(slope) : 0)
  })
  // Garden gable: plain two-light windows, which no photograph shows.
  wall(k, foot, [east, south], [east, party], (w, base) => {
    const windows: Window[] = [
      { x: -0.6, w: 1.1, sill: 1.35, head: 2.95, lights: 2, transom: 2.42 },
      { x: -0.6, w: 1.1, sill: 4.45, head: 5.85, lights: 2 },
      { x: -0.6, w: 1.1, sill: 7.45, head: 8.75, lights: 2 },
      { x: 0, w: 1.5, sill: 10.0, head: 11.25, lights: 3 },
    ]
    pierced(
      k,
      -w / 2,
      w / 2,
      base,
      [
        [-w / 2, eave + 0.1],
        [0, ridge + 0.1],
        [w / 2, eave + 0.1],
      ],
      lodgeBrick,
      windows.map((o) => hole(o))
    )
    for (const o of windows) mullioned(k, o)
    plinth(k, -w / 2, w / 2, base)
    string(k, -w / 2, w / 2, 4.0)
    string(k, -w / 2, w / 2, 7.18)
    gable(k, 0, w, eave, ridge)
  })
  const o = 0.16,
    d = o * slope
  const l = west + 0.14,
    r = east - 0.14
  roof(
    k,
    [
      [r, eave - d, party - o],
      [l, eave - d, party - o],
    ],
    [
      [r, ridge, mid],
      [l, ridge, mid],
    ],
    [
      [r, eave - d, south + o],
      [l, eave - d, south + o],
    ]
  )
  ridgeTiles(k, [l + 0.25, ridge + 0.01, mid], [r - 0.25, ridge + 0.01, mid])
  // Two square shafts stand diagonally across the ridge.
  k.box(2, 13.9, mid, 1.62, 1.5, 0.82, lodgeBrick)
  k.box(2, 14.68, mid, 1.52, 0.1, 0.72, lodgeBrick)
  for (const s of both) {
    const x = 2 + s * 0.37
    k.box(x, 15.3, mid, 0.54, 1.4, 0.54, s > 0 ? lodgeBrick : darkBrick, 0, Math.PI / 4)
    for (const [y, more] of [
      [15.95, 0.07],
      [16.05, 0.14],
      [16.17, 0.18],
    ])
      k.box(x, y, mid, 0.54 + more, 0.11, 0.54 + more, lodgeBrick, 0, Math.PI / 4)
    for (const t of both) pot(k, x + t * 0.12, 16.22, mid + t * 0.12, 0.26)
  }
}

// A gentle ramp climbs south beside the gable to the staircase door.
function ramp(k: Kit, base: number) {
  const from = -1.5,
    to = 2.95,
    out = 1.12,
    low = 0.24,
    high = 0.42
  const rise = (high - low) / (1.2 - from),
    y = (x: number) => Math.min(high, low + (x - from) * rise)
  const points: [number, number][] = [
    [from, 1.2],
    [1.2, to],
  ]
  for (const [a, b] of points) {
    quad(k, [a, y(a), out], [b, y(b), out], [b, y(b), 0], [a, y(a), 0], 'flags:#b9b0a0')
    quad(k, [a, base, out], [b, base, out], [b, y(b), out], [a, y(a), out], lodgeBrick)
  }
  quad(k, [to, base, out], [to, base, 0], [to, high, 0], [to, high, out], lodgeBrick, [
    [0, base],
    [out, base],
    [out, high],
    [0, high],
  ])
  for (const h of [0.12, 1]) {
    k.rod(from, y(from) + h, out - 0.06, 1.2, high + h, out - 0.06, 0.018, railing, 6)
    k.rod(1.2, high + h, out - 0.06, to - 0.05, high + h, out - 0.06, 0.018, railing, 6)
    k.rod(to - 0.05, high + h, out - 0.06, to - 0.05, high + h, 0.05, 0.018, railing, 6)
  }
  for (let x = from + 0.02; x < to; x += 0.125) k.box(x, y(x) + 0.56, out - 0.06, 0.014, 0.88, 0.014, railing)
  for (const x of [from, 0, 1.2, to - 0.05]) k.box(x, y(x) + 0.52, out - 0.06, 0.04, 1.04, 0.04, railing)
}

function lowGable(k: Kit, x: number, w: number, eave: number, ridge: number) {
  // Plain tiled verges over two raised courses of brick.
  for (const s of both) {
    rake(
      k,
      x + s * (w / 2 + 0.16),
      eave - (0.32 * (ridge - eave)) / w + 0.05,
      x,
      ridge + 0.07,
      0.09,
      0.06,
      0.3,
      lodgeTile
    )
    rake(k, x + (s * w) / 2, eave - 0.1, x, ridge - 0.1, 0.09, 0.03, 0.1, garden)
    rake(k, x + s * (w / 2 - 0.1), eave - 0.26, x, ridge - 0.36, 0.07, 0.015, 0.06, garden)
  }
}

// Later single-storey rooms are plainer, in orange brick. Their outlines
// are surveyed. The garden windows and roof joints are estimates.
function lowWings(k: Kit, foot: Foot) {
  const south = staircase.south,
    join = 30.08
  const A = { l: -2.67, r: 3.85, eave: 3.12, ridge: 6 },
    B = { l: 3.85, r: 9.72, eave: 3.25, ridge: 5.95 }
  const top = (w: number, eave: number, ridge: number): Vec2[] => [
    [-w / 2, eave],
    [0, ridge],
    [w / 2, eave],
  ]
  wall(k, foot, [A.l, join], [A.r, join], (w, base) => {
    const o: Window = { x: 0.1, w: 2.3, sill: 1.35, head: 2.85, lights: 4 }
    pierced(k, -w / 2, w / 2, base, top(w, A.eave, A.ridge), garden, [hole(o, 0.12)])
    casements(k, o, 4)
    lowGable(k, 0, w, A.eave, A.ridge)
    for (const s of both) k.box(s * (w / 2 - 0.14), A.eave - 0.2, 0.05, 0.3, 0.24, 0.14, garden)
  })
  wall(k, foot, [A.l, south], [A.l, join], (w, base) => {
    const o: Window = { x: w / 2 - 0.95, w: 1, sill: 1.1, head: 2.6, lights: 2 }
    pierced(k, -w / 2, w / 2, base, A.eave, garden, [hole(o, 0.12)])
    casements(k, o, 2)
    k.box(0, A.eave - 0.02, 0.14, w, 0.1, 0.12, iron)
  })
  wall(k, foot, [B.r, join], [B.r, 23.76], (w, base) => {
    const windows: Window[] = [-1.5, 1.4].map((x) => ({ x, w: 1.5, sill: 1.2, head: 2.6, lights: 3 }))
    pierced(
      k,
      -w / 2,
      w / 2,
      base,
      B.eave,
      garden,
      windows.map((o) => hole(o, 0.12))
    )
    for (const o of windows) casements(k, o, 3)
    k.box(0, B.eave - 0.02, 0.14, w, 0.1, 0.12, iron)
  })
  wall(k, foot, [B.l, join], [B.r, join], (w) => {
    pierced(k, -w / 2, w / 2, 2.4, top(w, B.eave, B.ridge), garden)
    lowGable(k, 0, w, B.eave, B.ridge)
  })
  wall(k, foot, [B.r, 23.76], [staircase.east - 0.05, 23.76], (w, base) => {
    pierced(
      k,
      -w / 2,
      w / 2,
      base,
      [
        [-w / 2, B.eave],
        [w / 2, B.eave + (w * 2 * (B.ridge - B.eave)) / (B.r - B.l)],
      ],
      garden
    )
  })
  for (const R of [A, B]) {
    const mid = (R.l + R.r) / 2,
      n = R === A ? south - 0.05 : 23.76,
      s = join + 0.18,
      d = (0.18 * (R.ridge - R.eave)) / (mid - R.l),
      outer = R === A ? 0.18 : 0
    roof(
      k,
      [
        [R.l - outer, R.eave - (outer ? d : 0), n],
        [R.l - outer, R.eave - (outer ? d : 0), s],
      ],
      [
        [mid, R.ridge, n],
        [mid, R.ridge, s],
      ],
      [
        [R.r + 0.18 - outer, R.eave - (outer ? 0 : d), n],
        [R.r + 0.18 - outer, R.eave - (outer ? 0 : d), s],
      ]
    )
    ridgeTiles(k, [mid, R.ridge + 0.01, n], [mid, R.ridge + 0.01, s])
  }
  // Lead valley between the first two roofs.
  k.box(A.r, A.eave + 0.09, (south + join) / 2, 0.4, 0.06, join - south + 0.2, lead)

  // The last range runs across the garden, with a wing towards the road.
  const eave = 2.55,
    ridge = 4.6,
    w1: Vec2 = [3.84, 33.81],
    e1: Vec2 = [12.88, 34.56],
    midW = (join + w1[1]) / 2,
    midE = (join + e1[1]) / 2
  wall(k, foot, [w1[0], join], w1, (w, base) => {
    const o: Window = { x: 0, w: 1.1, sill: 1.15, head: 2.35, lights: 2 }
    pierced(k, -w / 2, w / 2, base, top(w, eave, ridge), garden, [hole(o, 0.12)])
    casements(k, o, 2)
    lowGable(k, 0, w, eave, ridge)
  })
  wall(k, foot, e1, [e1[0], join], (w, base) => {
    pierced(k, -w / 2, w / 2, base, top(w, eave, ridge), garden)
    lowGable(k, 0, w, eave, ridge)
  })
  wall(k, foot, w1, [6.56, 33.95], (w, base) => {
    const o: Window = { x: 0, w: 1.3, sill: 1.15, head: 2.3, lights: 3 }
    pierced(k, -w / 2, w / 2, base, eave, garden, [hole(o, 0.12)])
    casements(k, o, 3)
  })
  wall(k, foot, [10.78, 34.4], e1, (w, base) => panel(k, -w / 2, w / 2, base, eave, 0, garden))
  wall(k, foot, [e1[0], join], [B.r, join], (w, base) => panel(k, -w / 2, w / 2, base, eave, 0, garden))
  roof(
    k,
    [
      [w1[0] - 0.18, eave - 0.18, w1[1] + 0.16],
      [e1[0] + 0.18, eave - 0.18, e1[1] + 0.16],
    ],
    [
      [w1[0] - 0.18, ridge, midW],
      [e1[0] + 0.18, ridge, midE],
    ],
    [
      [w1[0] - 0.18, eave - 0.18, join - 0.16],
      [e1[0] + 0.18, eave - 0.18, join - 0.16],
    ]
  )
  ridgeTiles(k, [w1[0] - 0.1, ridge + 0.01, midW], [e1[0] + 0.1, ridge + 0.01, midE])
  const l = 6.56,
    r = 10.78,
    end = 35.55,
    mid = (l + r) / 2,
    peak = 4.68
  wall(k, foot, [l, end], [r, end], (w, base) => {
    const o: Window = { x: 0, w: 1.7, sill: 1.15, head: 2.35, lights: 3 }
    pierced(k, -w / 2, w / 2, base, top(w, eave, peak), garden, [hole(o, 0.12)])
    casements(k, o, 3)
    lowGable(k, 0, w, eave, peak)
  })
  wall(k, foot, [l, 33.9], [l, end], (w, base) => panel(k, -w / 2, w / 2, base, eave, 0, garden))
  wall(k, foot, [r, end], [r, 34.3], (w, base) => panel(k, -w / 2, w / 2, base, eave, 0, garden))
  roof(
    k,
    [
      [l - 0.16, eave - 0.16, 32.6],
      [l - 0.16, eave - 0.16, end + 0.18],
    ],
    [
      [mid, peak, 32],
      [mid, peak, end + 0.18],
    ],
    [
      [r + 0.16, eave - 0.16, 32.6],
      [r + 0.16, eave - 0.16, end + 0.18],
    ]
  )
  ridgeTiles(k, [mid, peak + 0.01, 32.1], [mid, peak + 0.01, end + 0.1])
  // Slender stack with one tall pot, prominent from the college drive.
  const x = 6.7,
    z = 32.05
  k.box(x, 5.1, z, 0.62, 2.4, 0.62, garden)
  k.box(x, 6.36, z, 0.72, 0.13, 0.72, garden)
  k.box(x, 6.54, z, 0.86, 0.24, 0.86, darkBrick)
  k.box(x, 6.7, z, 0.96, 0.08, 0.96, darkBrick)
  k.cyl(x, 7.12, z, 0.13, 0.18, 0.8, '#a65f45', 10)
  k.cyl(x, 7.53, z, 0.11, 0.11, 0.01, dark, 10)

  // Glazed lobby on the drive, under a flat lead roof.
  const lobby: Vec2[] = [
    [staircase.west, 24.0],
    [-3.89, 24.56],
    [-3.89, 27.26],
    [-2.63, 27.97],
  ]
  for (let i = 1; i < lobby.length; i++)
    wall(k, foot, lobby[i - 1], lobby[i], (w, base) => {
      const n = i === 2 ? 3 : 1,
        o: Window = { x: 0, w: w - 0.44, sill: 0.95, head: 2.65, lights: n }
      pierced(k, -w / 2, w / 2, base, 2.95, garden, [hole(o, 0.12)])
      casements(k, o, n, 3)
      k.box(0, 3.0, 0.1, w + 0.24, 0.13, 0.32, iron)
    })
  for (const [p, q] of [
    [0, 1],
    [1, 2],
    [2, 3],
  ]) {
    const inner: Point = [-2.6, 3.35, 26],
      a = lobby[p],
      b = lobby[q]
    k.tri([a[0] - 0.14, 3.06, a[1]], [b[0] - 0.14, 3.06, b[1]], inner, sheet)
  }
}

// Dark blue-grey frames of the later rooms.
function casements(k: Kit, o: Window, across: number, down = 3) {
  const back = -0.1,
    h = o.head - o.sill,
    frame = '#59666d'
  panel(k, o.x - o.w / 2, o.x + o.w / 2, o.sill, o.head, back + 0.02, glass)
  for (let i = 0; i <= across; i++)
    k.box(o.x + (i / across - 0.5) * (o.w - 0.06), o.sill + h / 2, back + 0.05, 0.07, h, 0.07, frame)
  for (let i = 0; i < across; i++)
    k.box(o.x + ((i + 0.5) / across - 0.5) * o.w, o.sill + h / 2, back + 0.035, 0.024, h, 0.03, frame)
  for (let j = 0; j <= down; j++) {
    const edge = j % down === 0
    k.box(
      o.x,
      o.sill + 0.03 + (j / down) * (h - 0.06),
      back + 0.04,
      o.w,
      edge ? 0.07 : 0.024,
      edge ? 0.07 : 0.03,
      frame
    )
  }
  k.box(o.x, o.head + 0.11, 0.015, o.w + 0.3, 0.22, 0.05, 'brick:#d98a6c')
  k.box(o.x, o.sill - 0.05, 0.03, o.w + 0.2, 0.09, 0.14, garden)
}

export function gStaircase(k: Kit, site: Feature) {
  const foot = footing(k, site)
  inFrame(k, () => {
    tallBlock(k, foot)
    lowWings(k, foot)
  })
}
