import { streetThreshold } from '../coreFrontage'
import type { Kit } from '../kit'
import type { BuildingDetail, Elevation } from './types'
import { marketBlind } from './marketJoinery'

// The four shopfronts west of Market Passage. Photographs, shop plan and
// oblique views of the balcony and signs on pp. 5–9 of the 2025 particulars:
// https://forge-cp.com/wp-content/uploads/2025/03/Forge-Caffe-Nero-Cambridge-Brochure.pdf#page=6
// 14–15 after the change from WHSmith, before the September 2026 closure:
// https://www.geograph.org.uk/photo/8147986
// https://downthetubes.net/british-comics-reference/tg-jones-closures-the-winners-the-losers/
const sides = [-1, 1]
const stone = 'portland:#eadbc1'
const pale = '#f2ebdf'
const iron = 'metal:#272734'
const steel = 'metal:#bdbfc2'
const pane = 'plateGlass:#88999f'
const white = '!#fffdf0'
const red = '#ba1435'
const blue = '#355599'
const sans = { font: 'Arial, sans-serif', weight: 800, height: 0.79, border: false }

// Raised, square-cut lettering on the two adjoining restaurants.
const strokes: Record<string, number[][]> = {
  A: [
    [0, 0, 3, 8, 6, 0],
    [1, 3, 5, 3],
  ],
  B: [
    [0, 0, 0, 8, 5, 8, 6, 7, 6, 5, 5, 4, 0, 4],
    [5, 4, 6, 3, 6, 1, 5, 0, 0, 0],
  ],
  C: [[6, 8, 1, 8, 0, 7, 0, 1, 1, 0, 6, 0]],
  E: [
    [6, 8, 0, 8, 0, 0, 6, 0],
    [0, 4, 5, 4],
  ],
  F: [
    [6, 8, 0, 8, 0, 0],
    [0, 4, 5, 4],
  ],
  K: [
    [0, 0, 0, 8],
    [6, 8, 0, 3],
    [2, 5, 6, 0],
  ],
  L: [[0, 8, 0, 0, 6, 0]],
  M: [[0, 0, 0, 8, 3, 4, 6, 8, 6, 0]],
  N: [[0, 0, 0, 8, 6, 0, 6, 8]],
  O: [[1, 0, 0, 1, 0, 7, 1, 8, 5, 8, 6, 7, 6, 1, 5, 0, 1, 0]],
  R: [
    [0, 0, 0, 8, 6, 8, 6, 4, 0, 4],
    [3, 4, 6, 0],
  ],
  T: [
    [0, 8, 6, 8],
    [3, 8, 3, 0],
  ],
  X: [
    [0, 0, 6, 8],
    [6, 0, 0, 8],
  ],
}

function letters(k: Kit, word: string, x: number, y: number, z: number, scale: number, ink: string) {
  let start = x - (word.length * 4.4 - 1.4) * scale
  for (const letter of word) {
    const paths = letter === 'È' ? [...strokes.E, [2, 11, 5, 10]] : (strokes[letter] ?? [])
    for (const p of paths) {
      for (let i = 2; i < p.length; i += 2) {
        const dx = p[i] - p[i - 2]
        const dy = p[i + 1] - p[i - 1]
        const cx = start + (p[i] - dx / 2) * scale
        const cy = y + (p[i + 1] - dy / 2 - 4) * scale
        const angle = Math.atan2(dy, dx)
        const len = (Math.hypot(dx, dy) + 1.25) * scale
        k.box(cx, cy, z, len, 1.91 * scale, 0.115, steel, 0, 0, angle)
        k.box(cx, cy, z + 0.061, len - 0.011, 1.56 * scale, 0.018, ink, 0, 0, angle)
      }
    }
    start += 8.8 * scale
  }
}

function blade(k: Kit, x: number, y: number, label: string, colour: string, print = '#ffffff') {
  k.box(x, y + 0.38, 0.68, 0.06, 0.055, 1.32, iron)
  k.box(x, y, 0.85, 0.087, 0.71, 0.96, colour)
  for (const s of sides)
    k.sign(x + s * 0.048, y, 0.85, 0.957, 0.707, label, colour, print, (s * Math.PI) / 2, sans)
}

function sash(k: Kit, x: number, bottom: number, height: number, transom = false) {
  const y = bottom + height / 2
  const w = transom ? 1.43 : 1.26
  k.box(x, y, 0.102, w + 0.1, height + 0.08, 0.08, '#4e443b')
  k.box(x, y, 0.147, w, height, 0.042, transom ? 'glass:#787675' : 'sash:#d6cbbb')
  for (const s of sides) {
    k.box(x + s * (w / 2 - 0.035), y, 0.199, 0.081, height, 0.089, pale)
    k.box(x, y + s * (height / 2 - 0.034), 0.2, w, 0.077, 0.077, pale)
  }
  k.box(x, transom ? bottom + height - 0.56 : y, 0.207, w, 0.076, 0.088, pale)
  if (transom) k.box(x, bottom + height - 0.28, 0.211, 0.081, 0.557, 0.075, pale)
  k.box(x, bottom - 0.092, 0.169, w + 0.33, 0.13, 0.312, stone)
  k.box(x, bottom + height + 0.156, 0.106, w + 0.21, 0.23, 0.094, 'portland:#c8af8d')
}

function parapet(k: Kit, w: number, top: number, brick: string) {
  // The survey eave is that of the rear service range. Close the taller
  // parapets back against the individual ridges at the street.
  k.box(0, top / 2, -0.473, w, top, 1.112, brick)
  k.box(0, top - 0.37, 0.111, w, 0.107, 0.136, stone)
  k.box(0, top, -0.437, w + 0.026, 0.141, 1.412, stone)
}

function doors(k: Kit, x: number, w: number, frame: string) {
  k.box(x, 0.054, 0.249, w, 0.06, 0.301, '#746e68')
  k.box(x, 0.083, 0.248, w, 0.016, 0.111, steel)
  for (const i of [-1, 0, 1]) k.box(x + (i * w) / 2, 1.317, 0.196, 0.053, 2.576, 0.081, frame)
  for (const y of [0.089, 2.602]) k.box(x, y, 0.194, w, 0.089, 0.079, frame)
  for (const s of sides) {
    k.box(x + s * (w / 2 + 0.032), 1.329, 0.263, 0.046, 2.632, 0.214, frame)
    const u = x + s * 0.139
    k.cyl(u, 1.285, 0.302, 0.026, 0.026, 1.415, steel)
    for (const y of [0.6, 1.97]) k.box(u, y, 0.267, 0.045, 0.045, 0.115, steel)
  }
}

function stationer(k: Kit, w: number, drop: number) {
  parapet(k, w, 12.06 + drop, 'stock:#ecd9b1')
  for (let i = -2; i <= 2; i++) {
    sash(k, i * 2.45, 4.46 + drop, 2.82)
    sash(k, i * 2.45, 8.46 + drop, 2.09)
  }
  // Keep the blue fascia and the two deep display bays, with unlit
  // glazing and the metal grille down behind the central doors.
  k.box(0, 1.62, 0.12, w, 3.21, 0.058, '#36353b')
  k.box(0, 1.561, 0.189, 4.734, 2.966, 0.009, pane)
  for (let i = 0; i < 22; i++) k.box(0, 0.14 + i * 0.14, 0.165, 4.708, 0.04, 0.012, 'metal:#77767c', 0.28)
  for (let i = -3; i <= 3; i++) k.box(i * 0.695, 1.58, 0.159, 0.019, 3.038, 0.014, 'metal:#5b585b')
  k.box(0, 3.094, 0.223, 4.74, 0.19, 0.191, iron)
  for (const s of sides) {
    for (const offset of [0.32, 3.634]) {
      const x = s * (w / 2 - offset)
      k.box(x, 2.027, 0.196, 0.6, 4.054, 0.281, pale)
      for (let i = 1; i <= 7; i++) k.box(x, i * 0.455, 0.336, 0.594, 0.016, 0.016, '#998e86')
      for (const y of [0.224, 3.2, 3.674, 4.023]) k.box(x, y, 0.256, 0.741, 0.195, 0.327, stone)
    }
    const bay = s * (w / 2 - 1.977)
    k.box(bay, 0.21, 0.256, 2.746, 0.42, 0.236, stone)
    k.box(bay, 0.426, 0.252, 2.694, 0.058, 0.296, pale)
    // Shadowed head, empty sill and narrow metal stops in the outer plane.
    k.box(bay, 3.053, 0.221, 2.71, 0.102, 0.203, '#37343b')
    k.box(bay, 0.483, 0.216, 2.71, 0.066, 0.169, '#726c64')
    k.box(bay, 1.759, 0.294, 2.694, 2.506, 0.009, 'glass:#43454a')
    for (const u of [-1.339, 0, 1.339]) k.box(bay + u, 1.768, 0.312, 0.031, 2.571, 0.038, steel)
    k.box(bay, 2.59, 0.316, 2.694, 0.046, 0.044, steel)
  }
  doors(k, 0, 3.39, steel)
  k.box(0, 3.645, 0.185, w, 0.874, 0.214, blue)
  k.sign(0, 3.64, 0.304, 4.34, 0.832, 'TGJones', blue, '#ffffff', 0, { height: 0.91 })
  k.box(0, 4.104, 0.217, w, 0.144, 0.56, stone)
  blade(k, 4.875, 4.88, 'TGJones', blue)
}

function maxx(k: Kit, w: number, drop: number) {
  parapet(k, w, 11.64 + drop, 'stock:#c9b396')
  for (const x of [-2.59, 0, 2.59]) sash(k, x, 8.297 + drop, 2.26)
  k.box(0, 1.452, 0.122, w - 0.68, 2.9, 0.056, 'retailWindow:#afa595')
  k.box(0, 5.312, 0.122, w - 0.68, 3.3, 0.056, 'glass:#514c4d')
  for (const s of sides) {
    k.box(s * 1.51, 5.223, 0.186, 0.078, 2.774, 0.14, iron)
    k.box(s * 0.946, 5.702, 0.165, 0.602, 1.782, 0.054, '#3f3432')
    for (let i = 0; i < 3; i++) k.box(s * (0.59 + i * 0.624), 6.172, 0.21, 0.184, 0.061, 0.078, '!#fee9ab')
  }
  k.box(0, 5.91, 0.217, 4.32, 0.059, 0.082, steel)
  k.box(0, 6.646, 0.216, 4.343, 0.12, 0.075, iron)
  k.box(0, 3.31, 0.191, 4.34, 1.321, 0.169, pale)
  k.box(0, 2.936, 0.285, 4.31, 0.553, 0.059, red)
  k.box(0, 2.651, 0.252, 4.318, 0.046, 0.243, iron)
  doors(k, 0, 3.772, iron)
  for (const s of sides) {
    k.box(s * (w / 2 - 0.238), 3.943, 0.252, 0.476, 7.886, 0.574, stone)
    const x = s * 2.979
    k.box(x, 3.426, 0.207, 1.559, 6.788, 0.099, 'glass:#967354')
    for (const i of [-1, 0, 1]) k.box(x + i * 0.773, 3.428, 0.298, 0.048, 6.85, 0.083, steel)
    for (const y of [0.16, 3.282, 6.753]) k.box(x, y, 0.309, 1.549, 0.069, 0.112, steel)
    k.box(x, 1.744, 0.307, 1.272, 2.198, 0.058, s > 0 ? '#df9c38' : red)
    k.sign(x, 1.937, 0.343, 1.205, 0.82, '60%', s > 0 ? '#df9c38' : red, '#fff8ee', 0, sans)
  }
  // The glass-railed projecting balcony occupies the centre of the portal.
  k.box(0, 3.842, 0.519, 4.365, 0.184, 1.087, '#52372d')
  for (let i = -3; i <= 3; i++) {
    k.box(i * 0.699, 4.452, 1.01, 0.047, 1.101, 0.068, steel)
    k.cyl(i * 0.616, 3.748, 0.886, 0.044, 0.044, 0.03, '!#ffe3a0')
  }
  k.box(0, 4.456, 0.992, 4.186, 1.028, 0.013, pane)
  for (const s of sides) {
    k.box(s * 2.096, 5.01, 0.548, 0.082, 0.079, 1.014, steel)
    k.box(s * 2.096, 4.456, 0.564, 0.013, 1.028, 0.876, pane)
  }
  k.box(0, 5.01, 1.011, 4.267, 0.081, 0.084, steel)
  k.box(0, 7.389, 0.255, w, 1.036, 0.57, stone)
  k.box(0, 7.976, 0.287, w, 0.163, 0.69, pale)
  letters(k, 'TKMAXX', 0, 7.395, 0.585, 0.072, white)
  blade(k, 3.952, 6.36, 'TK Maxx', red)
}

function nero(k: Kit, w: number, drop: number) {
  parapet(k, w, 11.32 + drop, 'stock:#bca386')
  k.box(0, 5.468 + drop / 2, 0.08, w, 2.917 + drop, 0.034, 'stock:#fffdfa')
  for (const x of [-2.42, 0, 2.42]) sash(k, x, 4.931 + drop, 2.647, true)
  for (const x of [-1.62, 1.62]) sash(k, x, 8.865 + drop, 1.746)
  k.box(0, 8.345 + drop, 0.115, w, 0.142, 0.154, stone)
  k.box(0, 1.579, 0.121, w, 3.129, 0.064, 'cafeWindow:#f0c994')
  const bay = w / 2 - 0.566 - 1.14
  for (const s of sides) {
    k.box(s * (w / 2 - 0.283), 1.596, 0.195, 0.566, 3.18, 0.298, stone)
    const x = s * (1.14 + bay / 2)
    k.box(x, 1.553, 0.37, bay, 2.922, 0.01, pane)
    for (const y of [0.087, 2.602]) k.box(x, y, 0.37, bay, 0.061, 0.061, steel)
    k.box(s * (w / 2 - 0.594), 1.558, 0.343, 0.056, 2.966, 0.117, steel)
    k.cyl(2.294 * s, 2.738, 0.226, 0.012, 0.012, 0.76, iron)
    k.ball(2.294 * s, 2.339, 0.23, 0.133, 0.135, 0.108, '!#ffd992')
  }
  doors(k, 0, 2.176, steel)
  // The case and cups sit between the parallax room and the glass.
  k.box(-2.199, 0.403, 0.221, 1.913, 0.806, 0.13, '#704b34')
  k.box(-2.199, 1.177, 0.199, 1.899, 0.742, 0.061, '#2e2726')
  k.box(-2.199, 0.098, 0.267, 1.913, 0.105, 0.116, '#362d28')
  k.box(-2.199, 1.564, 0.253, 1.932, 0.053, 0.199, iron)
  for (const d of sides) {
    k.box(-2.199 + d * 0.945, 1.17, 0.261, 0.042, 0.759, 0.201, iron)
    k.box(-2.199 + d * 0.467, 0.473, 0.297, 0.854, 0.531, 0.025, '#895837')
  }
  for (let level = 0; level < 3; level++) {
    const y = 0.842 + level * 0.252
    k.box(-2.199, y, 0.287, 1.906, 0.032, 0.136, steel)
    k.box(-2.199, y + 0.19, 0.261, 1.889, 0.014, 0.062, '!#fbd993')
    for (let i = -3; i <= 3; i++) {
      const x = -2.199 + i * 0.249
      if (level === 0) {
        k.box(x, y + 0.056, 0.282, 0.194, 0.08, 0.124, '#9d5a36')
        k.box(x, y + 0.103, 0.282, 0.197, 0.017, 0.127, '#f5cf8b')
      } else {
        k.ball(x, y + 0.066, 0.287, 0.099, 0.055, 0.059, level === 1 ? '#e4ac62' : '#b8743c')
      }
    }
    for (const s of sides) k.box(-2.199 + s * 0.378, y + 0.032, 0.357, 0.128, 0.081, 0.008, pale)
  }
  k.box(2.243, 0.912, 0.239, 1.96, 0.089, 0.19, '#704b34')
  for (const s of sides) k.box(2.243 + s * 0.893, 0.464, 0.246, 0.067, 0.83, 0.169, '#533623')
  for (const x of [1.806, 2.014, 2.773]) {
    k.cyl(x, 1.031, 0.247, 0.06, 0.044, 0.148, blue)
    k.cyl(x, 1.112, 0.247, 0.065, 0.065, 0.02, pale)
  }
  k.box(0, 3.007, 0.248, w - 1.137, 0.087, 0.251, '#26232c')
  k.box(0, 3.637, 0.193, w, 1.041, 0.298, '#779cd8')
  k.box(0, 3.152, 0.223, w, 0.201, 0.314, iron)
  k.sign(0, 3.152, 0.389, 2.788, 0.191, 'THE ITALIAN COFFEE CO', '#232330', '#f3ebdc', 0, sans)
  letters(k, 'CAFFÈ NERO', 0, 3.659, 0.391, 0.055, '#232738')
  blade(k, -w / 2 + 0.116, 4.175, 'CAFFÈ NERO', '#779cd8', '#172343')
}

function tacoBell(k: Kit, w: number, drop: number) {
  parapet(k, w, 11.795 + drop, 'stock:#c4af92')
  for (const x of [-1.515, 1.515]) sash(k, x, 8.606 + drop, 2.061)
  k.box(0, 1.59, 0.12, w, 3.142, 0.061, 'cafeWindow:#d6c8bf')
  doors(k, 0.732, 2.123, iron)
  k.box(0, 5.836, 0.13, w, 3.584, 0.083, iron)
  const radius = w / 2 - 0.616
  k.box(0, 4.651, 0.199, radius * 2, 1.225, 0.067, 'glass:#898785')
  for (let i = 0; i < 28; i++) {
    const a = (Math.PI * i) / 28
    const b = (Math.PI * (i + 1)) / 28
    const x = radius * Math.cos(a)
    const y = 5.261 + 2.042 * Math.sin(a)
    const u = radius * Math.cos(b)
    const v = 5.261 + 2.042 * Math.sin(b)
    k.tri([0, 5.26, 0.231], [x, y, 0.231], [u, v, 0.231], 'glass:#898785')
    k.rod(x, y, 0.251, u, v, 0.251, 0.088, iron)
  }
  for (const s of sides) {
    const x = s * (w / 2 - 0.289)
    k.box(x, 3.859, 0.19, 0.58, 7.718, 0.337, iron)
    k.cyl(x, 6.004, 0.368, 0.147, 0.179, 2.937, iron)
    for (const y of [0.32, 3.133, 4.253, 4.508, 7.418]) k.box(x, y, 0.26, 0.628, 0.153, 0.549, iron)
  }
  for (const y of [4.044, 7.641, 7.791]) k.box(0, y, 0.213, w, 0.122, 0.571, iron)
  k.box(0, 3.55, 0.207, w - 1.142, 0.952, 0.32, '#221d2e')
  letters(k, 'TACO BELL', -0.397, 3.554, 0.419, 0.049, white)
  k.cyl(1.957, 3.559, 0.39, 0.355, 0.355, 0.082, '!#884ebe', 24, Math.PI / 2)
  k.ball(1.941, 3.583, 0.439, 0.162, 0.203, 0.023, white)
  k.box(1.976, 3.479, 0.46, 0.459, 0.055, 0.042, white, 0, 0, 0.36)
  k.box(-1.6, 1.529, 0.219, 1.261, 1.789, 0.086, '#6a398e')
  k.sign(-1.6, 2.081, 0.273, 1.177, 0.449, 'TACOS', '#6a398e', '#fffce6', 0, sans)
  for (const s of sides) {
    const x = -1.6 + s * 0.172
    const y = 1.259 + s * 0.201
    k.ball(x, y + 0.089, 0.309, 0.356, 0.139, 0.044, '#87a638')
    k.ball(x, y, 0.359, 0.382, 0.151, 0.066, '#f7b443')
  }
  blade(k, -w / 2 + 0.29, 3.822, 'TACO BELL', '#552985')
}

const id = 'w1288730358'
// Looking south. The dark shop opposite the café has low risers, deep
// consoles and a long row of blind displays. Original exposure 6 Aug 2010.
// https://theedkins.co.uk/jo/walks/lamarket2b.jpg
// https://greatercambridgeplanning.org/media/1521/historic-core-appraisal-2016-market-passage.pdf#page=1
function blindWindows(k: Kit, face: Elevation) {
  const { w, h } = face
  const dark = '#262733'
  const rail = '#41414b'
  // facadeRing joins both surveyed edges, including the first 4.53 m
  // below No. 9. Leave that bay to the two inner walls in coveredWalk.
  const from = -w / 2 + 4.53
  const end = w / 2
  const span = end - from
  const centre = (from + end) / 2
  const floor = streetThreshold(k, id, face, centre)
  const cornice = floor + 3.49
  const top = h - 0.117
  k.box(0, (h + cornice) / 2, 0.022, w, h - cornice, 0.061, 'stock:#d3c2a2')
  k.box(0, top, 0.094, w, 0.165, 0.228, iron)
  const bays = 7
  const bay = span / bays
  k.box(centre, cornice - 0.396, 0.081, span, 0.79, 0.156, dark)
  k.box(centre, cornice - 0.091, 0.153, span, 0.101, 0.272, rail)
  k.box(centre, cornice, 0.167, span, 0.085, 0.344, iron)
  const head = cornice - 0.774
  for (let i = 0; i < bays; i++) {
    const x = from + (i + 0.5) * bay
    const sill = streetThreshold(k, id, face, x) + (i === 1 ? 0.28 : 0.42)
    const rise = head - sill
    const glass = bay - 0.248
    const shade = i < 2 ? '#d0e0da' : i === 4 ? '#deded1' : '#cfdbd6'
    // The dark ribbon is continuous across the frosted panes. No
    // lettering from the historical tenant is implied.
    marketBlind(k, x, sill, head, glass, 0.035, shade)
    k.box(x, head - 1.407, 0.053, glass, 0.115, 0.012, '#292932')
    k.box(x, (head + sill) / 2, 0.068, glass, rise, 0.008, pane)
    k.box(x, sill - 0.284, 0.067, bay, 0.57, 0.12, dark)
    k.box(x, sill, 0.103, glass + 0.019, 0.068, 0.086, rail)
    for (const y of [sill + 0.052, head]) k.box(x, y, 0.099, glass, 0.033, 0.062, 'metal:#889198')
    // A narrower light with a dropped head adjoins some of the large panes.
    // Its mullion breaks the dark strip. Keep the original sill projection.
    if (i === 1 || i === 3 || i === 5) {
      const side = i === 3 ? -1 : 1
      const narrow = glass * 0.227
      const u = x + side * ((glass - narrow) / 2 - 0.049)
      k.box(u, head - 0.123, 0.092, narrow, 0.248, 0.058, dark)
      k.box(u, head - 0.245, 0.108, narrow, 0.031, 0.058, 'metal:#889198')
      k.box(u - (side * narrow) / 2, (head + sill) / 2, 0.103, 0.071, rise, 0.083, iron)
    }
    for (const s of sides) k.box(x + s * (glass / 2 - 0.027), (head + sill) / 2, 0.1, 0.052, rise, 0.061, iron)
    const y = Math.min(cornice + 1.495, top - 3.112)
    k.box(x, y, 0.076, 1.37, 1.98, 0.073, '#5e5044')
    k.box(x, y, 0.119, 1.204, 1.837, 0.045, 'sash:#ece1ce')
    k.box(x, y - 1.026, 0.132, 1.573, 0.122, 0.213, stone)
    k.box(x, y + 1.062, 0.117, 1.496, 0.156, 0.18, 'brick:#d8b599')
    k.box(x, top - 1.056, 0.078, 1.035, 1.406, 0.074, 'sash:#f0dbc7')
    k.box(x, top - 1.806, 0.086, 1.329, 0.103, 0.164, stone)
  }
  for (let j = 0; j <= bays; j++) {
    const u = from + j * bay
    const x = u + (j === 0 ? 0.102 : j === bays ? -0.102 : 0)
    const foot = streetThreshold(k, id, face, x)
    k.box(x, (cornice + foot) / 2 - 0.06, 0.095, 0.252, cornice - foot + 0.12, 0.188, dark)
    k.box(x, foot + 0.17, 0.107, 0.283, 0.39, 0.218, rail)
    for (const y of [head + 0.094, cornice - 0.217]) k.box(x, y, 0.162, 0.315, 0.073, 0.244, rail)
    k.box(x, cornice - 0.394, 0.195, 0.217, 0.278, 0.122, '#33343c', 0.39)
    if (j === 2 || j === 6) k.cyl(x, (top + cornice) / 2, 0.119, 0.047, 0.047, top - cornice, iron, 8)
  }
}

export default {
  id,
  name: 'TK Maxx',
  aliases: ['tkmaxx', '12–13 Market Street'],
  view: [162.12, -216.37, 154.3, -222.91, 3.72],
  facade(k, face) {
    const { a, b, w } = face
    if (a[0] === 168.14 && b[0] === 156.94) {
      blindWindows(k, face)
      return true
    }
    // Two surveyed shop divisions lie within 25 mm of the straightened wall.
    if (a[0] !== 135.42 || b[0] !== 168.14) return false
    const edges = [0, 12.603, 21.131, 29.49, w]
    const fronts = [stationer, maxx, nero, tacoBell]
    fronts.forEach((paint, i) => {
      const width = edges[i + 1] - edges[i]
      // The pavement falls 32 cm across the four shops. Keep the parapets
      // and sashes fixed while each complete shopfront follows its doorway.
      const x = edges[i] + (width - w) / 2
      const step = streetThreshold(k, id, face, x + (paint === tacoBell ? 0.732 : 0))
      k.at(x, step, 0, 0, () => {
        if (k.scope === 'district') k.box(0, -0.042, 0.175, width, 0.16, 0.362, '#746e68')
        paint(k, width, -step)
      })
    })
    return true
  },
} satisfies BuildingDetail
