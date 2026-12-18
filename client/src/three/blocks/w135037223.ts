import type { Kit } from '../kit'
import { coventShop } from '../regional/millCoventShops'
import { casements, face, oval, quad, rail, stroke, twoLights } from '../regional/coventGardenJunction'
import type { BuildingDetail } from './types'

// The two window faces wrap the entrance on Covent Garden. The central
// transoms, pine counters, copper letters and brass swan necks show in
// both the corner view and the photograph looking down Mill Road.
// https://dynamic-media-cdn.tripadvisor.com/media/photo-o/14/a4/47/c4/5-blends-coffee-house.jpg
// https://www.hoteles.com/go/england/great-restaurants-cambridge
// April 2026 Street View confirms the five-light oriel and its white cheeks.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=fR4cDqdtkxDSaE-AbTDyjw&heading=224&pitch=11
const blue = '#435966',
  copper = '#e59661',
  white = '#f3f0e9',
  brass = 'metal:#edc370',
  iron = 'metal:#464548',
  lead = 'metal:#b6b5b0',
  coffee = 'cafeWindow:#533e31'

function swanNeck(k: Kit, x: number) {
  // Draw the curved bracket edge-on as a narrow brass band, with a
  // second strip for the highlight seen straight along the street.
  const hook = [
    [0.537, 3.502],
    [0.703, 3.513],
    [0.802, 3.597],
    [0.878, 3.626],
    [0.955, 3.612],
    [0.997, 3.544],
    [0.991, 3.45],
  ]
  for (let i = 1; i < hook.length; i++) {
    const [a, b] = hook[i - 1],
      [c, d] = hook[i]
    quad(k, [x - 0.012, b, a], [x + 0.012, b, a], [x + 0.012, d, c], [x - 0.012, d, c], brass)
    quad(
      k,
      [x, b + 0.012, a - 0.008],
      [x, b - 0.012, a + 0.008],
      [x, d - 0.012, c + 0.008],
      [x, d + 0.012, c - 0.008],
      brass
    )
  }
  oval(k, x, 3.482, 0.553, 0.102, 0.065, brass, 8)
  k.cyl(x, 3.39, 1.027, 0.054, 0.139, 0.168, brass, 9, -0.457)
  const edge = (i: number): [number, number, number] => {
    const t = (i * Math.PI) / 4
    return [x + 0.093 * Math.cos(t), 3.31 + 0.041 * Math.sin(t), 1.067 + 0.083 * Math.sin(t)]
  }
  for (let i = 0; i < 8; i++) k.tri([x, 3.289, 1.079], edge(i), edge(i + 1), '!#ffe8b3')
}
function menu(k: Kit, x: number, side: number) {
  k.box(x, 1.779, 0.571, 0.456, 0.681, 0.045, '#d1b08e')
  face(k, x, 1.779, 0.598, 0.419, 0.64, '#25292a')
  for (let i = 0; i < 6; i++) {
    const y = 2.024 - i * 0.057
    face(k, x - 0.036, y, 0.609, 0.154 + ((i * side + 2) % 3) * 0.033, i ? 0.01 : 0.018, '#dfd7c2')
    if (i > 0) face(k, x + 0.135, y, 0.609, 0.049, 0.011, '#b2b9ae')
  }
  face(k, x, 1.531, 0.611, 0.193, 0.014, white)
  for (const s of [-1, 1]) stroke(k, x + 0.044 * s, 1.545, x + 0.068 * s, 1.626, 0.611, 0.012, white)
  face(k, x, 1.629, 0.611, 0.137, 0.014, white)
  face(k, x + 0.079, 1.595, 0.611, 0.039, 0.018, white)
}

function counter(k: Kit, x: number, w: number, front: boolean) {
  // Undated counter and oblique window photographs. Keep the five
  // bean hoppers behind the cups, with a cake stand in the front window.
  // https://dynamic-media-cdn.tripadvisor.com/media/photo-o/14/f4/4d/07/5-blends-coffee-house.jpg
  // https://static.where-e.com/United_Kingdom/5-Blends-Coffee-House_a54fb5af53ffe5a04b1942e3d87e07f7.jpg
  k.box(x, 1.142, 0.299, w, 0.145, 0.264, '#d3a669')
  face(k, x, 1.077, 0.437, w, 0.021, '#8e673e')
  for (const s of [-1, 1]) {
    const u = x + s * w * 0.247
    const y = front ? 1.914 : 1.839
    for (const dx of [-0.198, 0.198]) {
      const px = u + dx
      face(k, px, (y + 2.71) / 2, 0.171, 0.012, 2.71 - y, '#383332')
      face(k, px, y, 0.173, 0.041, 0.061, '#4e3c2b')
      oval(k, px, y - 0.071, 0.179, 0.061, 0.096, '!#ffbe6c', 8)
    }
    for (const j of [-1, 1]) stroke(k, u + j * 0.184, 0.341, u + j * 0.114, 0.793, 0.287, 0.034, '#302c25')
    face(k, u, 0.767, 0.296, 0.329, 0.043, '#705538')
    face(k, u, 0.454, 0.292, 0.261, 0.022, '#32312d')
    for (let i = 0; i < (s < 0 ? 2 : 3); i++) {
      const v = u + (i - 1) * 0.16,
        y = 1.211 + (i === 1 && s > 0 ? 0.057 : 0)
      if (i === 1 && s > 0) face(k, v, 1.248, 0.283, 0.116, 0.065, '#ddd2b6')
      quad(
        k,
        [v - 0.052, y, 0.312],
        [v + 0.052, y, 0.312],
        [v + 0.067, y + 0.141, 0.312],
        [v - 0.067, y + 0.141, 0.312],
        i === 1 ? '#bd5942' : '#ded3b7'
      )
      face(k, v, y + 0.141, 0.32, 0.14, 0.017, white)
      face(k, v, y + 0.084, 0.32, 0.108, 0.025, '#a34a36')
    }
  }
  if (front) {
    face(k, x, 1.31, 0.282, 0.352, 0.196, '#986238')
    for (const s of [-1, 1]) {
      stroke(k, x + s * 0.209, 1.225, x + s * 0.19, 1.425, 0.304, 0.011, '#f6efe0')
      stroke(k, x + s * 0.19, 1.425, x, 1.503, 0.304, 0.011, '#f6efe0')
    }
    face(k, x, 1.229, 0.316, 0.49, 0.026, '#d3c8b5')
    oval(k, x, 1.516, 0.306, 0.044, 0.037, white, 8)
    k.sign(x, 1.144, 0.441, 0.804, 0.154, 'CAFE', 'transparent', '#6d432c', 0, {
      font: 'Arial',
      height: 0.92,
      weight: 900,
      tracking: 0.147,
    })
  } else {
    for (let i = -2; i <= 2; i++) {
      const u = x + i * 0.216
      face(k, u, 1.363, 0.234, 0.146, 0.315, '#343031')
      face(k, u, 1.448, 0.246, 0.109, 0.088, '#baa680')
      face(k, u, 1.371, 0.249, 0.081, 0.041, '#171819')
      quad(
        k,
        [u - 0.042, 1.51, 0.238],
        [u + 0.042, 1.51, 0.238],
        [u + 0.094, 1.71, 0.234],
        [u - 0.094, 1.71, 0.234],
        i % 2 ? '#72492b' : '#694634'
      )
      stroke(k, u - 0.026, 1.531, u - 0.064, 1.69, 0.244, 0.012, '#d8b48c')
      face(k, u, 1.713, 0.25, 0.202, 0.032, '#241d1b')
    }
  }
}

function coffeeWindow(k: Kit, w: number, side: -1 | 1) {
  const front = side === -1
  const x = front ? 0.523 : -0.326,
    span = front ? 4.013 : 3.364
  const left = x - span / 2,
    right = x + span / 2
  const l = -w / 2 + (front ? 0.268 : 0),
    r = w / 2 - (front ? 0 : 0.268)
  k.box(0, 3.151, 0.26, w, 0.812, 0.574, blue)
  k.box(0, 3.557, 0.264, w + 0.014, 0.054, 0.617, lead)
  for (const [a, b] of [
    [l, left],
    [right, r],
  ]) {
    k.box((a + b) / 2, 1.35, 0.26, b - a, 2.803, 0.574, blue)
    const n = Math.floor((b - a) / 0.054)
    for (let i = 1; i < n; i++) face(k, a + (i * (b - a)) / n, 1.371, 0.552, 0.007, 2.742, '#394d58')
    menu(k, (a + b) / 2, side)
  }
  k.sign(-side * 0.004, 3.104, 0.581, w - 0.153, 0.459, '5 BLENDS COFFEE HOUSE', 'transparent', copper, 0, {
    raised: true,
    weight: 800,
    height: 1.131,
    border: false,
  })
  for (const i of [-1, 0, 1]) swanNeck(k, i * w * 0.302)
  k.box(x, 0.134, 0.252, span, 0.355, 0.561, blue)
  k.box(x, 1.515, 0.056, span, 2.427, 0.079, coffee)
  counter(k, x, span, front)
  k.box(x, 1.517, 0.487, span - 0.026, 2.419, 0.013, 'plateGlass:#bccdca')
  for (const s of [-1, 1]) {
    rail(k, x + s * (span / 2 - 0.032), 1.517, 0.442, 0.064, 2.426, 0.191, white)
    rail(k, x + (s * span) / 6, 2.397, 0.492, 0.066, 0.579, 0.084, white)
    face(k, x + s * (span / 6 - 0.06), 2.392, 0.511, 0.039, 0.54, white)
  }
  for (const y of [2.092, 2.681]) rail(k, x, y, 0.496, span, 0.068, 0.083, white)
  for (const y of [2.164, 2.617]) face(k, x, y, 0.51, span / 3 - 0.115, 0.043, white)
  k.box(x, 0.329, 0.424, span + 0.089, 0.073, 0.355, white)
  k.sign(x, 0.841, 0.505, 2.053, 0.347, '5 BLENDS', 'transparent', white, 0, { height: 1.13, weight: 600 })
  k.sign(x, 0.581, 0.501, 2.053, 0.244, 'COFFEE HOUSE', 'transparent', white, 0, { height: 1.09, weight: 600 })
  for (const y of [0.423, 1.018]) {
    for (let i = -9; i <= 9; i++) face(k, x + i * 0.101, y, 0.507, 0.018, 0.018, white)
  }
}

function coventGarden(k: Kit, w: number) {
  const width = 5.397
  k.at((w - width) / 2, 0, 0, 0, () => coffeeWindow(k, width, 1))
  k.box(w / 2 - 1.384, 3.961, 0.038, 2.096, 0.244, 0.083, '#9e9d8f')
  k.sign(w / 2 - 1.384, 3.961, 0.09, 2.061, 0.217, 'COVENT GARDEN', white, '#322f30', 0, {
    font: 'Arial',
    weight: 500,
    height: 0.893,
  })
  k.box(0, 6.095, 0.069, w, 0.102, 0.192, iron)
  k.box(0, 5.984, 0.034, w, 0.114, 0.105, 'stock:#968264')
  for (const x of [-5.217, -1.872, 1.269]) {
    for (const y of x > 0 ? [4.731] : [1.612, 4.731]) {
      const h = y > 3 ? 1.578 : 1.378
      twoLights(k, x, y, 1.02, h)
      k.box(x, y + h / 2 + 0.148, 0.037, 1.318, 0.21, 0.088, 'stock:#f0c581')
      k.box(x, y - h / 2 - 0.092, 0.069, 1.187, 0.073, 0.183, iron)
    }
  }
  // The side door with a high narrow light belongs to the brick return.
  const entry = 0.945
  k.box(entry, 1.372, 0.042, 1.137, 2.823, 0.096, '#574634')
  face(k, entry, 1.162, 0.094, 0.949, 2.212, '#613832')
  face(k, entry, 2.534, 0.101, 0.912, 0.278, '#878a79')
  k.box(entry, 1.972, 0.106, 0.729, 0.32, 0.044, 'glass:#86877e')
  for (const s of [-1, 1]) {
    face(k, entry + 0.197 * s, 1.023, 0.104, 0.318, 1.367, '#412728')
    face(k, entry + 0.197 * s, 1.023, 0.112, 0.265, 1.314, '#6e3933')
  }
  k.box(entry - 0.354, 1.196, 0.138, 0.059, 0.171, 0.085, brass)
  k.box(entry, 0.447, 0.135, 0.368, 0.066, 0.045, brass)
  k.box(entry, 2.897, 0.044, 1.342, 0.221, 0.117, 'stock:#f0cd86')
  k.cyl(1.974, 3.023, 0.081, 0.053, 0.053, 6.091, iron, 8)
  for (const y of [0.373, 3.316, 5.862]) k.box(1.974, y, 0.077, 0.166, 0.058, 0.154, iron)
  stroke(k, -w / 2, 3.611, 1.974, 3.432, 0.055, 0.019, '#443f36')
}

function cornerDoor(k: Kit) {
  // Join the two offsets with the original 45° entrance. The deep
  // squared fascia above it shelters the transom and the lamp.
  k.box(-0.274, 3.151, 0.273, 0.554, 0.812, 0.555, blue)
  k.box(-0.284, 3.557, 0.285, 0.583, 0.054, 0.583, lead)
  k.at(-0.124, 0, 0.124, -Math.PI / 4, () => {
    k.box(0, 1.361, 0.025, 1.146, 2.742, 0.062, coffee)
    k.box(0, 1.383, 0.092, 1.071, 2.672, 0.018, 'plateGlass:#bbcec3')
    for (const s of [-1, 1]) {
      k.box(s * 0.551, 1.354, 0.103, 0.126, 2.788, 0.176, white)
      k.box(s * 0.623, 1.354, 0.071, 0.063, 2.778, 0.18, blue)
    }
    for (const [y, h] of [
      [0.083, 0.116],
      [0.874, 0.162],
      [2.238, 0.071],
      [2.695, 0.068],
    ])
      k.box(0, y, 0.136, 1.061, h, 0.064, white)
    oval(k, 0, 2.471, 0.136, 0.697, 0.326, '#f2e3c8', 16)
    k.sign(0, 2.469, 0.146, 0.568, 0.118, 'MOKARABIA', 'transparent', '#312922', 0, {
      font: 'Arial',
      height: 0.984,
      weight: 800,
    })
    oval(k, 0, 0.494, 0.119, 0.393, 0.292, '#ece6d3')
    oval(k, 0, 0.494, 0.126, 0.349, 0.259, blue)
    quad(k, [-0.054, 0.445, 0.135], [0.038, 0.445, 0.135], [0.069, 0.54, 0.135], [-0.085, 0.54, 0.135], white)
    oval(k, 0.068, 0.505, 0.137, 0.059, 0.066, white, 8)
    oval(k, 0.068, 0.505, 0.141, 0.033, 0.038, blue, 8)
    face(k, 0, 0.428, 0.139, 0.193, 0.013, white)
    for (const x of [-0.038, 0.011]) stroke(k, x, 0.549, x + 0.016, 0.58, 0.136, 0.008, white)
    oval(k, 0, 1.228, 0.125, 0.257, 0.231, '#e6bc44', 12)
    for (const s of [-1, 1]) {
      oval(k, s * 0.041, 1.227, 0.136, 0.073, 0.119, '#6c421f', 10)
      stroke(k, s * 0.037, 1.181, s * 0.047, 1.272, 0.142, 0.01, '#e0b341')
    }
    k.box(0, 0.876, 0.181, 0.354, 0.068, 0.074, 'metal:#a5a293')
    k.box(0.379, 1.334, 0.212, 0.039, 0.393, 0.051, brass)
    for (const y of [1.157, 1.511]) k.box(0.379, y, 0.163, 0.038, 0.033, 0.132, brass)
    k.box(0, 2.721, 0.412, 0.224, 0.069, 0.216, iron)
    k.box(0, 2.672, 0.412, 0.137, 0.043, 0.115, '!#ffe1a3')
  })
}

// The oriel has three lights across the street and one on each cheek.
// The top of the hips is flashed into the brickwork in short steps.
function oriel(k: Kit) {
  const half = 1.279,
    run = 0.603,
    depth = 0.651
  const span = Math.hypot(run, depth)
  k.at(0, 0, depth, 0, () => casements(k, 2 * half, 3, 5.745, 3.719))
  k.box(0, 3.666, depth / 2, 2 * half, 0.132, depth + 0.221, '#746956')
  k.box(0, 5.816, depth / 2, 2 * half, 0.16, depth + 0.306, iron)
  quad(k, [-1.431, 5.887, 0.821], [1.431, 5.887, 0.821], [1.163, 6.406, 0], [-1.163, 6.406, 0], 'slate:#878581')
  k.box(0, 6.406, 0.038, 2.401, 0.105, 0.127, lead)
  for (const s of [-1, 1]) {
    k.at(s * (half + run / 2), 0, depth / 2, s * Math.atan2(depth, run), () => {
      casements(k, span, 1, 5.745, 3.719)
      k.box(0, 3.664, 0.045, span + 0.088, 0.128, 0.181, '#746956')
      k.box(0, 5.814, 0.065, span + 0.128, 0.16, 0.222, iron)
    })
    k.box(s * (half + 0.039), 4.718, depth + 0.088, 0.083, 2.053, 0.085, white)
    k.tri([s * half, 3.601, depth + 0.108], [s * half, 3.601, 0], [s * (half + run), 3.601, 0], '#746956')
    k.tri([s * 2.114, 5.883, 0], [s * 1.431, 5.887, 0.821], [s * 1.163, 6.406, 0], 'slate:#88857f')
    for (let i = 0; i < 5; i++) {
      face(k, s * (1.277 + i * 0.183), 6.378 - i * 0.1, 0.038, 0.184, 0.132, lead)
    }
  }
}

function fiveBlends(k: Kit, w: number) {
  coffeeWindow(k, w, -1)
  face(k, w / 2 - 0.409, 0.389, 0.559, 0.669, 0.778, '#2d3a42')
  face(k, w / 2 - 0.409, 0.361, 0.567, 0.636, 0.722, blue)
  k.at(-w / 2, 0, 0, 0, () => cornerDoor(k))
  oriel(k)
  for (const s of [-1, 1]) {
    const angle = -s * Math.atan2(2.29, w / 2)
    const span = Math.hypot(w / 2, 2.29)
    k.box((s * w) / 4, 7.284, 0.052, span + 0.144, 0.131, 0.205, 'stock:#998666', 0, 0, angle)
    k.box((s * w) / 4, 7.369, 0.071, span + 0.16, 0.054, 0.231, iron, 0, 0, angle)
  }
  k.rod(1.984, 5.844, 0.077, w / 2, 5.532, 0.102, 0.031, iron)
}
const model: BuildingDetail = {
  id: 'w135037223',
  name: '5 Blends Coffee House',
  aliases: ['42 Mill Road', 'Five Blends Coffee House'],
  view: [1179.6, 324.79, 1171.85, 336.05, 3.83],
  ...coventShop(
    {
      front: [1174.8, 337.7],
      wall: 'stock:#d5c9aa',
      eaves: 6.15,
      ridge: 8.44,
      corner: coventGarden,
      end: 'both',
    },
    fiveBlends
  ),
}
export default model
