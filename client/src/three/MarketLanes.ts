import { city, type Vec2 } from '../geo'
import { parsonsGate, parsonsGateHeight } from '../geo/coreJunctions'
import { garagePoint, garageSplitter } from './arcadePlan'
import { length, yawOf } from './streetPlan'
import { bicycle } from './furniture'
import { spray } from './blocks/planting'
import { hobsonBins, hobsonsPassage } from './HobsonsPassage'
import { cycleCourt } from './blocks/w147487987'
import type { Kit } from './kit'
import { plate } from './Stonework'
import { rampRails } from './terrainRails'

type Vec = [number, number, number]
export type Row = [east: number, south: number, left: number, right: number]
const iron = 'metal:#494944'
const granite = 'flags:#aba499'
const grey = 'flags:#bfb7a6'
const grille = 'grate:#675c4d'

export const laneWays = [
  'w147493263', // Church Walk
  'w28736502', // Hobsons Passage
  'w147493297', // St Mary's Passage
  'w3993038',
  'w3993037', // St Edward's Passage
  'w3993056', // Guildhall Place
  'w3993061', // Parsons Court
  'w41189619',
  'w27110491', // St Tibb's Row
  'w3993044',
  'w3993045', // Peas Hill, above Wheeler Street
  'w760780337',
  'w3993047', // Guildhall Street and Petty Cury approaches
  'w42038439', // Corn Exchange narrows beside the concert hall
  'w1366627903',
]
const axis = (id: string) => city.roads.find((v) => v.id === id)!.points

// Widths vary independently on each side. Both ends of each lane segment
// share the bisector of the bend, including the kerb and gutter geometry.
export function* sections(k: Kit, rows: Row[]) {
  let along = 0
  const normals = rows.slice(1).map(([x, z], i) => {
    const dx = x - rows[i][0],
      dz = z - rows[i][1],
      d = Math.hypot(dx, dz)
    return [-dz / d, dx / d]
  })
  const nodes = rows.map(([x, z, left, right], i) => {
    const prev = normals[i - 1] ?? normals[0],
      next = normals[i] ?? prev
    const q = 1 + prev[0] * next[0] + prev[1] * next[1]
    if (i > 0) along += Math.hypot(x - rows[i - 1][0], z - rows[i - 1][1])
    const point = (d: number, y: number): Vec => [
      x + (d * (prev[0] + next[0])) / q,
      y,
      z + (d * (prev[1] + next[1])) / q,
    ]
    return { point, along, left, right }
  })
  for (let i = 1; i < nodes.length; i++) {
    const a = nodes[i - 1],
      b = nodes[i],
      d = b.along - a.along
    function quad(l: number, r: number, y: number, m: string, h = y, l2 = l, r2 = r, scale = 1) {
      const p = a.point(l, y),
        q = a.point(r, h),
        s = b.point(r2, h),
        t = b.point(l2, y)
      const uv: Vec2[] = [
        [l * scale, a.along * scale],
        [r * scale, a.along * scale],
        [r2 * scale, b.along * scale],
        [l2 * scale, b.along * scale],
      ]
      if (l !== r) k.tri(p, q, s, m, [uv[0], uv[1], uv[2]])
      if (l2 !== r2) k.tri(p, s, t, m, [uv[0], uv[2], uv[3]])
    }

    function bed(y: number, m: string, scale = 1) {
      quad(-a.left, a.right, y, m, y, -b.left, b.right, scale)
    }
    const off = (s: number) => (s === -1 ? ('left' as const) : ('right' as const))
    function outer(s: number, start: number, y: number, m: string, end = y) {
      quad(s * start, s * a[off(s)], y, m, end, s * start, s * b[off(s)])
    }
    yield { a, b, d, quad, bed, outer, row: rows[i - 1] }
  }
}

export function cover(k: Kit, a: Vec2, b: Vec2, t: number, offset: number, y = 0.003) {
  k.at(a[0], y, a[1], yawOf(a, b), () =>
    k.at(t * length(a, b), 0, offset, 0, () => {
      plate(k, 0, 0.0035, 0, 0.656, 0.519, 'metal:#3c3631')
      plate(k, 0, 0.006, 0, 0.609, 0.473, 'metal:#655f54')
      for (const s of [-1, 1]) {
        plate(k, 0.228 * s, 0.01, 0, 0.036, 0.077, '#292a27')
        for (let i = 0; i < 10; i++)
          k.at((i - 4.5) * 0.038, 0, s * 0.099, s * 0.46, () => plate(k, 0, 0.009, 0, 0.012, 0.184, iron))
      }
    })
  )
}

// A narrow metal frame with dark lifting slots around a stone infill.
export function insetPanel(k: Kit, x: number, z: number, y: number, yaw: number, w: number, d: number) {
  k.at(x, y, z, yaw, () => {
    plate(k, 0, 0.003, 0, w, d, 'metal:#38342e')
    plate(k, 0, 0.005, 0, w - 0.024, d - 0.024, 'metal:#807366')
    plate(k, 0, 0.007, 0, w - 0.082, d - 0.082, 'stone:#a99f8e')
    for (const sign of [-1, 1]) {
      const u = sign * (w / 2 - 0.06)
      plate(k, u, 0.0085, 0, 0.058, 0.119, iron)
      plate(k, u, 0.01, 0, 0.018, 0.073, '#211d1a')
    }
  })
}

// The 2016 Historic Core Appraisal, St Mary’s Passage p2, describes riven
// flags in varying sizes. Vary the course depth as well as the stone lengths
// in dressFlags. A course split by a change in width keeps its UV phase.
function rivenPassage(k: Kit, rows: Row[]) {
  let start = 0,
    row = 0
  for (const { a, b, d } of sections(k, rows)) {
    const side = (l: number, r: number) => {
      const p = a.point(l, 0.005),
        q = b.point(r, 0.005)
      return (t: number): Vec => [p[0] + t * (q[0] - p[0]), 0.005, p[2] + t * (q[2] - p[2])]
    }
    const left = side(-a.left, -b.left),
      right = side(a.right, b.right)
    while (start < b.along) {
      const depth = 0.521 + 0.105 * Math.sin(row * 4.28) + 0.065 * Math.cos(row * 1.72)
      const t = (Math.max(start, a.along) - a.along) / d
      const u = (Math.min(start + depth, b.along) - a.along) / d
      const uv = (s: number, l: number, r: number): Vec2 => [
        (l + s * (r - l)) * 0.878,
        (row + (a.along + s * d - start) / depth) * 0.45,
      ]
      const p = left(t),
        q = right(t),
        r = right(u),
        s = left(u)
      const l0 = uv(t, -a.left, -b.left),
        l1 = uv(u, -a.left, -b.left)
      const r0 = uv(t, a.right, b.right),
        r1 = uv(u, a.right, b.right)
      k.tri(p, q, r, 'wornFlags:#cbc4b7', [l0, r0, r1])
      k.tri(p, r, s, 'wornFlags:#cbc4b7', [l0, r1, l1])
      if (start + depth > b.along) break
      start += depth
      row++
    }
  }
}

// The west face of Great St Mary's is on the Parade. This walk follows the
// SOUTH railing instead. A continuous field of worn stone spans the whole
// space from the sills to the cycle strip. Widths follow the surveyed walls.
// https://panoramax.openstreetmap.fr/#focus=pic&pic=b327f76b-a19c-4cca-88fc-cbd6ab1dc557
function marysPassage(k: Kit) {
  const rows: Row[] = [
    [23, -122.56, 5.18, 5.39],
    [34.7, -123.65, 7.67, 6.74],
    [41.21, -124.25, 5.33, 7.05],
    [44.85, -124.59, 4.53, 6.81],
    [52.24, -125.27, 4.45, 5.92],
    [78.16, -127.65, 4.1, 3.59],
    [83.19, -128.1, 4.12, 3.22],
  ]
  rivenPassage(k, rows)
  for (const { quad } of sections(k, [
    [46.08, -129.02, 0, 0],
    [80.7, -132.03, 0, 0],
  ])) {
    quad(-0.11, 0.49, 0.009, 'setts:#a39a8b')
    quad(0.49, 0.53, 0.009, 'stone:#8d8373', 0.005)
    quad(-5.72, -0.13, 0.001, 'grass:#6c894d')
  }
  // Keep the two cast covers visible from survey m17 and use flush
  // infills for the outlying pair. Lid types and dimensions are estimates.
  for (const [t, x] of [
    [0.53, -0.75],
    [0.69, 2.1],
  ])
    cover(k, [24.48, -122.8], [81.18, -127.96], t, x, 0.005)
  insetPanel(k, 30.84, -122.03, 0.005, 0.092, 0.747, 0.594)
  insetPanel(k, 74.33, -127.88, 0.005, 0.092, 0.608, 0.438)
  // Two clipped yews on the narrow lawn behind the south railing.
  for (const [x, z, h] of [
    [47.85, -131.89, 3.32],
    [51.74, -132.26, 3.72],
  ]) {
    k.cyl(x, 0.41, z, 0.061, 0.081, 0.82, 'wood:#685242')
    k.ball(x, h * 0.48, z, 0.58, h * 0.422, 0.519, 'grass:#435c39')
    k.ball(x, h * 0.718, z, 0.399, h * 0.277, 0.373, 'grass:#546841')
    for (let i = 0; i < 19; i++) {
      const phase = i * 2.4
      const t = i / 19,
        r = 0.463 - 0.284 * t * t
      k.ball(
        x + r * Math.cos(phase),
        h * (0.229 + 0.647 * t),
        z + r * Math.sin(phase),
        0.173,
        0.334,
        0.141,
        i % 2 ? 'grass:#4f6436' : 'grass:#486334'
      )
    }
  }
  // The short run of smaller blocks follows the two return angles of
  // no. 2 (w119881004). Keep the UVs in metres along both shop windows.
  for (const { quad } of sections(k, [
    [41.25, -117.4, 0, 0],
    [44.88, -118.17, 0, 0],
    [47.92, -118.84, 0, 0],
  ])) {
    quad(-1.143, -1.104, 0.005, 'stone:#988e7c', 0.013)
    quad(-1.104, 0, 0.013, 'setts:#c0b6a2', 0.013, -1.104, 0, 1.152)
  }
  // A short pale inset also follows the BOSS return. See the view up
  // the passage in public/market-hill/20.jpg (Geograph 5293045, 2017).
  for (const { quad } of sections(k, [
    [73.11, -123.405, 0, 0],
    [82.93, -125.2, 0, 0],
  ])) {
    quad(-1.21, -1.154, 0.005, 'stone:#a49a8b', 0.011)
    quad(-1.154, 0, 0.011, 'setts:#d0c4ac', 0.011, -1.154, 0, 1.17)
  }
  for (let i = 0; i < 22; i++) {
    const x = 47.23 + i * 1.418,
      z = -128.98 - (x - 46.06) * 0.0868
    k.at(x, 0.006, z, 0.087, () => {
      for (const s of [-1, 1]) k.cyl(s * 0.453, 0.382, 1.04, 0.028, 0.028, 0.78, iron)
      k.rod(-0.46, 0.77, 1.04, 0.46, 0.77, 1.04, 0.028, iron)
      k.at(
        0.051,
        0.008,
        1.034 + 0.095 * Math.sin(i * 1.4),
        (i % 3 ? 0 : Math.PI) + 0.432 * Math.sin(i * 2.19),
        () => bicycle(k, ['#27252a', '#314755', '#58474f', '#345981', '#a34536', '#b6b5a7'][i % 6], i % 4 === 1)
      )
      // Event leaflets fixed to the railings behind the stands.
      for (const s of i % 3 === 0 ? [-1, 1] : [1]) {
        const x = s * 0.45,
          y = 1.025 + 0.093 * Math.sin(i * 5.2 + s)
        const col = ['#e5dfde', '#fffef6', '#e5e8e1', '#edebdf'][(i + s + 5) % 4]
        k.box(x, y, 0.097, 0.42, 0.54, 0.012, col)
        k.box(x, y + 0.207, 0.107, 0.36, 0.077, 0.012, '#393240')
        k.box(x, y + 0.038, 0.107, 0.319, 0.183, 0.011, ['#6c564b', '#663359', '#45546c'][i % 3])
        for (let j = 0; j < 3; j++)
          k.box(x, y - 0.096 - j * 0.046, 0.107, 0.287 - j * 0.024, 0.018, 0.01, '#4a464b')
      }
    })
  }
}

// Jo Edkins photographed the drains through the church lanes, the central
// line of smaller stones and the very narrow gap between shops and greenery.
// https://theedkins.co.uk/jo/walks/lanes.htm#edward
const laneCycles = [
  [104.351, -197.728, 0.72],
  [104.959, -197.817, 0.57],
  [103.53, -197.312, 0.65],
  [315.13, -108.84, 1.987],
  [53.013, -70.682, -0.058],
  [53.018, -67.842, 0.101],
]
// April 2019 eastward view to the Guildhall. Follow the surveyed
// churchyard barrier w134521031, including the return at Peas Hill.
function northVestry(k: Kit) {
  const [end, corner, west] = city.walls.find((f) => f.id === 'w134521031')!.points
  const angle = yawOf(corner, west)
  const lime = 'portland:#d6c9af'
  const metal = 'metal:#333532'
  function parapet(n: number) {
    k.box(n / 2, 0.236, 0, n, 0.472, 0.24, 'rubble:#d3c7ac')
    k.box(n / 2, 0.488, 0, n + 0.026, 0.083, 0.305, lime)
    const count = Math.round(n / 0.117)
    for (let i = 0; i <= count; i++) {
      const x = (n * i) / count
      k.box(x, 0.628, 0, 0.021, 0.199 + 0.031 * Math.sin(i * 1.71), 0.023, metal)
    }
    k.box(n / 2, 0.662, 0, n, 0.022, 0.032, metal)
  }
  k.at(corner[0], 0, corner[1], angle, () => {
    parapet(2.71)
    for (let i = 0; i < 7; i++) {
      const x = 0.25 + i * 0.361,
        h = 0.4 + 0.21 * Math.sin(i * 1.332)
      k.ball(x, 0.72, -0.48, 0.423, h, 0.385, 'grass:#537345')
      spray(k, x, 0.687 + h, -0.207, 0.361)
      spray(k, x + 0.084, 0.617, -0.045, 0.224)
    }
    // The short stone vestry projects up to the line of the railings.
    k.box(5.876, 1.389, -0.64, 6.332, 2.778, 1.28, 'rubble:#e0d6bf')
    k.box(5.876, 2.822, -0.62, 6.48, 0.116, 1.434, lime)
    k.box(5.876, 2.946, -0.62, 6.539, 0.167, 1.485, 'slate:#7d7771')
    k.box(3.899, 1.059, 0.014, 1.191, 2.118, 0.029, '#2c211e')
    for (let i = -4; i <= 4; i++)
      k.box(3.899 + 0.119 * i, 1.033, 0.032, 0.112, 2.029, 0.032, i % 2 ? '#4c3025' : '#53392d')
    for (const s of [-1, 1]) {
      k.box(3.899 + 0.686 * s, 1.06, 0.044, 0.188, 2.12, 0.138, lime)
      k.box(3.654, 1.077 + s * 0.659, 0.061, 0.583, 0.049, 0.035, metal)
    }
    k.box(3.899, 2.223, 0.037, 1.565, 0.213, 0.157, lime)
    k.ball(4.257, 1.012, 0.079, 0.041, 0.036, 0.035, 'metal:#917444')
  })
  k.at(end[0], 0, end[1], yawOf(end, corner), () => parapet(length(end, corner)))
  // The narrow drain course stops at the corner of Market Hostel.
  const edge: Vec2[] = [
    [64.69, -91.21],
    [74.93, -92.77],
    [81.81, -93.79],
  ]
  for (const [i, a] of edge.slice(0, 2).entries()) {
    const b = edge[i + 1],
      n = length(a, b)
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      k.box(n / 2, 0.008, 0.286, n, 0.009, 0.176, 'flags:#9a9894')
    })
  }
}
function edwardsPassage(k: Kit) {
  northVestry(k)
  const south: Row[] = [
    [14.9, -63.36, 2.02, 1.71],
    [21.4, -63.16, 1.26, 1.08],
    [29.36, -62.96, 1.58, 1.4],
    [39.8, -63.23, 1.86, 1.51],
    [45.54, -63.39, 1.94, 5.7],
    [50.95, -63.52, 2.6, 5.43],
    [61.87, -63.88, 2.78, 2.78],
    [72, -64.17, 2.9, 2.75],
    [74.4, -64.26, 4.6, 2.72],
    [87.36, -64.65, 4.32, 3.47],
  ]
  const west: Row[] = [
    [50.95, -63.52, 4.1, 2.29],
    [53.04, -81.06, 3.8, 1.26],
    [54.05, -86.24, 4.6, 1.73],
  ]
  const north: Row[] = [
    [53.91, -86.2, 3.51, 2.53],
    [61.18, -87.16, 3.22, 3.31],
    [78.14, -89.4, 3.64, 3.14],
    [87.06, -90.56, 3.82, 3.39],
  ]
  for (const [rows, y] of [
    [south, 0.002],
    [west, 0.004],
    [north, 0.006],
  ] as const) {
    for (const { bed, quad } of sections(k, rows)) {
      // The churchyard return has wide staggered flags running right
      // up to the low wall, with an iron grate at the cottage threshold.
      // Wikimedia Commons, St Edward's Passage, Cambridge, church on the right.JPG
      if (rows === west) bed(y, 'wornFlags:#dbd3ba', 0.897)
      else bed(y, 'flags:#c5bfae', 1.13)
      // Only the southern branch has the inset line of granite pieces.
      if (rows === south) quad(-0.063, 0.063, y + 0.0018, 'flags:#9c988e', y + 0.0018, -0.063, 0.063, 2.12)
    }
    cover(k, [rows[0][0], rows[0][1]], [rows.at(-1)![0], rows.at(-1)![1]], 0.61, -0.71, y)
  }
  k.at(50.227, 0, -69.974, 1.423, () => {
    k.box(0, 0.009, 0.187, 0.891, 0.012, 0.448, '#403e39')
    for (let i = -8; i <= 8; i++) k.box(i * 0.049, 0.019, 0.189, 0.017, 0.018, 0.422, iron)
  })
  // The post lantern at the garden gate and bicycles facing the low
  // brick wall. https://www.geograph.org.uk/photo/7798653
  k.at(53.68, 0, -71.79, 0, () => {
    k.cyl(0, 1.314, 0, 0.037, 0.058, 2.624, iron)
    k.cyl(0, 0.344, 0, 0.081, 0.121, 0.688, iron)
    for (const y of [0.681, 1.029, 2.468, 2.608]) k.cyl(0, y, 0, 0.082, 0.084, 0.058, iron)
    k.cyl(0, 2.883, 0, 0.231, 0.142, 0.481, '!#e8ddbc', 4)
    k.cyl(0, 3.215, 0, 0.034, 0.292, 0.188, iron, 4)
    k.ball(0, 3.336, 0, 0.048, 0.083, 0.048, iron)
    for (const [u, v] of [
      [1, 0],
      [0, 1],
      [-1, 0],
      [0, -1],
    ])
      k.rod(0.144 * u, 2.642, 0.144 * v, 0.23 * u, 3.123, 0.23 * v, 0.012, iron)
  })
  for (const [x, z, yaw] of laneCycles)
    k.at(x, 0.011, z, yaw, () =>
      bicycle(k, x > 300 ? '#3285a7' : z > -70 ? '#dddacd' : '#485659', x > 56 && x < 80)
    )
  // The opening between mapped railings w134521031 and w134521039.
  k.at(53.415, 0, -72.08, -1.486, () => {
    const gate = 'metal:#262d28'
    for (const s of [-1, 1]) {
      k.box(0.52 * s, 0.78, 0, 0.065, 1.56, 0.076, gate)
      k.ball(0.52 * s, 1.598, 0, 0.059, 0.067, 0.059, gate)
      for (let i = 0; i < 7; i++) {
        const x = s * (0.54 + 0.076 * Math.sin(i * 1.67)),
          y = 0.48 + i * 0.18
        spray(k, x, y, 0.095, 0.226)
        spray(k, x + s * 0.19, y + 0.128, -0.114, 0.264)
      }
    }
    for (const y of [0.159, 1.067, 1.211]) k.box(0, y, 0, 1.04, 0.037, 0.045, gate)
    for (let i = -4; i <= 4; i++) {
      k.box(i * 0.104, 0.729, 0, 0.022, 1.238, 0.022, gate)
      k.cyl(i * 0.104, 1.398, 0, 0.001, 0.038, 0.124, gate, 5)
    }
  })
  // Clipped churchyard hedge above its low brick wall. Short irregular
  // tufts soften the top without changing the narrow path clearance.
  for (const [x, z, angle, len] of [
    [53.58, -80.1, -1.551, 7.51],
    [53.37, -71.56, -1.537, 3.82],
    [56.5, -83.26, 0.12, 16.95],
  ]) {
    k.at(x, 0.02, z, angle, () => {
      const v = angle < 0 ? -0.32 : 0.32
      k.box(len / 2, 0.18, 0, len, 0.36, 0.21, 'brick:#b6b3a6')
      k.box(len / 2, 0.37, 0, len, 0.055, 0.27, 'stone:#a29680')
      if (angle > 0) k.box(len / 2, 0.59, v, len, 1.24, 0.65, 'grass:#5c793a')
      for (let i = 0; i < len - 0.21; i += 0.47) {
        if (angle < 0) {
          const h = 0.366 + 0.104 * Math.sin(i * 2.84) + (z < -72 ? 0.193 : 0)
          k.ball(i + 0.21, 0.501, -0.517, 0.524, h, 0.428, 'grass:#718341')
          spray(k, i + 0.19, 0.381 + h, -0.211, 0.277)
          continue
        }
        const scale = 0.64 + 0.21 * Math.sin(i * 1.84)
        k.ball(i + 0.21, 1.059, v, 0.47, scale, 0.385, 'grass:#567938')
        k.ball(i + 0.31, 1.27, v * 0.78, 0.36, scale * 0.71, 0.34, 'grass:#698458')
        k.at(i + 0.153, 1.172 + scale, 0, Math.PI, () => spray(k, 0, 0, 0, 0.422))
      }
    })
  }
}

function hobsons(k: Kit) {
  // Framed access slab in front of Waterstones. The kerb drain and brick
  // surface beyond are part of Sidney Street's continuous carriageway.
  k.at(215.26, 0.033, -255.33, 0.352, () => {
    plate(k, 0, 0.003, 0, 0.896, 0.852, 'stone:#989082')
    plate(k, 0, 0.006, 0, 0.809, 0.783, 'metal:#514f49')
    plate(k, 0, 0.009, 0, 0.715, 0.706, 'flags:#c8bfaf')
    for (const side of [-1, 1]) plate(k, 0, 0.009, side * 0.376, 0.058, 0.018, '#20201d')
  })
  hobsonsPassage(k)
  cover(k, [236.21, -262.43], [261.81, -270.91], 0.19, 0.51, 0)
  cover(k, [236.21, -262.43], [261.81, -270.91], 0.8, -0.33, 0)
}

// See the photographic surveys of Guildhall Street, Guildhall Place
// and Parson's Court in tools/streets/market.json.
// Two poster cases on the banded Guildhall return and the cycle stands
// opposite. Keep the through route from here into Petty Cury clear.
const eastCycles: Vec2[] = [
  [150.17, -99.57],
  [149.598, -100.906],
  [149.091, -102.154],
  [148.436, -103.723],
  [147.853, -105.104],
  [147.31, -106.45],
]
const lampPoint: Vec2 = [176.557, -62.14]
function guildhallStreet(k: Kit) {
  const rows: Row[] = [
    [140.44, -118.91, 6.46, 4.36],
    [142.79, -112.2, 5.14, 5.09],
    [145.94, -102.41, 5.83, 4.1],
    [147.7, -99.2, 5.83, 4.1],
    [152.809, -87.055, 4.842, 4.614],
  ]
  // The carriage surface and pavement merge on the approach to the
  // Guildhall. One continuous topping covers the former vertical kerbs.
  for (const { bed, quad } of sections(k, rows)) {
    bed(0.058, 'flags:#d4c7b2')
    quad(0.53, 0.674, 0.061, 'flags:#b4a994')
    quad(0.587, 0.618, 0.062, grille)
  }
  k.at(144.85, 0, -98.13, yawOf([144.85, -98.13], [140.01, -112.34]), () => {
    for (const [x, paper, accent] of [
      [3.19, '#e6c3a6', '#354051'],
      [6.02, '#56758a', '#e8dbb9'],
    ] as const) {
      k.box(x, 1.78, 0.281, 0.98, 1.552, 0.114, iron)
      k.box(x, 1.78, 0.351, 0.884, 1.455, 0.03, '#dfd0b3')
      k.box(x, 1.78, 0.372, 0.819, 1.372, 0.019, paper)
      k.sign(x, 2.307, 0.392, 0.796, 0.147, 'THE GUILDHALL', paper, accent, 0, { height: 0.66, border: false })
      k.ball(x, 1.881, 0.394, 0.233, 0.256, 0.013, accent)
      for (let i = 0; i < 5; i++) k.box(x, 1.513 - i * 0.064, 0.393, i % 2 ? 0.56 : 0.657, 0.026, 0.022, accent)
    }
  })
  eastCycles.forEach(([x, z], i) => {
    k.at(x, 0.058, z, i % 2 ? 0.457 : 0.92, () => {
      for (const s of [-1, 1]) k.cyl(0, 0.374, s * 0.467, 0.027, 0.027, 0.767, iron)
      k.rod(0, 0.741, -0.468, 0, 0.741, 0.468, 0.028, iron)
      k.at(0.145, 0, 0.052, 0, () =>
        bicycle(k, ['#5f3b34', '#2e3543', '#405a61', '#263136'][i % 4], i % 3 === 1)
      )
    })
  })
}

function guildhallPlace(k: Kit) {
  // Local zero is the audit position looking towards Fisher Square.
  // Its surveyed shop thresholds diverge by 20 cm along the passage.
  k.at(171.73, 0, -65.3, yawOf([167.17, -71.26], [186.69, -45.74]), () => {
    function band(start: number, end: number, z: number, w: number, m: string) {
      const l = (start + end) / 2
      k.box(l, 0.012, z, end - start, 0.009, w, m)
    }
    band(-6.45, 21.44, -2.519, 0.43, 'pavers:#80796e')
    band(-4.22, 21.44, 1.38, 0.345, 'pavers:#867c72')
    // Keep the material grain rotated with the diagonal sett bands as
    // they undulate and clip the ends to the mouth of the passage.
    const point = (i: number, v: number): Vec => {
      const x = i * 1.539 + v * 0.959 + 0.479 * Math.sin(v * 1.139 + i * 0.849)
      return [Math.min(21.547, Math.max(5.182, x)), 0.015, v]
    }
    const uv = ([x, , z]: Vec): Vec2 => [(x + z) * 0.907, (x - z) * 0.907]
    for (let n = 2; n < 17; n++) {
      for (let j = 0; j < 16; j++) {
        const v = -2.326 + j * 0.222
        const p = point(n, v),
          q = point(n + 1, v),
          r = point(n + 1, v + 0.222),
          t = point(n, v + 0.222)
        const m = n % 2 ? 'setts:#cc8870' : 'setts:#d4cebe'
        if (q[0] > p[0]) k.tri(p, q, r, m, [uv(p), uv(q), uv(r)])
        if (r[0] > t[0]) k.tri(p, r, t, m, [uv(p), uv(r), uv(t)])
      }
    }
  })
  k.at(lampPoint[0], 0.01, lampPoint[1], 0, () => {
    k.cyl(0, 0.414, 0, 0.113, 0.135, 0.821, iron)
    k.cyl(0, 2.496, 0, 0.049, 0.069, 3.473, iron)
    k.cyl(0, 4.167, 0, 0.331, 0.142, 0.216, '!#fff1cc', 16)
    k.cyl(0, 4.273, 0, 0.468, 0.439, 0.069, iron, 20)
    k.cyl(0, 4.386, 0, 0.082, 0.466, 0.161, iron, 20)
  })
}

// The service stair and the trade recycling bays at the mouth of Parsons Court.
function parsons(k: Kit) {
  const black = 'metal:#28262a'
  // The private alley starts at gate n1443478323. Its two painted steel
  // leaves are an estimate. Both physics and routing use the same jambs.
  const [a, b] = parsonsGate
  const span = length(a, b) / 2
  const h = parsonsGateHeight
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
    for (const side of [-1, 1]) {
      const post = side * (span - 0.064)
      k.box(post, h / 2, 0, 0.135, h, 0.14, black)
      k.box(post, h, 0, 0.152, 0.036, 0.158, iron)
      for (const y of [0.19, h - 0.16]) {
        k.box((side * span) / 2, y, 0, span - 0.14, 0.064, 0.057, black)
        k.cyl(side * (span - 0.17), y, -0.033, 0.031, 0.031, 0.162, iron)
      }
      k.box(side * 0.04, h / 2, 0, 0.058, h - 0.15, 0.063, black)
      for (let i = 1; i <= 22; i++)
        k.box(side * (0.04 + (i * (span - 0.2)) / 23), h / 2, 0, 0.024, h - 0.15, 0.024, black)
    }
    k.box(0, 1.08, -0.021, 0.24, 0.18, 0.042, black)
    k.box(0, 1.08, -0.055, 0.31, 0.025, 0.029, iron)
  })
  k.at(137.65, 0.009, -38.01, -0.986, () => {
    for (let i = 0; i < 18; i++) k.box(-2.42 + i * 0.269, 0.183 * (i + 1), -2.286, 0.272, 0.04, 1.366, black)
    for (const z of [-2.927, -1.645]) {
      for (const h of [0.037, 0.56, 1.057])
        k.rod(-2.56, h, z, 2.345, h + 3.317, z, h < 0.1 ? 0.063 : 0.027, black)
      for (let i = 0; i <= 6; i++)
        k.rod(-2.54 + i * 0.81, 0.03 + i * 0.552, z, -2.54 + i * 0.81, 1.08 + i * 0.552, z, 0.023, black)
    }
    for (const [x, z, c] of [
      [0.971, -1.28, '#94337b'],
      [4.81, -0.529, '#205a81'],
    ] as const)
      k.at(x, 0, z, -Math.PI / 2, () => {
        k.box(0, 0.601, 0, 1.082, 0.914, 0.729, c)
        k.box(0, 1.104, 0, 1.171, 0.098, 0.799, black)
        for (const u of [-0.425, 0.425])
          for (const v of [-0.273, 0.273]) k.ball(u, 0.091, v, 0.061, 0.093, 0.081, black)
        k.box(0, 0.758, 0.369, 0.718, 0.372, 0.019, black)
        k.sign(0, 0.858, 0.386, 0.699, 0.108, 'TRADE RECYCLING', '#202027', '#eeeeeb', 0, { border: false })
        for (const u of [-0.242, 0, 0.242]) k.box(u, 0.699, 0.384, 0.092, 0.096, 0.011, '#bdc0bd')
      })
    k.at(1.423, 0, -1.308, -Math.PI / 2, () => {
      k.box(0, 1.672, 0, 1.04, 1.082, 0.048, black)
      k.box(0, 1.677, 0.031, 0.963, 0.99, 0.025, '#d3dae2')
      k.sign(0, 2.024, 0.054, 0.871, 0.216, 'Cambridge Corn Exchange', '#d3dae2', '#a53064', 0, {
        border: false,
      })
      for (let i = 0; i < 5; i++)
        k.box(
          -0.338 + i * 0.167,
          1.496,
          0.049,
          0.117,
          0.447 + 0.159 * Math.sin(i),
          0.016,
          i % 2 ? '#452f58' : '#8c2c51'
        )
    })
    for (const [x, z] of [
      [2.63, -0.691],
      [2.87, -0.29],
    ])
      k.at(x, 0, z, 1.571, () => bicycle(k, '#252427', false))
    k.at(0, 0, 2.428, -0.084, () => {
      k.box(3.72, 1.659, -0.241, 6.1, 3.318, 0.14, 'plaster:#514e52')
      for (const u of [2.32, 5.714]) {
        k.box(u, 1.234, -0.324, 1.123, 2.461, 0.052, '#161618')
        k.box(u, 1.154, -0.359, 0.964, 2.28, 0.018, '#29282c')
        k.box(u - 0.347, 1.122, -0.383, 0.024, 0.309, 0.032, '#8e8a87')
      }
      k.sign(1.276, 2.563, -0.353, 0.922, 0.221, "PARSON'S COURT", '#e0ded9', '#403439', Math.PI)
    })
  })
}
function guildhall(k: Kit) {
  parsons(k)
  guildhallStreet(k)
  guildhallPlace(k)
  const street: Row[] = [
    // End the Petty Cury flags and drain under the Market Hill kerb
    // return. Keep the wider outer edge by the corner shop.
    [134.42, -123, 4.88, 4.52],
    [140.44, -118.91, 6.46, 4.36],
    [142.79, -112.2, 5.14, 5.09],
  ]
  for (const { bed, quad } of sections(k, street)) {
    bed(0.001, 'flags:#cfc0ae')
    quad(0.52, 0.735, 0.004, granite)
    quad(0.598, 0.666, 0.005, grille)
    quad(-2.08, -1.92, 0.005, granite)
  }
  cover(k, [141, -117], [146.1, -102], 0.64, -0.79, 0.058)
  const place: Row[] = [
    [162.7, -72.34, 4, 6.74],
    [167.1, -70.97, 2.93, 3.68],
    [172.77, -63.67, 2.91, 1.88],
    [181.44, -52.31, 3.19, 1.81],
    [186.69, -45.74, 5.14, 3.54],
  ]
  for (const { bed } of sections(k, place)) bed(0.008, 'flags:#d6c8b6')
  for (const { bed, quad } of sections(k, [
    [135.61, -41.23, 3.4, 2.74],
    [139.97, -34.26, 1.6, 3.06],
    [154.89, -11.12, 2.76, 3.6],
  ])) {
    bed(0.003, 'herringbone:#afa8a4')
    quad(-1.03, -0.87, 0.006, 'setts:#aba08d')
    quad(-0.99, -0.89, 0.007, grille)
  }
  cover(k, [135.8, -41.06], [154, -11.73], 0.47, 0.04)
}

// Peas Hill North. The theatre loading bays are on the OTHER side of Ark,
// south of this walk. Here the York stone runs past both church passages.
// https://greatercambridgeplanning.org/media/0aqbabor/peas-hill.pdf pp 1-3
// https://www.cambridge.gov.uk/media/ugvccmwt/guildhall-02-720x480.jpg
const peasCycles = [
  -109.56, -107.91, -106.61, -105.28, -103.72, -98.82, -97.23, -95.92, -94.72, -93.36, -90.27, -89.09, -84.8,
  -83.23, -81.75, -79.84,
]
const rackX = (z: number) => 94.209 + (z + 88) * 0.092
function peas(k: Kit) {
  for (const { bed, quad } of sections(k, [
    [90.46, -118.8, 6.9, 6.48],
    [88.89, -108.44, 8.8, 7.48],
    [89.07, -90.83, 8.98, 7.97],
    [91.18, -64.75, 9.46, 9.62],
  ])) {
    bed(0.007, 'york:#d6c9b6', 0.92)
    for (const s of [-1, 1]) {
      quad(s * 2.574, s * 2.67, 0.009, grille)
      quad(s * 2.67, s * 2.935, 0.009, 'flags:#9e9385')
    }
  }
  for (const f of [0.167, 0.382, 0.745]) cover(k, [89, -110], [91.18, -64.75], f, 0.831, 0.007)
  peasCycles.forEach((z, i) => {
    k.at(rackX(z), 0.007, z, 1.486, () => {
      for (const s of [-1, 1]) k.cyl(0, 0.391, s * 0.477, 0.028, 0.028, 0.781, iron)
      k.box(0, 0.771, 0, 0.058, 0.058, 0.987, iron)
      k.at(0.213, 0, 0.008, i % 2 ? 0.191 : -0.111, () =>
        bicycle(k, ['#334947', '#534c41', '#46434a', '#704533'][i % 4], i % 5 === 1)
      )
    })
  })
  // Overlooking the Guildhall entrance is a continuous verdigris balcony.
  k.at(96.27, 0, -108.31, yawOf([96.27, -108.31], [100.22, -66.94]), () => {
    const rail = 'metal:#536c63'
    k.box(25.57, 3.871, 0.473, 26.8, 0.149, 1.053, rail)
    for (const y of [4.086, 4.911]) k.box(25.57, y, 0.974, 26.81, 0.056, 0.057, rail)
    for (let i = 0; i < 162; i++) k.box(12.21 + i * 0.166, 4.441, 0.974, 0.029, 0.922, 0.029, rail)
    for (let i = 0; i < 10; i++) k.box(12.42 + i * 2.91, 3.711, 0.618, 0.113, 0.129, 0.815, rail, 0.271)
    for (const [u, v] of [
      [28.851, 3.48],
      [38.327, 2.79],
    ]) {
      k.box(u, 1.781, 0.238, v, 3.558, 0.291, 'stone:#bfaf96')
      k.box(u, 1.511, 0.395, v - 0.607, 3.021, 0.066, '#352e28')
      for (const s of [-1, 1]) {
        const x = u + s * (v - 0.718) * 0.25
        k.box(x, 1.478, 0.446, (v - 0.742) / 2, 2.917, 0.064, '#443d37')
        for (const y of [0.496, 1.376, 2.384]) k.box(x, y, 0.487, (v - 0.991) / 2, 0.699, 0.039, '#332e2a')
      }
    }
    k.sign(28.851, 3.312, 0.39, 1.855, 0.252, 'THE GUILDHALL', '#baaa93', '#453c34', 0, { border: false })
    k.sign(28.851, 3.121, 0.39, 1.114, 0.131, 'PEAS HILL', '#baaa93', '#453c34', 0, { border: false })
    k.sign(31.96, 1.907, 0.324, 1.466, 0.307, 'TOURIST INFORMATION', '#282b2b', '#f6f2e7', 0, { border: false })
  })
}

// Church Walk has a grey paver path, a lighter apron below the shopping
// arcade and cast-iron posts by the side of the church.
// https://theedkins.co.uk/jo/walks/lanes.htm#andrew
function churchWalk(k: Kit) {
  const rows: Row[] = [
    [317.48, -108.715, 2.109, 1.746],
    [309.53, -105.21, 4.61, 2.25],
    [307.25, -104.16, 3.11, 2.14],
    [296.1, -101.11, 3.65, 2.1],
    [292.4, -100.1, 2.68, 1.94],
    [275.09, -95.19, 2.62, 1.74],
  ]
  for (const { bed, a, b, quad } of sections(k, rows)) {
    // St Andrew's broad sidewalk rises to 26 mm and extends into this
    // mouth. Keep the inset above it, ending short of the traffic kerb.
    bed(0.007, grey)
    if (a.along > 0) quad(1.349, 1.57, 0.033, granite)
    if (a.along >= 20) continue
    // The church-side blocks run at right angles to the ironwork. Turn
    // the diagonal herringbone scan through 45° and carry its phase over
    // the bend. https://theedkins.co.uk/jo/walks/laandrew2b.jpg
    const left = -1.838,
      right = a.along === 0 ? 1.694 : 1.349
    const uv = (u: number, v: number): Vec2 => [(u - v) * Math.SQRT1_2, (u + v) * Math.SQRT1_2]
    const p = a.point(left, 0.031),
      q = a.point(right, 0.031)
    const r = b.point(right, 0.031),
      s = b.point(left, 0.031)
    const greyBlock = 'herringbone:#dee6db'
    k.tri(p, q, r, greyBlock, [uv(left, a.along), uv(right, a.along), uv(right, b.along)])
    k.tri(p, r, s, greyBlock, [uv(left, a.along), uv(right, b.along), uv(left, b.along)])
    if (a.along === 0) quad(1.694, 2.03, 0.029, 'flags:#c8b9a1', 0.029, 1.694, 2.03, 3.17)
  }
  // A rail unites the cast posts, parallel to the walk rather than skewed
  // across the path. Leave the eastern end free for pedestrians to cross.
  k.at(318.6, 0.008, -111.21, -2.721, () => {
    k.box(5.52, 0.051, 0, 6.94, 0.102, 0.268, 'stone:#bdb6a5')
    // One soldier course, tight against the 134 mm half-width plinth.
    k.box(5.52, 0.025, -0.238, 6.94, 0.002, 0.208, '#655f58')
    for (let i = 0; i < 69; i++)
      k.box(
        2.05 + ((i + 0.5) * 6.94) / 69,
        0.027,
        -0.238,
        0.097,
        0.004,
        0.202,
        i % 3 ? 'stone:#bab3a7' : 'stone:#aba79d'
      )
    for (const y of [0.203, 0.844]) k.box(5.52, y, 0, 6.75, 0.058, 0.047, iron)
    for (let i = 0; i < 5; i++) {
      const t = 2.15 + i * 1.685
      k.cyl(t, 0.494, 0, 0.057, 0.075, 0.822, iron)
      k.cyl(t, 0.913, 0, 0.088, 0.084, 0.055, iron)
      k.ball(t, 1.012, 0, 0.095, 0.106, 0.095, iron)
    }
    for (let i = 0; i < 8; i++) {
      k.ball(6.98 + i * 0.279, 0.289, 0.333, 0.268, 0.335, 0.327, 'grass:#567341')
      k.at(6.98 + i * 0.279, 0.532, 0.169, Math.PI, () =>
        spray(k, 0, 0, 0, 0.283, i % 2 ? '#eeb93f' : undefined)
      )
    }
  })
}

// St Tibb's Row follows the Hilton basement, not the centre of the road.
// Offsets measured out from that wall through the ramp, the narrow island,
// and finally to the kerb at the Grand Arcade service wall. References for
// both directions are m19 and m20 in tools/streets/market.json.
const hotel: Row[] = [
  [296.33, 32.2, 8.05, 0],
  [318.71, 59.1, 8.41, 0],
  [320.19, 61.13, 8.78, 0],
  [321.63, 63.795, 8.77, 0],
  [325.128, 71.261, 8.69, 0],
  [326.86, 74.96, 8.528, 0],
  [327.336, 75.981, 8.448, 0],
]
const rampEnd = 4
const rampRun = hotel
  .slice(1, rampEnd + 1)
  .reduce((n, [x, z], i) => n + Math.hypot(x - hotel[i][0], z - hotel[i][1]), 0)
const step = (u: number) => Math.min(1.218, 0.041 + Math.max(0, rampRun - u) * 0.068)
const island = -1.938
const radius = 0.314
const yellow = 'marking:#d7b653'
const concrete = 'plaster:#bcb7ab'
const guardRail = 'metal:#bcbfc4'

export const marketFurniture: { pos: Vec2; r: number; h: number }[] = []
function obstacle(x: number, z: number, r: number, h: number) {
  marketFurniture.push({ pos: [x, z], r, h })
}
for (const [x, z] of eastCycles) obstacle(x, z, 0.537, 1.121)
export const terrace = [150.28, -123.94, 0.119] as const
for (let i = 0; i <= 12; i++)
  for (const v of [0.958, 1.701]) {
    const t = 0.31 + i * 0.584,
      c = Math.cos(terrace[2]),
      s = Math.sin(terrace[2])
    obstacle(terrace[0] + t * c + v * s, terrace[1] - t * s + v * c, 0.438, 1.079)
  }
for (const [t, v, r] of [
  [0.97, -1.28, 0.516],
  [4.81, -0.529, 0.512],
  [2.389, -0.521, 0.364],
  [3.129, -0.521, 0.364],
  ...Array.from({ length: 7 }, (_, i) => [-2.12 + i * 0.656, -2.268, 0.678]),
])
  obstacle(137.65 + t * 0.552 - v * 0.834, -38.01 + t * 0.834 + v * 0.552, r, 1.128)
obstacle(126.31, -192.215, 0.143, 1.06)
obstacle(120.41, -199.86, 0.142, 1.01)
obstacle(122.35, -196.24, 0.142, 1.01)
obstacle(105.782, -197.811, 0.12, 3.92)
for (let i = 0; i < 4; i++)
  for (let j = 0; j < 3; j++) obstacle(125.517 + i * 0.562, -195.337 - j * 0.458, 0.381, 0.982)
for (const z of peasCycles) for (const d of [-0.583, 0, 0.583]) obstacle(rackX(z) + d, z, 0.303, 1.105)
// The two surveyed Petty Cury arms of Lion Yard. Keep the pedestrian
// corridor clear between the arcade piers and the opposite shop doors.
for (const [x, z, u, v, n] of [
  [151.25, -114.72, 193.79, -126.6, 8],
  [199.93, -128.53, 261.15, -149.29, 12],
]) {
  const angle = yawOf([u, v], [x, z])
  for (let i = 0; i <= n; i++)
    obstacle(
      x + ((u - x) * i) / n + 0.842 * Math.sin(angle),
      z + ((v - z) * i) / n + 0.842 * Math.cos(angle),
      0.324,
      3.422
    )
}
obstacle(lampPoint[0], lampPoint[1], 0.128, 4.422)
obstacle(...garagePoint(garageSplitter.u, garageSplitter.v), garageSplitter.r, 2.4)
for (let i = 0; i < rampEnd; i++) {
  const [x, z] = hotel[i],
    [X, Z] = hotel[i + 1]
  const d = Math.hypot(X - x, Z - z)
  for (let t = 0.38; t < d; t += 0.733) {
    // Keep feet out of the raised base of the walkway too.
    const v = 1.109
    obstacle(x + ((X - x) * t + (Z - z) * v) / d, z + ((Z - z) * t - (X - x) * v) / d, 1.121, 2.486)
  }
}
for (let i = 0; i <= 12; i++) {
  const t = 2.15 + (i * 1.685) / 3
  obstacle(318.6 - 0.913 * t, -111.21 + 0.408 * t, 0.083, 1.036)
}
obstacle(53.68, -71.79, 0.118, 3.418)
for (const z of [-72.4, -72.08, -71.76]) obstacle(53.415, z, 0.17, 1.4)
for (const [x, z, yaw] of laneCycles)
  for (const t of [-0.566, 0, 0.566]) obstacle(x + Math.sin(yaw) * t, z + Math.cos(yaw) * t, 0.227, 1.073)
for (let i = 0; i < 9; i++) {
  const t = 3.55 + i * 1.67
  obstacle(
    153.1 + Math.cos(0.921) * t + Math.sin(0.921) * 3.62,
    -52.6 + Math.sin(0.921) * t - Math.cos(0.921) * 3.62,
    0.077,
    0.94
  )
}
marketFurniture.push(...hobsonBins, ...cycleCourt)
for (let i = 0; i < 22; i++) {
  const x = 47.23 + i * 1.418
  for (const t of [-0.577, 0, 0.577]) {
    const yaw = 0.087 + 0.432 * Math.sin(i * 2.19)
    obstacle(
      x + 0.141 + t * Math.sin(yaw),
      -127.951 - (x - 46.06) * 0.0868 + 0.095 * Math.sin(i * 1.4) + t * Math.cos(yaw),
      0.259,
      1.079
    )
  }
}

function tibb(k: Kit) {
  for (const { a, b, d, quad, outer } of sections(k, hotel)) {
    quad(-7.142, 0, -0.006, 'asphalt:#a9a59f')
    quad(-7.151, -7.062, -0.005, 'stone:#746f68')
    quad(-7.153, -7.142, 0.069, granite, -0.006)
    quad(-7.376, -7.153, 0.069, 'flags:#d0ccc2')
    outer(-1, 7.376, 0.068, 'flags:#bcb7a9')
    for (const t of [-6.865, -6.686]) quad(t, t + 0.083, -0.002, yellow)
    // Broken centre line is measured over the whole curve. Trim where
    // the stripe crosses a join, rather than leaving a new dash there.
    const pitch = 3.719
    for (let u = Math.floor(a.along / pitch) * pitch; u < b.along; u += pitch) {
      const start = Math.max(a.along, u),
        end = Math.min(b.along, u + 1.768)
      if (end <= start) continue
      const v = a.point(-4.647, 0),
        w = b.point(-4.647, 0)
      const f = ((start + end) / 2 - a.along) / d
      const dx = w[0] - v[0],
        dz = w[2] - v[2]
      k.box(
        v[0] + dx * f,
        -0.003,
        v[2] + dz * f,
        ((end - start) * Math.hypot(dx, dz)) / d,
        0.004,
        0.098,
        'marking:#e2e0d7',
        0,
        Math.atan2(-dz, dx)
      )
    }
    if (a.along >= rampRun - 0.01) continue
    for (const t of [island - 0.542, island - 0.732]) quad(t, t + 0.078, -0.002, yellow)

    // The ramp falls to the pavement near Downing Street. The tapered
    // retaining wall is carried down to the asphalt, with a rail above it.
    function strip(l: number, r: number, from: number, to: number, m: string, bottom?: number) {
      const p = a.point(l, bottom ?? from),
        q = a.point(r, from),
        t = b.point(l, bottom ?? to),
        v = b.point(r, to)
      // Use height as the second UV on near-vertical retaining walls.
      const a1: Vec2 = [a.along, bottom ?? l],
        a2: Vec2 = [a.along, bottom === undefined ? r : from]
      const b1: Vec2 = [b.along, bottom ?? l],
        b2: Vec2 = [b.along, bottom === undefined ? r : to]
      k.tri(p, q, t, m, [a1, a2, b1])
      k.tri(q, t, v, m, [a2, b1, b2])
    }
    const y = step(a.along),
      Y = step(b.along)
    strip(island + radius, 0, y, Y, 'flags:#c4bfb9')
    strip(island - radius, island + radius, y + 0.099, Y + 0.099, concrete)
    for (const s of [-1, 1]) {
      const u = island + s * radius
      strip(u, u + s * 0.012, y + 0.103, Y + 0.103, 'plaster:#cbc7bf', -0.007)
      strip(u, u - s * 0.083, y + 0.113, Y + 0.113, 'stone:#ded7c7')
    }
    const u = a.point(island, y),
      v = b.point(island, Y)
    rampRails(k, u, v, guardRail)
    const count = Math.ceil(d / 1.786)
    const angle = Math.atan2(u[2] - v[2], v[0] - u[0])
    for (let j = 0; j < count * 8; j++) {
      const f = j / (count * 8),
        x = u[0] + f * (v[0] - u[0]),
        z = u[2] + f * (v[2] - u[2])
      const off = y + f * (Y - y)
      if (j % 8 === 0) {
        k.box(x, off + 0.138, z, 0.201, 0.117, 0.179, guardRail, 0, angle)
        if (off + (Y - y) / count > 0.317)
          k.at(x, 0, z, angle, () => {
            // Exposed concrete beam with regularly spaced supports below
            // the Hilton walk. Stop short of the sloping island nose.
            const bay = Math.hypot(u[0] - v[0], u[2] - v[2]) / count
            const dy = (Y - y) / count
            const height = off - 0.304
            k.box(bay / 2, height / 2, -0.328, bay, height, 0.024, 'metal:#222122')
            for (const t of [0.104, 0.604]) {
              k.box(t * bay, height / 2, -0.407, 0.232, height, 0.149, 'plaster:#6f6b64')
              k.box(t * bay, height / 2, -0.486, 0.192, height, 0.018, 'metal:#414345')
            }
            k.box(
              bay / 2,
              off - 0.097 + dy / 2,
              -0.406,
              Math.hypot(bay, dy),
              0.417,
              0.193,
              concrete,
              0,
              0,
              Math.atan2(dy, bay)
            )
          })
      }
      k.cyl(
        x,
        off + (j % 8 ? 0.755 : 0.686),
        z,
        j % 8 ? 0.012 : 0.039,
        j % 8 ? 0.012 : 0.039,
        j % 8 ? 0.936 : 1.163,
        guardRail,
        6
      )
    }
  }
  const [x, z] = hotel[rampEnd]
  const a: Vec2 = [hotel[rampEnd - 1][0], hotel[rampEnd - 1][1]]
  k.at(x, 0, z, yawOf(a, [x, z]), () => {
    k.cyl(0, 0.067, island, radius, radius, 0.138, concrete, 20)
    k.cyl(0, 0.698, island, 0.041, 0.041, 1.178, guardRail, 8)
    for (const r of [0.501, 0.691]) {
      for (let i = 0; i < 18; i++) {
        const phi = ((i - 8.5) * Math.PI) / 18
        k.box(
          r * Math.cos(phi),
          -0.003,
          island + r * Math.sin(phi),
          r * 0.179 + 0.016,
          0.004,
          0.081,
          yellow,
          0,
          -phi - Math.PI / 2
        )
      }
      k.box(-0.901, -0.003, island + r, 1.802, 0.004, 0.079, yellow)
    }
  })
  const [a0, a1, a2] = axis('w41189619')
  cover(k, a0, a1, 0.589, -1.518, -0.006)
  cover(k, a1, a2, 0.279, -0.081, -0.006)
  k.at(hotel[0][0], 0, hotel[0][1], yawOf(a0, a1), () => {
    // The short drain spans the middle of the lane. End the longer one
    // at the island's foot, keeping its far end beside the opposite kerb.
    for (const [x, z, length, bars] of [
      [13.118, -4.681, 2.166, 40],
      [14.62, -4.753, 4.77, 89],
    ]) {
      plate(k, x, 0.0005, z, 0.168, length, 'metal:#343333')
      for (let j = 0; j < bars; j++)
        plate(k, x, 0.0045, z + ((j + 0.5) / bars - 0.5) * length, 0.134, 0.021, 'metal:#695f58')
    }
  })
}

// The council appraisal records a red cycle lane. By October 2024 the
// approach from Wheeler Street had a block inset and patchy asphalt.
const cornBins = [
  ...Array.from({ length: 5 }, (_, i) => [165.17 + i * 0.843, -44.24 + i * 1.112, -0.922] as const),
  ...Array.from({ length: 2 }, (_, i) => [246.03 + i * 1.067, 68.35 + i * 0.893, -0.697] as const),
]
for (const [x, z, t] of cornBins)
  for (const u of [-0.332, 0.332]) obstacle(x + u * Math.cos(t), z - u * Math.sin(t), 0.507, 1.36)
for (const u of [0.72, 12.15])
  obstacle(
    240.27 + u * Math.cos(0.697) + 3.36 * Math.sin(0.697),
    57.98 + u * Math.sin(0.697) - 3.36 * Math.cos(0.697),
    0.083,
    2.37
  )

const hilton: Row = [240.27, 57.98, 5.92, 4.21],
  bend: Row = [275.23, 87.24, 4.73, 7.01]

// The Hilton return is too short for a rectangular verge. Share the
// actual kerb mitres and the ends of the two Downing Street pavements.
// The back corners and falls are estimates from the mapped walls.
type Edge = (offset: number, y: number) => Vec
export function downingTurn(k: Kit, [mouth, elbow, wall]: Edge[], east: boolean, width: number) {
  const a = mouth(0.135, 0.043),
    b = elbow(0.135, 0.042),
    c = wall(0.135, 0.041),
    far = mouth(width, 0.032),
    rear = wall(east ? 1.57 : 5.76, east ? 0.01 : 0.011)
  const paving = east ? 'flags:#c2b8ab' : 'asphalt:#b3a18e'
  const face = (p: Vec, q: Vec, r: Vec) => (east ? k.tri(p, q, r, paving) : k.tri(p, r, q, paving))
  face(a, far, b)
  if (east) {
    const pier: Vec = [286.14, 0.011, 91.36]
    face(b, far, pier)
    face(b, pier, rear)
  } else {
    face(b, far, rear)
    face(far, [272.02, 0.032, 99], rear)
  }
  face(b, rear, c)
  // Finish on the same cross section as the last straight panel below.
  const yaw = yawOf([hilton[0], hilton[1]], [bend[0], bend[1]])
  const end = (d: number, y: number): Vec => [bend[0] + d * Math.sin(yaw), y, bend[1] + d * Math.cos(yaw)]
  const back = east ? end(-bend[2], 0.01) : end(bend[3], 0.011)
  face(c, rear, back)
  face(c, back, end(east ? -3.095 : 3.095, 0.041))
}

function cornExchange(k: Kit) {
  // Cut the 10.99 m garage exit into the slope between the two signs
  // (survey m03). A level slab here would cut through the ground.
  const corner = hilton
  function station(distance: number): Row {
    const t = distance / Math.hypot(bend[0] - corner[0], bend[1] - corner[1])
    const at = (i: number) => corner[i] + t * (bend[i] - corner[i])
    return [at(0), at(1), at(2), at(3)]
  }
  const exit = station(0.945)
  const rows: Row[] = [
    [153.1, -52.6, 6.21, 2.98],
    [158.67, -45.28, 7.99, 2.49],
    [163.72, -38.62, 7.99, 3.11],
    [168.74, -32, 8.48, 3.18],
    [172.57, -26.94, 8.75, 3.59],
    [178.03, -20.02, 9.5, 4.29],
    [186.19, -9.68, 9.6, 5.01],
    [190.18, -4.62, 8.42, 5.52],
    [194.87, 1.79, 7.42, 7.52],
    [218.52, 34.15, 7, 7.28],
    [227.62, 46.13, 6.58, 6.55],
    // Retain the short turn of w3993051 at the service lane.
    [238.42, 56.44, 6.01, 4.53],
    corner,
    exit,
    station(11.935),
    bend,
  ]
  const white = 'marking:#ded8c7'
  for (const { a, b, d, quad, outer, row } of sections(k, rows)) {
    function skip(offset: number, period: number, span: number, paint = white) {
      const p = a.point(offset, 0),
        q = b.point(offset, 0)
      const yaw = Math.atan2(p[2] - q[2], q[0] - p[0])
      for (let u = Math.ceil(a.along / period) * period; u < b.along; u += period) {
        const f = (u - a.along) / d
        k.box(p[0] + (q[0] - p[0]) * f, 0.005, p[2] + (q[2] - p[2]) * f, span, 0.004, 0.098, paint, 0, yaw)
      }
    }
    if (a.along < 60) {
      // The wall diverges slightly from the road. Leave 1.2 m between
      // wall and kerb so that the path clears the stone pier bases.
      const kerb = (t: number) => Math.min(2.905, 0.635 + t * 0.0475)
      const p = kerb(a.along),
        q = kerb(b.along)
      quad(-1.72, p, -0.007, 'asphalt:#b7b3ae', -0.007, -1.72, q)
      for (const u of [0.218, 0.34])
        quad(p - u - 0.026, p - u + 0.026, 0.001, yellow, 0.001, q - u - 0.026, q - u + 0.026)
      quad(p, p + 0.015, -0.006, 'stone:#887e72', 0.041, q, q + 0.015)
      quad(p + 0.015, p + 0.147, 0.041, 'stone:#bdb5a9', 0.041, q + 0.015, q + 0.147)
      quad(p + 0.147, p + 0.948, 0.037, 'flags:#c7c1b8', 0.037, q + 0.147, q + 0.948)
      quad(p + 0.948, a.right + 0.08, 0.038, 'cobble:#817871', 0.038, q + 0.948, b.right + 0.08, 1.55)
      quad(
        -2.92,
        -1.72,
        -0.005,
        a.along < 25 ? 'cobble:#b5a897' : 'asphalt:#8e8b84',
        -0.005,
        -2.92,
        -1.72,
        1.42
      )
      quad(-2.932, -2.92, 0.042, 'stone:#877f72', -0.005)
      quad(-3.099, -2.932, 0.042, 'stone:#c5beb1')
      outer(-1, 3.099, 0.03, 'cobble:#b3a89c')
      for (const u of [3.236, 3.622, 4.387, 5.124]) quad(-u - 0.172, -u, 0.032, 'cobble:#b07c6e')
      skip(-1.72, 2.12, 0.962)
      continue
    }
    // The mitred 46 mm kerb ends 3.105 m from the axis. Allow 10 mm
    // of overlap at the bend and keep the original wall heights.
    const garage = row[0] >= corner[0]
    outer(-1, 3.095, 0.041, row === exit ? 'asphalt:#88817a' : 'flags:#c2b8ab', 0.01)
    outer(1, 3.095, 0.041, garage ? 'asphalt:#b3a18e' : 'flags:#c9bfaf', 0.011)
    quad(-2.88, -1.72, 0.003, 'asphalt:#a7a39e')
    if (garage) {
      quad(-1.761, -1.662, 0.004, white)
      skip(0.372, 3.12, 1.41, 'marking:#bbb5a8')
    } else if (a.along < 63) skip(-1.72, 2.12, 0.962)
  }
  // The dashed crossing abuts the garage exit below the Hilton arcade.
  k.at(corner[0], 0, corner[1], -0.697, () => {
    for (let i = 0; i < 11; i++) k.box(1.38 + 0.973 * i, 0.006, -2.64, 0.504, 0.004, 0.112, white)
    for (const x of [0.72, 12.15]) {
      k.cyl(x, 1.17, -3.36, 0.045, 0.054, 2.336, iron, 10)
      k.cyl(x, 2.082, -3.36, 0.285, 0.285, 0.069, '#b72222', 24, 0, 0, Math.PI / 2)
      k.box(x + 0.037, 2.082, -3.36, 0.015, 0.086, 0.407, '#f3f0e1')
    }
  })
  for (const [x, z, yaw] of cornBins)
    k.at(x, 0.03, z, yaw, () => {
      for (const s of [-1, 1])
        for (const v of [-1, 1]) {
          k.cyl(s * 0.455, 0.084, v * 0.298, 0.083, 0.083, 0.048, iron, 10, 0, 0, Math.PI / 2)
          k.box(s * 0.455, 0.156, v * 0.298, 0.063, 0.137, 0.088, '#585659')
        }
      k.box(0, 0.724, 0, 1.198, 1.067, 0.866, '#29292b')
      k.box(0, 1.232, 0, 1.286, 0.115, 0.947, '#1b1b1d')
      k.box(0, 1.326, 0, 1.258, 0.095, 0.931, '#ba3528')
      for (const side of [-1, 1]) {
        k.box(side * 0.618, 0.993, 0, 0.083, 0.052, 0.529, iron)
        k.sign(
          0,
          0.879,
          side * 0.435,
          0.466,
          0.128,
          'GENERAL WASTE',
          '#e6e4da',
          '#242427',
          side < 0 ? Math.PI : 0
        )
      }
    })
  k.at(153.1, 0, -52.6, -0.921, () => {
    for (let i = 0; i < 9; i++) {
      const x = 3.55 + i * 1.67
      k.cyl(x, 0.446, -3.62, 0.055, 0.078, 0.884, 'metal:#282928')
      for (const y of [0.71, 0.79]) k.cyl(x, y, -3.62, 0.064, 0.066, 0.04, '#e6ac3c')
      k.ball(x, 0.883, -3.62, 0.061, 0.049, 0.061, iron)
    }
  })
  cover(k, [240.27, 57.98], [275.23, 87.24], 0.36, 0.495, -0.008)
}
export function marketLanes(k: Kit) {
  marysPassage(k)
  edwardsPassage(k)
  hobsons(k)
  guildhall(k)
  peas(k)
  churchWalk(k)
  tibb(k)
  cornExchange(k)
}
