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
  timberDoors,
  type Light,
} from '../regional/barnabasChurch'
import type { P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// St Barnabas Church by W. Bassett-Smith and T. Talbot Bury, chancel 1869-70,
// nave and aisles 1878-87. https://capturingcambridge.org/mill-road-area/mill-road/st-barnabas-church/
// Heights and roof shapes: Environment Agency 1 m lidar on the mapped outline.
// East gable, north side, transept, cases and foyer: photograph of 27 December 2000.
// https://www.cambridge2000.com/cambridge2000/html/0012/PC272964.html
// A sketch of 28 June 2021 shows the same roofs and aisle windows.
// Estimated: west end, south side, clerestory, porch detail and door positions.
const brick = 'stock:#aaa396',
  dark = 'stock:#938b7d',
  slate = 'slate:#adb1b6',
  clay = 'matte:#a4634a',
  gutter = 'metal:#3b3b3a'
const base = -0.4

// Metres along the church from the west, then south of a line down its middle.
const west = 2.18,
  arch = 27.3,
  east = 40.7
const north = -6.6,
  south = 3.3,
  middle = (north + south) / 2,
  half = south - middle
const nave = { eaves: 10, ridge: 17 },
  chancel = { eaves: 8.1, ridge: 13.7 }
const transept = { west: 20, eaves: 8.1, ridge: 12.6, end: -11.38 }
const aisle = { north: -10.92, south: 7.12, low: 5.4, high: 6.9, east: 31, west: 3.6 }

const roofs = (k: Kit, from: number, to: number, { eaves, ridge }: typeof nave) => {
  const fall = ((ridge - eaves) / half) * 0.25
  for (const [t, s] of [
    [north, -1],
    [south, 1],
  ]) {
    slope(
      k,
      [
        [from, eaves - fall, t + s * 0.25],
        [to, eaves - fall, t + s * 0.25],
        [to, ridge, middle],
        [from, ridge, middle],
      ],
      slate
    )
    k.box((from + to) / 2, eaves - fall - 0.02, t + s * 0.31, to - from, 0.11, 0.12, gutter)
  }
  k.rod(from, ridge + 0.03, middle, to, ridge + 0.03, middle, 0.11, clay, 6)
}
const cross = (k: Kit, x: number, y: number, z: number) => {
  k.box(x, y + 0.2, z, 0.26, 0.4, 0.26, coping)
  k.box(x, y + 0.8, z, 0.12, 0.9, 0.12, coping)
  k.box(x, y + 0.9, z, 0.52, 0.12, 0.12, coping)
}
const band = (k: Kit, from: number, to: number, y: number, h = 0.27) =>
  k.box((from + to) / 2, y, 0.008, Math.abs(to - from), h, 0.036, stone)
/** Pairs of small pointed lights along a wall. */
const pairs = (at: number[], sill: number, spring: number, w = 0.5): Light[] =>
  at.flatMap((x) => [-0.42, 0.42].map((d) => ({ x: x + d, sill, spring, w, splay: 0.1, n: 3 })))
function wall(k: Kit, a: Vec2, b: Vec2, outline: Vec2[], lights: Light[] = [], more?: (w: number) => void) {
  face(k, a, b, (w) => {
    masonry(k, outline, lights.map(opening), brick)
    for (const o of lights) light(k, o)
    more?.(w)
  })
}
const box = (w: number, from: number, to: number): Vec2[] => [
  [0, from],
  [w, from],
  [w, to],
  [0, to],
]

function chancelEast(k: Kit) {
  const window: Light = { x: half, sill: 3.9, spring: 6.75, w: 3.2, splay: 0.36, lights: 5, n: 7 }
  const { eaves, ridge } = chancel
  wall(
    k,
    [east, south],
    [east, north],
    // The foyer hides the foot of the wall except at the north corner.
    [
      [0, 3],
      [8.2, 3],
      [8.2, base],
      [2 * half, base],
      [2 * half, eaves],
      [half, ridge],
      [0, eaves],
    ],
    [window],
    () => {
      // Bands run from the window to the edge of the gable.
      const edge = (y: number) => half - Math.max(0, ((y - eaves) / (ridge - eaves)) * half) - 0.03
      for (const [y, from] of [
        [7.15, 2.25],
        [9, 1.72],
      ])
        for (const s of [-1, 1]) band(k, half + s * from, half + s * edge(y + 0.13), y)
      band(k, half - edge(10.85), half + edge(10.85), 10.72)
      roundel(k, half, 12, 0.24, 'plain')
      gable(k, [
        [0, eaves],
        [half, ridge],
        [2 * half, eaves],
      ])
      cross(k, half, ridge + 0.1, -0.12)
      // Sloped sill in front of the five lights.
      k.box(half, 3.62, 0.1, 4.3, 0.4, 0.28, stone, -0.4)
    }
  )
}

function chancelNorth(k: Kit) {
  const long = east - arch
  const windows = [2.6, 6.75, 10.9].map(
    (x): Light => ({
      x,
      sill: 4.15,
      spring: 5.5,
      w: 0.95,
      splay: 0.2,
      lights: 2,
    })
  )
  const door: Light = { x: 11, sill: 0, spring: 2.05, w: 0.95, splay: 0.12, door: 'matte:#7c2b2b' }
  wall(k, [east, north], [arch, north], box(long, base, chancel.eaves), [...windows, door], () => {
    band(k, 0.7, long, 3.85, 0.17)
    // Corbels carry the eaves.
    k.box(long / 2, chancel.eaves - 0.32, 0.09, long, 0.14, 0.2, 'stone:#c9a673')
    for (let i = 0; i < 27; i++)
      k.box(0.7 + i * 0.48, chancel.eaves - 0.5, 0.08, 0.17, 0.24, 0.17, 'stone:#c9a673')
    for (const x of [4.68, 8.83]) buttress(k, x, 0.62, 0.75, 3.75, 6.1, brick)
    k.cyl(9.6, 3.8, 0.09, 0.05, 0.05, 7.6, 'metal:#8d9292', 8)
    // Two glazed cases hang under the first windows.
    for (const x of windows.slice(0, 2).map((o) => o.x)) {
      k.box(x, 1.95, 0.2, 0.86, 1.2, 0.4, 'matte:#5a4030')
      k.box(x, 1.95, 0.405, 0.7, 1.02, 0.02, 'glass:#5c6a70')
      k.at(x, 3.05, 0.2, Math.PI / 4, () => k.cyl(0, 0, 0, 0.02, 0.72, 1, 'metal:#8b8f98', 4))
      k.at(x, 1.1, 0.14, Math.PI / 4, () => k.cyl(0, 0, 0, 0.5, 0.05, 0.5, 'matte:#4a372b', 4))
    }
  })
  // Buttresses clasp the corner under one hipped weathering.
  const l = 1.1,
    out = 0.62,
    top = 5.6
  for (const [y, h, grow] of [
    [0.3, 1.4, 0.07],
    [top / 2, top + 0.4, 0],
  ]) {
    k.box(east + out / 2 - l / 2, y, north - out / 2, out + l + 2 * grow, h, out + 2 * grow, brick)
    k.box(east + out / 2, y, north + (l - out) / 2 - 0.01, out + 2 * grow, h, out + l + 2 * grow, brick)
  }
  const y = top + 0.15,
    peak = 7.3
  const [s, S, t, T] = [east - l, east + out, north + l, north - out]
  slope(
    k,
    [
      [S, y, T],
      [S, y, t],
      [east, peak, t],
      [east, peak, north],
    ],
    stone
  )
  slope(
    k,
    [
      [s, y, T],
      [S, y, T],
      [east, peak, north],
      [s, peak, north],
    ],
    stone
  )
  face(k, [east, t], [S, t], (w) => k.tri([0, y, 0], [w, y, 0], [0, peak, 0], stone))
  face(k, [s, T], [s, north], (w) => k.tri([0, y, 0], [w, y, 0], [w, peak, 0], stone))
}

function naveWalls(k: Kit) {
  const { eaves, ridge } = nave
  // Only the part above the chancel roof shows at the east.
  wall(
    k,
    [arch, south],
    [arch, north],
    [
      [0, chancel.eaves - 0.3],
      [half, chancel.ridge - 0.1],
      [2 * half, chancel.eaves - 0.3],
      [2 * half, eaves],
      [half, ridge],
      [0, eaves],
    ],
    [],
    () =>
      gable(k, [
        [0, eaves],
        [half, ridge],
        [2 * half, eaves],
      ])
  )
  const length = arch - west
  const bays = [2.6, 7.3, 12, 16.7, 21.4]
  // The transept roof meets the last bay on the north side.
  wall(
    k,
    [transept.west, north],
    [west, north],
    box(transept.west - west, aisle.high - 0.2, eaves),
    pairs([2.2, 5.6, 9, 12.4, 15.8], 7.6, 8.65)
  )
  wall(k, [arch, north], [transept.west, north], box(arch - transept.west, transept.eaves - 0.3, eaves))
  wall(k, [west, south], [arch, south], box(length, 7, eaves), pairs(bays, 7.75, 8.75))
  // South wall of the chancel above the vestries.
  wall(
    k,
    [arch, south],
    [east, south],
    box(east - arch, 3, chancel.eaves),
    [6.2, 10.4].map((x): Light => ({ x, sill: 4.5, spring: 5.7, w: 0.95, splay: 0.2, lights: 2 }))
  )
}

function westEnd(k: Kit) {
  const axis = middle - aisle.north,
    width = south - aisle.north,
    step = north - aisle.north
  const { eaves, ridge } = nave
  wall(
    k,
    [west, aisle.north],
    [west, south],
    [
      [0, base],
      [width, base],
      [width, eaves],
      [axis, ridge],
      [step, eaves],
      [step, aisle.high],
      [0, aisle.low],
    ],
    [
      { x: axis, sill: 4.6, spring: 7.7, w: 3, splay: 0.32, lights: 4, n: 7 },
      { x: axis, sill: 0, spring: 2.1, w: 1.6, splay: 0.3, door: 'matte:#6b4a34' },
      ...pairs([2], 2.3, 3.5),
    ],
    () => {
      band(k, step + 0.4, axis - 2, 8.1)
      band(k, axis + 2, width - 0.1, 8.1)
      band(k, step + 0.4, width - 0.1, 4.1, 0.17)
      for (const x of [step + 0.35, width - 0.4]) buttress(k, x, 0.7, 0.8, 4.4, 7.6, brick)
      gable(k, [
        [step, eaves],
        [axis, ridge],
        [width, eaves],
      ])
      gable(
        k,
        [
          [0, aisle.low],
          [step, aisle.high],
        ],
        { kneelers: false }
      )
      cross(k, axis, ridge + 0.1, -0.12)
    }
  )
  wall(k, [west, south], [aisle.west, south], box(aisle.west - west, base, eaves))
  const deep = aisle.south - south
  for (const [s, turn] of [
    [aisle.west, 1],
    [aisle.east, -1],
  ]) {
    const [a, b]: Vec2[] = [
      [s, south],
      [s, aisle.south],
    ]
    const high = 7.2
    wall(
      k,
      turn > 0 ? a : b,
      turn > 0 ? b : a,
      turn > 0
        ? [
            [0, base],
            [deep, base],
            [deep, aisle.low],
            [0, high],
          ]
        : [
            [0, 3],
            [deep, 3],
            [deep, high],
            [0, aisle.low],
          ]
    )
  }
}

function transeptWalls(k: Kit) {
  const { eaves, ridge, end } = transept
  wall(
    k,
    [arch, north],
    [arch, end],
    box(north - end, base, eaves),
    [{ x: 2.05, sill: 3.7, spring: 5.2, w: 1.55, splay: 0.24, lights: 3 }],
    (w) => {
      band(k, 0, w, 3.45, 0.17)
      buttress(k, 4.1, 0.62, 0.42, 3.4, 5.4, brick)
    }
  )
  wall(k, [transept.west, end], [transept.west, aisle.north], box(aisle.north - end, base, eaves))
  wall(k, [transept.west, aisle.north], [transept.west, north], box(north - aisle.north, aisle.low, eaves))
  const wide = arch - transept.west,
    mid = wide / 2
  wall(
    k,
    [arch, end],
    [transept.west, end],
    [
      [0, base],
      [wide, base],
      [wide, eaves],
      [mid, ridge],
      [0, eaves],
    ],
    [{ x: mid, sill: 3.4, spring: 5.35, w: 1.9, splay: 0.26, lights: 3 }],
    () => {
      band(k, 0, wide, 3.1, 0.17)
      band(k, 1.05, wide - 1.05, 9, 0.24)
      // A cross-shaped light with a stone surround.
      k.box(mid, 10.7, 0.01, 0.62, 0.86, 0.05, stone)
      k.box(mid, 10.7, 0.03, 0.13, 0.62, 0.03, '#26282b')
      k.box(mid, 10.74, 0.03, 0.4, 0.13, 0.03, '#26282b')
      gable(k, [
        [0, eaves],
        [mid, ridge],
        [wide, eaves],
      ])
    }
  )
  // Both slopes run back into the nave roof along a valley.
  const s = arch - mid,
    pitch = (ridge - eaves) / mid,
    rise = (nave.ridge - nave.eaves) / half
  const valley = north + (ridge - nave.eaves) / rise,
    across = (ridge - nave.eaves) / pitch
  for (const d of [-1, 1]) {
    const x = s + d * (mid + 0.2),
      y = eaves - 0.2 * pitch
    slope(
      k,
      [
        [x, y, end + 0.05],
        [x, y, north],
        [s + d * across, nave.eaves, north],
        [s, ridge, valley],
        [s, ridge, end + 0.05],
      ],
      slate
    )
    k.box(x + d * 0.05, y - 0.02, (end + north) / 2, 0.12, 0.11, north - end, gutter)
  }
  k.rod(s, ridge + 0.03, end, s, ridge + 0.03, valley, 0.11, clay, 6)
}

function aisles(k: Kit) {
  const { low, high } = aisle
  const lean = (from: number, to: number, wallAt: number, edge: number, top: number) => {
    const out = Math.sign(edge - wallAt) * 0.2
    slope(
      k,
      [
        [from, low - 0.08, edge + out],
        [to, low - 0.08, edge + out],
        [to, top, wallAt],
        [from, top, wallAt],
      ],
      slate
    )
    k.box((from + to) / 2, low - 0.1, edge + out * 1.3, to - from, 0.11, 0.12, gutter)
  }
  lean(west, transept.west, north, aisle.north, high)
  lean(aisle.west, aisle.east, south, aisle.south, 7.2)
  wall(
    k,
    [transept.west, aisle.north],
    [west, aisle.north],
    box(transept.west - west, base, low),
    pairs([1.6, 4.4, 7.2, 10], 2.2, 3.5),
    () => {
      band(k, 0, 11.5, 2, 0.15)
      for (const x of [3, 5.8, 8.6]) buttress(k, x, 0.5, 0.45, 2.3, 3.6, brick)
    }
  )
  const long = aisle.east - aisle.west
  wall(
    k,
    [aisle.west, aisle.south],
    [aisle.east, aisle.south],
    box(long, base, low),
    pairs([2.6, 7.1, 11.6, 16.1, 20.6, 25.1], 2.2, 3.5),
    () => {
      band(k, 0, long, 2, 0.15)
      for (const x of [4.85, 9.35, 13.85, 18.35, 22.85]) buttress(k, x, 0.5, 0.45, 2.3, 3.6, brick)
    }
  )
  // Flat vestries fill the corner between the aisle and the Institute.
  wall(k, [aisle.east, aisle.south], [40.86, aisle.south], box(9.86, base, 3.35), [], (w) => {
    for (const x of [1.8, 4.4, 7]) {
      k.box(x, 1.75, 0.015, 1, 1.3, 0.05, '#ebe8df')
      k.box(x, 1.75, 0.04, 0.86, 1.16, 0.02, 'glass:#3f4954')
      k.box(x, 1.75, 0.055, 0.05, 1.16, 0.02, '#ebe8df')
      k.box(x, 1.04, 0.05, 1.2, 0.12, 0.16, stone)
    }
    k.box(w / 2, 3.39, -0.08, w, 0.1, 0.3, coping)
  })
  slope(
    k,
    [
      [aisle.east, 3.2, south],
      [40.86, 3.2, south],
      [40.86, 3.2, aisle.south],
      [aisle.east, 3.2, aisle.south],
    ],
    'matte:#6b6a66'
  )
}

function porch(k: Kit) {
  const [from, to, front, back] = [3.95, 8.45, -13.38, aisle.north],
    mid = (to - from) / 2,
    s = (from + to) / 2
  const eaves = 2.7,
    ridge = 4.9
  for (const [a, b] of [
    [
      [to, back],
      [to, front],
    ],
    [
      [from, front],
      [from, back],
    ],
  ] as Vec2[][])
    wall(k, a, b, box(back - front, base, eaves), pairs([(back - front) / 2], 1.2, 1.8, 0.4))
  wall(
    k,
    [to, front],
    [from, front],
    [
      [0, base],
      [2 * mid, base],
      [2 * mid, eaves],
      [mid, ridge],
      [0, eaves],
    ],
    [{ x: mid, sill: -0.02, spring: 1.7, w: 1.5, splay: 0.3, door: 'matte:#54392a' }],
    () =>
      gable(k, [
        [0, eaves],
        [mid, ridge],
        [2 * mid, eaves],
      ])
  )
  for (const d of [-1, 1])
    slope(
      k,
      [
        [s + d * (mid + 0.15), eaves - 0.14, front + 0.05],
        [s + d * (mid + 0.15), eaves - 0.14, back],
        [s, ridge, back],
        [s, ridge, front + 0.05],
      ],
      slate
    )
}

// The low entrance added at the corner, with a five-sided slate cone.
function foyer(k: Kit) {
  const buff = 'stock:#e6d6b2',
    navy = 'matte:#2b3347'
  const inner: Vec2 = [43.6, 0.9]
  const [a, b, c, d]: Vec2[] = [
    [47.35, 0.02],
    [46.82, -3.79],
    [44.68, -4.91],
    [43.07, -3.89],
  ]
  const link: Vec2 = [40.71, -4.99]
  const fascia = (w: number) => {
    k.box(w / 2, 3.08, 0.09, w + 0.18, 0.46, 0.22, navy)
    k.box(w / 2, 3.33, 0.11, w + 0.22, 0.05, 0.28, '#e2e1da')
  }
  face(k, a, b, (w) => {
    masonry(k, box(w, base, 3.1), [], buff)
    timberDoors(k, w / 2, 1.9, 2.75, 2)
    fascia(w)
  })
  face(k, b, c, (w) => {
    masonry(k, box(w, base, 3.1), [], buff)
    timberDoors(k, w / 2, 1.56, 2.75, 2)
    fascia(w)
    k.box(w / 2, 3.08, 0.21, 1.9, 0.4, 0.03, 'matte:#6a4630')
    k.sign(w / 2, 3.08, 0.232, 1.84, 0.34, 'ST. BARNABAS', '#6a4630', '#f3efe4', 0, {
      border: false,
      height: 0.56,
      weight: 600,
    })
  })
  face(k, c, d, (w) => {
    masonry(k, box(w, base, 3.1), [], buff)
    fascia(w)
  })
  face(k, d, link, (w) => {
    masonry(k, box(w, base, 3.1), [], buff)
    timberDoors(k, w / 2, w - 0.5, 2.75, 3)
    fascia(w)
  })
  // A brick pier rises through the fascia between the cone and the link.
  k.box(d[0], 1.6, d[1] - 0.12, 0.42, 4, 0.5, buff)
  slope(
    k,
    [link, d, inner, [40.7, 1.63]].map(([s, t]): P3 => [s, 3.3, t]),
    'matte:#6b6a66'
  )
  const ring = [a, b, c, d, inner],
    [s, t] = [45, -1.9],
    [low, high, cap] = [3.33, 5.75, 0.68]
  const at = ([u, v]: Vec2, up: number): P3 => {
    const grow = up ? 1 - up : 1.07
    return [s + (u - s) * grow, low + (high - low) * up, t + (v - t) * grow]
  }
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length]
    slope(k, [at(p, 0), at(q, 0), at(q, cap), at(p, cap)], 'slate:#b2b6ba')
    slope(k, [at(p, cap), at(q, cap), at(q, 0.998), at(p, 0.998)], 'metal:#c4ced0')
    k.rod(...at(p, 0), ...at(p, 0.99), 0.045, 'metal:#969ca0', 5)
  })
}

const model: BuildingDetail = {
  id: 'w134923858',
  name: 'St Barnabas Church',
  view: [1417, 479, 1401, 491, 6],
  wall: brick,
  roof: slate,
  eaves: nave.eaves,
  mass(k, { points }) {
    if (points.length !== 18) return false
    k.at(1364, 0, 477, -0.5682, () => {
      roofs(k, west + 0.05, arch - 0.05, nave)
      roofs(k, arch, east - 0.05, chancel)
      chancelEast(k)
      chancelNorth(k)
      naveWalls(k)
      westEnd(k)
      transeptWalls(k)
      aisles(k)
      porch(k)
      foyer(k)
      // Damp darkens the lowest courses along the two public sides.
      face(k, [arch - 0.02, transept.end], [transept.west, transept.end], (w) =>
        k.box(w / 2, 0.15, 0.02, w, 1.1, 0.06, dark)
      )
    })
    return true
  },
}
export default model
