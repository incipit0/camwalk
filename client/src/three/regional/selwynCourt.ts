import { rng } from '../../art/pixel'
import { region } from '../../geo/region'
import type { Vec2 } from '../../geo'
import { type Kit, rigid, terrain } from '../kit'
import { spray } from '../XuGarden'

// Old Court, Selwyn College: the mown lawn, York stone walks with cobbled
// margins, beds and trees between the four ranges. The college map of 2023
// shows the paving running from the lawn to the beds and the building fronts.
// https://www.sel.cam.ac.uk/sites/default/files/assets/maps/Selwyn%20College%20Map%202025.pdf
// Cobbles, flags and the lawn edge follow photographs of 2005 to 2022.
// https://commons.wikimedia.org/wiki/File:Lawn_of_Old_Court,_Selwyn_College.jpg
// https://commons.wikimedia.org/wiki/File:Selwyn_College_Old_Court_Panorama_from_North-West_corner.jpg
// https://commons.wikimedia.org/wiki/File:Selwyn_College_North_Range_(Geograph_7254892).jpg
// The mower ran towards the North Range in 2005 and July 2016 and slantwise
// in 2009, 2010 and 2014. The stripes here follow 2016.
// https://commons.wikimedia.org/wiki/File:Cambridge_-_Selwyn_College_-_geograph.org.uk_-_5030895.jpg
const slope = Math.atan(0.0778)
const centre: Vec2 = [-776, 328]
const cos = Math.cos(slope),
  sin = Math.sin(slope)

/** Map position from metres east (u) and south (v) of the middle of the court. */
export function courtPoint(u: number, v: number): Vec2 {
  return [centre[0] + u * cos - v * sin, centre[1] + u * sin + v * cos]
}
function local([x, z]: Vec2): Vec2 {
  const a = x - centre[0],
    b = z - centre[1]
  return [a * cos + b * sin, b * cos - a * sin]
}

/** One York stone for the whole court, used by the Hall and Bar as well. */
export const york = 'york:#e6d3b3'
/** Paving just above the mapped path. Cobbles and turf step up from it. */
export const paved = 0.008
const cobbled = 0.016,
  turf = 0.042
const cobbles = 'setts:#e4e3de',
  soil = 'aggregate:#6d5a48',
  mown = ['grass:#8fbd63', 'grass:#abd27f']

const mapped = (id: string) => region.grass.find((f) => f.id === id)!.points.map(local)

// The map joins each corner of the lawn with one or two short chords. Bend
// a curve between the ends of the long sides instead.
function lawnOutline() {
  const p = mapped('w138996751')
  const [, sw1, s0, s1, s2, se0, se1, ne0, ne1, nw0, , nw1, sw2] = p
  const bend = (a: Vec2, b: Vec2, n = 6): Vec2[] => {
    // North and south sides keep v, the east and west sides keep u.
    const square = Math.abs(a[1]) > Math.abs(b[1]) ? [b[0], a[1]] : [a[0], b[1]]
    // Stay within about 0.6 m of the mapped chord.
    const corner = square.map((c, j) => 0.75 * c + 0.125 * (a[j] + b[j]))
    return Array.from({ length: n + 1 }, (_, i) => {
      const t = i / n,
        q = 1 - t
      return [0, 1].map((j) => q * q * a[j] + 2 * q * t * corner[j] + t * t * b[j]) as Vec2
    })
  }
  // Mapped order runs anticlockwise seen from above, starting in the south-west.
  return [...bend(sw2, sw1), s0, s1, s2, ...bend(se0, se1), ...bend(ne0, ne1), ...bend(nw0, nw1)].filter(
    (q, i, all) => i === 0 || Math.hypot(q[0] - all[i - 1][0], q[1] - all[i - 1][1]) > 0.02
  )
}
export const lawn = lawnOutline()

function offset(ring: Vec2[], d: number): Vec2[] {
  const n = ring.length
  let area = 0
  ring.forEach(([u, v], i) => {
    const q = ring[(i + 1) % n]
    area += u * q[1] - v * q[0]
  })
  const side = area > 0 ? 1 : -1
  const normal = (i: number): Vec2 => {
    const a = ring[(i + n) % n],
      b = ring[(i + 1) % n],
      l = Math.hypot(b[0] - a[0], b[1] - a[1])
    return [(side * (b[1] - a[1])) / l, (-side * (b[0] - a[0])) / l]
  }
  return ring.map(([u, v], i) => {
    const a = normal(i - 1),
      b = normal(i)
    const k = d / Math.max(0.5, 1 + a[0] * b[0] + a[1] * b[1])
    return [u + (a[0] + b[0]) * k, v + (a[1] + b[1]) * k]
  })
}

// River cobbles about 6 cm across, laid along the edge of the grass.
function cobbleRun(k: Kit, a: Vec2, b: Vec2, c: Vec2, d: Vec2, start = 0) {
  const w = Math.hypot(b[0] - a[0], b[1] - a[1]),
    deep = Math.hypot(d[0] - a[0], d[1] - a[1])
  const scale = 2.2
  const p = [a, b, c, d].map(([u, v]) => [u, cobbled, v] as [number, number, number])
  // Lay the scan askew, so its courses do not read as a row of small bricks.
  const uv = [
    [start, 0],
    [start + w, 0],
    [start + w, deep],
    [start, deep],
  ].map(([a, b]): Vec2 => [(a * 0.8 - b * 0.6) * scale, (a * 0.6 + b * 0.8) * scale])
  const turn = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) < 0
  for (const [i, j, l] of turn
    ? [
        [0, 1, 2],
        [0, 2, 3],
      ]
    : [
        [0, 2, 1],
        [0, 3, 2],
      ])
    k.tri(p[i], p[j], p[l], cobbles, [uv[i], uv[j], uv[l]])
}
function margin(k: Kit, ring: Vec2[], width: number) {
  const outer = offset(ring, width)
  let along = 0
  ring.forEach((a, i) => {
    const j = (i + 1) % ring.length
    cobbleRun(k, a, ring[j], outer[j], outer[i], along)
    along += Math.hypot(ring[j][0] - a[0], ring[j][1] - a[1])
  })
}

const rect = (k: Kit, u0: number, u1: number, v0: number, v1: number, y: number, finish: string) =>
  k.convexGround(
    [
      [u0, v0],
      [u0, v1],
      [u1, v1],
      [u1, v0],
    ],
    y,
    finish
  )

/** Near and far edge of the lawn on one line across the court. */
export function lawnSpan(u: number): Vec2 | undefined {
  const v: number[] = []
  lawn.forEach((a, i) => {
    const b = lawn[(i + 1) % lawn.length]
    if (a[0] > u !== b[0] > u) v.push(a[1] + ((u - a[0]) / (b[0] - a[0])) * (b[1] - a[1]))
  })
  return v.length > 1 ? [Math.min(...v), Math.max(...v)] : undefined
}

// Bands about a metre wide. Cut each band where the outline changes slope,
// so its ends stay on the edge of the turf round every corner.
function mowing(k: Kit) {
  const width = 1.02
  const us = lawn.map(([u]) => u)
  const west = Math.min(...us),
    east = Math.max(...us)
  const cuts = [...us]
  for (let u = west; u < east; u += width) cuts.push(u)
  cuts.sort((a, b) => a - b)
  for (let i = 1; i < cuts.length; i++) {
    const a = cuts[i - 1],
      b = cuts[i]
    if (b - a < 0.004) continue
    const p = lawnSpan(a + 0.001),
      q = lawnSpan(b - 0.001)
    if (!p || !q) continue
    k.convexGround(
      [
        [a, p[0]],
        [a, p[1]],
        [b, q[1]],
        [b, q[0]],
      ],
      turf,
      mown[Math.floor(((a + b) / 2 - west) / width) % 2]
    )
  }
  // The cut edge of the turf stands a little above the cobbles.
  lawn.forEach((a, i) => {
    const b = lawn[(i + 1) % lawn.length]
    k.groundWall([a[0], turf, a[1]], [a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], turf, b[1]], 'grass:#a5c47d')
  })
}

/** Paved rectangles [west, east, north, south] in court metres. */
export const walks: [number, number, number, number][] = [
  // North walk, continued past the screen to the steps of F staircase.
  [-27.4, 36.3, -28.05, -24.6],
  [36.3, 49.1, -29.35, -26.7],
  // West walk, with the entrance under the gatehouse.
  [-27.4, -22.6, -28.05, 31.6],
  [-32.3, -27.4, 5.55, 9.5],
  // Threshold of the garden gate beside C staircase.
  [-29.2, -27.4, -28.95, -26.3],
  // South walk to the paving in front of the Hall, then round its stair.
  [-27.4, 9.7, 28.2, 31.6],
  [4.6, 28.9, 26.2, 29.7],
  // East walk, the gateway, both sides of the Chapel and the Lodge.
  [23.8, 29.4, -28.05, 31.6],
  [29.4, 36.3, -25.4, 1.7],
  [29.4, 31.4, 1.7, 12.2],
  [29.4, 36.1, 11.7, 18.3],
  [28.9, 33.2, 26.55, 28.95],
  [21.9, 29.4, 29.7, 35.2],
]

/** Doors on the North Range, then the entrance range, in court metres. */
const northDoors = [-19.85, 5.9, 16.02],
  westDoors = [-15, -0.34, 24.92]

function paving(k: Kit) {
  for (const w of walks) rect(k, ...w, paved, york)
  for (const u of northDoors) rect(k, u - 0.8, u + 0.8, -30.5, -28.05, paved, york)
  for (const v of westDoors) rect(k, -29.3, -27.4, v - 0.8, v + 0.8, paved, york)
  rect(k, 39.4, 41, -30.6, -29.3, paved, york)
  margin(k, lawn, 0.62)
  for (const id of ['w138996767', 'w138996770']) {
    const ring = mapped(id)
    margin(k, ring, 0.34)
    k.convexGround(ring, turf - 0.012, 'grass:#8ab660')
  }
  // Beds along the North Range, edged with cobbles between the doors.
  const breaks = [-27.4, ...northDoors.flatMap((u) => [u - 0.8, u + 0.8]), 35.8]
  for (let i = 0; i < breaks.length; i += 2) {
    const a = breaks[i],
      b = breaks[i + 1]
    rect(k, a, b, -30.7, -28.35, -0.012, soil)
    cobbleRun(k, [a, -28.4], [b, -28.4], [b, -28.05], [a, -28.05])
  }
  const edges = [-26, -15.8, -14.2, -1.14, 0.46, 5.2, 9.85, 24.12]
  for (let i = 0; i < edges.length; i += 2)
    cobbleRun(k, [-27.75, edges[i]], [-27.75, edges[i + 1]], [-27.4, edges[i + 1]], [-27.4, edges[i]])
  // Beds either side of the Lodge porch and inside the garden screen.
  for (const [v0, v1] of [
    [18.2, 26.55],
    [28.95, 33.9],
  ])
    rect(k, 28.9, 33.2, v0, v1, 0.012, soil)
  for (const [v0, v1] of [
    [-24.5, -15.75],
    [-11.5, -2.8],
  ])
    rect(k, 34.75, 36.35, v0, v1, turf, soil)
}

type Random = ReturnType<typeof rng>
type Point = [number, number, number]
const red = ['#d0402c', '#d9532f', '#c2352c']

// A low row of red bedding between the grass and the strap leaves, 2014.
function bedding(k: Kit, random: Random) {
  for (const [v0, v1] of [
    [-24.2, -16],
    [-11.2, -3.1],
  ])
    for (let v = v0; v < v1; v += 0.24) {
      const u = 34.95 + random(0.14)
      rigid(k, k.ground(u, v), () => {
        spray(k, random, [u, 0.03, v], 0.2, ['#8bab5c', '#799a50'], 4)
        flowers(k, random, [u, 0.15, v], 0.12, 5, red)
      })
    }
}

function flowers(k: Kit, random: Random, [x, y, z]: Point, reach: number, n: number, tints: string[]) {
  for (let i = 0; i < n; i++) {
    const t = i * 2.4 + random(),
      r = reach * Math.sqrt((i + 0.5) / n)
    k.box(
      x + r * Math.cos(t),
      y + random(0.07),
      z + r * Math.sin(t),
      0.05,
      0.022,
      0.05,
      tints[i % tints.length],
      random(1) - 0.5,
      t,
      random(1) - 0.5
    )
  }
}

/** Half barrels stand on the cobbles at the two western corners of the lawn. */
export const tubs: Vec2[] = [
  [-22.55, -24.95],
  [-23.45, -24.3],
  [-24.0, -23.35],
  [-22.35, 28.75],
  [-23.3, 28.05],
  [-23.95, 27.05],
]
export function halfBarrel(k: Kit, random: Random, bloom: string[]) {
  k.cyl(0, 0.24, 0, 0.33, 0.27, 0.46, '#5b4c3e', 16)
  for (const [y, a, b] of [
    [0.09, 0.3, 0.286],
    [0.37, 0.334, 0.322],
  ])
    k.cyl(0, y, 0, a, b, 0.04, '#2f2d2a', 16)
  k.cyl(0, 0.468, 0, 0.3, 0.3, 0.02, '#3b2f26', 14)
  spray(k, random, [0, 0.44, 0], 0.36, leafy, 8)
  flowers(k, random, [0, 0.55, 0], 0.33, 42, bloom)
}
const leafy = ['#8fb261', '#7ea056', '#a4c273']
// The court barrels each held a climber trained up a cane in 2009.
function climber(k: Kit, random: Random) {
  halfBarrel(k, random, ['#c8455f', '#e2dde2', '#a23c74', '#cf4a34'])
  k.rod(0, 0.46, 0, 0, 1.62, 0, 0.012, '#8d7a56', 5)
  for (const y of [0.66, 0.82, 0.98, 1.14, 1.3, 1.44])
    spray(k, random, [random(0.1) - 0.05, y, random(0.1) - 0.05], 0.31 - y * 0.08, leafy, 4)
}

// The dark conifer beyond the gate stands above the screen in every view of
// 2005 to 2014. Its place and height were found from two photographs of
// 2010, good to about 1.5 m. The spreading tree by the Chapel is placed from
// one of them and the 2014 view. The 2023 map draws one large tree here.
export const conifer: Vec2 = [-732.7, 320.4],
  spreading: Vec2 = [-733.9, 326]
function conical(k: Kit, random: Random) {
  const height = 11.8,
    reach = 2.15
  k.cyl(0, 0.7, 0, 0.17, 0.24, 1.6, '#57483b', 9)
  // Rounded base, long taper and a blunt head.
  const wide = (t: number) => reach * Math.min(1, 0.7 + t * 2.4) * Math.pow(1 - t, 0.52)
  const tiers = 7
  for (let i = 0; i < tiers; i++) {
    const a = i / tiers,
      b = (i + 1) / tiers
    k.cyl(
      0,
      0.45 + ((a + b) / 2) * (height - 0.9),
      0,
      wide(Math.min(0.985, b)) * 0.56,
      wide(a) * 0.56,
      (height - 0.9) / tiers + 0.02,
      'grass:#6f8f4d',
      11
    )
  }
  const tint = ['#9cba74', '#89a864', '#aac482', '#7d9c59']
  const n = 600
  for (let i = 0; i < n; i++) {
    const t = Math.pow((i + 0.5) / n, 1.1),
      a = i * 2.39996
    const r = wide(t) * (0.42 + random(0.2)),
      y = 0.25 + t * (height - 1.1)
    spray(k, random, [r * Math.cos(a), y, r * Math.sin(a)], 1.02 - 0.42 * t, [tint[i % 4]], 2)
  }
}
function layered(k: Kit, random: Random) {
  const bark = '#6d6052',
    tints = ['#a9c77c', '#94b86a', '#bdd391', '#86a85e']
  for (let i = 0; i < 5; i++) {
    const a = i * 1.27 + 0.4,
      lean = 0.45 + random(0.5),
      top = 3.6 + random(1.6)
    const u = lean * Math.cos(a),
      v = lean * Math.sin(a)
    k.rod(0.08 * Math.cos(a), -0.1, 0.08 * Math.sin(a), u, top, v, 0.05, bark, 7)
    for (let j = 0; j < 6; j++) {
      const t = 0.32 + j * 0.13,
        b = a + (j % 2 ? 1 : -1) * (0.5 + random(0.9)),
        out = (2.25 - 1.2 * t) * (0.75 + random(0.4))
      const p: [number, number, number] = [u * t, top * t, v * t],
        q: [number, number, number] = [u * t + out * Math.cos(b), top * t + 0.35, v * t + out * Math.sin(b)]
      k.rod(...p, ...q, 0.02, bark, 5)
      for (let m = 1; m <= 4; m++) {
        const f = 0.28 + m * 0.19
        spray(
          k,
          random,
          [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f],
          0.86,
          tints,
          6,
          m % 2 === 0
        )
      }
    }
    spray(k, random, [u, top - 0.1, v], 1.1, tints, 9)
  }
}

// Shrubs as tall as the railings behind the screen, and garden growth above
// the fence on Sidgwick Avenue. Species and positions are approximate.
// https://www.geograph.org.uk/photo/5529260
export const shrubs: [x: number, z: number, height: number][] = [
  [-737.2, 321.4, 1.9],
  [-737.4, 323.1, 2.2],
  [-737.5, 324.9, 2.0],
  [-737.7, 326.7, 2.3],
  [-737.8, 328.6, 2.0],
  [-735.8, 328.4, 2.1],
  [-736.0, 306.6, 1.7],
  [-736.1, 308.6, 2.0],
  [-736.2, 310.6, 1.8],
  [-736.4, 312.7, 1.9],
  [-746.8, 390.6, 3.0],
  [-743.4, 391.1, 3.3],
  [-740.4, 390.8, 2.7],
  [-736.6, 391.3, 3.5],
  [-733.2, 391.2, 2.9],
  [-729.2, 391.5, 3.2],
  [-725.0, 391.4, 2.8],
  [-721.2, 391.8, 3.4],
  [-717.0, 391.6, 3.0],
  [-712.6, 392.0, 3.3],
  [-708.4, 391.9, 2.8],
  [-704.0, 392.2, 3.2],
]
const greens = [
  ['#8fb165', '#7c9d57', '#a3c077'],
  ['#84a363', '#739357', '#9ab575'],
  ['#9dba70', '#88a75e', '#b5cb88'],
]
/** A loose rounded shrub at the present origin. */
export function bush(k: Kit, random: Random, height: number, i: number, reach = 0.42 * height + 0.12) {
  k.ball(0, height * 0.4, 0, reach * 0.42, height * 0.33, reach * 0.42, 'grass:#6f8d4e')
  const n = Math.round(24 + height * 11)
  for (let j = 0; j < n; j++) {
    const c = 1 - (1.8 * (j + 0.5)) / n,
      a = j * 2.39996,
      r = Math.sqrt(1 - c * c) * reach * (0.42 + random(0.16))
    spray(
      k,
      random,
      [r * Math.cos(a), height * (0.4 + 0.36 * c), r * Math.sin(a)],
      0.36 + height * 0.12,
      greens[i % 3],
      3
    )
  }
}

/** Ground and planting between the ranges. Drawn once, with the Chapel. */
export function oldCourt(k: Kit) {
  if (k.scope === 'building') return
  const random = rng(1882)
  terrain(k, () =>
    k.at(centre[0], 0, centre[1], -slope, () => {
      paving(k)
      mowing(k)
      bedding(k, random)
    })
  )
  const plant = (x: number, z: number, paint: () => void) =>
    rigid(k, k.ground(x, z), () => k.at(x, 0, z, 0, paint))
  for (const [u, v] of tubs) plant(...courtPoint(u, v), () => climber(k, random))
  plant(...conifer, () => conical(k, random))
  plant(...spreading, () => layered(k, random))
  shrubs.forEach(([x, z, h], i) => plant(x, z, () => bush(k, random, h, i)))
}
