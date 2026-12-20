import { Suspense, useMemo, useEffect } from 'react'
import * as T from 'three'
import { usePhoto } from './usePhoto'
import { city, type Vec2 } from '../geo'
import { length, yawOf } from './streetPlan'
import type { Kit } from './kit'
import { Model } from './Model'
import { frontageLevels } from './MarketPhoto'
import { wallFooting } from './foundations'

// OSM street edges, ordered north to south. All elevations use local
// coordinates with the origin at the centre of the surveyed frontage.
type Face = [Vec2, Vec2]
const gate: Face = [
  [168.34, -351.81],
  [172.56, -344.4],
]
const ends: Face[] = [
  [
    [152.29, -378.99],
    [156.03, -372.65],
  ],
  [
    [184.74, -326.69],
    [189.18, -319.6],
  ],
]
const courts: Face[] = [
  [ends[0][1], gate[0]],
  [gate[1], ends[1][0]],
]
const returns: Face[] = [
  [ends[0][1], [181.34, -386.85]],
  [[189.79, -364.19], gate[0]],
  [gate[1], [194.12, -356.87]],
  [[203.18, -337.77], ends[1][0]],
]
const shops: Face = [
  [191.03, -316.6],
  [207.34, -282.95],
]
const corner: Face = [shops[1], [212.37, -285.62]]
const cafe: Face = [corner[1], [218.39, -293.81]]
const clock: Face = [
  [193.46, -355.1],
  [201.73, -342.71],
]
const base = frontageLevels({
  w147456522: [gate, returns[1], returns[2]],
  w147456527: [ends[0], returns[0]],
  w147456529: [ends[1], returns[3]],
  w147456518: [shops, corner, cafe],
})
const boundary = city.walls
  .find((f) => f.id === 'w4273267')!
  .points.slice(0, 9)
  .reverse()
const garden: Face[] = boundary.slice(1).map((b, i) => [boundary[i], b])
const stone = 'stone:#e0cba7',
  honey = 'stone:#d6bc95',
  trim = 'stone:#e1cfb0',
  iron = 'metal:#353533',
  brick = 'brick:#c08e76',
  slate = 'slate:#908984'
const span = ([a, b]: Face) => length(a, b)
const place = ([a, b]: Face) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, yawOf(a, b)] as const
function on(k: Kit, face: Face, draw: (w: number) => void) {
  const [x, z, r] = place(face)
  k.at(x, base(face), z, r, () => draw(span(face)))
}

// Screen-space photo corners in clockwise scan order (upper pair, lower
// pair). Inverse perspective is applied in UV space, leaving the original
// images intact. Non-planar strips follow the projecting oriels and vines.
type Crop = [number, number, number, number] | [number, number, number, number, number, number, number, number]
type Point = (u: number, v: number) => T.Vector3Tuple
const mix = T.MathUtils.lerp
class Survey {
  pos: number[] = []
  uv: number[] = []
  idx: number[] = []
  m = new T.Matrix4()
  face(face: Face, draw: (w: number) => void) {
    const [x, z, r] = place(face)
    this.m.makeRotationY(r).setPosition(x, base(face), z)
    draw(span(face))
  }
  patch(c: Crop, point: Point, n = 10, h = 6, cut?: (u: number) => number) {
    const [x, y, a, b, l, p, r, q] = c.length === 4 ? [c[0], c[1], c[2], c[1], c[0], c[3], c[2], c[3]] : c
    const dx = x - a - l + r,
      dy = y - b - p + q,
      det = (a - r) * (p - q) - (l - r) * (b - q)
    const g = ((p - q) * dx - (l - r) * dy) / det,
      f = ((a - r) * dy - (b - q) * dx) / det
    const v3 = new T.Vector3()
    for (let j = 0; j <= h; j++)
      for (let i = 0; i <= n; i++) {
        const u = i / n,
          v = j / h,
          t = (1 - v) * (1 - (cut?.(u) ?? 0))
        const d = 1 + g * u + f * t
        const index = this.pos.length / 3
        this.pos.push(
          ...v3
            .set(...point(u, v))
            .applyMatrix4(this.m)
            .toArray()
        )
        this.uv.push(
          (x + (a * (1 + g) - x) * u + (l * (1 + f) - x) * t) / d,
          (y + (b * (1 + g) - y) * u + (p * (1 + f) - y) * t) / d
        )
        if (j && i) this.idx.push(index - n - 2, index - n - 1, index, index - n - 2, index, index - 1)
      }
  }
  plane(x: number, end: number, base: number, top: number, z: number, c: Crop, finishZ = z) {
    const s = c.length === 4 ? 1 : 9
    this.patch(c, (u, v) => [mix(x, end, u), mix(base, top, v), mix(z, finishZ, u)], s, s)
  }
  finish(width: number, height: number) {
    for (let i = 0; i < this.uv.length; i += 2) {
      this.uv[i] /= width
      this.uv[i + 1] = 1 - this.uv[i + 1] / height
    }
    const g = new T.BufferGeometry()
    g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3))
    g.setAttribute('uv', new T.Float32BufferAttribute(this.uv, 2))
    g.setIndex(this.idx)
    g.computeVertexNormals()
    return g
  }
}

// The lodge is open behind a grille. None of the pedestrians or the view
// through the arch in the source photograph are projected into the opening.
const opening = (x: number) => 3.59 + 0.967 * Math.pow(Math.max(0, 1 - Math.abs(x) / 1.574), 0.472)
function lodge(s: Survey) {
  s.face(gate, (w) => {
    s.plane(-w / 2, -2.034, 0, 5.235, 0.056, [32, 350, 192, 1214])
    s.plane(2.034, w / 2, 0, 5.235, 0.056, [770, 310, 937, 1011])
    // Jamb mouldings and spandrels trace the Tudor arch.
    s.plane(-2.046, -1.571, 0, 3.591, 0.217, [211, 903, 305, 903, 182, 1346, 267, 1346])
    s.plane(1.571, 2.046, 0, 3.591, 0.217, [692, 918, 776, 918, 695, 1133, 782, 1133])
    s.patch(
      [222, 683, 780, 687, 204, 915, 787, 917],
      (u, v) => {
        const x = 4.092 * (u - 0.5)
        return [x, mix(opening(x), 5.237, v), 0.218]
      },
      64,
      6,
      (u) => (opening((u - 0.5) * 4.092) - 3.59) / 1.647
    )
    s.plane(-w / 2, -1.221, 5.234, 9.27, 0.052, [105, 260, 325, 678])
    s.plane(1.221, w / 2, 5.234, 9.27, 0.052, [710, 254, 936, 681])
    s.plane(-1.258, 1.258, 5.232, 6.411, 0.145, [336, 555, 683, 558, 361, 684, 664, 682])
    s.plane(-0.773, 0.773, 6.268, 9.726, 0.927, [421, 114, 615, 115, 406, 547, 609, 549])
    s.plane(-1.267, -0.77, 6.268, 9.726, 0.104, [380, 214, 426, 211, 369, 550, 401, 540], 0.927)
    s.plane(0.77, 1.267, 6.268, 9.726, 0.927, [608, 207, 647, 232, 609, 545, 652, 568], 0.104)
  })
}
function tower(s: Survey) {
  s.face(gate, (w) => {
    for (const d of [-1, 1])
      s.plane(d * 3.412 - 0.859, d * 3.412 + 0.859, 9.206, 11.149, 0.051, [549, 731, 611, 869])
    s.plane(-2.626, 2.626, 9.187, 13.215, 0.103, [392, 732, 616, 728, 396, 895, 618, 899])
    for (let t = 0; t < 4; t++) {
      const half = [2.639, 1.343, 0.926, 0.541][t],
        a = [13.214, 14.68, 15.49, 16.27][t]
      const b = [14.68, 15.49, 16.27, 17.113][t]
      s.plane(
        -half,
        half,
        a,
        b,
        0.121,
        [
          [382, 653, 612, 714],
          [446, 616, 540, 650],
          [460, 577, 525, 614],
          [474, 502, 509, 536],
        ][t] as Crop
      )
    }
  })
}
function stepped(k: Kit, h: number, w: number, count: number, height: number, depth: number) {
  for (let j = 0; j < count; j++) {
    const y = h + (height * j) / count,
      width = w * (1 - j / count)
    k.box(0, y + (height / count) * 0.49, -depth / 2, width, height / count + 0.015, depth, stone)
    k.box(0, y + height / count - 0.042, -depth / 2, width + 0.086, 0.095, depth + 0.131, trim)
  }
}
function turret(k: Kit, x: number, y: number, z: number, r = 0.232) {
  k.cyl(x, y + 0.951, z, r, r, 1.946, honey, 8)
  for (const [offset, scale] of [
    [0.038, 1.23],
    [1.764, 1.16],
    [1.914, 1.294],
    [1.993, 1.122],
  ])
    k.cyl(x, y + offset, z, r * scale, r * scale, 0.085, stone, 8)
}
function gatehouse(k: Kit) {
  on(k, gate, (w) => {
    for (const d of [-1, 1]) {
      k.box((d * (w / 2 + 1.57)) / 2, 2.638, -0.161, w / 2 - 1.57, 5.328, 0.371, stone)
      k.box(d * 1.808, 1.813, 0.034, 0.478, 3.639, 0.341, honey)
      k.box(d * 2.065, 1.765, 0.134, 0.097, 3.538, 0.191, trim)
      k.box(d * 2.102, 3.548, 0.187, 0.344, 0.125, 0.272, stone)
      k.box(d * 1.615, 2.07, -1.896, 0.158, 4.173, 4.13, honey)
      k.box(d * 2.927, 0.232, 0.081, 2.633, 0.557, 0.157, trim)
      k.cyl(d * 3.921, 5.451, 0.102, 0.056, 0.056, 10.96, 'metal:#828576', 8)
    }
    for (let i = 0; i < 34; i++) {
      const x = 3.142 * ((i + 0.5) / 34 - 0.5),
        h = opening(x)
      k.box(x, (h + 5.237) * 0.5, -0.166, 0.095, 5.237 - h, 0.686, stone)
      k.box(x, h - 0.048, 0.095, 0.093, 0.117, 0.14, trim)
      k.cyl(x, h - 0.063, -0.078, 0.029, 0.032, 0.157, 'metal:#b19869', 7)
    }
    // A real alcove, with a back wall and glazed notice cases.
    k.box(0, 2.251, -4.013, 3.965, 4.656, 0.212, trim)
    k.box(0, 4.711, -2.059, 3.422, 0.247, 4.03, stone)
    k.box(0, 0.06, -1.94, 3.513, 0.118, 4.69, 'pavement:#c0b8a8')
    k.box(0, 0.026, 0.54, 3.586, 0.076, 0.405, 'pavement:#cbbfa8')
    for (const x of [-1.058, 1.058]) {
      k.box(x, 1.732, -3.832, 0.709, 1.496, 0.088, '#483728')
      k.box(x, 1.732, -3.774, 0.642, 1.416, 0.034, '#464649')
      for (let j = 0; j < 5; j++)
        k.box(
          x + ((j % 2) - 0.5) * 0.259,
          1.333 + 0.367 * Math.floor(j / 2),
          -3.747,
          0.212,
          0.31,
          0.021,
          '#d4c9b7'
        )
    }
    k.box(0, 1.2, -3.841, 1.336, 2.455, 0.114, '#523f32')
    k.sign(0, 2.665, -3.752, 1.71, 0.296, 'PORTERS’ LODGE', '#1c262f', '#e8d5aa')
    for (let i = -9; i <= 9; i++) {
      const x = i * 0.159,
        h = opening(x) - 0.044
      k.box(x, h * 0.5, -0.038, i % 9 === 0 ? 0.066 : 0.023, h, 0.041, iron)
      if (i % 2 === 0) k.cyl(x, 2.668, -0.079, 0.003, 0.062, 0.207, 'metal:#ab8556', 6)
    }
    for (const h of [0.362, 1.084, 2.514, 3.551]) k.box(0, h, -0.079, 3.146, 0.052, 0.061, iron)
    k.box(0, 8.17, -0.233, w, 5.889, 0.505, stone)
    k.box(0, 11.366, -2.577, 5.276, 6.64, 5.104, stone)
    k.box(0, 5.289, 0.159, 4.254, 0.123, 0.265, trim)
    k.box(0, 9.166, 0.083, w, 0.109, 0.293, honey)
    k.box(0, 13.188, 0.1, 5.387, 0.122, 0.309, honey)
    k.box(0, 7.642, 0.478, 1.542, 4.086, 0.87, stone)
    for (const [y, t, h] of [
      [5.411, 1.541, 0.45],
      [5.568, 1.688, 0.579],
      [5.794, 1.847, 0.694],
      [5.978, 2.044, 0.856],
      [6.178, 2.226, 0.924],
      [9.212, 1.988, 1.012],
      [9.715, 1.891, 0.985],
    ])
      k.box(0, y, h / 2, t, 0.153, h, honey)
    k.box(0, 6.142, 0.479, 2.176, 0.19, 0.898, trim)
    for (let i = 0; i < 3; i++) k.box((i - 1) * 0.684, 9.851, 0.815, 0.344, 0.294, 0.245, trim)
    for (const d of [-1, 1]) {
      k.box(0.903 * d, 7.916, 0.404, 0.146, 3.235, 0.948, stone, 0, -d * 0.532)
      k.box(d * 0.778, 14.575, 0.162, 3.135, 0.122, 0.146, honey, 0, 0, -d * 1.049)
      for (const z of [-0.266, -4.654]) turret(k, d * 2.327, 14.682, z, 0.313)
      k.at(d * 2.629, 0, -2.53, d * Math.PI * 0.5, () => stepped(k, 14.65, 3.259, 3, 2.433, 0.382))
    }
    stepped(k, 14.661, 2.638, 3, 2.448, 0.387)
    turret(k, 0, 17.043, -0.277)
    k.cyl(0, 21.129, -0.277, 0.024, 0.052, 6.693, '#e2d6bf', 8)
  })
}

function oriels(s: Survey) {
  ends.forEach((face, i) =>
    s.face(face, (w) => {
      const h = i ? 10 : 12
      s.plane(-w / 2, w / 2, 0, h, 0.034, [780, 279, 957, 1091])
      s.plane(-1.812, 1.812, 7.96, 9.962, 0.091, [186, 6, 758, 245])
      s.plane(-1.143, 1.143, 3.21, 7.921, 0.951, [296, 266, 622, 266, 261, 1033, 651, 1026])
      s.plane(-1.792, -1.138, 3.21, 7.921, 0.072, [237, 350, 284, 324, 173, 1031, 252, 1003], 0.951)
      s.plane(1.138, 1.792, 3.21, 7.921, 0.951, [639, 318, 708, 348, 666, 1014, 750, 1030], 0.072)
      s.plane(-1, 1, h - 0.127, h + 1.596, 0.051, [254, 14, 699, 245])
    })
  )
}
function ranges(s: Survey) {
  returns.forEach((face, i) =>
    s.face(face, (w) => {
      const h = [11.63, 10.862, 10.862, 9.963][i]
      const n = Math.round(w / 5.548)
      for (let j = 0; j < n; j++) {
        const l = w * (j / n - 0.5),
          r = w * ((j + 1) / n - 0.5)
        for (let k = 0; k < 3; k++) {
          const a = (h - 0.34) / 3
          s.plane(l, r, 0.318 + k * a, 0.318 + (k + 1) * a, 0.079, [270, 372, 524, 389, 273, 499, 525, 513])
        }
      }
    })
  )
}
function masonry(k: Kit) {
  ends.forEach((end, i) =>
    on(k, end, (w) => {
      const h = i ? 10 : 12
      k.box(0, 0.224, 0.057, w, 0.442, 0.148, honey)
      k.box(0, 5.576, 0.431, 2.245, 4.662, 0.971, stone)
      k.box(0, 9.913, 0.071, 3.228, 0.158, 0.236, stone)
      k.box(0, h - 0.07, 0.114, w + 0.141, 0.182, 0.261, stone)
      stepped(k, h - 0.029, w - 0.148, 6, 3.514, 0.69)
      turret(k, 0, h + 3.414, -0.36, 0.24)
      for (const d of [-1, 1]) {
        k.box(d * 1.317, 5.554, 0.41, 0.14, 4.459, 1.105, honey, 0, -d * 0.641)
        k.box(d * 1.11, 5.577, 0.901, 0.086, 4.574, 0.159, trim)
        k.box(d * (w / 2 - 0.09), h / 2, 0.051, 0.152, h, 0.156, honey)
        k.box(
          d * w * 0.235,
          h + 1.177,
          0.11,
          Math.hypot(w * 0.47, 2.489),
          0.118,
          0.184,
          trim,
          0,
          0,
          -d * Math.atan2(2.489, w * 0.47)
        )
      }
      for (const [y, width, depth, thick] of [
        [2.88, 1.976, 0.576, 0.201],
        [3.073, 2.188, 0.895, 0.207],
        [3.204, 2.536, 1.029, 0.137],
        [4.529, 2.461, 0.99, 0.091],
        [7.225, 2.482, 1.039, 0.103],
      ])
        k.box(0, y, depth / 2, width, thick, depth, honey)
      for (const x of [-0.943, 0, 0.943]) k.box(x, 7.873, 0.852, 0.426, 0.356, 0.254, trim)
    })
  )
  returns.forEach((face, i) =>
    on(k, face, (w) => {
      const h = [11.63, 10.862, 10.862, 9.963][i]
      k.box(0, h - 0.063, 0.139, w, 0.157, 0.264, stone)
      k.box(0, h + 0.451, -0.156, w, 0.973, 0.442, honey)
      const bays = Math.round(w / 1.261)
      for (let j = 0; j < bays; j++) {
        const x = w * ((j + 0.5) / bays - 0.5)
        k.box(x, h + 1.022, -0.112, 0.724, 0.565, 0.368, stone)
        k.box(x, h + 1.301, -0.093, 0.816, 0.088, 0.483, trim)
      }
      for (const d of [-1, 1]) {
        const x = d * w * 0.266
        k.at(x, 0, 0.063, 0, () => {
          stepped(k, h + 0.814, 3.957, 4, 2.686, 0.396)
          for (const t of [-1, 1]) turret(k, t * 1.863, h + 0.713, -0.153)
        })
        for (let j = -1; j <= 1; j++) {
          const u = x + 0.645 * j
          k.box(u, h + 2.055, -2.322, 0.618, 4.254, 0.786, brick)
          k.box(u, h + 4.063, -2.322, 0.71, 0.167, 0.907, brick)
        }
      }
    })
  )
}
const wave = (u: number, v: number) =>
  Math.sin(9 * u + 7 * v) * 0.043 + Math.sin(13 * u + 8 * v) * 0.038 + Math.sin(42 * u + 7 * v) * 0.019
function wisteria(s: Survey) {
  for (const face of courts)
    s.face(face, (w) => {
      // Parallel layers of leaves use separate silhouettes and slightly offset
      // outer contours, so the growth has visible depth at oblique angles.
      for (let d = 0; d < 2; d++)
        for (let j = 0; j < 3; j++) {
          const a = w * (j / 3 - 0.5),
            b = w * ((j + 1) / 3 - 0.5)
          const crop: Crop = j === 1 ? [139, 398, 499, 478] : [521, 402, 835, 479]
          s.patch(
            crop,
            (u, v) => {
              const x = mix(a, b, u),
                q = wave(x, v)
              const low = 1.637 + 0.086 * Math.sin(2.54 * x) + 0.027 * Math.cos(8 * x)
              const high = 3.803 + 0.137 * Math.sin(x * 1.164) + 0.136 * Math.cos(x * 0.711)
              return [
                x,
                mix(low, high, v) - 0.087 * d + q,
                0.25 + 0.243 * Math.sin(Math.PI * v) + q - 0.298 * d,
              ]
            },
            54,
            8
          )
        }
      s.patch(
        [410, 400, 605, 481],
        (u, v) => [w * (u - 0.5), 3.246 + 0.23 * Math.sin(15 * u), 0.04 - v * 1.281],
        30,
        2
      )
    })
  s.face(clock, () => {
    s.plane(-1.41, 1.41, 10.628, 13.047, 0.099, [458, 353, 505, 381])
    s.plane(-1.057, 1.057, 13.041, 15.624, 0.094, [467, 310, 497, 351])
  })
}
function gardenWall(s: Survey) {
  for (const face of garden)
    s.face(face, (w) => {
      const n = Math.ceil(w / 5.807)
      for (let j = 0; j < n; j++)
        s.plane(
          w * (j / n - 0.5),
          w * ((j + 1) / n - 0.5),
          -0.04,
          3.617,
          0.282,
          [94, 324, 276, 336, 94, 404, 276, 405]
        )
    })
  s.face(garden[garden.length - 1], () => {
    s.plane(-1.371, 1.371, 2.518, 2.976, 0.301, [397, 333, 445, 339, 397, 348, 445, 353])
  })
}
function screens(k: Kit) {
  for (const wall of courts)
    on(k, wall, (w) => {
      const low = wallFooting(...wall, base(wall), -0.035)
      k.box(0, (1.827 + low) / 2, -0.019, w + 0.04, 1.827 - low, 0.445, 'brick:#e7d5bc')
      for (const y of [0.145, 1.841]) k.box(0, y, 0.014, w + 0.041, 0.172, 0.585, honey)
      k.box(0, 2.447, -0.123, w, 1.136, 0.057, iron)
      const n = Math.round(w / 0.135)
      for (let j = 0; j < n; j++) {
        const x = ((j + 0.5) / n - 0.5) * w
        k.box(x, 2.331, 0.168, 0.022, 1.031, 0.023, iron)
      }
      // Loose racemes emerge at intervals among individual leaflets. Keep
      // the variety deterministic when this part of the street is revisited.
      let seed = Math.round(w * 1000)
      const random = () => ((seed = Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
      const palette = ['#496c27', '#5b7425', '#698336', '#364d17', '#344911', '#486328', '#7b9237', '#91a63a']
      for (let stem = 0; stem < 365; stem++) {
        const start = (random() - 0.5) * w
        const high = 3.803 + 0.137 * Math.sin(start * 1.164) + 0.136 * Math.cos(start * 0.711)
        const y = 2.001 + random() * (high - 1.864)
        const depth = 0.417 + 0.214 * Math.sin((Math.PI * (y - 1.71)) / 2.02) + random() * 0.163
        const incline = random() - 0.5
        const height = 0.133 + random() * 0.392
        for (let j = 0; j < 7; j++) {
          const t = j / 7,
            x = start + incline * t * 0.463,
            a = y - t * height,
            z = depth + 0.053 * Math.cos(t * 3.1416)
          const size = 0.052 + random() * 0.079
          const d = j % 2 ? 1 : -1
          const colour = palette[Math.floor(random() * (y > 3 ? 8 : 6))]
          k.tri(
            [x, a, z],
            [x + size * d, a - size * 0.15, z + 0.045],
            [x + size * d * 1.56, a - size * 0.753, z],
            colour
          )
          k.tri(
            [x, a, z],
            [x + size * d * 1.56, a - size * 0.753, z],
            [x + size * d * 0.576, a - size * 0.718, z + 0.035],
            colour
          )
        }
        if (random() < 0.137) {
          const height = 0.192 + random() * 0.312
          for (let j = 0; j < 10; j++) {
            const t = j / 10,
              r = 0.019 + (1 - t) * 0.031
            const x = start + Math.sin(j * 2.86) * r * 0.76 + t * incline * 0.168,
              z = depth + 0.067 + Math.cos(j * 2.86) * r * 0.763
            k.ball(x, y - 0.05 - height * t, z, r, r * 0.865, r * 0.921, t < 0.531 ? '#9681b4' : '#b8a2cd')
          }
        }
      }
    })
  for (const face of garden)
    on(k, face, (w) => {
      const low = wallFooting(...face, base(face), -0.104)
      k.box(0, (3.536 + low) / 2, 0, w + 0.079, 3.536 - low, 0.531, 'brick:#bb785b')
      k.box(0, 3.553, 0, w + 0.127, 0.091, 0.618, honey)
      k.box(0, 3.727, 0, w + 0.208, 0.231, 0.743, stone)
      for (let j = 0; j < w / 0.186; j++) k.box(j * 0.186 - w / 2, 3.422, 0.268, 0.083, 0.169, 0.113, brick)
    })
  on(k, garden[garden.length - 1], () => {
    k.box(0, 2.754, 0.288, 2.804, 0.513, 0.018, trim)
    k.box(-3.512, 0.699, 0.438, 0.616, 1.536, 0.44, 'metal:#962625')
    k.box(-3.512, 1.498, 0.438, 0.674, 0.102, 0.481, 'metal:#991923')
    k.box(-3.512, 1.224, 0.696, 0.428, 0.081, 0.068, iron)
    k.box(-3.512, 0.954, 0.673, 0.235, 0.281, 0.037, '#f4eee0')
  })
  on(k, clock, () => {
    k.box(0, 10.848, -0.701, 2.836, 4.457, 1.543, stone)
    k.box(0, 14.183, -0.746, 2.14, 2.924, 1.627, stone)
    for (const d of [-1, 1]) {
      k.cyl(d * 1.027, 15.731, -0.179, 0.031, 0.193, 1.677, trim, 7)
      k.box(d * 0.542, 15.829, -0.665, 1.344, 0.114, 1.749, trim, 0, 0, -d * 0.643)
    }
  })
}

// Montagu House turns the corner into Sussex Street. Its brick return
// rises above the plainer neighbouring shops on the long street frontage.
function montagu(s: Survey) {
  s.face(corner, (w) => {
    s.plane(-w / 2, w / 2, 0, 4.368, 0.087, [315, 841, 696, 829, 302, 1366, 697, 1402])
    s.plane(-w / 2, w / 2, 4.369, 13.376, 0.089, [392, 106, 675, 58, 312, 839, 692, 831])
    s.plane(-1.607, 1.607, 4.434, 13.019, 0.273, [432, 100, 610, 68, 382, 836, 635, 825])
  })
  s.face(shops, (w) => s.plane(11.27, w / 2, 4.332, 13.37, 0.081, [695, 72, 884, 213, 720, 834, 944, 870]))
}
function sussex(s: Survey) {
  s.face(cafe, (w) => {
    s.plane(-w / 2, w / 2, 4.381, 13.379, 0.081, [602, 223, 889, 375, 631, 959, 955, 1009])
  })
  s.face(corner, () => s.plane(-1.221, 1.221, 13.53, 15.446, -0.135, [416, 57, 528, 44, 413, 159, 532, 149]))
}
function little(s: Survey) {
  s.face(shops, (w) => {
    s.plane(-w / 2, -10.92, 0.014, 6.96, 0.085, [68, 13, 656, -2, 63, 475, 651, 506])
    s.plane(-17.883, -14.1, 0.527, 2.986, 0.308, [134, 287, 411, 286, 135, 445, 412, 454])
    // Window bays in grey Gault brick.
    for (let j = 0; j < 8; j++) {
      const left = -w / 2 + ((w / 2 + 11.27) * j) / 8,
        right = -w / 2 + ((w / 2 + 11.27) * (j + 1)) / 8
      s.plane(left, right, 6.951, 9.685, 0.052, [696, 0, 941, 172])
      if (j >= 2) s.plane(left, right, 4.036, 6.969, 0.048, [698, 0, 948, 174])
    }
  })
}
function premier(s: Survey) {
  s.face(shops, () => {
    s.plane(-10.924, -5.32, 0, 4.105, 0.086, [567, 231, 959, 196, 561, 542, 958, 579])
  })
}
function bookshop(s: Survey) {
  s.face(shops, () => {
    s.plane(-5.326, 2.269, 0.014, 4.081, 0.084, [64, 123, 939, 1, 54, 625, 946, 720])
  })
}
function display(s: Survey) {
  s.face(shops, () => {
    s.plane(2.257, 6.04, 0.021, 4.053, 0.096, [103, 285, 346, 259, 106, 457, 346, 478])
    s.plane(6.04, 7.894, 0.021, 4.053, 0.096, [346, 259, 481, 247, 346, 478, 481, 488])
    s.plane(7.894, 11.27, 0.021, 4.053, 0.096, [481, 247, 661, 229, 481, 488, 661, 505])
    s.plane(11.036, 11.239, 0.021, 4.053, 0.102, [777, 232, 804, 518])
  })
}
function montaguHouse(k: Kit) {
  for (const face of [cafe, corner, shops])
    on(k, face, (w) => {
      const start = face === shops ? 11.27 : -w / 2,
        end = w / 2,
        x = (start + end) * 0.5
      // The pavement drops around the corner. Keep the windows level
      // and bring the plinth below the low end of each frontage.
      const low = wallFooting(...face, base(face), 0)
      k.box(0, (0.055 + low) / 2, 0.059, w, 0.055 - low, 0.17, honey)
      k.box(x, 11.335, -2.238, end - start, 4.056, 4.465, brick)
      k.box(x, 4.331, 0.117, end - start + 0.052, 0.139, 0.434, trim)
      for (const y of [13.358, 13.512]) k.box(x, y, 0.039, end - start + 0.258, 0.216, 0.752, '#393333')
      k.box(x, 14.623, -1.074, end - start, 2.95, 0.122, slate, -0.673)
      const count = face === corner ? 1 : face === shops ? 2 : 3
      for (let j = 0; j < count; j++) {
        const u = mix(start, end, (j + 0.5) / count)
        k.box(u, 14.464, -0.931, 2.344, 1.94, 1.537, slate)
        k.box(u, 15.426, -1.04, 2.611, 0.135, 1.96, slate)
        if (face !== corner) {
          k.box(u, 14.484, -0.164, 1.669, 1.625, 0.12, 'glass:#827e76')
          for (let t = -2; t < 3; t++) {
            k.box(u + t * 0.411, 14.484, -0.087, 0.051, 1.702, 0.067, trim)
            k.box(u, 14.484 + t * 0.409, -0.087, 1.701, 0.055, 0.061, trim)
          }
        }
      }
      if (face === corner) {
        k.box(0, 8.526, 0.131, 3.18, 8.474, 0.245, honey)
        k.box(0, 7.532, 0.342, 3.131, 0.121, 0.552, stone)
        k.box(0, 7.776, 0.497, 2.884, 0.057, 0.082, trim)
        for (let i = -7; i <= 7; i++) k.cyl(0.192 * i, 7.671, 0.492, 0.036, 0.051, 0.252, trim, 6)
        for (const d of [-1, 1]) {
          k.box(d * 2.299, 1.994, 0.152, 0.083, 3.958, 0.214, honey)
          k.box(d * 0.903, 11.468, 0.298, 1.976, 0.14, 0.365, trim, 0, 0, -0.292 * d)
        }
      } else {
        for (const y of [0.117, 0.786, 3.41]) k.box(x, y, 0.146, end - start, 0.133, 0.226, '#52251f')
        k.box(x, 1.797, 0.049, end - start, 3.496, 0.11, 'glass:#938578')
        for (let j = 0; j < 5; j++) {
          const u = mix(start, end, (j + 0.5) / 5)
          k.box(u, 2.683, 0.116, (end - start) * 0.137, 0.058, 0.082, '!#f2c797')
          k.box(u, 2.572, 0.107, (end - start) * 0.118, 0.143, 0.037, '#7d5446')
        }
        for (let i = 0; i < 6; i++) k.box(mix(start, end, i / 5), 1.817, 0.177, 0.083, 3.259, 0.138, '#4a3028')
        k.box(x, 3.504, 0.775, end - start - 0.176, 0.121, 1.566, '#69252c', 0.285)
        k.box(x, 3.172, 1.49, end - start - 0.175, 0.352, 0.081, '#56202a')
        k.sign(x, 3.151, 1.536, 2.013, 0.277, 'C O S T A', '#56202a', '#f5ece0')
      }
    })
  on(k, shops, (w) => {
    const x = (11.27 - w / 2) / 2
    k.box(x, 9.671, 0.073, 11.27 + w / 2, 0.105, 0.321, '#858178')
    for (const u of [-17.943, -14.112]) k.box(u, 1.641, 0.191, 0.073, 2.604, 0.286, 'metal:#443d31')
    for (let i = 0; i < 3; i++)
      k.box(-12.787, -0.017 + 0.081 * i, 0.377 - i * 0.102, 2.682, 0.089, 0.265, 'pavement:#a59787')
    for (const u of [-10.932, -5.324, 2.29, 11.24]) k.box(u, 2.022, 0.087, 0.149, 4.045, 0.171, 'brick:#bdad98')
    for (const u of [-10.957, 11.271]) k.cyl(u, 4.771, 0.234, 0.047, 0.047, 9.581, iron, 8)
    k.box(7.9, 2.036, 0.054, 0.19, 4.028, 0.158, 'brick:#84705d')
    k.box(6.04, 2.036, 0.054, 0.19, 4.028, 0.158, 'brick:#84705d')
    for (const u of [-17.41, -14.978, -12.601]) {
      k.box(u, 4.382, 0.198, 1.436, 0.095, 0.463, trim)
      k.box(u, 5.249, 0.424, 1.446, 0.051, 0.067, iron)
      for (let t = -5; t <= 5; t++) k.box(u + t * 0.139, 4.819, 0.416, 0.021, 0.843, 0.019, iron)
    }
  })
}

function detail(k: Kit) {
  gatehouse(k)
  masonry(k)
  screens(k)
  montaguHouse(k)
}
// Survey coordinates refer to the originals at 960 px wide. A preview's
// rounded dimensions must never move a window or the gatehouse tracery.
export const sidneyCollegeImages = [
  ['lodge', lodge, 0.977, 1442.5],
  ['tower', tower, 0.912, 1280],
  ['wall', gardenWall, 1.323, 640],
  ['range', ranges, 1.154, 640],
  ['oriel', oriels, 1.021, 1446],
  ['wisteria', wisteria, 0.933, 640],
  ['montagu', montagu, 1.149, 1437],
  ['sussex', sussex, 1.071, 1544],
  ['little', little, 1.056, 638.5],
  ['premier', premier, 1.082, 720],
  ['bubble', display, 0.809, 720],
  ['oxfam', bookshop, 1.203, 720],
] as const
function Layer({ entry: [file, paint, exposure, height] }: { entry: (typeof sidneyCollegeImages)[number] }) {
  const map = usePhoto('/sidney-college/' + file + '.jpg')
  const geometry = useMemo(() => {
    const s = new Survey()
    paint(s)
    return s.finish(960, height)
  }, [paint, height])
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
      <meshStandardMaterial map={map} color={new T.Color().setScalar(exposure)} roughness={0.79} />
    </mesh>
  )
}
export function SidneyCollege() {
  return (
    <>
      <Model paint={detail} />
      {sidneyCollegeImages.map((entry) => (
        <Suspense key={entry[0]} fallback={null}>
          <Layer entry={entry} />
        </Suspense>
      ))}
    </>
  )
}
