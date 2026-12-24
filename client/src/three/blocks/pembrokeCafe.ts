import type { Kit } from '../kit'
import { iron, lime, masonry, opening, panel, stroke, trim, type Opening, type Point } from './botolphMasonry'

const blue = '#26558c',
  pane = 'plateGlass:#bcc9d1',
  wood = '#84583a',
  chalk = '#dfdecb'
export const cafeRoof = 3.784

// Broad leaves fold about the stem. The static shading is confined
// to leaf folds and the interior. Street daylight still reaches the glass.
function pot(k: Kit, x: number, y: number, z: number, size: number, tint: string) {
  const r = size * 0.177
  const foot = (i: number, f: number): Point => [
    x + f * r * Math.cos((i * Math.PI) / 4),
    y + 0.002,
    z + f * r * Math.sin((i * Math.PI) / 4),
  ]
  for (let i = 0; i < 8; i++) {
    const a = foot(i, 0.68),
      b = foot(i + 1, 0.68),
      c = foot(i + 1, 1.32),
      d = foot(i, 1.32)
    k.tri(a, b, c, '#9a7150', undefined, [0.29, 0.29, 1])
    k.tri(a, c, d, '#9a7150', undefined, [0.29, 1, 1])
  }
  k.cyl(x, y + r, z, r, 0.78 * r, r * 2, tint, 8)
  k.cyl(x, y + r * 1.88, z, 1.09 * r, 1.09 * r, 0.35 * r, tint, 8)
  k.cyl(x, y + r * 2.06, z, r, r, 0.01, '#443730', 8)
  for (let i = 0; i < 12; i++) {
    const a = i * 2.4 + x
    const d = size * (0.33 - 0.013 * i)
    const h = size * (0.143 + 0.036 * i)
    const p = (f: number, lift: number, wide = 0): Point => [
      x + d * (f * Math.cos(a) - wide * Math.sin(a)),
      y + 2 * r + lift * h,
      z + d * (f * Math.sin(a) + wide * Math.cos(a)),
    ]
    const tint = i % 3 ? '#60823c' : '#92a45e'
    for (const s of [-1, 1]) {
      const side = p(0.58, 0.83, 0.243 * s)
      k.tri(p(0, 0), p(0.62, 0.92), side, tint, undefined, [0.3, 0.88, 0.71])
      k.tri(p(0.62, 0.92), p(1, 0.44 + 0.05 * i), side, tint, undefined, [0.88, 1, 0.71])
    }
  }
}

function windowBay(k: Kit, o: Opening, side: number) {
  const { x, w, sill, head, depth } = o
  const height = head - sill,
    y = (sill + head) / 2
  const back = -depth
  panel(k, x, y, back, w, height, '#af8965', 0.59, 0.34)
  // A narrow view through the counter to a darker room. Keep tall
  // shelves to the left and the low worktop to the right.
  if (side > 0) {
    panel(k, x - 0.565, y, back + 0.014, 0.945, height, '#4b3d33', 0.53, 0.84)
    for (const s of [-1, 1]) k.box(x - 0.565 + s * 0.47, y, back + 0.062, 0.086, height, 0.138, wood)
    k.box(x - 0.565, head - 0.192, back + 0.068, 0.995, 0.386, 0.15, wood)
    k.box(x - 0.565, sill + 0.392, back + 0.094, 0.945, 0.082, 0.292, '#b39067')
    for (let i = 0; i < 4; i++)
      k.box(
        x - 0.876 + 0.141 * i,
        sill + 0.534,
        back + 0.081,
        0.087,
        0.21,
        0.118,
        ['#ad884e', '#a85e40', '#838354', '#d3a866'][i]
      )
  }
  const counter = sill + 0.067
  k.box(x, sill + 0.02, back / 2, w, 0.094, depth, '#9a7150')
  k.box(x, sill - 0.049, 0.011, w + 0.24, 0.119, 0.278, 'stone:#d5c9ae')
  // A shallow room behind the glass, including cups and storage jars.
  // Leave an open bay by the door for the pendant.
  const u = x + side * 0.46
  for (const j of side > 0 ? [1] : [0, 1]) {
    const level = sill + 0.461 + j * 0.411
    k.box(u, level, back + 0.157, 1.395, 0.052, 0.317, wood)
    panel(k, u, level - 0.086, back + 0.006, 1.4, 0.122, '#967758', 0.64, 0.26)
    for (let i = 0; i < 5; i++) {
      const v = u - 0.51 + i * 0.253
      const jar = (i + j + side) % 3 === 0
      const h = jar ? 0.263 : 0.119
      const c = jar ? '#a77b4a' : ['#ede1c1', '#e7dfc4', '#98b9b9'][(i + j) % 3]
      k.cyl(v, level + 0.026 + h / 2, back + 0.19, 0.08, jar ? 0.08 : 0.0624, h, c, 8)
      if (jar) k.cyl(v, level + 0.037 + h, back + 0.19, 0.086, 0.086, 0.026, iron, 8)
      else k.box(v + 0.077, level + 0.084, back + 0.19, 0.055, 0.052, 0.03, c)
    }
  }
  const lamp = x - side * (side > 0 ? 0.507 : 0.556)
  k.rod(lamp, head, back + 0.401, lamp, head - 0.359, back + 0.401, 0.009, iron, 8)
  k.cyl(lamp, head - 0.416, back + 0.401, 0.049, 0.183, 0.147, '#ab7747')
  k.cyl(lamp, head - 0.49, back + 0.401, 0.152, 0.152 * 0.86, 0.019, '!#f9ddb2', 6)
  pot(k, x + 0.725 * side, counter, -0.49, side > 0 ? 0.596 : 0.876, '#ac6846')
  pot(k, x - 0.554 * side, counter, -0.522, side === 1 ? 1.013 : 0.482, '#d1c297')
  if (side === 1) pot(k, x + 0.109, counter, -0.338, 0.383, '#547886')
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - 0.056), y, -0.085, 0.113, height, 0.147, trim)
    k.box(x, y + s * (height / 2 - 0.079), -0.078, w - 0.171, 0.158, 0.141, trim)
  }
  k.box(x, y, -0.078, w - 0.144, height - 0.22, 0.008, pane)
}

function entrance(k: Kit, o: Opening) {
  const { x, w, sill, head, depth } = o
  const y = (sill + head) / 2,
    h = head - sill
  panel(k, x, y, -depth, w, h, '#685746', 0.52, 0.21)
  panel(k, x, y - 0.122, -depth + 0.002, w - 0.27, h - 0.43, '#30291e', 0.75, 0.58)
  k.box(x, 1.114, -0.719, w, 0.812, 0.53, wood)
  k.box(x, 1.528, -0.715, w, 0.063, 0.615, '#c2a070')
  k.box(x, sill - 0.061, 0.017, w + 0.23, 0.137, 0.298, 'stone:#bbb8ad')
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - 0.052), y, -0.049, 0.105, h, 0.121, trim)
    k.box(x + s * (w / 2 - 0.167), y - 0.165, -0.131, 0.148, h - 0.33, 0.115, blue)
  }
  k.box(x, head - 0.054, -0.051, w, 0.11, 0.117, trim)
  k.box(x, head - 0.39, -0.051, w, 0.105, 0.124, trim)
  k.box(x, head - 0.507, -0.123, w - 0.184, 0.166, 0.117, blue)
  k.box(x, sill + 0.208, -0.123, w - 0.184, 0.416, 0.117, blue)
  k.box(x, y, -0.159, w - 0.13, h - 0.12, 0.007, pane)
  panel(k, x + 0.19, 1.823, -0.169, 0.271, 0.341, '#e2d4b2')
  for (let i = 0; i < 5; i++)
    panel(k, x + 0.19, 1.927 - i * 0.043, -0.165, i === 0 ? 0.196 : 0.153, i === 0 ? 0.026 : 0.009, '#53483e')
  k.box(x, sill + 0.068, -0.052, w - 0.226, 0.122, 0.023, iron)
  k.rod(x + 0.41, 1.082, -0.016, x + 0.41, 1.451, -0.016, 0.019, 'metal:#ded5b8')
  for (const v of [1.097, 1.436]) k.box(x + 0.41, v, -0.061, 0.054, 0.044, 0.091, 'metal:#ded5b8')
}

function board(k: Kit, x: number, side: number) {
  k.box(x, 1.694, 0.041, 0.643, 1.272, 0.091, blue)
  panel(k, x, 1.694, 0.093, 0.578, 1.2, '#283438', 0.9, 0.71)
  // Chalk sketches in place of unverified prices and daily specials.
  const line = (u: number, y: number, v: number, h: number) => stroke(k, x + u, y, x + v, h, 0.101, 0.01, chalk)
  if (side < 0) {
    for (const s of [-1, 1]) {
      line(s * 0.154, 2.061, s * 0.103, 1.882)
      line(s * 0.09, 2.097, s * 0.066, 2.13)
      line(s * 0.066, 2.13, s * 0.084, 2.171)
    }
    line(-0.104, 1.882, 0.104, 1.882)
    line(-0.154, 2.061, 0.154, 2.061)
    line(0.13, 2.016, 0.209, 2.022)
    line(0.209, 2.022, 0.186, 1.939)
    line(0.186, 1.939, 0.119, 1.921)
  } else {
    // A cut slice of cake with two layers on the opposite board.
    line(-0.181, 2.022, 0.151, 2.068)
    line(0.151, 2.068, 0.171, 1.918)
    line(0.171, 1.918, -0.178, 1.898)
    line(-0.178, 1.898, -0.181, 2.022)
    line(-0.178, 1.952, 0.161, 1.986)
    line(-0.181, 2.022, 0.074, 2.151)
    line(0.074, 2.151, 0.151, 2.068)
  }
  line(-0.182, 1.827, 0.182, 1.827)
  for (let i = 0; i < 6; i++) {
    const y = 1.698 - 0.085 * i
    const w = 0.249 + 0.079 * Math.sin(i * 4 + side)
    const n = Math.round(w * 38)
    for (let j = 0; j < n; j++) {
      const u = -0.199 + j * 0.023
      const dy = 0.009 * Math.sin(i + j * 7.4)
      panel(k, x + u, y + dy, 0.103, 0.019, 0.012 + Math.abs(dy), chalk, 0.8, 1)
    }
    line(0.142, y, 0.206, y + 0.006)
  }
}

export function pembrokeCafe(k: Kit, w: number, base: number, grade: (x: number) => number) {
  const door = opening(0, 1.262, grade(0) + 0.091, 2.819, 1.23)
  const bays = [-1, 1].map((side) => opening(side * 2.712, 2.486, 0.835, 2.809, 1.305))
  masonry(k, w, base, cafeRoof, lime, [door, ...bays], '#dccfb2')
  entrance(k, door)
  for (const [i, side] of [-1, 1].entries()) {
    windowBay(k, bays[i], side)
    board(k, side * 1.034, side)
    k.box(side * 2.716, 2.924, 0.027, 2.757, 0.172, 0.137, trim)
    // Short lengths of cable sag between the fastenings along the course.
    const bulb = (i: number): Point => [
      side * (1.497 + 0.26 * i),
      3.335 - 0.116 * Math.sin((i * Math.PI) / 11),
      0.168,
    ]
    for (let j = 1; j <= 11; j++) {
      const [u, v, z] = bulb(j)
      k.rod(...bulb(j - 1), u, v, z, 0.01, iron, 4)
      // The bulbs are about 7 cm across. Use the same small bulb and
      // socket batch all along the cable.
      k.cyl(u, v - 0.032, z, 0.022, 0.022, 0.063, iron, 8)
      k.cyl(u, v - 0.092, z, 0.036, 0.036 * 0.86, 0.077, '!#ffe5bb', 6)
    }
  }
  k.box(-4.289, 3.315, 0.117, 0.269, 0.362, 0.218, '#dfddd3')
  k.box(-4.289, 3.163, 0.21, 0.234, 0.072, 0.073, '#be7c40')
  k.box(0, 3.673, 0.041, w + 0.051, 0.147, 0.157, 'stone:#a8a298')
  k.box(0, 3.785, 0.037, w + 0.072, 0.079, 0.212, 'metal:#676768')
  k.box(0, 3.237, 0.109, 2.846, 0.758, 0.218, blue)
  k.sign(0, 3.332, 0.227, 2.687, 0.354, 'Trockel, Ulmann & Freunde', 'transparent', '#fffbe8', 0, {
    font: 'Georgia',
    height: 0.775,
    border: false,
    weight: 600,
  })
  k.sign(0, 3.045, 0.229, 0.681, 0.208, 'Café', '#83b8cd', '#173e60', 0, {
    font: 'Georgia',
    border: false,
    height: 0.84,
    weight: 600,
  })
}
