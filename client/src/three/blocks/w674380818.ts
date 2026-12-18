import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import {
  cream,
  crest,
  dome,
  frame,
  gault,
  type Inset,
  lattice,
  octagon,
  tilework,
  timberTree,
} from '../regional/centralMosque'
import type { BuildingDetail } from './types'
import { pale, near } from './regionalDetails'

// Mill Road, north side. The prayer hall turns ~17 degrees from the portico.
// MBA media pack pp.10, 13, 18–20, 41–44. Compare the 2019 photos with
// April 2026 for the later inscription on the entrance fascia.
// https://cambridgecentralmosque.org/wp-content/uploads/2021/10/Cambridge-Mosque-Press-Pack-v1.pdf
// https://atlive-wp.s3.eu-west-2.amazonaws.com/wp-content/uploads/Marks-Barfield-Cambridge-Mosque-drawings-AT.pdf
// https://www.blumer-lehmann.com/dam/jcr%3Abafa75c4-6040-40e4-bace-4a89e65fbeaf/2019-07-aj-the%20architects-journal-definding-the-english-mosque.pdf#page=7
// https://www.blumer-lehmann.com/en/references/referencetimber-mosque-made-of-timber-cambridge-mosque.html
// https://www.google.com/maps/@?api=1&map_action=pano&pano=3-INwE-MO5tGf-CgGyGduw&heading=14.47&pitch=5
// https://faculty.ksu.edu.sa/sites/default/files/ICMA3-Kuwait-Research%20Book.pdf#page=213
// https://democracy.cambridge.gov.uk/documents/s13217/11-1348-FUL%20309-313%20Mill%20Road.pdf

const streetYaw = Math.atan2(-8, 31.4)
const hallYaw = Math.atan2(-14, 22.8)
const copper = 'metal:#764e39'
const glass = 'glass:#66747b'

// A shallow view through the outer glass. A pair of book displays
// flank the inner doors and the warm lintel runs under the clerestory.
function foyer(k: Kit) {
  const dark = '#45382a'
  k.box(0, 3, -3.165, 16.2, 6.068, 0.15, dark)
  k.box(0, 2.83, -3.035, 15.56, 5.712, 0.148, 'glass:#6c8790')
  k.box(0, 2.643, -2.924, 15.56, 0.147, 0.104, '#b68a5d')
  k.box(0, 1.274, -2.88, 3.462, 2.593, 0.067, '#443127')
  k.box(0, 0.053, -1.538, 3.404, 0.047, 2.865, '#735343')
  k.box(0, 4.312, -2.92, 3.184, 3.176, 0.111, '#7d5e38')
  k.box(0, 4.01, -2.824, 2.797, 2.588, 0.112, '#392d25')
  for (let i = -3; i <= 3; i++) k.box(i * 0.367, 4.02, -2.756, 0.065, 2.61, 0.03, '#805a34')
  k.box(0, 2.733, -2.602, 3.053, 0.054, 0.098, '!#ffcb86')
  for (const s of [-1, 1]) {
    const x = s * 0.79
    k.box(x, 1.263, -2.824, 1.478, 2.493, 0.075, 'glass:#847862')
    k.box(x, 1.049, -2.74, 1.426, 0.049, 0.139, '#cca367')
    k.box(x, 2.381, -2.735, 1.493, 0.069, 0.088, '#caa56d')
    k.box(s * 0.127, 1.111, -2.688, 0.048, 0.684, 0.041, 'metal:#d8bc77')
    // Suspended fittings above the door line.
    for (const p of [2.785, 5.46]) {
      k.box(s * p, 4.817, -1.352, 0.012, 2.161, 0.016, frame)
      k.box(s * p, 3.73, -1.352, 0.346, 0.084, 0.284, '#ac8153')
      k.box(s * p, 3.619, -1.352, 0.27, 0.167, 0.207, '!#ffdfa5')
    }
    const u = s * 2.326
    k.box(u, 0.799, -2.168, 1.091, 1.503, 0.331, '#69492d')
    for (let row = 0; row < 4; row++) {
      const y = 0.226 + row * 0.347
      k.box(u, y, -1.931, 1.123, 0.042, 0.302, '#be9658')
      for (let j = 0; j < 4; j++) {
        const b = u + (j - 1.5) * 0.254,
          c = y + 0.023,
          h = 0.24 + 0.016 * ((row + j) % 3)
        const tint = ['#d7b377', '#717e78', '#923a39', '#9d7643', '#d2c3af'][(row * 3 + j) % 5]
        k.tri([b - 0.107, c, -1.866], [b + 0.107, c, -1.866], [b + 0.107, c + h, -1.952], tint)
        k.tri([b - 0.107, c, -1.866], [b + 0.107, c + h, -1.952], [b - 0.107, c + h, -1.952], tint)
      }
    }
  }
}

function entrance(k: Kit) {
  const w = 16.2
  foyer(k)
  for (const s of [-1, 1]) {
    k.box(s * (w / 2 - 0.078), 3, -1.62, 0.17, 6.16, 3.3, '#936d4b')
    k.box(s * 4.05, 3, -2.617, 0.523, 6.08, 0.415, '#ad7d4d')
    k.box(s * 3.635, 4.882, -2.61, 0.126, 2.35, 0.326, '#c79763', 0, 0, s * 0.39)
    k.box(s * 4.465, 4.882, -2.61, 0.126, 2.35, 0.326, '#c79763', 0, 0, -s * 0.39)
    for (const y of [0.134, 0.45, 0.772]) k.box(s * 5.78, y, -1.934, 3.07, 0.087, 0.443, '#af8059')
    for (let j = 0; j <= 5; j++) k.box(s * (4.267 + j * 0.605), 0.41, -1.93, 0.052, 0.774, 0.389, '#94603c')
  }
  for (let j = -4; j <= 4; j++) {
    if (j) k.box(j * 1.64, 2.842, -2.924, 0.089, 5.694, 0.105, '#896d50')
    if (j % 2) k.box(j * 1.64, 5.865, -1.52, 0.51, 0.028, 0.24, '!#ffe5bb')
  }
  k.box(0, 6.003, -1.61, w, 0.26, 3.395, '#a98a61')
  k.box(0, 3, 0.028, w, 6.056, 0.031, 'plateGlass:#8cabb3')
  for (let j = -6; j <= 6; j++) {
    const x = j * 1.35
    k.box(x, 3.01, 0.057, 0.046, 6.125, 0.163, frame)
    if (Math.abs(j) < 2 || Math.abs(j) === 4) {
      k.box(x, 1.175, 0.119, 0.12, 2.368, 0.094, frame)
      for (const s of [-1, 1]) {
        const u = x + s * 0.128
        k.box(u, 1.146, 0.256, 0.034, 0.648, 0.038, 'metal:#dac28d')
        for (const y of [0.847, 1.441]) k.box(u, y, 0.199, 0.031, 0.04, 0.147, frame)
      }
    }
  }
  for (const [y, h] of [
    [0.083, 0.173],
    [2.39, 0.128],
    [5.829, 0.116],
  ])
    k.box(0, y, 0.082, w, h, 0.152, frame)
  for (let j = -5; j <= 4; j++) k.box(j * 1.35 + 0.676, 0.872, 0.117, 0.54, 0.018, 0.012, '#c6b28f')
}

function grilleInset(x: number): Inset {
  return [x - 0.66, x + 0.66, 1.002, 2.407]
}

function atrium(k: Kit) {
  k.box(0, 6.42, -16.188, 32.403, 0.65, 16.204, '#d5d1c8')
  k.box(0, 6.801, -12.212, 32.294, 0.141, 24.203, '#807565')
  k.box(0, 3.024, -24.11, 32.337, 6.194, 0.31, gault)
  // The outer classrooms and café return to meet the three rows of four
  // rooflights. The first four portals are open to the garden.
  for (const x of [-12.15, -4.05, 4.05, 12.15]) {
    k.at(x, 0, -4.05, 0, () => timberTree(k))
    for (const z of [-4.05, -12.15, -20.25]) {
      k.box(x, 7.067, z, 3.724, 0.566, 3.732, '#998b76')
      k.box(x, 7.353, z, 3.496, 0.091, 3.539, 'metal:#7e8889', -0.021)
    }
  }
  for (let j = -1; j <= 1; j++) k.box(j * 8.1, 7.035, -12.86, 2.395, 0.397, 20.968, 'metal:#445156')
  k.at(0, 0, -8.1, 0, () => entrance(k))
  for (const s of [-1, 1]) {
    k.at(s * 12.15, 0, -8.143, 0, () => {
      k.box(0, 3, -0.17, 8.099, 6.21, 0.34, gault)
      tilework(k, 8.1, 6.053, 0.018, 0, { insets: [grilleInset(-2.04), grilleInset(2.04)] })
      for (const x of [-2.04, 2.04]) lattice(k, x)
    })
    // The solid upper walls have a glazed ribbon underneath. Their slight
    // splay follows the surveyed corners on the passage sides.
    const tail = s === 1 ? 0.558 : -0.135
    const extent = s === 1 ? 16.044 : 24.26
    k.at(s * 16.19 + tail / 2, 0, -extent / 2, (s * Math.PI) / 2 + Math.atan2(-tail, extent), () => {
      k.box(0, 4.565, -0.192, extent, 4.085, 0.39, gault)
      tilework(k, extent, 6.592, 0.018, 2.532)
      // The last bays have the original wall just behind them. Hold
      // the outer pane and the sill clear of that face, including
      // the splayed corner, and set a deeper lining in the first bays.
      const n = Math.round(extent / 1.317)
      const bay = (extent - 0.139) / n
      k.box(0, 1.229, 0.063, extent - 0.121, 2.447, 0.021, 'plateGlass:#899fa3')
      k.box(0, 0.101, -0.031, extent, 0.216, 0.294, frame)
      for (let j = 0; j <= n; j++) {
        const x = s * bay * (j - n * 0.5)
        k.box(x, 1.223, -0.04, 0.103, 2.609, 0.3, frame)
        if (j === n) continue
        const u = x + s * bay * 0.5,
          depth = j < 8 ? 0.153 : 0
        k.box(
          u,
          1.274,
          0.018 - depth,
          bay + 0.005,
          2.48,
          0.029,
          j % 3 === 1 ? 'glass:#697c7e' : 'glass:#5e6c74'
        )
        if (j % 4 === 2 && j < 8) {
          k.box(u, 2.12, -0.104, bay - 0.033, 0.768, 0.037, '#aa9473')
          k.box(u, 1.736, -0.073, bay - 0.031, 0.029, 0.052, frame)
        }
      }
      k.box(0, 2.526, -0.14, extent + 0.046, 0.163, 0.408, cream)
      // From the street the glazed ribbon is on the outside. Its
      // return within the portico is a full-height patterned wall.
      k.at(-s * (extent / 2 - 4.05), 0, -0.391, Math.PI, () => {
        k.box(0, 3.028, -0.117, 8.092, 6.166, 0.234, gault)
        tilework(k, 8.08, 6.081, 0.018, 0, { insets: [grilleInset(-s * 0.213)] })
        lattice(k, -s * 0.213)
      })
      crest(k, extent, 6.677)
    })
    if (s === 1) {
      k.box(16.193, 5.129, -20.19, 0.331, 3.277, 8.328, gault)
      k.box(16.41, 6.386, -11.86, 0.586, 0.612, 8.593, cream)
      k.box(16.362, 4.989, -16.262, 0.869, 3.154, 0.329, gault)
    }
    // Corten-toned folded fascia and raised central crown.
    k.box(10.367 * s, 6.615, -0.09, 11.674, 0.684, 0.245, copper)
    k.box(10.367 * s, 6.134, -0.09, 11.674, 0.274, 0.241, cream)
    k.box(4.827 * s, 7.011, -0.044, 0.577, 0.739, 0.206, copper)
    for (let j = 0; j < 10; j++) {
      const x = (5.271 + j * 1.137) * s
      k.tri([x - 0.012, 6.267, 0.042], [x + 0.012, 6.267, 0.042], [x + 0.012, 6.94, 0.042], frame)
      k.tri([x - 0.012, 6.267, 0.042], [x - 0.012, 6.94, 0.042], [x + 0.012, 6.94, 0.042], frame)
    }
  }
  k.box(0, 6.696, -0.048, 9.097, 1.326, 0.394, '#633e2b')
  k.box(0, 7.41, -0.005, 10.233, 0.64, 0.326, copper)
  k.box(0, 7.108, 0.151, 9.067, 0.084, 0.119, frame)
  for (const side of [-1, 1]) k.box(side * 4.37, 6.05, 0.142, 0.483, 0.049, 0.131, copper)
  k.sign(
    0,
    6.576,
    0.16,
    8.79,
    0.917,
    'إنني أنا الله لا إله إلا أنا فاعبدني وأقم الصلاة لذكري',
    'transparent',
    '#efca76',
    0,
    { font: '"Noto Kufi Arabic",Tahoma,Arial,sans-serif', height: 0.809, weight: 600, raised: true }
  )
}

// Two duplexes wrap the prayer hall. The gallery continues the west
// roof as far as the plant court. AJ pp.57–58 give the roof geometry.
// The north-west corner has three unusually deep window recesses
// (Cambridge planning report 11/1348/FUL, §8.22). Other apertures are
// estimates from the lower openings and positions of the returns.
const wingTop = 6.588

function upperWall(k: Kit, w: number, lights: [number, number][], depth: number) {
  const centre = w / 2
  const sill = 4.291,
    head = 6.034
  const band = (base: number, top: number, start = -centre, end = centre) => {
    tilework(k, w, top, 0.018, base, { flush: true, start, end })
  }
  if (!lights.length) band(3.493, wingTop)
  else {
    band(3.493, sill)
    band(head, wingTop)
    let last = -centre
    for (const [offset, width] of lights) {
      const x = offset - centre,
        left = x - width / 2,
        right = x + width / 2,
        y = (head + sill) / 2,
        h = head - sill
      band(sill, head, last, left)
      // Carry the returns back to the window frame.
      for (const dir of [-1, 1]) {
        k.box(x + dir * (width / 2 + 0.028), y, -depth / 2 + 0.014, 0.068, h + 0.012, depth + 0.073, cream)
        k.box(
          x,
          y + dir * (h / 2 - 0.01),
          -depth / 2,
          width + 0.159,
          0.075,
          depth + 0.156,
          dir < 0 ? cream : frame
        )
      }
      k.box(x, y, -depth - 0.036, width + 0.082, h + 0.016, 0.103, frame)
      k.box(
        x,
        y,
        -depth + 0.037,
        width - 0.117,
        h - 0.139,
        0.038,
        width < 1 ? 'glass:#89928a' : 'glass:#566775'
      )
      k.box(x, y + 0.503, -depth + 0.071, width - 0.079, 0.061, 0.063, frame)
      if (width > 1.26) k.box(x + width * 0.191, y - 0.145, -depth + 0.074, 0.058, h - 0.446, 0.058, frame)
      last = right
    }
    band(sill, head, last)
  }
  k.box(0, wingTop - 0.044, -0.108, w + 0.046, 0.146, 0.42, cream)
  k.box(0, wingTop + 0.024, -0.132, w + 0.057, 0.052, 0.513, 'metal:#908273')
}

// Work in measured map coordinates, including both of the non-square
// corners of the eastern dwelling. Keep the ground-floor outline intact.
function residentialRoofs(k: Kit, p: Vec2[]) {
  function elevation(a: Vec2, b: Vec2, lights: [number, number][] = [], depth = 0.31) {
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => upperWall(k, length(a, b), lights, depth))
  }
  function roof(a: Vec2, b: Vec2, c: Vec2, d: Vec2) {
    const pos = ([x, z]: Vec2): [number, number, number] => [x, wingTop - 0.07, z]
    k.tri(pos(a), pos(b), pos(c), '#877f72')
    k.tri(pos(a), pos(c), pos(d), '#877f72')
  }
  const hall = (x: number, z: number): Vec2 => [
    2371.5 + (x - 10.478) * Math.cos(hallYaw) + (z - 49.86) * Math.sin(hallYaw),
    776.6 - (x - 10.478) * Math.sin(hallYaw) + (z - 49.86) * Math.cos(hallYaw),
  ]
  const corner = hall(-16.207, -16.119)
  roof(p[9], p[10], corner, hall(-13.286, -16.119))
  roof(p[10], p[11], p[12], corner)
  elevation(
    p[9],
    p[10],
    [
      [1.714, 1.443],
      [4.056, 0.897],
      [6.429, 1.419],
    ],
    0.7
  )
  elevation(p[10], p[11], [
    [3.312, 1.126],
    [7.416, 1.326],
    [12.611, 1.136],
    [17.257, 1.159],
    [21.864, 1.167],
  ])
  elevation(p[11], p[12])
  const close = (a: Vec2, b: Vec2) => {
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      k.box(0, 4.993, -0.086, length(a, b) + 0.177, 3.164, 0.155, gault)
    })
  }
  close(hall(-13.286, -16.119), p[9])
  close(corner, p[12])
  close(hall(-13.286, -16.119), corner)
  const t = 16.807 / length(p[2], p[3])
  const end: Vec2 = [p[3][0] + (p[2][0] - p[3][0]) * t, p[3][1] + (p[2][1] - p[3][1]) * t]
  const inner = hall(16.184, 15.559)
  roof(end, p[3], p[4], inner)
  elevation(end, p[3], [
    [2.314, 1.284],
    [6.593, 1.439],
    [10.863, 0.985],
    [14.803, 1.282],
  ])
  elevation(p[3], p[4])
  elevation(inner, end)
  close(p[4], inner)
}

function prayerHall(k: Kit) {
  // 31.7 m clear between the inner faces. Allow for the lining, timber
  // frame and external cladding within the mapped outer walls.
  k.box(0, 5.769, 0, 32.555, 4.614, 32.342, gault)
  k.box(0, 8.075, 0, 32.59, 0.174, 32.354, '#938472')
  for (let turn = 0; turn < 4; turn++) {
    const side = turn % 2 !== 0,
      w = side ? 32.349 : 32.566,
      d = side ? 16.28 : 16.172
    k.at(0, 0, 0, (turn * Math.PI) / 2, () =>
      k.at(0, 0, d, 0, () => {
        k.box(0, 6.011, -0.101, w, 4.473, 0.211, gault)
        const base = turn === 2 ? 6.552 : 3.501
        const covered: [number, number, number] | undefined =
          turn === 1
            ? [-w / 2, 1.574, wingTop - 0.052]
            : turn === 3
              ? [-w / 2, 7.179, wingTop - 0.052]
              : undefined
        tilework(k, w, 8.304, 0.018, base, { covered })
        if (turn === 1 || turn === 3) {
          // The glazing sits halfway between the downpipes (MBA p44).
          for (let j = -1; j <= 1; j++) octagon(k, j * 8.1, 6.675, 0.523)
          for (const s of [-1, 1]) {
            const foot = covered && 4.05 * s < covered[1] ? wingTop - 0.117 : 3.664
            k.box(s * 4.05, (foot + 8.221) * 0.5, 0.075, 0.104, 8.221 - foot, 0.147, frame)
            k.box(s * 4.05, 8.046, 0.109, 0.242, 0.336, 0.225, copper)
          }
        }
        crest(k, w, 8.259)
      })
    )
  }
  for (const x of [-12.15, -4.05, 4.05, 12.15]) {
    for (const z of [-12.15, -4.05, 4.05, 12.15]) {
      // Circular vents flank the offset dome. The other twelve
      // skylights have square upstands with a glazed outer cap.
      if (x > 0 && Math.abs(z) < 8) {
        k.cyl(x, 8.482, z, 1.417, 1.417, 0.789, '#cdb994', 8)
        k.cyl(x, 8.896, z, 1.454, 1.454, 0.115, '#53473b', 8)
        continue
      }
      const w = 3.627
      k.box(x, 8.604, z, w, 0.944, w, '#cdb994')
      // A recessed louvre faces the passage on each exposed upstand.
      if (Math.abs(x) > 10) {
        const s = Math.sign(x)
        k.box(x + s * (0.5 * w + 0.021), 8.583, z, 0.073, 0.516, 0.68, frame)
      }
      k.box(x, 9.085, z, w + 0.189, 0.168, w + 0.189, frame)
    }
  }
  k.at(8.1, 0, 0, 0, () => dome(k))
  // The second, shorter portico faces the gardens behind the mosque.
  k.at(0, 0, -24.441, Math.PI, () => {
    k.box(0, 6.342, -4.145, 26.764, 0.49, 8.243, cream)
    k.box(0, 6.624, -4.169, 26.533, 0.119, 8.072, '#778371')
    for (const s of [-1, 1]) {
      k.at(s * 4.05, 0, -4.05, 0, () => timberTree(k, true))
      k.box(10.721 * s, 4.79, -4.143, 5.326, 2.66, 8.234, gault)
      k.box(s * 8.196, 3.026, -4.066, 0.2, 6.187, 8.157, gault)
      // Continue the fine buff courses along the side of the arcade.
      k.at(8.096 * s, 0, -4.067, (-s * Math.PI) / 2, () => tilework(k, 8.124, 6.122, 0.019, 0, { plain: true }))
      k.at(10.721 * s, 0, 0, 0, () => {
        tilework(k, 5.304, 6.075, 0.043)
        octagon(k, 0, 4.518, 0.498)
      })
    }
    k.box(0, -0.086, -4.128, 16.199, 0.216, 8.177, 'portland:#c5b9a8')
    rearScreen(k)
  })
}

// The centre doors in the garden arcade sit between two timber-lined
// side bays. Only a short section of the room is seen through the glass.
function rearScreen(k: Kit) {
  k.box(0, 4.27, -7.99, 16.197, 3.568, 0.192, glass)
  k.box(0, 1.27, -10.274, 16.19, 2.72, 0.193, '#664f3c')
  k.box(0, 2.554, -9.05, 16.181, 0.167, 2.397, '#96724d')
  k.box(0, 0.013, -9.243, 16.192, 0.064, 2.41, '#987357')
  k.box(0, 1.208, -7.898, 16.16, 2.449, 0.032, 'plateGlass:#b1bbc3')
  for (const s of [-1, 1]) {
    k.box(s * 8.014, 1.209, -9.062, 0.173, 2.601, 2.437, '#755236')
    k.box(s * 4.095, 1.387, -10.117, 7.91, 2.017, 0.098, 'glass:#4b5d5e')
    k.box(s * 0.698, 1.244, -10.006, 1.318, 2.478, 0.096, '#594733')
    k.box(s * 0.698, 1.282, -9.94, 1.126, 2.176, 0.075, 'glass:#917558')
    k.box(s * 0.158, 1.115, -7.683, 0.039, 0.753, 0.056, 'metal:#d4b67d')
    for (const y of [0.75, 1.47]) k.box(s * 0.158, y, -7.789, 0.041, 0.039, 0.217, frame)
    for (const x of [2.71, 5.412]) {
      k.box(s * x, 1.231, -9.372, 0.248, 2.531, 0.357, '#af8356')
      k.box(s * x, 2.472, -8.635, 0.612, 0.038, 0.137, '!#ffdfb3')
    }
  }
  for (let j = -6; j <= 6; j++) k.box(j * 1.35, 3.012, -7.841, 0.102, 6.173, 0.128, frame)
  for (const y of [0.089, 2.448, 5.888]) k.box(0, y, -7.81, 16.157, 0.134, 0.15, frame)
  k.box(0, 1.04, -7.803, 2.686, 0.049, 0.131, frame)
}

function serviceBay(k: Kit, x: number, door: boolean, insets: Inset[]) {
  const h = door ? 2.447 : 1.663,
    y = door ? 1.18 : 1.724
  insets.push([x - 0.756, x + 0.756, y - h / 2 - 0.094, y + h / 2 + 0.094])
  k.box(x, y, 0.048, 1.531, h + 0.207, 0.104, cream)
  k.box(x, y, 0.128, 1.326, h, 0.07, frame)
  k.box(x, y, 0.17, 1.18, h - 0.129, 0.027, glass)
  k.box(x, y, 0.201, 0.059, h, 0.097, frame)
  k.box(x, y + h * 0.232, 0.209, 1.275, 0.069, 0.091, frame)
  if (door) {
    for (const s of [-1, 1]) {
      const u = x + s * 0.108
      k.box(u, 1.091, 0.301, 0.028, 0.57, 0.036, 'metal:#cab585')
      for (const v of [0.837, 1.338]) k.box(u, v, 0.232, 0.029, 0.022, 0.119, frame)
    }
  } else {
    k.box(x, y - h * 0.5, 0.162, 1.529, 0.084, 0.298, cream)
  }
}

// Move only the backing walls behind the two open porticoes. The cover,
// end walls and external columns use the original measured footprint.
function insetRear(x: number, d: number): Vec2 {
  return [
    2401.5 + x * Math.cos(hallYaw) + d * Math.sin(hallYaw),
    707.8 - x * Math.sin(hallYaw) + d * Math.cos(hallYaw),
  ]
}

const model: BuildingDetail = {
  id: 'w674380818',
  name: 'Cambridge Central Mosque',
  view: [2369, 801, 2377, 770, 4.08],
  eaves: 3.5,
  roofRise: 0,
  wall: gault,
  roof: '#8d7e70',
  shell(b) {
    const points = b.points.slice()
    const recess = (i: number, j: number, t: number): Vec2 => [
      points[i][0] * (1 - t) + points[j][0] * t,
      points[i][1] * (1 - t) + points[j][1] * t,
    ]
    points[0] = recess(0, 1, 11.64 / 16.034)
    points[16] = recess(16, 15, 11.64 / 37.643)
    points.splice(8, 0, insetRear(8.1, 0), insetRear(8.1, 10.481), insetRear(-8.1, 10.481), insetRear(-8.1, 0))
    return { ...b, points }
  },
  extra(k, b) {
    residentialRoofs(k, b.points)
    k.at(2371.5, 0, 776.6, streetYaw, () => {
      atrium(k)
      k.box(0, -0.086, -5.683, 32.136, 0.216, 11.362, 'portland:#c5b9a8')
      // Centre of the mapped circular garden path and four quarter beds.
      k.cyl(-0.2, 0.16, 6.76, 1.24, 1.16, 0.35, pale, 32)
      k.cyl(-0.2, 0.339, 6.76, 1.067, 1.067, 0.033, 'glass:#6c898c', 32)
      for (const s of [-1, 1])
        for (const z of [3.8, 10.11]) {
          for (const u of [4.17, 11.67]) {
            const x = s * u - 0.17
            k.box(x, 0.088, z, 5.24, 0.19, 2.74, pale)
            k.box(x, 0.191, z, 5.01, 0.122, 2.55, 'grass:#576633')
            for (let j = -4; j <= 4; j++)
              k.ball(
                x + j * 0.531,
                0.354,
                z + 0.4 * Math.sin(3 * j + x),
                0.505,
                0.24 + 0.09 * Math.cos(x + j),
                0.641,
                j % 2 ? '#678042' : '#495c31'
              )
          }
        }
    })
    k.at(2371.5, 0, 776.6, hallYaw, () => {
      k.at(-10.478, 0, -49.86, 0, () => prayerHall(k))
    })
  },
  facade(k, { a, w }) {
    // Low ancillary ranges between the two grids. Plain, punched openings
    // on the domestic returns and diamond vents on the service wall.
    const rear = near(a, 2408.8, 721.9) || near(a, 2390.1, 700.8)
    if (
      rear ||
      near(a, 2411.1, 723.4) ||
      near(a, 2370.9, 726.2) ||
      near(a, 2366, 734.1) ||
      near(a, 2366.7, 734.4)
    ) {
      // The outer ends are visible from the side passages. No reliable
      // photograph of the pattern at the returns was available.
      tilework(k, w, rear ? 6.155 : 3.535, 0.018, 0, { plain: true })
      k.box(0, rear ? 6.117 : 3.53, -0.148, w + 0.035, 0.124, 0.469, cream)
      return true
    }
    const east = near(a, 2399.2, 767)
    const west = near(a, 2380.3, 701.1)
    const qibla = near(a, 2403.4, 735.8)
    const passage = near(a, 2365.4, 736.2)
    if (
      east ||
      west ||
      qibla ||
      passage ||
      near(a, 2407, 738) ||
      near(a, 2391.7, 765.2) ||
      near(a, 2366.4, 723.5) ||
      near(a, 2387.1, 705.6)
    ) {
      const insets: Inset[] = []
      k.box(0, 3.532, -0.063, w + 0.067, 0.146, 0.36, cream)
      if (east) {
        for (let j = -2; j <= 2; j++) octagon(k, j * 1.789, 0.873, 0.579, 4)
        serviceBay(k, w / 2 - 2.811, true, insets)
        serviceBay(k, 2.848 - w / 2, false, insets)
      } else if (west) {
        for (let j = -2; j <= 2; j++) serviceBay(k, j * 4.277, j === 0, insets)
      } else if (passage) {
        for (let j = -1; j <= 1; j++) serviceBay(k, j * 3.885 - 4.941, j === 0, insets)
      } else if (qibla) {
        // MBA elevation, p.18. The two pairs of low diamond screens
        // flank a plain closed service panel on the exposed hall wall.
        const centre = w / 2 - 5.625
        insets.push([centre - 0.68, centre + 0.68, 0, 2.202])
        for (const shift of [-3.375, -2.025, 2.025, 3.375]) octagon(k, centre + shift, 0.815, 0.5, 4)
        k.box(centre, 1.094, 0.046, 1.379, 2.244, 0.085, cream)
        k.box(centre, 1.042, 0.099, 1.24, 2.146, 0.071, frame)
        k.box(centre, 1.029, 0.131, 1.128, 2.042, 0.047, 'metal:#87715a')
        k.box(centre + 0.432, 1.105, 0.189, 0.036, 0.36, 0.093, 'metal:#cdc4a3')
      } else if (!near(a, 2407, 738)) serviceBay(k, 0, false, insets)
      // Stop at the atrium return. Omit runs behind the window frames.
      tilework(k, w, 3.528, 0.018, 0, { end: passage ? 0.769 : w / 2, insets })
    }
    return true
  },
}

export default model
