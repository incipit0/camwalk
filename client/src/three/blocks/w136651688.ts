import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  buttress,
  coping,
  face,
  gable,
  light,
  masonry,
  opening,
  roundel,
  slope,
  stone,
  type Light,
} from '../regional/barnabasChurch'
import { coat } from '../regional/homeFinish'
import type { P3 } from '../regional/placeParts'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// St Luke's Church by W. Basset-Smith, 1874, with the tower and spire of 1885.
// Conservation area appraisal of June 2012, page 48: gault brick with limestone
// dressings, aisles on both sides, a chancel with a polygonal apse, a tower with a
// broached spire at the west end and a modern extension in brown brick beside it.
// https://www.greatercambridgeplanning.org/media/1616/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
//
// Seen, all at https://www.geograph.org.uk/photo/ : west front 5121594 and extension
// 5118304, south side 6663713 and 6663714, south chapel 5116217, tower 5116232, north
// side 5121613 (April 2016 and September 2019), east end 3277832 (January 2013).
// Measured: ridges, eaves, slopes and the plan of the roofs in the Environment Agency
// 1 m height survey flown on 11 December 2019, which reaches 38 m near the tip.
// Estimates: the heights within the tower and the top of the spire, from the proportions
// of the photographs, the windows of the north side, and simplified tracery.
const brick = coat('gault:#877a62').tint,
  brown = 'stock:#94806f',
  tile = 'slate:#c98f76',
  slate = 'slate:#a6abb1',
  spire = 'stone:#9d9688',
  dark = '#26282b',
  gutter = 'metal:#3b3b3a',
  steel = 'metal:#7d8f9d'
const base = -0.7

// Metres along the church from the south-west corner of the tower, then south of its south wall.
const north = -15.6,
  south = -5.8,
  axis = (north + south) / 2,
  half = (south - north) / 2
const west = 0.6,
  arch = 26.4,
  east = 31.3
const nave = { eaves: 10.9, ridge: 17.2 },
  chancel = { eaves: 9.6, ridge: 15.8 },
  chapel = { eaves: 5.3, ridge: 8.6, west: 25.4 }
const tower = { w: 0.2, e: 5.8, n: -5.7, s: -0.1, top: 20.3, tip: 41.8 }

const box = (w: number, from: number, to: number): Vec2[] => [
  [0, from],
  [w, from],
  [w, to],
  [0, to],
]
const peak = (w: number, from: number, eaves: number, ridge: number): Vec2[] => [
  [0, from],
  [w, from],
  [w, eaves],
  [w / 2, ridge],
  [0, eaves],
]
const rake = (w: number, eaves: number, ridge: number): Vec2[] => [
  [0, eaves],
  [w / 2, ridge],
  [w, eaves],
]
function wall(
  k: Kit,
  a: Vec2,
  b: Vec2,
  outline: Vec2[],
  lights: Light[] = [],
  more?: (w: number) => void,
  finish = brick
) {
  face(k, a, b, (w) => {
    masonry(k, outline, lights.map(opening), finish)
    for (const o of lights) light(k, o)
    more?.(w)
  })
}
const band = (k: Kit, from: number, to: number, y: number, h = 0.24) =>
  k.box((from + to) / 2, y, 0.008, to - from, h, 0.05, stone)
const pairs = (at: number[], sill: number, spring: number, w = 0.5): Light[] =>
  at.flatMap((x) => [-0.44, 0.44].map((d) => ({ x: x + d, sill, spring, w, splay: 0.11, n: 2 })))
const cross = (k: Kit, x: number, y: number, z: number) => {
  k.box(x, y + 0.45, z, 0.13, 0.9, 0.13, coping)
  k.box(x, y + 0.58, z, 0.56, 0.13, 0.13, coping)
}

/** Two slopes with their ridge along the church. */
function roof(k: Kit, from: number, to: number, [n, s]: Vec2, eaves: number, ridge: number, finish: string) {
  const mid = (n + s) / 2,
    fall = ((ridge - eaves) / (s - mid)) * 0.25
  for (const [t, d] of [
    [n, -1],
    [s, 1],
  ]) {
    slope(
      k,
      [
        [from, eaves - fall, t + d * 0.25],
        [to, eaves - fall, t + d * 0.25],
        [to, ridge, mid],
        [from, ridge, mid],
      ],
      finish
    )
    k.box((from + to) / 2, eaves - fall - 0.02, t + d * 0.31, to - from, 0.11, 0.12, gutter)
  }
  k.rod(from, ridge + 0.03, mid, to, ridge + 0.03, mid, 0.1, finish, 5)
}
/** The same across it, for the chapels. */
function crossRoof(k: Kit, [w, e]: Vec2, n: number, s: number, eaves: number, ridge: number) {
  const mid = (w + e) / 2
  for (const [x, d] of [
    [w, -1],
    [e, 1],
  ])
    slope(
      k,
      [
        [x + d * 0.15, eaves - 0.15, s],
        [x + d * 0.15, eaves - 0.15, n],
        [mid, ridge, n],
        [mid, ridge, s],
      ],
      tile
    )
}

function naveAndChancel(k: Kit) {
  roof(k, west, arch, [north, south], nave.eaves, nave.ridge, tile)
  const bays = (n: number, w: number) => Array.from({ length: n }, (_, i) => ((i + 0.5) * w) / n)
  // Clerestory over the aisle roofs.
  wall(
    k,
    [tower.e, south],
    [arch, south],
    box(arch - tower.e, 6.9, nave.eaves),
    pairs(bays(5, 20.6), 8.1, 9.3),
    (w) => {
      band(k, 0, w, 7.95, 0.14)
      band(k, 0, w, 10.62, 0.2)
    }
  )
  wall(
    k,
    [arch, north],
    [west, north],
    box(arch - west, 6.6, nave.eaves),
    pairs(bays(6, 25.8), 8.1, 9.3),
    (w) => band(k, 0, w, 10.62, 0.2)
  )
  // Both nave gables stand above lower roofs, so only their upper parts are drawn.
  for (const [a, b, low] of [
    [[west, north], [west, south], 8],
    [[arch, south], [arch, north], 9],
  ] as [Vec2, Vec2, number][])
    wall(k, a, b, peak(2 * half, low, nave.eaves, nave.ridge), [], (w) => {
      gable(k, rake(w, nave.eaves, nave.ridge))
      k.box(w / 2, nave.ridge + 0.35, -0.14, 0.34, 0.5, 0.34, coping)
    })

  // Straight part of the chancel, then five sides of the apse under one roof.
  roof(k, arch, east, [north, south], chancel.eaves, chancel.ridge, tile)
  wall(k, [arch, south], [east, south], box(east - arch, 5, chancel.eaves))
  wall(k, [east, north], [arch, north], box(east - arch, 5, chancel.eaves))
  const ring: Vec2[] = [
    [east, south],
    [34.3, south - 1.3],
    [36.3, south - 3.6],
    [36.3, north + 3.6],
    [34.3, north + 1.3],
    [east, north],
  ]
  const out = ([s, t]: Vec2): P3 => [s + (s - east) * 0.05, chancel.eaves - 0.3, axis + (t - axis) * 1.05]
  ring.slice(1).forEach((b, i) => {
    const a = ring[i]
    wall(
      k,
      a,
      b,
      box(Math.hypot(b[0] - a[0], b[1] - a[1]), base, chancel.eaves),
      [
        {
          x: Math.hypot(b[0] - a[0], b[1] - a[1]) / 2,
          sill: 4,
          spring: 6.7,
          w: 1.35,
          splay: 0.24,
          lights: 2,
          n: 4,
        },
      ],
      (w) => {
        band(k, 0, w, 3.75, 0.18)
        k.box(w / 2, chancel.eaves - 0.42, 0.09, w + 0.08, 0.16, 0.2, stone)
        for (let j = 0; j < 6; j++)
          k.box(((j + 0.5) * w) / 6, chancel.eaves - 0.62, 0.07, 0.16, 0.24, 0.15, stone)
        k.box(w / 2, 0.2, 0.05, w + 0.08, 1.6, 0.12, brick)
      }
    )
    slope(k, [out(a), out(b), [east, chancel.ridge, axis]], tile)
  })
  k.cyl(east, chancel.ridge + 0.35, axis, 0.02, 0.14, 0.8, coping, 6)
}

function chapels(k: Kit) {
  const { eaves, ridge } = chapel,
    w = east - chapel.west
  // South chapel, side on to the road, with one large window under its cross.
  crossRoof(k, [chapel.west, east], south, 0, eaves, ridge)
  wall(
    k,
    [chapel.west, 0],
    [east, 0],
    peak(w, base, eaves, ridge),
    [{ x: w / 2, sill: 1.9, spring: 4.1, w: 1.9, splay: 0.26, lights: 3 }],
    () => {
      band(k, 0, w / 2 - 1.35, 4.35, 0.2)
      band(k, w / 2 + 1.35, w, 4.35, 0.2)
      band(k, w / 2 - 1.1, w / 2 + 1.1, 7.35, 0.16)
      for (const d of [-0.28, 0, 0.28]) k.box(w / 2 + d, 6.95, 0.012, 0.09, 0.62, 0.02, dark)
      gable(k, rake(w, eaves, ridge))
      cross(k, w / 2, ridge + 0.15, -0.12)
      k.box(w / 2, 0.2, 0.06, w, 1.6, 0.12, brick)
      buttress(k, w - 0.35, 0.6, 0.6, 2, 3.6, brick)
    }
  )
  wall(
    k,
    [east, 0],
    [east, south],
    box(-south, base, eaves),
    [{ x: 2.9, sill: 2, spring: 3.4, w: 1.2, splay: 0.2, lights: 2, n: 4 }],
    () => buttress(k, 0.35, 0.6, 0.6, 2, 3.6, brick)
  )
  wall(k, [chapel.west, south], [chapel.west, 0], box(-south, 4.4, eaves))
  // North chapel, which rises out of the long aisle roof.
  crossRoof(k, [chapel.west + 0.3, east - 0.5], -20, north, eaves + 0.3, ridge)
  const v = east - chapel.west - 0.8
  wall(k, [east - 0.5, -20], [chapel.west + 0.3, -20], peak(v, 4, eaves + 0.3, ridge), [], () => {
    roundel(k, v / 2, 6.4, 0.55, 'plain')
    gable(k, rake(v, eaves + 0.3, ridge))
  })
  wall(k, [chapel.west + 0.3, -20], [chapel.west + 0.3, north], box(20 + north, 4, eaves + 0.3))
}

function aisles(k: Kit) {
  const lean = (from: number, to: number, [edge, low]: Vec2, [at, high]: Vec2) => {
    slope(
      k,
      [
        [from, low, edge],
        [to, low, edge],
        [to, high, at],
        [from, high, at],
      ],
      slate
    )
    k.box((from + to) / 2, low - 0.03, edge, to - from, 0.11, 0.12, gutter)
  }
  // South aisle, four windows of two lights between buttresses.
  const long = chapel.west - tower.e
  lean(tower.e, chapel.west, [0.22, 4.65], [south, 7.2])
  wall(
    k,
    [tower.e, 0],
    [chapel.west, 0],
    box(long, base, 4.8),
    [2.6, 7.2, 11.8, 16.2].map((x) => ({ x, sill: 1.6, spring: 2.95, w: 1.5, splay: 0.22, lights: 2, n: 4 })),
    (w) => {
      band(k, 0, w, 1.4, 0.16)
      for (const x of [4.9, 9.5, 14.1]) buttress(k, x, 0.55, 0.55, 1.9, 3.3, brick)
      k.box(w / 2, 0.1, 0.05, w, 1.4, 0.1, brick)
    }
  )
  // Timber porch in the corner of the chapel.
  const [l, r, front] = [chapel.west - 2.5, chapel.west - 0.3, 1.7],
    oak = 'matte:#6b4a33'
  for (const x of [l, r]) {
    k.box(x, 1.05, front, 0.16, 2.7, 0.16, oak)
    slope(
      k,
      [
        [x + Math.sign(x - (l + r) / 2) * 0.25, 2.15, front + 0.25],
        [x + Math.sign(x - (l + r) / 2) * 0.25, 2.15, 0],
        [(l + r) / 2, 3.65, 0],
        [(l + r) / 2, 3.65, front + 0.25],
      ],
      slate
    )
  }
  k.box((l + r) / 2, 1.2, 0.5, r - l, 2.4, 0.06, 'glass:#39434a')
  k.box((l + r) / 2, 2.35, front, r - l, 0.16, 0.12, oak)
  k.box((l + r) / 2, 1.2, 0.55, 0.1, 2.4, 0.08, oak)

  // The north aisle is much wider and lower, under one long slope of slates.
  const edge = -23.4,
    end = east - 0.5
  lean(0.4, end, [edge - 0.2, 3], [north, 6.75])
  wall(
    k,
    [end, edge],
    [0.4, edge],
    box(end - 0.4, base, 3.1),
    pairs([3, 7.5, 12, 21, 25.5], 1.05, 1.95),
    () => {
      for (const x of [16.4, 28.6]) {
        k.box(x, 1.05, 0.03, 1.5, 2.3, 0.08, 'matte:#4c3b2f')
        k.box(x, 2.28, 0.05, 1.8, 0.2, 0.12, stone)
      }
    }
  )
  wall(
    k,
    [end, north],
    [end, edge],
    [
      [0, base],
      [north - edge, base],
      [north - edge, 3.1],
      [4.4, 4.7],
      [4.4, chapel.eaves + 0.3],
      [0, chapel.eaves + 0.3],
    ]
  )
  wall(
    k,
    [0.4, edge],
    [0.4, -15.3],
    [
      [0, base],
      [8.1, base],
      [8.1, 6.85],
      [0, 3.1],
    ],
    [{ x: 4.6, sill: 1.5, spring: 2.8, w: 1.3, splay: 0.2, lights: 2, n: 4 }]
  )
}

/** Meeting rooms of brown brick in front of the nave, with a glazed bay of triangular plan. */
function extension(k: Kit) {
  const [w, n, s] = [-3.5, -15.3, -5.9],
    eaves = 8.6,
    ridge = 13.7,
    wide = s - n
  roof(k, w + 0.1, west, [n, s], eaves, ridge, tile)
  wall(k, [west, n], [w, n], box(west - w, base, eaves), [], undefined, brown)
  wall(k, [w, s], [west, s], box(west - w, base, eaves), [], undefined, brown)
  wall(
    k,
    [w, n],
    [w, s],
    peak(wide, base, eaves, ridge),
    [],
    () => {
      k.box(wide / 2, 8.2, 0.05, wide + 0.1, 0.8, 0.14, stone)
      k.box(wide / 2, 7.55, 0.03, wide, 0.12, 0.08, brown)
      roundel(k, wide / 2, 10.9, 0.78, 'plain')
      for (let i = 0; i < 5; i++) {
        const a = Math.PI / 2 + (i * 2 * Math.PI) / 5
        k.cyl(
          wide / 2 + 0.4 * Math.cos(a),
          10.9 + 0.4 * Math.sin(a),
          0.03,
          0.27,
          0.27,
          0.03,
          'glass:#4b5a66',
          8,
          Math.PI / 2
        )
      }
      gable(k, rake(wide, eaves, ridge), { finish: stone, kneelers: false, thick: 0.24 })
      // Brick piers at the corners frame the sunk middle of the wall.
      for (const x of [0.55, wide - 0.55]) k.box(x, 3.4, 0.06, 1.1, 8.2, 0.12, brown)
      const mid = 4.1,
        [low, top, deep, open] = [0.55, 7.5, 0.95, 1.3]
      for (const d of [-1, 1]) {
        const p: P3[] = [
          [mid + d * open, low, 0],
          [mid, low, deep],
          [mid, top - 0.55, deep],
          [mid + d * open, top, 0],
        ]
        const [a, b, c, e] = d < 0 ? p : [p[1], p[0], p[3], p[2]]
        k.tri(a, b, c, 'glass:#5d717f')
        k.tri(a, c, e, 'glass:#5d717f')
        for (let i = 0; i <= 5; i++) {
          const y = low + (i / 5) * (top - 0.55 - low)
          k.rod(mid + d * open, i === 5 ? top : y, 0, mid, y, deep, 0.045, steel, 4)
        }
        k.rod(mid + d * open, low, 0, mid + d * open, top, 0, 0.06, steel, 4)
        k.tri(
          [mid, low, deep],
          [mid + d * open * (d < 0 ? 1 : 0), low, 0],
          [mid + (d < 0 ? 0 : open), low, 0],
          steel
        )
      }
      k.rod(mid, low, deep, mid, top - 0.55, deep, 0.06, steel, 4)
    },
    brown
  )
}

function towerWalls(k: Kit) {
  const { w, e, n, s, top } = tower,
    wide = e - w,
    mid = wide / 2
  const louvres: Light[] = [-1, 1].map((d) => ({
    x: mid + d * 0.92,
    sill: 15.5,
    spring: 17.7,
    w: 1.15,
    splay: 0.2,
    n: 3,
    door: '#2c2a28',
  }))
  const slim = (y: number): Light[] => pairs([mid], y, y + 1.25, 0.5)
  const sides: [Vec2, Vec2, number, Light[], number[]][] = [
    [[w, n], [w, s], base, slim(8.6), [0.42, wide - 0.42]],
    [[w, s], [e, s], base, [...slim(4), ...slim(9.2)], [0.42, wide - 0.42]],
    [[e, s], [e, n], base, [], [0.42]],
    [[e, n], [w, n], 8, [], []],
  ]
  for (const [a, b, foot, lights, piers] of sides)
    wall(k, a, b, box(wide, foot, top), [...lights, ...louvres], () => {
      // Two lights and louvres in each bell opening.
      for (const o of louvres) {
        k.box(o.x, (o.sill + o.spring) / 2 + 0.25, -0.12, 0.1, o.spring - o.sill + 0.5, 0.14, stone)
        for (let i = 0; i < 6; i++) k.box(o.x, o.sill + 0.22 + i * 0.42, -0.14, 1.12, 0.05, 0.2, '#6b655b', 0.6)
      }
      roundel(k, mid, 12.9, 0.36, 'plain')
      for (const x of piers) {
        buttress(k, x, 0.84, 0.95, 7.4, 13.2, brick)
        k.box(x, 16.2, 0.14, 0.8, 5, 0.28, brick)
        k.box(x, 18.75, 0.16, 0.86, 0.16, 0.34, stone, 0.5)
      }
      for (let i = 0; i < 11; i++) k.box(((i + 0.5) * wide) / 11, top - 0.55, 0.1, 0.17, 0.3, 0.2, stone)
    })
  const [cx, cz] = [(w + e) / 2, (n + s) / 2]
  for (const [y, h, grow] of [
    [14.75, 0.24, 0.16],
    [top - 0.18, 0.36, 0.5],
  ])
    k.box(cx, y, cz, wide + grow, h, wide + grow, stone)
  for (const [a, b] of [
    [
      [w, n],
      [w, s],
    ],
    [
      [w, s],
      [e, s],
    ],
  ] as [Vec2, Vec2][])
    face(k, a, b, () => {
      band(k, 0, wide, 7.7, 0.2)
      k.box(mid, 0.3, 0.06, wide, 1.8, 0.14, brick)
      band(k, 0, wide, 1.28, 0.14)
    })
  // West door in a gabled porch of stone, up two steps.
  const [l, r] = [n + 0.85, s - 0.85],
    out = w - 0.85,
    gate = r - l
  wall(
    k,
    [out, l],
    [out, r],
    peak(gate, base, 3.9, 6.9),
    [{ x: gate / 2, sill: 0.02, spring: 2.35, w: 1.9, splay: 0.5, door: 'matte:#2d4170', n: 7 }],
    () => {
      gable(k, rake(gate, 3.9, 6.9), { depth: 0.95 })
      k.box(gate / 2, 1.9, -0.41, 0.05, 3.8, 0.04, '#1f2c4c')
      k.box(gate / 2, -0.12, 0.3, 2.9, 0.24, 0.7, stone)
    },
    stone
  )
  for (const t of [l, r])
    wall(k, t === l ? [w, l] : [out, r], t === l ? [out, l] : [w, r], box(0.85, base, 3.9))
}

function steeple(k: Kit) {
  const { w, e, n, s, top, tip } = tower
  k.at((w + e) / 2, 0, (n + s) / 2, 0, () => {
    const a = 3.02,
      rise = tip - top,
      c = a * Math.tan(Math.PI / 8)
    /** Distance of a face from the axis at a height. */
    const at = (y: number) => a * (1 - (y - top) / rise)
    const broach = 5.4
    for (let i = 0; i < 4; i++)
      k.at(0, 0, 0, (i * Math.PI) / 2, () => {
        slope(
          k,
          [
            [-c, top, a],
            [c, top, a],
            [0, tip, 0],
          ],
          spire
        )
        slope(
          k,
          [
            [c, top, a],
            [a, top, c],
            [0, tip, 0],
          ],
          spire
        )
        // A half pyramid carries each corner of the tower to the slanting side above it.
        const p = at(top + broach) / Math.SQRT2
        slope(
          k,
          [
            [c, top, a],
            [a, top, a],
            [p, top + broach, p],
          ],
          spire
        )
        slope(
          k,
          [
            [a, top, a],
            [a, top, c],
            [p, top + broach, p],
          ],
          spire
        )
        lucarne(k, at(24.7) + 0.12, at(27.9), 24.7, 1.5, 1.9, 1.3)
        k.at(0, 0, 0, Math.PI / 4, () => lucarne(k, at(34.2) + 0.1, at(35.7), 34.2, 0.55, 0.8, 0.6))
      })
    k.cyl(0, tip + 0.05, 0, 0.12, 0.2, 0.5, spire, 8)
    k.ball(0, tip + 0.42, 0, 0.22, 0.2, 0.22, spire)
    k.rod(0, tip + 0.5, 0, 0, tip + 2, 0, 0.035, dark, 5)
    k.box(0, tip + 1.5, 0, 0.62, 0.06, 0.05, dark)
  })
}
/** Gabled window on a face of the spire, `z` metres from its axis. */
function lucarne(k: Kit, z: number, back: number, y: number, w: number, h: number, rise: number) {
  const mid = w / 2,
    top = y + h
  k.at(-mid, 0, z, 0, () => masonry(k, peak(w, y, top, top + rise), [], spire))
  for (const d of [-1, 1]) {
    const x = d * mid
    k.at(x, 0, z, (d * Math.PI) / 2, () =>
      masonry(
        k,
        d > 0
          ? [[0, y], [z - back, top], [0, top]] // prettier-ignore
          : [[back - z, top], [0, y], [0, top]], // prettier-ignore
        [],
        spire
      )
    )
    slope(
      k,
      [
        [x * 1.15, top - 0.1, z + 0.06],
        [x * 1.15, top - 0.1, back - 0.1],
        [0, top + rise, back - 0.5],
        [0, top + rise, z + 0.06],
      ],
      spire
    )
    k.box(d * w * 0.19, y + h * 0.52, z + 0.01, w * 0.24, h * 0.8, 0.03, dark)
  }
  k.box(0, y - 0.05, z, w + 0.1, 0.12, 0.2, stone)
}

const model: BuildingDetail = {
  id: 'w136651688',
  name: 'St Luke’s Church, Victoria Road',
  aliases: ['St Lukes', 'St Luke the Evangelist'],
  view: [-113.6, -1292, -92, -1308.6, 13],
  wall: brick,
  roof: tile,
  eaves: nave.eaves,
  mass(k, { points }) {
    if (points.length !== 16) return false
    const [x, z] = points[1]
    k.at(x, 0, z, yawOf(points[1], points[2]), () => {
      naveAndChancel(k)
      chapels(k)
      aisles(k)
      extension(k)
      towerWalls(k)
      steeple(k)
    })
    return true
  },
}
export default model
