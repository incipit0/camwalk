import type { Kit } from '../kit'
import type { Vec2 } from '../../geo'

// Portland stone. The museum's old west wall is visibly darker than the
// cleaned colonnade. Use the same metre-scaled finish for the mouldings.
export const ashlar = 'portland:#eee9e0'
export const lip = 'portland:#fffcf1'
export const weathered = 'portland:#d1c8bb'
const shade = 'portland:#aa9d8e'
type Point = [number, number, number]

// On returns and the sides of the carved leaves, projecting solely onto
// the front wall would collapse one dimension of the stone texture.
export function stoneFacet(k: Kit, a: Point, b: Point, c: Point, tint: string) {
  const x = b[0] - a[0],
    y = b[1] - a[1],
    z = b[2] - a[2]
  const u = c[0] - a[0],
    v = c[1] - a[1],
    w = c[2] - a[2]
  const side = Math.abs(y * w - z * v) > Math.max(Math.abs(x * v - y * u), Math.abs(z * u - x * w))
  if (side)
    k.tri(
      a,
      b,
      c,
      tint,
      [a, b, c].map(([, height, depth]): Vec2 => [depth, height])
    )
  else k.tri(a, b, c, tint)
}

// Loft each carved shape between elliptical sections. Only the exposed
// surfaces are needed. Narrow ends disappear into the adjacent stone.
type Section = [x: number, y: number, z: number, halfWidth: number, halfDepth: number]
export function carving(k: Kit, rings: Section[], tint: string, count: number, flutes = 0) {
  // Adjacent faces meet at the exact same point. Compute each section
  // once, including the shared seam of the first and last facet.
  const profile: Vec2[] = []
  for (let i = 0; i < count; i++) {
    const t = (i * Math.PI * 2) / count,
      r = i % 2 ? 1 - flutes : 1
    profile.push([Math.sin(t) * r, Math.cos(t) * r])
  }
  const section = ([x, y, z, w, d]: Section) => profile.map(([a, b]): Point => [x + w * a, y, z + d * b])
  let low = section(rings[0])
  for (let row = 1; row < rings.length; row++) {
    const high = section(rings[row])
    for (let j = 0; j < count; j++) {
      const i = (j + 1) % count
      if (rings[row - 1][3]) stoneFacet(k, low[j], low[i], high[j], tint)
      if (rings[row][3]) stoneFacet(k, low[i], high[i], high[j], tint)
    }
    low = high
  }
}

// A projecting archivolt with a curved reveal. The inside and outside
// radii are independent of the thickness of the arch section.
export function roundHead(k: Kit, x: number, spring: number, r: number, depth: number, infill: string) {
  const point = (a: number, radius: number, z: number): Point => [
    x + Math.cos(a) * radius,
    spring + Math.sin(a) * radius,
    z,
  ]
  const segments = r < 1 ? 10 : 16
  for (let j = 0; j < segments; j++) {
    const a = (j * Math.PI) / segments,
      b = ((j + 1) * Math.PI) / segments
    const p = point(a, r, 0.035),
      q = point(b, r, 0.035)
    const u = point(a, r, depth),
      v = point(b, r, depth)
    const t = point(a, r + 0.125, depth),
      s = point(b, r + 0.125, depth)
    k.tri([x, spring, 0.035], p, q, infill)
    // Unroll the curved underside along its springing line.
    k.tri(p, u, v, shade, [
      [a * r, 0.035],
      [a * r, depth],
      [b * r, depth],
    ])
    k.tri(p, v, q, shade, [
      [a * r, 0.035],
      [b * r, depth],
      [b * r, 0.035],
    ])
    k.tri(u, t, s, lip)
    k.tri(u, s, v, lip)
    k.tri(t, point(a, r + 0.18, 0.01), s, ashlar)
    k.tri(s, point(a, r + 0.18, 0.01), point(b, r + 0.18, 0.01), ashlar)
  }
}

export function niche(k: Kit, x: number, base: number, spring: number, radius: number) {
  const h = spring - base
  k.box(x, base + h / 2, 0.013, 2 * radius, h, 0.044, weathered)
  for (const s of [-1, 1]) k.box(x + s * (radius + 0.06), base + h / 2, 0.054, 0.122, h, 0.17, ashlar)
  roundHead(k, x, spring, radius, 0.139, 'portland:#c0b4a1')
  k.box(x, base, 0.099, radius * 2 + 0.38, 0.128, 0.28, lip)
}

// Shallow stepped frames with a folded central rosette. Viewed only
// from under the portico, so none of the enclosed top faces are needed.
export function coffer(k: Kit, x: number, z: number) {
  const corner = (i: number, r: number, y: number): Point => [
    x + (i % 4 < 2 ? -r : r),
    y,
    z + ((i + 1) % 4 < 2 ? -1 : 1) * (r - 0.078),
  ]
  function step(r: number, y: number, w: number, v: number, tint: string) {
    for (let i = 0; i < 4; i++) {
      const a = corner(i, r, y),
        b = corner(i + 1, r, y),
        c = corner(i, w, v),
        d = corner(i + 1, w, v)
      stoneFacet(k, a, b, c, tint)
      stoneFacet(k, c, b, d, tint)
    }
  }
  step(1.346, 12.809, 1.274, 12.676, ashlar)
  step(1.274, 12.676, 1.126, 12.671, lip)
  step(1.126, 12.671, 1.006, 12.791, shade)
  const leaf = (i: number): Point => {
    const a = (i * Math.PI) / 8,
      r = i % 2 ? 0.176 : 0.378
    return [x + r * Math.sin(a), i % 2 ? 12.766 : 12.805, z + r * Math.cos(a)]
  }
  const boss: Point = [x, 12.517, z]
  for (let i = 0; i < 16; i++) stoneFacet(k, leaf(i), leaf(i + 1), boss, i % 2 ? ashlar : weathered)
}

// The three visible courses of the 16-sided stair-hall light nest
// into one another. The concealed horizontal joints are left open.
export function lantern(k: Kit) {
  const point = (i: number, r: number, y: number): Point => [
    r * Math.sin((i * Math.PI) / 8),
    y,
    r * Math.cos((i * Math.PI) / 8) - 17.72,
  ]
  for (let i = 0; i < 16; i++) {
    for (const [r, y, w, v, tint] of [
      [4.171, 17.843, 4.171, 19.773, 'glass:#737d81'],
      [4.171, 19.773, 4.45, 19.765, weathered],
      [4.45, 19.765, 4.45, 19.94, weathered],
      [4.45, 19.94, 0.91, 21.431, 'metal:#746f65'],
    ] as const) {
      const a = point(i, r, y),
        b = point(i + 1, r, y),
        c = point(i, w, v),
        d = point(i + 1, w, v)
      stoneFacet(k, a, b, c, tint)
      stoneFacet(k, c, b, d, tint)
    }
    stoneFacet(k, point(i, 0.91, 21.431), point(i + 1, 0.91, 21.431), [0, 21.431, -17.72], 'metal:#746f65')
  }
}

// Alternating rows of folded acanthus leaves and curled tips, in profile
// as well as face-on. Only the pilasters are fluted (1846, plate VI).
function capital(k: Kit, x: number, z: number, square: boolean) {
  const R = square ? 0.59 : 0.55
  if (square) k.box(x, 12.15, z, 1.26, 1.02, 0.55, weathered)
  else k.cyl(x, 12.145, z, 0.786, 0.531, 1.074, shade, 8)
  for (let level = 0; level < 2; level++) {
    const n = square ? 4 : 8
    for (let i = 0; i < n; i++) {
      const a = ((i + 0.5 * level) * 2 * Math.PI) / n
      const y = 11.64 + level * 0.335
      const point = (u: number, v: number, r: number): Point =>
        square
          ? [x + (i - 1.5) * 0.306 + u * 0.78, y + v, z + r - 0.37]
          : [x + Math.sin(a) * r + Math.cos(a) * u, y + v, z + Math.cos(a) * r - Math.sin(a) * u]
      const d = R + 0.108 * level
      // Two courses of acanthus. The ridge turns back under the
      // serrated lobes so the hook reads in silhouette from street level.
      const root = point(0, 0, d - 0.035),
        ridge = point(0, 0.279, d + 0.161),
        crown = point(0, 0.498, d + 0.227),
        tip = point(0, 0.338, d + 0.349)
      for (const s of [-1, 1]) {
        const edge = point(s * 0.198, 0.318, d + 0.073)
        const lobe = point(s * 0.127, 0.419, d + 0.255)
        if (square) stoneFacet(k, root, lobe, ridge, s > 0 ? ashlar : weathered)
        else {
          stoneFacet(k, root, edge, ridge, s > 0 ? ashlar : weathered)
          stoneFacet(k, ridge, edge, lobe, weathered)
        }
        stoneFacet(k, ridge, lobe, tip, s > 0 ? lip : ashlar)
        stoneFacet(k, tip, lobe, crown, lip)
      }
    }
  }
  for (const side of [-1, 1]) {
    const p = x + side * 0.69
    // The small corner volutes are shallow hollow cones.
    const depth = z + (square ? 0.428 : 0.713)
    const scroll = (i: number): Point => [
      p + 0.165 * Math.cos((i * Math.PI) / 4),
      12.539 + 0.165 * Math.sin((i * Math.PI) / 4),
      depth,
    ]
    for (let i = 0; i < 8; i++) {
      k.tri(scroll(i), scroll(i + 1), [p, 12.539, depth - 0.049], i < 4 ? shade : ashlar)
      k.tri(scroll(i + 1), scroll(i), [p - side * 0.109, 12.563, depth - 0.249], weathered)
    }
  }
  k.box(x, 12.735, z, 1.814, 0.197, square ? 0.882 : 1.814, ashlar)
}

export function column(k: Kit, x: number, z: number) {
  k.box(x, 2.184, z, 1.676, 0.42, 1.676, weathered)
  for (const [y, r, h] of [
    [2.467, 0.782, 0.16],
    [2.62, 0.707, 0.156],
    [2.743, 0.74, 0.093],
    [11.614, 0.598, 0.122],
  ]) {
    k.cyl(x, y, z, r, r, h, ashlar, 10)
  }
  k.cyl(x, 7.171, z, 0.527, 0.652, 8.84, lip, 20)
  capital(k, x, z, false)
}

export function pilaster(k: Kit, x: number) {
  k.box(x, 2.288, 0.118, 1.682, 0.708, 0.63, weathered)
  k.box(x, 2.674, 0.125, 1.549, 0.161, 0.62, ashlar)
  k.box(x, 7.186, 0.13, 1.218, 9.016, 0.341, ashlar)
  for (let i = -3; i <= 3; i++) {
    const u = x + i * 0.154
    k.tri([u - 0.046, 2.84, 0.302], [u + 0.045, 2.84, 0.302], [u - 0.046, 11.54, 0.302], weathered)
    k.tri([u + 0.045, 2.84, 0.302], [u + 0.045, 11.54, 0.302], [u - 0.046, 11.54, 0.302], weathered)
  }
  k.box(x, 11.619, 0.139, 1.34, 0.13, 0.477, lip)
  capital(k, x, 0.12, true)
}

// The projecting lower fascia, main frieze, dark throat, modillions
// and stepped drip continue over the returns of the Founder’s Building.
export function entablature(k: Kit, width: number, depth: number) {
  for (const [base, height, out, tint] of [
    [12.81, 0.45, 0.07, ashlar],
    [13.25, 0.107, 0.184, lip],
    [13.35, 0.909, 0.01, ashlar],
    [14.24, 0.116, 0.172, lip],
    [14.35, 0.294, 0.208, shade],
    [14.631, 0.172, 0.524, weathered],
    [14.792, 0.151, 0.632, lip],
    [14.932, 0.065, 0.524, weathered],
  ] as const)
    k.box(0, base + height / 2, (out - depth) / 2, width + out * 1.54, height, depth + out, tint)
  const n = Math.round(width / 0.66)
  for (let i = 0; i < n; i++) {
    const x = width * ((i + 0.5) / n - 0.5)
    // Four exposed faces of a sloped bracket under the drip.
    const a: Point = [x - 0.12, 14.628, 0.194],
      b: Point = [x + 0.12, 14.628, 0.194]
    const c: Point = [x - 0.12, 14.635, 0.533],
      d: Point = [x + 0.12, 14.635, 0.533]
    const u: Point = [x - 0.12, 14.378, 0.201],
      v: Point = [x + 0.12, 14.378, 0.201]
    stoneFacet(k, a, u, c, ashlar)
    stoneFacet(k, b, d, v, ashlar)
    k.tri(c, u, v, lip)
    k.tri(c, v, d, lip)
  }
}

// Folds in a low-relief figure share a ridge, casting a narrow shadow at
// oblique angles. The Muses are grouped around Pegasus, as on the tympanum.
// Poses and folds are schematic at this scale.
function relief(k: Kit, outline: Vec2[], ridge: Vec2, tint: string, depth = 0.234) {
  raised(k, outline, ridge, tint, depth, 15, 1.093)
}

function raised(k: Kit, outline: Vec2[], ridge: Vec2, tint: string, depth: number, y: number, z: number) {
  const front = ([u, v]: Vec2): Point => [u, y + v, z]
  const high: Point = [ridge[0], y + ridge[1], z + depth]
  let previous = front(outline[outline.length - 1])
  for (const [i, p] of outline.entries()) {
    const next = front(p)
    stoneFacet(k, previous, next, high, i % 3 === 1 ? weathered : tint)
    previous = next
  }
}

// Mirrored, seated chimaerae turn towards the central lamp. Their wings
// and tail are a shallow relief almost twelve metres above the approach.
// https://commons.wikimedia.org/wiki/File:Fitzwilliam_Museum_Cambridge_3.jpg
export function wreathPanel(k: Kit) {
  const wreath = (angle: number, r: number): Vec2 => [r * Math.cos(angle), r * Math.sin(angle)]
  const pitch = Math.PI / 11
  for (let i = 0; i < 22; i++) {
    const a = i * pitch
    raised(
      k,
      [wreath(a - 0.15, 0.456), wreath(a + 0.033, 0.361), wreath(a + 0.251, 0.52), wreath(a + 0.03, 0.688)],
      wreath(a + 0.04, 0.528),
      i % 2 ? lip : ashlar,
      0.181,
      10.372,
      0.092
    )
  }
  raised(
    k,
    [
      [-0.069, -0.432],
      [-0.04, 0.318],
      [0.031, 0.318],
      [0.082, -0.432],
    ],
    [0, -0.251],
    ashlar,
    0.186,
    12.255,
    0.086
  )
  raised(
    k,
    [
      [-0.241, 0.201],
      [0.241, 0.201],
      [0.093, 0.045],
      [-0.095, 0.045],
    ],
    [0, 0.141],
    lip,
    0.211,
    12.255,
    0.089
  )
  raised(
    k,
    [
      [-0.081, 0.197],
      [0.014, 0.477],
      [0.102, 0.205],
      [0.006, 0.132],
    ],
    [0.006, 0.277],
    ashlar,
    0.182,
    12.255,
    0.087
  )
  for (const s of [-1, 1]) {
    function figure(outline: Vec2[], x: number, y: number, d: number, tint = ashlar) {
      raised(
        k,
        outline.map(([u, v]): Vec2 => [s * u, v]),
        [s * x, y],
        tint,
        d,
        12.255,
        0.085
      )
    }
    figure(
      [
        [0.672, -0.177],
        [0.945, -0.019],
        [1.316, 0.218],
        [1.47, 0.448],
        [1.479, 0.177],
        [1.258, -0.13],
        [0.995, -0.269],
      ],
      1.205,
      0.065,
      0.126
    )
    figure(
      [
        [0.57, -0.164],
        [0.314, 0.115],
        [0.524, 0.417],
        [0.752, 0.12],
        [1.128, -0.121],
        [0.948, -0.373],
        [0.711, -0.312],
      ],
      0.748,
      -0.115,
      0.257
    )
    figure(
      [
        [0.628, 0.11],
        [0.686, 0.333],
        [1.036, 0.351],
        [1.422, 0.46],
        [1.116, 0.101],
        [0.867, -0.067],
      ],
      0.89,
      0.187,
      0.312,
      lip
    )
    figure(
      [
        [0.428, 0.107],
        [0.284, 0.153],
        [0.251, 0.278],
        [0.39, 0.306],
        [0.457, 0.47],
        [0.559, 0.29],
        [0.564, 0.084],
      ],
      0.408,
      0.235,
      0.278,
      lip
    )
    figure(
      [
        [0.407, -0.411],
        [0.612, -0.107],
        [0.948, -0.245],
        [1.064, -0.427],
      ],
      0.613,
      -0.303,
      0.195
    )
    figure(
      [
        [0.944, -0.426],
        [1.112, -0.068],
        [1.305, -0.212],
        [1.388, -0.412],
      ],
      1.146,
      -0.299,
      0.209,
      lip
    )
  }
}

// Each section of a draped figure is a shallow half-ellipse, embedded
// into the backing stone. Alternate the pleats toward the base.
function drapery(k: Kit, sections: number[][]) {
  const outline = ([x, y, r, d]: number[], i: number): Point => {
    const angle = (i * Math.PI) / 7
    return [x + r * Math.cos(angle), 15 + y, 1.08 + d * Math.sin(angle) * (i % 2 ? 1.09 : 0.88)]
  }
  for (let j = 1; j < sections.length; j++)
    for (let i = 0; i < 7; i++) {
      const a = outline(sections[j - 1], i),
        b = outline(sections[j - 1], i + 1)
      const c = outline(sections[j], i),
        d = outline(sections[j], i + 1)
      stoneFacet(k, a, c, b, ashlar)
      stoneFacet(k, c, d, b, ashlar)
    }
}
// The front of each sleeve follows the bent arm. Its outer edges
// turn back into the field so the relief stays continuous from below.
// A shallow ridge links the shoulder, elbow and wrist on each side.
function sleeve(k: Kit, x: number, y: number, dir: number, elbow: Vec2, hand: Vec2) {
  const path: [number, number, number, number][] = [
    [0.171, 0.284, 0.154, 1.383],
    [0.281, 0.337, 0.133, 1.441],
    [elbow[0], elbow[1], 0.108, 1.485],
    [hand[0], hand[1], 0.072, 1.541],
  ]
  const rings = path.map(([u, v, r, z], i) => {
    const before = path[Math.max(0, i - 1)],
      after = path[Math.min(path.length - 1, i + 1)]
    const a = Math.atan2(after[1] - before[1], after[0] - before[0])
    const shape = (across: number, d: number): Point => [
      x + dir * (u - r * across * Math.sin(a)),
      15 + y - v - r * across * Math.cos(a),
      d,
    ]
    return [
      shape(-1, 1.076),
      shape(-0.809, z - 0.035),
      shape(0, z + 0.046),
      shape(0.807, z - 0.044),
      shape(1, 1.076),
    ]
  })
  for (let j = 1; j < rings.length; j++) {
    const a = rings[j - 1],
      b = rings[j]
    for (let i = 0; i < 4; i++) {
      const t = i === 0 ? weathered : i === 1 ? lip : ashlar
      stoneFacet(k, a[i], a[i + 1], b[i], t)
      stoneFacet(k, b[i], a[i + 1], b[i + 1], t)
    }
  }
  const t = rings[3]
  const fingers: Point = [
    x + dir * (hand[0] + (hand[0] - elbow[0]) * 0.24),
    15 + y - hand[1] - (hand[1] - elbow[1]) * 0.24,
    1.564,
  ]
  for (let i = 0; i < 4; i++) stoneFacet(k, t[i], t[i + 1], fingers, lip)
}

// The photographs show three principal upright figures, the other
// figures seated or reclining towards the two acute ends of the triangle.
// Views in Cambridge, p. 19, also identifies the Castalian urn and Pegasus.
// https://upload.wikimedia.org/wikipedia/commons/6/65/Views_in_Cambridge_%28IA_viewsincambridge00harr%29.pdf#page=19
function muses(k: Kit) {
  function robe(x: number, y: number, reach: number, lean: number) {
    const side = x < 0 ? -1 : 1,
      u = x + lean
    // Vary the position of the knees without scaling down the heads.
    drapery(k, [
      [x + reach * 0.57, 0, 0.52 + Math.abs(reach) * 0.57, 0.136],
      [x + reach * 0.395, y * 0.231, 0.413 + Math.abs(reach) * 0.34, 0.418],
      [x + reach * 0.141, y * 0.43, 0.317 + Math.abs(reach) * 0.09, 0.372],
      [u - side * 0.073, Math.min(y * 0.577, y - 0.353), 0.261, 0.329],
      [u, y - 0.311, 0.351, 0.415],
      [u, y - 0.108, 0.175, 0.314],
    ])
    // A diagonal mantle on each standing figure passes over the
    // gathered waist. Its folds reverse direction at the knee.
    if (y > 1.5) {
      const ridge = (t: number, v: number): Point => [
        u + side * (0.245 - 0.51 * t + 0.048 * v),
        15 + y - 0.264 - 0.68 * t + 0.062 * v,
        (t < 0.01 || t > 0.99 ? 1.202 : 1.598 - 0.105 * t) - 0.083 * Math.abs(v),
      ]
      for (let i = 0; i < 3; i++) {
        const a = i / 3,
          b = a + 1 / 3
        for (const v of [-1, 1]) {
          const p = ridge(a, v),
            q = ridge(b, 0)
          stoneFacet(k, p, ridge(a, 0), q, v > 0 ? lip : ashlar)
          stoneFacet(k, p, q, ridge(b, v), v > 0 ? lip : weathered)
        }
      }
    }
    // Heads sit forward of the gathered fabric. The chin, brow, turned
    // nose and hair knot remain distinct when viewed from below the stairs.
    const h = 14.978 + y,
      p = u - 0.051 * side
    carving(
      k,
      [
        [u, h - 0.248, 1.331, 0.127, 0.159],
        [p, h - 0.15, 1.421, 0.112, 0.173],
        [p, h + 0.039, 1.405, 0.167, 0.193],
        [u, h + 0.132, 1.381, 0.118, 0.124],
      ],
      lip,
      7
    )
    carving(
      k,
      [
        [p, h + 0.045, 1.394, 0.186, 0.211],
        [u, h + 0.166, 1.352, 0.164, 0.19],
        [u + side * 0.043, h + 0.25, 1.276, 0, 0],
      ],
      weathered,
      7,
      0.095
    )
    const cheek: Point = [p - side * 0.086, h - 0.047, 1.643]
    for (const d of [-1, 1]) {
      const jaw: Point = [p + 0.034 * d - side * 0.042, h - 0.036, 1.573]
      stoneFacet(k, cheek, jaw, [p - side * 0.035, h + 0.041, 1.595], d === side ? lip : weathered)
    }
    // Hands, sleeves and folds alternate between the standing figures,
    // the two bent knees and the figures resting at the ends.
    const low = y < 1.32
    const left = -side,
      right = side
    if (low) {
      sleeve(k, u, y, left, [0.43, 0.494], [0.592, 0.359])
      sleeve(k, u, y, right, [0.407, 0.463], [0.729, 0.521])
    } else if (Math.abs(reach) > 0.5) {
      sleeve(k, u, y, left, [0.335, 0.685], [0.04, 0.772])
      sleeve(k, u, y, right, [0.553, 0.615], [0.695, 0.32])
    } else if (Math.abs(x) < 0.2) {
      sleeve(k, u, y, -1, [0.429, 0.68], [0.541, 1.043])
      sleeve(k, u, y, 1, [0.48, 0.575], [0.233, 0.741])
    } else if (side > 0) {
      sleeve(k, u, y, left, [0.54, 0.527], [0.74, 0.271])
      sleeve(k, u, y, right, [0.447, 0.642], [0.153, 0.806])
    } else {
      sleeve(k, u, y, left, [0.427, 0.701], [0.064, 0.55])
      sleeve(k, u, y, right, [0.427, 0.623], [0.594, 0.975])
    }
    if (Math.abs(reach) > 0.5) {
      const knee = x + 0.68 * reach
      relief(
        k,
        [
          [x, y * 0.47],
          [knee, y * 0.64],
          [x + reach * 1.14, y * 0.19],
          [x + reach * 0.942, 0.035],
          [x + reach * 0.18, 0.117],
        ],
        [knee, 0.39 * y],
        lip,
        0.433
      )
    }
  }
  robe(-0.024, 2.661, 0.138, 0.099)
  for (const s of [-1, 1]) {
    robe(s * 1.963, 2.227, -s * 0.25, s * 0.089)
    robe(s * 3.965, 1.644, s * 0.758, -s * 0.125)
    robe(s * 5.301, 1.152, s * 1.069, s * 0.226)
    robe(s * 7.241, 0.683, s * 0.971, -s * 0.289)
    // Scrollwork trails out to the low ends of the tympanum.
    for (let i = 0; i < 4; i++) {
      const u = 7.869 + i * 0.697,
        h = 0.686 - 0.14 * i
      relief(
        k,
        [
          [s * (u - 0.301), 0.03],
          [s * (u + 0.134), h],
          [s * (u + 0.591), h * 0.751],
          [s * (u + 0.55), 0.276 * h],
          [s * (u + 0.967), 0.018],
        ],
        [s * (u + 0.251), h * 0.462],
        ashlar
      )
    }
  }
  // Halfway between the centre figure and the standing Muse on the
  // south side a smaller attendant leans over the Hippocrene fountain.
  // https://historicengland.org.uk/listing/the-list/list-entry/1126276
  drapery(k, [
    [-0.737, 0.039, 0.43, 0.288],
    [-0.968, 0.83, 0.267, 0.22],
    [-0.787, 1.147, 0.217, 0.296],
    [-0.728, 1.203, 0.117, 0.16],
  ])
  carving(
    k,
    [
      [-0.734, 16.152, 1.224, 0.092, 0.107],
      [-0.787, 16.322, 1.353, 0.138, 0.151],
      [-0.822, 16.453, 1.273, 0.134, 0.11],
      [-0.821, 16.52, 1.214, 0, 0],
    ],
    ashlar,
    6
  )
  sleeve(k, -0.803, 1.402, -1, [0.416, 0.417], [0.227, 0.53])
  // The urn and the small horse are subordinate to the central drapery.
  drapery(k, [
    [-1.025, 0.01, 0.322, 0.256],
    [-1.025, 0.181, 0.144, 0.209],
    [-1.025, 0.464, 0.291, 0.341],
    [-1.025, 0.703, 0.33, 0.327],
    [-1.025, 0.893, 0.213, 0.174],
    [-1.025, 0.988, 0.308, 0.234],
  ])
  relief(
    k,
    [
      [0.317, 0.229],
      [0.651, 0.746],
      [1.225, 0.65],
      [1.439, 1.197],
      [1.799, 1.391],
      [1.999, 1.067],
      [1.823, 0.999],
      [1.686, 0.506],
      [1.453, 0.224],
      [0.836, 0.328],
    ],
    [1.121, 0.469],
    lip,
    0.467
  )
  carving(
    k,
    [
      [1.353, 15.622, 1.401, 0.129, 0.145],
      [1.438, 16.21, 1.476, 0.21, 0.187],
      [1.603, 16.388, 1.51, 0.167, 0.137],
      [1.643, 16.545, 1.441, 0, 0],
    ],
    ashlar,
    6
  )
  carving(
    k,
    [
      [1.91, 16.012, 1.588, 0, 0],
      [1.847, 16.11, 1.601, 0.159, 0.111],
      [1.694, 16.313, 1.605, 0.169, 0.108],
      [1.603, 16.334, 1.471, 0, 0],
    ],
    lip,
    6
  )
  for (let i = 0; i < 4; i++) {
    const x = 0.433 + 0.231 * i
    relief(
      k,
      [
        [1.351, 0.546],
        [x, 1.92 - 0.169 * i],
        [x + 0.335, 1.756 - 0.173 * i],
        [1.481, 0.665],
      ],
      [1.045 + 0.099 * i, 1.146],
      i % 2 ? ashlar : weathered,
      0.32 + i * 0.036
    )
  }
  for (const s of [-1, 1]) {
    const x = 1.02 + s * 0.427
    relief(
      k,
      [
        [x - 0.196, 0.56],
        [x + 0.09, 0.347],
        [x + 0.125 * s, 0.202],
        [x + 0.399 * s, 0.027],
        [x + 0.167 * s, 0.014],
      ],
      [x, 0.206],
      ashlar,
      0.361
    )
  }
}

// Small seated chimaerae on the two end plinths. Model the
// haunches, turned head and raised wings as a compact silhouette.
function acroterion(k: Kit, x: number, y: number, s: number) {
  const z = 1.106
  k.box(x, y, z, 0.956, 0.314, 0.726, weathered)
  k.box(x, y + 0.154, z, 1.026, 0.083, 0.781, ashlar)
  carving(
    k,
    [
      [x, y + 0.173, z, 0.302, 0.178],
      [x + s * 0.059, y + 0.349, z, 0.276, 0.176],
      [x - s * 0.112, y + 0.512, z + 0.042, 0.141, 0.124],
      [x - s * 0.183, y + 0.678, z + 0.076, 0.143, 0.156],
      [x - s * 0.165, y + 0.764, z + 0.055, 0, 0],
    ],
    weathered,
    6
  )
  for (const face of [-1, 1]) {
    const p = (u: number, v: number, d: number): Point => [x + s * u, y + v, z + face * d]
    const root = p(-0.117, 0.421, 0.079),
      tip = p(0.284, 0.784, 0.235)
    const mid = p(0.114, 0.53, 0.24)
    stoneFacet(k, root, mid, tip, lip)
    stoneFacet(k, mid, p(0.312, 0.394, 0.119), tip, ashlar)
    stoneFacet(k, root, p(0.312, 0.394, 0.119), mid, weathered)
    stoneFacet(k, p(-0.151, 0.62, 0.109), p(-0.229, 0.582, 0.047), p(-0.361, 0.625, 0.015), ashlar)
  }
}

export function pediment(k: Kit, w: number) {
  const half = w / 2,
    rise = 3.82
  const width = Math.hypot(half, rise)
  k.tri([-half, 14.93, 1.086], [half, 14.93, 1.086], [0, 14.93 + rise, 1.086], 'portland:#c2b8ab')
  k.box(0, 15.132 + rise, -3.683, 0.479, 0.273, 10.587, ashlar)
  // The rake dies into the flat roof over the rear row of columns.
  for (const side of [-1, 1]) {
    const slope = -side * Math.atan2(rise, half)
    acroterion(k, side * half * 0.84, 15.269 + rise * 0.16, side)
    k.box((side * half) / 2, 15.085 + rise / 2, -3.65, width + 0.296, 0.278, 10.58, ashlar, 0, 0, slope)
    k.box((side * half) / 2, 14.87 + rise / 2, 1.235, width + 0.208, 0.157, 0.742, lip, 0, 0, slope)
    k.box((side * half) / 2, 14.71 + rise / 2, 1.11, width - 0.69, 0.127, 0.548, weathered, 0, 0, slope)
    for (let j = 0; j < 18; j++) {
      const t = (j + 0.5) / 18
      // Suspended modillions project from the inclined stone drip.
      const end = (d: number, v: number, z: number): Point => [
        side * half * t + d * Math.cos(slope) - v * Math.sin(slope),
        14.492 + rise * (1 - t) + d * Math.sin(slope) + v * Math.cos(slope),
        z,
      ]
      const a = end(-0.105, 0.16, 1.102),
        b = end(0.105, 0.16, 1.102)
      const c = end(-0.105, 0.16, 1.507),
        d = end(0.105, 0.16, 1.507)
      const u = end(-0.105, -0.131, 1.263),
        v = end(0.105, -0.131, 1.263)
      stoneFacet(k, a, c, u, ashlar)
      stoneFacet(k, b, d, v, ashlar)
      stoneFacet(k, c, d, u, lip)
      stoneFacet(k, u, d, v, lip)
      stoneFacet(k, a, b, u, weathered)
      stoneFacet(k, u, b, v, weathered)
    }
  }
  muses(k)
}
