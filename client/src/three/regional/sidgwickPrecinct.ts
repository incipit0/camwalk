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
import {
  across,
  benches,
  bins,
  bollards,
  directories,
  down,
  gardenBed,
  gardenWall,
  gate,
  gateGuards,
  gateSpan,
  hedges,
  hoopRows,
  kerb,
  lamps,
  pits,
  postRow,
  rings,
  screen,
  staked,
  trees,
  turn,
  wallSize,
  type Item,
  type Tree,
} from './sidgwickPlan'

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

const species: Record<Tree[2], Species> = { court, ginkgo, holmOak, pine, sapling, upright }

/** Slabs, stands and signs around the History Faculty. */
export function historyGrounds(k: Kit) {
  terrain(k, () => lay(k, field))
  for (const p of lamps.history) lampPost(k, ...p)
  for (const p of bollards) bollard(k, ...p)
  // The south-west cycle court and the row of posts below the ramp.
  for (const row of hoopRows.history) hoops(k, ...row)
  postStands(k, ...postRow)
  for (const p of directories) directory(k, ...p, turn)
}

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
  bin(k, ...bins.divinity)
  for (const row of hoopRows.divinity) hoops(k, ...row)
  gateway(k)
}

function gateway(k: Kit) {
  const [a, b] = gardenWall,
    [near, far] = gateSpan
  const end = length(a, b),
    { top, deep } = wallSize,
    head = 2.25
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
      for (const s of gateGuards.at) {
        const z = gateGuards.out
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
  yewHedge(k, ...hedges.english)
  for (const [x, z, kind, scale] of trees.english) tree(k, x, z, species[kind], scale)
  for (const row of hoopRows.english) hoops(k, ...row)
  for (const p of lamps.english) lampPost(k, ...p)
  bin(k, ...bins.english)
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
  const [a, b] = screen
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
  yewHedge(k, ...hedges.richard)
  for (const p of trees.richard) tree(k, p[0], p[1], species[p[2]], p[3], staked(p))
  for (const row of hoopRows.richard) hoops(k, ...row)
  for (const p of benches) bench(k, ...p, turn)
  for (const p of lamps.richard) lampPost(k, ...p)
  bin(k, ...bins.richard)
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
