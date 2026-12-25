import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { yawOf } from '../streetPlan'
import { tiled } from './hillsRoadStreet'
import { column, cycle, signal } from './madingleyFurniture'
import { bend, dropped, landing, part, stationsOf, strip } from './madingleyRoad'
import type { P3 } from './placeParts'
import {
  cabinets,
  coronation,
  hills,
  lamps,
  litter,
  russell,
  signals,
  south,
  stPauls,
  union,
} from './places/plans/stPaulsChurchyard'

// Hills Road from Hyde Park Corner to Glisson Road. Stations run south and offsets
// east of the mapped axis, which lies well east of the real middle. Levels and paint
// match hillsRoadStreet.ts, which continues the road.
const road = -0.003,
  patch = 0.002,
  paint = 0.007,
  foot = 0.008,
  // Standard carriageways, and their pavements where a street ends, lie this low.
  standard = -0.009,
  low = -0.036
export const tar = 'asphalt:#a9a6a1',
  slabs = 'flags:#d9d0bf',
  granite = 'stone:#b9b5ab',
  yellow = 'marking:#d7b653'
const red = 'asphalt:#bb7d70',
  white = 'marking:#dcdacf',
  channel = 'setts:#b9b2a8',
  buff = 'tactile:#cdb184'

// Kerbs from the Environment Agency's survey, as station and offset. They run in to
// the standard street in the north. In the south they meet those of hillsRoadStreet.ts,
// where the survey shows a straight west kerb. The mapped pub stands 1.4 m too far
// forward, so the east kerb gives way there to leave room for feet.
type Edge = Vec2[]
const east: Edge = [
    [0, 4],
    [4, 2.85],
    [148, 2.85],
    [152, 1.6],
    [162, 1.6],
    [166, 2.85],
    [209.5, 2.85],
    [south, 4],
  ],
  west: Edge = [
    [0, -4],
    [5, -7.4],
    [206.5, -7.4],
    [south, -5.95],
  ],
  middle: Edge = [
    [0, 0],
    [5, -2.3],
    [206.5, -2.3],
    [south, -0.975],
  ]
const shift = (edge: Edge, d: number): Edge => edge.map(([s, v]) => [s, v + d])
function offset(edge: Edge, s: number) {
  let i = 1
  while (i < edge.length - 1 && s > edge[i][0]) i++
  const [[a, v], [b, w]] = [edge[i - 1], edge[i]]
  return v + (w - v) * Math.max(0, Math.min(1, (s - a) / (b - a)))
}
/** Stations every few metres and at every bend of an edge. */
const stops = (from: number, to: number, edges: Edge[], step = 6) => {
  const n = Math.max(1, Math.ceil((to - from) / step))
  const own = edges.flat().map(([s]) => s)
  const even = Array.from({ length: n - 1 }, (_, i) => from + ((to - from) * (i + 1)) / n)
  return [from, ...[...even, ...own].filter((s) => s > from + 0.05 && s < to - 0.05), to]
    .sort((a, b) => a - b)
    .filter((s, i, all) => !i || s > all[i - 1] + 0.01)
}
const row = (from: number, to: number, edge: Edge) =>
  stops(from, to, [edge]).map((s) => hills(s, offset(edge, s)))
/** Surface between two edges, the first further west. */
function band(
  k: Kit,
  from: number,
  to: number,
  l: Edge,
  r: Edge,
  y: number | ((s: number) => number),
  finish: string
) {
  const at = (s: number, edge: Edge): P3 => {
    const [x, z] = hills(s, offset(edge, s))
    return [x, typeof y === 'number' ? y : y(s), z]
  }
  const all = stops(from, to, [l, r])
  all.slice(1).forEach((t, i) => {
    const s = all[i]
    k.tri(at(s, r), at(s, l), at(t, l), finish)
    k.tri(at(s, r), at(t, l), at(t, r), finish)
  })
}
type Frame = (d: number, r: number) => Vec2
/** Where a side street's kerb would cross an edge of Hills Road that is straight there. */
function cross(at: Frame, r: number, s: number, v: number) {
  const [a, b, p, q] = [at(0, r), at(20, r), hills(s - 2, v), hills(s + 2, v)]
  const [u, w, m, n] = [b[0] - a[0], b[1] - a[1], q[0] - p[0], q[1] - p[1]]
  const t = ((p[0] - a[0]) * n - (p[1] - a[1]) * m) / (u * n - w * m)
  return at(20 * t, r)
}
const turn = (a: Vec2, corner: Vec2, b: Vec2, r: number) => bend([...a, 0, ...corner, r, ...b, 0])

const pauls = 6.2,
  uni = 10.6,
  coron = 9.6,
  russ = 11.6
// Rounded corners in the order of a walk south, on the west side and then the east.
const corners = {
  unionNorth: turn(hills(11, -7.4), cross(union, 2.95, 16, -7.4), union(uni, 2.95), 2.4),
  unionSouth: turn(union(uni, -2.95), cross(union, -2.95, 22, -7.4), hills(27, -7.4), 2.4),
  coronationNorth: turn(hills(103, -7.4), cross(coronation, 1.95, 110, -7.4), coronation(coron, 1.95), 1.8),
  coronationSouth: turn(coronation(coron, -1.95), cross(coronation, -1.95, 114, -7.4), hills(118, -7.4), 1.8),
  russellNorth: turn(hills(194, -7.4), cross(russell, 3, 198, -7.4), russell(russ, 3), 2.4),
  russellSouth: turn(russell(russ, -3), cross(russell, -3, 204, -7.4), hills(206.5, -7.4), 1.6),
  paulsNorth: turn(hills(84, 2.85), cross(stPauls, -4.6, 88, 2.85), stPauls(pauls, -4.6), 3),
  paulsSouth: turn(stPauls(pauls, 4.6), cross(stPauls, 4.6, 98, 2.85), hills(101, 2.85), 3),
  placeNorth: turn(hills(175.6, 2.85), hills(177.1, 2.85), hills(176.9, 4.95), 1),
  placeSouth: turn(hills(181.5, 6.2), hills(181.3, 2.85), hills(183, 2.85), 1),
}
const c = corners
// Paving lies on the right of every kerb in the west and on the left in the east.
const kerbs = {
  north: [...row(0, 9, west), ...c.unionNorth],
  parkSide: [...c.unionSouth, ...row(30, 100, west), ...c.coronationNorth],
  shops: [...c.coronationSouth, ...row(121, 191, west), ...c.russellNorth],
  bank: [...c.russellSouth, ...row(207, south, west)],
  corner: [...row(0, 81, east), ...c.paulsNorth],
  church: [...c.paulsSouth, ...row(104, 173, east), ...c.placeNorth],
  terrace: [...c.placeSouth, ...row(186, south, east)],
}
type Name = keyof typeof kerbs
const crossing = 140.5
/** Where a kerb is lowered: at the crossing, at drives and where it meets a standard street. */
const drops: Record<Name, Vec2[]> = {
  north: [hills(0, -4), union(uni, 2.95)],
  parkSide: [union(uni, -2.95), coronation(coron, 1.95)],
  shops: [coronation(coron, -1.95), hills(crossing, -7.4), russell(russ, 3)],
  bank: [russell(russ, -3)],
  corner: [hills(0, 4), stPauls(pauls, -4.6)],
  church: [stPauls(pauls, 4.6), hills(crossing, 2.85), hills(149.7, 2.3), hills(151.7, 1.7), hills(177, 4.9)],
  terrace: [hills(181.5, 6.2)],
}
const isEast = (name: Name) => name === 'corner' || name === 'church' || name === 'terrace'

function kerbstone(k: Kit, name: Name) {
  const side = isEast(name) ? -1 : 1,
    { line, lift } = dropped(kerbs[name], drops[name]),
    top = lift.map((t) => 0.004 + t * 0.014)
  const between = (l: number, r: number, y: number | number[], finish: string) =>
    strip(k, line, Math.min(l * side, r * side), Math.max(l * side, r * side), y, y, finish)
  between(0, 0.28, top, granite)
  between(-0.28, 0, patch, channel)
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      [p, q, u, v] = side > 0 ? [b, a, top[i + 1], top[i]] : [a, b, top[i], top[i + 1]]
    k.groundWall([p[0], u, p[1]], [p[0], road, p[1]], [q[0], road, q[1]], [q[0], v, q[1]], 'stone:#8f8a80')
  })
}

const dashes = (k: Kit, line: Vec2[], width: number, on: number, gap: number) => {
  const end = stationsOf(line).at(-1)!
  for (let s = 0; s + on * 0.5 < end; s += on + gap)
    strip(k, part(line, s, s + on), -width / 2, width / 2, paint, paint, white)
}
const zigzag = (k: Kit, from: number, to: number, edge: Edge) => {
  const n = Math.round((to - from) / 2)
  const line = Array.from({ length: n + 1 }, (_, i) => {
    const s = from + (i * (to - from)) / n
    return hills(s, offset(edge, s) + (i % 2 ? 0.17 : -0.17))
  })
  strip(k, line, -0.05, 0.05, paint, paint, white)
}

/** Fall from the edge of this road to below the standard surface of a side street. */
function apron(k: Kit, at: Frame, d: number, half: number) {
  const [a, b, p, q] = [at(d, -half), at(d, half), at(d + 1.5, half), at(d + 1.5, -half)]
  const v = ([x, z]: Vec2, y: number): P3 => [x, y, z]
  k.tri(v(a, road), v(b, road), v(p, low), tar)
  k.tri(v(a, road), v(p, low), v(q, low), tar)
}

/** The carriageway with its lanes and paint. */
export function* carriageway(k: Kit) {
  const start = (s: number) => road + (standard - road) * Math.max(0, 1 - s / 2.5)
  terrain(k, () => {
    band(k, 0, 2.5, shift(west, -0.05), shift(east, 0.05), start, tar)
    // Under the end of the standard road, which is cut at a slightly different angle
    band(k, -0.4, 0.1, west, east, standard - 0.006, tar)
  })
  for (let s = 2.5; s < south - 1; ) {
    const to = Math.min(south, s + 35.3)
    terrain(k, () => band(k, s, to, shift(west, -0.05), shift(east, 0.05), road, tar))
    s = to
    yield
  }
  for (const ring of [
    [...c.unionNorth, ...c.unionSouth],
    [...c.coronationNorth, ...c.coronationSouth],
    [...c.russellNorth, ...c.russellSouth],
    [...c.paulsNorth, ...c.paulsSouth],
    [...c.placeNorth, [826.2, 781.2], [829.7, 784.7], ...c.placeSouth],
  ] as Vec2[][])
    tiled(k, ring, road, tar)
  terrain(k, () => {
    apron(k, union, uni, 2.95)
    apron(k, coronation, coron, 1.95)
    apron(k, russell, russ, 3)
    apron(k, stPauls, pauls, 4.6)
    // Flush stones across the mouth of Cambridge Place
    strip(k, [hills(177, 2.85), hills(181.4, 2.85)], -0.28, 0, 0.004, 0.004, granite)
  })
  yield
  // Red cycle lanes on both sides, also across the side streets
  for (const [from, to] of [
    [6, 70],
    [70, 140],
    [140, south],
  ]) {
    terrain(k, () => {
      band(k, from, to, shift(west, 0.28), shift(west, 1.78), patch, red)
      band(k, from, to, shift(east, -1.78), shift(east, -0.28), patch, red)
    })
    yield
  }
  terrain(k, () => {
    for (const [s, v, w, d] of [
      [31, -0.6, 3, 1.4],
      [77, -3.4, 2.2, 1.5],
      [127, -0.8, 2.6, 1.3],
      [170, -3.3, 2.4, 1.5],
      [189, -0.4, 2, 1.3],
    ]) {
      const [x, z] = hills(s, v)
      k.at(x, 0, z, yawOf(hills(s, v), hills(s + 1, v)), () => {
        const ring = (w: number, d: number): [number, number][] => [
          [-w / 2, -d / 2],
          [-w / 2, d / 2],
          [w / 2, d / 2],
          [w / 2, -d / 2],
        ]
        k.convexGround(ring(w, d), patch, 'asphalt:#8a8783')
        k.convexGround(ring(0.95, 0.65), paint, 'grate:#8b8a88')
      })
    }
  })
  yield
  terrain(k, () => {
    dashes(k, row(4, 123, middle), 0.1, 4, 2)
    dashes(k, row(159, 212, middle), 0.1, 4, 2)
    // Crossing: stop lines, studs and zigzags
    const across = (s: number, a: number, b: number) => [hills(s, a), hills(s, b)]
    const [l, r] = [-7.1, 2.55]
    strip(k, across(crossing - 3.4, -2.3, r), -0.1, 0.1, paint, paint, white)
    strip(k, across(crossing + 3.4, l, -2.3), -0.1, 0.1, paint, paint, white)
    for (const d of [-1.3, 1.3]) dashes(k, across(crossing + d, l, r), 0.1, 0.1, 0.45)
    for (const [from, to] of [
      [crossing - 18, crossing - 4],
      [crossing + 4, crossing + 18],
    ])
      for (const edge of [shift(west, 0.62), middle, shift(east, -0.62)]) zigzag(k, from, to, edge)
    // Give way from St Paul's Road, Union Road and Russell Street
    for (const [from, to, v, V] of [
      [92.9, 97.4, 2.7, 3.05],
      [15.8, 18.9, -7.55, -7.2],
      [195.6, 199.4, -7.55, -7.2],
    ])
      for (const w of [v, V]) dashes(k, [hills(from, w), hills(to, w)], 0.12, 0.6, 0.3)
  })
  yield
  terrain(k, () => {
    for (const [edge, from, to, sign] of [
      [east, 6, 84, -1],
      [east, 102, 121, -1],
      [east, 159.5, 175, -1],
      [east, 184, 208, -1],
      [west, 7, 12, 1],
      [west, 26, 106, 1],
      [west, 117, 121, 1],
      [west, 159.5, 193, 1],
    ] as const)
      for (const inset of [0.36, 0.5]) {
        const line = shift(edge, sign * inset)
        strip(k, row(from, to, line), -0.03, 0.03, paint, paint, yellow)
      }
    // The symbols face the riders, who keep to the left.
    for (const [s, v, towards] of [
      [14, 1.8, 1],
      [106, 1.8, 1],
      [184, 1.8, 1],
      [60, -6.4, -1],
      [168, -6.4, -1],
    ]) {
      const [x, z] = hills(s, v)
      cycle(k, x, z, yawOf(hills(s, v), hills(s + 1, v)) - (towards * Math.PI) / 2)
    }
  })
  yield
}

/** Footways on both sides, back to the walls and shopfronts. */
export function* footways(k: Kit) {
  const back = (...flat: number[]) =>
    Array.from({ length: flat.length / 2 }, (_, i) => hills(flat[2 * i], flat[2 * i + 1]))
  // Each ring runs along its kerb and returns along the fronts, just inside the walls.
  const rings: Vec2[][] = [
    [...row(2.5, 9, west), ...c.unionNorth, union(uni, 4.45), ...back(13.8, -9.7, 5, -9.7, 2.5, -7.8)],
    [...kerbs.parkSide, coronation(coron, 3.45), ...back(106, -9.7, 24.2, -9.7), union(uni, -4.45)],
    [
      ...kerbs.shops,
      russell(russ, 4.5),
      [821.8, 804.7],
      ...back(185.5, -10.1, 176, -10.1, 165, -9.8, 146, -9.5, 126, -9.1, 113.6, -9.5),
      coronation(coron, -3.45),
    ],
    [...kerbs.bank, [829.3, 818.7], ...back(204, -9.4), russell(russ, -4.4)],
    [...row(2.5, 81, east), ...c.paulsNorth, stPauls(pauls, -6.1), ...back(86, 5.9, 5, 5.9, 2.5, 5.9)],
    [
      ...kerbs.church,
      [826.2, 781.2],
      [826.5, 780.95],
      [820.25, 771.55],
      [813.2, 761.5],
      [812.9, 755.8],
      [810.2, 750.2],
      [807.3, 745.4],
      [807.4, 743.2],
      [805.7, 740.2],
      [804.9, 740.1],
      [804.3, 739.4],
      [798.6, 729.3],
      [789.5, 713.2],
      [790.6, 712],
      stPauls(pauls, 6.2),
    ],
    [
      ...kerbs.terrace,
      [842.6, 814.9],
      [842.5, 810.2],
      [840.8, 809.8],
      [834.2, 797.2],
      [836.4, 795.5],
      [829.7, 784.7],
    ],
  ]
  for (const ring of rings) {
    tiled(k, ring, foot, slabs)
    yield
  }
  terrain(k, () => {
    const rise = (s: number) => foot + (low - foot) * (1 - s / 2.5)
    const backs: Edge[] = [-5.9, 5.9].map((v) => [
      [0, v],
      [2.5, v < 0 ? -7.8 : v],
    ])
    band(k, 0, 2.5, backs[0], west, rise, slabs)
    band(k, 0, 2.5, east, backs[1], rise, slabs)
    band(k, -0.4, 0.1, backs[0], west, low - 0.006, slabs)
    band(k, -0.4, 0.1, east, backs[1], low - 0.006, slabs)
  })
  yield
  for (const name of Object.keys(kerbs) as Name[]) {
    terrain(k, () => kerbstone(k, name))
    yield
  }
  terrain(k, () => {
    landing(k, kerbs.shops, hills(crossing, -7.4), 1.2, buff)
    landing(k, kerbs.church, hills(crossing, 2.85), -1.2, buff)
    landing(k, kerbs.corner, c.paulsNorth[4], -0.8, 'tactile:#b5aea2')
    landing(k, kerbs.church, c.paulsSouth[4], -0.8, 'tactile:#b5aea2')
  })
  yield
}

/** Metal cabinet with a pair of doors, seen from local +Z. */
function cabinet(k: Kit, h: number, paint: string) {
  k.box(0, h / 2 - 0.05, 0, 0.7, h + 0.1, 0.44, paint)
  k.box(0, h + 0.015, 0, 0.76, 0.05, 0.5, paint)
  k.box(0, h / 2 + 0.02, 0.222, 0.012, h - 0.14, 0.006, '#16181a')
  for (const s of [-1, 1]) k.box(s * 0.08, h * 0.55, 0.23, 0.03, 0.12, 0.02, 'metal:#8d9292')
  k.box(0, 0.03, 0, 0.74, 0.08, 0.48, 'stone:#8f8b82')
}

export function* furniture(k: Kit) {
  const facing = yawOf(hills(150, 0), hills(151, 0))
  terrain(k, () => {
    for (const [x, z] of lamps.east) column(k, x, z, facing)
    for (const [x, z] of lamps.west) column(k, x, z, facing + Math.PI)
    // Southbound traffic keeps to the east, so its lights face north.
    signals.forEach(([x, z], i) => signal(k, x, z, facing + (i < 2 ? -1 : 1) * (Math.PI / 2)))
  })
  yield
  terrain(k, () => {
    cabinets.forEach(([[x, z], h], i) =>
      k.at(x, 0, z, facing, () => cabinet(k, h, i ? 'enamel:#2f5b41' : 'matte:#33383b'))
    )
    const [x, z] = litter
    k.cyl(x, 0.45, z, 0.24, 0.22, 0.95, 'enamel:#23272a', 14)
    k.cyl(x, 1, z, 0.1, 0.26, 0.16, 'enamel:#23272a', 14)
    k.cyl(x, 0.74, z, 0.247, 0.247, 0.07, 'metal:#b99a4d', 14)
  })
  yield
}
