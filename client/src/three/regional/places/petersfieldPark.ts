import { petersfieldMansions } from '../petersfieldMansions'
import type { Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { rigid, terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { bollard } from '../madingleyFurniture'
import { lamp } from '../millStreet'
import type { Place } from '../placePainters'
import {
  along,
  alongParts,
  gardenWall,
  glazed,
  houseDoor,
  pave,
  pitched,
  sheet,
  shrub,
  threshold,
  walls,
  type P3,
} from '../placeParts'
import plan, {
  benches,
  bins,
  front,
  hut,
  phone,
  play,
  side,
  signals,
  stairs,
  store,
  tables,
  verge,
} from './plans/petersfieldPark'

// Petersfield, the north side of Donkey's Common, the East Road corner and the
// grounds of Petersfield Mansions.
// Junction, telephone box, hut, fences, signs and flags: N Chadwick, 29 August 2018,
//   https://www.geograph.org.uk/photo/6003619, 12 March 2016, /4982765 and 20 April
//   2014, /3998410. John Sutton, 15 November 2020, /6676306 and 5 July 2026, /8356188.
// Lime walk, bins and railings of the play area: John Sutton, 28 May 2024, /7784244.
// Play area: Hugh Venables, 25 August 2020, /8159992.
// Low wall of the flats: John Sutton, 27 April 2020, /6456033.
// Tables: Mr Addlepated, 21 August 2026, /8414893 and /8416077.
// Tree positions, heights and crowns: Environment Agency lidar, first return.
// Estimated: furniture positions within about 2 m, the place of the play area and
// its pieces, all of the yard behind the flats and the building at its south end.
const black = 'metal:#1f2224',
  steel = 'metal:#8f9595',
  grey = 'metal:#83888a',
  green = 'metal:#24473a',
  white = '#e9e7df',
  flags = 'flags:#b9b4a8',
  tarmac = 'asphalt:#96928b',
  lawn = 'grass:#78a556',
  soil = 'aggregate:#6d5c49',
  oak = 'matte:#8b7558',
  low = 'paintedStock:#b0a081',
  blue = 'matte:#4a4846'

const way = (id: string) => region.roads.find((f) => f.id === id)!.points
/** Part of a mapped way from the point nearest to a place. */
const from = (id: string, at: Vec2, count: number) => {
  const line = way(id)
  const start = line.findIndex((p) => length(p, at) < 0.3)
  return line.slice(start, start + count)
}
/** Mill Road from the corner to the shops, the slip road, and East Road beside the park. */
const mill = from('w1530338643', [961.8, 185], 6),
  slip = way('w41805243'),
  east = from('w54621757', [999.3, 61.7], 2)

/** Point beside a line, with a mitre at each bend. Offsets to the right are positive. */
function offset(line: Vec2[], s: number, r: number): Vec2 {
  const normal = (i: number): Vec2 => {
    const [a, b] = [line[i], line[i + 1]],
      d = length(a, b)
    return [(a[1] - b[1]) / d, (b[0] - a[0]) / d]
  }
  let i = 0
  while (i < line.length - 2 && s > length(line[i], line[i + 1])) s -= length(line[i], line[++i])
  const [a, b] = [line[i], line[i + 1]],
    d = length(a, b),
    t = s / d
  const joint = (j: number): Vec2 => {
    const m = normal(Math.max(0, j - 1)),
      n = normal(Math.min(line.length - 2, j)),
      scale = 1 / Math.max(0.65, 1 + m[0] * n[0] + m[1] * n[1])
    return [(m[0] + n[0]) * scale, (m[1] + n[1]) * scale]
  }
  const [m, n] = [joint(i), joint(i + 1)]
  return [
    a[0] + (b[0] - a[0]) * t + (m[0] + (n[0] - m[0]) * t) * r,
    a[1] + (b[1] - a[1]) * t + (m[1] + (n[1] - m[1]) * t) * r,
  ]
}

type Station = [s: number, inner: number, outer: number, lift?: number]
/**
 * Surface beside a line. It is laid along it, or by the map if `loose`. `lift` meets the back
 * of a raised footway and falls to the ground within 0.4 m.
 */
function belt(k: Kit, line: Vec2[], stations: Station[], finish: string, y: number, loose = false) {
  let run = 0
  const bends = line.slice(1, -1).map((p, i) => (run += length(line[i], p)))
  const all = [...stations]
  for (const s of bends) {
    const i = stations.findIndex((q) => q[0] > s)
    if (i < 1 || s - stations[i - 1][0] < 0.05 || stations[i][0] - s < 0.05) continue
    const [p, q] = [stations[i - 1], stations[i]],
      t = (s - p[0]) / (q[0] - p[0])
    all.push([
      s,
      p[1] + (q[1] - p[1]) * t,
      p[2] + (q[2] - p[2]) * t,
      (p[3] ?? y) + ((q[3] ?? y) - (p[3] ?? y)) * t,
    ])
  }
  all.sort((a, b) => a[0] - b[0])
  const quad = (p: Station, q: Station, r: Vec2, h: Vec2, u: Vec2, v: Vec2) => {
    // Offsets r and heights h at the start, then u and v at the end
    const spots: [number, number, number][] = [
      [p[0], r[0], h[0]],
      [p[0], r[1], h[1]],
      [q[0], u[1], v[1]],
      [q[0], u[0], v[0]],
    ]
    const ring = spots.map(([s, o, up]): P3 => {
      const [x, z] = offset(line, s, o)
      return [x, up, z]
    })
    const uv = spots.map(([s, o]): Vec2 => [s, o])
    for (const ids of [
      [0, 1, 2],
      [0, 2, 3],
    ]) {
      const [a, b, c] = ids.map((i) => ring[i])
      const turn = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])
      if (Math.abs(turn) < 1e-4) continue
      const order = turn > 0 ? ids : [ids[0], ids[2], ids[1]]
      const [d, e, f] = order.map((i) => ring[i])
      k.tri(d, e, f, finish, loose ? undefined : order.map((i) => uv[i]))
    }
  }
  terrain(k, () =>
    all.slice(1).forEach((q, i) => {
      const p = all[i],
        s = Math.sign(p[2] - p[1]) || 1,
        [a, b] = [p[3] ?? y, q[3] ?? y]
      if (a === y && b === y) return quad(p, q, [p[1], p[2]], [y, y], [q[1], q[2]], [y, y])
      const [u, v] = [p, q].map((o) => o[1] + s * Math.min(0.4, Math.abs(o[2] - o[1]) * 0.6))
      quad(p, q, [p[1], u], [a, y], [q[1], v], [b, y])
      quad(p, q, [u, p[2]], [y, y], [v, q[2]], [y, y])
    })
  )
}

function* ground(k: Kit) {
  // Flags from the kerbs of Mill Road to the park fences and to the low wall of the flats
  belt(
    k,
    mill,
    [
      [2.4, -2.62, -7.5],
      [4.8, -3.15, -7],
      [44, -3.15, -6.25],
      [57.4, -3.15, -5.95],
      [60.6, -3.15, -5.8],
      [64.2, -3.15, -6.3],
      [88.7, -3.15, -7.76],
      [96.8, -3.15, -8.26],
      [98.9, -3.15, -8.5],
      [100.5, -3.15, -6.35],
    ],
    flags,
    -0.012
  )
  belt(
    k,
    mill,
    [
      [0, 3.15, 7.25],
      [37.9, 3.15, 6.8],
      [54, 3.15, 6.35],
      [57, 3.15, 6.3],
    ],
    flags,
    -0.012
  )
  // Granite kerbs along both sides, flush with the flags
  for (const [from, to, r] of [
    [4.8, 100.5, -1],
    [0, 57, 1],
  ])
    belt(
      k,
      mill,
      [
        [from, r * 2.95, r * 3.17],
        [to, r * 2.95, r * 3.17],
      ],
      'flags:#bbb5a7',
      -0.008
    )
  yield
  // Behind the raised footways of the slip road and of East Road
  const crown = 0.064
  belt(
    k,
    slip,
    [
      [0, -2.6, -9],
      [4.6, -2.6, -7.9],
      [6.2, -3.96, -7.6, crown],
      [20.3, -3.96, -4.6, crown],
      [50, -3.96, -4.02, crown],
    ],
    flags,
    -0.012
  )
  belt(
    k,
    slip,
    [
      [61, -3.96, -4.02, crown],
      [67.2, -3.96, -4.65, crown],
      [70.7, -3.96, -5.05, crown],
      [76.1, -3.96, -5.95, crown],
      [81.3, -3.96, -6.1, crown],
      [89.8, -3.96, -6.55, crown],
      [91.4, -2.62, -6.65],
      [95.9, -2.62, -7.9],
    ],
    flags,
    -0.013
  )
  belt(
    k,
    east,
    [
      [1, -5.86, -9.3, crown],
      [35.7, -5.86, -8.95, crown],
      [37.3, -4.15, -8.95],
      [41.9, -4.15, -8.9],
    ],
    flags,
    -0.012
  )
  yield
  // The mapped halves of Mill Road leave a thin wedge where they meet. Fill it below their level.
  pave(
    k,
    [
      [961.64, 184.88],
      [961.96, 185.12],
      [960.25, 187.5],
      [959.93, 187.26],
    ],
    -0.0125,
    'asphalt:#c6c1b7'
  )
  // West end of the common, behind the raised footway
  const west = [...way('w4241930'), mill[1]]
  belt(
    k,
    west,
    [
      [20, 4.81, 8.6, crown],
      [28.6, 4.81, 7.5, crown],
      [30.2, 3.12, 7.4],
      [34.8, 3.12, 7.25],
      [35.1, 3.15, 7.25],
    ],
    flags,
    -0.016
  )
  pave(
    k,
    [
      [935.2, 171.9],
      [938.9, 172.8],
      [949.9, 180],
      [945.4, 184],
      [940.2, 182.7],
      [936.4, 183.2],
      [931.7, 185.4],
      [929.5, 187.3],
      [927.5, 185.6],
    ],
    -0.03,
    flags
  )
  // The island between East Road, Mill Road and the slip road
  pave(
    k,
    [
      [939.3, 164.9],
      [943.4, 157.8],
      [949, 148.4],
      [949.6, 148.9],
      [948.8, 158.6],
      [949.1, 162.2],
      [950.5, 168],
      [952.4, 173.1],
      [953.3, 174.9],
      [950.5, 172.7],
    ],
    -0.0125,
    'pavers:#a39c93'
  )
  yield
  // Paths through the park are about 2.3 m wide, more than the mapped ribbon.
  const path = (id: string, from: number, to: number, y: number) =>
    belt(
      k,
      way(id),
      [
        [from, -1.15, 1.15],
        [to, -1.15, 1.15],
      ],
      tarmac,
      y,
      true
    )
  path('w3986804', 2.2, 142.2, -0.0135)
  path('w3986803', 0.3, 119.9, -0.0145)
  path('w3986801', 6.6, 130.4, -0.0155)
  yield
  // Lawn between the mapped park and its fences and paths, just below the mapped sheet
  belt(
    k,
    way('w3986801'),
    [
      [8, 1.1, 3.4],
      [126.5, 1.1, 3.8],
    ],
    lawn,
    -0.052,
    true
  )
  pave(
    k,
    [
      [956.3, 160.9],
      [962.1, 173.7],
      [964.8, 177.1],
      [969.8, 182.2],
      [1002.4, 205.9],
      [1008.4, 210.7],
      [1010.3, 211.9],
      [963, 173],
      [957.5, 162],
    ],
    -0.052,
    lawn
  )
  // Planted strip between the low wall and the flats, and lawn on the north side
  pave(k, [...[0, 30, 60, 103.8].map((t) => front(t, verge(t))), front(103.8, 0), front(0, 0)], -0.024, soil)
  pave(k, [side(0, 0), side(0, 1.9), side(26.5, 1.9), side(26.5, 0)], -0.024, soil)
  pave(k, [side(31.1, 0), side(31.1, 1.9), side(37, 1.9), side(37, 0)], -0.024, soil)
  // Flags beside the drive, as far as the gates of the archway
  pave(k, [side(26.4, -0.05), side(26.4, 2.2), side(31.2, 2.2), side(31.2, -0.05)], -0.028, flags)
  pave(k, [side(26.9, -1.6), side(26.9, 0), side(30.3, 0), side(30.3, -1.6)], -0.03, flags)
  pave(
    k,
    [
      front(-15.2, verge(-15.2)),
      [1069, 106.6],
      [1066.2, 112.4],
      [1066.9, 114.9],
      [1085, 125],
      [1095.4, 130.8],
      [1094.9, 137.4],
      front(0, 0),
      front(0, verge(0)),
    ],
    -0.044,
    lawn
  )
  // Yard with bays along its east side
  pave(
    k,
    [
      front(9.9, -6.1),
      front(51.4, -5.9),
      [1051.1, 172.8],
      [1060.1, 172.6],
      [1055.4, 182.4],
      [1044.3, 174.4],
      [1029.1, 210],
      [1047.8, 219.1],
      [1053.7, 217.5],
      [1087.2, 154.2],
      [1090.6, 146.3],
    ],
    -0.03,
    'asphalt:#8a8885'
  )
  terrain(k, () => {
    for (let i = 0; i < 11; i++)
      k.at(1056 + i * 1.29, 0, 207.3 - i * 2.43, -0.488, () =>
        k.box(0, -0.018, 0, 4.4, 0.006, 0.1, 'marking:#cfccc0')
      )
  })
}

/** Triangular bar between two heights, with no caps. */
function stick(k: Kit, x: number, from: number, to: number, z: number, r: number, tint: string) {
  const ring: Vec2[] = [
    [x, z + r],
    [x + 0.87 * r, z - r / 2],
    [x - 0.87 * r, z - r / 2],
  ]
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % 3]
    k.tri([a[0], from, a[1]], [b[0], from, b[1]], [b[0], to, b[1]], tint)
    k.tri([a[0], from, a[1]], [b[0], to, b[1]], [a[0], to, a[1]], tint)
  })
}
/** Flat bar in the plane z, seen from both sides. */
function ribbon(k: Kit, a: Vec2, b: Vec2, half: number, z: number, tint: string) {
  const d = length(a, b),
    [u, v] = [(-(b[1] - a[1]) / d) * half, ((b[0] - a[0]) / d) * half]
  const [p, q, r, s]: P3[] = [
    [a[0] - u, a[1] - v, z],
    [b[0] - u, b[1] - v, z],
    [b[0] + u, b[1] + v, z],
    [a[0] + u, a[1] + v, z],
  ]
  k.tri(p, q, r, tint)
  k.tri(p, r, s, tint)
  k.tri(p, r, q, tint)
  k.tri(p, s, r, tint)
}

/** Park fence with two rails and ball-topped posts. */
function* fence(k: Kit, line: Vec2[]) {
  const post = (x: number) => {
    k.box(x, 0.46, 0, 0.09, 1.04, 0.09, black)
    // Ball of five sides
    const ring = (r: number, y: number) =>
      [0, 1, 2, 3, 4, 5].map((i): P3 => [x + r * Math.sin(i * 1.2566), y, r * Math.cos(i * 1.2566)])
    const [low, high] = [ring(0.055, 0.99), ring(0.055, 1.055)]
    for (let i = 0; i < 5; i++) {
      sheet(k, [low[i], low[i + 1], high[i + 1], high[i]], black)
      k.tri(high[i], high[i + 1], [x, 1.1, 0], black)
    }
  }
  yield* alongParts(k, line, 2, (size, _, last) => {
    post(-size / 2)
    if (last) post(size / 2)
  })
  along(k, line, 4, (size) => {
    for (const y of [0.5, 0.9]) k.box(0, y, 0, size, 0.045, 0.045, black)
  })
}

/** Green railings with a bow over each pair of bars. */
function* bowTops(k: Kit, line: Vec2[]) {
  yield* alongParts(k, line, 2.2, (size) =>
    rigid(k, k.ground(0, 0), () => {
      k.box(-size / 2, 0.5, 0, 0.06, 1.1, 0.06, green)
      for (const y of [0.12, 0.8]) k.box(0, y, 0, size, 0.035, 0.03, green)
      const n = 6,
        pitch = size / n
      for (let i = 0; i < n; i++) {
        const x = (i + 0.5) * pitch - size / 2,
          r = pitch * 0.29
        const arc = [0, 1, 2, 3].map((j): Vec2 => {
          const a = Math.PI * (1 - j / 3)
          return [x + r * Math.cos(a), 0.9 + r * Math.sin(a)]
        })
        for (const s of [-1, 1]) stick(k, x + s * r, 0.05, 0.9, 0, 0.013, green)
        arc.slice(1).forEach((b, j) => ribbon(k, arc[j], b, 0.012, 0, green))
      }
    })
  )
}

/** Pedestrian guard rail with upright bars. */
function guardRail(k: Kit, line: Vec2[]) {
  along(k, line, 2, (size) =>
    rigid(k, k.ground(0, 0) + 0.03, () => {
      for (const s of [-1, 1]) k.box((s * size) / 2, 0.5, 0, 0.05, 1.12, 0.05, black)
      for (const y of [0.17, 1.02]) k.box(0, y, 0, size, 0.045, 0.045, black)
      const n = Math.round(size / 0.13)
      for (let i = 1; i < n; i++) stick(k, (i / n - 0.5) * size, 0.17, 1.02, 0, 0.012, black)
    })
  )
}

/** Low wall with dark courses and a railing that dips between its posts. */
function* lowWall(k: Kit, line: Vec2[]) {
  yield* alongParts(k, line, 2.1, (size, i, last) => {
    // Faces keep the courses at their true size. The relief stretches over a box.
    const face = (w: number, z: number) => {
      const upright = (from: number, to: number, out: number, tint: string) =>
        sheet(
          k,
          [
            [-w / 2, from, out],
            [w / 2, from, out],
            [w / 2, to, out],
            [-w / 2, to, out],
          ],
          tint
        )
      upright(-0.3, 0.72, z, low)
      upright(0.16, 0.23, z + 0.006, blue)
    }
    face(size, 0.11)
    k.at(0, 0, 0, Math.PI, () => face(size, 0.11))
    if (!i) k.at(-size / 2, 0, 0, -Math.PI / 2, () => face(0.22, 0))
    if (last) k.at(size / 2, 0, 0, Math.PI / 2, () => face(0.22, 0))
    k.box(0, 0.75, 0, size + 0.01, 0.06, 0.28, blue)
    rigid(k, k.ground(0, 0), () => {
      for (const x of last ? [-size / 2, size / 2] : [-size / 2]) {
        k.box(x, 1.05, 0, 0.055, 0.66, 0.055, black)
        k.box(x, 1.4, 0, 0.085, 0.07, 0.085, black)
      }
      k.box(0, 0.86, 0, size, 0.035, 0.035, black)
      const top = (t: number) => 1.27 - 0.17 * Math.sin(Math.PI * t),
        at = (t: number): Vec2 => [(t - 0.5) * size, top(t)]
      for (let i = 0; i < 5; i++) ribbon(k, at(i / 5), at((i + 1) / 5), 0.02, 0, black)
      const n = 9
      for (let i = 1; i < n; i++) {
        const t = i / n
        stick(k, (t - 0.5) * size, 0.86, top(t), 0, 0.011, black)
      }
    })
  })
}

const facing = ([x, z]: Vec2) => Math.atan2(x, z)
/** Black signal post with a head for each direction and a lit push box. */
function signalPost(k: Kit, x: number, z: number, faces: Vec2[]) {
  terrain(k, () => {
    k.cyl(x, 1.85, z, 0.055, 0.06, 3.9, black, 8)
    faces.forEach((to, i) =>
      k.at(x, 0, z, facing(to), () => {
        k.box(0, 3.05, 0.1, 0.5, 1.2, 0.03, '#15181a')
        k.box(0, 3.05, 0.19, 0.3, 0.98, 0.16, '#1b1e20')
        for (const [j, tint] of [i ? '#4f201c' : '!#d8452f', '#4a3512', i ? '!#46b98a' : '#17402c'].entries()) {
          k.cyl(0, 3.36 - j * 0.31, 0.275, 0.1, 0.1, 0.012, tint, 10, Math.PI / 2)
          k.box(0, 3.48 - j * 0.31, 0.35, 0.25, 0.02, 0.17, '#15181a')
        }
        if (i) return
        k.box(0.02, 1.1, -0.1, 0.17, 0.36, 0.12, 'enamel:#d9a51f')
        k.box(0.02, 1.16, -0.165, 0.11, 0.13, 0.012, '#1b1e20')
      })
    )
  })
}

/** Rectangular 20 mph zone sign on a grey post, seen from local +Z. */
function zone(k: Kit, x: number, z: number, yaw: number) {
  const style = { font: 'Arial,sans-serif', height: 0.86, border: false }
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      k.cyl(0, 1.4, 0, 0.038, 0.038, 3, steel, 8)
      k.box(0, 2.45, 0.05, 0.6, 0.86, 0.02, grey)
      k.box(0, 2.45, 0.064, 0.57, 0.83, 0.01, white)
      k.cyl(0, 2.58, 0.074, 0.24, 0.24, 0.012, 'enamel:#c1262c', 18, Math.PI / 2)
      k.cyl(0, 2.58, 0.081, 0.185, 0.185, 0.012, white, 18, Math.PI / 2)
      k.sign(0, 2.58, 0.089, 0.28, 0.21, '20', white, '#16181a', 0, style)
      k.sign(0, 2.17, 0.071, 0.46, 0.15, 'ZONE', white, '#16181a', 0, style)
    })
  )
}

function telephoneBox(k: Kit) {
  const red = 'enamel:#b3232b',
    pale = '#f1e9d2'
  terrain(k, () =>
    k.at(phone.x, 0, phone.z, facing([-0.714, 0.7]), () => {
      k.box(0, 0.05, 0, 0.94, 0.16, 0.94, 'stone:#8b877e')
      k.box(0, 1.22, 0, 0.74, 2.2, 0.74, 'glass:#6f8288')
      for (const x of [-1, 1]) for (const z of [-1, 1]) k.box(x * 0.4, 1.24, z * 0.4, 0.1, 2.26, 0.1, red)
      k.box(0, 2.3, 0, 0.92, 0.26, 0.92, red)
      k.box(0, 2.45, 0, 0.8, 0.06, 0.8, red)
      k.ball(0, 2.46, 0, 0.47, 0.13, 0.47, red)
      for (let i = 0; i < 4; i++)
        k.at(0, 0, 0, (i * Math.PI) / 2, () => {
          if (i === 2) return k.box(0, 1.2, 0.38, 0.7, 2.1, 0.03, red)
          k.box(0, 0.33, 0.385, 0.7, 0.4, 0.04, red)
          for (let j = 1; j < 8; j++) k.box(0, 0.53 + j * 0.205, 0.385, 0.7, 0.03, 0.03, red)
          for (const s of [-1, 1]) k.box(s * 0.2, 1.33, 0.385, 0.03, 1.62, 0.034, red)
          k.sign(0, 2.31, 0.465, 0.66, 0.15, 'TELEPHONE', pale, '#22201c', 0, { height: 0.7, border: false })
        })
    })
  )
}

/** Small timber hut with a tiled roof of four slopes. Its front faces the footway. */
function timberHut(k: Kit) {
  const board = 'matte:#5e4234',
    batten = 'matte:#46312a',
    tile = 'slate:#7d5b49'
  rigid(k, k.ground(hut.x, hut.z), () =>
    k.at(hut.x, 0, hut.z, facing([-0.588, 0.809]), () => {
      k.box(0, 1.08, 0, 3, 2.26, 3, board)
      for (let i = 0; i < 4; i++)
        k.at(0, 0, 0, (i * Math.PI) / 2, () => {
          k.box(0, 0.12, 1.51, 3.06, 0.3, 0.06, batten)
          k.box(0, 2.12, 1.51, 3.06, 0.14, 0.06, batten)
          for (let j = 0; j < 7; j++) k.box((j - 3) * 0.48, 1.12, 1.505, 0.045, 1.86, 0.03, batten)
          const [e, y] = [1.95, 2.08]
          sheet(
            k,
            [
              [-e, y, e],
              [e, y, e],
              [0, 3.6, 0],
            ],
            tile
          )
          k.box(0, y - 0.03, e - 0.02, 2 * e, 0.12, 0.05, batten)
          sheet(
            k,
            [
              [-e, y - 0.02, 0],
              [e, y - 0.02, 0],
              [e, y - 0.02, e],
              [-e, y - 0.02, e],
            ],
            batten
          )
        })
      // Open hatch over a counter
      k.box(0, 1.5, 1.53, 1.5, 0.9, 0.03, '#1c1713')
      k.box(0, 1.02, 1.6, 1.7, 0.07, 0.26, batten)
      k.cyl(0, 3.62, 0, 0.03, 0.09, 0.16, batten, 6)
    })
  )
}

/** Two crossing sets of yellow lines in a frame, across the mouth of Mill Road. */
function yellowBox(k: Kit) {
  const paint = 'marking:#cfa843'
  // Metres along Mill Road from the middle of the junction, then across it
  const [w, d] = [11, 9.4]
  terrain(k, () =>
    k.at(934.6, 0, 166.1, -0.577, () => {
      const line = (a: Vec2, b: Vec2, wide: number) =>
        k.box((a[0] + b[0]) / 2, -0.005, (a[1] + b[1]) / 2, length(a, b), 0.004, wide, paint, 0, yawOf(a, b))
      for (const s of [-1, 1]) {
        line([-w / 2, (s * d) / 2], [w / 2, (s * d) / 2], 0.16)
        line([(s * w) / 2, -d / 2], [(s * w) / 2, d / 2], 0.16)
      }
      for (const s of [-1, 1])
        for (let i = -5; i <= 5; i++) {
          // Clip each diagonal to the frame.
          const c = i * 2.35,
            ends: Vec2[] = []
          for (const x of [-w / 2, w / 2]) {
            const z = s * (x - c)
            if (Math.abs(z) <= d / 2) ends.push([x, z])
          }
          for (const z of [-d / 2, d / 2]) {
            const x = s * z + c
            if (Math.abs(x) < w / 2) ends.push([x, z])
          }
          if (ends.length > 1 && length(ends[0], ends[1]) > 0.5) line(ends[0], ends[1], 0.09)
        }
    })
  )
}

function* junction(k: Kit) {
  for (const [x, z, ...faces] of signals) signalPost(k, x, z, faces)
  yield
  terrain(k, () => {
    bollard(k, 940.6, 165.1, facing([-0.84, -0.55]))
    bollard(k, 951.3, 169.6, facing([-0.3, -0.95]))
  })
  const down = facing([-0.82, -0.57])
  zone(k, 965.9, 183.2, down)
  zone(k, 967.2, 193.3, down)
  yield
  yellowBox(k)
  // Stop lines, and the broken line where the slip road joins
  terrain(k, () => {
    const line = (x: number, z: number, w: number, yaw: number, deep = 0.28) =>
      k.box(x, -0.005, z, w, 0.004, deep, 'marking:#dcdacd', 0, yaw)
    line(951.6, 179.1, 2.75, -0.637 + Math.PI / 2)
    line(941.6, 156.8, 3.7, -0.577)
    for (let i = 0; i < 7; i++) {
      const [x, z] = offset(slip, 86.4 + i * 1.35, 2.3)
      line(x, z, 0.72, -1.07, 0.18)
    }
  })
  yield
  telephoneBox(k)
  timberHut(k)
  yield
  // Street plate on the guard rail and a dark message sign on the common side
  terrain(k, () => {
    k.at(958.3, 0, 172.85, facing([-0.88, 0.48]), () => {
      k.box(0, 0.68, 0.05, 1.02, 0.2, 0.02, white)
      k.sign(0, 0.68, 0.064, 0.98, 0.16, 'MILL ROAD', '#f0eee6', '#1d1d1b', 0, {
        font: 'Arial,sans-serif',
        weight: 600,
        height: 0.62,
        border: false,
      })
    })
    const [x, z] = offset(mill, 21, 3.55)
    k.at(x, 0, z, down, () => {
      k.cyl(0, 1.4, 0, 0.07, 0.07, 3, black, 8)
      k.box(0, 3.15, 0, 1.5, 1, 0.16, '#17191a')
      k.box(0, 3.15, 0.085, 1.38, 0.88, 0.01, '#0f1112')
    })
    // Columns stand behind the kerbs and reach over the road.
    for (const [s, r] of [
      [16, -3.5],
      [31, 3.5],
      [47, -3.5],
    ]) {
      const [x, z] = offset(mill, s, r)
      k.at(x, 0, z, r < 0 ? 2.535 : -0.607, () => lamp(k))
    }
  })
}

/** Slatted park bench along local X, facing +Z. */
function bench(k: Kit) {
  for (const s of [-1, 1]) {
    k.box(s * 0.72, 0.2, 0, 0.06, 0.5, 0.44, black)
    k.box(s * 0.72, 0.62, -0.23, 0.06, 0.5, 0.05, black, -0.16)
  }
  for (const z of [-0.14, 0.02, 0.18]) k.box(0, 0.46, z, 1.7, 0.04, 0.13, oak)
  for (const y of [0.62, 0.8]) k.box(0, y, -0.2 - (y - 0.5) * 0.16, 1.7, 0.13, 0.035, oak, -0.16)
}

/** Round litter bin of upright boards. */
function slatBin(k: Kit) {
  k.cyl(0, 0.36, 0, 0.25, 0.25, 0.76, '#2a2723', 10)
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6
    k.box(0.285 * Math.sin(a), 0.39, 0.285 * Math.cos(a), 0.125, 0.78, 0.035, 'matte:#7c6a53', 0, a)
  }
  k.cyl(0, 0.745, 0, 0.24, 0.24, 0.012, '#17181a', 10)
}

function pingPong(k: Kit) {
  const concrete = 'stone:#bcb8ae'
  k.box(0, 0.73, 0, 2.74, 0.08, 1.52, concrete)
  for (const s of [-1, 1]) k.box(s * 0.75, 0.33, 0, 0.14, 0.74, 1.1, concrete)
  k.box(0, 0.36, 0, 1.4, 0.6, 0.1, concrete)
  k.box(0, 0.85, 0, 0.03, 0.15, 1.66, steel)
}

function* playArea(k: Kit) {
  const { l, b, r, f } = play
  // Wet pour with a mown margin inside the rails, and green rings painted on it
  pave(
    k,
    [
      [l + 0.2, 134.4],
      [l + 4.6, 134.2],
      [l + 6.2, 131],
      [l + 9.4, 129.6],
      [r - 3, 129.6],
      [r - 1.1, 131.4],
      [r - 1, f - 2.6],
      [r - 2.8, f - 1],
      [l + 8, f - 1],
      [l + 5.4, 139.4],
      [l + 4.6, 136.3],
      [l + 0.2, 136.1],
    ],
    -0.012,
    'asphalt:#7b7879'
  )
  terrain(k, () => {
    const disc = (x: number, z: number, size: number, y: number, tint: string) =>
      k.convexGround(
        Array.from({ length: 16 }, (_, i): Vec2 => {
          const a = (-i * Math.PI) / 8
          return [x + size * Math.cos(a), z + size * Math.sin(a)]
        }),
        y,
        tint
      )
    disc(1021.2, 132.8, 2.4, -0.002, 'asphalt:#5f8068')
    disc(1021.2, 132.8, 2, 0.006, 'asphalt:#6a6768')
    disc(1033.8, 138.6, 1.7, -0.002, 'asphalt:#5f7f98')
  })
  yield
  const navy = 'enamel:#2f4f8f',
    red = 'enamel:#a92530',
    tan = 'matte:#b79a6c',
    yellow = 'enamel:#e2ab37',
    dark = '#26282b'
  // Local +X runs south along the far rail. The park path lies on the +Z side.
  rigid(k, k.ground(1028, 135.6), () =>
    k.at(1028, 0, 135.6, -Math.PI / 2, () => {
      // Tower with a dark slide and a climbing slab
      for (const x of [-0.75, 0.75])
        for (const z of [-0.75, 0.75]) k.cyl(x, 1.45, z, 0.05, 0.05, 2.95, x < 0 ? navy : red, 8)
      k.box(0, 1.2, 0, 1.5, 0.08, 1.5, dark)
      for (const y of [1.75, 2.1]) k.box(0, y, -0.75, 1.5, 0.05, 0.05, steel)
      k.box(0, 2.15, 0.76, 1.5, 0.42, 0.05, tan)
      k.box(0.77, 1.65, 0, 0.05, 0.8, 1.4, red)
      for (const x of [-0.75, 0.75]) k.box(x + 0.12, 2.98, 0.75, 0.26, 0.2, 0.015, red)
      k.box(-1.72, 0.72, 0, 2.2, 0.07, 0.55, dark, 0, 0, 0.5)
      for (const z of [-0.28, 0.28]) k.box(-1.72, 0.84, z, 2.2, 0.24, 0.05, dark, 0, 0, 0.5)
      k.box(-2.85, 0.24, 0, 0.55, 0.07, 0.55, dark)
      k.box(0, 0.62, 1.12, 1.15, 1.5, 0.07, 'stone:#9c9da0', -0.5)
      for (const [x, y] of [
        [-0.3, 0.35],
        [0.25, 0.5],
        [-0.15, 0.75],
        [0.3, 0.95],
        [-0.28, 1.1],
      ])
        k.box(x, y, 1.2 - (y - 0.62) * 0.55, 0.16, 0.07, 0.1, x < 0 ? 'enamel:#c0392f' : 'enamel:#c98a2f')
      // Panels lead to a second deck with the yellow slide
      for (const s of [-1, 1]) k.box(2.1, 1.55, s * 0.45, 2.6, 0.75, 0.05, tan)
      k.box(2.1, 1.15, 0, 2.6, 0.07, 0.9, oak)
      for (const x of [3.5, 4.6]) for (const z of [-0.5, 0.5]) k.cyl(x, 1.1, z, 0.045, 0.045, 2.3, steel, 8)
      k.box(4.05, 1.05, 0, 1.1, 0.08, 1, dark)
      k.box(4.05, 1.85, 0.52, 1.3, 1.1, 0.05, red, 0, 0, -0.08)
      k.box(4.05, 1.55, 0.56, 0.5, 0.75, 0.06, dark)
      k.box(4.75, 1.5, 0, 0.05, 1, 1, tan)
      k.box(4.6, 0.75, -0.3, 0.05, 0.85, 1, 'enamel:#2f6b45')
      k.box(4.05, 0.68, 1.42, 0.55, 0.06, 2.05, yellow, 0.5)
      for (const s of [-1, 1]) k.box(4.05 + s * 0.29, 0.78, 1.42, 0.06, 0.24, 2.05, yellow, 0.5)
      k.box(4.05, 0.21, 2.5, 0.55, 0.06, 0.5, yellow)
      for (const z of [-0.4, 0.1]) {
        k.rod(4.8, 1.9, z, 5.9, 1.6, z, 0.022, steel, 6)
        k.rod(5.9, 1.6, z, 6.3, 0, z, 0.022, steel, 6)
      }
    })
  )
  yield
  terrain(k, () => {
    // Spring horse, small blue seat and an orange panel with a dial
    k.at(1023.6, 0, 139.2, 0.5, () => {
      for (let j = 0; j < 5; j++) k.cyl(0, 0.06 + j * 0.075, 0, 0.09, 0.09, 0.03, steel, 8)
      k.box(0, 0.55, 0, 0.85, 0.3, 0.1, 'enamel:#b8822c')
      k.box(-0.42, 0.82, 0, 0.24, 0.42, 0.09, 'enamel:#b8822c', 0, 0, 0.5)
      k.box(-0.58, 0.95, 0, 0.26, 0.15, 0.09, 'enamel:#7d5524')
      k.box(0.1, 0.74, 0, 0.34, 0.06, 0.24, yellow)
      k.box(0.46, 0.66, 0, 0.12, 0.34, 0.08, 'enamel:#7d5524')
      k.rod(-0.3, 0.86, -0.2, -0.3, 0.86, 0.2, 0.018, dark, 6)
    })
    k.at(1032.2, 0, 141, 0.3, () => {
      k.box(0, 0.3, 0, 0.7, 0.5, 0.34, navy)
      k.box(-0.22, 0.66, 0, 0.12, 0.34, 0.34, navy)
    })
    k.at(1035.7, 0, 139.8, -Math.PI / 2, () => {
      k.box(0, 0.62, 0, 1.15, 0.95, 0.06, 'enamel:#cf7a2e')
      for (const s of [-1, 1]) k.box(s * 0.62, 0.55, 0, 0.09, 1.2, 0.09, tan)
      for (const [size, tint] of [
        [0.33, 'enamel:#4c7a3b'],
        [0.2, 'enamel:#cf7a2e'],
        [0.1, 'enamel:#4c7a3b'],
      ] as const)
        k.cyl(0, 0.66, 0.045 - size * 0.02, size, size, 0.02, tint, 14, Math.PI / 2)
    })
    // Two gates stand shut on heavier posts. Each has a white notice.
    for (const [x, z, yaw] of [
      [l, 135.2, -Math.PI / 2],
      [r, 134.6, Math.PI / 2],
    ])
      k.at(x, 0, z, yaw, () => {
        for (const s of [-1, 1]) k.box(s * 0.62, 0.62, 0, 0.1, 1.34, 0.1, 'matte:#4c5148')
        k.box(0.1, 0.72, 0.03, 0.3, 0.42, 0.012, white)
      })
  })
}

function* planting(k: Kit) {
  // Clipped evergreens between the low wall and the flats, clear of the stairs
  for (let t = 1.6, i = 0; t < 103; t += 2.15, i++) {
    if (i % 5 === 4 || stairs.some(([a, b]) => t > a - 0.8 && t < b + 0.8)) continue
    const deep = verge(t)
    shrub(
      k,
      ...front(t, deep * 0.5 + 0.1 + (i % 2) * 0.15),
      Math.min(1.2 + ((i * 3) % 5) * 0.13, deep * 0.78),
      ['#56783f', '#68874a', '#4c6b3a', '#7d9450'][i % 4]
    )
    if (i % 4 === 3) yield
  }
  for (const [i, s] of [1.8, 4.1, 6.2, 9, 11.4, 13.1, 19.3, 21.7, 24.2, 32.4, 34.6].entries())
    shrub(k, ...side(s, 0.98), 1.15 + (i % 3) * 0.16, ['#56783f', '#4c6b3a', '#7a8a4a'][i % 3])
  yield
  // Along the north front, and at the end of the low wall
  const north = (s: number, d: number): Vec2 => [1063.9 + 0.891 * s + 0.453 * d, 121.7 + 0.453 * s - 0.891 * d]
  for (const [i, s] of [2, 5.4, 7.6, 15.4, 19, 27.6, 30.4, 33].entries())
    shrub(k, ...north(s, 1.1), 0.95 + (i % 3) * 0.16, i % 2 ? '#56783f' : '#6d8b4c')
  for (const [i, t] of [-3, -5.4, -8, -10.6, -13].entries())
    shrub(k, ...front(t, 2.5 + (i % 2) * 0.4), 1.5 + (i % 3) * 0.2, i % 2 ? '#4f7040' : '#6a8a47')
  yield
  // Bed behind the fence at the East Road corner
  const bed: Vec2[] = [
    [957.6, 163],
    [962.6, 173.2],
    [965.4, 176.8],
  ]
  belt(
    k,
    bed,
    [
      [0, -0.3, -2.3],
      [15.8, -0.3, -2.1],
    ],
    soil,
    -0.03,
    true
  )
  for (let i = 0; i < 12; i++)
    shrub(
      k,
      ...offset(bed, 0.6 + i * 1.32, -1.05 - (i % 2) * 0.3),
      1.2 + ((i * 2) % 3) * 0.15,
      ['#93a446', '#6f8b42', '#a3ac4e'][i % 3]
    )
}

/** Small building behind 3 to 9 Mill Road. Only its outline and rough height are known. */
function yardHouse(k: Kit, site: Parameters<NonNullable<Place['homes']>[string]>[1]) {
  const brick = 'stock:#d8c6a0',
    eaves = 5
  walls(k, site, eaves, (face, base, i) => {
    k.box(0, (eaves + base) / 2, -0.1, face.w + 0.02, eaves - base, 0.2, brick)
    const window = (x: number, y: number, w = 0.95) =>
      glazed(k, x, y, w, 1.25, { lights: 1, transom: 0.5, lintel: 'stone:#cdbf9f' })
    if (i === 0) for (const x of [-1.6, 1.6]) for (const y of [0.95, 3.2]) window(x, y)
    if (i === 1 || i === 3) {
      for (const x of [-3.2, 0.2, 3.3]) window(x, 3.2)
      for (const x of [-3.2, 3.3]) window(x, 0.95)
      const y = threshold(k, site, face, 0.2)
      if (i === 3) houseDoor(k, 0.2, y + 0.1, '#3d5148')
      else window(0.2, 0.95)
    }
  })
  const [a, b, c] = site.points
  k.at((a[0] + c[0]) / 2, 0, (a[1] + c[1]) / 2, yawOf(b, c), () =>
    pitched(k, {
      w: length(b, c) / 2,
      d: length(a, b) / 2,
      eaves,
      ridge: 7,
      finish: 'slate:#666b72',
      wall: brick,
      over: 0.2,
      verge: 0.08,
    })
  )
}

const place: Place = {
  *paint(k) {
    yield* ground(k)
    yield
    for (const [name, line, , height] of plan.walls) {
      const kind = name.split('-')[0]
      if (kind === 'fence') yield* fence(k, line)
      else if (kind === 'rail') yield* bowTops(k, line)
      else if (kind === 'guard') guardRail(k, line)
      else if (kind === 'low') yield* lowWall(k, line)
      else gardenWall(k, line, height, 'stock:#c4ab80', 'brick:#8a6f58')
      yield
    }
    yield* junction(k)
    yield
    yield* playArea(k)
    yield
    terrain(k, () => {
      for (const [x, z, to] of benches) k.at(x, 0, z, (to * Math.PI) / 2, () => bench(k))
      for (const [x, z] of bins) k.at(x, 0, z, 0, () => slatBin(k))
      for (const [i, [x, z]] of tables.entries()) k.at(x, 0, z, i ? 0.5 : 0.9, () => pingPong(k))
      // Bin store in the yard
      k.at(store.x, 0, store.z, store.yaw, () => {
        k.box(0, 0.95, 0, 4, 2.1, 2, low)
        k.box(0, 2.04, 0, 4.2, 0.1, 2.2, 'metal:#7b7f81')
        k.box(0, 0.95, 1.01, 1.8, 1.9, 0.04, oak)
      })
    })
    yield
    yield* planting(k)
  },
  homes: { w134557070: yardHouse, w134555065: petersfieldMansions },
}
export default place
