import type { BuildingDetail } from './types'
import type { Kit } from '../kit'
import type { Point } from '../regional/millParadeRoof'
import { near } from './regionalDetails'
import { iron, rowRoof, slate, stack } from '../regional/millNorth'
import { dormerSlope, profile, twoLights } from '../regional/coventGardenJunction'
import { oval, panel as face, quad, strip as stroke } from '../regional/millPanels'

const wall = 'stock:#d9caa6',
  white = '#f5f1e7',
  render = 'plaster:#f8f5eb',
  green = '#29934c',
  deep = '#196739',
  red = 'brick:#c08a71',
  steel = 'metal:#bfb9ad',
  paint = '#f1ebdf',
  cream = '#cac1ac'

// Different pieces of stock on three tailored forms in the operator's
// window, including the ribbed tan vest and the long pleated skirt.
// https://woodgreen.org.uk/our-shops/cambridge-charity-shop/
function outfit(k: Kit, style: number) {
  const trousers = style === 2
  const top = style === 0 ? '#afbaac' : trousers ? '#aa8266' : white
  const skirt = style === 0 ? '#91a195' : '#c89676'
  const depth = 0.154
  face(k, 0, 0.211, 0.124, 0.448, 0.037, '#504e47')
  face(k, 0, 1.076, 0.126, 0.029, 1.72, cream)
  face(k, 0, 1.974, 0.135, 0.158, 0.155, '#d6c6a8')
  face(k, 0, 2.068, 0.137, 0.09, 0.056, '#8b724a')
  profile(k, 0, 1.269, depth, 0.22, 1.85, depth, 0.238, top)
  for (const s of [-1, 1]) {
    const a = 0.199 * s,
      b = 0.289 * s
    quad(k, [0, 1.847, depth], [s * 0.238, 1.847, depth], [a, 1.907, depth], [0, 1.977, depth], top)
    quad(
      k,
      [a, 1.893, 0.148],
      [b, 1.812, 0.148],
      [s * 0.386, 1.35, 0.145],
      [s * 0.284, 1.314, 0.145],
      trousers ? paint : top
    )
    k.tri(
      [0, 1.746, 0.179],
      [s * 0.05, 1.982, 0.176],
      [s * 0.159, 1.909, 0.176],
      style === 0 ? '#496148' : '#d4cdbd'
    )
    quad(
      k,
      [s * 0.236, 1.269, 0.153],
      [s * 0.178, 1.298, 0.181],
      [s * 0.183, 1.747, 0.181],
      [s * 0.234, 1.831, 0.153],
      trousers ? '#866248' : '#b9b6a2'
    )
    if (trousers) {
      quad(
        k,
        [s * 0.013, 1.286, 0.184],
        [s * 0.222, 1.286, 0.166],
        [s * 0.26, 0.342, 0.152],
        [s * 0.051, 0.352, 0.178],
        s < 0 ? '#364c68' : '#475e73'
      )
      stroke(k, s * 0.192, 1.241, s * 0.099, 1.167, 0.191, 0.011, '#b3a383')
      face(k, s * 0.157, 0.359, 0.187, 0.212, 0.046, '#698194')
    } else {
      for (let j = 0; j < 5; j++) {
        const a = s * 0.044 * j,
          b = s * 0.044 * (j + 1)
        const z = j % 2 ? 0.15 : 0.19
        quad(
          k,
          [a, 1.29, 0.174],
          [b, 1.29, 0.174],
          [b * 1.57, 0.535, 0.34 - z],
          [a * 1.57, 0.535, z],
          j % 2 ? (style ? '#b17d5e' : '#70836d') : skirt
        )
      }
    }
  }
  if (trousers) for (let i = 0; i < 7; i++) face(k, 0, 1.344 + i * 0.066, 0.184, 0.385, 0.025, '#443b31')
  else if (style === 0)
    for (let i = 0; i < 7; i++) {
      face(k, i % 2 ? 0.084 : -0.094, 0.627 + i * 0.116, 0.194, 0.053, 0.059, white)
      face(k, i % 2 ? -0.161 : 0.151, 0.617 + i * 0.12, 0.194, 0.041, 0.051, '#536452')
    }
  face(k, 0, 1.297, 0.196, 0.453, 0.041, '#6b503d')
  face(k, 0, 1.297, 0.203, 0.063, 0.034, '#d8b775')
}

function entrance(k: Kit, x: number) {
  // Glazed leaf, metal kickplate, notices and a pull handle on the east.
  k.box(x, 1.368, 0.116, 1.333, 2.523, 0.05, 'glass:#424e44')
  face(k, x - 0.52, 0.566, 0.237, 0.225, 0.422, deep)
  for (let i = 0; i < 3; i++) face(k, x - 0.514, 0.652 - i * 0.055, 0.242, 0.164 - i * 0.021, 0.011, white)
  k.box(x, 0.147, 0.207, 1.347, 0.264, 0.081, white)
  k.box(x, 2.596, 0.207, 1.347, 0.105, 0.081, white)
  for (const y of [1.427, 1.786]) {
    for (const dx of [-0.352, 0.021]) {
      face(k, x + dx, y, 0.232, 0.228, 0.307, '#f2f0df')
      face(k, x + dx, y - 0.106, 0.239, 0.229, 0.079, green)
      for (let i = 0; i < 3; i++)
        face(k, x + dx, y + 0.077 - i * 0.034, 0.239, 0.152 - i * 0.018, 0.008, '#656557')
    }
  }
  oval(k, x + 0.29, 1.592, 0.243, 0.279, 0.295, green)
  face(k, x + 0.29, 1.596, 0.248, 0.179, 0.023, white)
  face(k, x + 0.29, 1.621, 0.249, 0.116, 0.009, white)
  k.box(x + 0.473, 1.322, 0.326, 0.034, 0.754, 0.034, steel)
  for (const y of [0.958, 1.683]) k.box(x + 0.473, y, 0.284, 0.038, 0.04, 0.088, steel)
}

// Simple white animal silhouettes on green, drawn here in shop coordinates.
function badge(k: Kit, x: number, y: number, z: number, r: number) {
  k.cyl(x, y, z - 0.007, r, r, 0.014, white, 16, Math.PI / 2)
  const p = (u: number, v: number): [number, number, number] => [x + u * r, y + v * r, z + 0.007]
  quad(k, p(-0.91, -0.076), p(-0.541, 0.326), p(0.375, 0.365), p(0.476, -0.294), green)
  k.tri(p(-0.524, 0.241), p(-0.407, 0.813), p(-0.061, 0.326), green)
  k.tri(p(-0.126, 0.252), p(0.138, 0.661), p(0.287, 0.215), green)
  quad(k, p(-0.217, -0.972), p(-0.124, 0.29), p(0.411, 0.143), p(0.673, -0.758), green)
  oval(k, x - 0.445 * r, y + 0.142 * r, z + 0.012, 0.156 * r, 0.163 * r, white, 7)
  for (let i = 0; i < 3; i++)
    stroke(
      k,
      x - 0.448 * r,
      y + (0.144 - i * 0.177) * r,
      x - (0.14 - i * 0.055) * r,
      y + (0.32 - i * 0.177) * r,
      z + 0.016,
      0.089 * r,
      white
    )
}

function shop(k: Kit, w: number) {
  const pitch = 1.635
  k.box(0, 3.181, 0.139, w, 1.026, 0.311, render)
  let left = -w / 2
  for (const side of [-1, 1]) {
    const center = (side * w) / 4
    k.box(center, 3.199, 0.341, 4.747, 0.684, 0.109, green)
    badge(k, center - 1.927, 3.199, 0.412, 0.274)
    k.sign(center + 0.292, 3.188, 0.424, 3.937, 0.641, 'woodgreen', 'transparent', white, 0, {
      font: 'Arial',
      weight: 800,
      height: 0.95,
      raised: true,
    })
    for (let i = 0; i < 3; i++) {
      const x = center + (i - 1) * pitch,
        door = side === 1 && i === 0
      const right = x - 0.709
      k.box((left + right) / 2, 1.296, 0.138, right - left, 2.747, 0.314, render)
      left = x + 0.709
      k.box(x, 1.407, 0.051, 1.424, 2.64, 0.077, 'shopWindow:#7d755f')
      for (const s of [-1, 1]) {
        face(k, x + 0.683 * s, 1.398, 0.237, 0.062, 2.564, white)
        face(k, x + 0.654 * s, 1.398, 0.233, 0.021, 2.555, '#8d8c80')
      }
      face(k, x, 2.631, 0.239, 1.388, 0.064, '#c6bfae')
      if (door) entrance(k, x)
      else {
        k.box(x, 0.066, 0.154, 1.443, 0.196, 0.349, render)
        k.box(x, 0.172, 0.147, 1.413, 0.045, 0.241, '#b4a688')
        face(k, x, 2.491, 0.121, 0.884, 0.032, '!#ffe3ad')
        if (side < 0 && i < 2) {
          // Short return dividers with the green lining visible behind
          // the western lights. Retain a view down the shop between them.
          face(k, x - 0.23, 0.637, 0.139, 0.88, 0.901, '#cdc9bb')
          face(k, x - 0.23, 1.795, 0.139, 0.88, 1.423, '#6b8533')
          for (let line = 0; line < 5; line++)
            face(k, x - 0.628, 1.129 + line * 0.233, 0.145, 0.023, 0.184, deep)
          face(k, x + 0.21, 1.788, 0.146, 0.017, 1.407, cream)
          face(k, x - 0.222, 1.077, 0.152, 0.91, 0.041, white)
          for (let j = 0; j < 5; j++) {
            const u = x - 0.419 + j * 0.108
            const height = 0.266 + 0.031 * ((j + i) % 3)
            face(k, u, 0.193 + height / 2, 0.179, 0.097, height, [cream, deep, '#a17352'][(j + 2 * i) % 3])
            face(k, u, 0.413, 0.185, 0.074, 0.028, white)
          }
        } else {
          k.at(x + (i === 2 && side > 0 ? -0.168 : 0), 0, 0, 0, () => outfit(k, side < 0 ? 0 : i))
          if (i === 1 && side > 0) {
            face(k, x - 0.472, 0.268, 0.178, 0.134, 0.147, '#976142')
            for (let j = -1; j < 2; j++)
              stroke(k, x - 0.463, 0.346, x - 0.46 + j * 0.085, 0.44 - j * j * 0.036, 0.18, 0.032, '#617745')
            for (const s of [-1, 1]) oval(k, x + s * 0.083, 0.237, 0.187, 0.152, 0.076, '#aa8358', 7)
          }
          if (i === 2 && side > 0) {
            face(k, x + 0.395, 1.795, 0.215, 0.408, 0.656, '#d4a256')
            face(k, x + 0.395, 1.59, 0.221, 0.408, 0.246, green)
            for (const s of [-1, 1]) {
              oval(k, x + 0.097 * s + 0.391, 1.923, 0.221, 0.13, 0.182, s === 1 ? '#976447' : '#604638')
              face(k, x + 0.097 * s + 0.391, 1.788, 0.225, 0.161, 0.137, s === 1 ? '#5f8781' : '#ab443a')
            }
            face(k, x + 0.395, 1.591, 0.226, 0.261, 0.011, white)
            for (const j of [0, 1])
              face(k, x + 0.414, 1.551 - j * 0.029, 0.226, 0.226 - j * 0.084, 0.013, '#e9cca1')
          }
        }
      }
      k.box(x, 1.397, 0.224, 1.341, 2.497, 0.012, 'plateGlass:#c4d4d2')
    }
  }
  k.box((left + w / 2) / 2, 1.296, 0.138, w / 2 - left, 2.747, 0.314, render)
  k.cyl(0, 1.63, 0.301, 0.249, 0.249, 0.018, '#404242', 16, Math.PI / 2)
  k.sign(0, 1.63, 0.319, 0.447, 0.154, '41 – 43', 'transparent', white, 0, { font: 'Georgia', height: 0.776 })
  k.box(0, 3.61, 0.691, 0.042, 0.046, 0.895, iron)
  k.box(0, 3.105, 0.723, 0.092, 0.702, 0.696, green)
  for (const s of [-1, 1]) {
    k.box(0, 3.527, 0.718 + s * 0.265, 0.038, 0.156, 0.043, iron)
    k.at(s * 0.052, 0, 0.723, (s * Math.PI) / 2, () => {
      badge(k, 0, 3.201, 0.008, 0.153)
      k.sign(0, 2.956, 0.009, 0.661, 0.121, 'woodgreen', 'transparent', white, 0, {
        font: 'Arial',
        height: 1.053,
      })
    })
  }
}

function sash(k: Kit, x: number, y: number, w: number, h: number, frame = paint) {
  twoLights(k, x, y, w, h, frame)
  const top = y + h / 2 + 0.039,
    base = y - h / 2
  k.box(x, top + 0.116, 0.043, w + 0.172, 0.23, 0.109, red)
  // The joints in the flat brick arches widen towards the top.
  for (let i = 0; i < 6; i++) {
    const a = ((i - 2.5) * (w + 0.089)) / 7
    const u = x + 1.135 * a
    k.tri([x + a, top, 0.103], [u - 0.01, top + 0.222, 0.103], [u + 0.01, top + 0.222, 0.103], '#c0a58c')
  }
  face(k, x, y, 0.019, w + 0.195, h + 0.076, '#92583f')
  k.box(x, base - 0.082, 0.083, w + 0.168, 0.094, 0.221, cream)
  k.box(x, base - 0.196, 0.032, w + 0.101, 0.143, 0.091, red)
}

// The two front gables rise from the eaves in the plane of the wall.
// One narrow sash to each, unlike the paired lights of the first floor.
// https://capturingcambridge.org/wp-content/uploads/2023/12/Mill-Road-North-Side.pdf#page=12
function gable(k: Kit, x: number, h: number) {
  k.at(x, h, 0, 0, () => {
    const run = 1.097,
      shoulder = 1.238,
      peak = 2.228
    k.box(0, 0.559, -0.082, 2 * run, 1.36, 0.187, wall)
    k.tri([-run, shoulder, 0.011], [run, shoulder, 0.011], [0, peak, 0.011], wall)
    sash(k, 0, 0.598, 0.951, 1.217)
    const pitch = Math.atan2(peak - shoulder, run)
    for (const s of [-1, 1]) {
      // The cheek butts into the rear face of the stock brickwork.
      const edge = run * s,
        reveal = -0.082 - 0.187 / 2
      k.tri([edge, 0.071, reveal], [edge, shoulder, reveal], [edge, shoulder, -2.284], slate, [
        [0, 0],
        [0, shoulder - 0.071],
        [2.284 + reveal, shoulder - 0.071],
      ])
      dormerSlope(k, edge, shoulder, peak, 0.157, -2.294, -4.082, slate)
      const a = -s * pitch
      k.box(edge / 2, 1.721, 0.103, 1.641, 0.127, 0.164, paint, 0, 0, a)
      k.box(edge / 2, 1.799, 0.146, 1.605, 0.066, 0.124, iron, 0, 0, a)
    }
    k.box(0, peak, -1.943, 0.122, 0.092, 4.231, '#94624b')
  })
}

// The October 2024 panorama shows the shop at the front of the gable. Beyond
// the render the paired lights and arched fanlight are on exposed brick.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=AI0aryZ3dT6NJ27QdEdw1g&heading=82&pitch=11
function mackenzie(k: Kit, w: number) {
  const shopWidth = 4.586,
    center = (w - shopWidth) / 2
  k.box(center + 0.087, 1.81, 0.062, shopWidth + 0.174, 3.766, 0.153, render)
  k.box(center, 3.215, 0.184, 3.39, 0.568, 0.106, green)
  badge(k, center - 1.364, 3.215, 0.243, 0.219)
  k.sign(center + 0.233, 3.207, 0.248, 2.877, 0.464, 'woodgreen', 'transparent', white, 0, {
    font: 'Arial',
    height: 0.96,
    raised: true,
  })
  for (const s of [-1, 1]) {
    const u = center + s * 0.93
    k.box(u, 1.427, 0.145, 1.437, 2.573, 0.057, '#918c78')
    k.box(u, 1.43, 0.18, 1.333, 2.472, 0.031, 'shopWindow:#8d8a71')
    k.box(u, 0.129, 0.16, 1.543, 0.095, 0.178, paint)
    face(k, u - 0.361, 1.816, 0.202, 0.589, 1.468, '#83984c')
    face(k, u - 0.361, 0.644, 0.202, 0.589, 0.866, '#d6cfc1')
    for (const j of [-1, 1]) face(k, u + j * 0.647, 1.411, 0.208, 0.042, 2.504, white)
  }
  k.sign(w / 2 - 1.145, 3.825, 0.053, 1.919, 0.197, 'MACKENZIE ROAD', white, '#302f2b', 0, {
    font: 'Arial',
    height: 0.893,
    border: true,
  })
  for (const x of [-3.831, -2.741, -0.953, 2.481]) sash(k, x, 5.139, 0.875, 1.715)
  for (const x of [-3.831, -2.741]) sash(k, x, 1.636, 0.875, 1.853, '#4e4c46')
  k.at(-0.955, 0, 0, 0, () => {
    // Closed double panel below the round head. No shop signs or
    // glazing carry across the change from render to stock brick.
    k.box(0, 1.163, 0.038, 1.233, 2.401, 0.114, '#393635')
    for (const s of [-1, 1]) {
      face(k, s * 0.274, 1.181, 0.103, 0.533, 2.254, '#7c8584')
      for (const y of [0.457, 1.169, 1.88]) {
        face(k, s * 0.274, y, 0.109, 0.4, 0.577, '#535e5e')
        face(k, s * 0.274, y, 0.116, 0.338, 0.512, '#858f8e')
      }
    }
    const arch = (i: number) => {
      const angle = (i * Math.PI) / 15,
        u = Math.cos(angle),
        v = Math.sin(angle)
      return (r: number): Point => [r * u, 2.389 + r * v, 0.096]
    }
    let prev = arch(0)
    for (let i = 0; i < 15; i++) {
      const next = arch(i + 1)
      k.tri([0, 2.389, 0.089], prev(0.59), next(0.59), '#514a42')
      quad(k, prev(0.593), prev(0.798), next(0.798), next(0.593), i % 2 ? '#985942' : '#b97456')
      // The bottom rail covers the horizontal spoke.
      if (i && i % 3 === 0) {
        const [x, y] = prev(0.582)
        stroke(k, 0, 2.389, x, y, 0.113, 0.021, cream)
      }
      prev = next
    }
    k.box(0, 2.365, 0.074, 1.28, 0.074, 0.12, cream)
  })
  k.cyl(-0.139, 3.333, 0.149, 0.054, 0.054, 6.754, iron, 8)
  k.box(-0.139, 6.711, 0.096, 0.126, 0.138, 0.231, iron)
  for (const y of [0.53, 3.23, 5.99]) k.box(-0.139, y, 0.11, 0.131, 0.053, 0.202, iron)
}

function avenue(k: Kit, w: number) {
  // Section 8.2 specifies a 1255 x 650 mm grille facing the cemetery.
  // https://democracy.cambridge.gov.uk/documents/s4986/11-0193-FUL%2041-43%20Mill%20Road.pdf
  k.box(-w / 2 + 2.305, 1.809, 0.062, 4.817, 3.768, 0.154, render)
  const x = w / 2 - 0.879
  k.box(x, 2.634, 0.041, 1.255, 0.65, 0.102, iron)
  for (let i = 0; i < 9; i++) {
    const y = 2.374 + i * 0.066
    profile(k, x, y, 0.149, 0.589, y + 0.051, 0.102, 0.589, '#a39880')
  }
  k.cyl(w / 2 - 0.128, 3.355, 0.078, 0.053, 0.053, 6.796, iron, 8)
  k.box(0, 0.215, 0.093, w, 0.487, 0.193, 'stock:#ada285')
}
const model: BuildingDetail = {
  id: 'w134912762',
  name: 'Woodgreen Charity Shop',
  aliases: ['Wood Green Charity Shop', 'Woodgreen Pets Charity', '41 Mill Road', '43 Mill Road', 'The Maples'],
  view: [1185.36, 339.71, 1196.4, 333.3, 4.2],
  wall,
  roof: slate,
  roofRise: 0,
  eaves: 6.79,
  extra(k, b, h) {
    // The survey tapers to the east. Keep both stacks inside the
    // shorter ridge, including the return facing the cemetery.
    const p = b.points
    rowRoof(k, { ...b, points: [p[0], p[1], p[4], p[5]] }, h, 'stock:#d4ac97', 2.66, [], 0)
  },
  facade(k, { a, w, h }) {
    if (near(a, 1191.6, 330.1)) {
      shop(k, w)
      stack(k, -4.72, h + 2.66, -4.721, wall, 3)
      stack(k, 3.941, h + 2.66, -4.178, wall, 3)
      for (const side of [-1, 1]) {
        const x = (side * w) / 4
        for (const s of [-1, 1]) sash(k, x + s * 0.592, 5.062, 0.997, 1.944)
        gable(k, x, h)
        k.cyl(side * (w / 2 - 0.146), h / 2, 0.329, 0.06, 0.06, h, iron, 8)
        for (const y of [0.359, 3.561, 6.491])
          k.box(side * (w / 2 - 0.146), y, 0.158, 0.143, 0.057, 0.396, iron)
        k.box(side * ((3 * w) / 8 + 0.523), h - 0.089, 0.126, w / 4 - 1.029, 0.138, 0.334, iron)
      }
      k.box(0, h - 0.089, 0.126, w / 2 - 2.112, 0.138, 0.334, iron)
    } else if (near(a, 1197.3, 322.4)) mackenzie(k, w)
    else if (near(a, 1201.2, 336.5)) avenue(k, w)
    else if (near(a, 1203, 325.9)) for (const x of [-1.65, 1.65]) sash(k, x, 5.02, 1.071, 1.815)
    return true
  },
}
export default model
