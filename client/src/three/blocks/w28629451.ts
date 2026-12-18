import type { Kit } from '../kit'
import { aluminium, charcoal, wayfinding } from '../regional/junction'
import { disc, jamb, panel, ribs, sheet, shelf } from '../regional/leisureFacades'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// Plowman Brown's larch has silvered since the 2005 opening. The 2025
// guide shows three banks of three lights, with two rows of tilting sashes.
// https://www.cambridge2000.com/cambridge2000/html/2005/P31317292.html
// https://www.junction.co.uk/wp-content/uploads/2025/10/Snow-White-School-Pack-2025.pdf#page=5
// https://www.junction.co.uk/wp-content/uploads/2024/06/TAFF-Visual-Story-2024.pdf#page=10
// https://commons.wikimedia.org/wiki/File:Cambridge_Leisure_Park_-_geograph.org.uk_-_7646198.jpg
const steel = 'metal:#697985',
  pale = 'metal:#9eacb0'
const pane = 'glass:#293943',
  dark = '#212629'
const larch = ['#514943', '#453d37', '#554e49', '#625953', '#493f37', '#645f5b', '#4f4c49', '#373432']
const foyerRoof = 7.82
const hallEaves = 5.757

function boards(k: Kit, w: number, front = false, flank = false) {
  const n = Math.round(w / (front ? 0.157 : 0.176))
  // The narrow side returns alternate proud and recessed strips. One
  // continuous sheet supplies the recessed boards behind the studio.
  k.box(0, foyerRoof / 2, -0.016, w + 0.027, foyerRoof, 0.092, flank ? '#433b35' : '#262423')
  for (let j = 0; j < n; j++) {
    if (flank && j % 2) continue
    const x = ((j + 0.5 - n / 2) * w) / n
    if (front && Math.abs(x) < 4.077) continue
    const seed = j * 5 + Math.floor(j / 3) + Math.floor(j / 8) * 7
    const z = 0.055 + 0.004 * (j % 3)
    const b = w / n - 0.015
    // Continuous instanced boards behind the horizontal drip. In the
    // public frontage some lower lengths have weathered differently.
    k.box(x, 4.069, z - 0.019, b, 7.473, 0.038, larch[(seed + 2) % 8])
    if (front && j % 3) panel(k, x, 2.253, z + 0.006, b, 3.841, larch[(seed * 3) % 8])
    // Rain streaks below the metal drip over the lower boards.
    const run = 0.12 + (seed % 7) * 0.057
    if (seed % (front ? 3 : 8) === 0) panel(k, x, 4.168 - run / 2, z + 0.013, b * 0.87, run, '#715341')
    if (front && j % 4 === 0) panel(k, x + b * 0.29, 3.958, z + 0.019, 0.017, 7.017, '#372e29')
  }
  k.box(0, 0.162, 0.032, w, 0.416, 0.152, '#928c82')
  for (const y of [4.21, foyerRoof]) k.box(0, y, 0.079, w, 0.076, 0.173, pale)
}

function topLight(k: Kit, x: number) {
  const y = 5.794
  panel(k, x, y, 0.078, 1.125, 1.242, '#645348')
  panel(k, x, y, 0.106, 0.895, 0.906, dark)
  k.box(x, y, 0.118, 0.766, 0.704, 0.012, pane)
  for (const s of [-1, 1]) jamb(k, x + s * 0.483, y, 1.158, 0.071, 0.249, '#6a6156')
  k.box(x, 6.367, 0.158, 1.246, 0.076, 0.328, pale)
  k.box(x, 5.26, 0.121, 1.074, 0.101, 0.219, '#71645b')
  panel(k, x, 5.913, 0.154, 0.842, 0.057, steel)
}

// Repeated vinyl door marks and the larger J1 in the arcade. Stroke the
// two glyphs at façade scale so they can share the infill geometry.
function venueMark(k: Kit, x: number, y: number, z: number, h: number, second: boolean) {
  const ink = second ? '#c5d4ce' : '#eee8d8'
  const at = (u: number, v: number): [number, number, number] => [x + u * h, y + (v - 0.5) * h, z]
  const bar = (l: number, b: number, r: number, t: number) =>
    sheet(k, at(l, b), at(r, b), at(r, t), at(l, t), ink)
  const bend = (u: number, v: number, from: number, to: number) => {
    const point = (i: number, r: number) => {
      const angle = from + ((to - from) * i) / 10
      return at(u + r * Math.cos(angle), v + r * Math.sin(angle))
    }
    for (let i = 0; i < 10; i++)
      sheet(k, point(i, 0.145), point(i, 0.3), point(i + 1, 0.3), point(i + 1, 0.145), ink)
  }
  bend(-0.352, 0.3, 0, -Math.PI)
  bar(-0.207, 0.3, -0.052, 1)
  if (second) {
    bend(0.366, 0.7, Math.PI, -0.661)
    sheet(k, at(0.061, 0.146), at(0.288, 0.146), at(0.603, 0.516), at(0.481, 0.611), ink)
    bar(0.061, 0, 0.668, 0.146)
  } else {
    bar(0.308, 0, 0.473, 1)
    sheet(k, at(0.085, 0.637), at(0.308, 0.809), at(0.308, 1), at(0.085, 0.817), ink)
  }
}

function porch(k: Kit, x: number, w: number, depth: number) {
  // The two side entries are inside the small spurs of the surveyed front.
  k.at(x, 0, 0, 0, () => {
    k.box(0, 1.596, (depth - 0.13) / 2, w - 0.09, 3.234, depth - 0.13, steel)
    k.box(0, 3.243, depth / 2, w + 0.131, 0.156, depth + 0.212, pale)
    k.box(0, 3.123, depth / 2, w + 0.097, 0.103, depth + 0.133, charcoal)
    panel(k, 0, 1.463, depth - 0.1, w - 0.111, 2.91, '#17262a')
    panel(k, 0, 1.624, depth - 0.081, w - 0.207, 1.623, '#2f3b3f')
    panel(k, -w * 0.193, 1.567, depth - 0.071, 0.491, 0.645, '#50595a')
    panel(k, 0, 0.568, depth - 0.036, w - 0.127, 0.602, '#544438')
    shelf(k, 0, 0.884, w - 0.096, depth - 0.126, depth + 0.026, steel)
    k.box(0, 1.468, depth + 0.028, w - 0.148, 2.854, 0.025, 'plateGlass:#8c9ca2')
    for (const s of [-1, 1]) k.box(s * (w / 2 - 0.049), 1.573, depth, 0.096, 3.193, 0.159, steel)
    for (const y of [0.131, 0.456, 2.219, 2.884]) k.box(0, y, depth + 0.063, w, 0.085, 0.077, steel)
    venueMark(k, 0, 1.431, depth + 0.068, 0.598, true)
    k.sign(0, 2.563, depth + 0.064, 1.655, 0.286, 'BOX OFFICE', 'transparent', '#fef5df', 0, wayfinding)
    for (const s of [-1, 1]) {
      k.at((s * w) / 2, 0, depth / 2, (s * Math.PI) / 2, () => {
        panel(k, 0, 1.37, 0.021, depth - 0.118, 2.757, dark)
        for (const j of [-1, 1]) {
          const u = j * 0.474
          panel(k, u, 1.264, 0.047, 0.919, 2.557, steel)
          panel(k, u, 1.307, 0.062, 0.82, 2.329, '#566570')
          panel(k, j * 0.374, 1.462, 0.081, 0.181, 1.298, '#263033')
          k.box(j * 0.374, 1.464, 0.091, 0.115, 1.17, 0.01, pane)
          k.box(j * 0.093, 1.244, 0.118, 0.036, 2.312, 0.055, aluminium)
          for (const y of [0.169, 2.309]) jamb(k, j * 0.093, y, 0.049, 0.052, 0.143, aluminium)
          k.box(j * 0.978, 1.547, 0.047, 0.081, 3.134, 0.089, steel)
        }
        k.box(0, 2.592, 0.048, depth - 0.069, 0.092, 0.11, pale)
        k.sign(-0.69 * s, 1.332, 0.089, 1.797, 0.272, 'ENTRANCE', 'transparent', '#f8f4eb', 0, {
          ...wayfinding,
          vertical: true,
        })
      })
    }
  })
}

function programme(k: Kit, side: number) {
  const mid = side * 9.573
  panel(k, mid, 1.004, 0.108, 4.705, 0.751, steel)
  k.box(mid, 1.015, 0.118, 4.514, 0.543, 0.012, pane)
  for (const j of [-1, 0, 1]) panel(k, mid + j * 1.129, 1.015, 0.144, 0.067, 0.565, charcoal)
  k.box(mid, 1.394, 0.136, 4.768, 0.063, 0.181, pale)
  for (let j = 0; j < 4; j++) {
    const x = mid + (j - 1.5) * 1.213
    k.box(x, 2.294, 0.093, 0.957, 1.307, 0.119, pale)
    const accent = ['#686384', '#aa525f', '#94405f', '#953d4e'][(j + (side > 0 ? 1 : 0)) % 4]
    panel(k, x, 2.29, 0.162, 0.873, 1.219, accent)
    // Faceted coloured paper and type bars suggest the changing programme.
    sheet(
      k,
      [x - 0.367, 2.51, 0.175],
      [x - 0.249, 1.981, 0.175],
      [x + 0.316, 2.103, 0.175],
      [x + 0.368, 2.711, 0.175],
      '#cbaaa0'
    )
    k.tri([x - 0.286, 2.588, 0.186], [x + 0.224, 2.191, 0.186], [x + 0.319, 2.547, 0.186], '#503c4c')
    for (const y of [1.821, 1.892, 2.794]) panel(k, x, y, 0.196, 0.679, 0.037, '#e3d5c5')
  }
  for (const x of [mid - 0.565, side * 12.204]) {
    disc(k, x, 3.039, 0.113, 0.172, steel)
    disc(k, x, 3.042, 0.145, 0.148, '!#ece4cd')
  }
}

function foyer(k: Kit) {
  // Narrow cut-away between the outer curtain wall and a brick bar with
  // steel stair flights, based on the venue's 2024 visual guide, page 11.
  panel(k, 0, 3.921, 0.061, 8.323, 7.769, '#443c39')
  panel(k, 0, 1.52, 0.078, 8.276, 2.668, '#754f3e')
  panel(k, 0, 1.637, 0.105, 3.86, 1.101, '#272d2f')
  for (let i = -7; i <= 7; i++) panel(k, i * 0.237, 1.322, 0.12, 0.13, 0.388, i % 3 ? '#586453' : '#a98255')
  panel(k, 0, 1.099, 0.153, 4.085, 0.135, pale)
  for (const side of [-1, 1]) {
    const u = side * 4.122,
      v = side * 0.777
    sheet(k, [u, 0.393, 0.122], [v, 2.747, 0.122], [v, 3.664, 0.122], [u, 1.31, 0.122], charcoal)
    for (let j = 0; j < 10; j++) {
      const x = u + ((v - u) * (j + 0.5)) / 10
      panel(k, x, 0.692 + j * 0.237, 0.147, 0.325, 0.071, '#a79b81')
    }
    for (const y of [1.339, 4.388])
      sheet(k, [u, y, 0.169], [v, y + 2.353, 0.169], [v, y + 2.416, 0.169], [u, y + 0.063, 0.169], pale)
    panel(k, side * 2.576, 5.364, 0.123, 2.921, 3.338, '#34383c')
    panel(k, side * 2.824, 3.563, 0.14, 2.153, 0.479, '#8b5744')
  }
  for (const x of [-3.72, -2.731, -1.213, 1.213, 2.731, 3.72])
    panel(k, x, 4.732, 0.167, 0.172, 0.067, '!#efcca5')
  k.box(0, 3.943, 0.226, 8.294, 7.748, 0.029, 'plateGlass:#627b8f')
  const pitch = 8.28 / 9
  for (let j = 0; j <= 9; j++) {
    const u = (j - 4.5) * pitch
    k.box(u, 3.92, 0.266, j % 3 ? 0.061 : 0.198, 7.857, 0.156, steel)
    if (j === 9) continue
    const x = u + pitch / 2
    for (const y of [1.218, 7.166]) {
      const angle = y < 2 ? -0.147 : -0.292
      k.box(x, y, 0.385, 0.857, 1.077, 0.077, steel, angle)
      k.box(x, y, 0.433, 0.762, 0.96, 0.051, pane, angle)
    }
  }
  for (const y of [0.534, 1.859, 3.011, 4.191, 5.368, 6.571, 7.813])
    k.box(0, y, 0.267, 8.335, 0.091, 0.129, steel)
  for (const [i, word] of ['CAMBRIDGE', 'JUNCTION'].entries()) {
    k.sign(
      0,
      2.653 - i * 0.467,
      0.356 + i * 0.007,
      7.486,
      0.51,
      Array(3)
        .fill(word)
        .join(i ? '     ' : '    '),
      'transparent',
      '#aebec2',
      0,
      { ...wayfinding, height: 1.029 }
    )
  }
  for (const side of [-1, 1]) {
    for (let j = 0; j < 3; j++) topLight(k, side * (5.661 + j * 2.85))
    programme(k, side)
  }
  porch(k, -4.955, 2.178, 2.335)
  porch(k, 5.337, 2.88, 2.193)
}

function grille(k: Kit, x: number, y: number, w: number, h: number, z: number) {
  panel(k, x, y, z, w + 0.124, h + 0.118, pale)
  ribs(k, x, y, z + 0.036, w, h, Math.round(h / 0.088), '#637480')
}

function auditoriumNumber(k: Kit, height: number, z: number, rear: boolean) {
  // Each painted section of the large 2 stops at the edge of a slat.
  for (let j = 0; j < 33; j++) {
    const y = ((j + 0.5) * height) / 33
    const paint = (l: number, r: number) => {
      const scale = rear ? 1.478 : 1
      const x = (rear ? -4.987 : 6.063) + ((l + r) / 2 - 6.063) * scale
      panel(k, x, y, z, (r - l) * scale, 0.123, rear ? '#b05136' : '#ca673a')
    }
    if (j < 5) paint(4.079, 8.064)
    else if (j < 20) {
      const u = 4.074 + (j - 4) * 0.188
      paint(u, Math.min(u + 1.132, 8.064))
    } else {
      const half = Math.sqrt(1 - ((j - 20) / 13) ** 2) * 1.991
      const inner = Math.sqrt(Math.max(0, 1 - ((j - 20) / 8) ** 2)) * 1.039
      if (inner > 0) {
        if (j > 21) paint(6.063 - half, 6.063 - inner)
        paint(6.063 + inner, 6.063 + half)
      } else paint(6.063 - half, 6.063 + half)
    }
  }
}

// The loading side has a much larger red 2, white channels and a
// roller shutter on the right. The roof lip falls towards Clifton Way.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=xOrXdGiQJUgtmxT2enTMwA&heading=177&pitch=8
function loadingBay(k: Kit, w: number) {
  const mid = 7.72
  k.box(mid, 1.889, 0.134, 3.945, 3.856, 0.109, charcoal)
  ribs(k, mid, 1.849, 0.218, 3.712, 3.758, 38, '#99a6ad')
  for (const s of [-1, 1]) k.box(mid + s * 1.911, 1.851, 0.238, 0.113, 3.796, 0.188, steel)
  k.box(mid, 3.886, 0.24, 4.063, 0.293, 0.445, pale)
  for (const x of [-10.629, -3.19, 3.728, 11.035]) {
    k.box(x, 3.551, 0.137, 0.133, 0.406, 0.206, steel)
    disc(k, x, 3.618, 0.264, 0.17, '!#efebe0')
  }
  k.box(0, 7.784, 0.318, w + 0.179, 0.189, 0.753, steel, 0.119)
  k.box(0, 7.744, 0.68, w + 0.256, 0.206, 0.064, pale)
}

function theatre(k: Kit) {
  // The original volumes are visible in 5th Studio's site analysis. Keep
  // the auditorium close to the front, with lower wings on either side.
  // https://www.5thstudio.co.uk/projects/cambridge-junction-redevelopment/
  k.at(1260.26, foyerRoof, 1477.286, -0.009, () => {
    const height = 5.633,
      depth = 26.513
    k.box(0, 2.793, 0, 16.163, 5.672, depth, '#24211f')
    for (let i = 0; i < 4; i++) {
      const w = i % 2 ? depth : 16.163,
        d = i % 2 ? 8.0815 : depth / 2
      k.at(0, 0, 0, (i * Math.PI) / 2, () => {
        for (let j = 0; j < 33; j++) {
          const y = ((j + 0.5) * height) / 33
          panel(k, 0, y, d + 0.072, w, 0.121, j % 3 ? '#423d39' : '#524a45')
          if (i % 2 === 0) shelf(k, 0, y - 0.06, w, d, d + 0.073, '#403630')
        }
        for (let j = -3; j <= 3; j++)
          panel(k, (j * (w - 0.046)) / 6, height / 2, d + 0.083, 0.044, height, steel)
        k.box(0, height, d, w + 0.173, 0.079, 0.227, steel)
        if (i === 0 || i === 2) auditoriumNumber(k, height, d + 0.103, i === 2)
        if (i === 0) {
          for (const s of [-1, 1]) {
            const x = s * 7.933
            k.box(x, 2.23, d + 0.146, 0.105, 4.564, 0.108, pale)
            k.box(x, 4.532, d + 0.211, 0.312, 0.414, 0.219, '#ddd9d2')
          }
        }
        if (i === 2) {
          for (const x of [-0.385, 7.746]) {
            k.box(x, height / 2, d + 0.126, 0.122, height, 0.132, '#c0c5c5')
            panel(k, x, height / 2, d + 0.206, 0.069, height, pale)
          }
        }
        if (i === 1 || i === 3) {
          grille(k, i === 1 ? -8.43 : 8.43, 2.402, 1.715, 2.626, d + 0.104)
          grille(k, i === 1 ? -5.672 : 5.672, 3.399, 0.786, 0.576, d + 0.104)
        }
      })
    }
    const u = -5.322,
      d = depth / 2 + 0.147
    panel(k, u, 3.071, d, 3.527, 1.966, '#20242a')
    for (const s of [-1, 1]) {
      const y = 3.071 + s * 0.983
      k.tri([u - 1.7635, y, d], [u + 1.7635, y, d], [u, y + s * 0.935, d], '#20242a')
    }
    const lettering = { ...wayfinding, font: 'Georgia', weight: 900, height: 1.054 }
    k.sign(u, 3.542, d + 0.024, 3.237, 0.578, 'CAMBRIDGE', 'transparent', '#f3f4ed', 0, lettering)
    k.sign(u, 3.003, d + 0.031, 3.204, 0.603, 'JUNCTION', 'transparent', '#f3f4ed', 0, lettering)
    panel(k, u, 2.496, d + 0.024, 1.532, 0.037, '#d4d0c4')
  })
}

// The older J1 shed has a broad hipped roof above its projecting arcade.
// https://commons.wikimedia.org/wiki/File:Cambridge_Leisure_Park_-_geograph.org.uk_-_7646199.jpg
function hallRoof(k: Kit) {
  const h = hallEaves + 0.038
  const corners: [number, number, number][] = [
    [1284.295, h, 1489.241],
    [1318.128, h, 1489.853],
    [1318.46, h, 1456.853],
    [1284.46, h, 1456.364],
  ]
  const apex: [number, number, number] = [1301.492, 11.625, 1473.117]
  for (let j = 0; j < 4; j++) {
    const a = corners[j],
      b = corners[(j + 1) % 4]
    const len = Math.hypot(a[0] - b[0], a[2] - b[2])
    k.tri(a, b, apex, 'slate:#a78b76', [
      [0, 0],
      [len, 0],
      [len / 2, 18],
    ])
    const s = j % 2 ? 0.069 : -0.069
    k.tri([a[0] + s, h, a[2]], [a[0] - s, h, a[2]], apex, '#716456')
  }
}

// Two galvanised extract ducts turn over the rear eaves. The straight
// runs and collars share the same cylinder as the four elbow segments.
function extract(k: Kit, x: number) {
  k.rod(x, 3.481, 1456.182, x, 7.553, 1456.182, 0.465, aluminium)
  for (const y of [3.906, 5.507, 7.108]) k.cyl(x, y, 1456.182, 0.495, 0.495, 0.056, pale, 8)
  for (let j = 0; j < 4; j++) {
    const t = ((j + 0.5) * Math.PI) / 8
    const a = (j * Math.PI) / 8,
      b = ((j + 1) * Math.PI) / 8
    const dy = Math.cos(t) * 0.092,
      dz = Math.sin(t) * 0.092
    k.rod(
      x,
      7.506 + Math.sin(a) - dy,
      1457.182 - Math.cos(a) - dz,
      x,
      7.506 + Math.sin(b) + dy,
      1457.182 - Math.cos(b) + dz,
      0.465,
      aluminium
    )
  }
  k.rod(x, 8.506, 1457.135, x, 8.506, 1466.431, 0.465, aluminium)
  k.box(x, 3.312, 1456.352, 1.27, 0.55, 1.493, steel)
}

function doubleDoors(k: Kit, x: number, w: number, z: number) {
  panel(k, x, 1.273, z, w, 2.608, charcoal)
  for (const s of [-1, 1]) {
    panel(k, x + s * w * 0.237, 1.251, z + 0.024, w * 0.459, 2.518, '#3a4144')
    k.box(x + s * w * 0.222, 1.447, z + 0.046, 0.276, 1.124, 0.012, pane)
    panel(k, x + s * w * 0.222, 1.722, z + 0.079, 0.168, 0.076, '#a99d82')
    k.box(x + s * 0.127, 1.214, z + 0.089, 0.039, 1.106, 0.112, aluminium)
    panel(k, x + s * w * 0.231, 0.166, z + 0.037, w * 0.443, 0.244, '#575d5f')
  }
  k.box(x, 2.579, z + 0.054, w + 0.114, 0.084, 0.216, steel)
}

function musicHall(k: Kit, w: number) {
  const pitch = (w - 0.39) / 8
  panel(k, 0, 2.861, 0.042, w, 5.84, '#d9d6ca')
  panel(k, 0, 1.362, 0.072, w, 2.84, '#27282a')
  // Integral threshold within the occupied polygon. The outside edge
  // ends at the columns, leaving the existing public paving unchanged.
  k.box(0, -0.016, 0.995, w, 0.106, 2.022, '#969087')
  k.box(0, 5.567, 0.983, w, 0.187, 2.146, '#7b746a')
  for (let i = 0; i <= 8; i++) {
    const x = (i - 4) * pitch
    k.box(x, 2.781, 1.931, 0.131, 5.581, 0.226, steel)
    for (const z of [1.811, 2.051]) k.box(x, 2.774, z, 0.256, 5.569, 0.031, steel)
    k.box(x, 5.389, 1.004, 0.176, 0.246, 2.171, steel)
    k.box(x, 5.129, 1.553, 0.113, 0.149, 0.932, steel, 0.782)
    k.box(x, 0.156, 1.93, 0.283, 0.287, 0.318, charcoal)
    if (i === 8) continue
    const u = x + pitch / 2
    doubleDoors(k, u, 2.584, 0.115)
    k.box(u, 2.812, 0.131, 1.117, 0.186, 0.247, charcoal)
    panel(k, u, 2.818, 0.262, 0.938, 0.084, '!#d8d3b4')
    if (i >= 3) {
      grille(k, u, 4.236, 1.164, 0.864, 0.088)
      panel(k, u + 1.451, 3.029, 0.116, 0.165, 0.239, steel)
      panel(k, u + 1.451, 3.029, 0.149, 0.112, 0.148, '!#d0c8b3')
    }
  }
  k.box(0, 5.565, 2.094, w + 0.036, 0.281, 0.179, steel)
  k.box(0, 5.733, 2.1, w + 0.156, 0.087, 0.295, charcoal)
  // Intertwined pale lines on the dark fascia seen through the columns.
  const u = -pitch * 2.5
  k.box(u, 4.134, 0.109, pitch * 3, 2.125, 0.127, '#302b2c')
  for (let j = 0; j < 3; j++) {
    const point = (i: number) => 0.732 * Math.sin(((i + j * 7) * Math.PI) / 12)
    for (let i = 0; i < 60; i += 2) {
      const l = u + (i / 60 - 0.5) * (pitch * 3 - 0.293),
        r = l + (pitch * 3 - 0.293) / 30
      const y = 4.082 + point(i),
        t = 4.082 + point(i + 2)
      const z = 0.19 + j * 0.013
      sheet(
        k,
        [l, y - 0.096, z],
        [r, t - 0.096, z],
        [r, t + 0.096, z],
        [l, y + 0.096, z],
        ['#97654d', '#a6a199', '#615753'][j]
      )
    }
  }
  venueMark(k, u, 4.125, 0.232, 1.168, false)
}

function service(k: Kit, w: number) {
  k.box(0, hallEaves / 2, 0.008, w + 0.042, hallEaves, 0.12, 'stock:#b9a486')
  panel(k, 0, 0.116, 0.086, w, 0.292, '#776b5d')
  for (const s of [-1, 1]) {
    doubleDoors(k, s * 0.32 * w, 2.575, 0.091)
    grille(k, s * 0.283 * w, 4.387, 1.162, 0.714, 0.095)
    k.box(s * (w / 2 - 0.537), 2.781, 0.127, 0.135, 5.624, 0.139, steel)
    for (const y of [0.514, 2.337, 4.738]) panel(k, s * (w / 2 - 0.537), y, 0.211, 0.181, 0.075, pale)
  }
  k.box(0, hallEaves - 0.074, 0.105, w + 0.152, 0.173, 0.267, charcoal)
}

function studio(k: Kit) {
  k.at(1240.43, 0, 1484.008, -0.021, () => {
    k.box(0, 2.724, 0, 13.18, 5.55, 14.667, 'metal:#888c8d')
    for (let i = 0; i < 4; i++) {
      const w = i % 2 ? 14.667 : 13.18,
        z = i % 2 ? 6.59 : 7.334
      k.at(0, 0, 0, (i * Math.PI) / 2, () => {
        // The low contrast on the pale public face matters beside the big 4.
        // Physical folds avoid the moiré of a dense grille near eye level.
        const folds = Math.round(w / 0.117)
        if (i === 0) {
          for (let j = 0; j < folds; j++) {
            const x = ((j + 0.5 - folds / 2) * w) / folds
            panel(k, x, 2.726, z + 0.023, 0.043, 5.471, 'metal:#a6a7a5')
          }
        } else ribs(k, 0, 2.726, z + 0.023, w, 5.471, folds, '#c7c9c6', true)
        k.box(0, 5.539, z, w + 0.131, 0.114, 0.139, pale)
        panel(k, 0, 0.106, z + 0.049, w, 0.246, steel)
      })
    }
    k.at(1.059, 0, 0, 0, () => {
      const turquoise = '#74b2bb'
      panel(k, -2.658, 2.759, 7.392, 0.828, 5.189, turquoise)
      panel(k, -4.332, 1.73, 7.392, 2.521, 0.757, turquoise)
      panel(k, -1.928, 1.73, 7.392, 0.632, 0.757, turquoise)
      sheet(
        k,
        [-5.592, 2.108, 7.392],
        [-4.726, 2.108, 7.392],
        [-3.072, 4.266, 7.392],
        [-3.072, 5.353, 7.392],
        turquoise
      )
    })
    // Drain hopper and the two wall lights by the studio door.
    k.box(2.648, 2.254, 7.427, 0.132, 4.545, 0.163, pale)
    k.box(2.648, 4.563, 7.44, 0.417, 0.616, 0.203, steel)
    for (const y of [0.256, 1.741, 3.188]) panel(k, 2.648, y, 7.523, 0.187, 0.062, steel)
    k.box(1.319, 3.991, 7.458, 0.08, 0.287, 0.179, pale)
    k.box(1.428, 4.088, 7.535, 0.227, 0.126, 0.439, '#bfc0b7', 0.277, -0.421)
    for (const x of [1.164, 3.532]) {
      disc(k, x, 2.893, 7.405, 0.159, pale)
      disc(k, x, 2.893, 7.417, 0.137, '!#e3e2d4')
    }
    doubleDoors(k, 5.098, 2.345, 7.399)
    k.box(5.098, 2.851, 7.446, 2.612, 0.169, 0.329, charcoal)
    k.box(5.098, 3.148, 7.394, 2.804, 0.368, 0.277, pale)
  })
}

const model: BuildingDetail = {
  id: 'w28629451',
  name: 'Cambridge Junction',
  aliases: ['The Junction', 'Junction J1', 'Junction J2'],
  view: [1280, 1492.8, 1284.7, 1489.1, 2.6],
  eaves: hallEaves,
  roofRise: 0,
  roof: 'metal:#6c6862',
  wall: 'metal:#787b7d',
  shell(b) {
    // The entrance boxes and silver studio have lower roofs. The narrow
    // link between venues is only 1.8 m deep at its western end.
    return {
      ...b,
      points: [
        [1247, 1491.34],
        [1273.4, 1491.6],
        [1273.4, 1488.9],
        [1284.4, 1489.1],
        [1284.48, 1487],
        [1318, 1487.6],
        ...b.points.slice(11, 17),
      ],
    }
  },
  facade(k, { a, w }) {
    if (near(a, 1247, 1491.34)) {
      boards(k, w, true)
      foyer(k)
    } else if (w > 30 && near(a, 1284.48, 1487)) musicHall(k, w)
    else if (near(a, 1273.4, 1488.9)) {
      panel(k, 0, 2.858, 0.027, w, 5.806, '#ddd9cf')
      panel(k, 0, 1.671, 0.064, w, 3.423, charcoal)
      for (const x of [-3.63, 0, 3.63]) {
        k.box(x, 1.363, 0.093, 3.171, 2.736, 0.012, pane)
        for (const i of [-1, 0, 1]) k.box(x + i * 1.556, 1.356, 0.152, 0.098, 2.788, 0.119, steel)
        for (const s of [-1, 1]) {
          k.box(x + s * 0.115, 1.251, 0.226, 0.046, 1.12, 0.078, aluminium)
          for (let j = 1; j < 6; j++) panel(k, x + s * j * 0.259, 1.439, 0.124, 0.069, 0.069, '#d3d5cf')
        }
      }
      k.box(0, 3.534, 0.479, w, 0.203, 1.119, steel)
      k.sign(0, 3.098, 0.125, 8.716, 0.513, 'CAMBRIDGE JUNCTION', 'transparent', '#f8f5e9', 0, wayfinding)
      for (const x of [-3.76, -1.253, 1.253, 3.76]) grille(k, x, 4.478, 1.564, 0.524, 0.089)
      k.box(0, hallEaves, 0.088, w, 0.172, 0.27, steel)
    } else if (near(a, 1273.4, 1491.6)) boards(k, w)
    else if (near(a, 1273.5, 1487.1) || near(a, 1273.6, 1462.3) || near(a, 1247.1, 1462.2)) {
      boards(k, w, false, !near(a, 1273.6, 1462.3))
      if (near(a, 1247.1, 1462.2)) for (let j = 0; j < 5; j++) topLight(k, w / 2 - 1.916 - j * 2.907)
      else if (near(a, 1273.6, 1462.3)) loadingBay(k, w)
      else for (const s of [-1, 1]) grille(k, s * 0.317 * w, 5.825, 1.371, 0.876, 0.128)
      for (const s of [-1, 1]) k.box(s * (w / 2 - 0.351), 3.811, 0.142, 0.081, 7.692, 0.086, steel)
    } else if (w > 25) service(k, w)
    else {
      panel(k, 0, hallEaves / 2, 0.042, w, hallEaves, '#b9b7b2')
      k.box(0, hallEaves, 0.084, w, 0.154, 0.264, steel)
    }
    return true
  },
  extra(k) {
    k.at(1260.219, foyerRoof - 0.057, 1476.844, -0.006, () => {
      k.box(0, 0, 0, 26.509, 0.118, 29.285, steel)
    })
    theatre(k)
    hallRoof(k)
    extract(k, 1300.256)
    extract(k, 1302.592)
    studio(k)
  },
}
export default model
