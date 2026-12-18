import type { Kit } from '../kit'

type Point = [number, number, number]
const frame = 'metal:#464b50'
const bead = 'metal:#a7aaae'
const edge = 'metal:#ecebe8'
const orange = '#da5b25'

function quad(k: Kit, a: Point, b: Point, c: Point, d: Point, tint: string) {
  k.tri(a, b, c, tint)
  k.tri(a, c, d, tint)
}

// Each panel is one broad facet and a turned return. A small amount of
// variation in the anodising breaks up the reflections along the two wings.
// No intersecting boxes for the individual pleats.
function screen(k: Kit, left: number, right: number, base: number, top: number, roof = false) {
  const width = right - left,
    n = Math.max(1, Math.round(width / (roof ? 0.41 : 0.448)))
  const tones = roof
    ? ['metal:#c1c3c4', 'metal:#c7c8c6', 'metal:#c1c2c0']
    : ['metal:#bab2b2', 'metal:#c4bcb9', 'metal:#beb8b6']
  const back = roof ? -0.23 : -0.101,
    front = roof ? -0.074 : 0.068
  for (let i = 0; i < n; i++) {
    const a = left + (i * width) / n,
      b = left + ((i + 1) * width) / n,
      m = a + (b - a) * 0.714
    quad(k, [a, base, back], [m, base, front], [m, top, front], [a, top, back], tones[Math.floor(i / 3) % 3])
    quad(
      k,
      [m, base, front],
      [b, base, back],
      [b, top, back],
      [m, top, front],
      roof ? 'metal:#aaaeb1' : 'metal:#a4a0a3'
    )
  }
  if (roof) return
  const x = (left + right) / 2
  k.box(x, base + 0.027, -0.18, width, 0.059, 0.33, frame)
  if (base > 3 && width > 1.4) k.box(x, base + 0.061, 0.003, width - 0.07, 0.018, 0.011, '#d48960')
}

// Dark inner framing, sill channels and opening lights, some with a separate
// vertical screen in front. The inner glass reflects from the
// back of the reveals.
function glazing(k: Kit, left: number, right: number, base: number, top: number, index: number, kind: string) {
  const w = right - left,
    x = (left + right) / 2,
    y = (base + top) / 2,
    h = top - base
  const n = Math.max(1, Math.round(w / 1.495))
  const shade = kind === 'v' ? 'glass:#7a929f' : kind === 'b' ? 'glass:#6d8d86' : 'glass:#50677c'
  k.box(x, y, -0.211, w, h, 0.059, shade)
  k.box(x, base + 0.061, -0.122, w, 0.129, 0.204, frame)
  for (let i = 0; i <= n; i++) {
    const u = left + 0.033 + ((w - 0.066) * i) / n
    if (i !== 0 && i !== n) k.box(u, y, -0.126, 0.058, h, 0.166, frame)
    if (i === 0 || i === n) k.box(u, y, -0.051, 0.089, h, 0.286, bead)
  }
  if (kind === 'd') {
    k.box(x, 2.651, -0.067, w, 0.096, 0.118, frame)
    k.box(x, 1.288, -0.073, 0.084, 2.629, 0.145, frame)
    for (const s of [-1, 1]) {
      k.box(x + s * 0.12, 1.164, 0.027, 0.037, 0.859, 0.049, edge)
      for (const y of [0.761, 1.552]) k.box(x + s * 0.12, y, -0.049, 0.029, 0.035, 0.16, frame)
    }
  }
  if (kind === 'v') {
    for (const p of [0.163, 0.867]) k.box(x, base + h * p, -0.069, w, 0.051, 0.082, bead)
  }
  if (kind === 'b') {
    for (const s of [-1, 1]) k.box(x + s * w * 0.232, y, -0.014, 0.033, h, 0.165, bead)
  }
  if (base > 3.9 && index % 3 === 0) k.box(x, top - 0.164, -0.085, w, 0.175, 0.065, 'metal:#696c71')
}

export function slab(k: Kit, w: number, y: number, deep = false) {
  k.box(0, y, -1.774, w + 0.036, 0.324, 3.579, '#bcb7b2')
  k.box(0, y, 0.04, w + 0.079, 0.376, 0.194, edge)
  k.box(0, y - 0.194, -0.071, w, 0.028, 0.231, frame)
  if (deep) k.box(0, y + 0.126, -1.75, w - 0.044, 0.112, 3.311, '#93908a')
}

// Runs in left-to-right order use estimated opening widths in metres.
// Blank spans are the uninterrupted areas of folded aluminium.
export type Opening = [number, number, ('v' | 'd' | 'b')?]
export function storey(k: Kit, w: number, level: number, openings: Opening[]) {
  const base = [-0.069, 4.212, 8.563][level],
    top = [3.842, 8.201, 12.084][level]
  let start = 0
  for (const [a, b, kind] of openings) {
    if (a > start + 0.01) screen(k, start - w / 2, a - w / 2, base, top)
    glazing(k, a - w / 2, b - w / 2, base, top, level + openings.length, kind ?? '')
    start = b
  }
  if (w > start + 0.01) screen(k, start - w / 2, w / 2, base, top)
  for (const s of [-1, 1]) k.box(s * (w / 2 - 0.029), (top + base) / 2, -0.095, 0.081, top - base, 0.236, frame)
}

export function parapet(k: Kit, w: number) {
  screen(k, -w / 2, w / 2, 12.413, 14.726, true)
  k.box(0, 13.199, -0.31, w, 1.615, 0.158, 'metal:#86898b')
  k.box(0, 14.577, -0.238, w, 0.086, 0.053, bead)
  for (const s of [-1, 1]) k.box(s * (w / 2 - 0.036), 13.548, -0.117, 0.071, 2.347, 0.24, bead)
}

function steps(k: Kit, side: number) {
  // The bright folded steel staircase is visible within the two-storey void.
  const angle = side * 0.509
  k.box(0, 2.069, -2.137, 8.442, 0.204, 1.24, orange, 0, 0, angle)
  k.box(0, 2.595, -1.551, 8.457, 1.014, 0.084, orange, 0, 0, angle)
  k.box(0, 3.111, -1.548, 8.488, 0.047, 0.12, 'metal:#9c451d', 0, 0, angle)
  k.box(0, 4.042, -2.267, 9.911, 0.224, 1.525, '#d7cdbc')
  // The two flights meet on a concrete half landing. Extend the steel
  // cheeks onto the horizontal decks so there are no open diagonal ends.
  k.box(side * 4.106, 4.537, -1.585, 1.635, 1.091, 0.16, orange)
  k.box(-side * 4.093, 8.095, -2.31, 1.781, 0.241, 1.406, '#dfd7c8')
  k.box(-side * 4.635, 6.138, -2.32, 0.337, 4.164, 0.4, '#bab7b2')
  k.box(-side * 3.753, 0.442, -1.548, 0.584, 0.844, 0.089, orange)
  k.box(0, 6.114, -2.306, 8.45, 0.209, 1.21, orange, 0, 0, -angle)
  k.box(0, 6.612, -1.716, 8.462, 0.987, 0.077, orange, 0, 0, -angle)
  k.box(0, 7.12, -1.687, 8.48, 0.036, 0.101, 'metal:#9c451d', 0, 0, -angle)
  for (const s of [-1, 1]) k.box(s * 4.628, 2.023, -2.259, 0.32, 4.078, 0.363, '#b8b2a6')
  for (let i = -6; i <= 6; i++) k.box(i * 0.76, 4.641, -2.237, 0.024, 1.084, 0.04, frame)
  k.box(0, 5.175, -2.225, 9.341, 0.058, 0.062, frame)
  for (let i = 0; i < 12; i++)
    k.box((i - 5.5) * 0.609 * side, 0.197 + i * 0.342, -2.163, 0.613, 0.148, 1.144, '#e58446')
}

function drum(k: Kit) {
  for (const y of [0.05, 2.957]) {
    const h = y > 1 ? 0.347 : 0.076
    k.cyl(0, y, 0, 1.303, 1.303, h, 'metal:#cec9c5', 24)
  }
  k.cyl(0, 2.762, 0, 1.238, 1.238, 0.082, frame, 24)
  k.cyl(0, 1.445, 0, 0.078, 0.078, 2.81, frame, 12)
  for (let i = 0; i < 4; i++) {
    k.at(0, 0, 0, (i * Math.PI) / 2 + 0.318, () => {
      k.box(0.624, 1.406, 0, 1.218, 2.709, 0.039, 'plateGlass:#9ea8ac')
      k.box(1.202, 1.421, 0, 0.069, 2.757, 0.065, frame)
      k.box(0.614, 1.127, 0, 1.196, 0.038, 0.062, bead)
    })
  }
  for (const s of [-1, 1]) {
    for (let j = -3; j <= 3; j++) {
      const a = (j * Math.PI) / 12 + (s < 0 ? Math.PI : 0)
      if (Math.abs(j) === 3) k.box(1.281 * Math.cos(a), 1.387, 1.281 * Math.sin(a), 0.063, 2.781, 0.077, frame)
      if (j === 3) continue
      const b = a + Math.PI / 12
      const point = (angle: number, y: number): Point => [1.28 * Math.cos(angle), y, 1.28 * Math.sin(angle)]
      quad(k, point(a, 0.075), point(b, 0.075), point(b, 2.871), point(a, 2.871), 'plateGlass:#c2ccca')
    }
  }
}

export function lobby(k: Kit, w: number, south: boolean) {
  const h = 8.209,
    door = south ? -2.088 : -1.564,
    z = south ? -1.354 : -0.731
  k.box(0, 4.025, -5.251, w, 8.366, 0.18, '#595650')
  k.box(0, 3.98, -5.12, w - 0.321, 7.949, 0.101, 'glass:#52606a')
  for (const s of [-1, 1]) {
    k.box(s * (w / 2 - 0.172), 3.989, -2.677, 0.354, 8.269, 5.347, '#524e4e')
    k.box(s * (w / 2 - 1.214), 4.097, -1.98, 0.392, 8.333, 0.447, '#c4beb1')
  }
  k.at(south ? -0.614 : -0.287, 0, -1.835, 0, () => steps(k, south ? 1 : -1))
  k.box(0, 8.393, -2.79, w, 0.429, 5.297, '#b8b5af')
  for (const i of [-2, -1, 0, 1, 2]) {
    k.box(i * 2.801, 3.57, -1.21, 0.238, 0.029, 0.129, '!#ffebc9')
    k.box(i * 2.801, 8.164, -2.519, 0.868, 0.037, 0.112, '!#ffecd1')
  }
  k.box(0, -0.067, -2.675, w, 0.173, 5.311, 'portland:#aaa295')
  k.box(0, 3.84, -0.957, w, 0.392, 2.167, '#9c9792')
  k.box(0, 3.619, -0.891, w, 0.082, 2.153, 'metal:#6c7071')
  k.box(0, 3.99, 0.063, w + 0.066, 0.348, 0.187, edge)
  // A mullion wall above the fascia and individual lower entrance panes.
  for (const [lo, hi, b, t, d] of [
    [-w / 2, w / 2, 4.149, h, -0.121],
    [-w / 2, door - 1.187, 0, 3.652, z],
    [door + 1.187, w / 2, 0, 3.652, z],
  ]) {
    const length = hi - lo
    k.box((lo + hi) / 2, (b + t) / 2, d, length, t - b, 0.029, 'plateGlass:#a1b7c1')
    const n = Math.max(1, Math.round(length / 1.51))
    for (let i = 0; i <= n; i++)
      k.box(lo + (length * i) / n, (t + b) / 2, d + 0.027, 0.068, t - b, 0.147, frame)
    k.box((lo + hi) / 2, b + 0.046, d + 0.04, length, 0.096, 0.134, frame)
  }
  if (south) {
    k.at(door, 0, z, 0, () => drum(k))
    k.box(door, 3.367, z, 2.38, 0.53, 0.136, frame)
    k.box(door, 3.319, z + 0.085, 0.235, 0.097, 0.069, '#202220')
    // Opaque service return at the east end of the recess.
    screen(k, w / 2 - 3.41, w / 2, -0.074, 3.853)
    k.box(w / 2 - 3.444, 1.876, -0.689, 0.074, 3.962, 1.387, frame)
  } else {
    k.box(door, 1.77, z, 2.399, 3.666, 0.037, 'plateGlass:#b6c2c5')
    k.box(door, 2.701, z + 0.064, 2.481, 0.167, 0.168, frame)
    for (const j of [-1, 0, 1]) k.box(door + j * 0.79, 1.297, z + 0.073, 0.064, 2.67, 0.138, frame)
    for (const [label, y] of [
      ['WEST', 1.923],
      ['HUB', 1.108],
    ] as const)
      k.sign(door + 3.741, y, z + 0.131, 2.718, 0.959, label, 'transparent', '#ee704e', 0, {
        font: 'Arial,sans-serif',
        height: 0.951,
        weight: 800,
      })
  }
}

// Broad canteen glazing with the tables offset from the glass, and the
// illuminated café lettering seen on the corner pane in the 2022 photos.
export function dining(k: Kit, w: number, cafe: boolean) {
  const n = Math.round(w / 1.59)
  k.box(0, 1.883, -2.61, w, 3.934, 0.153, cafe ? '#764831' : '#a99988')
  const sections = cafe ? 1 : 5
  for (let i = 0; i < sections; i++) {
    const pitch = w / sections,
      x = (i + 0.5 - sections / 2) * pitch
    k.box(
      x,
      1.818,
      -2.332,
      pitch - 0.213,
      3.411,
      0.085,
      cafe ? 'restaurantWindow:#ebbd97' : 'cafeWindow:#b6ac9c'
    )
    if (i) k.box(x - pitch / 2, 1.879, -2.172, 0.352, 3.949, 0.45, '#b3aa9c')
  }
  k.box(0, 1.892, -0.106, w, 3.914, 0.032, 'plateGlass:#bbc0c0')
  k.box(0, 0.008, -1.302, w, 0.079, 2.583, '#a69a85')
  for (let j = 0; j <= n; j++) {
    const x = (w - 0.074) * (j / n - 0.5)
    k.box(x, 1.886, -0.046, 0.08, 3.912, 0.162, frame)
    if (j % 2 || !j || j >= n - 1) continue
    k.box(x, 0.754, -1.27, 1.492, 0.089, 0.673, '#9d6342')
    k.box(x, 0.382, -1.269, 0.169, 0.721, 0.154, frame)
    k.box(x, 3.134, -1.377, 0.019, 1.498, 0.019, frame)
    k.box(x, 2.412, -1.377, 0.269, 0.117, 0.278, '!#ffe3ba')
    for (const s of [-1, 1]) {
      k.box(x + s * 0.946, 0.536, -1.243, 0.382, 0.482, 0.412, cafe ? '#993e27' : '#647469')
      k.box(x + s * 0.946, 0.173, -1.243, 0.297, 0.347, 0.32, frame)
    }
  }
  k.box(0, 0.078, -0.06, w, 0.138, 0.143, frame)
  if (cafe)
    k.sign(0, 2.98, -0.074, w * 0.708, 0.735, 'CAFE BAR', 'transparent', '#f34c78', 0, {
      font: 'Arial,sans-serif',
      weight: 400,
      tracking: 0.04,
      height: 0.82,
    })
}
