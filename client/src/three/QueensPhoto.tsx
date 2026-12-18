import { Suspense, useEffect, useMemo } from 'react'
import * as T from 'three'
import { usePhoto } from './usePhoto'
import { type Vec2 } from '../geo'
import { length, yawOf } from './streetPlan'
import type { Kit } from './kit'
import { Model } from './Model'
import { QueensBridge } from './QueensBridge'

// Photo control points in pixels, left to right across the upper edge,
// then the lower edge. The stepped stonework is real geometry and the
// original survey images are preserved intact. See /queens/README.md.
type Patch = [number, number, number, number] | [number, number, number, number, number, number, number, number]
type Wall = readonly [Vec2, Vec2]
const west: Wall = [
  [-161.64, 195.13],
  [-153.54, 207.64],
]
const northGable: Wall = [
  [-172.02, 181.52],
  [-169.22, 186.32],
]
const buttress: Wall = [
  [-165.8, 190.01],
  [-165.12, 191.04],
]
const essex: Wall[] = [
  [
    [-153.54, 207.64],
    [-145.34, 219.4],
  ],
  [
    [-145.34, 219.4],
    [-140.03, 223.97],
  ],
  [
    [-140.03, 223.97],
    [-121.87, 207.4],
  ],
]
const silver: Wall[] = [
  [
    [-121.87, 207.4],
    [-99.96, 201.41],
  ],
  [
    [-99.96, 201.41],
    [-76.9, 195.49],
  ],
]
const cripps: Wall = [
  [-185.48, 211.36],
  [-211.54, 165.39],
]
const crippsReturn: Wall = [
  [-195.7, 217.11],
  [-185.48, 211.36],
]
const mix = T.MathUtils.lerp
const clay = 'brick:#c98e79',
  trim = 'stone:#e4cfac',
  metal = 'metal:#43403b'
function facade(k: Kit, [a, b]: Wall, paint: (width: number) => void) {
  k.at(a[0], 0, a[1], yawOf(a, b), () => paint(length(a, b)))
}
class Panels {
  vertices: number[] = []
  uv: number[] = []
  faces: number[] = []
  origin = new T.Matrix4()
  constructor(
    private w: number,
    private h: number
  ) {}
  on([a, b]: Wall, draw: (width: number) => void) {
    this.origin.makeRotationY(yawOf(a, b)).setPosition(a[0], 0, a[1])
    draw(length(a, b))
  }
  sheet(
    left: number,
    right: number,
    base: number,
    height: number,
    z: number,
    c: Patch,
    topZ = z,
    peakDepthRatio?: number
  ) {
    const [ax, ay, bx, by, cx, cy, dx, dy] =
      c.length === 8 ? c : [c[0], c[1], c[2], c[1], c[0], c[3], c[2], c[3]]
    const point = new T.Vector3()
    // The near end of the wing occupies more of the photograph. Rectify
    // by interpolating reciprocal depth using the projected end heights.
    const l = peakDepthRatio ? 1 : Math.max(1, cy - ay),
      r = peakDepthRatio ?? Math.max(1, dy - by)
    const n = c.length === 8 ? 14 : 1,
      m = c.length === 8 ? 4 : 1
    for (let j = 0; j <= m; j++)
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          v = j / m,
          t = peakDepthRatio ? mix(u, 0.5, v) : u
        const a = (u * r) / ((1 - u) * l + u * r)
        point.set(mix(left, right, t), mix(base, height, v), mix(z, topZ, v)).applyMatrix4(this.origin)
        const index = this.vertices.length / 3
        this.vertices.push(point.x, point.y, point.z)
        this.uv.push(
          mix(mix(cx, dx, a), mix(ax, bx, a), v) / this.w,
          1 - mix(mix(cy, dy, a), mix(ay, by, a), v) / this.h
        )
        if (i && j) this.faces.push(index - n - 2, index - n - 1, index, index - n - 2, index, index - 1)
      }
  }
  geometry() {
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.vertices, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    g.setIndex(this.faces)
    g.computeVertexNormals()
    return g
  }
}

function chimneys(k: Kit, xs: number[], base: number, high: number, z: number, paint = clay) {
  for (const x of xs) {
    k.box(x, (base + high) * 0.5, z, 1.022, high - base, 1.17, paint)
    for (const y of [high - 0.17, high - 0.338, high - 2.778]) k.box(x, y, z, 1.147, 0.091, 1.28, paint)
    for (const d of [-1, 1]) {
      k.cyl(x + d * 0.228, high + 0.173, z, 0.144, 0.176, 0.457, '#995f43', 10)
      k.cyl(x + d * 0.228, high + 0.326, z, 0.167, 0.167, 0.061, '#744631', 10)
    }
  }
}

function lodgeGeometry(k: Kit) {
  facade(k, northGable, (w) => {
    k.tri([0, 7.749, 0.018], [w, 7.749, 0.018], [w / 2, 11.5, 0.018], clay)
    for (const d of [-1, 1])
      k.box(
        w * 0.5 + w * 0.25 * d,
        9.628,
        -1.628,
        Math.hypot(w / 2, 3.751) + 0.061,
        0.16,
        3.529,
        'slate:#996751',
        0,
        0,
        -d * Math.atan2(3.751, w / 2)
      )
    chimneys(k, [w * 0.67], 10.4, 13.551, -2.293)
  })
  facade(k, west, () => {
    const h = 7.771
    const end = 14.92,
      begin = -16.73,
      run = 4.171
    k.box(-0.915, 3.84, -0.216, end - begin, 7.84, 0.401, clay)
    // Long tiled ridgeline, joined to the projecting bay at its northern end.
    for (const d of [-1, 1]) {
      k.box(
        -0.911,
        h + 1.698,
        -run + (d * run) / 2,
        end - begin,
        0.171,
        Math.hypot(run, 3.396) + 0.073,
        'slate:#cd8f76',
        d * Math.atan2(3.396, run)
      )
      const x = d > 0 ? end : begin
      k.tri([x, h, 0], [x, h, -run * 2], [x, h + 3.396, -run], clay)
    }
    k.box(-0.907, h + 3.4, -run, end - begin, 0.133, 0.175, clay)
    for (const y of [3.844, h - 0.072]) k.box(-0.53, y, 0.122, 30.056, 0.092, 0.228, y < 5 ? trim : metal)
    for (const x of [-4.2, 4.2]) {
      k.box(x, 6.403, 0.119, 1.211, 12.83, 0.668, clay)
      for (const y of [0.544, 3.844, 7.761, 9.747, 12.555, 12.693])
        k.box(x, y, 0.128, 1.312, 0.128, 0.772, y < 8 ? trim : clay)
    }
    chimneys(k, [-14.1, -10.031], h, 12.274, -2.781)
    for (const x of [-7.231, -1.183, 6.284, 11.993]) {
      k.box(x, 9.293, -1.828, 1.315, 1.487, 1.352, trim)
      k.box(x, 10.041, -1.933, 1.536, 0.109, 1.871, 'slate:#9f9785')
    }
    for (const x of [-11.362, 13.631, -8.315]) k.cyl(x, 3.634, 0.167, 0.074, 0.074, 7.879, metal, 8)
    // The ashlar portal aligns with the bridge centre line.
    for (const d of [-1, 1]) k.box(0.987 * d, 1.526, 0.093, 0.236, 3.081, 0.317, trim)
    k.box(0, 1.367, 0.113, 1.751, 2.711, 0.091, '#2c211b')
    for (let s = -5; s <= 5; s++) k.box(s * 0.151, 1.295, 0.167, 0.141, 2.574, 0.037, '#34261c')
    for (const h of [0.443, 2.111]) k.box(0, h, 0.189, 1.667, 0.059, 0.036, metal)
    k.box(0, 3.766, 0.25, 0.477, 0.065, 0.463, metal)
    k.cyl(0, 4.011, 0.368, 0.149, 0.117, 0.39, '!#fbdba1', 6)
    k.cyl(0, 4.267, 0.368, 0.041, 0.192, 0.127, metal, 6)
    k.box(-6.202, 5.388, 0.237, 2.621, 2.745, 0.586, clay)
    for (const y of [4.041, 6.757]) k.box(-6.202, y, 0.34, 2.742, 0.169, 0.623, trim)
  })
}

function lodge() {
  const p = new Panels(1920, 1440)
  p.on(northGable, (w) => {
    p.sheet(-0.046, w + 0.041, -0.067, 7.769, 0.072, [909, 411, 1062, 386, 913, 592, 1063, 578])
    p.sheet(-0.046, w + 0.041, 7.769, 11.5, 0.072, [997, 248, 998, 248, 909, 411, 1062, 386], 0.072, 192 / 181)
  })
  p.on(buttress, (w) => p.sheet(-0.029, w + 0.033, -0.032, 7.776, 0.042, [1357, 345, 1426, 582]))
  p.on(west, () => {
    // Two stacks frame three pointed windows. Only the upper tips
    // survive above the bridge on the lower storey in the source view.
    p.sheet(-3.613, 3.613, 3.787, 7.764, 0.057, [1444, 351, 1835, 294, 1440, 594, 1837, 571])
    p.sheet(-3.613, 3.613, 0.027, 3.79, 0.054, [1444, 351, 1835, 294, 1440, 594, 1837, 571])
    for (const d of [-1, 1]) {
      const x = d * 4.2
      p.sheet(x - 0.598, x + 0.598, 0.019, 12.774, 0.466, [1353, 12, 1427, 574])
    }
    for (const y of [0, 3.86]) {
      p.sheet(-12.56, -8.198, y, y + 3.86, 0.051, [921, 407, 1064, 589])
      p.sheet(-8.213, -4.765, y, y + 3.86, 0.046, [1124, 404, 1210, 399, 1124, 581, 1210, 574])
      p.sheet(4.739, 7.519, y, y + 3.86, 0.056, [1453, 355, 1577, 331, 1453, 597, 1577, 583])
    }
    p.sheet(-16.731, -12.53, 0, 7.735, 0.036, [921, 422, 1067, 588])
    p.sheet(12.033, 14.909, 0, 7.735, 0.036, [922, 427, 1065, 584])
    for (let i = 0; i < 8; i++) {
      const x = -16.712 + i * 3.95
      p.sheet(x, x + 3.95, 7.792, 11.201, 0.207, [1460, 129, 1586, 94, 1462, 317, 1586, 289], -4.098)
    }
    for (const x of [-7.231, -1.183, 6.284, 11.993])
      p.sheet(x - 0.656, x + 0.656, 8.55, 10.029, -1.14, [1602, 176, 1674, 157, 1601, 242, 1672, 222])
    p.sheet(-7.52, -4.887, 4.053, 6.704, 0.546, [1214, 397, 1337, 383, 1215, 559, 1338, 546])
    p.sheet(-1.093, 1.332, 2.574, 3.791, 0.267, [1615, 602, 1726, 659])
  })
  return p.geometry()
}

function essexWalls() {
  const p = new Panels(1920, 1469)
  // The Silver Street abutment obscures the lowest storey. Repeat the
  // matching full-height sash openings down to the limestone plinth.
  essex.forEach((wall, i) =>
    p.on(wall, (w) => {
      const bays = [4, 2, 6][i]
      const side: Patch =
        i === 0
          ? [340, 627, 1045, 496, 338, 1010, 1050, 979]
          : i === 1
            ? [1045, 496, 1360, 436, 1050, 979, 1388, 959]
            : [214, 657, 1360, 436, 213, 1025, 1388, 960]
      p.sheet(-0.027, w + 0.027, 3.515, 11.26, 0.061, side)
      for (let j = 0; j < bays; j++)
        p.sheet((w * j) / bays, (w * (j + 1)) / bays, 0.365, 3.57, 0.067, [860, 712, 1025, 979])
    })
  )
  return p.geometry()
}
function towers() {
  const p = new Panels(500, 666.4)
  p.on(silver[0], () => {
    p.sheet(-0.081, 3.712, -0.022, 13.058, 0.357, [88, 268, 132, 250, 74, 552, 127, 557])
    p.sheet(3.62, 14.332, -0.022, 9.104, 0.112, [141, 309, 254, 252, 137, 552, 254, 570])
    p.sheet(3.62, 14.332, 9.104, 12.442, 0.112, [190, 194, 191, 194, 141, 309, 254, 252], 0.112, 318 / 243)
  })
  return p.geometry()
}
function southRange() {
  const p = new Panels(500, 375.5)
  p.on(silver[0], (w) => p.sheet(14.298, w + 0.029, 0.018, 9.089, 0.098, [81, 38, 243, 104, 81, 344, 243, 325]))
  p.on(silver[1], (w) => {
    for (let i = 0; i < 2; i++) {
      const x = (i * w) / 2
      p.sheet(
        x,
        x + w / 2,
        0.018,
        9.089,
        0.098,
        i ? [242, 105, 396, 181, 242, 322, 396, 301] : [46, 21, 245, 103, 47, 347, 245, 322]
      )
    }
  })
  return p.geometry()
}
function river() {
  const p = new Panels(1920, 1440)
  p.on(cripps, (w) => {
    for (let j = 0; j < 3; j++)
      p.sheet((j * w) / 3, ((j + 1) * w) / 3, 0.014, 11.392, 0.071, [103, 295, 462, 479, 103, 724, 462, 694])
  })
  p.on(crippsReturn, (w) =>
    p.sheet(-0.024, w + 0.05, 0.014, 11.392, 0.219, [103, 295, 462, 479, 103, 724, 462, 694])
  )
  p.on(west, (w) =>
    p.sheet(7.422, w + 0.02, -0.125, 7.781, 0.107, [1428, 449, 1610, 389, 1428, 780, 1611, 814])
  )
  return p.geometry()
}
function essexGeometry(k: Kit) {
  essex.forEach((wall, i) =>
    facade(k, wall, (w) => {
      for (const [y, h, d] of [
        [0.204, 0.432, 0.324],
        [3.547, 0.204, 0.312],
        [11.165, 0.233, 0.449],
        [11.408, 0.126, 0.528],
        [11.99, 0.112, 0.35],
        [12.127, 0.178, 0.432],
      ]) {
        k.box(w / 2, y, 0.038, w + 0.174, h, d, trim)
      }
      // Stone balustrade, cornice and carved piers
      const n = Math.round(w / 3.46)
      for (let b = 0; b <= n; b++) {
        k.box((b * w) / n, 11.71, 0.035, 0.398, 0.628, 0.352, trim)
        if (b === n) break
        for (let j = 1; j <= 10; j++) k.cyl(((b + j / 11) * w) / n, 11.695, 0.056, 0.064, 0.098, 0.558, trim, 6)
      }
      if (i !== 1) chimneys(k, [w * 0.176, w * 0.853], 11.265, 15.64, -3.14, 'brick:#b79678')
      const x = i === 1 ? 0.355 : w - 0.588
      k.cyl(x, 5.505, 0.17, 0.047, 0.047, 11.08, metal, 6)
    })
  )
}
function southGeometry(k: Kit) {
  facade(k, silver[0], (w) => {
    k.box(1.803, 6.545, -1.379, 3.652, 13.115, 3.396, clay)
    k.box(1.804, 13.059, -1.379, 3.811, 0.161, 3.521, clay)
    for (let i = 0; i < 4; i++)
      for (const z of [0, -2.987]) k.box(0.27 + 1.021 * i, 13.375, z, 0.56, 0.557, 0.618, clay)
    for (const x of [0.09, 3.53]) {
      for (let i = 0; i < 23; i++) k.box(x, i * 0.56 + 0.29, 0.36, i % 2 ? 0.19 : 0.274, 0.539, 0.079, trim)
      k.box(x, 13.375, -1.487, 0.377, 0.557, 0.642, clay)
    }
    const mid = 8.976
    k.tri([3.618, 9.023, 0.017], [14.345, 9.023, 0.017], [mid, 12.409, 0.017], clay)
    for (const d of [-1, 1]) {
      const angle = -d * Math.atan2(3.425, 5.358)
      k.box(mid + 2.679 * d, 10.751, -3.101, 6.486, 0.133, 6.343, 'slate:#ab6e53', 0, 0, angle)
      k.box(mid + 2.679 * d, 10.776, 0.129, 6.522, 0.136, 0.291, clay, 0, 0, angle)
    }
    chimneys(k, [9.3, 16.025, 21.12], 8.736, 14.252, -3.251)
    k.box((14.298 + w) / 2, 9.091, 0.115, w - 14.254, 0.121, 0.257, metal)
  })
  facade(k, silver[1], (w) => {
    chimneys(k, [4.38, 11.348, 18.36], 8.741, 14.588, -3.28)
    k.box(w / 2, 9.099, 0.114, w + 0.07, 0.121, 0.257, metal)
    for (let i = 0; i < 7; i++) {
      const x = ((i + 0.526) * w) / 7
      k.box(x, 9.821, -0.92, 1.34, 1.229, 1.685, clay)
      k.box(x, 9.794, -0.062, 0.862, 0.885, 0.065, '#443832')
      k.box(x, 9.794, -0.013, 0.054, 0.9, 0.059, trim)
      k.box(x, 10.447, -0.872, 1.496, 0.111, 1.842, 'slate:#b87563')
    }
  })
  for (const wall of silver)
    facade(k, wall, (w) => {
      k.box(w / 2, 0.421, 0.103, w + 0.023, 0.782, 0.234, clay)
      k.box(w / 2, 0.855, 0.131, w + 0.036, 0.119, 0.299, trim)
      for (const x of [w - 0.246, w * 0.61]) k.cyl(x, 4.515, 0.211, 0.051, 0.051, 9.039, metal, 8)
    })
  for (const face of [cripps, crippsReturn])
    facade(k, face, (w) => {
      const stone = 'stone:#efebda'
      for (const y of [2.362, 5.261, 8.223, 11.323]) {
        k.box(w / 2, y, 0.306, w + 0.149, 0.392, 1.17, stone)
        k.box(w / 2, y - 0.29, 0.306, w + 0.149, 0.159, 1.066, metal)
      }
      const count = face === cripps ? 15 : 4
      for (let j = 0; j <= count; j++) {
        const x = (w * j) / count
        if (j % 5 === 0) k.box(x, 5.755, 0.445, 0.405, 11.57, 1.042, stone)
        else {
          k.box(x, 1.167, 0.418, 0.256, 2.372, 0.624, stone)
          k.box(x, 6.896, 0.322, 0.127, 8.872, 0.357, metal)
        }
      }
    })
}

function embankment(k: Kit) {
  // Flowers in the President's Garden along the Cam
  facade(
    k,
    [
      [-172.34, 204.19],
      [-157.19, 226.48],
    ],
    (w) => {
      k.box(w / 2, 0.068, 0.335, w, 0.252, 0.91, 'stone:#a99875')
      k.box(w / 2, 0.197, 0.466, w, 0.126, 0.655, '#474127')
      const petals = ['#ffdc49', '#ffe863', '#ffffd7', '#efc131']
      const random = (i: number) => Math.abs(Math.sin(i * 137.44 + 819.93) * 47131.13) % 1
      for (let i = 0; i < 600; i++) {
        const x = random(i) * w,
          z = random(i + 500) * 0.65 + 0.16,
          h = 0.133 + 0.158 * random(i + 1000)
        k.tri(
          [x - 0.068, 0.227, z - 0.051],
          [x + 0.073, 0.227, z + 0.068],
          [x - 0.072, h + 0.347, z],
          i % 2 ? '#587425' : '#819031'
        )
        k.tri(
          [x + 0.031, 0.227, z - 0.05],
          [x + 0.037, 0.227, z + 0.077],
          [x + 0.132, h + 0.206, z - 0.055],
          '#3e631e'
        )
        const tint = petals[i % 4]
        for (let j = 0; j < 5; j++) {
          const u = (2 * Math.PI * j) / 5,
            v = u + 0.625
          k.tri(
            [x, h + 0.253, z],
            [x + 0.072 * Math.cos(u), h + 0.27 + 0.063 * Math.sin(u), z + 0.026],
            [x + 0.083 * Math.cos(v), h + 0.27 + 0.077 * Math.sin(v), z + 0.006],
            tint
          )
        }
        k.tri(
          [x - 0.032, h + 0.28, z + 0.058],
          [x + 0.011, h + 0.235, z + 0.045],
          [x + 0.034, h + 0.284, z + 0.054],
          '#ec9326'
        )
      }
    }
  )
}
function architecture(k: Kit) {
  lodgeGeometry(k)
  essexGeometry(k)
  southGeometry(k)
  embankment(k)
}
export const queensElevations = [
  ['lodge', lodge, 1.18],
  ['essex', essexWalls, 1.2],
  ['bridge', river, 1.016],
  ['tower', towers, 1.21],
  ['range', southRange, 1.214],
] as const
function Layer({ entry: [file, build, exposure] }: { entry: (typeof queensElevations)[number] }) {
  const map = usePhoto('/queens/' + file + '.jpg')
  const geometry = useMemo(build, [build])
  useEffect(
    () => () => {
      geometry.dispose()
      map.dispose()
    },
    [geometry, map]
  )
  if (!map.image) return null
  return (
    <mesh geometry={geometry} receiveShadow>
      <meshStandardMaterial map={map} color={new T.Color().setScalar(exposure)} roughness={0.81} />
    </mesh>
  )
}
export function QueensPhoto() {
  return (
    <>
      <Model paint={architecture} />
      <Suspense fallback={null}>
        <QueensBridge />
      </Suspense>
      {queensElevations.map((entry) => (
        <Suspense key={entry[0]} fallback={null}>
          <Layer entry={entry} />
        </Suspense>
      ))}
    </>
  )
}
