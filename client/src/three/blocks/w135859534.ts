import type { Vec2 } from '../../geo'
import { type Kit, terrain } from '../kit'
import { aluminium, charcoal, leisureSquare, wayfinding } from '../regional/junction'
import { disc, jamb, panel, ribs, sheet, shelf, sliders } from '../regional/leisureFacades'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Distances along the plaza façade start at the north corner. The first
// portal still meets path w587712632 at 38.8 m.
// https://www.junction.co.uk/wp-content/uploads/2024/06/TAFF-Visual-Story-2024.pdf#page=2
// https://commons.wikimedia.org/wiki/File:Cambridge_Leisure_Park_-_geograph.org.uk_-_7646199.jpg
const chalk = '#e6e3df',
  cream = '#d4d1c6'
const sage = '#769684',
  dark = '#202426'
const masonry = 'stock:#e1cfb5'
const steel = 'metal:#65757a'
const top = 16.72
const atriumEnd = 61.3
// The parapet lettering sits over 13 m above the eye-level cameras.
const parapetSign = { ...wayfinding, pixelsPerMetre: 96 }

// The blue lettering sits beside the cinema name on the west and below
// it on the north. Use cut metal strokes in the existing face batch.
function imax(k: Kit, x: number, y: number, z: number, w: number, h: number) {
  const point = (u: number, v: number): [number, number, number] => [x + (u - 0.5) * w, y + (v - 0.5) * h, z]
  const stroke = (a: number, b: number, c: number, d: number, lo = 0, hi = 1) => {
    sheet(k, point(a, lo), point(b, lo), point(d, hi), point(c, hi), '#126ac1')
  }
  stroke(0, 0.073, 0, 0.073)
  stroke(0.105, 0.171, 0.105, 0.171)
  stroke(0.334, 0.401, 0.334, 0.401)
  stroke(0.219, 0.257, 0.146, 0.199)
  stroke(0.257, 0.291, 0.303, 0.367)
  stroke(0.415, 0.493, 0.526, 0.582)
  stroke(0.636, 0.721, 0.582, 0.604)
  stroke(0.491, 0.636, 0.51, 0.624, 0.192, 0.394)
  stroke(0.709, 0.793, 0.906, 0.991)
  stroke(0.91, 1, 0.712, 0.796)
}

function light(k: Kit, north = false) {
  const x = north ? 8.643 : 6.063
  k.sign(x, north ? 15.598 : 15.579, 0.251, 6.174, 1.694, 'thelight', 'transparent', '#f3efe3', 0, {
    ...parapetSign,
    weight: 400,
    height: 1.186,
    tracking: -0.065,
    raised: true,
  })
  if (north) imax(k, x, 14.148, 0.258, 4.942, 0.927)
  else imax(k, 12.412, 15.507, 0.258, 5.49, 1.012)
}

// The stair rises to the right behind the glazing. Individual treads
// sit between the silver skirt and the continuous black handrail.
function escalator(k: Kit) {
  const l = 50.712,
    r = 60.94
  const slope = (y: number, h: number, z: number, c: string) =>
    sheet(k, [l, y, z], [r, y + 5.768, z], [r, y + 5.768 + h, z], [l, y + h, z], c)
  slope(-0.918, 1.124, 0.224, '#b2b7b3')
  slope(-0.891, 0.162, 0.235, steel)
  slope(0.29, 0.684, 0.248, '#68858c')
  for (let i = 0; i < 27; i++) {
    const x = l + ((i + 0.5) * (r - l)) / 27
    const y = 0.226 + (i * 5.768) / 27
    panel(k, x, y, 0.259, 0.379, 0.113, '#373d3e')
    panel(k, x, y + 0.068, 0.27, 0.379, 0.035, aluminium)
  }
  slope(0.011, 0.179, 0.284, aluminium)
  slope(0.943, 0.079, 0.284, dark)
  for (const [x, y] of [
    [l, 0.982],
    [r, 6.75],
  ]) {
    panel(k, x, y, 0.283, 0.641, 0.075, dark)
    disc(k, x - 0.339, y, 0.295, 0.057, dark)
  }
}

function portal(k: Kit, x: number) {
  panel(k, x, 1.426, 0.51, 4.934, 2.948, '#283339')
  panel(k, x, 1.176, 0.52, 3.187, 2.213, '#514b46')
  for (const s of [-1, 1]) {
    panel(k, x + s * 1.566, 1.292, 0.54, 0.898, 2.594, cream)
    k.box(x + s * 0.769, 1.12, 0.548, 1.42, 1.839, 0.008, 'glass:#17323a')
    for (const y of [1.323, 1.935]) panel(k, x + s * 0.683, y, 0.565, 0.623, 0.042, '!#e7c398')
    k.box(x + s * 2.403, 1.485, 0.852, 0.294, 3.046, 0.756, sage)
    jamb(k, x + s * 2.205, 1.428, 2.921, 0.523, 1.202, '#5d786c')
    panel(k, x + s * 2.395, 1.564, 1.241, 0.218, 0.307, steel)
    disc(k, x + s * 2.395, 1.596, 1.25, 0.064, '#e3e9e3')
    for (const y of [1.48, 1.512]) panel(k, x + s * 2.395, y, 1.253, 0.148, 0.015, cream)
  }
  sliders(k, x, 0.673, 4.234)
  for (const s of [-1, 1]) {
    k.box(x + s * 2.155, 1.453, 0.656, 0.109, 2.936, 0.149, aluminium)
    panel(k, x + s * 0.626, 2.604, 0.711, 0.129, 0.043, '!#fff1d8')
  }
  k.box(x, 2.751, 0.662, 4.357, 0.231, 0.167, aluminium)
  k.box(x, 3.018, 0.841, 5.141, 0.332, 0.803, sage)
  panel(k, x, 3.16, 1.251, 5.145, 0.047, '#96b39e')
  k.box(x, 2.887, 0.853, 0.372, 0.107, 0.142, charcoal)
}

// The 2004 photograph gives the section of the balcony behind the later
// green portals. The 2020 lobby view shows the cream columns and slats.
// https://cambridge2000.com/cambridge2000/html/2004/P52715042.html
// https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgIDq7ZfoZw&heading=241&pitch=11
function lobby(k: Kit) {
  const bay = 2.1,
    mid = 47.65
  k.box(mid, 7.085, 0.027, 27.3, 14.239, 0.012, 'glass:#728e93')
  k.box(mid, 2.668, 0.048, 27.295, 5.414, 0.012, 'glass:#33494f')
  k.box(mid, 8.469, 0.062, 27.299, 4.059, 0.012, 'glass:#4b6972')
  panel(k, mid, 5.575, 0.086, 27.3, 1.03, '#9ea7a5')
  k.box(mid, 6.613, 0.095, 27.277, 0.925, 0.012, 'glass:#607879')
  for (const y of [5.082, 6.058, 7.174]) panel(k, mid, y, 0.109, 27.287, 0.089, steel)
  for (let j = 0; j < 22; j++) {
    const x = 34.381 + j * 1.241
    panel(k, x, 6.597, 0.119, 0.042, 1.119, aluminium)
    if (j % 3 !== 1) panel(k, x + 0.27, 9.447, 0.119, 0.132, 0.066, '!#f2dfbf')
    for (const dx of [0.159, 0.384]) panel(k, x + dx, 13.478, 0.119, 0.136, 0.052, '!#fff2d7')
  }
  for (let i = 0; i < 5; i++) {
    const x = 34.237 + i * 3 * bay
    k.cyl(x, 9.719, 0.217, 0.179, 0.179, 8.864, cream, 10)
    if (x < 50) k.cyl(x, 2.653, 0.217, 0.179, 0.179, 5.389, '#858a85', 10)
  }
  escalator(k)
  k.box(mid, 7.036, 0.435, 27.288, 14.133, 0.037, 'plateGlass:#9db3b9')
  for (let i = 0; i <= 13; i++) {
    const x = 34 + i * bay
    k.box(x, 7.05, 0.469, 0.068, 14.18, 0.097, aluminium)
    for (let row = 1; row < 7; row++) {
      const y = row * 2.02
      // One clamp at each transom, with the steel mullion behind it.
      k.box(x, y, 0.53, 0.188, 0.121, 0.055, steel)
    }
  }
  for (let row = 1; row <= 7; row++) k.box(mid, row * 2.02, 0.476, 27.282, 0.057, 0.091, aluminium)
  k.box(mid, 14.314, 0.317, 27.378, 0.331, 0.896, charcoal)
  k.box(mid, 14.456, 0.462, 27.427, 0.096, 0.728, steel)
  for (const x of [38.8, 44.12, 56.65]) portal(k, x)
  k.sign(38.629, 2.088, 0.58, 1.916, 0.373, 'tenpin', 'transparent', '#ba3739', 0, {
    ...wayfinding,
    weight: 600,
    height: 1.174,
  })
  panel(k, 38.8, 2.106, 0.571, 2.801, 0.452, '#d5d0c1')
  k.box(41.46, 3.591, 0.815, 10.725, 0.799, 0.641, '#141b21')
  for (let i = 0; i < 6; i++) k.box(41.46, 3.235 + i * 0.143, 1.169, 10.711, 0.041, 0.114, charcoal)
  for (const x of [37.702, 39.514, 40.564, 42.541]) k.box(x, 4.112, 1.106, 0.048, 0.351, 0.049, charcoal)
  k.sign(38.758, 4.303, 1.152, 2.717, 0.63, 'thelight', 'transparent', '#f1e7d8', 0, {
    ...wayfinding,
    weight: 400,
    height: 1.127,
    tracking: -0.05,
  })
  imax(k, 41.541, 4.263, 1.143, 2.212, 0.373)
}

// Counter, menu panels, tiled band and tables behind the glazing. Keep
// the displays behind the existing central pair of doors.
function burgerCounter(k: Kit, x: number, w: number) {
  const span = w - 0.273
  k.box(x, 1.914, 0.061, span, 3.887, 0.012, 'glass:#445056')
  panel(k, x, 1.447, 0.084, span, 1.636, '#999285')
  panel(k, x, 1.579, 0.099, span, 0.477, '#933431')
  panel(k, x, 0.552, 0.105, 6.633, 1.101, '#65443a')
  panel(k, x, 1.108, 0.121, 6.794, 0.126, aluminium)
  for (let i = 0; i < 5; i++) {
    const u = x + (i - 2) * 1.468
    panel(k, u, 2.019, 0.132, 1.388, 0.936, '#403937')
    panel(k, u, 2.019, 0.145, 1.252, 0.804, i === 4 ? '#ba3832' : '#d9c6a3')
    for (let j = 0; j < 5; j++)
      panel(k, u, 1.761 + 0.123 * j, 0.154, 0.845 + (j % 3) * 0.102, 0.052, j === 4 ? '#b03f3b' : '#8b7664')
    panel(k, u, 3.335, 0.094, 0.954, 0.062, '!#fff0d7')
    panel(k, u, 2.974, 0.132, 0.739, 0.051, '!#eedfc4')
  }
  panel(k, x, 2.699, 0.128, span, 0.163, '#b53030')
  for (const s of [-1, 1]) {
    for (let j = 0; j < 9; j++) {
      const u = x + s * (3.913 + j * 0.144)
      panel(k, u, 1.505 + (j % 2) * 0.146, 0.14, 0.142, 0.142, '#eadccc')
    }
    for (const j of [0, 1]) {
      const u = x + s * (2.324 + j * 1.886)
      panel(k, u, 0.511, 0.157, 0.078, 0.825, '#282725')
      panel(k, u, 0.83, 0.161, 1.036, 0.089, '#876549')
      for (const a of [-1, 1]) {
        panel(k, u + a * 0.632, 0.531, 0.174, 0.353, 0.409, '#6b4935')
        panel(k, u + a * 0.634, 0.72, 0.182, 0.405, 0.104, '#232727')
      }
    }
  }
  k.box(x, 1.924, 0.202, span, 3.907, 0.022, 'plateGlass:#7693a2')
}

// The restaurant windows read as dark rooms behind the pendant lamps.
// Keep low tables to either side of the sliding doors. Furniture and
// finishes are representative of the restaurants around the square.
// https://commons.wikimedia.org/wiki/File:Cambridge_Leisure_Park_-_geograph.org.uk_-_7646199.jpg
// https://commons.wikimedia.org/wiki/File:Cambridge_Leisure_Park_-_geograph.org.uk_-_7176770.jpg
function diningRoom(k: Kit, x: number, w: number, kind: 'grill' | 'dining' | 'noodles') {
  const width = (w - 3.502) / 2
  const wood = kind === 'grill' ? '#b97b48' : kind === 'noodles' ? '#cca878' : '#a57e5d'
  const bench = kind === 'grill' ? '#733f32' : kind === 'noodles' ? '#67503a' : '#44504a'
  // Dark bronze and charcoal backing panes catch the reflected sky
  // between the lamps, tables and the entrance glazing.
  k.box(x, 1.855, 0.059, w - 0.369, 3.747, 0.012, 'glass:#614a3a')
  k.box(x, 1.206, 0.081, 2.409, 2.468, 0.012, 'glass:#26353a')
  for (const s of [-1, 1]) {
    const u = x + s * (1.491 + width / 2)
    // The open kitchen has a longer pass. In the smaller dining rooms
    // leave a framed print and shaded lamp on the opposite wall.
    if (kind === 'noodles' || s === (x < 85 ? -1 : 1)) {
      const pass = u + s * (kind === 'grill' ? 0.49 : -0.458)
      panel(k, pass, 1.722, 0.092, 2.238, 1.041, '#604739')
      panel(k, pass, 2.114, 0.121, 1.867, 0.039, '!#eab875')
      panel(k, pass, 1.297, 0.132, 2.371, 0.113, wood)
      // Stacks of dishes on the serving counter.
      for (const [j, h] of [0.157, 0.231, 0.086].entries())
        panel(k, pass + s * (0.086 + j * 0.338), 1.352 + h / 2, 0.139, 0.281, h, '#c0ad91')
    } else {
      const frame = u + s * 0.643
      panel(k, frame, 1.818, 0.094, 0.852, 1.021, '#b99d75')
      panel(k, frame, 1.831, 0.116, 0.726, 0.862, bench)
      panel(k, frame, 1.953, 0.122, 0.445, 0.239, wood)
      panel(k, frame, 1.631, 0.127, 0.381, 0.052, '#d1b88a')
      panel(k, frame - s * 1.874, 1.907, 0.126, 0.222, 0.158, '!#e2aa72')
    }
    panel(k, u, 0.693, 0.159, width, 0.732, bench)
    panel(k, u, 1.054, 0.171, width, 0.056, wood)
    for (const end of [-1, 1]) {
      const table = u + end * width * 0.243
      panel(k, table, 0.472, 0.186, 0.088, 0.554, charcoal)
      k.box(table, 0.753, 0.196, kind === 'noodles' ? 1.636 : 1.061, 0.092, 0.046, wood)
      panel(k, table + end * 0.684, 0.519, 0.235, 0.347, 0.514, '#392e28')
    }
  }
  k.box(x, 1.918, 0.265, w - 0.369, 3.897, 0.019, 'plateGlass:#77929c')
}

function restaurant(k: Kit, x: number, w: number, kind: 'grill' | 'burger' | 'dining' | 'noodles') {
  const l = x - w / 2
  panel(k, x, 2.662, 0.042, w + 0.034, 5.428, '#24282b')
  if (kind === 'burger') burgerCounter(k, x, w)
  else diningRoom(k, x, w, kind)
  for (const s of [-1, 1]) {
    for (const j of [1, 2, 3]) {
      const u = x + s * (1.274 + ((w / 2 - 1.53) * (j - 1)) / 2)
      k.box(u, 1.968, 0.244, 0.079, 3.989, 0.174, kind === 'grill' ? aluminium : steel)
      if (j < 3) {
        const d = u + s * 0.662
        panel(k, d, 3.418, 0.209, 0.038, 0.875, charcoal)
        panel(k, d, 2.966, 0.222, 0.237, 0.126, '#51483e')
        panel(k, d, 2.898, 0.231, 0.205, 0.045, '!#f6cb92')
      }
    }
    const centre = x + (s * (w + 2.491)) / 4
    const sill = (w - 2.458) / 2
    panel(k, centre, 0.133, 0.322, sill, 0.286, steel)
    shelf(k, centre, 0.276, sill, 0.152, 0.322, steel)
  }
  k.box(x, 2.513, 0.237, w, 0.096, 0.169, steel)
  k.box(x, 3.819, 0.237, w, 0.143, 0.184, steel)
  sliders(k, x, 0.306, 2.326, kind === 'burger' ? aluminium : charcoal)
  for (const s of [-1, 1]) k.box(x + s * 0.132, 1.151, 0.439, 0.036, 0.922, 0.069, aluminium)
  if (kind === 'grill') {
    // Warm slats under the large screen and the two diagonal battens
    // making each elongated diamond on the Nando's fascia.
    for (let j = 0; j < 13; j++)
      panel(k, x, 3.934 + j * 0.092, 0.356, w - 0.119, 0.086, ['#925c40', '#ab7652', '#bc8965'][j % 3])
    const step = (w - 0.194) / 4
    for (let j = 0; j < 4; j++) {
      const a = l + 0.097 + j * step,
        b = a + step
      sheet(k, [a, 3.901, 0.395], [b, 4.965, 0.395], [b, 5.057, 0.395], [a, 3.993, 0.395], '#302d2c')
      sheet(k, [a, 4.948, 0.414], [b, 3.899, 0.414], [b, 3.982, 0.414], [a, 5.031, 0.414], '#cc663a')
    }
    for (const y of [3.864, 5.104]) k.box(x, y, 0.373, w - 0.036, 0.075, 0.192, charcoal)
  } else if (kind === 'burger') {
    panel(k, x, 3.732, 0.262, w - 0.092, 0.095, '!#ffeed6')
    // Poster sleeves over the entrance and a pair of notice boards.
    for (const s of [-1, 1]) {
      const u = x + s * 2.556
      panel(k, u, 3.158, 0.212, 1.182, 0.528, '#e1e1d8')
      panel(k, u, 3.158, 0.224, 1.068, 0.406, '#424952')
      for (const dy of [-0.06, 0.043]) panel(k, u, 3.158 + dy, 0.235, 0.711, 0.045, '#d7d4cd')
    }
  } else if (x < 104) {
    const a = l + 0.407,
      b = l + w - 0.407,
      colour = x < 85 ? '#7f493b' : '#242627'
    sheet(k, [a, 3.769, 0.32], [b, 3.769, 0.32], [b, 3.128, 1.083], [a, 3.128, 1.083], colour)
    panel(k, x, 3.032, 1.083, b - a, 0.197, colour)
    for (const u of [a, b]) {
      k.tri([u, 3.769, 0.32], [u, 3.128, 1.083], [u, 3.128, 0.32], colour)
      shelf(k, u, 3.091, 0.053, 0.19, 1.084, charcoal)
    }
    if (kind === 'noodles') {
      k.box(x, 5.193, 1.035, w + 0.237, 1.082, 0.117, '#25282b')
      k.sign(x, 5.158, 1.119, 4.255, 0.862, 'wagamama', 'transparent', '#f2efe9', 0, {
        ...wayfinding,
        height: 1.016,
      })
      const star = (j: number): [number, number, number] => [
        x + 0.161 + Math.sin((j * Math.PI) / 5) * (j % 2 ? 0.059 : 0.145),
        5.576 + Math.cos((j * Math.PI) / 5) * (j % 2 ? 0.059 : 0.145),
        1.132,
      ]
      for (let j = 0; j < 10; j++) k.tri([x + 0.161, 5.576, 1.132], star(j), star(j + 1), '#b72a26')
    }
  }
}

// The long window over Five Guys has three rows of lights and a visible
// spiral stair. Cream columns continue up from the restaurant through it.
// https://commons.wikimedia.org/wiki/File:Five_Guys,_Cambridge_Leisure_Park_-_geograph.org.uk_-_7651180.jpg
// https://commons.wikimedia.org/wiki/File:Cambridge_Leisure_Park_-_geograph.org.uk_-_7176770.jpg
function gym(k: Kit) {
  const l = atriumEnd,
    w = 21.238,
    mid = l + w / 2
  k.box(mid, 7.968, 0.062, w, 4.55, 0.012, 'glass:#667f88')
  panel(k, mid, 9.565, 0.104, w, 1.376, '#b7b9b3')
  panel(k, mid, 5.879, 0.115, w, 0.509, '#54676b')
  for (let i = 0; i < 10; i++) panel(k, mid + 6.776, 6.683 + i * 0.135, 0.127, 6.242, 0.076, '#885c3e')
  panel(k, 66.958, 7.973, 0.148, 0.156, 4.48, cream)
  for (let i = 0; i < 23; i++) {
    const x = 66.958 + 0.833 * Math.cos(i * 0.394),
      y = 5.859 + i * 0.183
    panel(k, x, y, 0.181 + i * 0.003, 2 * Math.abs(66.958 - x) + 0.055, 0.089, '#c1c4c4')
    if (i > 18) continue
    const a = 2 * x - 66.958,
      b = 66.958 + 1.666 * Math.cos((i + 1) * 0.394)
    panel(k, a, y + 0.418, 0.18, 0.049, 0.833, steel)
    sheet(
      k,
      [a, y + 0.813, 0.259],
      [b, y + 0.996, 0.259],
      [b, y + 1.063, 0.259],
      [a, y + 0.88, 0.259],
      aluminium
    )
  }
  for (let i = 0; i < 12; i++) {
    const x = l + ((i + 0.5) * w) / 12
    panel(k, x, 9.632, 0.157, 0.163, 0.073, '!#f9ebca')
  }
  k.box(mid, 7.953, 0.353, w, 4.579, 0.046, 'plateGlass:#91a6af')
  for (let i = 0; i <= 12; i++) k.box(l + (w * i) / 12, 7.953, 0.389, 0.081, 4.547, 0.131, steel)
  for (let i = 0; i <= 3; i++) k.box(mid, 5.687 + i * 1.514, 0.407, w, 0.087, 0.114, steel)
  panel(k, 64.742, 7.919, 0.284, 3.337, 0.932, '#282e33')
  disc(k, 63.495, 7.92, 0.301, 0.22, '#49abb3')
  k.sign(65.012, 7.921, 0.309, 2.458, 0.597, 'PUREGYM', 'transparent', '#deded7', 0, wayfinding)
  for (const x of [61.716, 69.356, 75.883]) k.cyl(x, 5.08, 0.71, 0.255, 0.255, 10.286, cream, 10)
  shelf(k, mid, 10.206, w, 0.031, 1.036, cream)
  k.box(67.486, 5.096, 0.831, 12.49, 1.316, 0.449, '#a62128')
  k.sign(67.477, 5.108, 1.076, 8.811, 1.103, 'FIVE GUYS', 'transparent', '#fffcf3', 0, {
    ...wayfinding,
    weight: 900,
    height: 1.128,
    raised: true,
  })
}

// The restaurant windows are recessed in square openings. Programme
// signs follow the photographed frontages south of the gym.
// https://commons.wikimedia.org/wiki/File:Wagamama,_Cambridge_Leisure_Park_-_geograph.org.uk_-_7274969.jpg
// https://ninesrestaurant.co.uk/location/cambridge/
// https://www.cambridgeleisure.co.uk/en/eat-listing/bella-italia
function southWing(k: Kit, w: number) {
  const span = w - atriumEnd,
    mid = atriumEnd + span / 2
  const pitch = span / 5
  for (let i = 0; i < 5; i++) {
    const x = atriumEnd + (i + 0.5) * pitch
    restaurant(k, x, pitch, i === 0 ? 'burger' : i === 2 ? 'noodles' : 'dining')
    if (i > 1) k.cyl(x - pitch / 2 + 0.188, 2.588, 0.688, 0.278, 0.278, 5.317, cream, 10)
  }
  // The south screen has a deep rectangular cut-out. Stop its lower
  // edge at the glazed reveal instead of placing glass on a white wall.
  k.box(mid, (top + 10.231) / 2, 0.489, span, top - 10.231, 1.063, chalk)
  for (const [l, r] of [
    [82.538, 95.19],
    [99.69, 106.07],
    [110.57, w],
  ]) {
    k.box((l + r) / 2, 7.961, 0.476, r - l, 4.542, 1.082, chalk)
  }
  k.box(mid, 5.147, 0.473, span + 0.038, 1.075, 1.066, cream)
  for (let i = 1; i < 9; i++) panel(k, atriumEnd + (i * span) / 9, 13.465, 1.031, 0.018, 6.426, '#d5d0c9')
  panel(k, mid, 10.259, 1.037, span, 0.047, '#d1ccc4')
  gym(k)
  for (const p of [97.44, 108.32]) {
    k.box(p, 7.974, 0.073, 4.497, 4.516, 0.012, 'glass:#6e8b98')
    for (const dx of [-2.214, 0, 2.214]) k.box(p + dx, 7.974, 0.228, 0.107, 4.51, 0.141, aluminium)
    k.box(p, 7.635, 0.227, 4.487, 0.102, 0.111, aluminium)
    k.box(p, 5.739, 0.563, 4.522, 0.086, 1.021, steel)
    if (p < 100) {
      for (const y of [9.759, 9.855]) {
        sheet(
          k,
          [p - 2.112, y, 0.132],
          [p + 1.789, y - 3.932, 0.132],
          [p + 1.789, y - 3.878, 0.132],
          [p - 2.112, y + 0.054, 0.132],
          '#b4a277'
        )
      }
    }
  }
  k.box(88.384, 8.096, 1.106, 4.292, 1.36, 0.193, '#272936')
  k.sign(88.384, 8.176, 1.223, 3.422, 0.974, 'nines', 'transparent', '#edead9', 0, {
    pixelsPerMetre: 128,
    weight: 900,
    height: 1.199,
    tracking: -0.108,
    border: false,
  })
  k.box(106.603, 4.129, 0.793, 7.982, 1.007, 0.467, '#242530')
  k.sign(106.602, 4.135, 1.049, 6.355, 1.019, 'Bella Italia', 'transparent', '#f1ece1', 0, {
    font: 'Georgia',
    border: false,
    height: 1.007,
  })
}

function plaza(k: Kit, w: number) {
  // Painted screen on round concrete supports. The northern end is lower,
  // exposing the buff auditorium wall and the cinema and bowling signs.
  const pitch = 34 / 3
  for (let i = 0; i < 3; i++) restaurant(k, (i + 0.5) * pitch, pitch, 'grill')
  for (const x of [0.312, pitch, pitch * 2, 33.692]) k.cyl(x, 2.558, 0.632, 0.303, 0.303, 5.336, cream, 10)
  k.box(17, 9.669, 0.484, 34, 9.053, 1.061, chalk)
  k.box(17, 5.167, 0.516, 34, 0.089, 1.084, cream)
  for (let j = 1; j < 6; j++) panel(k, (j * pitch) / 2, 9.686, 1.023, 0.017, 8.95, '#d7d3cd')
  for (const y of [8.105, 11.087]) panel(k, 17, y, 1.036, 33.997, 0.014, '#d8d4ce')
  k.sign(28.23, 4.452, 0.567, 5.673, 1.046, 'Nando’s', 'transparent', '#b82123', 0, {
    weight: 900,
    height: 1.161,
    raised: true,
  })
  light(k)
  k.sign(28.616, 15.479, 0.258, 7.139, 1.951, 'tenpin', 'transparent', '#94cdbf', 0, {
    ...parapetSign,
    weight: 400,
    height: 1.241,
    tracking: -0.033,
    raised: true,
  })
  lobby(k)
  southWing(k, w)
  k.box(atriumEnd / 2, top, 0.049, atriumEnd, 0.176, 0.373, cream)
  k.box((w + atriumEnd) / 2, top, 0.448, w - atriumEnd + 0.036, 0.176, 1.184, cream)
  k.box(55.716, 15.276, 0.107, 5.962, 1.523, 0.189, dark)
  disc(k, 53.292, 15.279, 0.216, 0.324, '#399faf')
  k.sign(56.167, 15.287, 0.227, 4.704, 1.093, 'PUREGYM', 'transparent', '#edefe7', 0, {
    ...parapetSign,
    weight: 700,
    height: 1.035,
  })
}

function grille(k: Kit, x: number, z: number, w = 3.239) {
  panel(k, x, 1.546, z, w, 3.144, '#353734')
  ribs(k, x, 1.552, z + 0.022, w - 0.147, 3.104, 32, '#708087')
  for (const s of [-1, 1]) k.box(x + (s * w) / 2, 1.541, z + 0.04, 0.096, 3.166, 0.158, charcoal)
  k.box(x, 3.184, z + 0.032, w + 0.236, 0.201, 0.287, steel)
}

function serviceDoor(k: Kit, x: number, z: number, tint: string, paired = true) {
  const w = paired ? 2.054 : 1.138
  panel(k, x, 1.247, z, w + 0.116, 2.589, charcoal)
  for (const s of paired ? [-1, 1] : [0]) {
    const u = x + (s * w) / 4
    panel(k, u, 1.226, z + 0.027, paired ? 0.999 : 1.109, 2.473, tint)
    panel(k, u, 0.167, z + 0.051, 0.962, 0.268, aluminium)
    panel(k, u, 1.537, z + 0.047, 0.159, 0.179, '#4d7290')
    k.box(u - (s || 1) * 0.394, 1.122, z + 0.066, 0.038, 0.297, 0.084, steel)
  }
  k.box(x, 2.576, z + 0.076, w + 0.222, 0.134, 0.288, aluminium)
}

// In October 2024 the two sage enclosures occupied the projecting west
// half of the north wall, linked across a narrow service recess.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=WNRhZe5PNmyyGt4959CyQQ&heading=180&pitch=8
function serviceBridge(k: Kit, w: number, h: number) {
  // The gap on the council location plan is about one fifth of the spur.
  // https://democracy.cambridge.gov.uk/Data/East%20Area%20Committee/20090115/Agenda/Item%208.2%20-%20Unit%201%20%26%202%2C%20Cambridge%20Leisure%20Park.pdf#page=14
  const gap = w / 5
  const width = (w - gap) / 2
  panel(k, 0, 2.713, -0.046, gap, 5.503, '#423633')
  grille(k, 0, 0.015)
  ribs(k, 0, 4.29, 0.024, 2.491, 1.104, 12, '#a48f76')
  for (const s of [-1, 1]) {
    const x = (s * (w - width)) / 2
    panel(k, x, h / 2, 0.068, width + 0.055, h, '#678779')
    for (let j = 1; j < 7; j++) panel(k, x + width * (j / 7 - 0.5), h / 2, 0.077, 0.017, h, '#627f71')
    for (const y of [0.136, 3.319, h])
      k.box(x, y, 0.062, width + 0.108, y === 3.319 ? 0.294 : 0.197, y === 0.136 ? 0.064 : 0.237, aluminium)
    shelf(k, x, h, width, -2.485, 0.074, steel)
    const u = (s * gap) / 2
    jamb(k, u, h / 2, h, -2.473, 0.07, '#4b655a')
    k.box(u, 2.836, 0.129, 0.128, 5.794, 0.147, steel)
    panel(k, u - s * 0.482, 3.261, 0.062, 0.224, 0.084, '!#f4e5c5')
  }
  k.box(0, 6.624, -0.621, gap + 0.036, 2.511, 1.271, '#4a5754')
  ribs(k, 0, 6.611, 0.046, gap - 0.015, 2.34, 15, '#70807d')
  k.box(0, 5.366, -0.432, gap + 0.038, 0.124, 1.086, charcoal)
  serviceDoor(k, -8.665, 0.106, '#dedfd8')
  for (const x of [5.302, 9.286]) serviceDoor(k, x, 0.106, '#d9dbd5')
  serviceDoor(k, 12.789, 0.106, '#d9dbd5', false)
}

// Rebuild all three lower projections on the original mapped vertices.
// Each has a roof of its own below the main parapet. April 2026 shows
// white stucco and a burgundy service flank on the north-eastern bay.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=c6Ns7RSamm-9-LVT7Np3mg&heading=284&pitch=8
function projection(k: Kit, points: Vec2[], i: number) {
  const green = i === 20
  const h = green ? 11.59 : 12.435
  const cap = (j: number): [number, number, number] => [points[j][0], h, points[j][1]]
  if (!green) sheet(k, cap(i), cap(i + 1), cap(i + 2), cap(i + 3), 'metal:#75777b')
  for (let j = i; j < i + 3; j++) {
    const [x, z] = points[j],
      [u, v] = points[j + 1]
    const w = Math.hypot(u - x, v - z)
    k.at((x + u) / 2, 0, (z + v) / 2, Math.atan2(z - v, u - x), () => {
      if (green && j === 21) {
        serviceBridge(k, w, h)
        return
      }
      const purple = j === 17 || j === 15
      const tint = green ? '#648374' : purple ? '#6a4259' : chalk
      k.box(0, h / 2 - 0.029, -0.049, w + 0.031, h + 0.077, 0.128, tint)
      k.box(0, h, 0.016, w + 0.166, 0.136, 0.211, green ? aluminium : charcoal)
      k.box(0, 0.204, 0.029, w, 0.476, 0.116, green ? steel : purple ? '#523849' : '#c6c1bc')
      if (green) k.box(0, 3.319, 0.076, w + 0.087, 0.294, 0.219, aluminium)
      if (j === 17) serviceDoor(k, 0, 0.107, '#72485d', false)
    })
  }
}

function blindBays(k: Kit, w: number, n: number, behindWing: boolean) {
  const width = (w - 0.304) / n
  for (let j = 0; j <= n; j++) {
    const x = (j - n / 2) * width
    k.box(x, 8.266, 0.083, 0.313, 16.576, 0.159, masonry)
    if (j === n) continue
    const mid = x + width / 2
    shelf(k, mid, 16.107, width - 0.269, 0.014, 0.157, '#978166')
    panel(k, mid, 16.056, 0.011, width - 0.271, 0.107, '#907653')
  }
  k.box(0, 16.381, 0.069, w + 0.057, 0.602, 0.162, masonry)
  k.box(0, 0.417, 0.081, w, 0.901, 0.163, masonry)
  for (let j = behindWing ? 13 : 1; j <= 15; j++) panel(k, 0, j * 1.029, 0.024, w, 0.046, '#c2aa8c')
}

const model: BuildingDetail = {
  id: 'w135859534',
  name: 'Cambridge Leisure Park',
  aliases: ['The Light Cambridge', 'Tenpin Cambridge', 'Cambridge Leisure'],
  view: [1295, 1522.4, 1324.2, 1508.6, 6.8],
  wall: masonry,
  eaves: top,
  roof: 'metal:#86827d',
  roofRise: 0,
  shell(b) {
    const p = b.points
    // The roof steps back behind the three lower spurs. Retain the
    // original curtain-wall setback and the three portal positions.
    return {
      ...b,
      points: [
        ...p.slice(0, 12),
        p[14],
        p[15],
        p[18],
        p[19],
        p[20],
        p[23],
        [1326.62, 1469.84],
        [1322.82, 1585.74],
      ],
    }
  },
  extra(k, { points }) {
    terrain(k, () => leisureSquare(k))
    for (const i of [11, 15, 20]) projection(k, points, i)
  },
  facade(k, { a, w }) {
    if (near(a, 1326.62, 1469.84)) {
      k.at(-w / 2, 0, 0, 0, () => plaza(k, w))
      return true
    }
    if (near(a, 1358.7, 1470.2)) light(k, true)
    else {
      const north = near(a, 1390, 1471.2)
      const behindWing = near(a, 1388.8, 1516.8) || near(a, 1389.4, 1498.9)
      const paired = near(a, 1388.1, 1533.3) || behindWing
      const east = near(a, 1389.1, 1506.1) || near(a, 1389.7, 1488.3)
      if (north || paired || east || w > 12)
        blindBays(k, w, north ? 4 : paired ? 2 : east ? 1 : Math.round(w / 7.58), behindWing)
      if (w > 12) grille(k, 0, 0.197)
    }
    k.box(0, top, 0.049, w + 0.174, 0.195, 0.362, cream)
    return true
  },
}
export default model
