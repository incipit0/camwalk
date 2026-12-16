import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// River front, Nevile's Court and close views of the orders and sculpture.
// https://commons.wikimedia.org/wiki/File:Wren_Library,_Trinity_College_(cropped).jpg
// https://www.cambridge2000.com/cambridge2000/html/0006/P6081184.html
// https://homepages.bluffton.edu/~SULLIVANM/england/cambridge/wren/library.html
const ketton = 'portland:#dab989'
const ashlar = 'portland:#e2d0ae'
const cream = '#d8c7a5'
const weathered = '#a18c70'
const lead = 'metal:#656461'
const iron = 'metal:#33312d'
const sides = [-1, 1]
type Point = [number, number, number]

// Recess, sloping reveal and proud outer bead share the same curved edge.
function arch(k: Kit, x: number, spring: number, r: number, z: number, fill: string) {
  const n = 18
  function point(i: number, radius: number, depth: number): Point {
    const a = (Math.PI * i) / n
    return [x + radius * Math.cos(a), spring + radius * Math.sin(a), z + depth]
  }
  for (let i = 0; i < n; i++) {
    const a = point(i, r, 0),
      b = point(i + 1, r, 0)
    k.tri([x, spring, z], a, b, fill)
    const c = point(i, r + 0.12, 0.16),
      d = point(i + 1, r + 0.12, 0.16)
    k.tri(a, c, b, weathered)
    k.tri(b, c, d, weathered)
    const e = point(i, r + 0.21, 0.16),
      f = point(i + 1, r + 0.21, 0.16)
    k.tri(c, e, d, cream)
    k.tri(d, e, f, cream)
    const g = point(i, r + 0.21, -0.045),
      h = point(i + 1, r + 0.21, -0.045)
    k.tri(e, g, f, ashlar)
    k.tri(f, g, h, ashlar)
  }
}

function libraryWindow(k: Kit, x: number, court: boolean, index: number) {
  const sill = 9.66,
    spring = 13.59,
    r = 1.324
  const tint = ['#4b565e', '#596771', '#536167'][Math.abs(index) % 3]
  const pane = 'glass:' + tint
  k.box(x, (sill + spring) / 2, 0.036, r * 2, spring - sill, 0.044, pane)
  arch(k, x, spring, r, 0.058, pane)
  // Small square quarries. Use strips on the glass for the lead cames, and
  // model only the two deep stone mullions and transom in the round.
  const grid = '#373736'
  function strip(left: number, bottom: number, right: number, top: number) {
    const a: Point = [left, bottom, 0.073],
      b: Point = [right, top, 0.073]
    k.tri(a, [right, bottom, 0.073], b, grid)
    k.tri(a, b, [left, top, 0.073], grid)
  }
  const step = r / 6
  for (let i = -5; i < 6; i++) {
    const u = step * i
    const crown = spring + Math.sqrt(r * r - u * u)
    if (Math.abs(i) === 2) k.box(x + u, (sill + crown) / 2, 0.149, 0.137, crown - sill + 0.052, 0.226, cream)
    else strip(x + u - 0.014, sill, x + u + 0.014, crown)
  }
  for (let i = -17; i <= 5; i++) {
    if (!i) continue
    const y = spring + i * step
    const u = i < 0 ? r : Math.sqrt(r * r - (i * step) ** 2)
    strip(x - u, y - 0.014, x + u, y + 0.014)
  }
  k.box(x, spring, 0.152, 2 * r, 0.174, 0.247, cream)
  k.box(x, sill - 0.095, 0.13, 3.22, 0.19, 0.43, ashlar)
  for (const s of sides) {
    const u = x + s * (r + 0.087)
    k.box(u, (sill + spring) / 2, 0.084, 0.19, spring - sill, 0.278, ashlar)
    k.box(u, spring - 0.123, 0.145, 0.247, 0.148, 0.304, weathered)
    k.box(u, spring, 0.164, 0.31, 0.111, 0.352, cream)
  }
  if (court) {
    k.box(x, 15.15, 0.184, 0.32, 0.372, 0.26, weathered)
    k.ball(x, 15.07, 0.292, 0.156, 0.204, 0.143, cream)
  }
}

// The lower order is Doric. On the court side a second row of columns
// with scrolled capitals rises from the deep sill course.
function column(k: Kit, x: number, upper: boolean) {
  const foot = upper ? 9.47 : 0.135
  const cap = upper ? 15.4 : 6.65
  k.box(x, foot + 0.132, 0.28, 1.023, 0.264, 0.89, ashlar)
  k.cyl(x, foot + 0.299, 0.267, 0.444, 0.444, 0.136, cream)
  k.cyl(x, foot + 0.415, 0.267, 0.38, 0.38, 0.107, weathered)
  k.cyl(x, (foot + cap + 0.08) / 2, 0.267, 0.309, 0.393, cap - foot - 0.83, ashlar, 14)
  k.cyl(x, cap - 0.337, 0.267, 0.355, 0.355, 0.113, cream)
  k.cyl(x, cap - 0.211, 0.267, 0.462, 0.33, 0.179, cream)
  k.box(x, cap - 0.055, 0.286, 0.957, 0.129, 0.87, ashlar)
  if (upper) {
    for (const s of sides) {
      const u = x + s * 0.314
      k.cyl(u, cap - 0.194, 0.664, 0.145, 0.145, 0.16, weathered, 12, Math.PI / 2)
      k.cyl(u, cap - 0.194, 0.758, 0.081, 0.081, 0.055, cream, 12, Math.PI / 2)
    }
  }
}

function grille(k: Kit, x: number, w: number, bottom: number, top: number, bars: number) {
  const mid = (bottom + top) / 2
  k.box(x, mid, 0.044, w, top - bottom, 0.066, '#201f1d')
  for (let i = 1; i < bars; i++) {
    const u = x + w * (i / bars - 0.5)
    k.box(u, mid, 0.146, 0.032, top - bottom, 0.048, iron)
  }
  for (const y of [bottom + 0.38, mid, top - 0.49]) k.box(x, y, 0.166, w, 0.042, 0.051, lead)
  for (let i = 1; i < bars; i += 2) {
    const u = x + w * (i / bars - 0.5)
    const rise = 0.303
    const step = w / bars
    for (const s of sides) {
      k.box(
        u + (s * step) / 2,
        top - 0.338,
        0.171,
        0.028,
        Math.hypot(step, rise),
        0.029,
        lead,
        0,
        0,
        s * Math.atan2(step, rise)
      )
    }
  }
}

function triglyph(k: Kit, x: number, z: number) {
  k.box(x, 7.287, z, 0.448, 0.77, 0.102, ashlar)
  for (const s of sides) k.box(x + 0.088 * s, 7.287, z + 0.045, 0.05, 0.72, 0.041, weathered)
  k.box(x, 6.884, z, 0.489, 0.083, 0.157, cream)
}

function riverBay(k: Kit, x: number, gate: boolean) {
  if (gate) {
    grille(k, x, 2.76, 0.119, 4.18, 16)
    k.box(x, 2.17, 0.198, 0.086, 4.12, 0.09, iron)
    for (const s of sides) {
      column(k, x + s * 2, false)
      k.box(x + s * 1.493, 2.166, 0.127, 0.227, 4.143, 0.343, ashlar)
      k.box(x + s * 1.459, 4.031, 0.181, 0.344, 0.187, 0.394, cream)
    }
    k.box(x, 4.31, 0.143, 3.25, 0.29, 0.388, ashlar)
    k.box(x, 4.878, 0.216, 3.322, 0.155, 0.449, cream)
    k.box(x, 5.552, 0.121, 3.113, 1.214, 0.328, ashlar)
    k.box(x, 5.552, 0.282, 2.568, 0.893, 0.076, weathered)
    k.box(x, 5.552, 0.328, 2.41, 0.741, 0.064, ketton)
    k.box(x, 7.188, 0.269, 5.244, 1.093, 0.83, ketton)
    for (let i = -2; i <= 2; i++) triglyph(k, x + i, 0.712)
    k.box(x, 7.91, 0.423, 5.39, 0.396, 1.035, ashlar)
    k.box(x, 0.085, 0.25, 5.132, 0.17, 1.002, weathered)
  } else {
    grille(k, x, 1.463, 1.16, 4.033, 7)
    for (const s of sides) k.box(x + s * 0.822, 2.614, 0.094, 0.203, 3.005, 0.261, ashlar)
    k.box(x, 1.079, 0.129, 2.101, 0.21, 0.39, ashlar)
    k.box(x, 4.156, 0.098, 1.847, 0.273, 0.264, ashlar)
    k.box(x, 4.399, 0.127, 2.149, 0.192, 0.365, ashlar)
    k.box(x, 4.524, 0.147, 2.299, 0.091, 0.431, cream)
  }
}

function courtBay(k: Kit, x: number, i: number) {
  // The library floor cuts across the heads of the arches. In the square
  // openings below, the grilles of the far wall show in the shade.
  k.box(x, 2.17, 0.027, 3.06, 4.204, 0.045, '#24211e')
  k.tri([x - 1.45, 0.12, 0.057], [x + 1.45, 0.12, 0.057], [x + 1, 0.69, 0.057], '#474139')
  k.tri([x - 1.45, 0.12, 0.057], [x + 1, 0.69, 0.057], [x - 1, 0.69, 0.057], '#474139')
  const w = i ? 1.11 : 2.17
  const bars = i ? 2 : 6
  k.box(x, 1.967, 0.079, w, 2.574, 0.044, i ? '#484940' : '#777969')
  if (!i) k.box(x, 0.977, 0.093, w, 0.592, 0.034, '#647340')
  for (let j = -bars; j <= bars; j++) k.box(x + (j * w) / (2 * bars + 1), 1.967, 0.12, 0.046, 2.59, 0.033, iron)
  k.box(x, 1.687, 0.116, w, 0.061, 0.053, iron)
  for (const s of sides) {
    k.box(x + s * 1.501, 2.13, 0.135, 0.193, 4.21, 0.346, weathered)
    k.box(x + s * 1.493, 4.062, 0.154, 0.321, 0.197, 0.49, cream)
  }
  k.box(x, 4.335, 0.139, 3.33, 0.255, 0.46, ashlar)
  arch(k, x, 4.455, 1.448, 0.106, i ? '#a8997e' : '#dfdcd0')
  // Oval cartouches, alternating swags and palm fans. The central relief
  // is cut in light stone with a shield and paired supporters.
  const relief = i ? cream : '#ece7d4'
  if (!i) {
    k.box(x, 5.18, 0.234, 0.608, 0.509, 0.159, cream)
    k.tri([x - 0.304, 4.928, 0.31], [x, 4.727, 0.31], [x + 0.304, 4.928, 0.31], cream)
    k.box(x, 5.178, 0.322, 0.064, 0.49, 0.056, relief)
    k.box(x, 5.178, 0.33, 0.595, 0.075, 0.048, relief)
    k.box(x, 5.551, 0.281, 0.477, 0.115, 0.198, relief)
    for (const s of sides) {
      k.rod(x + s * 0.727, 4.695, 0.226, x + s * 0.514, 5.186, 0.226, 0.122, relief)
      k.ball(x + s * 0.521, 5.297, 0.247, 0.146, 0.135, 0.106, relief)
      k.box(x + s * 0.394, 4.706, 0.195, 0.776, 0.109, 0.18, relief, 0, 0, s * 0.188)
    }
  } else {
    k.box(x, 4.686, 0.144, 1.537, 0.397, 0.157, relief)
    k.box(x, 4.928, 0.224, 1.906, 0.122, 0.163, weathered)
    k.ball(x, 5.375, 0.17, 0.388, 0.402, 0.157, weathered)
    k.ball(x, 5.386, 0.252, 0.268, 0.293, 0.124, relief)
    for (const s of sides) {
      for (let j = 0; j < 3; j++) {
        const u = x + s * (0.473 + j * 0.202)
        const y = 5.361 - j * 0.103
        k.box(u, y, 0.218, 0.14, i % 2 ? 0.464 : 0.292, 0.139, relief, 0, 0, s * (0.93 - j * 0.293))
      }
      k.box(x + s * 0.908, 4.701, 0.181, 0.12, 0.42, 0.158, relief, 0, 0, s * 0.494)
    }
  }
  k.box(x, 6.262, 0.201, 0.417, 0.737, 0.285, ashlar)
  for (const s of sides) k.box(x + s * 0.096, 6.284, 0.354, 0.057, 0.592, 0.048, cream)
}

function statue(k: Kit, x: number, y: number, pose: number) {
  const stone = '#b5ac93'
  const s = pose < 0 ? -1 : 1
  k.box(x, y + 0.074, 0.153, 0.767, 0.156, 0.688, weathered)
  k.cyl(x, y + 0.678, 0.157, 0.212, 0.379, 1.074, stone, 8)
  k.ball(x, y + 1.256, 0.16, 0.262, 0.334, 0.203, stone)
  k.ball(x + s * 0.034, y + 1.731, 0.224, 0.137, 0.205, 0.144, stone)
  k.ball(x + s * 0.025, y + 1.826, 0.154, 0.161, 0.136, 0.148, weathered)
  for (const d of sides) {
    const u = x + d * 0.324
    k.rod(x + d * 0.161, y + 1.438, 0.152, u, y + 1.083, 0.273, 0.105, stone)
    k.rod(u, y + 1.083, 0.273, x + d * 0.203, y + 1.135 + s * d * 0.217, 0.374, 0.086, stone)
    k.rod(x + d * 0.116, y + 1.153, 0.314, x + d * 0.196, y + 0.23, 0.404, 0.052, stone)
  }
  if (Math.abs(pose) === 1.5) {
    k.ball(x + s * 0.407, y + 0.422, 0.169, 0.207, 0.221, 0.207, stone)
  } else {
    k.box(x + s * 0.159, y + 1.119, 0.441, 0.369, 0.269, 0.081, stone, -0.326, 0, 0.4 * s)
  }
}

// A continuous run of small urn-shaped balusters with square dies over
// the columns. Build the turned profile without hidden cylinder end caps.
function spindle(k: Kit, x: number, y: number) {
  const ring = (v: number, r: number): Point[] => [
    [x + r, y + v, 0.146],
    [x, y + v, 0.146 + r],
    [x - r, y + v, 0.146],
    [x, y + v, 0.146 - r],
  ]
  let a = ring(0, 0.087)
  for (const [v, r] of [
    [0.178, 0.13],
    [0.454, 0.054],
    [0.607, 0.105],
    [0.76, 0.073],
  ]) {
    const b = ring(v, r)
    for (let i = 0; i < 4; i++) {
      const next = (i + 1) % 4
      k.tri(a[i], b[i], b[next], cream)
      k.tri(a[i], b[next], a[next], cream)
    }
    a = b
  }
}

function balustrade(k: Kit, w: number, h: number, posts: number[], court: boolean) {
  k.box(0, h + 0.288, 0.11, w + 0.683, 0.609, 0.533, ketton)
  k.box(0, h + 0.629, 0.136, w + 0.714, 0.121, 0.528, ashlar)
  k.box(0, h + 1.505, 0.147, w + 0.741, 0.169, 0.488, cream)
  k.box(0, h + 1.605, 0.147, w + 0.762, 0.058, 0.52, lead)
  posts.forEach((x, i) => {
    k.box(x, h + 0.719, 0.166, 0.738, 1.504, 0.612, ashlar)
    k.box(x, h + 0.564, 0.169, 0.819, 0.161, 0.689, cream)
    k.box(x, h + 1.554, 0.17, 0.827, 0.21, 0.706, ashlar)
    if (court && Math.abs(x) < 7) statue(k, x, h + 1.659, i - (posts.length - 1) / 2)
    if (!i) return
    const gap = x - posts[i - 1] - 0.728
    const count = Math.round(gap / 0.321)
    for (let j = 0; j < count; j++) spindle(k, x - 0.364 - ((j + 0.5) * gap) / count, h + 0.684)
  })
}

function courses(k: Kit, w: number, h: number, court: boolean) {
  // The survey vertices bow on both long walls. Back the straight ashlar
  // facing all the way into the surveyed shell, including at the eaves.
  k.box(0, h * 0.5, -0.295, w, h, 0.59, ketton)
  if (!court) k.box(0, 0.279, 0.006, w + 0.077, 0.586, 0.119, 'portland:#baaa90')
  k.box(0, 6.656, 0.072, w + 0.457, 0.118, 0.47, weathered)
  k.box(0, 7.198, 0.061, w + 0.397, 1.007, 0.317, ketton)
  if (court) {
    k.box(0, 7.183, 0.233, w - 16.344, 1.089, 0.936, ashlar)
    k.box(0, 6.748, 0.409, w - 16.282, 0.16, 0.809, cream)
    k.box(0, 7.847, 0.449, w - 16.001, 0.347, 1.087, ashlar)
    k.box(0, 8.157, 0.446, w - 15.786, 0.139, 1.176, lead)
  }
  k.box(0, 7.779, 0.142, w + 0.951, 0.159, 0.76, weathered)
  k.box(0, 8.008, 0.203, w + 1.24, 0.315, 0.942, ashlar)
  k.box(0, 8.217, 0.209, w + 1.317, 0.103, 0.986, lead)
  k.box(0, 8.811, 0.086, w + 0.671, 1.114, 0.483, ketton)
  k.box(0, 9.413, 0.138, w + 0.783, 0.174, 0.606, ashlar)
  k.box(0, 15.596, 0.138, w + 0.817, 0.447, 0.578, ashlar)
  k.box(0, 15.86, 0.149, w + 0.904, 0.107, 0.678, weathered)
  k.box(0, 16.157, 0.113, w + 0.851, 0.487, 0.637, ketton)
  k.box(0, h - 0.443, 0.145, w + 1.013, 0.126, 0.806, weathered)
  k.box(0, h - 0.245, 0.189, w + 1.144, 0.297, 0.911, ashlar)
  k.box(0, h - 0.05, 0.218, w + 1.333, 0.112, 0.991, lead)
}

function longFront(k: Kit, w: number, h: number, court: boolean) {
  const pitch = w / 15.46
  const posts = [-7.62, -7.13, -6.13]
  courses(k, w, h, court)
  for (let i = -5; i <= 5; i++) {
    const x = i * pitch
    libraryWindow(k, x, court, i)
    if (court) courtBay(k, x, i)
    else riverBay(k, x, !i)
  }
  for (let j = -5.5; j <= 5.5; j++) {
    posts.push(j)
    if (court) {
      const x = j * pitch
      column(k, x, false)
      k.box(x, 0.079, 0.213, 1.373, 0.198, 1.04, weathered)
      k.box(x, 8.889, 0.298, 0.966, 1.312, 0.887, ashlar)
      column(k, x, true)
    }
  }
  if (court) {
    for (let i = -22; i <= 22; i++) triglyph(k, (i * pitch) / 4, 0.731)
    k.box(0, 0.054, 0.306, 11 * pitch, 0.13, 1.029, ashlar)
    k.box(0, 15.539, 0.272, 11 * pitch + 1.04, 0.292, 1.036, cream)
  }
  posts.push(6.13, 7.13, 7.62)
  for (const j of posts) {
    if (!court || Math.abs(j) > 5.5) k.box(j * pitch, 12.45, 0.117, 0.832, 5.92, 0.442, ashlar)
  }
  for (const s of sides) {
    const x = s * 6.63 * pitch
    libraryWindow(k, x, false, 6)
    if (!court) riverBay(k, x, true)
    const u = s * 5.692 * pitch
    k.cyl(u, 7.953, 0.402, 0.092, 0.092, 15.82, lead, 8)
    for (let i = 1; i < 9; i++) k.box(u, i * 1.794, 0.38, 0.227, 0.117, 0.263, lead)
  }
  balustrade(
    k,
    w,
    h,
    posts.map((j) => j * pitch),
    court
  )
}

export default {
  id: 'r9449788',
  name: 'Wren Library',
  view: [-215.4, -338, -183.66, -336.075, 8.8],
  wall: ketton,
  roof: 'metal:#959795',
  // Lay out the bays corner to corner so the small kinks at the junctions
  // with the two ranges of Nevile's Court do not restart the colonnade.
  facade: () => true,
  extra(k, { points: p }, h) {
    const nw = p.reduce((a, b) => (a[1] < b[1] ? a : b))
    const ne = p.reduce((a, b) => (a[0] > b[0] ? a : b))
    const sw = p.reduce((a, b) => (a[0] < b[0] ? a : b))
    const se = p.reduce((a, b) => (a[1] > b[1] ? a : b))
    const corners = [nw, sw, se, ne]
    corners.forEach((a, i) => {
      const b = corners[(i + 1) % 4]
      const w = length(a, b)
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
        if (i % 2 === 0) {
          k.at(0, 0, i === 0 ? 0.227 : 0.074, 0, () => longFront(k, w, h, i === 2))
        } else {
          courses(k, w, h, false)
          libraryWindow(k, 0, false, 0)
          const posts = [-w / 2 + 0.394, -1.955, 1.955, w / 2 - 0.394]
          for (const x of posts) k.box(x, 12.45, 0.117, 0.832, 5.92, 0.442, ashlar)
          balustrade(k, w, h, posts, false)
        }
      })
    })
  },
} satisfies BuildingDetail
