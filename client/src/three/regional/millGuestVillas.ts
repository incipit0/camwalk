import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { band, face, field, hungLight, quad, repeatPanels, soldiers, type Point } from './millGuestRelief'
import { iron, slate, rowRoof } from './millNorth'

// Nos 27–33 have related stonework, but the two pairs differ in almost
// every detail of the lights, reveals and pilasters. Observed in April 2026.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=jY_jTicAreYnreX5ixbnpA&heading=34&pitch=6
// https://www.google.com/maps/@?api=1&map_action=pano&pano=KSRiDCDXsVSSsxljsgWJNQ&heading=34&pitch=9
const pale = 'portland:#fcf6ec',
  aged = 'portland:#e8dfd1',
  red = 'brick:#9f745b'
const dark = '#36272a',
  white = '#e6e2d9'

// Match the mitres where a sill turns into the cheeks. Only the lowest
// sill shows its upper face from the pavement. Its apron and the higher
// courses end against the next moulding.
const half = 0.871,
  run = 0.632,
  depth = 0.524,
  angle = Math.atan2(depth, run),
  mitre = Math.tan(angle / 2),
  sideLength = Math.hypot(run, depth)
function course(k: Kit, y: number, h: number, front: number, tint: string) {
  const edge = (v: number, offset: number): Point[] => {
    const corner = half + mitre * offset,
      end = half + run + (offset * sideLength) / depth
    return [
      [-end, v, 0],
      [-corner, v, depth + offset],
      [corner, v, depth + offset],
      [end, v, 0],
    ]
  }
  const a = edge(y - h / 2, front),
    b = edge(y + h / 2, front)
  const inner = edge(y - h / 2, 0),
    upper = y < 1 && front > 0.15 ? edge(y + h / 2, 0) : undefined
  for (let i = 0; i < 3; i++) {
    quad(k, a[i], a[i + 1], b[i + 1], b[i], tint)
    quad(k, inner[i], inner[i + 1], a[i + 1], a[i], tint)
    if (upper) quad(k, b[i], b[i + 1], upper[i + 1], upper[i], tint)
  }
}

// Foliage on the capitals of 31 and 33. Each leaf curls away from
// the collar below the abacus and throws a small triangular shadow.
function leaves(k: Kit, x: number, y: number, z: number, scale: number, light = pale, shade = aged) {
  for (const i of [-1, 0, 1]) {
    const u = x + i * 0.071 * scale
    const a: Point = [x + i * 0.035 * scale, y - 0.069 * scale, z]
    const b: Point = [u - 0.041 * scale, y + 0.025 * scale, z + 0.027]
    const c: Point = [u, y + (i ? 0.06 : 0.088) * scale, z + 0.012]
    const d: Point = [u + 0.041 * scale, y + 0.025 * scale, z + 0.027]
    const tip: Point = [u, y + 0.026 * scale, z + 0.062]
    k.tri(a, b, tip, light)
    k.tri(a, d, tip, shade)
    k.tri(b, c, tip, shade)
    k.tri(d, c, tip, light)
  }
}

function columns(k: Kit, y: number, carved: boolean) {
  for (const s of [-1, 1]) {
    const x = s * (half - 0.029)
    if (carved) {
      k.cyl(x, y, depth + 0.037, 0.112, 0.112, 1.86, pale, 10)
      leaves(k, x, y + 0.883, depth + 0.129, 1.18)
    } else {
      k.box(x, y, depth + 0.034, 0.215, 1.965, 0.219, pale)
      repeatPanels(k, x, y, depth + 0.146, 5, 0.036, 0.015, 1.723, '#a49b8d')
    }
    for (const t of [-1, 1]) {
      k.box(x, y + t * 0.994, depth + 0.046, 0.295, 0.075, 0.258, pale)
      k.box(x, y + t * 0.932, depth + 0.051, 0.251, 0.054, 0.208, aged)
    }
  }
}

// Folded lining drawn across each lower and upper light.
const linings: Record<number, [number, number]> = {
  27: [0.761, 0],
  29: [0.942, 0.735],
  31: [0.266, 0.684],
  33: [0.758, 0.915],
}
function bayFace(k: Kit, side: number, h: number, number: number, wall: string) {
  const centre = side === 0,
    width = centre ? half * 2 : sideLength
  const carved = number > 29,
    paint = carved ? white : dark
  face(k, 0, 0.321, 0, width, 0.734, wall)
  face(k, 0, (h + 0.673) / 2, 0, width, h - 0.673, pale)
  const span = width - (centre ? 0.327 : 0.235)
  for (const y of [1.757, 4.837]) {
    const draw = linings[number][y < 2 ? 0 : 1] * (centre ? 1 : 0.725)
    hungLight(k, 0, y, 0, span, 2.032, paint, y < 2 ? 'glass:#455356' : 'glass:#63727d', draw)
    if (number === 31 && y < 2) {
      face(k, 0, y - 0.461, 0.057, span - 0.119, 0.94, '#858580')
      face(k, 0, y - 0.033, 0.061, span - 0.119, 0.025, '#a4a199')
    }
    if (carved) {
      // Shallow segmental moulding directly above each sash.
      band(k, aged, (i) => {
        const n = i - 3,
          x = (n * span) / 6,
          bottom = y + 0.988 - 0.006 * n * n
        return [
          [x, bottom, 0.112],
          [x, bottom + 0.061, 0.112],
        ]
      })
    }
    for (const s of [-1, 1]) {
      const x = s * (width / 2 - 0.063)
      // The inner end of each cheek is already behind a front column.
      if (s === side) {
        k.box(x, y, 0.039, 0.132, 2.063, 0.161, pale)
        if (carved) leaves(k, x, y + 0.911, 0.127, 0.706)
      }
      k.box(x * 0.87, y - 1.204, 0.069, 0.106, 0.154, 0.122, aged)
    }
  }
  // Recessed panels between the storeys, set within the same mitred courses.
  const x = width / 2 - 0.146
  face(k, 0, 3.266, 0.018, x * 2, 0.452, 'portland:#dfd7ca')
  for (const t of [-1, 1]) {
    k.box(t * (width / 2 - 0.085), 3.266, 0.041, 0.171, 0.676, 0.083, pale)
    k.box(0, 3.266 + t * 0.275, 0.039, width - 0.151, 0.106, 0.093, pale)
  }
  const count = Math.floor(width / 0.145)
  for (let i = 0; i < count; i++)
    face(k, width * ((i + 0.5) / count - 0.5), h - 0.231, 0.119, 0.079, 0.072, carved ? '#87573f' : '#bca995')
}

function bay(k: Kit, h: number, number: number, wall: string) {
  bayFace(k, 0, h, number, wall)
  for (const s of [-1, 1])
    k.at(s * (half + run / 2), 0, -depth / 2, s * angle, () => bayFace(k, s, h, number, wall))
  // Coordinates below use the original wall line as their depth datum.
  k.at(0, 0, -depth, 0, () => {
    for (const y of [1.757, 4.837]) {
      columns(k, y, number > 29)
      course(k, y - 1.085, 0.121, 0.189, pale)
      course(k, y - 1.146, 0.041, 0.122, aged)
    }
    course(k, 2.865, 0.105, 0.139, pale)
    course(k, 2.949, 0.061, 0.114, aged)
    course(k, h - 0.218, 0.221, 0.108, red)
    course(k, h - 0.112, 0.091, 0.15, '#482f26')
    course(k, h - 0.033, 0.109, 0.18, '#302b28')

    // Each hip dies into the slate pitch. Extend its ridge back to the
    // main roof to close the gap that would otherwise show from Guest Road.
    const ridge: Point = [0, h + 1.096, -0.569],
      back: Point = [0, h + 1.096, -1.946]
    const a: Point = [-1.777, h + 0.016, 0],
      b: Point = [-0.919, h + 0.016, 0.701]
    const c: Point = [0.919, h + 0.016, 0.701],
      d: Point = [1.777, h + 0.016, 0]
    k.tri(b, c, ridge, slate)
    const slope = Math.hypot(0.919, 1.08) / 1.08
    const pitch = ([, y, z]: Point): [number, number] => [z, (y - ridge[1]) * slope]
    quad(k, a, b, ridge, back, slate, pitch)
    quad(k, c, d, back, ridge, slate, pitch)
    for (const p of [b, c, back]) k.rod(...p, ...ridge, 0.032, '#393634', 8)
    // Model the small red clay fleur finial with folds and a central point.
    k.at(...ridge, 0, () => {
      const clay = '#965f46'
      k.cyl(0, 0.101, 0, 0.05, 0.05, 0.228, clay, 8)
      leaves(k, 0, 0.23, -0.019, 1.07, clay, '#84452f')
    })
  })
}

// A deep hood, two rolls and a recessed fanlight. The four doors share a
// cut profile. Draw the thin bronze spokes independently of the masonry.
const level = 2.415,
  divisions = 14
const profile = [
  [0.171, 0.073],
  [0.184, 0.073],
  [0.538, 0.055],
  [0.516, 0.063],
  [0.548, 0.137],
  [0.61, 0.14],
  [0.636, 0.201],
  [0.751, 0.201],
  [0.79, 0.151],
  [0.902, 0.217],
  [0.916, 0],
]
const arch = Array.from({ length: divisions + 1 }, (_, i) => {
  const angle = (i / divisions) * Math.PI,
    x = Math.cos(angle),
    y = Math.sin(angle)
  const edge = profile.map(([r, z]): Point => [r * x, level + r * y, z])
  // The outer return is 217 mm deep but only 14 mm wide in elevation.
  // Its texture follows the measured distance around the hood.
  const uv = edge.slice(-2).map(([, , z]): Vec2 => [0.909 * angle, z])
  return { edge, uv }
})
const spokes = Array.from({ length: 7 }, (_, i) => {
  const point = (r: number, offset: number): Point => {
    const a = ((i + 1) / 8 + offset) * Math.PI
    return [r * Math.cos(a), level + r * Math.sin(a), 0.072]
  }
  return [point(0.179, -0.0094), point(0.179, 0.0094), point(0.525, 0.0026), point(0.525, -0.0026)] as const
})
function entranceArch(k: Kit) {
  for (let i = 0; i < divisions; i++) {
    const { edge: a, uv: u } = arch[i],
      { edge: b, uv: v } = arch[i + 1]
    quad(k, a[0], a[1], b[1], b[0], '#776555')
    if (i) k.tri(arch[0].edge[2], a[2], b[2], '#23262c')
    for (let j = 4; j < 10; j++) {
      quad(k, a[j - 1], a[j], b[j], b[j - 1], j === 4 || j === 8 ? aged : pale)
    }
    k.tri(a[9], a[10], b[10], pale, [u[0], u[1], v[1]])
    k.tri(a[9], b[10], b[9], pale, [u[0], v[1], v[0]])
  }
  for (const spoke of spokes) quad(k, ...spoke, '#766350')
  for (const s of [-1, 1]) {
    k.box(0.712 * s, level, 0.118, 0.465, 0.083, 0.25, pale)
    k.box(0.712 * s, level - 0.067, 0.079, 0.387, 0.067, 0.171, aged)
    quad(
      k,
      [s * 0.096, level + 0.507, 0.122],
      [s * 0.149, level + 0.9, 0.122],
      [s * 0.149, level + 0.9, 0.305],
      [s * 0.096, level + 0.507, 0.305],
      aged,
      ([, y, z]) => [z, y]
    )
  }
  quad(
    k,
    [-0.096, level + 0.507, 0.305],
    [0.096, level + 0.507, 0.305],
    [0.149, level + 0.9, 0.305],
    [-0.149, level + 0.9, 0.305],
    pale
  )
  quad(
    k,
    [-0.096, level + 0.507, 0.116],
    [0.096, level + 0.507, 0.116],
    [0.096, level + 0.507, 0.305],
    [-0.096, level + 0.507, 0.305],
    aged
  )
  leaves(k, 0, level + 0.743, 0.306, 0.94)
  k.box(0, level + 0.914, 0.229, 0.365, 0.064, 0.247, pale)
}

function doorway(k: Kit, number: number, side: number) {
  const guest = number < 31
  const paint = guest ? '#183358' : number === 31 ? '#232322' : '#213d72'
  const shade = guest ? '#142644' : number === 31 ? '#111313' : '#112344'
  entranceArch(k)
  k.box(0, 1.198, 0.013, 1.185, 2.425, 0.047, '#262323')
  k.box(0, 1.238, 0.049, 1.003, 2.209, 0.043, paint)
  for (const s of [-1, 1]) {
    k.box(s * 0.541, 1.238, 0.067, 0.075, 2.317, 0.123, guest ? shade : aged)
    field(k, 0.212 * s, guest ? 1.52 : 1.893, 0.071, 0.36, guest ? 0.686 : 0.665, 0.039, paint, shade)
    if (guest) field(k, 0.212 * s, 0.563, 0.071, 0.36, 0.658, 0.039, paint, shade)
  }
  if (guest) {
    field(k, 0, 2.113, 0.071, 0.813, 0.265, 0.039, paint, shade)
    k.sign(side * 0.772, 1.377, 0.061, 0.315, 0.178, String(number), '#252a35', '#eee7da', 0, {
      font: 'Georgia',
      height: 0.67,
      border: true,
    })
    k.box(side * 0.772, 1.377, 0.024, 0.328, 0.199, 0.059, '#40424a')
  } else {
    for (const y of [0.359, 0.691, 1.024]) field(k, 0, y, 0.071, 0.811, 0.258, 0.043, paint, shade)
    k.sign(0, 2.265, 0.106, 0.191, 0.104, String(number), 'transparent', '#d8bf87', 0, {
      font: 'Georgia',
      height: 0.82,
    })
  }
  const letter = guest ? 1.026 : 1.34
  field(k, 0, letter, 0.071, 0.815, 0.193, 0.033, paint, shade)
  k.box(0, letter, 0.112, 0.298, 0.088, 0.046, 'metal:#bf985d')
  face(k, 0, letter + 0.009, 0.14, 0.244, 0.027, '#302621')
  k.cyl(-side * 0.43, letter + 0.23, 0.127, 0.04, 0.04, 0.085, 'metal:#b48d59', 8, Math.PI / 2)
  k.box(-side * 0.43, letter + 0.23, 0.093, 0.092, 0.096, 0.058, 'metal:#937744')
  k.box(0, 0.052, 0.122, 1.24, 0.172, 0.308, 'portland:#a79b87')
  k.box(0, 2.356, 0.069, 1.162, 0.092, 0.117, paint)
  hungLight(k, 0, 4.746, 0.009, 1.044, 1.882, guest ? dark : white, 'glass:#7f909d', number === 31 ? 0 : 0.574)
  k.box(0, 3.775, 0.091, 1.238, 0.117, 0.223, pale)
  k.box(0, 5.804, 0.053, 1.32, 0.247, 0.134, pale)
  if (!guest) for (const s of [-1, 1]) k.box(s * 0.466, 3.655, 0.057, 0.11, 0.162, 0.127, aged)
}

// Brick walls replace the estimated garden railings. Compress the gardens
// to the previous 0.95 m extent and leave the paired thresholds open.
function boundary(k: Kit, side: number, width: number, number: number) {
  const fresh = number === 29,
    h = fresh ? 0.681 : number === 27 ? 0.632 : 0.487
  const span = width - 2.773,
    x = side * (width - 0.107 - span / 2)
  const brick = fresh ? 'stock:#ffd9ab' : 'stock:#af9a80'
  k.box(x, h / 2 - 0.026, 0.858, span, h + 0.063, 0.16, brick)
  k.box(side * (width - 0.145), h / 2 - 0.026, 0.392, 0.151, h + 0.062, 0.791, brick)
  k.box(side * (width - 0.145), h + 0.052, 0.394, 0.158, 0.101, 0.784, fresh ? '#c99c79' : '#8b7d6d')
  // Turn the brick courses vertically on the coping. The mortar beds
  // then separate the upright bricks on both the top and front.
  k.box(
    x,
    h + 0.063,
    0.858,
    0.11,
    span + 0.023,
    0.194,
    fresh ? 'stock:#ffe4bc' : 'stock:#cbbaa4',
    0,
    0,
    Math.PI / 2
  )
}

// The alternating red quoins continue just around each gable corner.
export function quoins(k: Kit, x: number, h: number, direction: number) {
  face(k, x + direction * 0.0995, h / 2, 0.021, 0.241, h, red)
  for (let i = 0; i < h / 0.239; i += 2)
    face(k, x + direction * 0.2845, 0.111 + i * 0.239, 0.021, 0.129, 0.239, red)
}

export function guestPair(k: Kit, w: number, h: number, first: 27 | 31, wall: string) {
  const width = w / 2
  for (const y of [0.706, 3.766, 5.782]) face(k, 0, y, 0.015, w, 0.148, red)
  k.box(0, h - 0.234, 0.027, w, 0.211, 0.112, red)
  k.box(0, h - 0.051, 0.067, w + 0.089, 0.143, 0.23, iron)
  repeatPanels(k, 0, h - 0.226, 0.088, 29, 0.147, 0.086, 0.083, first === 27 ? '#baa58a' : '#86543e')
  for (const side of [-1, 1]) {
    const number = first + (side + 1),
      pipe = side * (width - 0.294)
    quoins(k, side * width, h, -side)
    k.at(side * 1.115, 0, 0, 0, () => doorway(k, number, side))
    k.at(side * (w / 4 + 1.004), 0, depth, 0, () => bay(k, h, number, wall))
    boundary(k, side, width, number)
    k.cyl(pipe, h / 2, 0.088, 0.054, 0.054, h, number === 27 ? 'metal:#8f9189' : iron, 8)
    for (const y of [0.331, 2.313, 4.159, 5.973]) k.box(pipe, y, 0.061, 0.135, 0.068, 0.158, iron)
  }
  if (first === 27) {
    k.box(2.006, 0.49, 0.074, 0.387, 0.51, 0.175, '#b4ac9c')
    field(k, 2.006, 0.49, 0.166, 0.349, 0.471, 0.019, '#cfc7b6', '#a89d8f')
    k.box(1.918, 0.127, 0.059, 0.052, 0.257, 0.053, '#827560')
    face(k, 2.132, 0.497, 0.2, 0.021, 0.044, '#4a4643')
  }
}

export function guestGable(k: Kit, w: number, h: number) {
  for (const s of [-1, 1]) quoins(k, (s * w) / 2, h, -s)
  for (const y of [1.675, 4.625]) {
    hungLight(k, -0.431, y, 0.005, 0.924, 1.547, dark, 'glass:#6b7479', y > 3 ? 0.509 : 0)
    soldiers(k, -0.431, y + 0.786, 0.031, 0.99, 0.216)
    k.box(-0.431, y - 0.831, 0.073, 1.102, 0.113, 0.186, aged)
  }
}

export function rearWing(k: Kit, w: number, h: number, count: number, guestRoad = false) {
  k.box(0, h - 0.037, 0.058, w, 0.087, 0.149, iron)
  for (let i = 0; i < count; i++) {
    const x = w * ((i + 0.5) / count - 0.5)
    for (const y of [1.705, 4.641]) {
      if (guestRoad) {
        // The exposed west wing is visible down the side street. Continue
        // the dark sash profiles and vary the linings behind the glass.
        const draw = i === 0 && y > 3 ? 0.761 : i === 1 && y < 3 ? 0.461 : 0
        hungLight(k, x, y, 0.007, 1.125, 1.618, dark, y > 3 ? 'glass:#89999e' : 'glass:#607176', draw)
      } else {
        face(k, x, y, 0.009, 1.125, 1.618, dark)
        k.box(x, y, 0.023, 1.009, 1.493, 0.034, 'glass:#637580')
        k.box(x, y, 0.05, 1.097, 0.072, 0.047, dark)
      }
      k.box(x, y - 0.82, 0.049, 1.214, 0.105, 0.138, aged)
    }
  }
}

export function guestRoof(k: Kit, b: Feature, h: number, wall: string) {
  const p = b.points,
    front = [p[0], p[1], p[6], p[7]]
  rowRoof(k, { ...b, points: front }, h, wall, 2.66, [], 4)
  // The return has its own longitudinal slate ridge, lower than the main
  // range. The valley between them sits inside the surveyed back corners.
  const rear: Vec2[] = [p[2], p[3], p[4], p[5]]
  const [a, c, d, e] = rear.map(([x, z]): Point => [x, h, z])
  const rise = 1.73
  const r: Point = [(c[0] + d[0]) / 2, h + rise, (c[2] + d[2]) / 2]
  const q: Point = [(a[0] + e[0]) / 2, h + rise, (a[2] + e[2]) / 2]
  const scale = 3.15 / length(p[2], p[3])
  q[0] += (q[0] - r[0]) * scale
  q[2] += (q[2] - r[2]) * scale
  quad(k, a, c, r, q, slate)
  quad(k, e, d, r, q, slate)
  k.tri(c, d, r, wall, [
    [0, 0],
    [length(p[3], p[4]), 0],
    [length(p[3], p[4]) / 2, rise],
  ])
  k.rod(...r, ...q, 0.068, '#806552', 8)
  // Paired gable stacks with stepped oversailing caps and mixed clay pots.
  for (const s of [-1, 1]) {
    const [v, u] = s < 0 ? [p[7], p[6]] : [p[0], p[1]]
    k.at((v[0] + u[0]) / 2, h + 2.66, (v[1] + u[1]) / 2, yawOf(p[7], p[0]), () => {
      const x = -s * 0.351
      k.box(x, 0.054, 0, 0.673, 1.995, 1.298, wall)
      k.box(x, 0.685, 0, 0.762, 0.135, 1.378, red)
      k.box(x, 0.928, 0, 0.83, 0.176, 1.482, wall)
      for (const i of [-1.5, -0.5, 0.5, 1.5]) {
        const creamPot = i + s > 0
        const tint = creamPot ? '#c8b28d' : '#af684c'
        const top = creamPot ? 1.564 : 1.492
        k.cyl(x, (top + 1) / 2, i * 0.302, 0.103, 0.103, top - 1, tint, 8)
        k.cyl(x, top, i * 0.302, 0.125, 0.125, 0.086, tint, 8)
      }
    })
  }
}
