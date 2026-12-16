import type { Kit } from './kit'

// The west entrance of Hobson's Passage at Waterstones, 20–22 Sidney St.
// Local X is measured from the north end of w135595983. The surveyed
// passage below the building remains open; this is only the outer joinery.
// https://theedkins.co.uk/jo/walks/lahobson1b.jpg
// https://www.geograph.org.uk/photo/5737489 and /photo/4899873
const ashlar = 'portland:#d8c6ad',
  pale = 'portland:#ede0c9'
const shadow = 'portland:#988870',
  stone = 'portland:#c7b79f'
const oak = 'wood:#864d32',
  mould = 'wood:#ae6b3d',
  walnut = 'wood:#512e23'
const bronze = 'metal:#b69157'
const lettering = { font: 'Arial,sans-serif', weight: 400, border: false, pixelsPerMetre: 520 }

// Cut-back pilaster between shop and passage. The upper console curls
// forward below a carved mask, with a narrower hanging leaf below it.
function consoleStone(k: Kit) {
  k.box(0, 1.824, 0.179, 0.492, 3.648, 0.183, ashlar)
  for (const s of [-1, 1]) {
    k.box(0.238 * s, 1.856, 0.261, 0.045, 3.682, 0.078, pale)
    k.cyl(0.212 * s, 1.886, 0.298, 0.018, 0.019, 3.665, stone, 8)
  }
  for (const y of [0.108, 3.628, 3.721, 3.88]) {
    const w = y < 1 ? 0.516 : 0.532 + (y - 3.582) * 0.52
    k.box(0, y, 0.224, w, 0.081, 0.214, y === 3.721 ? shadow : pale)
  }
  for (const s of [-1, 1]) {
    for (const [y, r, z] of [
      [2.807, 0.087, 0.333],
      [3.424, 0.143, 0.346],
    ]) {
      k.cyl(0.095 * s, y, z, r, r, 0.082, stone, 12, 0, 0, Math.PI / 2)
      k.cyl(0.141 * s, y, z, r * 0.57, r * 0.57, 0.031, pale, 12, 0, 0, Math.PI / 2)
    }
    k.box(0.108 * s, 3.078, 0.343, 0.044, 0.502, 0.101, ashlar, -0.159)
  }
  for (let i = -2; i <= 2; i++) {
    k.ball(i * 0.043, 2.65 + Math.abs(i) * 0.036, 0.329, 0.027, 0.144, 0.063, i % 2 ? ashlar : shadow)
    k.ball(i * 0.051, 3.314, 0.432, 0.029, 0.124, 0.056, i % 2 ? pale : stone)
    k.box(i * 0.058, 3.845, 0.384, 0.047, 0.192, 0.061, ashlar, 0.108, 0, -i * 0.16)
  }
  k.ball(0, 3.696, 0.383, 0.124, 0.154, 0.089, stone)
  k.ball(0, 3.697, 0.475, 0.027, 0.048, 0.019, pale)
  for (const s of [-1, 1]) {
    k.rod(0.024 * s, 3.749, 0.459, 0.087 * s, 3.758, 0.448, 0.013, pale, 6)
    k.ball(0.063 * s, 3.724, 0.454, 0.023, 0.011, 0.012, shadow)
    for (let i = 0; i < 3; i++)
      k.ball(s * (0.118 + i * 0.016), 3.74 - 0.055 * i, 0.395, 0.039, 0.046, 0.043, ashlar)
  }
}

function display(k: Kit, width: number, offset: number) {
  k.box(0, 0.225, 0.139, width, 0.381, 0.125, oak)
  for (const y of [0.073, 0.388, 2.305]) k.box(0, y, 0.187, width, 0.064, 0.158, mould)
  for (const s of [-1, 1]) {
    k.box(s * width * 0.249, 0.219, 0.207, width * 0.444, 0.218, 0.021, walnut)
    k.box(s * width * 0.249, 0.219, 0.221, width * 0.423, 0.184, 0.013, oak)
    k.box(s * width * 0.175, 1.37, 0.127, 0.023, 1.92, 0.04, bronze)
  }
  // Real book-display backplates from books.jpg behind shallow ledges.
  const covers = ['#b27b4f', '#833338', '#6b897b', '#bcb59d', '#3a4f5b', '#bc9c56']
  for (let i = 0; i < 4; i++) {
    const y = 0.473 + i * 0.431
    k.box(0, y, 0.154, width, 0.025, 0.105, walnut)
    for (let j = 0; j < 7; j++) {
      const x = ((j - 3) * width) / 8
      if ((i + j * 2 + offset) % 4 < 2) continue
      const h = 0.21 + 0.054 * Math.cos(j * 3.5 + i * 0.61)
      k.box(x, y + h / 2 + 0.014, 0.141, 0.162, h, 0.04, covers[(j + 2 * i + offset) % covers.length])
      for (const v of [0.032, 0.069]) k.box(x, y + h - v, 0.163, 0.119 - v * 0.47, 0.012, 0.008, '#ead7b1')
    }
  }
}

function bookshop(k: Kit, w: number) {
  const left = w * 0.233,
    right = w * 0.722,
    wide = right - left,
    c = (left + right) * 0.5
  for (const [a, b, i] of [
    [0.233, 0.405, 0],
    [0.571, 0.722, 1],
  ])
    k.at((w * (a + b)) / 2, 0, 0, 0, () => display(k, (b - a) * w, i))
  for (const u of [0.233, 0.405, 0.488, 0.571, 0.722]) {
    k.box(w * u, 1.196, 0.119, u === 0.488 ? 0.061 : 0.133, 2.392, 0.168, oak)
    k.box(w * u, 1.196, 0.21, 0.034, 2.392, 0.041, mould)
  }
  for (const s of [-1, 1]) {
    const u = w * (0.488 + 0.0415 * s)
    for (const y of [0.16, 1.021, 2.196]) k.box(u, y, 0.154, w * 0.083, 0.104, 0.067, oak)
    k.box(u, 0.081, 0.184, w * 0.083, 0.112, 0.022, bronze)
    k.box(w * 0.488 + s * 0.121, 1.099, 0.213, 0.022, 0.412, 0.038, bronze)
  }
  k.box(c, 2.72, 0.118, wide, 0.802, 0.082, 'glass:#57453a')
  for (const y of [2.343, 3.077, 3.51]) k.box(c, y, 0.168, wide, 0.067, 0.168, oak)
  for (let j = 1; j < 6; j++) k.box(left + (wide * j) / 6, 2.717, 0.179, 0.038, 0.706, 0.043, walnut)
  k.sign(c, 2.731, 0.219, wide * 0.781, 0.542, 'WATERSTONES', 'transparent', '#f6ebdc', 0, {
    ...lettering,
    tracking: 0.126,
  })
  k.box(c, 3.301, 0.128, wide, 0.391, 0.127, oak)
  for (let j = 0; j < 10; j++) {
    const x = left + (wide * (j + 0.5)) / 10
    k.cyl(x, 3.298, 0.201, 0.161, 0.161, 0.029, walnut, 16, Math.PI / 2)
    k.cyl(x, 3.298, 0.222, 0.133, 0.133, 0.023, mould, 16, Math.PI / 2)
    for (const s of [-1, 1]) k.box(x + 0.241 * s, 3.301, 0.207, 0.05, 0.353, 0.069, mould)
  }
  for (const [y, h, d] of [
    [3.588, 0.11, 0.29],
    [3.706, 0.116, 0.177],
    [3.843, 0.149, 0.235],
  ])
    k.box(c, y, 0.112, wide, h, d, ashlar)
}

export function waterstonesFront(k: Kit, w: number) {
  bookshop(k, w)
  const left = 11.834,
    right = 14.731,
    centre = (left + right) / 2,
    opening = right - left
  const start = 0.722 * w,
    span = w - start
  for (const [a, b] of [
    [start, left],
    [right, w - 0.012],
  ]) {
    // The joints stop at the moulded edges, without projecting through
    // the hollow opening. The first stone is darkened at pavement level.
    k.box((a + b) / 2, 1.953, 0.041, b - a, 3.907, 0.115, shadow)
    for (let i = 0; i < 11; i++) {
      const colour = i === 0 ? 'portland:#ac9f8b' : i % 3 === 0 ? ashlar : pale
      k.box((a + b) / 2, (i + 0.5) * 0.356, 0.087, b - a, 0.351, 0.164, colour)
    }
    for (const x of [a + 0.048, b - 0.051]) k.box(x, 1.942, 0.173, 0.055, 3.873, 0.053, stone)
  }
  k.at(11.252, 0, 0, 0, () => consoleStone(k))
  k.box(centre, 3.858, 0.098, opening, 0.201, 0.159, ashlar)
  for (const [y, h, d] of [
    [3.966, 0.062, 0.23],
    [4.087, 0.161, 0.146],
    [4.156, 0.031, 0.277],
    [4.225, 0.061, 0.339],
    [4.291, 0.076, 0.412],
  ])
    k.box(w - span / 2, y, 0.118, span, h, d, y === 4.156 ? shadow : ashlar)
  k.rod(start, 3.963, 0.182, w - 0.017, 3.963, 0.182, 0.085, stone, 12)
  // Dark inset board and a fine wood lip above the full 2.79 m clearance.
  k.box(centre, 3.286, 0.078, opening, 0.98, 0.202, '#211f20')
  for (const y of [2.827, 3.747]) k.box(centre, y, 0.189, opening, 0.051, 0.083, walnut)
  for (const x of [left + 0.022, right - 0.022]) k.box(x, 3.286, 0.182, 0.042, 0.935, 0.054, walnut)
  k.sign(centre, 3.309, 0.185, opening * 0.897, 0.548, 'WATERSTONES', '#211f20', '#f7f0e7', 0, {
    ...lettering,
    tracking: 0.079,
  })
  k.sign(centre - 0.919, 2.972, 0.186, 0.671, 0.142, 'Cambridge', '#211f20', '#ede6d7', 0, lettering)
  // Painted return follows the slight skew of the covered link. A flat
  // framed panel leaves the ground and passage centre clear.
  k.at(11.94, 0, -0.17, 1.537, () => {
    k.box(1.854, 1.347, 0, 3.676, 2.081, 0.023, 'wood:#384932')
    for (const y of [0.313, 2.381]) k.box(1.854, y, 0.012, 3.712, 0.044, 0.047, walnut)
    for (const x of [0.008, 3.701]) k.box(x, 1.347, 0.012, 0.045, 2.108, 0.047, walnut)
  })
}
