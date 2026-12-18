import type { Kit } from '../kit'
import { coventShop } from '../regional/millCoventShops'
import { bar, ellipse, panel, quad, slates } from '../regional/millPanels'
import type { Point } from '../regional/millParadeRoof'
import { chimney, sashLight } from '../regional/millPenguin'
import type { BuildingDetail } from './types'

// April 2026, west end of the lower pair. The hip follows the brick corners
// of the bay. A short capped stack sits on the ridge by No. 36.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=wn-8kzUaTWNFklNt6yzxWQ&heading=220.76&pitch=8&fov=49
// https://orders.zispiripiri.co.uk/locations/zis-piri-piri-cambridge-cambridge/cambridge
const maroon = '#743f48',
  timber = '#45282e',
  ivory = '#efe0bc',
  iron = 'metal:#393638',
  stock = 'stock:#b6ab92'

function upstairs(k: Kit) {
  const run = 0.48,
    depth = 0.629,
    half = 0.823
  function section(w: number, centre: boolean) {
    k.box(0, 4.81, -0.081, w + 0.042, 1.988, 0.174, stock)
    sashLight(
      k,
      0,
      4.653,
      0.019,
      w - (centre ? 0.395 : 0.229),
      1.559,
      'glass:#708294',
      '#dfdbcb',
      0.545,
      centre ? -0.46 : 0
    )
    if (centre) panel(k, 0, 4.653, 0.084, 0.061, 1.519, '#e8e3d6')
    k.box(0, 5.592, 0.033, w + 0.023, 0.264, 0.17, '#e8dec7')
    k.box(0, 5.831, 0.069, w + 0.104, 0.101, 0.221, iron)
  }
  k.at(1.008, 0, 0, 0, () => {
    k.at(0, 0, depth, 0, () => section(2 * half, true))
    for (const s of [-1, 1]) {
      k.at(s * (half + run / 2), 0, depth / 2, s * Math.atan2(depth, run), () =>
        section(Math.hypot(depth, run), false)
      )
      k.box(s * half, 4.646, depth - 0.065, 0.177, 1.65, 0.193, stock)
    }
    const top: Point = [0, 6.421, -1.104]
    const edge: Point[] = [
      [-1.436, 5.867, 0.006],
      [-0.897, 5.867, 0.794],
      [0.897, 5.867, 0.794],
      [1.436, 5.867, 0.006],
    ]
    for (let i = 1; i < edge.length; i++) {
      slates(k, edge[i - 1], edge[i], top, 'slate:#8d8985')
      if (i < 3) {
        // Fold a narrow flashing down onto each of the two slate planes.
        const [x, y, z] = edge[i]
        const toe: Point = [x, y + 0.034, z],
          ridge: Point = [0, top[1] + 0.034, top[2]]
        for (const side of [-1, 1]) {
          const dx = edge[i + side][0] - x,
            dz = edge[i + side][2] - z
          const f = 0.038 / Math.hypot(dx, dz)
          const lower: Point = [x + f * dx, y + 0.004, z + f * dz]
          quad(k, toe, lower, [f * dx, top[1] + 0.004, top[2] + f * dz], ridge, iron)
          k.tri(edge[i], toe, lower, iron)
        }
      }
    }
    slates(k, edge[0], edge[3], top, 'slate:#858282')
    quad(k, edge[0], edge[1], edge[2], edge[3], iron)
    quad(k, [-1.303, 3.822, 0], [-half, 3.822, depth], [half, 3.822, depth], [1.303, 3.822, 0], timber)
    // Fixed flagstaff, just in front of the centre sash.
    k.rod(-0.272, 3.773, 0.69, -0.371, 5.979, 1.284, 0.018, 'metal:#e5d8c0', 8)
    k.box(-0.272, 3.845, 0.652, 0.113, 0.136, 0.136, iron)
    k.tri([-0.366, 5.861, 1.247], [-0.323, 4.905, 0.994], [-0.223, 4.919, 1.041], '#d9cdba')
    k.tri([-0.366, 5.861, 1.247], [-0.223, 4.919, 1.041], [-0.167, 4.956, 1.026], '#ad7868')
  })
}

// Taper the broad brush strokes and carry the curves through from
// the large board to both faces of the small projecting blade.
// Pairs of brush edges in millimetres on the full-sized board.
const strokes = [
  [
    [0, 609, 27, 566],
    [948, 746, 799, 638],
    [1006, 679, 826, 613],
    [313, 119, 153, 57],
    [541, 109, 146, 15],
    [1769, 36, 1776, 18],
  ],
  [
    [1045, 462, 1113, 454],
    [930, 138, 962, 147],
  ],
  [
    [1107, 584, 1174, 607],
    [1116, 509, 1184, 532],
  ],
  [
    [1259, 571, 1311, 588],
    [1291, 477, 1314, 476],
  ],
  [
    [1775, 472, 1754, 448],
    [1629, 461, 1626, 423],
    [1471, 425, 1526, 399],
    [1406, 381, 1498, 380],
    [1405, 341, 1533, 369],
    [1481, 306, 1637, 342],
    [1583, 266, 1715, 301],
    [1609, 241, 1724, 266],
    [1578, 215, 1694, 230],
    [1470, 177, 1594, 184],
    [1284, 148, 1318, 121],
  ],
]

// Each new segment starts at the previous pair of points, with no
// overdraw or breaks at changes of direction or brush width.
function ribbon(k: Kit, z: number, paint: string) {
  let a: Point | undefined, b: Point | undefined
  return (u: number, v: number, r: number, t: number) => {
    const left: Point = [u, v, z],
      right: Point = [r, t, z]
    if (a && b) quad(k, a, b, right, left, paint)
    a = left
    b = right
  }
}

function script(k: Kit, x: number, y: number, z: number, scale: number, paint: string) {
  const mm = scale / 1000
  for (const stroke of strokes) {
    const edge = ribbon(k, z, paint)
    for (const [u, v, r, t] of stroke) edge(x + mm * u, y + mm * v, x + mm * r, y + mm * t)
  }
}

// The repeated small lettering can share the painted and luminous faces.
// Retain the full canvas resolution for the two longer lines on the fascia.
const bowl = [1, 0, 1, 9, 5.6, 9, 6.7, 6.8, 5.6, 4.6, 1, 4.6]
const letters: Record<string, number[][]> = {
  P: [bowl],
  I: [[1.5, 0, 1.5, 9]],
  R: [bowl, [3.6, 4.6, 6.7, 0]],
  O: [[1, 2, 1, 7, 2.5, 9, 5.5, 9, 7, 7, 7, 2, 5.5, 0, 2.5, 0, 1, 2]],
  E: [
    [6.8, 0, 1.2, 0, 1.2, 9, 6.8, 9],
    [1.2, 4.6, 6.2, 4.6],
  ],
  N: [
    [1.2, 0, 1.2, 9],
    [1.2, 9, 6.8, 0],
    [6.8, 0, 6.8, 9],
  ],
  '3': [
    [1, 7.7, 2.5, 9, 5.4, 9, 6.5, 7.2, 4, 4.8, 2.7, 4.8],
    [4, 4.8, 6.7, 2.8, 5.3, 0, 2.5, 0, 1, 1.3],
  ],
  '6': [[6.5, 8, 5.2, 9, 2.7, 9, 1, 6.1, 1, 2, 2.7, 0, 5.2, 0, 6.7, 2.7, 5, 5.2, 2.7, 5.2, 1, 3.5]],
  a: [
    [1, 5.1, 2.5, 6.2, 5, 6.2, 6.3, 4.8, 6.3, 0],
    [6.3, 3.8, 2.3, 3.5, 1, 1.4, 3, 0, 6.3, 1.3],
  ],
}

function smallText(
  k: Kit,
  x: number,
  y: number,
  z: number,
  label: '36a' | 'PIRI PIRI' | 'OPEN',
  w: number,
  h: number,
  weight: number,
  paint: string
) {
  const advance = (letter: string) => (letter === 'I' ? 3 : letter === ' ' ? 4 : 8)
  const dx = w / [...label].reduce((n, letter) => n + advance(letter), 0),
    dy = h / 9
  let cursor = x - w / 2
  for (const letter of label) {
    for (const line of letters[letter] ?? []) {
      // Bisect each bend so the front of the stroke stays continuous.
      const edge = ribbon(k, z, paint)
      for (let i = 0; i < line.length; i += 2) {
        const u = cursor + dx * line[i],
          v = y - h / 2 + dy * line[i + 1]
        const a = Math.max(0, i - 2),
          b = Math.min(line.length - 2, i + 2)
        const tx = (line[b] - line[a]) * dx,
          ty = (line[b + 1] - line[a + 1]) * dy
        if (!tx && !ty) continue
        const scale = weight / (2 * Math.sqrt(tx * tx + ty * ty))
        const sx = ty * scale,
          sy = tx * scale
        edge(u - sx, v + sy, u + sx, v - sy)
      }
    }
    cursor += dx * advance(letter)
  }
}

function lettering(k: Kit) {
  const z = 0.716
  script(k, -2.405, 2.922, z, 1, ivory)
  k.sign(0.028, 3.292, z, 1.076, 0.306, 'piri piri', 'transparent', '#ce4d39', 0, {
    font: 'Arial,sans-serif',
    weight: 600,
    height: 0.975,
  })
  for (let i = 0; i < 5; i++) ellipse(k, 0.687 + i * 0.212, 3.291, z, 0.032, 0.032, ivory, 6)
  k.sign(
    1.125,
    2.891,
    z - 0.008,
    3.652,
    0.165,
    'food to enjoy • food to share • food to go',
    'transparent',
    ivory,
    0,
    {
      font: 'Arial,sans-serif',
      weight: 500,
      height: 0.94,
      tracking: 0.03,
    }
  )
}

function fascia(k: Kit, w: number) {
  k.box(0, 3.272, 0.339, w - 0.02, 1.092, 0.72, maroon)
  bar(k, 0, 2.724, 0.701, w - 0.019, 0.055, 0.718, timber)
  lettering(k)
  for (const side of [-1, 1])
    smallText(k, side * (w / 2 - 0.372), 3.297, 0.717, '36a', 0.347, 0.139, 0.018, ivory)
  for (const x of [-1.91, 0.339, 1.987]) {
    k.box(x, 3.835, 0.632, 0.054, 0.079, 0.423, iron)
    k.box(x, 3.86, 0.835, 0.211, 0.098, 0.138, iron, 0.21)
    panel(k, x, 3.839, 0.916, 0.154, 0.024, '#ded5b2')
  }
  const post = 0.22 - w / 2
  k.box(post, 4.681, 0.529, 0.066, 0.086, 1.098, iron)
  k.box(post, 4.259, 0.629, 0.119, 0.801, 0.841, timber)
  for (const s of [-1, 1])
    k.at(post + s * 0.062, 0, 0.629, (s * Math.PI) / 2, () => {
      panel(k, 0, 4.26, 0.002, 0.766, 0.726, '#fff0c6')
      script(k, -0.332, 4.19, 0.013, 0.374, maroon)
      smallText(k, 0, 4.085, 0.013, 'PIRI PIRI', 0.579, 0.076, 0.013, maroon)
    })
}

// The June 2024 view shows a single transom continuing over the doorway,
// a row of ceiling spots and notices on the second pane.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=CIHM0ogKEICAgICLxqmt_wE&heading=211&pitch=13&fov=81
function counter(k: Kit, w: number) {
  const door = (w - 1.714) / 2,
    left = 0.325 - w / 2,
    divider = door - 0.625
  const span = divider - left,
    centre = (divider + left) / 2
  k.box(0, 1.364, 0.021, w - 0.399, 2.749, 0.026, 'restaurantWindow:#513b37')
  // Dark soffit, menu displays and a slatted return beside the recessed
  // door. Keep the view through the counter and across the entrance.
  panel(k, 0, 2.492, 0.042, w - 0.514, 0.421, '#544541')
  panel(k, door + 0.371, 1.147, 0.048, 0.432, 2.291, '#80654f')
  for (let i = 0; i < 5; i++) panel(k, door + 0.171 + i * 0.083, 1.148, 0.06, 0.014, 2.294, '#4f3a31')
  for (const x of [-2.119, -1.198]) {
    panel(k, x, 1.908, 0.05, 0.87, 0.426, '#332a2a')
    panel(k, x, 2.042, 0.061, 0.762, 0.062, '#b46750')
    for (let i = 0; i < 6; i++)
      panel(k, x + 0.057 - (i % 2) * 0.249, 1.833 + 0.051 * Math.floor(i / 2), 0.066, 0.187, 0.017, '#d9c8ab')
    panel(k, x + 0.297, 1.891, 0.067, 0.108, 0.14, '#b88557')
    for (const u of [-0.21, 0.21]) panel(k, x + u, 2.21, 0.054, 0.014, 0.186, '#343432')
  }
  panel(k, centre, 0.682, 0.068, span - 0.032, 0.508, '#826249')
  for (let i = 1; i < 21; i++) panel(k, left + (i * span) / 21, 0.677, 0.074, 0.029, 0.484, '#533b2f')
  bar(k, centre, 0.949, 0.131, span, 0.071, 0.109, '#d4c4ac')
  for (const x of [-1.474, 0.165, 1.668]) {
    for (const i of [-1, 0, 1]) {
      const y = 2.487 + i * 0.157
      panel(k, x + i * 0.106, y, 0.063, 0.147 + i * 0.025, 0.036, '!#f6e1b5')
    }
  }
  // Till, laminated cards and the lit roundel behind the glass.
  k.box(0.671, 1.079, 0.114, 0.081, 0.24, 0.074, iron)
  k.box(0.671, 1.232, 0.107, 0.425, 0.235, 0.077, '#36302c', 0.168)
  panel(k, 0.671, 1.262, 0.173, 0.34, 0.059, '#242e2d')
  panel(k, 0.782, 1.267, 0.184, 0.053, 0.011, '!#84bd92')
  // Small stacks of folded takeaway cartons, behind the first pane.
  k.box(-2.12, 1.153, 0.083, 0.327, 0.335, 0.084, '#705036')
  for (let i = 0; i < 5; i++) {
    const x = -2.12 + Math.sin(i) * 0.02,
      y = 1.018 + i * 0.068
    panel(k, x, y, 0.131, 0.328, 0.061, '#c89862')
    panel(k, x, y + 0.019, 0.139, 0.338, 0.011, '#eadabe')
  }
  for (let i = 0; i < 4; i++) {
    const x = 1.009 + (i % 2) * 0.211,
      y = 1.684 + Math.floor(i / 2) * 0.159
    panel(k, x, y, 0.172, 0.19, 0.13, ['#cfbeab', '#abbb65', '#628bb9', '#ddd6ce'][i])
    for (const u of [-0.021, 0.021]) panel(k, x, y + u, 0.179, 0.116, 0.012, '#493d40')
  }
  const arc = (i: number, r: number): Point => [
    0.403 + r * Math.cos((i * Math.PI) / 8),
    1.838 + r * 0.698 * Math.sin((i * Math.PI) / 8),
    0.165,
  ]
  for (let i = 0; i < 16; i++)
    quad(k, arc(i, 0.29), arc(i + 1, 0.29), arc(i + 1, 0.274), arc(i, 0.274), '!#f05c48')
  smallText(k, 0.403, 1.842, 0.172, 'OPEN', 0.412, 0.096, 0.017, '!#f65a44')
  k.box(centre, 1.564, 0.196, span - 0.036, 2.288, 0.011, 'plateGlass:#aaabb6')
  k.box(centre, 0.193, 0.137, span, 0.458, 0.184, timber)
  for (const x of [centre - span / 4, centre + span / 4]) {
    panel(k, x, 0.208, 0.24, span / 2 - 0.134, 0.317, '#281f24')
    panel(k, x, 0.207, 0.248, span / 2 - 0.182, 0.267, '#553039')
  }
  for (const side of [-1, 1]) {
    k.box(side * (w / 2 - 0.158), 1.346, 0.107, 0.289, 2.769, 0.227, '#4a494c')
    for (let i = 1; i <= 6; i++) panel(k, side * (w / 2 - 0.158), i * 0.411, 0.229, 0.284, 0.016, '#686566')
  }
  for (const x of [left, centre, divider, w / 2 - 0.298]) k.box(x, 1.352, 0.183, 0.073, 2.739, 0.143, timber)
  k.box(0, 2.284, 0.207, w - 0.604, 0.071, 0.109, timber)
  k.box(door, 1.154, 0.085, 1.16, 2.219, 0.012, 'plateGlass:#a9afaf')
  k.box(door, 2.511, 0.124, 1.164, 0.384, 0.024, 'plateGlass:#b9bcc5')
  k.box(door, 0.029, 0.121, 1.226, 0.077, 0.258, 'stone:#b29e8b')
  k.box(door + 0.48, 1.138, 0.124, 0.033, 0.384, 0.082, 'metal:#d8c499')
}

function chickenShop(k: Kit, w: number) {
  chimney(k, -w / 2 - 0.091, 8.143, -4.072, 0.634, 0.968, stock, [])
  upstairs(k)
  fascia(k, w)
  counter(k, w)
}
const model: BuildingDetail = {
  id: 'w135037197',
  name: "Zi's Piri Piri",
  aliases: ['36A Mill Road', 'Zis Piri Piri'],
  view: [1162.84, 314.78, 1156.7, 327.25, 3.42],
  ...coventShop({ front: [1159.3, 328.8], wall: stock, eaves: 5.88, ridge: 7.52, end: 'west' }, chickenShop),
}
export default model
