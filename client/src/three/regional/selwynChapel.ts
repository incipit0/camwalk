import { rng } from '../../art/pixel'
import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import { rigid, type Kit } from '../kit'
import { spray } from '../XuGarden'
import { flowers, oldCourt } from './selwynCourt'
import { hedge } from './selwynIvy'
import {
  bar,
  both,
  cames,
  chapelBrick,
  chapelTile,
  cusp,
  cusped,
  dark,
  darkBrick,
  eachSide,
  fill,
  headAt,
  hood,
  iron,
  lead,
  sheet,
  leaf,
  light,
  niche,
  oak,
  pane,
  panel,
  parallel,
  pierced,
  pitch,
  prism,
  quad,
  railing,
  rake,
  shade,
  stone,
  sweep,
  toothing,
  weathered,
  weathering,
  type Light,
  type Point,
} from './selwynStone'

// The Chapel lies about four degrees off the grid. Work in its own frame:
// u runs east from the west wall, v runs south from the middle of the roof.
const turn = Math.atan(0.0713)
const origin: Vec2 = [-746.244, 337.015]
const half = 5.1,
  length = 31,
  east = 30.45
const eave = 10.98,
  ridge = 17.65,
  gutter = 4.72,
  gutterLevel = 11.42
// Middles of the buttresses and of the five windows between them.
const buttresses = [5.5, 10.12, 14.75, 19.38, 24]
export const chapelBays = [7.81, 12.44, 17.06, 21.69, 27]
export const chapelRidge = ridge
// Stone bands around the walls, buttresses and both west turrets.
const bands: [number, number][] = [
  [5.02, 0.22],
  [6.78, 0.22],
  [8.21, 0.23],
]

export function chapelPoint(u: number, v: number): Vec2 {
  const c = Math.cos(turn),
    s = Math.sin(turn)
  return [origin[0] + u * c - v * s, origin[1] + u * s + v * c]
}
export const roofLine = (v: number) => ridge - ((ridge - gutterLevel) * Math.abs(v)) / gutter

type Footing = (a: Vec2, b: Vec2) => number

const gableEdge = (rise: number, reach: number): Vec2[] => [
  [-reach, roofLine(reach) + rise],
  [0, ridge + rise],
  [reach, roofLine(reach) + rise],
]

// Three transomed lights under a pointed head. The arches, bars and levels
// here and in the great window were measured on the wall plane after
// squaring up the north-west view of June 2010.
// https://commons.wikimedia.org/wiki/File:Selwyn_College_Cambridge_Chapel_Exterior.jpg
// There the first and third windows carry upright panels in the middle and
// the second has flowing eyes. The other two follow the same alternation.
function traceried(k: Kit, o: Light, z: number, flowing: boolean, transom?: number) {
  const { x, w, sill, spring, rise } = o,
    r = w / 2,
    back = z - o.depth,
    face = back + 0.25
  const wide = w / 3,
    m = wide / 2,
    jamb = r - 0.11
  const top = (u: number) => spring + headAt(u / r, r, rise)
  fill(k, o, back + 0.05, pane)
  hood(k, parallel(o, -0.13), back + 0.16, 0.13, 0.2, stone)
  for (const s of both) {
    k.box(x + s * (r - 0.055), (sill + spring) / 2, back + 0.16, 0.13, spring - sill, 0.2, stone)
    const high = top(m)
    k.box(x + s * m, (sill + high) / 2, back + 0.15, 0.115, high - sill, 0.19, stone)
    k.box(x + s * m, (sill + high) / 2, back + 0.26, 0.05, high - sill, 0.05, stone)
    // Lead cames down the outer lights.
    k.box(x + s * wide, (sill + spring) / 2, back + 0.06, 0.018, spring - sill, 0.02, cames)
  }
  k.box(x, (sill + spring) / 2, back + 0.06, 0.018, spring - sill, 0.02, cames)
  if (transom)
    for (const i of [-1, 0, 1])
      cusped(k, x + i * wide, transom - 0.5, wide - 0.1, 0.46, back + 0.2, stone, 0.06)

  const at = (s: number, [u, y]: Vec2): Vec2 => [x + s * u, y]
  const line = (s: number, a: Vec2, p: Vec2, q: Vec2, b: Vec2, thick = 0.055, n = 5) =>
    bar(k, sweep(at(s, a), at(s, p), at(s, q), at(s, b), n), face, thick, 0.13)
  const thorn = (s: number, a: Vec2, b: Vec2, thick = 0.07) => cusp(k, at(s, a), at(s, b), thick, face)
  for (const s of both) {
    // A sub-arch leans out from the mullion to the main arch.
    const lean = m + 0.42
    line(s, [m, 9.02], [m + 0.02, 9.34], [m + 0.2, 9.58], [lean, top(lean) - 0.05], 0.07)
    // The ogee head of the outer light, with cusps.
    line(s, [jamb, 8.6], [jamb - 0.02, 8.86], [0.93, 8.92], [0.84, 9.16])
    line(s, [m, 8.62], [m + 0.05, 8.86], [0.75, 8.9], [0.84, 9.16])
    thorn(s, [jamb - 0.05, 8.84], [jamb - 0.22, 8.76])
    thorn(s, [m + 0.05, 8.82], [m + 0.22, 8.76])
    thorn(s, [0.94, 8.97], [0.9, 8.84], 0.06)
    thorn(s, [0.74, 8.96], [0.78, 8.84], 0.06)
    // Two eyes flow around its tip, one towards the mullion and one outwards.
    line(s, [m, 9.02], [m + 0.18, 9.1], [m + 0.54, 9.16], [m + 0.6, top(m + 0.6) - 0.06])
    line(s, [0.84, 9.16], [0.98, 9.2], [1.12, 9.12], [jamb, 8.9])
    thorn(s, [0.62, 9.12], [0.68, 9.26], 0.06)
    thorn(s, [0.6, 9.5], [0.7, 9.4], 0.06)
    thorn(s, [0.96, 9.3], [0.86, 9.38], 0.06)
    // Taller ogee over the middle light.
    line(s, [m, 8.8], [m - 0.02, 9.1], [0.12, 9.08], [0, 9.42], 0.065)
    thorn(s, [m - 0.05, 9.0], [m - 0.2, 8.9], 0.08)
    thorn(s, [0.17, 9.16], [0.12, 9.02], 0.06)
    if (flowing) {
      // Two leaning eyes cross below a pointed four-leaved one.
      line(s, [0, 9.42], [0.12, 9.6], [0.34, 9.58], [m, 9.86])
      line(s, [m, 9.3], [0.36, 9.46], [0.04, 9.6], [0, 9.8], 0.05)
      line(s, [0, 9.62], [0.3, 9.78], [0.3, 10], [0, top(0) - 0.05], 0.05)
      thorn(s, [0.21, 9.8], [0.08, 9.86], 0.08)
      thorn(s, [0.16, 10.02], [0.06, 9.94], 0.06)
      thorn(s, [0.3, 9.56], [0.26, 9.42], 0.06)
    }
  }
  if (!flowing) {
    // Upright panels in two tiers, with a thin moulded bar between them.
    const y = 9.58
    k.box(x, y, back + 0.19, wide - 0.1, 0.055, 0.14, stone)
    k.box(x, (9.4 + top(0)) / 2, back + 0.18, 0.05, top(0) - 9.4, 0.15, stone)
    for (const s of both) {
      const high = top(m / 2)
      k.box(x + (s * m) / 2, (9.2 + high) / 2, back + 0.18, 0.045, high - 9.2, 0.13, stone)
      for (const u of [0.25, 0.75]) cusped(k, x + s * u * m, 9.8, m / 2 - 0.05, 0.26, back + 0.21, stone, 0)
      cusped(k, x + s * 0.75 * m, 9.36, m / 2 - 0.05, 0.2, back + 0.21, stone, 0)
    }
  }
  if (transom) {
    k.box(x, transom, back + 0.17, w - 0.1, 0.11, 0.22, stone)
    k.box(x, transom + 0.06, back + 0.21, w - 0.1, 0.04, 0.26, stone)
    // A tiny embattled edge, as on the west front.
    for (let i = 0; i < 18; i++)
      k.box(x + (i - 8.5) * 0.142, transom + 0.105, back + 0.3, 0.07, 0.055, 0.05, stone)
  }
  // Iron saddle bars across the leaded lights.
  for (let y = sill + 0.42; y < spring; y += 0.42)
    if (!transom || Math.abs(y - transom) > 0.2) k.box(x, y, back + 0.062, w - 0.2, 0.018, 0.018, cames)
  // The sloping sill throws water clear of the string.
  weathering(k, x, w, sill - 0.2, sill + 0.02, z + 0.04, back + 0.06, weathered)
}

// Stepped brick, two sloping offsets and a narrow shaft above the parapet.
function buttress(k: Kit, x: number, base: number, wide = 0.65) {
  const stage = (low: number, high: number, d: number, w = wide, tint = 'brick:#d2ab99') =>
    k.box(x, (low + high) / 2, d / 2, w, high - low, d, tint)
  stage(base, 0.49, 1.02, wide + 0.2)
  weathering(k, x, wide + 0.2, 0.49, 0.75, 1.02, 0.9, weathered)
  stage(0.49, 4.62, 0.9)
  stage(1.36, 1.5, 0.96, wide + 0.12, weathered)
  weathering(k, x, wide + 0.12, 1.5, 1.68, 0.96, 0.88, weathered)
  stage(4.62, 4.72, 1, wide + 0.18, shade)
  weathering(k, x, wide + 0.18, 4.72, 4.88, 1, 0.82, weathered)
  stage(4.72, 6.78, 0.84)
  stage(5.02, 5.24, 0.85, wide + 0.02, stone)
  // The first offset and the narrower stage above it.
  stage(6.78, 7, 0.87, wide + 0.04, stone)
  weathering(k, x, wide + 0.02, 7, 7.42, 0.87, 0.58, weathered)
  stage(6.9, 8.21, 0.58)
  stage(8.21, 8.44, 0.6, wide + 0.04, stone)
  // An ogee gablet leans against the second offset.
  weathering(k, x, wide, 8.44, 9.72, 0.6, 0.26, weathered)
  k.tri([x - 0.27, 8.46, 0.61], [x + 0.27, 8.46, 0.61], [x, 9.1, 0.6], stone)
  for (const s of both) {
    k.rod(x + s * 0.27, 8.45, 0.62, x + s * 0.1, 8.78, 0.62, 0.04, stone, 6)
    k.rod(x + s * 0.1, 8.78, 0.62, x, 9.2, 0.62, 0.035, stone, 6)
    k.tri([x + s * 0.27, 8.46, 0.61], [x, 9.1, 0.6], [x + s * 0.27, 8.6, 0.55], weathered)
  }
  k.box(x, 8.66, 0.612, 0.2, 0.3, 0.02, shade)
  k.box(x, 9.27, 0.6, 0.13, 0.13, 0.13, stone, 0, Math.PI / 4, 0)
  stage(8.44, 11.43, 0.28, 0.46)
  k.box(x, eave + 0.08, 0.2, 0.52, 0.24, 0.46, weathered)
  k.box(x, eave + 0.05, 0.47, 0.24, 0.2, 0.16, weathered)
  k.box(x, 11.5, 0.12, 0.54, 0.13, 0.46, weathered)
  k.box(x, 11.66, 0.11, 0.46, 0.2, 0.38, stone)
  k.box(x, 11.79, 0.11, 0.54, 0.07, 0.46, weathered)
}

// Boarded oak, set back in its arch, with rows of iron studs.
export function boards(k: Kit, o: Light, z: number, leaves = 1) {
  fill(k, o, z, oak)
  const h = o.spring - o.sill,
    n = Math.max(4, Math.round(o.w / 0.19))
  for (let i = 1; i < n; i++) {
    const u = (i / n - 0.5) * o.w,
      top = o.spring + (o.rise ? headAt((2 * u) / o.w, o.w / 2, o.rise) : 0)
    k.box(o.x + u, (o.sill + top) / 2, z + 0.004, 0.014, top - o.sill, 0.012, '#3f2c1e')
  }
  for (let i = 0; i < n; i++)
    for (let j = 0; j < 7; j++) {
      const u = ((i + 0.5) / n - 0.5) * o.w
      k.box(o.x + u, o.sill + 0.22 + (j * (h - 0.1)) / 6, z + 0.012, 0.026, 0.026, 0.02, iron)
    }
  if (leaves === 2) k.box(o.x, (o.sill + o.spring) / 2 + 0.1, z + 0.014, 0.03, h + 0.2, 0.03, '#33241a')
  k.cyl(
    o.x + (leaves === 2 ? -0.12 : o.w * 0.34),
    o.sill + 1.05,
    z + 0.04,
    0.045,
    0.045,
    0.03,
    iron,
    8,
    Math.PI / 2
  )
}

/** A wrought lantern on a short bracket. */
export function lantern(k: Kit, x: number, y: number, z = 0.2) {
  k.box(x, y + 0.27, z / 2, 0.04, 0.04, z, railing)
  k.box(x, y, z, 0.17, 0.26, 0.17, 'glass:#c9c2a6')
  for (const s of both)
    for (const t of both) k.box(x + s * 0.085, y, z + t * 0.085, 0.022, 0.28, 0.022, railing)
  k.box(x, y - 0.14, z, 0.2, 0.03, 0.2, railing)
  k.cyl(x, y + 0.2, z, 0.03, 0.15, 0.13, railing, 4, 0, Math.PI / 4)
}

function lancet(k: Kit, x: number, sill: number, head: number, z = 0) {
  const o = light(x, 0.24, sill, head - 0.2, 0.2, 0.16)
  fill(k, o, z - 0.12, pane)
}

// The long walls mirror each other. In wall space u is measured from the
// west front, so a north face is laid out right to left.
function longWall(k: Kit, north: boolean, foot: Footing) {
  const X = (u: number) => (north ? -u : u)
  const v = north ? -half : half
  const west = foot(chapelPoint(1, v), chapelPoint(12, v)),
    low = foot(chapelPoint(12, v), chapelPoint(length, v))
  k.at(0, 0, v, north ? Math.PI : 0, () => {
    const door = light(X(2.95), 1.12, 0.05, 1.78, 0.56, 0.36)
    const windows = chapelBays.map((u, i) => light(X(u), 2.7, north && i === 4 ? 7.56 : 5.12, 8.42, 1.8, 0.5))
    const [l, r] = [X(1), X(length - 0.3)].sort((a, b) => a - b)
    // The ground falls along the wall. Keep one sheet per footing.
    const split = X(12)
    pierced(k, north ? l : split, north ? split : r, low, eave, chapelBrick, windows.slice(1), 0)
    pierced(k, north ? split : l, north ? r : split, west, eave, chapelBrick, [windows[0], door], 0)
    for (const [i, o] of windows.entries()) traceried(k, o, 0, i % 2 === 1, i === 4 && north ? undefined : 7.42)

    // Pointed relieving arches a brick proud of the wall. They spring behind
    // the buttresses, and the first dies into the west turret.
    const drop = 0.19,
      springing = 7.7,
      pier = 29.12
    const arches = [
      { x: X(2.98), w: 4.2 },
      ...chapelBays.map((u, i) => ({ x: X(u), w: i === 4 ? 4.24 : 4.2 })),
    ].map((a) => light(a.x, a.w, springing, springing, 2.75, drop, chapelBrick))
    k.at(0, 0, drop, 0, () => {
      const [a, b] = [X(0.8), X(length - 0.3)].sort((a, b) => a - b)
      pierced(k, a, b, springing, eave, chapelBrick, arches)
      arches.forEach((a, i) => {
        hood(k, parallel(a, -0.065), -0.02, 0.13, 0.09, 'brick:#dabaa3', 7)
        // Two more orders step back to each window.
        if (i) {
          hood(k, parallel(a, -0.19), -0.1, 0.12, 0.16, 'brick:#d2ab99', 7)
          for (const s of both)
            k.box(
              a.x + s * (a.w / 2 - 0.13),
              (springing + 4.88) / 2,
              -0.12,
              0.26,
              springing - 4.88,
              0.14,
              chapelBrick
            )
        }
      })
    })
    // The last pier comes down to the string beside the angle buttress.
    const edge = X((pier + 30.2) / 2),
      thick = 30.2 - pier
    k.box(edge, (4.88 + springing) / 2, drop / 2, thick, springing - 4.88, drop, chapelBrick)
    for (const [y, h] of bands) k.box(edge, y + h / 2, drop, thick, h, 0.03, stone)

    // Bands stop against the window jambs and the buttresses.
    for (const [y, h] of bands) {
      const ends = [1, ...chapelBays.flatMap((u, i) => (north && i === 4 && y < 7 ? [] : [u - 1.35, u + 1.35]))]
      ends.push(length - 0.3)
      for (let i = 0; i < ends.length; i += 2) {
        const a = X(ends[i]),
          b = X(ends[i + 1])
        k.box((a + b) / 2, y + h / 2, 0.004, Math.abs(b - a), h, 0.03, stone)
      }
    }
    // Moulded string below the windows, then the lower offsets.
    const mid = (l + r) / 2,
      w = r - l
    k.box(mid, 4.67, 0.06, w, 0.1, 0.16, shade)
    weathering(k, mid, w, 4.72, 4.88, 0.14, 0, weathered)
    const plinth = (a: number, b: number, base: number) => {
      const x = (X(a) + X(b)) / 2,
        d = b - a
      k.box(x, (base + 0.49) / 2, 0.055, d, 0.49 - base, 0.13, chapelBrick)
      weathering(k, x, d, 0.49, 0.75, 0.12, 0, weathered)
      k.box(x, 1.43, 0.03, d, 0.14, 0.08, weathered)
      weathering(k, x, d, 1.5, 1.68, 0.07, 0, weathered)
    }
    plinth(1, 2.2, west)
    plinth(3.7, 12, west)
    plinth(12, length - 0.3, low)

    for (const u of buttresses) buttress(k, X(u), u < 12 ? west : low)

    // Cornice, brick parapet and heavy coping, stopped by the shafts.
    k.box(mid, eave + 0.06, 0.2, w, 0.12, 0.24, shade)
    k.box(mid, eave + 0.16, 0.22, w, 0.08, 0.32, weathered)
    k.box(mid, 11.32, -0.03, w, 0.46, 0.34, chapelBrick)
    k.box(mid, 11.6, -0.03, w, 0.12, 0.46, weathered)
    k.box(mid, 11.72, -0.04, w, 0.14, 0.36, stone)
    k.cyl(mid, 11.8, -0.04, 0.09, 0.09, w, weathered, 8, 0, 0, Math.PI / 2)
    for (const u of chapelBays) k.box(X(u + 0.1), 11.86, 0.02, 0.2, 0.24, 0.3, weathered)
    // Lead gutter between the parapet and the first course of tiles.
    k.box(mid, gutterLevel - 0.06, -0.36, w, 0.06, 0.46, lead)

    // The small west door has a square label and a lantern over it.
    boards(k, door, -0.3)
    // Carved spandrels fill the square head above the arch.
    pierced(k, door.x - 0.74, door.x + 0.74, 1.78, 2.55, stone, [{ ...door, sill: 1.78, depth: 0 }], 0.03)
    hood(k, parallel(door, 0.005), 0.03, 0.09, 0.08, weathered, 5)
    hood(k, parallel(door, -0.1), -0.12, 0.09, 0.14, stone, 5)
    for (const s of both) {
      k.box(door.x + s * 0.65, 0.92, 0, 0.18, 1.74, 0.07, stone)
      k.box(door.x + s * 0.51, 0.92, -0.12, 0.09, 1.74, 0.14, stone)
      leaf(k, door.x + s * 0.55, 2.38, 0.05, 0.15)
      toothing(k, door.x + s * 0.75, s, 0.1, 1.8, 0.005)
      k.box(door.x + s * 0.93, 2.42, 0.08, 0.1, 0.56, 0.16, stone)
      k.box(door.x + s * 0.99, 2.12, 0.09, 0.2, 0.08, 0.18, stone)
    }
    k.box(door.x, 2.68, 0.09, 1.96, 0.1, 0.2, stone)
    k.box(door.x, 2.59, 0.05, 1.8, 0.08, 0.12, shade)
    k.box(door.x, 0.015, 0.16, 1.3, 0.09, 0.7, weathered)
    lantern(k, door.x, 2.98, 0.19)
    // Rainwater pipe in the corner beside the last buttress.
    if (!north) k.rod(X(29.7), low, 0.27, X(29.7), 10.9, 0.27, 0.055, iron)
  })
}

// Rows of leaves curl off the eight edges of each spirelet.
function crocketed(
  k: Kit,
  sides: number,
  x: number,
  z: number,
  low: number,
  high: number,
  a: number,
  rows: number
) {
  prism(k, sides, x, z, low, high, a, 0.06, weathered)
  const reach = a / Math.cos(Math.PI / sides)
  for (let i = 0; i < sides; i++) {
    const t = (2 * Math.PI * (i + 0.5)) / sides
    k.at(x, 0, z, t, () => {
      for (let j = 0; j < rows; j++) {
        const f = (j + 0.35) / rows,
          y = low + f * (high - low),
          r = reach + (0.06 - reach) * f,
          s = 0.72 + 0.28 * (1 - f)
        k.box(0, y + 0.02, r + 0.05 * s, 0.13 * s, 0.12 * s, 0.2 * s, weathered, -0.5)
        k.box(0, y + 0.11 * s, r + 0.15 * s, 0.16 * s, 0.13 * s, 0.12 * s, weathered, 0.6)
      }
    })
  }
}

function finial(k: Kit, x: number, z: number, y: number, h: number) {
  const s = h / 0.82
  prism(k, 4, x, z, y - 0.1 * s, y + 0.2 * s, 0.09 * s, 0.05 * s, weathered)
  k.box(x, y + 0.27 * s, z, 0.42 * s, 0.13 * s, 0.14 * s, weathered)
  k.box(x, y + 0.27 * s, z, 0.14 * s, 0.13 * s, 0.42 * s, weathered)
  k.box(x, y + 0.27 * s, z, 0.25 * s, 0.2 * s, 0.25 * s, weathered, 0, Math.PI / 4)
  prism(k, 4, x, z, y + 0.34 * s, y + 0.62 * s, 0.05 * s, 0.1 * s, weathered)
  prism(k, 4, x, z, y + 0.62 * s, y + 0.82 * s, 0.1 * s, 0.02 * s, weathered, true)
}

// Red brick shaft, vitrified upper stage, open stone lantern and spirelet.
function turret(k: Kit, z: number, base: number) {
  const x = 0.2,
    a = 1.17
  const ring = (low: number, high: number, b: number, c: number, tint: string) =>
    prism(k, 8, x, z, low, high, b, c, tint, b > c)
  ring(base, 0.49, a + 0.11, a + 0.11, chapelBrick)
  ring(0.49, 0.75, a + 0.11, a + 0.015, weathered)
  ring(0.7, 10.8, a, a, chapelBrick)
  ring(1.34, 1.46, a + 0.09, a + 0.09, weathered)
  ring(1.46, 1.54, a + 0.05, a + 0.05, stone)
  ring(1.54, 1.68, a + 0.05, a, weathered)
  for (const [y, h] of [[2.92, 0.23] as [number, number], ...bands]) ring(y, y + h, a + 0.012, a + 0.012, stone)
  ring(4.62, 4.72, a + 0.1, a + 0.12, shade)
  ring(4.72, 4.84, a + 0.12, a, weathered)

  // Slits light the stair. They step round the west sides as it climbs.
  eachSide(k, 8, x, z, a, (i) => {
    const slits = z < 0 ? { 5: [5.32], 6: [2.62, 7.3] } : { 5: [9.02], 6: [2.62, 7.3], 7: [5.32] }
    for (const y of (slits as Record<number, number[]>)[i] ?? []) {
      k.box(0, y + 0.46, 0.004, 0.13, 0.98, 0.02, dark)
      k.box(0, y + 0.98, 0.012, 0.44, 0.16, 0.05, stone)
      k.box(0, y - 0.05, 0.012, 0.32, 0.15, 0.05, stone)
      for (const s of both) k.box(s * 0.085, y + 0.46, 0.01, 0.035, 0.92, 0.03, chapelBrick)
    }
  })

  const b = a * 0.95
  ring(10.77, 10.87, a + 0.04, a + 0.12, shade)
  ring(10.87, 10.97, a + 0.12, a + 0.12, stone)
  ring(10.97, 11.34, a + 0.12, b - 0.02, weathered)
  ring(11.3, 14.18, b - 0.09, b - 0.09, darkBrick)
  ring(12.71, 12.92, b - 0.03, b - 0.03, stone)
  ring(14.15, 14.3, b + 0.03, b + 0.1, shade)
  ring(14.3, 14.64, b + 0.1, a * 0.87, weathered)
  const corner = (b - 0.05) / Math.cos(Math.PI / 8)
  for (let i = 0; i < 8; i++) {
    const t = (Math.PI * (2 * i + 1)) / 8,
      u = x + corner * Math.sin(t),
      v = z + corner * Math.cos(t)
    k.box(u, 12.73, v, 0.2, 2.86, 0.2, darkBrick, 0, t)
    k.box(u, 12.81, v, 0.215, 0.23, 0.215, stone, 0, t)
    k.box(u, 11.36, v, 0.24, 0.16, 0.24, stone, 0, t)
  }
  eachSide(k, 8, x, z, b - 0.09, (_i, w) => {
    const open = w - 0.18
    for (const y of [11.62, 13.08]) k.box(0, y + 0.33, 0.004, 0.075, 0.66, 0.02, dark)
    for (const s of [-1, 0, 1]) cusped(k, (s * open) / 3, 13.76, open / 3 - 0.02, 0.36, 0.05, darkBrick, 0)
    k.box(0, 12.68, 0.02, open, 0.07, 0.06, shade)
  })

  // The lantern has two small openings on every side.
  const c = a * 0.84
  ring(14.6, 15.8, c - 0.16, c - 0.16, dark)
  eachSide(k, 8, x, z, c, (_i, w) => {
    panel(k, -w / 2, w / 2, 14.6, 15.12, 0, stone)
    quad(k, [-w / 2, 15.12, 0], [w / 2, 15.12, 0], [w / 2, 15.12, -0.12], [-w / 2, 15.12, -0.12], weathered)
    k.box(w / 2, 15.2, -0.03, 0.17, 1.2, 0.17, stone, 0, Math.PI / 8)
    k.box(0, 15.2, 0.005, 0.07, 1.16, 0.09, stone)
    for (const s of both) {
      const u = (s * w) / 4 - s * 0.02
      cusped(k, u, 15.36, w / 2 - 0.12, 0.43, 0.02, stone, 0.05)
      // Tiny pierced crosses below the openings.
      k.box(u, 14.93, 0.003, 0.03, 0.17, 0.012, dark)
      k.box(u, 14.95, 0.003, 0.11, 0.03, 0.012, dark)
    }
  })
  ring(15.76, 15.86, c + 0.02, c + 0.13, shade)
  ring(15.86, 15.99, c + 0.13, c + 0.13, weathered)
  prism(k, 8, x, z, 15.985, 15.99, c + 0.13, c + 0.1, weathered, true)
  eachSide(k, 8, x, z, c + 0.06, (_i, w) => {
    // Ogee gablets fill the spaces between eight little pinnacles.
    k.at(0, 0, 0, 0, () => {
      k.tri([-w / 2 + 0.06, 15.99, 0], [w / 2 - 0.06, 15.99, 0], [0, 16.4, -0.05], weathered)
      for (const s of both) {
        k.rod(s * (w / 2 - 0.08), 16.02, 0.01, s * 0.1, 16.28, 0, 0.035, stone, 6)
        k.rod(s * 0.1, 16.28, 0, 0, 16.55, -0.03, 0.032, stone, 6)
      }
      k.box(0, 16.12, 0.003, 0.18, 0.16, 0.012, dark)
      k.box(0, 16.6, -0.03, 0.15, 0.13, 0.13, weathered, 0, 0, Math.PI / 4)
    })
    const post = w / 2 + 0.01
    k.box(post, 16.24, -0.01, 0.11, 0.55, 0.11, weathered, 0, Math.PI / 8)
    k.cyl(post, 16.7, -0.01, 0.01, 0.085, 0.42, weathered, 6)
    k.box(post, 16.5, -0.01, 0.17, 0.05, 0.17, weathered, 0, Math.PI / 8)
  })
  crocketed(k, 8, x, z, 15.99, 18.62, 0.76, 6)
  finial(k, x, z, 18.66, 0.82)
}

const west = light(0, 4.72, 4.74, 11.02, 2.3, 0.44)
export const westWindow = west

// Three glazed lights stand between blind panels of brick and stone. Above
// them flowing eyes, rows of narrow panels and a tall four-leaved eye fill the
// head, all in the places measured on the 2010 photograph.
function greatWindow(k: Kit) {
  const back = -west.depth
  const top = (x: number) => west.spring + headAt((2 * x) / west.w, west.w / 2, west.rise)
  const post = (x: number, low: number, w: number, d: number, high = top(x) - 0.03) =>
    k.box(x, (low + high) / 2, back + d / 2, w, high - low, d, stone)
  fill(k, west, back, 'stone:#d5ccbb')
  for (const s of [-1, 0, 1]) {
    const x = s * 0.94,
      w = s ? 0.7 : 0.78
    const sill = 6.98
    panel(k, x - w / 2, x + w / 2, sill, 11.72, back + 0.02, pane)
    for (const u of [-1, 0, 1]) k.box(x + (u * w) / 4, 9.05, back + 0.028, 0.014, 4.1, 0.014, cames)
    for (let y = 7.25; y < 11; y += 0.3) k.box(x, y, back + 0.029, w, 0.014, 0.014, cames)
    // Brick infilling below the glass, bonded into the stone.
    panel(k, x - w / 2, x + w / 2, 4.74, 6.6, back + 0.02, chapelBrick)
    k.box(x, 5.13, back + 0.02, w, 0.22, 0.03, stone)
    for (const t of both) toothing(k, x + (t * w) / 2, -t, 5.3, 6.3, back + 0.01)
  }
  for (const s of both) {
    const x = s * 1.97,
      w = 0.58
    for (const [low, high] of [
      [4.74, 6.5],
      [7, 8.35],
      [9.05, 10.3],
    ]) {
      panel(k, x - w / 2, x + w / 2, low, high, back + 0.02, chapelBrick)
      k.box(x, high - 0.75, back + 0.022, 0.07, 0.86, 0.015, dark)
      for (const t of both)
        toothing(k, x + (t * w) / 2, -t, low + (low < 5 ? 0.5 : 0.08), high - 0.1, back + 0.01)
    }
    k.box(x, 5.13, back + 0.02, w, 0.22, 0.03, stone)
    post(s * 1.46, 4.74, 0.3, 0.32)
    post(s * 1.46, 4.74, 0.13, 0.42)
    post(s * 0.475, 4.74, 0.15, 0.24)
    post(s * 0.475, 4.74, 0.06, 0.32)
    k.box(s * 2.3, (4.74 + 11.05) / 2, back + 0.2, 0.13, 6.32, 0.36, stone)
  }
  // Two tiers of crocketed canopies, then taller heads for the glass.
  const centres = [-1.97, -0.94, 0, 0.94, 1.97]
  for (const x of centres) {
    const w = Math.abs(x) > 1.5 ? 0.62 : x ? 0.76 : 0.82
    for (const y of [6.36, 8.18]) {
      cusped(k, x, y, w, 0.58, back + 0.17, stone, 0.08)
      k.box(x, y + 0.45, back + 0.2, 0.1, 0.1, 0.07, stone, 0, 0, Math.PI / 4)
      for (const s of both)
        k.rod(x + s * w * 0.42, y + 0.1, back + 0.2, x, y + 0.42, back + 0.2, 0.03, stone, 6)
    }
  }
  const face = back + 0.22
  /** Mirrored curves about the middle of a light. The first side faces out. */
  const pair = (x: number, lines: [Vec2, Vec2, Vec2, Vec2][], thick = 0.05) => {
    for (const s of both)
      for (const points of lines) {
        const [a, p, q, b] = points.map(([u, y]): Vec2 => [x + s * u, y])
        bar(k, sweep(a, p, q, b), face, thick, 0.14)
      }
  }
  const thorns = (x: number, list: [Vec2, Vec2][], thick = 0.07) => {
    for (const s of both)
      for (const [[a, b], [c, d]] of list) cusp(k, [x + s * a, b], [x + s * c, d], thick, face)
  }
  // Dark glass cut to a pointed eye, with four cusps between its leaves.
  const eye = (x: number, low: number, high: number, reach: number) => {
    const h = high - low,
      curve: [Vec2, Vec2, Vec2, Vec2] = [
        [0, low],
        [reach, low + h * 0.22],
        [reach, low + h * 0.72],
        [0, high],
      ]
    const edge = sweep(...curve, 8)
    for (const s of both)
      for (let i = 1; i < edge.length; i++) {
        const p: Point = [x + s * edge[i - 1][0], edge[i - 1][1], back + 0.03],
          q: Point = [x + s * edge[i][0], edge[i][1], back + 0.03]
        const c: Point = [x, low + h * 0.5, back + 0.03]
        if (s > 0) k.tri(c, p, q, pane)
        else k.tri(c, q, p, pane)
      }
    pair(x, [curve], 0.055)
    thorns(
      x,
      [
        [
          [edge[3][0], edge[3][1]],
          [edge[3][0] * 0.42, edge[3][1] + h * 0.06],
        ],
        [
          [edge[6][0], edge[6][1]],
          [edge[6][0] * 0.42, edge[6][1] - h * 0.07],
        ],
      ],
      reach * 0.3
    )
  }
  const narrow = (x: number, w: number) => {
    // Four slim blind panels with pointed heads.
    panel(k, x - w / 2, x + w / 2, 11.7, 12.14, back + 0.04, 'stone:#a99e8b')
    for (const u of [-1, 0, 1]) k.box(x + (u * w) / 4, 11.9, back + 0.13, 0.04, 0.46, 0.16, stone)
    for (const u of [-1.5, -0.5, 0.5, 1.5])
      cusped(k, x + (u * w) / 4, 11.95, w / 4 - 0.03, 0.2, back + 0.2, stone, 0)
  }
  for (const x of [-0.94, 0.94]) {
    pair(x, [
      [
        [0.38, 10.7],
        [0.37, 10.98],
        [0.1, 10.94],
        [0, 11.3],
      ],
      // Two eyes stand on the shoulders of the ogee.
      [
        [0.38, 11.24],
        [0.38, 11.5],
        [0.28, 11.58],
        [0.19, 11.72],
      ],
      [
        [0, 11.24],
        [0, 11.5],
        [0.1, 11.58],
        [0.19, 11.72],
      ],
    ])
    k.box(x, 11.5, back + 0.14, 0.045, 0.44, 0.15, stone)
    thorns(x, [
      [
        [0.33, 10.92],
        [0.19, 10.8],
      ],
      [
        [0.15, 11.0],
        [0.1, 10.85],
      ],
      [
        [0.36, 11.42],
        [0.24, 11.36],
      ],
      [
        [0.03, 11.46],
        [0.13, 11.4],
      ],
    ])
    narrow(x, 0.76)
    eye(x, 12.14, 12.76, 0.23)
    for (const s of both) {
      const u = x + s * 0.23,
        high = top(u) - 0.05
      k.box(u, (12.14 + high) / 2, back + 0.13, 0.04, high - 12.14, 0.15, stone)
      const v = x + s * 0.31
      cusped(k, v, Math.min(12.52, top(v + 0.07 * Math.sign(v)) - 0.22), 0.13, 0.18, back + 0.18, stone, 0)
    }
  }
  pair(
    0,
    [
      [
        [0.4, 10.7],
        [0.39, 11.02],
        [0.1, 10.98],
        [0, 11.42],
      ],
      [
        [0.4, 11.02],
        [0.38, 11.42],
        [0.2, 11.63],
        [0, 11.63],
      ],
    ],
    0.055
  )
  thorns(0, [
    [
      [0.35, 10.94],
      [0.2, 10.8],
    ],
    [
      [0.15, 11.04],
      [0.1, 10.87],
    ],
    [
      [0.34, 11.36],
      [0.24, 11.28],
    ],
    [
      [0.17, 11.56],
      [0.14, 11.42],
    ],
  ])
  narrow(0, 0.8)
  eye(0, 12.12, 13.22, 0.5)
  for (const s of both) {
    // Blind flowing tracery fills the haunches beside the main mullions.
    const x = s * 1.95
    pair(x, [
      [
        [0.35, 10.26],
        [0.34, 10.52],
        [0.1, 10.48],
        [0, 10.86],
      ],
      [
        [0.35, 10.7],
        [0.34, 10.98],
        [0.2, 11.15],
        [0, 11.15],
      ],
      [
        [0, 11.15],
        [0.24, 11.2],
        [0.36, 11.4],
        [0.14, 11.68],
      ],
      [
        [0, 11.36],
        [0.02, 11.5],
        [0.06, 11.6],
        [0.14, 11.68],
      ],
    ])
    k.box(x, 10.98, back + 0.13, 0.045, 0.36, 0.15, stone)
    thorns(x, [
      [
        [0.31, 10.48],
        [0.17, 10.36],
      ],
      [
        [0.15, 10.55],
        [0.1, 10.4],
      ],
      [
        [0.31, 10.94],
        [0.18, 10.9],
      ],
      [
        [0.17, 11.1],
        [0.12, 10.98],
      ],
      [
        [0.25, 11.36],
        [0.14, 11.4],
      ],
    ])
    // The sub-arch leans from the mullion to the main arch.
    const lean = ([u, y]: Vec2): Vec2 => [s * u, y]
    bar(
      k,
      sweep(lean([1.56, 11.1]), lean([1.56, 11.6]), lean([1.72, 11.95]), lean([2.0, 12.02])),
      face + 0.05,
      0.09,
      0.2
    )
  }

  // Transoms with a row of tiny battlements.
  for (const [y, h] of [
    [6.9, 0.12],
    [8.85, 0.14],
  ]) {
    k.box(0, y, back + 0.17, 4.6, h, 0.32, stone)
    k.box(0, y + h / 2, back + 0.2, 4.6, 0.04, 0.36, weathered)
    if (y > 8)
      for (let i = 0; i < 38; i++) k.box(-2.22 + i * 0.12, y + 0.15, back + 0.32, 0.07, 0.11, 0.06, stone)
  }
  hood(k, parallel(west, -0.15), back + 0.2, 0.15, 0.34, stone, 9)
}

// Blind panels, canopied niches and small patches of brick fill the gable.
function westGable(k: Kit) {
  pierced(k, -3.2, 3.2, 11.02, gableEdge(0.1, 3.2), stone, [{ ...west, sill: 11.02 }])
  hood(k, parallel(west, 0.01), 0.02, 0.2, 0.16, stone, 9)
  hood(k, parallel(west, 0.21), 0.09, 0.17, 0.26, weathered, 9)
  for (const s of both) {
    // The hood sweeps up in an ogee and ends in a leaf.
    k.rod(s * 0.72, 13.44, 0.13, s * 0.22, 13.66, 0.14, 0.09, weathered, 6)
    k.rod(s * 0.22, 13.66, 0.14, 0, 14.02, 0.14, 0.075, weathered, 6)
    k.box(s * 2.66, 11, 0.12, 0.26, 0.24, 0.24, weathered)
  }
  // Behind the hood tip, before the ribs start.
  const arch = (x: number) => west.spring + headAt((2 * x) / (west.w + 0.6), west.w / 2 + 0.3, west.rise + 0.24)
  const rib = (x: number, w: number, d: number) => {
    const low = Math.abs(x) < 2.6 ? arch(Math.abs(x)) + 0.06 : 11.1,
      high = roofLine(x) - 0.02
    k.box(x, (low + high) / 2, d / 2, w, high - low, d, stone)
  }
  for (const s of both) {
    for (const x of [0.48, 1.42, 2.36]) {
      rib(s * x, 0.17, 0.1)
      rib(s * x, 0.07, 0.16)
    }
    rib(s * 2.82, 0.08, 0.1)
  }
  // Niche bases, canopies and the panels which rise to the coping.
  for (const x of [-0.95, 0, 0.95]) {
    const y = x ? 14.0 : 14.18,
      w = x ? 0.72 : 0.76,
      canopy = x ? 14.98 : 15.5
    prism(k, 8, x, 0.1, y - 0.12, y, 0.07, 0.27, weathered)
    prism(k, 8, x, 0.1, y, y + 0.1, 0.28, 0.28, stone, true)
    prism(k, 8, x, 0.05, y - 0.4, y - 0.12, 0.05, 0.09, stone)
    panel(k, x - w / 2, x + w / 2, y + 0.1, canopy + 0.4, 0.012, 'stone:#d3cab9')
    cusped(k, x, canopy, w, 0.56, 0.13, stone, 0.09)
    for (const s of both) {
      k.rod(x + s * w * 0.42, canopy + 0.02, 0.15, x, canopy + 0.5, 0.17, 0.04, weathered, 6)
      leaf(k, x + s * w * 0.27, canopy + 0.29, 0.17, 0.12, weathered, -s * 0.7)
    }
    k.box(x, canopy + 0.56, 0.16, 0.13, 0.17, 0.1, weathered, 0, 0, Math.PI / 4)
    // Paired lights over each canopy, cut short by the slope outside.
    for (const s of both) {
      const u = x + s * w * 0.25,
        clear = roofLine(Math.abs(u) + w * 0.24) - 0.05,
        foot = canopy + 0.6
      if (clear - foot > 0.42) niche(k, u, foot, clear, w / 2 - 0.04, 0.01, 0.06)
    }
  }
  for (const s of both) {
    // Brick and stone alternate beside the arch.
    const x = s * 1.89
    panel(k, x - 0.33, x + 0.33, 13.52, 14.12, 0.012, chapelBrick)
    for (const t of both) k.box(x + t * 0.27, t * s > 0 ? 13.68 : 13.95, 0.02, 0.14, 0.18, 0.03, stone)
    cusped(k, x, 14.12, 0.72, 0.5, 0.11, stone, 0.08)
    for (const t of both) k.rod(x + t * 0.3, 14.16, 0.13, x, 14.58, 0.14, 0.035, weathered, 6)
    k.box(x, 14.62, 0.13, 0.11, 0.11, 0.08, weathered, 0, 0, Math.PI / 4)
    const y = s * 2.6
    for (const [low, high] of [
      [11.45, 11.85],
      [12.15, 12.6],
      [12.9, 13.2],
    ])
      panel(k, y - 0.16, y + 0.16, low, high, 0.012, chapelBrick)
    cusped(k, y, 13.25, 0.34, 0.36, 0.09, stone, 0.06)
    // The coping sits on the gable. Its outer moulding catches the light.
    rake(k, s * 3.1, roofLine(3.1) + 0.2, 0, ridge + 0.2, 0.17, -0.07, 0.62, weathered)
    rake(k, s * 3.1, roofLine(3.1) + 0.02, 0, ridge + 0.02, 0.17, 0.05, 0.34, stone)
    rake(k, s * 3.1, roofLine(3.1) - 0.13, 0, ridge - 0.13, 0.1, 0.06, 0.24, stone)
  }
  gableCross(k, ridge + 0.36, -0.05)
}

function gableCross(k: Kit, y: number, z: number) {
  prism(k, 4, 0, z, y - 0.28, y, 0.2, 0.11, weathered)
  k.cyl(0, y + 0.07, z, 0.1, 0.13, 0.14, weathered, 8)
  k.box(0, y + 0.62, z, 0.12, 1.02, 0.12, weathered)
  k.box(0, y + 0.72, z, 0.78, 0.12, 0.12, weathered)
  for (let i = 0; i < 4; i++) {
    const t = (i * Math.PI) / 2,
      u = 0.41 * Math.cos(t),
      v = 0.41 * Math.sin(t)
    k.box(u, y + 0.72 + v, z, 0.17, 0.17, 0.1, weathered, 0, 0, Math.PI / 4)
    k.box(u * 0.66, y + 0.72 + v * 0.66, z, i % 2 ? 0.28 : 0.09, i % 2 ? 0.09 : 0.28, 0.08, weathered)
  }
}

// An ogee door between crocketed pinnacles, under a small gabled porch.
function porch(k: Kit, base: number) {
  const front = 0.86,
    wide = 1.42
  const shoulder = 3.56,
    apex = 4.36
  const door = light(0, 1.76, 0.1, 1.86, 0.92, 0.42)
  for (const s of both) {
    // Side walls and stone roof.
    k.box(s * (wide - 0.06), (base + shoulder) / 2, front / 2 - 0.04, 0.2, shoulder - base, front, stone)
    k.box(s * (wide + 0.03), 0.3, front / 2, 0.2, 0.6 - base, front + 0.06, chapelBrick)
    k.box(s * (wide + 0.04), 0.66, front / 2, 0.18, 0.14, front + 0.08, weathered)
    k.box(s * (wide + 0.05), 1.9, front / 2 - 0.06, 0.1, 0.1, front, weathered)
    k.box(s * (wide + 0.05), shoulder - 0.16, front / 2 - 0.06, 0.16, 0.12, front, weathered)
    const a: Point = s > 0 ? [wide + 0.05, shoulder, front] : [0, apex, front],
      b: Point = s > 0 ? [wide + 0.05, shoulder, 0] : [0, apex, 0],
      c: Point = s > 0 ? [0, apex, 0] : [-wide - 0.05, shoulder, 0],
      d: Point = s > 0 ? [0, apex, front] : [-wide - 0.05, shoulder, front]
    quad(k, a, b, c, d, weathered, [
      [0, 0],
      [front, 0],
      [front, 1.7],
      [0, 1.7],
    ])
    rake(k, s * wide, shoulder + 0.02, 0, apex + 0.02, 0.13, front + 0.02, 0.24, weathered)
    rake(k, s * wide, shoulder - 0.14, 0, apex - 0.14, 0.08, front + 0.03, 0.12, stone)
    // Small battlements step up the slope.
    for (let i = 0; i < 6; i++) {
      const f = (i + 0.6) / 6.4
      k.box(
        s * wide * (1 - f),
        shoulder + (apex - shoulder) * f + 0.13,
        front - 0.02,
        0.13,
        0.13,
        0.2,
        weathered,
        0,
        0,
        -s * 0.51
      )
    }
    // Slim buttress, niche work and pinnacle.
    const x = s * 1.44
    k.box(x, 0.29, front + 0.04, 0.33, 0.62, 0.33, chapelBrick)
    k.box(x, 0.66, front + 0.04, 0.37, 0.14, 0.37, weathered)
    k.box(x, 1.32, front + 0.04, 0.25, 1.24, 0.25, stone)
    k.box(x, 1.97, front + 0.04, 0.33, 0.1, 0.33, weathered)
    k.box(x, 2.75, front + 0.03, 0.19, 1.5, 0.19, stone)
    for (const y of [2.3, 2.62]) leaf(k, x, y, front + 0.13, 0.2)
    prism(k, 4, x, front + 0.1, 2.8, 3.16, 0.13, 0.02, weathered)
    k.box(x, 3.56, front + 0.04, 0.29, 0.1, 0.29, weathered)
    k.box(x, 3.93, front + 0.03, 0.19, 0.7, 0.19, stone)
    k.at(x, 0, front + 0.03, 0, () => {
      crocketed(k, 4, 0, 0, 4.28, 4.92, 0.1, 3)
      k.box(0, 5, 0, 0.16, 0.12, 0.16, weathered, 0, Math.PI / 4)
      k.box(0, 5.1, 0, 0.06, 0.16, 0.06, weathered)
    })
    // The ogee label rises from the arch into the middle finial.
    k.rod(s * 0.62, 2.62, front + 0.07, s * 0.2, 2.98, front + 0.07, 0.06, weathered, 6)
    k.rod(s * 0.2, 2.98, front + 0.07, 0, 3.5, front + 0.07, 0.05, weathered, 6)
    for (const [u, y] of [
      [0.98, 2.34],
      [0.8, 2.6],
      [0.56, 2.78],
      [0.32, 2.97],
    ])
      leaf(k, s * u, y, front + 0.11, 0.17, weathered, -s * 0.5)
    // Blind panels fill the triangle beside it.
    for (const [u, low, high] of [
      [0.22, 3.2, 3.98],
      [0.47, 2.98, 3.85],
      [0.72, 2.8, 3.72],
      [0.97, 2.56, 3.58],
      [1.2, 2.42, 3.45],
    ])
      niche(k, s * u, low, high, 0.21, front, 0.06)
  }
  k.at(0, 0, front, 0, () => {
    pierced(
      k,
      -wide,
      wide,
      base,
      [
        [-wide, shoulder],
        [0, apex],
        [wide, shoulder],
      ],
      stone,
      [door]
    )
    boards(k, door, -0.34, 2)
    // Orders of mouldings frame the oak.
    for (const [w, z, t] of [
      [1.9, 0.05, 0.1],
      [1.68, -0.09, 0.08],
      [1.52, -0.2, 0.07],
    ]) {
      hood(k, parallel(door, (w - t - door.w) / 2), z, t, 0.12, t > 0.09 ? weathered : stone, 7)
      for (const s of both)
        k.box(s * (w / 2), (door.sill + door.spring) / 2, z, t, door.spring - door.sill, 0.12, stone)
    }
  })
  k.box(0, 3.9, front + 0.09, 0.09, 1.2, 0.09, weathered)
  k.box(0, 4.62, front + 0.08, 0.2, 0.16, 0.18, weathered, 0, 0, Math.PI / 4)
  k.box(0, 4.86, front + 0.08, 0.12, 0.3, 0.12, weathered)
  k.box(0, 0.03, front + 0.02, 2.1, 0.1, 0.9, weathered)
}

function westFront(k: Kit, foot: Footing) {
  const base = foot(chapelPoint(0, -3), chapelPoint(0, 3))
  k.at(0, 0, 0, -Math.PI / 2, () => {
    const slits = [-2.5, -1.95, 1.95, 2.5].map((x) => light(x, 0.24, 1.55, 2.7, 0.2, 0.16))
    pierced(k, -3.2, 3.2, base, 11.02, chapelBrick, [west, ...slits])
    for (const o of slits) {
      lancet(k, o.x, o.sill, 2.9)
      k.box(o.x, 1.47, 0.02, 0.5, 0.15, 0.09, stone)
    }
    for (const s of both) {
      k.box(s * 2.32, 3.1, 0.06, 1.6, 0.1, 0.16, weathered)
      k.box(s * 2.32, 3.0, 0.02, 1.6, 0.12, 0.07, stone)
      k.box(s * 2.3, 0.24, 0.05, 1.8, 0.5 - base, 0.13, chapelBrick)
      weathering(k, s * 2.3, 1.8, 0.49, 0.75, 0.12, 0, weathered)
      for (const [y, h] of bands) k.box(s * 2.8, y + h / 2, 0.004, 0.84, h, 0.03, stone)
      toothing(k, s * 2.36, s, 5.3, 10.8, 0.01)
    }
    // Deep sloping sill over the porch.
    k.box(0, 4.44, 0.14, 6.2, 0.09, 0.34, shade)
    weathering(k, 0, 6.2, 4.48, 4.86, 0.31, -0.32, weathered)
    greatWindow(k)
    westGable(k)
    porch(k, base)
  })
  for (const s of both) turret(k, s * 4.3, base)
}

// Four-square brick turrets finish the angle buttresses at the garden end.
function eastTurret(k: Kit, v: number) {
  const x = east,
    a = 0.56
  const ring = (low: number, high: number, b: number, c: number, tint: string) =>
    prism(k, 4, x, v, low, high, b, c, tint, b > c)
  ring(10.5, 14, a, a, chapelBrick)
  ring(11.9, 12.14, a + 0.1, a + 0.01, weathered)
  ring(12.86, 13.12, a + 0.02, a + 0.02, stone)
  eachSide(k, 4, x, v, a, () => {
    for (const s of both) k.box(s * 0.2, 13.5, 0.004, 0.15, 0.7, 0.03, dark)
    panel(k, -a, a, 13.86, 14.32, 0.02, stone)
    for (const s of both) cusped(k, s * 0.24, 13.92, 0.34, 0.36, 0.05, stone, 0.04, dark)
  })
  ring(14.3, 14.42, a + 0.03, a + 0.13, shade)
  ring(14.42, 14.6, a + 0.13, a + 0.13, weathered)
  prism(k, 4, x, v, 14.6, 14.75, a + 0.13, a + 0.02, weathered)
  crocketed(k, 4, x, v, 14.7, 16.25, a, 5)
  finial(k, x, v, 16.3, 0.8)
}

const eastLight = light(0, 4.3, 5.55, 9.85, 2.7, 0.44)
export const eastWindow = eastLight

function eastFront(k: Kit, foot: Footing) {
  const base = foot(chapelPoint(length, -half), chapelPoint(length, half))
  k.at(length, 0, 0, Math.PI / 2, () => {
    pierced(
      k,
      -half,
      half,
      base,
      [
        [-half, roofLine(half) + 0.1],
        [0, ridge + 0.1],
        [half, roofLine(half) + 0.1],
      ],
      chapelBrick,
      [eastLight]
    )
    const back = -eastLight.depth,
      r = eastLight.w / 2,
      step = eastLight.w / 5
    const top = (x: number) => eastLight.spring + headAt(x / r, r, eastLight.rise)
    fill(k, eastLight, back + 0.04, pane)
    hood(k, parallel(eastLight, 0.01), 0.08, 0.2, 0.22, weathered, 9)
    hood(k, parallel(eastLight, -0.14), back + 0.15, 0.14, 0.2, stone, 9)
    for (let i = 1; i < 5; i++) {
      const x = (i - 2.5) * step,
        high = top(x) - 0.04
      k.box(x, (eastLight.sill + high) / 2, back + 0.15, 0.12, high - eastLight.sill, 0.2, stone)
    }
    for (let i = 0; i < 5; i++) {
      const x = (i - 2) * step,
        y = 9.35 + (i === 2 ? 0.24 : i % 4 ? 0.12 : 0)
      cusped(k, x, 7.32, step - 0.1, 0.5, back + 0.2, stone, 0.06)
      cusped(k, x, y, step - 0.1, 0.64, back + 0.2, stone, 0.06)
      for (const s of both) {
        const u = x + (s * step) / 4,
          high = Math.min(top(x - step / 2), top(x + step / 2)) - 0.1
        if (high - y > 1.2) cusped(k, u, y + 1.02, step / 2 - 0.07, 0.4, back + 0.19, stone, 0.05)
        if (high - y > 1.75) cusped(k, u, y + 1.5, step / 2 - 0.07, 0.36, back + 0.19, stone, 0.05)
      }
      const high = top(x) - 0.05
      if (high > y + 0.7) k.box(x, (y + 0.6 + high) / 2, back + 0.14, 0.06, high - y - 0.6, 0.15, stone)
    }
    k.box(0, 7.87, back + 0.16, eastLight.w - 0.1, 0.12, 0.22, stone)
    for (let y = 6; y < 9.6; y += 0.42) k.box(0, y, back + 0.05, eastLight.w - 0.2, 0.018, 0.018, cames)
    weathering(k, 0, eastLight.w, 5.32, 5.6, 0.06, back + 0.06, weathered)

    // Stone courses cross the wall and stop at the tracery.
    const band = (y: number, h: number) => {
      const edge = y > 12.6 ? 0 : y > 9.85 ? r * 0.72 : y > 5.5 ? r + 0.02 : 0
      const w = Math.min(half, y > gutterLevel ? ((ridge + 0.1 - y) * gutter) / (ridge - gutterLevel) : half)
      if (!edge) return k.box(0, y + h / 2, 0.004, 2 * w - 0.12, h, 0.03, stone)
      for (const s of both) k.box((s * (edge + w)) / 2, y + h / 2, 0.004, w - edge, h, 0.03, stone)
    }
    for (const [y, h] of [...bands, [2.92, 0.23], [10.9, 0.24], [12.98, 0.24], [14.75, 0.24]] as [
      number,
      number,
    ][])
      band(y, h)
    k.box(0, 4.67, 0.06, 2 * half, 0.1, 0.16, shade)
    weathering(k, 0, 2 * half, 4.72, 4.88, 0.14, 0, weathered)
    k.box(0, (base + 0.49) / 2, 0.055, 2 * half, 0.49 - base, 0.13, chapelBrick)
    weathering(k, 0, 2 * half, 0.49, 0.75, 0.12, 0, weathered)
    for (const s of both) {
      rake(k, s * (half - 0.1), roofLine(half - 0.1) + 0.2, 0, ridge + 0.2, 0.17, -0.14, 0.6, weathered)
      rake(k, s * (half - 0.1), roofLine(half - 0.1) + 0.03, 0, ridge + 0.03, 0.14, 0.02, 0.26, stone)
      angleButtress(k, s * 4.55, base)
    }
    gableCross(k, ridge + 0.36, -0.12)
  })
  for (const s of both) {
    // The pair facing the long walls meets the same corner.
    k.at(0, 0, s * half, s > 0 ? 0 : Math.PI, () => angleButtress(k, s > 0 ? east : -east, base))
    eastTurret(k, s * 4.54)
  }
}

function angleButtress(k: Kit, x: number, base: number) {
  const w = 0.86
  const stage = (low: number, high: number, d: number, tint = chapelBrick, more = 0) =>
    k.box(x, (low + high) / 2, d / 2, w + more, high - low, d, tint)
  stage(base, 0.49, 1.02, chapelBrick, 0.16)
  weathering(k, x, w + 0.16, 0.49, 0.75, 1.02, 0.88, weathered)
  stage(0.49, 4.62, 0.9)
  stage(4.62, 4.72, 1, shade, 0.14)
  weathering(k, x, w + 0.14, 4.72, 4.88, 1, 0.8, weathered)
  stage(4.72, 6.95, 0.82)
  stage(5.02, 5.24, 0.83, stone, 0.02)
  stage(6.78, 7, 0.85, stone, 0.04)
  // The lower gablet, then a taller slope into the turret.
  weathering(k, x, w, 7, 8.05, 0.84, 0.5, weathered)
  k.tri([x - 0.32, 7.02, 0.85], [x + 0.32, 7.02, 0.85], [x, 7.72, 0.84], stone)
  for (const s of both) {
    k.rod(x + s * 0.32, 7.02, 0.86, x + s * 0.12, 7.4, 0.86, 0.045, stone, 6)
    k.rod(x + s * 0.12, 7.4, 0.86, x, 7.85, 0.86, 0.04, stone, 6)
  }
  stage(7, 10.2, 0.5)
  stage(8.21, 8.44, 0.52, stone, 0.03)
  stage(10.02, 10.24, 0.53, stone, 0.04)
  weathering(k, x, w, 10.24, 12.1, 0.52, 0.02, weathered)
}

// The vestry lies in the angle beyond the last buttress. A low gable
// rises over its pointed window and a polygonal corner turret stops the parapet.
function vestry(k: Kit, foot: Footing) {
  const l = 23.44,
    r = 31.05,
    out = -9.4,
    top = 6.35,
    middle = 27.35
  const north = foot(chapelPoint(l, out), chapelPoint(r, out)),
    side = foot(chapelPoint(l, out), chapelPoint(l, -half))
  const base = Math.min(north, side)
  const crown = 7.06,
    parapet: Vec2[] = [
      [-r, 6.86],
      [-middle - 1.72, 6.86],
      [-middle, 7.86],
      [-middle + 1.72, 6.86],
      [-l, 6.86],
    ]
  k.at(0, 0, out, Math.PI, () => {
    const o = light(-middle, 1.98, 2.55, 5.05, 1.2, 0.36)
    pierced(k, -r, -l, base, parapet, chapelBrick, [o])
    const back = -o.depth,
      step = o.w / 3
    fill(k, o, back + 0.05, pane)
    hood(k, parallel(o, -0.09), back + 0.14, 0.12, 0.18, stone)
    hood(k, parallel(o, 0.05), 0.03, 0.18, 0.1, 'brick:#dabaa3', 7)
    for (const s of both) {
      const x = o.x + (s * step) / 2,
        high = o.spring + headAt(step / o.w, o.w / 2, o.rise) - 0.03
      k.box(x, (o.sill + high) / 2, back + 0.14, 0.11, high - o.sill, 0.18, stone)
      k.box(
        o.x + s * (o.w / 2 - 0.05),
        (o.sill + o.spring) / 2,
        back + 0.14,
        0.12,
        o.spring - o.sill,
        0.18,
        stone
      )
      toothing(k, o.x + (s * o.w) / 2, s, o.sill, o.spring, 0.006)
      // The gable has its own coping over a lower dripstone.
      rake(k, o.x + s * 1.72, 6.9, o.x, 7.92, 0.13, -0.06, 0.42, weathered)
      rake(k, o.x + s * 1.72, 5.86, o.x, 6.9, 0.12, 0.09, 0.2, shade)
    }
    for (const x of [-step, 0, step]) {
      cusped(k, o.x + x, 3.72, step - 0.1, 0.42, back + 0.19, stone, 0.05)
      cusped(k, o.x + x, 4.9 + (x ? 0 : 0.2), step - 0.1, 0.56, back + 0.19, stone, 0.05)
    }
    k.box(o.x, 4.2, back + 0.15, o.w - 0.1, 0.11, 0.2, stone)
    weathering(k, o.x, o.w, 2.35, 2.6, 0.06, back + 0.05, weathered)
    for (const [a, b] of [
      [-r, -middle - 1.72],
      [-middle + 1.72, -l],
    ]) {
      const x = (a + b) / 2,
        w = b - a
      k.box(x, 6.92, -0.06, w, 0.13, 0.42, weathered)
      k.box(x, 5.84, 0.08, w, 0.11, 0.2, shade)
      k.box(x, 5.68, 0.004, w, 0.2, 0.03, stone)
    }
    for (const x of [-r + 1.05, -l - 0.6]) k.box(x, 6.42, 0.03, 0.5, 0.36, 0.08, stone)
    for (const [a, b] of [
      [-r, o.x - o.w / 2 - 0.02],
      [o.x + o.w / 2 + 0.02, -l],
    ])
      k.box((a + b) / 2, 4.22, 0.004, b - a, 0.24, 0.03, stone)
    k.box((-l - r) / 2, (base + 0.49) / 2, 0.05, r - l, 0.49 - base, 0.12, chapelBrick)
    weathering(k, (-l - r) / 2, r - l, 0.49, 0.72, 0.11, 0, weathered)
    k.rod(-l - 0.22, base, 0.09, -l - 0.22, 5.7, 0.09, 0.05, iron)
    k.box(-l - 0.22, 5.78, 0.12, 0.26, 0.24, 0.2, iron)
  })
  // Returns to the long wall and to the garden.
  const depth = -half - out
  const mid = -half - depth / 2
  for (const [u, yaw] of [
    [l, -Math.PI / 2],
    [r, Math.PI / 2],
  ]) {
    k.at(u, 0, mid, yaw, () => {
      const o = light(0, 1.1, 2.55, 4.4, 0.52, 0.3)
      pierced(k, -depth / 2, depth / 2, base, 6.86, chapelBrick, [o])
      fill(k, o, -0.26, pane)
      k.box(0, 3.65, -0.2, 0.1, 2.3, 0.14, stone)
      for (const s of both) {
        cusped(k, s * 0.27, 4.3, 0.46, 0.5, -0.14, stone, 0.05)
        toothing(k, (s * o.w) / 2, s, o.sill, o.spring, 0.006)
      }
      weathering(k, 0, 1.2, 2.36, 2.58, 0.06, -0.24, weathered)
      k.box(0, 6.92, -0.06, depth, 0.13, 0.42, weathered)
      k.box(0, 5.84, 0.08, depth, 0.11, 0.2, shade)
      for (const s of both) k.box(s * (depth / 4 + 0.3), 4.22, 0.004, depth / 2 - 0.62, 0.24, 0.03, stone)
      k.box(0, (base + 0.49) / 2, 0.05, depth, 0.49 - base, 0.12, chapelBrick)
      weathering(k, 0, depth, 0.49, 0.72, 0.11, 0, weathered)
    })
  }
  // Grey metal falls both ways from a low ridge behind the gable.
  const z0 = out + 0.3,
    z1 = -half
  for (const s of both) {
    const eaves = s > 0 ? r - 0.28 : l + 0.28
    const a: Point = [eaves, top, s > 0 ? z1 : z0],
      b: Point = [eaves, top, s > 0 ? z0 : z1],
      c: Point = [middle, crown + 0.32, s > 0 ? z0 : z1],
      d: Point = [middle, crown + 0.32, s > 0 ? z1 : z0]
    pitch(k, a, b, c, d, sheet)
  }
  // The inside of the gabled parapet is seen from above.
  k.at(0, 0, out + 0.26, 0, () =>
    pierced(k, l, r, top - 0.1, parapet.map(([x, y]): Vec2 => [-x, y]).reverse(), chapelBrick)
  )
  const [x, z] = [r - 0.15, out + 0.12]
  prism(k, 8, x, z, base, 0.49, 0.78, 0.78, chapelBrick)
  prism(k, 8, x, z, 0.49, 0.75, 0.78, 0.68, weathered)
  prism(k, 8, x, z, 0.7, 6.8, 0.68, 0.68, chapelBrick)
  prism(k, 8, x, z, 4.22, 4.46, 0.69, 0.69, stone)
  prism(k, 8, x, z, 5.78, 5.9, 0.72, 0.8, shade, false)
  prism(k, 8, x, z, 6.8, 6.98, 0.78, 0.78, weathered, true)
  eachSide(k, 8, x, z, 0.62, () => {
    k.box(0, 7.16, 0, 0.34, 0.36, 0.2, chapelBrick)
    k.box(0, 7.38, 0, 0.4, 0.09, 0.28, weathered)
  })
}

function roof(k: Kit) {
  const l = -0.1,
    r = length - 0.12
  for (const s of both) {
    const a: Point = [s > 0 ? l : r, gutterLevel, s * gutter],
      b: Point = [s > 0 ? r : l, gutterLevel, s * gutter],
      c: Point = [s > 0 ? r : l, ridge, 0],
      d: Point = [s > 0 ? l : r, ridge, 0]
    pitch(k, a, b, c, d, chapelTile)
  }
  for (let u = 0.35; u < length - 0.4; u += 0.45)
    k.cyl(u + 0.22, ridge + 0.015, 0, 0.12, 0.12, 0.435, chapelTile, 8, 0, 0, Math.PI / 2)
}

// Lyon’s garden wall runs to the Lodge from the first south buttress. The
// 2014 panorama leaves the two doors west of it in full view.
function gardenWall(k: Kit, site: Feature) {
  const a = chapelPoint(5.75, half + 0.85),
    b: Vec2 = [-740.93, 348.45]
  const w = Math.hypot(b[0] - a[0], b[1] - a[1])
  const base = k.scope === 'building' ? 0 : wallProfile(a, b, foundationLevel(site), -0.12).base
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]) + Math.PI, () => {
    // Seen from the court the wall faces west. Leave its arch open.
    const gate = light(-w * 0.22, 1.05, base, 1.72, 0.52, 0.34, chapelBrick)
    pierced(k, -w / 2, w / 2, base, 2.45, chapelBrick, [gate], 0.17)
    k.at(0, 0, 0, Math.PI, () =>
      pierced(k, -w / 2, w / 2, base, 2.45, chapelBrick, [{ ...gate, x: -gate.x, depth: 0 }], 0.17)
    )
    k.box(0, 2.5, 0, w, 0.12, 0.46, weathered)
    k.box(0, 2.62, 0, w, 0.14, 0.3, chapelBrick)
    hood(k, { ...gate, w: gate.w }, 0.18, 0.2, 0.06, 'brick:#dabaa3')
    // A plain empty niche and a low iron gate.
    const x = w * 0.22
    k.box(x, 1.62, 0.175, 0.62, 0.92, 0.03, shade)
    hood(k, { x, w: 0.5, spring: 1.95, rise: 0.3 }, 0.2, 0.1, 0.08, stone, 5)
    for (const s of both) k.box(x + s * 0.3, 1.55, 0.2, 0.1, 0.84, 0.08, stone)
    k.box(x, 1.1, 0.23, 0.8, 0.1, 0.16, stone)
    for (let i = 0; i < 8; i++) k.box(gate.x - 0.44 + i * 0.126, 0.62, 0, 0.018, 1.2, 0.018, railing)
    for (const y of [0.16, 1.1]) k.box(gate.x, y, 0, 1, 0.035, 0.03, railing)
  })
}

// Clipped evergreen shrubs and two stone urns, as on the court side in 2014.
function planting(k: Kit) {
  const random = rng(1895)
  const spot = (u: number, v: number, paint: () => void) => {
    const [x, z] = chapelPoint(u, v)
    rigid(k, k.ground(x, z), () => k.at(x, 0, z, -turn - Math.PI / 2, paint))
  }
  for (const s of both) {
    // Between the porch and each turret. In 2008 and 2010 they were clipped
    // blocks as tall as the door. By July 2014 they had been cut back to this.
    // https://www.geograph.org.uk/photo/980576
    spot(-1.05, s * 2.42, () => hedge(k, 1895 + s, [1.8, 1.95, 1.5], { square: 3, loose: 0.05 }))
    spot(-1.5, s * 4.9, () => {
      k.box(0, 0.05, 0, 0.42, 0.12, 0.42, weathered)
      k.box(0, 0.36, 0, 0.3, 0.52, 0.3, stone)
      k.box(0, 0.65, 0, 0.4, 0.07, 0.4, weathered)
      k.cyl(0, 0.76, 0, 0.07, 0.13, 0.16, stone, 10)
      k.cyl(0, 0.96, 0, 0.23, 0.09, 0.26, stone, 12)
      k.cyl(0, 1.11, 0, 0.28, 0.24, 0.07, weathered, 12)
      spray(k, random, [0, 1.12, 0], 0.26, ['#8fb261', '#7ea056', '#a4c273'], 9)
      flowers(k, random, [0, 1.2, 0], 0.26, 34, ['#7a3f8f', '#a63d66', '#6a4aa0', '#c0558a'])
    })
  }
}

export function selwynChapel(k: Kit, site: Feature) {
  const ground = foundationLevel(site)
  const foot: Footing = (a, b) => (k.scope === 'building' ? 0 : wallProfile(a, b, ground, -0.12).base)
  k.at(origin[0], 0, origin[1], -turn, () => {
    longWall(k, true, foot)
    longWall(k, false, foot)
    westFront(k, foot)
    eastFront(k, foot)
    vestry(k, foot)
    roof(k)
  })
  gardenWall(k, site)
  if (k.scope === 'district') planting(k)
  oldCourt(k)
}
