import type { Kit } from '../kit'
import type { BuildingDetail } from './types'

// St Andrew’s House, 56–64 St Andrew’s Street. 18 windows above nine
// shop bays, then the splayed corner on Emmanuel Street. The slab and
// the window rhythm belong to the whole building, independent of tenants.
// https://m.search-prop.com/part-second-floor-st-andrews-house-59-st-andrews-street-cambridge
// https://www.geograph.org.uk/photo/7414775
// https://www.geograph.org.uk/photo/4243229
// https://www.postoffice.co.uk/branch-finder/0081132/Cambridge
// https://uklocations.wendys.com/cambridge/56-saint-andrews-st
// Street photographs guide doors and glazing. Interior displays, canopy
// depth and vertical dimensions are estimates based on the bay width.
const white = '#f3f1e9'
const frame = 'metal:#e1e0d5'
const dark = '#29272b'
const rail = 'metal:#474548'
const steel = 'metal:#b1b2ad'
const cream = 'portland:#d5c8af'
const brick = 'stock:#d89673'
const footing = 'stone:#665a51'
const red = '#d41721'
const light = '!#fff5db'
const sans = { font: 'Arial', weight: 600, height: 0.875 }
const tau = Math.PI * 2

function opening(
  k: Kit,
  x: number,
  bottom: number,
  width: number,
  height: number,
  arch: boolean,
  index: number
) {
  const middle = bottom + height / 2
  const high = bottom + height
  const grey = index % 3 === 1 ? 'glass:#6c7072' : index % 3 === 2 ? 'glass:#5a6364' : 'glass:#424d54'
  k.box(x, middle, 0.097, width + 0.187, height + 0.09, 0.116, 'stock:#77594d')
  k.box(x, middle, 0.144, width + 0.057, height, 0.057, frame)
  k.box(x, middle, 0.18, width - 0.084, height - 0.073, 0.041, grey)
  for (const s of [-1, 1]) {
    k.box(x + (s * width) / 6, middle, 0.217, 0.025, height, 0.039, frame)
    k.box(x + s * (width / 2 + 0.046), middle, 0.173, 0.053, height, 0.189, arch ? cream : brick)
  }
  k.box(x, middle - 0.037, 0.232, width, 0.052, 0.064, frame)
  k.box(x, bottom - 0.033, 0.213, width + 0.204, 0.064, 0.261, arch ? cream : 'metal:#7a7370')
  if (!arch) return
  // A shallow segmental head with a narrow stone surround.
  const archAt = (u: number) => high + 0.137 - 0.137 * u * u
  for (let i = 0; i < 8; i++) {
    const a = (i - 4) / 4,
      b = a + 0.25
    const x1 = x + (a * width) / 2,
      x2 = x + (b * width) / 2,
      y1 = archAt(a),
      y2 = archAt(b)
    k.tri([x1, high - 0.021, 0.21], [x2, high - 0.021, 0.21], [x2, y2, 0.21], grey)
    k.tri([x1, high - 0.021, 0.21], [x2, y2, 0.21], [x1, y1, 0.21], grey)
    k.box(
      (x1 + x2) / 2,
      (y1 + y2) / 2 + 0.027,
      0.208,
      Math.hypot(x2 - x1, y2 - y1) + 0.005,
      0.074,
      0.142,
      cream,
      0,
      0,
      Math.atan2(y2 - y1, x2 - x1)
    )
  }
  for (const s of [-1, 1]) k.box(x + (s * width) / 6, high + 0.05, 0.227, 0.025, 0.132, 0.033, frame)
  // Slender diamond-pattern guards in front of the tall first-floor glazing.
  for (const y of [bottom + 0.042, bottom + 0.863]) k.box(x, y, 0.338, width + 0.147, 0.029, 0.046, frame)
  for (let j = 0; j <= 6; j++) {
    const u = x + (width + 0.11) * (j / 6 - 0.5)
    k.rod(u, bottom, 0.342, u, bottom + 0.86, 0.342, 0.013, frame, 5)
    if (j < 6)
      k.rod(
        u,
        bottom + (j % 2 ? 0.046 : 0.85),
        0.344,
        u + (width + 0.11) / 6,
        bottom + (j % 2 ? 0.85 : 0.046),
        0.344,
        0.014,
        frame,
        5
      )
  }
}

function house(k: Kit, w: number, h: number, corner: boolean) {
  const n = corner ? 1 : 18
  const pitch = w / n
  const lip = corner ? 0.53 : 0.36
  k.box(0, (h + 4.571) / 2, 0.026, w, h - 4.571, 0.097, brick)
  k.box(0, h - 0.33, 0.091, w, 0.61, 0.211, cream)
  // Canopy over the pavement. Narrow nosing over a continuous soffit,
  // separately framed from the shopfronts below.
  k.box(0, 4.409, 0.746, w + lip, 0.173, 1.584, 'stone:#bbafa0')
  k.box(0, 4.523, 0.767, w + lip, 0.085, 1.668, rail)
  k.box(0, 4.447, 1.546, w + lip, 0.096, 0.078, 'metal:#64594f')
  for (let j = 0; j < (corner ? 3 : 9); j++) {
    const x = w * ((j + 0.5) / (corner ? 3 : 9) - 0.5)
    k.cyl(x, 4.309, 1.196, 0.153, 0.153, 0.032, rail, 10)
    k.cyl(x, 4.286, 1.196, 0.125, 0.125, 0.019, light, 10)
  }
  k.box(0, h + 0.012, 0.516, w + lip, 0.102, 1.177, cream)
  k.box(0, h + 0.083, 1.069, w + lip, 0.104, 0.159, 'metal:#737069')
  const teeth = corner ? 10 : 54
  for (let i = 0; i < teeth; i++)
    k.box(w * ((i + 0.5) / teeth - 0.5), h - 0.116, 0.522, 0.228, 0.223, 0.982, cream)
  k.box(0, h + 1.179, -0.128, w, 2.682, 0.131, 'slate:#8d8d78', -0.413)
  for (let i = 0; i < n; i++) {
    const x = pitch * (i - (n - 1) / 2)
    opening(k, x, 4.734, corner ? 2.97 : 1.274, 3.338, true, i)
    opening(k, x, 9.089, corner ? 2.75 : 1.057, 2.221, false, i + 2)
    const dormer = corner ? 2.844 : 1.379
    k.box(x, h + 0.857, 0.129, dormer + 0.15, 1.616, 0.64, 'slate:#77766c')
    k.box(x, h + 0.873, 0.464, dormer, 1.454, 0.069, frame)
    k.box(x, h + 0.868, 0.507, dormer - 0.184, 1.289, 0.035, 'glass:#626c72')
    for (let j = -1; j <= 1; j++) k.box(x + j * dormer * 0.222, h + 0.868, 0.538, 0.029, 1.304, 0.047, frame)
    k.box(x, h + 1.188, 0.544, dormer, 0.035, 0.059, frame)
    if (i % 2 === 0) k.cyl(x, h + 2.742, -0.608, 0.019, 0.019, 0.744, rail, 6)
  }
  k.box(0, h + 3.092, -0.608, w, 0.035, 0.035, rail)
  if (!corner) {
    // Wall-mounted street lights between windows 4/5 and 14/15.
    for (const x of [-5 * pitch, 5 * pitch]) {
      k.box(x, 9.825, 0.115, 0.163, 0.622, 0.124, rail)
      k.rod(x, 9.915, 0.153, x, 10.021, 1.527, 0.047, rail, 8)
      k.rod(x, 9.579, 0.153, x, 9.981, 1.109, 0.021, rail, 8)
      k.ball(x, 10.032, 1.705, 0.221, 0.073, 0.393, rail)
      k.ball(x, 9.992, 1.737, 0.173, 0.038, 0.329, light)
    }
    k.ball(-2 * pitch, 6.843, 0.159, 0.129, 0.129, 0.063, red)
  }
}

function plinth(k: Kit, x: number, w: number) {
  k.box(x, 2.16, 0.113, w, 4.32, 0.289, cream)
  k.box(x, 0.291, 0.137, w, 0.548, 0.305, footing)
}

function bay(k: Kit, w: number, colour: string, room: string, depth = 0.073) {
  k.box(0, 1.559, depth, w - 0.388, 3.091, 0.086, room)
  k.box(0, 3.551, 0.155, w - 0.401, 0.981, 0.183, colour)
  k.box(0, 3.016, 0.208, w - 0.366, 0.107, 0.201, dark)
  k.box(0, 4.103, 0.126, w, 0.156, 0.203, cream)
  for (const s of [-1, 1]) k.box(s * (w / 2 - 0.244), 1.552, 0.187, 0.088, 3.037, 0.217, steel)
  k.box(0, 0.095, 0.153, w - 0.431, 0.159, 0.286, footing)
}

function doors(k: Kit, x: number, w: number, colour: string) {
  for (const s of [-1, 1]) {
    k.box(x + (s * w) / 2, 1.49, 0.218, 0.069, 2.974, 0.169, colour)
    k.box(x + s * w * 0.249, 0.171, 0.163, w * 0.495, 0.094, 0.096, colour)
    for (const y of [1.01, 1.094]) k.box(x + s * w * 0.251, y, 0.207, w * 0.487, 0.037, 0.014, white)
    k.rod(x + s * 0.138, 0.876, 0.257, x + s * 0.138, 1.524, 0.257, 0.019, steel)
    for (const y of [0.893, 1.502]) k.rod(x + s * 0.138, y, 0.146, x + s * 0.138, y, 0.257, 0.018, steel)
  }
  k.box(x, 1.186, 0.167, 0.043, 2.284, 0.101, colour)
  k.box(x, 2.298, 0.191, w, 0.111, 0.194, colour)
  k.box(x, 0.053, 0.223, w, 0.093, 0.409, steel)
}

function atm(k: Kit, x: number, trim: string) {
  k.box(x, 1.326, 0.179, 1.134, 2.608, 0.127, steel)
  k.box(x, 1.324, 0.239, 0.982, 1.077, 0.126, dark)
  k.box(x - 0.086, 1.451, 0.308, 0.533, 0.344, 0.024, '!#9db9c6')
  k.box(x + 0.313, 1.457, 0.315, 0.133, 0.061, 0.023, '!#81af79')
  k.box(x - 0.028, 1.004, 0.299, 0.453, 0.079, 0.086, steel)
  k.box(x - 0.083, 1.174, 0.342, 0.239, 0.107, 0.112, 'metal:#787875', -0.332)
  k.box(x, 2.357, 0.261, 0.63, 0.109, 0.021, trim)
  k.box(x, 2.176, 0.261, 0.484, 0.059, 0.021, white)
}
function hsbc(k: Kit, w: number, entrance: boolean) {
  bay(k, w, white, 'cafeWindow:#635b53', entrance ? 0.085 : 0.055)
  // Full-width reflective doors beside the recessed pair of cash machines.
  k.box(0, 1.536, 0.139, w - 0.51, 2.893, 0.008, 'plateGlass:#838b84')
  if (entrance) {
    doors(k, 0, 2.222, steel)
    k.box(0, 2.305, 0.185, w - 0.51, 0.228, 0.074, 'metal:#a09176')
    k.box(0, 2.355, 0.224, 0.489, 0.069, 0.051, rail)
    k.box(0, 2.355, 0.252, 0.063, 0.029, 0.011, dark)
    for (const s of [-1, 1]) {
      const x = s * (w / 2 - 0.561)
      k.box(x, 1.048, 0.158, 0.571, 1.794, 0.052, red)
      k.box(x, 1.453, 0.188, 0.427, 0.533, 0.014, white)
      for (const y of [1.571, 1.472, 1.428, 1.384]) k.box(x, y, 0.198, 0.321, 0.016, 0.013, rail)
      k.box(s * 0.531, 1.236, 0.154, 0.231, 0.151, 0.012, white)
    }
  } else {
    for (const x of [-1.793, -0.642]) atm(k, x, red)
    k.box(0, 2.753, 0.213, w - 0.412, 0.369, 0.116, red)
    k.sign(1.049, 2.753, 0.277, 1.541, 0.241, 'HSBC Premier', '#24243c', white, 0, sans)
    k.box(0.022, 1.348, 0.185, 0.106, 2.582, 0.179, steel)
    k.box(w / 2 - 0.368, 1.348, 0.191, 0.225, 2.582, 0.185, steel)
    for (const y of [0.942, 1.034]) k.box(1.219, y, 0.154, 2.255, 0.026, 0.019, white)
  }
  k.sign(-0.537, 3.568, 0.257, 1.881, 0.603, 'HSBC', 'transparent', dark, 0, { height: 0.952, weight: 500 })
  const c = 1.034,
    r = 0.368
  for (const s of [-1, 1]) {
    k.tri([c - r, 3.568 + s * r, 0.269], [c + r, 3.568 + s * r, 0.269], [c, 3.568, 0.269], red)
    k.tri([c + s * r, 3.568 - r, 0.269], [c + s * r, 3.568 + r, 0.269], [c + 2 * s * r, 3.568, 0.269], red)
  }
}
function projecting(k: Kit, x: number, colour: string, text: string) {
  k.box(x, 3.772, 0.719, 0.081, 0.099, 1.01, rail)
  k.box(x, 3.424, 1.048, 0.12, 0.63, 0.926, colour)
  for (const s of [-1, 1])
    k.sign(x + s * 0.065, 3.424, 1.048, 0.898, 0.357, text, 'transparent', white, (s * Math.PI) / 2, {
      ...sans,
      height: 0.678,
    })
}
function milano(k: Kit, w: number) {
  bay(k, w, '#202326', 'cafeWindow:#a79882')
  doors(k, -1.244, 1.734, dark)
  k.sign(0, 3.521, 0.254, 3.519, 0.814, 'milano', 'transparent', white, 0, { height: 0.967, weight: 600 })
  k.box(0, 2.844, 0.734, w - 0.406, 0.07, 1.302, '#202326', 0.226)
  k.box(0, 2.631, 1.359, w - 0.406, 0.179, 0.073, dark)
  k.sign(0, 2.629, 1.401, 2.347, 0.137, 'ITALIAN CAFÉ & PIZZERIA', 'transparent', white, 0, sans)
  // Chairs and the marble-topped table on the window side of the glass.
  k.cyl(1.171, 0.854, 0.219, 0.372, 0.372, 0.063, cream, 16)
  k.cyl(1.171, 0.471, 0.219, 0.047, 0.047, 0.766, rail)
  for (const s of [-1, 1]) {
    const x = 1.171 + s * 0.577
    k.box(x, 0.576, 0.247, 0.349, 0.106, 0.374, '#975c35')
    for (const side of [-1, 1]) k.box(x + side * 0.155, 0.322, 0.223, 0.035, 0.477, 0.051, rail)
    k.box(x + s * 0.142, 0.785, 0.259, 0.056, 0.489, 0.327, '#754027')
  }
  projecting(k, -w / 2 + 0.065, dark, 'milano')
}
function santander(k: Kit, w: number, entrance: boolean) {
  bay(k, w, '#d20b15', 'cafeWindow:#655e5a', 0.089)
  k.sign(0.296, 3.534, 0.254, 3.508, 0.583, 'Santander', 'transparent', white, 0, {
    height: 0.931,
    weight: 400,
  })
  k.ball(-1.576, 3.444, 0.261, 0.296, 0.108, 0.038, white)
  for (let j = -1; j <= 1; j++)
    k.box(-1.581 + j * 0.091, 3.597, 0.285, 0.074, j === 0 ? 0.394 : 0.26, 0.025, white, 0, 0, 0.43)
  if (entrance) {
    doors(k, 0.104, 2.25, steel)
    k.box(-1.586, 1.652, 0.175, 0.582, 1.249, 0.062, white)
    k.box(-1.586, 1.68, 0.22, 0.496, 1.054, 0.046, '#28466a')
  } else {
    atm(k, -1.548, red)
    k.box(0.437, 0.294, 0.207, 2.831, 0.465, 0.207, white)
    k.box(0.437, 0.476, 0.24, 2.878, 0.073, 0.245, steel)
    k.box(0.213, 1.454, 0.213, 0.049, 2.964, 0.125, steel)
    projecting(k, -w / 2 + 0.051, red, 'Santander')
  }
}

function office(k: Kit, w: number) {
  const black = 'stone:#302e33'
  k.box(0, 2.121, 0.116, w - 0.344, 4.233, 0.241, black)
  k.box(0, 1.84, 0.252, 2.883, 3.684, 0.058, 'glass:#2a2e35')
  k.at(0, 0, 0.167, 0, () => doors(k, 0, 2.291, rail))
  k.ball(0, 2.899, 0.297, 0.519, 0.519, 0.065, dark)
  k.sign(0, 2.902, 0.368, 0.85, 0.356, '59', 'transparent', white, 0, sans)
  for (const s of [-1, 1])
    k.sign(s * 1.82, 2.2, 0.246, 2.641, 0.198, 'ST ANDREW’S HOUSE', 'transparent', white, 0, {
      ...sans,
      vertical: true,
      tracking: 0.095,
    })
}
function postOffice(k: Kit, w: number, entrance: boolean) {
  // The rear counter panorama is keyed to the panel centre. Keep the
  // entrance looking down the aisle, away from the unrelated shop sign.
  bay(k, w, white, 'phoneWindow:#615f5a', entrance ? 0.033 : 0.054)
  k.box(0, 3.209, 0.265, w - 0.823, 0.104, 0.063, red)
  if (entrance) {
    doors(k, -0.951, 1.727, frame)
    k.ball(0, 3.691, 0.258, 0.452, 0.291, 0.022, red)
    k.sign(0, 3.688, 0.287, 0.766, 0.216, 'POST OFFICE', 'transparent', white, 0, sans)
    projecting(k, -w / 2 + 0.067, red, 'POST OFFICE')
  } else
    k.sign(0, 3.649, 0.258, 2.288, 0.392, 'post office', 'transparent', '#716e64', 0, { ...sans, weight: 400 })
  // Counter, parcel stacks and service panels behind the white arched
  // lights. The clips and front pane sit forward of the displays.
  const span = (w - 0.466) / 4
  const x0 = entrance ? span : 0
  const run = (entrance ? 2 : 4) * span - 0.032
  k.box(x0, 0.91, 0.128, run, 0.315, 0.047, '#b9afa2')
  k.box(x0, 1.052, 0.161, run, 0.057, 0.104, red)
  k.box(x0, 2.568, 0.122, run, 0.176, 0.044, red)
  k.box(x0, 1.816, 0.213, run, 2.199, 0.008, 'plateGlass:#778387')
  for (let j = entrance ? 2 : 0; j < 4; j++) {
    const x = (j - 1.5) * span
    const service = entrance ? 'Post & Parcels' : j === 0 ? 'Travel Money' : 'Banking'
    if (j === 0 || j === 2) {
      for (const side of [-1, 1])
        k.rod(x + side * 0.235, 2.112, 0.164, x + side * 0.235, 2.531, 0.164, 0.005, steel, 4)
      k.box(x, 1.731, 0.166, 0.596, 0.814, 0.022, white)
      k.box(x, 1.953, 0.181, 0.546, 0.316, 0.011, red)
      k.sign(x, 1.965, 0.192, 0.537, 0.125, service, 'transparent', white, 0, { ...sans, pixelsPerMetre: 450 })
      k.box(x, 1.651, 0.186, 0.539, 0.24, 0.016, '#2f5965')
      for (const y of [1.417, 1.459]) k.box(x - 0.061, y, 0.186, 0.383, 0.011, 0.012, rail)
    } else {
      for (let i = 0; i < 3; i++) {
        const u = x + (i === 2 ? -0.155 : 0.082 * i)
        const y = 1.191 + 0.215 * i
        k.box(u, y, 0.148, i === 2 ? 0.403 : 0.622, 0.207, 0.087, i === 1 ? '#9e754f' : '#c49868')
        k.box(u + 0.078, y, 0.198, 0.073, 0.208, 0.006, '#906436')
        k.box(u - 0.103, y, 0.198, 0.142, 0.084, 0.007, white)
      }
    }
    k.box(x - span / 2, 1.429, 0.238, 0.061, 2.904, 0.133, frame)
    k.box(x, 0.43, 0.214, span, 0.68, 0.135, white)
    for (let i = 0; i < 8; i++) {
      const a = (i * tau) / 16,
        b = ((i + 1) * tau) / 16
      k.rod(
        x + (Math.cos(a) * span) / 2,
        2.34 + Math.sin(a) * 0.579,
        0.243,
        x + (Math.cos(b) * span) / 2,
        2.34 + Math.sin(b) * 0.579,
        0.243,
        0.045,
        frame,
        6
      )
    }
  }
}

function cornerShop(k: Kit, w: number, corner: boolean) {
  plinth(k, 0, w)
  const span = corner ? 4.729 : w - 0.707
  k.box(0, 1.946, 0.271, span, 3.586, 0.056, 'restaurantWindow:#69493b')
  k.box(0, 1.943, 0.468, span, 3.562, 0.008, 'plateGlass:#767b7b')
  for (let i = -2; i <= 2; i++) k.box((i * span) / 4, 1.93, 0.396, 0.077, 3.664, 0.225, frame)
  k.box(0, 3.187, 0.417, span, 0.082, 0.149, white)
  k.box(0, 0.286, 0.426, span, 0.48, 0.163, dark)
  if (corner) {
    k.at(0, 0, 0.292, 0, () => doors(k, 0, span * 0.5, frame))
    k.sign(0, 3.992, 0.322, 2.923, 0.52, 'Wendy’s', 'transparent', red, 0, { height: 1, weight: 800 })
  } else {
    k.box(0, 1.096, 0.383, span, 0.098, 0.147, '#985534')
    for (let j = 0; j < 4; j++) {
      const x = ((j - 1.5) * span) / 4
      k.box(x, 0.721, 0.351, 0.457, 0.354, 0.073, '#982625')
      k.cyl(x, 2.434, 0.345, 0.089, 0.042, 0.281, '!#ffdaad', 8)
      k.rod(x, 2.568, 0.348, x, 3.192, 0.348, 0.009, dark, 5)
    }
    k.sign(0, 3.988, 0.318, 3.504, 0.29, 'QUALITY IS OUR RECIPE', 'transparent', dark, 0, {
      ...sans,
      tracking: 0.051,
    })
    projecting(k, w / 2 - 0.137, dark, 'Wendy’s')
  }
}

export default {
  id: 'w1039073567',
  name: 'HSBC UK',
  aliases: ['63–64 St Andrew’s Street', '63 St Andrew’s Street', '64 St Andrew’s Street', 'HSBC Cambridge'],
  view: [348.04, -58.9, 355.21, -62.88, 3.5],
  // Eaves are at the soffit beneath the leaded dormers, below the
  // survey reading which includes the slopes of the mansard.
  eaves: 11.934,
  facade(k, { x, z, w, h, yaw }) {
    if (x > 376 && x < 384 && z > -26 && z < -22 && Math.cos(yaw) > 0.96) {
      house(k, w, h, true)
      cornerShop(k, w, true)
      return true
    }
    if (w < 48 || Math.sin(yaw) > -0.85) return false
    house(k, w, h, false)
    const pitch = w / 9
    for (let i = 0; i < 9; i++) {
      k.at((i - 4) * pitch, 0, 0, 0, () => {
        if (i < 2) hsbc(k, pitch, i === 1)
        else if (i === 2) milano(k, pitch)
        else if (i < 5) santander(k, pitch, i === 4)
        else if (i === 5) office(k, pitch)
        else if (i < 8) postOffice(k, pitch, i === 6)
        else cornerShop(k, pitch, false)
      })
    }
    for (let i = 0; i <= 9; i++) plinth(k, (i - 4.5) * pitch, 0.427)
    return true
  },
} satisfies BuildingDetail
