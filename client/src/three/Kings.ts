import { buildingLevel } from './foundations'
import { type Kit, rigid, terrain } from './kit'

// East and west are local +X and -X in the chapel. All facade details face local +Z.
// The footprint and orientation use OpenStreetMap ways 164848633 and 164708972.
const ashlar = 'stone:#fffdf6',
  rain = 'stone:#d4c9b7',
  base = 'stone:#bdb4a0'
const pale = '#decdb0',
  cut = '#baa786',
  groove = '#766858',
  shadow = '#4c443c'
const steel = 'metal:#343737',
  oak = '#593926',
  lead = 'slate:#b4bdba'
const pi = Math.PI,
  half = pi / 2
type V = [number, number, number]

// Masonry and photographic projections share the same rigid frame. The
// forecourt and plants use just its plan and follow the surveyed slope.
export const chapelPlan = {
  get origin() {
    return [-65.5, buildingLevel('w164848633'), -87.075, 0.108] as const
  },
  span: 93.86,
  halfWidth: 8.056,
}
export const lodgePlan = {
  ground: [-17.705, 0, -38.375, half + 0.108] as const,
  get origin() {
    const [x, , z, yaw] = this.ground
    return [x, buildingLevel('w164708972'), z, yaw] as const
  },
  depth: 9.212,
}

// The ground falls towards the Backs. Extend only the bottom course,
// keeping the sills level and the passage between the lodges open.
const footing = 0.75
function plinth(k: Kit, x: number, top: number, z: number, w: number, d: number, tint = base) {
  k.box(x, (top - footing) / 2, z, w, top + footing, d, tint)
}

function quad(k: Kit, a: V, b: V, c: V, d: V, color: string) {
  k.tri(a, b, c, color)
  k.tri(a, c, d, color)
}

// A four-centred arch has a flatter crown than the tall two-centred lancets.
export function crown(u: number) {
  const f = Math.min(1, Math.abs(u))
  return Math.sqrt((1 - f) * (1 + 0.51 * f))
}

function arc(
  k: Kit,
  x: number,
  y: number,
  z: number,
  r: number,
  h: number,
  w: number,
  color: string,
  steps = 8
) {
  for (let side of [-1, 1]) {
    const point = (i: number, t: number): V => {
      const f = Math.sin((i * half) / steps)
      return [x + side * (r + t) * f, y + (h + t) * crown(f), z]
    }
    for (let i = 0; i < steps; i++) {
      quad(k, point(i, 0), point(i + 1, 0), point(i + 1, w), point(i, w), color)
    }
  }
}

// A stone reveal, its raised moulding, and a punched opening with real depth.
function arcade(
  k: Kit,
  r: number,
  spring: number,
  rise: number,
  depth: number,
  top: number,
  width: number,
  steps: number
) {
  // The outermost photographic face is 49–62 mm clear of the shell.
  // Carry three folds of the moulding forward of it, down both jambs.
  const w = Math.min(width, 0.232)
  const profile = [
    [0, 0, groove],
    [w * 0.22, 0.096, '#897865'],
    [w * 0.48, 0.129, '#c3b299'],
    [w * 0.65, 0.097, '#887764'],
    [w * 0.88, 0.142, '#cfbea4'],
    [w, 0.022, '#8e7d66'],
  ] as const
  for (const s of [-1, 1]) {
    const edge = (i: number, z: number, t = 0): V => {
      const f = Math.sin((i * half) / steps)
      return [s * (r + t) * f, spring + (rise + t) * crown(f), z]
    }
    for (let i = 0; i < steps; i++) {
      const a = edge(i, 0),
        b = edge(i + 1, 0),
        c = edge(i + 1, -depth),
        d = edge(i, -depth)
      quad(k, a, b, c, d, i % 2 ? '#9c886e' : '#a59074')
      quad(k, a, b, [b[0], top, 0], [a[0], top, 0], ashlar)
      quad(k, d, c, [c[0], top, -depth], [d[0], top, -depth], ashlar)
    }
    for (let j = 1; j < profile.length; j++) {
      const [a, z] = profile[j - 1],
        [b, Z, col] = profile[j]
      for (let i = 0; i < steps; i++)
        quad(k, edge(i, z, a), edge(i + 1, z, a), edge(i + 1, Z, b), edge(i, Z, b), col)
      quad(k, [s * (r + a), 0, z], edge(steps, z, a), edge(steps, Z, b), [s * (r + b), 0, Z], col)
    }
  }
  for (const [z, widthScale, col] of [
    [0.008, 1, groove],
    [0.021, 0.83, cut],
    [0.03, 0.45, pale],
  ] as const) {
    const rim = -depth - z,
      w = width * widthScale
    arc(k, 0, spring, rim, r, rise, w, col, steps)
    for (const s of [-1, 1]) k.box(s * (r + w / 2), spring / 2, rim, w, spring, z * 1.5, col)
  }
}

function foil(k: Kit, x: number, y: number, z: number, r: number, color: string) {
  // A quatrefoil punched out of a small stone medallion.
  const point = (i: number, t: number): V => {
    const a = (i * pi) / 8,
      f = r * t * (0.84 + 0.16 * Math.cos(a * 4))
    return [x + Math.cos(a) * f, y + Math.sin(a) * f, z]
  }
  for (let i = 0; i < 16; i++) quad(k, point(i, 1), point(i + 1, 1), point(i + 1, 0.71), point(i, 0.71), color)
}

function tracery(k: Kit, w: number, h: number, n: number, open = false) {
  const big = h > 10,
    great = n === 9,
    unit = w / n,
    r = w * 0.5
  const rise = big ? (great ? 4.35 : 3.91) : Math.min(w * 0.32, h * 0.32)
  const spring = h - rise,
    bar = big ? 0.152 : 0.078
  const edge = (x: number) => spring + rise * crown(x / r)
  if (!open) {
    const pane = big ? 'leaded:#506274' : 'leaded:#555d67'
    k.box(0, spring / 2, 0.021, w, spring, 0.041, pane)
    // Dark, leaded panels, interrupted by muted, irregular flecks of stained glass.
    const layers = big ? 14 : 6
    for (let i = 0; i < n; i++) {
      const x = -r + unit * (i + 0.5)
      for (let j = 0; j < layers; j++) {
        const y = (j * spring) / layers,
          ink = (j * 3 + i * 7 + i * j) % 13
        const tint = ['#575160', '#645052', '#506575', '#485969', '#536369', '#314753', '#465259'][ink]
        if (tint)
          quad(
            k,
            [x - unit * 0.5, y, 0.049],
            [x + unit * 0.5, y, 0.049],
            [x + unit * 0.5, y + spring / layers, 0.049],
            [x - unit * 0.5, y + spring / layers, 0.049],
            'leaded:' + tint
          )
      }
      if (big) k.box(x, spring * 0.5, 0.056, 0.019, spring, 0.014, '#2a353e')
    }
    for (let j = 1; j <= layers; j++) k.box(0, (j * spring) / layers, 0.062, w, 0.029, 0.021, '#283239')
    for (let i = 0; i < 24; i++) {
      const a = r * Math.sin((i * pi) / 24 - half),
        b = r * Math.sin(((i + 1) * pi) / 24 - half)
      quad(k, [a, spring, 0.038], [b, spring, 0.038], [b, edge(b), 0.038], [a, edge(a), 0.038], pane)
    }
    for (const side of [-1, 1]) {
      k.box(side * (r + 0.055), spring / 2, 0.083, bar * 1.9, spring, 0.153, groove)
      k.box(side * (r + 0.11), spring / 2, 0.139, bar * 1.35, spring, 0.166, pale)
    }
    arc(k, 0, spring, 0.075, r - 0.054, rise - 0.054, bar * 2.45, groove, 12)
    arc(k, 0, spring, 0.147, r + 0.016, rise + 0.016, bar * 1.71, pale, 12)
    arc(k, 0, spring, 0.164, r + 0.034, rise + 0.034, bar * 0.3, cut, 12)
    k.box(0, -0.045, 0.104, w + 0.42, 0.166, 0.34, ashlar)
    k.box(0, -0.141, 0.064, w + 0.31, 0.055, 0.19, groove)
  }
  // The vertical mullions continue through the tracery. The great east and
  // west windows have nine lights gathered in three groups of three.
  for (let i = 1; i < n; i++) {
    const x = -r + unit * i,
      H = edge(x) - 0.018
    const b = great && i % 3 === 0 ? bar * 1.65 : bar
    k.box(x, H * 0.5, open ? -0.202 : 0.096, b, H, open ? 0.406 : bar * 0.86, cut)
    k.box(x, H * 0.5, open ? 0.013 : 0.147, b * 0.62, H, bar * 0.64, pale)
  }
  for (let i = 0; i < n; i++) {
    const x = -r + (i + 0.5) * unit
    const roof = Math.min(edge(x - unit * 0.5), edge(x + unit * 0.5))
    const z = open ? 0.044 : 0.175
    const y = spring - unit * 0.56
    arc(k, x, y, z, unit * 0.45, unit * 0.56, bar * 0.57, pale, 4)
    // Cusped heads of the individual lights.
    for (const s of [-1, 1]) {
      k.tri(
        [x + s * unit * 0.47, y - 0.012, z],
        [x + s * unit * 0.24, y + 0.089 * unit, z],
        [x + s * unit * 0.39, y + 0.264 * unit, z],
        pale
      )
    }
    const top = roof - unit * 0.39
    if (top > spring + 0.13) {
      arc(k, x, top, z, unit * 0.44, unit * 0.37, bar * 0.55, pale, 4)
      if (big) {
        k.box(x, (top + spring) * 0.5, 0.135, bar * 0.49, top - spring, 0.035, cut)
        foil(k, x, (top + spring) * 0.5, 0.165, unit * 0.32, pale)
      }
    }
  }
  if (big) {
    k.box(0, spring * 0.508, 0.146, w, 0.25, 0.151, pale)
    k.box(0, spring * 0.508 - 0.143, 0.136, w, 0.065, 0.174, groove)
    for (let i = 0; i < n; i++) {
      const x = -r + (i + 0.5) * unit
      arc(k, x, spring * 0.508 - unit * 0.69, 0.185, unit * 0.451, unit * 0.56, bar * 0.45, pale, 4)
    }
    foil(k, 0, h - 1.014, 0.21, 0.512, pale)
  }
}

function pinnacle(k: Kit, x: number, y: number, z: number, r: number, h: number, rich = false) {
  k.cyl(x, y + h * 0.201, z, r * 0.73, r * 0.73, h * 0.402, ashlar, 8)
  k.cyl(x, y + h * 0.032, z, r, r, h * 0.063, rain, 8)
  k.cyl(x, y + h * 0.426, z, r, r, h * 0.064, pale, 8)
  k.cyl(x, y + h * 0.69, z, 0, r * 0.91, h * 0.516, ashlar, 8)
  k.cyl(x, y + h * 0.946, z, r * 0.152, r * 0.152, h * 0.092, cut, 6)
  k.cyl(x, y + h * 0.985, z, 0, r * 0.314, h * 0.076, pale, 6)
  if (rich) {
    for (let i = 0; i < 4; i++)
      k.at(x, y, z, i * half, () => {
        k.box(0, h * 0.225, r * 0.684, r * 0.542, h * 0.26, 0.055, groove)
        k.cyl(0, h * 0.258, r * 0.718, r * 0.118, r * 0.118, h * 0.352, pale, 6)
        for (let j = 0; j < 3; j++) {
          k.cyl(0, h * (0.521 + 0.124 * j), r * (0.741 - 0.207 * j), 0, r * 0.261, h * 0.067, pale, 6)
        }
      })
  }
}

function battlements(k: Kit, w: number, y: number, n: number, h = 0.89) {
  k.box(0, y, 0, w, h * 0.291, 0.623, rain)
  k.box(0, y + h * 0.182, 0, w, h * 0.116, 0.738, pale)
  for (let j = 0; j < n; j++) {
    const x = w * ((j + 0.5) / n - 0.5)
    k.box(x, y + h * 0.518, 0, (w / n) * 0.63, h * 0.597, 0.442, ashlar)
    k.box(x, y + h * 0.833, 0, (w / n) * 0.708, h * 0.121, 0.548, pale)
    k.box(x, y + h * 0.511, 0.231, (w / n) * 0.421, h * 0.311, 0.027, cut)
    k.box(x, y + h * 0.523, 0.25, (w / n) * 0.354, h * 0.217, 0.035, pale)
  }
}

// Four octagonal stair towers with lanterns, crocketed crowns and small pinnacles.
function turret(k: Kit) {
  const courses = [
    [-footing, 1.18, 2.34],
    [1.18, 9.53, 2.07],
    [9.53, 26.12, 2],
    [26.12, 29.34, 1.948],
    [29.34, 35.22, 1.825],
  ]
  for (const [lo, hi, r] of courses) {
    k.cyl(0, (lo + hi) / 2, 0, r, r, hi - lo, lo < 0 ? base : ashlar, 8, 0, pi / 8)
    k.cyl(0, hi - 0.182, 0, r + 0.103, r + 0.103, 0.166, groove, 8, 0, pi / 8)
    k.cyl(0, hi - 0.083, 0, r + 0.171, r + 0.171, 0.154, pale, 8, 0, pi / 8)
  }
  for (let i = 0; i < 8; i++) {
    k.at(0, 0, 0, (i * pi) / 4, () => {
      for (const [lo, hi, r] of courses.slice(1)) {
        const z = r * Math.cos(pi / 8)
        k.cyl(r * Math.sin(pi / 8), 0.5 * (lo + hi), z, 0.113, 0.113, hi - lo, pale, 6)
        if (lo < 10) {
          const h = 1.45,
            y = hi - 3
          k.box(0, y, z + 0.061, 0.161, h, 0.04, shadow)
          k.box(0, y - 0.781, z + 0.09, 0.431, 0.125, 0.204, pale)
        } else {
          const y = lo + 0.38,
            h = hi - lo - 1.15
          k.box(0, y + 0.44 * h, z + 0.03, 0.78, h * 0.88, 0.067, groove)
          k.box(0, y + 0.44 * h, z + 0.064, 0.641, h * 0.842, 0.063, lo > 29 ? 'glass:#414449' : rain)
          k.box(0, y + 0.417 * h, z + 0.124, 0.068, h * 0.812, 0.099, pale)
          arc(k, 0, y + h * 0.88, z + 0.1, 0.39, 0.38, 0.121, pale, 6)
        }
      }
      k.cyl(0.652, 36.374, 1.511, 0.101, 0.101, 2.462, pale, 6)
      pinnacle(k, 0.652, 35.075, 1.511, 0.353, 4.516)
      k.rod(0.04, 36.12, 1.52, 0.021, 39.71, 0.88, 0.111, pale, 6)
      k.rod(0.021, 39.71, 0.88, 0, 43.82, 0.43, 0.084, pale, 6)
    })
  }
  k.cyl(0, 36.42, 0, 1.436, 1.436, 2.45, rain, 8)
  k.cyl(0, 37.85, 0, 1.075, 1.594, 0.973, pale, 8)
  k.cyl(0, 39.62, 0, 0.975, 0.975, 3.19, ashlar, 8)
  k.cyl(0, 41.18, 0, 1.134, 1.134, 0.289, pale, 8)
  k.cyl(0, 42.09, 0, 0.414, 1.1, 1.63, ashlar, 8)
  k.cyl(0, 43.43, 0, 0.479, 0.479, 1.2, pale, 8)
  k.ball(0, 44.14, 0, 0.551, 0.711, 0.551, cut)
  k.cyl(0, 45.06, 0, 0.133, 0.257, 1.167, pale, 8)
  k.cyl(0, 45.77, 0, 0, 0.246, 0.504, pale, 8)
}

function buttress(k: Kit) {
  for (const [y, h, w, d] of [
    [-footing, 1.286 + footing, 2.38, 4.926],
    [1.286, 7.435, 1.934, 4.665],
    [8.721, 5.71, 1.683, 4.411],
    [14.431, 6.09, 1.531, 3.595],
    [20.521, 5.701, 1.298, 2.63],
  ]) {
    k.box(0, y + h / 2, d / 2, w, h, d, y < 1 ? base : ashlar)
    k.box(0, y + h - 0.355, d / 2, w + 0.174, 0.158, d + 0.255, cut)
    k.box(0, y + h - 0.21, d / 2, w + 0.245, 0.143, d + 0.401, pale)
    k.box(0, y + h - 0.084, d - 0.493, w + 0.13, 0.194, 1.46, rain, 0.276)
    if (y > 1) {
      for (const s of [-1, 1]) k.cyl(s * w * 0.391, y + h * 0.468, d, 0.116, 0.116, h - 0.522, pale, 6)
      k.box(0, y + h * 0.438, d + 0.013, w * 0.391, h * 0.616, 0.068, cut)
      k.box(0, y + h * 0.438, d + 0.065, w * 0.271, h * 0.54, 0.06, pale)
      arc(k, 0, y + h * 0.747, d + 0.085, w * 0.21, w * 0.285, 0.104, pale)
    }
  }
  k.box(0, 27.043, 0.975, 1.178, 1.972, 1.962, ashlar)
  pinnacle(k, 0, 27.54, 1.266, 0.883, 6.738, true)
  pinnacle(k, 0, 20.299, 3.146, 0.526, 4.448)
  for (const side of [-1, 1]) pinnacle(k, side * 0.471, 26.153, 2.237, 0.234, 2.91)
}

function portal(k: Kit, w: number, h: number) {
  k.box(0, h * 0.371, 0.035, w, h * 0.742, 0.075, oak)
  const r = w / 2
  for (let i = 0; i < 18; i++) {
    const l = i / 9 - 1,
      b = (i + 1) / 9 - 1,
      y = h * 0.742
    quad(
      k,
      [l * r, y, 0.067],
      [b * r, y, 0.067],
      [b * r, y + h * 0.258 * crown(b), 0.067],
      [l * r, y + h * 0.258 * crown(l), 0.067],
      oak
    )
    k.box(l * r, y / 2, 0.091, 0.018, y, 0.031, '#2d2820')
  }
  k.box(0, h * 0.457, 0.104, 0.07, h * 0.91, 0.09, steel)
  for (const s of [-1, 1]) {
    k.box(s * (r + 0.14), h * 0.372, 0.145, 0.287, h * 0.744, 0.291, pale)
    for (const t of [0.154, 0.617]) k.box(s * 0.305 * w, h * t, 0.099, 0.372 * w, 0.122, 0.061, steel)
    k.ball(s * 0.245, h * 0.329, 0.132, 0.061, 0.061, 0.051, '#b7904f')
  }
  arc(k, 0, h * 0.742, 0.136, r, h * 0.258, 0.414, groove, 12)
  arc(k, 0, h * 0.742, 0.26, r + 0.046, h * 0.258 + 0.046, 0.241, pale, 12)
}

function chapel(k: Kit) {
  const { span, halfWidth } = chapelPlan
  const bay = span / 12
  k.box(0, 13.418, 0, span, 26.836, halfWidth * 2, ashlar)
  // Return the plinth either side of the west doorway instead of across it.
  plinth(k, 0.223, 1.086, 0, span + 0.145, halfWidth * 2 + 0.546)
  k.box(0.27, 1.17, 0, span + 0.293, 0.167, halfWidth * 2 + 0.728, pale)
  for (const side of [-1, 1]) {
    plinth(k, -span / 2, 1.086, side * 5.889, 0.59, 4.87)
    k.box(-span / 2, 1.17, side * 5.937, 0.833, 0.167, 4.971, pale)
  }
  k.box(0, 26.842, 0, span + 0.31, 0.366, halfWidth * 2 + 0.451, rain)
  for (const s of [-1, 1]) {
    k.box(0, 27.814, s * 4.044, span, 0.251, 8.362, lead, s * 0.235)
    k.at(0, 0, s * halfWidth, s < 0 ? pi : 0, () => {
      battlements(k, span, 27.174, 52, 1.162)
      for (const y of [8.706, 25.343, 26.541]) {
        k.box(0, y, 0.103, span, 0.194, 0.531, cut)
        k.box(0, y + 0.132, 0.167, span, 0.101, 0.588, pale)
      }
      for (let i = 0; i < 12; i++) {
        const x = (i - 5.5) * bay
        k.at(x, 9.237, 0.027, 0, () => tracery(k, 5.666, 15.911, 5))
        if (i > 0) k.at(x - bay / 2, 0, -0.08, 0, () => buttress(k))
        if (i === 0 || i === 11) continue
        // The side chapels stop one bay short of the two great end windows.
        k.at(x, 0, 0, 0, () => {
          k.box(0, 3.817, 1.801, bay, 7.634, 3.699, rain)
          plinth(k, 0, 1.122, 2.015, bay, 3.885)
          k.box(0, 1.126, 3.846, bay, 0.152, 0.363, pale)
          k.box(0, 7.59, 1.87, bay, 0.237, 3.981, lead)
          k.at(0, 0, 3.697, 0, () => battlements(k, bay, 7.741, 7, 0.749))
          const doorway = s === 1 ? i === 1 : i === 10
          if (doorway) k.at(0, 0, 3.66, 0, () => portal(k, 3.1, 5.413))
          else for (const d of [-1, 1]) k.at(d * 1.498, 1.899, 3.66, 0, () => tracery(k, 2.318, 4.788, 4))
        })
      }
    })
    // Nine-light west and east fronts, enclosed by the four corner towers.
    k.at((s * span) / 2, 0, 0, s * half, () => {
      k.at(0, 7.391, 0.024, 0, () => tracery(k, 11.851, 18.168, 9))
      for (const y of s < 0 ? [6.933, 26.007, 26.667] : [6.933])
        k.box(0, y, 0.175, 16.078, 0.228, 0.432, ashlar)
      if (s < 0) battlements(k, 16.09, 27.127, 13, 1.198)
      else {
        // The eastern openwork parapet follows the rake of the roof.
        // The five raised arches and cross are visible from the Parade.
        for (const side of [-1, 1]) {
          for (const dy of [0, 0.86])
            k.box(3.389 * side, 28.464 + dy - 0.792, 0.061, 7.01, 0.169, 0.523, rain, 0, 0, -side * 0.23)
          for (let i = 0; i < 7; i++) {
            const x = side * (i + 0.5) * 0.926
            k.box(x - side * 0.478, 28.907 - 0.233 * Math.abs(x), 0.124, 0.142, 0.838, 0.261, ashlar)
            foil(k, x, 28.82 - 0.233 * Math.abs(x), 0.119, 0.464, cut)
          }
        }
        for (let i = -2; i <= 2; i++) {
          const x = i * 2.304,
            y = 29.304 - 0.233 * Math.abs(x)
          for (const side of [-1, 1]) {
            k.box(x + side * 0.408, y + 0.337, 0.115, 0.174, 0.916, 0.328, rain)
            k.box(x + side * 0.241, y + 0.891, 0.115, 0.65, 0.162, 0.328, ashlar, 0, 0, -side * 0.543)
          }
        }
        k.box(0, 30.673, 0.028, 0.152, 0.998, 0.235, rain)
        k.box(0, 30.859, 0.028, 0.675, 0.159, 0.205, rain)
      }
      // The east end has a blind lower wall. The western door sits under
      // carved arms, with engaged shafts framing the pointed opening.
      if (s < 0) {
        for (const d of [-1, 1]) {
          k.box(d * 3.33, 3.437, 0.087, 0.393, 6.874, 0.326, ashlar)
          for (const o of [-0.112, 0.112]) k.cyl(d * 3.33 + o, 1.849, 0.265, 0.094, 0.094, 3.698, cut, 8)
          k.box(d * 3.33, 1.627, 0.229, 0.562, 0.113, 0.472, pale)
          k.box(d * 3.33, 3.678, 0.235, 0.548, 0.121, 0.427, pale)
        }
        plinth(k, 0, 0.142, 0.148, 6.764, 0.584)
        arc(k, 0, 2.711, 0.183, 2.12, 2.284, 0.153, cut, 12)
        arc(k, 0, 2.711, 0.201, 2.236, 2.403, 0.126, pale, 12)
      }
      k.box(0, 27.491, 0.106, 0.37, 1.316, 0.085, groove)
      k.tri([-8, 27, 0], [8, 27, 0], [0, 28.893, 0], ashlar)
    })
    for (const d of [-1, 1]) k.at((s * span) / 2, 0, d * halfWidth, 0, () => turret(k))
  }
}

// The two screen walls turn slightly to meet the lodge and the chapel.
// Shared surveyed offsets keep the cutouts and photographic bands aligned.
export const screenPlan = [
  [-43.054, -12.339, 2.553, 1.735],
  [12.59, 45.19, 1.862, 1.551],
].map(([start, end, z0, z1]) => ({
  origin: [start, 0, z0, -Math.atan2(z1 - z0, end - start)] as const,
  bay: Math.hypot(end - start, z1 - z0) / 5,
}))
export const screenSpring = 3.98
export const screenRise = 1.04

// A single solid box would bridge the slope over the long runs of the path
// and planting beds. Terrain clips these top faces to the survey triangles.
function strip(k: Kit, x: number, end: number, y: number, z: number, width: number, tint: string) {
  const a = z - width / 2,
    b = z + width / 2
  terrain(k, () => quad(k, [x, y, a], [x, y, b], [end, y, b], [end, y, a], tint))
}

// Narrow footpath and sagging white cords visible to the right of the
// lodge, following the gap between the gable and the low lawn wall.
function lawn(k: Kit) {
  const path = [
    [9.4, 4.18],
    [13.6, 4.18],
    [35.7, 5.56],
    [39.5, 6.02],
    [42.9, 7.82],
    [46.55, 8.63],
    [61.15, 8.63],
  ]
  for (let j = 1; j < path.length; j++) {
    const [x, z] = path[j - 1],
      [X, Z] = path[j]
    const d = Math.hypot(X - x, Z - z)
    k.at(x, 0, z, -Math.atan2(Z - z, X - x), () => {
      strip(k, -0.2, d + 0.2, -0.0245, 0, 1.364, 'pavement:#c89679')
      if (j === 1) return
      const n = Math.ceil(d / 3.54)
      for (const side of [-1, 1]) {
        strip(k, -0.115, d + 0.115, -0.016, side * 0.681, 0.044, base)
        for (let i = 0; i < n; i++) {
          const u = (i * d) / n
          const v = side * 0.822
          const start = k.ground(u, v),
            end = k.ground(u + d / n, v)
          k.cyl(u, start + 0.177, v, 0.012, 0.018, 0.439, steel, 6)
          k.cyl(u, start + 0.412, v, 0.018, 0.027, 0.048, steel, 6)
          // A cord hangs between its posts, even over a change of slope.
          const h = (a: number) => start + (end - start) * a + 0.388 - 0.412 * a * (1 - a)
          // Thin white cords more than ten metres back from the street.
          // A pair of crossed ribbons keeps the sag visible from above.
          for (let l = 0; l < 5; l++) {
            const x = u + (l * d) / (5 * n),
              X = u + ((l + 1) * d) / (5 * n),
              y = h(l / 5),
              Y = h((l + 1) / 5)
            for (const dz of [-0.006, 0.006])
              quad(
                k,
                [x, y - 0.006, v - dz],
                [x, y + 0.006, v + dz],
                [X, Y + 0.006, v + dz],
                [X, Y - 0.006, v - dz],
                '#eceae1'
              )
          }
        }
      }
    })
  }
}

// The 2010 view in /chapel/screen.jpg shows a low grey-green border
// along the whole plinth, with pink and white roses at uneven intervals.
function roseBed(k: Kit, bay: number) {
  const green = ['#4e6231', '#788449', '#334827', '#68733c', '#556737']
  const petals = ['#ba5166', '#e78295', '#ffe7ca', '#f0a9b6']
  const length = 5 * bay,
    n = Math.ceil(length / 0.16)
  strip(k, 0, length, -0.008, 1.012, 0.795, 'stone:#4c3622')
  // A folded strip under the taller shoots keeps the planting grounded.
  // The strip already samples the ground every 16 cm. Share each vertex
  // with the next section instead of subdividing this foliage again.
  const fold = (i: number): [V, V, V] => {
    const x = (length * i) / n,
      z = 1.243 + 0.061 * Math.sin(i * 3.32)
    return [
      [x, k.ground(x, z) + 0.18 + 0.052 * Math.cos(i * 0.56) + 0.046 * Math.sin(2.1 * i), z],
      [x, k.ground(x, 1.4) - 0.021, 1.4],
      [x, k.ground(x, 0.77) - 0.021, 0.77],
    ]
  }
  let [a, outer, inner] = fold(0)
  for (let i = 0; i < n; i++) {
    const [b, nextOuter, nextInner] = fold(i + 1)
    quad(k, a, b, nextOuter, outer, i % 2 ? '#485537' : '#535e42')
    quad(k, a, b, nextInner, inner, i % 3 ? '#747d5a' : '#828260')
    if (i % 3 === 1) k.tri(a, b, [a[0] + 0.073, a[1] + 0.083, a[2] + 0.073], '#7e805f')
    a = b
    outer = nextOuter
    inner = nextInner
  }
  for (let i = 0; i < 5; i++) {
    for (let g = 0; g < 4; g++) {
      const index = i * 4 + g
      const x = bay * (i + 0.14 + g * 0.227) + 0.213 * Math.sin(4.3 * index)
      // The plant follows the slope at its root. Its leaves and petals
      // stay together even when a stem crosses a survey cell boundary.
      rigid(k, k.ground(x, 0.891), () => {
        const y = 1.187 + 0.517 * Math.sin(bay + 27.62 * index)
        const len = g % 2 === 0 ? 4 : 6
        for (let v = 0; v < len; v++) {
          const a = v * 11.6 + index
          const h = y * (0.68 + 0.284 * Math.cos(a))
          const u = x + 0.612 * Math.sin(a),
            z = 1.038 + 0.192 * Math.cos(a)
          // A stem seen through foliage needs only a thin face in this batch.
          quad(k, [x - 0.014, 0, 0.891], [x + 0.014, 0, 0.891], [u + 0.008, h, z], [u - 0.008, h, z], oak)
          for (let j = 0; j < 14; j++) {
            const t = (j + 1) / 14,
              b = j * 2.4 + a
            const p = x + (u - x) * t,
              r = 0.891 + (z - 0.891) * t
            const spread = 0.21 + 0.062 * Math.sin(j * 1.26 + x)
            const c = spread * Math.cos(b),
              s = spread * Math.sin(b),
              height = t * h
            const hue = green[(j + v + g) % 5]
            k.tri(
              [p, height, r],
              [p + 0.58 * c - 0.3 * s, height + 0.017, r + 0.51 * s + 0.29 * c],
              [p + c, height + 0.097, r + s],
              hue
            )
            k.tri(
              [p, height, r],
              [p + 0.54 * c + 0.27 * s, height - 0.027, r + 0.57 * s - 0.19 * c],
              [p + c, height + 0.097, r + s],
              hue
            )
          }
          if ((index + v) % 3 === 0 || h < 0.54) continue
          // Face the flowers both up and out, so they read from the Parade.
          for (let j = 0; j < 5; j++) {
            const dx = 0.063 * Math.sin(a + (j * 2 * pi) / 5),
              dy = 0.059 * Math.cos(a + (j * 2 * pi) / 5)
            k.tri(
              [u, h, z],
              [u + dx - dy * 0.71, h + 0.031 + dy + dx * 0.71, z + 0.033 - dy * 0.63],
              [u + dx + dy * 0.71, h + 0.031 + dy - dx * 0.71, z + 0.051 - dy * 0.63],
              petals[(index + (j % 2)) % 4]
            )
          }
        }
      })
    }
  }
}

function screen(k: Kit, section: number) {
  const length = section * 5,
    opening = section * 0.445
  k.box(length / 2, 0.655, 0, length, 1.31, 0.917, rain)
  plinth(k, length / 2, 0.304, 0, length, 1.13)
  k.box(length / 2, 1.292, 0, length, 0.109, 1.018, cut)
  k.box(length / 2, 5.684, 0, length, 0.154, 1.053, rain)
  k.box(length / 2, 6.312, 0, length, 0.062, 0.394, cut)
  for (let i = 0; i <= 5; i++) {
    const x = i * section
    k.box(x, 2.983, 0, 1.13, 5.966, 1.307, ashlar)
    plinth(k, x, 1.318, 0, 1.242, 1.417, rain)
    k.box(x, 1.311, 0, 1.368, 0.101, 1.461, cut)
    k.box(x, 6.02, 0, 1.22, 0.146, 1.383, cut)
    k.cyl(x, 6.483, 0, 0.451, 0.464, 0.844, ashlar, 8)
    pinnacle(k, x, 6.792, 0, 0.449, 3.398, true)
    if (i === 5) continue
    k.at(x + section / 2, 0, 0, 0, () => {
      const apron = (section - opening) / 2
      for (const s of [-1, 1]) k.box((s * (opening + apron)) / 2, 3.462, 0, apron, 4.338, 0.808, ashlar)
      k.at(0, 1.303, 0.404, 0, () => {
        // Every third node of the projected arch keeps the maximum
        // deviation from the stone profile below 8 mm in both wings.
        arcade(k, opening / 2, screenSpring - 1.303, screenRise, 0.808, 5.63 - 1.303, 0.163, 8)
      })
      // The ornate horizontal row at the sill, the transom and both
      // seven-light tiers stand clear of the open court behind them.
      k.box(0, 1.502, 0, opening, 0.39, 0.275, rain)
      k.box(0, 2.944, 0, opening, 0.107, 0.333, cut)
      // Slender ironwork behind the tracery, visible against Front Court.
      for (const y of [2.082, 2.499, 3.306, 3.609]) k.box(0, y, -0.058, opening, 0.024, 0.022, steel)
      k.box(0, 1.69, 0, opening, 0.063, 0.393, cut)
      k.box(0, 3.005, 0, opening, 0.052, 0.391, rain)
      for (let j = 0; j < 7; j++) {
        const a = opening / 7,
          u = (j - 3) * a
        const h = screenSpring - 0.16 + screenRise * crown(((Math.abs(u) + a / 2) * 2) / opening)
        if (j < 6) k.box(u + a / 2, (1.67 + h) / 2, 0, 0.057, h - 1.56, 0.21, rain)
        k.box(u, 2.752, -0.056, 0.021, 2.166, 0.024, steel)
        if (j > 0 && j < 6) {
          // Small divided heads above the central lights.
          arc(k, u, 3.811, 0.113, a * 0.437, 0.13, 0.045, cut, 3)
          k.box(u, (h + 3.921) / 2, 0, 0.039, h - 3.874, 0.155, rain)
        }
        for (const d of [-1, 1]) {
          arc(k, u, 2.717, d * 0.125, a * 0.44, 0.147, 0.041, cut, 3)
          arc(k, u, h, d * 0.125, a * 0.44, 0.167, 0.041, cut, 3)
        }
      }
      // Thin open diamonds along the coping cast broken shadows on the lawn.
      const pitch = (section - 1.11) / 11
      for (let j = -5; j <= 5; j++) {
        for (const s of [-1, 1]) k.box(j * pitch, 6.015, 0, 0.067, 0.726, 0.192, rain, 0, 0, s * 0.75)
        if (j === 0 || Math.abs(j) === 3)
          for (const d of [-1, 1])
            k.box((j + d * 0.221) * pitch, 6.428, 0, 0.079, 0.371, 0.211, ashlar, 0, 0, d * 0.78)
      }
    })
  }
}

// Height and corner radius of each of the cap's octagonal rings.
export const cupolaProfile = [
  [15.23, 1.713],
  [15.62, 1.958],
  [16.31, 1.901],
  [16.91, 1.603],
  [17.53, 0.751],
  [18.11, 0.31],
] as const

function cupola(k: Kit) {
  k.cyl(0, 11.771, 0, 2.094, 2.094, 0.714, ashlar, 8, 0, pi / 8)
  k.cyl(0, 13.533, 0, 1.678, 1.678, 3.37, rain, 8, 0, pi / 8)
  for (let i = 0; i < 8; i++)
    k.at(0, 0, 0, (pi * i) / 4, () => {
      k.cyl(0.637, 13.638, 1.547, 0.124, 0.124, 3.021, pale, 8)
      k.at(0, 12.454, 1.577, 0, () => tracery(k, 0.716, 2.155, 2))
    })
  for (const [y, r] of [
    [12.093, 1.937],
    [15.13, 1.986],
  ])
    k.cyl(0, y, 0, r, r, 0.226, pale, 8, 0, pi / 8)
  // Bulbous cap with a rib down each arris.
  for (let j = 1; j < cupolaProfile.length; j++) {
    const [y, r] = cupolaProfile[j - 1],
      [Y, R] = cupolaProfile[j]
    for (let i = 0; i < 8; i++) {
      const a = (i * pi) / 4 + pi / 8,
        b = a + pi / 4
      const p: V = [r * Math.sin(a), y, r * Math.cos(a)],
        q: V = [R * Math.sin(a), Y, R * Math.cos(a)]
      quad(k, p, [r * Math.sin(b), y, r * Math.cos(b)], [R * Math.sin(b), Y, R * Math.cos(b)], q, rain)
      k.rod(...p, ...q, 0.061, pale, 6)
    }
  }
  k.cyl(0, 18.339, 0, 0.221, 0.35, 0.54, pale, 8)
  k.ball(0, 18.721, 0, 0.285, 0.341, 0.285, cut)
  k.cyl(0, 19.271, 0, 0.472, 0.48, 2.12, rain, 8, 0, pi / 8)
  pinnacle(k, 0, 20.138, 0, 0.53, 1.78, true)
}

function lodgeFront(k: Kit) {
  // The central passage is clear at ground level through the entire depth.
  for (const s of [-1, 1]) {
    const x = s * 4.603
    k.at(x, 4.084, 0.021, 0, () => tracery(k, 1.439, 5.99, 2))
    k.box(x, 7.056, 0.189, 1.497, 0.095, 0.139, pale)
    k.box(x, 10.169, 0.102, 1.917, 0.169, 0.264, rain)
    k.at(s * 9.757, 0, 0, 0, () => {
      for (const y of [1.171, 5.478]) k.at(0, y, 0.038, 0, () => tracery(k, 3.437, 2.893, 4))
      k.box(0, 4.632, 0.129, 5.511, 0.213, 0.424, cut)
      k.box(0, 4.811, 0.153, 5.511, 0.132, 0.517, pale)
      k.box(0, 9.056, 0.238, 5.849, 0.318, 0.691, rain)
      battlements(k, 5.51, 9.396, 6, 0.751)
      for (const u of [-2.523, 2.523]) {
        plinth(k, u, 9.25, 0.166, 0.434, 0.441, ashlar)
        pinnacle(k, u, 9.201, 0.116, 0.352, 2.439)
      }
    })
    plinth(k, s * 4.436, 0.898, 0.115, 4.985, 0.308)
    k.box(s * 4.436, 0.923, 0.172, 4.985, 0.116, 0.379, pale)
    // Engaged octagonal shafts, moulded string courses and clustered pinnacles.
    for (const [u, h] of [
      [2.535, 16.169],
      [6.548, 14.631],
    ]) {
      k.at(s * u, 0, 0.192, 0, () => {
        k.cyl(0, (1.38 - footing) / 2, 0, 0.613, 0.613, 1.38 + footing, rain, 8, 0, pi / 8)
        k.cyl(0, 6.398, 0, 0.482, 0.482, 10.923, ashlar, 8, 0, pi / 8)
        for (const y of [1.156, 3.323, 5.771, 10.435, 11.513]) {
          k.cyl(0, y, 0, 0.572, 0.572, 0.139, cut, 8, 0, pi / 8)
          k.cyl(0, y + 0.116, 0, 0.617, 0.617, 0.111, pale, 8, 0, pi / 8)
        }
        for (const v of [-1, 1]) k.cyl(v * 0.219, 6.462, 0.438, 0.059, 0.059, 10.301, pale, 6)
        pinnacle(k, 0, 11.578, 0, 0.696, h - 11.578, true)
      })
    }
    pinnacle(k, s * 4.637, 11.414, 0.038, 0.376, 2.571, true)
    for (const y of [3.084, 3.361]) k.box(s * 2.324, y, 0.331, 0.754, 0.16, 0.686, pale)
  }
  for (const y of [10.511, 11.288]) {
    k.box(0, y, 0.094, 13.53, 0.194, 0.418, rain)
    k.box(0, y + 0.154, 0.126, 13.72, 0.103, 0.491, pale)
  }
  for (let i = -5; i <= 5; i++) {
    k.box(i * 1.102, 10.962, 0.101, 0.975, 0.476, 0.168, cut)
    foil(k, i * 1.102, 10.962, 0.213, 0.195, pale)
  }
  battlements(k, 13.479, 11.516, 14, 0.762)
  // Carved heraldic panel in a stone recess above the arch.
  k.box(0, 8.193, 0.079, 4.11, 4.352, 0.178, rain)
  for (const y of [5.942, 6.718, 9.543]) {
    k.box(0, y, 0.143, 4.219, 0.13, 0.326, cut)
    k.box(0, y + 0.094, 0.182, 4.261, 0.083, 0.361, pale)
  }
  for (const d of [-1, 1]) {
    k.cyl(1.978 * d, 8.219, 0.224, 0.108, 0.108, 4.388, pale, 8)
    k.cyl(0.751 * d, 8.219, 0.201, 0.055, 0.055, 4.388, cut, 8)
  }
  for (let s of [-1, 1]) {
    k.at(s * 2.546, 2.758, 0.711, 0, () => {
      k.rod(0, 0, 0, 0, 0.178, 0.481, 0.036, steel)
      k.cyl(0, 0.214, 0.484, 0.214, 0.214, 0.061, steel, 6)
      k.cyl(0, 0.491, 0.484, 0.19, 0.164, 0.527, '!#ffce7a', 6)
      k.cyl(0, 0.858, 0.484, 0.054, 0.286, 0.218, steel, 6)
      k.cyl(0, 1, 0.484, 0.019, 0.093, 0.183, steel, 6)
      for (let i = 0; i < 6; i++)
        k.rod(
          0.169 * Math.sin((i * pi) / 3),
          0.221,
          0.484 + 0.169 * Math.cos((i * pi) / 3),
          0.193 * Math.sin((i * pi) / 3),
          0.769,
          0.484 + 0.193 * Math.cos((i * pi) / 3),
          0.014,
          steel,
          6
        )
    })
  }
}

// Parade elevation. A recessed split sash and a pair of broad piers
// frame each side of the open passage. Its court side is a different design.
function streetLodge(k: Kit) {
  for (const s of [-1, 1]) {
    for (const x of [3.638, 6.174]) {
      k.box(s * x, 5.714, 0.135, 1.57, 11.428, 0.339, rain)
      plinth(k, s * x, 1.372, 0.197, 1.592, 0.461)
      k.cyl(s * x, 12.992, 0, 0.766, 0.766, 3.199, rain, 8, 0, pi / 8)
      k.cyl(s * x, 14.654, 0, 0.847, 0.847, 0.163, cut, 8, 0, pi / 8)
      pinnacle(k, s * x, 14.693, 0, 0.708, 2.988, true)
      for (const d of [-1, 1]) k.cyl(s * x + 0.289 * d, 13.031, 0.706, 0.061, 0.061, 3.088, pale, 6)
    }
    k.box(4.905 * s, 6.417, 0.056, 1.05, 0.108, 0.253, cut)
    k.box(4.905 * s, 1.755, 0.093, 1.013, 0.172, 0.331, rain)
    k.box(4.905 * s, 1.637, 0.069, 0.967, 0.065, 0.218, groove)
    k.box(4.905 * s, 13.571, 0, 1.406, 0.18, 0.37, ashlar)
    arc(k, 4.905 * s, 12.877, 0.11, 0.488, 0.536, 0.119, rain)
    k.at(s * 9.748, 0, -1.641, 0, () => {
      plinth(k, s * 2.378, 9.532, 0.159, 0.803, 0.569, ashlar)
      k.box(0, 1.365, 0.113, 5.586, 0.134, 0.443, rain)
      k.box(0, 8.185, 0.113, 5.586, 0.137, 0.461, rain)
      k.box(0, 9.429, 0.065, 5.586, 0.152, 0.391, ashlar)
      // The stepped stone reveals themselves are in screenPhoto().
      k.box(-s * 0.317, 1.638, 0.108, 2.47, 0.154, 0.28, rain)
      for (const d of [-1, 1]) k.box(d * 1.321, 10.471, 0.042, 3.386, 0.162, 0.361, rain, 0, 0, -d * 0.723)
      k.tri([-2.584, 9.427, 0], [2.584, 9.427, 0], [0, 11.668, 0], rain)
      pinnacle(k, s * 2.411, 9.316, 0, 0.413, 3.396, true)
    })
  }
  for (const y of [1.423, 9.971, 11.401]) {
    if (y > 5) k.box(0, y, 0.141, 5.814, 0.112, 0.462, rain)
    for (const s of [-1, 1]) {
      k.box(s * 4.902, y, 0.143, 4.196, 0.117, 0.62, rain)
      // Continue the projecting course around the exposed return.
      k.box(s * 6.973, y, -0.621, 0.224, 0.117, 2.128, rain)
    }
  }
}

// Freestanding black standards on either side of the gate.
function lamps(k: Kit) {
  const z = lodgePlan.depth / 2 + 1.069
  for (const x of [-7.04, 7.04]) {
    k.at(x, k.ground(x, z), z, 0, () => {
      k.box(0, 2.821, 0, 0.933, 0.028, 0.032, steel)
      k.box(0, 1.379, 0.079, 0.45, 0.549, 0.037, steel)
      k.cyl(0, 0.856, 0, 0.111, 0.207, 0.112, steel, 8)
      k.cyl(0, 0.1055, 0, 0.179, 0.194, 0.29, steel, 8)
      for (const [y, h, r] of [
        [0.42, 0.84, 0.149],
        [1.62, 2.29, 0.064],
        [2.923, 0.387, 0.074],
        [3.631, 0.087, 0.266],
      ])
        k.cyl(0, y, 0, r, r * 1.108, h, steel, 8)
      k.cyl(0, 3.311, 0, 0.231, 0.154, 0.536, '!#ffe0a7', 6)
      k.cyl(0, 3.781, 0, 0.045, 0.304, 0.226, steel, 6)
      k.ball(0, 3.956, 0, 0.057, 0.086, 0.057, steel)
      for (let i = 0; i < 6; i++) {
        const a = (pi * i) / 3
        k.rod(
          0.154 * Math.sin(a),
          3.026,
          0.154 * Math.cos(a),
          0.241 * Math.sin(a),
          3.6,
          0.241 * Math.cos(a),
          0.022,
          steel
        )
      }
    })
  }
}

function lodge(k: Kit) {
  const r = 1.995,
    depth = lodgePlan.depth
  for (const s of [-1, 1]) {
    plinth(k, s * 4.477, 11.386, 0, 4.964, depth, ashlar)
    plinth(k, s * 9.748, 9.422, -0.821, 5.583, depth - 1.642, ashlar)
    k.box(s * 9.748, 9.479, -0.821, 5.581, 0.19, depth - 1.641, lead)
    k.at(s * 12.548, 0, -0.822, s * half, () => {
      for (const v of [-1, 1]) k.at(v * 1.833, 6.051, 0, 0, () => tracery(k, 1.853, 2.467, 2))
    })
  }
  k.box(0, 8.43, 0, 3.99, 5.921, depth, ashlar)
  k.box(0, 11.419, 0, 13.664, 0.164, 9.049, lead)
  k.at(0, 0, depth / 2, 0, () => arcade(k, r, 3.257, 1.89, depth, 5.496, 0.453, 12))
  k.at(0, 0, depth / 2, 0, () => streetLodge(k))
  k.at(0, 0, -depth / 2, pi, () => lodgeFront(k))
  // Lierne vault with transverse ribs, diagonal webs and carved bosses.
  for (let j = 0; j <= 4; j++) {
    const z = (j - 2) * 2.241
    for (let i = 0; i < 16; i++) {
      const x = Math.sin((i * pi) / 16 - half),
        X = Math.sin(((i + 1) * pi) / 16 - half)
      k.rod(x * r, 3.257 + 1.89 * crown(x), z, X * r, 3.257 + 1.89 * crown(X), z, 0.083, pale, 6)
    }
    k.ball(0, 5.034, z, 0.178, 0.136, 0.178, cut)
    for (const side of [-1, 1]) {
      k.cyl(side * 1.969, (3.248 - footing) / 2, z, 0.106, 0.106, 3.248 + footing, rain, 8)
      k.cyl(side * 1.969, 3.236, z, 0.165, 0.165, 0.131, pale, 8)
      if (j === 4) continue
      k.at(side * 1.981, 0, z + 1.12, -side * half, () => {
        // The angled view from King's Parade looks straight at the passage wall.
        // Keep its ashlar, window sills and string courses continuous through the arch.
        k.box(0, 1.59, 0.041, 1.943, 3.18, 0.092, rain)
        plinth(k, 0, 0.488, 0.083, 2.16, 0.119)
        for (const y of [0.515, 0.964, 2.916]) {
          k.box(0, y, 0.105, 2.16, 0.063, 0.123, cut)
          k.box(0, y + 0.055, 0.117, 2.16, 0.056, 0.141, pale)
        }
        k.at(0, 1.081, 0.104, 0, () => tracery(k, 1.285, 1.659, 2))
        for (const p of [-0.611, 0, 0.611]) foil(k, p, 0.765, 0.115, 0.163, pale)
      })
      for (const q of [0, 1])
        for (let i = 0; i < 6; i++) {
          const u = 1 - i / 6,
            v = 1 - (i + 1) / 6
          const at = (t: number): V => [
            side * t * r,
            3.186 + 1.876 * crown(t),
            z + 1.12 + (q ? 1 : -1) * t * 1.12,
          ]
          k.rod(...at(u), ...at(v), 0.042, pale, 6)
        }
    }
    if (j < 4) k.rod(0, 5.097, z, 0, 5.097, z + 2.241, 0.077, pale, 8)
  }
  cupola(k)
}

export function kings(k: Kit): void {
  k.at(...chapelPlan.origin, () => chapel(k))
  // Centre of the mapped passage between the two porter's lodge entrances.
  k.at(...lodgePlan.origin, () => {
    for (const { origin, bay } of screenPlan) k.at(...origin, () => screen(k, bay))
    lodge(k)
  })
  k.at(...lodgePlan.ground, () => {
    lamps(k)
    for (const { origin, bay } of screenPlan) k.at(...origin, () => roseBed(k, bay))
    lawn(k)
  })
}
