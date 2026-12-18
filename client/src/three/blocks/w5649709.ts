import { ShapeUtils, Vector2 } from 'three'
import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import {
  ashlar,
  column,
  entablature,
  lip,
  niche,
  pediment,
  pilaster,
  roundHead,
  weathered,
} from '../regional/fitzwilliam'
import { near, forecourt } from './regionalDetails'
import type { BuildingDetail } from './types'

// Trumpington Street, west side. The Wellcome engraving (Basevi, plate VI)
// gives the two column lines. The current portico differs in its sculpture,
// door and full flight of steps. Also see the 17 July 2024 local panorama.
// https://commons.wikimedia.org/wiki/File:The_Fitzwilliam_Museum,_Cambridge;_elevation_and_plan._Proce_Wellcome_V0012331.jpg
// https://historicengland.org.uk/listing/the-list/list-entry/1126276
// https://www.museums.cam.ac.uk/sites/default/files/Fitzwilliam%20Museum%20visual%20story%20Nov%2023%20update%20FINAL%20small.pdf#page=3
// https://www.google.com/maps/@?api=1&map_action=pano&pano=M6VMrFfvkzL9T9-gg3eH5A&heading=248&pitch=7
// https://www.google.com/maps/@?api=1&map_action=pano&pano=QM8qH1DXDyT2vleQ72T37A&heading=233&pitch=9
const iron = 'metal:#433d36'
const bronze = 'metal:#59473b'
const dark = 'portland:#ac9f8b'
const low = 7.54
const left: Vec2 = [161, 420.8],
  right: Vec2 = [144.4, 401.9]
const w = length(left, right),
  yaw = yawOf(left, right)
const origin: Vec2 = [152.7, 411.35]
const world = (x: number, z: number): Vec2 => [
  origin[0] + x * Math.cos(yaw) + z * Math.sin(yaw),
  origin[1] - x * Math.sin(yaw) + z * Math.cos(yaw),
]

// Only the backing wall of the open order is recessed. The two podia,
// return walls and column bases still meet the surveyed outer edges.
function backing(p: Vec2[]) {
  return [
    ...p.slice(0, 54),
    world(-18.91, -6.7),
    world(-11.54, -6.7),
    world(-11.54, -8.84),
    world(11.54, -8.84),
    world(11.54, -6.7),
    world(18.5, -6.7),
    ...p.slice(60),
  ]
}

// Raise the upper galleries over the low Henderson roof without stretching
// one horizontal roof across all four building campaigns.
function range(k: Kit, ring: Vec2[], top: number, finish: string) {
  const triangles = ShapeUtils.triangulateShape(
    ring.map((p) => new Vector2(...p)),
    []
  )
  const roof = ([x, z]: Vec2): [number, number, number] => [x, top, z]
  for (const [a, b, c] of triangles) k.tri(roof(ring[a]), roof(ring[c]), roof(ring[b]), 'slate:#88857c')
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      k.box(0, (top + low) / 2, -0.106, length(a, b) + 0.045, top - low + 0.012, 0.212, finish)
    })
  })
}

function entrance(k: Kit) {
  const door = 2.74
  k.box(0, 4.25, 0.029, door, 4.58, 0.097, '#241f1c')
  for (const s of [-1, 1]) {
    k.box(s * 0.661, 4.218, 0.087, 1.308, 4.44, 0.085, bronze)
    for (let i = 0; i < 4; i++) {
      const y = 2.596 + i * 1.059
      k.box(s * 0.655, y, 0.137, 1.076, 0.895, 0.049, 'metal:#887253')
      k.box(s * 0.655, y, 0.17, 0.98, 0.8, 0.024, i === 2 ? 'glass:#4d5556' : 'metal:#392f29')
      if (i !== 2) k.box(s * 0.655, y, 0.19, 0.826, 0.67, 0.023, bronze)
    }
    k.box(s * 0.156, 3.251, 0.248, 0.045, 0.661, 0.162, 'metal:#caa66d')
    k.box(s * 1.637, 4.27, 0.185, 0.502, 4.56, 0.456, weathered)
    k.box(s * 1.637, 6.46, 0.223, 0.634, 0.25, 0.519, lip)
    k.box(s * 2.67, 2.551, 0.431, 0.86, 1.1, 0.909, weathered)
    k.box(s * 2.67, 3.141, 0.431, 1.03, 0.132, 1.06, lip)
  }
  roundHead(k, 0, 7.351, 2.071, 0.37, weathered)
  for (let i = -6; i <= 6; i++) {
    const a = i * 0.23
    k.box(1.2 * Math.sin(a), 7.352 + 1.2 * Math.cos(a), 0.105, 0.075, 1.36, 0.18, ashlar, 0, 0, -a)
  }
  k.cyl(0, 7.446, 0.136, 0.48, 0.48, 0.143, lip, 16, Math.PI / 2)
  k.box(0, 6.87, 0.25, 4.572, 0.586, 0.567, ashlar)
  k.box(0, 7.234, 0.267, 4.93, 0.193, 0.707, lip)
  k.sign(
    0,
    6.883,
    0.543,
    4.359,
    0.264,
    'MVNIFICENTIA RICARDI VICECOMITIS FITZWILLIAM A.D. MDCCCXVI',
    'transparent',
    '#58483a',
    0,
    { weight: 500, tracking: 0.044, pixelsPerMetre: 380 }
  )
}

function steps(k: Kit) {
  // The projected stair collision ends at 3.13 m. Keep the nosings and
  // lower ends of the cast-iron handrails inside it.
  const run = 3.098
  for (let i = 0; i < 12; i++) {
    const y = (i + 1) / 6,
      z = run * (1 - (i + 0.5) / 12)
    k.box(0, y / 2, z, w - 1.498, y, run / 12 + 0.004, 'portland:#beb6ab')
    k.box(0, y - 0.021, z + 0.131, w - 1.487, 0.043, 0.048, weathered)
  }
  for (const s of [-1, 1]) {
    const x = s * (w / 2 - 0.395)
    k.box(x, 1.14, 1.446, 0.81, 2.352, 3.218, weathered)
    k.box(x, 2.349, 1.424, 0.9, 0.15, 3.286, ashlar)
    for (const rail of [1.538, 7.683]) {
      for (const t of [0.024, 0.524, 0.97]) {
        const z = run * t,
          y = 2 * (1 - t)
        k.box(s * rail, y + 0.452, z, 0.047, 0.991, 0.047, iron)
      }
      for (const y of [0.495, 0.929])
        k.box(s * rail, y + 1, run / 2, 0.055, 0.06, Math.hypot(run, 2), iron, Math.atan2(2, run))
    }
  }
}

function order(k: Kit) {
  forecourt(k, -5.4, 5.4, 11.1)
  steps(k)
  const pitch = 3.072
  k.box(0, 0.95, -4.413, w, 2.098, 8.826, ashlar)
  // Shade at the back of the portico is visible even beyond the player's
  // moving shadow map. Do not mask the projecting mouldings.
  k.box(0, 7.318, -8.843, 23.079, 11.051, 0.021, 'portland:#c8bdad')
  // The central portico is three coffers deep, seven across.
  k.box(0, 12.876, -4.411, w, 0.148, 8.971, weathered)
  for (let i = -3; i <= 3; i++) {
    for (let j = 0; j < 3; j++) {
      const z = -1.44 - j * 2.927
      k.box(i * pitch, 12.795, z, 2.658, 0.067, 2.465, dark)
      k.box(i * pitch, 12.746, z, 2.225, 0.078, 2.092, weathered)
      k.box(i * pitch, 12.693, z, 1.938, 0.071, 1.862, dark)
      k.box(i * pitch, 12.61, z, 0.446, 0.132, 0.446, lip, 0, Math.PI / 4)
    }
  }
  k.at(0, 0, -8.838, 0, () => entrance(k))
  for (let i = -3.5; i < 4; i++) column(k, i * pitch, -0.932)
  for (const s of [-1, 1]) {
    const x = s * 15.57
    k.box(x, 0.95, -4.754, 6.72, 2.09, 3.986, weathered)
    k.box(x, 1.907, -4.666, 6.722, 0.184, 4.13, ashlar)
    k.box(x, 0.258, -2.78, 6.72, 0.573, 0.386, dark)
    for (const i of [3.5, 4.5, 5.5]) column(k, s * i * pitch, -3.778)
    k.at(x, 0, -2.79, 0, () => entablature(k, 6.595, 4.134))
    k.at(0, 0, -8.84, 0, () => {
      for (const u of [3.52, 10.78]) pilaster(k, s * u)
      k.box(s * 7.212, 5.043, 0.078, 6.411, 0.23, 0.284, lip)
      niche(k, s * 7.24, 5.204, 7.837, 0.914)
      // Barry's bronze grilles, separated from the glazed bronze doors.
      k.box(s * 7.24, 3.336, 0.072, 1.81, 2.677, 0.146, '#242222')
      for (let i = -5; i <= 5; i++) k.box(s * 7.24 + i * 0.152, 3.34, 0.158, 0.027, 2.647, 0.033, bronze)
      for (let i = 0; i < 6; i++) k.box(s * 7.24, 2.46 + i * 0.363, 0.163, 1.78, 0.026, 0.036, bronze)
    })
    k.at(s * 15.29, 0, -6.7, 0, () => {
      niche(k, 0, 5.204, 7.837, 0.861)
      k.box(0, 5.043, 0.089, 6.389, 0.23, 0.286, lip)
    })
    const banner = s * pitch
    k.box(banner, 11.367, -0.866, 2.01, 0.065, 0.074, iron)
    k.box(banner, 8.183, -0.868, 1.847, 6.336, 0.069, '#20365a')
    if (s < 0) {
      for (const [name, offset, span] of [
        ['FITZWILLIAM', 0.314, 5.481],
        ['MUSEUM', -0.378, 3.852],
      ] as const)
        k.sign(banner + offset, 8.18, -0.807, span, 0.784, name, 'transparent', '#f6f1df', 0, {
          vertical: true,
          tracking: 0.041,
          weight: 600,
          pixelsPerMetre: 298,
        })
    } else {
      // Non-exhibition-specific banner. No reproduction of temporary art.
      k.box(banner, 8.852, -0.815, 1.829, 4.961, 0.032, '#80493c')
      for (const i of [-1, 0, 1]) {
        k.box(
          banner + i * 0.467,
          8.811 - i * 0.408,
          -0.782,
          0.387,
          3.52,
          0.032,
          ['#a47148', '#c39960', '#754836'][i + 1],
          0,
          0,
          -0.08
        )
      }
      k.sign(banner, 5.748, -0.818, 1.716, 0.59, 'FREE ENTRY', 'transparent', '#fcf4dc', 0, {
        weight: 700,
        tracking: 0.02,
      })
    }
    for (const x of [banner - 0.813, banner + 0.813]) k.box(x, 12.096, -0.87, 0.021, 1.438, 0.025, iron)
  }
  entablature(k, w, 8.847)
  k.at(0, 0, -0.962, 0, () => pediment(k, w + 0.38))
  // Attic and stair-hall lantern behind the pediment.
  k.box(0, 15.32, -17.92, 22.19, 4.89, 18.542, ashlar)
  k.box(0, 17.808, -17.92, 22.59, 0.246, 18.861, weathered)
  k.cyl(0, 18.829, -17.72, 4.171, 4.171, 1.972, 'glass:#737d81', 16)
  k.cyl(0, 19.852, -17.72, 4.45, 4.45, 0.173, weathered, 16)
  k.cyl(0, 20.666, -17.72, 0.91, 4.464, 1.53, 'metal:#746f65', 16)
}

function pavilion(k: Kit, width: number, side: boolean) {
  entablature(k, width, 0.728)
  k.box(0, 15.618, -0.599, width - 0.139, 1.314, 1.17, ashlar)
  k.box(0, 16.322, -0.6, width + 0.015, 0.156, 1.418, weathered)
  for (const s of [-1, 1]) pilaster(k, s * (width / 2 - 0.807))
  if (side) {
    // Lateral portico, with a shadowed passage and lion pedestals. Keep
    // the pedestals tight to the building, clear of the public footway.
    k.box(0, 7.388, 0.031, 2.927, 10.83, 0.087, '#52483e')
    k.box(0, 8.018, 0.088, 2.134, 9.231, 0.045, dark)
    for (let i = 0; i < 8; i++) k.box(0, 0.114 + i * 0.25, 0.396 - i * 0.041, 2.062, 0.25, 0.186, weathered)
    for (const s of [-1, 1]) {
      const x = s * 1.434
      k.box(x, 1.47, 0.172, 0.828, 3.131, 0.521, weathered)
      k.box(x, 3.113, 0.189, 0.898, 0.151, 0.608, lip)
      k.ball(x, 3.584, 0.297, 0.341, 0.512, 0.354, weathered)
      k.ball(x, 3.985, 0.379, 0.339, 0.382, 0.336, dark)
      k.ball(x + s * 0.055, 4.073, 0.528, 0.248, 0.256, 0.277, ashlar)
      for (const u of [-1, 1]) k.box(x + u * 0.146, 3.435, 0.55, 0.12, 0.517, 0.126, ashlar, -0.172)
    }
  } else {
    niche(k, 0, 5.201, 7.847, 0.896)
    k.box(0, 5.036, 0.091, width - 1.211, 0.208, 0.351, lip)
    k.box(0, 3.631, 0.036, 2.125, 1.78, 0.118, weathered)
    k.box(0, 3.631, 0.113, 1.889, 1.522, 0.086, ashlar)
    k.box(0, 10.407, 0.04, 2.214, 2.057, 0.109, ashlar)
    for (let i = 0; i < 16; i++) {
      const a = (i * Math.PI) / 8
      k.box(
        0.526 * Math.sin(a),
        10.373 + 0.526 * Math.cos(a),
        0.165,
        0.287,
        0.197,
        0.209,
        i % 2 ? weathered : dark,
        0,
        0,
        -a + 0.55
      )
    }
    k.box(0, 12.255, 0.035, width - 2.334, 1.047, 0.111, weathered)
    for (const s of [-1, 1]) k.box(0.618 * s, 12.238, 0.147, 0.882, 0.117, 0.203, ashlar, 0, 0, s * 0.44)
  }
  k.box(0, 1.883, 0.047, width + 0.091, 0.248, 0.484, weathered)
  k.box(0, 0.319, 0.071, width, 0.692, 0.33, dark)
}

// Slim metal lights. Use planar bars set just in front of the glass: these
// are 2–3 cm wide, and there are more than 400 on the gallery windows.
function panes(k: Kit, x: number, base: number, width: number, h: number, n: number, m: number, tint: string) {
  const l = x - width / 2
  k.box(x, base + h / 2, 0.039, width + 0.121, h + 0.095, 0.112, iron)
  k.box(x, base + h / 2, 0.097, width, h, 0.031, tint)
  function bar(a: number, b: number, c: number, d: number, z: number) {
    k.tri([a, b, z], [c, b, z], [a, d, z], iron)
    k.tri([a, d, z], [c, b, z], [c, d, z], iron)
  }
  for (let i = 1; i < n; i++) {
    const u = l + (i * width) / n
    bar(u - 0.018, base, u + 0.018, base + h, 0.129)
  }
  for (let i = 1; i < m; i++) {
    const y = base + (i * h) / m
    bar(l, y - 0.016, l + width, y + 0.016, 0.136)
  }
}
function founderWall(k: Kit, width: number, n: number, rear: boolean) {
  entablature(k, width, 0.352)
  for (const [y, h, d] of [
    [0.484, 1.051, 0.133],
    [1.718, 0.269, 0.214],
    [6.727, 0.218, 0.32],
    [6.921, 0.156, 0.183],
    [15.619, 1.26, 0.106],
    [16.307, 0.146, 0.213],
  ]) {
    k.box(0, y, 0, width, h, d * 2, y > 6 && y < 15 ? lip : weathered)
  }
  for (const s of [-1, 1])
    if (width > 25) {
      for (const u of [1.11, 2.831]) pilaster(k, s * (width / 2 - u))
    }
  for (let i = 0; i < n; i++) {
    const x = (width - (width > 25 ? 6.84 : 0)) * ((i + 0.5) / n - 0.5)
    const single = rear && i % 2 !== 0
    const size = single ? 1.657 : 4.8
    panes(k, x, 1.942, size, 3.138, single ? 3 : 9, 5, 'glass:#5a5a53')
    niche(k, x, 7.081, 9.646, 0.887)
    for (const side of [-1, 1]) {
      for (const u of single ? [0.944] : [0.931, 2.516]) {
        k.box(x + side * u, 3.485, 0.142, 0.269, 3.323, 0.341, ashlar)
        k.box(x + side * u, 5.011, 0.175, 0.393, 0.232, 0.389, weathered)
      }
      k.box(x + side * 0.616, 5.626, 0.201, 1.382, 0.158, 0.557, lip, 0, 0, -side * 0.364)
    }
    k.box(x, 5.243, 0.171, size + 0.909, 0.323, 0.565, weathered)
    k.box(x, 5.411, 0.217, size + 1.057, 0.106, 0.556, lip)
    k.tri([x - 1.202, 5.382, 0.272], [x + 1.202, 5.382, 0.272], [x, 5.897, 0.272], weathered)
  }
}

function gallery(k: Kit, width: number, count: number, top: number) {
  k.box(0, 0.446, 0.025, width, 0.974, 0.223, weathered)
  k.box(0, 1.004, 0.073, width, 0.162, 0.296, ashlar)
  k.box(0, top - 1.129, 0.072, width, 0.214, 0.266, weathered)
  k.box(0, top - 0.141, 0.03, width + 0.146, 0.316, 0.416, dark)
  for (let i = 0; i < count; i++) {
    const x = width * ((i + 0.5) / count - 0.5)
    panes(k, x, 1.432, 1.372, 2.839, 3, 5, i % 3 === 0 ? 'glass:#666b63' : 'glass:#475250')
    for (const s of [-1, 1]) k.box(x + s * 0.827, 2.929, 0.091, 0.186, 3.137, 0.249, ashlar)
    k.box(x, 1.297, 0.099, 2.083, 0.179, 0.352, weathered)
    k.box(x, 4.511, 0.113, 1.866, 0.263, 0.319, ashlar)
    k.box(x, 4.707, 0.138, 2.061, 0.133, 0.433, weathered)
    if (i % 2 === 1 && i < count - 1) {
      const u = x + width / (2 * count)
      k.box(u, (top - 0.233) / 2, 0.125, 0.094, top - 0.233, 0.127, iron)
      k.box(u, top - 0.596, 0.125, 0.302, 0.343, 0.307, iron)
    }
  }
}

function courtauld(k: Kit, width: number) {
  k.box(0, 0.531, 0.053, width, 1.163, 0.319, weathered)
  const r = 1.434
  panes(k, 0, 2.049, 2 * r, 4.526, 6, 4, 'glass:#535b5d')
  k.at(0, 0, 0.071, 0, () => roundHead(k, 0, 6.612, r, 0.286, 'glass:#535b5d'))
  for (let i = 0; i < 13; i++) {
    const t = ((i + 0.5) * Math.PI) / 13
    k.box(
      1.739 * Math.cos(t),
      6.612 + 1.739 * Math.sin(t),
      0.156,
      0.241,
      0.438,
      0.371,
      i % 2 ? ashlar : weathered,
      0,
      0,
      t
    )
  }
  for (const s of [-1, 1]) {
    k.box(s * (r + 0.146), 4.274, 0.119, 0.242, 4.736, 0.434, ashlar)
    for (const u of [3.04, 4.263]) {
      k.box(s * u, 5.266, 0.104, 0.993, 8.514, 0.343, weathered)
      k.box(s * u, 5.281, 0.267, 0.719, 8.117, 0.112, ashlar)
    }
  }
  k.box(0, 1.923, 0.135, 3.45, 0.233, 0.489, weathered)
  for (let i = 1; i < 8; i++) {
    const a = (i * Math.PI) / 8
    k.box((r * Math.cos(a)) / 2, 6.612 + (r * Math.sin(a)) / 2, 0.147, r, 0.043, 0.053, iron, 0, 0, a)
  }
  for (let j = 0; j < 10; j++) {
    const t = (j * Math.PI) / 10,
      u = ((j + 1) * Math.PI) / 10
    k.rod(
      0.51 * Math.cos(t),
      6.612 + 0.51 * Math.sin(t),
      0.152,
      0.51 * Math.cos(u),
      6.612 + 0.51 * Math.sin(u),
      0.152,
      0.021,
      iron,
      5
    )
  }
  k.tri([-0.477, 9.488, 0.291], [0.477, 9.488, 0.291], [0, 7.687, 0.394], lip)
  k.box(0, 9.694, 0.099, width + 0.163, 0.316, 0.467, ashlar)
  k.box(0, 10.21, 0.059, width, 0.746, 0.247, weathered)
  k.box(0, 10.683, 0.141, width + 0.65, 0.237, 0.729, lip)
  k.box(0, 11.291, 0.031, width + 0.11, 0.997, 0.134, ashlar)
  k.box(0, 11.81, 0, width + 0.33, 0.151, 0.448, weathered)
  k.tri([-width / 2, 11.792, 0.036], [width / 2, 11.792, 0.036], [0, 12.452, 0.036], ashlar)
  for (const side of [-1, 1])
    k.box((side * width) / 4, 12.142, 0.021, width * 0.518, 0.118, 0.49, weathered, 0, 0, -side * 0.119)
}

function courtyard(k: Kit) {
  k.box(0, 5.833, 0.022, 6.196, 11.847, 0.072, 'stock:#e1ba91')
  k.box(0, 11.801, 0.02, 6.252, 0.116, 0.315, iron)
  k.box(0, 8.028, 0.063, 6.115, 0.086, 0.179, weathered)
  k.box(0, 2.461, 0.081, 5.38, 5.132, 0.065, 'glass:#697a7d')
  const silver = 'metal:#cbc6b7'
  for (const x of [-2.43, -0.864, 0.864, 2.43]) k.box(x, 2.494, 0.145, 0.166, 5.122, 0.184, silver)
  k.box(0, 5.077, 0.112, 5.514, 0.175, 0.314, silver)
  k.box(0, 1.414, 0.248, 4.432, 2.846, 0.225, 'glass:#35454b')
  for (const x of [-2.194, -1.092, 0, 1.092, 2.194]) k.box(x, 1.412, 0.412, 0.075, 2.819, 0.103, silver)
  k.box(0, 2.858, 0.353, 4.474, 0.139, 0.287, silver)
  for (const s of [-1, 1]) k.box(s * 1.637, 1.148, 0.407, 1.15, 0.057, 0.072, silver)
  // A glazed suspended hood, no changes to the path or the entrance.
  k.box(0, 3.625, 1.474, 6.166, 0.063, 3.037, 'plateGlass:#96babe')
  k.box(0, 3.57, 2.954, 6.275, 0.143, 0.159, silver)
  for (let i = -3; i <= 3; i++) k.box(i * 0.977, 3.541, 1.487, 0.069, 0.128, 3.088, silver)
}

const model: BuildingDetail = {
  id: 'w5649709',
  name: 'Fitzwilliam Museum',
  view: [164.08, 400.99, 152, 410.5, 5.28],
  eaves: low,
  roofRise: 0,
  wall: ashlar,
  shell(f) {
    return { ...f, points: backing(f.points) }
  },
  extra(k, { points: p }) {
    const q = backing(p)
    range(k, [...q.slice(43), p[0], p[1]], 14.81, ashlar)
    // The Marlay link is top-lit behind its parapet.
    range(k, [p[1], p[2], p[42], p[43]], 8.134, ashlar)
    // The four low windows stop short of the Courtyard entrance. The
    // higher Courtauld range remains visible behind the stone parapet.
    const along = (x: number, z: number): Vec2 => {
      const a = yawOf(p[26], p[27])
      return [p[26][0] + x * Math.cos(a) + z * Math.sin(a), p[26][1] - x * Math.sin(a) + z * Math.cos(a)]
    }
    range(
      k,
      [...p.slice(2, 27), along(6.33, 0), along(6.33, -6.71), along(24.86, -6.71), ...p.slice(27, 43)],
      11.78,
      ashlar
    )

    // Front and rear edges of the 1920s glazed roof.
    k.at(origin[0], 0, origin[1], yaw, () => {
      order(k)
      for (const s of [-1, 1]) {
        k.box(-38.21, 8.692, -32.792 + s * 1.54, 29.51, 0.098, 3.314, 'glass:#7b8581', 0.354 * s)
        k.box(s * 15.78, 15.265, -4.763, 6.682, 0.542, 4.077, weathered)
      }
      k.box(-38.21, 9.302, -32.792, 29.61, 0.097, 0.172, iron)
      for (const x of [-21.938, 21.88]) {
        k.box(x, 15.497, -5.992, 6.307, 1.521, 9.57, ashlar)
        k.box(x, 16.323, -5.992, 6.528, 0.182, 9.731, weathered)
      }
    })
  },
  facade(k, { a, w: width }) {
    if (near(a, 168.2, 431.1) || near(a, 139.6, 398.2)) pavilion(k, width, false)
    else if (width > 5 && (near(a, 163.1, 436.5) || near(a, 133.4, 394))) pavilion(k, width, true)
    else if (near(a, 130.1, 402.5)) founderWall(k, width, 3, false)
    else if (near(a, 107.2, 422.3)) founderWall(k, width, 5, true)
    else if (near(a, 146.6, 447.3) || near(a, 152.3, 440.7)) founderWall(k, width, 1, false)
    else if (near(a, 167, 470.7)) gallery(k, width, 7, 8.134)
    else if (near(a, 139.3, 452.6)) gallery(k, width, 5, 8.134)
    else if (near(a, 187.8, 466.4)) courtauld(k, width)
    else if (near(a, 175.9, 463)) {
      gallery(k, width, 2, 11.78)
      niche(k, -width / 2 + 1.15, 5.035, 7.649, 0.789)
    } else if (near(a, 203.8, 488.2)) {
      k.at(-width / 2 + 3.015, 0, 0, 0, () => courtyard(k))
      k.at(3.165, 0, 0, 0, () => gallery(k, width - 6.33, 4, low))
    } else if (width >= 6.3 && a[1] > 470) {
      // Quiet service elevations. No invented runs of domestic sashes.
      k.box(0, 0.43, 0.02, width, 0.974, 0.178, weathered)
      k.box(0, 5.287, 0.044, width, 0.173, 0.211, weathered)
      k.box(0, 11.72, 0.018, width, 0.133, 0.384, weathered)
      const count = Math.max(1, Math.floor(width / 3.589))
      for (let i = 0; i < count; i++) {
        const x = width * ((i + 0.5) / count - 0.5)
        for (const y of [1.656, 6.169]) {
          panes(k, x, y, 1.204, 2.122, 3, 4, 'glass:#555858')
          k.box(x, y - 0.091, 0.082, 1.684, 0.123, 0.319, ashlar)
        }
      }
    }
    return true
  },
}
export default model
