import { ShapeUtils, Vector2 } from 'three'
import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { rigid, type Kit } from '../kit'
import { yawOf } from '../streetPlan'
import { spray } from '../XuGarden'
import { pickets, post, strip } from './emmanuelCourt'
import { iron } from './emmanuelFront'
import { shrub } from './emmanuelNewCourtGround'
import { stonework } from './emmanuelStone'
import {
  axis,
  emmanuelWalls,
  gardenCorner,
  gardenDoor,
  northLine,
  queensGate,
  queensLine,
  type CollegeWall,
  type WallKind,
} from './emmanuelWalls'
import { ashlar, rough, worn } from './northCourt'
import { raisedFootway } from './footways'
import { footWidth, profiles, roadSection } from './roadSection'

// Masonry on the spans in emmanuelWalls, with the paving in front of it. The
// mapped footway is 1.48 m wide. The real pavement runs back to the walls.
// Everything here follows the ground, so call it inside terrain().
type P = [number, number, number]
const setts = 'herringbone:#d3d6c4'
const flags = 'flags:#ece2cf'
const brick = 'stock:#c4ab90'
// The same brick on plain faces, which miss the extra greying of the boxes.
const bond = 'stock:#b1a496'
const oldStone = 'rubble:#b8b4ac'
const lichen = 'stone:#938a78'
const both = [-1, 1]
const ivy = ['#8fa86c', '#a9bd7c', '#7d975f', '#b5c584']

/** The four upright faces of a wall. `from` carries its courses on from the last bay. */
function faces(k: Kit, w: number, low: number, high: number, d: number, tint: string, from = 0) {
  for (const [x, z, u, v] of [
    [-w / 2, d / 2, w / 2, d / 2],
    [w / 2, d / 2, w / 2, -d / 2],
    [w / 2, -d / 2, -w / 2, -d / 2],
    [-w / 2, -d / 2, -w / 2, d / 2],
  ]) {
    const uv = [from + x + z, from + u + v].map((s) => [low, high].map((y): [number, number] => [s, y]))
    const [a, b, c, e]: P[] = [
      [x, low, z],
      [u, low, v],
      [u, high, v],
      [x, high, z],
    ]
    k.tri(a, b, c, tint, [uv[0][0], uv[1][0], uv[1][1]])
    k.tri(a, c, e, tint, [uv[0][0], uv[1][1], uv[0][1]])
  }
}
// Split stone stands level in each bay. The piers hide the small steps.
const courses = (k: Kit, w: number, low: number, high: number, d: number, tint: string) =>
  rigid(k, k.ground(0, 0), () => faces(stonework(k), w, low, high, d, tint))
// Loose growth over a coping, falling on the street side.
function overhang(k: Kit, w: number, top: number, side: number, seed: number) {
  const random = rng(seed)
  for (let u = 0.1 - w / 2; u < w / 2; u += 0.24)
    rigid(k, k.ground(u, 0), () => {
      spray(k, random, [u, top + random(0.1), 0], 0.42, ivy, 3)
      spray(k, random, [u, top - 0.12 - random(0.45), side * 0.24], 0.34, ivy, 2)
    })
}

const parts: Partial<Record<WallKind, (k: Kit, wall: CollegeWall, seed: number) => void>> = {
  rough(k, { width: w, height: h }) {
    k.box(0, 0.09, 0, w, 0.82, 0.4, ashlar)
    k.box(0, 0.53, 0, w, 0.07, 0.36, worn)
    courses(k, w, 0.44, h - 0.12, 0.32, rough)
    k.box(0, h - 0.17, 0, w, 0.16, 0.36, ashlar)
    k.box(0, h - 0.07, 0, w, 0.09, 0.52, worn)
    k.box(0, h, 0, w, 0.07, 0.34, worn)
  },
  pier(k, { width: w, height: h }) {
    const d = Math.max(0.56, w)
    k.box(0, 0.1, 0, w + 0.1, 0.84, d + 0.1, ashlar)
    k.box(0, h / 2, 0, w, h - 0.3, d, ashlar)
    k.box(0, h - 0.17, 0, w + 0.16, 0.13, d + 0.16, worn)
    k.box(0, h - 0.06, 0, w + 0.03, 0.12, d + 0.03, worn)
  },
  brick(k, { width: w, height: h, centre: [x, z], yaw }, seed) {
    // One flush face down to the pavement. Its courses follow the slope and
    // run on from bay to bay.
    faces(k, w, -0.32, h - 0.08, 0.34, bond, x * Math.cos(yaw) - z * Math.sin(yaw))
    k.box(0, h - 0.1, 0, w, 0.075, 0.44, brick)
    k.box(0, h - 0.03, 0, w, 0.075, 0.32, lichen)
    if (seed % 7 === 4 || seed % 7 === 5) overhang(k, w, h, -1, seed)
  },
  brickPier(k, { width: w, height: h }) {
    k.box(0, h / 2 - 0.15, 0, w, h + 0.1, w, brick)
    k.box(0, h - 0.06, 0, w + 0.13, 0.12, w + 0.13, lichen)
  },
  rubble(k, { width: w, height: h }, seed) {
    courses(k, w, -0.4, h - 0.04, 0.42, oldStone)
    // Uneven blocks along the top, as in the published garden view.
    const n = Math.round(w / 0.46),
      random = rng(seed)
    for (let i = 0; i < n; i++)
      k.box(w * ((i + 0.5) / n - 0.5), h - 0.05, 0, w / n - 0.02, 0.13 + random(0.07), 0.46, lichen)
    overhang(k, w * 0.6, h, -1, seed)
  },
  leaf(k, { width: w, height: h }) {
    pickets(k, w, 0.1, h)
    for (const s of both) k.box(s * (w / 2 - 0.02), h / 2, 0, 0.05, h - 0.06, 0.045, iron)
    k.box(0, h * 0.42, 0.012, w, 0.12, 0.012, iron)
  },
  area(k, { width: w, height: h }) {
    k.box(0, 0.12, 0, w + 0.24, 0.72, 0.24, ashlar)
    k.box(0, 0.5, 0, w + 0.3, 0.08, 0.32, worn)
    pickets(k, w, 0.52, h)
    for (const s of both) k.box((s * w) / 2, (h + 0.5) / 2, 0, 0.05, h - 0.4, 0.05, iron)
  },
}
function draw(k: Kit, side: CollegeWall['side']) {
  emmanuelWalls.forEach((wall, i) => {
    if (wall.side === side)
      k.at(wall.centre[0], 0, wall.centre[1], wall.yaw, () => parts[wall.kind]?.(k, wall, i))
  })
}

/**
 * Front of the unmapped strip along one kerb, in three rows: tucked under the
 * flags, level with their back edge, then on the flat.
 */
type Row = [P, P, P]
function kerbside(id: string, sign: number, from: number, to: number) {
  const way = region.roads.find((f) => f.id === id)!
  const { stations } = profiles.get(way)!
  // Read the drops at junctions and side gates from the flags themselves.
  const back: Vec2[] = []
  for (let i = 0; i < stations.length - 1; i++) {
    const section = roadSection(way, i),
      r = sign * (section.half + footWidth(way))
    const [x, , z] = section.point(0, r, 0),
      [u, , v] = section.point(1, r, 0)
    const add = (p: P) =>
      back.push([stations[i] + (section.d * Math.hypot(p[0] - x, p[2] - z)) / Math.hypot(u - x, v - z), p[1]])
    raisedFootway(way, i, sign, section, { tri() {} }, (_a, b, c) => [b, c].forEach(add))
  }
  const height = (s: number) => {
    const i = Math.max(
      1,
      back.findIndex((p) => p[0] >= s - 1e-6)
    )
    const [a, b] = back[i - 1],
      [c, d] = back[i]
    return c - a < 1e-6 ? d : b + ((d - b) * (s - a)) / (c - a)
  }
  const marks = back
    .map(([s]) => s)
    .filter(
      (s, i, all) =>
        s > Math.min(from, to) + 0.01 && s < Math.max(from, to) - 0.01 && s - (all[i - 1] ?? -1) > 1e-3
    )
  return [from, ...(from < to ? marks : marks.reverse()), to].map((s): Row => {
    let i = 0
    while (i < stations.length - 2 && stations[i + 1] <= s) i++
    const { point, half, d } = roadSection(way, i)
    const r = half + footWidth(way),
      t = (s - stations[i]) / d,
      y = height(s)
    return [
      point(t, sign * (r - 0.4), y - 0.045),
      point(t, sign * (r - 0.02), y - 0.006),
      point(t, sign * (r + 0.55), 0.004),
    ]
  })
}
function sheet(k: Kit, ring: Vec2[], y: number | number[], tint: string) {
  for (const t of ShapeUtils.triangulateShape(
    ring.map((p) => new Vector2(...p)),
    []
  )) {
    const [a, b, c] = t.map((i): P => [ring[i][0], typeof y === 'number' ? y : y[i], ring[i][1]])
    const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])
    if (Math.abs(up) > 1e-5) k.tri(a, up > 0 ? b : c, up > 0 ? c : b, tint)
  }
}
/** Pave from the mapped flags to the wall: a short fall, then level setts. */
function pave(k: Kit, front: Row[], back: Vec2[]) {
  for (let i = 1; i < front.length; i++)
    for (const row of [0, 1]) {
      const [a, b] = front[i - 1].slice(row),
        [c, d] = front[i].slice(row)
      for (const [p, q, r] of [
        [a, c, d],
        [a, d, b],
      ]) {
        const up = (q[2] - p[2]) * (r[0] - p[0]) - (q[0] - p[0]) * (r[2] - p[2])
        if (Math.abs(up) > 1e-5) k.tri(p, up > 0 ? q : r, up > 0 ? r : q, setts)
      }
    }
  const level = back.map(([x, z]): P => [x, 0.004, z]).reverse()
  const ring = [...front.map((row) => row[2]), ...level].filter((p, i, all) => {
    const q = all[(i + 1) % all.length]
    return Math.hypot(p[0] - q[0], p[2] - q[2]) > 0.02
  })
  sheet(
    k,
    ring.map(([x, , z]) => [x, z]),
    ring.map(([, y]) => y),
    setts
  )
}

/** Wall, gate and pavement from the gatehouse to the Drummer Street gable. */
export function northCourtWall(k: Kit) {
  draw(k, 'north')
  // The flags start to rise 4.65 m from the corner. Begin the setts there at
  // the level of the lane, so that no edge stands clear of either surface.
  const start = kerbside('w3986788', 1, 4.65, 36.6)
  start[0][2][1] = -0.036
  pave(
    k,
    [...start, ...kerbside('w913667434', 1, 0, 16.7), ...kerbside('w866842581', 1, 0, 31.1)],
    [
      [465.1, -113.1],
      [454.9, -99],
      [427.69, -66.37],
      [424.08, -61.89],
      [421.09, -58.27],
      [416.68, -52.68],
    ]
  )
  // In front of the gable and round the crossing to the bus station road. Keep
  // this below the mapped lanes, so that it only fills the ground between them.
  sheet(
    k,
    [
      [465.1, -113.1],
      [466.4, -112.1],
      [470.7, -110.6],
      [474.6, -114.3],
      [470.2, -119.2],
      [465.3, -123.6],
      [458.4, -128.4],
      [456.2, -124.5],
      [459.5, -120.2],
      [465.3, -116.35],
      [464.75, -115.4],
    ],
    -0.034,
    setts
  )
  sheet(
    k,
    [
      [464.75, -115.4],
      [465.36, -116.34],
      [459.6, -120.12],
      [458.98, -119.18],
    ],
    0.012,
    'stone:#a29a8a'
  )
  // Litter bins by the gate, as photographed in April 2015.
  const [x, z] = northLine.at(10.4)
  k.at(x, 0, z, yawOf([x, z], northLine.at(11)), () => {
    for (const x of [-0.34, 0.34]) {
      k.box(x, 0.5, 0.3, 0.52, 1.04, 0.5, 'enamel:#24292b')
      k.box(x, 1.08, 0.3, 0.58, 0.14, 0.56, 'enamel:#24292b')
      k.box(x, 0.86, 0.556, 0.34, 0.17, 0.012, '#0d0f10')
    }
  })
}

/** Garden walls, the gate opposite the passage and the pavement round the corner. */
export function gardenWalls(k: Kit) {
  draw(k, 'garden')
  pave(
    k,
    [
      ...kerbside('w866842581', -1, 7.78, 0),
      ...kerbside('w913667434', -1, 16.7, 0),
      ...kerbside('w3986788', -1, 36.6, 5.38),
      [
        [477.25, -0.08, -111],
        [477.1, -0.043, -110.25],
        [477, 0.004, -109.6],
      ],
      ...kerbside('w847851244', -1, 44.57, 0),
      ...kerbside('w3986787', -1, 30.14, 16.2),
    ],
    [
      gardenCorner,
      [475.8, -102.2],
      [478.9, -103.6],
      [483, -102.7],
      [500.6, -98.4],
      [519.6, -93.4],
      [532.8, -87.3],
    ]
  )
  // The flagged way continues from the passage to the garden path.
  const middle = (queensGate[0] + queensGate[1]) / 2
  const way = axis([450.7, -46.6], queensLine.at(middle))
  const door = axis(gardenDoor.line.at((gardenDoor.from + gardenDoor.to) / 2), [494.7, -96.9])
  for (const [line, to, half] of [
    [way, way.length + 4.7, 0.72],
    [door, door.length + 0.4, 0.62],
  ] as const)
    k.convexGround(
      [line.at(-0.1, half), line.at(-0.1, -half), line.at(to, -half), line.at(to, half)],
      -0.012,
      flags
    )
  // One shelter of the pair of stops along the Drummer Street wall.
  const stop = axis([519.6, -93.4], [500.6, -98.4])
  busShelter(k, stop.at(5, 0.62), stop.at(11.6, 0.62))
  // Loose border at the foot of the old wall, on the garden side.
  for (const [i, [t, h, r]] of [
    [1.2, 1.7, 1.1],
    [2.9, 1.1, 0.8],
    [4.6, 2.1, 1.25],
    [7.1, 1.3, 0.95],
    [8.5, 0.9, 0.7],
    [10.4, 1.9, 1.15],
    [12.3, 1.1, 0.75],
    [18, 1.5, 1],
    [19.8, 1, 0.8],
    [22, 2.2, 1.3],
    [24.3, 1.3, 0.9],
    [26.4, 1.7, 1.05],
  ].entries()) {
    const [x, z] = queensLine.at(t, -0.55 - 0.45 * r)
    shrub(k, x, z, h, r, 13 * i + 5, i % 3 === 1 ? ['#b9c98d', '#cbd19a', '#a5b27d'] : undefined)
  }
}

/**
 * Steel and glass bus shelter with its back to the wall. A and B are its two
 * rear corners, from left to right as seen from the road.
 * https://www.geograph.org.uk/photo/7818082 (16 July 2023)
 */
export function busShelter(k: Kit, a: Vec2, b: Vec2) {
  strip(k, a, b, (w) => {
    const frame = 'metal:#9b9c98',
      n = Math.round(w / 1.32)
    for (let i = 0; i <= n; i++) {
      const x = w * (i / n - 0.5)
      k.box(x, 1.2, 0, 0.065, 2.5, 0.065, frame)
      if (i % 2 === 0 || i === n) {
        k.box(x, 2.45, 0.72, 0.05, 0.1, 1.55, frame)
        k.box(x, 2.56, 0.86, 0.03, 0.07, 1.75, 'metal:#6f7271')
      }
      if (i === n) continue
      const c = x + w / n / 2
      k.box(c, 1.68, 0, w / n - 0.07, 1.05, 0.014, 'plateGlass:#b7c0bd')
      k.box(c, 0.6, 0, w / n - 0.07, 0.9, 0.02, 'metal:#7c776f')
    }
    for (const y of [0.13, 1.1, 2.24]) k.box(0, y, 0, w, 0.06, 0.055, frame)
    k.box(0, 2.51, 0.74, w + 0.3, 0.045, 1.62, 'metal:#b9bfbd')
    k.box(0, 2.48, 1.55, w + 0.3, 0.11, 0.04, 'metal:#6f7271')
    // Perch rail on its own legs, and a blank timetable case.
    k.box(0, 0.68, 0.42, w - 0.5, 0.055, 0.24, 'enamel:#23282b')
    for (let i = 0; i < 3; i++) k.box((i - 1) * (w / 2 - 0.55), 0.32, 0.42, 0.05, 0.7, 0.05, 'enamel:#23282b')
    k.box(w / 2 - w / n / 2, 1.62, 0.04, 0.62, 0.92, 0.05, 'metal:#6f7271')
    k.box(w / 2 - w / n / 2, 1.62, 0.068, 0.54, 0.82, 0.008, '#e9e6dc')
  })
  // A flag on its own pole by the kerb end.
  const line = axis(a, b)
  const [x, z] = line.at(line.length + 0.9, 0.8)
  post(k, [x, z], 2.75, 0.06)
  k.at(x, 0, z, yawOf(a, b), () => k.box(0.24, 2.5, 0, 0.42, 0.46, 0.03, '#eeece4'))
}
