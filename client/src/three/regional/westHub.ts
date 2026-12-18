import type { Kit } from '../kit'

type Point = [number, number, number]
const frame = 'metal:#464b50'
const bead = 'metal:#a7aaae'
const edge = 'metal:#ecebe8'
const orange = '#da5b25'

function quad(k: Kit, a: Point, b: Point, c: Point, d: Point, tint: string) {
  k.tri(a, b, c, tint)
  k.tri(a, c, d, tint)
}

// The aluminium changes direction twice per fold. Scale the existing
// punched-metal finish by the developed width of each sloping side.
// The fold and hole pitches are estimated from ADF, Jan 2023 pp.34,39.
function screen(k: Kit, left: number, right: number, base: number, top: number, roof = false, warm = false) {
  const width = right - left
  const n = Math.max(1, Math.round(width / (roof ? 0.457 : 0.512)))
  const back = roof ? -0.205 : -0.106
  const front = roof ? -0.087 : 0.044
  // The upper screen is seen at a grazing angle. Use its average
  // reflectance there, as individual holes alias into large stripes.
  const tones = roof
    ? ['metal:#c1c2c1', 'metal:#bcbdbe', 'metal:#c5c4bf']
    : warm
      ? ['metal:#c8a18c', 'metal:#cea18a', 'metal:#c69f90']
      : ['metal:#b6aeab', 'metal:#bcb7b4', 'metal:#b3b0af']
  const v = (top - base) / 0.023
  function panel(a: number, b: number, d: number, e: number, tint: string) {
    const p: Point = [a, base, d],
      q: Point = [b, top, e]
    if (base > 3 || e < d) {
      quad(k, p, [b, base, e], q, [a, top, d], tint)
      return
    }
    // Half-pitch stagger in the outer part of the ground floor pleats.
    const u = Math.hypot(b - a, d - e) / 0.025
    const uv = (s: number, t: number): [number, number] => [(s + t * 0.5) / 19, t / 23]
    const finish = 'perforated:#d0c8c6'
    k.tri(p, [b, base, e], q, finish, [uv(0, 0), uv(u, 0), uv(u, v)])
    k.tri(p, q, [a, top, d], finish, [uv(0, 0), uv(u, v), uv(0, v)])
  }
  for (let i = 0; i < n; i++) {
    const a = left + (i * width) / n,
      b = left + ((i + 1) * width) / n,
      m = a + (b - a) * 0.544
    panel(a, m, back, front, tones[Math.floor(i / 4) % 3])
    panel(m, b, front, back, roof ? 'metal:#aeb1b4' : warm ? 'metal:#b79f97' : 'metal:#a8a6a4')
  }
  if (roof) return
  const x = (left + right) / 2
  k.box(x, base + 0.026, -0.184, width, 0.058, 0.33, frame)
  if (base > 3 && width > 1.4) k.box(x, base + 0.028, 0.046, width - 0.069, 0.046, 0.025, '#f59355')
}

// Dark inner framing, sill channels and opening lights, some with a separate
// vertical screen in front. The inner glass reflects from the
// back of the reveals.
function glazing(k: Kit, left: number, right: number, base: number, top: number, index: number, kind: string) {
  const w = right - left,
    x = (left + right) / 2,
    y = (base + top) / 2,
    h = top - base
  if (kind === 's') {
    // Five outward-facing study bays on JJ Thomson Avenue. Leave a
    // dark, deep return and a pale triangular head at each change of angle.
    const pitch = w / 5,
      depth = 0.443,
      yaw = Math.atan2(depth, pitch),
      length = Math.hypot(pitch, depth)
    for (let i = 0; i < 5; i++) {
      const l = left + i * pitch,
        r = l + pitch
      k.at((l + r) / 2, 0, -0.349, yaw, () => {
        k.box(0, y, 0, length, h, 0.053, i % 2 === 0 ? 'glass:#79878f' : 'glass:#718391')
        for (const a of [-1, 1]) {
          k.box(a * (length / 2 - 0.041), y, 0.033, 0.078, h, 0.131, frame)
          k.box(0, y + a * (h / 2 - 0.069), 0.053, length, 0.14, 0.124, frame)
        }
        k.box(0, top - 0.493, 0.016, length - 0.107, 0.048, 0.089, bead)
      })
      k.box(r, y, -0.24, 0.101, h, 0.761, frame)
      for (const j of [base + 0.097, top - 0.105]) {
        k.box((l + r) / 2, j, -0.22, length + 0.048, 0.111, 0.312, bead, 0, yaw)
      }
    }
    return
  }
  const n = Math.max(1, Math.round(w / 1.495))
  const shade =
    kind === 'v'
      ? 'glass:#7a929f'
      : kind === 'c'
        ? 'plateGlass:#a5bcc0'
        : kind === 'b'
          ? 'glass:#6d8d86'
          : 'glass:#50677c'
  k.box(x, y, -0.211, w, h, 0.059, shade)
  k.box(x, base + 0.061, -0.122, w - 0.017, 0.129, 0.204, frame)
  for (let i = 0; i <= n; i++) {
    const u = left + 0.033 + ((w - 0.066) * i) / n
    if (i !== 0 && i !== n && !(kind === 'd' && i * 2 === n)) k.box(u, y, -0.126, 0.058, h, 0.166, frame)
    if (i === 0 || i === n) k.box(u, y, -0.051, 0.089, h, 0.286, bead)
  }
  if (kind === 'd') {
    k.box(x, 2.651, -0.067, w, 0.096, 0.118, frame)
    k.box(x, 1.288, -0.073, 0.084, 2.629, 0.145, frame)
    for (const s of [-1, 1]) {
      k.box(x + s * 0.12, 1.164, 0.027, 0.037, 0.859, 0.049, edge)
      for (const y of [0.761, 1.552]) k.box(x + s * 0.12, y, -0.049, 0.029, 0.035, 0.16, frame)
    }
  }
  if (kind === 'v') {
    for (const p of [0.163, 0.867]) k.box(x, base + h * p, -0.069, w, 0.051, 0.082, bead)
  }
  if (kind === 'b') {
    for (const s of [-1, 1]) k.box(x + s * w * 0.232, y, -0.014, 0.033, h, 0.165, bead)
  }
  if (base > 3.9 && index % 3 === 0) k.box(x, top - 0.164, -0.085, w, 0.175, 0.065, 'metal:#696c71')
}

export function slab(k: Kit, w: number, y: number, deep = false) {
  k.box(0, y, -1.774, w + 0.036, 0.324, 3.579, '#bcb7b2')
  k.box(0, y, 0.04, w + 0.079, 0.376, 0.194, edge)
  k.box(0, y - 0.194, -0.071, w, 0.028, 0.231, frame)
  if (deep) k.box(0, y + 0.126, -1.75, w - 0.044, 0.112, 3.311, '#93908a')
}

// Runs in left-to-right order use estimated opening widths in metres.
// Blank spans are the uninterrupted areas of folded aluminium.
export type Opening = [number, number, ('v' | 'd' | 'b' | 'c' | 's')?]
export function storey(k: Kit, w: number, level: number, openings: Opening[], warm = false) {
  const base = [-0.069, 4.212, 8.563][level],
    top = [3.842, 8.201, 12.084][level]
  let start = 0
  for (const [a, b, kind] of openings) {
    if (a > start + 0.01) screen(k, start - w / 2, a - w / 2, base, top, false, warm)
    glazing(k, a - w / 2, b - w / 2, base, top, level + openings.length, kind ?? '')
    start = b
  }
  if (w > start + 0.01) screen(k, start - w / 2, w / 2, base, top, false, warm)
  // Where a glazed bay reaches a corner its extruded end bead is
  // already the closing mullion.
  for (const s of [-1, 1]) {
    if (s < 0 ? openings[0]?.[0] === 0 : start === w) continue
    k.box(s * (w / 2 - 0.029), (top + base) / 2, -0.095, 0.081, top - base, 0.236, frame)
  }
}

export function parapet(k: Kit, w: number, west = false) {
  const height = west ? 1.32 : 2.313
  const bottom = 12.413
  k.at(0, 0, west ? -0.48 : 0, 0, () => {
    screen(k, -w / 2, w / 2, bottom, bottom + height, true)
    k.box(0, bottom + height * 0.34, -0.31, w, height * 0.7, 0.158, 'metal:#86898b')
    k.box(0, bottom + height - 0.149, -0.238, w, 0.086, 0.053, bead)
    for (const s of [-1, 1])
      k.box(s * (w / 2 - 0.036), bottom + height / 2, -0.117, 0.071, height + 0.034, 0.24, bead)
  })
}

function steps(k: Kit, side: number) {
  // The two flights switch back inside the glazed void. ADF pp. 35–36
  // show the folded orange truss, dark handrail and timber treads.
  const run = 7.356
  const landing = 4.154
  for (const [start, end, dir, z] of [
    [0.0195, landing, side, -1.602],
    [landing, 8.179, -side, -2.722],
  ]) {
    const rise = end - start,
      angle = dir * Math.atan2(rise, run),
      length = Math.hypot(run, rise),
      mid = (start + end) / 2
    k.box(0, mid - 0.096, z, length, 0.185, 1.074, orange, 0, 0, angle)
    for (const s of [-1, 1]) {
      k.box(0, mid + 0.419, z + s * 0.529, length, 1.013, 0.071, orange, 0, 0, angle)
      k.box(0, mid + 0.992, z + s * 0.53, length + 0.016, 0.04, 0.102, 'metal:#94421e', 0, 0, angle)
    }
    const n = 24
    for (let i = 0; i < n; i++) {
      k.box(
        ((i + 0.5) / n - 0.5) * run * dir,
        start + (rise * (i + 0.5)) / n,
        z,
        run / n + 0.002,
        rise / n + 0.002,
        1.011,
        '#bb835a'
      )
    }
  }
  k.box(side * 4.291, landing - 0.126, -2.176, 1.386, 0.252, 2.283, '#d7cdbc')
  k.box(side * 4.218, landing + 0.427, -1.074, 1.574, 1.108, 0.125, orange)
  k.box(side * 4.946, landing + 0.46, -2.183, 0.144, 1.097, 2.23, orange)
  k.box(-side * 4.285, 8.07, -2.691, 1.464, 0.234, 1.282, '#dfd7c8')
  k.box(-side * 4.631, 4.062, -2.738, 0.337, 8.124, 0.413, '#bab7b2')
  k.box(side * 4.601, 2.013, -2.674, 0.335, 4.027, 0.425, '#bab7b2')
  k.box(-side * 3.701, 0.489, -1.079, 0.463, 1.012, 0.082, orange)
}

// First and second floor plans from the University's room finder. The
// terrace starts behind the service court. At the stair it follows the
// entrance angle, while the overhanging reading room turns much earlier.
// Dimensions in the frame of survey point 0, facing the campus approach.
export function balcony(k: Kit) {
  const west = 4.61,
    bend = 17.85,
    door = 25.191,
    east = 38.211,
    depth = 6.312
  const run = Math.hypot(east - door, depth - 0.04)
  const angle = Math.atan2(depth - 0.04, east - door)

  // Floor over the service wing and the triangular entrance lobby.
  // The two visible faces finish within the existing metal fascias.
  for (const y of [3.837, 4.196]) {
    const tint = y < 4 ? '#b0aba3' : '#cebfaa'
    quad(k, [0, y, 0], [door, y, -0.04], [door, y, -depth], [0, y, -depth], tint)
    k.tri([door, y, -0.04], [east, y, -depth], [door, y, -depth], tint)
  }
  k.box(10.052, 4.032, -0.055, 20.11, 0.377, 0.204, edge)
  k.box((west + east) / 2, 4.024, -depth - 0.46, east - west, 0.342, 0.993, '#bcb3a8')
  k.at(west / 2, 0, 0, 0, () => {
    storey(k, west, 1, [])
    slab(k, west, 8.379)
    storey(k, west, 2, [])
    slab(k, west, 12.26)
    parapet(k, west, true)
  })

  // Glass guard, projecting perimeter beam and thin pale columns. The
  // open section of the terrace has no continuous ceiling slab.
  function rail(length: number, n: number) {
    k.box(length / 2, 8.378, -0.071, length + 0.083, 0.372, 0.364, edge)
    k.box(length / 2, 4.785, -0.208, length, 1.101, 0.021, 'plateGlass:#98b6b4')
    k.box(length / 2, 5.339, -0.205, length, 0.042, 0.06, bead)
    k.box(length / 2, 4.245, -0.213, length, 0.14, 0.121, frame)
    for (let i = 0; i < n; i++) {
      const x = (length * i) / n
      k.box(x, 6.198, -0.071, 0.177, 4.062, 0.249, edge)
      k.box(x + length / (2 * n), 4.792, -0.217, 0.015, 1.092, 0.038, bead)
    }
  }
  k.at(west, 0, 0, Math.atan2(0.04, door - west), () => rail(door - west, 9))
  k.at(door, 0, -0.04, angle, () => rail(run, 7))
  k.box(east - 0.031, 6.195, -depth - 0.091, 0.18, 4.087, 0.211, edge)

  // The long folded orange metal upstand and soffit fins are visible
  // in the Concrete Quarterly autumn 2022 photograph on p.24.
  k.box(14.459, 4.519, -1.023, 18.823, 0.665, 1.334, orange)
  k.box(14.459, 4.844, -1.023, 18.746, 0.058, 1.251, '#72503d')
  k.box(west - 0.131, 6.199, -depth / 2, 0.278, 4.062, depth, orange)
  for (const x of [4.863, 6.168, 7.611, 9.4, 11.6, 13.9, 16.1]) {
    const w = x < 5 ? 0.51 : x < 8 ? 0.913 : 1.096
    k.box(x, 6.195, -depth + 0.029, w, 4.064, 0.237, orange)
  }
  k.at(0, 0, -depth, 0, () => glazing(k, west, 18.2, 4.19, 8.206, 1, ''))
  // The two-storey stair is seen through the clear east end and through
  // the ground-floor revolving door, several metres further forward.
  k.box(28.204, 4.068, -10.606, 20.18, 8.312, 0.192, '#645d54')
  k.box(28.137, 4.161, -10.461, 19.51, 7.898, 0.107, 'glass:#607380')
  k.box(38.229, 4.089, -8.457, 0.188, 8.277, 4.527, '#8a8684')
  k.box(28.127, -0.051, -8.442, 20.144, 0.168, 4.312, 'portland:#b8aea1')
  // Close the wedge between the angled drum recess and the parallel
  // stair hall. All floor pieces sit behind the existing entrance.
  k.box(25.627, -0.056, -5.352, 10.267, 0.17, 2.51, 'portland:#b8aea1')
  k.box(28.096, -0.057, -6.027, 13.271, 0.165, 1.262, 'portland:#b8aea1')
  // Low bleachers, oak nosings and red seat pads west of the flight.
  for (let j = 0; j < 3; j++) {
    const x = 22.827,
      y = 0.401 + j * 0.369,
      z = -7.862 - j * 0.772
    k.box(x, (y + 0.029) / 2, z, 3.465, y - 0.029, 0.778, '#bd9d7b')
    k.box(x, y, z, 3.48, 0.061, 0.792, '#e0c29b')
    k.box(x - 0.452, y + 0.072, z + 0.042, 2.304, 0.095, 0.512, '#c45537')
  }
  for (const x of [20.768, 23.475, 33.741, 36.425]) {
    k.box(x, 3.856, -10.249, 0.207, 7.722, 0.339, '#b2aea4')
    k.box(x, 4.07, -10.033, 2.63, 0.407, 0.509, '#ada393')
  }
  k.box(24.789, 1.961, -8.73, 0.353, 3.94, 0.352, '#c2bbae')
  for (const [x, w] of [
    [21.448, 6.967],
    [36.064, 4.319],
  ]) {
    k.box(x, 4.036, -8.618, w, 0.414, 3.969, '#b8afa7')
    k.box(x, 4.225, -8.663, w - 0.023, 0.071, 3.887, '#c9b392')
  }
  k.box(35.969, 1.906, -9.82, 3.802, 2.389, 0.072, '#956849')
  k.box(35.969, 1.626, -9.766, 3.43, 1.831, 0.046, '#714835')
  k.box(35.969, 1.079, -9.432, 3.67, 0.086, 0.705, '#caa376')
  k.box(35.969, 0.565, -9.601, 3.579, 0.976, 0.357, '#ae6941')
  for (const x of [22.41, 23.81, 35.144, 36.674]) {
    k.box(x, 3.182, -7.457, 0.014, 1.343, 0.016, frame)
    k.box(x, 2.465, -7.457, 0.052, 0.121, 0.055, 'metal:#bf884a')
    k.cyl(x, 2.345, -7.457, 0.063, 0.062, 0.127, '!#ffdfad', 6)
  }
  k.box(28.277, 8.389, -8.489, 20.116, 0.425, 4.366, '#bab5ac')
  k.box(28.187, 6.198, -depth - 0.059, 20.046, 4.019, 0.032, 'plateGlass:#a4b6c0')
  k.box(28.18, 4.286, -depth, 20.051, 0.183, 0.127, frame)
  for (let i = 0; i <= 13; i++) {
    const x = 18.21 + (i * (east - 18.21)) / 13
    k.box(x, 6.195, -depth + 0.013, 0.086, 4.063, 0.188, frame)
    if (i % 2) k.box(x, 8.15, -8.041, 0.79, 0.057, 0.16, '!#ffecd1')
  }
  k.at(28.855, 0, -6.71, 0, () => steps(k, 1))
  // Second-floor diagonal glazing and its triangular timber soffit.
  const upperWidth = Math.hypot(bend - west, depth)
  k.at((west + bend) / 2, 0, -depth / 2, Math.atan2(depth, bend - west), () => {
    slab(k, upperWidth, 8.379)
    storey(k, upperWidth, 2, [[0, upperWidth]])
    slab(k, upperWidth, 12.26)
    // The taller plant screen steps up behind the flank of the reading room.
    parapet(k, upperWidth, true)
  })
  k.tri([west, 8.189, 0], [bend, 8.189, -depth], [west, 8.189, -depth], '#8a725e')
  for (let i = 0; i < 43; i++) {
    const f = (i + 0.5) / 43,
      d = depth * (1 - f)
    k.box(west + f * (bend - west), 8.134, -depth + d / 2, 0.152, 0.13, d, '#cbaf8d')
  }
  k.box(bend - 0.015, 13.517, -depth - 0.46, 0.095, 2.37, 0.642, bead)
  k.at((east + bend) / 2, 0, -depth, 0, () => {
    slab(k, east - bend, 8.379)
    storey(k, east - bend, 2, [[0, east - bend]])
    slab(k, east - bend, 12.26)
    parapet(k, east - bend)
  })
}

function drum(k: Kit) {
  for (const y of [0.05, 2.957]) {
    const h = y > 1 ? 0.347 : 0.076
    k.cyl(0, y, 0, 1.303, 1.303, h, 'metal:#cec9c5', 24)
  }
  k.cyl(0, 2.762, 0, 1.238, 1.238, 0.082, frame, 24)
  k.cyl(0, 1.445, 0, 0.078, 0.078, 2.81, frame, 12)
  for (let i = 0; i < 4; i++) {
    k.at(0, 0, 0, (i * Math.PI) / 2 + 0.318, () => {
      k.box(0.624, 1.406, 0, 1.218, 2.709, 0.039, 'plateGlass:#9ea8ac')
      k.box(1.202, 1.421, 0, 0.069, 2.757, 0.065, frame)
      k.box(0.614, 1.127, 0, 1.196, 0.038, 0.062, bead)
    })
  }
  for (const s of [-1, 1]) {
    for (let j = -3; j <= 3; j++) {
      const a = (j * Math.PI) / 12 + (s < 0 ? Math.PI : 0)
      if (Math.abs(j) === 3) k.box(1.281 * Math.cos(a), 1.387, 1.281 * Math.sin(a), 0.063, 2.781, 0.077, frame)
      if (j === 3) continue
      const b = a + Math.PI / 12
      const point = (angle: number, y: number): Point => [1.28 * Math.cos(angle), y, 1.28 * Math.sin(angle)]
      quad(k, point(a, 0.075), point(b, 0.075), point(b, 2.871), point(a, 2.871), 'plateGlass:#c2ccca')
    }
  }
}

export function lobby(k: Kit, w: number, south: boolean) {
  const h = south ? 4.002 : 8.209,
    door = south ? -2.088 : -1.564,
    z = south ? -1.354 : -0.731
  if (!south) {
    k.box(0, 4.025, -5.251, w, 8.366, 0.18, '#595650')
    k.box(0, 3.98, -5.12, w - 0.321, 7.949, 0.101, 'glass:#52606a')
    k.at(-0.287, 0, -1.835, 0, () => steps(k, -1))
    k.box(0, 8.393, -2.79, w, 0.429, 5.297, '#b8b5af')
  }
  for (const s of [-1, 1]) {
    // The south wall returns close the ground-floor recess only. The
    // switchback stair here is inside the line of the recessed upper wall.
    const depth = south ? (s < 0 ? 6.978 : 2.775) : 5.347
    k.box(s * (w / 2 - 0.172), h / 2 - 0.031, -depth / 2, 0.354, h + 0.083, depth, '#524e4e')
    k.box(s * (w / 2 - 1.214), h / 2 - 0.017, -1.98, 0.392, h + 0.092, 0.447, '#c4beb1')
  }
  for (const i of [-2, -1, 0, 1, 2]) {
    k.box(i * 2.801, 3.57, -1.21, 0.238, 0.029, 0.129, '!#ffebc9')
    if (!south) k.box(i * 2.801, 8.164, -2.519, 0.868, 0.037, 0.112, '!#ffecd1')
  }
  k.box(0, -0.067, -2.675, w, 0.173, 5.311, 'portland:#aaa295')
  k.box(0, 3.84, -0.957, w, 0.392, 2.167, '#9c9792')
  k.box(0, 3.619, -0.891, w, 0.082, 2.153, 'metal:#6c7071')
  k.box(0, 3.99, 0.063, w + 0.066, 0.348, 0.187, edge)
  // A mullion wall above the fascia and individual lower entrance panes.
  for (const [lo, hi, b, t, d] of [
    [-w / 2, w / 2, 4.149, h, -0.121],
    [-w / 2, door - 1.187, 0, 3.652, z],
    [door + 1.187, w / 2, 0, 3.652, z],
  ]) {
    if (south && b > 4) continue
    const length = hi - lo
    k.box((lo + hi) / 2, (b + t) / 2, d, length, t - b, 0.029, 'plateGlass:#a1b7c1')
    const n = Math.max(1, Math.round(length / 1.51))
    for (let i = 0; i <= n; i++)
      k.box(lo + (length * i) / n, (t + b) / 2, d + 0.027, 0.068, t - b, 0.147, frame)
    k.box((lo + hi) / 2, b + 0.046, d + 0.04, length, 0.096, 0.134, frame)
  }
  if (!south)
    for (const y of [0.932, 1.483]) {
      for (const s of [-1, 1]) {
        k.box(door + s * 0.396, y, z + 0.102, 0.711, 0.038, 0.009, '#dbdcd5')
      }
    }
  if (south) {
    k.at(door, 0, z, 0, () => drum(k))
    k.box(door, 3.393, z, 2.382, 0.539, 0.136, frame)
    for (const s of [-1, 1]) {
      k.box(door + s * 1.19, 1.452, z, 0.086, 2.908, 0.259, frame)
      k.box(door + s * 1.555, 0.99, z + 0.037, 0.626, 0.042, 0.012, '#e1e4dd')
    }
    k.box(door, 3.319, z + 0.085, 0.235, 0.097, 0.069, '#202220')
    // Opaque service return at the east end of the recess.
    screen(k, w / 2 - 3.41, w / 2, -0.074, 3.853)
    k.box(w / 2 - 3.444, 1.876, -0.689, 0.074, 3.962, 1.387, frame)
  } else {
    k.box(door, 1.77, z, 2.399, 3.666, 0.037, 'plateGlass:#b6c2c5')
    k.box(door, 2.701, z + 0.064, 2.481, 0.167, 0.168, frame)
    for (const j of [-1, 0, 1]) k.box(door + j * 0.79, 1.297, z + 0.073, 0.064, 2.67, 0.138, frame)
    // Door drive, canopy sensor, threshold rail and low card reader.
    k.box(door, 3.133, z + 0.082, 2.418, 0.047, 0.127, frame)
    k.box(door, 2.696, z + 0.173, 0.207, 0.068, 0.044, '#222323')
    k.box(door, 0.035, z + 0.074, 2.438, 0.046, 0.155, bead)
    k.box(door - 1.201, 0.91, z + 0.111, 0.123, 0.209, 0.066, frame)
    k.box(door - 1.201, 0.951, z + 0.149, 0.076, 0.054, 0.019, '#adccc4')
    // The acrylic letters stand on their own steel frame and plinth,
    // set forward of the glass but within the recess.
    const sign = door + 3.741
    k.box(sign, 0.102, z + 0.32, 2.919, 0.179, 0.474, '#a39e94')
    for (const s of [-1, 1]) k.box(sign + s * 0.858, 1.135, z + 0.311, 0.053, 2.029, 0.056, frame)
    for (const [y, w] of [
      [0.864, 1.878],
      [1.281, 1.823],
      [1.656, 2.452],
      [2.103, 2.48],
    ])
      k.box(sign, y, z + 0.329, w, 0.034, 0.045, frame)
    for (const [label, y] of [
      ['WEST', 1.923],
      ['HUB', 1.108],
    ] as const)
      k.sign(sign, y, z + 0.369, 2.718, 0.802, label, 'transparent', '#ee704e', 0, {
        font: 'Arial,sans-serif',
        height: 1.061,
        pixelsPerMetre: 185,
        weight: 800,
      })
  }
}

// Loose chairs and pedestal tables sit behind the curtain wall.
// The burgundy upholstered banquette turns around the corner of the bar.
function chair(k: Kit, x: number, z: number, floor: number, yaw: number, fabric: string) {
  k.at(x, floor, z, yaw, () => {
    for (const s of [-1, 1])
      for (const t of [-1, 1])
        k.box(s * 0.177, 0.213, t * 0.173, 0.036, 0.449, 0.037, frame, -t * 0.099, 0, s * 0.089)
    k.box(0, 0.437, 0, 0.457, 0.079, 0.456, fabric)
    k.box(0, 0.599, 0.223, 0.466, 0.39, 0.058, fabric, 0.182)
  })
}

function table(k: Kit, x: number, z: number, floor: number, width: number, wood: string) {
  k.box(x, floor + 0.018, z, 0.411, 0.038, 0.406, frame)
  k.box(x, floor + 0.381, z, 0.067, 0.702, 0.069, frame)
  k.box(x, floor + 0.736, z, width, 0.053, 0.714, wood)
}

// ADF Jan 2023 pp. 38–39 show the same doorway from both directions.
// Keep the line through the left door clear, with the two pink words
// suspended in separate panes. Distances into the room are compressed.
function bar(k: Kit, w: number) {
  const x = (t: number) => w * (t - 0.5)
  const floor = 0.075
  k.box(0, 0.029, -1.355, w - 0.053, 0.092, 2.684, '#95765f')
  k.box(0, 3.761, -1.433, w - 0.025, 0.191, 2.88, '#493d34')
  k.box(0, 1.911, -2.812, w - 0.089, 3.843, 0.161, '#683f33')
  k.box(x(0.007), 1.914, -1.403, 0.122, 3.806, 2.79, '#442925')
  for (let i = 0; i < 19; i++) k.box(x(0.017), 1.914, -0.2 - i * 0.133, 0.036, 3.718, 0.037, '#7d4e37')
  // Shaded return with a glimpse of a second room through the aisle.
  k.box(x(0.24), 1.829, -2.704, w * 0.301, 3.571, 0.084, 'glass:#8b806f')
  k.box(x(0.245), 2.846, -2.634, w * 0.314, 0.155, 0.114, '#a78368')
  for (const u of [0.087, 0.394, 0.641, 0.93]) k.box(x(u), 1.857, -2.623, 0.145, 3.682, 0.231, '#bfb1a0')
  k.box(x(0.664), 2.119, -2.68, w * 0.491, 0.956, 0.133, '#3c2e26')
  k.box(x(0.664), 1.598, -2.436, w * 0.505, 0.067, 0.543, '#b89371')
  for (const u of [0.455, 0.492, 0.539, 0.664, 0.694, 0.742, 0.789, 0.83]) {
    const h = u < 0.5 ? 0.304 : 0.224
    k.box(x(u), 1.629 + h / 2, -2.439, 0.105, h, 0.11, u > 0.692 ? '#d2aa66' : '#b2b5a5')
  }
  k.box(x(0.642), 0.529, -2.154, w * 0.445, 0.92, 0.253, '#783332')
  k.box(x(0.633), 0.301, -1.866, w * 0.426, 0.466, 0.458, '#602628')
  k.box(x(0.624), 0.505, -1.822, w * 0.414, 0.104, 0.527, '#9d4540')
  k.box(x(0.883), 0.305, -1.615, 0.526, 0.461, 1.26, '#6b2928')
  k.box(x(0.931), 0.535, -1.619, 0.123, 0.925, 1.326, '#903b37')
  k.box(x(0.885), 0.509, -1.61, 0.564, 0.095, 1.246, '#a34d47')
  // The second row of seats runs down the dark wall to the left.
  k.box(x(0.055), 0.309, -1.541, 0.439, 0.454, 2.134, '#8e413d')
  k.box(x(0.027), 0.558, -1.551, 0.136, 0.956, 2.125, '#732d2e')
  for (const u of [0.431, 0.632, 0.807]) {
    table(k, x(u), -1.209, floor, u === 0.632 ? 1.213 : 0.97, '#b88458')
    chair(k, x(u) - 0.083, -0.568, floor, u === 0.632 ? -0.21 : 0.13, u === 0.431 ? '#96332e' : '#dbc5a6')
  }
  // Exposed service trays, dark lighting track and a row of bare bulbs.
  for (const u of [0.143, 0.568, 0.842]) k.box(x(u), 3.511, -1.378, 0.191, 0.316, 2.51, 'metal:#b7aead')
  for (const u of [0.052, 0.451, 0.879]) {
    k.box(x(u), 3.61, -1.43, 0.042, 0.137, 2.39, frame)
    for (const d of [0.805, 1.973]) {
      const y = u === 0.879 ? 2.251 : 2.405
      k.box(x(u), (3.55 + y) / 2, -d, 0.014, 3.55 - y, 0.014, frame)
      k.box(x(u), y, -d, 0.042, 0.138, 0.045, 'metal:#be9457')
      k.cyl(x(u), y - 0.114, -d, 0.058, 0.058, 0.111, '!#ffdb9a', 6)
    }
  }
  k.box(0, 1.89, -0.103, w - 0.105, 3.892, 0.026, 'plateGlass:#b9ced0')
  k.box(0, 0.091, -0.069, w, 0.141, 0.173, frame)
  for (const u of [0.005, 0.1, 0.331, 0.656, 0.995]) k.box(x(u), 1.892, -0.058, 0.08, 3.912, 0.159, frame)
  k.box(x(0.215), 2.75, -0.043, w * 0.236, 0.082, 0.169, frame)
  k.box(x(0.294), 1.214, 0.089, 0.048, 0.968, 0.071, bead)
  for (const y of [0.753, 1.673]) k.box(x(0.294), y, 0.016, 0.046, 0.042, 0.169, bead)
  for (const [text, u, width] of [
    ['CAFE', 0.501, 0.278],
    ['BAR', 0.794, 0.24],
  ] as const) {
    k.box(x(u), 3.405, -0.323, w * width, 0.033, 0.04, frame)
    for (const s of [-1, 1]) k.box(x(u + s * width * 0.41), 3.553, -0.323, 0.012, 0.301, 0.014, frame)
    k.sign(x(u), 3.013, -0.292, w * width, 0.787, text, 'transparent', '#ff5692', 0, {
      font: 'Arial,sans-serif',
      weight: 500,
      pixelsPerMetre: 191,
      tracking: 0.045,
      height: 0.939,
      border: false,
    })
  }
}

// Communal tables seen through the long canteen wall. Columns break up
// the rear counter and upholstered bench on the return of each run.
export function dining(k: Kit, w: number, cafe: boolean) {
  if (cafe) return bar(k, w)
  const n = Math.round(w / 1.59)
  const floor = 0.047
  k.box(0, 1.883, -2.61, w, 3.934, 0.153, '#a49c8e')
  k.box(0, 3.754, -1.301, w - 0.035, 0.248, 2.597, '#c9c2b4')
  const sections = 5
  for (let i = 0; i < sections; i++) {
    const pitch = w / sections,
      x = (i + 0.5 - sections / 2) * pitch
    k.box(x, 2.005, -2.495, pitch - 0.172, 2.546, 0.104, i % 2 ? 'glass:#959581' : 'glass:#788a8a')
    k.box(x, 2.972, -2.367, pitch - 0.17, 0.242, 0.224, '#b1a48b')
    k.box(x, 2.837, -2.283, pitch - 0.21, 0.049, 0.092, '!#ffedd0')
    k.box(x, 0.57, -2.227, pitch - 0.233, 1.059, 0.25, i % 2 ? '#778479' : '#cc5532')
    k.box(x, 0.313, -1.975, pitch - 0.315, 0.535, 0.405, '#c7b294')
    k.box(x, 0.486, -1.929, pitch - 0.327, 0.117, 0.469, i % 2 ? '#768373' : '#b84934')
    for (const d of [-1, 0, 1]) k.box(x + d * pitch * 0.29, 2.073, -2.408, 0.063, 1.999, 0.133, frame)
    if (i) k.box(x - pitch / 2, 1.879, -2.172, 0.352, 3.949, 0.45, '#bab3a5')
  }
  k.box(0, 1.892, -0.106, w, 3.914, 0.032, 'plateGlass:#bbc0c0')
  k.box(0, 0.008, -1.302, w, 0.079, 2.583, '#b6a489')
  for (let j = 0; j <= n; j++) {
    const x = (w - 0.074) * (j / n - 0.5)
    k.box(x, 1.886, -0.046, 0.08, 3.912, 0.162, frame)
    if (j % 2 || !j || j >= n - 1) continue
    table(k, x, -1.304, floor, 1.516, '#c4a67e')
    k.box(x, 3.082, -1.377, 0.019, 1.18, 0.019, frame)
    k.box(x, 2.472, -1.377, 0.493, 0.141, 0.312, '#ccc2a7')
    k.box(x, 2.396, -1.377, 0.426, 0.023, 0.278, '!#ffe3ba')
    for (const s of [-1, 1])
      chair(k, x + s * 0.435, -0.638, floor, s * (j % 3 ? 0.167 : -0.08), j % 4 ? '#879589' : '#d79b57')
  }
  k.box(0, 0.078, -0.06, w, 0.138, 0.143, frame)
}
