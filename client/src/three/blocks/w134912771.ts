import type { Vec2 } from '../../geo'
import { length, yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'
import type { Kit } from '../kit'
import { near } from './regionalDetails'
import { iron, slate } from '../regional/millNorth'
import { bar, bevel, chimney, panel, quad } from '../regional/millLocomotive'

// The pale terrace east of the cemetery entrance. Two courses of dentils,
// the mix of divided and plain sashes and the purple recessed entrance
// follow the October 2024 northward view, cross-checked with the July
// 2021 Skipper sketches and the operators' later photographs.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=6_XjcZtVAjXZF9hZl49etA&heading=39&pitch=6
// https://capturingcambridge.org/wp-content/uploads/2023/12/Mill-Road-North-Side.pdf#page=13
const wall = 'stock:#c8b293',
  stucco = '#f0e7dc',
  frame = '#424042',
  lintel = '#fff8ee',
  trim = '#f6eee0',
  slateEdge = '#625c59',
  plum = '#743858'

type Point = [number, number, number]

// Keep the fine grain continuous across the steps, at roughly 13 cm to a repeat.
function paintwork(k: Kit, x: number, bottom: number, width: number, height: number) {
  const a = x - width / 2,
    b = x + width / 2,
    top = bottom + height,
    z = 0.031,
    colour = 'plaster:#fffdf8'
  const uv = (u: number, v: number): [number, number] => [u * 7.61 - v * 1.892, v * 7.61 + u * 1.892]
  k.tri([a, bottom, z], [b, bottom, z], [a, top, z], colour, [uv(a, bottom), uv(b, bottom), uv(a, top)])
  k.tri([a, top, z], [b, bottom, z], [b, top, z], colour, [uv(a, top), uv(b, bottom), uv(b, top)])
}

// Use the filtered slots of the grate finish for fine, evenly spaced
// shadows. Cancel its 7:19 diagonal while retaining a second UV axis.
function slats(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  count: number,
  colour: string,
  vertical = false
) {
  const a: Point = [x - w / 2, y - h / 2, z],
    b: Point = [x + w / 2, y - h / 2, z],
    c: Point = [x + w / 2, y + h / 2, z],
    d: Point = [x - w / 2, y + h / 2, z]
  const uv = (u: number, v: number): Vec2 => [u, (v * count - 0.5 - 7 * u) / 19]
  const start = uv(0, 0),
    end = uv(1, 1),
    right = vertical ? uv(0, 1) : uv(1, 0),
    left = vertical ? uv(1, 0) : uv(0, 1)
  k.tri(a, b, c, colour, [start, right, end])
  k.tri(a, c, d, colour, [start, end, left])
}

function sash(k: Kit, x: number, y: number, divided: boolean, blind = 0, bay = false) {
  // Single projecting case with a sloping reveal on the ground floor.
  const w = bay ? 0.899 : 1.021,
    z = 0.136,
    height = 1.671
  panel(k, x, y, 0.039, w + 0.068, height + 0.034, '#524b43')
  bar(k, x, y, 0.074, w + 0.013, height, 0.068, trim)
  if (y < 2.4) bevel(k, x, y, 0.128, w + 0.013, height, 0.087, -0.047, trim)
  k.box(x, y, 0.057, w - 0.125, height - 0.117, 0.047, divided ? 'glass:#65737b' : 'glass:#90979a')
  if (blind) {
    const middle = y + 0.742 - blind / 2
    if (y < 2.4) {
      slats(k, x, middle, 0.087, w - 0.161, blind, Math.round(blind / 0.031), 'grate:#fffaf0')
    } else {
      panel(k, x, middle, 0.087, w - 0.161, blind, '#d2c9b7')
      for (const dx of [-0.29, -0.149, 0.138, 0.233]) panel(k, x + dx, middle, 0.094, 0.03, blind, '#b9af9d')
    }
  }
  if (divided) panel(k, x, y, 0.096, 0.029, height - 0.081, trim)
  bar(k, x, y + 0.048, z, w - 0.131, 0.065, 0.064, trim)
  if (!bay) {
    bar(k, x, y + 0.918, 0.149, w + 0.247, 0.171, 0.136, lintel)
    bar(k, x, y - 0.882, 0.201, w + 0.131, 0.107, 0.189, trim)
  }
}

function entry(k: Kit, x: number, office: boolean) {
  const paint = office ? plum : frame,
    depth = office ? 0.073 : 0.125
  k.box(x, 1.182, depth / 2, 1.362, 2.375, depth + 0.015, paint)
  k.box(x, office ? 1.217 : 1.283, depth + 0.021, 1.067, office ? 1.732 : 1.113, 0.027, 'glass:#4d555a')
  bevel(k, x, 1.193, depth + 0.01, 1.328, 2.309, 0.067, 0.048, paint)
  if (!office) {
    // No. 45, with deep charcoal kick panel, pale head and a small
    // greenish service box above the door against the cemetery wall.
    bevel(k, x, 1.286, 0.206, 1.067, 1.199, 0.116, -0.05, paint)
    bar(k, x, 1.886, 0.188, 1.181, 0.073, 0.069, paint)
    bar(k, x, 0.684, 0.188, 1.181, 0.066, 0.07, paint)
    k.box(x + 0.44, 1.015, 0.222, 0.047, 0.181, 0.107, '#898785')
    k.box(x, 2.478, 0.061, 1.531, 0.216, 0.143, lintel)
    k.box(x, 2.832, 0.107, 0.277, 0.339, 0.21, '#969c8f')
    panel(k, x, 2.782, 0.216, 0.164, 0.031, '#65695f')
    k.box(x, 0.042, 0.134, 1.356, 0.105, 0.364, '#aaa394')
    return
  }
  for (const s of [-1, 1]) {
    bar(k, x + s * 0.029, 1.154, 0.171, 0.055, 2.216, 0.115, paint)
    k.box(x + s * 0.115, 1.098, 0.198, 0.033, 0.448, 0.093, '#c0b6a6')
    panel(k, x + s * 0.29, 1.401, 0.119, 0.396, 0.082, '#b7b5ac')
  }
  bar(k, x, 0.527, 0.145, 1.143, 0.054, 0.053, paint)
  bar(k, x, 2.036, 0.146, 1.143, 0.082, 0.053, paint)
}

function lobby(k: Kit, x: number) {
  // The Home Instead entrance sits just beyond the first canted bay.
  // Keep the leaves on the mapped plane, building the facing and returns
  // out around them rather than pulling the threshold into the footway.
  // https://www.homeinstead.co.uk/office/cambridge/
  entry(k, x, true)
  for (const s of [-1, 1]) {
    k.box(x + s * 0.836, 1.182, 0.304, 0.29, 2.415, 0.606, 'stock:#ebd8b3')
    k.box(x + s * 0.836, 0.124, 0.309, 0.315, 0.29, 0.626, frame)
    bar(k, x + s * 0.696, 1.189, 0.606, 0.053, 2.388, 0.631, trim)
  }
  k.box(x, 2.737, 0.308, 1.989, 0.707, 0.655, trim)
  k.box(x, 3.127, 0.334, 2.096, 0.109, 0.739, slateEdge)
  k.sign(x, 2.782, 0.651, 1.86, 0.338, 'Home Instead', 'transparent', plum, 0, {
    font: 'Arial',
    height: 0.944,
    raised: true,
  })
  k.box(x + 0.834, 1.264, 0.632, 0.143, 0.271, 0.067, frame)
  panel(k, x + 0.833, 1.306, 0.673, 0.099, 0.064, '#c7c5b9')
}

function porch(k: Kit, x: number) {
  entry(k, x, true)
  k.tri([x - 1.051, 2.429, 0.955], [x + 1.051, 2.429, 0.955], [x, 3.014, 0.955], trim)
  k.box(x, 2.411, 0.476, 2.113, 0.094, 0.994, slateEdge)
  for (const s of [-1, 1]) {
    k.box(x + s * 0.533, 2.768, 0.484, 1.328, 0.119, 1.074 + s * 0.013, slateEdge, 0, 0, -s * 0.505)
    k.box(x + s * 0.53, 2.753, 1.02, 1.339, 0.157, 0.077, frame, 0, 0, -s * 0.505)
    k.box(x + s * 0.762, 2.102, 0.381, 0.093, 0.929, 0.113, slateEdge, 0.922)
  }
  bar(k, x, 2.708, 0.986, 0.058, 0.492, 0.04, slateEdge)
}

// Stylised, original listings hang at the front of a deeper display.
// Keep identifying text and the photographs themselves out of the model.
function card(k: Kit, x: number, light: boolean) {
  const bg = light ? '#f4f2ea' : '#3e3d3e',
    print = light ? '#9c9c90' : '#e7e2d9',
    y = light ? 1.475 : 1.251
  for (const s of [-1, 1]) panel(k, x + s * 0.286, 1.369, 0.417, 0.009, 2.274, '#939390')
  panel(k, x, 1.157, 0.433, 0.768, 1.273, bg)
  panel(k, x, y, 0.445, 0.717, 0.492, light ? '#abbcbd' : '#eddfcc')
  panel(k, x, y - 0.186, 0.451, 0.715, 0.126, light ? '#86965f' : '#c78c59')
  panel(k, x, y - 0.042, 0.457, 0.383, 0.214, light ? '#f6edd2' : '#cc744e')
  k.tri(
    [x - 0.226, y + 0.052, 0.463],
    [x + 0.226, y + 0.052, 0.463],
    [x, y + 0.206, 0.463],
    light ? '#74736c' : '#ae5637'
  )
  panel(k, x, y - 0.081, 0.472, 0.063, 0.137, '#4f5b5d')
  for (const s of [-1, 1]) panel(k, x + s * 0.115, y - 0.025, 0.475, 0.058, 0.071, frame)
  for (let j = 0; j < 5; j++)
    panel(k, x, y - 0.322 - j * 0.051, 0.455, j === 4 ? 0.366 : 0.587, j === 0 ? 0.03 : 0.013, print)
  if (light) panel(k, x, 0.656, 0.454, 0.154, 0.049, '#968b70')
  else {
    panel(k, x, 1.726, 0.452, 0.685, 0.071, trim)
    for (const j of [0, 1]) panel(k, x, 1.638 - j * 0.067, 0.454, j ? 0.421 : 0.538, 0.041, '#edb860')
  }
}

// Pocock + Shaw's own view shows an expanding fascia with a narrow dark
// cap, two glazed returns and the left cream and right charcoal cards.
// https://www.pocock.co.uk/contact/cambridge/
function display(k: Kit, x: number) {
  const fascia = '#d6bfa3'
  k.box(x, 1.346, 0.036, 2.938, 2.353, 0.091, 'shopWindow:#57514e')
  for (const side of [-1, 1]) {
    const u = x + side * 0.721
    k.box(x + side * 1.452, 1.344, 0.27, 0.036, 2.248, 0.503, 'glass:#76838a')
    k.box(u, 0.522, 0.195, 1.321, 0.653, 0.183, '#a5937a')
    bar(k, u, 0.883, 0.349, 1.331, 0.07, 0.284, '#7b5841')
    card(k, u, side < 0)
    k.box(u, 1.353, 0.558, 1.36, 2.239, 0.012, 'plateGlass:#d4dede')
    quad(
      k,
      [x + side * 1.493, 2.491, 0],
      [x + side * 1.493, 2.491, 0.626],
      [x + side * 1.697, 3.12, 0.626],
      [x + side * 1.697, 3.12, 0],
      fascia
    )
  }
  panel(k, x - 1.061, 0.349, 0.294, 0.329, 0.196, '#2c6450')
  for (const y of [0.334, 0.386]) panel(k, x - 1.061, y, 0.301, 0.287, 0.017, '#b8c5a5')
  for (const dx of [-1.437, 0, 1.437]) k.box(x + dx, 1.361, 0.55, 0.119, 2.397, 0.162, trim)
  k.box(x, 0.081, 0.256, 2.956, 0.211, 0.522, frame)
  for (const y of [0.194, 2.487]) k.box(x, y, 0.316, 3.025, 0.092, 0.697, trim)
  quad(
    k,
    [x - 1.493, 2.491, 0.626],
    [x + 1.493, 2.491, 0.626],
    [x + 1.697, 3.12, 0.626],
    [x - 1.697, 3.12, 0.626],
    fascia
  )
  k.box(x, 3.145, 0.31, 3.451, 0.096, 0.724, frame)
  bar(k, x, 3.076, 0.644, 3.326, 0.027, 0.094, '#a08870')
  k.sign(x, 2.866, 0.641, 2.678, 0.391, 'Pocock + Shaw', 'transparent', frame, 0, {
    font: 'Arial',
    height: 0.95,
    raised: true,
  })
  k.sign(x, 2.631, 0.642, 1.153, 0.149, '45 Mill Road', 'transparent', frame, 0, {
    font: 'Arial',
    height: 0.94,
    raised: true,
  })
}

function bay(k: Kit, x: number) {
  const left = 1.453,
    half = 0.614,
    depth = 0.685
  const rim: [number, number, number][] = [
    [x - left, 2.516, 0],
    [x - half, 2.516, depth],
    [x + half, 2.516, depth],
    [x + left, 2.516, 0],
  ]
  const top: [number, number, number] = [x, 3.039, 0]
  for (let i = 0; i < 3; i++) {
    const a = rim[i],
      b = rim[i + 1],
      width = Math.hypot(b[0] - a[0], b[2] - a[2]),
      yaw = Math.atan2(a[2] - b[2], b[0] - a[0])
    k.at((a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2, yaw, () => {
      k.box(0, 1.213, -0.052, width + 0.036, 2.558, 0.129, stucco)
      sash(k, 0, 1.442, true, i === 1 ? 0.79 : 1.364, true)
      bar(k, 0, 0.527, 0.182, width + 0.137, 0.102, 0.196, trim)
      bar(k, 0, 2.343, 0.149, width + 0.113, 0.115, 0.175, trim)
      k.box(0, 2.474, 0.047, width + 0.11, 0.1, 0.21, slateEdge)
      bar(k, 0, 0.094, 0.028, width + 0.024, 0.261, 0.058, frame)
    })
    k.tri(a, b, top, slate)
    if (i < 2) k.rod(...b, ...top, 0.024, iron)
  }
  // Small steps of flashing abut the masonry above the three slate hips.
  for (const s of [-1, 1])
    for (let i = 0; i < 7; i++) {
      const u = ((i + 0.5) * left) / 7
      panel(k, x + s * u, 3.039 - u * 0.36, 0.051, left / 7, 0.183, '#928d85')
    }
}
function hedge(k: Kit, x: number, w: number) {
  k.box(x, 0.211, 1.132, w, 0.487, 0.189, 'brick:#bf8d72')
  k.box(x, 0.471, 1.132, w + 0.039, 0.083, 0.255, 'stone:#d7c7b4')
  const n = Math.ceil(w / 0.165)
  for (let i = 0; i < n; i++) k.box(x + w * ((i + 0.5) / n - 0.5), 0.733, 1.125, 0.075, 0.509, 0.068, '#79634d')
  for (let i = 0; i < n - 2; i++) {
    const u = x + (w - 0.478) * (i / (n - 3) - 0.5)
    k.ball(
      u,
      0.747,
      0.739,
      0.321,
      0.626 + 0.151 * Math.sin(i * 0.963 + x),
      0.342,
      i % 3 ? 'grass:#60793e' : 'grass:#79904c'
    )
  }
}

// The two-storey rear wing has a flat roof. Run the pitched street roof
// only to the step in the Emery Street wall, about 8.6 m from Mill Road.
function pitchedRoof(k: Kit, h: number, [r, backR, backL, l]: Vec2[]) {
  const peak = h + 1.992,
    width = length(l, r)
  function edge(p: Vec2, q: Vec2, depth: number, y: number): Point {
    const t = depth / length(p, q)
    return [p[0] + (q[0] - p[0]) * t, y, p[1] + (q[1] - p[1]) * t]
  }
  const a = edge(l, backL, 4.28, peak),
    b = edge(r, backR, 4.28, peak)
  for (const d of [0, 8.56]) {
    const p = edge(l, backL, d, h),
      q = edge(r, backR, d, h)
    k.tri(p, q, b, slate, [
      [0, 0],
      [width, 0],
      [width, 4.72],
    ])
    k.tri(p, b, a, slate, [
      [0, 0],
      [width, 4.72],
      [0, 4.72],
    ])
  }
  k.tri(edge(l, backL, 0, h), a, edge(l, backL, 8.56, h), wall, [
    [0, h],
    [4.28, peak],
    [8.56, h],
  ])
  k.rod(...a, ...b, 0.084, iron)
  const yaw = yawOf(l, r)
  for (const x of [0.944, 12.358, 18.673]) {
    const t = x / width
    k.at(a[0] + (b[0] - a[0]) * t, 0, a[2] + (b[2] - a[2]) * t, yaw, () =>
      chimney(k, 0, peak + 1.137, 0, 0.709, 3, wall)
    )
  }
}

function rainPipe(k: Kit, x: number, h: number, paint: string) {
  bar(k, x, h / 2, 0.172, 0.098, h + 0.014, 0.16, paint)
  for (const y of [0.356, 2.93, h - 0.528]) panel(k, x, y, 0.189, 0.147, 0.054, paint)
}

// April 2026. Black plinth, two bands over the lower windows, white
// parapet and a single upper square light on the Emery Street return.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=pvJ2yjfgDhL-BJsuU7FSsw&heading=246&pitch=12
function emery(k: Kit, w: number, h: number) {
  const run = 8.56,
    x = (run - w) / 2
  k.box(0, h / 2, 0.009, w + 0.012, h, 0.018, stucco)
  paintwork(k, 0, 0, w, h)
  bar(k, 0, 0.097, 0.064, w, 0.328, 0.063, frame)
  // The stepped coping encloses the slate slope and stops at the wing.
  for (let j = 0; j < 9; j++) {
    const d = run / 9,
      u = x + (j - 4) * d,
      height = Math.min(2.122, (4.85 - Math.abs(j - 4)) * 0.446 + 0.177)
    k.box(u, h + height / 2, -0.082, d, height, 0.2, stucco)
    paintwork(k, u, h, d, height)
    k.box(u, h + height, -0.078, d + 0.02, 0.082, 0.269, '#c6c2bc')
  }
  for (const y of [3.016, 3.226]) bar(k, x, y, 0.097, run, 0.081, 0.093, lintel)
  bar(k, run / 2, h, 0.132, w - run, 0.096, 0.142, '#ada8a2')
  for (const u of [x - 2.335, x + 2.477]) sash(k, u, 1.506, true)
  const u = x + 2.477
  k.box(u, 4.657, 0.065, 1.269, 1.259, 0.046, 'glass:#93a2a6')
  bevel(k, u, 4.657, 0.028, 1.421, 1.396, 0.089, 0.122, trim)
  bar(k, u, 4.657, 0.146, 0.072, 1.277, 0.057, trim)
  bar(k, u, 3.927, 0.165, 1.547, 0.09, 0.173, trim)
  k.sign(x, 1.858, 0.052, 2.935, 0.567, 'Home Instead', 'transparent', plum, 0, {
    font: 'Arial',
    height: 0.916,
    raised: true,
  })
  rainPipe(k, w / 2 - 0.154, h, '#8a8987')
}

// Car park, October 2024. Shorter upper lights interrupt the regular
// sashes. The two service doors are visual only, facing the car park.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=R--1HT5__P0IyVD_3VW7vw&heading=246&pitch=8
function rear(k: Kit, w: number, h: number) {
  panel(k, 0, h / 2, 0.008, w, h, 'stock:#ffeed4')
  bar(k, 0, h, 0.127, w, 0.109, 0.161, '#b1a9a2')
  bar(k, 0, 0.128, 0.056, w, 0.273, 0.081, '#847762')
  for (const dx of [-0.491, -0.151, 0.202, 0.49]) rainPipe(k, w * dx, h, '#827d76')
  function light(x: number, y: number, width: number, height: number, divided = false) {
    k.box(x, y, 0.022, width, height, 0.057, 'glass:#79878e')
    panel(k, x, y, 0.022, width + 0.148, height + 0.148, trim)
    if (height > 1) {
      panel(k, x, y + 0.074, 0.077, width, 0.057, trim)
      if (divided) panel(k, x, y, 0.071, 0.042, height, trim)
    }
    bar(k, x, y - height / 2 - 0.097, 0.152, width + 0.267, 0.106, 0.185, trim)
    panel(k, x, y + height / 2 + 0.137, 0.031, width + 0.331, 0.127, lintel)
  }
  for (const x of [-10.886, -8.761, -6.609, -4.421, 2.536, 5.726, 8.25, 10.674]) light(x, 4.492, 0.923, 1.517)
  for (const x of [-2.232, 0.061]) light(x, 4.879, 0.897, 0.725)
  for (const x of [-10.926, -8.913, -6.923, 0.732, 2.693, 6.953, 8.832, 10.728])
    light(x, 1.489, 0.882, 1.471, true)
  for (const x of [-5.524, -4.338]) light(x, 1.725, 0.847, 0.579)
  for (const x of [-3.006, 5.826]) {
    panel(k, x, 1.736, 0.034, 0.398, 0.374, frame)
    slats(k, x, 1.733, 0.044, 0.37, 0.351, 5, 'grate:#a5a19d')
  }
  for (const x of [-1.309, 4.118]) {
    k.box(x, 1.119, 0.029, 1.167, 2.305, 0.082, x < 0 ? '#484445' : '#a09f9b')
    bevel(k, x, 1.162, 0.021, 1.256, 2.316, 0.062, 0.112, '#aea290')
    bevel(k, x, 1.162, 0.133, 1.132, 2.192, 0.071, -0.066, trim)
    panel(k, x + 0.387, 1.051, 0.088, 0.174, 0.044, '#cbc4b8')
    bar(k, x, 2.361, 0.11, 1.386, 0.153, 0.136, lintel)
  }
}

function cornice(k: Kit, w: number, h: number) {
  k.box(0, h - 0.064, 0.111, w + 0.047, 0.149, 0.294, iron)
  for (const [offset, z, n, colour] of [
    [0.211, 0.166, 90, frame],
    [0.339, 0.089, 115, '#baaf9f'],
  ] as const) {
    bar(k, 0, h - offset, z, w, 0.119, z + 0.016, colour)
    slats(k, 0, h - offset, z + 0.008, w, 0.118, n, 'grate:#fffbf2', true)
  }
  bar(k, 0, h - 0.389, 0.119, w + 0.024, 0.049, 0.123, trim)
}

const model: BuildingDetail = {
  id: 'w134912771',
  name: 'Pocock + Shaw · Home Instead',
  aliases: [
    '45 Mill Road',
    '45–53 Mill Road',
    'Pocock & Shaw',
    'Pocock + Shaw',
    'Home Instead',
    'Home Instead Cambridge',
  ],
  view: [1210.51, 356.25, 1217.24, 346.45, 4],
  wall,
  roof: slate,
  roofRise: 0,
  eaves: 6.18,
  extra(k, b, h) {
    pitchedRoof(k, h, b.points)
  },
  facade(k, { a, w, h }) {
    if (near(a, 1208.3, 340.6)) {
      k.box(0, h / 2, 0.011, w + 0.012, h, 0.021, stucco)
      paintwork(k, 0, 0, w, h)
      bar(k, 0, 0.112, 0.046, w, 0.301, 0.042, frame)
      cornice(k, w, h)
      const lights = [-10.423, -8.267, -6.111, -3.955, -0.968, 1.247, 3.462, 5.677, 8.679, 10.912]
      for (const [i, x] of lights.entries())
        sash(k, x, 4.372, i < 2, [0, 0, 1.41, 1.335, 0, 0.936, 0.574, 0, 0, 1.219][i])
      for (const x of [-7.543, -2.022, 6.779, w / 2 - 0.128]) rainPipe(k, x, h - 0.133, '#363434')
      entry(k, -11.538, false)
      display(k, -9.298)
      // Low black through-rails stop at the opening to the branch door.
      for (let i = 0; i <= 6; i++) {
        const x = -10.474 + i * 1.396
        k.cyl(x, 0.491, 1.404, 0.038, 0.046, 1.034, iron, 8)
        k.ball(x, 1.045, 1.404, 0.063, 0.063, 0.063, iron)
      }
      for (const y of [0.271, 0.592, 0.913]) k.rod(-10.474, y, 1.404, -2.098, y, 1.404, 0.019, iron)
      for (const x of [-6.993, -5.789, 0.725, 2.043, 9.745, 11.173]) sash(k, x, 1.467, true, x < 0 ? 0.835 : 0)
      for (const x of [-3.561, 4.694]) bay(k, x)
      lobby(k, -0.978)
      porch(k, 7.952)
      hedge(k, 1.435, 3.099)
      hedge(k, 10.57, 3.21)
    } else if (near(a, 1216, 330)) {
      // Blank, unpainted gable facing the cemetery, with high conduit
      // and a wall box visible at the left of the branch photograph.
      rainPipe(k, w / 2 - 0.246, h, '#393635')
      bar(k, 0, 0.16, 0.029, w, 0.372, 0.051, '#766451')
      bar(k, 0.212, 2.61, 0.062, w - 1.056, 0.04, 0.082, '#625b54')
      bar(k, w / 2 - 3.714, 3.422, 0.064, 0.041, 1.68, 0.068, '#746d64')
      k.box(w / 2 - 3.723, 4.223, 0.137, 0.244, 0.142, 0.291, '#aaa397', 0.379)
      k.box(w / 2 - 1.329, 2.517, 0.107, 0.494, 0.19, 0.239, '#625949')
    } else if (near(a, 1236.6, 343.4)) rear(k, w, h)
    else if (near(a, 1229.1, 354.2)) emery(k, w, h)
    return true
  },
}
export default model
