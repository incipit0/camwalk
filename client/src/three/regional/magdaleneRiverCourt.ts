import type { Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { terrain, type Kit } from '../kit'
import { length, nearest, yawOf } from '../streetPlan'
import { walkHeight } from '../walkHeight'
import { along, dress, iron, inward, prism, weathered, type Point } from './magdaleneCourt'

// The wrought-iron gates of River Court, by F. C. Penrose, 1873, with stone
// piers, urns and spiked railings on a low curved wall. The line follows the
// gap in the two mapped lawns, where the private drive meets the pavement.
// Heights are estimated from the photographs. The leaves are closed in most
// views. They are drawn open into the court so that the drive stays clear.
// https://historicengland.org.uk/listing/the-list/list-entry/1332184
// https://commons.wikimedia.org/wiki/File:Magdalene_College_River_Court_gate_and_railings.jpg
// https://www.geograph.org.uk/photo/5936309
const gilt = 'metal:#cda54b'
const sides = [-1, 1]

const curve = (x: number, y: number, r: number, s: number, from = 0, turns = 1.6) => {
  const points: Vec2[] = []
  const n = Math.max(7, Math.round(turns * 9))
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const a = from + s * t * turns * Math.PI * 2
    const d = r * (1 - 0.8 * t)
    points.push([x + d * Math.cos(a), y + d * Math.sin(a)])
  }
  return points
}
function trace(k: Kit, points: Vec2[], r = 0.012) {
  for (let i = 1; i < points.length; i++) k.rod(...points[i - 1], 0, ...points[i], 0, r, iron, 4)
}
// Mirror each piece of scrollwork about the middle of the gate.
function mirrored(k: Kit, points: Vec2[], r?: number) {
  for (const s of sides)
    trace(
      k,
      points.map(([x, y]) => [s * x, y]),
      r
    )
}

function overthrow(k: Kit, w: number) {
  const y = 2.86
  for (const [h, t] of [
    [y, 0.06],
    [y + 0.17, 0.035],
    [y + 0.24, 0.05],
  ])
    k.box(0, h, 0, w, t, 0.055, iron)
  for (let i = 0; i <= 14; i++) k.box(w * (i / 14 - 0.5), y + 0.09, 0, 0.018, 0.16, 0.018, iron)
  const base = y + 0.27
  for (const x of [0.33, 0.72, 1.1, 1.47]) {
    mirrored(k, curve(x, base + 0.13, 0.13, 1, -Math.PI / 2))
    mirrored(k, curve(x - 0.19, base + 0.11, 0.1, -1, -Math.PI / 2))
  }
  // The stepped outline rises to a narrow neck beneath the urn.
  mirrored(
    k,
    [
      [w / 2 - 0.05, base],
      [w / 2 - 0.1, base + 0.3],
      [1.02, base + 0.34],
      [0.95, base + 0.52],
      [0.72, base + 0.55],
      [0.64, base + 0.9],
      [0.45, base + 0.94],
      [0.43, base + 1.12],
      [0.3, base + 1.3],
      [0.12, base + 1.46],
      [0.09, base + 1.72],
    ],
    0.017
  )
  for (const [x, h, r, s] of [
    [0.86, 0.4, 0.13, -1],
    [0.62, 0.42, 0.17, 1],
    [0.36, 0.33, 0.12, -1],
    [0.53, 0.72, 0.13, -1],
    [0.32, 0.98, 0.14, 1],
    [0.17, 1.22, 0.12, -1],
    [0.72, 0.68, 0.1, 1],
    [1.3, 0.42, 0.12, 1],
  ])
    mirrored(k, curve(x, base + h, r, s, -Math.PI / 2))
  mirrored(
    k,
    [
      [0, base + 0.05],
      [0.2, base + 0.22],
      [0.27, base + 0.5],
      [0.22, base + 0.72],
      [0, base + 0.78],
    ],
    0.02
  )
  k.box(0, base + 0.86, 0.012, 0.13, 0.15, 0.02, gilt)
  for (const x of [0.62, 0.36]) for (const s of sides) k.ball(s * x, base + 0.99, 0, 0.035, 0.05, 0.03, gilt)
  for (const [h, r] of [
    [1.74, 0.12],
    [1.86, 0.06],
    [1.96, 0.11],
    [2.05, 0.07],
  ])
    k.ball(0, base + h, 0, r, 0.055, r, iron)
  k.ball(0, base + 2.15, 0, 0.055, 0.08, 0.055, gilt)
  for (const s of sides) {
    const x = s * 1.18
    for (const [u, v] of [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ])
      k.rod(x + u * 0.1, base + 0.33, v * 0.07, x + u * 0.018, base + 1.16, v * 0.018, 0.012, iron, 5)
    for (const h of [0.45, 0.62, 0.8, 0.97])
      k.ball(x, base + h, 0, 0.1 - h * 0.075, 0.035, 0.08 - h * 0.05, iron)
    k.ball(x, base + 1.22, 0, 0.035, 0.09, 0.035, gilt)
    k.ball(s * (w / 2 - 0.12), base + 0.42, 0, 0.03, 0.07, 0.03, gilt)
  }
}

function leaf(k: Kit, w: number, s: number) {
  // The hinge is at x = 0 and the free edge at s × w.
  const x = (u: number) => s * u
  for (const y of [0.1, 0.36, 1.05, 1.16, 2.6, 2.76]) k.box(x(w / 2), y, 0, w, 0.036, 0.05, iron)
  k.box(x(0.03), 1.46, 0, 0.055, 2.76, 0.065, iron)
  k.box(x(w - 0.03), 1.46, 0, 0.045, 2.76, 0.055, iron)
  k.box(x(0.27), 1.46, 0, 0.024, 2.7, 0.03, iron)
  const n = 11
  for (let i = 1; i < n; i++) k.box(x(0.27 + ((w - 0.3) * i) / n), 1.44, 0, 0.022, 2.66, 0.024, iron)
  for (let i = 0; i < 6; i++) {
    trace(k, curve(x(0.15), 1.32 + i * 0.235, 0.09, i % 2 ? 1 : -1, Math.PI / 2, 1.2), 0.009)
    trace(k, curve(x(0.4 + i * 0.22), 0.23, 0.09, i % 2 ? 1 : -1, Math.PI / 2, 1.2), 0.009)
  }
}

function pier(k: Kit, faceYaw: number) {
  const stone = 'portland:#d9ccb8'
  k.at(0, 0, 0, faceYaw, () => {
    k.box(0, 0.12, 0, 0.98, 0.86, 0.98, 'portland:#cbbda6')
    k.box(0, 0.58, 0, 0.9, 0.09, 0.9, dress)
    k.box(0, 0.67, 0, 0.84, 0.1, 0.84, stone)
    k.box(0, 1.68, 0, 0.76, 2, 0.76, stone)
    for (const [y, w, tint] of [
      [2.66, 0.8, dress],
      [2.74, 0.88, stone],
      [2.82, 0.98, stone],
      [2.89, 1.08, dress],
      [2.95, 1.14, weathered],
    ] as const)
      k.box(0, y, 0, w, 0.09, w, tint)
    k.box(0, 3.03, 0, 0.62, 0.1, 0.62, weathered)
    // Sunk panel, shield and hanging carved drop towards the street.
    for (const s of sides) k.box(s * 0.27, 1.62, 0.385, 0.03, 1.7, 0.03, dress)
    for (const y of [0.78, 2.46]) k.box(0, y, 0.385, 0.57, 0.03, 0.03, dress)
    k.box(0, 2.15, 0.39, 0.2, 0.26, 0.06, dress)
    k.box(0, 2.02, 0.39, 0.142, 0.142, 0.055, dress, 0, 0, Math.PI / 4)
    for (const s of sides) {
      k.ball(s * 0.15, 2.27, 0.39, 0.075, 0.06, 0.05, dress)
      k.ball(s * 0.16, 2.08, 0.39, 0.05, 0.1, 0.04, dress)
    }
    for (const [y, r] of [
      [1.84, 0.08],
      [1.72, 0.06],
      [1.61, 0.042],
    ])
      k.ball(0, y, 0.39, r, 0.075, 0.045, dress)
  })
  prism(
    k,
    0,
    0,
    [
      [3.08, 0.24],
      [3.16, 0.22],
      [3.24, 0.1],
      [3.34, 0.075],
      [3.42, 0.12],
      [3.5, 0.2],
      [3.66, 0.3],
      [3.82, 0.33],
      [3.86, 0.29],
      [3.95, 0.25],
      [4.0, 0.31],
      [4.04, 0.29],
      [4.14, 0.13],
      [4.18, 0.05],
      [4.26, 0.055],
      [4.31, 0.02],
    ],
    'portland:#968b7b',
    14
  )
  for (const s of sides) k.box(s * 0.33, 3.83, 0, 0.07, 0.2, 0.09, 'portland:#968b7b')
}

// The outer face of the dwarf wall stays on the lawn side of the pavement.
const west: Vec2[] = [
  [-87.95, -675.75],
  [-81.1, -670.55],
  [-80.3, -670.45],
  [-79.65, -670.72],
  [-79.0, -670.6],
]
const east: Vec2[] = [
  [-75.02, -667.2],
  [-74.72, -666.55],
  [-74.72, -665.85],
  [-74.2, -665.2],
  [-69.5, -661.35],
]
export const gateLine: [Vec2, Vec2] = [
  [-78.3, -670],
  [-75.7, -667.8],
]

function railing(k: Kit, line: Vec2[], ground: (p: Vec2) => number) {
  for (let i = 1; i < line.length; i++) {
    const a = line[i - 1],
      b = line[i],
      w = length(a, b)
    const low = ground(a),
      high = ground(b)
    const y = Math.max(low, high) - 0.02
    const foot = Math.min(low, high) - 0.25
    const [x, z] = along(a, b, w / 2)
    k.at(x, 0, z, yawOf(a, b), () => {
      k.box(0, (y + 0.5 + foot) / 2, 0, w + 0.06, y + 0.5 - foot, 0.32, 'portland:#c6bfb3')
      k.box(0, y + 0.55, 0, w + 0.12, 0.11, 0.42, 'portland:#b0a89b')
      k.box(0, y + 0.62, 0, w + 0.08, 0.04, 0.3, weathered)
      for (const h of [0.78, 1.86, 2.04]) k.box(0, y + h, 0, w, 0.035, 0.045, iron)
      const n = Math.max(2, Math.round(w / 0.13))
      for (let j = 0; j < n; j++) {
        const u = w * ((j + 0.5) / n - 0.5)
        const tall = j % 2 ? 2.26 : 2.18
        k.box(u, y + (0.64 + tall) / 2, 0, 0.021, tall - 0.64, 0.021, iron)
        k.cyl(u, y + tall + 0.055, 0, 0.002, 0.028, 0.13, iron, 4)
        if (j % 2) k.box(u, y + 1.95, 0, 0.075, 0.075, 0.012, iron, 0, 0, Math.PI / 4)
      }
      const posts = Math.max(1, Math.round(w / 3))
      if (w > 2)
        for (let j = 0; j <= posts; j++) {
          const u = w * (j / posts - 0.5)
          k.at(u, y, 0, 0, () => {
            k.box(0, 1.63, 0, 0.05, 2, 0.05, iron)
            for (const s of sides) {
              trace(k, curve(s * 0.12, 0.95, 0.1, s, 0), 0.01)
              trace(k, curve(s * 0.12, 2.2, 0.1, -s, 0), 0.01)
            }
            k.ball(0, 2.56, 0, 0.07, 0.035, 0.07, iron)
            k.ball(0, 2.68, 0, 0.045, 0.11, 0.045, iron)
            k.ball(0, 2.82, 0, 0.028, 0.08, 0.028, gilt)
          })
        }
    })
  }
}

const pavement = region.roads.find((f) => f.id === 'w1426200767')!.points
// Flags run from the railings to the public footway, with setts through the
// gateway. The lawns begin behind the dwarf walls.
function threshold(k: Kit) {
  const line: Vec2[] = [...west, gateLine[0], gateLine[1], ...east]
  // Every strip runs square to the gates, so none folds over in the curves.
  const out = (p: Vec2, d: number) => inward(...gateLine, p, -d)
  const edge = line.map((p): [Vec2, Vec2] => {
    let d = 0
    for (; d < 3.2; d += 0.05) {
      const [x, z] = out(p, d)
      if (pavement.some((q, j) => j > 0 && nearest(x, z, pavement[j - 1], q) < 0.72 ** 2)) break
    }
    return [out(p, -0.1), out(p, d)]
  })
  terrain(k, () => {
    for (let i = 1; i < edge.length; i++) {
      const [a, b] = edge[i - 1],
        [c, d] = edge[i]
      const gate = i === west.length + 1
      k.convexGround([a, b, d, c], -0.034, gate ? 'setts:#e3eef6' : 'flags:#b8b3a9')
    }
  })
}

export function riverGates(k: Kit, level: number) {
  threshold(k)
  const ground = ([x, z]: Vec2) => walkHeight(x, z) - level
  railing(k, west, ground)
  railing(k, east, ground)
  const [a, b] = gateLine
  const w = length(a, b),
    yaw = yawOf(a, b)
  const y = Math.max(ground(a), ground(b))
  const [x, z] = along(a, b, w / 2)
  k.at(x, y, z, yaw, () => {
    // Local +Z is the street side.
    for (const s of sides) {
      k.at(s * (w / 2 + 0.38), 0, 0, 0, () => pier(k, 0))
      k.cyl(s * (w / 2 + 0.22), 0.28, 0.72, 0.13, 0.22, 0.72, 'portland:#aaa69e', 10)
      k.at(s * (w / 2 - 0.04), 0.02, -0.1, -s * 1.46, () => leaf(k, w / 2 - 0.06, -s))
    }
    overthrow(k, w)
  })
}

// Mature wisteria along the river front, thinning towards the kitchens.
// Photographed in leaf in June 2025 and bare in December 2010.
// https://www.geograph.org.uk/photo/2210763
const greens = ['#54782c', '#638a35', '#456628', '#789a42', '#5c8030', '#8ba64f']
const canopy = (x: number) => {
  if (x < 2.5) return 2.75 + 0.55 * Math.sin(x * 1.6)
  const tail = Math.min(1, Math.max(0, (30.4 - x) / 3.4))
  return (3.45 + 0.42 * Math.sin(0.93 * x) + 0.26 * Math.sin(2.31 * x + 1)) * (0.35 + 0.65 * tail)
}
const leafy = (x: number, y: number) =>
  y < canopy(x) &&
  !(x > 2.4 && x < 5) &&
  !(y < 2.75 && y > 1 && [8.6, 22.3].some((u) => Math.abs(u - x) < 0.72))

// The growth swells away from the wall in soft, overhanging shelves.
const swell = (x: number, y: number) =>
  0.2 +
  0.1 * Math.sin(x * 2.3 + Math.sin(y * 1.9)) +
  0.09 * Math.sin(y * 4.1 + x * 0.8) +
  0.05 * Math.sin(x * 5.7 - y * 3)

export function wisteria(k: Kit, base: number) {
  let seed = 7193
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  // A dark, uneven inner layer closes the gaps between the leaves.
  const step = 0.34
  const at = (i: number, j: number): Point => {
    const x = 0.12 + i * step,
      y = 0.08 + j * step
    return [x + 0.09 * Math.sin(j * 5 + i), y + 0.07 * Math.sin(i * 3.1), leafy(x, y) ? swell(x, y) : 0.01]
  }
  const shade = ['#223318', '#2a3e1d', '#30471f']
  for (let i = 0; i < 90; i++)
    for (let j = 0; j < 13; j++) {
      const [a, b, c, d] = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]
      if ([a, b, c, d].filter((p) => p[2] > 0.02).length < 2) continue
      k.tri(a, b, c, shade[(i + j) % 3])
      k.tri(a, c, d, shade[(i * 2 + j) % 3])
    }
  // Leaves hang over each other like loose shingles.
  for (let y = 0.2; y < 4.3; y += 0.135)
    for (let x = 0.2; x < 30.5; x += 0.15) {
      const u = x + random() * 0.15,
        v = y + random() * 0.13
      if (!leafy(u, v - 0.06) || random() < 0.1) continue
      leaflet(k, u, v, swell(u, v) + 0.02 + random() * 0.09, random)
    }
  for (const x of [1.4, 6.2, 10.6, 16.9, 20.6, 26.2])
    for (let i = 0; i < 4; i++) {
      const dx = 0.13 * Math.sin(i * 2 + x)
      k.rod(x + dx, base, 0.13, x - dx, 1.1, 0.13 + 0.03 * i, 0.04, '#6b5c49', 6)
    }
}

function leaflet(k: Kit, x: number, y: number, z: number, random: () => number) {
  const lean = (random() - 0.5) * 1.9,
    size = 0.17 + random() * 0.12,
    wide = 0.045 + random() * 0.03,
    out = 0.02 + random() * 0.09
  const c = Math.cos(lean),
    s = Math.sin(lean),
    tint = greens[(random() * greens.length) | 0]
  const top: Point = [x, y, z],
    tip: Point = [x + s * size, y - c * size, z + out - 0.05],
    m = 0.42
  const side = (d: number): Point => [
    x + s * size * m + d * wide * c,
    y - c * size * m + d * wide * s,
    z + out - 0.012 * Math.abs(d),
  ]
  k.tri(top, tip, side(1), tint)
  k.tri(top, side(-1), tip, tint)
}
