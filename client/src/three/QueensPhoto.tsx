import { Suspense, useEffect, useMemo } from 'react'
import * as T from 'three'
import { usePrepareShader } from './Optics'
import { usePhoto } from './usePhoto'
import { type Vec2 } from '../geo'
import { length, yawOf } from './streetPlan'
import type { Kit } from './kit'
import { Model } from './Model'
import { QueensBridge } from './QueensBridge'
import { buildingLevel, wallFooting } from './foundations'
import { courtEave, riverDrop } from './queensLevels'
import { riverBanks } from './riverBanks'

// Photo control points in pixels, left to right across the upper edge,
// then the lower edge. The stepped stonework is real geometry and the
// original survey images are preserved intact. See /queens/README.md.
type Patch = [number, number, number, number] | [number, number, number, number, number, number, number, number]
type Wall = readonly [Vec2, Vec2]
const west: Wall = [
  [-161.64, 195.13],
  [-153.54, 207.64],
]
// Measured along the river elevation from the centre of the bridge.
// The gable return and the buttress enclose the interval −11.33 to −6.58.
const northSash = -10.288,
  oriel = -8.123
const northGable: Wall = [
  [-172.02, 181.52],
  [-169.22, 186.32],
]
const buttress: Wall = [
  [-165.8, 190.01],
  [-165.12, 191.04],
]
// Follow the two steps in w148215562 rather than stretching the oblique
// photograph across the return into the President's Lodge.
const northReturns: Wall[] = [
  [[-170.48, 180.7], northGable[0]],
  [northGable[1], [-167.76, 185.6]],
  [
    [-167.76, 185.6],
    [-165.18, 189.58],
  ],
  [[-165.18, 189.58], buttress[0]],
  buttress,
  [buttress[1], [-164.48, 190.73]],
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
// The lowest sashes are partly hidden by Silver Street Bridge. Follow the
// string course around the corner to recover the floor above the footway.
const essexString = 3.515,
  essexSills = [0.65, 4.28, 8.56]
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
  riverClay = 'brick:#d4cabb',
  trim = 'stone:#e4cfac',
  metal = 'metal:#43403b'
// Use one rigid transform for the joinery and the photo on each wing. The
// bridge photograph supplies both Cripps and two windows across the river.
function wallLevel(wall: Wall) {
  if (wall === cripps || wall === crippsReturn) return buildingLevel('r1999159')
  if (silver.includes(wall)) return buildingLevel('w148215563')
  if (essex.includes(wall)) return buildingLevel('w148215550')
  return buildingLevel('w148215562') - riverDrop
}
function facade(k: Kit, wall: Wall, paint: (width: number, level: number) => void) {
  const [a, b] = wall
  const y = wallLevel(wall)
  k.at(a[0], y, a[1], yawOf(a, b), () => paint(length(a, b), y))
}
class Panels {
  vertices: number[] = []
  uv: number[] = []
  faces: number[] = []
  origin = new T.Matrix4()
  constructor(
    private w: number,
    private h: number,
    private grid = [14, 4]
  ) {}
  on(wall: Wall, draw: (width: number) => void) {
    const [a, b] = wall
    this.origin.makeRotationY(yawOf(a, b)).setPosition(a[0], wallLevel(wall), a[1])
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
    // A rectified strip with equal end heights and parallel edges needs
    // only two triangles, including the short brick courses at pavement level.
    const [n, m] = l === r && ax === cx && bx === dx && !peakDepthRatio ? [1, 1] : this.grid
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
  // Keep the stone and tracery from the photograph. Cut round the pointed
  // head, then turn its edge back into the brick with a shallow splay.
  lancet(
    x: number,
    base: number,
    width: number,
    height: number,
    [left, top, right, bottom]: T.Vector4Tuple,
    part: 'full' | 'surround' | 'glazing' = 'full'
  ) {
    const outline = [
      [0, 0],
      [1, 0],
      [1, 0.66],
      [0.944, 0.816],
      [0.784, 0.921],
      [0.5, 1],
      [0.216, 0.921],
      [0.056, 0.816],
      [0, 0.66],
    ]
    const point = new T.Vector3()
    const first = this.vertices.length / 3
    const profile =
      part === 'glazing'
        ? [[0.16, 0.073]]
        : [
            [0, 0.028],
            [0, 0.143],
            [0.16, 0.073],
          ]
    const layers = profile.length
    for (let i = 0; i < outline.length; i++) {
      const [a, b] = outline[i]
      const index = first + i * layers
      const next = first + ((i + 1) % outline.length) * layers
      for (const [inset, z] of profile) {
        const u = mix(a, 0.5, inset),
          v = mix(b, 0.5, inset)
        point.set(x + (u - 0.5) * width, base + v * height, z).applyMatrix4(this.origin)
        this.vertices.push(point.x, point.y, point.z)
        this.uv.push(mix(left, right, u) / this.w, 1 - mix(bottom, top, v) / this.h)
      }
      for (let j = 0; j < layers - 1; j++) {
        const s = index + j,
          t = next + j
        this.faces.push(s, t, t + 1, s, t + 1, s + 1)
      }
      if (part !== 'surround' && i && i < outline.length - 1)
        this.faces.push(first + layers - 1, index + layers - 1, next + layers - 1)
    }
  }
  // Register the jambs and sills on all three levels. The first-floor
  // photograph supplies the shorter lights hidden behind Silver Street Bridge.
  sashBay(x: number, width: number, columns: T.Vector4Tuple) {
    const point = new T.Vector3()
    const xs = [-width / 2, -0.76, 0.76, width / 2]
    // Height above Silver Street, row at the left edge, slope in the photo.
    const rows = [
      [0.22, 1043, -0.055],
      [essexSills[0], 1017, -0.07],
      [3.12, 880, -0.129],
      [essexString, 862, -0.135],
      [essexString, 1043, -0.055],
      [essexSills[1], 1017, -0.07],
      [7.09, 880, -0.129],
      [essexSills[2], 809, -0.14],
      [10.57, 711, -0.184],
      [11.26, 684, -0.184],
    ]
    for (let j = 0; j < rows.length; j++) {
      const [y, intercept, slope] = rows[j]
      for (let i = 0; i < 4; i++) {
        // The two closer uprights lean left by up to 14 px at the eaves.
        const u =
          columns[i] -
          (Math.max(0, columns[i] - 600) * 0.019 * Math.max(0, y - essexString)) / (11.26 - essexString)
        point.set(x + xs[i], y, 0.061).applyMatrix4(this.origin)
        const n = this.vertices.length / 3
        this.vertices.push(point.x, point.y, point.z)
        this.uv.push(u / this.w, 1 - (intercept + slope * u) / this.h)
        if (i && j && rows[j - 1][0] !== y) this.faces.push(n - 5, n - 4, n, n - 5, n, n - 1)
      }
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

// The brick courses in the distant photograph are only a few pixels high.
// Continue the metre-scaled brick scan round each corner instead, including
// the weathered courses below the low string visible from a punt.
function riverBrick(k: Kit, w: number, h: number, level: number) {
  k.box(w / 2, (h - level) / 2, -0.047, w + 0.014, h + level, 0.19, riverClay)
  k.box(w / 2, 0.42 - level, 0.026, w + 0.035, 0.97, 0.138, 'brick:#bdad96')
  k.box(w / 2, 0.174 - level, 0.069, w + 0.04, 0.424, 0.098, 'brick:#929a75')
  k.box(w / 2, 0.936 - level, 0.075, w + 0.08, 0.108, 0.175, 'stone:#fff7dc')
}

// Two segmental arches survive in the brickwork, one down by the water.
function blindArch(k: Kit, x: number, y: number, z: number, radius: number, rise: number) {
  for (let i = 0; i < 11; i++) {
    const a = (i / 11 - 0.5) * Math.PI,
      b = ((i + 1) / 11 - 0.5) * Math.PI
    const edge = (t: number, d: number): T.Vector3Tuple => [
      x + (radius + d) * Math.sin(t),
      y + (rise + d) * Math.cos(t),
      z,
    ]
    const brick = i % 3 ? 'brick:#c8b99c' : 'brick:#e4c7a7'
    k.tri(edge(a, 0), edge(b, 0), edge(b, 0.156), brick)
    k.tri(edge(a, 0), edge(b, 0.156), edge(a, 0.156), brick)
  }
}

// Keep the opening centred between the existing jambs. A fitted stone
// head leaves the brick bond visible in both corners below the lamp.
function bridgePortal(k: Kit) {
  const stone = 'portland:#f3dfbc'
  const spring = 3.0665,
    radius = 0.987,
    rise = 0.601
  // Only the feet of the jambs and the boards move with the landing.
  // The arch and lamp stay registered to the string course above.
  const sill = riverDrop - 0.015,
    mid = (spring + sill) / 2
  for (const d of [-1, 1]) k.box(radius * d, mid, 0.093, 0.236, spring - sill, 0.317, stone)
  k.box(0, mid, 0.113, 1.751, spring - sill, 0.091, '#241b17')
  for (let i = 0; i < 11; i++) {
    const a = Math.PI * (i / 11 - 0.5),
      b = a + Math.PI / 11
    const x = radius * Math.sin(a),
      y = spring + rise * Math.cos(a)
    const dx = radius * Math.sin(b) - x,
      dy = spring + rise * Math.cos(b) - y
    k.box(
      x + dx / 2,
      y + dy / 2,
      0.093,
      Math.hypot(dx, dy) + 0.048,
      0.236,
      i % 2 ? 0.317 : 0.329,
      stone,
      0,
      0,
      Math.atan2(dy, dx)
    )
    k.tri([0, spring, 0.151], [x + dx, y + dy, 0.151], [x, y, 0.151], '#241b17')
    const board = (i - 5) * 0.151
    const top = spring + rise * Math.sqrt(1 - (board / radius) ** 2)
    k.box(board, (top + sill) / 2, 0.167, 0.141, top - sill, 0.037, i % 3 ? '#34261c' : '#3e2e23')
  }
  for (const h of [sill + 0.443, spring - 0.474]) k.box(0, h, 0.189, 1.667, 0.059, 0.036, metal)
  k.box(0, 3.766, 0.25, 0.477, 0.065, 0.463, metal)
  k.cyl(0, 4.011, 0.368, 0.149, 0.117, 0.39, '!#fbdba1', 6)
  k.cyl(0, 4.267, 0.368, 0.041, 0.192, 0.127, metal, 6)
  for (let i = -1; i <= 1; i++) {
    const a = (i * Math.PI) / 3
    k.box(
      0.134 * Math.sin(a),
      4.005,
      0.368 + 0.134 * Math.cos(a),
      0.022,
      0.424,
      0.022,
      metal,
      0.082 * Math.cos(a),
      0,
      -0.082 * Math.sin(a)
    )
  }
}

function lodgeGeometry(k: Kit) {
  for (const wall of northReturns) facade(k, wall, (w, level) => riverBrick(k, w, 7.749, level))
  facade(k, northGable, (w, level) => {
    riverBrick(k, w, 7.749, level)
    k.tri([0, 7.749, 0.048], [w, 7.749, 0.048], [w / 2, 11.5, 0.048], riverClay)
    // The three small lights sit above the string, with a low twin
    // opening and the outline of a blocked arch below.
    k.box(w / 2, 3.844, 0.096, w + 0.144, 0.13, 0.244, trim)
    for (const [x, y, size, colour] of [
      [w * 0.38, 5.424, 0.64, '#352c23'],
      [w * 0.64, 5.424, 0.64, 'brick:#c6a48a'],
      [w * 0.32, 6.991, 0.44, '#895b42'],
    ] as const) {
      k.box(x, y, 0.061, 0.36 * size, 1.01 * size, 0.048, colour)
      k.box(x, y - 0.52 * size, 0.093, 0.67 * size, 0.115 * size, 0.193, trim)
      for (const d of [-1, 1]) {
        k.box(x + d * 0.23 * size, y, 0.073, 0.117 * size, size, 0.095, trim)
        k.box(
          x + d * 0.112 * size,
          y + 0.512 * size,
          0.074,
          0.325 * size,
          0.153 * size,
          0.101,
          trim,
          0,
          0,
          -d * 0.5
        )
      }
    }
    const slot = w * 0.4
    k.box(slot, 2.681, 0.084, 0.73, 0.441, 0.082, '#302a25')
    for (const dx of [-0.343, 0, 0.343]) k.box(slot + dx, 2.681, 0.142, 0.081, 0.44, 0.088, trim)
    for (const dy of [-0.236, 0.236]) k.box(slot, 2.681 + dy, 0.142, 0.836, 0.071, 0.139, trim)
    blindArch(k, w * 0.742, 2.81, 0.072, 0.482, 0.435)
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
  facade(k, west, (_, level) => {
    const h = courtEave
    const end = 14.92,
      begin = -16.73,
      run = 4.171
    k.box(-0.915, 3.84 - level / 2, -0.216, end - begin, 7.84 + level, 0.401, clay)
    // Leave the portal and the ends of the timber bridge clear.
    for (const [a, b] of [
      [-5.3, -1.84],
      [1.84, end],
    ])
      k.at(a, 0, 0, 0, () => riverBrick(k, b - a, h, level))
    k.box(0, 3.87 - level / 2, -0.04, 3.67, 7.74 + level, 0.165, riverClay)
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
      k.box(x, 6.403 - level / 2, 0.119, 1.211, 12.83 + level, 0.668, riverClay)
      k.box(x, 0.233 - level, 0.171, 1.223, 0.548, 0.639, 'brick:#9b9570')
      for (const y of [0.544 - level, 3.844, 7.761, 9.747, 12.555, 12.693])
        k.box(x, y, 0.128, 1.312, 0.128, 0.772, y < 8 ? trim : clay)
    }
    chimneys(k, [-14.1, -10.031], h, 12.274, -2.781)
    for (const x of [-7.231, -1.183, 6.284, 11.993]) {
      k.box(x, 9.293, -1.828, 1.315, 1.487, 1.352, trim)
      k.box(x, 10.041, -1.933, 1.536, 0.109, 1.871, 'slate:#9f9785')
    }
    blindArch(k, 9.763, 0.063 - level, 0.142, 1.399, 0.644)
    for (const x of [-11.362, -6.721, 14.542]) {
      // Keep the pipe at the bend tight to the brickwork for the shoulder view.
      const z = x > 0 ? 0.101 : 0.211
      k.cyl(x, 4.282 - level / 2, z, 0.069, 0.069, 6.733 + level, metal, 8)
      k.rod(x, 0.936 - level, z, x, 0.765 - level, z + 0.142, 0.069, metal, 8)
      for (const y of [1.147 - level, 3.844, 7.553]) k.box(x, y, z - 0.045, 0.207, 0.073, 0.219, metal)
    }
    bridgePortal(k)
    k.box(oriel, 5.388, 0.237, 2.621, 2.745, 0.586, 'portland:#e0cfb8')
    for (const y of [4.041, 6.757]) k.box(oriel, y, 0.34, 2.742, 0.169, 0.623, trim)
    for (const y of [4.79, 7.053]) k.box(northSash, y, 0.115, 1.467, 0.144, 0.229, trim)
    for (const dx of [-1.057, -0.28, 0.826]) k.box(oriel + dx, 3.59, 0.208, 0.194, 0.762, 0.581, trim)
    k.box(oriel + 0.27, 2.044, 0.118, 0.942, 0.09, 0.21, trim)
  })
}

// The downstream photograph shows the rose stone of the 1911 pair.
// Keep the opening outlines identical on the two photographic sheets.
const doubleLight: T.Vector4Tuple = [1731, 336, 1828, 504]
function roseLights(p: Panels, part: 'surround' | 'glazing') {
  const surrounds: [number, T.Vector4Tuple][] = [
    [6.49, [1433, 628, 1461, 723]],
    [8.77, [1472, 628, 1502, 728]],
  ]
  for (const [x, stone] of surrounds)
    p.lancet(x, 1.51, 1.65, 2.217, part === 'surround' ? stone : doubleLight, part)
}
function lodge() {
  // The remaining sheets are small roof panels and individual windows.
  const p = new Panels(1920, 1440, [4, 2])
  p.on(west, () => {
    // Two stacks frame three pointed windows. Only the upper tips
    // survive above the bridge on the lower storey in the source view.
    const left: T.Vector4Tuple = [1466, 375, 1544, 537]
    const single: T.Vector4Tuple = [1610, 367, 1664, 516]
    for (const x of [-2.337, 2.337]) {
      p.lancet(x, 4.71, 1.542, 2.443, x < 0 ? left : doubleLight)
      p.lancet(x, 1.405, 1.542, 2.362, x < 0 ? left : doubleLight)
    }
    p.lancet(0, 4.71, 1.106, 2.443, single)
    p.lancet(northSash, 1.65, 1.534, 2.078, left)
    p.sheet(
      northSash - 0.625,
      northSash + 0.625,
      4.79,
      7.053,
      0.114,
      [1156, 431, 1201, 422, 1159, 565, 1206, 567]
    )
    p.sheet(oriel - 0.13, oriel + 0.67, 2.047, 3.476, 0.108, [1291, 402, 1327, 548])
    p.lancet(6.49, 4.71, 1.65, 2.443, doubleLight)
    p.lancet(9.98, 4.71, 1.65, 2.443, left)
    p.lancet(12.69, 4.71, 1.106, 2.443, single)
    p.lancet(12.34, 1.51, 1.636, 2.217, doubleLight)
    roseLights(p, 'glazing')
    for (let i = 0; i < 8; i++) {
      const x = -16.712 + i * 3.95
      p.sheet(x, x + 3.95, 7.792, 11.201, 0.207, [1460, 129, 1586, 94, 1462, 317, 1586, 289], -4.098)
    }
    for (const x of [-7.231, -1.183, 6.284, 11.993])
      p.sheet(x - 0.656, x + 0.656, 8.55, 10.029, -1.14, [1602, 176, 1674, 157, 1601, 242, 1672, 222])
    p.sheet(oriel - 1.31, oriel + 1.31, 4.053, 6.704, 0.546, [1214, 397, 1337, 383, 1215, 559, 1338, 546])
  })
  return p.geometry()
}

function essexWalls() {
  const p = new Panels(1920, 1469)
  // Four bays and the two-bay return in w148215550. The first bay is
  // obscured by railings, so use the matching third opening there.
  const bays: T.Vector4Tuple[] = [
    [478, 528, 604, 655],
    [320, 360, 429, 474],
    [474, 528, 604, 655],
    [655, 714, 798, 850],
    [850, 900, 999, 1074],
    [1074, 1136, 1256, 1350],
  ]
  for (const i of [0, 1])
    p.on(essex[i], (w) => {
      const count = i ? 2 : 4
      for (let j = 0; j < count; j++) p.sashBay(((j + 0.5) * w) / count, w / count, bays[i * 4 + j])
    })
  p.on(essex[2], (w) => {
    p.sheet(-0.027, w + 0.027, essexString, 11.26, 0.061, [214, 657, 1360, 436, 213, 1025, 1388, 960])
    for (let j = 0; j < 6; j++)
      p.sheet((w * j) / 6, (w * (j + 1)) / 6, 0.365, essexString, 0.067, [860, 712, 1025, 979])
    // The parapet hides the lowest courses. Reuse clear runs of brick
    // between the windows, correcting their slope in the same photograph.
    const bond = [
      [1033, 544, 1120, 530],
      [1267, 663, 1356, 651],
      [1028, 841, 1120, 833],
      [1267, 808, 1356, 800],
    ]
    for (let j = 0; j < 18; j++) {
      const [a, b, c, d] = bond[j % bond.length]
      p.sheet((w * j) / 18, (w * (j + 1)) / 18, -0.195, 0.344, 0.2, [a, b, c, d, a, b + 35, c, d + 35])
    }
  })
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
  p.on(west, () => roseLights(p, 'surround'))
  return p.geometry()
}
function essexPlinth(k: Kit, w: number, bays: number, level: number) {
  // The 2017 river elevation shows a pale ashlar foundation and a darker
  // brick course at the foot of the sashes, with the tide stain below.
  const ashlar = 'portland:#fff4de'
  const lower = 1.96,
    upper = level + 0.245
  k.box(w / 2, (lower + upper) / 2, 0.004, w + 0.056, upper - lower, 0.204, 'brick:#8cb9c3')
  // Recess the vertical joints by 5 mm. Flush mortar between the courses
  // keeps the bright tops of the stones out of view from a passing punt.
  const mortar = 'portland:#a09582',
    seam = 0.006
  k.box(w / 2, 0.989, 0.0555, w + 0.043, 2.058, 0.233, mortar)
  const blocks = bays * 3
  const courses = [-0.025, 0.468, 0.892, 1.268, 1.635, 2.011]
  const colours = [
    ['#928c6d', '#a79c7c', '#aba68c', '#b5ad89', '#899174'],
    ['#c9b99c', '#d3c6ac', '#cfc4b1', '#adab94', '#d6c6ab'],
    ['#e0d4bd', '#e8decf', '#decdb3', '#cfc3ae', '#f1dbc1'],
    ['#ebe0ce', '#faf1db', '#fff5df', '#e8dfcf', '#f7e7d3'],
  ]
  for (let row = 0; row < courses.length - 1; row++) {
    if (row) k.box(w / 2, courses[row], 0.114, w, seam, 0.126, mortar)
    const palette = colours[Math.min(row, colours.length - 1)]
    const offset = row % 2 ? 0.5 : 0
    const joint = (j: number) =>
      j === 0
        ? 0
        : j >= blocks + offset
          ? w
          : ((j - offset) * w) / blocks + 0.164 * Math.sin(j * 31.83 + row * 17.4)
    for (let j = 0; j < blocks + offset; j++) {
      const left = joint(j),
        right = joint(j + 1)
      const tint = palette[(j * 13 + row * 7 + Math.floor(j / 3)) % palette.length]
      k.box(
        (left + right) / 2,
        (courses[row] + courses[row + 1]) / 2,
        0.114,
        right - left - seam,
        courses[row + 1] - courses[row] - seam,
        0.126,
        'portland:' + tint
      )
    }
  }
  const n = Math.ceil(w / 0.286)
  const tide = (x: number) => 0.139 + 0.047 * Math.sin(x * 1.54) + 0.026 * Math.sin(x * 8.77)
  for (let j = 0; j < n; j++) {
    const a = (w * j) / n,
      b = (w * (j + 1)) / n
    const tint = 'brick:#758d7a'
    k.tri([a, -0.041, 0.188], [b, -0.041, 0.188], [b, tide(b), 0.188], tint)
    k.tri([a, -0.041, 0.188], [b, tide(b), 0.188], [a, tide(a), 0.188], tint)
  }
  // Tie plates at the foot of the iron rods visible on the upper floors.
  for (const t of bays === 4 ? [0.047, 0.49, 0.787] : [0.427]) {
    const x = w * t,
      tie = 'metal:#96978e'
    k.box(x, 2.349, 0.127, 0.613, 0.123, 0.051, tie)
    for (const d of [-1, 1]) k.box(x + d * 0.231, 2.349, 0.133, 0.21, 0.21, 0.061, tie, 0, 0, Math.PI / 4)
  }
  k.box(w / 2, 2.035, 0.095, w + 0.076, 0.094, 0.248, ashlar)
  k.box(w / 2, level + essexString, 0.038, w + 0.174, 0.204, 0.312, ashlar)
  for (let j = 0; j < bays; j++) {
    const x = ((j + 0.5) * w) / bays
    for (const y of essexSills) k.box(x, level + y, 0.11, 1.629, 0.109, 0.236, ashlar)
  }
}
function essexGeometry(k: Kit) {
  essex.forEach((wall, i) =>
    facade(k, wall, (w, level) => {
      if (i < 2) k.at(0, -level, -0.09, 0, () => essexPlinth(k, w, i ? 2 : 4, level))
      else {
        const foot = wallFooting(...wall, level, 0)
        k.box(w / 2, 0.2 + foot / 2, 0.028, w + 0.078, 0.4 - foot, 0.322, 'brick:#b6b2ab')
        const cap = ['portland:#d2c8b6', 'portland:#bfb7a8', 'portland:#c9bdab', 'portland:#c2b9ab']
        const step = (w + 0.126) / 24
        for (let i = 0; i < 24; i++)
          k.box((i + 0.5) * step - 0.063, 0.375, 0.078, step - 0.006, 0.092, 0.302, cap[i % cap.length])
        k.box(w / 2, essexString, 0.038, w + 0.174, 0.204, 0.312, trim)
        k.cyl(w - 0.588, 5.505 + foot / 2, 0.17, 0.047, 0.047, 11.08 - foot, metal, 6)
      }
      for (const [y, h, d] of [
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
      if (i === 1) {
        const x = w * 0.39,
          z = 0.139
        k.cyl(x, 5.505 - level / 2, z, 0.069, 0.069, 11.08 + level, metal, 8)
        for (const y of [0.566 - level, 2.218 - level, essexString, 7.09, 10.7])
          k.box(x, y, z - 0.031, 0.225, 0.071, 0.217, metal)
      }
    })
  )
}
function southGeometry(k: Kit) {
  facade(k, silver[0], (w, level) => {
    const foot = wallFooting(...silver[0], level, 0)
    k.box(1.803, 6.545 + foot / 2, -1.379, 3.652, 13.115 - foot, 3.396, clay)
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
    facade(k, wall, (w, level) => {
      const foot = wallFooting(...wall, level, 0)
      k.box(w / 2, 0.406 + foot / 2, 0.103, w + 0.023, 0.812 - foot, 0.234, clay)
      k.box(w / 2, 0.855, 0.131, w + 0.036, 0.119, 0.299, trim)
      for (const x of [w - 0.246, w * 0.61])
        k.cyl(x, 4.515 + foot / 2, 0.211, 0.051, 0.051, 9.039 - foot, metal, 8)
    })
  for (const face of [cripps, crippsReturn])
    facade(k, face, (w, level) => {
      const stone = 'stone:#efebda'
      // The lawn falls almost a metre below the southern entrance. Carry
      // the piers down through the plinth while keeping the slab edges level.
      const foot = wallFooting(...face, level, 0)
      k.box(w / 2, 0.02 + foot / 2, 0, w + 0.06, 0.04 - foot, face === cripps ? 0.19 : 0.48, 'stone:#b5aca0')
      for (const y of [2.362, 5.261, 8.223, 11.323]) {
        k.box(w / 2, y, 0.306, w + 0.149, 0.392, 1.17, stone)
        k.box(w / 2, y - 0.29, 0.306, w + 0.149, 0.159, 1.066, metal)
      }
      const count = face === cripps ? 15 : 4
      for (let j = 0; j <= count; j++) {
        const x = (w * j) / count
        if (j % 5 === 0) k.box(x, 5.755 + foot / 2, 0.445, 0.405, 11.57 - foot, 1.042, stone)
        else {
          k.box(x, 1.167 + foot / 2, 0.418, 0.256, 2.372 - foot, 0.624, stone)
          k.box(x, 6.896, 0.322, 0.127, 8.872, 0.357, metal)
        }
      }
    })
}

export function queensMasonry(k: Kit) {
  lodgeGeometry(k)
  essexGeometry(k)
  southGeometry(k)
}
function architecture(k: Kit) {
  queensMasonry(k)
  riverBanks(k)
}
export const queensElevations = [
  ['lodge', lodge, 1.18],
  ['essex', essexWalls, 1.2],
  ['bridge', river, 1.016],
  ['tower', towers, 1.21],
  ['range', southRange, 1.214],
] as const
function Layer({ entry: [file, build, exposure] }: { entry: (typeof queensElevations)[number] }) {
  const ref = usePrepareShader()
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
    <mesh ref={ref} geometry={geometry} receiveShadow>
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
