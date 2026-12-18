import type { Kit } from '../kit'
import type { Vec2 } from '../../geo'
import { chestertonApron } from '../regional/chestertonRoad'
import { bevel, courses, panel, quad, round } from '../regional/chestertonCastleJoinery'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// The Tivoli, immediately east of the Boathouse. Scaled from the mapped
// 12.52 m frontage, Ken Barley's photograph (1 August 2022), CAMRA's close
// view and two April 2026 panoramas. The April 2022 planning pack, pp.22–29,
// shows the tiered terraces, screened plant and existing east escape.
// https://www.flickr.com/photos/kenbarley/52316594805
// https://camra.org.uk/pubs/tivoli-cambridge-131297
// https://www.thetivoli.co.uk/contact-us
// https://www.google.com/maps/@?api=1&map_action=pano&pano=wsTA7ZzKCQDwkMz3MlDojQ&heading=148&pitch=8&fov=75
// https://www.google.com/maps/@?api=1&map_action=pano&pano=orZ9QhPUo_rOe8dPAzNn1g&heading=218&pitch=7&fov=56
// https://democracy.cambridge.gov.uk/documents/s59085/2104698S73%20-%20Report.pdf
// https://democracy.cambridge.gov.uk/documents/b16696/Planning%20Committee%2020%20April%20Drawing%20Pack%2020th-Apr-2022%2010.00%20Planning.pdf?T=9#page=26
const blue = '#25567d',
  navy = '#112e4a',
  lightBlue = '#467595',
  trim = '#edf0f1',
  white = '#fbfcfa',
  paintedBrick = '#dce0e3',
  coping = 'metal:#50565a',
  brass = 'metal:#d0a763',
  timber = '#603a29',
  iron = 'metal:#35373b',
  stock = 'stock:#c2ae8d',
  recess = 0.386

function parapet(k: Kit, w: number) {
  k.box(0, 8.942, 0.012, w + 0.094, 0.129, 0.649, trim)
  k.box(0, 9.384, -0.107, w, 0.826, 0.344, trim)
  k.box(0, 9.794, -0.091, w + 0.036, 0.051, 0.414, coping)
  // Only the exposed shoulders are capped. A shallow pitched cap finishes
  // the centre of each of the three bays above the main cornice.
  const widths = [4.634, 4.124, 3.737, 3.361, 3.031, 2.421, 1.689]
  for (const [i, span] of widths.entries()) {
    const next = widths[i + 1],
      y = 9.902 + i * 0.212
    k.box(0, y, -0.025, span, 0.212, 0.381, trim)
    if (next)
      for (const s of [-1, 1])
        k.box((s * (span + next)) / 4, y + 0.113, -0.015, (span - next) / 2 + 0.014, 0.035, 0.412, coping)
  }
  for (const s of [-1, 1]) {
    k.box(0.42 * s, 11.338, -0.033, 0.872, 0.068, 0.472, coping, 0, 0, -s * 0.081)
    const x = s * 4.416
    k.box(x, 9.139, 0.079, 3.916, 0.224, 0.753, trim)
    k.box(x, 9.267, 0.119, 4.046, 0.065, 0.803, white)
    k.box(x, 9.712, 0.032, 2.126, 0.856, 0.247, trim)
    k.box(x, 10.144, 0.023, 2.126, 0.086, 0.273, trim)
    for (const side of [-1, 1]) {
      k.box(x + side * 0.525, 10.213, 0.021, 1.098, 0.059, 0.321, coping, 0, 0, -side * 0.067)
      k.box(x + side * 1.406, 9.632, 0.109, 0.575, 0.341, 0.131, white)
    }
    k.box(x, 8.457, 0.037, 3.712, 0.775, 0.384, trim)
    for (const j of [-1, 0, 1]) {
      const u = x + j * 1.432
      round(k, u, 8.447, 0.319, 0.215, 0.215, white, 0, 2 * Math.PI, 14)
      round(k, u, 8.447, 0.318, 0.215, 0.215, '#c7cdd1', 0, 2 * Math.PI, 14, 1.052, -0.091)
    }
  }
  round(k, 0, 10.242, 0.218, 0.551, 0.551, '#d8dce0', 0, 2 * Math.PI, 24)
  round(k, 0, 10.242, 0.219, 0.561, 0.561, white, 0, 2 * Math.PI, 24, 0.79, -0.071)
  for (let i = 0; i < 36; i++) {
    const t = (i * Math.PI) / 18
    panel(k, 0.542 * Math.cos(t), 10.242 + 0.542 * Math.sin(t), 0.249, 0.159, 0.048, '#a0a8ad', t)
    panel(
      k,
      0.541 * Math.cos(t + 0.055),
      10.242 + 0.541 * Math.sin(t + 0.055),
      0.257,
      0.162,
      0.059,
      white,
      t + 0.055
    )
  }
}

function sign(k: Kit) {
  // Separate raised letters cast actual shadows against the painted arch.
  const z = 0.178,
    y = 5.711,
    bar = 0.207,
    span = 0.883
  const stroke = (x: number, v: number, w: number, h: number, angle = 0) =>
    k.box(x, v, z, w, h, 0.161, '#fffdf4', 0, 0, angle)
  stroke(-1.584, y + 0.34, 0.679, 0.203)
  stroke(-1.584, y - 0.103, bar, span - 0.204)
  for (const x of [-0.998, 1.804]) stroke(x, y, bar, span)
  for (const s of [-1, 1]) {
    const centre = -0.407,
      left = centre + s * 0.367,
      right = centre + s * 0.155,
      tip = centre + s * 0.117
    quad(
      k,
      [left, y + 0.443, 0.259],
      [tip, y - 0.443, 0.259],
      [centre, y - 0.132, 0.259],
      [right, y + 0.443, 0.259],
      white
    )
    quad(
      k,
      [left, y + 0.443, 0.259],
      [tip, y - 0.443, 0.259],
      [tip, y - 0.443, 0.096],
      [left, y + 0.443, 0.096],
      white
    )
    quad(
      k,
      [right, y + 0.443, 0.259],
      [centre, y - 0.132, 0.259],
      [centre, y - 0.132, 0.096],
      [right, y + 0.443, 0.096],
      white
    )
  }
  k.tri([-0.524, y - 0.443, 0.259], [-0.29, y - 0.443, 0.259], [-0.407, y - 0.132, 0.259], white)
  quad(
    k,
    [-0.524, y - 0.443, 0.259],
    [-0.29, y - 0.443, 0.259],
    [-0.29, y - 0.443, 0.096],
    [-0.524, y - 0.443, 0.096],
    white
  )
  const x = 0.387
  round(k, x, y, 0.259, 0.445, 0.455, '#fffdf5', 0, 2 * Math.PI, 24, 0.542)
  for (const r of [1, 0.542])
    round(k, x, y, 0.259, 0.445 * r, 0.455 * r, '#f0eddf', 0, 2 * Math.PI, 24, 1, -0.164)
  stroke(1.122, y, bar, span)
  stroke(1.408, y - 0.339, 0.365, 0.204)
  k.sign(0, 6.622, 0.154, 1.311, 0.575, 'THE', 'transparent', '#fffdf1', 0, {
    height: 1.232,
    font: 'Arial',
    weight: 900,
    tracking: 0.056,
    raised: true,
  })
}

function screen(k: Kit) {
  // The arch dies into a continuous lintel, with a splayed three-part key.
  k.box(0, 4.514, 0.038, 5.208, 1.559, 0.139, blue)
  const colour = 'portland:#296496'
  // The same blue-painted courses continue through the semicircular head.
  courses(k, -2.23, 2.23, 3.872, 5.289, 0.115, colour)
  const edge = (i: number): [number, number, number] => [
    2.265 * Math.cos((i * Math.PI) / 35),
    5.289 + 2.341 * Math.sin((i * Math.PI) / 35),
    0.115,
  ]
  for (let i = 0; i < 35; i++) {
    const a = edge(i),
      b = edge(i + 1)
    k.tri(
      a,
      b,
      [0, 5.289, 0.115],
      colour,
      [a, b, [0, 5.289]].map(([x, y]): [number, number] => [(x + 2.23) * 5.421, (y - 3.872) * 5.421])
    )
  }
  round(k, 0, 5.289, 0.105, 2.256, 2.334, navy, 0, Math.PI, 35, 1.014, 0.094)
  round(k, 0, 5.289, 0.199, 2.288, 2.367, white, 0, Math.PI, 35, 1.046, -0.198)
  k.box(0, 4.183, 0.138, 5.197, 0.063, 0.067, navy)
  for (const s of [-1, 1]) {
    k.box(s * 2.429, 5.266, 0.158, 0.371, 0.194, 0.153, navy)
    k.box(s * 2.26, 4.527, 0.138, 0.067, 1.42, 0.12, navy)
    k.box(s * 0.249, 8.282, 0.106, 0.221, 1.3, 0.281, blue, 0, 0, -s * 0.098)
    k.box(s * 2.879, 4.163, 0.286, 0.089, 0.233, 0.107, iron)
  }
  k.box(0, 8.297, 0.148, 0.356, 1.352, 0.348, blue)
  sign(k)
}

function poster(k: Kit, x: number) {
  k.box(x, 1.332, 0.248, 0.628, 0.816, 0.111, brass)
  bevel(k, x, 1.332, 0.304, 0.631, 0.819, 0.043, 0.024, '#edcc85')
  panel(k, x, 1.332, 0.319, 0.546, 0.734, '#f4deb6')
  const colours = x < 0 ? ['#a44662', '#d98557', '#deac80'] : ['#b97b43', '#40717a', '#a14b3e']
  for (let i = 0; i < 3; i++) {
    const y = 1.332 + i * 0.201 - 0.201
    panel(k, x, y, 0.321, 0.447, 0.183, colours[i])
    round(k, x - 0.119, y, 0.324, 0.074, 0.074, colours[(i + 1) % 3], 0, 2 * Math.PI, 8)
    for (const s of [-1, 1]) panel(k, x + 0.074, y + 0.033 * s, 0.328, s < 0 ? 0.17 : 0.223, 0.033, '#f8e9d9')
  }
}

function wing(k: Kit, s: number) {
  const x = s * 4.415
  for (const j of [-1, 1]) {
    const u = x + j * 1.432
    for (const [bottom, rows, finish] of [
      [0, 12, blue],
      [3.75, 13, trim],
    ] as const) {
      const pitch = bottom ? 0.331 : 0.311,
        tall = rows * pitch
      k.box(u, bottom + tall / 2, 0.11, 0.769, tall, 0.216, finish)
      for (let i = 1; i < rows; i++) {
        const y = bottom + pitch * i
        quad(
          k,
          [u - 0.384, y - 0.022, 0.219],
          [u + 0.384, y - 0.022, 0.219],
          [u + 0.384, y, 0.243],
          [u - 0.384, y, 0.243],
          bottom ? '#b6bfc4' : navy
        )
        quad(
          k,
          [u - 0.384, y, 0.243],
          [u + 0.384, y, 0.243],
          [u + 0.384, y + 0.014, 0.219],
          [u - 0.384, y + 0.014, 0.219],
          bottom ? white : lightBlue
        )
      }
    }
    for (const y of [2.463, 7.963]) {
      k.box(u, y, 0.25, 0.337, 0.252, 0.153, y < 3 ? blue : trim)
      round(k, u, y, 0.328, 0.081, 0.081, y < 3 ? navy : '#c8ced2', 0, 2 * Math.PI, 10)
      round(k, u, y + 0.015, 0.335, 0.069, 0.07, y < 3 ? lightBlue : white, 0, 2 * Math.PI, 10)
    }
    k.box(x + j * 0.496, 4.684, 0.126, 0.079, 0.074, 0.238, iron, -0.373)
  }
  // The two tall blue blades are seen edge-on in the frontal approach.
  for (const y of [5.414, 7.027]) {
    k.box(x, y, 0.117, 1.545, 0.058, 0.308, trim)
    k.box(x, y - 0.078, 0.313, 0.136, 0.096, 0.561, navy)
  }
  k.box(x, 6.31, 0.503, 0.091, 2.068, 0.734, blue)
  for (const side of [-1, 1])
    k.at(x + side * 0.047, 5.621, 0.503, (side * Math.PI) / 2, () => {
      for (const i of [-1, 0, 1]) panel(k, 0, 0.064 * i, 0.004, 0.509 - 0.092 * i, 0.044, white)
    })
  k.box(x, 2.881, 0.161, 3.691, 0.514, 0.209, blue)
  panel(k, x, 1.316, 0.097, 2.121, 2.643, navy)
  bevel(k, x, 1.311, 0.167, 2.099, 2.608, 0.126, -0.072, navy)
  for (const side of [-1, 1]) {
    const u = x + 0.457 * side
    panel(k, u, 1.304, 0.1, 0.899, 2.604, blue)
    for (const [y, h] of [
      [0.581, 0.88],
      [1.409, 0.543],
      [2.036, 0.476],
    ]) {
      bevel(k, u, y, 0.103, 0.718, h, 0.043, 0.028, lightBlue)
      panel(k, u, y, 0.129, 0.639, h - 0.08, navy)
      panel(k, u, y, 0.135, 0.586, h - 0.134, blue)
    }
    k.box(x + 0.119 * side, 1.076, 0.161, 0.041, 0.323, 0.097, brass)
    if (s > 0) panel(k, u, 0.213, 0.139, 0.241, 0.186, '#d6d4cb')
  }
  poster(k, 2.982 * s)
}
function marquee(k: Kit) {
  k.box(0, 2.971, 0.274, 4.311, 1.069, 0.661, navy)
  // One canvas per line. Equal-width fields keep the four columns aligned.
  const rows = [
    ['BASEMENT', 'GROUND', 'FIRST', 'SECOND'],
    ['CLUB', 'THE', 'ELECTRIC', 'PRIVATE HIRE'],
    ['SHUFFLE', 'ASSEMBLY HALL', 'GREENS', '& ROOFTOP'],
  ]
  for (const [i, row] of rows.entries()) {
    const text = row.map((label) => label.padStart(Math.floor((15 + label.length) / 2)).padEnd(15)).join('')
    k.sign(0, 3.283 - i * 0.304, 0.612, 4.167, 0.278, text, '#fffcee', i ? '#282427' : '#aa4b43', 0, {
      font: 'monospace',
      border: false,
      weight: 700,
      height: 0.864,
      pixelsPerMetre: 246,
    })
  }
  for (const x of [-1.01, 0, 1.01]) panel(k, x, 2.979, 0.617, x === 0 ? 0.032 : 0.016, 0.936, navy)
  for (let i = -15; i <= 15; i++) {
    const x = i * 0.132
    panel(k, x, 2.464, 0.608, 0.04, 0.062, '#716247')
    round(k, x, 2.439, 0.617, 0.02, 0.024, '!#fff2c5', 0, Math.PI * 2, 6)
  }
}

function foyer(k: Kit) {
  k.box(0, 1.312, -0.312, 4.438, 2.668, 0.161, navy)
  k.box(0.004, 1.341, -0.206, 4.221, 2.381, 0.041, 'restaurantWindow:#30211e')
  k.box(0, 2.415, -0.116, 4.36, 0.087, 0.153, navy)
  k.box(0, 0.014, -0.123, 4.346, 0.041, 0.487, '#554942')
  for (const s of [-1, 1]) {
    const u = s * 1.691
    panel(k, u, 1.213, -0.152, 0.987, 2.371, 'glass:#34434c')
    for (const y of [0.49, 1.218, 1.938]) k.box(u, y, -0.109, 1.087, 0.044, 0.096, navy)
    for (const j of [-1, 1]) panel(k, u + j * 0.239, 1.218, -0.121, 0.03, 2.34, navy)
    k.box(s * 0.996, 1.291, -0.061, 0.391, 2.579, 0.54, blue)
    bevel(k, s * 0.996, 1.225, 0.215, 0.26, 1.917, 0.031, 0.019, navy)
    k.box(s * 0.996, 0.189, -0.049, 0.406, 0.345, 0.58, navy)
    // Stained timber leaves at a shallow angle in the glazed vestibule.
    k.at(s * 0.402, 0, -0.01, -s * 0.24, () => {
      k.box(0, 0.353, 0, 0.825, 0.671, 0.078, timber)
      panel(k, 0, 0.339, 0.045, 0.684, 0.47, '#4a271e')
      bevel(k, 0, 0.339, 0.046, 0.682, 0.469, 0.056, 0.023, '#93583a')
      panel(k, 0, 0.339, 0.066, 0.572, 0.365, '#66382b')
      for (const j of [-1, 1]) k.box(j * 0.374, 1.321, 0, 0.074, 1.298, 0.091, timber)
      k.box(0, 1.313, 0, 0.681, 1.217, 0.019, 'plateGlass:#857261')
      k.box(0, 1.949, 0, 0.817, 0.081, 0.092, timber)
      k.box(0, 0.721, 0, 0.82, 0.075, 0.094, timber)
      k.box(-s * 0.373, 1.096, 0.071, 0.036, 0.434, 0.068, brass)
    })
  }
  k.box(0, 2.234, -0.059, 1.673, 0.486, 0.519, blue)
  for (const [i, t] of ['THE', 'TIVOLI'].entries())
    k.sign(0, 2.333 - i * 0.159, 0.209, i ? 0.605 : 0.291, i ? 0.177 : 0.122, t, 'transparent', '#f9f3e8', 0, {
      font: 'Arial',
      height: 1.012,
    })
  marquee(k)
}

// Shallow shadows of filled bed joints on the recessed white panels.
function whitePanel(k: Kit, x: number, w: number, z: number) {
  panel(k, x, 5.947, z, w, 4.306, paintedBrick)
  for (let i = 1; i < 56; i += 3) {
    const u = 0.084 * w * ((i % 5) - 2)
    panel(k, x + u, 3.795 + i * 0.076, z + 0.004, w - 2 * Math.abs(u), 0.007, '#c5ccd1')
  }
}

function front(k: Kit, w: number) {
  k.box(0, 6.403, -0.191, w, 5.314, recess + 0.041, trim)
  for (const s of [-1, 1]) whitePanel(k, s * 4.415, 2.142, 0.031)
  k.box(0, 3.734, 0.136, w + 0.121, 0.129, 0.527, trim)
  for (const s of [-1, 1]) {
    const width = w / 2 - 2.186
    k.box(s * (w / 2 - width / 2), 1.874, -0.168, width, 3.801, recess + 0.066, blue)
    wing(k, s)
  }
  k.box(0, 3.079, -0.166, 4.46, 1.254, recess + 0.071, blue)
  parapet(k, w)
  screen(k)
  foyer(k)
}

function returnWall(k: Kit, w: number) {
  k.box(0, 1.814, 0.031, w, 3.876, 0.107, blue)
  courses(k, -w / 2, w / 2, 0, 3.742, 0.096, 'portland:#296496')
  whitePanel(k, 0, w, 0.03)
  // Wrap the painted corner of the recessed backing as far as the front pier.
  k.box(w / 2 + 0.086, 1.815, 0.033, 0.225, 3.877, 0.114, blue)
  k.box(w / 2 + 0.009, 6.421, 0.038, 0.438, 5.376, 0.154, trim)
  for (const [y, d] of [
    [3.734, 0.353],
    [8.099, 0.164],
    [8.957, 0.497],
    [9.184, 0.56],
  ])
    k.box(0, y, 0.039, w + 0.039, 0.127, d, trim)
  k.box(0, 9.283, -0.124, w, 0.531, 0.277, trim)
  k.box(0, 9.566, -0.121, w + 0.026, 0.071, 0.305, coping)
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.373)
    k.box(x, 5.884, 0.094, 0.714, 4.113, 0.211, trim)
    for (let i = 1; i <= 12; i++) panel(k, x, 3.77 + i * 0.333, 0.203, 0.716, 0.021, '#b4b4af')
  }
  for (const [i, t] of ['THE', 'TIVOLI'].entries())
    k.sign(0, 6.239 - i * 0.804, 0.042, i ? 3.552 : 1.111, i ? 1.012 : 0.519, t, 'transparent', '#194e73', 0, {
      font: 'Arial',
      height: 1.181,
      pixelsPerMetre: 172,
      weight: 900,
      raised: true,
    })
}

// Black iron escape parallel to the east wall. Keep the flights above
// pedestrian head height and model just the existing upper landings.
function escape(k: Kit, w: number) {
  for (const x of [-4.21, -1.43, 1.39, 4.136]) {
    for (const y of [1.578, 4.896, 7.689]) {
      panel(k, x, y, 0.038, 1.356, 1.98, navy)
      panel(k, x, y, 0.052, 1.148, 1.746, y === 4.896 ? 'glass:#88a1a4' : 'glass:#544e46')
      panel(k, x, y, 0.067, 0.046, 1.733, navy)
      panel(k, x, y + 0.311, 0.072, 1.213, 0.038, navy)
    }
  }
  for (const s of [-1, 1]) k.box(s * (w / 2 - 0.377), 4.5, 0.066, 0.383, 9.024, 0.183, stock)
  const low = 2.784,
    high = 6.796,
    run = 6.624
  for (const s of [-1, 1]) {
    const y = s > 0 ? low : high,
      x = s * (run / 2 + 0.888)
    k.box(x, y, 0.429, 1.814, 0.142, 0.921, iron)
    for (const h of [0.552, 1.059]) k.box(x, y + h, 0.861, 1.82, 0.044, 0.058, iron)
    for (const u of [-0.87, 0, 0.87]) k.box(x + u, y + 0.56, 0.858, 0.047, 1.076, 0.047, iron)
  }
  const slant = -Math.atan2(high - low, run)
  for (const y of [0, 0.552, 1.059])
    k.box(
      0,
      (low + high) / 2 + y,
      0.853,
      Math.hypot(run, high - low),
      y ? 0.043 : 0.171,
      0.079,
      iron,
      0,
      0,
      slant
    )
  for (let i = 0; i < 24; i++) {
    const x = run * ((i + 0.5) / 24 - 0.5),
      y = high - ((high - low) * (i + 0.5)) / 24
    quad(k, [x - 0.143, y, 0.031], [x - 0.143, y, 0.851], [x + 0.143, y, 0.851], [x + 0.143, y, 0.031], iron)
    if (i % 3 === 1) k.box(x, y + 0.529, 0.855, 0.039, 1.054, 0.043, iron)
  }
  k.box(0, 9.49, -0.969, 9.083, 0.988, 0.396, coping)
  for (let i = 0; i < 8; i++) panel(k, 0, 9.092 + 0.117 * i, -0.76, 9.071, 0.031, '#242b31')
}

function river(k: Kit, w: number, h: number, main = false) {
  for (const [i, y] of [1.681, 4.716, 7.631].entries()) {
    const v = i === 2 ? 1.909 : 1.817,
      span = w - (main ? 1.081 : 1.475)
    panel(k, 0, y, 0.027, span + 0.17, v + 0.157, navy)
    if (main && i === 1) k.box(0, y, 0.047, span, v, 0.034, 'restaurantWindow:#664330')
    else panel(k, 0, y, 0.051, span, v, i === 2 ? 'glass:#677781' : 'glass:#556771')
    for (let j = 1; j < 7; j++) panel(k, span * (j / 7 - 0.5), y, 0.079, 0.07, v + 0.012, navy)
    panel(k, 0, y + 0.417, 0.082, span, 0.053, navy)
    k.box(0, y - v / 2 - 0.082, 0.077, span + 0.41, 0.142, 0.206, coping)
  }
  // Screen and handrail around the roof terrace. The upper enclosure
  // sits back beyond the former cinema's river-facing bay.
  k.box(0, h + 0.197, -0.106, w + 0.053, 0.479, 0.291, stock)
  k.box(0, h + 1.071, -0.067, w, 1.271, 0.034, 'plateGlass:#859696')
  k.box(0, h + 1.712, -0.068, w + 0.041, 0.059, 0.088, iron)
  for (let j = 0; j < 7; j++) k.box((w - 0.103) * (j / 6 - 0.5), h + 1.071, -0.045, 0.051, 1.326, 0.067, iron)
  if (!main) return
  for (const s of [-1, 1]) {
    panel(k, 0, h + 0.961, -10.841 + s * 2.558, 7.656, 2.189, 'glass:#62777b')
    k.at(s * 3.828, 0, -10.841, (s * Math.PI) / 2, () =>
      panel(k, 0, h + 0.961, 0, 5.116, 2.189, 'glass:#62777b')
    )
  }
  k.box(0, h + 2.05, -10.836, 7.971, 0.146, 5.489, coping)
  for (let j = -3; j <= 3; j++) k.box(j * 1.227, h + 0.995, -8.275, 0.068, 2.023, 0.123, iron)
}

const model: BuildingDetail = {
  extra: chestertonApron,
  id: 'w110256311',
  name: 'The Tivoli',
  aliases: ['Tivoli Cinema', '16 Chesterton Road'],
  view: [418.1, -1107.4, 428.8, -1090.45, 5.1],
  wall: stock,
  eaves: 9.06,
  roofRise: 0,
  roof: 'metal:#6c7070',
  shell(f) {
    // Recess the backing just behind the entrance. Both piers, the arch,
    // cornice and signs below are set out from the original street line.
    const [x, z] = f.points[13],
      [a, b] = f.points[14],
      step = recess / Math.hypot(x - a, z - b)
    return {
      ...f,
      points: f.points.map(([u, v], i): Vec2 => (i < 13 ? [u, v] : [u + (b - z) * step, v + (x - a) * step])),
    }
  },
  facade(k, { a, w, h }) {
    if (near(a, 434.6, -1092.8)) k.at(0, 0, recess, 0, () => front(k, w))
    else if (near(a, 436.2, -1087.5)) {
      k.box(0, 4.49, 0.012, w, 9.112, 0.021, trim)
      returnWall(k, w)
    } else if (!near(a, 423, -1088.1)) {
      k.box(0, h - 0.092, 0.051, w, 0.19, 0.188, coping)
      k.box(0, 0.192, 0.051, w, 0.422, 0.116, navy)
      if (near(a, 436.5, -1055.7)) river(k, w, h, true)
      else if (near(a, 433.9, -1063.4) || near(a, 444.5, -1058.6)) river(k, w, h)
      else if (near(a, 443.2, -1077.3)) escape(k, w)
      else if (w > 4) {
        for (const s of [-1, 1]) k.box(s * (w / 2 - 0.213), 4.508, 0.068, 0.341, 9.017, 0.172, stock)
        if (w > 12) {
          k.box(0, h + 0.674, -0.209, w, 1.433, 0.329, stock)
          k.box(0, h + 1.386, -0.191, w + 0.026, 0.066, 0.409, coping)
        }
      }
    }
    return true
  },
}
export default model
