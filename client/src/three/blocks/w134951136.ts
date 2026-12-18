import { iron, ivory, sans, slate } from '../regional/millCoopShops'
import { profile } from '../regional/coventGardenJunction'
import { oval, panel as face, quad, strip as stroke } from '../regional/millPanels'
import type { Kit } from '../kit'
import type { Point } from '../regional/millParadeRoof'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

const wall = 'plaster:#fffef5',
  grey = 'plaster:#c3c5c1',
  frame = '#24272a',
  black = '#141a21',
  cladding = 'metal:#4e5663',
  trim = 'metal:#b0b2af',
  pier = 'brick:#796775',
  pane = 'plateGlass:#bacccd',
  blue = '#73e1f7',
  teal = '#007790'

// The 1913 Playhouse side walls were 25 feet high. The 1960s work took
// down the two towers, closed the auditorium with a gable, and added the
// low splayed shop in front of it. The flank walls converge towards the yard.
// https://capturingcambridge.org/wp-content/uploads/2015/09/Sally_Ann-_Report_3rd_edn.pdf#page=14
const eave = 7.62,
  top = 10.71,
  setback = 6.185
function auditorium(k: Kit) {
  const front = -setback,
    back = -27.866
  for (const [z, l, r] of [
    [front, -5.707, 10.819],
    [back, -5.41, 9.897],
  ]) {
    const m = (l + r) * 0.5,
      s = z === front ? 1 : -1,
      render = z === front ? '#b5bfc4' : wall
    face(k, m, 6.685, z, r - l, 1.87, render)
    k.tri([l, eave, z], [r, eave, z], [m, top, z], render)
    const span = Math.hypot(m - l, top - eave),
      height = (eave + top) / 2,
      pitch = Math.atan((top - eave) / (m - l))
    for (const x of [l, r]) {
      const angle = x === l ? pitch : -pitch,
        ridge = (x + m) / 2
      k.box(ridge, height, z, span + 0.203, 0.192, 0.24, grey, 0, 0, angle)
      k.box(ridge, height + 0.099, z, span + 0.248, 0.066, 0.267, trim, 0, 0, angle)
      k.box(x + (x === l ? 0.076 : -0.076), 6.739, z + s * 0.04, 0.197, 1.917, 0.193, grey)
    }
    k.box(m, 8.141, z + s * 0.046, 0.083, 4.73, 0.105, trim)
    for (const y of [6.59, 8.25, 9.94]) k.box(m, y, z + s * 0.062, 0.127, 0.042, 0.137, iron)
  }
  for (const [x, u] of [
    [-5.707, -5.41],
    [10.819, 9.897],
  ]) {
    quad(k, [x, eave, front], [2.556, top, front], [2.2435, top, back], [u, eave, back], slate)
    k.rod(x, eave, front, u, eave, back, 0.103, iron)
  }
  k.rod(2.556, top, front, 2.2435, top, back, 0.107, trim)
}

// The pale return ends at the blue-grey gable. Behind it the stock wall
// meets No. 44's lower ridge, 7.55 m down the shared edge. Its single pot
// is separate from the neighbouring stacks at the other end of No. 44.
// https://www.rightmove.co.uk/properties/773401063556017
// https://capturingcambridge.org/mill-road-area/mill-road/44-mill-road-the-locomotive/
function partyWall(k: Kit, w: number) {
  const cut = w / 2 - setback,
    end = 0.45 - w / 2,
    x = w / 2 - 7.55,
    stock = 'stock:#dbd0ae'
  k.box(w / 2 - 3.095, 5.744, 0.018, 6.334, 0.104, 0.172, iron)
  k.box((cut + end) / 2, 6.666, -0.099, cut - end, eave - 5.712, 0.201, stock)
  k.box(x, 7.514, -0.156, 0.794, 2.504, 0.584, stock)
  k.box(x, 8.612, -0.156, 0.858, 0.076, 0.646, stock)
  k.box(x, 8.811, -0.156, 0.927, 0.153, 0.703, stock)
  k.box(x, 8.903, -0.156, 0.861, 0.048, 0.655, '#686258')
  k.cyl(x, 9.181, -0.156, 0.113, 0.138, 0.533, '#a26348', 6)
}

// A two-by-two setting of round letters. The closed letters share a
// cylindrical profile with a dark inset. Keep the open sides on the C.
// The small two-sided blade only needs a flat print.
// https://www.rightmove.co.uk/properties/773401063556017
function letters(k: Kit, x: number, y: number, z: number, r: number, blade = false) {
  const colour = blade ? ivory : blue
  for (const sx of [-1, 1])
    for (const sy of [-1, 1]) {
      const cx = x + sx * r * 1.024,
        cy = y + sy * r * 1.016
      const gap = sx < 0 && sy > 0 ? 0.627 : 0
      if (!blade && !gap) {
        k.cyl(cx, cy, (z + 0.159) / 2, r, r, z - 0.159, colour, 16, Math.PI / 2)
        k.cyl(cx, cy, z, r * 0.5, r * 0.5, 0.01, '#253443', 16, Math.PI / 2)
      } else {
        const segments = blade ? 10 : 12
        // Share the inner and outer vertices between adjoining sectors
        // and the returns. Only the C on the wall needs depth.
        const rim = (i: number): Point[] => {
          const angle = gap + (i * (2 * Math.PI - 2 * gap)) / segments,
            u = Math.cos(angle) * r,
            v = Math.sin(angle) * r
          const ring: Point[] = [
            [cx + u / 2, cy + v / 2, z],
            [cx + u, cy + v, z],
          ]
          if (!blade) ring.push([cx + u / 2, cy + v / 2, 0.159], [cx + u, cy + v, 0.159])
          return ring
        }
        const first = rim(0)
        let prev = first
        for (let i = 1; i <= segments; i++) {
          const next = rim(i)
          quad(k, prev[0], prev[1], next[1], next[0], colour)
          if (!blade) for (const j of [0, 1]) quad(k, prev[j], next[j], next[j + 2], prev[j + 2], teal)
          prev = next
        }
        if (!blade) for (const end of [first, prev]) quad(k, end[1], end[0], end[2], end[3], teal)
      }
      if (sx > 0 && sy < 0) {
        if (blade) face(k, cx - 0.75 * r, cy - r * 0.935, z + 0.003, r * 0.5, r * 1.87, colour)
        else k.box(cx - 0.75 * r, cy - r * 0.935, (z + 0.165) * 0.5, r * 0.5, r * 1.87, z - 0.155, colour)
      }
    }
}
function blade(k: Kit, x: number) {
  k.box(x, 4.137, 0.191, 0.168, 0.877, 0.125, iron)
  for (const y of [3.856, 4.418]) k.box(x, y, 0.377, 0.054, 0.054, 0.342, frame)
  k.box(x, 4.133, 0.902, 0.119, 0.812, 0.792, teal)
  for (const s of [-1, 1])
    k.at(x + s * 0.063, 4.177, 0.902, (s * Math.PI) / 2, () => letters(k, 0, 0, 0, 0.137, true))
}

// The black box fascia wraps both bends. Reuse the same projecting
// section for the shadow line of each folded metal panel.
// October 2024, https://www.google.com/maps/@?api=1&map_action=pano&pano=dau_1LURbNgfxqRQusG01w&heading=244&pitch=5
function parapet(k: Kit, w: number, corner: boolean) {
  const side = corner ? 0.06 : 0.018
  k.box(0, 4.577, 0.073, w + side, 2.383, 0.175, cladding)
  const ribs = Math.round(w / 0.202)
  for (let i = 0; i < ribs; i++) {
    const x = ((i + 0.5) / ribs - 0.5) * w
    k.box(x, 4.607, 0.162, 0.026, 2.336, 0.031, '#2f323b', 0, -0.54)
  }
  k.box(0, 5.772, 0.086, w + 0.114, 0.132, 0.325, trim)
  k.box(0, 5.701, 0.164, w + 0.098, 0.033, 0.186, frame)
  k.box(0, 3.187, 0.139, w + 0.143, 0.591, 0.36, black)
  k.box(0, 3.488, 0.184, w + 0.202, 0.066, 0.451, iron)
  k.box(0, 2.895, 0.154, w + 0.156, 0.056, 0.367, cladding)
  k.box(0, 3.443, 0.322, w + 0.15, 0.018, 0.043, '#747676')
  for (const s of [-1, 1]) k.box(s * (w / 2 - 0.109), 1.43, 0.103, 0.268, 2.937, 0.241, pier)
}

// Two rows of narrow obscured overlights and a row of white vinyl dots
// above four courses of dark brick. Keep the junction clear of the frame.
function overlights(k: Kit, x: number, w: number) {
  k.box(x, 2.629, 0.16, w, 0.476, 0.078, 'glass:#b8c3c4')
  for (const y of [2.407, 2.846]) k.box(x, y, 0.194, w, 0.057, 0.122, frame)
  face(k, x, 2.626, 0.213, w, 0.022, '#544e48')
  const n = Math.round(w / 0.162)
  for (let i = 1; i < n; i++) face(k, x + w * (i / n - 0.5), 2.626, 0.211, 0.016, 0.408, frame)
}
function dots(k: Kit, x: number, w: number, z: number) {
  const n = Math.round(w / 0.198)
  for (let i = 0; i < n; i++) oval(k, x + ((i + 0.5) / n - 0.5) * w, 1.415, z, 0.055, 0.055, ivory, 4)
}

function display(k: Kit, x: number, w: number) {
  k.box(x, 1.367, 0.215, w, 2.096, 0.012, pane)
  k.box(x, 0.138, 0.107, w, 0.367, 0.25, pier)
  k.box(x, 0.339, 0.143, w, 0.055, 0.291, 'metal:#979690')
  for (const s of [-1, 0, 1]) k.box(x + s * (w / 2 - 0.029), 1.365, 0.199, 0.064, 2.064, 0.124, frame)
  for (const s of [-1, 1]) {
    dots(k, x + (s * w) / 4, w / 2 - 0.066, 0.223)
    face(k, x + (s * w) / 4, 2.275, 0.064, w * 0.361, 0.038, '!#e6e6ce')
  }
  overlights(k, x, w)
}

// The council plan has a bank of checkouts against the Mill Road glass,
// the staffed counter by No. 44 and four aisles running towards the rear.
// https://democracy.cambridge.gov.uk/documents/s55843/Appendix%202%20-%20Plans.pdf
function till(k: Kit, x: number) {
  k.box(x, 0.708, 0.095, 0.619, 0.733, 0.091, '#595952')
  k.box(x, 1.044, 0.106, 0.682, 0.066, 0.173, trim)
  face(k, x, 0.699, 0.147, 0.548, 0.558, '#70716b')
  for (let i = 0; i < 2; i++) face(k, x - 0.118, 0.533 + i * 0.038, 0.154, 0.187, 0.015, frame)
  k.box(x, 1.245, 0.07, 0.067, 0.357, 0.063, iron)
  k.box(x, 1.486, 0.102, 0.46, 0.31, 0.112, '#363b40', 0.117)
  face(k, x - 0.006, 1.473, 0.184, 0.268, 0.116, frame)
  face(k, x + 0.181, 1.377, 0.183, 0.018, 0.019, '!#72cd92')
  k.box(x + 0.218, 1.168, 0.132, 0.118, 0.192, 0.086, '#2c2d2e', 0.285)
  face(k, x, 1.008, 0.198, 0.672, 0.022, teal)
}
function entrance(k: Kit, x: number) {
  // The survey and the licence drawing put the doors further round on
  // the diagonal. Retain CamWalk's entrance centre and the clear approach.
  // https://www.openstreetmap.org/node/11232465414
  k.box(x, 1.226, -0.758, 3.224, 2.481, 1.595, 'retailWindow:#675e50')
  for (const s of [-1, 1]) {
    const c = x + s * 0.782
    k.box(x + s * 1.305, 0.73, 0.09, 0.102, 1.434, 0.083, trim)
    face(k, x + s * 1.305, 1.369, 0.139, 0.101, 0.056, '!#a8c974')
    k.box(c, 1.219, 0.145, 1.507, 2.389, 0.018, pane)
    for (const dir of [-1, 1]) k.box(c + dir * 0.754, 1.211, 0.165, 0.048, 2.446, 0.084, frame)
    k.box(c, 0.134, 0.163, 1.46, 0.165, 0.071, iron)
    face(k, c, 0.147, 0.202, 1.437, 0.096, '#83898a')
    dots(k, c + s * 0.219, 0.955, 0.162)
    const mark = x + s * 0.344
    oval(k, mark, 1.416, 0.168, 0.229, 0.229, teal, 16)
    for (const d of [-1, 1])
      stroke(k, mark + s * 0.034, 1.416, mark - s * 0.023, 1.416 + d * 0.055, 0.174, 0.022, ivory)
  }
  k.box(x, 0.034, 0.124, 3.162, 0.061, 0.239, trim)
  k.box(x, 2.345, 0.103, 3.201, 0.152, 0.223, frame)
  overlights(k, x, 3.189)
  k.box(x, 2.338, 0.223, 0.311, 0.122, 0.113, black)
  face(k, x, 2.331, 0.284, 0.185, 0.048, '#313638')
  face(k, x - 0.065, 2.331, 0.288, 0.019, 0.012, '!#89c488')
  const notice = x + 0.711
  face(k, notice, 1.792, 0.162, 0.409, 0.393, ivory)
  k.sign(notice, 1.915, 0.167, 0.411, 0.154, 'Co-op Food', teal, ivory, 0, sans)
  for (let i = 0; i < 5; i++)
    face(k, notice - 0.02, 1.798 - i * 0.033, 0.169, i === 4 ? 0.167 : 0.29, 0.01, '#474a47')
}

function mill(k: Kit, w: number) {
  auditorium(k)
  parapet(k, w, false)
  letters(k, 0.097, 4.65, 0.316, 0.364)
  blade(k, w / 2 - 0.249)
  k.sign(0.351, 3.171, 0.337, 8.235, 0.48, 'Welcome to 44a Mill Road’s Co-op', 'transparent', ivory, 0, {
    ...sans,
    height: 0.889,
    weight: 500,
    pixelsPerMetre: 175,
  })
  const door = w / 2 - 1.875,
    left = 0.227 - w / 2,
    right = door - 1.794,
    mid = (left + right) / 2
  const span = (right - left) / 2 - 0.195
  // A single room spans both bays behind the checkout bank. The sample
  // looks towards the stock shelves while the door looks down an aisle.
  k.box(mid, 1.363, -0.858, right - left, 2.103, 1.798, 'retailWindow:#4b4b4c')
  for (const s of [-1, 1]) {
    const x = mid + s * (span / 2 + 0.19)
    display(k, x, span)
    for (let i = 0; i < 3; i++) till(k, x + (i - 1) * 0.875 + (s < 0 ? 0.363 : 0.056))
  }
  k.box(mid, 1.433, 0.121, 0.385, 2.936, 0.311, pier)
  k.box(right + 0.089, 1.432, 0.116, 0.194, 2.936, 0.291, pier)
  k.box(left + 0.431, 0.697, 0.109, 0.817, 0.702, 0.136, '#676864')
  k.box(left + 0.431, 1.065, 0.119, 0.849, 0.062, 0.176, trim)
  k.box(left + 0.37, 1.228, 0.113, 0.051, 0.299, 0.064, iron)
  k.box(left + 0.364, 1.437, 0.107, 0.462, 0.31, 0.103, black, 0, -0.243)
  entrance(k, door)
}

// Low ends of chillers, folded sandwich cartons and fruit trays. Leave
// the upper lights and the ends of the return clear of shelving.
function chiller(k: Kit, x: number, w: number) {
  k.box(x, 0.882, 0.087, w - 0.018, 1.074, 0.085, '#444640')
  for (let j = 0; j < 3; j++) {
    const y = 0.595 + j * 0.379,
      n = Math.floor(w / (j ? 0.197 : 0.292))
    if (!j) face(k, x, y + 0.054, 0.146, w - 0.041, 0.135, '#5e5441')
    for (let i = 0; i < n; i++) {
      const u = x + w * ((i + 0.5) / n - 0.5),
        b = (w / n) * 0.856
      const shade = ['#b5633a', '#7c9146', '#a4af91', '#d9ba8d', '#ba9951'][(i + 2 * j + (x < 0 ? 2 : 0)) % 5]
      if (j === 0) {
        for (const s of [-1, 1]) oval(k, u + s * 0.053, y + 0.155, 0.141, 0.117, 0.112, shade, 5)
      } else {
        const high = y + 0.25 + (i % 2) * 0.028
        profile(k, u, y, 0.158, b / 2, high, 0.147, b * 0.358, shade)
        face(k, u, y + 0.16, 0.162, b * 0.757, 0.097, '#e9dbc0')
        if (j === 2)
          k.tri(
            [u - b * 0.29, y + 0.124, 0.169],
            [u + b * 0.26, y + 0.124, 0.169],
            [u + b * 0.26, y + 0.196, 0.169],
            '#705739'
          )
      }
      if (i % 3 === 0) face(k, u, y - 0.022, 0.206, 0.074, 0.037, ivory)
    }
    k.box(x, y - 0.029, 0.141, w, 0.057, 0.114, iron)
    face(k, x, y - 0.054, 0.202, w, 0.014, '#bfa885')
  }
}

function cash(k: Kit, x: number) {
  // Mapped as indoor. Keep the machine behind the angled plate glass.
  // https://www.openstreetmap.org/node/12385256895
  k.box(x, 1.093, 0.082, 1.16, 1.492, 0.067, trim)
  k.box(x, 1.319, 0.138, 0.946, 0.911, 0.066, frame)
  k.box(x, 1.452, 0.157, 0.579, 0.382, 0.057, black)
  face(k, x - 0.09, 1.462, 0.19, 0.519, 0.349, '!#76b5c3')
  face(k, x - 0.09, 1.546, 0.196, 0.517, 0.088, teal)
  for (let i = 0; i < 3; i++) face(k, x - 0.098, 1.449 - i * 0.036, 0.196, 0.284 - i * 0.058, 0.008, ivory)
  face(k, x + 0.348, 1.483, 0.187, 0.156, 0.086, '#454946')
  face(k, x + 0.348, 1.483, 0.194, 0.123, 0.013, '!#6ee195')
  // The projecting screen encloses three keys in the first column.
  for (let i = 0; i < 3; i++)
    for (let j = i ? 0 : 3; j < 4; j++)
      face(k, x + 0.257 + i * 0.046, 1.367 - j * 0.034, 0.181, 0.028, 0.023, '#adaea8')
  k.box(x, 1.147, 0.166, 0.78, 0.062, 0.072, trim)
  face(k, x - 0.062, 1.005, 0.179, 0.482, 0.042, black)
  k.box(x, 1.842, 0.114, 1.18, 0.074, 0.17, teal)
  face(k, x, 1.804, 0.192, 0.96, 0.015, '!#dfedf1')
}

// Coins and overlapping scratched lines on the painted courses at child
// height. Reconstruct the relief without transcribing individual initials.
// Simon Middleton, August 2015, and Lucy Walker, January 2019
// https://capturingcambridge.org/mill-road-area/mill-road/44amillroad/
// https://www.openstreetmap.org/node/11232465415
function coinMarks(k: Kit, x: number) {
  const shade = '#847d70'
  for (const [u, y, r] of [
    [-0.39, 1.03, 0.021],
    [-0.248, 1.219, 0.029],
    [-0.117, 1.154, 0.019],
    [0, 1.172, 0.036],
    [0.044, 0.992, 0.017],
    [0.141, 1.177, 0.018],
    [0.23, 1.021, 0.023],
    [0.284, 0.872, 0.019],
    [0.334, 0.96, 0.016],
    [0.441, 1.012, 0.034],
    [0.531, 1.1, 0.015],
  ]) {
    oval(k, x + u, y, 0.011, r * 1.36, r * 1.37, ivory, 5)
    oval(k, x + u + r * 0.09, y + r * 0.187, 0.016, r, r, '#534c42', 5)
  }
  for (let j = 0; j < 4; j++) {
    const y = 0.941 + j * 0.077
    for (let i = 0; i < 11; i++) {
      if ((i + j) % 3 === 1) continue
      const a = x - 0.503 + i * 0.101 - j * 0.009
      const b = a + ((i % 3) - 1) * 0.032
      k.tri([a, y, 0.019], [b - 0.004, y + 0.059, 0.019], [b + 0.004, y + 0.059, 0.019], shade)
      if ((i + j) % 3 === 2) k.tri([b, y + 0.059, 0.019], [a + 0.028, y, 0.019], [a + 0.036, y, 0.019], shade)
    }
  }
}

// October 2024, https://www.google.com/maps/@?api=1&map_action=pano&pano=AI0aryZ3dT6NJ27QdEdw1g&heading=144&pitch=11
function coventGarden(k: Kit, w: number) {
  const edge = -w / 2
  k.box(0, 5.306, -0.054, w, eave - 2.992, 0.194, grey)
  k.box(0, 0.127, 0.038, w, 0.317, 0.103, pier)
  k.box(0, 0.292, 0.037, w, 0.042, 0.127, '#968b80')
  k.box(0, 3.049, 0.039, w, 0.162, 0.133, wall)
  for (const y of [5.437, 5.813]) k.box(0, y, 0.047, w, 0.137, 0.069, wall)
  for (let i = 0; i < 6; i++) {
    const x = edge + ((i + 0.5) * w) / 6
    k.box(x, 5.315, 0.038, 0.386, 4.493, 0.076, grey)
  }
  // Painted stock is visible low down where the 1960s render stops.
  for (let i = 1; i < 7; i++) {
    const y = 0.782 + i * 0.077
    face(k, edge + 2.076, y, 0.005, 1.923 - (i % 3) * 0.126, 0.003, '#a9a59b')
    for (let j = 0; j < 3; j++)
      face(k, edge + 1.761 + (i % 2) * 0.111 + j * 0.223, y + 0.0385, 0.006, 0.004, 0.073, '#a9a59b')
  }
  coinMarks(k, edge + 2.142)
  for (const x of [edge + 0.357, edge + 7.763, w / 2 - 0.455]) {
    k.cyl(x, 3.778, 0.152, 0.06, 0.06, 7.61, iron, 8)
    for (const y of [0.616, 3.178, 5.48, 7.261]) k.box(x, y, 0.118, 0.151, 0.067, 0.224, iron)
  }
  const d = w / 2 - 2.714,
    v = w / 2 - 5.907
  k.box(d, 1.178, 0.065, 2.321, 2.426, 0.139, iron)
  for (const s of [-1, 1]) {
    const u = d + s * 0.542
    k.box(u, 1.145, 0.149, 1.043, 2.28, 0.062, 'metal:#777977')
    face(k, u, 1.169, 0.188, 0.957, 2.113, '#6c716f')
    for (const h of [0.221, 1.214, 2.069]) k.box(d + s * 1.081, h, 0.193, 0.067, 0.124, 0.05, iron)
    k.box(d + s * 0.098, 1.103, 0.188, 0.108, 0.267, 0.049, trim)
    k.box(d + s * 0.139, 1.145, 0.221, 0.149, 0.033, 0.058, iron)
  }
  k.box(d, 2.476, 0.106, 2.494, 0.106, 0.274, trim, 0.066)
  k.box(v, 2.535, 0.053, 1.552, 0.876, 0.117, frame)
  for (let i = 0; i < 8; i++) {
    const y = 2.208 + i * 0.093
    profile(k, v, y, 0.183, 0.729, y + 0.058, 0.107, 0.729, trim)
  }
}
const model: BuildingDetail = {
  id: 'w134951136',
  name: 'Co-op Food',
  aliases: ['44A Mill Road', 'Co-op Mill Road', 'Playhouse Cinema, Mill Road'],
  view: [1195.63, 334.83, 1190.45, 344.65, 3.85],
  wall,
  eaves: 5.787,
  roofRise: 0,
  roof: slate,
  facade(k, { a, w }) {
    if (near(a, 1195.6, 347.3)) mill(k, w)
    else if (near(a, 1185.3, 342) || near(a, 1181.9, 343.6)) {
      parapet(k, w, true)
      const splay = near(a, 1185.3, 342),
        depth = splay ? 0.224 : 0.129
      k.box(0, 1.363, 0.041 - depth / 2, w - 0.423, 2.103, depth, 'retailWindow:#565149')
      display(k, 0, w - 0.423)
      if (splay) {
        letters(k, 0.442, 4.628, 0.306, 0.318)
        chiller(k, 0.262, 2.54)
      } else {
        chiller(k, -0.954, 1.559)
        cash(k, w / 2 - 1.131)
      }
    } else if (near(a, 1178, 345.2)) coventGarden(k, w)
    else if (near(a, 1182.3, 372.3)) partyWall(k, w)
    return true
  },
}
export default model
