import type { Kit } from '../kit'
import { panel, quad, reveal, shelf, wall } from '../regional/eddingtonElevations'
import { forecourt, near } from './regionalDetails'
import type { BuildingDetail } from './types'

// WilkinsonEyre and Mole, Lot 1. The 6 May 2018 view and September 2025
// design statement (p23, photo 5) show the cashpoint on the north pier,
// the projecting fascia, avenue glazing and the secondary Argos sign.
// Samar Layek's June 2018 market panorama shows the lit timber soffit.
// https://www.cambridge2000.com/cambridge2000/html/2018/P50614271m.html
// https://www.google.com/maps/@52.2182856,0.0874072,3a,90y,177.19h,99.78t/data=!3m7!1e1!3m5!1sCIHM0ogKEICAgID4682zUQ!2e10
// https://eddington-cambridge.co.uk/wp-content/uploads/NWC.07_Design-and-Access-Statement_September-2025_P00_part_2.pdf#page=1
// https://www.riba.org/explore/awards/uk-awards/regional-awards/2019/east/eddington-lot-1-north-west-cambridge/
// https://www.brick.org.uk/brick-bulletin/eddington-lot-1
// https://stores.sainsburys.co.uk/2709/cambridge-eddington-avenue
// https://www.argos.co.uk/stores/6502-cambridge-eddington-sainsburys-collection-point
const brick = 'stock:#b7b4b1'
const bronze = 'metal:#514a44'
const frame = 'metal:#2f3331'
const fascia = {
  font: 'Arial,sans-serif',
  weight: 600,
  height: 1.02,
  raised: true,
  border: false,
  pixelsPerMetre: 104,
}

// Give the bright and shaded panes the same front datum as the metal
// reveals. These thin leaves share the tile's instanced exterior glass.
function pane(k: Kit, x: number, y: number, z: number, w: number, h: number, tint: string) {
  k.box(x, y, z - 0.004, w, h, 0.008, tint)
}

// The fascia and thin blade sign sit above a single machine inside the
// opening. The recess stays behind the existing 1.92 m pier face.
function cashpoint(k: Kit, x: number) {
  const width = 2.06,
    height = 3.143
  k.box(x, (5.91 + height) / 2, 0.953, 3.07, 5.91 - height, 1.934, brick)
  for (const s of [-1, 1]) {
    k.box(x + s * 1.2825, (height - 0.046) / 2, 0.953, 0.505, height + 0.046, 1.934, brick)
    panel(k, x + s * 1.284, 0.18, 1.938, 0.504, 0.436, '#ac9f8e')
  }
  panel(k, x, height / 2, 1.58, width, height, '#371d39')
  panel(k, x, 2.566, 1.612, width, 1.151, '#df6116')
  reveal(k, x, height / 2, width - 0.023, height - 0.024, 1.58, 1.933, frame)
  for (const s of [-1, 1]) {
    panel(k, x + s * 0.943, 1, 1.619, 0.092, 2.02, '#b44917')
    panel(k, x + s * 0.657, 1.219, 1.653, 0.278, 0.371, s === -1 ? '#d5cbba' : '#7a4059')
  }
  panel(k, x, 1.161, 1.64, 0.964, 1.446, '#161d25')
  panel(k, x, 1.321, 1.682, 0.714, 0.741, '#aba9a3')
  panel(k, x, 1.385, 1.697, 0.513, 0.443, frame)
  panel(k, x, 1.394, 1.709, 0.409, 0.332, '!#7a95ae')
  panel(k, x, 1.422, 1.723, 0.34, 0.053, '!#c1d4df')
  for (let i = 0; i < 3; i++) panel(k, x, 1.316 - 0.027 * i, 1.722, 0.238, 0.011, '!#b9c4cd')
  panel(k, x, 0.85, 1.692, 0.417, 0.062, '#797c72')
  panel(k, x, 0.853, 1.711, 0.384, 0.031, frame)
  panel(k, x + 0.306, 1.022, 1.702, 0.148, 0.043, '!#74bc9c')
  k.box(x, 1.028, 1.785, 0.514, 0.078, 0.229, bronze)
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++)
      shelf(
        k,
        x + (i - 1.5) * 0.089,
        1.074,
        0.069,
        1.695 + 0.061 * j,
        1.74 + 0.061 * j,
        i === 3 ? '#827948' : '#aeaaa3'
      )
  k.box(x, 1.81, 1.734, 1.062, 0.118, 0.291, frame)
  panel(k, x, 1.788, 1.887, 0.987, 0.026, '!#eee2cc')
  k.sign(x, 2.653, 1.644, 1.91, 0.441, 'Sainsbury’s', 'transparent', '#fff9e7', 0, {
    ...fascia,
    pixelsPerMetre: 172,
  })
  panel(k, x, 2.268, 1.653, 1.036, 0.031, '#efbf95')
  k.box(x, 4.078, 2.289, 0.097, 0.514, 0.821, frame)
  for (const s of [-1, 1]) {
    wall(k, x + s * 0.057, 1.984, x + s * 0.057, 2.664, 3.876, 4.278, '#7c3752')
    wall(k, x + s * 0.066, 2.077, x + s * 0.066, 2.565, 3.909, 4.247, '#df6223')
  }
}

// Layers behind the plate glass. Keep sightlines through the automatic
// doors clear of the shelf ends. Lighting positions and contents inferred.
function salesFloor(k: Kit, span: number, pitch: number) {
  pane(k, 0, 2.81, 0.033, span + 0.024, 5.68, 'glass:#364746')
  for (let i = 0; i < 10; i++) {
    const x = (i - 4.5) * pitch * 2
    pane(k, x, 4.406, 0.047, 2 * pitch - 0.097, 2.313, i % 2 ? 'glass:#334448' : 'glass:#304044')
    panel(k, x, 3.891, 0.059, 2 * pitch - 0.146, 0.068, '!#bba989')
    panel(k, x, 3.11, 0.062, 2 * pitch - 0.199, 0.076, '!#e4dcc7')
    panel(k, x, 2.549, 0.076, 2 * pitch - 0.335, 0.046, '!#c2b7a2')
    const u = x + 1.106
    if (i === 2 || i === 3) {
      // Beyond the automatic doors the nearest lights and inner lining
      // frame a continuous break in the retail racking.
      const side = i === 2 ? -1 : 1
      panel(k, x + side * 1.154, 1.183, 0.098, 0.68, 2.387, '#655747')
      panel(k, x + side * 0.79, 1.237, 0.124, 0.076, 2.501, 'metal:#afa99c')
      panel(k, x, 2.268, 0.101, 1.614, 0.026, '!#b7b39d')
      continue
    }
    panel(k, u, 2.84, 0.113, 0.117, 5.566, '#555143')
    wall(k, u + 0.058, 0.052, u + 0.058, 0.113, 0.061, 5.623, frame)
    const top = i % 3 === 1 ? 1.898 : 1.565
    panel(k, x, (top + 0.141) / 2, 0.121, 2 * pitch - 0.156, top - 0.141, '#534e47')
    for (let j = 0; j < 3; j++) {
      const y = 0.661 + (j * (top - 0.825)) / 2
      for (let m = 0; m < 5; m++) {
        const u = x + (m - 2) * 0.566
        const count = 2 + ((m + i + j) % 3),
          step = 0.539 / count
        const tint = ['#946a45', '#b29c68', '#744440', '#667367', '#937753', '#824731', '#bca57d'][
          (i + j * 3 + m) % 7
        ]
        const height = 0.193 + 0.043 * ((2 * i + j + m) % 4)
        for (let a = 0; a < count; a++) {
          const position = u + (a - (count - 1) / 2) * step
          panel(k, position, y - 0.134 + height / 2, 0.155, step - 0.015, height, tint)
          if ((a + i + j + m) % 3) panel(k, position, y - 0.027, 0.168, step - 0.048, 0.044, '#c9b592')
        }
        panel(k, u, y - 0.162, 0.194, 0.107, 0.045, '#d7cdb1')
      }
      panel(k, x, y - 0.162, 0.172, 2 * pitch - 0.278, 0.058, '#c3af98')
      shelf(k, x, y - 0.131, 2 * pitch - 0.278, 0.128, 0.185, '#574938')
    }
    if (i % 2) {
      panel(k, x, 0.514, 0.319, 2 * pitch - 0.084, 0.858, '#5b5849')
      shelf(k, x, 0.948, 2 * pitch - 0.097, 0.216, 0.395, '#827457')
      panel(k, x, 0.903, 0.387, 2 * pitch - 0.087, 0.062, '#b4a088')
    }
  }
}

function glassScreen(k: Kit, span: number, pitch: number, door: number) {
  salesFloor(k, span, pitch)
  for (let i = 0; i < 20; i++) {
    const x = (i - 9.5) * pitch
    const sliding = i >= 4 && i <= 7
    const z = sliding ? (i === 4 || i === 7 ? 0.177 : 0.234) : 0.512
    // Two waist-height lines of small safety markings. Leave the high
    // uninterrupted window reflections above them.
    for (let j = -3; j <= 3; j++)
      for (const y of [1.028, 1.439]) panel(k, x + (j * pitch) / 7, y, z + 0.028, 0.036, 0.036, '#e4e3d7')
    if (sliding) {
      k.box(x, 1.507, z, pitch - 0.058, 2.937, 0.022, 'plateGlass:#afd3db')
      for (const s of [-1, 1]) {
        panel(k, x + s * (pitch / 2 - 0.024), 1.49, z + 0.038, 0.047, 2.986, bronze)
        panel(k, x, 1.489 + s * 1.446, z + 0.047, pitch, 0.078, bronze)
      }
      continue
    }
    if (i > 0) k.box(x - pitch / 2, 2.802, 0.511, 0.037, 5.691, 0.097, frame)
    panel(k, x, 0.153, 0.554, pitch - 0.038, 0.342, bronze)
    panel(k, x, 0.334, 0.563, pitch - 0.038, 0.033, '#88877e')
  }
  for (const [u, w] of [
    [-8, 4],
    [4, 12],
  ])
    k.box(u * pitch, 2.929, 0.512, w * pitch - 0.031, 5.339, 0.022, 'plateGlass:#95b4c2')
  for (const s of [-1, 1]) {
    const x = door + s * 2 * pitch
    k.box(x, 2.78, 0.367, 0.123, 5.643, 0.479, bronze)
    wall(k, x + s * 0.067, 0.174, x + s * 0.067, 0.582, 0, 3.209, '#726755')
  }
  k.box(door, 4.394, 0.51, 4 * pitch, 2.482, 0.021, 'plateGlass:#b4cdd4')
  k.box(door, 3.092, 0.352, 4 * pitch + 0.198, 0.234, 0.617, frame)
  k.box(door, 2.95, 0.362, 0.232, 0.055, 0.393, bronze)
  for (let i = -1; i <= 1; i++) k.box(door + i * pitch, 4.389, 0.51, 0.037, 2.384, 0.091, frame)
  k.sign(door, 4.321, 0.635, 8.733, 1.454, 'Sainsbury’s', 'transparent', '#ff9122', 0, fascia)
}

function canopy(k: Kit, span: number, pitch: number) {
  k.box(0, 5.833, 2.088, span + 1.387, 0.401, 4.361, bronze)
  k.box(0, 6.074, 2.105, span + 1.446, 0.117, 4.417, 'metal:#78817b')
  k.box(0, 5.796, 4.276, span + 1.408, 0.266, 0.042, frame)
  for (let i = 0; i < 32; i++) {
    const z = 0.591 + 0.114 * i
    shelf(k, 0, 5.607, span + 0.018, z, z + 0.097, i % 3 ? '#956e50' : '#a77857')
  }
  // Keep the posts inside the existing collision line. The two jamb
  // stanchions flank the sliding leaves. Seven lamp runs span the bays.
  const posts = [-9.91, -7.5, -6, -2, -0.5, 3, 7.5, 9.91]
  for (const [i, u] of posts.entries()) {
    const x = u * pitch
    if (i !== 2 && i !== 3) {
      k.box(x, 2.769, 1.733, 0.164, 5.739, 0.203, bronze)
      k.box(x, 0.146, 1.733, 0.211, 0.375, 0.233, frame)
    }
    k.box(x, 5.494, 2.11, 0.121, 0.259, 4.207, frame)
    if (!i) continue
    const mid = ((u + posts[i - 1]) * pitch) / 2,
      w = (u - posts[i - 1]) * pitch
    shelf(k, mid, 5.568, w * 0.74, 3.019, 3.27, frame)
    shelf(k, mid, 5.552, w * 0.7, 3.089, 3.208, '!#fff1ce')
  }
}

function market(k: Kit, w: number, h: number) {
  const span = w - 6.14,
    pitch = span / 20,
    door = -4 * pitch
  glassScreen(k, span, pitch, door)
  cashpoint(k, -w / 2 + 1.535)
  k.box(w / 2 - 1.535, 2.926, 0.953, 3.07, 5.968, 1.934, brick)
  panel(k, w / 2 - 1.535, 0.178, 1.938, 3.075, 0.432, '#ac9f8e')
  k.box(0, (h + 5.91) / 2, 0.953, w, h - 5.91, 1.934, brick)
  k.box(0, h, 1.889, w + 0.056, 0.099, 0.213, bronze)
  canopy(k, span, pitch)
  forecourt(k, -w / 2, w / 2, 1.936)
}

function avenue(k: Kit, w: number) {
  const pitch = w / 12
  for (let i = 0; i < 12; i++) {
    const x = w / 2 - (i + 0.5) * pitch
    k.box(x - pitch / 2, 4.913, 0.036, 0.097, 9.812, 0.149, bronze)
    if (i > 8) continue
    // Narrow boards on a deep, shaded liner. A single blade canopy
    // separates the timber from the three tall upper panes.
    panel(k, x, 1.682, 0.026, pitch - 0.139, 3.02, '#604434')
    const step = (pitch - 0.228) / 44
    for (let j = 0; j < 44; j++) {
      const u = x + (j - 21.5) * step
      panel(
        k,
        u,
        1.777,
        0.066,
        step - 0.013,
        2.814,
        ['#b28562', '#a98060', '#b48969', '#a67a57', '#bd8e68', '#a67858'][(i + j * 5) % 6]
      )
    }
    for (const s of [-1, 1]) k.box(x + s * (pitch / 2 - 0.404), 1.612, 0.141, 0.113, 3.296, 0.322, bronze)
    k.box(x, 0.119, 0.042, pitch - 0.144, 0.438, 0.243, 'metal:#938d84')
    k.box(x, 3.266, 0.621, pitch - 0.022, 0.196, 1.31, frame)
    k.box(x, 3.406, 0.648, pitch - 0.026, 0.098, 1.357, 'metal:#857970')
    if (!i) {
      k.sign(x, 6.728, 0.111, pitch - 0.573, 1.527, 'Sainsbury’s', 'transparent', '#ff921c', 0, fascia)
      k.sign(x, 5.164, 0.123, 1.853, 1.264, 'Argos', '#d21f27', '#fff3dc', 0, {
        ...fascia,
        pixelsPerMetre: 122,
        height: 0.544,
        raised: false,
      })
      for (let j = -5; j < 5; j++) {
        const u = j * 0.126,
          v = u + 0.126,
          y = (a: number) => 4.728 + 0.308 * a * a
        quad(
          k,
          [x + u, y(u), 0.139],
          [x + v, y(v), 0.139],
          [x + v, y(v) + 0.062, 0.139],
          [x + u, y(u) + 0.062, 0.139],
          '#fff3dc'
        )
      }
      continue
    }
    const clear = pitch - 1.195,
      lower = 3.672,
      upper = 8.28
    for (const s of [-1, 1]) k.box(x + s * (pitch / 2 - 0.34), 6.636, 0.048, 0.517, 6.319, 0.276, brick)
    k.box(x, 9.043, 0.047, clear + 0.009, 1.53, 0.274, brick)
    reveal(k, x, (lower + upper) / 2, clear, upper - lower, 0.017, 0.193, frame)
    panel(k, x, 5.948, 0.021, clear, 4.681, frame)
    for (let j = -1; j <= 1; j++) {
      const u = x + (j * clear) / 3,
        b = clear / 3 - 0.047
      pane(k, u, 4.441, 0.044, b, 1.409, 'glass:#acbcba')
      pane(k, u, 6.693, 0.044, b, 3.011, ['glass:#8aa1a4', 'glass:#83999c', 'glass:#8ea4a4'][(i + j) % 3])
      pane(k, u, 7.59, 0.059, b, 1.232, 'glass:#b8c4bd')
    }
    k.box(x, 3.668, 0.127, clear + 0.061, 0.128, 0.313, bronze)
    k.box(x, 8.224, 0.119, clear + 0.028, 0.117, 0.244, frame)
  }
  forecourt(k, -w / 2 + 4.2, w / 2, 6.23)
}

function loading(k: Kit, x: number) {
  panel(k, x, 2.269, 0.018, 6.073, 4.658, bronze)
  reveal(k, x, 2.215, 5.735, 4.479, 0.034, 0.189, frame)
  for (let i = 0; i < 24; i++) {
    const y = -0.044 + i * 0.187
    quad(
      k,
      [x - 2.865, y, 0.112],
      [x + 2.865, y, 0.112],
      [x + 2.865, y + 0.156, 0.069],
      [x - 2.865, y + 0.156, 0.069],
      'metal:#7d7a73'
    )
    quad(
      k,
      [x - 2.865, y + 0.156, 0.069],
      [x + 2.865, y + 0.156, 0.069],
      [x + 2.865, y + 0.187, 0.112],
      [x - 2.865, y + 0.187, 0.112],
      'metal:#5f5d59'
    )
  }
  for (const s of [-1, 1]) k.box(x + s * 2.911, 2.218, 0.112, 0.116, 4.58, 0.242, bronze)
  k.box(x, 4.499, 0.134, 6.097, 0.178, 0.41, frame)
  k.box(x, 0.068, 0.106, 5.763, 0.213, 0.178, bronze)
}
const model: BuildingDetail = {
  id: 'w501347165',
  name: 'Sainsbury’s Eddington',
  aliases: ['27 Eddington Avenue', 'Eddington Sainsbury’s'],
  view: [-2049, -1596, -2048, -1575.6, 5.2],
  wall: brick,
  roof: 'metal:#83817b',
  eaves: 9.82,
  roofRise: 0,
  shell(b) {
    return {
      ...b,
      points: b.points.map(([x, z]) =>
        near([x, z], -2028.3, -1576.6) || near([x, z], -2067.1, -1574.7) ? [x + 0.094, z + 1.92] : [x, z]
      ),
    }
  },
  facade(k, { a, w, h }) {
    k.box(0, h, -0.055, w + 0.063, 0.099, 0.243, bronze)
    if (near(a, -2028.206, -1574.68)) market(k, w, h)
    else if (near(a, -2023.6, -1479.4)) avenue(k, w)
    else if (near(a, -2078, -1506.4)) for (const x of [-10.25, 0, 10.25]) loading(k, x)
    return true
  },
}
export default model
