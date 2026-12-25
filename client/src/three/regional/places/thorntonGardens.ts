import { terrainHeight } from '@camwalk/shared'
import { rng } from '../../../art/pixel'
import type { Vec2 } from '../../../geo'
import { absolute, rigid, terrain, type Kit } from '../../kit'
import { length } from '../../streetPlan'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { boardFence, garageDoor, gardenWall, hedge, lampColumn, pave, type P3 } from '../placeParts'
import { thicket } from '../ruralParts'
import {
  at,
  beds,
  bins,
  cars,
  even,
  evergreen,
  garages,
  gates,
  lamps,
  leaves,
  low,
  odd,
  origin,
  parties,
  reach,
  returns,
  shrubs,
  yaw,
  type Front,
  type Garage,
} from './plans/thorntonGardens'

// Front gardens, drives and road edge of 52 to 86 and 67 to 83 Thornton Road.
// Openings, hedge heights, garages, trees: Environment Agency 1 m lidar, read 25 December 2026.
// Verge, asphalt footway and clipped hedges at the south end of the road, 29 June 2013:
// https://www.geograph.org.uk/photo/3536629
// Low walls under hedges, dropped kerbs and lamps in Thornton Close, 1 September 2012:
// https://www.geograph.org.uk/photo/3154119
// Verge, open drives and bright beds on Thornton Road, 10 August 2009:
// https://www.geograph.org.uk/photo/1436633
// No photograph shows these gardens. The road edge follows both ends of the estate.
// Walls, fences, paving, planting, garage finishes and lamp places are estimated.
// The mapped road is about 60 cm narrower than the real one, so the verge is too.
const half = 2.95,
  verge = 0.86,
  back = 1.48,
  edge = 5.78
const tar = 'asphalt:#aaa6a0',
  slabs = 'flags:#cbc4b5',
  gravel = 'aggregate:#bcae93',
  concrete = 'asphalt:#c9c3b6',
  blocks = 'herringbone:#b99a86',
  kerb = 'asphalt:#d3d0c8'
const bricks = ['stock:#d8c39c', 'brick:#bf9c8a']

type Leaf = { core: string[]; tints: string[] }
const privet: Leaf = { core: ['#aacb78', '#a0c06f', '#b2d282'], tints: ['#cfdfae', '#bcd19c', '#d6e2ab'] }
const box: Leaf = { core: ['#9abf72', '#a4c77c'], tints: ['#b3cc9b', '#c2d5a6', '#a5c08e'] }
const dark: Leaf = { core: ['#8aad69', '#93b671'], tints: ['#a3bf92', '#b4cb9e', '#94b286'] }
const foliage = [privet, box, dark]

/** Local X runs along the road in metres and local Z to its right. */
const road = (k: Kit, paint: () => void) => terrain(k, () => k.at(origin[0], 0, origin[1], yaw, paint))

/** Level across the road at each side, with a height at both edges. */
function strip(k: Kit, s: number, S: number, r: number, R: number, y: number, Y: number, finish: string) {
  if (r > R) return strip(k, s, S, R, r, Y, y, finish)
  k.tri([s, y, r], [s, Y, R], [S, Y, R], finish)
  k.tri([s, y, r], [S, Y, R], [S, y, r], finish)
}

// Every place where the verge gives way to a drive.
const crossings: [side: 1 | -1, spans: Vec2[]][] = [
  [
    1,
    [
      [223.9, 227.6],
      [238.2, 241.7],
      [248.9, 252.6],
      [261, 268.3],
      [279.2, 285.6],
      [298.6, 304.4],
      [318.4, 323.1],
      [331.8, 338.8],
      [341.6, 345],
      [355.5, 366.2],
      [376, 383],
      [391.2, 397],
    ],
  ],
  [
    -1,
    [
      [226.8, 230.3],
      [240.7, 250.6],
      [263.4, 270.7],
      [277.9, 281],
      [291.5, 294.7],
      [297.2, 302.2],
      [312.3, 317.5],
      [330.6, 339],
      [345.6, 349],
      [356.6, 359.7],
      [366.8, 369.2],
      [380.4, 386],
      [391.4, 393.3],
    ],
  ],
]
function roadside(k: Kit, side: 1 | -1, spans: Vec2[]) {
  // Lie just above the raised footway of the mapped street.
  const lift = (q: number) => 0.036 + (0.036 * q) / back
  const lay = (s: number, S: number, q: number, Q: number, finish: string) =>
    strip(k, s, S, side * (half + q), side * (half + Q), lift(q), lift(Q), finish)
  const [first, last] = reach
  lay(first, last, verge, back, tar)
  // Fall from the walking height to the level of the drives.
  strip(k, first, last, side * (half + back), side * (half + back + 0.45), lift(back), -0.004, tar)
  strip(k, first, last, side * (half + back + 0.45), side * edge, -0.004, -0.004, tar)
  let from = first
  for (const [s, S] of [...spans, [last, last]]) {
    if (s > from) lay(from, s, 0.17, verge, 'grass:#7fa65a')
    from = S
    if (s === S) continue
    lay(s, S, 0.17, verge, tar)
    lay(s, S, 0, 0.17, kerb)
    const foot = half - 0.17
    strip(k, s, S, side * foot, side * half, -0.003, lift(0), kerb)
    for (const x of [s, S])
      for (const [a, b] of [
        [foot, half],
        [half, foot],
      ])
        k.tri(
          [x, a === half ? lift(0) : -0.008, side * a],
          [x, b === half ? lift(0) : -0.008, side * b],
          [x, -0.008, side * half],
          kerb
        )
  }
}

const lawns: [s: number, S: number, r: number][] = [
  [223.5, 233.2, 12.95],
  [233.2, 241.9, 12.95],
  [241.9, 253.3, 12.95],
  [253.3, 264.7, 12.95],
  [264.7, 273.5, 12.75],
  [273.5, 282.3, 12.75],
  [282.3, 291.9, 13.15],
  [291.9, 301.5, 13.15],
  [301.5, 311.2, 13.8],
  [311.2, 321, 13.8],
  [321, 330.7, 13.15],
  [330.7, 340.9, 13.15],
  [340.9, 350.6, 13.05],
  [350.6, 360.4, 13.05],
  [360.4, 370.4, 12.65],
  [370.4, 379.7, 12.65],
  [379.7, 390, 12.75],
  [390, 400, 12.75],
  [271.5, 281.3, -14],
  [281.3, 296.3, -14.6],
  [296.3, 305.3, -14.9],
  [305.3, 315, -14.9],
  [315, 324.2, -14.4],
  [324.2, 335, -14.4],
  [335, 345.4, -14.6],
  [345.4, 356.1, -14.7],
  [356.1, 367.2, -14.8],
]
const mown = ['#7ea457', '#86a85c', '#79a055', '#8aa65f', '#809f58']

// Metres along the road, then to its right. Each path ends at a front door.
const paving: [finish: string, ...outline: Vec2[]][] = [
  [concrete, [224.2, 5.65], [227.2, 5.65], [226.9, 10.2], [225.75, 12], [225.75, 21], [223.5, 21], [223.5, 12]],
  [slabs, [225.8, 10.8], [229.4, 10.8], [229.4, 12.7], [225.8, 12.7]],
  [
    slabs,
    [238.7, 5.65],
    [241.3, 5.65],
    [241.35, 10.8],
    [242.7, 12.2],
    [242.7, 14],
    [241.05, 14],
    [241.05, 12.7],
    [237, 12.7],
    [237, 10.9],
    [238.7, 10.9],
  ],
  [
    gravel,
    [249.2, 5.65],
    [252.2, 5.65],
    [252.75, 11.95],
    [252.75, 13.8],
    [250.2, 13.8],
    [250.2, 11.95],
    [249.2, 11.95],
  ],
  [slabs, [249.3, 10.6], [249.3, 11.8], [246.5, 11.8], [246.5, 12.6], [244.8, 12.6], [244.8, 10.6]],
  [tar, [261.4, 5.65], [264.5, 5.65], [265.2, 12], [265.2, 26.3], [263.35, 26.3], [263.35, 12], [261.6, 11.2]],
  [slabs, [258.3, 10.7], [261.8, 10.7], [263.4, 11.9], [263.4, 14], [261.7, 14], [261.7, 12.7], [258.3, 12.7]],
  [blocks, [264.75, 5.65], [268, 5.65], [268, 12.5], [264.75, 12.5]],
  [
    tar,
    [279.6, 5.65],
    [285.2, 5.65],
    [285, 9.5],
    [283.7, 12.2],
    [283.7, 20.9],
    [280.4, 20.9],
    [280.4, 11.9],
    [279.6, 9.5],
  ],
  [
    slabs,
    [274.15, 5.79],
    [275.1, 5.79],
    [275.1, 9.2],
    [279.7, 9.2],
    [279.7, 12.5],
    [278.2, 12.5],
    [278.2, 10.2],
    [274.15, 10.2],
  ],
  [slabs, [283.8, 11], [288, 11], [288, 12.9], [283.8, 12.9]],
  [
    gravel,
    [299, 5.65],
    [304.1, 5.65],
    [303.9, 10.5],
    [303.35, 12.9],
    [303.35, 24],
    [299.55, 24],
    [299.55, 12.3],
    [299, 11],
  ],
  [slabs, [295.8, 11], [299.5, 11], [299.5, 12.9], [295.8, 12.9]],
  [slabs, [303.4, 11.7], [306.4, 11.7], [306.4, 13.55], [303.4, 13.55]],
  [concrete, [318.8, 5.65], [322.8, 5.65], [322.65, 24.2], [319.2, 24.2], [319.2, 12.8], [318.8, 11.5]],
  [slabs, [316.2, 11.7], [319.15, 11.7], [319.15, 13.55], [316.2, 13.55]],
  [
    slabs,
    [329.05, 5.79],
    [330.05, 5.79],
    [330.05, 10.5],
    [327.1, 10.5],
    [327.1, 12.9],
    [322.75, 12.9],
    [322.75, 9.5],
    [329.05, 9.5],
  ],
  [
    blocks,
    [331.2, 5.65],
    [339.2, 5.65],
    [339.2, 10.9],
    [342.6, 12.4],
    [342.6, 24.2],
    [338.35, 24.2],
    [338.35, 12.9],
    [331.2, 12.9],
  ],
  [gravel, [341.95, 5.65], [344.65, 5.65], [344.65, 12.8], [341.95, 12.8]],
  [slabs, [344.6, 9.8], [346.2, 9.8], [346.2, 12.8], [344.6, 12.8]],
  [
    tar,
    [355.9, 5.65],
    [359.8, 5.65],
    [360, 11.4],
    [362.2, 12.2],
    [362.2, 24],
    [358.55, 24],
    [358.55, 12.1],
    [355.9, 11],
  ],
  [slabs, [355.3, 10.9], [358.5, 10.9], [358.5, 12.8], [355.3, 12.8]],
  [
    gravel,
    [360.6, 5.65],
    [367.9, 5.65],
    [367.9, 11.7],
    [366.7, 12.4],
    [363.75, 12.4],
    [363.75, 13.6],
    [362.2, 13.6],
    [362.2, 11.85],
    [360.6, 11.5],
  ],
  [
    concrete,
    [376.3, 5.65],
    [379.3, 5.65],
    [379.4, 11.5],
    [380.3, 12.2],
    [380.3, 14],
    [378.4, 14],
    [378.4, 11.8],
    [376.3, 11.6],
  ],
  [
    slabs,
    [373.05, 5.79],
    [374.05, 5.79],
    [374.05, 9.2],
    [376.6, 9.2],
    [376.6, 12.4],
    [374.4, 12.4],
    [374.4, 10.2],
    [373.05, 10.2],
  ],
  [
    slabs,
    [380.05, 5.65],
    [382.65, 5.65],
    [382.65, 10.6],
    [384.8, 10.6],
    [384.8, 12.5],
    [382.7, 12.5],
    [382.7, 13.8],
    [380.3, 13.8],
    [380.05, 11.8],
  ],
  [
    gravel,
    [390.3, 5.65],
    [397.8, 5.65],
    [397.9, 11],
    [399, 12.6],
    [399, 14.3],
    [397.45, 14.3],
    [397.45, 12.5],
    [393.4, 12.5],
    [393.4, 10],
    [390.3, 9.6],
  ],
  [
    gravel,
    [278.2, -5.65],
    [280.8, -5.65],
    [281.55, -13.4],
    [281.55, -16],
    [280, -16],
    [280, -13.75],
    [278, -13.75],
  ],
  [slabs, [275.7, -13.75], [278.4, -13.75], [278.4, -12.4], [275.7, -12.4]],
  [
    concrete,
    [291.8, -5.65],
    [294.4, -5.65],
    [296, -12.4],
    [296, -17],
    [294.8, -17],
    [294.8, -14.5],
    [291.8, -14.5],
  ],
  [slabs, [287.2, -14.3], [292, -14.3], [292, -12.9], [287.2, -12.9]],
  [blocks, [297.1, -5.65], [302.7, -5.65], [302.7, -12.6], [302, -14.6], [297.4, -14.6]],
  [
    concrete,
    [312.6, -5.65],
    [317.2, -5.65],
    [317.2, -12],
    [316.35, -14.2],
    [316.35, -23.9],
    [313.75, -23.9],
    [313.65, -14.4],
    [312.6, -12],
  ],
  [slabs, [309.4, -14.6], [313.5, -14.6], [313.5, -13.1], [309.4, -13.1]],
  [
    slabs,
    [316.8, -12.8],
    [320.2, -12.8],
    [320.2, -14.15],
    [318.1, -14.15],
    [318.1, -15.4],
    [316.3, -15.4],
    [316.3, -14.1],
  ],
  [
    gravel,
    [330.9, -5.65],
    [334.2, -5.65],
    [334.4, -12],
    [336.1, -14.3],
    [336.1, -24.2],
    [332.65, -24.2],
    [332.5, -14.1],
    [330.9, -11.5],
  ],
  [slabs, [329.6, -14.15], [332.3, -14.15], [332.3, -12.8], [329.6, -12.8]],
  [tar, [335.95, -5.65], [338.75, -5.65], [338.75, -14.2], [337.2, -14.2], [337.2, -15.5], [336.05, -15.5]],
  [slabs, [338.7, -14.2], [340.3, -14.2], [340.3, -12.5], [338.7, -12.5]],
  [concrete, [345.9, -13.9], [348.8, -13.9], [348.8, -5.65], [345.9, -5.65]],
  [slabs, [348.7, -12.2], [351.9, -12.2], [351.9, -14.4], [350, -14.4], [350, -13.5], [348.7, -13.5]],
  [
    tar,
    [356.9, -5.65],
    [359.4, -5.65],
    [359.3, -11],
    [357.5, -14.4],
    [357.5, -20],
    [354.4, -20],
    [354.4, -14.3],
    [356.4, -13.6],
  ],
  [slabs, [358.9, -12.2], [364.2, -12.2], [364.2, -14.5], [362.2, -14.5], [362.2, -13.6], [358.2, -13.6]],
]

/** A leafy run between two stations at one distance from the axis. */
function bank(
  k: Kit,
  s: number,
  S: number,
  r: number,
  depth: number,
  height: number,
  leaf: Leaf,
  shape: { rough: number; sprays: number; size: number }
) {
  // Most leaves grow to the right of the line, so keep the road there.
  const line = r > 0 ? [at(S, r), at(s, r)] : [at(s, r), at(S, r)]
  thicket(k, line, depth, height, { ...leaf, ...shape })
}
const loose = { rough: 0.24, sprays: 13, size: 0.42 }

/** Two leaf triangles about a point, along a stem and across it. */
function sprig(k: Kit, root: P3, stem: number[], wide: number[], tint: string) {
  const at = (v: number, w: number): P3 => [
    root[0] + stem[0] * v + wide[0] * w,
    root[1] + stem[1] * v + wide[1] * w,
    root[2] + stem[2] * v + wide[2] * w,
  ]
  k.tri(at(-1, -1), at(-1, 1), at(1, 1), 'xuLeaves:' + tint, [
    [0.13, 0.05],
    [0.875, 0.05],
    [0.875, 0.98],
  ])
  k.tri(at(-1, -1), at(1, 1), at(1, -1), 'xuLeaves:' + tint, [
    [0.13, 0.05],
    [0.875, 0.98],
    [0.13, 0.98],
  ])
}

/** Clipped hedge: a square core under short sprays that stand just off every face. */
function clipped(k: Kit, a: Vec2, b: Vec2, height: number, depth: number, { core, tints }: Leaf, density = 9) {
  const next = rng(Math.round(a[0] * 53 + a[1] * 31 + 400000)),
    d = length(a, b)
  const u: Vec2 = [(b[0] - a[0]) / d, (b[1] - a[1]) / d],
    n: Vec2 = [-u[1], u[0]]
  hedge(k, [a, b], height, depth, core[0])
  /** One spray at a point along, across and up the hedge, growing outwards. */
  const spray = (along: number, across: number, up: number, out: P3) => {
    const x = a[0] + u[0] * along + n[0] * across,
      z = a[1] + u[1] * along + n[1] * across
    const root: P3 = [x, terrainHeight(x, z) + up, z],
      size = 0.17 + next(0.13),
      turn = next(Math.PI * 2)
    // Two directions within the face, then a slight lean away from it.
    const flat: P3 = out[1] ? [u[0], 0, u[1]] : [-out[2], 0, out[0]],
      rise: P3 = out[1] ? [n[0], 0, n[1]] : [0, 1, 0]
    const lean = 0.25 + next(0.4)
    const stem = flat.map((f, i) => (f * Math.cos(turn) + rise[i] * Math.sin(turn) + out[i] * lean) * size),
      wide = flat.map((f, i) => (rise[i] * Math.cos(turn) - f * Math.sin(turn)) * size * 0.62)
    sprig(k, root, stem, wide, tints[Math.floor(next(tints.length))])
  }
  absolute(k, () => {
    // The garden side needs fewer.
    for (const side of [-1, 1])
      for (let i = Math.round(d * height * density * (side < 0 ? 0.55 : 1)); i > 0; i--)
        spray(next(d), side * (depth / 2 - 0.02), 0.06 + next(height - 0.06), [n[0] * side, 0, n[1] * side])
    for (let i = Math.round(d * depth * density * 1.3); i > 0; i--)
      spray(next(d), next(depth) - depth / 2, height - 0.03, [0, 1, 0])
    for (const end of [0, 1])
      for (let i = Math.round(height * depth * density); i > 0; i--)
        spray(end * d, next(depth) - depth / 2, next(height), [u[0] * (end * 2 - 1), 0, u[1] * (end * 2 - 1)])
  })
}

/** Rounded shrub: a soft core under leaves that lie close to its surface. */
function bush(k: Kit, s: number, r: number, size: number, { core, tints }: Leaf) {
  const [x, z] = at(s, r),
    h = size / 2,
    y = terrainHeight(x, z) + h * 0.8,
    next = rng(Math.round(s * 70 + 9000))
  absolute(k, () => {
    k.ball(x, y, z, h * 0.92, h, h * 0.92, 'grass:' + core[0])
    const count = Math.round(size * 38)
    for (let i = 0; i < count; i++) {
      const up = 1 - (1.35 * (i + next())) / count,
        ring = Math.sqrt(1 - up * up),
        turn = next(Math.PI * 2),
        lean = 0.15 + next(0.4),
        leaf = 0.17 + next(0.12)
      const [u, w] = [Math.sin(i * 2.4), Math.cos(i * 2.4)],
        [c, d] = [Math.cos(turn), Math.sin(turn)]
      const out: P3 = [u * ring, up, w * ring],
        across: P3 = [w, 0, -u],
        rise: P3 = [-up * u, ring, -up * w]
      sprig(
        k,
        [x + out[0] * h * 0.95, y + up * h * 1.02, z + out[2] * h * 0.95],
        out.map((o, j) => (across[j] * c + rise[j] * d + o * lean) * leaf),
        out.map((_, j) => (rise[j] * c - across[j] * d) * leaf * 0.62),
        tints[i % tints.length]
      )
    }
  })
}

/** Small open tree: boughs from one stem and a loose shell of leaves. */
function lowTree(k: Kit) {
  const [s, r, height, crown] = low,
    [x, z] = at(s, r),
    y = terrainHeight(x, z),
    next = rng(3252)
  absolute(k, () => {
    k.rod(x, y - 0.1, z, x + 0.08, y + height * 0.72, z, 0.065, '#75695a', 7)
    for (let i = 0; i < 5; i++) {
      const a = i * 2.4,
        reach = crown * (0.27 + next(0.1))
      const top = y + height * (0.62 + next(0.2))
      k.rod(x, y + 1 + i * 0.22, z, x + Math.sin(a) * reach, top, z + Math.cos(a) * reach, 0.03, '#75695a', 5)
    }
    const count = 200
    for (let i = 0; i < count; i++) {
      const v = (i + next()) / count,
        a = i * 2.4 + next(0.8),
        turn = next(Math.PI * 2),
        size = 0.2 + next(0.16)
      const [u, w] = [Math.sin(a), Math.cos(a)],
        out = (crown / 2) * Math.sqrt(1 - (2 * v - 0.9) ** 2 * 0.8) * (0.4 + next(0.55))
      // Each spray leans outwards and turns freely about that direction.
      const lean = size * (0.3 + next(0.6)),
        [c, d] = [Math.cos(turn) * size, Math.sin(turn) * size]
      sprig(
        k,
        [x + u * out, y + height * (0.36 + 0.6 * v), z + w * out],
        [w * c + u * lean, d, -u * c + w * lean],
        [-w * d * 0.55, c * 0.55, u * d * 0.55],
        privet.tints[i % 3]
      )
    }
  })
}

const petals = ['#c8384a', '#e58aa5', '#f1ece1', '#e9b83c', '#8d6bb0', '#e06a3a']
/** Loose flower heads on the road side of a border, each a small tilted leaf of colour. */
function bloom(k: Kit, s: number, S: number, r: number, height: number) {
  const next = rng(Math.round(s * 40 + 9000)),
    face = r > 0 ? -1 : 1
  road(k, () => {
    for (let i = Math.round((S - s) * 40); i > 0; i--) {
      const out = next(),
        a = 0.02 + next(0.02)
      const tint = petals[Math.floor(next(2.2) + s) % petals.length]
      const y = height * (1.08 - out * out * 0.5) + next(0.07)
      const turn = (face > 0 ? 0 : Math.PI) + next(1.6) - 0.8
      k.at(s + next(S - s), y, r + face * out * 0.42, turn, () => {
        k.tri([-a, 0, a], [a, 0.01, a], [a * 0.8, a * 1.3, -a], tint)
        k.tri([-a, 0, a], [a * 0.8, a * 1.3, -a], [-a, a * 1.2, -a * 0.8], tint)
      })
    }
  })
}

function boundary(k: Kit, [form, s, S, height, tint]: Front, side: 1 | -1) {
  /** Run with the road on the right, where the leaves are denser. */
  const run = (inset: number, r: number): [Vec2, Vec2] => {
    const ends: [Vec2, Vec2] = [at(s + inset, side * r), at(S - inset, side * r)]
    return side > 0 ? [ends[1], ends[0]] : ends
  }
  if (form === 'hedge') return clipped(k, ...run(0, 6.05), height, 0.7, foliage[tint])
  const brick = bricks[tint],
    top = form === 'wall' ? height : 0.5
  gardenWall(k, [at(s, side * 5.82), at(S, side * 5.82)], top, brick, tint ? 'brick:#a88b7d' : 'stone:#c9c0b0')
  road(k, () => {
    for (const x of [s, S]) {
      k.box(x, top / 2 + 0.03, side * 5.82, 0.4, top + 0.46, 0.4, brick)
      k.box(x, top + 0.29, side * 5.82, 0.48, 0.07, 0.48, 'stone:#c9c0b0')
    }
  })
  if (form === 'both') clipped(k, ...run(0.1, 6.3), height, 0.6, foliage[1 - tint])
}

function leaf(k: Kit, form: 'iron' | 'timber', s: number, r: number, R: number) {
  const w = R - r,
    paint = form === 'iron' ? 'metal:#2b2d2c' : 'matte:#8b7454',
    t = form === 'iron' ? 0.025 : 0.06
  terrain(k, () =>
    k.at(...middle(s, (r + R) / 2), yaw + Math.PI / 2, () => {
      for (const y of form === 'iron' ? [0.14, 0.92] : [0.2, 0.46, 0.7, 0.94])
        k.box(0, y, 0, w, t * 1.5, t, paint)
      for (const x of [-w / 2, w / 2]) k.box(x, 0.54, 0, t * 1.6, 1, t * 1.3, paint)
      if (form === 'iron') {
        const n = Math.round(w / 0.13)
        for (let i = 1; i < n; i++) k.box((i / n - 0.5) * w, 0.55, 0, 0.016, 0.84, 0.016, paint)
      } else k.box(0, 0.57, 0.045, Math.hypot(w, 0.7), 0.07, 0.03, paint, 0, 0, Math.atan2(0.7, w))
      // Post at the hinge, by the footway.
      k.box((r > 0 ? 1 : -1) * (w / 2 + 0.07), 0.52, 0, 0.1, 1.24, 0.1, paint)
    })
  )
}
const middle = (s: number, r: number): [number, number, number] => {
  const [x, z] = at(s, r)
  return [x, 0, z]
}

function sideGate(k: Kit, s: number, S: number, r: number, gate: number, i: number) {
  const tint = ['#8a7558', '#7b6a52', '#96835f'][i % 3]
  for (const [a, b] of [
    [s, gate - 0.52],
    [gate + 0.52, S],
  ])
    if (b - a > 0.12) boardFence(k, [at(a, r), at(b, r)], 1.8, tint)
  const paint = 'matte:' + ['#5e6f5c', '#7d6446', '#3d4c56'][i % 3]
  terrain(k, () =>
    k.at(...middle(gate, r), yaw + (r > 0 ? Math.PI : 0), () => {
      k.box(0, 0.94, 0, 0.92, 1.74, 0.04, paint)
      for (let n = -3; n <= 3; n++) k.box(n * 0.13, 0.94, 0.024, 0.012, 1.7, 0.01, 'matte:#33352f')
      for (const x of [-0.51, 0.51]) k.box(x, 0.95, 0, 0.1, 2, 0.1, 'matte:' + tint)
      k.box(0.36, 1, 0.05, 0.12, 0.03, 0.04, 'metal:#2e2f2e')
    })
  )
}

function garage(k: Kit, [s, S, r, R, height, style]: Garage) {
  const w = S - s,
    d = R - r,
    side = r > 0 ? 1 : -1
  const wall = ['brick:#b5a193', 'stone:#cfc9bb', 'brick:#c3a595'][style],
    paint = ['#e4e2d9', '#4c6350', '#5b7183'][style]
  const [x, z] = at((s + S) / 2, (r + R) / 2),
    front = at((s + S) / 2, r > 0 ? r - 0.2 : R + 0.2)
  rigid(k, k.ground(...front), () =>
    k.at(x, 0, z, yaw + (side > 0 ? Math.PI : 0), () => {
      k.box(0, height / 2 - 0.2, -0.02, w - 0.02, height + 0.2, d - 0.04, wall)
      k.box(0, height + 0.02, 0.04, w + 0.06, 0.16, d + 0.1, 'matte:#5c5b57')
      k.box(0, height - 0.02, d / 2 + 0.09, w + 0.06, 0.18, 0.03, '#e2ded3')
      // The last one stands behind a home and shows no door.
      if (s === 336.05) return
      const door = Math.min(2.25, w - 0.42)
      k.at(0, 0, d / 2 - 0.04, 0, () => {
        if (style !== 1) return garageDoor(k, 0, 0, door, paint)
        k.box(0, 1.06, 0.03, door + 0.14, 2.16, 0.06, '#d9d4c6')
        for (const q of [-1, 1]) {
          k.box((q * door) / 4, 1.03, 0.07, door / 2 - 0.02, 2.04, 0.04, paint)
          for (const y of [0.25, 1.1, 1.9]) k.box((q * door) / 4, y, 0.1, door / 2 - 0.08, 0.13, 0.02, paint)
          k.box((q * door) / 4, 1.5, 0.095, door / 2 - 0.22, 0.42, 0.012, 'glass:#46505a')
        }
      })
    })
  )
}

function wheelieBins(k: Kit, s: number, r: number, count: number) {
  road(k, () => {
    for (let i = 0; i < count; i++)
      k.at(s + i * 0.62, 0, r, (r > 0 ? Math.PI : 0) + (i - 1) * 0.07, () => {
        const paint = ['#2b2d2f', '#2f5f8e', '#466b43'][i]
        k.box(0, 0.5, 0, 0.5, 0.84, 0.54, paint)
        k.box(0, 0.12, -0.2, 0.52, 0.16, 0.18, '#1f2021')
        k.box(0, 0.96, 0.02, 0.56, 0.08, 0.66, paint)
        k.box(0, 0.99, -0.33, 0.44, 0.05, 0.06, '#1f2021')
      })
  })
}

const place: Place = {
  at: [-1822, -2650],
  reach: 130,
  *paint(k) {
    for (const [side, spans] of crossings) {
      road(k, () => roadside(k, side, spans))
      yield
    }
    // Two gullies stand in each channel.
    road(k, () => {
      for (const [s, side] of [
        [258, 1],
        [349.5, 1],
        [289.5, -1],
        [373, -1],
      ])
        strip(k, s, s + 0.46, side * 2.5, side * 2.92, -0.002, -0.002, 'grate:#4b4c4b')
    })
    lawns.forEach(([s, S, r], i) => {
      const front = Math.sign(r) * 5.7
      pave(k, [at(s, front), at(S, front), at(S, r), at(s, r)], -0.04, 'grass:' + mown[(i * 3) % 5])
    })
    yield
    for (const [i, [finish, ...outline]] of paving.entries())
      pave(
        k,
        outline.map(([s, r]) => at(s, r)),
        finish === slabs ? -0.006 : finish === blocks ? -0.0095 : -0.012 - (i % 2) * 0.005,
        finish
      )
    yield
    for (const front of even) boundary(k, front, 1)
    yield
    for (const front of odd) boundary(k, front, -1)
    yield
    for (const [i, [form, s, r, R, height]] of parties.entries())
      if (form === 'fence') boardFence(k, [at(s, r), at(s, R)], height, ['#8a7558', '#96835f'][i % 2])
      else clipped(k, at(s, r), at(s, R), height, 0.5, foliage[i % 3], 6)
    yield
    for (const [i, [s, S, r, gate]] of gates.entries()) sideGate(k, s, S, r, gate, i)
    for (const [s, r, S, R] of returns) boardFence(k, [at(s, r), at(S, R)])
    for (const [form, s, r, R] of leaves) leaf(k, form, s, r, R)
    yield
    for (const g of garages) garage(k, g)
    for (const [s, r, count] of bins) wheelieBins(k, s, r, count)
    for (const [s, r] of lamps) lampColumn(k, ...at(s, r), yaw + (r > 0 ? Math.PI : 0), 6.2)
    yield
    for (const [s, S, r, height, tint, flowers] of beds) {
      const soil = r > 0 ? -1 : 1
      pave(
        k,
        [
          at(s - 0.25, r + soil * 0.6),
          at(S + 0.25, r + soil * 0.6),
          at(S + 0.25, r - soil),
          at(s - 0.25, r - soil),
        ],
        -0.03,
        'aggregate:#6f5a47'
      )
      bank(k, s, S, r, 0.7, height, foliage[tint], loose)
      if (flowers) bloom(k, s, S, r, height)
    }
    yield
    for (const [s, r, size, tint] of shrubs) bush(k, s, r, size, foliage[tint])
    const { from, to, r, depth, height } = evergreen
    bank(k, from, to, r, depth, height, dark, { rough: 0.1, sprays: 15, size: 0.6 })
    lowTree(k)
    yield
    for (const [s, r, turn, paint] of cars)
      parkedCar(k, {
        way: 'w4076056',
        segment: 3,
        centre: at(s, r),
        yaw: yaw + (turn * r > 0 ? 0 : Math.PI),
        paint,
        scale: 1 - (paint % 3) * 0.058,
        height: paint % 2 ? 1.05 : 0.982,
        panels: [],
      })
  },
}
export default place
