import type { Kit } from '../kit'
import { vinyl } from '../regional/millLettering'
import { ellipse, jamb, panel, quad } from '../regional/millPanels'
import { black, glazedDoor, pendant, room, surround, windmillShop } from '../regional/millWindmillRow'
import type { BuildingDetail } from './types'

// Simon Tompkins, 2 February 2024. The dark paired casements each have
// twenty lights. The present blade is at the passage end, over the door.
// https://cambridgefoodies.me.uk/2024/02/02/the-grill-peri-peri-mill-road/
// https://thegrillperiperi.co.uk/locations
// https://capturingcambridge.org/mill-road-area/mill-road/52-mill-road/
// https://www.google.com/maps/@?api=1&map_action=pano&pano=ZjMfwG0d5X1PcZJ76K9M_Q&heading=205&pitch=10
const coal = '#323235',
  edge = '#686665',
  scarlet = '#ee3038',
  gold = '#ffb111'
const script = {
  font: '"Brush Script MT", "Segoe Script", "Z003", cursive',
  border: false,
  height: 1.11,
  raised: true,
}

function casement(k: Kit, x: number) {
  const frame = '#39383a'
  panel(k, x, 4.934, 0.043, 0.943, 1.459, x > 0 ? 'glass:#738391' : 'glass:#707e8c')
  for (const s of [-1, 1]) {
    jamb(k, x + s * 0.458, 4.934, 0.075, 0.066, 1.532, 0.102, frame)
    k.box(x, 4.934 + s * 0.738, 0.07, 1.002, 0.066, 0.082, frame)
    panel(k, x + s * 0.231, 4.934, 0.058, 0.022, 1.429, frame)
    panel(k, x + s * 0.061, 4.934, 0.062, 0.015, 1.426, edge)
    for (const j of [-2, 0, 2]) panel(k, x + s * 0.489, 4.877 + j * 0.233, 0.135, 0.021, 0.052, '#ada08d')
  }
  jamb(k, x, 4.932, 0.077, 0.092, 1.526, 0.069, frame)
  for (const i of [-1.5, -0.5, 0.5, 1.5]) panel(k, x, 4.936 + i * 0.286, 0.061, 0.912, 0.025, frame)
  // Brick soldiers instead of a stone lintel, and two exposed brackets.
  panel(k, x, 5.811, 0.014, 1.019, 0.216, '#be835f')
  for (let i = -6; i <= 6; i++)
    panel(k, x + i * 0.0784, 5.812, 0.022, 0.071, 0.209, i % 3 ? '#ae623f' : '#985338')
  k.box(x, 4.113, 0.097, 1.161, 0.094, 0.297, '#967e61')
  k.box(x, 4.172, 0.101, 1.155, 0.037, 0.321, frame)
  for (const s of [-1, 1]) {
    k.box(x + s * 0.387, 3.935, 0.084, 0.074, 0.279, 0.185, edge)
    panel(k, x + s * 0.387, 3.924, 0.186, 0.028, 0.171, coal)
  }
}

function blade(k: Kit, x: number) {
  k.box(x, 3.738, 0.361, 0.055, 0.084, 0.739, coal)
  k.box(x, 3.991, 0.319, 0.052, 0.047, 0.638, edge)
  k.cyl(x, 3.946, 0.817, 0.388, 0.388, 0.115, coal, 14, 0, 0, Math.PI / 2)
  for (const s of [-1, 1]) {
    k.at(x + s * 0.063, 3.946, 0.817, (s * Math.PI) / 2, () => {
      ellipse(k, 0, 0, 0, 0.342, 0.342, '#151416', 14)
      k.sign(0, 0.015, 0.008, 0.589, 0.284, 'Grill', 'transparent', gold, 0, script)
      panel(k, 0, -0.117, 0.013, 0.303, 0.028, scarlet)
    })
  }
  // A cream-trimmed alarm and its visible conduit descend to the bracket.
  panel(k, x - 0.458, 4.169, 0.019, 0.016, 0.386, '#eadcca')
  panel(k, x - 0.23, 3.976, 0.021, 0.475, 0.019, '#ded2ba')
  const top = 4.589
  k.box(x - 0.456, 4.452, 0.037, 0.222, 0.235, 0.094, coal)
  quad(
    k,
    [x - 0.534, top - 0.251, 0.091],
    [x - 0.378, top - 0.251, 0.091],
    [x - 0.297, top, 0.091],
    [x - 0.615, top, 0.091],
    '#e6dfac'
  )
  quad(
    k,
    [x - 0.521, top - 0.221, 0.098],
    [x - 0.393, top - 0.221, 0.098],
    [x - 0.337, top - 0.026, 0.098],
    [x - 0.575, top - 0.026, 0.098],
    '#505867'
  )
}

// The 15 May 2026 view of No 50 includes the 52A plate and the pair
// of service runs just inside the passage. Follow the west wall's splay.
// https://cambridgefoodies.me.uk/2026/05/15/big-grill-mediterranean-opens-on-mill-road/
function passage(k: Kit, w: number) {
  const slope = 0.182 / 12.416,
    depth = 2.156
  k.at(w / 2 - slope * depth, 0, -depth, Math.PI / 2 + Math.atan(slope), () => {
    for (const y of [2.838, 3.431]) k.box(6.21 - depth, y, 0.024, 12.371, 0.041, 0.063, '#5e5551')
    panel(k, -0.442, 1.483, 0.013, 0.156, 0.22, '#efeada')
    vinyl(k, -0.442, 1.529, 0.018, 0.121, 0.073, '52', black)
    vinyl(k, -0.442, 1.438, 0.018, 0.059, 0.073, 'A', black)
  })
}

function lettering(k: Kit, w: number) {
  k.box(0, 3.156, 0.232, w - 0.537, 0.63, 0.055, '#474342')
  for (let i = -1; i <= 1; i++) panel(k, 0, 3.154 + i * 0.156, 0.267, w - 0.55, 0.012, '#262325')
  k.sign(0.18, 3.166, 0.308, 1.502, 0.516, 'Grill', 'transparent', gold, 0, { ...script, height: 1.158 })
  k.sign(-0.381, 3.381, 0.317, 0.363, 0.182, 'The', 'transparent', scarlet, 0, script)
  k.sign(0.389, 2.94, 0.317, 0.816, 0.176, 'Peri Peri', 'transparent', scarlet, 0, script)
  // Simple relief of the red comb and the four small amber symbols.
  k.box(0.935, 3.422, 0.305, 0.128, 0.193, 0.097, black)
  ellipse(k, 0.928, 3.477, 0.357, 0.139, 0.152, black)
  ellipse(k, 0.928, 3.477, 0.363, 0.127, 0.136, scarlet)
  k.tri([0.948, 3.451, 0.367], [1.124, 3.405, 0.367], [0.995, 3.523, 0.367], gold)
  for (const i of [-1, 0, 1]) {
    const x = 0.893 + i * 0.077
    k.tri([x - 0.04, 3.55, 0.369], [x + 0.063, 3.541, 0.369], [x - 0.024, 3.705 - 0.04 * i * i, 0.369], scarlet)
  }
  ellipse(k, 0.957, 3.509, 0.376, 0.029, 0.028, coal, 8)
  for (const s of [-1, 1])
    for (const t of [-1, 1]) {
      const x = -0.821 + s * 0.128,
        y = 3.154 + t * 0.114
      panel(k, x, y, 0.273, 0.224, 0.206, black)
      if (t > 0)
        k.tri(
          [x - 0.081, y - 0.063, 0.28],
          [x + 0.076, y - 0.063, 0.28],
          [x + s * 0.046, y + 0.064, 0.28],
          gold
        )
      else {
        ellipse(k, x, y + 0.014, 0.28, 0.075, 0.045, gold, 8)
        panel(k, x, y - 0.045, 0.28, 0.128, 0.016, gold)
      }
    }
}

function poster(k: Kit, x: number, i: number) {
  const width = i === 3 ? 0.587 : 0.769,
    y = i === 3 ? 1.316 : 1.484,
    h = i === 3 ? 0.864 : 1.199
  panel(k, x, y, 0.136, width, h, '#302829')
  panel(k, x, y + h / 2 - 0.027, 0.141, width, 0.026, '#d3ac76')
  panel(k, x, y - h / 2 + 0.027, 0.141, width - 0.083, 0.037, '#d14b26')
  for (const s of [-1, 1]) {
    const dir = i === 2 ? -s : s,
      u = x + dir * width * 0.175,
      cy = y + s * h * 0.216
    // The centre offer shows two pizzas, the right one above a tray.
    if (s > 0 && i === 2) {
      for (const j of [-1, 1]) {
        ellipse(k, u + 0.103 * j, cy, 0.153 + j * 0.006, 0.118, 0.127, '#edab47', 10)
        ellipse(k, u + 0.103 * j, cy, 0.155 + j * 0.006, 0.091, 0.104, '#d36f38', 8)
      }
    } else if (s < 0 && i === 3) {
      panel(k, u, cy, 0.15, 0.298, 0.174, '#ebb576')
      for (let j = -2; j <= 2; j++)
        panel(k, u + j * 0.055, cy, 0.155, 0.04, 0.128, j % 2 ? '#a8472a' : '#cc7838')
    } else {
      ellipse(k, u, cy, 0.148, width * 0.248, h * 0.112, '#ecd396', 10)
      ellipse(k, u, cy + 0.021, 0.152, width * 0.214, h * 0.093, '#bd5829', 10)
      ellipse(k, u - 0.012, cy + 0.041, 0.157, width * 0.178, h * 0.067, s < 0 ? '#ac623b' : '#f5a338', 8)
    }
    ellipse(k, x - dir * width * 0.305, cy + 0.046, 0.162, 0.107, 0.104, s > 0 ? scarlet : gold, 8)
    panel(k, x - dir * width * 0.305, cy + 0.054, 0.169, 0.142, 0.021, '#fff1c4')
    for (const j of [0, 1])
      panel(k, u, cy - h * 0.157 - j * 0.034, 0.151, 0.219 + j * 0.08, 0.014, j ? '#cc8247' : '#f8d8a1')
  }
}

// Both February 2024 photographs show the orange diamond mesh beneath
// the counter. The end is visible through the door, back from the sill.
function counter(k: Kit, door: number) {
  const x = door - 0.332
  quad(
    k,
    [x - 0.396, 0.407, 0.032],
    [x + 0.406, 0.407, 0.032],
    [x + 0.459, 0.468, 0.032],
    [x - 0.349, 0.468, 0.032],
    '#423531'
  )
  panel(k, x, 0.834, 0.036, 0.782, 0.808, '#282126')
  panel(k, x, 0.883, 0.04, 0.786, 0.71, '#ec6829')
  panel(k, x, 0.883, 0.044, 0.739, 0.661, '#742d1d')
  // The left portion falls behind the offer board and the door jamb.
  // Clip each diagonal at the frame and keep both rows behind the glass.
  for (const s of [-1, 1]) {
    const z = 0.05 + s * 0.002
    // The stall riser hides the lowest two descending strips.
    for (let i = s < 0 ? -9 : -11; i <= 11; i++) {
      const y = 0.884 + i * 0.046
      const a = Math.max(-0.37, (0.553 - y) * 2),
        b = Math.min(0.37, (1.213 - y) * 2),
        u = x + s * a,
        v = x + s * b,
        low = y + a / 2,
        high = y + b / 2
      quad(k, [u, low - 0.008, z], [v, high - 0.008, z], [v, high + 0.008, z], [u, low + 0.008, z], '#ff974d')
    }
  }
  panel(k, x, 1.251, 0.06, 0.835, 0.058, coal)
  panel(k, x, 1.29, 0.057, 0.834, 0.023, '#e5b888')
  panel(k, x + 0.209, 1.416, 0.044, 0.227, 0.241, edge)
  panel(k, x + 0.209, 1.466, 0.049, 0.192, 0.106, '#9ad7ea')
}

const model: BuildingDetail = {
  id: 'w135033204',
  name: 'The Grill Peri Peri',
  aliases: ['52 Mill Road', 'Peri Peri - The Grill'],
  view: [1225.59, 355.44, 1222.8, 363.9, 3.5],
  ...windmillShop([1225.1, 365.3], 'brick:#ffd9a9', 6.428, (k, w) => {
    k.box(0, 6.414, 0.026, w, 0.103, 0.178, '#7c7063')
    for (const s of [-1, 1]) casement(k, s * 1.044 - 0.112)
    const pier = 0.259,
      door = w / 2 - 0.737,
      left = pier - w / 2,
      span = door - 0.521 - left,
      pane = span / 4
    surround(k, w, pier, 3.568, coal, edge)
    lettering(k, w)
    blade(k, w / 2 - 0.291)
    passage(k, w)
    // Frame the bright service aisle in the shared interior panorama.
    room(k, 0.0268, w - 2 * pier + 0.087, 2.764, 'cafeWindow:#e9dfda')
    counter(k, door)
    glazedDoor(k, door, 1.05, coal, -1, 0.239)
    panel(k, door, 0.139, 0.167, 0.369, 0.088, '#b9a277')
    panel(k, door, 1.753, 0.108, 0.351, 0.511, '#d96433')
    for (let j = 0; j < 5; j++) panel(k, door, 1.591 + j * 0.077, 0.116, 0.276, 0.029, '#ffc580')
    panel(k, door - 0.228, 1.836, 0.114, 0.211, 0.214, '#39947e')
    panel(k, door - 0.065, 2.078, 0.113, 0.285, 0.091, '#507760')
    const middle = left + span / 2
    k.box(middle, 0.385, 0.072, span, 0.849, 0.165, coal)
    k.box(middle, 0.835, 0.121, span + 0.022, 0.067, 0.239, edge)
    k.box(middle, 1.774, 0.203, span, 1.862, 0.015, 'plateGlass:#c5ced3')
    for (let i = 0; i < 4; i++) {
      const x = left + pane * (i + 0.5)
      jamb(k, x - pane / 2, 1.768, 0.158, 0.061, 1.898, 0.147, coal)
      panel(k, x, 0.438, 0.164, pane - 0.115, 0.489, edge)
      panel(k, x, 0.438, 0.172, pane - 0.144, 0.459, coal)
      panel(k, x, 0.652, 0.181, pane - 0.145, 0.032, black)
      if (i > 0) {
        for (const s of [-1, 1]) pendant(k, x + s * 0.244, 2.398 + 0.061 * s)
        poster(k, x - (i === 3 ? 0.068 : 0), i)
      } else {
        panel(k, x, 1.796, 0.059, pane - 0.014, 1.875, 'plaster:#50734d')
        k.sign(x, 1.978, 0.091, pane - 0.196, 0.361, 'Happy Eats', 'transparent', '#ff9bb4', 0, script)
        panel(k, x + 0.125, 1.163, 0.117, 0.431, 0.591, black)
        ellipse(k, x + 0.125, 1.18, 0.123, 0.149, 0.143, '#7b4064')
        panel(k, x + 0.125, 1.362, 0.121, 0.342, 0.031, gold)
      }
    }
  }),
}
export default model
