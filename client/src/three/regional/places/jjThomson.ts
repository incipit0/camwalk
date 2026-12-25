import { ShapeUtils, Vector2 } from 'three'
import { rigid, terrain, type Kit } from '../../kit'
import { yawOf } from '../../streetPlan'
import type { Place } from '../placePainters'
import { along, cycleStand } from '../placeParts'
import { grid } from '../rayDolbyPlan'
import { bush, leaves } from '../rayDolbyPlants'
import { at, flags, frontLights, frontRuns, lamps, limes, shelters, type UV } from './plans/jjThomson'

// J J Thomson Avenue between Charles Babbage Road and Madingley Road.
// The kerbs follow the mapped verges, because the mapped road line runs nearer
// the east side. Trees, paths and crossings are mapped (OpenStreetMap, 2026).
// Paving, kerbs, lines, lamps and signs were seen in Geograph 6444789 and
// 6444792 (17 April 2020), 7024437 (21 November 2021), 7300118 (3 October 2022)
// and 8100915 (21 July 2025). The two raised tables, their herringbone blocks and
// the bus bay were drawn in the hardscape plans of 17/1799/FUL (January 2018).
// https://www.geograph.org.uk/photo/6444789
// https://www.geograph.org.uk/photo/7024437
// https://www.geograph.org.uk/photo/8100915
// https://democracy.cambridge.gov.uk/documents/b11580/Drawing%20Pack%2007th-Feb-2018%2010.00%20Planning.pdf?T=9#page=12
// The paving, planting, hoops and light posts before the Ray Dolby Centre were seen in
// two photographs of 2025. Their run north of the second crossing is an estimate.
// https://www.concretecentre.com/Case-Studies/Ray-Dolby-Centre,-Cambridge.aspx
// Lamp spacing, table lengths, lane arrows, drain positions and the surface of
// the rebuilt east path north of William Gates are estimates.
// The road has no raised pavement beside it, so all of these levels stay
// within 2 cm of the ground on which people walk.
const road = -0.0185,
  verge = -0.0195,
  path = -0.011,
  table = -0.005,
  line = 0.006
const tarmac = 'asphalt:#9a9995',
  lawn = 'grass:#78a556',
  blocks = 'pavement:#aca9a2',
  buff = 'pavement:#cfc6b4',
  dark = 'herringbone:#808b96',
  kerb = 'portland:#b5b3ab',
  blister = 'tactile:#cbbd9e',
  white = 'marking:#dddbd2',
  yellow = 'marking:#cfae58',
  steel = 'metal:#a4a9a8',
  frame = 'metal:#3b4144'

// Kerb faces from south to north.
const west: UV[] = [
  [-173.4, -6.1],
  [-171.2, -7.7],
  [-170, -9.7],
  [-169, -11.4],
  [-167.3, -12.4],
  [-165, -12.7],
  [33.5, -12.75],
  [51.5, -13.3],
  [69.6, -13.6],
  [74.5, -15.3],
  [88, -15.3],
  [92, -14.9],
  [120.2, -14.6],
  [130.5, -12.2],
  [143.6, -11.95],
]
const east: UV[] = [
  [-174, -26.9],
  [-171.9, -25],
  [-169.8, -22.8],
  [-167, -21.2],
  [-163.1, -20.4],
  [9.1, -20.4],
  [21, -21.1],
  [46.5, -21.1],
  [69.6, -20.6],
  [74, -21],
  [83.5, -22.8],
  [90.2, -22],
  [94.1, -24.5],
  [105, -24.4],
  [121.9, -25.3],
  [129.9, -22.3],
  [147, -22.9],
]
// Side openings turn away from the kerb line on both sides.
const setts: [UV[], UV[]] = [
  [
    [9.1, -20.4],
    [12.3, -21.6],
    [13.9, -24],
    [14.2, -26.7],
  ],
  [
    [20.4, -26.7],
    [20.7, -23.8],
    [22, -21.9],
    [24.5, -21.1],
  ],
]
const service: [UV[], UV[]] = [
  [
    [69.6, -20.6],
    [72.6, -21.4],
    [74.6, -23.4],
    [75.3, -26.3],
  ],
  [
    [82.2, -26.9],
    [82.8, -24.6],
    [84.4, -23.1],
    [87.2, -22.4],
  ],
]
/** Dropped kerbs along each side. */
const drops = {
  west: [
    [-71.8, -57.2],
    [33.6, 37.9],
    [56.9, 66.9],
    [87.6, 90.3],
  ],
  east: [
    [-71.8, -57.2],
    [9.1, 24.5],
    [56.9, 65.2],
    [69.6, 90.2],
    [108.3, 112.5],
  ],
} satisfies Record<string, UV[]>

const footway: UV[] = [
  [-174.6, -4.2],
  [-122.4, -5.4],
  [-64.5, -5.5],
  [88.9, -5.7],
  [144.6, -7.5],
  [159.3, -6.2],
  [161.8, -3.7],
]
const eastPath: UV[] = [
  [-174, -28.95],
  [-64.6, -28.7],
  [4.7, -29.2],
  [79.1, -29.9],
  [168.6, -30.2],
]

// The shared slabs have 58 cm courses. Scale them to the concrete blocks here.
const small = ([u, v]: UV): UV => [u * 2.3, v * 2.3]

/** Paving with its courses square to the avenue unless `grain` places them otherwise. */
export function lay(
  k: Kit,
  ring: UV[],
  y: number | ((p: UV) => number),
  finish: string,
  grain: (p: UV) => UV = finish.startsWith('pavement') ? small : (p) => p
) {
  const level = typeof y === 'number' ? () => y : y
  const points = ring.map(at)
  terrain(k, () => {
    for (const face of ShapeUtils.triangulateShape(
      points.map(([x, z]) => new Vector2(x, z)),
      []
    )) {
      const [a, b, c] = face.map((i) => points[i])
      const down = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]) > 0
      const [p, q, r] = down ? [face[0], face[2], face[1]] : face
      const v = (i: number): [number, number, number] => [points[i][0], level(ring[i]), points[i][1]]
      k.tri(
        v(p),
        v(q),
        v(r),
        finish,
        [p, q, r].map((i) => grain(ring[i]))
      )
    }
  })
}

/** Move a line sideways. Positive is west on a line that runs north. */
function beside(points: UV[], r: number): UV[] {
  return points.map((p, i) => {
    const a = points[Math.max(0, i - 1)],
      b = points[i + 1] ?? p
    const d = Math.hypot(p[0] - a[0], p[1] - a[1]) || 1,
      e = Math.hypot(b[0] - p[0], b[1] - p[1]) || 1
    let n: UV = [(a[1] - p[1]) / d, (p[0] - a[0]) / d]
    const m: UV = [(p[1] - b[1]) / e, (b[0] - p[0]) / e]
    if (!i) n = m
    const end = i === points.length - 1
    const x = end ? n[0] : (n[0] + m[0]) / 2,
      y = end ? n[1] : (n[1] + m[1]) / 2
    const s = r / Math.max(0.5, x * x + y * y)
    return [p[0] + x * s, p[1] + y * s]
  })
}
function band(k: Kit, points: UV[], from: number, to: number, y: number, finish: string) {
  const a = beside(points, from),
    b = beside(points, to)
  for (let i = 1; i < points.length; i++) lay(k, [a[i - 1], a[i], b[i], b[i - 1]], y, finish)
}
const box = (k: Kit, u: number, v: number, w: number, d: number, y: number, finish: string) =>
  lay(
    k,
    [
      [u - w / 2, v - d / 2],
      [u + w / 2, v - d / 2],
      [u + w / 2, v + d / 2],
      [u - w / 2, v + d / 2],
    ],
    y,
    finish
  )

/** The part of a line between two stations. */
function between(points: UV[], from: number, to: number) {
  const across = (u: number): UV => {
    const i = Math.max(
      1,
      points.findIndex(([s]) => s >= u)
    )
    const [a, b] = [points[i - 1], points[i]]
    return [u, a[1] + ((b[1] - a[1]) * (u - a[0])) / (b[0] - a[0])]
  }
  const start = points[0][0] < from ? [across(from)] : [],
    end = points.at(-1)![0] > to ? [across(to)] : []
  return [...start, ...points.filter(([u]) => u > from && u < to), ...end]
}
function runs(points: UV[], gaps: UV[]) {
  const edges = [-Infinity, ...gaps.flat(), Infinity]
  return Array.from({ length: gaps.length + 1 }, (_, i) =>
    between(points, edges[2 * i], edges[2 * i + 1])
  ).filter((run) => run.length > 1)
}

function kerbs(k: Kit, points: UV[], side: number, top = 0.035) {
  along(k, beside(points, side * 0.07).map(at), 3, (size) =>
    k.box(0, top - 0.09, 0, size + 0.01, 0.18, 0.15, kerb)
  )
}

function crossing(k: Kit, from: number, to: number, w: UV, e: UV) {
  // Pale blocks replace both verges. Darker herringbone marks the carriageway.
  lay(
    k,
    [
      [from, w[0]],
      [to, w[0]],
      [to, w[1]],
      [from, w[1]],
    ],
    table - 0.001,
    buff
  )
  lay(
    k,
    [
      [from, e[0]],
      [to, e[0]],
      [to, e[1]],
      [from, e[1]],
    ],
    table - 0.001,
    buff
  )
  lay(
    k,
    [
      [from, e[0]],
      [to, e[0]],
      [to, w[1]],
      [from, w[1]],
    ],
    table,
    dark
  )
  const mid = (w[1] + e[0]) / 2
  for (const [edge, s] of [
    [from, -1],
    [to, 1],
  ]) {
    lay(
      k,
      [
        [edge, e[0]],
        [edge + s * 1.2, e[0]],
        [edge + s * 1.2, w[1]],
        [edge, w[1]],
      ],
      ([u]) => (u === edge ? table : road + 0.002),
      'asphalt:#83827f'
    )
    // Two arrowheads on the lane that climbs each ramp.
    for (const v of [mid - s * 1, mid - s * 2.7])
      lay(
        k,
        [
          [edge + s * 1.15, v - 0.4],
          [edge + s * 1.15, v + 0.4],
          [edge + s * 0.08, v],
        ],
        ([u]) => (Math.abs(u - edge) < 0.5 ? table : road + 0.002) + 0.006,
        white
      )
  }
  for (const v of [w[1] + 0.58, e[0] - 0.58])
    box(k, (from + to) / 2, v, to - from - 1.2, 0.8, table + 0.004, blister)
}

function surfaces(k: Kit) {
  lay(k, [[-178.4, -5.9], ...west, ...[...east].reverse(), [-178.4, -26.9]], road, tarmac)
  // Patched trench on the west lane, seen in 2020 and 2021.
  box(k, -152, -14.4, 23, 2.3, road + 0.004, 'asphalt:#7f7e7c')
  box(k, -96, -18.8, 9, 1.6, road + 0.004, 'asphalt:#85837f')
  box(k, 44, -15.2, 11, 1.9, road + 0.004, 'asphalt:#858481')
}

function verges(k: Kit) {
  const inner = beside(footway, -1.55),
    outer = beside(eastPath, 1.6)
  const w = west.slice(1),
    e = east.slice(1)
  lay(k, [...w, [156.4, -9.6], [159, -7.9], ...between(inner, -171, 158.4).reverse()], verge, lawn)
  lay(k, [...e, [161, -23.4], ...between(outer, -171.8, 161).reverse()], verge, lawn)
  for (const [u, v] of limes) {
    const ring = Array.from({ length: 9 }, (_, i): UV => {
      const a = (i / 9) * Math.PI * 2,
        r = 0.62 + (((i * 5 + Math.round(u)) % 4) + 4) * 0.03
      return [u + r * Math.cos(a), v + r * Math.sin(a)]
    })
    lay(k, ring, verge + 0.007, 'aggregate:#7f6f58')
  }
}

function paths(k: Kit) {
  const edge = 'portland:#aaa8a0'
  band(k, footway, -1.5, 1.5, path, blocks)
  for (const s of [-1, 1]) band(k, footway, s * 1.5, s * 1.6, path + 0.003, edge)
  // Asphalt beside the cycle park, blocks to the north and south.
  const [south, , , north, end] = eastPath
  band(k, [south, [-71, -28.72]], -1.5, 1.6, path, blocks)
  band(
    k,
    [
      [-58, -28.75],
      [4.7, -29.2],
    ],
    -2,
    2,
    path,
    tarmac
  )
  band(k, [[4.7, -29.2], north, end], -2, 2, path, blocks)
  for (const s of [-1.6, 1.6]) band(k, [south, [-71, -28.72]], s, s + 0.1, path + 0.003, edge)
  for (const s of [-2.1, 2]) band(k, [[-58, -28.75], ...eastPath.slice(2)], s, s + 0.1, path + 0.003, edge)
}

function links(k: Kit) {
  crossing(k, -71, -58, [-7, -12.7], [-20.4, -31])
  crossing(k, 57.6, 66.2, [-7.1, -13.55], [-20.65, -27.85])
  // Fire access to the Ray Dolby Centre and the shared path to the north.
  const quad = (a: number, b: number, v: number, w: number, y: number, finish: string) =>
    lay(
      k,
      [
        [a, v],
        [b, v],
        [b, w],
        [a, w],
      ],
      y,
      finish
    )
  quad(33.7, 37.8, -13, -7, path - 0.003, 'asphalt:#a9a69f')
  quad(87.7, 90.2, -15.3, -7.2, path - 0.003, 'asphalt:#a9a69f')
  quad(87.7, 90.2, -28, -22.2, path - 0.003, 'asphalt:#a9a69f')
  for (const v of [-14.8, -23]) quad(87.8, 90.1, v - 0.4, v + 0.4, path + 0.003, blister)
  quad(33.8, 37.7, -13, -12.4, path + 0.003, blister)
  // Setts towards William Gates and the asphalt service road beyond it.
  const [a, b] = setts
  lay(k, [...a, [14.4, -31.4], [14.6, -45.8], [20, -45.8], [20.2, -31.4], ...b], path - 0.004, 'setts:#aaa297')
  const [c, d] = service
  lay(k, [...c, [76.2, -32.4], [81.2, -32.4], ...d], path - 0.004, tarmac)
  // Paved path to the Whittle Laboratory, on its mapped line.
  band(
    k,
    [
      [110.4, -25],
      [111.5, -30],
      [111.3, -33.9],
      [112, -50.9],
      [110.6, -54.1],
    ],
    -1.1,
    1.1,
    path - 0.003,
    blocks
  )
  // Delivery yard beside William Gates.
  quad(35, 58.9, -67.4, -48.6, -0.03, tarmac)
}

function markings(k: Kit) {
  const y = road + line
  for (const [points, side, gaps] of [
    [west.slice(3), -1, drops.west],
    [east, 1, [...drops.east, [90.2, 129.9]]],
  ] as [UV[], number, UV[]][])
    for (const run of runs(
      points,
      [...gaps].sort((a, b) => a[0] - b[0])
    ))
      for (const r of [0.28, 0.44]) band(k, run, side * r, side * (r + 0.06), y, yellow)
  // The surface of Madingley Road rises over the end of the avenue. Carry the lines up to it.
  for (const [u, v, side] of [
    [142.3, -11.98, -1],
    [145.6, -22.85, 1],
  ])
    for (const r of [0.28, 0.44])
      lay(
        k,
        [
          [u, v + side * r],
          [u, v + side * (r + 0.06)],
          [u + 1.5, v + 0.04 * -side + side * (r + 0.06)],
          [u + 1.5, v + 0.04 * -side + side * r],
        ],
        ([s]) => (s === u ? y : -0.003),
        yellow
      )
  // Centre line. It moves west to leave the bus bay and the turning lanes.
  const centre: UV[] = [
    [-165, -16.6],
    [60, -17.1],
    [88, -18.8],
    [112, -18.5],
    [144.6, -17.1],
  ]
  for (let u = -164; u < 118; u += 7.5) {
    if (
      runs(
        [
          [u, 0],
          [u + 3, 0],
        ],
        drops.west
      ).length !== 1 ||
      (u > 55 && u < 68) ||
      (u > -74 && u < -56)
    )
      continue
    band(k, between(centre, u, u + 3), -0.05, 0.05, y, white)
  }
  band(k, between(centre, 119, 144.6), -0.06, 0.06, y, white)
  const lanes: UV[] = [
    [122, -15.9],
    [144, -13.8],
  ]
  for (let u = 122; u < 143; u += 3) band(k, between(lanes, u, u + 1.6), -0.05, 0.05, y, white)
  for (const [v, turn] of [
    [-13.8, 1],
    [-15.9, -1],
  ]) {
    box(k, 137, v, 2.6, 0.16, y, white)
    lay(
      k,
      [
        [138.2, v - 0.08 * turn],
        [138.9, v + 0.5 * turn],
        [138.6, v + 0.6 * turn],
        [138, v + 0.08 * turn],
      ],
      y,
      white
    )
    lay(
      k,
      [
        [138.1, v + 0.35 * turn],
        [139.4, v + 0.4 * turn],
        [139, v + 1.15 * turn],
      ],
      y,
      white
    )
  }
  // Give way at Charles Babbage Road, in the southbound lane.
  for (const u of [-173.6, -173.1])
    for (let v = -17.1; v > -23.5; v -= 0.95) box(k, u, v - 0.3, 0.2, 0.6, y, white)
  for (const [p, q] of [
    [
      [-168.8, -19.5],
      [-168.8, -17.9],
    ],
    [
      [-168.8, -17.9],
      [-165.6, -18.7],
    ],
    [
      [-165.6, -18.7],
      [-168.8, -19.5],
    ],
  ] as [UV, UV][])
    band(k, [p, q], -0.1, 0.1, y, white)
  // Gullies in both channels and a few covers.
  for (let u = -150; u < 125; u += 27)
    for (const [points, side] of [
      [west, -1],
      [east, 1],
    ] as const) {
      const [[, v]] = between(points, u, u + 1)
      box(k, u, v + side * 0.2, 0.46, 0.3, y + 0.001, 'grate:#5d5c59')
    }
  for (const [u, v] of [
    [-157, -14.9],
    [-88, -17.6],
    [-20, -15.4],
    [49, -18.9],
    [126, -17.4],
  ] as UV[])
    box(k, u, v, 0.62, 0.62, y + 0.001, 'metal:#3d3c3a')
}

function kerbLines(k: Kit) {
  // The forecourt of Fawcett Court carries its own edge round the south corner.
  for (const run of runs(west.slice(3), drops.west)) kerbs(k, run, 1)
  // So do the blocks of Charles Babbage Road round the other one.
  for (const run of runs(east.slice(1), drops.east)) kerbs(k, run, -1)
  for (const points of [...setts, ...service]) kerbs(k, points, -1)
  // Flush kerbs across each opening keep the edge of the carriageway.
  for (const [a, b] of drops.west) kerbs(k, between(west, a, b), 1, -0.002)
  for (const [a, b] of [drops.east[0], drops.east[2], drops.east[4]]) kerbs(k, between(east, a, b), -1, -0.002)
}

export const facing = yawOf(at([0, 0]), at([1, 0])) // +X runs north and +Z faces east.
/** Galvanised column with a short arm and a shallow oval lantern over the road. */
function lamp(k: Kit, p: UV) {
  const [x, z] = at(p)
  terrain(k, () =>
    k.at(x, 0, z, facing + (p[1] > -17 ? 0 : Math.PI), () => {
      k.cyl(0, 0.6, 0, 0.085, 0.095, 1.4, steel, 10)
      k.cyl(0, 4.5, 0, 0.05, 0.072, 6.5, steel, 8)
      k.rod(0, 7.55, -0.05, 0, 7.72, 1.1, 0.035, steel, 6)
      k.ball(0, 7.74, 1.42, 0.24, 0.085, 0.44, steel)
      k.box(0, 7.665, 1.44, 0.26, 0.03, 0.5, '#e9e6d8')
    })
  )
}

function shelter(k: Kit, { u, v, kerb: edge, path: back }: (typeof shelters)[number]) {
  const [low, high] = [edge, back].sort((a, b) => a - b)
  lay(
    k,
    [
      [u - 3.4, low + 0.1],
      [u + 3.4, low + 0.1],
      [u + 3.4, high],
      [u - 3.4, high],
    ],
    verge + 0.012,
    blocks
  )
  const [x, z] = at([u, v])
  terrain(k, () =>
    k.at(x, 0, z, facing + (edge < v ? 0 : Math.PI), () => {
      for (const a of [-1.8, 0, 1.8]) k.box(a, 1.18, -0.65, 0.07, 2.44, 0.07, frame)
      for (const a of [-1.8, 1.8]) k.box(a, 1.18, 0.6, 0.07, 2.44, 0.07, frame)
      k.box(0, 2.45, 0.02, 3.9, 0.1, 1.6, frame)
      k.box(0, 2.52, 0.02, 3.7, 0.05, 1.42, 'metal:#8d9492')
      for (const a of [-0.9, 0.9]) k.box(a, 1.24, -0.65, 1.7, 1.9, 0.016, 'plateGlass:#b7c5c5')
      for (const a of [-1.8, 1.8]) k.box(a, 1.24, -0.02, 0.016, 1.9, 1.14, 'plateGlass:#b7c5c5')
      for (const y of [0.27, 2.21]) k.box(0, y, -0.65, 3.6, 0.05, 0.05, frame)
      k.box(0, 0.5, -0.36, 2.6, 0.05, 0.3, 'matte:#8c6a4a')
      for (const a of [-1.1, 1.1]) k.box(a, 0.24, -0.38, 0.05, 0.5, 0.22, frame)
      k.box(1.3, 1.45, -0.62, 0.62, 0.9, 0.03, '#e8e8e2')
    })
  )
}
function busFlag(k: Kit, p: UV) {
  const [x, z] = at(p)
  terrain(k, () =>
    k.at(x, 0, z, facing, () => {
      k.cyl(0, 1.4, 0, 0.038, 0.038, 2.9, 'metal:#6f7678', 8)
      k.box(0, 2.62, 0.24, 0.04, 0.5, 0.42, '#1d5f9c')
      for (const s of [-1, 1])
        k.sign(s * 0.023, 2.62, 0.24, 0.38, 0.42, 'BUS STOP', '#1d5f9c', '#f3f2ec', (s * Math.PI) / 2, {
          border: false,
          weight: 700,
          pixelsPerMetre: 300,
        })
      k.box(0, 1.35, 0.06, 0.26, 0.4, 0.03, '#e8e8e2')
    })
  )
}
function furniture(k: Kit) {
  for (const p of flags) busFlag(k, p)
  // Low way-marking posts beside the shared paths.
  for (const p of [
    [131.5, -9.4],
    [70.6, -7.9],
    [-55.6, -7.7],
    [-73.6, -26.3],
  ] as UV[]) {
    const [x, z] = at(p)
    terrain(k, () =>
      k.at(x, 0, z, facing, () => {
        k.box(0, 0.42, 0, 0.15, 1.04, 0.15, 'metal:#6d7070')
        for (const s of [-1, 1]) k.box(s * 0.078, 0.8, 0, 0.012, 0.2, 0.13, '#2a6fae')
      })
    )
  }
  // Litter bin at the southbound stop.
  const [x, z] = at([-140.8, -22.9])
  terrain(k, () =>
    k.at(x, 0, z, facing, () => {
      k.cyl(0, 0.46, 0, 0.27, 0.25, 0.98, 'metal:#3f4644', 12)
      k.cyl(0, 0.97, 0, 0.29, 0.29, 0.06, 'metal:#2f3534', 12)
    })
  )
}

/** Paved strip between the shared path and the glass of the Ray Dolby Centre. */
function* dolbyFront(k: Kit) {
  lay(
    k,
    [
      [0, -4.3],
      [79.7, -4.4],
      [79.7, 0.05],
      [0, 0.05],
    ],
    path - 0.012,
    'flags:#c9c3b6'
  )
  for (const [a, b] of frontRuns) {
    box(k, (a + b) / 2, -3.42, b - a, 0.95, path - 0.004, 'aggregate:#7a6650')
    grid(k, () => {
      for (let i = 0; a + 0.35 + i * 0.62 < b - 0.2; i++) {
        const seed = (i * 37 + 11) % 97,
          rust = seed % 4 === 0,
          x = a + 0.35 + i * 0.62,
          z = 3.4 + ((seed % 5) - 2) * 0.07 + (rust ? 0.12 : 0)
        rigid(k, k.ground(x, z), () =>
          bush(
            k,
            x,
            -0.02,
            z,
            rust ? 0.72 : 0.95 + (seed % 6) * 0.07,
            seed,
            leaves[rust ? 'rust' : seed % 3 ? 'green' : 'dark']
          )
        )
      }
    })
    yield
    terrain(k, () =>
      grid(k, () => {
        for (let u = a + 1.1; u < b; u += 1.25) cycleStand(k, u, 2.4, 'metal:#c3c7c8')
      })
    )
    yield
  }
  terrain(k, () =>
    grid(k, () => {
      for (const [u, v] of frontLights) {
        k.box(u, 0.36, -v, 0.13, 0.8, 0.13, 'metal:#a7abaa')
        k.box(u, 0.79, -v, 0.12, 0.06, 0.12, '!#fff0d2')
        k.box(u, 0.85, -v, 0.13, 0.06, 0.13, 'metal:#a7abaa')
      }
    })
  )
}

const place: Place = {
  *paint(k) {
    for (const part of [surfaces, verges, paths, links, markings, kerbLines, furniture]) {
      part(k)
      yield
    }
    yield* dolbyFront(k)
    yield
    for (const p of lamps) lamp(k, p)
    yield
    for (const s of shelters) shelter(k, s)
  },
}
export default place
