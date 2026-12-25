import type { Feature, Vec2 } from '../../geo'
import { foundationLevel, wallProfile } from '../foundations'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { walkHeight } from '../walkHeight'
import { churchyard } from '../regional/stGilesYard'
import {
  brick,
  buttress,
  crest,
  dial,
  glaze,
  hood,
  iron,
  lancet,
  lancetWall,
  lead,
  ochre,
  pale,
  shaft,
  slope,
  wheel,
  type Lancet,
} from '../regional/stGilesMasonry'
import { panel, sheet } from './botolphMasonry'
import type { BuildingDetail } from './types'

// St Giles’ Church, rebuilt in 1875 by T. and F. Healey of Bradford. There
// is no tower. The nave ends in a steep gable towards Castle Street with a
// clock over two very long lancets, and the bells hang outside it under a
// lead hood. The aisle end with the plank door is on the north side.
// https://historicengland.org.uk/listing/the-list/list-entry/1331828
// https://www.geograph.org.uk/photo/7068358 (west front, June 2021)
// https://www.geograph.org.uk/photo/6252637 (west front and bells, August 2019)
// https://www.geograph.org.uk/photo/492485 (south side, July 2007)
// https://www.geograph.org.uk/photo/783899 (east end, April 2008)
// https://cambridge2000.com/cambridge2000/html/0003/P3260339.html (south aisle, March 2000)
//
// Plan positions run u metres north-east along the south aisle and d metres
// north-west behind it. Heights follow the 2019 laser survey. The ridges are
// sharper than its one-metre cells, so they stand a little above them.
const west = 0.9,
  south = 4.3,
  north = 14.9,
  middle = 9.6,
  naveEast = 24.8,
  east = 35.7
const eaves = 12.8,
  ridge = 20,
  chancelRidge = 18.8,
  chancelEaves = 12,
  chancelMiddle = 9.4
const aisleTop = 7.8,
  aisleEaves = 4.6
const bell = 'metal:#6b8679'
const sides = [-1, 1]
type Plan = [number, number]
type Grade = (x: number) => number

function details(k: Kit, site: Feature) {
  const [a, b] = site.points
  const w = length(a, b),
    U = [(b[0] - a[0]) / w, (b[1] - a[1]) / w]
  const map = ([u, d]: Plan): Vec2 => [a[0] + u * U[0] - d * U[1], a[1] + u * U[1] + d * U[0]]
  const level = foundationLevel(site)
  // Walls run left to right as seen from outside. Those that rise from a
  // lower roof start at a given height instead of following the ground.
  return (from: Plan, to: Plan, paint: (w: number, base: number, grade: Grade) => void, foot?: number) => {
    const p: Vec2 = [from[0], -from[1]],
      q: Vec2 = [to[0], -to[1]]
    const s = map(from),
      t = map(to),
      span = length(p, q)
    const district = k.scope !== 'building'
    const base = foot ?? (district ? wallProfile(s, t, level, -0.12).base : -0.12)
    const grade = (x: number) => {
      if (!district) return 0
      const f = x / span + 0.5,
        n = [-(t[1] - s[1]) / span, (t[0] - s[0]) / span]
      return walkHeight(s[0] + f * (t[0] - s[0]) + n[0] * 0.5, s[1] + f * (t[1] - s[1]) + n[1] * 0.5) - level
    }
    k.at((p[0] + q[0]) / 2, 0, (p[1] + q[1]) / 2, yawOf(p, q), () => paint(span, base, grade))
  }
}

function strip(k: Kit, w: number, y: number, h = 0.13, z = 0.03, tint = ochre) {
  k.box(0, y, z / 2, w, h, z + 0.06, tint)
}
function plinth(k: Kit, w: number, base: number, top: number) {
  k.box(0, (base + top) / 2, 0.04, w, top - base, 0.12, brick)
  k.box(0, top + 0.03, 0.045, w + 0.02, 0.09, 0.15, ochre)
}

// The rounded ochre hoods of the clerestory stand on shafts. The wide pier
// of each pair carries a narrow blind arch between the two windows.
function shafted(k: Kit, o: Lancet) {
  const r = o.w / 2
  hood(k, o.x, o.spring, r, o.rise, 0.17, 0, 0.07, ochre)
  hood(k, o.x, o.spring, r + 0.17, o.rise + 0.19, 0.15, 0, 0.13, 'stone:#bf9a62')
  for (const s of sides) {
    k.box(o.x + s * (r + 0.1), (o.sill + o.spring) / 2, 0.006, 0.2, o.spring - o.sill, 0.03, ochre)
    shaft(k, o.x + s * (r + 0.17), o.sill, o.spring - 0.02)
  }
  k.box(o.x, o.sill - 0.06, 0.05, o.w + 0.86, 0.12, 0.17, ochre)
}

function clerestory(k: Kit, w: number, base: number, fromWest: (u: number) => number) {
  const rows = [
    [4.25],
    [8.3, 10.8],
    [14.6, 17.05],
    [20.5, 22.9],
  ]
  const windows = rows.flat().map((u) => lancet(fromWest(u), 1.16, 8.5, 11.75, 0.26, 0.9))
  lancetWall(k, w, base, eaves, windows)
  for (const o of windows) shafted(k, o)
  for (const row of rows.slice(1)) {
    const x = (fromWest(row[0]) + fromWest(row[1])) / 2,
      o = windows[0]
    hood(k, x, o.spring, 0.2, 0.42, 0.13, 0, 0.09, ochre, 4)
    panel(k, x, (o.sill + o.spring) / 2, 0.012, 0.42, o.spring - o.sill, 'stock:#b7ae97')
  }
  // Alternate courses of ochre tie the capitals together across the piers.
  for (const u of [1.65, 6.3, 12.7, 18.8]) {
    k.box(fromWest(u), 10.72, 0.01, 1.35, 0.26, 0.03, ochre)
    k.box(fromWest(u + 0.12), 9.3, 0.01, 0.8, 0.24, 0.03, ochre)
  }
  strip(k, w, 8.32, 0.1, 0.05)
  strip(k, w, eaves - 0.12, 0.16, 0.09, pale)
  k.box(0, eaves - 0.6, 0.49, w + 0.1, 0.13, 0.15, iron)
  for (const u of [6.2, 12.6, 18.7]) k.cyl(fromWest(u), 10.3, 0.1, 0.055, 0.055, 5, '#6f8896', 8)
}

function gable(k: Kit, half: number, y: number, top: number, tint = brick, x = 0) {
  k.tri([x - half, y, 0], [x + half, y, 0], [x, top, 0], tint)
}
function verge(k: Kit, half: number, y: number, top: number, x = 0, w = 0.3, tint = pale) {
  const run = Math.hypot(half, top - y)
  for (const s of sides)
    k.box(
      x + (s * half) / 2,
      (y + top) / 2 + 0.03,
      -w / 2 + 0.05,
      run + 0.1,
      0.12,
      w,
      tint,
      0,
      0,
      -s * Math.atan2(top - y, half)
    )
}

// The Castle Street front. Local X is measured from the axis of the nave.
function westFront(k: Kit, w: number, base: number, grade: Grade) {
  const windows = sides.map((s) => lancet(s * 2.35, 1.3, 4.65, 12.35, 0.42, 1.15))
  const door = lancet(-2.72, 1.24, base, 2.32, 0.5, 0.62)
  lancetWall(k, w, base, eaves, windows, [door], 0.42, '#857d68')
  gable(k, w / 2, eaves, ridge)
  verge(k, w / 2, eaves, ridge)
  k.box(0, ridge + 0.13, -0.08, 0.34, 0.42, 0.3, ochre)
  for (const { x, w, spring, rise, sill } of windows) {
    // Two orders of moulded brick and a worn stone at each end of the sill.
    hood(k, x, spring, w / 2, rise, 0.12, 0, 0.025, 'stock:#aaa28a')
    hood(k, x, spring, w / 2 + 0.12, rise + 0.13, 0.14, 0, 0.06, 'stock:#b8af97')
    for (const s of sides) {
      k.box(x + s * (w / 2 + 0.05), (sill + spring) / 2, 0.004, 0.1, spring - sill, 0.024, 'stock:#aaa28a')
      k.box(x + s * (w / 2 + 0.13), sill + 0.1, 0.012, 0.3, 0.32, 0.04, ochre)
    }
  }
  dial(k, 0, 13.65, 0.82)
  // Three ordinary put-log stones above the clock.
  for (const x of [-0.95, 0, 0.95]) k.box(x, 17.35, 0.004, 0.2, 0.24, 0.02, pale)

  const foot = grade(-2.7)
  buttress(k, -4.62, 1.72, base, [
    { proj: 0.92, top: 6.35, slope: 0.5 },
    { proj: 0.6, top: 9.2, slope: 1 },
  ], { quoins: 1, plinth: 0.95 })
  buttress(k, 4.6, 1.38, base, [
    { proj: 0.92, top: 6.35, slope: 0.5 },
    { proj: 0.6, top: 9.2, slope: 1 },
  ], { quoins: 1, plinth: 0.8 })
  buttress(k, 0.34, 1.32, base, [{ proj: 0.92, top: 9.05, slope: 0.9 }], { plinth: 0.8 })
  // Bell frame. A lead roof leans from the wall over the buttress and
  // reaches out on its south side, where two bells hang one over the other.
  const x = 0.82
  k.box(x, 9.4, 0.72, 2.72, 0.07, 1.98, lead, 0.72)
  for (let i = 0; i <= 6; i++) k.box(x - 1.33 + i * 0.443, 9.45, 0.75, 0.045, 0.06, 1.98, '#a4aaad', 0.72)
  for (const z of [0.12, 1.2]) {
    k.box(1.6, 8.62 + (z < 1 ? 0.55 : 0), z, 1.24, 0.13, 0.13, '#4c4136')
    k.box(2.14, 8.9 + (z < 1 ? 0.2 : 0), z, 0.11, 0.7, 0.11, '#4c4136')
  }
  k.box(1.56, 8.75, 0.66, 0.12, 0.12, 1.2, '#4c4136')
  k.rod(1.56, 8.7, 0.66, 1.56, 7.1, 0.66, 0.025, iron, 6)
  for (const y of [7.92, 7.12]) {
    k.ball(1.56, y + 0.24, 0.66, 0.23, 0.12, 0.23, bell)
    k.cyl(1.56, y + 0.07, 0.66, 0.24, 0.29, 0.36, bell, 14)
    k.cyl(1.56, y - 0.2, 0.66, 0.29, 0.42, 0.2, bell, 14)
    k.cyl(1.56, y - 0.32, 0.66, 0.42, 0.42, 0.05, bell, 14)
  }
  // Blue boarded door in its brick arch, up one worn step.
  const top = 2.32
  hood(k, door.x, door.spring, 0.62, door.rise, 0.26, 0, 0.03, 'stock:#aaa28a')
  k.box(door.x, (foot + top) / 2 + 0.06, -0.44, 1.24, top - foot, 0.07, '#2f62a8')
  for (let i = -3; i <= 3; i++) k.box(door.x + i * 0.172, (foot + top) / 2, -0.402, 0.014, top - foot, 0.012, '#234b84')
  for (const y of [foot + 0.42, top - 0.72]) k.box(door.x - 0.1, y, -0.395, 0.84, 0.05, 0.02, iron)
  k.box(door.x + 0.42, foot + 1.08, -0.385, 0.05, 0.16, 0.05, iron)
  k.box(door.x + 0.12, (base + foot + 0.13) / 2, 0.24, 2.3, foot + 0.13 - base, 1.42, pale)
}

// The lean-to end of the north aisle stands a little behind the nave gable.
function northAisleEnd(k: Kit, w: number, base: number, grade: Grade) {
  const x = 0.1,
    foot = grade(x)
  const o = lancet(x, 1.16, 3.1, 5.72, 0.3, 0.86)
  lancetWall(k, w, base, 4.35, [])
  // Above the eaves the wall follows the roof. Fill it in level pieces that
  // stop at the window and close the sloping top with one long triangle.
  const h = 4.35,
    y = aisleTop + 0.12
  k.tri([-w / 2, h, 0], [w / 2, h, 0], [w / 2, y, 0], brick)
  // The window sits proud of this uncut wall inside a deep moulded frame.
  k.box(o.x, (o.sill + o.spring) / 2, 0.02, o.w, o.spring - o.sill, 0.05, 'leaded:#4b545b')
  glaze(k, { ...o, depth: -0.058 }, 'leaded:#4b545b', { bars: 0.36 })
  shafted(k, o)
  strip(k, w, 3.02, 0.13, 0.05)
  const run = Math.hypot(w, y - h)
  k.box(0, (h + y) / 2 + 0.05, -0.1, run + 0.1, 0.14, 0.36, ochre, 0, 0, Math.atan2(y - h, w))
  // The plank door has a heavy ashlar frame with a flat lintel.
  for (const s of sides) k.box(x + s * 0.76, (base + 2.35) / 2, 0.1, 0.42, 2.35 - base, 0.24, pale)
  k.box(x, 2.6, 0.1, 1.98, 0.52, 0.26, pale)
  k.box(x, (foot + 2.34) / 2, 0.02, 1.12, 2.34 - foot, 0.07, '#55402f')
  for (let i = -2; i <= 2; i++) k.box(x + i * 0.2, (foot + 2.34) / 2, 0.06, 0.016, 2.34 - foot, 0.012, '#3b2c21')
  k.box(x, (base + foot + 0.1) / 2, 0.36, 1.5, foot + 0.1 - base, 0.6, pale)
  plinth(k, w, base, 0.7)
  buttress(k, -w / 2 + 0.62, 1.1, base, [{ proj: 0.86, top: 2.85, slope: 1.15 }], { quoins: 1, plinth: 0.7 })
}

// Lancets in threes between gabled buttresses. One arcade of hoods runs
// from shaft to shaft, with small roundels in the band under the eaves.
function aisle(k: Kit, w: number, base: number, groups: number[][], piers: number[], sill: number, plain = false) {
  const windows = groups.flat().map((x) => lancet(x, 0.92, sill, sill + 2.28, 0.24, 0.78))
  lancetWall(k, w, base, aisleEaves + 0.06, windows, [], 0.36)
  for (const o of windows) {
    hood(k, o.x, o.spring, 0.46, o.rise, 0.14, 0, 0.06, ochre)
    hood(k, o.x, o.spring, 0.6, o.rise + 0.16, 0.13, 0, 0.11, 'stone:#bf9a62')
  }
  for (const group of groups) {
    const ends = [group[0] - 0.8, ...group.slice(1).map((x, i) => (x + group[i]) / 2), group.at(-1)! + 0.8]
    for (const x of ends) shaft(k, x, sill, windows[0].spring - 0.05, 0.085)
  }
  strip(k, w, sill - 0.12, 0.17, 0.09, pale)
  strip(k, w, aisleEaves - 0.06, 0.26, 0.09, pale)
  plinth(k, w, base, Math.max(base + 0.4, sill - 1.3))
  if (!plain)
    for (const group of groups)
      for (const x of group.slice(1).map((x, i) => (x + group[i]) / 2))
        k.cyl(x, aisleEaves - 0.42, 0.02, 0.16, 0.16, 0.09, pale, 12, Math.PI / 2)
  for (const x of piers)
    if (plain)
      buttress(k, x, 0.95, base, [
        { proj: 0.72, top: 2.5, slope: 0.5 },
        { proj: 0.46, top: 3.75, slope: 0.7 },
      ])
    else gabled(k, x, base, sill - 1.2)
  k.box(0, aisleEaves - 0.27, plain ? 0.36 : 0.74, w, 0.12, 0.13, iron)
}

function gabled(k: Kit, x: number, base: number, foot: number) {
  const w = 1.22,
    p = 0.72,
    y = aisleEaves + 0.05,
    top = 6.55
  buttress(k, x, w, base, [{ proj: p + 0.22, top: 2.35, slope: 0.34 }], { plinth: foot })
  k.box(x, (2.3 + y) / 2, p / 2, w, y - 2.3, p, brick)
  // Two bands of ochre ashlar, as at the back of the lawn.
  for (const [v, h, z] of [
    [1.25, 0.62, p + 0.22],
    [3.55, 0.78, p],
  ])
    k.box(x, v, z / 2 + 0.006, w + 0.02, h, z, ochre)
  // Its little gable runs back until the aisle slates cover it.
  k.at(x, 0, p, 0, () => {
    k.tri([-w / 2, y, 0], [w / 2, y, 0], [0, top, 0], ochre)
    const back = 3.4,
      run = Math.hypot(w / 2, top - y)
    for (const s of sides)
      k.box((s * w) / 4, (y + top) / 2 + 0.02, 0.08 - back / 2, run + 0.16, 0.1, back, 'stone:#a4987f', 0, 0, -s * Math.atan2(top - y, w / 2))
    k.box(0, y - 0.03, -0.1, w + 0.16, 0.14, 0.5, pale)
  })
}

function porch(k: Kit, wall: ReturnType<typeof details>) {
  const axis = 3.42,
    half = 2.52,
    low = 2.95,
    high = 7.3
  wall([west, -0.15], [west + 2 * half, -0.15], (w, base, grade) => {
    const arch = lancet(0, 1.9, base, 3.05, 0.62, 1.35)
    lancetWall(k, w, base, low, [], [{ ...arch, head: low, rise: low - arch.spring }])
    gable(k, half, low, high)
    verge(k, half + 0.16, low - 0.24, high + 0.12, 0, 0.3, pale)
    hood(k, 0, arch.spring, 0.95, low - arch.spring, 0.2, 0, 0.08, ochre)
    hood(k, 0, arch.spring, 1.15, low - arch.spring + 0.22, 0.17, 0, 0.14, 'stone:#bf9a62')
    for (const s of sides) {
      shaft(k, s * 1.12, base, arch.spring - 0.04, 0.09, 0.1)
      buttress(k, s * (half - 0.34), 0.62, base, [{ proj: 0.42, top: 1.5, slope: 0.6 }])
      for (const y of [-0.3, 0.35, 1]) k.box(s * (half - 0.34), y, 0.42, 0.64, 0.24, 0.03, ochre)
    }
    // Iron-bound inner doors in the shadow of the entrance.
    const foot = grade(0)
    k.box(0, (foot + low) / 2, -0.6, 1.9, low - foot, 0.05, '#3a2b22')
    for (let i = -4; i <= 4; i++) k.box(i * 0.21, (foot + low) / 2, -0.57, 0.014, low - foot, 0.02, '#261c17')
    for (const y of [foot + 0.5, foot + 1.9]) k.box(0, y, -0.56, 1.7, 0.06, 0.02, iron)
    k.box(0, (base + foot + 0.1) / 2, -0.1, 1.9, foot + 0.1 - base, 1, pale)
    k.cyl(0, 5.05, 0.01, 0.3, 0.3, 0.1, ochre, 16, Math.PI / 2)
    k.cyl(0, 5.05, 0.025, 0.2, 0.2, 0.1, '#343a40', 16, Math.PI / 2)
    k.box(0, high + 0.32, -0.1, 0.12, 0.62, 0.12, pale)
    k.box(0, high + 0.42, -0.1, 0.42, 0.12, 0.11, pale)
  })
  wall([west, south], [west, -0.15], (w, base) => {
    const windows = [-0.95, 0.95].map((x) => lancet(x, 0.42, 0.65, 2.1, 0.2, 0.42))
    lancetWall(k, w, base, low, windows)
    for (const o of windows) hood(k, o.x, o.spring, 0.21, o.rise, 0.13, 0, 0.05, ochre, 4)
    plinth(k, w, base, -0.1)
    strip(k, w, low - 0.08, 0.14, 0.1, pale)
  })
  wall([west + 2 * half, -0.15], [west + 2 * half, 0.6], (w, base) => lancetWall(k, w, base, low, []))
  // Roof across the end of the aisle, with the ridge at right angles to it.
  k.at(axis, 0, 0, Math.PI / 2, () => {
    // Local X now runs north to south reversed, so the slab spans the depth.
    for (const s of sides) slope(k, -0.1, south, [s * (half + 0.24), low - 0.28], [0, high + 0.06])
    crest(k, -0.25, south, high + 0.1, 0)
  })
}

function chapel(k: Kit, wall: ReturnType<typeof details>) {
  const left = 23.25,
    right = 32.75,
    front = -1.65,
    axis = 1.6,
    low = 5.85,
    high = 10.85,
    half = axis - front
  const profile = (k: Kit, s: number) => {
    // Seen from the west the long slope falls to the right, from the east to
    // the left. The other one stops in the valley beside the chancel.
    const x = (s * (south + front)) / 2 - s * axis
    const end = high - ((south - axis) * (high - low)) / half
    k.tri(
      s > 0 ? [x, low, 0] : [x - half, low, 0],
      s > 0 ? [x + half, low, 0] : [x, low, 0],
      [x, high, 0],
      brick
    )
    const v = x - s * (south - axis)
    const q: [number, number, number][] = [
      [Math.min(v, x), low, 0],
      [Math.max(v, x), low, 0],
    ]
    if (s > 0) {
      k.tri(q[0], q[1], [x, high, 0], brick)
      k.tri(q[0], [x, high, 0], [v, end, 0], brick)
    } else {
      k.tri(q[0], q[1], [v, end, 0], brick)
      k.tri(q[0], [v, end, 0], [x, high, 0], brick)
    }
    const run = Math.hypot(half, high - low)
    k.box(x + (s * half) / 2, (low + high) / 2 + 0.06, -0.1, run + 0.2, 0.16, 0.36, pale, 0, 0, -s * Math.atan2(high - low, half))
    return x
  }
  wall([left, south], [left, front], (w, base, grade) => {
    const door = lancet(w / 2 - 1.08, 0.94, base, 2.5, 0.35, 0.78)
    lancetWall(k, w, base, low, [], [door])
    const x = profile(k, 1)
    wheel(k, x + 0.1, 8.3, 0.52, 6)
    hood(k, door.x, door.spring, 0.47, door.rise, 0.2, 0, 0.09, ochre)
    const foot = grade(door.x) + 0.55
    k.box(door.x, (foot + 2.5) / 2, -0.3, 0.94, 2.5 - foot, 0.06, '#4b382a')
    for (let i = -2; i <= 2; i++) k.box(door.x + i * 0.17, (foot + 2.5) / 2, -0.265, 0.014, 2.5 - foot, 0.012, '#33261d')
    for (let i = 0; i < 3; i++) {
      const y = foot - i * 0.19
      k.box(door.x, (base + y) / 2, 0.02 + (i + 1) * 0.15, 1.1, y - base, (i + 1) * 0.3, pale)
    }
    for (const z of [0.15, 0.95]) k.rod(door.x - 0.62, grade(door.x), z, door.x - 0.62, foot + 0.9 - z * 0.55, z, 0.022, iron, 6)
    k.rod(door.x - 0.62, foot + 0.82, 0.12, door.x - 0.62, foot + 0.36, 0.98, 0.022, iron, 6)
  })
  wall([left, front], [right, front], (w, base) => {
    const pairs = [-1.15, 2.65]
    const windows = pairs.flatMap((x) => sides.map((s) => lancet(x + s * 0.44, 0.6, 1.9, 4.15, 0.24, 0.56)))
    lancetWall(k, w, base, low, windows)
    for (const x of pairs) {
      for (const s of sides) hood(k, x + s * 0.44, windows[0].spring, 0.3, 0.56, 0.12, 0, 0.05, ochre, 4)
      hood(k, x, windows[0].spring, 0.92, 1.15, 0.17, 0, 0.12, ochre, 6)
      for (const s of [-1, 0, 1]) shaft(k, x + s * 0.88, 1.9, windows[0].spring - 0.04, 0.08)
      k.cyl(x, 4.12, 0.02, 0.2, 0.2, 0.08, '#343a40', 12, Math.PI / 2)
    }
    strip(k, w, 1.76, 0.17, 0.09, pale)
    strip(k, w, low - 0.1, 0.2, 0.1, pale)
    plinth(k, w, base, 0.4)
    for (const x of [-w / 2 + 0.55, 0.75, w / 2 - 0.55])
      buttress(k, x, 0.86, base, [
        { proj: 0.85, top: 2, slope: 0.5 },
        { proj: 0.5, top: 3.9, slope: 0.95 },
      ], { quoins: 1, plinth: 0.4 })
    k.box(0, low - 0.47, 0.37, w + 0.2, 0.12, 0.13, iron)
  })
  wall([right, front], [right, south], (w, base) => {
    const x = -w / 2 + half
    const windows = sides.map((s) => lancet(x + s * 0.48, 0.66, 2.3, 5.15, 0.24, 0.6))
    lancetWall(k, w, base, low, windows)
    profile(k, -1)
    for (const s of sides) hood(k, x + s * 0.48, windows[0].spring, 0.33, 0.6, 0.13, 0, 0.05, ochre, 4)
    hood(k, x, windows[0].spring, 1.02, 1.62, 0.2, 0, 0.13, ochre, 6)
    for (const s of [-1, 0, 1]) shaft(k, x + s * 0.96, 2.3, windows[0].spring - 0.04, 0.085)
    wheel(k, x, 5.42, 0.27, 5)
    strip(k, w, 2.16, 0.17, 0.09, pale)
    plinth(k, w, base, 0.6)
    buttress(k, -w / 2 + 0.5, 0.86, base, [{ proj: 0.75, top: 3.4, slope: 1 }], { quoins: 1, plinth: 0.6 })
  })
  slope(k, left - 0.05, right + 0.05, [-front + 0.3, low - 0.42], [-axis, high + 0.04])
  slope(k, left - 0.05, right + 0.05, [-south, high - (south - axis) * 1.54], [-axis, high + 0.04])
  crest(k, left, right, high + 0.1, -axis)
}

function chancel(k: Kit, wall: ReturnType<typeof details>) {
  wall([naveEast, south], [32.75, south], (w, base) => lancetWall(k, w, base, chancelEaves, []), 6.6)
  const flank = (w: number, base: number, x: number) => {
    const o = lancet(x, 1.02, 7.3, 11.1, 0.26, 0.86)
    lancetWall(k, w, base, chancelEaves, [o])
    shafted(k, o)
  }
  wall([32.75, south], [east, south], (w, base) => {
    flank(w, base, -0.1)
    plinth(k, w, base, 0.7)
    strip(k, w, 7.12, 0.16, 0.08)
  })
  // The upper north wall stands behind the organ chamber and the vestry.
  wall([east, north - 0.4], [naveEast, north - 0.4], (w, base) => flank(w, base, -w / 2 + 2.4), 4.2)
  wall([east, south], [east, north - 0.4], (w, base) => {
    const windows = [-2.05, 0, 2.05].map((x, i) => lancet(x, 1.16, 6.1, i === 1 ? 11.2 : 11.6, 0.3, 0.95))
    lancetWall(k, w, base, chancelEaves, windows)
    gable(k, w / 2, chancelEaves, chancelRidge)
    for (const o of windows) {
      hood(k, o.x, o.spring, 0.58, o.rise, 0.17, 0, 0.09, ochre)
      for (const s of sides) shaft(k, o.x + s * 0.76, o.sill, o.spring - 0.03, 0.09)
    }
    wheel(k, 0, 13.55, 1.08, 6)
    for (const s of sides) {
      k.box(s * 0.26, 17.05, 0.012, 0.18, 0.72, 0.06, '#343a40')
      k.box(s * 0.26, 17.47, 0.03, 0.32, 0.12, 0.1, ochre)
    }
    strip(k, 1.7, 16.55, 0.12, 0.07, pale)
    strip(k, w, 5.92, 0.17, 0.09, pale)
    strip(k, w, chancelEaves - 0.3, 0.15, 0.06)
    plinth(k, w, base, 1.6)
    verge(k, w / 2 + 0.1, chancelEaves + 0.1, chancelRidge + 0.24, 0, 0.42)
    for (const s of sides)
      buttress(k, s * (w / 2 - 0.62), 1.24, base, [
        { proj: 0.62, top: 6.2, slope: 0.6 },
        { proj: 0.4, top: 9.6, slope: 1.1 },
      ], { quoins: 1, plinth: 1.6 })
    k.box(0, chancelRidge + 0.75, -0.12, 0.13, 1.05, 0.13, pale)
    k.box(0, chancelRidge + 0.92, -0.12, 0.62, 0.13, 0.12, pale)
  })
  for (const [z, Z] of [
    [-south + 0.34, -chancelMiddle],
    [-(north - 0.4) - 0.34, -chancelMiddle],
  ])
    slope(k, naveEast, east - 0.1, [z, chancelEaves - 0.44], [Z, chancelRidge + 0.03])
  for (const z of [-south + 0.41, -(north - 0.4) - 0.41])
    k.box((naveEast + east) / 2, chancelEaves - 0.49, z, east - naveEast, 0.13, 0.15, iron)
  crest(k, naveEast + 0.2, east - 0.35, chancelRidge + 0.08, -chancelMiddle)
}

// No photograph shows this side clearly. The organ chamber repeats the
// steep section of the south chapel and a low vestry fills the corner.
function northRooms(k: Kit, wall: ReturnType<typeof details>) {
  const left = 23.7,
    right = 31,
    back = 20.85,
    axis = 17.3,
    low = 5.4,
    high = 10.4,
    inner = 14.5
  const run = back - axis,
    fall = (high - low) / run,
    valley = high - fall * (axis - inner)
  const end = (from: Plan, to: Plan, s: number, windows: Lancet[]) =>
    wall(from, to, (w, base) => {
      lancetWall(k, w, base, low, windows)
      const x = (s * w) / 2 - s * run
      k.tri(s > 0 ? [x, low, 0] : [x - run, low, 0], s > 0 ? [x + run, low, 0] : [x, low, 0], [x, high, 0], brick)
      const v = (-s * w) / 2
      if (s > 0) {
        k.tri([v, low, 0], [x, low, 0], [x, high, 0], brick)
        k.tri([v, low, 0], [x, high, 0], [v, valley, 0], brick)
      } else {
        k.tri([x, low, 0], [v, low, 0], [v, valley, 0], brick)
        k.tri([x, low, 0], [v, valley, 0], [x, high, 0], brick)
      }
      wheel(k, x, 8, 0.46, 6)
      k.box(x + (s * run) / 2, (low + high) / 2 + 0.06, -0.1, Math.hypot(run, high - low) + 0.2, 0.16, 0.36, pale, 0, 0, -s * Math.atan2(high - low, run))
      plinth(k, w, base, 1.75)
    })
  end([left, back], [left, inner], -1, [])
  end([right, inner], [right, back], 1, [])
  wall([right, back], [left, back], (w, base) => {
    const windows = [-1.7, 1.7].map((x) => lancet(x, 0.7, 2.7, 4.7, 0.24, 0.6))
    lancetWall(k, w, base, low, windows)
    for (const o of windows) hood(k, o.x, o.spring, 0.35, o.rise, 0.16, 0, 0.06, ochre, 4)
    strip(k, w, 2.55, 0.15, 0.08, pale)
    strip(k, w, low - 0.1, 0.18, 0.1, pale)
    plinth(k, w, base, 1.75)
  })
  slope(k, left - 0.05, right + 0.05, [-back - 0.28, low - 0.36], [-axis, high + 0.04])
  slope(k, left - 0.05, right + 0.05, [-inner, valley - 0.05], [-axis, high + 0.04])
  crest(k, left, right, high + 0.1, -axis)

  const far = 36.2,
    side = 21.75
  wall([far, inner], [far, side], (w, base) => {
    lancetWall(k, w, base, 4.3, [lancet(-0.6, 0.62, 2.5, 3.95, 0.22, 0.5)])
    k.tri([-w / 2, 4.3, 0], [w / 2, 4.3, 0], [-w / 2, 5.9, 0], brick)
    plinth(k, w, base, 1.85)
  })
  wall([far, side], [right, side], (w, base) => {
    const windows = [-1.3, 1.3].map((x) => lancet(x, 0.62, 2.5, 3.95, 0.22, 0.5))
    lancetWall(k, w, base, 4.3, windows)
    strip(k, w, 4.22, 0.14, 0.09, pale)
    plinth(k, w, base, 1.85)
  })
  wall([right, side], [right, back], (w, base) => {
    lancetWall(k, w, base, 4.3, [])
  })
  slope(k, right - 0.02, far + 0.15, [-side - 0.22, 4.24], [-inner, 5.98])
}

const model: BuildingDetail = {
  id: 'w127761106',
  name: 'St Giles’ Church',
  aliases: ['St Giles Cambridge', 'St Giles with St Peter'],
  view: [-211, -800, -190.6, -798.6, 8.4],
  wall: brick,
  roofRise: 0,
  mass(k, site) {
    const [a, b] = site.points
    const wall = details(k, site)
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      wall([west, north], [west, south], (w, base, grade) => westFront(k, w, base, grade))
      const span = naveEast - west
      wall([west, south], [naveEast, south], (w, base) => {
        clerestory(k, w, base, (u) => u - west - span / 2)
      }, 7.2)
      wall([naveEast, north], [west, north], (w, base) => {
        clerestory(k, w, base, (u) => span / 2 + west - u)
      }, 7.2)
      for (const [z, s] of [
        [-south, 1],
        [-north, -1],
      ])
        slope(k, west - 0.12, naveEast, [z + s * 0.42, eaves - 0.55], [-middle, ridge + 0.03])
      crest(k, west, naveEast - 0.2, ridge + 0.08, -middle)
      // The coped east gable stands clear of the nave slates. Only its
      // upper edge rises behind the lower roof of the chancel.
      wall([naveEast, south], [naveEast, north], (w) => {
        gable(k, w / 2, eaves, ridge)
        sheet(k, [-w / 2, 6, 0], [w / 2, 6, 0], [w / 2, eaves, 0], [-w / 2, eaves, 0], brick)
        verge(k, w / 2 + 0.2, eaves + 0.06, ridge + 0.36, 0, 0.42)
      }, 6)

      wall([5.94, 0.5], [23.25, 0.5], (w, base) => {
        const x = (u: number) => u - 5.94 - w / 2
        aisle(
          k,
          w,
          base,
          [[6.75, 8.45], [11.2, 13.15, 15.1], [17.9, 19.8, 21.7]].map((g) => g.map(x)),
          [9.9, 16.5].map(x),
          1.75
        )
      })
      slope(k, 3.42, 23.3, [-0.18, aisleEaves - 0.22], [-south, aisleTop])
      wall([3.42, south], [3.42, 3.3], (w) => k.tri([-w / 2, 7, 0], [w / 2, 7, 0], [-w / 2, aisleTop, 0], brick), 7)
      porch(k, wall)

      const back = 19.75,
        head = 1.2
      wall([west + 0.25, back], [west + 0.25, north], (w, base, grade) => {
        northAisleEnd(k, w, base, grade)
      })
      wall([23.7, back], [head, back], (w, base) => {
        const x = (u: number) => w / 2 - (u - head)
        aisle(
          k,
          w,
          base,
          [[4.1, 5.9, 7.7], [11.2, 13.1, 15], [17.9, 19.7, 21.5]].map((g) => g.map(x).reverse()),
          [9.45, 16.45].map(x),
          2,
          true
        )
      })
      slope(k, west + 0.2, 23.75, [-back - 0.3, aisleEaves - 0.2], [-north, aisleTop])
      chapel(k, wall)
      chancel(k, wall)
      northRooms(k, wall)
    })
    if (k.scope !== 'building') churchyard(k)
    return true
  },
}
export default model
