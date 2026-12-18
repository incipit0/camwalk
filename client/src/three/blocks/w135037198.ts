import type { Kit } from '../kit'
import { coventShop } from '../regional/millCoventShops'
import { cafeAttic, cafeRoof } from '../regional/millGuestGables'
import { chimney, face, lip, panel, sashLight, stopEnd, type Point } from '../regional/millPenguin'
import type { BuildingDetail } from './types'

// No. 34 retains the white shopfront and paired upper lights. The four
// sashes have curved returns and a swept apron with three painted straps.
// https://www.greatercambridgeplanning.org/media/wpuf0qxn/mill-road-conservation-area-appraisal.pdf#page=33
// https://www.google.com/maps/@?api=1&map_action=pano&pano=wn-8kzUaTWNFklNt6yzxWQ&heading=239.85&pitch=43&fov=49
// https://www.eddisons.com/property-search/mill-road-cambridge-cambridgeshire-cb1-2ad-3022892
const wall = 'stock:#ccbda1',
  ivory = '#f6f2eb',
  slate = 'slate:#838087',
  red = 'brick:#bc7863',
  iron = 'metal:#353132',
  zinc = '#576e74'

function gable(k: Kit, w: number) {
  const { eaves, ridge } = cafeRoof
  const { base, sill, sash, height } = cafeAttic
  const half = 1.446,
    head = eaves + 1.591,
    peak = ridge + 0.084,
    slope = Math.atan2(peak - head, half)
  // The straight east rake bridges a 16 cm jog in the party wall.
  // Close its underside from the shop corner to the 8.16 m rear eave.
  const end = -w / 2
  face(
    k,
    [end, eaves, 0],
    [end + 0.161, eaves, -1.129],
    [end - 0.048, eaves, -8.159],
    [end - 0.105, eaves, -8.159],
    '#9a8b72'
  )
  // Stop the dentilled course where the paired gable cuts the gutter.
  for (const s of [-1, 1]) {
    const d = w / 2 - half,
      x = s * (half + d / 2)
    k.box(x, eaves - 0.178, 0.096, d - 0.014, 0.233, 0.093, red)
    const n = Math.floor(d / 0.24)
    for (let i = 0; i < n; i++) {
      const u = x + d * ((i + 0.5) / n - 0.5)
      lip(k, u, eaves - 0.185, 0.174, 0.139, 0.114, 0.057, '#a76250')
    }
    lip(k, x, eaves - 0.068, 0.173, d - 0.028, 0.047, 0.066, '#834936')
  }
  // Carry the brickwork in front of the gutter, down to the attic sill.
  const front = 0.212,
    back = -3.165
  k.box(0, (head + base) / 2, (front + back) / 2, half * 2, head - base, front - back, wall)
  for (const z of [front, back]) k.tri([-half, head, z], [half, head, z], [0, peak, z], wall)
  for (const s of [-1, 1]) {
    const x = s * 0.562
    sashLight(k, x, sash, 0.226, 0.979, height, 'glass:#71869b', ivory, 0.559, s < 0 ? -0.898 : 0)
    k.box(x, sill, 0.285, 1.121, 0.081, 0.217, zinc)
    const lintel = x + s * 0.022,
      spring = sash + 0.73
    k.box(lintel, spring + 0.1, 0.233, 1.108, 0.209, 0.089, red)
    for (let i = -5; i <= 5; i++) {
      const l = lintel + i * 0.102
      face(
        k,
        [l - 0.043, spring, 0.285],
        [l + 0.043, spring, 0.285],
        [l + 0.046 + i * 0.007, spring + 0.2, 0.285],
        [l - 0.046 + i * 0.007, spring + 0.2, 0.285],
        i % 3 === 0 ? '#9e5942' : '#aa634d'
      )
    }
    const span = half + 0.162,
      y = peak - (span * Math.tan(slope)) / 2,
      len = span / Math.cos(slope)
    k.box((s * span) / 2, y, -1.777, len, 0.116, 4.29, slate, 0, 0, -s * slope)
    k.box((s * span) / 2, y - 0.057, 0.377, len + 0.004, 0.184, 0.123, ivory, 0, 0, -s * slope)
    k.box((s * span) / 2, y + 0.049, 0.394, len + 0.038, 0.043, 0.12, iron, 0, 0, -s * slope)
  }
  k.box(0, sash, 0.252, 0.099, 1.47, 0.159, 'portland:#dacea8')
  k.rod(0, peak + 0.05, 0.402, 0, peak + 0.05, -3.784, 0.045, iron, 6)
  chimney(k, -w / 2 + 0.294, ridge + 1.026, -4.077, 0.592, 1.516, wall, [
    '#ac654c',
    '#ce855e',
    '#ae694b',
    '#af7150',
  ])
}

// A single continuous section wraps round both cheeks. Use the same path
// to turn the thin lead cap and to loft the lower cove into the shop cornice.
function oriel(k: Kit) {
  const half = 1.146,
    front = 0.586
  for (const s of [-1, 1]) {
    sashLight(k, (s * half) / 2, 4.881, front, half - 0.018, 1.933, 'glass:#798da1', ivory, 0.532)
    k.box(s * (half + 0.021), 4.887, front + 0.016, 0.082, 1.937, 0.131, ivory)
  }
  k.box(0, 4.863, front + 0.018, 0.097, 1.922, 0.117, ivory)
  const arc: [number, number][] = [
    [1.146, front],
    [1.315, 0.529],
    [1.438, 0.415],
    [1.512, 0.238],
    [1.535, 0],
  ]
  const points: [number, number][] = [
    ...arc
      .slice()
      .reverse()
      .map(([x, z]): [number, number] => [-x, z]),
    ...arc,
  ]
  const profile = [
    [3.441, 0.311],
    [3.564, 0.381],
    [3.698, 0.534],
    [3.856, 0.647],
  ]
  const point = ([x, z]: number[], i: number): Point => [
    x * (0.933 + 0.02 * i),
    profile[i][0],
    (z * profile[i][1]) / front,
  ]
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i]
    const width = Math.hypot(b[0] - a[0], b[1] - a[1])
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
      if (i !== arc.length) {
        panel(k, 0, 4.865, -0.005, width + 0.007, 2.038, 'glass:#718598')
        lip(k, 0, 4.94, 0.039, width + 0.02, 0.061, 0.046, ivory)
      }
      lip(k, 0, 3.89, 0.081, width + 0.04, 0.104, 0.134, ivory)
      lip(k, 0, 5.879, 0.086, width + 0.042, 0.131, 0.145, ivory)
      lip(k, 0, 5.982, 0.112, width + 0.054, 0.076, 0.137, zinc)
    })
    for (let j = 1; j < profile.length; j++)
      face(k, point(a, j - 1), point(b, j - 1), point(b, j), point(a, j), j === 1 ? '#cac2af' : '#eae3d2')
    k.tri([a[0], 6.013, a[1]], [b[0], 6.013, b[1]], [0, 6.013, -0.01], zinc)
  }
  for (const s of [-1, 0, 1]) {
    const x = s * 0.851
    for (let j = 1; j < profile.length; j++) {
      const strap = (dx: number, index: number): Point => [
        x * (0.933 + index * 0.02) + dx,
        profile[index][0],
        profile[index][1] + 0.009,
      ]
      face(k, strap(-0.052, j - 1), strap(0.052, j - 1), strap(0.052, j), strap(-0.052, j), zinc)
    }
  }
  for (const s of [-1, 1]) k.box(s * 1.53, 4.875, 0.038, 0.087, 1.927, 0.092, ivory)
  k.box(1.976, 5.357, 0.072, 0.197, 0.323, 0.155, '#ded9c1')
  panel(k, 1.976, 5.294, 0.162, 0.119, 0.081, '#58594c')
}

// April 2026 and the June 2024 walk show fluted pilasters and a folded
// blind. The trade name on the earlier blind is no longer clearly visible.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=wn-8kzUaTWNFklNt6yzxWQ&heading=220.76&pitch=8&fov=49
// https://www.eddisons.com/property-search/mill-road-cambridge-cambridgeshire-cb1-2ad-3022892
function pilaster(k: Kit, x: number, width: number) {
  k.box(x, 1.498, 0.111, width, 3.011, 0.24, ivory)
  k.box(x, 0.231, 0.144, width + 0.023, 0.522, 0.297, '#546671')
  lip(k, x, 0.502, 0.302, width + 0.031, 0.058, 0.197, '#8d9ca1')
  for (let i = -2; i <= 2; i++) {
    const u = x + (i * width) / 6
    panel(k, u, 1.493, 0.238, width / 14, 1.902, '#bcb9b1')
    panel(k, u + width / 27, 1.501, 0.249, width / 28, 1.882, '#fdfbf4')
  }
  k.box(x, 2.543, 0.178, width + 0.011, 0.182, 0.311, ivory, -0.224)
  k.box(x, 2.723, 0.274, width + 0.045, 0.278, 0.342, ivory, -0.474)
  for (const y of [2.487, 2.875]) k.box(x, y, 0.232, width + 0.064, 0.068, 0.458, ivory)
  for (const s of [-1, 1]) {
    k.tri([x, 2.542, 0.372], [x + s * width * 0.431, 2.753, 0.457], [x, 2.681, 0.472], '#d6ceba')
    k.cyl(x + s * width * 0.371, 2.786, 0.388, 0.089, 0.089, 0.051, '#ded9cc', 8, 0, 0, Math.PI / 2)
  }
  k.box(x, 3.214, 0.202, width + 0.033, 0.668, 0.421, ivory)
  k.tri([x - width / 2, 3.546, 0.415], [x + width / 2, 3.546, 0.415], [x, 3.696, 0.415], ivory)
}

function privateDoor(k: Kit, x: number) {
  k.box(x, 1.421, 0.022, 1.031, 2.87, 0.064, '#2a3031')
  k.box(x, 1.116, 0.082, 0.863, 2.236, 0.081, '#293845')
  panel(k, x, 2.516, 0.081, 0.834, 0.429, 'glass:#455359')
  for (const s of [-1, 1]) {
    k.box(x + s * 0.458, 1.416, 0.117, 0.076, 2.826, 0.11, '#303843')
    for (const y of [0.519, 1.466]) {
      panel(k, x + s * 0.188, y, 0.129, 0.305, 0.786, '#1a2028')
      panel(k, x + s * 0.188, y, 0.139, 0.26, 0.739, '#35424d')
    }
  }
  k.box(x, 2.252, 0.123, 0.871, 0.101, 0.126, '#232e36')
  k.box(x, 1.024, 0.144, 0.291, 0.067, 0.051, 'metal:#ac946c')
  k.box(x + 0.333, 1.136, 0.15, 0.042, 0.084, 0.071, 'metal:#beae8a')
  k.sign(x, 2.011, 0.151, 0.273, 0.117, '34A', 'transparent', '#ebdec4', 0, { height: 0.927 })
}

// Small articles on the worktop occupy the shallow space between
// the shared interior and the glass. Keep their front edge behind the pane.
function arrangement(k: Kit, x: number) {
  // The two ceramic pots share the six-sided chimney-pot mesh.
  k.cyl(x, 1.092, 0.106, 0.075, 0.075, 0.192, '#d5cdb4', 6)
  face(
    k,
    [x - 0.057, 1.191, 0.082],
    [x + 0.057, 1.191, 0.082],
    [x + 0.045, 1.191, 0.15],
    [x - 0.045, 1.191, 0.15],
    '#514733'
  )
  for (let i = -2; i <= 2; i++) {
    const v = x + i * 0.048,
      y = 1.313 + 0.089 * Math.cos(i * 1.71)
    k.tri([x - 0.009, 1.17, 0.102], [x + 0.009, 1.17, 0.102], [v, y, 0.104], '#325033')
    k.tri([x, 1.17, 0.116], [v, y - 0.026, 0.117], [x + i * 0.051, 1.209, 0.146], '#547044')
    if (Math.abs(i) < 2) {
      const shade = i === 0 ? '#f5d3af' : '#bd6e63'
      for (let j = 0; j < 5; j++) {
        const a = (j * Math.PI * 2) / 5
        k.tri(
          [v, y, 0.124],
          [v + 0.037 * Math.cos(a - 0.62), y + 0.035 * Math.sin(a - 0.62), 0.118],
          [v + 0.037 * Math.cos(a + 0.62), y + 0.035 * Math.sin(a + 0.62), 0.114],
          shade
        )
      }
    }
  }
}

function espresso(k: Kit, x: number) {
  k.box(x, 1.219, 0.106, 0.658, 0.427, 0.112, 'metal:#bfbeb5')
  panel(k, x, 1.166, 0.169, 0.544, 0.226, '#27262a')
  lip(k, x, 1.372, 0.192, 0.681, 0.107, 0.096, '#4c4744')
  lip(k, x, 1.054, 0.19, 0.582, 0.033, 0.093, '#b5aa9b')
  for (const dx of [-0.159, 0, 0.159]) {
    const u = x + dx
    panel(k, u, 1.372, 0.196, 0.086, 0.026, '#639186')
    panel(k, u, 1.268, 0.181, 0.092, 0.063, '#94979a')
    panel(k, u + 0.057, 1.265, 0.187, 0.124, 0.014, '#49454a')
    panel(k, u, 1.222, 0.178, 0.019, 0.041, '#c8c6bb')
    for (const [y, z] of [
      [1.069, 0.177],
      [1.43, 0.115],
    ]) {
      face(
        k,
        [u - 0.032, y, z],
        [u + 0.032, y, z],
        [u + 0.048, y + 0.097, z],
        [u - 0.048, y + 0.097, z],
        '#e5e3d9'
      )
      panel(k, u, y + 0.082, z + 0.006, 0.103, 0.008, '#fbf7df')
    }
  }
}

function cafe(k: Kit, w: number) {
  const paint = '#557586'
  const left = 0.216 - w / 2,
    door = 0.794 - w / 2,
    divider = door + 0.584,
    right = w / 2 - 1.396
  const width = right - divider,
    x = (right + divider) / 2
  // A shared background preserves parallax across the door and window.
  k.box((left + right) / 2 + 0.027, 1.461, 0.025, right - left + 0.054, 2.812, 0.032, 'cafeWindow:#96908c')
  lip(k, x, 0.971, 0.177, width - 0.034, 0.059, 0.161, '#c2a37b')
  panel(k, x, 0.752, 0.085, width - 0.086, 0.379, '#977457')
  for (let i = 1; i < 24; i++) panel(k, divider + (i * width) / 24, 0.752, 0.094, 0.017, 0.379, '#604b3c')
  panel(k, x, 0.924, 0.102, width - 0.095, 0.035, '#67523e')
  for (const side of [-1, 0, 1]) {
    const u = x + width * side * 0.323
    // Ceiling strips recede into the shop and light the worktop below.
    face(
      k,
      [u - 0.127, 2.461, 0.051],
      [u - 0.058, 2.461, 0.051],
      [u + 0.11, 2.704, 0.134],
      [u + 0.054, 2.704, 0.134],
      '!#fff0cf'
    )
    if (side <= 0) arrangement(k, u + 0.213)
  }
  espresso(k, x + width * 0.317)
  k.box(x, 1.649, 0.203, width - 0.036, 2.262, 0.011, 'plateGlass:#b2bfc5')
  k.box(x, 0.238, 0.117, width + 0.025, 0.554, 0.234, paint)
  for (const side of [-1, 1]) {
    const u = x + (side * width) / 4
    panel(k, u, 0.257, 0.241, width / 2 - 0.107, 0.352, '#2e4853')
    panel(k, u, 0.257, 0.247, width / 2 - 0.172, 0.291, '#516973')
  }
  k.box(x, 0.541, 0.187, width + 0.044, 0.077, 0.221, ivory)
  k.box(door, 0.209, 0.125, 1.082, 0.498, 0.112, paint)
  panel(k, door, 0.274, 0.192, 0.485, 0.084, '#354752')
  k.box(door, 1.307, 0.118, 0.925, 1.713, 0.017, 'plateGlass:#acbbc0')
  for (const s of [-1, 1]) k.box(door + s * 0.493, 1.126, 0.125, 0.123, 2.204, 0.136, paint)
  k.box(door, 2.174, 0.143, 1.086, 0.106, 0.122, paint)
  k.box(door + 0.438, 1.046, 0.214, 0.036, 0.218, 0.098, 'metal:#cec7b2')
  for (const u of [left, divider, x, right]) k.box(u, 1.645, 0.219, 0.088, 2.251, 0.116, ivory)
  k.box((left + right) / 2, 2.236, 0.227, right - left, 0.094, 0.118, ivory)
  k.box((left + right) / 2, 2.806, 0.197, right - left, 0.126, 0.172, ivory)
  pilaster(k, left - 0.097, 0.199)
  pilaster(k, right + 0.189, 0.345)
  pilaster(k, w / 2 - 0.076, 0.14)
  privateDoor(k, w / 2 - 0.52)
  k.box(right + 0.181, 2.632, 0.497, 0.231, 0.228, 0.116, '#eeb745')
  panel(k, right + 0.181, 2.636, 0.562, 0.17, 0.127, '#345783')
  for (const [y, h, d, tint] of [
    [3.179, 0.607, 0.259, ivory],
    [3.47, 0.071, 0.379, iron],
    [3.388, 0.069, 0.375, ivory],
    [3.204, 0.063, 0.317, '#807972'],
    [3.091, 0.116, 0.419, ivory],
    [2.945, 0.182, 0.399, '#dedbd2'],
  ] as const)
    k.box(0, y, d * 0.48, w - 0.083 + 0.108 * d, h, d, tint)
  // Keep the original table and chair transforms in the retail bay.
  k.at(-0.52, 0, 0, 0, () => bistro(k, 0.566))
}

// As at No. 32 in millCoventShops. Kept here so this fitted front can
// retain the existing furniture independently of the paired café helper.
function bistro(k: Kit, x: number) {
  const ivory = 'metal:#e8e4d6'
  k.cyl(x, 0.731, 0.688, 0.316, 0.316, 0.044, ivory, 16)
  k.cyl(x, 0.358, 0.688, 0.042, 0.042, 0.72, ivory, 8)
  k.cyl(x, 0.025, 0.688, 0.186, 0.22, 0.053, ivory, 10)
  for (const s of [-1, 1]) {
    k.at(x + s * 0.558, 0, 0.675, 0, () => {
      k.box(0, 0.456, 0, 0.37, 0.043, 0.391, ivory)
      for (const j of [-1, 1]) {
        k.rod(s * 0.166, 0, j * 0.156, -s * 0.164, 0.461, j * 0.156, 0.018, ivory, 6)
        k.rod(-s * 0.166, 0, j * 0.156, s * 0.197, 0.474, j * 0.156, 0.018, ivory, 6)
        k.rod(s * 0.197, 0.474, j * 0.156, s * 0.222, 0.867, j * 0.156, 0.019, ivory, 6)
      }
      for (const y of [0.712, 0.825]) k.box(s * 0.214, y, 0, 0.038, 0.067, 0.353, ivory)
    })
    k.cyl(x + s * 0.151, 0.803, 0.688, 0.054, 0.044, 0.099, '#f1d9b8', 8)
  }
}

const model: BuildingDetail = {
  id: 'w135037198',
  name: '34 Mill Road',
  aliases: ['34A Mill Road'],
  view: [1160.55, 314.11, 1150.95, 322.6, 3.94],
  ...coventShop({ front: [1154.8, 324.8], wall, ...cafeRoof, end: 'east' }, (k, w) => {
    gable(k, w)
    stopEnd(k, w, cafeRoof.eaves)
    // The diagonal branch crosses above the oriel to meet the downpipe
    // just below its cap, well below the gutter at the No.32 end.
    k.rod(0.118 - w / 2, 5.901, 0.102, w / 2 - 0.042, cafeRoof.eaves - 0.068, 0.164, 0.042, iron, 8)
    oriel(k)
    cafe(k, w)
  }),
}
export default model
