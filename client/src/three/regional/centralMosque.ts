import type { Kit } from '../kit'

type Point = [number, number, number]
export const gault = 'portland:#faeabe'
export const cream = 'portland:#f4deae'
export const frame = 'metal:#53473b'
const oak = '#e3b679'
const edge = '#bf9059'
const brass = 'metal:#efbb54'

function quad(k: Kit, a: Point, b: Point, c: Point, d: Point, tint: string) {
  // Return the exposed masonry over the window reveals and parapet
  // steps. The edge is in the XY plane and extruded through the wall.
  if (tint === cream && b[2] !== c[2]) {
    const len = Math.hypot(a[0] - b[0], a[1] - b[1])
    k.tri(a, b, c, tint, [
      [0, a[2]],
      [len, b[2]],
      [len, c[2]],
    ])
    k.tri(a, c, d, tint, [
      [0, a[2]],
      [len, c[2]],
      [0, d[2]],
    ])
    return
  }
  k.tri(a, b, c, tint)
  k.tri(a, c, d, tint)
}

// Project the square and octagon grid down into sprung arches. Each pair
// of glulam blades crosses its neighbours before meeting the next bay. The
// section rotates from vertical in the trunk to horizontal under the roof.
function blade(side: number, steps: number) {
  const profile: Point[][] = []
  for (let j = -1; j <= steps; j++) {
    const angle = (Math.max(j, 0) * Math.PI) / (2 * steps),
      c = Math.cos(angle),
      s = Math.sin(angle)
    const x = 0.299 + 3.751 * (1 - c)
    const y = j < 0 ? -0.04 : 1.04 + 4.985 * s
    const t = 1 - c
    const z = side * (0.06 + 1.617 * (t * t * (3 - 2 * t) + 0.47 * t * c * c))
    const point = (d: number, u: number): Point => [x + d * c, y - d * s, z + u]
    profile.push([point(-0.083, -0.053), point(0.083, -0.053), point(0.083, 0.053), point(-0.083, 0.053)])
  }
  return { side, profile }
}

// Every arm has the same section. Reuse the swept profiles at all
// eight rotations and all four public rooflights.
const frontArms = [blade(-1, 6), blade(1, 6)]
const rearArms = [blade(0, 4)]

function branch(k: Kit, { side, profile }: ReturnType<typeof blade>) {
  for (let j = 1; j < profile.length; j++) {
    const tail = profile[j - 1],
      next = profile[j]
    for (let i = 0; i < 4; i++) {
      if (j <= 2 && ((side === 1 && i === 0) || (side === -1 && i === 2))) continue
      if (j >= 4 && i === 3) continue // top of the blade faces into the ceiling
      const n = (i + 1) % 4
      quad(k, tail[i], next[i], next[n], tail[n], i % 2 === 0 ? oak : edge)
    }
  }
}

// Portico rooflights. The shallow white drum is seen through a gap
// between the ribs. The suspended inner ring has an open centre.
function ring(k: Kit, r: number, y: number, thick: number, colour: string, lip = 0) {
  const point = (i: number, radius: number, up = 0): Point => [
    radius * Math.cos((i * Math.PI) / 10),
    y + up,
    radius * Math.sin((i * Math.PI) / 10),
  ]
  for (let i = 0; i < 20; i++) {
    const p = point(i, r),
      q = point(i + 1, r)
    quad(k, p, q, point(i + 1, r - thick), point(i, r - thick), colour)
    if (lip) quad(k, p, q, point(i + 1, r, lip), point(i, r, lip), '#f5f1e5')
  }
}

// White slats frame each skylight. In the four public bays the
// soffit actually recedes into the roof. The opaque square glass covers
// on top of the atrium are still seen from a distance.
function rooflight(k: Kit, rear: boolean) {
  const sides = 20
  const sky = '!#d9f4fc'
  const point = (i: number, r: number, y: number): Point => {
    const a = (2 * (i + 0.5) * Math.PI) / sides
    return [r * Math.cos(a), y, r * Math.sin(a)]
  }
  const corner = (i: number) => {
    const a = (2 * (i + 0.5) * Math.PI) / sides
    return point(i, 4.05 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))), 6.095)
  }
  if (rear) {
    for (let i = 0; i < sides; i++) k.tri([0, 6.078, 0], point(i, 1.54, 6.078), point(i + 1, 1.54, 6.078), sky)
    return
  }
  for (let i = 0; i < sides; i++) {
    const p = point(i, 1.54, 6.095),
      q = point(i + 1, 1.54, 6.095)
    const a = point(i, 1.54, 6.715),
      b = point(i + 1, 1.54, 6.715)
    quad(k, p, q, corner(i + 1), corner(i), '#d5d1c8')
    quad(k, p, q, b, a, '#e5efeb')
    k.tri(a, b, [0, 6.715, 0], sky)
  }
  for (let j = -6; j <= 6; j++) {
    const x = j * 0.613
    const end = Math.abs(x) < 1.6 ? Math.sqrt(1.598 ** 2 - x * x) : 0
    const p = (d: number, z: number): Point => [x + d, 6.082, z]
    const slat = (a: number, b: number) =>
      quad(k, p(-0.056, a), p(0.056, a), p(0.056, b), p(-0.056, b), '#f3efe6')
    if (!end) slat(-4.05, 4.05)
    else {
      slat(-end, -4.05)
      slat(end, 4.05)
    }
  }
  ring(k, 1.595, 6.068, 0.103, '#beb9ae')
  ring(k, 1.418, 5.54, 0.104, '#f0eedb', 0.078)
  for (const s of [-1, 1]) k.box(s * 1.381, 6.141, 0, 0.016, 1.134, 0.016, frame)
}

export function timberTree(k: Kit, rear = false) {
  for (let arm = 0; arm < 8; arm++) {
    const a = (arm * Math.PI) / 4
    k.at(0, 0, 0, a, () => {
      for (const profile of rear ? rearArms : frontArms) branch(k, profile)
      // The crossing straight members end at the edge beams.
      k.box(2.861, 6.035, 0, 0.111, 0.182, 5.722, edge)
    })
  }
  for (const z of [-3.975, 3.975]) k.box(0, 6.01, z, 8.082, 0.203, 0.163, oak)
  k.box(-3.989, 6.019, 0, 0.14, 0.209, 8.031, oak)
  k.cyl(0, 0.043, 0, 0.418, 0.418, 0.085, '#b8a28a', 8)
  rooflight(k, rear)
}

// Small gold-toned perforated screens inside the entrance arcade.
// Four by five traceried cells. The bright punched backing is set
// inside a narrow dark border as in the press pack, p. 43.
export function lattice(k: Kit, x: number) {
  const y = 1.705,
    w = 1.164,
    h = 1.253
  const p = (i: number, j: number, z = 0.116): Point => [x + w * (i / 4 - 0.5), y + h * (j / 5 - 0.5), z]
  k.box(x, y, 0.043, w + 0.173, h + 0.167, 0.092, cream)
  k.box(x, y, 0.081, w + 0.085, h + 0.081, 0.041, frame)
  const tint = 'perforated:#ffdf94'
  k.tri(p(0, 0), p(4, 0), p(4, 5), tint, [
    [0, 0],
    [45 / 19, 0],
    [45 / 19, 53 / 23],
  ])
  k.tri(p(0, 0), p(4, 5), p(0, 5), tint, [
    [0, 0],
    [45 / 19, 53 / 23],
    [0, 53 / 23],
  ])
  for (let i = 0; i < 4; i++) {
    for (let j = 0; j < 5; j++) {
      const u = i + 0.5,
        v = j + 0.5
      // Dark lozenges behind paired, interlocking gilt strips.
      quad(
        k,
        p(i + 0.039, v, 0.125),
        p(u, j + 0.027, 0.125),
        p(i + 0.961, v, 0.125),
        p(u, j + 0.973, 0.125),
        'metal:#796749'
      )
      for (const s of [-1, 1]) {
        const z = 0.135 + s * 0.004
        quad(
          k,
          p(u - 0.356, v - 0.244 * s, z),
          p(u - 0.235, v - 0.367 * s, z),
          p(u + 0.356, v + 0.244 * s, z),
          p(u + 0.235, v + 0.367 * s, z),
          '#ecc37f'
        )
      }
    }
  }
}

// Square Kufic inlays. Use flat runs of contrasting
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

// The Corium cladding has red headers on a buff ground. Each large
// diamond is four quarter turns of the same square Kufic layout by
// Soraya Syed. The setting-out grid gives the individual turned strokes.
// https://www.brick.org.uk/brick-bulletin/cambridge-mosque
// https://cambridgecentralmosque.org/wp-content/uploads/2021/10/Cambridge-Mosque-Press-Pack-v1.pdf#page=19
// [column, row, length] in one quarter. A negative length runs down
// a column. The breaks preserve the counters and the paired dots.
const headers = [
  [0, 0, -15],
  [2, 0, -5],
  [3, 0, 4],
  [8, 0, 7],
  [4, 2, -6],
  [5, 2, -1],
  [6, 2, -3],
  [8, 2, -5],
  [10, 2, -3],
  [12, 2, -3],
  [13, 2, -1],
  [14, 2, -5],
  [3, 4, -1],
  [5, 4, -1],
  [9, 4, -1],
  [2, 6, -3],
  [3, 6, -1],
  [5, 6, -1],
  [6, 6, -3],
  [9, 6, 5],
  [3, 8, 3],
  [8, 8, -7],
  [9, 8, -1],
  [10, 8, -2],
  [12, 8, -3],
  [14, 8, -7],
  [1, 10, 6],
  [9, 10, 3],
  [2, 12, -2],
  [3, 12, -1],
  [4, 12, -3],
  [6, 12, -1],
  [9, 12, 4],
  [1, 14, 3],
  [6, 14, -1],
  [9, 14, 4],
]

// An 8.1 m structural bay spans a complete pair of modules. Lay out
// one patch once. Most strokes reuse these four corners uncut and
// only exposed fragments at the wall edges need polygon clipping.
const pitch = 8.1 / 64
const repeat = pitch * 32
// Allow mortar either side of the stroke. Extend a run to the edge
// of its neighbour where it meets a crossing stroke. Single connecting
// tiles in the grid run horizontally. The two isolated dots stay square.
const occupied = (x: number, y: number) =>
  headers.some(([u, v, n]) => (n > 0 ? y === v && x >= u && x < u + n : x === u && y >= v && y < v - n))
const outlines = headers.map(([u, v, n]) => {
  const r = 0.293,
    endX = u + Math.max(1, n) - 1,
    endY = v + Math.max(1, -n) - 1,
    upright = n < -1
  const a = u - (!upright && occupied(u - 1, v) ? 1 - r : r),
    b = v - (upright && occupied(u, v - 1) ? 1 - r : r),
    c = endX + (!upright && occupied(endX + 1, v) ? 1 - r : r),
    d = endY + (upright && occupied(u, endY + 1) ? 1 - r : r)
  return { a, b, c, d, shade: u + v }
})
const patch = Array.from({ length: 4 }, (_, i) => {
  const dx = i < 2 ? pitch : -pitch
  const dy = i === 0 || i === 3 ? pitch : -pitch
  const point = (u: number, v: number): XY => [(u - 15) * dx - (v - 15) * dy, -(u - 15) * dy - (v - 15) * dx]
  return outlines.map(({ a, b, c, d, shade }) => {
    const corners = [point(a, b), point(c, b), point(c, d), point(a, d)]
    const r = (c - a + d - b) * pitch * 0.5
    const [x, y] = point((a + c) * 0.5, (b + d) * 0.5)
    return { corners, x, y, r, tint: (shade + i) % 3 ? 'stock:#f8cdb4' : 'stock:#ffd2be' }
  })
}).flat()

// The two existing scans have five courses in three metres and
// 26 in two metres. Register both to the same half-pitch courses.
// Red headers are half as wide as the long buff tiles.
const course = pitch / 2
const joint = ([x, y]: Point): XY => [x * 4.374, (3 * y) / (5 * course)]
const brickJoint = ([x, y]: Point): XY => [(2 * x) / (6.5 * pitch), (2 * y) / (26 * course)]
// Left, right, bottom and top of solid frames concealing the brickwork.
export type Inset = [number, number, number, number]
type WallClip = {
  start?: number
  end?: number
  flush?: boolean
  covered?: [number, number, number]
  insets?: Inset[]
  plain?: boolean
}

export function tilework(k: Kit, w: number, h: number, z = 0.018, base = 0, clip: WallClip = {}) {
  const start = clip.start ?? -w / 2,
    end = clip.end ?? w / 2
  const left = Math.max(0.067 - w / 2, start),
    right = Math.min(w / 2 - 0.067, end),
    bottom = clip.flush ? base : base + 0.148,
    crown = clip.flush ? h : h - 0.053,
    top = clip.flush ? crown : h - 0.135
  const skin = (x: number, y: number): Point => [x, y, z - 0.008]
  const lo = skin(start, base),
    hi = skin(end, crown)
  const p = skin(end, base),
    q = skin(start, crown)
  k.tri(lo, p, hi, gault, [joint(lo), joint(p), joint(hi)])
  k.tri(lo, hi, q, gault, [joint(lo), joint(hi), joint(q)])
  if (clip.plain) return
  const limit = Math.ceil((w * 0.5 + repeat) / repeat)
  for (let row = -1; row * repeat < top + repeat; row++) {
    const y = 0.671 + row * repeat
    if (y + repeat < bottom) continue
    for (let col = -limit + ((limit + row + 2) % 2); col <= limit; col += 2) {
      const x = col * repeat
      if (x + repeat < left || x - repeat > right) continue
      strokes: for (const stroke of patch) {
        const u = x + stroke.x,
          v = y + stroke.y,
          r = stroke.r
        if (u + r <= left || u - r >= right || v + r <= bottom || v - r >= top) continue
        // Above the low roofs, only submit runs that can be seen
        // past the two-storey residential wings.
        if (clip.covered && u - r >= clip.covered[0] && u + r <= clip.covered[1] && v + r <= clip.covered[2])
          continue
        if (clip.insets) {
          for (const [a, b, c, d] of clip.insets)
            if (u - r >= a && u + r <= b && v - r >= c && v + r <= d) continue strokes
        }
        const p = stroke.corners
        if (u - r >= left && u + r <= right && v - r >= bottom && v + r <= top) {
          const a: Point = [x + p[0][0], y + p[0][1], z],
            c: Point = [x + p[2][0], y + p[2][1], z]
          const b: Point = [x + p[1][0], y + p[1][1], z],
            d: Point = [x + p[3][0], y + p[3][1], z]
          const uvA = brickJoint(a),
            uvC = brickJoint(c)
          k.tri(a, b, c, stroke.tint, [uvA, brickJoint(b), uvC])
          k.tri(a, c, d, stroke.tint, [uvA, uvC, brickJoint(d)])
          continue
        }
        let poly = p.map(([a, b]): XY => [a + x, b + y])
        if (u - r < left) poly = crop(poly, 0, left, -1)
        if (u + r > right) poly = crop(poly, 0, right, 1)
        if (v - r < bottom) poly = crop(poly, 1, bottom, -1)
        if (v + r > top) poly = crop(poly, 1, top, 1)
        for (let i = 2; i < poly.length; i++) {
          const a = poly[0],
            b = poly[i - 1],
            c = poly[i]
          if (Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])) > 1e-7)
            k.tri([a[0], a[1], z], [b[0], b[1], z], [c[0], c[1], z], stroke.tint, [
              brickJoint([a[0], a[1], z]),
              brickJoint([b[0], b[1], z]),
              brickJoint([c[0], c[1], z]),
            ])
        }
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

// Twelve units to a bay, each with three short courses. The detail on
// p. 18 shows the top of each course splayed out before the next inset.
// A continuous inner return gives the thin stone its depth from below.
export function crest(k: Kit, w: number, h: number) {
  k.box(0, h - 0.026, -0.105, w + 0.04, 0.168, 0.47, cream)
  const n = Math.round(w / 0.675),
    pitch = w / n
  for (let j = 0; j < n; j++) {
    const x = -w / 2 + (j + 0.5) * pitch
    const p = (u: number, y: number, z = 0.063): Point => [x + u * pitch, h + y, z]
    for (let i = 0; i < 3; i++) {
      const lo = 0.05 + i * 0.12,
        hi = lo + 0.12,
        r = 0.314 - 0.105 * i
      quad(k, p(-r, lo), p(r, lo), p(r + 0.05, hi), p(-r - 0.05, hi), cream)
    }
    for (const s of [-1, 1]) {
      quad(
        k,
        p(0.262 * s, 0.05),
        p(0.02 * s, 0.41),
        p(0.02 * s, 0.41, -0.184),
        p(0.262 * s, 0.05, -0.184),
        cream
      )
    }
  }
}

// The dome construction section specifies 48 standing seams on the cap
// and 16 panels around the glazed drum. A narrow facet beside each sheet
// gives the raised fold without a separate round rod at every joint.
export function dome(k: Kit) {
  const profile = [
    [3.967, 9.18],
    [4.157, 10.021],
    [4.2, 10.91],
    [4.02, 11.829],
    [3.687, 12.659],
    [3.084, 13.514],
    [2.332, 14.204],
    [1.437, 14.738],
    [0.51, 15.083],
  ]
  k.cyl(0, 8.62, 0, 3.89, 3.89, 1.32, '#7e6047', 16)
  for (let j = 0; j < 16; j++) {
    k.at(0, 0, 0, ((j + 0.5) * Math.PI) / 8, () => {
      k.box(0, 8.737, 3.831, 1.085, 0.83, 0.062, 'glass:#554d3c')
      k.box(0, 9.166, 3.859, 1.546, 0.091, 0.144, brass)
    })
  }
  function meridian(j: number, lift: number) {
    const a = (j * Math.PI) / 24,
      s = Math.sin(a),
      c = Math.cos(a)
    return profile.map(
      ([r, y], n): Point => [(r + lift) * s, y + (lift * n) / (profile.length - 1), (r + lift) * c]
    )
  }
  let rib = meridian(0, 0.021)
  for (let j = 0; j < 48; j++) {
    const fold = meridian(j + 0.063, 0),
      next = meridian(j + 1, 0.021)
    const sheet = ['metal:#f3c363', 'metal:#f7c968', 'metal:#eabd61'][j % 3]
    for (let i = 1; i < profile.length; i++) {
      quad(k, rib[i - 1], rib[i], fold[i], fold[i - 1], 'metal:#ae712d')
      quad(k, fold[i - 1], fold[i], next[i], next[i - 1], sheet)
    }
    rib = next
  }
  k.cyl(0, 15.072, 0, 0.512, 0.692, 0.114, brass, 16)
  k.cyl(0, 15.704, 0, 0.038, 0.038, 1.237, brass, 8)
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
