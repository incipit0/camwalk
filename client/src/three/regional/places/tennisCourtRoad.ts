import { rng } from '../../../art/pixel'
import type { Feature, Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { bicycle } from '../../furniture'
import { absolute, terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { spears } from '../groveJudgeParts'
import type { Place } from '../placePainters'
import {
  along,
  cycleStand,
  gardenWall,
  hedge,
  lampColumn,
  pave,
  sheet,
  shrub,
  walls,
  type P3,
} from '../placeParts'
import { sapling, thicket, tuft } from '../ruralParts'
import { agedWall, gatePier, ironLeaf, ivy, onWall, shield, timberLeaf, type Gap } from '../tennisCourtWall'
import plan, {
  beside,
  bollards,
  buildOut,
  collegeNorth,
  collegeSouth,
  depth,
  flights,
  grit,
  gritTurn,
  island,
  lamps,
  lane,
  leaves,
  lodge,
  lodgeBeds,
  lowWall,
  offset,
  piers,
  planters,
  posts,
  rail,
  ramp,
  rows,
  shrubs,
  signBoard,
  signPosts,
  stands,
  westWall,
  yardBins,
  yardFence,
  yardPier,
  yardStands,
  type Line,
} from './plans/tennisCourtRoad'

// Tennis Court Road from Lensfield Road to the Kenny Gate, the wall of Downing College
// along it, and the forecourt of the Department of Pharmacology.
// Footway, kerb, gutter, yellow lines and cycle lane: N Chadwick, 26 July 2023,
//   https://www.geograph.org.uk/photo/7856995 and 7857147, and 2018, photo 6458109.
// Kitchen gate: N Chadwick, 27 October 2013, photo 3860528. Green door and its brickwork:
//   Smb1001, 19 March 2022, Wikimedia Commons, "Wall along Tennis Court Road, Downing
//   College, Cambridge". Forecourt: N Chadwick, 2013, photos 3860551 and 3860557.
// Yard south of Kellet Lodge, with its railing, pier, stands and bins: photograph of the lodge
//   on Wikimedia Commons, listed in the building record.
// One way, cycles both ways, no parking, lamps and the age of the wall: council appraisal
//   of Tennis Court Road, 2016, https://www.greatercambridgeplanning.org/media/1553/
// Trees: Environment Agency 1 m lidar. The map puts the western buildings 2 to 5 m too far
// east, which leaves 7 m between them and the wall instead of 8.5 m.
// Estimated: the height of the wall, its patches and piers, sign and lamp places, species,
// shrubs, the island, planters, bollards and stands, both open gates, the surface of the yard
// and the paving before the houses on the corner of Lensfield Road.
const end = 323.8
const road = 'asphalt:#bfbbb3',
  walk = 'asphalt:#b0a69a',
  yard = 'asphalt:#aca59a',
  granite = 'stone:#cfcac0',
  gutter = 'pavers:#b8a294',
  bricks = 'pavers:#b0968a',
  slabs = 'pavement:#c9bda6',
  yellow = 'marking:#d3b24c',
  white = 'marking:#dedcd2',
  steel = 'metal:#a9adad',
  post = 'metal:#7f8586'
const low = -0.01,
  high = 0.012
const college = 'stock:#8b8473'

type Edge = [Line, number]
const at = ([name, d]: Edge, s: number) => lane(s, offset(name, s) + d)
const stops = (from: number, to: number, extra: number[] = []) => {
  const all = [...rows, 78, 103, 127, 172, 194, 214, 234.6, 237.3, ...extra]
  return [from, ...all.filter((s) => s > from + 0.05 && s < to - 0.05).sort((a, b) => a - b), to]
}
/** Convex ground in any order round its outline. */
function flat(k: Kit, ring: Vec2[], y: number, finish: string) {
  const [a, b, c] = ring,
    turn = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
  k.convexGround(turn > 0 ? [...ring].reverse() : ring, y, finish)
}
/** A strip between two lines of the street. */
function band(k: Kit, left: Edge, right: Edge, y: number, finish: string, from = 8, to = end) {
  const cuts = stops(from, to)
  terrain(k, () =>
    cuts
      .slice(1)
      .forEach((s, i) => flat(k, [at(left, s), at(left, cuts[i]), at(right, cuts[i]), at(right, s)], y, finish))
  )
}

/** Vehicle crossings by side, from one distance to another. */
const drops: Record<'west' | 'east', Vec2[]> = {
  west: [
    [207.6, 213.2],
    [233.8, 238.4],
  ],
  east: [
    [33.4, 38.2],
    [206, 218.4],
  ],
}
/** Share of the full kerb height. Each crossing has a ramp of a metre. */
const lift = (side: 'west' | 'east', s: number) =>
  Math.min(1, ...drops[side].map(([a, b]) => Math.max(0, a - s, s - b)))

/** Granite kerb and the paving behind it, both lowered at the crossings. */
function kerbed(k: Kit, side: 'west' | 'east', back: Edge, finish: string, from: number, to: number) {
  const out = side === 'west' ? -1 : 1,
    cuts = stops(
      from,
      to,
      drops[side].flatMap(([a, b]) => [a - 1, a, b, b + 1])
    )
  const top = (s: number) => -0.003 + 0.025 * lift(side, s),
    paving = (s: number) => -0.004 + 0.016 * lift(side, s)
  const point = (edge: Edge, s: number, y: number): P3 => {
    const [x, z] = at(edge, s)
    return [x, y, z]
  }
  const quad = (p: P3[], finish: string) => {
    if (side === 'east') p.reverse()
    k.tri(p[0], p[1], p[2], finish)
    k.tri(p[0], p[2], p[3], finish)
  }
  terrain(k, () =>
    cuts.slice(1).forEach((t, i) => {
      const s = cuts[i],
        behind: Edge = [side, out * 0.15]
      quad(
        [
          point(behind, t, top(t)),
          point(behind, s, top(s)),
          point([side, 0], s, top(s)),
          point([side, 0], t, top(t)),
        ],
        granite
      )
      quad(
        [
          point(back, t, paving(t)),
          point(back, s, paving(s)),
          point(behind, s, paving(s)),
          point(behind, t, paving(t)),
        ],
        finish
      )
      const face = [
        point([side, 0], s, low - 0.004),
        point([side, 0], s, top(s)),
        point([side, 0], t, top(t)),
        point([side, 0], t, low - 0.004),
      ]
      if (side === 'west') face.reverse()
      k.groundWall(face[0], face[1], face[2], face[3], 'stone:#8f887b')
    })
  )
}

/** Drifts of leaves from a wall or a kerb towards the road. */
function drift(k: Kit, from: Edge, wide: number, y: number, a: number, b: number) {
  const cuts = stops(a, b)
  terrain(k, () =>
    cuts.slice(1).forEach((t, i) => {
      const s = cuts[i],
        [p, q, r, u] = [
          at(from, s),
          at(from, t),
          at([from[0], from[1] - wide], t),
          at([from[0], from[1] - wide], s),
        ]
      const v = (d: number) => d / 9.81
      // The leaves gather along the first edge.
      k.tri([p[0], y, p[1]], [q[0], y, q[1]], [r[0], y, r[1]], 'litter:#b89d70', [
        [v(s), 1],
        [v(t), 1],
        [v(t), 0],
      ])
      k.tri([p[0], y, p[1]], [r[0], y, r[1]], [u[0], y, u[1]], 'litter:#b89d70', [
        [v(s), 1],
        [v(t), 0],
        [v(s), 0],
      ])
    })
  )
}

const south = 0.417, // Bearing that faces traffic from Lensfield Road
  east = 1.988
/** White cycle on the road for riders who come from the north. */
function cycleMark(k: Kit, s: number) {
  const [x, z] = at(['east', -0.62], s)
  terrain(k, () =>
    k.at(x, 0, z, south + Math.PI + (s > 237 ? 0.045 : 0), () => {
      const y = 0.0015
      for (const u of [-0.26, 0.26])
        for (let i = 0; i < 10; i++) {
          const p = (r: number, j: number): Vec2 => [
            u + r * Math.sin((j * Math.PI) / 5),
            0.3 + 1.5 * r * Math.cos((j * Math.PI) / 5),
          ]
          flat(k, [p(0.2, i), p(0.2, i + 1), p(0.15, i + 1), p(0.15, i)], y, white)
        }
      const bar = (a: Vec2, b: Vec2) => {
        const d = length(a, b),
          [u, v] = [((b[1] - a[1]) / d) * 0.025, ((a[0] - b[0]) / d) * 0.025]
        flat(
          k,
          [
            [a[0] + u, a[1] + v],
            [b[0] + u, b[1] + v],
            [b[0] - u, b[1] - v],
            [a[0] - u, a[1] - v],
          ],
          y,
          white
        )
      }
      bar([-0.26, 0.3], [-0.12, -0.12])
      bar([-0.12, -0.12], [0.16, -0.12])
      bar([0.02, 0.3], [0.17, -0.2])
      bar([0.02, 0.3], [-0.12, -0.12])
      bar([0.26, 0.3], [0.14, -0.3])
      bar([0.06, -0.32], [0.24, -0.32])
      bar([-0.19, -0.2], [-0.05, -0.2])
    })
  )
}

function* street(k: Kit) {
  // Carriageway, with its mouth on Lensfield Road
  const mouth: Vec2[] = [
    [8, 1.6],
    [6.9, 1.75],
    [5.6, 2.3],
    [4.4, 3.2],
    [3.4, 4.3],
    [2.7, 4.5],
    [4.05, 0],
    [5.55, -4.7],
    [6.2, -4.7],
    [7, -4.15],
    [8, -3.9],
  ]
  pave(
    k,
    mouth.map(([s, u]) => lane(s, u)),
    -0.012,
    road
  )
  band(k, ['west', 0], ['east', 0], low, road, 8, 127)
  yield
  band(k, ['west', 0], ['east', 0], low, road, 127, end)
  yield
  // Patches and trenches of later tarmac
  const rand = rng(3993096)
  for (let i = 0; i < 26; i++) {
    const s = 14 + i * 11.8 + rand(6),
      wide = 0.6 + rand(1.5),
      l = rand(offset('east', s) - offset('west', s) - wide),
      long = i % 3 ? 1 + rand(5) : 0.8
    band(
      k,
      ['west', l],
      ['west', l + wide],
      -0.0055,
      ['asphalt:#a8a49c', 'asphalt:#cbc7bf', 'asphalt:#b3afa7'][i % 3],
      s,
      Math.min(end, s + long)
    )
  }
  yield
  // Footway, asphalt with patches, and the brick margin below the college wall
  kerbed(k, 'west', ['back', -0.3], walk, 8, 127)
  yield
  kerbed(k, 'west', ['back', -0.3], walk, 127, buildOut.from)
  kerbed(
    k,
    'west',
    ['west', buildOut.back - offset('west', 220)],
    'herringbone:#a99c8f',
    buildOut.from,
    buildOut.to
  )
  kerbed(k, 'west', ['back', -0.3], walk, buildOut.to, end)
  yield
  kerbed(k, 'east', ['wall', 0.1], bricks, 8, 200)
  yield
  kerbed(k, 'east', ['wall', 0.1], bricks, 200, end)
  yield
  for (const [side, d] of [
    ['west', 0],
    ['east', -0.25],
  ] as const)
    band(k, [side, d], [side, d + 0.25], -0.005, gutter)
  yield
  for (let i = 0; i < 17; i++) {
    const s = 12 + i * 18.6 + rand(8)
    if (s > 200 && s < 243) continue
    const l = -1.5 + rand(0.5)
    band(
      k,
      ['west', l],
      ['west', l + 0.55 + rand(0.5)],
      0.0165,
      i % 2 ? 'asphalt:#9b9187' : 'asphalt:#beb4a8',
      s,
      s + 1 + rand(4)
    )
  }
  // Setts at the foot of Pharmacology
  band(k, ['back', 0], ['back', 0.46], 0.018, 'setts:#958f86', 157.5, 202.4)
  // Iron covers and gullies
  for (const s of [21, 58.6, 88, 121, 147, 176, 197, 247, 281, 310])
    band(k, ['west', -1.05], ['west', -0.5], 0.0185, 'marking:#5a5a57', s, s + 0.42)
  for (const s of [15, 46, 79, 112, 146, 181, 224, 262, 299])
    for (const [side, d] of [
      ['west', 0.02],
      ['east', -0.4],
    ] as const)
      band(k, [side, d], [side, d + 0.38], 0.0005, 'marking:#55524d', s, s + 0.44)
  yield
  // Yellow lines, then the edge of the cycle lane
  for (const d of [0.27, 0.47]) {
    band(k, ['west', d], ['west', d + 0.09], 0.001, yellow, 9, end - 1.4)
    band(k, ['east', -d - 0.09], ['east', -d], 0.001, yellow, 9, end - 1.4)
  }
  yield
  band(k, ['east', -1.32], ['east', -1.2], 0.0015, white, 40, end - 4)
  for (let s = 27.5; s < 39; s += 2.1) band(k, ['east', -1.42], ['east', -1.3], 0.0015, white, s, s + 1.1)
  // Hatching before the island
  const [is, iu] = island
  terrain(k, () => {
    for (let i = 0; i < 4; i++) {
      const s = is - 5.6 + i * 1.1,
        w = 0.12 + i * 0.1
      flat(
        k,
        [lane(s, iu - w), lane(s + 0.35, iu + w), lane(s + 0.6, iu + w), lane(s + 0.25, iu - w)],
        0.001,
        white
      )
    }
    for (const side of [-1, 1])
      flat(
        k,
        [
          lane(is - 6.3, iu),
          lane(is - 1.4, iu + side * 0.55),
          lane(is - 1.4, iu + side * 0.45),
          lane(is - 6.2, iu - side * 0.06),
        ],
        0.001,
        white
      )
  })
  for (const s of [60, 150, 260]) cycleMark(k, s)
  yield
  drift(k, ['east', -0.01], 0.62, 0.003, 47, 200)
  drift(k, ['east', -0.01], 0.62, 0.003, 222, 318)
  drift(k, ['wall', 0], 0.34, 0.0165, 44, 203)
  drift(k, ['wall', 0], 0.34, 0.0165, 222, 272)
  yield
  // Corner of Lensfield Road, and the mouth of the south gate
  const curve = mouth.slice(0, 5).map((p) => lane(...p))
  pave(
    k,
    [
      lane(8, 1.75),
      ...curve,
      // Along the back of the footway of Lensfield Road to the gap between the houses
      [437.2, 651.25],
      [437.3, 649.55],
      [444.6, 648.85],
      [444.4, 638.4],
      [443, 638.6],
      [435, 639.9],
      [427, 641],
      lane(15.3, 1.75),
    ],
    0.006,
    walk
  )
  along(k, curve, 0.7, (w) => k.box(0, -0.035, -0.075, w + 0.03, 0.1, 0.15, granite))
  // Tarmac fills the wedge up to the red houses.
  pave(
    k,
    (
      [
        [15.3, 1.7],
        [15.3, 5],
        [28.4, 5],
        [28.4, 1.7],
      ] as Vec2[]
    ).map((p) => lane(...p)),
    0.006,
    walk
  )
  pave(
    k,
    (
      [
        [27.8, 2.05],
        [32.7, 4.2],
        [32.7, 7],
        [38.5, 7],
        [38.5, 3.7],
        [34, 2.95],
        [28, 2.05],
      ] as Vec2[]
    ).map((p) => lane(...p)),
    -0.006,
    yard
  )
  terrain(k, () =>
    flat(k, [lane(33.3, 3.1), lane(33.3, 4.5), lane(38.3, 4.4), lane(38.3, 3.62)], -0.0005, 'setts:#a99c8c')
  )
  // Kitchen yard, up to its gate
  pave(
    k,
    [
      lane(203.2, 5),
      ...collegeSouth.slice(6),
      lane(209.9, 7),
      lane(214.5, 6.9),
      ...collegeNorth.slice(0, 6),
      lane(220.6, 5),
    ],
    -0.006,
    yard
  )
  terrain(k, () =>
    flat(k, [lane(210.2, 5.95), lane(210.2, 6.7), lane(214.2, 6.6), lane(214.2, 5.85)], 0, 'setts:#a08f7e')
  )
  yield
  // The build-out has a kerb on the yard side too.
  const { from, to, back } = buildOut,
    rim: Vec2[] = [
      [from, -0.3],
      [from, back + 0.7],
      [from + 0.7, back],
      [to - 0.7, back],
      [to, back + 0.7],
      [to, -0.3],
    ]
  terrain(k, () =>
    rim.slice(1).forEach((p, i) => {
      const [a, b] = [lane(...rim[i]), lane(...p)]
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () =>
        k.box(0, -0.035, 0, length(a, b) + 0.1, 0.12, 0.14, granite)
      )
    })
  )
  // Tarmac of the yard between Pharmacology and Toxicology
  pave(
    k,
    [
      [327.9, 481],
      [343.2, 515],
      [329, 521.9],
      [327.1, 522.8],
      [324.6, 517.4],
      [327.7, 516],
      [317.9, 494.2],
      [317.2, 487],
    ],
    -0.03,
    yard
  )
}

/** The brick of the college wall by distance along it, with straight joints between repairs. */
function repairs(length: number, seed: number, last: string) {
  const rand = rng(seed),
    tints = [college, 'stock:#a0967c', college, 'stock:#77726a', 'stock:#968d77'],
    breaks: number[] = [],
    list: string[] = []
  for (let d = 0, i = 0; d < length; i++) {
    list.push(tints[(i * 2 + Math.floor(rand(2))) % tints.length])
    breaks.push((d += 6 + rand(9)))
  }
  return {
    breaks: breaks.slice(0, -1),
    brick: (run: number) => (run > length - 7 ? last : list[breaks.findIndex((d) => d > run)]),
  }
}
const span = (line: Vec2[], to = line.length) =>
  line.slice(1, to).reduce((sum, p, i) => sum + length(line[i], p), 0)

function* boundary(k: Kit) {
  const clean = 'stock:#d2b886',
    coping = 'stock:#807a68'
  // The south part, with the garden door at the end of its path
  const total = span(collegeSouth),
    curve = span(collegeSouth, 6),
    door: Gap = { at: 188.5 - 39.1 + 0.42, w: 1.04, h: 2.02 }
  const old = repairs(curve, 1825, 'stock:#b3a37c')
  yield* agedWall(k, collegeSouth, {
    depth,
    coping,
    high: (d) => 2.3 + 0.42 * Math.max(0, 1 - (total - d) / 1.3) ** 2,
    brick: (d) => (d > curve - 1.5 ? clean : old.brick(d)),
    breaks: [...old.breaks, curve - 1.5],
    doors: [door],
  })
  // North of the kitchen gate. Lighter brick leads to the lengths beyond the seam.
  const green: Gap = { at: 1.13, w: 1.02, h: 2.07 },
    begin = span(collegeNorth, 7),
    all = span(collegeNorth)
  const newer = repairs(all, 1834, 'stock:#b3a37f')
  yield* agedWall(k, collegeNorth, {
    depth,
    coping,
    high: (d) =>
      2.3 + 0.42 * Math.max(0, 1 - d / 0.45) ** 2 + 0.1 * Math.min(1, Math.max(0, (d - all + 11) / 5)),
    brick: (d) => (d < begin ? clean : newer.brick(d)),
    breaks: [begin, ...newer.breaks.filter((d) => d > begin + 2)],
    doors: [green],
    soot: 0.85,
    seed: 3,
  })
  // Boarded garden door in its dark recess
  const garden = onWall(collegeSouth, door.at)
  terrain(k, () =>
    k.at(garden.x, 0, garden.z, garden.yaw, () => {
      k.box(0, 1, -0.19, 1.04, 2.04, 0.05, 'matte:#4d463c')
      for (let i = 0; i < 6; i++) k.box(-0.42 + i * 0.168, 1, -0.155, 0.152, 1.98, 0.02, 'matte:#5d5548')
      k.box(0, 2.13, 0.01, 1.5, 0.2, 0.06, 'stone:#9c937f')
      k.box(0.36, 1.02, -0.13, 0.05, 0.12, 0.05, 'metal:#1d1f20')
    })
  )
  // Green kitchen door with a cream frame and a tapered stone lintel
  const kitchen = onWall(collegeNorth, green.at)
  terrain(k, () =>
    k.at(kitchen.x, 0, kitchen.z, kitchen.yaw, () => {
      const paint = 'matte:#2f6f55'
      k.box(0, 1.02, -0.13, 1.04, 2.1, 0.06, 'matte:#24553f')
      for (const s of [-1, 1]) k.box(s * 0.475, 1.02, -0.06, 0.07, 2.08, 0.12, '#e6d9ae')
      k.box(0, 2.03, -0.06, 0.9, 0.07, 0.12, '#e6d9ae')
      for (const x of [-0.37, 0, 0.37]) k.box(x, 1, -0.085, 0.13, 1.98, 0.035, paint)
      for (const [y, h] of [
        [0.14, 0.24],
        [0.88, 0.17],
        [1.92, 0.13],
      ])
        k.box(0, y, -0.086, 0.86, h, 0.033, paint)
      // Bare wood shows through on the lower part of each panel.
      for (const x of [-0.19, 0.19])
        for (const [y, h] of [
          [0.53, 0.5],
          [1.36, 0.66],
        ])
          k.box(x, y, -0.096, 0.22, h, 0.012, 'matte:#8d9688')
      k.box(0, 2.2, 0.012, 1.42, 0.24, 0.06, 'stone:#cbbd96')
      k.box(-0.36, 1.02, -0.055, 0.05, 0.05, 0.05, 'metal:#1d1f20')
    })
  )
  yield
  // Stone quoins where each curve leaves the straight wall
  for (const [line, d] of [
    [collegeSouth, curve - 1.5],
    [collegeNorth, begin],
  ] as const) {
    const { x, z, yaw } = onWall(line, d)
    terrain(k, () =>
      k.at(x, 0, z, yaw, () => {
        for (let i = 0; i < 6; i++)
          k.box(
            0,
            0.12 + i * 0.36,
            0,
            i % 2 ? 0.3 : 0.46,
            0.35,
            0.05,
            i % 3 ? 'stone:#c4b793' : 'stone:#b0a688'
          )
      })
    )
  }
  gatePier(k, piers.yardSouth, east + Math.PI, { finish: 'stock:#a18a63', cap: 'moulded' })
  gatePier(k, piers.yardNorth, east + Math.PI, { finish: 'stock:#a18a63', cap: 'moulded' })
  for (const [[x, z], w] of [piers.yardSouth, piers.yardNorth])
    terrain(k, () => k.at(x, 0, z, east + Math.PI, () => shield(k, 0, 2.15, w / 2 + 0.05, 0.4)))
  gatePier(k, piers.south, east + Math.PI, { finish: 'stock:#a08e6b', cap: 'pyramid', quoins: true })
  for (const [i, [a, b, h]] of leaves.entries()) (i < 2 ? timberLeaf : ironLeaf)(k, a, b, h)
  yield
  // Shallow piers on the road side
  for (const s of [57, 78, 98.5, 119, 139.5, 160.5, 178, 200, 229, 251]) {
    const wall = s < 210 ? collegeSouth : collegeNorth
    const { x, z, yaw } = onWall(wall, s < 210 ? s - 38.7 : s - 222 + begin + 1.8)
    terrain(k, () =>
      k.at(x, 0, z, yaw, () =>
        k.box(0, 0.88, 0.04, 0.46, 2.42, 0.09, s % 2 ? 'stock:#938b78' : 'stock:#a79d84')
      )
    )
  }
  // Ivy over the top, more of it under the evergreens
  for (const [d, wide, drop, tint] of [
    [5, 3.4, 0.5, '#4f6c39'],
    [22, 5, 1.1, '#46652f'],
    [37, 2.4, 0.4, '#5b7a40'],
    [59, 4.2, 0.7, '#4f6c39'],
    [83, 3, 0.45, '#5b7a40'],
    [104, 5.4, 1.2, '#46652f'],
    [126, 2.6, 0.5, '#4f6c39'],
    [140, 3.6, 0.8, '#54713b'],
  ] as const)
    ivy(k, collegeSouth, d, wide, 2.3, drop, tint)
  for (const [d, wide, drop, tint] of [
    [17, 3.6, 0.6, '#4f6c39'],
    [33, 4.6, 0.9, '#46652f'],
    [46, 3, 0.5, '#54713b'],
  ] as const)
    ivy(k, collegeNorth, d, wide, 2.3, drop, tint)
  yield
  for (const [i, [s, u, size]] of shrubs.entries()) {
    shrub(k, ...lane(s, u), size, ['#42603a', '#50703f', '#3d5a37', '#5d7a45'][i % 4])
    if (i % 4 === 3) yield
  }
  yield
  // Weeds at the foot of the wall
  const rand = rng(77)
  for (let i = 0; i < 34; i++) {
    const s = i < 24 ? 46 + i * 6.3 + rand(4) : 224 + (i - 24) * 4.7 + rand(3)
    tuft(k, ...at(['wall', -0.05 - rand(0.07)], s), 0.16 + rand(0.2), i % 4 ? 'matte:#6c7d41' : 'matte:#8b8a4f')
  }
  yield
  // Garden wall on the west side, before the Gurdon Institute
  yield* agedWall(k, westWall, {
    depth,
    coping: 'stock:#8d8268',
    high: () => 1.75,
    brick: () => 'stock:#a8987a',
    soot: 0.55,
    seed: 9,
  })
  thicket(k, [lane(20, -7), lane(38, -5.7)], 1.1, 2.2, { rough: 0.25, sprays: 7, size: 0.8 })
}

const blue = 'enamel:#1f5fae',
  pale = '#f3f1ea'
/** Arrow on a plate facing +Z, pointing up before it turns. */
function arrow(k: Kit, x: number, y: number, z: number, size: number, turn: number, tint = pale) {
  const p = (u: number, v: number): P3 => [
    x + (u * Math.cos(turn) - v * Math.sin(turn)) * size,
    y + (u * Math.sin(turn) + v * Math.cos(turn)) * size,
    z,
  ]
  k.tri(p(-0.09, -0.5), p(0.09, -0.5), p(0.09, 0.1), tint)
  k.tri(p(-0.09, -0.5), p(0.09, 0.1), p(-0.09, 0.1), tint)
  k.tri(p(-0.32, 0.08), p(0.32, 0.08), p(0, 0.5), tint)
}
/** Small cycle in white, in front of a blue plate facing +Z. */
function cycle(k: Kit, x: number, y: number, z: number, size: number, ground = blue) {
  for (const s of [-1, 1]) {
    k.cyl(x + s * 0.27 * size, y, z, 0.2 * size, 0.2 * size, 0.006, pale, 12, Math.PI / 2)
    k.cyl(x + s * 0.27 * size, y, z + 0.002, 0.14 * size, 0.14 * size, 0.008, ground, 12, Math.PI / 2)
  }
  for (const [a, b, c, d] of [
    [-0.27, 0, -0.1, 0.27],
    [-0.1, 0.27, 0.18, 0.27],
    [0, 0, 0.18, 0.27],
    [0.27, 0, 0.14, 0.38],
  ])
    k.rod(x + a * size, y + b * size, z + 0.006, x + c * size, y + d * size, z + 0.006, 0.02 * size, pale, 4)
}
/** Signs on one grey post, facing local +Z. */
function signs(k: Kit, [x, z]: Vec2, yaw: number, tall: number, paint: (k: Kit) => void) {
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      k.cyl(0, tall / 2 - 0.1, 0, 0.038, 0.038, tall + 0.2, post, 8)
      paint(k)
    })
  )
}
const disc = (k: Kit, y: number, r: number, tint: string, rim = '') => {
  k.cyl(0, y, 0.045, r, r, 0.012, rim || tint, 24, Math.PI / 2)
  if (rim) k.cyl(0, y, 0.05, r * 0.8, r * 0.8, 0.012, tint, 24, Math.PI / 2)
}
const lettering = { font: 'Arial,sans-serif', weight: 600, height: 0.6, border: false } as const

function* furniture(k: Kit) {
  for (const [i, [x, z]] of lamps.entries()) lampColumn(k, x, z, i > 6 ? 2.03 : east, 6)
  yield
  const [limit, first, second, exit] = signPosts.map((at) => lane(...at))
  signs(k, limit, south, 2.6, (k) => {
    disc(k, 2.4, 0.24, pale, '#c02a26')
    k.sign(0, 2.4, 0.059, 0.32, 0.24, '20', 'transparent', '#17181a', 0, { ...lettering, height: 0.9 })
  })
  const route = (k: Kit) => {
    k.box(0, 2.62, 0.045, 0.46, 0.56, 0.014, blue)
    arrow(k, 0, 2.62, 0.054, 0.44, 0)
    k.box(0, 2.13, 0.045, 0.46, 0.34, 0.014, blue)
    cycle(k, -0.06, 2.08, 0.056, 0.42)
    arrow(k, 0.17, 2.13, 0.054, 0.2, Math.PI)
  }
  signs(k, first, south, 2.9, route)
  signs(k, second, south + 0.045, 2.9, route)
  // Seen by drivers who leave the kitchen yard
  signs(k, exit, east, 2.9, (k) => {
    disc(k, 2.6, 0.29, blue, pale)
    arrow(k, 0, 2.6, 0.06, 0.4, -Math.PI / 2)
    k.sign(0, 2.16, 0.05, 0.5, 0.2, 'One way', pale, '#17181a', 0, { ...lettering, height: 0.62 })
    k.box(0, 1.85, 0.045, 0.5, 0.34, 0.012, pale)
    cycle(k, 0, 1.84, 0.054, 0.42, pale)
  })
  yield
  for (const [x, z] of posts)
    terrain(k, () => {
      k.cyl(x, 0.45, z, 0.11, 0.12, 1.1, 'metal:#24272a', 12)
      k.cyl(x, 0.78, z, 0.125, 0.125, 0.16, 'matte:#e2b12c', 12)
      k.cyl(x, 1.02, z, 0.02, 0.11, 0.05, 'metal:#24272a', 12)
    })
  // Island with a yellow keep-left bollard
  const [x, z] = lane(...island)
  terrain(k, () =>
    k.at(x, 0, z, south, () => {
      k.box(0, 0.03, 0, 0.9, 0.18, 2.1, granite)
      for (const s of [-1, 1]) k.cyl(0, 0.03, s * 1.03, 0.45, 0.45, 0.18, granite, 14)
      k.box(0, 0.122, 0, 0.62, 0.012, 2.1, walk)
      for (const s of [-1, 1])
        k.at(0, 0, s * 0.62, s > 0 ? 0 : Math.PI, () => {
          k.box(0, 0.62, 0, 0.32, 1, 0.16, 'enamel:#e8b92f')
          k.box(0, 0.17, 0, 0.42, 0.14, 0.26, 'matte:#2b2d2e')
          k.cyl(0, 0.9, 0.083, 0.135, 0.135, 0.01, pale, 18, Math.PI / 2)
          k.cyl(0, 0.9, 0.087, 0.122, 0.122, 0.01, blue, 18, Math.PI / 2)
          arrow(k, 0, 0.9, 0.094, 0.19, Math.PI * 0.75)
        })
    })
  )
  // Mirror over the south gate, and the grit bin by the kitchen gate
  const [px, pz] = piers.south[0]
  terrain(k, () =>
    k.at(px, 0, pz, east + Math.PI, () => {
      k.rod(0, 2.5, 0.3, 0, 2.86, 0.5, 0.02, post, 6)
      k.cyl(0, 2.88, 0.52, 0.3, 0.33, 0.07, 'matte:#e9e7df', 20, Math.PI / 2 + 0.16, 0.5)
      k.cyl(0.018, 2.875, 0.56, 0.24, 0.28, 0.06, 'glass:#b9c4c8', 20, Math.PI / 2 + 0.16, 0.5)
    })
  )
  terrain(k, () =>
    k.at(grit[0], 0, grit[1], gritTurn, () => {
      k.box(0, 0.4, 0, 0.56, 0.72, 0.5, 'enamel:#c03a2b')
      k.box(0, 0.8, 0.02, 0.62, 0.1, 0.58, 'enamel:#d2483a', 0.1)
    })
  )
}

/** Shallow stone steps that follow the ground, with a clear edge to every tread. */
function flight(k: Kit, { foot, head }: (typeof flights)[number]) {
  const treads = 4,
    mix = (a: Vec2, b: Vec2, t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
  terrain(k, () => {
    for (let n = 0; n < treads; n++)
      foot.slice(1).forEach((_, i) => {
        const [a, b] = [mix(foot[i], head[i], n / treads), mix(foot[i + 1], head[i + 1], n / treads)],
          [c, d] = [mix(foot[i], head[i], (n + 1) / treads), mix(foot[i + 1], head[i + 1], (n + 1) / treads)]
        const top = 0.115,
          back = n < treads - 1 ? 0.03 : 0.012,
          p = ([x, z]: Vec2, y: number): P3 => [x, y, z]
        k.tri(p(a, top), p(c, back), p(d, back), 'pavement:#d8cbab')
        k.tri(p(a, top), p(d, back), p(b, top), 'pavement:#d8cbab')
        k.groundWall(p(a, -0.02), p(a, top), p(b, top), p(b, -0.02), 'stone:#a89a7c')
      })
  })
}

/** Stainless rail between two points on the steps, with a post at each end. */
function handrail(k: Kit, a: Vec2, b: Vec2) {
  const w = length(a, b)
  absolute(k, () => {
    const [p, q] = [a, b].map(([x, z]) => k.ground(x, z)),
      [u, v] = [(b[0] - a[0]) / w, (b[1] - a[1]) / w]
    for (const [x, z, y] of [
      [...a, p],
      [...b, q],
    ])
      k.rod(x, y - 0.05, z, x, y + 1.02, z, 0.024, steel, 7)
    k.rod(
      a[0] - u * 0.35,
      p + 0.98,
      a[1] - v * 0.35,
      b[0] + u * 0.35,
      q + 1.09,
      b[1] + v * 0.35,
      0.026,
      steel,
      7
    )
    k.rod(a[0] - u * 0.35, p + 0.98, a[1] - v * 0.35, a[0] - u * 0.4, p + 0.84, a[1] - v * 0.4, 0.024, steel, 7)
  })
}

function* forecourt(k: Kit) {
  const outline = region.roads.find((f) => f.id === 'w134022517')!.points.slice(0, -1)
  // Reach under the back of the footway at the lane.
  pave(k, [lane(157.4, -1.75), lane(142, -1.75), ...outline.slice(1)], -0.012, slabs)
  terrain(k, () =>
    flat(k, [lane(157.2, -2.35), lane(157.2, -2.8), lane(142.2, -2.8), lane(142.2, -2.35)], -0.005, bricks)
  )
  yield
  // Darker courses cross the lower and the upper court.
  terrain(k, () => {
    const course = (a: Vec2, b: Vec2) => {
      const d = length(a, b),
        [u, v] = [((a[1] - b[1]) / d) * 0.11, ((b[0] - a[0]) / d) * 0.11]
      flat(
        k,
        [
          [a[0] + u, a[1] + v],
          [b[0] + u, b[1] + v],
          [b[0] - u, b[1] - v],
          [a[0] - u, a[1] - v],
        ],
        -0.005,
        bricks
      )
    }
    course([368.6, 519.6], [357.6, 519.8])
    course([366.6, 522.6], [363.6, 514.6])
    for (const t of [0.12, 0.42, 0.72])
      course([353 - t * 17, 527.6 + t * 8], [358.6 - t * 15.6, 540.6 + t * 6.6])
  })
  // Ramp with a pale kerb on both sides
  const strip = (from: number, to: number, y: number, finish: string) => {
    const sides = [from, to].map((by) =>
      ramp.map((p, i): Vec2 => {
        const [a, b] = [ramp[Math.max(0, i - 1)], ramp[Math.min(ramp.length - 1, i + 1)]],
          d = length(a, b)
        return [p[0] + ((a[1] - b[1]) / d) * by, p[1] + ((b[0] - a[0]) / d) * by]
      })
    )
    // Begin behind the footway.
    for (const [i, by] of [from, to].entries()) sides[i][0] = beside(2.2, by)
    terrain(k, () =>
      ramp
        .slice(1)
        .forEach((_, i) => flat(k, [sides[0][i], sides[0][i + 1], sides[1][i + 1], sides[1][i]], y, finish))
    )
  }
  strip(-0.8, 0.8, 0.002, 'asphalt:#a59c90')
  strip(-0.92, -0.8, 0.008, granite)
  strip(0.8, 0.92, 0.008, granite)
  yield
  for (const f of flights) flight(k, f)
  yield
  const steps = region.roads.filter((f) => plan.closed.includes(f.id))
  for (const { points } of steps) handrail(k, points[0], points[1])
  yield
  // Long rail beside the lodge, with ivy and evergreens in the bed behind it
  absolute(k, () => {
    const n = 8,
      spots = Array.from({ length: n + 1 }, (_, i): P3 => {
        const [x, z] = [0, 1].map((j) => rail[0][j] + ((rail[1][j] - rail[0][j]) * i) / n)
        return [x, k.ground(x, z), z]
      })
    spots.forEach(([x, y, z], i) => {
      k.rod(x, y - 0.05, z, x, y + 0.95, z, 0.024, steel, 7)
      const next = spots[i + 1]
      if (next) k.rod(x, y + 0.97, z, next[0], next[1] + 0.97, next[2], 0.027, steel, 7)
    })
  })
  thicket(k, [beside(14.2, -1.36), beside(3.2, -1.36)], 0.26, 0.5, {
    core: ['#4f6c39', '#46612f'],
    tints: ['#93ad7f', '#a5ba8a', '#8aa86a'],
    sprays: 16,
    size: 0.42,
  })
  gardenWall(k, lowWall, 0.45, 'stock:#b08e72', 'stone:#cfc3a8', 0.25)
  yield
  for (const [ring, height] of planters) {
    const middle = [0, 1].map((i) => ring.reduce((sum, p) => sum + p[i], 0) / 4) as Vec2
    along(k, [...ring, ring[0]], 9, (w) => {
      k.box(0, height / 2 - 0.1, 0, w + 0.2, height + 0.2, 0.22, 'stock:#b08e72')
      k.box(0, height + 0.03, 0, w + 0.26, 0.07, 0.28, 'stone:#cfc3a8')
    })
    terrain(k, () => flat(k, ring, height - 0.06, 'aggregate:#5c4b38'))
    k.at(0, height - 0.08, 0, 0, () => {
      for (const t of [-0.34, 0.34])
        shrub(
          k,
          middle[0] + (ring[2][0] - ring[1][0]) * t,
          middle[1] + (ring[2][1] - ring[1][1]) * t,
          0.85,
          '#4c6b3c'
        )
    })
  }
  yield
  for (const [x, z] of bollards)
    terrain(k, () => {
      k.cyl(x, 0.42, z, 0.075, 0.075, 0.96, steel, 14)
      k.cyl(x, 0.915, z, 0.05, 0.075, 0.03, steel, 14)
      k.cyl(x, 0.78, z, 0.0765, 0.0765, 0.05, 'metal:#5b6163', 14)
    })
  const turn = yawOf(stands[0], stands[7])
  for (const [x, z] of stands) terrain(k, () => k.at(x, 0, z, turn, () => cycleStand(k, 0, 0, steel)))
  terrain(k, () =>
    k.at(stands[2][0], 0, stands[2][1], turn, () => k.at(0.17, 0, 0, 0.03, () => bicycle(k, '#33566b', false)))
  )
  yield
  terrain(k, () =>
    k.at(signBoard[0], 0, signBoard[1], east, () => {
      for (const s of [-1, 1]) k.box(s * 0.55, 0.75, -0.03, 0.07, 1.7, 0.05, post)
      k.box(0, 1.02, 0, 1.2, 1.1, 0.05, 'enamel:#33414f')
      k.sign(0, 1.14, 0.028, 1.12, 0.66, 'Department of\nPharmacology', '#33414f', '#f1efe8', 0, {
        font: 'Arial,sans-serif',
        weight: 500,
        height: 0.3,
        border: false,
      })
      k.sign(0, 0.62, 0.028, 1.12, 0.18, 'UNIVERSITY OF CAMBRIDGE', '#33414f', '#cfd6da', 0, {
        ...lettering,
        height: 0.5,
      })
    })
  )
  // Two flat steps to the service door of the south wing
  terrain(k, () => {
    flat(
      k,
      [
        [338.9, 514.4],
        [342, 513.1],
        [343, 515.2],
        [339.8, 516.7],
      ],
      -0.004,
      slabs
    )
    for (const [a, b] of [
      [
        [340.2, 513.9],
        [341.1, 515.9],
      ],
      [
        [341.2, 513.5],
        [342.1, 515.5],
      ],
    ] as Vec2[][])
      flat(k, [a, b, [b[0] + 0.12, b[1] - 0.05], [a[0] + 0.12, a[1] - 0.05]], 0.002, 'stone:#8f8672')
  })
}
function* lodgeFront(k: Kit) {
  const brick = 'stock:#b4ae9e'
  for (const [i, [a, b]] of lodgeBeds.entries()) {
    const wall: Vec2[] = [lodge(a, 0), lodge(a, 0.74), lodge(b, 0.74), lodge(b, 0)]
    if (i) wall.reverse()
    gardenWall(k, wall, 0.52, brick, 'stock:#8b7a5c', 0.22)
    terrain(k, () =>
      flat(k, [lodge(a, 0), lodge(a, 0.74), lodge(b, 0.74), lodge(b, 0)], 0.02, 'aggregate:#5c4b38')
    )
    if (i) hedge(k, [lodge(a + 0.2, 0.36), lodge(b - 0.2, 0.36)], 0.95, 0.5, '#86a95a')
    else
      thicket(k, [lodge(b - 0.1, 0.38), lodge(a + 0.15, 0.38)], 0.6, 0.98, {
        core: ['#4f7138', '#5b7d3f'],
        tints: ['#a9c884', '#93b574', '#b9d08c'],
        sprays: 18,
        size: 0.42,
      })
    yield
  }
  // Path to the door, and a tall thin shrub at the north corner
  terrain(k, () =>
    flat(k, [lodge(4.2, 0), lodge(4.2, 0.95), lodge(5.4, 0.95), lodge(5.4, 0)], 0.0135, 'pavers:#8d7667')
  )
  sapling(k, ...lodge(8.5, 0.4), 5.4, 2.1, ['#a7a985', '#8f9a72', '#b7b48e'])
}

/** Yard between the lodge and the Sanger Building, open to the road beside a stone pier. */
function* lodgeYard(k: Kit) {
  const stone = 'stone:#b8ae9b',
    worn = 'stone:#9d9382'
  pave(
    k,
    [
      lane(115.8, -2.15),
      [370, 557.4],
      [369.4, 557.2],
      [362, 540.4],
      [365.1, 539],
      [365.8, 540.1],
      [375.7, 535.2],
      lane(133, -2),
    ],
    -0.018,
    'pavers:#9a8f82'
  )
  along(k, yardFence, 3, (w) => {
    k.box(0, 0.13, 0, w + 0.01, 0.46, 0.36, stone)
    k.box(0, 0.37, 0, w + 0.01, 0.06, 0.42, worn)
  })
  spears(k, yardFence, 0.4, 1.8)
  yield
  const turn = yawOf(yardFence[0], yardFence[1])
  terrain(k, () => {
    k.at(yardPier[0], 0, yardPier[1], turn, () => {
      k.box(0, 0.95, 0, 0.8, 2.1, 0.8, worn)
      for (let i = 0; i < 4; i++) k.box(0, 0.22 + i * 0.51, 0, 0.86, 0.48, 0.86, stone)
      k.box(0, 2.02, 0, 0.88, 0.08, 0.88, stone)
    })
    for (const [x, z] of yardStands) k.at(x, 0, z, turn, () => cycleStand(k, 0, 0, steel))
    for (const [x, z] of yardBins)
      k.at(x, 0, z, turn, () => {
        k.box(0.02, 0.52, 0, 0.62, 0.84, 0.54, '#c8b23c')
        k.box(0, 0.98, 0, 0.74, 0.08, 0.6, '#dcc646')
        for (const s of [-1, 1]) k.cyl(-0.26, 0.1, s * 0.24, 0.1, 0.1, 0.06, '#26282a', 12, Math.PI / 2)
      })
  })
  yield
}

/** Squash courts: a blind brick box under two slate gables. */
function squash(k: Kit, site: Feature) {
  const brick = 'stock:#8a7c62',
    slate = 'slate:#7f8692',
    eaves = 5.2,
    valley = 5,
    ridge = 6.6
  // Share of the way from the north to the south side, then away from the lane
  const [sw, se, ne, nw] = site.points
  const point = (u: number, v: number, y: number): P3 => {
    const mix = (i: 0 | 1) => (nw[i] * (1 - u) + sw[i] * u) * (1 - v) + (ne[i] * (1 - u) + se[i] * u) * v
    return [mix(0), y, mix(1)]
  }
  walls(k, site, eaves, ({ w }, base, i) => {
    const gabled = i % 2 === 1,
      l = -w / 2,
      top = gabled ? valley : eaves
    sheet(
      k,
      [
        [l, base, 0],
        [-l, base, 0],
        [-l, top, 0],
        [l, top, 0],
      ],
      brick
    )
    if (gabled) {
      for (const s of [-1, 1]) {
        const mid = (s * w) / 4,
          a = mid - w / 4,
          b = mid + w / 4,
          [ya, yb] = s < 0 ? [eaves, valley] : [valley, eaves]
        sheet(
          k,
          [
            [a, valley, 0],
            [b, valley, 0],
            [b, yb, 0],
            [mid, ridge, 0],
            [a, ya, 0],
          ],
          brick
        )
        // Louvred vent, then a thin verge
        k.box(mid, 5.3, 0.02, 0.98, 0.86, 0.05, 'matte:#6d6353')
        for (let j = 0; j < 6; j++) k.box(mid, 4.98 + j * 0.13, 0.05, 0.86, 0.04, 0.06, 'matte:#24231f', 0.5)
        k.rod(a, ya + 0.02, 0.1, mid, ridge + 0.02, 0.1, 0.05, 'matte:#5b5348', 4)
        k.rod(b, yb + 0.02, 0.1, mid, ridge + 0.02, 0.1, 0.05, 'matte:#5b5348', 4)
      }
      k.box(0, 2.45, 0.09, 0.11, 5.1, 0.11, 'metal:#2c2e2f')
      k.box(0, 5.02, 0.12, 0.3, 0.26, 0.2, 'metal:#2c2e2f')
    } else k.box(0, eaves - 0.02, 0.09, w + 0.2, 0.11, 0.13, 'metal:#2c2e2f')
    // Weathered patches and an offset course
    k.box(0, 0.3, 0.02, w + 0.04, 0.7, 0.05, 'stock:#756a55')
    if (i === 1) {
      const x = -w / 2 + 4.6
      k.box(x, 1.06, 0.05, 1.2, 2.26, 0.07, 'matte:#4d463c')
      for (let j = 0; j < 6; j++) k.box(x - 0.42 + j * 0.168, 1.03, 0.09, 0.15, 2.04, 0.03, 'matte:#5f6b5d')
      k.box(x, 2.28, 0.05, 1.5, 0.2, 0.08, 'stone:#a79f8c')
    }
  })
  for (const s of [0, 1]) {
    const [a, m, b] = [s / 2, s / 2 + 0.25, s / 2 + 0.5],
      [ya, yb] = s ? [valley, eaves] : [eaves, valley],
      [front, back] = [-0.012, 1.012],
      // The outer slopes reach over the walls.
      [l, r] = s ? [a, b + 0.018] : [a - 0.018, b]
    const [yl, yr] = s ? [ya, yb - 0.1] : [ya - 0.1, yb]
    for (const slope of [
      [point(l, back, yl), point(l, front, yl), point(m, front, ridge), point(m, back, ridge)],
      [point(r, front, yr), point(r, back, yr), point(m, back, ridge), point(m, front, ridge)],
    ]) {
      sheet(k, slope, slate)
      // Boards below the slates where they reach over the walls
      sheet(k, slope.map(([x, y, z]): P3 => [x, y - 0.05, z]).reverse(), 'matte:#5b5348')
    }
    k.rod(...point(m, front, ridge + 0.02), ...point(m, back, ridge + 0.02), 0.08, 'metal:#7f8486', 6)
  }
  k.rod(...point(0.5, -0.01, valley + 0.03), ...point(0.5, 1.01, valley + 0.03), 0.1, 'metal:#8d9294', 6)
}

const place: Place = {
  *paint(k) {
    yield* street(k)
    yield* boundary(k)
    yield* furniture(k)
    yield* forecourt(k)
    yield* lodgeFront(k)
    yield* lodgeYard(k)
  },
  homes: { w13221192: squash },
}
export default place
