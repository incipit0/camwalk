import type { Vec2 } from '../../geo'
import { near } from '../blocks/regionalDetails'
import type { BuildingDetail } from '../blocks/types'
import type { Kit } from '../kit'
import { eaves, paradeRoof, type Point } from './millParadeRoof'

// Nos 14–22. Two pairs with the flat doors together, opposite Willis Road.
// October 2024 shows the entrance pairs clearly. April 2026 shows the dark
// fascia at 16A, red eaves courses, pierced clay ridges and mixed bay caps.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=fZFMP5ja6DN8uqZ6wqCcrg&heading=278&pitch=1&fov=28
// https://www.google.com/maps/@?api=1&map_action=pano&pano=OBjSZhYRyE54BJqLavhoOg&heading=274&pitch=10&fov=26
// https://capturingcambridge.org/wp-content/uploads/2023/12/Mill-Road-South-Side.pdf#page=84
// https://www.greatercambridgeplanning.org/media/wpuf0qxn/mill-road-conservation-area-appraisal.pdf#page=39
const slate = 'slate:#88878b',
  lead = '#47464b',
  iron = '#393739',
  clay = '#aa6248',
  shadow = '#27232a'

export function quad(k: Kit, a: Point, b: Point, c: Point, d: Point, tint: string) {
  k.tri(a, b, c, tint)
  k.tri(a, c, d, tint)
}

// Exposed face on a solid backing. Stock, labels, glazing bars and
// recessed mouldings share a single coloured triangle mesh per finish.
export function face(k: Kit, x: number, y: number, z: number, w: number, h: number, tint: string) {
  const a = x - w / 2,
    b = x + w / 2,
    c = y - h / 2,
    d = y + h / 2
  quad(k, [a, c, z], [b, c, z], [b, d, z], [a, d, z], tint)
}

// The small, applied house numbers and stock lettering share the same
// geometry as the woodwork. Stroke paths on a 4 by 7 grid, baseline at 0.
const lettering: Record<string, number[][]> = {
  ' ': [],
  0: [[1, 0, 0, 1, 0, 6, 1, 7, 3, 7, 4, 6, 4, 1, 3, 0, 1, 0]],
  1: [
    [0.5, 5.8, 2.3, 7, 2.3, 0],
    [0.5, 0, 4, 0],
  ],
  2: [[0, 6, 1, 7, 3, 7, 4, 6, 4, 5, 0, 0, 4, 0]],
  3: [[0, 7, 4, 7, 2, 4, 4, 3, 4, 1, 3, 0, 0, 0]],
  4: [[3, 0, 3, 7, 0, 2.2, 4.4, 2.2]],
  5: [[4, 7, 0, 7, 0, 4, 3, 4, 4, 3, 4, 1, 3, 0, 0, 0]],
  6: [[3.8, 7, 2, 7, 0, 5, 0, 1, 1, 0, 3, 0, 4, 1, 4, 3, 3, 4, 0, 4]],
  8: [[1, 0, 0, 1, 0, 2.5, 4, 4.5, 4, 6, 3, 7, 1, 7, 0, 6, 0, 4.5, 4, 2.5, 4, 1, 3, 0, 1, 0]],
  A: [
    [0, 0, 2, 7, 4, 0],
    [1, 2.5, 3, 2.5],
  ],
  B: [
    [0, 0, 0, 7, 3, 7, 4, 6, 4, 4.5, 3, 3.5, 4, 2.5, 4, 1, 3, 0, 0, 0],
    [0, 3.5, 3, 3.5],
  ],
  C: [[4, 6, 3, 7, 1, 7, 0, 6, 0, 1, 1, 0, 3, 0, 4, 1]],
  D: [[0, 0, 0, 7, 2.5, 7, 4, 5.5, 4, 1.5, 2.5, 0, 0, 0]],
  E: [
    [4, 7, 0, 7, 0, 0, 4, 0],
    [0, 3.5, 3.2, 3.5],
  ],
  G: [[4, 6, 3, 7, 1, 7, 0, 6, 0, 1, 1, 0, 3, 0, 4, 1, 4, 3, 2.5, 3]],
  H: [
    [0, 0, 0, 7],
    [4, 0, 4, 7],
    [0, 3.5, 4, 3.5],
  ],
  I: [[2, 0, 2, 7]],
  K: [
    [0, 0, 0, 7],
    [4, 7, 0, 3],
    [1.2, 4.2, 4, 0],
  ],
  L: [[0, 7, 0, 0, 4, 0]],
  M: [[0, 0, 0, 7, 2, 3.5, 4, 7, 4, 0]],
  N: [[0, 0, 0, 7, 4, 0, 4, 7]],
  P: [[0, 0, 0, 7, 3, 7, 4, 6, 4, 4.5, 3, 3.5, 0, 3.5]],
  S: [[4, 6, 3, 7, 1, 7, 0, 6, 0, 4.5, 4, 2.5, 4, 1, 3, 0, 1, 0, 0, 1]],
  T: [
    [0, 7, 4, 7],
    [2, 7, 2, 0],
  ],
  U: [[0, 7, 0, 1, 1, 0, 3, 0, 4, 1, 4, 7]],
  V: [[0, 7, 2, 0, 4, 7]],
  Y: [
    [0, 7, 2, 3.5, 4, 7],
    [2, 3.5, 2, 0],
  ],
  Z: [[0, 7, 4, 7, 0, 0, 4, 0]],
}
lettering.O = lettering[0]
lettering.R = [...lettering.P, [1.6, 3.5, 4, 0]]

export function inscription(
  k: Kit,
  x: number,
  y: number,
  z: number,
  h: number,
  text: string,
  tint: string,
  vertical = false,
  spacing = 6
) {
  const scale = h / 8
  const pt = (u: number, v: number): Point =>
    vertical ? [x + v * scale, y - u * scale, z] : [x + u * scale, y + v * scale, z]
  for (const [i, ch] of [...text].entries()) {
    const left = spacing * (i - (text.length - 1) / 2) - 2
    for (const path of lettering[ch]) {
      for (let j = 0; j + 3 < path.length; j += 2) {
        const a = left + path[j],
          b = path[j + 1] - 3.5,
          c = left + path[j + 2],
          d = path[j + 3] - 3.5
        const r = 0.51 / Math.hypot(c - a, d - b),
          dx = (c - a) * r,
          dy = (d - b) * r
        quad(
          k,
          pt(a - dx - dy, b - dy + dx),
          pt(c + dx - dy, d + dy + dx),
          pt(c + dx + dy, d + dy - dx),
          pt(a - dx + dy, b - dy - dx),
          tint
        )
      }
    }
  }
}

// A horizontal run between two posts. Only the front and the soffit
// are exposed when looking up from the street.
function moulding(k: Kit, x: number, y: number, z: number, w: number, h: number, d: number, tint: string) {
  const a = x - w / 2,
    b = x + w / 2,
    bottom = y - h / 2
  face(k, x, y, z, w, h, tint)
  quad(k, [a, bottom, z - d], [b, bottom, z - d], [b, bottom, z], [a, bottom, z], tint)
}

export function field(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  tint: string,
  inside: string,
  margin = 0.023
) {
  const a = x - w / 2,
    b = x + w / 2,
    c = y - h / 2,
    d = y + h / 2,
    r = z - 0.016
  const l: Point = [a + margin, c + margin, r],
    m: Point = [b - margin, c + margin, r],
    n: Point = [b - margin, d - margin, r],
    p: Point = [a + margin, d - margin, r]
  quad(k, l, m, n, p, inside)
  quad(k, [a, c, z], [b, c, z], m, l, tint)
  quad(k, [b, c, z], [b, d, z], n, m, tint)
  quad(k, [b, d, z], [a, d, z], p, n, tint)
  quad(k, [a, d, z], [a, c, z], l, p, tint)
}

export function oval(k: Kit, x: number, y: number, z: number, w: number, h: number, tint: string, steps = 18) {
  const end = (i: number): Point => [
    x + (w * Math.cos((i * 2 * Math.PI) / steps)) / 2,
    y + (h * Math.sin((i * 2 * Math.PI) / steps)) / 2,
    z,
  ]
  const first = end(0)
  for (let i = 1; i < steps - 1; i++) k.tri(first, end(i), end(i + 1), tint)
}

// Open terracotta tubes with slightly flared lips, also used for the
// collars on the rainwater heads. There are no caps inside these joints.
function tube(k: Kit, x: number, y: number, z: number, r: number, h: number, lip: number, colour: string) {
  const p = (i: number, t: number, radius: number): Point => [
    x + radius * Math.sin((i * Math.PI) / 3),
    t,
    z + radius * Math.cos((i * Math.PI) / 3),
  ]
  for (let i = 0; i < 6; i++)
    quad(k, p(i, y, r), p(i + 1, y, r), p(i + 1, y + h, lip), p(i, y + h, lip), colour)
}

function stack(k: Kit, [x, y, z]: Point, yaw: number, wall: string) {
  k.at(x, y, z, yaw, () => {
    k.box(0, 0.13, 0, 0.73, 1.87, 1.38, wall)
    for (const h of [0.52, 0.84]) k.box(0, h, 0, 0.805, 0.119, 1.45, 'brick:#bc896a')
    k.box(0, 0.732, 0, 0.901, 0.149, 1.535, wall)
    k.box(0, 1.074, 0, 0.778, 0.057, 1.412, '#a18b74')
    for (const i of [-1, 0, 1])
      for (const s of [-1, 1]) {
        const h = 0.37 + (s === i ? 0.077 : i === 0 ? 0.05 : 0),
          px = s * 0.168,
          pz = i * 0.415
        tube(k, px, 1.094, pz, 0.127, h, 0.111, i === s ? '#b86347' : '#c77c5d')
        tube(k, px, 1.094 + h, pz, 0.111, 0.061, 0.139, '#99513b')
      }
  })
}

type House = {
  front: Vec2
  wall: string
  offset: number
  bayWidth: number
  frame: string
  cap?: string
  flatPaint: string
  paint: string
  flat: 14 | 16 | 18 | 20
  stack?: boolean
}

// Meeting rails sit in front of the glass. Fine folds remain visible
// behind the reflection on the curtains at Nos 14 and 20.
function sash(
  k: Kit,
  x: number,
  y: number,
  w: number,
  h: number,
  paint: string,
  rail: number,
  curtain: number,
  front = 0
) {
  const glassW = w - 0.12,
    glassH = h - 0.118
  field(k, x, y, front + 0.033, w, h, paint, 'glass:#5f717d', 0.056)
  if (curtain) {
    const edge = (glassW * curtain) / 8
    for (const s of [-1, 1])
      for (let i = 0; i < 4; i++) {
        const a = x + s * (glassW / 2 - i * edge),
          b = a - s * edge
        const z = front + (i % 2 ? 0.031 : 0.023),
          t = front + (i % 2 ? 0.023 : 0.031)
        quad(
          k,
          [a, y - glassH / 2, z],
          [b, y - glassH / 2, t],
          [b, y + glassH / 2, t],
          [a, y + glassH / 2, z],
          i % 2 ? '#a49f99' : '#bdbdb7'
        )
      }
    k.box(x, y, front + 0.037, glassW, glassH, 0.005, 'plateGlass:#c6d2da')
  }
  face(k, x, y + rail - 0.017, front + 0.045, w - 0.092, 0.071, shadow)
  moulding(k, x, y + rail, front + 0.067, w - 0.073, 0.049, 0.036, paint)
  for (const s of [-1, 1]) face(k, x + s * (w / 2 - 0.032), y, front + 0.038, 0.025, h, paint)
}

function oriel(k: Kit, { bayWidth, frame, cap = frame, flat }: House) {
  const half = bayWidth / 2,
    run = 0.509,
    depth = 0.61,
    cheek = Math.hypot(run, depth)
  // A single continuous splayed section joins the front and both returns
  // at every change of profile. No overlapping rectangular sill ends.
  const ring = (h: number, p: number): Point[] => {
    const end = half + run + (p * cheek) / depth,
      x = half + (p * (cheek - run)) / depth
    return [
      [-end, h, 0],
      [-x, h, depth + p],
      [x, h, depth + p],
      [end, h, 0],
    ]
  }
  let prev = ring(3.522, -0.196)
  quad(k, prev[0], prev[1], prev[2], prev[3], lead)
  const course = (h: number, p: number, finish: string) => {
    const current = ring(h, p)
    for (let j = 0; j < 3; j++) quad(k, prev[j], prev[j + 1], current[j + 1], current[j], finish)
    prev = current
  }
  course(3.654, -0.037, frame)
  course(3.681, 0.034, flat === 14 ? '#6d645b' : lead)
  course(3.747, 0.084, frame)
  course(3.798, 0.088, frame)
  course(3.807, 0, lead)
  course(5.803, 0, frame)
  course(5.824, 0.046, cap)
  course(5.851, 0.048, cap)
  course(5.869, 0.021, lead)
  course(5.966, 0.026, cap)
  course(6.001, 0.074, cap)
  course(6.024, 0.062, lead)
  course(6.079, 0.093, cap)
  course(6.103, 0.105, lead)
  quad(k, prev[0], prev[1], prev[2], prev[3], lead)
  const paintLight = (x: number, w: number, curtain: number, z = 0) => {
    sash(k, x, 4.802, w, 1.891, frame, flat === 18 ? -0.024 : 0.048, curtain, z)
    for (const s of [-1, 1]) {
      face(k, x + s * (w / 2 - 0.057), 4.8, z + 0.041, 0.012, 1.855, cap)
      face(k, x + s * (w / 2 - 0.071), 4.726, z + 0.048, 0.022, 0.133, frame)
    }
  }

  for (const s of [-1, 1])
    paintLight((s * half) / 2, half - 0.042, flat === 14 ? 0.93 : flat === 20 ? 0.33 : 0, depth)
  k.box(0, 4.804, depth + 0.042, 0.06, 2.006, 0.083, frame)
  for (const s of [-1, 1])
    k.at(s * (half + run / 2), 0, depth / 2, s * Math.atan2(depth, run), () => {
      paintLight(0, cheek - 0.11, flat === 14 ? 0.58 : 0)
      face(k, s * (cheek / 2 - 0.043), 4.82, 0.011, 0.032, 1.917, cap)
    })
}

function dormer(k: Kit, { flat, frame, cap = frame }: House) {
  const half = flat === 20 ? 0.916 : 0.838,
    y = flat === 20 ? 7.731 : 7.873,
    rise = flat === 20 ? 0.526 : 0.639,
    roof = flat === 14 ? '#fbf8ef' : cap,
    z = -0.401
  // Slate cheeks die into the main pitch and the lead flashing
  // runs up the slope. No 18 has the plain triangular pediment.
  k.box(0, (y + 6.469) / 2, z - 0.075, half * 2, y - 6.469, 0.148, frame)
  k.box(0, 6.592, z + 0.021, half * 2 + 0.077, 0.1, 0.23, frame)
  k.at(0, 0, z, 0, () => {
    for (const s of [-1, 1])
      sash(
        k,
        s * half * 0.49,
        (y + 6.657) / 2,
        half - 0.075,
        y - 6.671,
        frame,
        flat === 20 ? 0.27 : flat === 16 ? -0.11 : 0,
        0
      )
  })
  k.tri([-half, y - 0.006, z], [half, y - 0.006, z], [0, y + rise, z], flat === 18 ? '#4f3937' : '#473d3c')
  const length = Math.hypot(half, rise),
    pitch = Math.atan2(rise, half)
  for (const s of [-1, 1]) {
    k.box(s * (half - 0.059), (y + 6.513) / 2, -1.556, 0.116, y - 6.513, 2.32, 'slate:#7b7879')
    const run = (y - 6.728) / 0.593
    k.box(
      s * (half + 0.018),
      6.646 + run * 0.297,
      -0.341 - run / 2,
      0.074,
      0.067,
      run * 1.164,
      '#898787',
      0.535
    )
    k.box((s * half) / 2, y + rise / 2, -1.963, length + 0.218, 0.089, 3.438, slate, 0, 0, -s * pitch)
    k.box((s * half) / 2, y + rise / 2 - 0.026, -0.257, length + 0.224, 0.113, 0.127, roof, 0, 0, -s * pitch)
    if (flat !== 18) {
      k.box(s * half * 0.247, y + 0.139, z + 0.067, half * 0.596, 0.064, 0.087, roof, 0, 0, s * 0.597)
    }
  }
  k.box(0, y - 0.029, z + 0.03, half * 2 + 0.108, 0.079, 0.125, roof)
  if (flat !== 18) k.box(0, y + rise * 0.471, z + 0.079, 0.066, rise * 0.922, 0.082, roof)
  const top = y + rise + 0.05
  k.box(0, top, -1.929, 0.113, 0.087, 3.475, clay)
  // Small pierced crest tiles seen in long views from Guest Road.
  for (let i = 0; i < 11; i++) {
    const u = -0.42 - i * 0.278
    const a: Point = [0, top + 0.159, u - 0.055],
      b: Point = [0, top + 0.159, u + 0.055],
      c: Point = [0, top + 0.111, u + 0.04],
      d: Point = [0, top + 0.111, u - 0.04]
    quad(k, a, b, c, d, clay)
    quad(k, a, d, [0, top + 0.041, u - 0.066], [0, top + 0.041, u - 0.132], clay)
    quad(k, c, b, [0, top + 0.041, u + 0.132], [0, top + 0.041, u + 0.066], clay)
  }
  tube(k, 0, top, -0.27, 0.042, 0.219, 0.025, iron)
  tube(k, 0, top + 0.201, -0.27, 0.052, 0.073, 0.039, clay)
}

function bracket(k: Kit, x: number, paint: string) {
  // Continuous small ogee console leading into a pedimented capital.
  // Join the return faces to the wall, including the sloping underside.
  const a = x - 0.122,
    b = x + 0.122,
    path = [
      [2.698, 0.228],
      [2.74, 0.352],
      [2.803, 0.346],
      [2.895, 0.376],
      [2.971, 0.452],
      [3.456, 0.452],
      [3.503, 0.473],
      [3.525, 0.473],
    ]
  for (let i = 1; i < path.length; i++) {
    const [y, z] = path[i - 1],
      [h, d] = path[i]
    quad(k, [a, y, z], [b, y, z], [b, h, d], [a, h, d], paint)
    for (const u of [a, b]) k.tri([u, 3.525, 0.02], [u, y, z], [u, h, d], paint)
  }
  for (const u of [a, b]) {
    k.tri([u, 3.525, 0.02], [u, 2.698, 0.02], [u, 2.698, 0.228], paint)
    const edge = u + Math.sign(u - x) * 0.02
    quad(k, [edge, 3.507, 0.486], [x, 3.678, 0.486], [x, 3.678, 0.005], [edge, 3.507, 0.005], lead)
    quad(k, [edge, 3.507, 0.486], [x, 3.678, 0.486], [x, 3.64, 0.486], [edge, 3.469, 0.486], lead)
  }
  k.tri([a, 3.525, 0.473], [b, 3.525, 0.473], [x, 3.672, 0.473], paint)
  field(k, x, 3.233, 0.472, 0.196, 0.417, paint, paint)
}

function flatDoor(k: Kit, x: number, { flat, flatPaint: paint }: House) {
  k.at(x, 0, 0, 0, () => {
    face(k, 0, 1.721, 0.022, 1.039, 3.523, shadow)
    k.box(0, 1.117, 0.13, 0.84, 2.289, 0.082, paint)
    for (const s of [-1, 1]) {
      k.box(s * 0.472, 1.355, 0.113, 0.09, 2.789, 0.249, paint)
      face(k, s * 0.451, 1.378, 0.244, 0.019, 2.736, lead)
      for (const y of [0.59, 1.689]) {
        field(k, s * 0.19, y, 0.196, 0.302, 0.821, paint, flat === 16 && y > 1 ? 'glass:#5b6365' : paint, 0.035)
      }
    }
    face(k, 0, 2.495, 0.135, 0.856, 0.426, 'glass:#454650')
    moulding(k, 0, 2.29, 0.207, 0.89, 0.064, 0.171, paint)
    moulding(k, 0, 3.093, 0.218, 1.036, 0.829, 0.221, paint)
    for (const y of [2.731, 3.397, 3.476]) moulding(k, 0, y, 0.304, 1.031, 0.068, 0.294, paint)
    for (const s of [-1, 1]) bracket(k, s * 0.358, paint)
    inscription(k, 0, 2.958, 0.228, 0.144, String(flat), flat === 16 ? '#453b32' : '#f9ebd4')
    face(k, 0, 1.101, 0.182, 0.316, 0.082, '#b79a6d')
    face(k, 0, 1.102, 0.188, 0.26, 0.028, shadow)
    k.box(0.335, 1.179, 0.207, 0.055, 0.091, 0.081, '#c7af8b')
  })
}

function joinery(k: Kit, w: number, { paint, flat }: House) {
  const bottom = flat === 18 ? 2.638 : 2.767
  face(k, 0, 1.705, 0.015, w - 0.006, 3.512, paint)
  moulding(k, 0, (3.409 + bottom) / 2, 0.317, w - 0.04, 3.409 - bottom, 0.293, paint)
  moulding(k, 0, bottom, 0.358, w - 0.033, 0.063, 0.353, paint)
  moulding(k, 0, 3.391, 0.352, w - 0.033, 0.066, 0.082, paint)
  moulding(k, 0, 3.445, 0.368, w - 0.033, 0.053, 0.347, paint)
  moulding(k, 0, 3.508, 0.412, w - 0.012, 0.074, 0.408, paint)
  face(k, 0, 3.468, 0.373, w - 0.06, 0.017, lead)
  for (let i = 0; i < 32; i++) face(k, ((i - 15.5) * (w - 0.53)) / 32, 3.394, 0.358, 0.066, 0.031, shadow)
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.146)
    k.box(x, 1.42, 0.123, 0.244, 2.911, 0.274, paint)
    k.box(x, 0.236, 0.152, 0.258, 0.551, 0.318, paint)
    k.box(x, 0.519, 0.165, 0.258, 0.048, 0.342, paint)
    field(k, x, 1.592, 0.286, 0.192, 2.02, paint, paint)
    for (const i of [-1, 0, 1]) face(k, x + i * 0.04, 1.618, 0.274, 0.011, 1.82, shadow)
    bracket(k, x, paint)
  }
}

export function millSpiceTerrace(
  house: House,
  shop: (k: Kit, span: number) => void
): Pick<BuildingDetail, 'wall' | 'roof' | 'eaves' | 'roofRise' | 'extra' | 'facade'> {
  const { wall, front, offset, flat } = house
  return {
    wall,
    roof: slate,
    eaves,
    roofRise: 0,
    extra: paradeRoof(front, wall, slate, house.stack ? stack : undefined),
    facade(k, { a, b, w }) {
      if (!near(a, ...front)) {
        // Retain the rear openings on the ends of the existing service
        // wings. Keep all shared and longitudinal walls clear.
        if (b[0] > a[0] && b[1] > a[1] && w > 2.7) {
          for (const s of [-1, 1]) {
            const x = s * w * 0.236
            k.box(x, 4.637, 0.038, 1.079, 1.523, 0.083, 'sash:#d9d2bf')
            k.box(x, 3.871, 0.061, 1.205, 0.075, 0.171, '#b7ac9b')
            k.box(x, 5.451, 0.015, 1.192, 0.117, 0.091, 'brick:#b89073')
          }
          k.box(0, 1.084, 0.032, 1.046, 2.269, 0.089, iron)
          k.box(0, 2.289, 0.036, 1.271, 0.148, 0.135, 'brick:#b89073')
          field(k, 0, 1.564, 0.109, 0.919, 0.971, lead, 'glass:#566463')
          field(k, 0, 0.55, 0.111, 0.898, 0.785, lead, iron)
          face(k, 0, 1.564, 0.108, 0.875, 0.031, iron)
          face(k, 0, 1.564, 0.107, 0.028, 0.929, iron)
          const latch = flat === 14 || flat === 18 ? -1 : 1
          face(k, latch * 0.419, 1.015, 0.095, 0.042, 0.111, '#9b9487')
          k.box(latch * 0.366, 1.039, 0.103, 0.142, 0.028, 0.058, '#d1c3ad')
          k.box(0, 0.014, 0.064, 1.068, 0.064, 0.132, '#93816f')
          k.box(0, 6.349, 0.047, w, 0.113, 0.162, lead)
        }
        return true
      }
      k.box(0, 6.201, 0.021, w, 0.166, 0.082, 'brick:#be8c6e')
      k.box(0, 6.31, 0.043, w, 0.052, 0.134, 'brick:#ba7f63')
      k.box(0, 6.376, 0.061, w, 0.08, 0.206, iron)
      k.box(0, 6.432, 0.074, w, 0.032, 0.222, lead)
      const drain = 0.114 - w / 2
      tube(k, drain, 3.477, 0.093, 0.054, 2.872, 0.054, iron)
      for (const y of [3.819, 5.853, 6.266]) tube(k, drain, y - 0.039, 0.093, 0.059, 0.079, 0.072, lead)
      k.at(offset, 0, 0, 0, () => {
        oriel(k, house)
        dormer(k, house)
      })
      const side = flat === 14 || flat === 18 ? -1 : 1
      flatDoor(k, (side * (w - 1.04)) / 2, house)
      k.at(-side * 0.52, 0, 0, 0, () => {
        joinery(k, w - 1.04, house)
        shop(k, w - 1.04)
      })
      return true
    },
  }
}
