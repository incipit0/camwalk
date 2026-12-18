import type { Kit } from '../kit'
import { coventShop } from '../regional/millCoventShops'
import { face, lip, panel, sashLight, stopEnd } from '../regional/millPenguin'
import type { BuildingDetail } from './types'

// April 2026. The shirts on stands in the 2009 view have given way to
// hanging garments behind a low counter. Both sign bands remain.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=G94TeiINnXHDlImGlg_6eA&heading=210.9&pitch=14&fov=90
// https://www.geograph.org.uk/photo/1633064
// https://millroadtraders.wordpress.com/2013/11/15/penguin-dry-cleaners/
const green = '#36654e',
  white = '#f4f3ec',
  ink = '#201e25',
  red = '#a34c43'

// Small striped end motifs in the top board. The outline is an approximation.
function emblem(k: Kit, x: number) {
  const z = 0.292
  panel(k, x, 3.335, z, 0.122, 0.094, ink)
  for (const s of [-1, 1]) {
    const u = x + s * 0.068,
      v = x + s * 0.157
    face(k, [u, 3.319, z], [v, 3.074, z], [v - s * 0.041, 3.046, z], [u - s * 0.019, 3.296, z], ink)
    panel(k, x + s * 0.049, 3.04, z, 0.065, 0.125, red)
    panel(k, x + s * 0.056, 2.962, z, 0.113, 0.027, ink)
    panel(k, x + s * 0.034, 3.177, z, 0.029, 0.032, ink)
  }
  panel(k, x, 3.246, z, 0.026, 0.03, ink)
  panel(k, x, 3.122, z, 0.026, 0.03, ink)
}

function signage(k: Kit, w: number) {
  k.box(0, 3.178, 0.129, w - 0.016, 0.681, 0.27, white)
  lip(k, 0, 3.525, 0.321, w, 0.066, 0.33, ink)
  for (const side of [-1, 1]) {
    panel(k, side * (w / 2 - 0.047), 3.177, 0.272, 0.029, 0.614, red)
    panel(k, 0, 3.177 + side * 0.302, 0.276, w - 0.068, 0.024, red)
    emblem(k, side * (w / 2 - 0.314))
  }
  const lettering = { weight: 900, font: '"Arial Black","DejaVu Sans",sans-serif', height: 0.94 }
  k.sign(0, 3.219, 0.287, w - 0.897, 0.448, '1 HOUR CLEANING', 'transparent', ink, 0, lettering)
  k.sign(1.178, 2.979, 0.28, 1.164, 0.133, 'WHEN POSSIBLE', 'transparent', ink, 0, lettering)
  k.box(0, 2.284, 0.191, w - 0.439, 0.474, 0.094, green)
  k.sign(0, 2.284, 0.247, w - 0.501, 0.411, 'PENGUIN DRY CLEANERS', white, ink, 0, {
    ...lettering,
    height: 0.859,
    tracking: 0.021,
  })
}

function garments(k: Kit, w: number) {
  // One continuous interior behind both door leaves. Vary the depth,
  // hang and spacing of the shoulders, leaving clear strips at each end.
  k.box(-0.041, 1.448, 0.018, w + 0.082, 2.827, 0.031, 'shopWindow:#35302d')
  panel(k, 0, 1.794, 0.051, w, 0.023, '#a9a79d')
  panel(k, 0, 1.801, 0.064, w, 0.008, '#d6d8cd')
  const cloth = ['#4c4b47', '#756c6c', '#8c7353', '#393743', '#4c4150', '#d0c7b6', '#71615c']
  const n = 18
  for (let i = 0; i < n; i++) {
    const x = ((i - (n - 1) / 2) * (w - 1.127)) / n + 0.031 * Math.sin(i * 1.75),
      hem = 0.81 + Math.sin(i * 4.8) * 0.117
    const shade = cloth[(i * 3 + Math.floor(i / 3) + 5) % cloth.length]
    const z = 0.048 + 0.014 * (i % 2)
    const lean = Math.sin(i * 2.65) * 0.052,
      bottom = x + lean
    panel(k, x, 1.744, z - 0.005, 0.01, 0.112, '#c5b99d')
    panel(k, x - 0.011, 1.809, z + 0.011, 0.032, 0.009, '#d6ccba')
    k.tri([x - 0.104, 1.608, z], [x, 1.715, z], [x + 0.106, 1.608, z], shade)
    face(
      k,
      [x - 0.104, 1.608, z],
      [x + 0.106, 1.608, z],
      [bottom + 0.103, hem, z],
      [bottom - 0.092, hem - 0.038, z],
      shade
    )
    face(
      k,
      [x - 0.101, 1.606, z + 0.007],
      [x - 0.05, 1.646, z + 0.017],
      [bottom - 0.019, hem + 0.05, z + 0.017],
      [bottom - 0.091, hem + 0.065, z + 0.023],
      i % 5 === 1 ? '#b3a79a' : '#333239'
    )
    k.tri(
      [x - 0.082, 1.629, z + 0.019],
      [x - 0.042, 1.653, z + 0.021],
      [bottom - 0.041, 1.04, z + 0.021],
      '#91877e'
    )
    k.tri([x, 1.68, z + 0.019], [x + 0.039, 1.657, z + 0.017], [x + 0.061, 1.512, z + 0.011], '#a19484')
    if (i % 3 === 0) {
      panel(k, x + 0.024, 1.686, z + 0.028, 0.073, 0.043, i % 2 ? '#c68d78' : '#86a3b2')
      panel(k, x + 0.024, 1.686, z + 0.034, 0.045, 0.008, '#f8eac5')
    }
  }
  panel(k, 0, 0.472, 0.091, 3.331, 0.735, '#638779')
  panel(k, 0, 0.445, 0.097, 3.319, 0.36, '#deded6')
  lip(k, 0, 0.855, 0.126, 3.382, 0.047, 0.088, '#8d8374', true)
  for (let i = 0; i < 4; i++) {
    const x = -1.392 + Math.sin(i * 2) * 0.026,
      y = 0.909 + i * 0.057
    lip(k, x, y, 0.141, 0.377, 0.056, 0.045, i % 2 ? '#c6c4b8' : '#8293a8', true)
    panel(k, x + 0.03, y, 0.148, 0.037, 0.056, '#fcf3df')
  }
  // Small collection notices low on the right pane.
  for (const [i, tint] of ['#b8b4a1', '#708290', '#993e33', '#c2b69c'].entries()) {
    const x = 1.146 + i * 0.202
    panel(k, x, 0.675, 0.132, 0.185, 0.285, tint)
    for (const y of [0.729, 0.688]) panel(k, x, y, 0.138, 0.134, 0.019, '#dbdaca')
  }
}

function cleaners(k: Kit, w: number) {
  stopEnd(k, w, 5.88)
  for (const [x, width] of [
    [-1.095, 1.251],
    [1.161, 0.805],
  ]) {
    sashLight(k, x, 4.476, 0.022, width, 1.616, 'glass:#72818e', white, 0.493)
    k.box(x, 5.434, 0.049, width + 0.292, 0.235, 0.123, white)
    k.box(x, 3.618, 0.094, width + 0.142, 0.108, 0.206, '#d8d1c4')
    panel(k, x, 5.302, 0.058, width + 0.058, 0.046, '#5b5349')
  }
  garments(k, w - 0.381)
  signage(k, w)
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.115)
    k.box(x, 1.408, 0.115, 0.211, 2.898, 0.271, '#ece8dc')
    k.box(x, 0.121, 0.133, 0.226, 0.338, 0.292, '#cbc9bd')
    const width = w / 2 - 1.074,
      centre = s * (0.838 + width / 2)
    k.box(centre, 1.075, 0.173, width - 0.038, 1.975, 0.01, 'plateGlass:#a8b9b9')
    lip(k, centre, 0.107, 0.234, width, 0.138, 0.234, green)
    k.box(centre, 2.673, 0.154, width, 0.348, 0.018, 'glass:#8e9b99')
    k.box(s * 0.419, 1.059, 0.149, 0.803, 1.971, 0.01, 'plateGlass:#b0c0bf')
    k.box(s * 0.419, 2.666, 0.151, 0.844, 0.339, 0.017, 'glass:#798882')
    for (const u of [s * 0.819, s * (w / 2 - 0.245)]) k.box(u, 1.421, 0.155, 0.069, 2.878, 0.129, green)
    k.box(s * 0.419, 0.117, 0.152, 0.82, 0.139, 0.093, green)
    k.box(s * 0.087, 1.095, 0.207, 0.039, 0.428, 0.127, 'metal:#c1b49c')
    for (const j of [0.406, 1.611]) panel(k, s * j, 2.68, 0.182, 0.026, 0.335, green)
  }
  k.box(0, 1.415, 0.158, 0.079, 2.923, 0.126, green)
  lip(k, 0, 2.822, 0.225, w - 0.415, 0.041, 0.135, green)
  k.box(0, 0.026, 0.12, 1.681, 0.076, 0.267, 'stone:#a69b8b')
}

const model: BuildingDetail = {
  id: 'w135037194',
  name: 'Penguin Dry Cleaners',
  aliases: ['36 Mill Road'],
  view: [1164.84, 316.62, 1161.55, 330.15, 3.36],
  ...coventShop(
    { front: [1163.8, 331.5], wall: 'stock:#c8bb9f', eaves: 5.88, ridge: 7.52, end: 'east' },
    cleaners
  ),
}
export default model
