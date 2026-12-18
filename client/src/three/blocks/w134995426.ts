import type { Kit } from '../kit'
import { millGables, panel, quad, strip } from '../regional/millGables'
import type { BuildingDetail } from './types'

// 94A. KCG P1-111 marks both dormers and the roof lost. The temporary
// cover is visible in the March 2024 auction photos and July and October Street View.
// The November 2026 joinery application leaves the works unconfirmed.
// https://docs.planning.org.uk/20250307/179/SSNS3RDXI4B00/k2xjkqgzfwq5y4el.pdf
// https://docs.planning.org.uk/20250307/179/SSNS3RDXI4B00/4bwxn9s0z7x0uh94.pdf
// https://docs.planning.org.uk/20250307/179/SSNS3RDXI4B00/hwjmsqgr6rbe04u7.pdf
// https://docs.planning.org.uk/20250307/179/SSNS3RDXI4B00/xyr94ivz1w0l0541.pdf#page=18
// https://www.cheffins.co.uk/ugc-1/1/11/0/march_2024.pdf#page=7
// https://www.google.com/maps/@?api=1&map_action=pano&pano=ABQnXom55oYItXA6mqk1ag&heading=214&pitch=16&fov=60
// https://www.google.com/maps/@?api=1&map_action=pano&pano=3fq39DhtQbHb3BOFqg-PmA&heading=257&pitch=13&fov=73
// https://planning.org.uk/app/179/TOEG1YDXJS200

const rail = '#959897',
  shadow = '#484343'

function wrap(k: Kit, w: number) {
  const half = w / 2 - 0.091,
    front = 0.678,
    rear = -8.767,
    deck = 6.397,
    top = 10.494
  // The main ridge joins and western chimney line stay inside the wrap.
  k.box(0, top, -4.035, w + 0.076, 0.121, 9.93, '#484b50')
  k.box(0, deck, 0.32, w - 0.06, 0.136, 0.878, '#8d7862')
  for (const s of [-1, 1]) {
    const x = s * half
    quad(k, [x, deck, front], [x, deck, rear], [x, top, rear], [x, top, front], '#c4c4c1')
    k.at(x, 0, (rear + front) / 2, (s * Math.PI) / 2, () => {
      for (let j = 1; j <= 4; j++) panel(k, 0, deck + j * 0.806, 0.011, front - rear, 0.069, '#e5e5e2')
    })
    for (let j = 0; j < 4; j++) {
      const z = front - j * 0.841
      k.tri([x, deck, z], [x, deck, z - 0.643], [x + s * 0.049, deck + 1.343, z - 0.221], '#d9d8d1')
    }
  }
  panel(k, 0, (deck + top) / 2, rear, half * 2, top - deck, '#d6d4d0')
  // Subdivide the front sheet only. The membrane puckers between uprights.
  const width = (half * 2) / 3
  for (let j = 0; j < 3; j++) {
    const x = -half + width * j
    for (let i = 0; i < 5; i++) {
      const a = deck + i * 0.81,
        b = a + 0.81
      const c: [number, number, number] = [
        x + width * (0.53 + 0.264 * Math.sin(i * 2.752 + j)),
        a + 0.441 + 0.138 * Math.cos(i + j * 3.996),
        front + 0.013,
      ]
      const left: [number, number, number] = [x, a, front],
        right: [number, number, number] = [x + width, a, front],
        upper: [number, number, number] = [x + width, b, front],
        lower: [number, number, number] = [x, b, front]
      k.tri(left, right, c, '#dadbd8')
      k.tri(right, upper, c, '#dddedb')
      k.tri(upper, lower, c, '#dfdfdd')
      k.tri(lower, left, c, '#dcdeda')
      if ((i + j) % 2) {
        const u = c[0] + 0.158
        k.tri([c[0], c[1], front + 0.023], [u, b, front + 0.023], [u + 0.056, b, front + 0.023], '#f1f0ed')
      }
    }
  }
  for (let i = 1; i <= 4; i++) {
    const y = deck + i * 0.81
    for (let j = 0; j < 3; j++) {
      const x = -half + width * j
      const sag = y - 0.048 + 0.034 * Math.cos(i + j)
      strip(k, x, y, x + width / 2, sag, front + 0.027, 0.066, '#fffef7')
      strip(k, x + width / 2, sag, x + width, y, front + 0.027, 0.066, '#fffef7')
    }
  }
  strip(k, -half, 7.149, 1.017, 10.417, front + 0.034, 0.038, '#c7c8c5')
  for (let j = 0; j <= 3; j++) {
    const x = -half + j * width
    panel(k, x, 8.447, front + 0.024, 0.038, 4.093, '#edeceb')
    // Frame attached to the building. Leave the separate footway
    // standards and cross-braces outside the modelled envelope.
    k.box(x, 4.86, 0.607, 0.047, 2.997, 0.047, rail)
    k.box(x, 1.617, 0.233, 0.05, 3.337, 0.056, rail)
    panel(k, x, 0.799, 0.268, 0.063, 1.659, '#d5bd48')
  }
  for (const h of [3.354, 4.311, 5.237, 6.291]) {
    panel(k, 0, h, 0.639, w - 0.041, 0.042, rail)
    panel(k, 0, h - 0.021, 0.641, w - 0.041, 0.015, shadow)
  }
  for (const d of [-1, 1]) {
    strip(k, d * half, 3.382, d * 0.488, 6.292, 0.651, 0.044, '#939591')
    panel(k, d * 1.257, 4.906, 0.213, 0.059, 2.642, '#66615e')
  }
  // Contractor board, contrasting foot ties and the small warning
  // placard fixed to the outer standard in the October 2024 view.
  const left = -half + 0.726
  panel(k, left, 5.024, 0.677, 1.169, 0.986, '#344875')
  panel(k, left, 5.142, 0.683, 1.141, 0.692, '#eeebe4')
  for (let i = 0; i < 9; i++) {
    panel(k, left + (i - 4) * 0.108, 5.261, 0.69, i % 3 ? 0.078 : 0.059, 0.203, '#536384')
    panel(k, left + (i - 4) * 0.104, 5.018, 0.69, i % 2 ? 0.067 : 0.081, 0.174, '#b66068')
    panel(k, left + (i - 4) * 0.099, 4.661, 0.69, 0.056, 0.124, '#d3d6de')
  }
  panel(k, half - 0.183, 4.061, 0.679, 0.516, 0.491, '#eeebe0')
  panel(k, half - 0.183, 4.193, 0.688, 0.438, 0.117, '#bb4649')
  for (const v of [3.989, 4.059]) panel(k, half - 0.183, v, 0.689, 0.406, 0.038, shadow)
  for (const d of [-1, 1]) {
    panel(k, d * (half - width / 2), 0.849, 0.278, width + 0.017, 0.065, '#d0bf5b')
    strip(k, d * (half - width), 2.47, d * half, 0.85, 0.27, 0.046, rail)
  }
  // Lattice bearer immediately below the first platform.
  panel(k, 0, 3.047, 0.636, w - 0.059, 0.047, rail)
  for (let j = 0; j < 18; j++) {
    const x = ((j - 9) * width) / 6
    strip(k, x, j % 2 ? 3.26 : 3.049, x + width / 6, j % 2 ? 3.049 : 3.26, 0.64, 0.035, rail)
  }
}

function boarded(k: Kit, w: number) {
  // Recessed ply sheets behind the old bay seat and the scorched edges
  // of its lining. Keep the first floor between the two terracotta bands.
  k.box(0, 4.883, 0.041, 2.439, 2.915, 0.123, '#3c3531')
  for (const s of [-1, 1]) {
    panel(k, s * 0.56, 4.852, 0.116, 1.103, 2.636, s > 0 ? 'plaster:#a37e5d' : 'plaster:#926f54')
    panel(k, s * 1.167, 4.906, 0.134, 0.054, 2.762, '#6c5540')
    k.tri([s * 1.119, 6.248, 0.135], [s * 0.794, 6.248, 0.135], [s * 1.067, 5.516, 0.135], '#755c46')
  }
  k.box(0, 3.543, 0.196, 2.562, 0.22, 0.427, '#776958')
  k.box(0, 3.308, 0.322, w - 0.044, 0.117, 0.703, '#675a48')
  k.box(0, 1.636, 0.053, w - 0.057, 3.378, 0.128, shadow)
  const pitch = (w - 0.096) / 5
  for (let j = -2; j <= 2; j++) {
    const x = j * pitch
    panel(k, x, 1.213, 0.135, pitch - 0.016, 2.559, j % 2 ? 'plaster:#b8c2c5' : 'plaster:#c4cacf')
    panel(k, x, 2.837, 0.136, pitch - 0.013, 0.678, j < 0 ? 'plaster:#ab977d' : 'plaster:#9a7759')
    for (const y of [0.196, 1.57, 2.394]) panel(k, x + pitch / 2 - 0.068, y, 0.145, 0.034, 0.029, '#4c4b45')
    panel(k, x, 0.115, 0.148, pitch - 0.022, 0.207, '#666863')
    // Residual paste and patched paint beneath the missing fascia.
    const a = x + Math.cos(4.38 * j) * 0.197,
      b = 1.354 + 0.389 * Math.sin(3.662 * j)
    panel(k, a, b, 0.151, 0.476 + 0.088 * j, 0.646, j % 2 ? 'plaster:#b3bcbf' : 'plaster:#d7d8d3')
    if (j < 1) {
      panel(k, a + 0.113, b + 0.126, 0.155, 0.262, 0.399, j ? '#814d54' : '#374c52')
      k.tri(
        [a - 0.018, b + 0.321, 0.159],
        [a + 0.24, b + 0.318, 0.159],
        [a + 0.034, b - 0.014, 0.159],
        '#b4aca0'
      )
      for (let n = 0; n < 3; n++) panel(k, a + 0.122, b + 0.032 * n, 0.164, 0.185, 0.015, '#eae4dc')
    }
  }
  panel(k, 0, 2.462, 0.161, w - 0.035, 0.081, '#5d554a')
  panel(k, 0.431, 2.99, 0.144, 1.534, 0.192, '#4a6276')
  // Unlettered safety notice. No old trading name or speculative door.
  panel(k, -0.478, 1.647, 0.173, 0.493, 0.652, '#e8e2d5')
  panel(k, -0.478, 1.832, 0.179, 0.451, 0.24, '#255895')
  panel(k, -0.478, 1.512, 0.179, 0.451, 0.307, '#edc155')
  for (let i = 0; i < 3; i++) panel(k, -0.478, 1.881 - 0.052 * i, 0.184, 0.331 - 0.03 * i, 0.017, '#e0d8cb')
  k.tri([-0.61, 1.395, 0.184], [-0.346, 1.395, 0.184], [-0.478, 1.617, 0.184], shadow)
  panel(k, -0.478, 1.502, 0.19, 0.021, 0.077, '#eee3b2')
  wrap(k, w)
}

const model: BuildingDetail = {
  id: 'w134995426',
  name: '94A Mill Road',
  view: [1446, 497.2, 1440.3, 506.55, 4.05],
  ...millGables({
    front: [1442.7, 508],
    wing: 'damaged',
    shop: boarded,
    downpipe: '#555354',
    bays: [],
    dormers: [],
  }),
}
export default model
