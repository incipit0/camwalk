import type { Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { length, yawOf } from '../roadPlan'
import { frameAt, solidBox, solidLine, solidPost, type Solid } from './solidSpans'

// Places of the hedges, stands, posts, seats and trees on the Sidgwick Site,
// with its two free-standing walls. The painters and the route planner both
// read them. The sources stand with the drawings.
export type Item = [x: number, z: number]

// Back edge of the raised West Road pavement, on the south side.
export const kerb = (x: number, back = 0): Vec2 => {
  const [[a, b], [c, d]] =
    x < -592.75
      ? [
          [-645.81, 139.43],
          [-592.75, 134.7],
        ]
      : [
          [-592.75, 134.7],
          [-554.5, 131.68],
        ]
  return [x, b + ((x - a) / (c - a)) * (d - b) + 7.64 + back]
}
// Cut the corners of the mapped bed twice, for the curve of its seat wall.
const soften = (ring: Vec2[]): Vec2[] =>
  ring.flatMap((a, i) => {
    const b = ring[(i + 1) % ring.length]
    return [0.25, 0.75].map((t): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
  })
export const gardenBed = soften(soften(region.grass.find((f) => f.id === 'w148605332')!.points))
export const pits: Item[] = [
  [-583.9, 147.7],
  [-577.9, 147],
  [-583.1, 155.6],
  [-577, 154.9],
]
// The faculties stand about 6.4 degrees off the map grid.
export const turn = 0.1123,
  across: Vec2 = [Math.cos(turn), -Math.sin(turn)],
  down: Vec2 = [Math.sin(turn), Math.cos(turn)]
export const ginkgos: Item[] = [
  [-620, 200.6],
  [-613, 199.8],
  [-605.7, 199],
  [-598.5, 198.3],
  [-591.3, 197.6],
]
// Grey lamps and bollards, grouped by the faculty that paints them.
export const lamps = {
  history: [
    [-622.9, 267.8],
    [-606.4, 267.3],
    [-589.2, 203.7],
    [-584.7, 233.6],
    [-583.6, 251.5],
    [-624.4, 210.4],
  ],
  divinity: [
    [-652.2, 220.6],
    [-645.4, 217.5],
    [-633.4, 243.5],
    [-631.6, 258.5],
  ],
  english: [
    [-628.6, 184.2],
    [-606.2, 201],
    [-593.4, 180.4],
  ],
  richard: [
    [-586.2, 151.7],
    [-575.2, 145],
    [-585.3, 161.5],
    [-560.2, 206.2],
  ],
} satisfies Record<string, Item[]>
// Two groups stop vehicles entering from the car park. The footways pass
// through the wide gap between them.
export const bollards: Item[] = [
  [-645, 204],
  [-642.6, 203.7],
  [-640.2, 203.5],
  [-631.6, 202.4],
  [-629.2, 202.2],
]
export const gate: Item[] = [-594.8, -593.75, -589.35, -588.3].map((x): Item => kerb(x, 0.35))
// Three-loop stands by the entrance. Cmglee’s September 2018 view shows them
// in a line from the door past the west mast. Vysotsky’s July 2014 view shows
// more on the east side. Their number and spacing are estimates.
// https://commons.wikimedia.org/wiki/File:Cmglee_Cambridge_University_Faculty_of_Divinity.jpg
// https://commons.wikimedia.org/wiki/File:Divinity_Faculty%2C_Cambridge_university.jpg
export const rings: [x: number, z: number, yaw: number, bicycle?: boolean][] = [
  [-640.6, 223.9, 0.3],
  [-638.9, 225.4, 0.1, true],
  [-639.7, 227.4, 0.2],
  [-646.3, 225.4, 0.7],
  [-647.5, 224.8, 0.6, true],
  [-648.6, 224.1, 0.7],
  [-649.8, 223.5, 0.8],
  [-650.9, 222.9, 0.6, true],
  [-652.1, 222.3, 0.7],
]
// A brown brick wall runs south from the corner of the low range, along the
// mapped edge of the garden beyond. Its square gateway stands beside the
// building. In both photographs the wall is level with the upper lights of
// the range, about 2.9 m above the paving. The gateway looks about 1.5 m
// wide. It is drawn 2 m wide so that the mapped footpath passes through. The
// south end of the wall was not seen.
// 2017, from the north-east: https://manchesterhistory.net/architecture/2000/divinity.html
// 28 May 2006, with ivy over the southern part:
// https://commons.wikimedia.org/wiki/File:New_faculty_of_Divinity_%28160284887%29.jpg
export const gardenWall: [Vec2, Vec2] = [
  [-634, 268.1],
  [-632.9, 276.8],
]
export const gateSpan = [0.9, 2.9]
export const wallSize = { top: 2.87, deep: 0.34 }
/** Steel hoops guard both sides of the gateway, in front of the wall. */
export const gateGuards = {
  at: [gateSpan[0] - 0.42, gateSpan[1] + 0.42],
  out: wallSize.deep / 2 + 0.2,
}

/** The pale wall on the west side of the court garden of English. */
export const screen: [Vec2, Vec2] = [
  [-631.35, 161.25],
  [-626.45, 178.8],
]

/** The north-west corner of the History Faculty, and the turn of its axes. */
export const historyOrigin: Vec2 = [-626.4, 232.9],
  historyTurn = 0.11233
// The bank by its podium, in metres east and south of that corner. Its crest
// follows N from W to C, then C from N to S. Tiled slopes fall away outside.
export const tiledBank = { W: 32.4, C: 35.6, N: -8.7, S: 3.7, rise: 1.3, run: 3 }
const historyAt = frameAt(historyOrigin, historyTurn)
/** Metres east and south of the same corner. */
export function historyPlan([x, z]: Vec2): Vec2 {
  const [cos, sin] = [Math.cos(historyTurn), Math.sin(historyTurn)],
    [u, v] = [x - historyOrigin[0], z - historyOrigin[1]]
  return [u * cos - v * sin, u * sin + v * cos]
}
/** Keep a line parallel to the library wall, meeting it square at the ends. */
export function inset(line: Vec2[], d: number): Vec2[] {
  const n = line.slice(1).map((b, i): Vec2 => {
    const a = line[i],
      w = Math.hypot(b[0] - a[0], b[1] - a[1])
    return [(b[1] - a[1]) / w, -(b[0] - a[0]) / w]
  })
  return line.map(([u, v], i) => {
    const a = n[Math.max(0, i - 1)],
      b = n[Math.min(n.length - 1, i)]
    const s = d / (1 + a[0] * b[0] + a[1] * b[1])
    return [u + (a[0] + b[0]) * s, v + (a[1] + b[1]) * s]
  })
}
/** The canted wall of the reading room, from the west wing to the podium. */
export const libraryLine = region.buildings
  .find((f) => f.id === 'w38006429')!
  .points.slice(2, 6)
  .map(historyPlan)
/** White guard rails around the building, in the same metres. */
export const guardRails: Vec2[][] = [
  (() => {
    const outer = inset(libraryLine, -2.8)
    return [
      [libraryLine[0][0] - 0.1, outer[0][1] - 1.4],
      outer[0],
      outer[1],
      outer[2],
      [outer[3][0], 3.95],
      [38.1, 3.95],
    ]
  })(),
  // North moat and its returns, clear of the footway to the ramp.
  [
    [8.2, -20.4],
    [8.2, -23.2],
    [25.2, -23.2],
    [25.2, -20.2],
  ],
  [
    [-1, 3.2],
    [-0.85, 21.4],
  ],
]

type Hedge = [from: Vec2, to: Vec2, height: number, depth: number]
/** Yew hedges behind the pavement of West Road. */
export const hedges: Record<'english' | 'richard', Hedge> = {
  english: [kerb(-632.6, 0.78), kerb(-596.4, 0.78), 1.02, 1.15],
  richard: [kerb(-587.2, 0.8), kerb(-575.4, 0.8), 0.98, 1.15],
}

/** Width of each stem over its height, in metres from the middle. */
export const girths = { ginkgo: 0.1, court: 0.075, upright: 0.12, holmOak: 0.34, pine: 0.2, sapling: 0.03 }
export type Tree = [x: number, z: number, kind: keyof typeof girths, scale: number]
export const trees: Record<'english' | 'richard', Tree[]> = {
  english: [
    [-590.6, 186.6, 'holmOak', 1],
    ...ginkgos.map(([x, z], i): Tree => [x, z, 'ginkgo', [0.95, 0.88, 1, 1.06, 0.92][i]]),
    ...[-598.6, -604.8, -611, -617.2, -623.4, -629.6].map((x, i): Tree => {
      const [, z] = kerb(x, 0.78)
      return [x, z, 'upright', [1.04, 0.9, 1, 0.94, 1.02, 0.96][i]]
    }),
  ],
  richard: [
    ...pits.map(([x, z], i): Tree => [x, z, 'court', [1, 0.92, 0.95, 1.04][i]]),
    ...[-585.4, -579.5].map((x, i): Tree => [x, kerb(x, 0.8)[1], 'upright', [0.94, 0.86][i]]),
    [-577.4, 216.6, 'sapling', 1],
    [-556.8, 189.3, 'pine', 1],
    [-556.9, 198.3, 'pine', 0.88],
    [-553, 193.6, 'pine', 0.94],
    [-557.4, 215.9, 'court', 1.1],
    [-547.6, 214.4, 'pine', 0.8],
  ],
}
/** Four stakes hold each tree of the entrance court. */
export const staked = ([, z, kind]: Tree) => kind === 'court' && z < 160

type Row = [from: Vec2, to: Vec2, count: number, pattern: number[]]
/** Rows of hoops, each with the bicycles left on it. */
export const hoopRows: Record<'history' | 'divinity' | 'english' | 'richard', Row[]> = {
  history: [
    [[-619.29, 256.65], [-618.44, 264.2], 5, [1, 2, 0, 1, 1]],
    [[-616.7, 256.35], [-615.86, 263.9], 5, [0, 1, 1, 0, 2]],
  ],
  divinity: [[[-657, 221.9], [-653.4, 221.5], 4, [1, 1, 0, 2]]],
  english: [
    // Bicycles stand in one long row under the ginkgos.
    ...[
      [1, 2, 1, 0, 2, 1],
      [2, 1, 1, 2, 0, 1],
      [1, 1, 2, 1, 2, 0],
      [2, 1, 0, 1, 1, 2],
    ].map((pattern, i): Row => {
      const [a, b] = [ginkgos[i], ginkgos[i + 1]],
        d = length(a, b),
        at = (s: number): Vec2 => [a[0] + ((b[0] - a[0]) * s) / d, a[1] + ((b[1] - a[1]) * s) / d]
      return [at(0.95), at(d - 0.95), 6, pattern]
    }),
    [[-629.05, 187.4], [-628.6, 191.2], 5, [0]],
  ],
  richard: [
    [[-585.9, 145.2], [-577.6, 144.35], 9, [2, 1, 2, 1, 1, 0, 2, 1, 1]],
    [[-581, 197.2], [-581, 197.21], 1, [0]],
    [[-580.8, 202.5], [-580.8, 202.51], 1, [1]],
    // Racks against the east boundary of the service court.
    [[-555.2, 157.6], [-554.4, 164.4], 7, [1, 0, 1, 0, 0, 1, 0]],
    [[-553.9, 169], [-553.1, 175.8], 7, [0, 1, 0, 1, 1, 0, 0]],
  ],
}
export const postRow: Row = [[-627.5, 213.8], [-626.1, 226.2], 8, [0, 1, 0, 0, 1, 0, 1, 0]]
export const directories: Item[] = [
  [-619.6, 268],
  [-594.4, 204.8],
]
export const bins = {
  divinity: [-638.6, 230.6],
  english: [-593.6, 178.6],
  richard: [-574.6, 151.4],
} satisfies Record<string, Item>
/** One bench stands beside each tree of the entrance court. */
export const benches = pits.map(([x, z]): Item => {
  const s = z < 150 ? 1.55 : -1.55
  return [x + s * down[0], z + s * down[1]]
})

// A row of stands is one obstacle, as long as its bicycles need. A bare hoop
// on its own is much shorter.
function rack(id: string, [a, b, count, pattern]: Row): Solid {
  const parked = pattern.some(Boolean)
  const at = frameAt([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], yawOf(a, b))
  return solidBox(id, at, 0, 0, (count > 1 ? length(a, b) : 0) + (parked ? 0.5 : 0.1), parked ? 1.7 : 0.8, 1)
}
/** One bicycle beside a post stands across its bar. */
const beside = (id: string, at: ReturnType<typeof frameAt>, u: number): Solid =>
  solidBox(id, at, u, 0.1, 0.5, 1.7, 1)

function standSolids(): Solid[] {
  const [a, b, count, pattern] = postRow,
    yaw = yawOf(a, b)
  return [
    ...Object.entries(hoopRows).flatMap(([name, rows]) =>
      rows.map((row, i) => rack(`hoops-${name}-${i}`, row))
    ),
    ...Array.from({ length: count }, (_, i) => {
      const t = i / (count - 1),
        at = frameAt([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], yaw)
      const post = solidBox('post-' + i, at, 0, 0, 0.62, 0.08, 0.8)
      return pattern[i] ? [post, beside('post-bicycle-' + i, at, 0.26)] : [post]
    }).flat(),
    ...rings.flatMap(([x, z, yaw, bicycle], i) => {
      const at = frameAt([x, z], yaw),
        ring = solidBox('ring-' + i, at, 0, 0, 0.66, 0.06, 1.03)
      return bicycle ? [ring, beside('ring-bicycle-' + i, at, 0.17)] : [ring]
    }),
  ]
}

/** Nobody steps on to the slope above its lowest tiles, about 0.3 m up. */
function bankSolids(): Solid[] {
  const { W, C, N, S, rise, run } = tiledBank,
    at = historyAt,
    out = run * 0.77
  return [
    // The west end widens by a metre at its low foot. Stop at the crest, which
    // leaves 1.2 m beside the podium for the only way into the passage.
    ...solidLine('bank-north', [at(W - 0.1, N - out / 2), at(C + out, N - out / 2)], out, rise),
    ...solidLine('bank-east', [at(C + out / 2, N), at(C + out / 2, S)], out, rise),
  ]
}

function groundSolids(): Solid[] {
  const [a, b] = gardenWall,
    [near, far] = gateSpan,
    end = length(a, b),
    wall = frameAt(a, yawOf(b, a))
  return [
    ...Object.entries(hedges).flatMap(([name, [p, q, h, depth]]) =>
      solidLine('hedge-' + name, [p, q], depth, h)
    ),
    ...[
      [0, near],
      [far, end],
    ].map(([s, t], i) =>
      solidBox('garden-wall-' + i, wall, -(s + t) / 2, 0, t - s, wallSize.deep, wallSize.top)
    ),
    ...gateGuards.at.map((s, i) => solidBox('gate-guard-' + i, wall, -s, gateGuards.out, 0.4, 0.06, 1.15)),
    ...solidLine('court-screen', screen, 0.22, 2.72),
    ...solidLine('garden-seat', [...gardenBed, gardenBed[0]], 0.32, 0.45),
    ...benches.map((p, i) => solidBox('bench-' + i, frameAt(p, turn), 0, 0, 1.9, 0.5, 0.48)),
    ...directories.map((p, i) => solidBox('directory-' + i, frameAt(p, turn), 0, 0, 0.56, 0.19, 1.95)),
    ...Object.entries(bins).map(([name, p]) => solidPost('bin-' + name, p, 0.54, 1.1)),
    // The disc of each low lamp is wider than its stem.
    ...Object.values(lamps)
      .flat()
      .map((p, i) => solidPost('lamp-' + i, p as Vec2, 0.38, 1.1)),
    ...bollards.map((p, i) => solidPost('bollard-' + i, p, 0.23, 0.87)),
    ...gate.map((p, i) => solidPost('gate-post-' + i, p, 0.11, 0.98)),
    // The upright trees stand in the hedges.
    ...Object.values(trees)
      .flat()
      .filter(([, , kind]) => kind !== 'upright')
      .map((t, i) =>
        staked(t)
          ? solidPost('tree-' + i, [t[0], t[1]], 0.6, 1.75, Math.PI / 4)
          : solidPost('tree-' + i, [t[0], t[1]], Math.max(0.1, 2.3 * girths[t[2]] * t[3]), 2)
      ),
  ]
}

const railSolids = guardRails.flatMap((line, i) =>
  solidLine(
    'guard-rail-' + i,
    line.map((p) => historyAt(...p)),
    0.1,
    1.11
  )
)

export const sidgwickSolids = [...groundSolids(), ...bankSolids(), ...railSolids, ...standSolids()].map(
  (s) => ({
    ...s,
    id: 'sidgwick-' + s.id,
  })
)
