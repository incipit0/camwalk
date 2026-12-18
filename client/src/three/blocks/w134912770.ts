import type { Kit } from '../kit'
import { bevel, handle, oval, panel, quad, smallPrint, strip } from '../regional/millGuestJoinery'
import { slate } from '../regional/millNorth'
import type { Point } from '../regional/millParadeRoof'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Palm Villa, No 25. Archive image labelled 28 April 2021 and street views
// of the Mill Road front in August 2023 and Guest Road in April 2026.
// https://capturingcambridge.org/mill-road-area/mill-road/25-mill-road-palm-villa/
// https://www.petersfieldmedicalpractice.co.uk/contact-us
// https://www.google.com/maps/@?api=1&map_action=pano&pano=t56uDGukQREpenGRq4Nqzg&heading=344&pitch=14&fov=75
// https://www.google.com/maps/@?api=1&map_action=pano&pano=OBjSZhYRyE54BJqLavhoOg&heading=332&pitch=11&fov=72
// The west arch is paired with No 23 in the July 2021 street survey.
// https://capturingcambridge.org/wp-content/uploads/2023/12/Mill-Road-North-Side.pdf#page=9
const wall = 'enamel:#c9d2df',
  navy = '#203649',
  white = '#f3f2ed',
  iron = '#353537',
  cill = '#d1c9b8',
  silver = 'metal:#c9c8ba'

// A light coat of paint leaves fine shadows in the horizontal bed joints.
// Stop the line ends at the roof rakes on the blind return.
function brickwork(k: Kit, w: number, h: number, guest: boolean) {
  const left = -w / 2
  for (let i = 0; i < 113; i++) {
    const y = 0.39 + i * 0.0777
    if (y > h && !guest) break
    // The paint obscures most of the joints, especially beside the band.
    if ((i * 7) % 17 > 6 || Math.abs(y - 3.4) < 0.25) continue
    const inset = y > h ? ((y - h) * 4.144) / 2.846 : 0
    const width = y > h ? 8.288 - 2 * inset : w
    panel(
      k,
      left + inset + width / 2,
      y,
      0.006,
      width - 0.018,
      i % 3 ? 0.005 : 0.007,
      i % 4 ? '#b6bdc4' : '#b4b7bf'
    )
  }
  k.box(0, 0.147, 0.022, w, 0.357, 0.075, iron)
  k.box(0, 3.41, 0.063, w, 0.107, 0.163, white)
  panel(k, 0, 3.34, 0.012, w, 0.031, '#989990')
}

function windowLight(k: Kit, x: number, y: number, w: number, h: number, blinds = false, sharedSill = false) {
  const top = y + h / 2,
    bottom = y - h / 2
  // Angled soffit and inner jambs. The head has a shallow segmental arc.
  for (const s of [-1, 1]) {
    const a = x + s * (w / 2 + 0.034),
      b = x + s * (w / 2 - 0.042)
    quad(k, [a, bottom, 0.104], [b, bottom, 0.033], [b, top - 0.042, 0.033], [a, top, 0.104], '#b9b9b4')
    quad(
      k,
      [a, bottom, 0.104],
      [a, top, 0.104],
      [a + s * 0.026, top, 0.009],
      [a + s * 0.026, bottom, 0.009],
      white
    )
    const halfHead = (t: number): Point => [x + (a - x) * t, top + 0.039 * (1 - t * t), 0.104]
    const soffit = (t: number): Point => [x + (b - x) * t, top - 0.026 - 0.016 * t * t, 0.033]
    const lip = (t: number): Point => [x + (a - x + s * 0.025) * t, top + 0.063 - 0.031 * t * t, 0.009]
    for (const start of [0, 0.5]) {
      quad(k, halfHead(start), halfHead(start + 0.5), soffit(start + 0.5), soffit(start), '#ada89d')
      quad(k, halfHead(start), lip(start), lip(start + 0.5), halfHead(start + 0.5), white)
    }
  }
  panel(k, x, y, 0.036, w - 0.059, h - 0.051, white)
  const rail = y + h * (h < 1 ? 0 : y > 3 ? 0.174 : 0.005)
  if (!blinds) {
    panel(k, x, y, 0.039, w - 0.174, h - 0.187, y < 3 ? 'glass:#73858d' : 'glass:#87959d')
    if (y > 3 && h > 1.1) {
      const vent = top - 0.094 - rail
      panel(k, x, rail + vent / 2, 0.046, w - 0.174, vent, x > 0 ? 'glass:#78858a' : 'glass:#697c89')
    }
  }
  if (blinds) {
    panel(k, x, y, 0.043, w - 0.189, h - 0.221, '#989c98')
    for (let v = bottom + 0.151; v < top - 0.117; v += 0.105) panel(k, x, v, 0.048, w - 0.188, 0.031, '#747c79')
    k.box(x, y, 0.057, w - 0.183, h - 0.185, 0.01, 'plateGlass:#dde4e3')
  }
  panel(k, x, rail, 0.068, w - 0.08, 0.09, white)
  panel(k, x, rail - 0.049, 0.061, w - 0.166, 0.016, '#686861')
  if (!sharedSill) k.box(x, bottom - 0.042, 0.078, w + 0.22, 0.098, 0.245, y < 3 ? cill : white)
}

function porch(k: Kit, entry: boolean) {
  const r = entry ? 0.613 : 0.708,
    n = entry ? 12 : 10,
    spring = entry ? 2.319 : 2.272
  const edge = (i: number, rad: number, z: number): Point => [
    rad * Math.cos((i * Math.PI) / n),
    spring + rad * Math.sin((i * Math.PI) / n),
    z,
  ]
  for (let i = 0; i < n; i++) {
    k.tri([0, spring, 0.027], edge(i, r, 0.027), edge(i + 1, r, 0.027), entry ? '#292826' : 'glass:#758185')
    quad(
      k,
      edge(i, r, 0.113),
      edge(i + 1, r, 0.113),
      edge(i + 1, r - 0.089, 0.036),
      edge(i, r - 0.089, 0.036),
      '#92918c'
    )
    quad(
      k,
      edge(i, r, 0.113),
      edge(i + 1, r, 0.113),
      edge(i + 1, r + 0.037, 0.011),
      edge(i, r + 0.037, 0.011),
      white
    )
  }
  panel(k, 0, spring / 2, 0.029, 2 * r, spring, '#37332e')
  for (const s of [-1, 1]) {
    const x = s * r
    quad(
      k,
      [x, 0.038, 0.113],
      [x, spring, 0.113],
      [x - s * 0.089, spring, 0.036],
      [x - s * 0.089, 0.038, 0.036],
      '#c7c5bf'
    )
    quad(
      k,
      [x, 0.038, 0.113],
      [x, spring, 0.113],
      [x + s * 0.037, spring, 0.011],
      [x + s * 0.037, 0.038, 0.011],
      white
    )
  }
  panel(k, 0, spring, 0.049, 2 * r - 0.145, 0.072, white)
  if (!entry) {
    // The original arched opening on Mill Road is closed off. Keep a
    // fixed privacy light here and locate all access furniture on Guest.
    for (const s of [-1, 1]) k.box(s * r, spring, 0.072, 0.155, 0.082, 0.132, white)
    k.box(0, spring + r, 0.07, 0.156, 0.181, 0.126, white)
    panel(k, 0, 1.137, 0.052, 2 * r - 0.205, 2.221, '#434746')
    panel(k, 0, 1.433, 0.056, 2 * r - 0.363, 1.477, 'glass:#8e9ea5')
    for (let i = 0; i < 11; i++) panel(k, 0, 0.751 + i * 0.121, 0.061, 2 * r - 0.353, 0.043, '#adb3ae')
    k.box(0, 0.497, 0.068, 2 * r - 0.398, 0.208, 0.038, '#454744')
    return
  }
  k.sign(0, 2.49, 0.042, 0.897, 0.166, 'SURGERY', '#292826', '#e8dfbd', 0, {
    height: 1.012,
    tracking: 0.054,
  })
  bevel(k, 0, 1.2, 0.064, 1.032, 2.136, 0.033, '#313e4b', '#162332')
  panel(k, 0, 1.664, 0.068, 0.831, 0.942, 'glass:#788385')
  for (const s of [-1, 1]) bevel(k, s * 0.203, 0.675, 0.089, 0.351, 0.752, 0.023, '#35434f', '#26313e')
  for (const [x, y] of [
    [-0.156, 1.834],
    [0.157, 1.497],
  ]) {
    panel(k, x, y, 0.073, 0.262, 0.317, '#ebe6d8')
    for (let i = 0; i < 5; i++)
      panel(k, x, y + 0.097 - i * 0.04, 0.08, 0.183 - (i % 2) * 0.041, 0.012, '#696c72')
  }
  handle(k, 0.439, 1.124, 0.074, 0.394, silver)
  // Oxidised brass directory and individual metal plates to the left.
  k.box(-0.902, 1.423, 0.05, 0.347, 0.756, 0.083, '#806b4f')
  for (let i = 0; i < 4; i++) {
    const y = 1.67 - i * 0.157
    bevel(k, -0.902, y, 0.104, 0.322, 0.137, 0.015, 'metal:#bd9d64', '#997944', 0.014)
    for (let j = -1; j <= 1; j++)
      panel(k, -0.902, y + j * 0.023, 0.11, j === 0 ? 0.249 : 0.179, 0.009, '#775a38')
  }
  // Bell and practice notices fixed to the narrow right pier.
  k.box(0.713, 1.366, 0.079, 0.074, 0.142, 0.084, silver)
  oval(k, 0.713, 1.359, 0.125, 0.021, 0.022, '#454747')
  handle(k, 0.743, 1.063, 0.07, 0.338, silver)
  panel(k, 0.952, 1.484, 0.032, 0.277, 0.591, white)
  panel(k, 0.965, 1.662, 0.036, 0.139, 0.122, '#3b7396')
  panel(k, 0.952, 1.496, 0.037, 0.248, 0.044, '#af4c4c')
  for (let i = 0; i < 4; i++) panel(k, 0.952, 1.443 - 0.052 * i, 0.04, 0.201, 0.012, '#83878d')
  k.box(0, 0.064, 0.17, 1.37, 0.144, 0.285, 'stone:#ded6bc', 0.201)
}

function board(k: Kit, x: number) {
  k.box(x, 4.493, 0.741, 0.041, 0.044, 1.532, iron)
  k.box(x, 4.332, 0.076, 0.071, 0.551, 0.136, iron)
  k.box(x, 3.992, 0.891, 0.083, 0.737, 1.119, navy)
  for (const s of [-1, 1]) {
    k.box(x, 4.422, 0.891 + s * 0.399, 0.033, 0.151, 0.033, iron)
    const yaw = (s * Math.PI) / 2
    k.at(x + s * 0.045, 3.992, 0.891, yaw, () => {
      for (const edge of [-1, 1]) {
        panel(k, edge * 0.525, 0, 0.002, 0.009, 0.682, '#c0bfae')
        panel(k, 0, edge * 0.34, 0.002, 1.055, 0.009, '#c0bfae')
      }
      smallPrint(k, 0, 0.105, 0.006, 0.971, 0.136, 'PETERSFIELD', white, 0.01)
    })
    k.sign(x + s * 0.055, 3.9, 0.891, 1.074, 0.146, 'MEDICAL PRACTICE', navy, white, yaw, {
      weight: 700,
      height: 1.093,
    })
  }
  k.at(x, 0, 0, -Math.PI / 2, () => {
    strip(k, 0.084, 4.151, 0.604, 4.487, 0, 0.03, iron)
    strip(k, 0.081, 4.609, 0.312, 4.733, 0, 0.022, iron)
    strip(k, 0.312, 4.733, 0.524, 4.505, 0, 0.022, iron)
  })
}

// The projecting stonework stops at the first-floor string. The two
// diagonal cheeks meet the central pair of sashes without a projecting box.
function bay(k: Kit) {
  const half = 0.846,
    side = 0.559,
    depth = 0.543
  const section = (w: number, centre: boolean) => {
    panel(k, 0, 1.629, 0, w, 3.297, white)
    panel(k, 0, 0.123, 0.008, w, 0.258, iron)
    panel(k, 0, 1.79, 0.013, w - 0.127, 1.975, '#76726b')
    const count = centre ? 2 : 1
    for (let i = 0; i < count; i++) {
      const span = (w - 0.188) / count,
        x = (i - (count - 1) / 2) * span
      panel(k, x, 1.781, 0.024, span - 0.044, 1.874, '#e3e2dc')
      panel(k, x, 1.778, 0.033, span - 0.142, 1.712, '#919995')
      for (let j = 0; j < 15; j++) panel(k, x, 0.994 + 0.112 * j, 0.038, span - 0.142, 0.031, '#757e7d')
      k.box(x, 1.778, 0.046, span - 0.142, 1.712, 0.009, 'plateGlass:#c0cfcb')
      panel(k, x, 1.867, 0.058, span - 0.033, 0.066, white)
    }
  }
  k.at(0, 0, depth, 0, () => section(2 * half, true))
  for (const s of [-1, 1])
    k.at(s * (half + side / 2), 0, depth / 2, s * Math.atan2(depth, side), () =>
      section(Math.hypot(side, depth), false)
    )
  // Mitre the sill and lead cap where the cheek meets the flat front.
  // Follow each offset right back to the wall to close the two ends.
  const run = Math.hypot(side, depth)
  const course = (y: number, p: number): Point[] => {
    const outer = half + side + (p * run) / depth,
      corner = half + (p * depth) / (side + run)
    return [
      [-outer, y, 0],
      [-corner, y, depth + p],
      [corner, y, depth + p],
      [outer, y, 0],
    ]
  }
  const profile = [
    [0.698, 0, cill],
    [0.705, 0.071, cill],
    [0.814, 0.071, cill],
    [0.816, 0, white],
    [2.756, 0, white],
    [2.823, 0.074, white],
    [2.88, 0.074, '#e4e2db'],
    [3.243, 0.045, cill],
    [3.296, 0.092, cill],
    [3.345, 0.092, '#76716a'],
    [3.413, 0.106, '#76716a'],
  ] as const
  for (let i = 1; i < profile.length; i++) {
    const [y, p, color] = profile[i - 1],
      [v, q] = profile[i]
    if (!p && !q) continue
    const a = course(y, p),
      b = course(v, q)
    for (let j = 0; j < 3; j++) quad(k, a[j], a[j + 1], b[j + 1], b[j], color)
  }
  const [a, b, c, d] = course(3.413, 0.106)
  quad(k, a, b, c, d, '#76716a')
}

function dormer(k: Kit, h: number) {
  const half = 0.732,
    top = h + 1.396,
    ridge = top + 0.587
  panel(k, 0, h + 0.898, -0.503, 1.462, 0.996, iron)
  k.tri([-half, top, -0.503], [half, top, -0.503], [0, ridge, -0.503], '#545354')
  for (const s of [-1, 1]) {
    const x = s * half
    k.tri([x, h + 0.322, -0.503], [x, top, -0.503], [x, top, -2.086], slate, [
      [0, 0],
      [0, 1.074],
      [1.583, 1.074],
    ])
    quad(
      k,
      [0, ridge, -0.362],
      [x * 1.124, top - 0.072, -0.362],
      [x * 1.124, top - 0.072, -1.982],
      [0, ridge, -2.981],
      slate
    )
    k.box(x * 0.531, top + 0.274, -0.381, 1.103, 0.092, 0.12, '#d1cfca', 0, 0, -s * 0.674)
    const u = s * 0.297
    k.box(u, h + 0.905, -0.487, 0.556, 0.945, 0.042, white)
    panel(k, u, h + 0.905, -0.456, 0.441, 0.818, 'glass:#84949b')
    panel(k, u, h + 0.941, -0.443, 0.472, 0.039, white)
  }
  k.box(0, h + 0.414, -0.507, 1.382, 0.079, 0.235, '#bcb8af')
}

function guestSide(k: Kit, w: number, h: number) {
  const left = -w / 2,
    ridge = left + 4.144,
    rear = left + 8.288
  k.tri([left, h, 0], [rear, h, 0], [ridge, h + 2.846, 0], wall)
  // Whitewashed front to the axial stack. Buff brick remains on the
  // flanks and on the separate, taller stack over the rear wing.
  for (const side of [-1, 1]) strip(k, ridge, h + 2.846, ridge + side * 4.144, h, 0.019, 0.051, '#666463')
  k.box(ridge, h + 2.963, -0.36, 1.37, 1.291, 0.717, 'stock:#bca381')
  panel(k, ridge, h + 3.035, 0.023, 1.371, 1.172, '#cbd4de')
  k.box(ridge, h + 3.566, -0.369, 1.46, 0.125, 0.827, '#b5b2aa')
  const back = rear + 1.754
  k.box(back, h + 1.607, -3.271, 0.726, 2.731, 1.272, 'stock:#c7ad88')
  for (const y of [h + 2.661, h + 2.898]) k.box(back, y, -3.271, 0.836, 0.111, 1.396, 'stock:#b39d80')
  for (let i = -1.5; i <= 1.5; i++) {
    k.box(ridge + i * 0.318, h + 3.757, -0.355, 0.204, 0.324, 0.205, '#e5e1d8')
    k.box(ridge + i * 0.318, h + 3.903, -0.355, 0.243, 0.065, 0.243, '#c3bfb5')
    k.cyl(back, h + 3.102, -3.271 + i * 0.281, 0.114, 0.114, 0.307, '#ccb792', 6)
  }
  // Strapwork, risers and wiring on the blind corner.
  k.box(left + 1.904, 4.742, 0.045, 0.096, 2.601, 0.085, white)
  k.box(left + 1.409, 6.012, 0.05, 1.09, 0.093, 0.087, white)
  for (const offset of [1.008, 4.838]) {
    k.box(left + offset, 1.843, 0.042, 0.027, 3.096, 0.057, '#cbcdd0')
    k.box(left + offset, 2.884, 0.055, 0.078, 0.946, 0.066, white)
  }
  strip(k, left + 4.408, h + 0.411, rear, h - 0.093, 0.051, 0.023, '#bac1c4')
  strip(k, left + 6.827, 5.922, left + 6.91, 3.112, 0.086, 0.021, '#808382')
  strip(k, left + 6.91, 3.112, left + 7.016, 2.984, 0.086, 0.021, '#808382')
  strip(k, left + 7.016, 2.984, left + 8.499, 2.933, 0.086, 0.021, '#808382')
  k.sign(left + 1.127, 3.615, 0.071, 1.451, 0.208, 'GUEST ROAD', '#edece7', '#383934', 0, {
    border: true,
    height: 0.837,
    smallCaps: true,
  })
  for (const offset of [6.136, 8.844, 11.914]) {
    const x = left + offset
    windowLight(k, x, 1.757, 0.787, 1.92, offset > 10)
    windowLight(k, x - 0.02, 4.858, 0.773, 1.854, offset < 7)
    if (offset < 10) {
      for (const s of [-1, 1]) {
        panel(k, x + s * 0.137, 1.428 + s * 0.161, 0.057, 0.221, 0.274, '#e3e1d7')
        for (let i = 0; i < 4; i++)
          panel(
            k,
            x + s * 0.137,
            1.49 + s * 0.161 - i * 0.041,
            0.061,
            0.169,
            0.015,
            i === 0 ? '#697e94' : '#88857d'
          )
      }
    }
  }
  windowLight(k, left + 5.472, h + 0.762, 0.614, 0.938)
  k.at(left + 10.367, 0, 0, 0, () => porch(k, true))
  k.cyl(w / 2 - 0.211, h / 2, 0.102, 0.061, 0.061, h, iron, 6)
  for (const y of [0.575, 2.418, 4.056, 5.643]) k.box(w / 2 - 0.211, y, 0.078, 0.172, 0.053, 0.207, iron)
  k.box((rear + w / 2) / 2, h, 0.08, w / 2 - rear, 0.121, 0.186, iron)
  k.box(left + 10.053, 5.869, 0.049, 0.19, 0.21, 0.088, white)
  panel(k, left + 10.053, 5.878, 0.097, 0.121, 0.034, navy)
}
const model: BuildingDetail = {
  id: 'w134912770',
  name: 'Petersfield Medical Practice',
  aliases: ['25 Mill Road', 'Palm Villa', 'Petersfield Surgery'],
  view: [1136.7, 294.71, 1131.6, 285, 3.726],
  wall,
  roof: slate,
  roofRise: 0,
  eaves: 6.31,
  extra(k, { points }, h) {
    // Match the ridge point and rear eave of No 23 exactly. The shorter
    // cross roof returns into the rear slope, closing the valley.
    const [a, b, c, d] = points
    const gable: Point = [a[0], h, a[1]],
      front: Point = [d[0], h, d[1]],
      end: Point = [b[0], h, b[1]],
      corner: Point = [c[0], h, c[1]]
    const west: Point = [1124.25, h + 2.846, 284.1],
      backWest: Point = [1126.5, h, 280.6]
    const t = 4.144 / Math.hypot(b[0] - a[0], b[1] - a[1])
    const east: Point = [a[0] + t * (b[0] - a[0]), h + 2.846, a[1] + t * (b[1] - a[1])]
    const backEast: Point = [east[0] * 2 - a[0], h, east[2] * 2 - a[1]]
    const rear: Point = [(b[0] + c[0]) / 2, h + 0.972, (b[1] + c[1]) / 2]
    const ratio = 0.972 / 2.846
    const valley: Point = [
      ((backWest[0] + backEast[0]) * (1 - ratio) + (west[0] + east[0]) * ratio) / 2,
      h + 0.972,
      ((backWest[2] + backEast[2]) * (1 - ratio) + (west[2] + east[2]) * ratio) / 2,
    ]
    quad(k, front, gable, east, west, slate)
    k.tri(west, east, valley, slate)
    k.tri(west, valley, backWest, slate)
    k.tri(east, backEast, valley, slate)
    quad(k, backEast, end, rear, valley, slate)
    quad(k, corner, backWest, valley, rear, slate)
    k.rod(...west, ...east, 0.078, '#796a60', 6)
    k.rod(...valley, ...rear, 0.069, '#796a60', 6)
  },
  facade(k, { a, w, h }) {
    if (near(a, 1127.6, 291.2)) {
      brickwork(k, w, h, true)
      guestSide(k, w, h)
    } else if (near(a, 1122, 287.6)) {
      brickwork(k, w, h, false)
      const arch = 1.19 - w / 2
      for (const x of [arch + 0.435, 1.247]) k.at(x, 0, 0, 0, () => dormer(k, h))
      k.at(1.247, 0, 0, 0, () => bay(k))
      for (const i of [-1, 0, 1]) windowLight(k, 1.247 + 0.817 * i, 4.848, 0.721, 1.739, false, true)
      k.box(1.247, 3.941, 0.096, 2.621, 0.116, 0.253, white)
      windowLight(k, arch, 4.831, 1.084, 1.814)
      k.at(arch, 0, 0, 0, () => porch(k, false))
      k.cyl(2.789, 1.662, 0.095, 0.049, 0.049, 3.35, iron, 6)
      for (const y of [0.423, 2.853]) k.box(2.789, y, 0.076, 0.139, 0.043, 0.166, iron)
      k.box(0, h, 0.047, w, 0.123, 0.175, iron)
      board(k, w / 2 - 0.393)
    } else if (near(a, 1135, 279.8)) {
      k.tri([-w / 2, h, 0], [w / 2, h, 0], [0, h + 0.972, 0], wall)
      for (const y of [1.773, 4.747]) {
        k.box(0, y, 0.038, 1.157, 1.646, 0.091, white)
        panel(k, 0, y, 0.088, 0.973, 1.438, 'glass:#84949b')
        panel(k, 0, y + (y > 3 ? 0.284 : 0), 0.095, 0.995, 0.081, white)
        k.box(0, y - 0.852, 0.078, 1.354, 0.098, 0.245, cill)
      }
      k.box(0, 0.147, 0.022, w, 0.357, 0.075, iron)
    }
    return true
  },
}
export default model
