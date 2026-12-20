import { ShapeUtils, Vector2 } from 'three'
import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { museumBoundary } from '../regional/fitzBalustrade'
import { length, yawOf } from '../streetPlan'
import {
  ashlar,
  column,
  coffer,
  lantern,
  entablature,
  lip,
  niche,
  pediment,
  pilaster,
  roundHead,
  weathered,
  wreathPanel,
} from '../regional/fitzwilliam'
import { lionStair, entrance, exhibition } from '../regional/fitzPortico'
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

type Point = [number, number, number]

// A rectangle let into a wall. There is no reverse or internal box face
// behind a pane, painted trim or closed light.
function panel(k: Kit, x: number, y: number, z: number, w: number, h: number, tint: string) {
  const a: Point = [x - w / 2, y - h / 2, z],
    b: Point = [x + w / 2, y - h / 2, z]
  const c: Point = [x - w / 2, y + h / 2, z],
    d: Point = [x + w / 2, y + h / 2, z]
  k.tri(a, b, c, tint)
  k.tri(b, d, c, tint)
}

// Recess only the visual backing for the side stairs, portico and
// revolving door. The flight, walls and front order keep the original
// thresholds and podium edges.
function backing(p: Vec2[]) {
  const recess = (a: Vec2, b: Vec2, start: number, end: number, d: number) => {
    const bearing = yawOf(a, b)
    const at = (t: number, inset: number): Vec2 => [
      a[0] + Math.cos(bearing) * t - Math.sin(bearing) * inset,
      a[1] - Math.sin(bearing) * t - Math.cos(bearing) * inset,
    ]
    return [at(start, 0), at(start, d), at(end, d), at(end, 0)]
  }
  return [
    ...p.slice(0, 27),
    ...recess(p[26], p[27], 0.261, 5.823, 3.866),
    // The corner pavilions stand on their own piers. Recess the wall
    // all the way through the side passage between the two lion flights.
    ...p.slice(27, 50),
    world(-25.756, -8.388),
    world(-11.54, -8.388),
    world(-11.54, -8.84),
    world(-1.292, -8.84),
    world(-1.292, -11.827),
    world(1.292, -11.827),
    world(1.292, -8.84),
    world(11.54, -8.84),
    world(11.54, -8.388),
    world(25.863, -8.388),
    ...p.slice(64),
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
      panel(k, 0, (top + low) / 2, 0, length(a, b), top - low, finish)
    })
  })
}

function steps(k: Kit) {
  // The projected stair collision ends at 3.13 m. Keep the nosings and
  // lower ends of the cast-iron handrails inside it.
  const run = 3.098
  for (let i = 0; i < 12; i++) {
    const y = (i + 1) / 6,
      z = run * (1 - (i + 0.5) / 12)
    const rz = z + run / 24
    const x = w / 2 - 0.749
    panel(k, 0, y - 1 / 12, rz, 2 * x, 1 / 6, 'portland:#aea595')
    panel(k, 0, y - 0.019, rz + 0.007, 2 * x, 0.038, weathered)
    k.tri([-x, y, rz + 0.008], [x, y, rz + 0.008], [-x, y, rz - run / 12], 'portland:#beb6ab')
    k.tri([-x, y, rz - run / 12], [x, y, rz + 0.008], [x, y, rz - run / 12], 'portland:#beb6ab')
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
  // In the street the forecourt ends at the gate and shares the slope.
  if (k.scope === 'building') forecourt(k, -5.4, 5.4, 11.1)
  else terrain(k, () => k.at(0, 0.02, 0, 0, () => forecourt(k, -5.4, 5.4, 7.57)))
  steps(k)
  const pitch = 3.072
  k.box(0, 0.95, -4.413, w, 2.098, 8.826, ashlar)
  // Shade at the back of the portico is visible even beyond the player's
  // moving shadow map. Do not mask the projecting mouldings.
  for (const s of [-1, 1]) k.box(s * 6.433, 7.318, -8.843, 10.189, 11.051, 0.021, 'portland:#c8bdad')
  // The central portico is three coffers deep, seven across.
  k.box(0, 12.876, -4.411, w, 0.148, 8.971, weathered)
  for (let i = -3; i <= 3; i++) {
    for (let j = 0; j < 3; j++) {
      const z = -1.44 - j * 2.927
      coffer(k, i * pitch, z)
    }
  }
  k.at(0, 0, -8.838, 0, () => entrance(k))
  for (let i = -3.5; i < 4; i++) column(k, i * pitch, -0.932)
  for (const s of [-1, 1]) {
    const x = s * 15.57
    k.box(s * 17.391, 0.952, -5.617, 10.166, 2.083, 5.649, weathered)
    k.box(s * 17.391, 1.907, -5.607, 10.171, 0.184, 5.642, ashlar)
    k.box(s * 17.307, 12.979, -5.788, 10.691, 0.343, 5.922, weathered)
    k.box(x, 0.258, -2.78, 6.72, 0.573, 0.386, dark)
    for (const i of [3.5, 4.5, 5.5]) column(k, s * i * pitch, -3.778)
    k.at(x, 0, -2.79, 0, () => entablature(k, 6.595, 4.134))
    k.at(0, 0, -8.84, 0, () => {
      for (const u of [3.52, 10.78]) pilaster(k, s * u)
      k.box(s * 7.212, 5.043, 0.078, 6.411, 0.23, 0.284, lip)
      niche(k, s * 7.24, 5.204, 7.837, 0.914)
      // Barry's bronze grilles, separated from the glazed bronze doors.
      k.box(s * 7.24, 3.336, 0.072, 1.81, 2.677, 0.146, '#242222')
      for (let i = -5; i <= 5; i++) panel(k, s * 7.24 + i * 0.152, 3.34, 0.158, 0.027, 2.647, bronze)
      for (let i = 0; i < 6; i++) panel(k, s * 7.24, 2.46 + i * 0.363, 0.166, 1.78, 0.026, bronze)
    })
    k.at(s * 15.29, 0, -8.388, 0, () => {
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
        k.sign(banner + offset, 8.18, -0.807, span, 0.672, name, 'transparent', '#f6f1df', 0, {
          vertical: true,
          tracking: 0.041,
          weight: 600,
          height: 0.79,
          pixelsPerMetre: 192,
        })
    } else {
      k.at(banner, 7.681, -0.831, 0, () => exhibition(k))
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
  lantern(k)
}

function pavilion(k: Kit, width: number) {
  entablature(k, width, 0.728)
  k.box(0, 15.618, -0.599, width - 0.139, 1.314, 1.17, ashlar)
  k.box(0, 16.322, -0.6, width + 0.015, 0.156, 1.418, weathered)
  for (const s of [-1, 1]) pilaster(k, s * (width / 2 - 0.807))
  niche(k, 0, 5.201, 7.847, 0.896)
  k.box(0, 5.036, 0.091, width - 1.211, 0.208, 0.351, lip)
  k.box(0, 3.631, 0.036, 2.125, 1.78, 0.118, weathered)
  k.box(0, 3.631, 0.113, 1.889, 1.522, 0.086, ashlar)
  k.box(0, 10.407, 0.04, 2.214, 2.057, 0.109, ashlar)
  k.box(0, 12.255, 0.035, width - 2.334, 1.047, 0.111, weathered)
  wreathPanel(k)
  k.box(0, 1.883, 0.047, width + 0.091, 0.248, 0.484, weathered)
  k.box(0, 0.319, 0.071, width + 0.064, 0.692, 0.33, dark)
}

// Slim metal lights. Use planar bars set just in front of the glass: these
// are 2–3 cm wide, and there are more than 400 on the gallery windows.
function panes(k: Kit, x: number, base: number, width: number, h: number, n: number, m: number, tint: string) {
  const l = x - width / 2
  panel(k, x, base + h / 2, 0.024, width + 0.121, h + 0.095, iron)
  panel(k, x, base + h / 2, 0.031, width, h, tint)
  function bar(a: number, b: number, c: number, d: number, z: number) {
    k.tri([a, b, z], [c, b, z], [a, d, z], iron)
    k.tri([a, d, z], [c, b, z], [c, d, z], iron)
  }
  for (let i = 1; i < n; i++) {
    const u = l + (i * width) / n
    bar(u - 0.018, base, u + 0.018, base + h, 0.045)
  }
  for (let i = 1; i < m; i++) {
    const y = base + (i * h) / m
    bar(l, y - 0.016, l + width, y + 0.016, 0.052)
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
  k.box(0, 1.004, 0.073, width + 0.022, 0.162, 0.296, ashlar)
  k.box(0, top - 1.129, 0.072, width, 0.214, 0.266, weathered)
  k.box(0, top - 0.141, 0.03, width + 0.146, 0.316, 0.416, dark)
  for (let i = 0; i < count; i++) {
    const x = width * ((i + 0.5) / count - 0.5)
    const henderson = top === low
    panes(
      k,
      x,
      1.432,
      1.372,
      2.839,
      henderson ? 4 : 3,
      henderson ? 3 : 5,
      henderson ? 'glass:#c5c3ad' : i % 3 === 0 ? 'glass:#7a8074' : 'glass:#596661'
    )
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
  k.at(0, 0, -0.004, 0, () => roundHead(k, 0, 6.612, r, 0.286, 'glass:#535b5d'))
  for (let i = 0; i < 13; i++) {
    const t = ((i + 0.5) * Math.PI) / 13
    k.box(
      1.739 * Math.cos(t),
      6.612 + 1.739 * Math.sin(t),
      i % 2 ? 0.156 : 0.168,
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
    k.box(
      ((r + 0.5) * Math.cos(a)) / 2,
      6.612 + ((r + 0.5) * Math.sin(a)) / 2,
      0.148,
      r - 0.5,
      0.043,
      0.052,
      iron,
      0,
      0,
      a
    )
  }
  for (let j = 0; j < 10; j++) {
    const t = (j * Math.PI) / 10,
      u = ((j + 1) * Math.PI) / 10
    const spoke = (a: number, r: number): Point => [r * Math.cos(a), 6.612 + r * Math.sin(a), 0.176]
    k.tri(spoke(t, 0.49), spoke(t, 0.53), spoke(u, 0.49), iron)
    k.tri(spoke(u, 0.49), spoke(t, 0.53), spoke(u, 0.53), iron)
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
  // The individual silver panes return under the canopy, with two sets
  // of automatic doors between the path and the reception desk.
  const silver = 'metal:#dee0e0'
  const pane = 'plateGlass:#a5bfc0'
  k.box(0, 6.704, -3.171, 6.187, 3.491, 6.445, 'stock:#ffdaaa')
  k.box(0, 8.512, -3.181, 6.238, 0.16, 6.499, iron)
  k.box(0.337, 8.713, -3.347, 5.418, 0.147, 6.112, weathered)
  k.box(0, 4.998, 0.091, 6.273, 0.143, 0.34, silver)
  // Entrance mat stays inside the lobby behind the outer sliding doors.
  k.box(0, 0.014, -1.703, 5.421, 0.058, 4.039, '#494640')
  k.box(0, 0.034, -2.861, 5.366, 0.052, 1.592, '#bfb7a6')
  k.box(0, 2.468, -3.711, 5.883, 5.226, 0.136, '#575a50')
  k.box(0, 2.298, -3.603, 3.409, 3.916, 0.132, '#dddacf')
  for (const x of [-0.568, 0.568]) panel(k, x, 2.316, -3.532, 0.025, 3.846, '#8a877a')
  k.box(0, 1.075, -2.738, 3.357, 0.092, 0.161, '#262625')
  k.box(0, 0.881, -2.502, 2.588, 0.033, 0.395, 'plateGlass:#b1d6ce')
  for (const x of [-0.986, 0.986]) k.box(x, 0.934, -2.516, 0.036, 0.21, 0.392, 'metal:#777b75')
  for (const [x, w, h, tint] of [
    [-0.667, 0.17, 0.197, '#eee7ce'],
    [0.294, 0.157, 0.226, '#944f31'],
    [0.581, 0.126, 0.151, '#e6af5e'],
  ] as const)
    k.box(x, 0.894 + h / 2, -2.469, w, h, 0.077, tint)
  k.box(0, 0.527, -3.106, 3.211, 1.117, 0.705, '#a49c88')
  k.box(0, 1.077, -3.06, 3.299, 0.083, 0.872, '#24252a')
  k.box(0, 3.878, 0.077, 5.619, 2.139, 0.046, pane)
  for (const x of [-2.791, -1.437, 0, 1.437, 2.791]) k.box(x, 3.89, 0.112, 0.147, 2.096, 0.258, silver)
  k.box(0, 3.278, 0.178, 5.673, 0.119, 0.267, silver)
  for (const s of [-1, 1]) {
    k.box(s * 2.823, 1.46, 0.083, 0.166, 3.145, 0.34, silver)
    k.box(s * 2.527, 1.449, 0.126, 0.555, 2.937, 0.181, pane)
    k.box(s * 2.735, 2.486, -1.821, 0.069, 5.062, 3.794, '#978a70')
    k.box(s * 0.813, 1.348, -3.19, 0.549, 0.336, 0.133, '#333038')
    k.box(s * 0.813, 1.152, -3.19, 0.114, 0.12, 0.11, '#413937')
    k.box(s * 2.528, 1.148, 0.218, 0.565, 0.081, 0.104, silver)
  }
  for (const z of [-2.07, 0.412]) {
    k.box(0, 1.398, z - 0.048, 4.407, 2.887, 0.064, pane)
    for (const x of [-2.186, -1.096, 0, 1.096, 2.186]) k.box(x, 1.414, z, 0.074, 2.819, 0.099, silver)
    k.box(0, 2.867, z - 0.101, 4.474, 0.141, 0.356, silver)
    for (const s of [-1, 1]) {
      k.box(s * 1.637, 1.148, z, 1.15, 0.063, 0.082, silver)
      if (z > 0) {
        k.box(s * 0.166, 1.405, z + 0.023, 0.191, 0.332, 0.041, '#587990')
        panel(k, s * 0.166, 1.299, z + 0.048, 0.142, 0.038, '#e2e5ef')
        panel(k, s * 0.166, 1.454, z + 0.048, 0.021, 0.093, '#fbffff')
        k.tri(
          [s * 0.122, 1.478, z + 0.048],
          [s * 0.21, 1.478, z + 0.048],
          [s * 0.166, 1.537, z + 0.048],
          '#fbffff'
        )
      }
    }
  }
  k.box(0, 3.625, 1.474, 6.166, 0.063, 3.037, 'plateGlass:#96babe')
  k.box(0, 3.57, 2.954, 6.275, 0.143, 0.159, silver)
  k.box(0, 3.516, 1.891, 6.231, 0.124, 0.12, silver)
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
    if (k.scope === 'district') museumBoundary(k)
    const q = backing(p)
    range(k, [...q.slice(q.indexOf(p[43])), p[0], p[1]], 14.81, ashlar)
    // The Marlay link is top-lit behind its parapet.
    range(k, [p[1], p[2], p[42], p[43]], 8.134, ashlar)
    // The four low windows stop short of the Courtyard entrance. The
    // higher Courtauld range remains visible behind the stone parapet.
    const along = (x: number, z: number): Vec2 => {
      const a = yawOf(p[26], p[27])
      return [p[26][0] + x * Math.cos(a) + z * Math.sin(a), p[26][1] - x * Math.sin(a) + z * Math.cos(a)]
    }
    range(k, [...p.slice(2, 26), along(24.86, -6.315), ...p.slice(27, 43)], 11.78, ashlar)

    const court = along(3.015, 0)
    k.at(court[0], 0, court[1], yawOf(p[26], p[27]), () => courtyard(k))
    const galleryWidth = length(p[26], p[27]) - 6.33
    const front = along(6.33 + galleryWidth / 2, 0)
    k.at(front[0], 0, front[1], yawOf(p[26], p[27]), () => gallery(k, galleryWidth, 4, low))
    for (const i of [52, 60]) {
      const a = p[i],
        b = p[i + 1],
        width = length(a, b)
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
        k.box(0, 6.377, -1.031, width, 12.944, 2.063, ashlar)
        k.box(0, 13.919, -1.309, width + 0.012, 2.119, 1.258, weathered)
        pavilion(k, width)
      })
    }
    // Four fluted pilasters on each return, the outer pair on the
    // shoulders, and the inner pair rising behind Nicholl's lions.
    for (const i of [47, 51, 61, 65]) {
      const a = p[i],
        b = p[i + 1],
        span = length(a, b)
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
        pilaster(k, 0)
        k.box(0, 0.932, 0.067, span, 2.148, 0.255, weathered)
        k.box(0, 1.884, 0.081, span + 0.023, 0.262, 0.621, ashlar)
        k.box(0, 0.318, 0.086, span + 0.054, 0.692, 0.326, dark)
        entablature(k, span, 0.614)
        k.box(0, 15.578, -0.37, span, 1.286, 0.977, ashlar)
        k.box(0, 16.323, -0.388, span + 0.183, 0.182, 1.211, weathered)
      })
    }
    for (const i of [49, 63]) {
      const a = p[i],
        b = p[i + 1]
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => lionStair(k, length(a, b)))
    }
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
    if (near(a, 130.1, 402.5)) founderWall(k, width, 3, false)
    else if (near(a, 107.2, 422.3)) founderWall(k, width, 5, true)
    else if (near(a, 146.6, 447.3) || near(a, 152.3, 440.7)) founderWall(k, width, 1, false)
    else if (near(a, 167, 470.7)) gallery(k, width, 7, 8.134)
    else if (near(a, 139.3, 452.6)) gallery(k, width, 5, 8.134)
    else if (near(a, 187.8, 466.4)) courtauld(k, width)
    else if (near(a, 178.4, 458.5)) {
      niche(k, 0, 3.348, 7.302, 0.812)
      k.box(0, 3.226, 0.078, 2.12, 0.228, 0.326, lip)
      for (const s of [-1, 1]) {
        const u = s * (width / 2 - 0.426)
        k.box(u, 5.973, 0.079, 0.675, 7.749, 0.267, weathered)
        panel(k, u, 5.916, 0.214, 0.474, 7.13, ashlar)
      }
      k.box(0, 1.017, 0.034, width, 2.091, 0.202, weathered)
      k.box(0, 2.13, 0.063, width + 0.123, 0.223, 0.377, ashlar)
      k.box(0, 9.692, 0.096, width + 0.151, 0.31, 0.467, ashlar)
      k.box(0, 10.217, 0.057, width, 0.768, 0.27, weathered)
      k.box(0, 10.684, 0.126, width + 0.641, 0.23, 0.744, lip)
      k.box(0, 11.811, 0.014, width + 0.321, 0.161, 0.422, weathered)
    } else if (near(a, 175.9, 463)) {
      gallery(k, width, 2, 11.78)
      k.box(0, 5.837, 0.179, 0.101, 11.804, 0.126, iron)
    } else if (near(a, 199, 492.3)) {
      // The short return beside the glazed entrance stops at the low roof.
      k.box(0, 0.446, 0.025, width, 0.974, 0.223, weathered)
      k.box(0, low - 0.141, 0.03, width + 0.146, 0.316, 0.416, dark)
    } else if (width >= 6.3 && a[1] > 470 && a[0] < 199) {
      // Quiet service elevations. No invented runs of domestic sashes.
      k.box(0, 0.43, 0.02, width, 0.974, 0.178, weathered)
      k.box(0, 5.287, 0.044, width, 0.173, 0.211, weathered)
      k.box(0, 11.72, 0.018, width, 0.133, 0.384, weathered)
      const count = Math.max(1, Math.floor(width / 3.589))
      for (let i = 0; i < count; i++) {
        const x = width * ((i + 0.5) / count - 0.5)
        for (const y of [1.656, 6.169]) {
          panes(k, x, y, 1.204, 2.122, 3, 4, 'glass:#555858')
          k.box(x, y - 0.091, 0.082, 1.684, 0.123, 0.319, weathered)
        }
      }
    }
    return true
  },
}
export default model
