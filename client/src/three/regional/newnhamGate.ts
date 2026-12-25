import { Color } from 'three'
import { terrain, type Kit } from '../kit'

// The Pfeiffer gatehouse of Newnham College, with the parts it shares with
// Old Hall and the Coach House behind it. Basil Champneys, 1892–93.
// https://britishlistedbuildings.co.uk/101125506-pfeiffer-building-cambridge-newnham-ward
// https://commons.wikimedia.org/wiki/File:Pfeiffer_Arch.JPG (E front, 12 April 2008)
// https://commons.wikimedia.org/wiki/File:Old_Hall.JPG (W front, 12 April 2008)
//
// The mapped line between w160958904 and w121538874 runs through the middle
// of the arch. w160958904 owns the complete gatehouse and draws it once.
// Old Hall leaves out everything north of its 1948–50 link.
export type P2 = [number, number]
export type P3 = [number, number, number]

export const red = 'brick:#ffc8aa',
  rubbed = 'plaster:#e28d68',
  sooty = 'plaster:#9c6551',
  later = 'brick:#d3b1a0',
  tile = 'slate:#d9a48c',
  pantile = 'slate:#e98a68',
  darkTile = 'slate:#8d8785',
  lead = 'metal:#a8afb0',
  // Weathered lead on the flats, which should not mirror the sky.
  flat = '#8b908f',
  white = '#f3f1ea',
  iron = 'enamel:#1f2424',
  pane = 'glass:#354153'
export const both = [-1, 1]

// The shared shader greys the brick scan by 23 % on instanced boxes and
// leaves separate triangles as they are. Tint a sheet by the difference, so
// that a gable matches the wall below it. These are linear channel ratios
// at the mean colour of the scan.
const greyed = [0.893, 1.06, 1.354]
const sheets = new Map<string, string>()
export function sheet(finish: string) {
  const known = sheets.get(finish)
  if (known) return known
  if (!finish.startsWith('brick:')) return finish
  const { r, g, b } = new Color(finish.slice(6))
  const [x, y, z] = [r, g, b].map((v, i) => Math.min(1, v * greyed[i]))
  const matched = 'brick:#' + new Color(x, y, z).getHexString()
  sheets.set(finish, matched)
  return matched
}

// All three buildings share one square setting out, turned about three
// degrees from the map. X runs east from the arch, Z runs south.
export const axis: P2 = [-608.35, 486.175]
const turn = -0.05456
export function plan(k: Kit, paint: () => void) {
  k.at(axis[0], 0, axis[1], turn, paint)
}
export function toMap(x: number, z: number): P2 {
  return [axis[0] + x * Math.cos(turn) + z * Math.sin(turn), axis[1] - x * Math.sin(turn) + z * Math.cos(turn)]
}

// A face of the plan from left to right as seen from outdoors. Local +Z
// points away from the wall, as in the shared street painters.
export function side(k: Kit, a: P2, b: P2, paint: (w: number) => void) {
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () =>
    paint(Math.hypot(b[0] - a[0], b[1] - a[1]))
  )
}
export function wall(k: Kit, w: number, low: number, high: number, finish: string, x = 0, z = 0) {
  k.box(x, (low + high) / 2, z - 0.14, w, high - low, 0.28, finish)
}
// Below the lowest ground on the site.
export const footing = (k: Kit) => (k.scope === 'building' ? -0.12 : -0.34)

// Fill a flat convex outline. The courses follow the slope of the plane.
// Repeated corners are dropped first, since a side without length has no
// direction and would leave the texture undefined.
export function plane(k: Kit, outline: P3[], finish: string) {
  const points = outline.filter((p, i) => {
    const q = outline[(i + 1) % outline.length]
    return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 1e-6
  })
  if (points.length < 3) return
  const [a, b] = points
  const c = points[points.length - 1]
  const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]],
    v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]
  let nx = u[1] * v[2] - u[2] * v[1],
    ny = u[2] * v[0] - u[0] * v[2],
    nz = u[0] * v[1] - u[1] * v[0]
  const l = Math.hypot(nx, ny, nz)
  nx /= l
  ny /= l
  nz /= l
  const run = Math.hypot(nx, nz)
  const [hx, hz] = run < 1e-4 ? [1, 0] : [nz / run, -nx / run]
  const uv = ([x, y, z]: P3): P2 => [
    x * hx + z * hz,
    run < 1e-4 ? -z : x * ny * hz + y * (nz * hx - nx * hz) - z * ny * hx,
  ]
  const flat = points.map(uv)
  // Keep the courses climbing on every slope.
  const high = points.reduce((best, p, i) => (p[1] > points[best][1] ? i : best), 0)
  const low = points.reduce((best, p, i) => (p[1] < points[best][1] ? i : best), 0)
  if (flat[high][1] < flat[low][1]) for (const p of flat) p[1] = -p[1]
  for (let i = 2; i < points.length; i++)
    k.tri(points[0], points[i - 1], points[i], sheet(finish), [flat[0], flat[i - 1], flat[i]])
}

// Points along a segmental or round arch, left to right, springing from 0.
export function arc(w: number, rise: number, n: number, grow = 0): P2[] {
  const r = (w * w * 0.25 + rise * rise) / (2 * rise)
  const reach = Math.asin(Math.min(1, w / 2 / r))
  return Array.from({ length: n + 1 }, (_, i): P2 => {
    const t = reach * ((2 * i) / n - 1)
    return [(r + grow) * Math.sin(t), rise - r + (r + grow) * Math.cos(t)]
  })
}
export function chain(
  k: Kit,
  points: P2[],
  x: number,
  y: number,
  z: number,
  thick: number,
  depth: number,
  finish: string
) {
  for (let i = 1; i < points.length; i++) {
    const [a, b] = points[i - 1],
      [c, d] = points[i]
    k.box(
      x + (a + c) / 2,
      y + (b + d) / 2,
      z,
      Math.hypot(c - a, d - b) + thick * 0.24,
      thick,
      depth,
      finish,
      0,
      0,
      Math.atan2(d - b, c - a)
    )
  }
}
// The wall over an arch, up to a level course.
export function spandrel(
  k: Kit,
  w: number,
  spring: number,
  rise: number,
  top: number,
  z: number,
  finish: string,
  x = 0
) {
  const line = arc(w, rise, 14)
  for (let i = 1; i < line.length; i++) {
    const [a, b] = line[i - 1],
      [c, d] = line[i]
    plane(
      k,
      [
        [x + a, spring + b, z],
        [x + c, spring + d, z],
        [x + c, top, z],
        [x + a, top, z],
      ],
      finish
    )
  }
}

export type Light = {
  /** Width overall and height to the head, or to the spring of a curved head. */
  w: number
  h: number
  rise?: number
  cols?: number
  rows?: number
  /** Two casements with a stout centre stile in place of a sliding sash. */
  pair?: boolean
  /** Radiating bars in a round head. */
  fan?: boolean
  glass?: string
  /** Keep the meeting rails on a pair of sashes. */
  meet?: boolean
  /** Rubbed brick over the head. */
  head?: string
}

// White joinery set almost flush with the brickwork. The bars are boxes in
// front of the glass, so they stay crisp in a magnified view.
export function light(k: Kit, x: number, sill: number, o: Light) {
  const { w, h, rise = 0, cols = 3, rows = 6, pair, fan, glass = pane, meet = !pair, head } = o
  const frame = Math.min(0.1, w * 0.1)
  const y = sill + h / 2
  const inner = w - 2 * frame
  k.box(x, y, 0.012, w - 0.05, h, 0.03, glass)
  for (const s of both) k.box(x + s * (w / 2 - frame / 2), y, 0.028, frame, h, 0.085, white)
  k.box(x, sill + 0.05, 0.028, inner, 0.1, 0.08, white)
  k.box(x, sill - 0.035, 0.05, w + 0.1, 0.07, 0.15, white)
  const top = (u: number) => {
    if (!rise) return h
    const r = (w * w * 0.25 + rise * rise) / (2 * rise)
    return h + rise - r + Math.sqrt(Math.max(0, r * r - u * u))
  }
  if (rise) {
    const line = arc(w, rise, fan ? 10 : 6)
    for (let i = 1; i < line.length; i++) {
      const [a, b] = line[i - 1],
        [c, d] = line[i]
      k.tri([x, sill + h, 0.027], [x + c, sill + h + d, 0.027], [x + a, sill + h + b, 0.027], glass)
    }
    chain(k, arc(w, rise, fan ? 10 : 6, -frame / 2), x, sill + h, 0.03, frame, 0.085, white)
  } else k.box(x, sill + h - frame / 2, 0.028, inner, frame, 0.08, white)
  if (fan) {
    k.box(x, sill + h, 0.034, inner, 0.09, 0.08, white)
    for (let i = 1; i < 6; i++) {
      const t = (i * Math.PI) / 6,
        r = w / 2
      k.box(
        x + Math.cos(t) * r * 0.55,
        sill + h + Math.sin(t) * r * 0.55,
        0.036,
        r * 0.66,
        0.026,
        0.03,
        white,
        0,
        0,
        t
      )
    }
  }
  for (let i = 1; i < cols; i++) {
    const u = inner * (i / cols - 0.5)
    const stile = pair && i * 2 === cols
    const l = (fan ? h : top(u)) - 0.06
    k.box(
      x + u,
      sill + l / 2 + 0.03,
      stile ? 0.034 : 0.033,
      stile ? 0.1 : 0.026,
      l,
      stile ? 0.08 : 0.034,
      white
    )
  }
  const full = rise && !fan ? h + rise * 0.72 : h
  for (let i = 1; i < rows; i++) {
    const rail = meet && i * 2 === rows
    const v = sill + 0.06 + ((full - 0.12) * i) / rows
    k.box(x, v, rail ? 0.034 : 0.031, inner, rail ? 0.055 : 0.026, rail ? 0.07 : 0.034, white)
  }
  if (!head) return
  if (rise) chain(k, arc(w, rise, fan ? 10 : 6, 0.12), x, sill + h, 0.004, 0.24, 0.05, head)
  else k.box(x, sill + h + 0.13, 0.004, w + 0.24, 0.26, 0.05, head)
}

// An octagonal bay, or any other outline, wrapped by a moulding with true
// mitres. Points run left to right along the wall as seen from outside.
export function ring(
  k: Kit,
  points: P2[],
  low: number,
  high: number,
  out: number,
  finish: string,
  foot = out,
  closed = true
) {
  const n = points.length
  const normal = (i: number): P2 => {
    const a = points[(i + n) % n],
      b = points[(i + 1) % n],
      l = Math.hypot(b[0] - a[0], b[1] - a[1])
    return [(a[1] - b[1]) / l, (b[0] - a[0]) / l]
  }
  const grow = (i: number, d: number): P2 => {
    const [x, z] = points[i % n]
    const after = closed || i < n - 1 ? normal(i) : normal(i - 1),
      before = closed || i > 0 ? normal(i - 1) : after
    const scale = d / (1 + after[0] * before[0] + after[1] * before[1])
    return [x + (after[0] + before[0]) * scale, z + (after[1] + before[1]) * scale]
  }
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const j = (i + 1) % n
    const a = grow(i, foot),
      b = grow(closed ? j : i + 1, foot),
      c = grow(closed ? j : i + 1, out),
      d = grow(i, out)
    const [e, f] = [points[i], points[j]]
    plane(
      k,
      [
        [a[0], low, a[1]],
        [b[0], low, b[1]],
        [c[0], high, c[1]],
        [d[0], high, d[1]],
      ],
      finish
    )
    if (out > 0.001)
      plane(
        k,
        [
          [d[0], high, d[1]],
          [c[0], high, c[1]],
          [f[0], high, f[1]],
          [e[0], high, e[1]],
        ],
        finish
      )
    if (foot > 0.001)
      plane(
        k,
        [
          [e[0], low, e[1]],
          [f[0], low, f[1]],
          [b[0], low, b[1]],
          [a[0], low, a[1]],
        ],
        finish
      )
  }
}

export function finial(k: Kit, x: number, y: number, z: number, h: number) {
  const fired = '#a85a41'
  k.cyl(x, y + h * 0.06, z, h * 0.06, h * 0.1, h * 0.14, fired, 8)
  k.cyl(x, y + h * 0.24, z, h * 0.15, h * 0.06, h * 0.24, fired, 8)
  k.cyl(x, y + h * 0.4, z, h * 0.055, h * 0.15, h * 0.09, fired, 8)
  k.cyl(x, y + h * 0.71, z, 0.006, h * 0.055, h * 0.56, fired, 8)
}

// A tall Champneys stack. Raised corner strips and an arched head frame
// the panel on each face, under a cap of four oversailing courses. Some of
// the panels on Old Hall are rendered.
export const rendered = 'plaster:#8f5b4d',
  recessed = 'brick:#d8a58c'
export function stack(
  k: Kit,
  x: number,
  z: number,
  w: number,
  d: number,
  base: number,
  top: number,
  pots = 2,
  panel = recessed
) {
  const shaft = top - 0.5
  k.box(x, (base + shaft) / 2, z, w - 0.14, shaft - base, d - 0.14, panel)
  for (const s of both)
    for (const t of both)
      k.box(x + s * (w / 2 - 0.11), (base + shaft) / 2, z + t * (d / 2 - 0.11), 0.22, shaft - base, 0.22, red)
  for (const [turn, span, depth] of [
    [0, w, d],
    [Math.PI / 2, d, w],
    [Math.PI, w, d],
    [-Math.PI / 2, d, w],
  ])
    k.at(x, 0, z, turn, () => {
      const gap = span - 0.42
      const spring = shaft - 0.3 - gap / 2
      spandrel(k, gap, spring, gap / 2 - 0.001, shaft, depth / 2 - 0.01, red)
      // Small imposts below the arch.
      for (const s of both) k.box(s * (span / 2 - 0.1), spring, depth / 2 - 0.08, 0.26, 0.09, 0.22, rubbed)
    })
  k.box(x, shaft - gapBand / 2, z, w + 0.06, gapBand, d + 0.06, rubbed)
  k.box(x, shaft + 0.08, z, w + 0.14, 0.16, d + 0.14, red)
  k.box(x, shaft + 0.23, z, w + 0.28, 0.14, d + 0.28, red)
  k.box(x, shaft + 0.38, z, w + 0.16, 0.16, d + 0.16, sooty)
  k.box(x, shaft + 0.48, z, w - 0.1, 0.06, d - 0.1, sooty)
  const long = w >= d
  for (let i = 0; i < pots; i++) {
    const u = ((i + 0.5) / pots - 0.5) * ((long ? w : d) - 0.2)
    k.cyl(x + (long ? u : 0), top + 0.17, z + (long ? 0 : u), 0.12, 0.15, 0.36, '#a35a41', 8)
  }
}
const gapBand = 0.09

export function drain(k: Kit, x: number, low: number, high: number, z = 0.11) {
  k.box(x, (low + high) / 2, z, 0.1, high - low, 0.1, iron)
  k.box(x, high + 0.12, z + 0.03, 0.3, 0.26, 0.24, iron)
  k.box(x, high + 0.27, z + 0.03, 0.37, 0.07, 0.3, iron)
  for (let y = low + 1.3; y < high - 0.5; y += 2.4) k.box(x, y, z, 0.17, 0.08, 0.13, iron)
}

// A dormer with a white front, lead cheeks and a lead barrel roof. The
// front stands at z = 0 and the box runs back into the slope.
export function dormer(k: Kit, x: number, sill: number, depth: number, o: Light & { rise: number }) {
  const { w, h, rise } = o
  const out = w + 0.34,
    head = sill + h + 0.05
  k.at(x, 0, 0, 0, () => {
    k.box(0, (sill + head) / 2 - 0.12, -depth / 2 - 0.03, out - 0.06, head - sill + 0.24, depth, lead)
    k.box(0, (sill + head) / 2 - 0.05, -0.03, out, head - sill + 0.1, 0.1, white)
    k.at(0, 0, 0.02, 0, () => light(k, 0, sill, o))
    const line = arc(out, rise, 8),
      edge = arc(out, rise, 8, 0.1)
    for (let i = 1; i < line.length; i++) {
      const [a, b] = line[i - 1],
        [c, d] = line[i]
      const [e, f] = edge[i - 1],
        [g, j] = edge[i]
      const q = head
      plane(
        k,
        [
          [a, q + b, 0.02],
          [c, q + d, 0.02],
          [c, q, 0.02],
          [a, q, 0.02],
        ],
        white
      )
      plane(
        k,
        [
          [e, q + f, 0.1],
          [g, q + j, 0.1],
          [g, q + j, -depth],
          [e, q + f, -depth],
        ],
        lead
      )
    }
    chain(k, arc(out, rise, 8, 0.03), 0, head, 0.03, 0.13, 0.17, white)
  })
}

// White balusters between square posts, seen against the sky.
export function balustrade(k: Kit, w: number, y: number) {
  k.box(0, y + 0.09, 0, w, 0.08, 0.1, white)
  k.box(0, y + 0.86, 0, w, 0.08, 0.13, white)
  const posts = Math.max(1, Math.round(w / 2.1))
  for (let i = 0; i <= posts; i++) k.box(w * (i / posts - 0.5), y + 0.46, 0, 0.13, 0.94, 0.13, white)
  const n = Math.round(w / 0.2)
  for (let i = 0; i < n; i++) k.box(w * ((i + 0.5) / n - 0.5), y + 0.47, 0, 0.055, 0.72, 0.055, white)
}

// Brick quoins in proud blocks of four courses.
export function quoins(k: Kit, x: number, low: number, high: number, w = 0.46) {
  const n = Math.round((high - low) / 0.6)
  for (let i = 0; i < n; i++) k.box(x, low + ((i + 0.5) * (high - low)) / n, 0.012, w, 0.33, 0.08, rubbed)
}

// Half of a bell gable from the eaves up to the crown. A short level
// shoulder, a long hollow curve and a round cap on a narrow neck.
function bellLine(half: number, shoulder: number, neck: number, top: number): P2[] {
  const foot = half - Math.min(0.5, half * 0.18),
    bend = shoulder + (top - shoulder) * 0.76
  const line: P2[] = [
    [half, shoulder],
    [foot, shoulder + 0.002],
  ]
  for (let i = 1; i <= 8; i++) {
    const t = (i * Math.PI) / 16
    line.push([foot - (foot - neck) * Math.sin(t), bend - (bend - shoulder) * Math.cos(t)])
  }
  const cap = neck * 0.8
  for (let i = 0; i <= 5; i++) {
    const t = (i * Math.PI) / 10
    line.push([cap * Math.cos(t), bend + 0.03 + (top - bend - 0.03) * Math.sin(t)])
  }
  return line
}

// The shaped gables of 1875. Lead-covered copings, a moulded brick edge and
// three fired finials. The wall below BASE is drawn separately.
export function bellGable(
  k: Kit,
  half: number,
  base: number,
  shoulder: number,
  neck: number,
  top: number,
  vase = 1
) {
  const right = bellLine(half, shoulder, neck, top)
  const fill: P2[] = [[half, base], ...right]
  for (let i = 1; i < fill.length; i++) {
    const [a, b] = fill[i - 1],
      [c, d] = fill[i]
    if (d - b < 0.001) continue
    for (const z of [0, -0.34])
      plane(
        k,
        c < 0.001
          ? [
              [-a, b, z],
              [a, b, z],
              [0, d, z],
            ]
          : [
              [-a, b, z],
              [a, b, z],
              [c, d, z],
              [-c, d, z],
            ],
        red
      )
  }
  for (const s of both)
    plane(
      k,
      [
        [s * half, base, 0],
        [s * half, base, -0.34],
        [s * half, shoulder, -0.34],
        [s * half, shoulder, 0],
      ],
      red
    )
  const line = [
    ...right,
    ...right
      .slice(0, -1)
      .reverse()
      .map(([x, y]): P2 => [-x, y]),
  ]
  const shift = (d: number) =>
    line.map(([x, y], i): P2 => {
      const [a, b] = line[Math.max(0, i - 1)],
        [c, e] = line[Math.min(line.length - 1, i + 1)]
      const l = Math.hypot(c - a, e - b)
      return [x + ((e - b) / l) * d, y - ((c - a) / l) * d]
    })
  const over = shift(0.08),
    under = shift(-0.13)
  for (let i = 1; i < line.length; i++) {
    const [a, b] = over[i - 1],
      [c, d] = over[i],
      [e, f] = under[i],
      [g, h] = under[i - 1]
    plane(
      k,
      [
        [a, b, 0.11],
        [c, d, 0.11],
        [c, d, -0.44],
        [a, b, -0.44],
      ],
      'metal:#c4cacc'
    )
    plane(
      k,
      [
        [g, h, 0.08],
        [e, f, 0.08],
        [c, d, 0.11],
        [a, b, 0.11],
      ],
      sooty
    )
    plane(
      k,
      [
        [g, h, 0.08],
        [e, f, 0.08],
        [e, f, 0],
        [g, h, 0],
      ],
      rubbed
    )
    plane(
      k,
      [
        [g, h, -0.38],
        [e, f, -0.38],
        [c, d, -0.44],
        [a, b, -0.44],
      ],
      sooty
    )
  }
  const bend = shoulder + (top - shoulder) * 0.76
  finial(k, 0, top + 0.05, -0.16, vase)
  for (const s of both) finial(k, s * neck * 1.12, bend + 0.06, -0.16, vase * 0.86)
}

// A window rising through the parapet. Champneys used a small bell gable
// on the older ranges, and a steep pediment on the west arm. The gables on
// the court have a finial. Those to the west end in a lead barrel.
export function halfDormer(
  k: Kit,
  x: number,
  sill: number,
  parapet: number,
  depth: number,
  ogee: boolean,
  h = 2,
  leaded = false
) {
  const half = 0.86,
    eave = sill + h + 0.22
  k.at(x, 0, 0, 0, () => {
    k.box(0, (parapet + eave) / 2, -0.17, half * 2, eave - parapet, 0.34, red)
    k.box(0, (parapet + eave) / 2 - 0.1, -depth / 2 - 0.1, half * 2 - 0.12, eave - parapet + 0.2, depth, tile)
    light(k, 0, sill, { w: 1.14, h, cols: ogee ? 2 : 4, rows: 6 })
    const top = eave + (ogee ? 0.78 : 0.98)
    if (leaded) barrelCap(k, half, eave)
    else if (ogee) k.at(0, 0, 0.03, 0, () => bellCap(k, half, eave, top))
    else {
      for (const z of [0.03, -0.27]) k.tri([-half, eave, z], [half, eave, z], [0, top, z], sheet(red))
      k.box(0, eave - 0.02, 0.05, half * 2 + 0.1, 0.12, 0.14, rubbed)
      // Carved boss, a shield with leaves curling round it.
      const y = eave + 0.37
      k.ball(0, y, 0.06, 0.15, 0.21, 0.1, 'plaster:#c06f50')
      k.ball(0, y + 0.02, 0.13, 0.08, 0.11, 0.06, rubbed)
      for (const s of both)
        for (const [u, v, r] of [
          [0.17, 0.16, 0.08],
          [0.21, 0, 0.085],
          [0.17, -0.16, 0.08],
          [0.06, -0.24, 0.07],
        ])
          k.ball(s * u, y + v, 0.06, r, r, 0.07, sooty)
      k.ball(0, y + 0.25, 0.06, 0.09, 0.08, 0.08, sooty)
      for (const s of both)
        k.box(
          s * half * 0.53,
          (eave + top) / 2 + 0.07,
          -0.1,
          Math.hypot(half, top - eave) + 0.2,
          0.09,
          0.46,
          'metal:#c4cacc',
          0,
          0,
          -s * Math.atan2(top - eave, half)
        )
    }
    const ridge = eave + (ogee ? 0.62 : 0.9)
    for (const s of both)
      plane(
        k,
        [
          [s * half, eave - 0.03, -0.2],
          [s * half, eave - 0.03, -depth],
          [0, ridge, -depth],
          [0, ridge, -0.2],
        ],
        tile
      )
  })
}
// Hollow shoulders and a round lead barrel over a shallow brick arch.
function barrelCap(k: Kit, half: number, eave: number) {
  const neck = 0.36,
    spring = eave + 0.58,
    bright = 'metal:#c4cacc'
  const line: P2[] = [[half, eave + 0.14]]
  for (let i = 0; i <= 5; i++) {
    const t = (i * Math.PI) / 10
    line.push([half - 0.08 - (half - 0.08 - neck) * Math.sin(t), spring - (spring - eave - 0.16) * Math.cos(t)])
  }
  for (const z of [0.03, -0.27]) {
    plane(
      k,
      [
        [-half, eave - 0.02, z],
        [half, eave - 0.02, z],
        [half, line[0][1], z],
        [-half, line[0][1], z],
      ],
      red
    )
    for (let i = 1; i < line.length; i++) {
      const [a, b] = line[i - 1],
        [c, d] = line[i]
      plane(
        k,
        [
          [-a, b, z],
          [a, b, z],
          [c, d, z],
          [-c, d, z],
        ],
        red
      )
    }
  }
  for (const s of both)
    chain(
      k,
      line.map(([x, y]): P2 => [s * x, y]),
      0,
      0.03,
      -0.12,
      0.07,
      0.42,
      bright
    )
  const cap = arc(2 * neck, neck - 0.001, 8)
  for (let i = 1; i < cap.length; i++)
    k.tri(
      [0, spring, 0.06],
      [cap[i][0], spring + cap[i][1], 0.06],
      [cap[i - 1][0], spring + cap[i - 1][1], 0.06],
      sheet(red)
    )
  chain(k, arc(2 * neck, neck - 0.001, 8, 0.05), 0, spring, -0.2, 0.08, 0.66, bright)
  k.box(0, eave - 0.02, 0.05, half * 2 + 0.12, 0.1, 0.14, sooty)
  chain(k, arc(1.24, 0.4, 7), 0, eave + 0.05, 0.05, 0.1, 0.1, sooty)
  k.box(0, eave + 0.5, 0.09, 0.15, 0.32, 0.12, rubbed)
}

function bellCap(k: Kit, half: number, base: number, top: number) {
  const right = bellLine(half, base, half * 0.3, top)
  for (let i = 1; i < right.length; i++) {
    const [a, b] = right[i - 1],
      [c, d] = right[i]
    if (d - b < 0.01) continue
    for (const z of [0, -0.3])
      plane(
        k,
        c < 0.001
          ? [
              [-a, b, z],
              [a, b, z],
              [0, d, z],
            ]
          : [
              [-a, b, z],
              [a, b, z],
              [c, d, z],
              [-c, d, z],
            ],
        red
      )
    for (const s of both)
      plane(
        k,
        [
          [s * a, b, 0.07],
          [s * c, d, 0.07],
          [s * c, d, -0.34],
          [s * a, b, -0.34],
        ],
        sooty
      )
  }
  k.box(0, base + 0.02, 0.02, half * 2 + 0.1, 0.1, 0.16, sooty)
  k.cyl(0, base + (top - base) * 0.62, 0.03, 0.13, 0.13, 0.08, rubbed, 10, Math.PI / 2)
  finial(k, 0, top, -0.14, 0.72)
}

// Two stacks joined by a round arch, as on the roof of Old Hall. One pair
// has a level lintel in its place.
export function stackPair(
  k: Kit,
  a: P2,
  b: P2,
  w: number,
  d: number,
  base: number,
  top: number,
  panel = recessed,
  lintel = false
) {
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () => {
    const span = Math.hypot(b[0] - a[0], b[1] - a[1])
    for (const s of both) stack(k, (s * span) / 2, 0, w, d, base, top, 2, panel)
    if (lintel) {
      k.box(0, top - 0.86, 0, span - w + 0.1, 0.5, d * 0.72, red)
      k.box(0, top - 0.57, 0, span - w + 0.1, 0.1, d * 0.72 + 0.14, sooty)
      return
    }
    const gap = span - w + 0.1,
      crown = top - 0.62,
      spring = crown - 0.34 - gap / 2
    for (const [turn, z] of [
      [0, d * 0.36],
      [Math.PI, d * 0.36],
    ])
      k.at(0, 0, 0, turn, () => {
        spandrel(k, gap, spring, gap / 2 - 0.001, crown, z, red)
        chain(k, arc(gap, gap / 2 - 0.001, 8, 0.1), 0, spring, z, 0.2, 0.06, rubbed)
      })
    const line = arc(gap, gap / 2 - 0.001, 10)
    for (let i = 1; i < line.length; i++) {
      const [p, q] = line[i - 1],
        [r, t] = line[i]
      plane(
        k,
        [
          [p, spring + q, d * 0.36],
          [p, spring + q, -d * 0.36],
          [r, spring + t, -d * 0.36],
          [r, spring + t, d * 0.36],
        ],
        red
      )
    }
    k.box(0, crown + 0.05, 0, gap, 0.12, d * 0.72 + 0.14, sooty)
  })
}

// A continuous course with a dark, weathered top.
export function course(k: Kit, w: number, y: number, h = 0.22, out = 0.15, x = 0) {
  k.box(x, y - h * 0.68, out * 0.28, w + out * 0.8, h * 0.64, out * 0.6 + 0.04, rubbed)
  k.box(x, y - h * 0.18, out * 0.45, w + out * 1.7, h * 0.36, out + 0.04, sooty)
}

// The main string course, dressed with a strip of pale lead.
export function leadCourse(k: Kit, w: number, y: number) {
  course(k, w, y, 0.2, 0.12)
  k.box(0, y + 0.02, 0.06, w + 0.24, 0.045, 0.24, 'metal:#c4cacc')
}

// The brick ranges Buckland and Haywood added at both ends of the gatehouse
// in 1948–50. X0 to X1 and Z0 to Z1 in plan. Two rows of tall white
// casements, a stone band, and a tiled roof with a sunk lead flat.
export function laterRange(k: Kit, x0: number, x1: number, z0: number, z1: number, bays: number, hip: boolean) {
  const eaves = 8.4,
    ridge = 11.65,
    inset = 3.45,
    out = 0.32
  const front = (n: number, w: number) => {
    wall(k, w, footing(k), eaves, later)
    k.box(0, 0.24, 0.01, w, 0.34, 0.06, later)
    k.box(0, 7.58, 0.04, w + 0.12, 0.26, 0.14, 'stone:#e3ddcf')
    k.box(0, 7.73, 0.06, w + 0.16, 0.05, 0.2, 'stone:#d5cfc2')
    k.box(0, eaves - 0.04, 0.13, w + 0.4, 0.13, 0.3, iron)
    for (let i = 0; i < n; i++) {
      const x = w * ((i + 0.5) / n - 0.5)
      light(k, x, 0.92, { w: 1.72, h: 2.5, cols: 4, rows: 5, pair: true, head: 'brick:#cf9c88' })
      light(k, x, 4.72, { w: 1.72, h: 2.08, cols: 4, rows: 4, pair: true, head: 'brick:#cf9c88' })
    }
  }
  side(k, [x0, z0], [x0, z1], (w) => {
    front(bays, w)
    for (let i = 0; i < bays; i++)
      dormer(k, w * ((i + 0.5) / bays - 0.5), 8.72, 2.6, {
        w: 1.4,
        h: 1.05,
        rise: 0.3,
        cols: 4,
        rows: 3,
        pair: true,
      })
  })
  side(k, [x1, z1], [x1, z0], (w) => {
    front(bays, w)
    for (let i = 0; i < bays; i++)
      dormer(k, w * ((i + 0.5) / bays - 0.5), 8.72, 2.6, {
        w: 1.4,
        h: 1.05,
        rise: 0.3,
        cols: 4,
        rows: 3,
        pair: true,
      })
  })
  if (hip) side(k, [x1, z0], [x0, z0], (w) => front(2, w))
  const [a, b] = [x0 - out, x1 + out],
    [c, d] = [x0 + inset, x1 - inset]
  const n = hip ? z0 - out : z0,
    m = hip ? z0 + inset : z0
  const low = eaves - 0.02
  plane(
    k,
    [
      [a, low, n],
      [a, low, z1],
      [c, ridge, z1],
      [c, ridge, m],
    ],
    darkTile
  )
  plane(
    k,
    [
      [b, low, z1],
      [b, low, n],
      [d, ridge, m],
      [d, ridge, z1],
    ],
    darkTile
  )
  if (hip)
    plane(
      k,
      [
        [b, low, n],
        [a, low, n],
        [c, ridge, m],
        [d, ridge, m],
      ],
      darkTile
    )
  // The lead flat sits a little below the ridge that runs around it.
  const well = ridge - 0.65,
    [e, f] = [c + 0.7, d - 0.7],
    o = hip ? m + 0.7 : m
  plane(
    k,
    [
      [c, ridge, m],
      [c, ridge, z1],
      [e, well, z1],
      [e, well, o],
    ],
    darkTile
  )
  plane(
    k,
    [
      [d, ridge, z1],
      [d, ridge, m],
      [f, well, o],
      [f, well, z1],
    ],
    darkTile
  )
  if (hip)
    plane(
      k,
      [
        [d, ridge, m],
        [c, ridge, m],
        [e, well, o],
        [f, well, o],
      ],
      darkTile
    )
  plane(
    k,
    [
      [e, well, o],
      [e, well, z1],
      [f, well, z1],
      [f, well, o],
    ],
    flat
  )
  const cap = '#6d6763'
  k.rod(c, ridge, m, c, ridge, z1, 0.1, cap, 6)
  k.rod(d, ridge, m, d, ridge, z1, 0.1, cap, 6)
  if (hip) {
    k.rod(c, ridge, m, d, ridge, m, 0.1, cap, 6)
    k.rod(a, low, n, c, ridge, m, 0.09, cap, 6)
    k.rod(b, low, n, d, ridge, m, 0.09, cap, 6)
  }
}

const reach = 2.8 // half the centre bay, between the turrets
const bay = 4 // across the flats of each turret
const end = 7.4 // half the length of the block

export function octagon(x: number, z: number, flats: number): P2[] {
  const r = flats / 2 / Math.cos(Math.PI / 8)
  return Array.from({ length: 8 }, (_, i): P2 => {
    const t = ((i * 2 - 5) * Math.PI) / 8
    return [x + r * Math.cos(t), z - r * Math.sin(t)]
  })
}

function moulding(k: Kit, points: P2[], y: number, h: number, out: number) {
  ring(k, points, y - h, y - h * 0.45, out * 0.62, rubbed, out * 0.3)
  ring(k, points, y - h * 0.45, y, out, sooty, out * 0.72)
}

// Eight lead facets in one even grey, on a drum that spreads a little at the
// foot. The hips and seams are thin welts. A flared cap closes the crown.
function dome(k: Kit, x: number, z: number, flats: number, y: number, tall: boolean) {
  const base = octagon(x, z, flats),
    drum = 0.72
  // Weathered lead is dull. A metal finish would mirror the sky and ground.
  const skin = '#9aa4a9',
    welt = '#a9b2b6',
    stained = '#8b9498'
  ring(k, base, y, y + drum, -0.02, stained, -0.12)
  ring(k, base, y + drum - 0.16, y + drum - 0.11, -0.07, skin, -0.09)
  ring(k, base, y + drum, y + drum + 0.07, 0.05, skin, -0.02)
  const n = 11
  const at = (i: number, [u, v]: P2, grow = 0): P3 => {
    const t = (i / n) * 1.36,
      r = 0.98 * Math.cos(t) ** 0.82 + grow
    return [x + (u - x) * r, y + drum + 0.07 + 1.75 * Math.sin(t) ** 0.94, z + (v - z) * r]
  }
  for (let j = 0; j < 8; j++) {
    const p = base[j],
      q = base[(j + 1) % 8],
      mid: P2 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
    for (let i = 1; i <= n; i++) {
      const [a, b, c, d] = [at(i - 1, p), at(i - 1, q), at(i, q), at(i, p)]
      k.tri(a, b, c, skin)
      k.tri(a, c, d, skin)
      k.rod(...at(i - 1, p, 0.004), ...at(i, p, 0.004), 0.026, welt, 5)
      if (i < 9) k.rod(...at(i - 1, mid), ...at(i, mid), 0.01, welt, 4)
    }
    for (const u of [0.2, 0.5, 0.8]) {
      const foot = (f: number): P2 => [
        x + (p[0] + (q[0] - p[0]) * u - x) * f,
        z + (p[1] + (q[1] - p[1]) * u - z) * f,
      ]
      const [c, d] = [foot(1 - 0.03 / flats), foot(1 - 0.2 / flats)]
      k.rod(c[0], y, c[1], d[0], y + drum - 0.14, d[1], 0.01, skin, 4)
    }
  }
  const top = y + drum + 1.74
  k.cyl(x, top + 0.04, z, 0.42, 0.56, 0.24, skin, 8, 0, Math.PI / 8)
  k.cyl(x, top + 0.2, z, 0.56, 0.42, 0.08, skin, 8, 0, Math.PI / 8)
  k.cyl(x, top + 0.29, z, 0.14, 0.58, 0.1, skin, 8, 0, Math.PI / 8)
  if (!tall) return
  // The baluster, flattened ball and vane over the north-east stair.
  const metal = 'metal:#5e6668'
  k.cyl(x, top + 0.42, z, 0.1, 0.17, 0.2, metal, 8)
  k.cyl(x, top + 0.72, z, 0.055, 0.12, 0.44, metal, 8)
  k.ball(x, top + 1.02, z, 0.3, 0.13, 0.3, metal)
  k.rod(x, top + 1.1, z, x, top + 2.35, z, 0.022, iron, 5)
  k.ball(x, top + 1.32, z, 0.06, 0.06, 0.06, iron)
  for (const s of both) {
    k.box(x + s * 0.17, top + 1.62, z, 0.3, 0.022, 0.022, iron)
    k.box(x, top + 1.62, z + s * 0.17, 0.022, 0.022, 0.3, iron)
  }
  k.box(x, top + 1.98, z, 0.62, 0.035, 0.022, iron, 0, 0.6)
  k.box(x + 0.2 * Math.cos(0.6), top + 1.99, z - 0.2 * Math.sin(0.6), 0.24, 0.17, 0.018, iron, 0, 0.6)
}

type Storey = { sill: number; h: number; rise?: number }
function turret(k: Kit, x: number, z: number, storeys: Storey[], cornices: number[], top: number) {
  const points = octagon(x, z, bay)
  for (let i = 0; i < 8; i++) {
    const a = points[i],
      b = points[(i + 1) % 8]
    side(k, a, b, (w) => {
      wall(k, w, footing(k), top, red)
      // Photographs show windows on the outer face and the two canted ones.
      // The returns are plain, and the back is inside the block.
      if (x > 0 ? i < 1 || i > 3 : i < 5) return
      for (const { sill, h, rise } of storeys) {
        light(k, 0, sill, { w: 1.02, h, rise, cols: 3, rows: 6, head: rubbed })
        // The carved keystone on the centre line of each window.
        k.box(0, sill + h + (rise ?? 0) + 0.16, 0.05, 0.2, 0.24, 0.09, rubbed)
      }
      for (const y of cornices)
        for (const s of both) k.box(s * (w / 2 - 0.13), y - 0.5, 0.012, 0.2, 0.34, 0.05, rubbed)
    })
  }
  return points
}

function plainTurret(k: Kit, x: number, z: number) {
  const points = turret(
    k,
    x,
    z,
    [
      { sill: 1.34, h: 2.62, rise: 0.13 },
      { sill: 5.76, h: 2 },
      { sill: 9.16, h: 1.98 },
      { sill: 12.12, h: 1.68 },
    ],
    [4.82, 8.36, 11.72, 14.36],
    14.3
  )
  for (const y of [4.82, 8.36, 11.72]) moulding(k, points, y, 0.26, 0.15)
  for (const y of [1.26, 5.68, 9.08, 12.04]) ring(k, points, y - 0.09, y, 0.055, sooty, 0.03)
  moulding(k, points, 14.36, 0.3, 0.2)
  dome(k, x, z, bay - 0.02, 14.36, false)
}

// The stair turret at the north-east corner stands a storey higher. Its
// windows step between the floors, with a blank wall towards the Walk.
function tallTurret(k: Kit, x: number, z: number) {
  const points = turret(
    k,
    x,
    z,
    [
      { sill: 3.78, h: 2.14 },
      { sill: 7.3, h: 2.12 },
      { sill: 10.66, h: 2.02 },
    ],
    [6.5, 9.94, 14.05],
    15
  )
  for (const y of [6.5, 9.94]) moulding(k, points, y, 0.26, 0.15)
  for (const y of [2.98, 3.7, 7.22, 10.58, 12.98]) ring(k, points, y - 0.1, y, 0.07, sooty, 0.03)
  moulding(k, points, 14.05, 0.3, 0.2)
  points.forEach((a, i) => {
    const b = points[(i + 1) % 8]
    if (i < 5 || i === 7)
      side(k, a, b, (w) => {
        // An oval light with a small oval of glass at the centre.
        for (const [r, d, finish] of [
          [1.32, 0.05, rubbed],
          [1.08, 0.08, white],
          [0.86, 0.1, pane],
        ] as const)
          oval(k, 0, 13.36, 0.32 * r, 0.21 * r, d, finish)
        for (const s of both) {
          k.box(s * 0.19, 13.36, 0.108, 0.16, 0.025, 0.03, white)
          k.box(0, 13.36 + s * 0.13, 0.108, 0.025, 0.1, 0.03, white)
        }
        oval(k, 0, 13.36, 0.115, 0.075, 0.115, white)
        oval(k, 0, 13.36, 0.085, 0.05, 0.12, pane)
        for (const s of both) k.box(s * (w / 2 - 0.13), 13.42, 0.012, 0.22, 0.76, 0.05, rubbed)
      })
    side(k, a, b, (w) => {
      // Scalloped parapet with a fired ball on every corner.
      const line: P2[] = [-0.5, -0.36, -0.3, -0.2, -0.1, 0.1, 0.2, 0.3, 0.36, 0.5].map((u) => {
        const v = Math.min(1, Math.max(0, (Math.abs(u) - 0.1) / 0.26))
        return [u * w, 14.72 + 0.62 * v * v]
      })
      for (let j = 1; j < line.length; j++) {
        const [p, q] = line[j - 1],
          [r, s] = line[j]
        for (const d of [0.02, -0.2])
          plane(
            k,
            [
              [p, 14, d],
              [r, 14, d],
              [r, s, d],
              [p, q, d],
            ],
            red
          )
        plane(
          k,
          [
            [p, q, 0.06],
            [r, s, 0.06],
            [r, s, -0.24],
            [p, q, -0.24],
          ],
          lead
        )
      }
      for (const s of both) k.box(s * (w / 2 - 0.1), 14.68, 0.02, 0.2, 1.32, 0.1, rubbed)
    })
    k.cyl(a[0], 15.42, a[1], 0.07, 0.14, 0.14, '#b0573c', 8)
    k.ball(a[0], 15.6, a[1], 0.15, 0.15, 0.15, '#b0573c')
  })
  dome(k, x, z, bay - 0.66, 14.55, true)
}

export function oval(k: Kit, x: number, y: number, rx: number, ry: number, z: number, finish: string, n = 14) {
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n
    k.tri(
      [x, y, z],
      [x + rx * Math.cos(a), y + ry * Math.sin(a), z],
      [x + rx * Math.cos(b), y + ry * Math.sin(b), z],
      sheet(finish)
    )
  }
}

export const arch = { w: 4.6, spring: 2.55, rise: 1.25 }

// Two orders of round-headed windows over the arch, then an aedicule with
// scrolled sides in front of the tiled slope.
function centre(k: Kit) {
  const w = reach * 2 + 0.7
  const half = arch.w / 2
  const jamb = w / 2 - half
  for (const s of both)
    k.box(s * (half + jamb / 2), (arch.spring + footing(k)) / 2, -0.2, jamb, arch.spring - footing(k), 0.4, red)
  for (const s of both)
    plane(
      k,
      [
        [s * half, arch.spring, 0],
        [(s * w) / 2, arch.spring, 0],
        [(s * w) / 2, 4.62, 0],
        [s * half, 4.62, 0],
      ],
      red
    )
  spandrel(k, arch.w, arch.spring, arch.rise, 4.62, 0, red)
  // Rubbed voussoirs with five raised blocks and a shield on the crown.
  const inner = arc(arch.w, arch.rise, 15),
    outer = arc(arch.w, arch.rise, 15, 0.56)
  for (let i = 1; i < inner.length; i++) {
    const [a, b] = inner[i - 1],
      [c, d] = inner[i],
      [e, f] = outer[i],
      [g, h] = outer[i - 1]
    const y = arch.spring,
      z = 0.09
    plane(
      k,
      [
        [a, y + b, z],
        [c, y + d, z],
        [e, y + f, z],
        [g, y + h, z],
      ],
      rubbed
    )
    plane(
      k,
      [
        [g, y + h, z],
        [e, y + f, z],
        [e, y + f, 0],
        [g, y + h, 0],
      ],
      rubbed
    )
    plane(
      k,
      [
        [a, y + b, -0.4],
        [c, y + d, -0.4],
        [c, y + d, z],
        [a, y + b, z],
      ],
      rubbed
    )
    if (i % 3 !== 2 || i === 8) continue
    const mid: P2 = [(a + e) / 2, (b + f) / 2]
    k.box(mid[0], y + mid[1], 0.08, 0.38, 0.52, 0.12, rubbed, 0, 0, Math.atan2(d - b, c - a))
  }
  const crown = arch.spring + arch.rise
  k.box(0, crown + 0.32, 0.12, 0.44, 0.56, 0.16, rubbed)
  k.ball(0, crown + 0.36, 0.2, 0.2, 0.27, 0.1, rubbed)
  for (const s of both) k.ball(s * 0.2, crown + 0.58, 0.18, 0.09, 0.09, 0.07, rubbed)
  wall(k, w, 4.6, 11.7, red)
  const orders = [-2.36, -0.77, 0.77, 2.36]
  const breakout = (y: number, h: number, out: number) => {
    k.box(0, y - h * 0.72, out * 0.3, w, h * 0.56, out * 0.6 + 0.04, rubbed)
    k.box(0, y - h * 0.22, out * 0.46, w, h * 0.44, out + 0.04, sooty)
    for (const x of orders) {
      k.box(x, y - h * 0.72, out * 0.3 + 0.1, 0.44, h * 0.56, out * 0.6 + 0.1, rubbed)
      k.box(x, y - h * 0.22, out * 0.46 + 0.1, 0.54, h * 0.44, out + 0.1, sooty)
    }
  }
  breakout(4.86, 0.28, 0.17)
  breakout(8.44, 0.28, 0.17)
  breakout(11.78, 0.3, 0.2)
  for (const x of orders) for (const y of [4.46, 8.02, 11.33]) k.box(x, y, 0.06, 0.34, 0.3, 0.13, rubbed)
  for (const [low, sill, spring] of [
    [4.86, 5.66, 7.02],
    [8.44, 9.22, 10.52],
  ]) {
    breakout(sill - 0.04, 0.13, 0.13)
    for (const x of orders) {
      k.box(x, (low + sill - 0.17) / 2, 0.09, 0.4, sill - 0.17 - low, 0.2, rubbed)
      const foot = sill - 0.04,
        head = spring + 0.72
      k.cyl(x, foot + 0.06, 0.13, 0.19, 0.21, 0.13, rubbed, 12)
      k.cyl(x, (foot + head) / 2, 0.13, 0.135, 0.155, head - foot - 0.2, rubbed, 12)
      k.box(x, head - 0.05, 0.12, 0.4, 0.12, 0.28, rubbed)
      for (const s of both) k.cyl(x + s * 0.17, head - 0.14, 0.18, 0.075, 0.075, 0.12, rubbed, 8, Math.PI / 2)
    }
    for (const x of [-1.565, 0, 1.565]) {
      light(k, x, sill, {
        w: 1.06,
        h: spring - sill,
        rise: 0.529,
        fan: true,
        cols: 4,
        rows: 4,
        pair: true,
        head: rubbed,
      })
      k.box(x, spring + 0.72, 0.06, 0.2, 0.26, 0.1, rubbed)
      // Raised tablet with scrolled ends, under each window.
      const y = (low + sill - 0.17) / 2 + 0.02
      k.box(x, y, 0.02, 0.98, 0.4, 0.06, rubbed)
      k.box(x, y, 0.05, 0.78, 0.22, 0.06, rubbed)
      for (const s of both) {
        for (const v of both)
          k.box(x + s * 0.48, y + v * 0.14, 0.05, 0.12, 0.13, 0.07, rubbed, 0, 0, Math.PI / 4)
        k.box(x, y + s * 0.2, 0.05, 0.24, 0.09, 0.08, rubbed)
      }
    }
  }
  for (const s of both) drain(k, s * (reach - 0.16), 0.2, 11.2)
  aedicule(k)
}

function aedicule(k: Kit) {
  const foot = 11.76
  k.box(0, foot + 0.28, -0.12, 4.3, 0.56, 0.36, red)
  k.box(0, foot + 0.6, -0.08, 4.4, 0.08, 0.5, sooty)
  k.box(0, foot + 0.3, 0.07, 0.96, 0.32, 0.06, rubbed)
  for (const s of both) {
    k.box(s * 0.72, foot + 0.28, 0.08, 0.4, 0.56, 0.2, rubbed)
    for (let i = 0; i < 3; i++)
      k.cyl(s * (1.0 + i * 0.12) + s * 0.05, foot + 0.3, 0.08, 0.03, 0.045, 0.4, rubbed, 6)
  }
  const sill = foot + 0.66,
    top = 14.42
  k.box(0, (sill + top) / 2, -0.2, 1.92, top - sill, 0.3, red)
  k.at(0, 0, -0.05, 0, () =>
    light(k, 0, sill + 0.04, {
      w: 0.98,
      h: 1.06,
      rise: 0.489,
      fan: true,
      cols: 4,
      rows: 4,
      pair: true,
      head: rubbed,
    })
  )
  k.box(0, sill + 1.86, 0.02, 0.2, 0.28, 0.14, rubbed)
  for (const s of both) {
    k.cyl(s * 0.72, sill + 0.06, 0.08, 0.16, 0.18, 0.12, rubbed, 12)
    k.cyl(s * 0.72, (sill + top - 0.12) / 2, 0.08, 0.125, 0.14, top - sill - 0.24, rubbed, 12)
    k.box(s * 0.72, top - 0.06, 0.08, 0.36, 0.14, 0.32, rubbed)
    k.box(s * 0.72, top + 0.16, 0.04, 0.42, 0.3, 0.4, rubbed)
    k.box(s * 0.72, top + 0.34, 0.04, 0.54, 0.08, 0.5, sooty)
    // Outer pier, the dark gap beside the window and the falling scroll.
    k.box(s * 1.42, (sill + 14.1) / 2, -0.16, 0.34, 14.1 - sill, 0.36, red)
    k.box(s * 1.42, 14.15, -0.14, 0.44, 0.12, 0.44, sooty)
    k.box(s * 1.1, 13.94, -0.16, 0.36, 0.34, 0.3, red)
    k.at(s * 1.1, 0, 0, 0, () => spandrel(k, 0.3, 13.62, 0.149, 13.82, -0.012, red))
    const line: P2[] = [
      [1.58, 13.72],
      [1.66, 13.42],
      [1.78, 13.18],
      [1.96, 13.02],
      [2.1, 12.98],
    ]
    for (let i = 1; i < line.length; i++) {
      const [a, b] = line[i - 1],
        [c, d] = line[i]
      for (const z of [-0.02, -0.3])
        plane(
          k,
          [
            [s * a, sill, z],
            [s * c, sill, z],
            [s * c, d, z],
            [s * a, b, z],
          ],
          red
        )
      plane(
        k,
        [
          [s * a, b, 0.02],
          [s * c, d, 0.02],
          [s * c, d, -0.34],
          [s * a, b, -0.34],
        ],
        rubbed
      )
    }
    k.cyl(s * 1.94, sill + 0.34, -0.14, 0.3, 0.3, 0.36, red, 16, Math.PI / 2)
    k.cyl(s * 1.94, sill + 0.34, 0.05, 0.15, 0.15, 0.05, rubbed, 10, Math.PI / 2)
    k.ball(s * 1.94, sill + 0.34, 0.09, 0.07, 0.07, 0.04, rubbed)
  }
  k.box(0, top + 0.16, -0.12, 1.1, 0.3, 0.3, red)
  k.box(0, top + 0.12, 0.02, 0.36, 0.22, 0.12, rubbed)
  const base = top + 0.38,
    apex = base + 0.66
  for (const z of [0.1, -0.34]) k.tri([-1, base, z], [1, base, z], [0, apex, z], sheet(red))
  for (const s of both)
    k.box(
      s * 0.5,
      (base + apex) / 2 + 0.04,
      -0.1,
      Math.hypot(1, 0.66) + 0.16,
      0.12,
      0.62,
      sooty,
      0,
      0,
      -s * Math.atan(0.66)
    )
  k.ball(0, base + 0.26, 0.12, 0.2, 0.2, 0.08, rubbed)
}

// Metal of the foliage. The close views show it almost as dark as the bars,
// with a slight grey-green bloom on the edges of the leaves.
const patina = 'enamel:#38403e',
  bloom = 'enamel:#4b5551'

// A tapering spiral of flat bar, clothed on the outside with ragged acanthus
// leaves. Here t runs from 0 at the stem to 1 at the eye.
function scroll(k: Kit, x: number, y: number, r: number, hand: number, start: number, leaves = 3) {
  const turns = leaves ? 1.25 : 1,
    n = leaves ? (r > 0.1 ? 13 : 9) : 6
  const at = (t: number, grow: number, z = 0): P3 => {
    const angle = start + hand * turns * 2 * Math.PI * t,
      d = r * (1 - 0.82 * t) + grow
    return [x + d * Math.cos(angle), y + d * Math.sin(angle), z]
  }
  for (let i = 1; i <= n; i++) {
    const t = (i - 1) / n,
      u = i / n
    const a = 0.013 - 0.005 * t,
      b = 0.013 - 0.005 * u
    k.tri(at(t, a), at(t, -a), at(u, -b), patina)
    k.tri(at(t, a), at(u, -b), at(u, b), patina)
  }
  // Every leaf hugs the curve for a sixth of a turn. Its outer edge is cut
  // into lobes that point along the growth.
  for (let i = 0; i < leaves; i++) {
    const from = 0.02 + i * 0.2,
      reach = 0.19,
      m = 4
    for (let j = 0; j < m; j++) {
      const t = from + (reach * j) / m,
        u = from + (reach * (j + 1)) / m
      const w = r * 0.4 * Math.sin((Math.PI * (j + 0.9)) / (m + 1)) * (1 - i * 0.14)
      const z = 0.008 + 0.012 * (j / m)
      const root = at(t, -0.008, z),
        next = at(u, -0.008, z),
        lobe = at(u + reach / m / 2, w, z + 0.012)
      k.tri(root, next, lobe, j % 2 ? patina : bloom)
      k.tri(root, lobe, at(t + reach / m / 3, w * 0.72, z), patina)
    }
  }
  if (leaves) k.box(x, y, 0, r * 0.34, r * 0.34, 0.035, patina, 0, 0, start)
}

// A free acanthus leaf, lobed on both sides of its rib and nodding at the tip.
function leaf(k: Kit, x: number, y: number, angle: number, l: number, w: number, nod = 0) {
  const m = 4
  const rib = (t: number, side: number, z: number): P3 => {
    const a = angle + nod * t,
      d = l * t
    return [
      x + d * Math.cos(angle + (nod * t) / 2) - side * Math.sin(a),
      y + d * Math.sin(angle + (nod * t) / 2) + side * Math.cos(a),
      z,
    ]
  }
  for (let j = 0; j < m; j++) {
    const t = j / m,
      u = (j + 1) / m,
      half = w * Math.sin((Math.PI * (j + 0.8)) / (m + 0.9))
    for (const s of both) {
      const tip = rib(Math.min(1, u + 0.1), s * half, 0.016)
      k.tri(rib(t, 0, 0.026), rib(u, 0, 0.026), tip, s > 0 ? bloom : patina)
      k.tri(rib(t, 0, 0.026), tip, rib(t + 0.07, s * half * 0.62, 0.012), patina)
    }
  }
}

// A stem of round bar between two scrolls, bowed to one side.
function stem(k: Kit, [a, b]: P2, [c, d]: P2, bow: number, thick = 0.018) {
  const l = Math.hypot(c - a, d - b),
    n = 6
  const line = Array.from({ length: n + 1 }, (_, i): P2 => {
    const t = i / n,
      q = 4 * bow * t * (1 - t)
    return [a + (c - a) * t - ((d - b) / l) * q, b + (d - b) * t + ((c - a) / l) * q]
  })
  chain(k, line, 0, 0, 0, thick, 0.022, patina)
}

// An egg-shaped memorial shield with a roped edge and a raised inner panel.
// The Latin round the rim is left out, being too small to read from the drive.
// https://commons.wikimedia.org/wiki/File:Gates_detail_at_Newnham_College.jpg (9 March 2017)
function shield(k: Kit, x: number, y: number) {
  const line = (grow: number): P2[] =>
    Array.from({ length: 18 }, (_, i): P2 => {
      const t = (i * Math.PI) / 9,
        c = Math.cos(t)
      // Broad at the head and narrow at the foot.
      const r = 0.218 + 0.098 * c - grow
      return [x + r * Math.sin(t), y + (0.345 - grow) * c]
    })
  const plate = (points: P2[], z: number, finish: string) => {
    for (let i = 0; i < points.length; i++) {
      const [a, b] = points[i],
        [c, d] = points[(i + 1) % points.length]
      k.tri([x, y, z], [c, d, z], [a, b, z], finish)
    }
  }
  const rim = line(0)
  for (const z of [-0.02, 0.02]) plate(rim, z, '#414a47')
  for (let i = 0; i < rim.length; i++) {
    const [a, b] = rim[i],
      [c, d] = rim[(i + 1) % rim.length]
    k.box(
      (a + c) / 2,
      (b + d) / 2,
      0,
      Math.hypot(c - a, d - b) + 0.008,
      0.022,
      0.06,
      patina,
      0,
      0,
      Math.atan2(d - b, c - a)
    )
  }
  const relief = '#5b6662'
  plate(line(0.064), 0.03, relief)
  plate(line(0.072), 0.034, '#39413f')
  // An arched band at the head and a straight one across the middle, each
  // with a spray of leaves below.
  chain(k, arc(0.24, 0.07, 5), x, y + 0.11, 0.036, 0.045, 0.016, relief)
  k.box(x, y - 0.045, 0.036, 0.23, 0.05, 0.02, relief)
  for (const [foot, l, n] of [
    [-0.015, 0.11, 2],
    [-0.21, 0.11, 1],
  ])
    for (let i = -n; i <= n; i++) {
      const t = i * 0.5
      k.box(
        x + Math.sin(t) * l * 0.6,
        y + foot + Math.cos(t) * l * 0.6,
        0.036,
        0.024,
        l,
        0.012,
        relief,
        0,
        0,
        -t
      )
    }
}

// The middle of a row of places.
const u0 = (us: number[]) => (us[0] + us[us.length - 1]) / 2

// Champneys' gates of 1893–94, made by Thomas Elsey in memory of Anne
// Clough. One account calls them bronze and another wrought iron. They fill
// the whole arch and stay shut, as they do for the public.
// https://www.countrylife.co.uk/architecture/arhictecture-for-education-newnham-college-cambridge-university-227288
export function gates(k: Kit) {
  const half = arch.w / 2 - 0.03
  const r = (half * half + arch.rise * arch.rise) / (2 * arch.rise)
  const head = (x: number) => arch.spring + arch.rise - r + Math.sqrt(r * r - x * x) - 0.03
  const post = 1.29
  const bar = (x: number, low: number, high: number, w = 0.03) =>
    k.box(x, (low + high) / 2, 0, w, high - low, 0.045, iron)
  const rail = (x: number, y: number, w: number, h = 0.035) => k.box(x, y, 0, w, h, 0.045, iron)
  chain(k, arc(arch.w - 0.06, arch.rise, 14), 0, arch.spring - 0.02, 0, 0.05, 0.06, iron)
  bar(0, 0.05, head(0), 0.075)
  rail(0, 2.66, post * 2)
  rail(0, 2.48, post * 2)
  for (const s of both) {
    k.box(s * post, head(post) / 2, 0, 0.085, head(post), 0.09, iron)
    bar(s * half, 0.05, arch.spring, 0.045)
    for (const x of [0.055, 0.215, 1.06, 1.225]) bar(s * x, 0.06, 2.66)
    for (const y of [0.08, 0.27, 0.95, 1.12]) rail((s * post) / 2, y, post)
    const side = (post + half) / 2,
      span = half - post
    bar(s * (post + 0.09), 0.06, 2.12)
    for (const y of [0.08, 0.27, 0.95, 1.12, 2.12, 2.3]) rail(s * side, y, span)
    k.box(s * (half - 0.14), 1.035, 0.01, 0.17, 0.17, 0.07, iron)
    k.box(s * 0.12, 1.035, 0.01, 0.16, 0.17, 0.07, iron)
    const at = (u: number, v: number): P2 => [s * u, v]
    const curl = (u: number, v: number, size: number, hand: number, start: number, leaves = 3) =>
      scroll(k, s * u, v, size, s * hand, s > 0 ? start : Math.PI - start, leaves)
    const spray = (u: number, v: number, angle: number, l: number, w = l * 0.3, nod = 0) =>
      leaf(k, s * u, v, s > 0 ? angle : Math.PI - angle, l, w, s * nod)
    const up = Math.PI / 2
    // Sunflowers climbing the narrow strips beside the leaves, each on a
    // pair of sepals between four small tendrils.
    for (const u of [0.135, 1.142])
      for (const v of [0.42, 0.77, 1.3, 1.63, 1.96, 2.29]) {
        k.cyl(s * u, v, 0, 0.054, 0.054, 0.045, patina, 10, up)
        k.cyl(s * u, v, 0.024, 0.032, 0.036, 0.014, bloom, 8, up)
        for (const t of both) {
          spray(u, v - 0.115, up - t * 0.85, 0.1, 0.028, t * 0.5)
          for (const y of both) curl(u + t * 0.034, v + 0.158 + y * 0.034, 0.032, t * y, 0, 0)
        }
      }
    // Narrow friezes between the rails.
    for (const [v, us, size] of [
      [2.57, [0.32, 0.47, 0.8, 0.95], 0.068],
      [1.035, [0.3, 0.46, 0.8, 0.97], 0.066],
      [0.175, [0.3, 0.46, 0.8, 0.97], 0.07],
      [2.21, [1.43, 1.6, 1.98, 2.15], 0.068],
      [1.035, [1.45, 1.61, 1.95], 0.066],
      [0.175, [1.43, 1.6, 1.98, 2.15], 0.07],
    ] as [number, number[], number][]) {
      us.forEach((u, i) => curl(u, v, size, i % 2 ? 1 : -1, i % 2 ? 0 : Math.PI))
      const mid = u0(us)
      for (const t of both) spray(mid, v - 0.05, up - t * 1.05, 0.13, 0.036, t * 0.5)
    }
    // Upper panel of each leaf. Two plumes beside the arms, and foliage
    // that rises on both sides of the shield.
    const c = 0.638
    for (const t of both) {
      const put = (u: number, v: number, size: number, hand: number, start: number, leaves = 3) =>
        curl(c + t * u, v, size, t * hand, t > 0 ? start : Math.PI - start, leaves)
      const fan = (u: number, v: number, angle: number, l: number, w = l * 0.3, nod = 0) =>
        spray(c + t * u, v, t > 0 ? angle : Math.PI - angle, l, w, t * nod)
      const tie = (u0: number, v0: number, u1: number, v1: number, bow: number) =>
        stem(k, at(c + t * u0, v0), at(c + t * u1, v1), s * t * bow)
      fan(0.13, 2.16, 1.25, 0.3, 0.07, -0.3)
      put(0.3, 2.36, 0.085, -1, Math.PI)
      put(0.29, 2.13, 0.08, 1, -up)
      put(0.31, 1.92, 0.095, -1, up)
      put(0.32, 1.68, 0.085, 1, -up)
      put(0.31, 1.45, 0.095, -1, up)
      put(0.13, 1.27, 0.09, 1, up)
      put(0.32, 1.24, 0.08, -1, 0)
      tie(0.05, 1.16, 0.36, 1.62, -0.1)
      tie(0.39, 1.5, 0.38, 2.4, 0.05)
      fan(0.2, 1.36, 0.5, 0.17, 0.05, 0.6)
      fan(0.24, 1.5, 1.9, 0.16, 0.045, -0.5)
      fan(0.3, 1.99, 2.4, 0.15, 0.045, 0.5)
      fan(0.12, 2.42, 0.3, 0.16, 0.04, -0.6)
      fan(0.38, 1.76, 1.8, 0.13, 0.04, 0.5)
      // Lower panel, about a torch on the centre line.
      put(0.29, 0.81, 0.09, -1, up)
      put(0.13, 0.63, 0.1, 1, -up)
      put(0.31, 0.55, 0.095, -1, up)
      put(0.16, 0.37, 0.085, 1, -up)
      put(0.32, 0.32, 0.085, -1, Math.PI)
      tie(0.02, 0.3, 0.36, 0.7, 0.1)
      tie(0.02, 0.5, 0.2, 0.86, -0.05)
      fan(0.05, 0.72, 1, 0.19, 0.055, -0.7)
      fan(0.03, 0.3, 0.6, 0.17, 0.05, 0.6)
      fan(0.22, 0.47, 2, 0.14, 0.04, -0.6)
      fan(0.4, 0.44, 1.9, 0.13, 0.036, 0.4)
      fan(0.2, 0.88, -0.3, 0.12, 0.036, -0.5)
    }
    k.box(s * c, 0.55, 0, 0.022, 0.62, 0.03, patina)
    k.cyl(s * c, 0.7, 0, 0.036, 0.014, 0.16, patina, 8)
    k.cyl(s * c, 0.82, 0, 0.004, 0.036, 0.1, patina, 8)
    k.box(s * c, 1.27, 0, 0.026, 0.26, 0.03, patina)
    // Side gates, each about a sunflower.
    for (const t of both) {
      const put = (u: number, v: number, size: number, hand: number, start: number) =>
        curl(side + t * u, v, size, t * hand, t > 0 ? start : Math.PI - start)
      const fan = (u: number, v: number, angle: number, l: number, w = l * 0.3, nod = 0) =>
        spray(side + t * u, v, t > 0 ? angle : Math.PI - angle, l, w, t * nod)
      const tie = (u0: number, v0: number, u1: number, v1: number, bow: number) =>
        stem(k, at(side + t * u0, v0), at(side + t * u1, v1), s * t * bow)
      put(0.33, 1.95, 0.095, -1, up)
      put(0.13, 1.92, 0.085, 1, -up)
      put(0.29, 1.68, 0.095, 1, -up)
      put(0.31, 1.44, 0.1, -1, up)
      put(0.13, 1.31, 0.09, 1, up)
      put(0.32, 1.22, 0.075, -1, 0)
      tie(0.01, 1.2, 0.4, 1.76, -0.12)
      tie(0.04, 1.5, 0.22, 1.98, 0.08)
      fan(0.02, 1.46, 0.95, 0.2, 0.055, 0.5)
      fan(0.02, 1.98, 0.2, 0.18, 0.045, -0.6)
      fan(0.17, 1.52, 2.2, 0.14, 0.042, -0.5)
      fan(0.4, 1.56, 2, 0.14, 0.04, 0.5)
      put(0.33, 0.81, 0.09, -1, up)
      put(0.14, 0.73, 0.09, 1, -up)
      put(0.31, 0.56, 0.095, 1, -up)
      put(0.15, 0.47, 0.09, -1, up)
      put(0.32, 0.32, 0.085, -1, Math.PI)
      tie(0.01, 0.28, 0.38, 0.68, 0.1)
      fan(0.02, 0.3, 0.7, 0.17, 0.05, 0.6)
      fan(0.02, 0.56, 1.1, 0.17, 0.05, -0.6)
      fan(0.24, 0.42, 2, 0.13, 0.038, -0.5)
    }
    k.box(s * side, 0.57, 0, 0.022, 0.7, 0.03, patina)
    k.box(s * side, 1.38, 0, 0.022, 0.46, 0.03, patina)
    k.cyl(s * side, 1.68, 0, 0.06, 0.06, 0.05, patina, 10, up)
    k.cyl(s * side, 1.68, 0.03, 0.036, 0.04, 0.014, bloom, 8, up)
    // Branches and leaves fill the head of the arch.
    for (const [u, v, size, hand, start] of [
      [0.16, 2.84, 0.11, -1, 0],
      [0.18, 3.13, 0.1, 1, up],
      [0.36, 3.33, 0.12, -1, up],
      [0.4, 2.98, 0.12, 1, Math.PI],
      [0.62, 3.26, 0.12, 1, 0],
      [0.66, 2.87, 0.13, -1, up],
      [0.84, 3.1, 0.13, -1, up],
      [0.93, 2.82, 0.11, 1, 0],
      [1.08, 3.22, 0.09, 1, Math.PI],
      [1.12, 2.95, 0.08, -1, up],
      [1.43, 2.52, 0.12, -1, up],
      [1.42, 2.82, 0.12, 1, 0],
      [1.42, 3.12, 0.1, -1, up],
      [1.63, 2.95, 0.1, 1, Math.PI],
      [1.72, 2.62, 0.13, -1, 0],
      [1.86, 2.84, 0.085, 1, up],
      [2.0, 2.5, 0.11, 1, Math.PI],
    ])
      curl(u, v, size, hand, start)
    for (const [u, v] of [
      [0.1, 3.58],
      [0.23, 3.6],
      [0.4, 3.55],
      [0.53, 3.52],
      [0.72, 3.46],
      [0.84, 3.38],
      [1.0, 3.4],
    ])
      curl(u, v, 0.05, u % 0.3 > 0.15 ? 1 : -1, up, 0)
    for (const [u, v, angle, l, nod] of [
      [0.08, 2.96, 0.9, 0.2, -0.5],
      [0.26, 2.76, 0.3, 0.2, 0.6],
      [0.3, 3.1, 0.6, 0.21, 0.5],
      [0.48, 3.12, 1, 0.2, -0.6],
      [0.5, 2.76, 0.9, 0.2, 0.5],
      [0.74, 2.98, 0.5, 0.2, 0.7],
      [0.78, 2.76, 0.1, 0.17, 0.5],
      [0.98, 2.98, 1.2, 0.2, -0.5],
      [1.05, 2.74, 0.5, 0.16, 0.6],
      [0.2, 3.38, 0.8, 0.17, -0.6],
      [0.7, 3.38, -0.4, 0.17, 0.6],
      [1.36, 2.96, 0.9, 0.17, -0.5],
      [1.54, 2.44, 0.6, 0.2, 0.5],
      [1.54, 2.76, 0.7, 0.2, -0.5],
      [1.5, 3.02, 1.2, 0.16, -0.6],
      [1.84, 2.45, 0.8, 0.18, 0.5],
      [1.8, 2.74, -0.2, 0.17, 0.6],
      [2.06, 2.36, 0.6, 0.12, 0.6],
    ])
      spray(u, v, angle, l, l * 0.3, nod)
    for (const [p, q, bow] of [
      [[0.06, 2.72], [0.5, 3.3], 0.12],
      [[0.5, 2.72], [0.96, 3.2], -0.12],
      [[0.94, 2.72], [1.16, 3.3], 0.06],
      [[0.08, 3.3], [0.62, 3.48], 0.05],
      [[1.34, 2.36], [1.66, 3.06], -0.12],
      [[1.7, 2.36], [2.0, 2.76], 0.09],
    ] as [P2, P2, number][])
      stem(k, at(...p), at(...q), s * bow)
    const x = s * 0.638
    shield(k, x, 1.74)
    // The arms are a small enamel lozenge, quartered in blue, red and gold.
    for (const [u, v, tone] of [
      [0, 0.05, '#cfa24a'],
      [0, -0.05, '#b7bcc4'],
      [-0.05, 0, '#3a62a8'],
      [0.05, 0, '#b23a34'],
    ] as const)
      k.box(x + u, 2.24 + v, 0.02, 0.068, 0.068, 0.05, tone, 0, 0, Math.PI / 4)
  }
}

function passage(k: Kit, west: number, east: number) {
  const half = arch.w / 2,
    line = arc(arch.w, arch.rise, 10)
  const mid = (west + east) / 2,
    l = east - west
  for (const s of both)
    k.box(mid, (arch.spring + footing(k)) / 2, s * (half + 0.12), l - 0.7, arch.spring - footing(k), 0.24, red)
  // A plastered vault between three brick ribs.
  for (let i = 1; i < line.length; i++) {
    const [a, b] = line[i - 1],
      [c, d] = line[i],
      y = arch.spring + 0.02
    plane(
      k,
      [
        [west + 0.3, y + b, a],
        [east - 0.3, y + b, a],
        [east - 0.3, y + d, c],
        [west + 0.3, y + d, c],
      ],
      'plaster:#e6dfd0'
    )
    for (const t of [0.24, 0.5, 0.76]) {
      const x = west + l * t
      k.box(
        x,
        y + (b + d) / 2 - 0.05,
        (a + c) / 2,
        0.34,
        0.1,
        Math.hypot(c - a, d - b) + 0.05,
        rubbed,
        -Math.atan2(d - b, c - a)
      )
    }
  }
  if (k.scope !== 'building')
    terrain(k, () => {
      const y = 0.028
      plane(
        k,
        [
          [west - 0.75, y, half],
          [east + 0.5, y, half],
          [east + 0.5, y, -half],
          [west - 0.75, y, -half],
        ],
        'setts:#b9b2aa'
      )
    })
}

// The attic behind the turrets: a flared slope of hung tiles, white eaves
// and a steep pantiled roof with a short ridge along the building.
function roofs(k: Kit, west: number, east: number, w: number, e: number) {
  const foot = 11.62,
    kick = 12.12,
    high = 14.24
  const [x0, x1] = [-6.1, 4.65],
    z = 6.45,
    inner = 4.7
  const strip = (outer: number, top: number, a: number, b: number, c: number, d: number, dir: number) => {
    // One face of the slope, with its kicked foot, between two plan lines.
    const knee = outer - dir * 0.42
    plane(
      k,
      [
        [outer, foot, a],
        [outer, foot, b],
        [knee, kick, b - Math.sign(b) * (Math.abs(b) > inner ? 0.42 : 0)],
        [knee, kick, a - Math.sign(a) * (Math.abs(a) > inner ? 0.42 : 0)],
      ],
      tile
    )
    plane(
      k,
      [
        [knee, kick, a - Math.sign(a) * (Math.abs(a) > inner ? 0.42 : 0)],
        [knee, kick, b - Math.sign(b) * (Math.abs(b) > inner ? 0.42 : 0)],
        [top, high, d],
        [top, high, c],
      ],
      tile
    )
  }
  const long = end + 0.26
  for (const [outer, top, wallLine, dir] of [
    [w - 0.26, x0, west, -1],
    [e + 0.26, x1, east, 1],
  ]) {
    strip(outer, top, -long, -inner, -z, -inner, dir)
    strip(outer, top, inner, long, inner, z, dir)
    const centreFoot = wallLine + dir * -0.05,
      flat = Math.abs(centreFoot) > Math.abs(top) ? centreFoot : top + dir * 0.1
    plane(
      k,
      [
        [flat, foot, -inner],
        [flat, foot, inner],
        [top, high, inner],
        [top, high, -inner],
      ],
      tile
    )
  }
  for (const s of both) {
    const o = s * long,
      n = s * (long - 0.42)
    plane(
      k,
      [
        [w - 0.26, foot, o],
        [e + 0.26, foot, o],
        [e - 0.16, kick, n],
        [w + 0.16, kick, n],
      ],
      tile
    )
    plane(
      k,
      [
        [w + 0.16, kick, n],
        [e - 0.16, kick, n],
        [x1, high, s * z],
        [x0, high, s * z],
      ],
      tile
    )
    k.box((w + e) / 2, foot - 0.12, s * (end + 0.08), e - w + 0.36, 0.24, 0.24, rubbed)
  }
  for (const x of [w, e])
    for (const s of both) k.box(x + Math.sign(x) * 0.08, foot - 0.12, s * (end - 0.6), 0.24, 0.24, 1.5, rubbed)
  const cx = (x0 + x1) / 2
  k.box(cx, high + 0.1, 0, x1 - x0 + 0.44, 0.24, z * 2 + 0.44, white)
  k.box(cx, high + 0.25, 0, x1 - x0 + 0.66, 0.1, z * 2 + 0.66, white)
  k.box(cx, high + 0.33, 0, x1 - x0 + 0.78, 0.08, z * 2 + 0.78, iron)
  const [a, b, c] = [x0 - 0.36, x1 + 0.36, z + 0.36],
    low = high + 0.36,
    top = 17.6,
    ridge = 2.3
  plane(
    k,
    [
      [a, low, -c],
      [a, low, c],
      [cx, top, ridge],
      [cx, top, -ridge],
    ],
    pantile
  )
  plane(
    k,
    [
      [b, low, c],
      [b, low, -c],
      [cx, top, -ridge],
      [cx, top, ridge],
    ],
    pantile
  )
  plane(
    k,
    [
      [a, low, c],
      [b, low, c],
      [cx, top, ridge],
    ],
    pantile
  )
  plane(
    k,
    [
      [b, low, -c],
      [a, low, -c],
      [cx, top, -ridge],
    ],
    pantile
  )
  // Rolls of the pantiles, and half-round tiles on the hips and ridge.
  const roll = '#b4553b'
  for (let i = -16; i <= 16; i++) {
    const v = (i * c) / 16.4,
      over = Math.max(0, Math.abs(v) - ridge) / (c - ridge),
      t = 1 - over
    for (const u of [a, b])
      if (t > 0.05) k.rod(u, low, v, u + (cx - u) * t, low + (top - low) * t, v, 0.05, roll, 4)
  }
  for (let i = -13; i <= 13; i++) {
    const u = (i * (b - a)) / 2 / 13.4,
      t = 1 - Math.abs(u) / ((b - a) / 2)
    for (const s of both)
      if (t > 0.05)
        k.rod(cx + u, low, s * c, cx + u, low + (top - low) * t, s * (c + (ridge - c) * t), 0.05, roll, 4)
  }
  k.rod(cx, top, -ridge, cx, top, ridge, 0.13, roll, 6)
  for (const s of both) for (const u of [a, b]) k.rod(u, low, s * c, cx, top, s * ridge, 0.12, roll, 6)
  return cx
}

export function gatehouse(k: Kit) {
  const west = -6.3,
    east = 5.8 // walls of the centre bay
  const w = -7.1,
    e = 5.5 // walls of the block at its corners
  const line = reach + bay / 2
  passage(k, west, east)
  side(k, [east, 3.15], [east, -3.15], () => {
    centre(k)
    k.at(0, 0, -0.44, 0, () => gates(k))
  })
  side(k, [west, -3.15], [west, 3.15], () => centre(k))
  plainTurret(k, 6.05, line)
  tallTurret(k, 6.05, -line)
  for (const s of both) plainTurret(k, -6.6, s * line)
  // Corners outside the turrets, and the walls above the lower ranges.
  for (const s of both) {
    for (const [x, dir] of [
      [w, -1],
      [e, 1],
    ])
      k.box(x - dir * 0.14, (11.6 + footing(k)) / 2, s * (end - 1.2), 0.28, 11.6 - footing(k), 2.4, red)
    k.box((w + e) / 2, (11.6 + footing(k)) / 2, s * (end - 0.14), e - w, 11.6 - footing(k), 0.28, red)
  }
  const cx = roofs(k, west, east, w, e)
  // The pairs of tall flues stand against both ends of the block.
  for (const s of both)
    for (const x of [-1.75, 1.85]) {
      stack(k, x, s * (end + 0.1), 1.35, 1, 7.6, 18.72, 3)
      k.box(x, 11.9, s * (end - 0.02), 1.9, 1.5, 1.05, red)
    }
  stack(k, cx + 0.35, -2.62, 1.25, 1.15, 15.6, 19.05, 3)
  // A white sash looks north and south from the tiled slope.
  for (const s of both)
    k.at(-4.75, 0, s * (end - 0.18), s > 0 ? 0 : Math.PI, () => {
      k.box(0, 13.16, -0.62, 1.22, 2.2, 1.2, lead)
      k.box(0, 13.16, 0, 1.3, 2.2, 0.1, white)
      k.box(0, 14.3, 0.02, 1.62, 0.24, 0.42, white)
      k.at(0, 0, 0.04, 0, () => light(k, 0, 12.22, { w: 1.02, h: 1.86, cols: 4, rows: 6 }))
    })
  // A dark plaque on the blank foot of the stair turret, and a notice low on
  // the turret across the arch. The lettering cannot be read with certainty,
  // so short marks stand for the lines and nothing is spelled out.
  const notice = (i: number, z: number, y: number, w: number, h: number, lines: P3[]) => {
    const [a, b] = octagon(6.05, z, bay).slice(i, i + 2)
    side(k, a, b, () => {
      k.box(0, y, 0.02, w, h, 0.05, '#17191c')
      lines.forEach(([v, length, height], n) => {
        for (let u = -length / 2, j = 0; u < length / 2 - 0.01; j++) {
          const word = Math.min(0.045 + 0.022 * ((j * 5 + n * 3) % 4), length / 2 - u)
          k.box(u + word / 2, y + v, 0.046, word, height, 0.002, '#aeaca5')
          u += word + 0.018
        }
      })
    })
  }
  notice(1, -line, 1.62, 0.52, 0.37, [
    [0.133, 0.45, 0.026],
    [0.067, 0.42, 0.011],
    [0.024, 0.48, 0.011],
    [-0.054, 0.46, 0.011],
    [-0.094, 0.32, 0.011],
    [-0.139, 0.38, 0.011],
  ])
  notice(3, line, 0.97, 0.62, 0.3, [
    [0.112, 0.34, 0.014],
    [0.045, 0.45, 0.024],
    [-0.02, 0.48, 0.024],
    [-0.088, 0.22, 0.016],
  ])
}
