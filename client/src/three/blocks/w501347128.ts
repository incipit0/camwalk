import type { Kit } from '../kit'
import { satin } from '../regional/eddington'
import { panel, quad, shelf, slats, wall, type Point } from '../regional/eddingtonElevations'
import {
  buff,
  circle,
  lights,
  oakLeaves,
  port,
  radialBrick,
  ring,
  seat,
  soldiers,
  spout,
} from '../regional/storeysFieldBrickwork'
import { near } from './regionalDetails'
import type { BuildingDetail } from './types'

// MUMA's plan, west terrace and garden photographs, April–June 2018.
// The garden's east wall has six oculi. Its south wall has the moon gate
// and the radial air inlet. The north clerestory overlooks the nursery.
// https://www.gooood.cn/the-community-centre-and-nursery-of-university-of-cambridge-by-muma.htm
// https://www.cambridge2000.com/cambridge2000/html/2018/P62514700m.html
// https://www.google.com/maps/@52.2186458,0.0883086,3a,90y,49.64h,97.91t/data=!3m7!1e1!3m5!1sCIHM0ogKEICAgIDElNPgjwE!2e10
// https://architecturetoday.co.uk/storeys-fields-forever/
// https://www.brick.org.uk/brick-bulletin/storeys-field
// https://eddington-cambridge.co.uk/wp-content/uploads/SFC_Poster_AW_WebPDF.pdf
// https://eddington-cambridge.co.uk/wp-content/uploads/4_design_statement.pdf#page=50
const top = 15.85,
  clerestory = 7.08,
  head = 11.04,
  drain = -2.91

// The 17 staggered header courses admit air at the ends of the hall.
// Map one short run of the perforation pattern to each course, leaving
// the underlying stock exposed above, below and beside the rainwater pipe.
function attic(k: Kit, w: number, end: boolean, west = false) {
  k.box(0, top - 0.361, 0.011, 0.639, w, 0.057, buff, 0, 0, Math.PI / 2)
  k.box(0, top, -0.06, w + 0.05, 0.076, 0.23, satin)
  k.box(0, head + 0.122, 0.008, 0.213, w - 0.018, 0.051, 'stock:#efe5d2', 0, 0, Math.PI / 2)
  const pitch = 0.36,
    count = Math.floor((w - 0.64) / pitch)
  for (let j = 0; j < 17; j++) {
    const y = 11.338 + 0.227 * j,
      start = (0.5 * (j % 2) - 0.25 - count / 2) * pitch
    function course(l: number, r: number) {
      const x = start + l * pitch,
        X = start + r * pitch,
        a: Point = [x, y, 0.022],
        b: Point = [X, y, 0.022],
        c: Point = [X, y + 0.074, 0.031],
        d: Point = [x, y + 0.074, 0.031]
      const tint = end ? 'perforated:#c7b59f' : 'perforated:#ddc4a1',
        u = (r - l) / 19,
        v = (end ? 0.29 : 0.176) / 23,
        V = (end ? 0.71 : 0.386) / 23
      k.tri(a, b, c, tint, [
        [0, v],
        [u, v],
        [u, V],
      ])
      k.tri(a, c, d, tint, [
        [0, v],
        [u, V],
        [0, V],
      ])
    }
    if (west) {
      const gap = j > 10 ? 0.38 : 0.219
      course(0, Math.round((drain - gap - start) / pitch))
      course(Math.round((drain + gap - start) / pitch), count)
    } else course(0, count)
  }
}

// Deep end reveals frame the opposed ribbons of glass. The dark south
// reflection forms the background to the portal frames on the north.
function clerestoryWall(k: Kit, w: number, h: number) {
  const light = w - 1.11,
    t = head - clerestory,
    y = (head + clerestory) / 2
  k.box(0, (h + clerestory) / 2, -0.199, w, clerestory - h, 0.398, buff)
  for (const s of [-1, 1]) {
    k.box(s * (w / 2 - 0.276), y, -0.199, 0.553, t, 0.398, buff)
    k.box((s * light) / 2, y, 0.034, 0.111, t - 0.026, 0.263, satin)
    k.box(0, y + s * (t / 2 - 0.041), 0.039, light + 0.11, 0.111, 0.267, satin)
  }
  k.box(0, y, 0.035, light, t - 0.112, 0.031, 'plateGlass:#8cc3d0')
  k.box(0, clerestory - 0.037, 0.104, light + 0.15, 0.046, 0.274, 'metal:#86867b')
  for (let i = 1; i < 23; i++) {
    const x = light * (i / 23 - 0.5)
    k.box(x, y, 0.0595, 0.032, t - 0.111, 0.039, 'metal:#83847b')
  }
  for (const a of [5.48, 6.29, 6.78]) {
    k.box(0, a, 0.008, 0.205, w - 0.037, 0.051, 'stock:#f1e6d4', 0, 0, Math.PI / 2)
  }
}

function endWall(k: Kit, d: number, h: number) {
  const x = d / 2 - 2.41,
    left = x - 1.174,
    right = x + 1.174
  for (const [from, to] of [
    [0.398 - d / 2, left],
    [right, d / 2 - 0.398],
  ])
    k.box((from + to) / 2, (head + h) / 2, -0.181, to - from, head - h, 0.362, buff)
  const b = 3.284,
    y = (b + head) / 2
  panel(k, x, y, 0.057, 2.357, head - b, 'glass:#253945')
  k.box(x, y, 0.085, 2.342, head - b, 0.024, 'plateGlass:#627980')
  for (const s of [-1, 1]) {
    k.box(x + s * 1.171, y, 0.024, 0.106, head - b + 0.07, 0.246, satin)
    k.box(x, y + s * ((head - b) / 2 - 0.019), 0.032, 2.376, 0.094, 0.264, satin)
  }
  k.box(x, 7.04, 0.101, 2.29, 0.043, 0.058, 'metal:#878d8b')
  for (const a of [3.07, 4.74, 5.43, 6.48, 8.75, 9.39, 10.51]) {
    const span = left + d / 2
    k.box((left - d / 2) / 2, a, 0.011, 0.213, span - 0.055, 0.057, 'stock:#ebe1ce', 0, 0, Math.PI / 2)
  }
  // Oak doors and stepped voussoirs beneath the tall west light.
  panel(k, x, 1.266, 0.043, 2.236, 2.57, '#463527')
  oakLeaves(k, x, 1.831, 2.304, 0.081)
  for (let i = 0; i < 4; i++) {
    const z = 0.107 + i * 0.037,
      w = 1.861 + i * 0.146,
      y = 2.345 + i * 0.071
    k.box(x, y, z / 2, w + 0.124, 0.085, z, buff)
    for (const s of [-1, 1]) k.box(x + (s * w) / 2, (y - 0.0625) / 2, z / 2, 0.087, y - 0.0225, z, buff)
  }
  for (const s of [-1, 1]) {
    k.box(x + s * 0.139, 1.071, 0.166, 0.026, 0.581, 0.042, satin)
    for (const a of [0.86, 1.282]) k.box(x + s * 0.139, a, 0.139, 0.025, 0.024, 0.079, satin)
  }
  k.box(x + 1.644, 2.397, 0.071, 0.092, 0.287, 0.168, satin)
  spout(k, drain, top)
  panel(k, drain, 5.801, 0.053, 0.469, 10.83, '#665e4b')
  k.box(drain, 5.806, 0.067, 0.318, 10.793, 0.118, satin)
  panel(k, drain - 0.111, 5.806, 0.132, 0.039, 10.793, '#ede5d6')
  seat(k, -0.747, 4.97, 2)
}

function interior(k: Kit, w: number, d: number, h: number) {
  // Cool daylight reflected in the north pane mutes the timber behind it.
  const wood = '#92816b',
    ash = '#95a3a2'
  shelf(k, w / 2, h + 0.047, w, -d, 0, '#745235')
  shelf(k, w / 2, head - 0.088, w, -d, 0, '#455c64')
  // The frame is seen only through the north glass. Line the front and
  // returns in the existing timber finish, leaving the hidden backs open.
  function beam(x: number, y: number, z: number, width: number, height: number, depth: number, tint: string) {
    panel(k, x, y, z - depth / 2, width, height, tint)
    for (const s of [-1, 1]) {
      const u = x + (s * width) / 2
      wall(k, u, z - depth / 2, u, z + depth / 2, y - height / 2, y + height / 2, tint)
    }
  }
  const y = head - 0.109
  slats(
    k,
    [0.4, y, -0.34],
    [0.4, y, 0.34 - d],
    [w - 0.4, y, 0.34 - d],
    [w - 0.4, y, -0.34],
    49,
    '#879695',
    0.085
  )
  for (let i = 0; i < 9; i++) {
    const x = 1.312 + ((w - 2.624) * i) / 8 + (i % 2 ? 0.287 : 0)
    for (const z of [-0.758, 0.758 - d]) beam(x, (h + head) / 2, z, 0.167, head - h - 0.09, 0.349, ash)
    beam(x, head - 0.227, -d / 2, 0.182, 0.413, d - 1.28, ash)
    shelf(k, x, head - 0.4335, 0.182, 0.64 - d, -0.64, ash)
  }
  // The stair and tall light occupy opposite sides of the west wall.
  // A winding oak balustrade is visible through the north clerestory.
  function turn(j: number, v: number): Point {
    const a = (j * Math.PI) / 9
    return [1.178 + 0.853 * Math.cos(a), h + 0.044 + 0.155 * j + v, 1.967 - d + 0.853 * Math.sin(a)]
  }
  for (let j = 0; j < 31; j++) {
    quad(k, turn(j, 0), turn(j + 1, 0), turn(j + 1, 0.859), turn(j, 0.859), j % 3 === 1 ? '#b99066' : wood)
    const p = turn(j, 0)
    k.tri(p, turn(j + 1, -0.155), [1.178, p[1], 1.967 - d], ash)
  }
  beam(1.178, (h + head) / 2, 1.967 - d, 0.096, head - h - 0.09, 0.096, wood)
}

function hall(k: Kit, h: number) {
  const w = Math.hypot(22.5, 2.9),
    d = 12.06
  k.box(w / 2, (top + head) / 2, -d / 2, w, top - head, d, buff)
  k.box(w / 2, top - 0.01, -d / 2, w - 0.234, 0.058, d - 0.231, 'metal:#82817c')
  interior(k, w, d, h)
  for (const s of [0, 1])
    k.at(w / 2, 0, -s * d, s * Math.PI, () => {
      attic(k, w, false)
      clerestoryWall(k, w, h)
      if (!s)
        panel(k, 0, (head + clerestory) / 2, -0.069, w - 1.114, head - clerestory - 0.053, 'glass:#3f6373')
    })
  k.at(0, 0, -d / 2, -Math.PI / 2, () => {
    attic(k, d, true, true)
    endWall(k, d, h)
  })
  k.at(w, 0, -d / 2, Math.PI / 2, () => {
    attic(k, d, true)
    k.box(0, (head + h) / 2, -0.211, d - 0.796, head - h, 0.422, buff)
    for (const y of [5.582, 6.091, 7.58, 8.46, 10.25])
      k.box(0, y, 0.011, 0.208, d - 0.047, 0.052, 'stock:#eee0cc', 0, 0, Math.PI / 2)
    lights(k, 0, 1.73, d - 1.02, 3.51, 6)
    for (let i = -2; i <= 2; i++) panel(k, i * 1.85, 1.748, 0.221, 0.036, 3.302, '#85705e')
  })
}

function southSeat(k: Kit, w: number) {
  const span = w - 1.832
  k.box(0, 1.376, 0.009, span, 2.285, 0.048, 'stock:#cbbda4')
  for (const y of [2.875, 3.396, 4.076, 4.368, 4.882])
    k.box(0, y, 0.01, 0.206, w, 0.046, 'stock:#eee0c9', 0, 0, Math.PI / 2)
  // Recess shade beneath the brick corbel. The seat remains within the walking clearance.
  panel(k, 0, 2.275, 0.044, span, 0.277, 'stock:#ab947c')
  for (let i = 0; i < 5; i++) {
    const a = span + i * 0.198,
      z = 0.093 + i * 0.045,
      y = 2.395 + i * 0.087
    k.box(0, y, z / 2, a + 0.14, 0.09, z, buff)
    for (const s of [-1, 1]) k.box((s * a) / 2, (y - 0.0985) / 2, z / 2, 0.103, y + 0.0085, z, buff)
  }
  seat(k, 0, span - 0.125, 8, 0.017)
}

function moonGate(k: Kit) {
  const x = -4.21,
    y = 1.341,
    r = 1.236
  ring(k, x, y, 0, 0.048, r, 0.048, 48, ['#533b28'])
  // Trim each vertical stave to the arch and flatten the threshold.
  for (let i = 0; i < 30; i++) {
    const offset = r * ((i + 0.5) / 15 - 1)
    const rise = Math.sqrt(r * r - offset * offset)
    const b = Math.abs(offset) < 0.68 ? 0 : y - rise
    panel(
      k,
      x + offset,
      (b + y + rise) / 2,
      0.062,
      r / 15 - 0.004,
      y + rise - b,
      ['#b27c47', '#cc9758', '#c38b4e', '#bc834a', '#d09e63'][i % 5]
    )
  }
  for (let i = 0; i < 4; i++) {
    const a = r + i * 0.137,
      z = 0.074 + i * 0.046
    ring(k, x, y, a, z - 0.036, a, z + 0.021, 48, ['#8e7152'], true)
    ring(k, x, y, a, z + 0.021, a + 0.137, z + 0.021, 48, radialBrick, true)
    const rise = y - a * Math.cos(Math.PI / 6)
    if (rise > 0)
      for (const s of [-1, 1]) k.box(x + s * (a / 2 + 0.052), rise / 2, z / 2, 0.107, rise, z + 0.033, buff)
  }
  ring(k, x, y, r + 0.548, 0.233, r + 0.607, 0.031, 48, ['#a18a70'], true)
  // MUMA C7 shows a single leaf. The university photograph places the
  // recessed pull at its right stile, just inside the fixed oak cheek.
  const stile = (8 * r) / 15,
    height = y + Math.sqrt(r * r - stile * stile)
  for (const s of [-1, 1]) panel(k, x + s * stile, height / 2, 0.073, 0.014, height, '#714b30')
  panel(k, x + stile - 0.049, 1.057, 0.077, 0.061, 0.187, '#483120')
  panel(k, x + stile - 0.052, 1.054, 0.089, 0.033, 0.159, '#231c18')
}

function sunburst(k: Kit, w: number) {
  const x = 2.491,
    y = 2.758,
    r = 1.393
  ring(k, x, y, 0, 0.082, r, 0.082, 48, ['#404c54'])
  for (let i = 0; i < 72; i++) {
    const a = (i * Math.PI) / 36,
      b = a + 0.039
    quad(
      k,
      circle(x, y, 0.216, 0.107, a),
      circle(x, y, r, 0.121, a),
      circle(x, y, r, 0.121, b),
      circle(x, y, 0.216, 0.107, b),
      '#88938f'
    )
  }
  ring(k, x, y, 0, 0.111, 0.228, 0.111, 24, ['#4f5959'])
  ring(k, x, y, r, 0.082, r, 0.187, 48, ['#81705d'])
  ring(k, x, y, r, 0.187, r + 0.188, 0.056, 48, radialBrick)
  // Eight rows of hit-and-miss brickwork. The outer edge stays plumb
  // while the lower four rows step in beneath the circular inlet.
  for (const s of [-1, 1]) {
    const count = s === 1 ? Math.min(9, Math.floor((w / 2 - 0.166 - x - 1.696) / 0.227) + 1) : 11
    const end = x + s * (1.696 + (count - 0.5) * 0.227)
    for (let j = 0; j < 8; j++) {
      const n = count + Math.max(4 - j, 0),
        l = end - s * n * 0.227,
        b = 0.816 + j * 0.302,
        t = b + 0.084
      slats(k, [l, b, 0.041], [end, b, 0.041], [end, t, 0.041], [l, t, 0.041], n, '#b19a83', 0.13)
    }
  }
}
// The real five risers are represented by their nosings, flush for the
// walking surface. Both runs follow the endpoints of w623882027–044.
function terrace(k: Kit, w: number) {
  const l = -w / 2,
    r = w / 2
  function slab(x: number, u: number, z: number, v: number, tint: string) {
    const y = -0.011
    k.tri([x, y, z], [x, y, v], [u, y, v], tint)
    k.tri([x, y, z], [u, y, v], [u, y, z], tint)
  }
  slab(l, r, -0.94, 9.62, 'flags:#e4ddcf')
  for (let i = 0; i < 5; i++) {
    const edge = l - i * 0.346,
      front = 9.62 + i * 0.346
    for (const [a, b, tint] of [
      [0, 0.297, 'flags:#d2cbbf'],
      [0.297, 0.346, 'marking:#938b7e'],
    ] as const) {
      slab(edge - b, edge - a, 0, front, tint)
      slab(edge - 0.346, r, front + a, front + b, tint)
    }
  }
}

const model: BuildingDetail = {
  id: 'w501347128',
  name: "Storey's Field Centre",
  aliases: ['Storey’s Field Community Centre'],
  view: [-1995, -1623, -1977.35, -1638, 4.9],
  wall: buff,
  roof: 'metal:#8d8b80',
  eaves: 5.28,
  roofRise: 0,
  // Set the foyer glass behind the mapped line. Only the outermost
  // course of the stepped brick jamb meets the terrace.
  shell(b) {
    return {
      ...b,
      points: b.points.map(([x, z]) =>
        near([x, z], -1994.7, -1650.4) || near([x, z], -1976.1, -1648) ? [x + 0.119, z - 0.922] : [x, z]
      ),
    }
  },
  extra(k, _b, h) {
    k.at(-1977.5, 0, -1637.2, -Math.atan2(2.9, 22.5), () => hall(k, h))
  },
  facade(k, { a, w, h }) {
    if (near(a, -1975.981, -1648.922) || near(a, -1955, -1634.3) || near(a, -1980.6, -1662.9)) return true
    if (near(a, -1977.5, -1637.2)) {
      southSeat(k, w)
      return true
    }
    soldiers(k, w, h)
    if (near(a, -1994.581, -1651.322)) {
      k.at(0, 0, 0.93, 0, () => terrace(k, w))
      lights(k, -2.15, 1.714, 3.63, 3.49, 2, 2.56, true)
      lights(k, 5.14, 1.714, 6.63, 3.49, 4, 0, true)
      k.box(0, 4.331, 0.481, 1.769, w, 0.946, buff, 0, 0, Math.PI / 2)
      k.box(0, h - 0.042, 0.498, w + 0.061, 0.095, 1.038, satin)
      k.box(0, 3.469, 0.504, w - 0.052, 0.135, 0.936, 'stock:#e8d9c0')
      // Receding brick steps lead to the two glazed openings.
      for (let i = 0; i < 9; i++) {
        const u = -w / 2 + 0.289 + i * 0.532,
          z = 0.929 - 0.094 * i,
          cap = 3.41 - i * 0.146
        k.box(u, (cap - 0.02) / 2, z / 2, 0.539, cap + 0.02, z, buff)
        k.box(u, cap - 0.041, z * 0.53, 0.531, 0.098, z + 0.038, 'stock:#efe3d4')
        if (i > 0 && i < 6) panel(k, u, 2.165, z + 0.014, 0.102, 0.091, '#655847')
      }
      for (let i = 0; i < 4; i++) k.box(-1.121 + i * 0.481, 3.364, 0.489, 0.134, 0.027, 0.135, satin)
    } else if (near(a, -1992.9, -1664.4)) {
      lights(k, 3.14, 2.176, 4.11, 2.551, 3, 2.683)
      port(k, -0.781, 1.803, 0.342, true)
      seat(k, -4.068, 4.094, 2)
      spout(k, 0.454, h, true)
    } else if (near(a, -1953.4, -1646.3)) {
      moonGate(k)
      sunburst(k, w)
    } else if (near(a, -1940.6, -1644.7)) {
      for (const [x, y, r] of [
        [-3.01, 3.449, 0.453],
        [-4.56, 3.422, 0.139],
        [-3.794, 2.55, 0.143],
        [-3.043, 2.164, 0.141],
        [-1.687, 2.164, 0.133],
        [-4.429, 1.739, 0.129],
      ])
        k.at(0, 0, 0.049, 0, () => port(k, x, y, r, false, '#4e4e40'))
    } else if (near(a, -1971.3, -1659.8)) lights(k, 0, 1.74, 6.21, 3.48, 4)
    else if (near(a, -1961.3, -1664)) spout(k, w / 2 - 0.262, h, true)
    else if (near(a, -1970.6, -1665.2)) lights(k, 0, 1.708, 3.38, 3.405, 2)
    return true
  },
}
export default model
