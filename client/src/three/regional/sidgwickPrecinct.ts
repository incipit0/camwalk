import { ShapeUtils, Vector2 } from 'three'
import type { Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { rigid, terrain, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import {
  bench,
  bin,
  bollard,
  directory,
  gatePost,
  hoops,
  lampPost,
  postStands,
  ringStand,
} from './sidgwickFurniture'
import {
  bed,
  court,
  ginkgo,
  holmOak,
  pine,
  sapling,
  tree,
  upright,
  yewHedge,
  type Species,
} from './sidgwickPlanting'

// The paved precinct between the north Sidgwick Site faculties, mapped as
// w132558199. It is one level field of grey slabs with granite setts round
// the cycle stands. Each faculty model paints the ground next to it.
//
// Trees, beds, benches, stands and the West Road hedge follow the ground
// plan of the Alison Richard Building, fitted to the mapped walls to about
// 1.5 m. Everything west of the History Faculty is placed from photographs.
// https://www.nicholashare.co.uk/projects/view/alison-richard-building-cambridge
// 20 July 2010, History from the north-west and south-west:
// https://commons.wikimedia.org/wiki/File:James_stirling,_cambridge_university_history_faculty_building,_1964-1967_(4937533944).jpg
// https://commons.wikimedia.org/wiki/File:James_stirling,_cambridge_university_history_faculty_building,_1964-1967_(4941927123).jpg
// 9 October 2014, ginkgos and bicycles south of the Faculty of English:
// https://www.geograph.org.uk/photo/4199802
// 30 November 2019, the hedge and gateway on West Road:
// https://commons.wikimedia.org/wiki/File:English_Faculty_building,_9_West_Road,_Cambridge.jpg
// 10 July 2007, the car park west of the Faculty of English:
// https://www.geograph.org.uk/photo/557765
type Item = [x: number, z: number]
export const slabs = 'flags:#c2c4bf'
const setts = 'setts:#85898e',
  lawn = 'grass:#78a556',
  tarmac = 'asphalt:#96979a',
  white = 'marking:#d9dad5'

// The mapped ribbons lie 17 to 21 mm below the terrain datum. Cover them,
// then the setts and lawns, the drive and its painted bays in turn.
const paved = -0.013,
  inlaid = -0.008,
  drive = -0.003,
  painted = 0.002

const outline = (id: string) => region.buildings.find((b) => b.id === id)!.points
const english = outline('w26378099'),
  history = outline('w38006429')

export type Surface = { ring: Vec2[]; holes?: Vec2[][]; y: number; finish: string }

// Back edge of the raised West Road pavement, on the south side.
const kerb = (x: number, back = 0): Vec2 => {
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

/** Slabs from West Road to the Raised Faculty Building. */
export const field: Surface = {
  y: paved,
  finish: slabs,
  holes: [english, history],
  ring: [
    // Gateway, entrance court and the west walls of the Alison Richard Building.
    kerb(-595.6),
    kerb(-592.75),
    kerb(-573),
    [-569.8, 166],
    [-582.5, 167.5],
    [-578.7, 198.6],
    [-579.4, 198.7],
    [-579, 201.4],
    [-578.4, 201.4],
    [-577.2, 210.6],
    [-566, 209.4],
    // Beside the lawn, then below the south front of the Faculty of Law.
    [-565, 216.7],
    [-578, 225.8],
    [-576.7, 245.7],
    [-575.6, 256.6],
    [-571.4, 256.2],
    [-573.5, 259.1],
    [-540.6, 255.8],
    [-540.4, 257.9],
    [-508.2, 254.5],
    [-508.4, 252.2],
    [-503.3, 251.7],
    [-502, 261.2],
    [-514, 262.6],
    // Up to the walls of the Raised Faculty Building. The mapped steps in
    // front of it are flat ribbons and stay under the slabs until that
    // building has steps of its own.
    [-513.3, 268.1],
    [-532.3, 270.1],
    [-531.6, 278.5],
    [-538.8, 279.3],
    [-539.2, 276],
    [-612.7, 283.7],
    [-613.6, 274.7],
    [-632.9, 276.8],
    // Along the Faculty of Divinity and round its west side.
    [-634, 268.1],
    [-634.2, 263.1],
    [-637.8, 260.6],
    [-638.9, 246.9],
    [-641.7, 246.9],
    [-644.1, 245.1],
    [-642.6, 242.9],
    [-641.1, 238.8],
    [-641, 236.5],
    [-642, 231.4],
    [-646.2, 233.7],
    [-651.2, 230.8],
    [-650.6, 224.9],
    [-656, 225.2],
    [-658.6, 226.6],
    [-661.8, 229.2],
    [-663, 231.1],
    [-663.9, 233.5],
    [-664.2, 237.1],
    [-668.5, 237.3],
    [-671.3, 213.7],
    [-669.3, 213.5],
    [-669.6, 211.7],
    [-666.4, 211.4],
    [-665.7, 217.5],
    [-645.1, 215.3],
    [-646.8, 202.5],
    // Footway between the car park and the Faculty of English.
    [-630.5, 200.65],
    [-632, 188],
    [-635.1, 161],
    kerb(-637),
    kerb(-633.3),
  ],
}

// Cut the corners of the mapped bed twice, for the curve of its seat wall.
const soften = (ring: Vec2[]): Vec2[] =>
  ring.flatMap((a, i) => {
    const b = ring[(i + 1) % ring.length]
    return [0.25, 0.75].map((t): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t])
  })
export const gardenBed = soften(soften(region.grass.find((f) => f.id === 'w148605332')!.points))
// A flush pale kerb divides the slabs from the lawn.
const lawnEdge: Vec2[] = [
  [-565, 216.7],
  [-578, 225.8],
  [-576.7, 245.7],
  [-575.6, 256.6],
]
export const eastGround: Surface[] = [
  {
    y: paved,
    finish: slabs,
    ring: [
      [-569, 182.5],
      [-555.7, 181],
      [-559, 151.2],
      [-558.3, 151.1],
      [-558.7, 148.1],
      [-559.3, 148.2],
      kerb(-560.3),
      kerb(-553.2),
      [-552.1, 142.5],
      [-545.2, 198.8],
      [-545.2, 207.6],
      [-544.4, 212.8],
      [-565, 216.7],
      [-566, 209.4],
    ],
  },
  { y: inlaid, finish: 'aggregate:#80624b', ring: gardenBed },
  // The mapped lawn north of Law, over the outer half of the path ribbon.
  {
    y: inlaid,
    finish: lawn,
    ring: [
      [-565, 216.7],
      [-541.6, 212.2],
      [-541.6, 224.9],
      [-548.2, 225.7],
      [-552.2, 226.8],
      [-557, 229.7],
      [-560.1, 232.6],
      [-563.7, 236.9],
      [-570.1, 246.4],
      [-575.6, 256.6],
      [-576.7, 245.7],
      [-578, 225.8],
    ],
  },
]
const pits: Item[] = [
  [-583.9, 147.7],
  [-577.9, 147],
  [-583.1, 155.6],
  [-577, 154.9],
]
// The faculties stand about 6.4 degrees off the map grid.
const turn = 0.1123,
  across: Vec2 = [Math.cos(turn), -Math.sin(turn)],
  down: Vec2 = [Math.sin(turn), Math.cos(turn)]
const square = ([x, z]: Item, s: number): Vec2[] =>
  [
    [-s, -s],
    [s, -s],
    [s, s],
    [-s, s],
  ].map(([u, v]) => [x + u * across[0] + v * down[0], z + u * across[1] + v * down[1]])
for (const p of pits) eastGround.push({ y: inlaid, finish: 'aggregate:#8a7f6e', ring: square(p, 0.62) })

export const oakBed: Vec2[] = [
  [-598.4, 194.3],
  [-587.4, 193.2],
  [-588.5, 182.2],
  [-599.6, 183.4],
]
export const ginkgos: Item[] = [
  [-620, 200.6],
  [-613, 199.8],
  [-605.7, 199],
  [-598.5, 198.3],
  [-591.3, 197.6],
]
const courtBed: Vec2[] = [
  [-629.8, 161.7],
  [-617.4, 160.5],
  [-617.1, 162.9],
  [-629.3, 164.1],
]
export const englishGround: Surface[] = [
  { y: inlaid, finish: lawn, ring: oakBed },
  {
    y: inlaid,
    finish: setts,
    ring: [
      [-623.3, 199.4],
      [-588.6, 195.95],
      [-588.3, 198.95],
      [-623, 202.4],
    ],
  },
  // Lawn, planting and brick terrace in the court garden w132558221.
  {
    y: inlaid,
    finish: lawn,
    ring: [
      [-629, 164.2],
      [-615.6, 162.95],
      [-614.3, 174.6],
      [-626.3, 175.8],
    ],
  },
  { y: inlaid, finish: 'aggregate:#7c705e', ring: courtBed },
  {
    y: inlaid,
    finish: 'flags:#c69d88',
    ring: [
      [-615.7, 159.36],
      [-613, 159.1],
      [-611.2, 174.4],
      [-613.9, 174.65],
    ],
  },
]

export const carPark: Surface[] = [
  // Front lawns either side of the lane, filled out to its edges.
  {
    y: inlaid,
    finish: lawn,
    ring: [kerb(-643.2), kerb(-637), [-635.1, 161], [-634.5, 165.9], [-640.6, 166.6]],
  },
  {
    y: inlaid,
    finish: lawn,
    ring: [
      kerb(-647.9),
      [-645.5, 168.6],
      [-649.9, 169.2],
      [-651.3, 169],
      [-656.7, 169.6],
      [-656.4, 171.3],
      [-662.6, 171.9],
      [-665.5, 166.6],
      [-660.3, 161.8],
      [-658.1, 156.5],
      [-657.7, 152],
      kerb(-658.3),
    ],
  },
  {
    y: drive,
    finish: tarmac,
    ring: [
      [-647.9, 147.4],
      [-643.2, 147],
      [-640.6, 166.6],
      [-634.5, 165.9],
      [-632, 188],
      [-630.5, 200.65],
      [-645.4, 202.35],
      [-647.4, 188.6],
      [-649.9, 169.2],
      [-645.5, 168.6],
    ],
  },
  {
    y: paved,
    finish: slabs,
    ring: [
      [-651.3, 169],
      [-649.9, 169.2],
      [-647.4, 188.6],
      [-645.4, 202.35],
      [-646.8, 202.5],
      [-648.7, 188.5],
    ],
  },
]

/** A level surface over the terrain, with its courses along the walls. */
export function lay(k: Kit, { ring, holes = [], y, finish }: Surface) {
  const points = [ring, ...holes].flat()
  const uv = ([x, z]: Vec2): [number, number] => [x * across[0] + z * across[1], -x * down[0] - z * down[1]]
  for (const [a, b, c] of ShapeUtils.triangulateShape(
    ring.map((p) => new Vector2(...p)),
    holes.map((h) => h.map((p) => new Vector2(...p)))
  )) {
    const [p, q, r] = [a, b, c].map((i) => points[i])
    const up = (q[1] - p[1]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[1] - p[1]) > 0
    const [s, t] = up ? [q, r] : [r, q]
    k.tri([p[0], y, p[1]], [s[0], y, s[1]], [t[0], y, t[1]], finish, [uv(p), uv(s), uv(t)])
  }
}

/** A narrow band centred on the line from a to b. */
function strip(a: Vec2, b: Vec2, wide: number): Vec2[] {
  const d = length(a, b),
    u = ((b[1] - a[1]) / d) * (wide / 2),
    v = ((a[0] - b[0]) / d) * (wide / 2)
  return [
    [a[0] - u, a[1] - v],
    [b[0] - u, b[1] - v],
    [b[0] + u, b[1] + v],
    [a[0] + u, a[1] + v],
  ]
}

type Planting = [x: number, z: number, kind: Species, scale: number]
export const trees: Record<'english' | 'richard', Planting[]> = {
  english: [
    [-590.6, 186.6, holmOak, 1],
    ...ginkgos.map(([x, z], i): Planting => [x, z, ginkgo, [0.95, 0.88, 1, 1.06, 0.92][i]]),
    ...[-598.6, -604.8, -611, -617.2, -623.4, -629.6].map((x, i): Planting => {
      const [, z] = kerb(x, 0.78)
      return [x, z, upright, [1.04, 0.9, 1, 0.94, 1.02, 0.96][i]]
    }),
  ],
  richard: [
    ...pits.map(([x, z], i): Planting => [x, z, court, [1, 0.92, 0.95, 1.04][i]]),
    ...[-585.4, -579.5].map((x, i): Planting => [x, kerb(x, 0.8)[1], upright, [0.94, 0.86][i]]),
    [-577.4, 216.6, sapling, 1],
    [-556.8, 189.3, pine, 1],
    [-556.9, 198.3, pine, 0.88],
    [-553, 193.6, pine, 0.94],
    [-557.4, 215.9, court, 1.1],
    [-547.6, 214.4, pine, 0.8],
  ],
}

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

/** Slabs, stands and signs around the History Faculty. */
export function historyGrounds(k: Kit) {
  terrain(k, () => lay(k, field))
  for (const p of lamps.history) lampPost(k, ...p)
  for (const p of bollards) bollard(k, ...p)
  // The south-west cycle court and the row of posts below the ramp.
  hoops(k, [-619.29, 256.65], [-618.44, 264.2], 5, [1, 2, 0, 1, 1])
  hoops(k, [-616.7, 256.35], [-615.86, 263.9], 5, [0, 1, 1, 0, 2])
  postStands(k, [-627.5, 213.8], [-626.1, 226.2], 8, [0, 1, 0, 0, 1, 0, 1, 0])
  directory(k, -619.6, 268, turn)
  directory(k, -594.4, 204.8, turn)
}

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

/** Cycle stands by the entrance and the garden gateway south of Divinity. */
export function divinityGrounds(k: Kit) {
  terrain(k, () =>
    lay(k, {
      y: inlaid,
      finish: setts,
      ring: [
        [-642, 222.7],
        [-638, 222.3],
        [-637.3, 228.6],
        [-640.7, 229],
      ],
    })
  )
  for (const p of lamps.divinity) lampPost(k, ...p)
  for (const p of rings) ringStand(k, ...p)
  bin(k, -638.6, 230.6)
  hoops(k, [-657, 221.9], [-653.4, 221.5], 4, [1, 1, 0, 2])
  gateway(k)
}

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

function gateway(k: Kit) {
  const [a, b] = gardenWall,
    [near, far] = gateSpan
  const end = length(a, b),
    top = 2.87,
    head = 2.25,
    deep = 0.34
  const brown = 'stock:#957d6d',
    dark = 'enamel:#30353a'
  // Seen from the precinct, the building is on the right.
  k.at(a[0], 0, a[1], yawOf(b, a), () =>
    rigid(k, k.ground(-(near + far) / 2, 0), () => {
      const block = (s: number, t: number, low: number, high: number) =>
        k.box(-(s + t) / 2, (low + high) / 2, 0, t - s, high - low, deep, brown)
      block(0, near, -0.35, top)
      block(far, end, -0.35, top)
      block(near, far, head + 0.215, top)
      // Bricks on end carry the opening and bricks on edge cap the wall.
      k.box(-(near + far) / 2, head + 0.1075, 0, 0.215, far - near, deep + 0.004, brown, 0, 0, Math.PI / 2)
      k.box(-(end + 0.04) / 2, top + 0.05, 0, end + 0.04, 0.1, deep + 0.03, 'stock:#7c695d')
      k.box(-1.95, head + 0.4, deep / 2 + 0.04, 0.13, 0.22, 0.08, 'matte:#c9cdca')
      // Dark steel guards stand against both sides of the gateway.
      for (const s of [near - 0.42, far + 0.42]) {
        const z = deep / 2 + 0.2
        for (const d of [-0.17, 0.17]) k.rod(-s + d, -0.1, z, -s + d, 1.12, z, 0.028, dark, 8)
        k.rod(-s - 0.17, 1.12, z, -s + 0.17, 1.12, z, 0.028, dark, 8)
      }
      wallIvy(k, 4.7, end, top, deep / 2)
    })
  )
}

/** Ivy hanging over the precinct side and the top of the garden wall. */
function wallIvy(k: Kit, from: number, to: number, top: number, face: number) {
  const random = (n: number) => {
    const v = Math.sin(n * 91.7) * 24634.63
    return v - Math.floor(v)
  }
  const tints = ['#86a45f', '#9ab970', '#6f8d50', '#b0c882']
  // The growth thins towards the gateway.
  const cover = (s: number) => Math.min(1, (s - from) / 1.3)
  for (let i = 0; i < 620; i++) {
    const s = from + (to - from) * Math.sqrt(random(i)),
      up = random(i + 0.7),
      over = i % 6 === 0
    const y = over ? top + 0.12 + 0.14 * up : top + 0.1 - (top + 0.05) * up ** 1.2 * cover(s)
    const z = over ? face - 2 * face * random(i + 0.4) : face + 0.05 + 0.16 * random(i + 0.4) * cover(s)
    const w = 0.17 + 0.17 * random(i + 0.8)
    const tilt = random(i + 0.1) - 0.5,
      yaw = 1.2 * (random(i + 0.2) - 0.5),
      roll = 3 * random(i + 0.5)
    k.box(-s, y, z, w, w, 0.04, 'grass:' + tints[i % 4], over ? 1.3 + tilt : tilt, yaw, roll)
  }
}

/** Hedge, trees, court garden and stands around the Faculty of English. */
export function englishGrounds(k: Kit) {
  terrain(k, () => englishGround.forEach((s) => lay(k, s)))
  yewHedge(k, kerb(-632.6, 0.78), kerb(-596.4, 0.78), 1.02, 1.15)
  for (const [x, z, kind, scale] of trees.english) tree(k, x, z, kind, scale)
  // Bicycles stand in one long row under the ginkgos.
  for (let i = 0; i < 4; i++) {
    const [a, b] = [ginkgos[i], ginkgos[i + 1]],
      d = length(a, b),
      at = (s: number): Vec2 => [a[0] + ((b[0] - a[0]) * s) / d, a[1] + ((b[1] - a[1]) * s) / d]
    hoops(
      k,
      at(0.95),
      at(d - 0.95),
      6,
      [
        [1, 2, 1, 0, 2, 1],
        [2, 1, 1, 2, 0, 1],
        [1, 1, 2, 1, 2, 0],
        [2, 1, 0, 1, 1, 2],
      ][i]
    )
  }
  hoops(k, [-629.05, 187.4], [-628.6, 191.2], 5, [0])
  for (const p of lamps.english) lampPost(k, ...p)
  bin(k, -593.6, 178.6)
  // Low planting under the north edge of the oak and in the court.
  bed(
    k,
    [
      [-599.4, 183.6],
      [-592.6, 182.9],
      [-592.4, 184.9],
      [-599.2, 185.6],
    ],
    0.85,
    0.75
  )
  bed(k, courtBed, 0.95, 1)
  courtScreen(k)
}

// A pale wall with a long opening closes the west side of the court. The
// architects' photograph shows its beam and sill from inside.
// https://www.alliesandmorrison.com/projects/faculty-of-english
function courtScreen(k: Kit) {
  const a: Vec2 = [-631.35, 161.25],
    b: Vec2 = [-626.45, 178.8]
  const w = length(a, b),
    pale = 'matte:#d6d0c8'
  k.at(a[0], 0, a[1], yawOf(b, a) + Math.PI, () =>
    rigid(k, k.ground(w / 2, 0), () => {
      k.box(w / 2, 0.42, 0, w, 1.14, 0.22, pale)
      k.box(w / 2, 2.44, 0, w, 0.5, 0.22, pale)
      k.box(w / 2, 1, 0, w, 0.025, 0.28, 'metal:#c4c5c1')
      k.box(w / 2, 2.7, 0, w + 0.04, 0.03, 0.3, 'metal:#c4c5c1')
      for (const [x, d] of [
        [0.35, 0.7],
        [w / 2, 0.3],
        [w - 0.35, 0.7],
      ])
        k.box(x, 1.59, 0, d, 1.2, 0.22, pale)
    })
  )
}

/** Gateway, entrance court and garden of the Alison Richard Building. */
export function richardGrounds(k: Kit) {
  terrain(k, () => eastGround.forEach((s) => lay(k, s)))
  for (const p of gate) gatePost(k, ...p)
  yewHedge(k, kerb(-587.2, 0.8), kerb(-575.4, 0.8), 0.98, 1.15)
  for (const [x, z, kind, scale] of trees.richard) tree(k, x, z, kind, scale, kind === court && z < 160)
  hoops(k, [-585.9, 145.2], [-577.6, 144.35], 9, [2, 1, 2, 1, 1, 0, 2, 1, 1])
  hoops(k, [-581, 197.2], [-581, 197.21], 1, [0])
  hoops(k, [-580.8, 202.5], [-580.8, 202.51], 1, [1])
  // Racks against the east boundary of the service court.
  hoops(k, [-555.2, 157.6], [-554.4, 164.4], 7, [1, 0, 1, 0, 0, 1, 0])
  hoops(k, [-553.9, 169], [-553.1, 175.8], 7, [0, 1, 0, 1, 1, 0, 0])
  for (const [x, z] of pits) {
    const s = z < 150 ? 1.55 : -1.55
    bench(k, x + s * down[0], z + s * down[1], turn)
  }
  for (const p of lamps.richard) lampPost(k, ...p)
  bin(k, -574.6, 151.4)
  terrain(k, () => {
    for (let i = 1; i < lawnEdge.length; i++) {
      const [a, b] = [lawnEdge[i - 1], lawnEdge[i]]
      lay(k, { y: drive, finish: 'pavement:#d8d5ca', ring: strip(a, b, 0.2) })
    }
  })
  gardenSeat(k)
  bed(k, gardenBed, 1.75, 1.1)
}

/** Low concrete seat with a slatted timber top around the garden bed. */
function gardenSeat(k: Kit) {
  gardenBed.forEach((a, i) => {
    const b = gardenBed[(i + 1) % gardenBed.length]
    const w = length(a, b)
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () =>
      rigid(k, k.ground(0, 0), () => {
        k.box(0, 0.15, 0, w + 0.05, 0.5, 0.32, 'matte:#c6c3ba')
        for (const s of [-1, 0, 1]) k.box(0, 0.425, s * 0.135, w + 0.02 - s * 0.03, 0.05, 0.12, 'matte:#8d5a43')
      })
    )
  })
}

/** Tarmac drive and marked bays east of 11 West Road. */
export function carParkGrounds(k: Kit) {
  terrain(k, () => {
    carPark.forEach((s) => lay(k, s))
    // Bays end-on to the footway by English. The hatched space between the
    // first two follows the 2007 photograph.
    const point = (s: number, r: number): Vec2 => {
      const z = 170.4 + s,
        x = -634 + (s * 2.95) / 26.2
      return [x - r * across[0], z - r * across[1]]
    }
    const stripe = (a: Vec2, b: Vec2) => lay(k, { y: painted, finish: white, ring: strip(a, b, 0.09) })
    for (const s of [0, 2.5, 5, 7.5, 10, 12.5, 15.2, 16.6, 19.3, 22]) stripe(point(s, 0.3), point(s, 5))
    for (let i = 0; i < 3; i++) {
      stripe(point(15.2, 0.4 + i * 1.5), point(16.6, 1.8 + i * 1.5))
      stripe(point(16.6, 0.4 + i * 1.5), point(15.2, 1.8 + i * 1.5))
    }
  })
}
