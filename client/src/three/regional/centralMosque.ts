import type { Kit } from '../kit'

type Point = [number, number, number]
export const gault = 'stock:#fff4dc'
export const cream = 'portland:#f4deae'
export const frame = 'metal:#53473b'
const oak = '#e9ba84'
const edge = '#cf9862'
const brass = 'metal:#efbb54'

function quad(k: Kit, a: Point, b: Point, c: Point, d: Point, tint: string) {
  k.tri(a, b, c, tint)
  k.tri(a, c, d, tint)
}

// Project the square and octagon grid down into sprung arches. Each pair
// of glulam blades crosses its neighbours before meeting the next bay. The
// section rotates from vertical in the trunk to horizontal under the roof.
function branch(k: Kit, side: number, steps: number) {
  let tail: Point[] = []
  for (let j = -1; j <= steps; j++) {
    const angle = (Math.max(j, 0) * Math.PI) / (2 * steps),
      c = Math.cos(angle),
      s = Math.sin(angle)
    const x = 0.299 + 3.751 * (1 - c)
    const y = j < 0 ? -0.04 : 1.04 + 4.985 * s
    const t = 1 - c
    const z = side * (0.06 + 1.617 * (t * t * (3 - 2 * t) + 0.47 * t * c * c))
    const point = (d: number, u: number): Point => [x + d * c, y - d * s, z + u]
    const next = [point(-0.083, -0.053), point(0.083, -0.053), point(0.083, 0.053), point(-0.083, 0.053)]
    if (tail.length) {
      for (let i = 0; i < 4; i++) {
        if (j >= 3 && i === 3) continue // top of the blade faces into the ceiling
        const n = (i + 1) % 4
        quad(k, tail[i], next[i], next[n], tail[n], i % 2 === 0 ? oak : edge)
      }
    }
    tail = next
  }
}

// Portico rooflights. The shallow white drum is seen through a gap
// between the ribs. The suspended inner ring has an open centre.
function ring(k: Kit, r: number, y: number, thick: number, colour: string) {
  const point = (i: number, radius: number): Point => [
    radius * Math.cos((i * Math.PI) / 10),
    y,
    radius * Math.sin((i * Math.PI) / 10),
  ]
  for (let i = 0; i < 20; i++)
    quad(k, point(i, r), point(i + 1, r), point(i + 1, r - thick), point(i, r - thick), colour)
}

export function timberTree(k: Kit, rear = false) {
  for (let arm = 0; arm < 8; arm++) {
    const a = (arm * Math.PI) / 4
    k.at(0, 0, 0, a, () => {
      if (rear) branch(k, 0, 5)
      else for (const s of [-1, 1]) branch(k, s, 8)
      // Interlocking straight members between the crowns.
      k.box(2.861, 6.035, 0, 0.111, 0.182, 5.722, edge)
    })
  }
  // Seat both ends of the outermost ribs on the edge beams.
  for (const z of [-3.975, 3.975]) k.box(0, 6.01, z, 8.082, 0.203, 0.163, oak)
  k.box(-3.989, 6.019, 0, 0.14, 0.209, 8.031, oak)
  k.cyl(0, 0.078, 0, 0.419, 0.419, 0.142, frame, 16)
  k.cyl(0, 6.081, 0, 1.83, 1.83, 0.087, '!#fff1d9', 16)
  if (rear) return
  ring(k, 1.81, 6.029, 0.235, '#e0c7a9')
  ring(k, 1.54, 6.024, 0.048, '#977f63')
  ring(k, 1.32, 5.524, 0.084, '!#ffe5b4')
  for (const s of [-1, 1]) k.box(s * 1.29, 5.804, 0, 0.019, 0.56, 0.019, frame)
}

// Small square-Kufic-inspired brick inlays. Use flat runs of contrasting
// headers rather than one solid per terracotta tile. Crop the strokes at
// reveals and parapets in wall space, before emitting any faces.
type XY = [number, number]
function crop(poly: XY[], axis: 0 | 1, limit: number, sign: number) {
  const out: XY[] = []
  for (let i = 0; i < poly.length; i++) {
    const p = poly[i],
      q = poly[(i + 1) % poly.length]
    const a = sign * (p[axis] - limit),
      b = sign * (q[axis] - limit)
    if (a <= 0) out.push(p)
    if (a * b < 0) {
      const t = a / (a - b)
      out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t])
    }
  }
  return out
}

export function tilework(k: Kit, w: number, h: number, z = 0.018) {
  // Adjacent diagonal strokes are separated by two courses. The narrow
  // and wide meanders alternate on a fourfold grid (MBA, sheet 19).
  const step = 0.127
  const stroke = (x: number, y: number, dx: number, dy: number, len: number, thick: number, tint: string) => {
    const vert: XY[] = [
      [x, y],
      [x + len * dx, y + len * dy],
      [x + len * dx - thick * dy, y + len * dy + thick * dx],
      [x - thick * dy, y + thick * dx],
    ]
    let poly = vert
    for (const axis of [0, 1] as const) {
      const low = axis ? 0.194 : 0.094 - w / 2,
        high = axis ? h - 0.16 : w / 2 - 0.094
      if (vert.every((p) => p[axis] < low) || vert.every((p) => p[axis] > high)) return
      if (vert.some((p) => p[axis] < low)) poly = crop(poly, axis, low, -1)
      if (vert.some((p) => p[axis] > high)) poly = crop(poly, axis, high, 1)
    }
    for (let i = 2; i < poly.length; i++) {
      const a = poly[0],
        b = poly[i - 1],
        c = poly[i]
      if (Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) > 1e-6)
        k.tri([...a, z], [...b, z], [...c, z], tint)
    }
  }
  const repeat = 24 * step
  for (let row = -1; row * repeat < h + repeat; row++) {
    for (let col = -Math.ceil(w / (2 * repeat)) - 1; col * repeat < w / 2 + repeat; col++) {
      if ((col + row) % 2) continue
      for (let i = 0; i < 4; i++) {
        const dx = i < 2 ? step : -step,
          dy = i === 0 || i === 3 ? step : -step
        const run = (u: number, v: number, len: number, up = false) => {
          const a = u + (up ? 0.84 : 0.16)
          stroke(
            col * repeat + a * dx - (v + (up ? 0 : 0.16)) * dy,
            0.65 + row * repeat + a * dy + (v + (up ? 0 : 0.16)) * dx,
            up ? -dy : dx,
            up ? dx : dy,
            len,
            0.68,
            (i + row) % 2 === 0 ? 'stock:#ba836e' : 'stock:#c08e73'
          )
        }
        run(-11, -11, 10)
        run(-11, -10, 9, true)
        run(-9, -9, 4, true)
        run(-8, -9, 4)
        run(-5, -8, 4, true)
        run(-9, -5, 4)
        run(-3, -9, 8, true)
        run(-1, -9, 4)
        run(2, -8, 4, true)
        run(-1, -5, 3)
        run(-1, -3, 2)
      }
    }
  }
}

export function octagon(k: Kit, x: number, y: number, r: number, sides = 8) {
  const point = (i: number, size: number, z: number): Point => [
    x + Math.cos(((i + (sides === 4 ? 0 : 0.5)) * 2 * Math.PI) / sides) * size,
    y + Math.sin(((i + (sides === 4 ? 0 : 0.5)) * 2 * Math.PI) / sides) * size,
    z,
  ]
  for (let i = 0; i < sides; i++) {
    const p = point(i, r, 0.05),
      q = point(i + 1, r, 0.05)
    k.tri([x, y, 0.05], p, q, 'glass:#5f5544')
    const u = point(i, r, 0.17),
      v = point(i + 1, r, 0.17)
    quad(k, p, q, v, u, frame)
    quad(k, u, v, point(i + 1, r + 0.135, 0.17), point(i, r + 0.135, 0.17), cream)
    quad(
      k,
      point(i, r + 0.135, 0.17),
      point(i + 1, r + 0.135, 0.17),
      point(i + 1, r + 0.135, -0.012),
      point(i, r + 0.135, -0.012),
      cream
    )
  }
  for (const s of [-1, 0, 1]) {
    const d = (s === 0 ? 0.924 : sides === 4 ? 0.593 : 0.79) * r,
      mid = y + 0.404 * r * s
    quad(
      k,
      [x - d, mid - 0.019, 0.102],
      [x + d, mid - 0.019, 0.102],
      [x + d, mid + 0.019, 0.102],
      [x - d, mid + 0.019, 0.102],
      frame
    )
  }
}

// The cast stone crest is a stepped silhouette, with one sloping facet on
// each return. Its recesses show the sky between the stone blocks.
export function crest(k: Kit, w: number, h: number) {
  k.box(0, h - 0.026, -0.105, w + 0.04, 0.168, 0.47, cream)
  const n = Math.round(w / 0.914),
    pitch = w / n
  for (let j = 0; j < n; j++) {
    const x = -w / 2 + (j + 0.5) * pitch
    const p = (u: number, y: number, z = 0.063): Point => [x + u * pitch, h + y, z]
    quad(k, p(-0.38, 0.048), p(0.38, 0.048), p(0.292, 0.221), p(-0.292, 0.221), cream)
    quad(k, p(-0.22, 0.221), p(0.22, 0.221), p(0.16, 0.432), p(-0.16, 0.432), cream)
    quad(k, p(-0.16, 0.432), p(0.16, 0.432), p(0.16, 0.432, -0.247), p(-0.16, 0.432, -0.247), cream)
    for (const s of [-1, 1]) {
      const a = p(0.38 * s, 0.048),
        b = p(0.16 * s, 0.432)
      quad(k, a, b, p(0.16 * s, 0.432, -0.247), p(0.38 * s, 0.048, -0.247), cream)
    }
  }
}

// The dome construction section specifies 48 standing seams on the cap
// and 16 panels around the glazed drum. A narrow facet beside each sheet
// gives the raised fold without a separate round rod at every joint.
export function dome(k: Kit) {
  const profile = [
    [3.967, 9.18],
    [4.117, 9.84],
    [4.2, 10.54],
    [4.146, 11.26],
    [3.974, 11.978],
    [3.672, 12.653],
    [3.221, 13.331],
    [2.648, 13.935],
    [1.916, 14.464],
    [1.075, 14.882],
    [0.51, 15.083],
  ]
  k.cyl(0, 8.62, 0, 3.89, 3.89, 1.32, '#7e6047', 16)
  for (let j = 0; j < 16; j++) {
    k.at(0, 0, 0, ((j + 0.5) * Math.PI) / 8, () => {
      k.box(0, 8.737, 3.831, 1.085, 0.83, 0.062, 'glass:#554d3c')
      k.box(0, 9.166, 3.859, 1.546, 0.091, 0.144, brass)
    })
  }
  const vertex = (n: number, j: number, lift = 0): Point => {
    const [r, y] = profile[n],
      a = (j * Math.PI) / 24
    return [(r + lift) * Math.sin(a), y + lift * (n / 10), (r + lift) * Math.cos(a)]
  }
  for (let j = 0; j < 48; j++) {
    const sheet = ['metal:#f3c363', 'metal:#f7c968', 'metal:#eabd61'][j % 3]
    for (let i = 1; i < profile.length; i++) {
      const p = vertex(i - 1, j, 0.021),
        q = vertex(i, j, 0.021)
      quad(k, p, q, vertex(i, j + 0.063), vertex(i - 1, j + 0.063), 'metal:#ae712d')
      quad(
        k,
        vertex(i - 1, j + 0.063),
        vertex(i, j + 0.063),
        vertex(i, j + 1, 0.021),
        vertex(i - 1, j + 1, 0.021),
        sheet
      )
    }
  }
  k.cyl(0, 15.072, 0, 0.512, 0.692, 0.114, brass, 24)
  k.cyl(0, 15.704, 0, 0.038, 0.038, 1.237, brass, 16)
  for (const [y, r] of [
    [15.203, 0.259],
    [15.616, 0.164],
    [16.019, 0.132],
  ])
    k.ball(0, y, 0, r, r, r, brass)
  // The two arcs meet at each tip.
  const horn = (j: number, inside = false): Point => {
    const a = (j / 14 - 0.5) * 4.426
    const d = inside ? Math.sin((Math.PI * j) / 14) : 0
    return [Math.sin(a) * (0.432 - 0.089 * d), 16.613 - 0.432 * Math.cos(a) + 0.143 * d, 0]
  }
  for (let j = 0; j < 14; j++) {
    if (j !== 0) k.tri(horn(j), horn(j, true), horn(j + 1), brass)
    if (j !== 13) k.tri(horn(j, true), horn(j + 1, true), horn(j + 1), brass)
  }
}
