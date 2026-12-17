import * as T from 'three'
import { xuZhimo } from '../geo/xuZhimo'

// The boundary of the polished face, in pixels of Charles01's 3648 × 2736
// photograph. The exposed marble retains the natural seam across the poem.
// https://commons.wikimedia.org/wiki/File:Xu_Zhimo_memorial_stone_Kings_College_Cambridge_1_of_2.JPG
// Photo projection and texture adaptation licensed CC BY-SA 3.0.
const perimeter = [
  [1155, 790],
  [1235, 745],
  [1305, 731],
  [1363, 695],
  [1454, 661],
  [1565, 678],
  [1646, 663],
  [1769, 676],
  [1842, 700],
  [1909, 697],
  [1975, 726],
  [2020, 760],
  [1988, 850],
  [2052, 888],
  [2123, 970],
  [2141, 1075],
  [2079, 1145],
  [2052, 1171],
  [2118, 1240],
  [2218, 1288],
  [2256, 1387],
  [2217, 1476],
  [2162, 1555],
  [2134, 1622],
  [2063, 1658],
  [2023, 1718],
  [1990, 1817],
  [1945, 1843],
  [1934, 1916],
  [1876, 1960],
  [1837, 2042],
  [1786, 2056],
  [1701, 2042],
  [1630, 2130],
  [1532, 2195],
  [1413, 2197],
  [1325, 2180],
  [1256, 2140],
  [1220, 2048],
  [1121, 2004],
  [1047, 1975],
  [955, 1970],
  [922, 1930],
  [809, 1899],
  [769, 1822],
  [757, 1703],
  [788, 1586],
  [780, 1416],
  [763, 1357],
  [780, 1262],
  [798, 1199],
  [872, 1116],
  [924, 1056],
  [999, 943],
  [1044, 899],
  [1133, 862],
] as const

// Undo foreshortening using the two pairs of baselines, then lean the
// inscription backwards. Dimensions and the unseen back are estimates.
function project(u: number, v: number) {
  const dx = u - 1500
  const y = (v - 1380 - 0.175 * dx) / (1 + 0.000207 * dx)
  const x = (dx / (1 + 0.00017 * dx) + y * 0.345) / (1175 * (1 + y * 0.00017)) + 0.015
  return [x, 0.614 - y * 0.00073]
}

function chip(i: number, j: number) {
  const n = Math.sin(i * 19.711 + j * 7.311) * 43758.5453
  return n - Math.floor(n) - 0.5
}

// Use a small atlas region for the inscription and a patch of the uncut
// right flank for the return. The source JPEG stays in its original form.
export const xuAtlas = { left: 720, top: 620, width: 1800, height: 1640 }

export function xuStoneGeometry() {
  const positions: number[] = [],
    colours: number[] = [],
    uv: number[] = [],
    faces: number[] = []
  const { width, height, depth } = xuZhimo
  function point(x: number, y: number, z: number, u: number, v: number, tone: number, stain = 0) {
    positions.push(((x + 0.033) * width) / 1.552, (y * height) / 1.17, (z * depth) / 1.03)
    uv.push((u - xuAtlas.left) / xuAtlas.width, 1 - (v - xuAtlas.top) / xuAtlas.height)
    colours.push(tone * (1 - 0.12 * stain), tone * 0.978, tone * (0.929 - 0.26 * stain))
  }
  // Clockwise loops from the centre of the inscription to the back.
  const segments = perimeter.length * 4
  function connect(previous: number, current: number) {
    for (let i = 0; i < segments; i++) {
      const j = (i + 1) % segments
      faces.push(previous + i, current + j, current + i, previous + i, previous + j, current + j)
    }
  }
  point(0.015, 0.614, 0.208, 1500, 1380, 0.94)
  const rim: number[][] = []
  const bands = 14
  for (let step = 1; step <= bands; step++) {
    const r = step / bands
    const start = positions.length / 3
    for (let i = 0; i < segments; i++) {
      const index = Math.floor(i / 4)
      const a = perimeter[index],
        b = perimeter[(index + 1) % perimeter.length]
      const u = T.MathUtils.lerp(1500, T.MathUtils.lerp(a[0], b[0], (i % 4) / 4), r)
      const v = T.MathUtils.lerp(1380, T.MathUtils.lerp(a[1], b[1], (i % 4) / 4), r)
      const [x, y] = project(u, v)
      const edge = r ** 12
      const z = 0.519 - y * 0.505 + chip(i, step) * (0.002 + edge * 0.04) - edge * 0.035
      // Moss collects at the foot and on the broken upper lip. Keep the
      // clean centre of the face pale, including the fifth line of script.
      const foot = 1 - T.MathUtils.smoothstep(y + chip(i, step) * 0.065, 0, 0.156)
      const stain = Math.max(foot, edge * (0.59 + chip(i, step) * 0.54))
      const colour = (0.94 - edge * (0.255 + chip(i, step) * 0.21)) * (1 - 0.51 * foot)
      point(x, y, z, u, v, colour, stain)
      if (step === bands) rim.push([x, y, z])
      if (step === 1) faces.push(0, start + ((i + 1) % segments), start + i)
    }
    if (step > 1) connect(start - segments, start)
  }
  const polished = faces.length
  // Sculpt the unpolished sides separately from the irregular outline of
  // the cut face. Carrying the chips around the full volume creates ridges.
  // The first coordinate indexes a vertex of the clockwise photo outline.
  const profile = [
    [0, -0.54, 1.04],
    [4, -0.25, 1.154],
    [8, 0.11, 1.13],
    [11, 0.3, 1.08],
    [16, 0.48, 0.9],
    [20, 0.616, 0.747],
    [23, 0.632, 0.52],
    [26, 0.664, 0.31],
    [29, 0.728, 0.08],
    [31, 0.706, -0.021],
    [35, 0.27, -0.049],
    [39, -0.11, -0.047],
    [43, -0.508, -0.033],
    [45, -0.601, 0.13],
    [48, -0.761, 0.49],
    [50, -0.78, 0.648],
    [52, -0.713, 0.857],
    [55, -0.58, 0.994],
    [56, -0.54, 1.04],
  ]
  // Fold the rough marble sample back on itself, without stretching its
  // vertical grain to a single point where the rear closes.
  const fold = (v: number) => 1 - 2 * Math.abs(v - Math.floor(v) - 0.5)
  const sideBands = 38
  for (let j = 0; j <= sideBands; j++) {
    const t = j / sideBands
    const start = positions.length / 3
    const shoulder = Math.min(1, t * 4.2)
    const round = T.MathUtils.smoothstep(t, 0.36, 1.04)
    const back = 1 - 0.98 * Math.pow(round, 2.7)
    const bulge = Math.sin(Math.PI * t)
    for (let i = 0; i < segments; i++) {
      const [x, y, z] = rim[i]
      const slot = i / 4
      const n = profile.findIndex((p) => p[0] > slot)
      const [s, ax, ay] = profile[n - 1],
        [e, bx, by] = profile[n]
      const f = (slot - s) / (e - s)
      const tx = T.MathUtils.lerp(ax, bx, f),
        ty = T.MathUtils.lerp(ay, by, f)
      const a = T.MathUtils.lerp(x, (tx + 0.039) * back - 0.039, shoulder)
      const b = T.MathUtils.lerp(y, (ty - 0.427) * back + 0.427, shoulder)
      const c = T.MathUtils.lerp(z, T.MathUtils.lerp(0.48 - ty * 0.516, -0.474, t), shoulder) - 0.046 * round
      // Sample fractures in metres. Varying the height by vertex index
      // would leave radial ridges as the rear rings contract.
      const noise =
        bulge *
        (Math.sin(a * 17 + b * 21 + c * 12) * 0.011 +
          Math.sin(a * 33 - b * 14 - c * 35) * 0.008 +
          Math.sin(a * 41 + b * 43 - c * 21) * 0.004 +
          Math.sin(a * 76 - b * 58 + c * 55) * 0.003)
      const px = a + noise * tx
      const py = b + noise * (ty - 0.427)
      const pz = c - noise * (0.5 + round)
      const roughU = 2244 + 194 * fold(3.07 * px + 2.35 * pz + 0.51 * py)
      const roughV = 1544 + 516 * fold(1.19 * py - 0.26 * px - 0.84 * pz)
      const tone = (0.476 + 0.223 * bulge + noise * 2) * (0.58 + 0.42 * T.MathUtils.smoothstep(py, 0.02, 0.29))
      point(px, py, pz, roughU, roughV, tone)
    }
    if (j > 0) connect(start - segments, start)
  }
  const last = positions.length / 3 - segments
  const centre = positions.length / 3
  point(-0.039, 0.427, -0.526, 2278, 1831, 0.53)
  for (let i = 0; i < segments; i++) faces.push(last + i, last + ((i + 1) % segments), centre)
  const mesh = new T.BufferGeometry()
  mesh.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  mesh.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  mesh.setAttribute('color', new T.Float32BufferAttribute(colours, 3))
  mesh.setIndex(faces)
  mesh.addGroup(0, polished, 0)
  mesh.addGroup(polished, faces.length - polished, 1)
  mesh.computeVertexNormals()
  mesh.computeBoundingBox()
  return mesh
}
