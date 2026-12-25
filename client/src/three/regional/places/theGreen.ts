import { ShapeUtils, Vector2 } from 'three'
import { rng } from '../../../art/pixel'
import type { Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { cycleStand, pave } from '../placeParts'
import type { Place } from '../placePainters'
import plan, {
  beds,
  benches,
  bins,
  blocks,
  bollards,
  hoops,
  lamps,
  lawnEdge,
  origin,
  turn,
  wall,
} from './plans/theGreen'

// The Green and Third Nature, the lawn of fifteen trees by Troika (2024).
//
// Beds, paths and trees follow the map. Paving, kerbs, seats, bins, lights and
// planting follow the high views by Angus Mill (June 2024, on the Contemporary Art
// Society and Max Goelitz pages), Blakedown Landscapes' pictures (May 2024) and
// Jestico + Whiles' view of the avenue corner (2025). Troika and Blakedown state
// the species, the 9 m squares, the 100 mm marble setts and the steel rings.
//
// Estimates: furniture positions to about 1 m, tree heights and crowns, strip and
// ring widths, and the mix of perennials. The lawn is modelled at the level of the
// 2019 survey, without the later low mounds.

const resin = 'aggregate:#fbe0b4',
  slab = 'flags:#ffe8c0',
  kerb = 'marking:#d3cdbf',
  concrete = 'plaster:#fbf5e8',
  setts = 'flags:#efece5',
  marble = 'marking:#efece4',
  corten = 'metal:#95573a',
  grey = 'matte:#62686d',
  steel = 'metal:#c3c7c8',
  cover = 'grass:#cbe58f'

const onPlaza = (k: Kit, paint: () => void) => k.at(origin[0], 0, origin[1], turn, paint)

/** A flat band along a line. Each piece runs past its corners to close them. */
function strip(k: Kit, line: Vec2[], width: number, y: number, finish: string) {
  terrain(k, () =>
    line.slice(1).forEach(([x, z], i) => {
      const [u, v] = line[i],
        d = Math.hypot(x - u, z - v),
        a = ((x - u) / d) * (width / 2),
        b = ((z - v) / d) * (width / 2)
      k.convexGround(
        [
          [u - a + b, v - b - a],
          [u - a - b, v - b + a],
          [x + a - b, z + b + a],
          [x + a + b, z + b - a],
        ],
        y,
        finish
      )
    })
  )
}
/** Paving with its courses along the plaza, or turned to follow a wall. */
function lay(k: Kit, outline: Vec2[], y: number, finish: string, spin = 0) {
  const [c, s] = [Math.cos(spin), Math.sin(spin)],
    ring = outline.map(([x, z]) => new Vector2(x, z))
  terrain(k, () => {
    for (const face of ShapeUtils.triangulateShape(ring, [])) {
      const [a, b, d] = face.map((i) => outline[i])
      const down = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]) > 0
      const points = down ? [a, d, b] : [a, b, d]
      const [p, q, r] = points.map(([x, z]): [number, number, number] => [x, y, z])
      k.tri(
        p,
        q,
        r,
        finish,
        points.map(([x, z]): Vec2 => [x * c - z * s, -x * s - z * c])
      )
    }
  })
}
/** The same outline moved inwards by a distance in metres. */
function inset(points: Vec2[], by: number) {
  const area = points.reduce((sum, [x, z], i) => {
    const [u, v] = points[(i + 1) % points.length]
    return sum + x * v - u * z
  }, 0)
  const normals = points.map(([x, z], i): Vec2 => {
    const [u, v] = points[(i + 1) % points.length],
      d = Math.hypot(u - x, v - z) * Math.sign(area)
    return [(z - v) / d, (u - x) / d]
  })
  return points.map(([x, z], i): Vec2 => {
    const [a, b] = normals[(i || points.length) - 1],
      [c, d] = normals[i],
      t = by / (1 + a * c + b * d)
    return [x + (a + c) * t, z + (b + d) * t]
  })
}

/** A flat border centred on a closed outline, mitred at the corners. */
function edging(k: Kit, outline: Vec2[], width: number, y: number, finish: string) {
  const [inner, outer] = [width / 2, -width / 2].map((by) => inset(outline, by))
  outline.forEach((_, i) => {
    const n = (i + 1) % outline.length
    pave(k, [inner[i], inner[n], outer[n], outer[i]], y, finish)
  })
}

const rect = (x: number, z: number, X: number, Z: number): Vec2[] => [
  [x, z],
  [x, Z],
  [X, Z],
  [X, z],
]

const plaza: Vec2[] = [
  [-52.4, 2],
  [-46.1, 2.2],
  [-44, -0.2],
  [-32.3, -0.6],
  [-25.3, -5.9],
  [-3.2, -5.1],
  [3.9, -4.9],
  [23.6, -4.3],
  [23.6, 0.1],
  [27.6, 0.4],
  [31.4, -2],
  [34, -5.8],
  [35.9, -15.7],
  [36.4, -22.1],
  [52.7, -20],
  [55.7, -19.1],
  [58.4, -18.8],
  [61.95, -17.8],
  [58.45, 9.1],
  [46.9, 9],
  [46.6, 8.6],
  [45.1, 10.1],
  [40.2, 10.7],
  [25.3, 11],
  [8.9, 20],
  [-29.9, 20.1],
  [-52.6, 19.6],
]
/** Pale blocks between the south wing and the lawn, and the slabs before the stair. */
const wallPath: Vec2[] = [
  [-27, -41.5],
  [-27.6, -36.6],
  ...lawnEdge.slice(1),
  [36.4, -22.1],
  [37.3, -21.9],
  [38.4, -33.1],
]
const oval: Vec2[] = [
  [50.9, 0.3],
  [52.6, -2.4],
  [53.8, -5],
  [54.4, -7.5],
  [53.5, -9.4],
  [51.5, -10.6],
  [49, -11.1],
  [46.9, -10.4],
  [44.5, -8.9],
  [43, -7],
  [42.3, -5.2],
  [42.1, -2.4],
  [42.4, 0.2],
]
/** Slabs between the beds, in line with those across the plaza. */
const bays: [west: number, east: number, north: number][] = [
  [-18.3, -11.4, -5.45],
  [-3.3, 3.8, -7.6],
  [17, 23.6, -7.3],
]

function paving(k: Kit) {
  pave(k, plaza, -0.028, resin)
  lay(k, wallPath, -0.028, setts, wall)
  lay(
    k,
    [
      [37.3, -21.6],
      [52.7, -19.8],
      [51.8, -13.2],
      [36.3, -15.2],
    ],
    -0.014,
    slab
  )
  strip(
    k,
    [
      [39.6, -21.2],
      [52.7, -19.7],
    ],
    0.4,
    -0.007,
    kerb
  )
  lay(
    k,
    [
      [-32.3, -0.7],
      [-25.4, 0.1],
      [-25.3, -5.8],
    ],
    -0.013,
    slab
  )
  for (const [w, e, n] of bays) {
    lay(k, rect(w, n, e, 0.1), -0.013, slab)
    lay(k, rect(w, 2.1, e, 6.8), -0.013, slab)
    for (const x of [w, e])
      strip(
        k,
        [
          [x, 2.25],
          [x, 6.65],
        ],
        0.3,
        -0.007,
        kerb
      )
    strip(
      k,
      [
        [w, -4.6],
        [w, n],
        [e, n],
        [e, -4.6],
      ],
      0.3,
      -0.007,
      kerb
    )
  }
  for (const [w, e] of [
    [-35.4, -26],
    [-17.6, -11.9],
    [-3.4, 3.1],
  ]) {
    lay(k, rect(w + 0.15, 9, e - 0.15, 16.4), -0.013, slab)
  }
}

/** The lawn squares lean a little from the plaza. Columns and rows count from the middle tree. */
const square = (column: number, row: number): Vec2 => [
  2.44 + 8.895 * column + 0.348 * row,
  -18.85 + 0.348 * column - 8.895 * row,
]
function edgeAt(x: number) {
  const i = Math.max(
    1,
    lawnEdge.findIndex(([u]) => u > x)
  )
  const [[a, b], [c, d]] = [lawnEdge[i - 1], lawnEdge[i]]
  return b + ((d - b) * (x - a)) / (c - a)
}
function lawn(k: Kit) {
  // Mown stripes of about a metre stay inside the squares.
  terrain(k, () => {
    for (let i = 0; i < 44; i += 2) {
      const [a, b] = [i, i + 1].map((n): [Vec2, Vec2] => {
        const c = -2.5 + (n * 5) / 44,
          far = square(c, 1.4)
        return [square(c, -1.5), [far[0], edgeAt(far[0]) + 0.1]]
      })
      k.convexGround([a[1], a[0], b[0], b[1]], -0.04, 'grass:#8dbb61')
    }
  })
  for (let c = -2.5; c < 3; c++) {
    const far = square(c, 1.4)
    strip(
      k,
      [square(c, -1.5), square(c, -0.5), square(c, 0.5), [far[0], edgeAt(far[0]) + 0.1]],
      0.33,
      -0.032,
      marble
    )
  }
  for (const r of [-1.5, -0.5, 0.5])
    strip(k, [square(-2.5, r), square(0, r), square(2.5, r)], 0.33, -0.032, marble)
  strip(k, lawnEdge, 0.3, -0.007, kerb)
}

/** A steel ring filled with white setts, and its two lights. */
function ring(k: Kit, x: number, z: number, i: number) {
  const at = (n: number, r: number, y: number): [number, number, number] => [
    x + r * Math.sin((n * Math.PI) / 10),
    y,
    z + r * Math.cos((n * Math.PI) / 10),
  ]
  terrain(k, () => {
    for (let n = 0; n < 20; n++) {
      k.tri([x, -0.026, z], at(n, 1, -0.026), at(n + 1, 1, -0.026), marble)
      for (const [r, y, R, Y] of [
        [1, 0.06, 0.985, -0.03],
        [1.02, 0.06, 1, 0.06],
        [1.02, -0.05, 1.02, 0.06],
      ]) {
        k.tri(at(n, r, y), at(n + 1, r, y), at(n + 1, R, Y), corten)
        k.tri(at(n, r, y), at(n + 1, R, Y), at(n, R, Y), corten)
      }
    }
    for (const s of [-1, 1]) {
      const [u, , v] = at(i * 3 + s * 4, 0.72, 0)
      k.cyl(u, -0.015, v, 0.08, 0.08, 0.05, 'metal:#54585a', 8)
      k.cyl(u, 0.013, v, 0.055, 0.055, 0.01, 'glass:#d9dccb', 8)
    }
  })
}

type Tuft = { blades: string[]; height: number; spread: number; flower?: string }
const sedge: Tuft = { blades: ['#86a850', '#6f9345', '#9aba60'], height: 0.78, spread: 0.42 }
const plume: Tuft = { blades: ['#d6bb8a', '#c5a675', '#a3a565'], height: 1.02, spread: 0.36 }
const leafy: Tuft = { blades: ['#64904a', '#78a356', '#577f42'], height: 0.66, spread: 0.38 }
const red: Tuft = { ...leafy, height: 0.84, flower: '#b8412a' }
const yellow: Tuft = { ...leafy, height: 0.8, flower: '#e6b531' }
const purple: Tuft = { ...leafy, height: 0.84, flower: '#8b6aa8' }
const white: Tuft = { ...leafy, height: 0.78, flower: '#ece8dc' }
const crimson: Tuft = { blades: ['#b0343f', '#94303a', '#6b9048'], height: 0.86, spread: 0.24 }

type P3 = [number, number, number]
function tuft(k: Kit, x: number, z: number, kind: Tuft, r: (n: number) => number) {
  const phase = r(6.28),
    size = 0.85 + r(0.35)
  for (let i = 0; i < 8; i++) {
    const a = phase + i * 2.4,
      stem = kind.flower && i % 2 === 0,
      out = kind.spread * size * (0.45 + r(0.75)) * (stem ? 0.7 : 1),
      h = kind.height * size * (stem || !kind.flower ? 1.15 - (0.45 * out) / kind.spread : 0.72),
      s = Math.sin(a),
      c = Math.cos(a),
      w = stem ? 0.012 : 0.05 + r(0.04),
      colour = kind.blades[i % kind.blades.length]
    const side = (t: number, y: number, half: number): P3 => [x + s * t + c * half, y, z + c * t - s * half]
    const left = side(0.06, 0, w),
      right = side(0.06, 0, -w),
      tip = side(out, h, stem ? w : 0)
    k.tri(right, left, tip, colour)
    k.tri(left, right, tip, colour)
    if (!stem || !kind.flower) continue
    // A stem keeps its width up to the flower head.
    const top = side(out, h, -w)
    k.tri(right, tip, top, colour)
    k.tri(right, top, tip, colour)
    const petal = (n: number): P3 => [
      x + s * out + 0.05 * Math.sin(n * 2.09),
      h - 0.015,
      z + c * out + 0.05 * Math.cos(n * 2.09),
    ]
    for (let n = 0; n < 3; n++) k.tri([x + s * out, h + 0.03, z + c * out], petal(n), petal(n + 1), kind.flower)
  }
}

const inside = (x: number, z: number, ring: Vec2[]) =>
  ring.reduce((odd, [a, b], i) => {
    const [c, d] = ring[(i + 1) % ring.length]
    return b > z !== d > z && x < a + ((z - b) * (c - a)) / (d - b) ? !odd : odd
  }, false)

/** Foliage with rounded shoulders, level with the ground at its edge. */
function mound(k: Kit, outline: Vec2[], height: number, slope: number, finish = cover) {
  const rings = [0, 0.4, 1].map((t) => inset(outline, slope * t)),
    levels = [-0.02, height * 0.72, height]
  terrain(k, () => {
    for (let j = 1; j < rings.length; j++)
      outline.forEach(([x, z], i) => {
        const n = (i + 1) % outline.length,
          d = Math.hypot(outline[n][0] - x, outline[n][1] - z),
          along: Vec2 = [(outline[n][0] - x) / d, (outline[n][1] - z) / d]
        // Lay the leaf pattern along each side, so that a steep one does not smear it.
        const face = (...corners: Vec2[]) => {
          const p = corners.map(([ring, m]): [number, number, number] => [
            rings[ring][m][0],
            levels[ring],
            rings[ring][m][1],
          ])
          const uv = p.map(([u, y, v]): Vec2 => [u * along[0] + v * along[1], y - u * along[1] + v * along[0]])
          k.tri(p[0], p[1], p[2], finish, uv)
        }
        face([j - 1, n], [j - 1, i], [j, i])
        face([j - 1, n], [j, i], [j, n])
      })
  })
  pave(k, rings[2], height, finish)
}

type Mix = (x: number, z: number, r: number) => Tuft
/** Ground cover with taller plants through it. The seed keeps them in place on a return visit. */
function planting(k: Kit, outline: Vec2[], seed: number, mix: Mix) {
  mound(k, outline, 0.32, 0.7)
  const r = rng(seed),
    edge = inset(outline, 0.2),
    xs = outline.map(([x]) => x),
    zs = outline.map(([, z]) => z)
  for (let x = Math.min(...xs) + 0.3; x < Math.max(...xs); x += 0.59)
    for (let z = Math.min(...zs) + 0.3; z < Math.max(...zs); z += 0.59) {
      const u = x + r(0.5) - 0.25,
        v = z + r(0.5) - 0.25,
        kind = mix(u, v, r(1))
      if (inside(u, v, edge)) rigid(k, k.ground(u, v), () => tuft(k, u, v, kind, r))
    }
}
function bed(k: Kit, outline: Vec2[], seed: number, mix: Mix) {
  edging(k, outline, 0.3, -0.007, kerb)
  planting(k, inset(outline, 0.13), seed, mix)
}

function bench(k: Kit, x: number, z: number, spin: number) {
  // A cast block with rounded ends and top edges, on a recessed foot.
  const corner = (inset: number): Vec2[] =>
    [0, 1, 2, 3].flatMap((q) =>
      [0, 1, 2].map((n): Vec2 => {
        const a = ((q + n / 2) * Math.PI) / 2,
          s = [1, -1, -1, 1][q],
          t = [1, 1, -1, -1][q]
        return [s * 1.63 + Math.cos(a) * (0.12 - inset), t * 0.28 + Math.sin(a) * (0.12 - inset)]
      })
    )
  rigid(k, k.ground(x, z), () =>
    k.at(x, 0, z, spin, () => {
      k.box(0, 0.02, 0, 3.3, 0.12, 0.6, 'matte:#55524c')
      const rings: [Vec2[], number][] = [
        [corner(0.02), 0.07],
        [corner(0), 0.1],
        [corner(0), 0.41],
        [corner(0.05), 0.46],
      ]
      for (let j = 1; j < rings.length; j++)
        for (let i = 0; i < 12; i++) {
          const n = (i + 1) % 12,
            [p, y] = rings[j - 1],
            [q, Y] = rings[j]
          k.tri([p[n][0], y, p[n][1]], [p[i][0], y, p[i][1]], [q[i][0], Y, q[i][1]], concrete)
          k.tri([p[n][0], y, p[n][1]], [q[i][0], Y, q[i][1]], [q[n][0], Y, q[n][1]], concrete)
        }
      const lid = rings[3][0]
      for (let i = 2; i < 12; i++)
        k.tri(
          [lid[0][0], 0.46, lid[0][1]],
          [lid[i][0], 0.46, lid[i][1]],
          [lid[i - 1][0], 0.46, lid[i - 1][1]],
          concrete
        )
    })
  )
}

function bin(k: Kit, x: number, z: number, panel: string, badge: string) {
  rigid(k, k.ground(x, z), () =>
    k.at(x, 0, z, Math.PI / 2, () => {
      k.box(0, 0.6, 0, 0.6, 1.2, 0.46, grey)
      k.box(0, 1.23, 0, 0.64, 0.05, 0.5, 'metal:#8c9193')
      for (const s of [-1, 1]) {
        k.box(0, 0.55, s * 0.235, 0.5, 0.92, 0.02, panel)
        k.box(0, 0.76, s * 0.248, 0.17, 0.2, 0.01, 'enamel:#f3f3ee')
        k.box(0, 0.77, s * 0.255, 0.09, 0.09, 0.01, badge)
        k.box(0, 1.1, s * 0.235, 0.42, 0.1, 0.02, 'matte:#17191a')
      }
    })
  )
}

function lamp(k: Kit, x: number, z: number) {
  rigid(k, k.ground(x, z), () => {
    k.cyl(x, 1.62, z, 0.095, 0.1, 3.4, grey, 14)
    k.cyl(x, 3.35, z, 0.105, 0.105, 0.05, steel, 14)
    k.cyl(x, 3.62, z, 0.088, 0.066, 0.52, 'glass:#dfe8e6', 12)
    k.cyl(x, 4.02, z, 0.1, 0.1, 0.3, grey, 14)
    k.box(x + 0.2, 3.2, z, 0.24, 0.05, 0.05, grey)
    k.box(x + 0.34, 3.17, z, 0.14, 0.1, 0.12, grey)
  })
}

function furniture(k: Kit) {
  for (const b of benches) bench(k, ...b)
  bins.forEach(([x, z]) => {
    bin(k, x, z - 0.34, 'glass:#e6eceb', 'enamel:#2f78b7')
    bin(k, x, z + 0.34, 'glass:#a9d6b0', 'enamel:#4d9a56')
  })
  for (const p of lamps) lamp(k, ...p)
  for (const [x, z] of bollards)
    rigid(k, k.ground(x, z), () => {
      k.cyl(x, 0.4, z, 0.057, 0.057, 0.96, steel, 10)
      k.cyl(x, 0.9, z, 0.046, 0.046, 0.05, grey, 10)
      k.cyl(x, 0.97, z, 0.057, 0.057, 0.1, steel, 10)
    })
  for (const [x, z] of hoops)
    terrain(k, () =>
      k.at(x, 0, z, wall, () => {
        for (const s of [-0.45, 0.45]) cycleStand(k, s, 0, steel)
      })
    )
  for (const [[a, b], [c, d]] of blocks) {
    const x = (a + c) / 2,
      z = (b + d) / 2
    terrain(k, () =>
      k.at(x, 0, z, Math.atan2(b - d, c - a), () =>
        k.box(0, 0.15, 0, Math.hypot(c - a, d - b), 0.5, 0.45, concrete)
      )
    )
  }
  // A dark polished block names the artwork beside the weeping cypress.
  rigid(k, k.ground(28.4, -7.4), () => k.box(28.4, 0.3, -7.4, 1.4, 0.75, 0.5, 'enamel:#17191b', 0, 0.35))
}

const boulders: [number, number, number][] = [
  [7.8, -3.2, 0.62],
  [11.6, -4.1, 0.45],
  [16, -3.7, 0.5],
  [-10.3, -4.4, 0.34],
  [-21.3, -3.4, 0.32],
  [26.4, -1, 0.4],
]

const place: Place = {
  at: [-1880, -745],
  reach: 78,
  *paint(k) {
    onPlaza(k, () => paving(k))
    yield
    onPlaza(k, () => lawn(k))
    yield
    plan.trees.forEach(([x, z], i) => ring(k, x, z, i))
    yield
    const pick = (r: number, ...list: [number, Tuft][]) => list.find(([limit]) => r < limit)?.[1] ?? sedge
    onPlaza(k, () => {
      bed(k, beds.west, 31, (x, _, r) => pick(r, [0.2, leafy], [0.32, x < -22 ? purple : yellow], [0.4, plume]))
      bed(k, beds.middle, 32, (x, _, r) =>
        x < -7.4 ? pick(r, [0.42, plume], [0.72, red], [0.8, yellow]) : pick(r, [0.12, leafy], [0.2, purple])
      )
      bed(k, beds.east, 33, (_, z, r) => pick(r, [0.1, leafy], [z > -1.6 ? 0.22 : 0.12, purple]))
    })
    yield
    onPlaza(k, () => {
      bed(k, beds.lawn, 34, (x, _, r) =>
        pick(r, [x > 27 ? 0.5 : 0.25, plume], [0.62, yellow], [0.7, white], [0.82, leafy], [0.88, red])
      )
      // A clipped hedge wraps the two sides of the avenue bed that face the paths.
      edging(k, beds.avenue, 0.3, -0.007, kerb)
      mound(
        k,
        [
          [47.9, 9.3],
          [58, 9.4],
          [57.8, 10.8],
          [48.9, 10.7],
        ],
        0.55,
        0.4
      )
      mound(
        k,
        [
          [56.4, 10.6],
          [57.8, 10.6],
          [56.35, 21.2],
          [55.1, 20.5],
        ],
        0.55,
        0.4
      )
      planting(
        k,
        [
          [48.9, 10.6],
          [56.6, 10.7],
          [55.2, 20.2],
        ],
        35,
        (_, z, r) => pick(r, [z < 13 ? 0.2 : 0.62, crimson], [0.72, purple], [0.82, plume], [1, leafy])
      )
    })
    yield
    onPlaza(k, () => {
      bed(k, beds.hub1, 36, (_x, _z, r) => pick(r, [0.45, leafy], [0.55, white], [0.66, plume]))
      bed(k, beds.hub2, 37, (_x, _z, r) => pick(r, [0.4, leafy], [0.52, purple], [0.66, plume]))
    })
    yield
    onPlaza(k, () => {
      bed(k, beds.hub3, 38, (_x, _z, r) => pick(r, [0.45, leafy], [0.55, yellow], [0.66, plume]))
      bed(k, beds.hub4, 39, (_x, _z, r) => pick(r, [0.5, leafy], [0.6, white], [0.68, purple]))
    })
    yield
    onPlaza(k, () => {
      pave(k, oval, -0.02, 'grass:#7fae55')
      edging(k, oval, 0.06, -0.012, 'metal:#6b5a4a')
      furniture(k)
      for (const [x, z, r] of boulders)
        rigid(k, k.ground(x, z), () => k.ball(x, 0.3, z, r, r * 0.75, r * 0.7, 'plaster:#dcc6a3'))
    })
  },
  ribbon(k, f, i, { point }) {
    // One way leaves the paving above and follows the south wing past the lawn.
    // maxwellGrounds.ts paves the forecourt of West Hub under w1526188606.
    if (f.id !== 'w1302270335' || i < 5) return
    const from = i === 5 ? 0.67 : 0,
      half = 1.45,
      y = -0.028
    const [a, b, c, d] = [point(from, -half, y), point(from, half, y), point(1, half, y), point(1, -half, y)]
    k.tri(a, b, c, setts)
    k.tri(a, c, d, setts)
  },
}
export default place
