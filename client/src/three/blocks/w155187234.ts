import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import type { Kit } from '../kit'
import {
  along,
  brick,
  concrete,
  copperFront,
  doors,
  face,
  felt,
  lantern,
  light,
  lining,
  pierced,
  timber,
  weathered,
  type Hole,
} from '../regional/lasdunHall'
import { sheet, type P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Hall of Fitzwilliam College, Denys Lasdun, 1960 to 1963. Grade II, 2024, list entry 1489400.
// Block, lantern, roof levels and doors: Environment Agency lidar of December
// 2019 and OpenStreetMap. West front and lantern: views of 2000, 2003 and about
// 2021, which show copper on this side and not on the east as the list entry says.
// South and east fronts: views of 2003 and 6 August 2023 and the architects'
// drone view. Estimated: the plan of the glazing under the kite roof, the inner
// ground floor windows, the north windows and all storey heights within 0.2 m.
// https://www.cullinanstudio.com/projectfitzwilliam-college
// https://www.cambridge2000.com/cambridge2000/html/0009/P9062431.html
// https://www.geograph.org.uk/photo/7565863
const long = 34.5,
  deep = 32.09,
  roof = 7.3
const coping = 'plaster:#a8a195',
  glazing = 'glass:#414b4e',
  curtain = 'matte:#ddd6c5',
  copper = 'matte:#95ae9e',
  seam = 'matte:#728d83'

/** A run of framed panes that fills an opening, with curtains drawn at some of its posts. */
function ribbon(k: Kit, hole: Hole, z: number, widths: number[], drawn: number[] = []) {
  const [x, y, w, h] = hole
  const scale = w / widths.reduce((sum, n) => sum + n, 0)
  let s = 0
  const posts = widths.slice(0, -1).map((n) => (s += n * scale))
  light(k, hole, z, { posts, glass: glazing, bar: 0.1 })
  for (const i of drawn) k.box(x + posts[i] + 0.27, y + h / 2, z + 0.012, 0.42, h - 0.2, 0.02, curtain)
}

function west(k: Kit) {
  // X runs from the north corner. The apron and plinth stand 10 cm out from the mapped wall.
  const out = 0.1,
    sill = 0.95,
    head = 2.12
  face(k, 0, 14, -0.4, sill, out, brick)
  sheet(
    k,
    [
      [0, sill, out],
      [14, sill, out],
      [14, sill, -0.3],
      [0, sill, -0.3],
    ],
    brick
  )
  k.box(0.35, (sill + head) / 2, -0.14, 0.7, head - sill, 0.3, brick)
  ribbon(k, [0.7, sill, 13.3, head - sill], -0.28, [1.1, 2.3, 0.5, 2.3, 2, 0.4, 2.4, 2.3], [0, 2, 5])
  const strip = (from: number, to: number, n: number) => {
    const w = (to - from) / n
    const lights = Array.from({ length: n }, (_, i): Hole => [from + i * w + 0.2, 1.62, w - 0.4, head - 1.62])
    pierced(k, [from, to], [-0.4, head], lights, brick)
    for (const hole of lights) {
      lining(k, hole, 0.14, brick)
      light(k, hole, -0.14, { posts: [hole[2] / 2], glass: glazing })
    }
  }
  strip(14, 20.9, 3)
  strip(26.1, deep, 2)
  k.box(deep / 2, head + 0.06, -0.12, deep, 0.13, 0.36, concrete)
  // Brick apron, canted out at its foot. Its ends show at both corners.
  sheet(
    k,
    [
      [0, 2.24, -0.2],
      [deep, 2.24, -0.2],
      [deep, 2.95, out],
      [0, 2.95, out],
    ],
    brick
  )
  face(k, 0, deep, 2.95, 4.1, out, brick)
  sheet(
    k,
    [
      [0, 4.1, out],
      [deep, 4.1, out],
      [deep, 4.1, -0.42],
      [0, 4.1, -0.42],
    ],
    coping
  )
  const end: P3[] = [
    [0, 2.24, -0.2],
    [0, 2.95, out],
    [0, 4.1, out],
    [0, 4.1, -0.2],
  ]
  sheet(k, end, brick)
  sheet(k, end.map(([, y, z]): P3 => [deep, y, z]).reverse(), brick)
  for (const x of [0, 14]) k.box(x, (sill - 0.4) / 2, out / 2, 0.02, sill + 0.4, out - 0.01, brick)
  k.box(0.35, 5.85, -0.2, 0.7, 3.5, 0.6, brick)
  k.box(0.35, 7.64, -0.2, 0.78, 0.09, 0.68, coping)
  copperFront(k, 0.7, deep, 4.1, roof, out)
}

/** Wall head with a coping that breaks at each slot. */
function parapet(k: Kit, from: number, to: number, slots: Hole[] = []) {
  let l = from
  for (const [x, , w] of [...slots, [to, 0, 0] as const]) {
    k.box((l + x) / 2, roof + 0.05, -0.16, x - l, 0.14, 0.36, coping)
    l = x + w
  }
}

function south(k: Kit, step: (x: number) => number) {
  const low: Hole = [2.2, 0.95, 6.4, 1.2]
  pierced(k, [0, 9.4], [-0.4, roof], [low], brick)
  lining(k, low, 0.2, brick)
  ribbon(k, low, -0.2, [1.4, 2.1, 0.5, 1.6], [0, 2])
  parapet(k, 0, 9.4)
  // Stair hall, set back between two brick returns and lower than the rest.
  const lobby: Hole = [9.4, -0.4, 7.3, roof + 0.4],
    y = step(12),
    door: Hole = [11, y, 1.9, 2.3],
    side: Hole = [13.3, 0.6, 2.7, 1.7]
  lining(k, lobby, 0.3, brick)
  pierced(k, [9.4, 16.7], [-0.4, 4.15], [door, side], brick, -0.3)
  lining(k, side, 0.12, brick, -0.3)
  lining(k, door, 0.12, brick, -0.3)
  doors(k, door, -0.42)
  light(k, side, -0.42, { posts: [0.9, 1.8], glass: glazing })
  k.box(12, y + 2.4, -0.2, 2.5, 0.12, 0.34, concrete)
  light(k, [9.4, 4.15, 7.3, 1.6], -0.28, {
    posts: [0.2, 1.9, 3.65, 5.4, 7.1],
    rails: [1.12],
    bar: 0.12,
    glass: glazing,
  })
  face(k, 9.4, 16.7, 5.75, 6.72, -0.26, 'matte:#5e4236')
  for (let i = 1; i < 12; i++) k.box(9.4 + i * 0.608, 6.23, -0.25, 0.03, 0.96, 0.03, '#4a332a')
  k.box(13.05, 6.76, -0.34, 7.3, 0.1, 0.3, coping)
  // East of it a shop-like window looks on to the terrace, below four slits.
  const terrace: Hole = [17.5, 1, 10.4, 1.65],
    slits = [19.8, 23.4, 27.1, 30.7].map((x): Hole => [x, 4.35, 0.26, roof - 4.35])
  pierced(k, [16.7, long], [-0.2, roof], [terrace, ...slits], brick)
  lining(k, terrace, 0.22, brick)
  ribbon(k, terrace, -0.22, [1.7, 1.7, 1.8, 1.7, 1.7, 1.8])
  for (const slit of slits) {
    lining(k, slit, 0.22, brick)
    light(k, slit, -0.22, { frame: '#d2c9b5', bar: 0.04 })
  }
  parapet(k, 16.7, long, slits)
}

function east(k: Kit, step: (x: number) => number) {
  // X runs from the south corner. The north part stands over a recessed ground floor.
  const from = 11.4,
    y = step(10.1),
    door: Hole = [9.15, y, 1.9, 2.25]
  pierced(k, [0, from], [-0.2, roof], [door], brick)
  lining(k, door, 0.3, brick)
  doors(k, door, -0.3)
  k.box(10.1, y + 2.33, 0.08, 2.5, 0.13, 0.36, concrete)
  k.ball(10.1, y + 3.1, 0.16, 0.13, 0.13, 0.13, '#f1ecdc')
  k.box(10.1, y + 3.1, 0.03, 0.09, 0.09, 0.08, 'metal:#77736b')
  const slots = [17.5, 14.8, 13.4, 12.2, 7.8, 4.4, 3.2, 1.7].map((d): Hole => [deep - d, 4.2, 0.42, roof - 4.2])
  pierced(k, [from, deep], [3.2, roof], slots, brick)
  for (const slot of slots) {
    lining(k, slot, 0.3, brick)
    light(k, slot, -0.3, { rails: [0.5, 2.2], bar: 0.06 })
  }
  parapet(k, 0, deep, slots)
  sheet(
    k,
    [
      [from, 2.5, -0.4],
      [deep, 2.5, -0.4],
      [deep, 3.2, 0],
      [from, 3.2, 0],
    ],
    brick
  )
  sheet(
    k,
    [
      [from, 2.5, -1],
      [deep, 2.5, -1],
      [deep, 2.5, -0.4],
      [from, 2.5, -0.4],
    ],
    concrete
  )
  // Dark ground floor under the overhang, between two brick returns.
  const n = 8,
    w = (deep - 0.35 - from) / n
  light(k, [from, 0.42, n * w, 2.08], -1, {
    posts: Array.from({ length: n - 1 }, (_, i) => (i + 1) * w),
    glass: glazing,
    bar: 0.1,
  })
  face(k, from, deep, -0.4, 0.42, -0.98, weathered)
  sheet(
    k,
    [
      [from, -0.4, 0],
      [from, -0.4, -1],
      [from, 3.2, -1],
      [from, 3.2, 0],
    ],
    brick
  )
  k.box(deep - 0.17, 1.1, -0.52, 0.34, 3, 1, brick)
}

function north(k: Kit) {
  // The kitchen roof covers the wall below 3.1 m over most of its length.
  const lights = [5.2, 8.4, 11.6, 14.8].map((x): Hole => [x, 5.7, 1.2, 0.6])
  pierced(k, [0, 3.35], [-0.4, roof], [], brick)
  pierced(k, [3.35, 27.05], [3, roof], lights, brick)
  pierced(k, [27.05, long - 0.4], [-0.4, roof], [], brick)
  for (const hole of lights) {
    lining(k, hole, 0.16, brick)
    light(k, hole, -0.16, { posts: [0.6] })
  }
  parapet(k, 0, long - 0.5)
}

// Corners of the kite in the plan of the Hall, from the west tip and past the south side to the Hall.
const tip: Vec2 = [-22.59, 2.55],
  heel: Vec2 = [-9.92, 2.52],
  root: Vec2 = [-1.58, -5.75],
  wall: [Vec2, Vec2] = [
    [0.16, -5.91],
    [0.21, -11.2],
  ],
  porch: Vec2 = [-9.14, -10.94],
  bend: Vec2 = [-13.96, -6.45]

/** The former Senior Combination Room: a low rhomboid of board-marked concrete under a folded copper roof. */
function kite(k: Kit, step: (x: number, z: number) => number) {
  const under = 2.5,
    top = 3.1
  const ring = [tip, heel, root, ...wall, porch, bend]
  const edges = ring.map((a, i): [Vec2, Vec2] => [a, ring[(i + 1) % ring.length]])
  for (const [a, b] of edges) {
    if (a === wall[0]) continue
    along(k, a, b, (w) => {
      face(k, 0, w, under, top, 0, weathered)
      for (const y of [under + 0.2, under + 0.4]) k.box(w / 2, y, 0, w, 0.012, 0.012, 'matte:#8b8272')
    })
  }
  const at = (y: number) => ring.map(([x, z]): P3 => [x, y, z])
  sheet(k, at(top), weathered)
  sheet(k, at(under).reverse(), 'matte:#b0a694')
  // Copper folds from a ridge between the Hall end and the west tip. The slab shows round it.
  const inset = ring.map(
    ([x, z], i): P3 =>
      i > 2 && i < 5 ? [x, top + 0.02, z] : [x + (-11 - x) * 0.07, top + 0.02, z + (-4.2 - z) * 0.09]
  )
  const high: P3 = [-4.5, 4.4, -8.4],
    low: P3 = [-19.6, 3.42, 0.6]
  const [t, h, r, s, n, p, b] = inset
  const folds: [P3, P3, P3, P3?][] = [
    [t, h, high],
    [t, high, low],
    [h, r, high],
    [r, s, high],
    [s, n, high],
    [n, p, high],
    [p, b, high],
    [b, low, high],
    [b, t, low],
  ]
  for (const fold of folds) sheet(k, fold as P3[], copper)
  k.rod(...high, ...low, 0.035, seam, 5)
  for (const c of [h, p, b]) k.rod(...c, ...high, 0.03, seam, 5)
  // Standing seams climb square from each long eave to the fold above it.
  for (const [a, c, d, e] of [
    [t, h, low, high],
    [h, r, high, high],
    [n, p, high, high],
    [p, b, high, high],
    [b, t, high, low],
  ]) {
    const count = Math.round(Math.hypot(c[0] - a[0], c[2] - a[2]) / 0.75)
    for (let i = 1; i < count; i++) {
      const f = i / count,
        mix = (q: P3, u: P3): P3 => [0, 1, 2].map((j) => q[j] + (u[j] - q[j]) * f) as P3
      const [foot, head] = [mix(a, c), mix(d, e)]
      if (Math.hypot(head[0] - foot[0], head[2] - foot[2]) > 0.4) k.rod(...foot, ...head, 0.022, seam, 4)
    }
  }
  const pier = (x: number, z: number, size = 0.62) => k.box(x, 1.05, z, size, 2.9, size, 'plaster:#918b7e')
  // North side, beside the lawn
  along(k, wall[1], porch, (w) => {
    const strip: Hole = [1, 1.75, w - 2.6, 0.55]
    pierced(k, [0, w - 0.5], [-0.4, under], [strip], brick, -0.5)
    lining(k, strip, 0.12, brick, -0.5)
    light(k, strip, -0.62, { posts: [1.6, 3.3, 5], glass: glazing })
  })
  // Main door, brick panel, glazed lobby and the open west tip
  along(k, porch, tip, (w) => {
    const y = step(-10.6, -9.6),
      door: Hole = [1.05, y, 2.1, under - y - 0.12]
    face(k, 0.5, 1.05, -0.4, under, -0.5, brick)
    face(k, 1.05, 3.15, door[1] + door[3], under, -1.2, timber)
    lining(k, [1.05, -0.4, 2.1, under + 0.4], 0.7, brick, -0.5)
    doors(k, door, -1.2, timber, 'glass:#4b4440', true)
    face(k, 3.15, 9.3, -0.4, under, -0.5, brick)
    pier(9.7, -0.36)
    light(k, [10.05, -0.05, 3.6, under + 0.05], -0.9, {
      posts: [1.2, 2.4],
      rails: [0.5],
      glass: glazing,
      frame: '#4a3024',
    })
    pier(13.9, -0.36)
    pier(w - 0.9, -0.42, 0.5)
    k.box((13.9 + w) / 2 - 0.4, 0.12, -0.45, w - 15, 0.9, 0.35, brick)
    k.box((13.9 + w) / 2 - 0.4, 0.6, -0.45, w - 15, 0.08, 0.42, concrete)
  })
  along(k, tip, heel, (w) => {
    pier(4.6, -0.4)
    k.box(2.9, 0.12, -0.45, 2.8, 0.9, 0.35, brick)
    k.box(2.9, 0.6, -0.45, 2.8, 0.08, 0.42, concrete)
    light(k, [4.95, -0.1, w - 5.8, under + 0.1], -0.55, {
      posts: [1.7, 3.4, 5.1],
      rails: [0.35],
      glass: glazing,
      frame: '#4a3024',
    })
    for (const x of [5.5, 6.1, 9.9, 10.5]) k.box(x, 1.35, -0.53, 0.5, 2, 0.02, curtain)
    pier(w - 0.7, -0.45)
  })
  // End wall of the room, seen through the open tip
  along(k, [-18.3, 2], [-17.2, -2.4], (w) => {
    face(k, 0, w, -0.4, under, 0, brick)
    face(k, 1.2, 3.3, -0.1, 2.2, 0.03, 'glass:#4b4440')
  })
  along(k, heel, root, (w) => {
    light(k, [0.8, -0.1, 4.4, under + 0.1], -0.5, {
      posts: [1.5, 2.95],
      rails: [0.35],
      glass: glazing,
      frame: '#4a3024',
    })
    face(k, 5.2, w, -0.4, under, -0.5, brick)
    pier(5.3, -0.42)
  })
  along(k, root, wall[0], (w) => face(k, 0, w, -0.4, under, -0.3, brick))
}

const model: BuildingDetail = {
  id: 'w155187234',
  name: 'Hall, Fitzwilliam College',
  aliases: ['Central Building, Fitzwilliam College'],
  view: [-821, -1298.5, -799, -1283, 5],
  wall: brick,
  eaves: roof,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 11) return false
    const level = foundationLevel(site),
      ground = (x: number, z: number) => (k.scope === 'building' ? 0 : k.ground(x, z) - level),
      [x, z] = site.points[3]
    // X follows the south front from its west corner and Z faces the garden.
    k.at(x, 0, z, -0.505, () => {
      south(k, (s) => ground(s, 0.3))
      along(k, [long, 0], [long - 0.45, -deep], () => east(k, (s) => ground(s, 0.3)))
      along(k, [long - 0.45, -deep], [0, -deep], () => north(k))
      along(k, [0, -deep], [0, 0], () => west(k))
      const level = (l: number, r: number, back: number, front: number, y: number) =>
        sheet(
          k,
          [
            [l, y, back],
            [l, y, front],
            [r, y, front],
            [r, y, back],
          ],
          felt
        )
      level(0.3, 9.4, -deep, 0, roof)
      level(9.4, 16.7, -deep, -12, roof)
      level(16.7, long, -deep, 0, roof)
      level(9.4, 16.7, -12, -0.3, 6.72)
      k.box(13.05, 7, -12.03, 7.3, 0.6, 0.06, brick)
      k.box(9.37, 7, -6.2, 0.06, 0.6, 11.7, brick)
      k.box(16.73, 7, -6.2, 0.06, 0.6, 11.7, brick)
      for (const v of [-4, -6.4, -8.8]) k.box(27, roof + 0.2, v, 1.3, 0.4, 0.9, 'glass:#8b9a9c')
      k.at(17.25, 0, -22, 0, () => lantern(k, roof))
      kite(k, ground)
    })
    return true
  },
}
export default model
