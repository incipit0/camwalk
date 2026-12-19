import type { Kit } from '../kit'
import { panel, quad, slates, strip } from '../regional/millPanels'
import type { BuildingDetail } from './types'

// The Leach showroom is lower than both neighbours. Use two storeys and
// a gabled attic in place of the 12.1 m sample on this narrow footprint.
// https://historicengland.org.uk/listing/the-list/list-entry/1469340
// https://www.geograph.org.uk/photo/7561311
// https://www.geograph.org.uk/photo/6094985
// https://saharalondon.com/pages/cambridge
const lime = 'plaster:#f9f5ed'
const cream = '#ebe5d1'
const shade = '#baad96'
const lead = '#484544'
const tile = 'slate:#c07d5a'
const sides = [-1, 1]

// The shield hangs on two short chains from the old wrought-iron bracket.
function bracket(k: Kit, x: number) {
  k.box(x, 4.788, 0.487, 0.037, 0.037, 0.984, cream)
  k.rod(x, 4.285, 0.019, x, 4.787, 0.524, 0.018, cream)
  for (const z of [0.516, 0.857]) k.box(x, 4.673, z, 0.017, 0.237, 0.017, shade)
  k.at(x, 4.294, 0.687, -Math.PI / 2, () => {
    const edge = [
      [0, 0.24],
      [0.159, 0.29],
      [0.283, 0.288],
      [0.319, 0.123],
      [0.31, -0.051],
      [0.232, -0.154],
      [0.093, -0.25],
      [0, -0.335],
    ]
    for (const s of sides) {
      for (let i = 1; i < edge.length; i++) {
        const [a, b] = edge[i - 1],
          [c, d] = edge[i]
        for (const z of [-0.027, 0.027]) k.tri([0, 0, z], [s * a, b, z], [s * c, d, z], cream)
        quad(k, [s * a, b, -0.027], [s * c, d, -0.027], [s * c, d, 0.027], [s * a, b, 0.027], shade)
      }
    }
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6,
        b = ((i + 1) * Math.PI) / 6
      strip(
        k,
        -0.559 + 0.1 * Math.cos(a),
        0.392 + 0.1 * Math.sin(a),
        -0.559 + 0.1 * Math.cos(b),
        0.392 + 0.1 * Math.sin(b),
        0,
        0.019,
        cream
      )
    }
  })
  for (const s of sides)
    k.sign(x + s * 0.033, 4.299, 0.687, 0.527, 0.155, 'Sahara', 'transparent', lead, (s * Math.PI) / 2, {
      font: 'cursive',
      weight: 400,
      border: false,
    })
}

// A segmental hood over the left door.
function entry(k: Kit, x: number) {
  k.box(x, 1.29, 0.029, 0.997, 2.566, 0.062, '#45342b')
  k.box(x, 1.141, 0.065, 0.875, 2.233, 0.047, 'wood:#8a6851')
  for (const s of sides) {
    for (const y of [0.506, 1.47]) {
      panel(k, x + s * 0.205, y, 0.096, 0.319, y < 1 ? 0.584 : 0.864, '#533d2e')
      panel(k, x + s * 0.205, y, 0.103, 0.262, y < 1 ? 0.524 : 0.8, '#785743')
    }
    k.box(x + s * 0.491, 1.236, 0.133, 0.094, 2.477, 0.281, cream)
  }
  k.box(x, 0.039, 0.136, 0.943, 0.073, 0.293, 'stone:#afa594')
  k.box(x + 0.152, 0.933, 0.129, 0.225, 0.061, 0.084, 'metal:#bb9667')
  k.ball(x + 0.383, 1.066, 0.127, 0.037, 0.037, 0.052, 'metal:#dec28a')
  k.box(x, 2.353, 0.099, 0.871, 0.161, 0.021, 'glass:#686158')
  k.box(x, 2.506, 0.154, 1.067, 0.119, 0.342, cream)
  for (let i = -5; i <= 5; i++) {
    const a = i * 0.146
    k.box(x + Math.sin(a) * 0.638, 2.033 + Math.cos(a) * 0.638, 0.197, 0.107, 0.222, 0.389, shade, 0, 0, -a)
    k.box(x + Math.sin(a) * 0.748, 2.033 + Math.cos(a) * 0.748, 0.218, 0.115, 0.068, 0.457, cream, 0, 0, -a)
  }
  bracket(k, x)
}

// Keep the glass out in front of the garment rail so the stock moves
// behind the six narrow lights as the camera passes.
function shop(k: Kit, centre: number) {
  const span = 2.998
  k.box(centre, 1.386, 0.032, span, 1.843, 0.045, 'shopWindow:#cfb89c')
  k.box(centre, 0.239, 0.151, span, 0.456, 0.295, '#e1dccb')
  for (let course = 1; course < 6; course++) {
    panel(k, centre, course * 0.074, 0.302, span, 0.006, '#c8c1b0')
    for (let joint = 0; joint < 13; joint++)
      panel(
        k,
        centre - 1.415 + joint * 0.221 + (course % 2) * 0.111,
        course * 0.074 - 0.037,
        0.302,
        0.005,
        0.068,
        '#c8c1b0'
      )
  }
  k.box(centre, 0.468, 0.177, span, 0.069, 0.362, cream)
  k.box(centre, 1.964, 0.132, span - 0.18, 0.023, 0.026, lead)
  for (const [i, colour] of ['#ac3e36', '#5c5948', '#c8bc68', '#a69986', '#4b625f'].entries()) {
    const x = centre + (i - 2) * 0.57
    const base = 0.643 + (i % 3) * 0.118
    const d = 0.16 + (i % 2) * 0.049
    k.rod(x, 1.964, 0.132, x, 1.807, d, 0.01, lead)
    k.box(x, 1.639, d, 0.343, 0.339, 0.11, colour)
    for (const s of sides) {
      k.box(x + s * 0.208, 1.538, d, 0.113, 0.49, 0.093, colour, 0, 0, s * 0.231)
      quad(
        k,
        [x, base, d + 0.103],
        [x + s * 0.258, base, d],
        [x + s * 0.164, 1.477, d + 0.054],
        [x, 1.477, d + 0.056],
        colour
      )
    }
  }
  k.box(centre, 1.391, 0.318, span, 1.8, 0.01, 'plateGlass:#d2d9db')
  for (let i = -3; i <= 3; i++) {
    const x = centre + (i * span) / 6
    k.box(x, 1.389, 0.329, 0.054, 1.819, 0.071, cream)
    if (i < 3) panel(k, x + span / 12, 1.389, 0.33, 0.011, 1.805, lead)
  }
  for (let i = 1; i < 8; i++) panel(k, centre, 0.488 + i * 0.225, 0.331, span, 0.012, lead)
  k.box(centre, 1.855, 0.339, span, 0.052, 0.054, cream)
  for (const s of sides) {
    const x = centre + s * (span / 2 + 0.086)
    k.box(x, 1.194, 0.17, 0.192, 2.364, 0.341, cream)
    for (const offset of [-0.058, 0.058]) k.box(x + offset, 1.412, 0.349, 0.056, 1.796, 0.066, '#f5efdd')
  }
  k.box(centre, 2.478, 0.159, span + 0.362, 0.357, 0.333, cream)
  for (const y of [2.315, 2.662]) k.box(centre, y, 0.193, span + 0.372, 0.062, 0.397, '#f5eedb')
  k.sign(centre - 1.013, 2.487, 0.335, 0.708, 0.19, 'Sahara', 'transparent', lead, 0, {
    font: 'cursive',
    weight: 400,
    border: false,
  })
}

// Fleur-de-lys on the pargetted wall. Three low relief leaves share
// the same matte mesh as the glazing bars, without a separate texture.
function pargetting(k: Kit) {
  for (const x of [-1.797, -1.398, -0.999, 1.477, 1.886]) {
    for (let i = 0; i < 5; i++) {
      const y = 3.162 + i * 0.454
      for (const s of sides) {
        k.tri([x, y - 0.061, 0.041], [x, y + 0.176, 0.013], [x + s * 0.041, y + 0.082, 0.012], cream)
        k.tri(
          [x, y - 0.066, 0.041],
          [x + s * 0.123, y + 0.023, 0.012],
          [x + s * 0.072, y + 0.065, 0.023],
          '#e2dacc'
        )
      }
      panel(k, x, y - 0.048, 0.045, 0.135, 0.024, cream)
    }
  }
}

function oriel(k: Kit) {
  for (const [y, w, d, tint] of [
    [2.72, 1.327, 0.275, shade],
    [2.817, 1.536, 0.382, cream],
    [2.912, 1.67, 0.461, shade],
    [3.014, 1.798, 0.536, cream],
    [4.816, 1.831, 0.552, cream],
  ] as const)
    k.box(0, y, d / 2, w, 0.102, d, tint)
  k.box(0, 3.903, 0.232, 1.698, 1.724, 0.485, 'glass:#787062')
  for (const s of sides) {
    for (const z of [0.077, 0.451]) k.box(s * 0.83, 3.9, z, 0.081, 1.787, 0.104, cream)
    k.box(s * 0.278, 3.9, 0.48, 0.071, 1.767, 0.1, cream)
  }
  for (let i = -1; i <= 1; i++)
    for (const s of sides) panel(k, i * 0.554 + s * 0.086, 3.901, 0.48, 0.013, 1.671, lead)
  for (let i = -3; i <= 3; i++) panel(k, 0, 3.901 + i * 0.217, 0.482, 1.618, 0.013, lead)
  k.box(0, 5.115, 0.204, 1.727, 0.504, 0.501, lime)
  for (let i = -2; i <= 2; i++) k.box(i * 0.41, 5.116, 0.463, 0.035, 0.481, 0.053, cream)
  k.box(0, 5.421, 0.201, 1.822, 0.091, 0.606, lead)
  // The dormer sits slightly back from the oriel and joins the main roof.
  k.box(0, 6.013, -0.723, 1.62, 1.163, 1.95, lime)
  k.tri([-0.811, 6.594, 0.25], [0.811, 6.594, 0.25], [0, 7.389, 0.25], lime)
  for (const s of sides) {
    const u = s * 0.977
    slates(k, [u, 6.442, 0.374], [u, 6.442, -1.842], [0, 7.43, -2.48], tile, [0, 7.43, 0.374])
    k.box(s * 0.479, 6.895, 0.352, 1.377, 0.12, 0.091, cream, 0, 0, -s * 0.781)
    k.box(s * 0.219, 6.017, 0.28, 0.419, 1.066, 0.07, 'leaded:#584d45')
    k.box(s * 0.464, 6.014, 0.291, 0.069, 1.102, 0.103, cream)
  }
  k.box(0, 6.016, 0.301, 0.046, 1.104, 0.075, cream)
  k.box(0, 7.427, 0.351, 0.072, 0.619, 0.084, cream)
  k.box(0, 7.651, 0.355, 0.169, 0.059, 0.086, cream)
}

export default {
  id: 'w1080560696',
  name: 'Sahara',
  aliases: ['3 St Mary’s Passage'],
  view: [49.32, -123.56, 50.08, -119.22, 2.3009],
  eaves: 5.58,
  wall: lime,
  roof: tile,
  roofRise: 0,
  extra(k, { points: [a, b, c, d] }, h) {
    // Model the steep clay pitch over the front rooms. Return to the
    // eave at the back, staying inside the skewed shared party walls.
    const ridge = (p: number[], q: number[]): [number, number, number] => [
      p[0] + (q[0] - p[0]) * 0.27,
      h + 2.275,
      p[1] + (q[1] - p[1]) * 0.27,
    ]
    const l = ridge(a, d),
      r = ridge(b, c)
    slates(k, [a[0], h, a[1]], [b[0], h, b[1]], r, tile, l)
    slates(k, [d[0], h, d[1]], [c[0], h, c[1]], r, tile, l)
  },
  facade(k, { w, yaw }) {
    // Leave the two party walls blank. Use the usual windows on the back.
    const facing = Math.cos(yaw)
    if (Math.abs(facing) < 0.9) return true
    if (facing > 0) return false
    entry(k, -w / 2 + 0.579)
    shop(k, 0.447)
    pargetting(k)
    k.at(0.295, 0, 0, 0, () => oriel(k))
    for (const s of sides) {
      const x = s < 0 ? -1.401 : 1.667
      const width = s < 0 ? 1.513 : 0.958
      k.box(x, 5.523, 0.123, width, 0.091, 0.286, lead)
      for (let i = -3; i <= 3; i++) k.box(x + (i * width) / 7, 5.423, 0.115, 0.06, 0.121, 0.164, cream)
    }
    return true
  },
} satisfies BuildingDetail
