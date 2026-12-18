import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { arc } from '../regional/millGuestRelief'
import { bar, panel, quad, slates } from '../regional/millPanels'
import type { Point } from '../regional/millParadeRoof'
import { chimney, sashLight } from '../regional/millPenguin'
import { length, yawOf } from '../streetPlan'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// The surveyed edge follows the projecting bays. Preserve the existing
// wall setback and the three visual thresholds along Mill Road.
function shell(b: Feature): Feature {
  const points = b.points.map(([x, z], i): Vec2 => (i === 0 || i === 9 ? [x + 0.505, z - 0.746] : [x, z]))
  return { ...b, points }
}

const wall = 'stock:#c7b899',
  iron = 'metal:#3d3a38',
  red = 'brick:#ab755d',
  slate = 'slate:#969699',
  mortar = '#bba98f',
  stone = '#e8ddc8',
  timber = '#f1ede3',
  shadow = '#54473b'

// The six-metre rear wing has its own transverse pitch and a stack at
// each end. The valley runs up the rear slope of the main roof.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=Nzu49Fw4FwPM3EeLcO4jRg&heading=294.64&pitch=14&fov=65
function roofs(k: Kit, b: Feature, h: number) {
  const p = shell(b).points,
    a = p[9],
    end = p[0]
  const w = length(a, end),
    depth = length(a, p[8]),
    rise = 2.66
  k.at(a[0], 0, a[1], yawOf(a, end), () => {
    const l: Point = [0, h + rise, -depth / 2],
      r: Point = [w, h + rise, -depth / 2]
    slates(k, [0, h, 0], [w, h, 0], r, slate, l)
    slates(k, [w, h, -depth], [0, h, -depth], l, slate, r)
    k.rod(...l, ...r, 0.078, '#a7664a', 6)
    for (const peak of [l, r]) {
      const start: Point = [peak[0], h, 0],
        finish: Point = [peak[0], h, -depth]
      k.tri(start, finish, peak, wall, [
        [0, h],
        [depth, h],
        [depth / 2, h + rise],
      ])
      for (const corner of [start, finish]) k.rod(...corner, ...peak, 0.058, iron, 6)
    }
    const d = length(end, p[1]),
      span = length(p[1], p[2]),
      slope = 1.245
    const tip: Point = [w - span / 2, h + slope, -d],
      root: Point = [w - span / 2, h + slope, -depth + (slope * depth) / (2 * rise)]
    for (const x of [w - span, w]) slates(k, [x, h, -depth], [x, h, -d], tip, slate, root)
    k.tri([w - span, h, -d], [w, h, -d], tip, wall)
    k.rod(...tip, ...root, 0.077, '#a86c4f', 6)
    const buff = '#c49d75',
      clay = '#af674a'
    for (const x of [0.413, w / 3, (2 * w) / 3]) {
      chimney(
        k,
        x,
        h + rise + 1.107,
        -depth / 2,
        0.647,
        1.367,
        wall,
        [clay, buff, buff, x > 6 ? buff : clay],
        2.132
      )
    }
    chimney(k, w - span / 2, h + slope + 0.858, -d + 0.371, 0.746, 0.604, wall, [buff, buff])
    // The two narrower chimneys stand in line with the side wall.
    for (const z of [-1.897, -6.527])
      chimney(k, w - 0.189, h + 2.868, z, 0.577, 0.69, wall, [buff, buff], 3.169)
  })
}

// Shallow segmental heads spring off the capitals. The brick voussoirs
// on the secondary windows differ from the pale stone over the bays.
function windowHead(k: Kit, x: number, y: number, z: number, w: number, tint: string, brick = false) {
  // A straight lintel and two tapered springers preserve the shallow
  // segmental profile. The narrow exposed soffit follows the same line.
  const top = y + 0.057
  bar(k, x, y + 0.124, z, w, 0.134, z + 0.01, tint)
  for (const s of [-1, 1]) {
    const u = x + (s * w) / 2,
      v = x + s * w * 0.105
    k.tri([u, y, z], [v, top, z], [u, top, z], tint)
    quad(k, [u, y, z], [v, top, z], [v, top, z - 0.087], [u, y, z - 0.087], tint)
  }
  if (brick) {
    for (let i = -3; i <= 3; i += 2) panel(k, x + (w * i) / 9, y + 0.124, z + 0.007, w / 9, 0.134, '#b4795d')
  }
}

function upperLight(k: Kit, x: number, tint: string, curtain: number) {
  sashLight(k, x, 4.724, 0.024, 1.107, 1.824, 'glass:#7c8792', timber, 0.498, curtain)
  windowHead(k, x, 5.573, 0.118, 1.406, tint)
  k.box(x, 3.738, 0.095, 1.342, 0.133, 0.213, tint)
  for (const s of [-1, 1]) {
    k.box(x + s * 0.493, 3.619, 0.089, 0.114, 0.161, 0.151, tint)
    bar(k, x + s * 0.493, 3.665, 0.182, 0.165, 0.054, 0.086, tint)
  }
}

// A round shaft and collar support each abacus. Keep the three
// separately folded leaves on the outward-facing quadrant.
// https://www.greatercambridgeplanning.org/media/wpuf0qxn/mill-road-conservation-area-appraisal.pdf#page=47
function column(k: Kit, x: number, y: number, z: number, tint: string, angle = 0) {
  k.at(x, y, z, angle, () => {
    k.cyl(0, -0.071, 0, 0.122, 0.122, 1.622, tint, 6)
    k.cyl(0, 0.801, 0, 0.138, 0.138, 0.159, mortar, 6)
    for (const s of [-1, 0, 1]) {
      const u = s * 0.094
      const root: Point = [u * 0.64, 0.718, 0.113],
        ridge: Point = [u, 0.874, 0.166]
      for (const side of [-1, 1]) k.tri(root, [u + side * 0.055, 0.837, 0.117], ridge, tint)
    }
    bar(k, 0, 0.905, 0.17, 0.352, 0.083, 0.213, tint)
    bar(k, 0, -0.875, 0.149, 0.281, 0.096, 0.184, tint)
  })
}

function bayCap(k: Kit, h: number) {
  const apex: Point = [0, h + 1.131, -0.837]
  const outer: Point[] = [
    [-1.684, h - 0.049, 0],
    [-0.97, h - 0.049, 0.811],
    [0.97, h - 0.049, 0.811],
    [1.684, h - 0.049, 0],
  ]
  for (let i = 1; i < outer.length; i++) {
    slates(k, outer[i - 1], outer[i], apex, slate)
    if (i < 3) k.rod(...outer[i], ...apex, 0.032, iron, 6)
  }
  slates(k, outer[0], outer[3], apex, slate)
  quad(k, outer[0], outer[1], outer[2], outer[3], iron)
  // Short terracotta crest with a cross-shaped finial.
  k.rod(0, h + 1.129, -0.837, 0, h + 1.129, -1.519, 0.057, '#9a5641', 6)
  k.cyl(0, h + 1.256, -0.837, 0.051, 0.051, 0.318, '#994d34', 6)
  k.box(0, h + 1.318, -0.837, 0.219, 0.091, 0.098, '#a55740')
}

function raisedPanel(k: Kit, w: number, tint: string) {
  const half = w / 2 - 0.133
  panel(k, 0, 3.302, 0.038, w - 0.015, 0.632, tint)
  panel(k, 0, 3.313, 0.044, w - 0.209, 0.448, mortar)
  panel(k, 0, 3.309, 0.053, half * 2, 0.411, tint)
  for (const s of [-1, 1]) {
    k.tri([s * half, 3.527, 0.057], [s * (half - 0.086), 3.527, 0.057], [s * half, 3.441, 0.057], mortar)
    k.tri([s * half, 3.097, 0.057], [s * (half - 0.086), 3.097, 0.057], [s * half, 3.183, 0.057], mortar)
  }
}

// April 2026 from the passage at No. 35. Each storey has three unbarred
// sashes. Under the bottom sill the base returns to ordinary gault brick.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=wn-8kzUaTWNFklNt6yzxWQ&heading=36.06&pitch=27.42&fov=75
function bay(k: Kit, h: number, tint: string, house: number) {
  const depth = 0.635,
    half = 0.914,
    run = 0.666,
    yaw = Math.atan2(depth, run)
  function section(width: number, centre: boolean) {
    k.box(0, 0.298, -0.072, width + 0.033, 0.722, 0.146, wall)
    k.box(0, 3.412, -0.069, width + 0.044, 5.517, 0.167, tint)
    raisedPanel(k, width, tint)
    bar(k, 0, 2.987, 0.129, width + 0.065, 0.086, 0.153, tint)
    for (const y of [1.758, 4.747]) {
      const close =
        house === 37 ? (y > 2 ? -0.819 : 0.964) : house === 35 && y < 2 ? -0.372 : house === 39 ? 0 : 0.57
      sashLight(
        k,
        0,
        y,
        0.026,
        width - (centre ? 0.308 : 0.18),
        1.831,
        house === 39 ? 'glass:#75818b' : 'glass:#858e93',
        timber,
        0.507,
        centre ? close : close * 0.75
      )
      windowHead(k, 0, y + 0.866, 0.119, width - 0.057, tint)
      bar(k, 0, y - 0.993, 0.156, width + 0.132, 0.138, 0.212, tint)
      for (const s of [-1, 1]) {
        const x = s * (width / 2 - 0.142)
        bar(k, x, y - 1.108, 0.118, 0.113, 0.107, 0.119, tint)
      }
    }
    k.box(0, h - 0.27, 0.039, width + 0.075, 0.157, 0.163, red)
    k.box(0, h - 0.117, 0.044, width + 0.11, 0.156, 0.214, iron)
    const n = Math.round(width / 0.153)
    for (let i = 0; i < n; i++)
      panel(k, ((i + 0.5) / n - 0.5) * width, h - 0.271, 0.135, 0.079, 0.098, '#ad7057')
  }
  k.at(0, 0, depth, 0, () => section(2 * half, true))
  for (const s of [-1, 1]) {
    k.at(s * (half + run / 2), 0, depth / 2, s * yaw, () => section(Math.hypot(run, depth), false))
    for (const y of [1.758, 4.747]) {
      column(k, s * half, y, depth + 0.016, tint, (s * yaw) / 2)
      column(k, s * (half + run - 0.042), y, 0.069, tint, (s * yaw) / 2)
    }
  }
  bayCap(k, h)
}

// Each doorway has the same arch. Share the radial sections between
// neighbours and between the four mouldings around the fanlight.
const spring = 2.385
const arch = arc.map(([y, x]) => {
  const point = (r: number, z: number): Point => [x * r, spring + y * r, z]
  return [
    point(0.538, 0.052),
    point(0.529, 0.061),
    point(0.615, 0.18),
    point(0.745, 0.18),
    point(0.794, 0.219),
    point(0.794, 0.002),
  ]
})

function doorHead(k: Kit, trim: string, n: number) {
  const y = spring,
    centre: Point = [0, y, 0.052]
  // Stepped archivolt, dark leaded fan and cut stone key.
  for (let i = 1; i < arch.length; i++) {
    const a = arch[i - 1],
      b = arch[i]
    k.tri(centre, a[0], b[0], 'glass:#343432')
    for (let j = 1; j < a.length - 1; j++) quad(k, a[j], b[j], b[j + 1], a[j + 1], j === 1 ? mortar : trim)
  }
  for (let i = -3; i <= 3; i++) {
    const x = i * 0.132,
      h = Math.sqrt(0.521 ** 2 - x * x)
    panel(k, x, y + h / 2, 0.066, 0.015, h, '#756b5b')
  }
  for (let i = 1; i <= 3; i++)
    panel(k, 0, y + i * 0.124, 0.069, 2 * Math.sqrt(0.521 ** 2 - (i * 0.124) ** 2), 0.014, '#756b5b')
  for (const s of [-1, 1]) {
    k.box(s * 0.676, y, 0.101, 0.364, 0.109, 0.221, trim)
    bar(k, s * 0.676, y + 0.043, 0.239, 0.411, 0.047, 0.183, trim)
  }
  quad(k, [-0.115, 2.947, 0.213], [0.115, 2.947, 0.213], [0.177, 3.303, 0.229], [-0.177, 3.303, 0.229], trim)
  for (const s of [-1, 1]) {
    quad(
      k,
      [s * 0.115, 2.947, 0.213],
      [s * 0.177, 3.303, 0.229],
      [s * 0.177, 3.303, 0.018],
      [s * 0.115, 2.947, 0.018],
      trim
    )
    k.tri([0, 2.983, 0.236], [s * 0.109, 3.207, 0.231], [0, 3.134, 0.259], mortar)
  }
  bar(k, 0, 3.297, 0.259, 0.396, 0.052, 0.26, trim)
  k.sign(0, 2.57, 0.082, 0.29, 0.144, String(n), 'transparent', '#f6ecd5', 0, { font: 'Georgia', height: 0.94 })
}

// Two vertical panels over three horizontal panels. Blue paint at 35
// and 37, almost black at 39. Keep all three existing entry centres.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=G94TeiINnXHDlImGlg_6eA&heading=32&pitch=12&fov=90
function doorway(k: Kit, n: number, paint: string, trim: string) {
  panel(k, 0, 1.197, 0.014, 1.35, 2.425, shadow)
  k.box(0, 1.192, 0.041, 1.039, 2.201, 0.072, paint)
  for (const s of [-1, 1]) {
    k.box(s * 0.569, 1.162, 0.059, 0.076, 2.374, 0.119, trim)
    k.box(s * 0.71, 1.152, 0.042, 0.216, 2.376, 0.112, wall)
  }
  for (const [x, y, w, h] of [
    [-0.209, 1.898, 0.364, 0.648],
    [0.209, 1.898, 0.364, 0.648],
    [0, 1.233, 0.817, 0.235],
    [0, 0.812, 0.817, 0.235],
    [0, 0.388, 0.817, 0.235],
  ]) {
    // The vertical pair shares one continuous dark surround.
    if (x <= 0) panel(k, 0, y, 0.083, w + 0.054 - 2 * x, h + 0.052, '#1d2534')
    panel(k, x, y, 0.091, w, h, paint)
    panel(k, x, y, 0.098, w - 0.033, h - 0.04, '#161b2c')
    // Sloped inner bevel and a projecting drip at each panel foot.
    const r = w / 2 - 0.018,
      top = y + h / 2 - 0.021
    quad(
      k,
      [x - r, top, 0.1],
      [x + r, top, 0.1],
      [x + r - 0.02, top - 0.023, 0.119],
      [x - r + 0.02, top - 0.023, 0.119],
      paint
    )
    panel(k, x, y, 0.114, w - 0.079, h - 0.071, paint)
    bar(k, x, y - h / 2, 0.12, w + 0.035, 0.033, 0.041, paint)
  }
  k.box(0, 2.335, 0.079, 1.089, 0.095, 0.101, trim)
  k.box(0, 1.462, 0.103, 0.344, 0.096, 0.066, 'metal:#cbb384')
  panel(k, 0, 1.472, 0.143, 0.284, 0.028, '#544032')
  k.cyl(0, 1.004, 0.086, 0.073, 0.073, 0.032, 'metal:#a57945', 8, Math.PI / 2)
  k.ball(0, 1.004, 0.149, 0.058, 0.058, 0.061, 'metal:#debf8d')
  k.cyl(0.392, 1.506, 0.098, 0.029, 0.029, 0.068, 'metal:#c59659', 8, Math.PI / 2)
  k.box(0, 0.042, 0.132, 1.37, 0.132, 0.324, 'stone:#c9b89f')
  doorHead(k, trim, n)
}

function quoins(k: Kit, x: number, side: number) {
  // A single spine runs up each corner. Only the longer courses extend
  // into the surrounding gault. Their world-space joints stay aligned.
  const step = 0.239
  panel(k, x + side * 0.077, 12.5 * step + 0.111, 0.022, 0.198, 26 * step, red)
  for (let i = 0; i < 26; i += 2) panel(k, x + side * 0.246, i * step + 0.111, 0.022, 0.14, step, red)
}

function mainFront(k: Kit, w: number, h: number) {
  const width = w / 3
  for (const y of [0.708, 3.715, 5.666]) k.box(0, y, 0.004, w, 0.154, 0.021, red)
  k.box(0, h - 0.266, 0.027, w, 0.196, 0.113, red)
  k.box(0, h - 0.109, 0.057, w + 0.066, 0.135, 0.19, iron)
  for (const s of [-1, 1]) quoins(k, (s * w) / 2, -s)
  const houses = [
    [35, 1, '#21477e', stone],
    [37, -1, '#203568', '#f8f6ef'],
    [39, 1, '#232332', '#d6bf9f'],
  ] as const
  for (const [i, [n, side, paint, trim]] of houses.entries()) {
    const centre = (i + 0.5) * width - w / 2,
      door = centre + side * (width / 2 - 1.115)
    k.at(door, 0, 0, 0, () => {
      doorway(k, n, paint, trim)
      upperLight(k, 0, trim, n === 35 ? -0.16 : n === 37 ? 0.92 : 0)
    })
    k.at(centre - side * 1.004, 0, 0, 0, () => bay(k, h, trim, n))
    if (i < 2) k.cyl(centre + width / 2, h / 2, 0.093, 0.058, 0.058, h, iron, 8)
  }
  k.box(-0.915, 0.764, 0.102, 0.394, 0.706, 0.209, '#e4e2d7')
  panel(k, -0.915, 0.76, 0.219, 0.344, 0.601, '#c5bfb3')
  for (let i = 0; i < 4; i++) panel(k, -0.915, 0.513 + i * 0.031, 0.225, 0.215, 0.009, '#6e695c')
  panel(k, -0.79, 0.836, 0.227, 0.016, 0.059, '#554e41')
}

// The Mackenzie bay is a separate, single-storey feature with twin
// scallops. Compress its projection to the depth of the existing sills,
// since the garden and boundary in the October 2024 view are not mapped.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=Nzu49Fw4FwPM3EeLcO4jRg&heading=254.41&pitch=13&fov=65
function returnBay(k: Kit) {
  const trim = '#e2d2b8'
  k.box(0, 0.323, 0.013, 2.591, 0.767, 0.158, wall)
  k.box(0, 1.893, 0.011, 2.58, 2.42, 0.08, trim)
  bar(k, 0, 0.764, 0.202, 2.648, 0.137, 0.193, trim)
  for (const s of [-1, 1]) {
    const x = 0.591 * s
    sashLight(k, x, 1.765, 0.061, 0.951, 1.824, 'glass:#77807e', timber, 0.5, s === 1 ? -0.54 : 0.76)
    windowHead(k, x, 2.656, 0.16, 1.149, trim)
    for (let i = 0; i < 6; i++) {
      const u = (i / 6 - 0.5) * 1.182,
        v = ((i + 1) / 6 - 0.5) * 1.182
      const height = (a: number) => 3.508 - 0.218 * Math.cos(a * 2.66)
      const a = height(u),
        b = height(v)
      quad(k, [x + u, 2.93, 0.089], [x + v, 2.93, 0.089], [x + v, b, 0.089], [x + u, a, 0.089], trim)
      quad(k, [x + u, a, 0.196], [x + v, b, 0.196], [x + v, b + 0.065, 0.196], [x + u, a + 0.065, 0.196], stone)
      quad(k, [x + u, a, 0.196], [x + v, b, 0.196], [x + v, b, 0.084], [x + u, a, 0.084], mortar)
    }
    sashLight(k, s * 0.483, 4.652, 0.024, 0.895, 1.642, 'glass:#82949b', timber, 0.484, s === 1 ? 0 : -0.17)
    windowHead(k, s * 0.483, 5.43, 0.121, 0.956, trim)
  }
  for (const x of [-1.186, 0, 1.186]) column(k, x, 1.754, 0.036, trim)
  k.box(0, 2.944, 0.104, 2.632, 0.127, 0.213, trim)
  k.box(0, 3.733, 0.088, 2.152, 0.134, 0.201, trim)
  k.box(0, 4.71, 0.048, 0.063, 1.817, 0.149, trim)
}

function side(k: Kit, w: number, h: number) {
  const left = -w / 2,
    start = left + 6.73,
    wing = w - 6.73
  quoins(k, left, 1)
  k.at(left + 4.574, 0, 0, 0, () => returnBay(k))
  // Bring the chimney breasts up to the narrow stacks modelled with the roof.
  k.box(left + 1.896, 3.086, 0.042, 0.971, 6.293, 0.149, wall)
  k.box(left + 6.527, 3.086, 0.036, 0.696, 6.293, 0.141, wall)
  k.box(start + wing / 2, h / 2, 0.015, wing, h, 0.062, 'plaster:#dbd2be')
  bar(k, start + wing / 2, h - 0.121, 0.174, wing + 0.022, 0.111, 0.188, iron)
  for (const x of [left + 0.248, start + 0.182, start + 1.844]) k.cyl(x, h / 2, 0.114, 0.053, 0.053, h, iron, 8)
  for (const [u, y] of [
    [1.096, 4.924],
    [3.947, 4.924],
    [0.846, 1.831],
    [2.498, 1.831],
  ]) {
    const x = start + u
    sashLight(k, x, y, 0.062, 0.885, 1.528, 'glass:#7d858b', timber, 0.583)
    if (y > 3) panel(k, x, y, 0.131, 0.034, 1.46, timber)
    windowHead(k, x, y + 0.729, 0.149, 1.132, '#995840', true)
    k.box(x, y - 0.835, 0.122, 1.1, 0.096, 0.169, stone)
  }
  // Level the plaque over the change in depth at the chimney breast.
  k.box(left + 0.67, 3.21, 0.054, 0.068, 0.177, 0.131, iron)
  k.box(left + 1.469, 3.21, 0.114, 1.949, 0.251, 0.032, iron)
  k.sign(left + 1.469, 3.21, 0.136, 1.929, 0.233, 'MACKENZIE ROAD', '#f6efdd', '#2a2827')
}

function yard(k: Kit, w: number, h: number) {
  bar(k, 0, h - 0.094, 0.136, w, 0.141, 0.144, iron)
  for (const s of [-1, 1]) {
    const x = s * w * 0.25
    for (const [y, width] of [
      [4.72, 1.046],
      [1.79, 1.205],
    ]) {
      // The screened yard lights share a single sash insert per opening.
      k.box(x, y, 0.032, width, 1.666, 0.074, 'sash:#c2c4c2')
      bar(k, x, y + 0.923, 0.112, width + 0.217, 0.179, 0.121, red)
      k.box(x, y - 0.903, 0.087, width + 0.121, 0.113, 0.189, stone)
    }
  }
}

const model: BuildingDetail = {
  id: 'w134912760',
  name: '35–39 Mill Road',
  aliases: ['35 Mill Road', '37 Mill Road', '39 Mill Road'],
  view: [1166.73, 328.75, 1169.5, 318.4, 4.25],
  wall,
  roof: slate,
  roofRise: 0,
  eaves: 6.4,
  shell,
  extra: roofs,
  facade(k, { a, w, h }) {
    if (near(a, 1162.905, 312.854)) mainFront(k, w, h)
    else if (near(a, 1177.105, 322.454)) side(k, w, h)
    else if (near(a, 1166.7, 307.3)) quoins(k, w / 2, -1)
    else if (near(a, 1183.9, 312.4) || near(a, 1178.8, 305.9) || near(a, 1172.9, 301.9)) yard(k, w, h)
    return true
  },
}
export default model
