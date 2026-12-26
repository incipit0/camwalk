import { ShapeUtils, Vector2 } from 'three'
import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { sheet, threshold, walls, type P3 } from '../regional/placeParts'
import { quad } from '../regional/wychfieldParts'
import type { BuildingDetail } from './types'

// Former Chapel of All Souls, now a workshop. The approach follows the
// centreline of w403327889 to the south-west gable. The tower stands on
// the right and the vestry on the opposite long wall towards the east.
// Luke Jacob's survey (6 April 2013), pp. 9–14, plates 7–9 and 11–14.
// https://www.arct.cam.ac.uk/system/files/documents/Luke%20Jacob%20All%20Souls%20Chapel%20Cambridge.pdf
// Storey's Way appraisal (8 April 2008), section 6.4 and appendix 2.
// https://www.cambridge.gov.uk/media/5789/storeys-way-conservation-area-appraisal.pdf
// The rectangular OSM plan omits the small projections. Their sizes,
// window spacing, tracery, brick and stone colours and the spire height
// are estimates. Treat the EA 5.3/7.5 range as samples on the steep roof.

const flint = 'flint:#aaa79e',
  stone = 'stone:#d5c5a3',
  pale = 'stone:#e2d6b8',
  brick = 'brick:#a35a40',
  iron = 'metal:#373934',
  lead = 'metal:#616664',
  glass = 'glass:#374345',
  tiles = 'slate:#a06a4d'
const eaves = 4.23,
  ridge = 7.54
type Ring = Vec2[]

/** A face in the wall plane with full-depth cuts, including the cusps. */
function plate(k: Kit, outline: Ring, holes: Ring[], z: number, finish: string) {
  const vectors = (p: Ring) => p.map(([x, y]) => new Vector2(x, y))
  const points = [outline, ...holes].flat()
  for (const [a, b, c] of ShapeUtils.triangulateShape(vectors(outline), holes.map(vectors))) {
    const p = points[a],
      q = points[b],
      r = points[c]
    k.tri([p[0], p[1], z], [q[0], q[1], z], [r[0], r[1], z], finish)
  }
}

// Counter-clockwise opening. Reverse the contour for the outer reveal.
function lining(k: Kit, ring: Ring, front: number, back: number, finish: string) {
  ring.forEach(([x, y], i) => {
    const [u, v] = ring[(i + 1) % ring.length]
    sheet(
      k,
      [
        [x, y, front],
        [u, v, front],
        [u, v, back],
        [x, y, back],
      ],
      finish
    )
  })
}

function circle(x: number, y: number, r: number, n = 12): Ring {
  return Array.from({ length: n }, (_, i) => {
    const a = (i * 2 * Math.PI) / n
    return [x + Math.cos(a) * r, y + Math.sin(a) * r]
  })
}

/** Two compass arcs meeting at the crown. */
function arch(x: number, foot: number, spring: number, r: number): Ring {
  const offset = r * 0.55,
    radius = r + offset,
    angle = Math.acos(offset / radius)
  const ring: Ring = [
    [x - r, foot],
    [x + r, foot],
  ]
  for (let i = 0; i <= 12; i++) {
    const a = (angle * Math.min(i, 12 - i)) / 6
    ring.push([x + (i > 6 ? -1 : 1) * (radius * Math.cos(a) - offset), spring + radius * Math.sin(a)])
  }
  return ring
}

function trefoil(x: number, foot: number, spring: number, r: number): Ring {
  const half: Ring = [
    [1, 0],
    [0.93, 0.32],
    [0.73, 0.51],
    [0.4, 0.53],
    [0.51, 0.85],
    [0.39, 1.16],
  ]
  const head: Ring = [
    ...half,
    [0, 1.41],
    ...half
      .slice()
      .reverse()
      .map(([u, v]): Vec2 => [-u, v]),
  ]
  return [[x - r, foot], [x + r, foot], ...head.map(([u, v]): Vec2 => [x + u * r, spring + v * r])]
}

/** Thin lead cames clipped to the straight part of each light. */
function diamonds(k: Kit, x: number, r: number, foot: number, spring: number, z: number) {
  const m = 1.38
  for (const sign of [-1, 1]) {
    for (let y = foot - 2 * r * m + 0.19; y < spring; y += 0.39) {
      const low = Math.max(foot, y),
        high = Math.min(spring, y + 2 * r * m)
      if (high - low < 0.02) continue
      const a = x + sign * ((low - y) / m - r),
        b = x + sign * ((high - y) / m - r)
      sheet(
        k,
        [
          [a - 0.009, low, z],
          [a + 0.009, low, z],
          [b + 0.009, high, z],
          [b - 0.009, high, z],
        ],
        iron
      )
    }
  }
}

/** Carve the panes through the stone, then glaze them behind its rear edge. */
function tracery(k: Kit, ring: Ring, cuts: Ring[], out: number, deep: number) {
  plate(k, ring, cuts, out, pale)
  lining(k, ring.slice().reverse(), out, 0, stone)
  for (const cut of cuts) {
    lining(k, cut, out, deep, stone)
    plate(k, cut, [], deep, glass)
  }
}

type Window = [at: number, lights: number, halfWidth: number]
function lancet(k: Kit, [x, n, r]: Window, east = false) {
  const foot = east ? 1.62 : 1.4,
    spring = east ? 3.57 : 2.72
  const ring = arch(x, foot, spring, r)
  const step = (2 * r - 0.18) / n,
    half = step / 2 - 0.057
  const start = foot + 0.13,
    deep = -0.19
  const panes: Ring[] = []
  for (let i = 0; i < n; i++) {
    const u = x + step * (i + 0.5 - n / 2),
      y = spring + (n === 1 ? 0.04 : n === 3 && i === 1 ? 0.24 : -0.14)
    panes.push(trefoil(u, start, y, half))
    diamonds(k, u, half, start, y, deep + 0.008)
  }
  if (n > 1) panes.push(circle(x, spring + r * 0.89, r * 0.19))
  tracery(k, ring, panes, 0.055, deep)
  k.box(x, foot - 0.03, 0.055, 2 * r + 0.22, 0.13, 0.27, stone)
  return ring
}

function rose(k: Kit) {
  const y = 4.93
  const ring = circle(0, y, 1.12, 32),
    stoneRing = circle(0, y, 0.94, 32)
  const cuts = [circle(0, y, 0.235)]
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3
    cuts.push(circle(Math.sin(a) * 0.572, y + Math.cos(a) * 0.572, 0.219))
  }
  plate(k, ring, [stoneRing], 0.055, brick)
  lining(k, ring.slice().reverse(), 0.055, 0, brick)
  tracery(k, stoneRing, cuts, 0.085, -0.22)
  return ring
}

function westDoor(k: Kit, foot: number) {
  const spring = 2.01,
    outer = arch(0, foot, spring, 1.106),
    inner = arch(0, foot + 0.004, spring, 0.876)
  const leaf = arch(0, foot + 0.008, spring, 0.781)
  plate(k, outer, [inner], 0.044, brick)
  lining(k, outer.slice().reverse(), 0.044, 0, brick)
  plate(k, inner, [leaf], 0.095, pale)
  lining(k, inner.slice().reverse(), 0.095, 0.044, stone)
  lining(k, leaf, 0.095, -0.24, stone)
  plate(k, leaf, [], -0.24, 'matte:#66432c')
  // The oak boards are applied over a red pine door. Narrow joints run
  // right up the arch, with wrought-iron straps on each leaf.
  for (let i = -5; i <= 5; i++) {
    const x = i * 0.13
    const top = spring + Math.sqrt(1.21 ** 2 - (Math.abs(x) + 0.43) ** 2) - 0.018
    quad(k, x - 0.007, x + 0.007, foot, top, -0.233, 'matte:#32271d')
  }
  for (const s of [-1, 1]) {
    for (const y of [0.59, 1.69]) {
      k.box(s * 0.486, y, -0.217, 0.61, 0.062, 0.032, iron)
      k.box(s * 0.196, y, -0.199, 0.132, 0.132, 0.025, iron, 0, 0, Math.PI / 4)
    }
    k.cyl(s * 0.115, 1.13, -0.197, 0.054, 0.054, 0.089, iron, 8, Math.PI / 2)
  }
  k.box(0, foot - 0.046, 0.041, 1.84, 0.098, 0.62, stone)
  return outer
}

// The larger buttresses flank the altar end. Return the dressed stepping
// over a dark flint core at the foot of each one.
function buttress(k: Kit, x: number, base: number, tall = false) {
  const out = tall ? 0.57 : 0.46,
    high = tall ? 3.58 : 2.84
  k.box(x, (base + high) / 2, out / 2 - 0.02, 0.41, high - base, out, flint)
  k.box(x, high - 0.01, out / 2, 0.49, 0.18, out + 0.09, pale, 0.28)
  k.box(x, base / 2 + 0.18, out / 2, 0.53, 0.36 - base, out + 0.065, stone)
  for (let j = 0; j < (tall ? 6 : 5); j++) {
    const y = 0.38 + j * 0.495
    quad(k, x - 0.205, x + 0.205, y, y + 0.468, out - 0.015, j % 2 ? stone : pale)
  }
}

function plinth(k: Kit, l: number, r: number, base: number) {
  k.box((l + r) / 2, (base + 0.39) / 2, 0.052, r - l, 0.39 - base, 0.177, stone)
  k.box((l + r) / 2, 0.43, 0.065, r - l, 0.094, 0.186, pale)
  k.box((l + r) / 2, 1.13, 0.018, r - l, 0.122, 0.125, stone)
}

/** A low return with two square-headed lights set under the main slope. */
function vestry(k: Kit, base: number) {
  const dark = 'matte:#4a4841'
  k.box(0, (2.8 + base) / 2, 0.15, 2.83, 2.8 - base, 0.4, flint)
  k.box(0, 1.74, 0.368, 1.48, 1.39, 0.073, stone)
  for (const x of [-0.324, 0.324]) {
    quad(k, x - 0.261, x + 0.261, 1.18, 2.31, 0.409, glass)
    diamonds(k, x, 0.257, 1.18, 2.31, 0.416)
  }
  k.box(0, 2.46, 0.39, 1.65, 0.16, 0.172, pale)
  k.box(0, 1.04, 0.4, 1.63, 0.14, 0.168, pale)
  k.box(0, 2.846, 0.19, 3.12, 0.15, 0.565, dark)
  sheet(
    k,
    [
      [-1.56, 2.91, 0.475],
      [1.56, 2.91, 0.475],
      [1.56, 3.37, -0.03],
      [-1.56, 3.37, -0.03],
    ],
    tiles
  )
  for (const s of [-1, 1]) {
    const x = 1.55 * s
    const cheek: P3[] = [
      [x, 2.91, 0.475],
      [x, 2.91, -0.03],
      [x, 3.37, -0.03],
    ]
    sheet(k, s === 1 ? cheek : cheek.reverse(), flint)
  }
}

function side(k: Kit, w: number, base: number, south: boolean) {
  const lights: Window[] = south
    ? [
        [-3.91, 1, 0.45],
        [-1.22, 1, 0.45],
        [1.54, 2, 0.685],
        [4.55, 3, 0.9],
      ]
    : [
        [-0.97, 2, 0.685],
        [1.86, 1, 0.45],
        [4.67, 1, 0.45],
      ]
  const cuts = lights.map((v) => lancet(k, v))
  plate(
    k,
    [
      [-w / 2, base],
      [w / 2, base],
      [w / 2, eaves],
      [-w / 2, eaves],
    ],
    cuts,
    0,
    flint
  )
  plinth(k, -w / 2 + (south ? 1.09 : 0), w / 2, base)
  for (const x of south ? [-5.34, -2.6, 0.13, 3.04, 6.22] : [-6.21, -2.48, 0.49, 3.28, 6.14])
    buttress(k, x, base, south ? x > 3 : x < -6)
  if (!south) k.at(-4.21, 0, 0, 0, () => vestry(k, base))
  const short = south ? 0.89 : 0
  k.box(short / 2, eaves - 0.27, 0.228, w + 0.12 - short, 0.12, 0.14, lead)
  for (const x of south ? [-4.92, 5.83] : [-5.82, 5.83]) {
    k.box(x, 2.05, 0.102, 0.074, 3.716, 0.08, lead)
    k.box(x, 3.875, 0.157, 0.074, 0.08, 0.194, lead)
  }
}

// Hexagonal belfry. The inclined blades stand in front of six shadowed
// openings with a slender limestone post at each corner.
function belfry(k: Kit, x: number, base: number) {
  k.at(x, 0, -0.47, 0, () => {
    const shaft = 6.26
    k.cyl(0, (shaft + base) / 2, 0, 0.784, 0.798, shaft - base, flint, 6)
    k.cyl(0, (base + 0.47) / 2, 0, 0.849, 0.901, 0.47 - base, stone, 6)
    for (const y of [0.51, 3.78, 5.91, 6.22]) k.cyl(0, y, 0, 0.808, 0.829, 0.13, stone, 6)
    k.cyl(0, 6.35, 0, 0.846, 0.763, 0.2, pale, 6)
    k.cyl(0, 7.013, 0, 0.61, 0.61, 1.18, 'matte:#353636', 6)
    for (let i = 0; i < 6; i++) {
      const angle = (i * Math.PI) / 3
      k.box(Math.sin(angle) * 0.684, 7.03, Math.cos(angle) * 0.684, 0.205, 1.19, 0.195, pale, 0, angle)
      k.at(0, 0, 0, angle + Math.PI / 6, () => {
        for (let j = 0; j < 5; j++) {
          const y = 6.49 + j * 0.21
          sheet(
            k,
            [
              [-0.307, y, 0.706],
              [0.307, y, 0.706],
              [0.307, y + 0.16, 0.54],
              [-0.307, y + 0.16, 0.54],
            ],
            lead
          )
        }
      })
    }
    k.cyl(0, 7.65, 0, 0.847, 0.791, 0.17, stone, 6)
    k.cyl(0, 7.82, 0, 0.69, 0.937, 0.23, lead, 6)
    k.cyl(0, 9.21, 0, 0.024, 0.698, 2.56, lead, 6)
    k.cyl(0, 10.52, 0, 0.041, 0.066, 0.118, iron, 6)
  })
}

function gable(k: Kit, w: number, base: number, foot: number, west: boolean) {
  // The rose and the altar window are set in the same wall as the gable.
  const ends: Ring = [
    [-w / 2, base],
    [w / 2, base],
    [w / 2, eaves],
    [0, ridge],
    [-w / 2, eaves],
  ]
  const holes = west ? [westDoor(k, foot), rose(k)] : [lancet(k, [0, 3, 1.46], true)]
  plate(k, ends, holes, 0, flint)
  if (west) {
    plinth(k, -w / 2, -1.112, base)
    plinth(k, 1.112, w / 2 - 1.11, base)
    belfry(k, w / 2 - 0.52, base)
  } else plinth(k, -w / 2, w / 2, base)
  for (const s of [-1, 1]) {
    if (s < 0 || !west) buttress(k, s * (w / 2 - 0.48), base, !west)
    const run = w / 2,
      rise = ridge - eaves,
      slope = Math.atan2(rise, run)
    const reach = west && s > 0 ? 0.79 : 1
    k.box(
      (s * run * reach) / 2,
      ridge - (rise * reach) / 2 + 0.056,
      0,
      Math.hypot(run, rise) * reach + 0.186,
      0.176,
      0.25,
      pale,
      0,
      0,
      -s * slope
    )
  }
  k.box(0, ridge + 0.148, 0, 0.384, 0.196, 0.335, stone)
  k.box(0, ridge + 0.56, 0, 0.123, 0.731, 0.124, pale)
  k.box(0, ridge + 0.674, 0, 0.544, 0.126, 0.127, pale)
}

function roof(k: Kit, [a, b, c, d]: Vec2[]) {
  const west: Vec2 = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2]
  const east: Vec2 = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2]
  const high = ([x, z]: Vec2): P3 => [x, ridge, z]
  const low = ([x, z]: Vec2, [u, v]: Vec2): P3 => [
    x + (x - u) * 0.064,
    eaves - (ridge - eaves) * 0.064,
    z + (z - v) * 0.064,
  ]
  const edge = ([x, z]: Vec2): P3 => [x, eaves - 0.15, z]
  for (const [p, q, from, to] of [
    [a, b, west, east],
    [c, d, east, west],
  ]) {
    const l = low(p, from),
      r = low(q, to)
    sheet(k, [l, r, high(to), high(from)], tiles)
    sheet(k, [r, l, edge(p), edge(q)], 'matte:#665744')
  }
  const angle = Math.atan2(west[1] - east[1], east[0] - west[0])
  const len = Math.hypot(east[0] - west[0], east[1] - west[1])
  k.at((west[0] + east[0]) / 2, 0, (west[1] + east[1]) / 2, angle, () => {
    // The north pitch gained four roof lights when the building became
    // a workshop. Allow a flue by the vestry. Spacing and sizes estimated.
    const tilt = -Math.PI / 4
    for (const x of [-4.73, -1.87, 1.04, 4.45]) {
      k.box(x, ridge - 1.56, -1.62, 0.98, 0.148, 1.52, lead, tilt)
      k.box(x, ridge - 1.491, -1.688, 0.824, 0.058, 1.36, 'glass:#4f6066', tilt)
    }
    k.cyl(2.65, 7, -1.24, 0.106, 0.106, 1.94, lead, 8)
    k.cyl(2.65, 7.995, -1.24, 0.134, 0.154, 0.068, iron, 8)
    // Alternating small and large cappings between the limestone crosses.
    for (let i = 0; i < 34; i++) {
      const x = len * ((i + 0.5) / 34 - 0.5),
        h = i % 2 ? 0.167 : 0.123
      k.box(x, ridge - 0.008, 0, len / 34 - 0.004, h, 0.206, i % 2 ? '#8d4635' : '#ab614a')
    }
  })
}

export default {
  id: 'w130067994',
  name: 'Former Chapel of All Souls',
  view: [-1216.2, -1468.35, -1209.25, -1479.55, 3.88],
  wall: flint,
  eaves,
  roof: tiles,
  roofRise: ridge - eaves,
  mass(k, site) {
    if (site.points.length !== 4) return false
    walls(k, site, eaves, (face, base, i) => {
      if (i === 0 || i === 2) side(k, face.w, base, i === 0)
      else {
        const foot = i === 3 ? threshold(k, site, face, 0) + 0.066 : 0
        gable(k, face.w, Math.min(base, foot - 0.13), foot, i === 3)
      }
      // Alternate the lengths of the stone quoins at the flint corners.
      for (const s of [-1, 1]) {
        if ((i === 0 && s < 0) || (i === 3 && s > 0)) continue
        for (let j = 0; j < 10; j++) {
          const x = (s * face.w) / 2,
            y = 0.485 + j * 0.363
          const end = x - s * ((j + i) % 2 ? 0.228 : 0.362)
          quad(k, Math.min(x, end), Math.max(x, end), y, y + 0.349, 0.014, j % 3 === 2 ? stone : pale)
        }
      }
    })
    roof(k, site.points)
    return true
  },
} satisfies BuildingDetail
