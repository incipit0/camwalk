import type { Kit } from '../kit'
import { sheet } from '../regional/placeParts'
import {
  arch,
  bar,
  crown,
  cut,
  ironGate,
  jambs,
  opening,
  quad,
  quoins,
  rect,
  type V2,
} from '../regional/stoneYardParts'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// St Andrew's Street Baptist Church, 1903 to 1904, by G. and R. P. Baines.
// Front, tower and porch: Geograph 4926385 (2015), 6768221 (2019), 7061701 and
// 7199941 (2020 to 2021), all by N Chadwick. North side from the passage:
// Geograph 5970168 by David Smith (2018).
// https://www.geograph.org.uk/photo/6768221 https://www.geograph.org.uk/photo/4926385
// https://www.geograph.org.uk/photo/7061701 https://www.geograph.org.uk/photo/7199941
// https://www.geograph.org.uk/photo/5970168
// https://capturingcambridge.org/centre/st-andrews-street/st-andrews-street-baptist-church/
// Ridge, eaves and tower height: Environment Agency 1 m lidar. Other sizes are
// scaled from the photographs against them. The rear, the south side and the exact
// slope of the aisle roofs are estimates.
const flint = 'flint:#e6e1d4',
  ashlar = 'portland:#dccdb1',
  worn = 'portland:#bbab8d',
  weathered = 'portland:#918670',
  slate = 'slate:#84878a',
  oak = 'matte:#74492b',
  grain = 'matte:#563420',
  leaded = 'leaded:#46555a',
  iron = '#232527'
const right = Math.PI / 2

/** Pointed heads side by side above a level, with a small lozenge over each. */
function heads(k: Kit, x: number, widths: number[], y: number, z: number, rise = 0.62) {
  let u = x
  for (const w of widths) {
    bar(k, arch(u + w / 2, y, w / 2 - 0.02, w * rise, 3), 0.065, z, 0.07, ashlar)
    u += w
  }
}

/** The five lights over the porch, in two pairs about a wider middle light. */
function greatWindow(k: Kit, x: number, wall: number) {
  const spring = 8.2,
    r = 2.02,
    rise = 2.06,
    z = wall - 0.42
  const outer = opening(x, 5.2, 5.1, spring, 2.75, 8),
    inner = opening(x, 5.45, 2 * r, spring, rise, 8)
  jambs(k, outer, wall, z, ashlar, inner)
  bar(k, outer, 0.16, wall + 0.05, 0.05, ashlar, true)
  // A hollow and a roll follow the arch between the wall and the glass.
  const roll = opening(x, 5.33, 4.52, spring, 2.38, 8)
  bar(k, roll, 0.1, wall - 0.14, 0.12, worn, true)
  cut(k, inner, [], z - 0.12, leaded)
  const tall = (u: number, foot: number, top: number, w: number, front = z + 0.03) =>
    k.box(x + u, (foot + top) / 2, front - 0.08, w, top - foot, 0.16, ashlar)
  const over = (u: number) => spring + crown(u, r, rise)
  for (const s of [-1, 1]) {
    tall(s * 0.54, 5.45, over(0.54), 0.15, z + 0.06)
    tall(s * 1.26, 5.45, 9.3, 0.1)
    bar(k, arch(x + s * 1.27, 8.28, 0.7, 1.16), 0.11, z + 0.03, 0.12, ashlar)
    for (const u of [0.9, 1.62]) tall(s * u, 8.35, u < 1 ? 9.2 : 9.1, 0.06)
    heads(k, x + s * 1.27 - 0.72, [0.72, 0.72], 7.85, z + 0.02)
    heads(k, x + s * 1.27 - 0.72, [0.36, 0.36, 0.36, 0.36], 8.72, z + 0.02, 0.5)
  }
  heads(k, x - 0.54, [1.08], 7.75, z + 0.02, 0.72)
  heads(k, x - 0.54, [0.54, 0.54], 9.1, z + 0.02)
  tall(0, 8.5, over(0), 0.07)
  k.box(x, 8.62, z - 0.04, 1.08, 0.07, 0.12, ashlar)
  // Iron bars across the lower lights
  for (const y of [6.1, 6.75, 7.4]) k.box(x, y, z - 0.11, 3.95, 0.025, 0.03, iron)
  k.box(x, 5.26, wall - 0.12, 5, 0.12, 0.5, ashlar, 0.16)
}

/** Deep pointed doorway with a traceried head over two boarded leaves. */
function doorway(k: Kit, x: number, foot: number, w: number, spring: number, wall: number, spread = 0.42) {
  const inner = opening(x, foot, w, spring, w * 0.64),
    outer = opening(x, foot, w + 2 * spread, spring, w * 0.64 + spread * 1.15),
    z = wall - 0.5
  jambs(k, outer, wall, z, ashlar, inner)
  const middle = opening(x, foot, w + spread, spring, w * 0.64 + spread * 0.55)
  bar(k, middle.slice(1).concat([middle[0]]), 0.09, wall - 0.2, 0.12, worn)
  // Hood mould over the arch, on small stops
  bar(
    k,
    arch(x, spring - 0.1, w / 2 + spread + 0.08, w * 0.64 + spread * 1.15 + 0.16),
    0.14,
    wall + 0.1,
    0.1,
    ashlar
  )
  for (const s of [-1, 1])
    k.box(x + s * (w / 2 + spread + 0.08), spring - 0.18, wall + 0.06, 0.2, 0.2, 0.16, worn)
  cut(k, inner, [], z - 0.08, leaded)
  k.box(x, spring - 0.02, z - 0.02, w, 0.13, 0.14, ashlar)
  const lights = w > 1.55 ? 4 : 3
  for (let i = 1; i < lights; i++) {
    const u = (i / lights - 0.5) * w
    const top = spring + crown(u, w / 2, w * 0.64)
    k.box(x + u, (spring + top) / 2, z - 0.03, 0.07, top - spring, 0.1, ashlar)
  }
  heads(k, x - w / 2, Array(lights).fill(w / lights), spring + 0.26, z + 0.01)
  const h = spring - 0.09 - foot
  for (const s of [-1, 1]) {
    const c = x + (s * w) / 4
    k.box(c, foot + h / 2, z - 0.03, w / 2 - 0.015, h, 0.06, oak)
    for (let i = 1; i < 4; i++) {
      const u = c + ((i / 4 - 0.5) * w) / 2
      quad(k, u - 0.008, foot, u + 0.008, foot + h, z + 0.002, grain)
    }
    for (const y of [0.2, 0.52, 0.84])
      k.box(c + s * w * 0.03, foot + y * h, z + 0.008, w * 0.42, 0.055, 0.02, iron)
    k.box(x + s * 0.09, foot + h * 0.45, z + 0.02, 0.05, 0.16, 0.04, iron)
  }
}

/** Two square posts with moulded caps, as on the turrets and the corners of the tower. */
function castle(k: Kit, x: number, y: number, z: number, h: number, gap = 0.64) {
  for (const s of [-1, 1]) {
    k.box(x + (s * gap) / 2, y + h / 2, z, 0.29, h, 0.34, ashlar)
    k.box(x + (s * gap) / 2, y + h + 0.05, z, 0.45, 0.11, 0.5, worn)
    k.box(x + (s * gap) / 2, y + h + 0.13, z, 0.3, 0.07, 0.34, ashlar)
  }
  k.box(x, y + h * 0.36, z - 0.04, gap - 0.25, h * 0.72, 0.2, flint)
}

/** Slope that sheds water between two depths. Its ends are closed. */
function weathering(k: Kit, x: number, X: number, y: number, z: number, Y: number, Z: number) {
  sheet(
    k,
    [
      [x, y, z],
      [X, y, z],
      [X, Y, Z],
      [x, Y, Z],
    ],
    weathered
  )
  for (const s of [x, X])
    k.at(s, 0, 0, s === X ? right : -right, () => {
      const m = s === X ? -1 : 1
      const ring: V2[] = [
        [m * z, y],
        [m * Z, Y],
        [m * Z, y],
      ]
      cut(k, ring, [], 0, worn)
    })
}

/** Stepped buttress. A gabled stone panel stands on the lower stage. */
function buttress(k: Kit, x: number, wall: number) {
  k.box(x, 0.65, wall + 0.2, 0.98, 2.5, 0.72, flint)
  for (const s of [-1, 1]) quoins(k, x + s * 0.49, -0.1, 1.9, wall + 0.568, -s as 1 | -1, ashlar, [0.13, 0.26])
  k.box(x, 0.12, wall + 0.24, 1.08, 0.5, 0.78, ashlar)
  k.box(x, 1.94, wall + 0.22, 1.08, 0.12, 0.8, ashlar)
  weathering(k, x - 0.5, x + 0.5, 2, wall + 0.58, 2.45, wall + 0.24)
  k.box(x, 3.2, wall + 0.06, 0.72, 2.4, 0.4, ashlar)
  const niche = opening(x, 2.7, 0.3, 3.75, 0.24, 3)
  cut(k, niche, [], wall + 0.268, flint)
  bar(k, niche, 0.05, wall + 0.3, 0.04, ashlar, true)
  cut(
    k,
    [
      [x - 0.42, 4.2],
      [x + 0.42, 4.2],
      [x, 5.05],
    ],
    [],
    wall + 0.33,
    ashlar
  )
  bar(
    k,
    [
      [x - 0.48, 4.18],
      [x, 5.1],
      [x + 0.48, 4.18],
    ],
    0.1,
    wall + 0.38,
    0.5,
    worn
  )
}

function southBay(k: Kit) {
  const wall = -0.2,
    w = 3.05
  const door = opening(1.52, 0.3, 2.44, 2.7, 1.51),
    light = rect(0.7, 5.35, 2.55, 6.3)
  cut(k, rect(0, -0.6, w, 7.5), [door, light], wall, flint)
  doorway(k, 1.52, 0.3, 1.6, 2.7, wall)
  jambs(k, light, wall, wall - 0.3, ashlar)
  cut(k, light, [], wall - 0.26, leaded)
  bar(k, light, 0.14, wall + 0.05, 0.1, ashlar, true)
  for (const u of [1.32, 1.93]) k.box(u, 5.83, wall - 0.12, 0.08, 0.95, 0.14, ashlar)
  heads(k, 0.7, [0.616, 0.616, 0.616], 5.92, wall - 0.08)
  k.box(w / 2, 6.62, wall + 0.05, w, 0.12, 0.2, ashlar)
  k.box(w / 2, 4.95, wall + 0.07, w, 0.16, 0.24, ashlar)
  k.box(w / 2, 7.5, wall - 0.12, w, 0.12, 0.42, worn)
  for (const u of [1.05, 2.1]) {
    k.box(u, 7.66, wall - 0.12, 0.62, 0.24, 0.3, flint)
    k.box(u, 7.82, wall - 0.12, 0.7, 0.09, 0.4, worn)
  }
  // Pier at the corner by Hobson House
  k.box(0.2, 3.5, wall + 0.05, 0.42, 8.2, 0.5, flint)
  for (const s of [-1, 1]) quoins(k, 0.2 + s * 0.21, 0, 7.6, wall + 0.308, -s as 1 | -1, ashlar, [0.08, 0.17])
  castle(k, 0.36, 7.6, wall - 0.02, 0.95, 0.56)
  for (const [i, y] of [0.15, 0.3].entries())
    k.box(1.52, y - 0.35, wall + 0.42 - i * 0.16, 2.3, 0.7, 0.8 - i * 0.32, worn)
}

/** Stone crest and cross over the coping of the gable. */
function crest(k: Kit, x: number, z: number) {
  const outline: V2[] = [
    [-1.36, 11.35],
    [1.36, 11.35],
    [1.36, 12.05],
    [0.72, 12.12],
    [0, 12.8],
    [-0.72, 12.12],
    [-1.36, 12.05],
  ]
  k.at(x, 0, z, 0, () => cut(k, outline, [], 0, ashlar))
  k.at(x, 0, z - 0.4, Math.PI, () => cut(k, outline, [], 0, ashlar))
  for (const u of [-1.02, -0.5, 0, 0.5, 1.02]) {
    const top = 11.86 + (Math.abs(u) < 0.6 ? 0.2 : 0) + (u ? 0 : 0.14)
    cut(k, opening(x + u, 11.5, 0.3, top - 0.16, 0.16, 2), [], z + 0.012, '#4b4538')
  }
  bar(
    k,
    [
      [x - 0.78, 12.12],
      [x, 12.86],
      [x + 0.78, 12.12],
    ],
    0.13,
    z + 0.07,
    0.54,
    worn
  )
  for (const s of [-1, 1]) {
    k.box(x + s * 1.1, 12.09, z - 0.2, 0.68, 0.12, 0.56, worn)
    k.box(x + s * 1.38, 11.72, z - 0.2, 0.1, 0.72, 0.5, ashlar)
    for (const t of [0.28, 0.62])
      k.box(x + s * (0.78 - t * 0.78), 12.28 + t * 0.74, z - 0.1, 0.13, 0.13, 0.16, ashlar)
  }
  k.box(x, 13.02, z - 0.2, 0.26, 0.36, 0.28, ashlar)
  k.box(x, 13.45, z - 0.2, 0.15, 0.62, 0.15, worn)
  k.box(x, 13.5, z - 0.2, 0.52, 0.15, 0.15, worn)
}

function gable(k: Kit) {
  const x = 8.15,
    wall = -0.55,
    l = 4.2,
    r = 12.05
  const ridge = 12.35,
    foot = 9.25
  cut(
    k,
    [
      [l, 4.6],
      [r, 4.6],
      [r, foot],
      [x, ridge],
      [l, foot],
    ],
    [opening(x, 5.2, 5.1, 8.2, 2.75, 8)],
    wall,
    flint
  )
  greatWindow(k, x, wall)
  bar(
    k,
    [
      [l - 0.1, foot + 0.02],
      [x, ridge + 0.12],
      [r + 0.1, foot + 0.02],
    ],
    0.26,
    wall + 0.14,
    0.66,
    worn
  )
  for (const s of [-1, 1]) k.box(s < 0 ? l + 0.16 : r - 0.16, foot - 0.06, wall - 0.1, 0.5, 0.3, 0.6, ashlar)
  crest(k, x, wall + 0.06)
  // Lower front on both sides of the porch, under a sloping stone top
  for (const s of [-1, 1]) {
    const a = s < 0 ? l : x + 1.75,
      b = s < 0 ? x - 1.75 : r,
      c = x + s * 2.72
    const lancet = opening(c, 1.95, 0.74, 2.75, 0.62)
    cut(k, rect(a, -0.6, b, 4), [lancet], 0, flint)
    const light = opening(c, 2.05, 0.46, 2.7, 0.44)
    jambs(k, lancet, 0, -0.24, ashlar, light)
    cut(k, light, [], -0.23, leaded)
    heads(k, c - 0.23, [0.46], 2.55, -0.18)
    bar(k, arch(c, 2.72, 0.5, 0.78), 0.12, 0.07, 0.07, ashlar)
    k.box(c, 1.86, 0.04, 1.02, 0.14, 0.24, ashlar)
    k.box(c, 1.2, 0.012, 0.98, 0.6, 0.03, worn)
    k.box((a + b) / 2, 0.1, 0.05, b - a, 0.5, 0.2, ashlar)
    // Panels of blind tracery between two mouldings, which run into the porch roof
    const A = s < 0 ? a : x + 0.85,
      B = s < 0 ? x - 0.85 : b
    quad(k, A, 4, B, 4.72, 0.02, ashlar)
    const n = 5,
      pitch = (b - a - 0.2) / n
    for (let i = 0; i < n; i++)
      cut(k, opening(a + 0.1 + (i + 0.5) * pitch, 4.1, pitch - 0.12, 4.42, 0.2, 2), [], 0.034, '#575044')
    k.box((a + b) / 2, 3.98, 0.05, b - a, 0.1, 0.18, ashlar)
    k.box((A + B) / 2, 4.75, 0.05, B - A, 0.12, 0.24, ashlar)
    sheet(
      k,
      [
        [A, 4.81, 0.16],
        [B, 4.81, 0.16],
        [B, 5.12, wall],
        [A, 5.12, wall],
      ],
      weathered
    )
  }
}

function porch(k: Kit) {
  const x = 8.15,
    wall = 0.42,
    foot = 0.45,
    half = 1.86
  const shape: V2[] = [
    [x - half, -0.6],
    [x + half, -0.6],
    [x + half, 3.75],
    [x, 5.6],
    [x - half, 3.75],
  ]
  const outer = opening(x, foot, 2.64, 2.75, 1.63)
  cut(k, shape, [outer], wall, flint)
  doorway(k, x, foot, 1.8, 2.75, wall)
  for (const s of [-1, 1]) {
    quoins(k, x + s * half, 0, 3.7, wall + 0.012, -s as 1 | -1, ashlar, [0.18, 0.34])
    k.at(x + s * half, 0, 0, s * right, () =>
      quad(k, s > 0 ? -wall : 0, -0.6, s > 0 ? 0 : wall, 3.9, 0, ashlar)
    )
    k.box(x + s * (half + 0.02), 3.72, wall + 0.02, 0.34, 0.26, 0.4, worn)
    // Roof of the porch, back to the gable
    const e: [number, number, number][] = [
      [x + s * (half + 0.12), 3.7, wall],
      [x + s * (half + 0.12), 3.7, -0.55],
      [x, 5.68, -0.55],
      [x, 5.68, wall],
    ]
    sheet(k, s > 0 ? e : [e[1], e[0], e[3], e[2]], worn)
  }
  bar(
    k,
    [
      [x - half - 0.16, 3.72],
      [x, 5.7],
      [x + half + 0.16, 3.72],
    ],
    0.2,
    wall + 0.1,
    0.3,
    ashlar
  )
  k.box(x, 5.95, wall - 0.05, 0.16, 0.5, 0.16, ashlar)
  k.box(x, 6.2, wall - 0.05, 0.34, 0.13, 0.2, worn)
  k.box(x, 6.36, wall - 0.05, 0.13, 0.24, 0.13, ashlar)
  // Three steps between iron rails
  for (let i = 0; i < 3; i++)
    k.box(
      x,
      (0.15 * (i + 1) - 0.5) / 2,
      wall + 0.42 - i * 0.14,
      2.7,
      0.15 * (i + 1) + 0.5,
      0.84 - i * 0.28,
      worn
    )
  for (const s of [-1, 1]) {
    const u = x + s * 1.24
    for (const [z, y] of [
      [wall + 0.12, 0.45],
      [wall + 0.86, 0],
    ])
      k.rod(u, y, z, u, y + 1.02, z, 0.02, iron, 6)
    k.rod(u, 1.47, wall + 0.1, u, 1.02, wall + 0.88, 0.022, iron, 6)
    k.rod(u, 1, wall + 0.12, u, 0.56, wall + 0.86, 0.016, iron, 6)
    // Notice board on its own frame
    const c = x + s * 1.9
    k.box(c, 1.72, wall + 0.12, 0.78, 2.1, 0.07, 'matte:#7d3836')
    k.box(c, 1.72, wall + 0.158, 0.68, 1.98, 0.012, 'matte:#ece9df')
    k.sign(c, 2.5, wall + 0.17, 0.62, 0.17, 'BAPTIST CHURCH', '#ece9df', '#6d2f2e', 0, {
      border: false,
      height: 0.5,
    })
    for (const [i, w] of [0.5, 0.42, 0.54, 0.36, 0.48].entries())
      quad(k, c - w / 2, 2.2 - i * 0.2, c + w / 2, 2.23 - i * 0.2, wall + 0.17, '#77716a')
    quad(k, c - 0.25, 0.86, c + 0.25, 1.2, wall + 0.17, '#8d9a86')
  }
}

const tower = { x: 14.3, z: -2.42, half: 2.27 }
function louvres(k: Kit, z: number) {
  const sill = 12.75,
    spring = 14.95
  const outer = opening(0, 12.6, 2.2, spring, 1.62),
    inner = opening(0, sill, 1.66, spring, 1.3)
  jambs(k, outer, z, z - 0.34, ashlar, inner)
  bar(k, outer, 0.13, z + 0.06, 0.06, ashlar, true)
  bar(k, arch(0, spring, 1.2, 1.8), 0.12, z + 0.14, 0.14, worn)
  cut(k, inner, [], z - 0.42, '#1f2022')
  for (const s of [-1, 1]) {
    for (let i = 0; i < 6; i++) k.box(s * 0.42, 13.62 + i * 0.29, z - 0.32, 0.74, 0.045, 0.24, '#554d42', 0.55)
    heads(k, s * 0.42 - 0.42, [0.84], 15.2, z - 0.16)
    heads(k, s * 0.42 - 0.42, [0.42, 0.42], 13.05, z - 0.16)
    k.box(s * 0.42, 13.1, z - 0.24, 0.07, 0.7, 0.12, ashlar)
  }
  k.box(0, 14.4, z - 0.24, 0.13, 3.3, 0.2, ashlar)
  k.box(0, 13.45, z - 0.24, 1.66, 0.12, 0.2, ashlar)
  k.box(0, 12.62, z - 0.02, 2.4, 0.12, 0.4, ashlar, 0.14)
}

function towerSides(k: Kit) {
  const { half: r } = tower
  k.at(tower.x, 0, tower.z, 0, () => {
    // Front, north, rear and south. The roof hides the lower part of the last two.
    for (const [side, foot] of [-0.6, -1, 7, 4.8].entries())
      k.at(0, 0, 0, side * right, () => {
        const holes = [opening(0, 12.6, 2.2, 14.95, 1.62)]
        const door = opening(0, 0.3, 2.3, 2.65, 1.45),
          low = rect(-0.72, 5.75, 0.72, 6.7),
          slit = opening(0, 9, 0.8, 10, 0.72)
        if (side === 0) holes.push(door, low)
        if (side < 2) holes.push(slit)
        cut(k, rect(-r, foot, r, 17), holes, r, flint)
        louvres(k, r)
        if (side < 2) {
          const light = opening(0, 9.1, 0.44, 9.95, 0.5)
          jambs(k, slit, r, r - 0.25, ashlar, light)
          cut(k, light, [], r - 0.24, leaded)
          bar(k, arch(0, 9.95, 0.52, 0.9), 0.12, r + 0.09, 0.09, worn)
          k.box(0, 8.95, r + 0.04, 0.98, 0.13, 0.22, ashlar)
        }
        if (side === 0) {
          doorway(k, 0, 0.3, 1.5, 2.65, r, 0.4)
          k.box(0, 0, r + 0.2, 2.1, 0.6, 0.6, worn)
          jambs(k, low, r, r - 0.26, ashlar)
          cut(k, low, [], r - 0.22, leaded)
          bar(k, low, 0.15, r + 0.05, 0.1, ashlar, true)
          k.box(0, 6.22, r - 0.1, 0.1, 0.95, 0.12, ashlar)
          heads(k, -0.72, [0.72, 0.72], 6.28, r - 0.06)
          heads(k, -0.72, [0.36, 0.36, 0.36, 0.36], 6.48, r - 0.08, 0.5)
        }
        // Corner strips stand out from the flint, with a string at each stage.
        for (const s of [-1, 1] as const) {
          quad(
            k,
            Math.min(s * (r + 0.1), s * (r - 0.62)),
            foot,
            Math.max(s * (r + 0.1), s * (r - 0.62)),
            16.9,
            r + 0.1,
            flint
          )
          k.at(s * (r - 0.62), 0, r + 0.05, -s * right, () => quad(k, -0.05, foot, 0.05, 16.9, 0, ashlar))
          quoins(k, s * (r + 0.1), foot + 0.1, 16.8, r + 0.112, -s as 1 | -1, ashlar, [0.2, 0.42])
          quad(k, s * (r - 0.55) - 0.07, foot + 0.1, s * (r - 0.55) + 0.07, 16.8, r + 0.112, ashlar)
        }
        for (const [y, h] of [
          [5, 0.16],
          [12.1, 0.2],
          [16.9, 0.24],
        ])
          if (y > foot) k.box(0, y, r + 0.08, 2 * r + 0.36, h, 0.2, y > 16 ? worn : ashlar)
        // Pierced parapet between the pairs of corner posts
        k.box(0, 17.36, r - 0.06, 2 * r, 0.8, 0.3, flint)
        for (const u of [-0.96, 0, 0.96]) {
          k.box(u, 17.9, r - 0.06, 0.5, 0.36, 0.3, flint)
          k.box(u, 18.11, r - 0.06, 0.6, 0.1, 0.42, worn)
          cut(k, opening(u, 17.2, 0.2, 17.5, 0.14, 2), [], r + 0.1, '#4b4538')
        }
        k.box(0, 17.74, r - 0.06, 2 * r, 0.08, 0.4, worn)
        for (const s of [-1, 1]) castle(k, s * (r - 0.34), 17.05, r - 0.04, 1.5, 0.6)
        // Spout at each corner
        k.at(r, 16.78, r, Math.PI / 4, () => k.box(0, 0, 0.3, 0.16, 0.2, 0.6, worn, 0.3))
      })
    sheet(
      k,
      [
        [-r, 17.1, r],
        [r, 17.1, r],
        [r, 17.1, -r],
        [-r, 17.1, -r],
      ],
      'metal:#767b7d'
    )
  })
}

/** Three lights in two tiers, with flint between them. */
function sideWindow(k: Kit, x: number) {
  const w = 2.1,
    l = x - w / 2
  const ring = [[l, 0.95], [l + w, 0.95], ...arch(x, 5.95, w / 2, 0.5, 4).reverse()] as V2[]
  jambs(k, ring, 0, -0.16, ashlar)
  cut(k, ring, [], -0.155, leaded)
  quad(k, l, 3.05, l + w, 4.2, -0.05, flint)
  bar(k, ring, 0.2, 0.05, 0.05, ashlar, true)
  for (const u of [-0.35, 0.35]) k.box(x + u, 3.6, -0.06, 0.12, 5.3, 0.2, ashlar)
  k.box(x, 0.93, 0.03, w + 0.2, 0.16, 0.34, ashlar, 0.2)
  for (const y of [3.06, 4.2]) k.box(x, y, -0.03, w, 0.13, 0.22, ashlar)
  k.box(x, 2.72, -0.09, w, 0.06, 0.12, ashlar)
  for (const y of [2.3, 5.62]) heads(k, l, [0.7, 0.7, 0.7], y, -0.05, 0.5)
}

const deep = 25.8,
  rear = 32.6,
  eaves = 7.4,
  shoulder = 9.05
function body(k: Kit) {
  // North side. X runs from the street into the passage.
  k.at(16.52, 0, 0, right, () => {
    const at = [7.1, 11.3, 15.5, 19.7, 23.9]
    const ring = (x: number) =>
      [[x - 1.05, 0.95], [x + 1.05, 0.95], ...arch(x, 5.95, 1.05, 0.5, 4).reverse()] as V2[]
    cut(k, rect(4.7, -1.1, deep, eaves), at.map(ring), 0, flint)
    for (const x of at) sideWindow(k, x)
    k.box((4.7 + deep) / 2, 0.93, 0.02, deep - 4.7, 0.14, 0.1, ashlar)
    k.box((4.7 + deep) / 2, -0.3, 0.05, deep - 4.7, 0.5, 0.1, ashlar)
    k.box((4.7 + deep) / 2, eaves - 0.08, 0.08, deep - 4.7, 0.12, 0.2, ashlar)
    for (let i = 0; i < 34; i++) k.box(5 + i * 0.62, eaves - 0.2, 0.13, 0.13, 0.16, 0.26, 'matte:#d9d2c0')
    k.box((4.7 + deep) / 2, eaves + 0.04, 0.36, deep - 4.7, 0.1, 0.12, iron)
    quoins(k, deep, -0.6, eaves - 0.2, 0.012, -1, ashlar)
    k.rod(deep - 0.3, -0.9, 0.1, deep - 0.3, eaves, 0.1, 0.045, iron, 6)
  })
  // South side, close to The Hobson. X runs towards the street.
  k.at(0, 0, -rear, -right, () => {
    const at = [rear - 21, rear - 15, rear - 9],
      hole = (x: number) => opening(x, 2.2, 1.5, 4.9, 0.7)
    cut(k, rect(rear - deep, -1, rear - 0.2, eaves), at.map(hole), 0, flint)
    for (const x of at) {
      jambs(k, hole(x), 0, -0.2, ashlar)
      cut(k, hole(x), [], -0.18, leaded)
      bar(k, hole(x), 0.18, 0.05, 0.05, ashlar, true)
      k.box(x, 3.9, -0.1, 0.1, 3.4, 0.16, ashlar)
      heads(k, x - 0.75, [0.75, 0.75], 4.7, -0.06)
    }
    k.box(rear - deep / 2, 1.9, 0.02, deep, 0.14, 0.1, ashlar)
    k.box(rear - deep / 2, eaves - 0.08, 0.1, deep, 0.14, 0.24, ashlar)
  })
  const nave = 8.15,
    top = 12.15
  const slope = (x: number, y: number, X: number, Y: number, z: number, Z: number) =>
    sheet(
      k,
      X > x
        ? [
            [x, y, -Z],
            [x, y, -z],
            [X, Y, -z],
            [X, Y, -Z],
          ]
        : [
            [x, y, -z],
            [x, y, -Z],
            [X, Y, -Z],
            [X, Y, -z],
          ],
      slate
    )
  slope(-0.22, eaves - 0.04, 4.2, shoulder, 0.55, deep + 0.1)
  slope(4.2, shoulder, nave, top, 0.65, deep + 0.1)
  slope(16.9, eaves - 0.04, 12.1, shoulder, 4.6, deep + 0.1)
  slope(12.1, shoulder, nave, top, 0.65, deep + 0.1)
  k.rod(nave, top + 0.02, -0.7, nave, top + 0.02, -deep - 0.1, 0.1, 'matte:#7c4f3c', 6)
  // Rear gable over the low rooms
  k.at(16.5, 0, -deep, Math.PI, () => {
    cut(
      k,
      [
        [0, -1.1],
        [3.2, -1.1],
        [3.2, 3.9],
        [16.5, 3.9],
        [16.5, eaves],
        [12.3, shoulder],
        [16.5 - nave, top],
        [4.4, shoulder],
        [0, eaves],
      ],
      [],
      0,
      flint
    )
    for (const [x, y, X, Y] of [
      [-0.2, eaves - 0.1, 4.4, shoulder],
      [4.4, shoulder, 16.5 - nave, top],
      [16.5 - nave, top, 12.3, shoulder],
      [12.3, shoulder, 16.7, eaves - 0.1],
    ])
      bar(
        k,
        [
          [x, y],
          [X, Y],
        ],
        0.16,
        0.12,
        0.12,
        ashlar
      )
  })
  const brick = 'stock:#f4e4c2'
  for (const [x, z, yaw, w, lights] of [
    [0, -rear, -right, rear - deep, 2],
    [13.3, -rear, Math.PI, 13.3, 4],
    [13.3, -deep, right, rear - deep, 0],
  ])
    k.at(x, 0, z, yaw, () => {
      quad(k, 0, -1.1, w, 4.2, 0, brick)
      k.box(w / 2, 4.26, -0.06, w + 0.1, 0.14, 0.3, ashlar)
      for (let i = 0; i < lights; i++) {
        const u = ((i + 0.5) * w) / lights
        k.box(u, 2.4, 0.01, 1.1, 1.4, 0.04, '#d8d3c6')
        k.box(u, 2.4, 0.03, 0.98, 1.28, 0.02, 'glass:#3b464c')
        k.box(u, 2.4, 0.045, 0.05, 1.3, 0.03, '#d8d3c6')
        k.box(u, 1.64, 0.06, 1.3, 0.12, 0.16, ashlar)
      }
    })
  sheet(
    k,
    [
      [0, 4.15, -deep],
      [13.3, 4.15, -deep],
      [13.3, 4.15, -rear],
      [0, 4.15, -rear],
    ].reverse() as [number, number, number][],
    'matte:#6c6d6b'
  )
}

export default {
  id: 'w191546268',
  name: 'St Andrew’s Street Baptist Church',
  view: [463.5, 137.5, 450, 143.75, 6],
  wall: flint,
  eaves,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 6) return false
    const [, a, b] = site.points
    // X runs north along the front and -Z runs into the church. Y starts at the
    // pavement, which is 45 cm above the middle level of the whole site.
    k.at(a[0], 0.45, a[1], yawOf(a, b), () => {
      southBay(k)
      gable(k)
      porch(k)
      towerSides(k)
      body(k)
      for (const x of [3.62, 12.62, 16.02]) buttress(k, x, x < 4 ? -0.12 : -0.05)
      // Turret between the south bay and the gable
      k.box(3.62, 4.4, -0.22, 1.16, 10, 0.56, flint)
      for (const s of [-1, 1]) quoins(k, 3.62 + s * 0.58, 5, 9.2, 0.072, -s as 1 | -1, ashlar, [0.16, 0.32])
      k.box(3.62, 9.38, -0.2, 1.3, 0.14, 0.7, ashlar)
      castle(k, 3.62, 9.45, -0.2, 0.85, 0.74)
      if (k.scope !== 'district') return
      // Gate across the narrow gap beside The Hobson
      k.at(-0.46, 0, -1.6, 0, () => ironGate(k, 0, 0.9, 2.1))
    })
    return true
  },
} satisfies BuildingDetail
