import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { span } from '../regional/newnhamBoundary'
import { libraryGrounds } from '../regional/newnhamGrounds'
import {
  arc,
  cut,
  fanlight,
  inFrame,
  iron,
  lead,
  pane,
  panes,
  plane,
  red,
  ribbon,
  rubbed,
  carved,
  shapedWall,
  side,
  sides,
  tile,
  wall,
  white,
  type Point,
} from '../regional/newnhamLibrary'
import type { BuildingDetail } from './types'

// Newnham College Library. Two buildings share one outline.
// West, the old Yates Thompson library. Basil Champneys, 1896–98, extended
// in 1907. East, the Horner Markwick library. John Miller and Partners,
// 2001–03. Roof heights come from the 1 m surface model. The street side
// follows the 2017 view, with its openings placed by projecting that view
// onto the outline. The east gable follows the 2014 view, and the shingled
// bay beside the old gable the 2018 one. The south link, the walls to the
// inner court and the rooflight bars are estimates.
// https://www.geograph.org.uk/photo/5525372
// https://www.geograph.org.uk/photo/4055362
// https://www.geograph.org.uk/photo/6433901
// https://britishlistedbuildings.co.uk/101332187
// https://newn.cam.ac.uk/student-hub/newnham-college-library/history-library
const orange = 'brick:#f0c8b1',
  joint = 'brick:#a58373',
  blue = 'stock:#8493ae',
  dark = 'enamel:#3b4349',
  frame = 'enamel:#262a2e',
  sheet = '#70787b',
  zinc = 'metal:#9aa2a4',
  glazing = 'glass:#8c9ba3',
  dusk = 'glass:#26313c'
const came = 'enamel:#4c5254',
  slab = 'aggregate:#b9b4aa',
  steel = 'metal:#c2c6c8'
const flat = 5.95,
  parapet = 6.2,
  band = 5.75

type Hole = { x: number; w: number; low: number; high: number }

// Brick with real openings. Every fourth bed joint is raked out, which
// reads as a fine dark line from the street.
function pierced(
  k: Kit,
  w: number,
  base: number,
  top: number,
  finish: string,
  holes: Hole[] = [],
  lined = true
) {
  const depth = 0.34
  let left = -w / 2
  const block = (a: number, b: number, low: number, high: number) => {
    if (b - a > 0.005 && high - low > 0.005)
      k.box((a + b) / 2, (low + high) / 2, -depth / 2, b - a, high - low, depth, finish)
  }
  const order = holes.slice().sort((a, b) => a.x - b.x)
  for (const o of order) {
    block(left, o.x - o.w / 2, base, top)
    block(o.x - o.w / 2, o.x + o.w / 2, base, o.low)
    block(o.x - o.w / 2, o.x + o.w / 2, o.high, top)
    left = o.x + o.w / 2
  }
  block(left, w / 2, base, top)
  if (!lined) return
  for (let y = 0.3; y < top - 0.1; y += 0.3) {
    let a = -w / 2
    const line = (b: number) => {
      if (b - a > 0.05) k.box((a + b) / 2, y, 0, b - a, 0.014, 0.012, joint)
    }
    for (const o of order)
      if (y > o.low - 0.02 && y < o.high + 0.02) {
        line(o.x - o.w / 2)
        a = o.x + o.w / 2
      }
    line(w / 2)
  }
}

// Dark metal frame deep in its opening, with evenly spaced posts.
function glazed(k: Kit, { x, w, low, high }: Hole, lights: number, transom?: number, glass = dusk) {
  const y = (low + high) / 2,
    h = high - low
  k.box(x, y, -0.2, w, h, 0.03, glass)
  for (const s of sides) {
    k.box(x + (s * (w - 0.07)) / 2, y, -0.13, 0.07, h, 0.16, frame)
    k.box(x, y + (s * (h - 0.07)) / 2, -0.13, w, 0.07, 0.16, frame)
  }
  for (let i = 1; i < lights; i++) k.box(x + w * (i / lights - 0.5), y, -0.15, 0.06, h, 0.1, frame)
  if (transom) k.box(x, transom, -0.15, w, 0.06, 0.1, frame)
  k.box(x, low - 0.02, -0.02, w + 0.02, 0.05, 0.36, frame)
}

function coping(k: Kit, w: number, from = -w / 2, to = w / 2) {
  k.box((from + to) / 2, (band + parapet) / 2, -0.12, to - from + 0.1, parapet - band, 0.42, dark)
}
function modern(k: Kit, a: Vec2, b: Vec2, base: number, holes: Hole[] = [], paint?: (w: number) => void) {
  side(k, a, b, (w) => {
    pierced(k, w, base, band + 0.02, orange, holes)
    coping(k, w)
    paint?.(w)
  })
}

// A steep rooflight range along local X. Glass between metal bars, a dark
// louvred box along the top and one bay of sheet metal inside each gable.
const crest = 9.85
function lantern(k: Kit, x0: number, x1: number, half: number, closed: [boolean, boolean]) {
  const shoulder = 0.52,
    neck = 9.12,
    w = x1 - x0,
    mid = (x0 + x1) / 2
  for (const s of sides) {
    const at = (t: number): [number, number] => [flat + (neck - flat) * t, s * (half + (shoulder - half) * t)]
    const [y0, z0] = at(0),
      [y1, z1] = at(1)
    const strip = (a: number, b: number, finish: string) =>
      plane(
        k,
        [
          [a, y0, z0],
          [b, y0, z0],
          [b, y1, z1],
          [a, y1, z1],
        ],
        finish
      )
    const a = closed[0] ? x0 + 0.95 : x0,
      b = closed[1] ? x1 - 0.95 : x1
    if (closed[0]) strip(x0, a, zinc)
    if (closed[1]) strip(b, x1, zinc)
    strip(a, b, glazing)
    const bays = Math.max(1, Math.round((b - a) / 0.98)),
      tilt = Math.atan2(neck - flat, half - shoulder)
    const length = Math.hypot(neck - flat, half - shoulder)
    for (let i = 0; i <= bays; i++)
      k.box(
        a + ((b - a) * i) / bays,
        (y0 + y1) / 2,
        (z0 + z1) / 2,
        0.055,
        0.07,
        length,
        'metal:#7d878b',
        s * tilt
      )
    k.box((a + b) / 2, (y0 + y1) / 2, (z0 + z1) / 2, b - a, 0.05, 0.04, 'metal:#7d878b')
    // Louvres.
    k.box(mid, (neck + crest) / 2, s * (shoulder - 0.08), w, crest - neck, 0.06, frame)
    for (let i = 0; i < 5; i++)
      k.box(mid, neck + 0.09 + i * 0.145, s * (shoulder - 0.02), w, 0.05, 0.1, 'enamel:#464e54')
  }
  k.box(mid, crest + 0.02, 0, w + 0.04, 0.07, 1.12, dark)
}

// The brick gable that closes a rooflight range. It stands on the parapet
// and carries a square metal block at the crown.
function peak(k: Kit, half: number, foot = band) {
  const top = 9.15
  shapedWall(
    k,
    [
      [half + 0.06, foot],
      [half + 0.06, foot + 0.3],
      [0.55, top],
    ],
    0,
    -0.34,
    orange
  )
  for (let y = foot + 0.36; y < top - 0.1; y += 0.3) {
    const w = half + 0.06 - ((y - foot - 0.3) / (top - foot - 0.3)) * (half - 0.49)
    k.box(0, y, 0, 2 * w - 0.2, 0.014, 0.012, joint)
  }
  for (const s of sides)
    ribbon(
      k,
      [
        [s * (half + 0.12), foot + 0.28],
        [s * 0.6, top + 0.02],
      ],
      -0.15,
      0.14,
      0.48,
      dark
    )
  k.box(0, 9.68, -0.15, 1.24, 1.12, 0.48, dark)
  k.box(0, 10.26, -0.15, 1.34, 0.06, 0.58, frame)
}

// Curved brick room on the avenue. Angles run from north towards the east.
function drum(k: Kit, cx: number, cz: number, r: number, wallZ: number, base: number) {
  const top = 6.88,
    from = -Math.PI / 2,
    to = Math.PI / 2,
    n = 36
  const a1 = 8,
    a0 = -a1 // facets of 5 degrees either side of north
  const spot = (i: number, d: number): Vec2 => {
    const t = from + ((to - from) * (i + n / 2)) / n
    return [cx + (r + d) * Math.sin(t), cz - (r + d) * Math.cos(t)]
  }
  const skin = (i: number, j: number, d: number, low: number, high: number, finish: string) => {
    // Unroll the courses around the curve.
    const [a, b] = [spot(i, d), spot(j, d)]
    const u = (Math.PI * (r + d)) / n
    const tint = cut(finish)
    const A: Point = [a[0], low, a[1]],
      B: Point = [b[0], low, b[1]],
      C: Point = [b[0], high, b[1]],
      D: Point = [a[0], high, a[1]]
    const [p, q] = [-i * u, -j * u]
    k.tri(B, A, D, tint, [
      [q, low],
      [p, low],
      [p, high],
    ])
    k.tri(B, D, C, tint, [
      [q, low],
      [p, high],
      [q, high],
    ])
  }
  const sill = 2.76,
    head = 4.98
  for (let i = -n / 2; i < n / 2; i++) {
    const open = i >= a0 && i < a1
    if (open) {
      skin(i, i + 1, 0, base, sill, orange)
      skin(i, i + 1, 0, head, band + 0.04, orange)
      skin(i, i + 1, -0.2, sill, head, 'glass:#4d5f66')
    } else skin(i, i + 1, 0, base, band + 0.04, orange)
    skin(i, i + 1, 0.09, band, top, blue)
    // Coping, joints, sill and head as short chords.
    const [x, z] = spot(i + 0.5, 0),
      yaw = Math.PI - (from + ((to - from) * (i + 0.5 + n / 2)) / n)
    const chord = 2 * r * Math.sin((to - from) / n / 2)
    k.at(x, 0, z, yaw, () => {
      k.box(0, top + 0.02, -0.06, chord + 0.04, 0.09, 0.42, dark)
      k.box(0, band - 0.02, 0.03, chord + 0.03, 0.08, 0.16, dark)
      for (let y = 0.3; y < band - 0.1; y += 0.3)
        if (!open || y < sill || y > head) k.box(0, y, -0.004, chord + 0.004, 0.014, 0.012, joint)
      if (!open) return
      k.box(0, sill - 0.02, -0.06, chord + 0.01, 0.07, 0.34, frame)
      k.box(0, head - 0.04, -0.12, chord + 0.01, 0.09, 0.22, frame)
      k.box(0, 3.5, -0.15, chord + 0.01, 0.09, 0.12, frame)
    })
  }
  // Two jambs and two posts give a wide light between two narrow ones.
  for (const i of [a0, a0 / 2, a1 / 2, a1]) {
    const [x, z] = spot(i, -0.13)
    const yaw = Math.PI - (from + ((to - from) * (i + n / 2)) / n)
    k.box(x, (sill + head) / 2, z, i === a0 || i === a1 ? 0.09 : 0.1, head - sill, 0.26, frame, 0, yaw)
  }
  // Flat behind the band.
  const rim = Array.from({ length: n + 1 }, (_, i) => spot(i - n / 2, 0.05))
  for (let i = 1; i < rim.length; i++)
    plane(
      k,
      [
        [cx, 6.45, cz],
        [rim[i - 1][0], 6.45, rim[i - 1][1]],
        [rim[i][0], 6.45, rim[i][1]],
      ],
      sheet
    )
  // Straight cheeks between the half circle and the street wall.
  for (const s of sides) {
    const x = cx + s * r,
      a: Vec2 = [x, cz],
      b: Vec2 = [x, wallZ + 0.05]
    side(k, s > 0 ? b : a, s > 0 ? a : b, (w) => {
      k.box(0, (band + base) / 2, -0.15, w, band - base, 0.3, orange)
      k.box(0, (band + top) / 2, -0.05, w, top - band, 0.28, blue)
      k.box(0, top + 0.02, -0.06, w, 0.09, 0.42, dark)
    })
  }
  // Close the back of the band above the parapet.
  k.box(cx, (flat + top) / 2, cz + 0.12, 2 * r + 0.18, top - flat, 0.24, blue)
}

// Lead half dome on the garden side of the old library, with its barrel.
function apse(k: Kit, cx: number, cz: number, r: number, wallX: number, base: number) {
  const spring = 4.02,
    rise = 4.12
  const rows = 7,
    cols = 14
  const at = (i: number, j: number): Point => {
    const t = (Math.PI * i) / cols - Math.PI / 2,
      p = (Math.PI * j) / (2 * rows)
    return [cx + r * Math.cos(p) * Math.cos(t), spring + rise * Math.sin(p), cz + r * Math.cos(p) * Math.sin(t)]
  }
  for (let i = 0; i < cols; i++)
    for (let j = 0; j < rows; j++) {
      const ring = [at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1)]
      plane(k, j === rows - 1 ? ring.slice(0, 3) : ring, lead)
    }
  for (let i = 0; i <= cols; i++)
    for (let j = 0; j < rows; j++) k.rod(...at(i, j), ...at(i, j + 1), 0.028, 'metal:#8d9596', 4)
  for (let i = 0; i < cols; i++) k.rod(...at(i, 3), ...at(i + 1, 3), 0.022, 'metal:#8d9596', 4)
  const line = arc(cz, spring, r, rise, 0, Math.PI, 14)
  for (let i = 1; i < line.length; i++) {
    const [a, b] = line[i - 1],
      [u, v] = line[i]
    plane(
      k,
      [
        [cx, b, a],
        [wallX, b, a],
        [wallX, v, u],
        [cx, v, u],
      ],
      lead
    )
  }
  // Curved wall with a lead cornice and a run of low lights below it.
  for (let i = 0; i < cols; i++) {
    const a = at(i, 0),
      b = at(i + 1, 0)
    side(k, [b[0], b[2]], [a[0], a[2]], (w) => {
      k.box(0, (3.2 + base) / 2, -0.12, w + 0.04, 3.2 - base, 0.24, red)
      k.box(0, 3.48, -0.14, w + 0.04, 0.6, 0.2, i % 3 === 1 ? red : dusk)
      k.box(0, 3.8, 0.02, w + 0.08, 0.2, 0.36, 'metal:#7f888b')
      k.box(0, 3.98, 0.08, w + 0.1, 0.16, 0.46, lead)
    })
  }
  for (const s of sides) {
    const z = cz + s * r
    const a: Vec2 = [cx, z],
      b: Vec2 = [wallX, z]
    side(k, s > 0 ? b : a, s > 0 ? a : b, (w) => {
      k.box(0, (3.72 + base) / 2, -0.12, w, 3.72 - base, 0.24, red)
      k.box(0, 3.8, 0.02, w, 0.2, 0.36, 'metal:#7f888b')
      k.box(0, 3.98, 0.08, w, 0.16, 0.46, lead)
    })
  }
}

// Pedimented gable of the old library, with its big round-headed light.
function naveGable(k: Kit, w: number, base: number, eave: number, ridge: number, full: boolean) {
  const half = w / 2
  shapedWall(
    k,
    [
      [half, base],
      [half, eave],
      [0, ridge],
    ],
    0,
    -0.36,
    red
  )
  const rake: Vec2[] = [
    [half + 0.1, eave + 0.06],
    [0, ridge + 0.1],
  ]
  for (const s of sides)
    ribbon(
      k,
      rake.map(([x, y]): Vec2 => [s * x, y]),
      -0.04,
      0.2,
      0.56,
      carved
    )
  if (!full) return
  const r = 1.78,
    low = 2.98,
    spring = 4.2
  // White timber in one round-headed frame. Below the spring stand eight
  // leaded lights, a pair in the middle and the rest between white posts.
  // The posts beside the opening casements are black iron.
  const h = spring - low + 0.06,
    y = low + h / 2,
    inner = r - 0.13
  k.box(0, y, 0.04, 2 * inner, h, 0.03, pane)
  for (const s of sides) {
    k.box(s * (r - 0.065), y, 0.06, 0.13, h, 0.12, white)
    for (const x of [0.58, 1.17]) k.box(s * x, y, 0.07, 0.12, h, 0.1, white)
    for (const x of [0.03, 0.49, 0.67, 1.08]) k.box(s * x, y, 0.066, 0.04, h - 0.1, 0.05, iron)
    for (const x of [0.26, 0.875, 1.44]) k.box(s * x, y, 0.06, 0.014, h, 0.014, came)
  }
  for (let j = 1; j < 5; j++) k.box(0, low + 0.05 + (h * j) / 5, 0.06, 2 * inner, 0.014, 0.014, came)
  k.box(0, low + 0.045, 0.06, 2 * r, 0.09, 0.12, white)
  k.box(0, low - 0.035, 0.09, 2 * r + 0.1, 0.07, 0.17, white)
  const rim = arc(0, spring, r - 0.12, r - 0.12, 0, Math.PI, 18)
  for (let i = 1; i < rim.length; i++) k.tri([0, spring, 0.05], [...rim[i - 1], 0.05], [...rim[i], 0.05], pane)
  for (const [d, thick] of [
    [r - 0.06, 0.13],
    [0.62, 0.1],
    [1.2, 0.045],
  ])
    ribbon(k, arc(0, spring, d, d, 0, Math.PI, 18), 0.065, thick, 0.09, white)
  for (let i = 0; i < 9; i++) {
    const t = (Math.PI * i) / 8,
      m = (r + 0.56) / 2
    k.box(m * Math.cos(t), spring + m * Math.sin(t), 0.065, r - 0.66, 0.07, 0.08, white, 0, 0, t)
  }
  k.box(0, spring, 0.07, 2 * r - 0.1, 0.1, 0.1, white)
  // Lead in the segments of the head, two panes to each.
  for (const d of [0.91, 1.44]) ribbon(k, arc(0, spring, d, d, 0, Math.PI, 18), 0.058, 0.014, 0.014, came)
  for (let i = 0; i < 8; i++) {
    const t = (Math.PI * (i + 0.5)) / 8,
      m = (r + 0.56) / 2
    k.box(m * Math.cos(t), spring + m * Math.sin(t), 0.058, r - 0.66, 0.014, 0.014, came, 0, 0, t)
  }
  ribbon(k, arc(0, spring, r + 0.14, r + 0.14, 0, Math.PI, 18), 0.03, 0.26, 0.12, rubbed)
  ribbon(k, arc(0, spring, r + 0.3, r + 0.3, 0, Math.PI, 18), 0.06, 0.08, 0.2, carved)
  k.box(0, spring + r + 0.18, 0.08, 0.26, 0.4, 0.2, carved)
  for (const s of sides) {
    k.box(s * (r + 0.14), (low + spring) / 2, 0.03, 0.26, spring - low, 0.12, rubbed)
    k.box(s * (half - 0.36), (eave + base) / 2, 0.03, 0.62, eave - base, 0.12, rubbed)
    k.box(s * (half - 0.36), eave - 0.12, 0.08, 0.76, 0.26, 0.26, carved)
  }
  k.box(0, low - 0.14, 0.05, 2 * r + 0.3, 0.14, 0.2, carved)
  k.box(0, low - 0.24, 0.03, 2 * r + 0.24, 0.08, 0.14, rubbed)
  // Brick runs down to a low footing with a mossy sloping ledge.
  const ledge = 0.36
  k.box(0, (ledge + base) / 2, 0.02, w + 0.12, ledge - base, 0.18, 'brick:#d5b3a3')
  k.box(0, ledge, 0.03, w + 0.14, 0.09, 0.15, 'stone:#a7a183', 0.6)
  // Three fired air bricks near the street corner.
  for (let i = 0; i < 3; i++) {
    const x = half - 2.6 + i * 0.3
    k.box(x, 0.8, 0, 0.24, 0.16, 0.02, 'plaster:#b8674c')
    for (let u = 0; u < 5; u++)
      for (let v = 0; v < 4; v++)
        k.box(x + (u - 2) * 0.04, 0.8 + (v - 1.5) * 0.034, 0.008, 0.02, 0.018, 0.01, '#33231e')
  }
}

// Low brick wall along the avenue. It is not mapped, so its line is kept
// with the other college boundaries in newnhamBoundary.ts.
function streetWall(k: Kit, a: Vec2, b: Vec2) {
  side(k, a, b, (w) => {
    // The back of the pavement lies on the right-hand side of a to b.
    const bays = Math.round(w / 3.4),
      step = w / bays
    for (let i = 0; i < bays; i++) {
      const x = (i + 0.5) * step - w / 2,
        pier = step - 0.36
      k.box(x, 0.2, 0, pier + 0.37, 0.62, 0.33, blue)
      k.box(x, 1.02, 0, pier, 1.04, 0.3, 'brick:#e8c4b0')
      k.box(x, 1.6, 0, pier, 0.13, 0.33, blue)
      const u = x + step / 2
      if (i === bays - 1) continue
      // Narrow slots with a pair of iron bars.
      for (const d of [-0.07, 0.07]) k.box(u + d, 1.05, 0, 0.035, 1.12, 0.05, iron)
      k.box(u, 1.6, 0, 0.38, 0.13, 0.33, blue)
    }
  })
}

// The recessed bay between the old gable and the next building on the
// avenue. Blue-grey metal shingles laid diagonally, and a boarded door in
// the corner under a metal-faced canopy. The next building carries the rest
// of this porch. Our map gives its wall there, so the door stands at the end
// of the bay and not a little beyond it.
// https://www.geograph.org.uk/photo/6433901 (26 October 2018)
const shingle = 'enamel:#9fabaf',
  seam = '#5d676c'
function shingledBay(k: Kit, a: Vec2, b: Vec2, base: number, front: number) {
  const top = 4.42
  side(k, a, b, (w) => {
    const porch = 1.62,
      x1 = w / 2 - porch,
      x0 = -w / 2,
      l = x1 - x0
    k.box(0, (top + base) / 2, -0.16, w, top - base, 0.3, shingle)
    // Lapped edges of the shingles, cut off at the edges of the panel. The
    // upper edge of every one casts a fine shadow.
    const step = 0.62,
      rise = 1.28 // height over width of one shingle
    const slope = Math.atan(rise)
    for (const dir of sides)
      for (let c = -8; c < 16; c++) {
        // The line y = c * step * rise + dir * rise * (x - x0).
        const y0 = c * step * rise,
          at = (y: number) => (y - y0) / (dir * rise)
        const ends = [at(0.02), at(top - 0.08)].sort((p, q) => p - q)
        const p = Math.max(0, ends[0]),
          q = Math.min(l, ends[1])
        if (q - p < 0.03) continue
        const m = (p + q) / 2
        k.box(
          x0 + m,
          y0 + dir * rise * m,
          0,
          (q - p) / Math.cos(slope),
          0.02,
          dir > 0 ? 0.03 : 0.022,
          dir > 0 ? seam : '#aeb8bb',
          0,
          0,
          dir * slope
        )
      }
    k.box(0, top + 0.03, -0.1, w, 0.1, 0.44, seam)
    // Dark post, glazed side light and boarded door, set back a little
    // beneath the canopy.
    const floor = 0.1
    k.box(x1 + 0.07, (2.72 + base) / 2, 0.06, 0.14, 2.72 - base, 0.16, frame)
    k.box(x1 + porch / 2 + 0.07, 1.4, 0.005, porch - 0.14, 2.64, 0.02, frame)
    k.box(x1 + 0.33, floor + 1.12, 0.03, 0.34, 2.12, 0.03, dusk)
    const door = x1 + 1.06
    for (let i = 0; i < 6; i++) k.box(door + (i - 2.5) * 0.157, floor + 1.1, 0.03, 0.15, 2.16, 0.05, '#a4672f')
    k.box(door, floor + 1.1, 0.02, 0.95, 2.18, 0.05, '#7c4a20')
    k.box(door - 0.28, floor + 1.02, 0.065, 0.07, 0.24, 0.05, iron)
    // The canopy has three laps of the same metal and a pale soffit.
    const deep = 1.25
    for (let i = 0; i < 3; i++)
      k.box(
        x1 + porch / 2,
        2.88 + i * 0.29,
        deep / 2 - i * 0.012,
        porch,
        0.282,
        deep,
        i % 2 ? shingle : 'enamel:#97a2a5'
      )
    k.box(x1 + porch / 2, 2.72, deep / 2, porch - 0.06, 0.03, deep - 0.06, '#c9c8c2')
    k.box(x1 + porch / 2, 3.77, deep / 2, porch + 0.05, 0.06, deep + 0.06, seam)
    // Smooth slab at the door and a stainless rail along the shingles.
    k.box(0, floor - 0.2, front / 2, w, 0.4, front, slab)
    const ends = [x0 + 0.16, (x0 + x1) / 2 + 0.1, x1 + 0.02]
    for (const x of ends) k.box(x, floor + 0.46, 0.42, 0.07, 0.94, 0.02, steel)
    k.rod(x0 + 0.05, floor + 0.96, 0.42, x1 + 0.12, floor + 0.96, 0.42, 0.024, steel, 8)
  })
}

const model: BuildingDetail = {
  id: 'w1203813629',
  name: 'Newnham College Library',
  partOf: 'w628604790',
  view: [-660, 394, -650, 406.8, 4],
  wall: orange,
  roof: sheet,
  eaves: parapet,
  roofRise: 3.6,
  mass(k, site) {
    inFrame(k, site, 4, 5, (p, base) => {
      const west = -3.6,
        north = p[31][1]
      // Horner Markwick library, clockwise from the drum.
      const cx = (p[24][0] + p[31][0]) / 2,
        cz = (p[24][1] + p[31][1]) / 2 - 0.2,
        r = (p[24][0] - p[31][0]) / 2
      drum(k, cx, cz, r, north, base)
      const slit = { x: -0.12, w: 0.46, low: 1.36, high: 2.66 }
      modern(k, [cx - r, north], [west, north], base, [slit], () => glazed(k, slit, 1))
      // One straight wall from the drum to the corner behind the Katharine
      // Stephen Room, with a long window at first-floor level. A street tree
      // hides the middle of the window in the photograph.
      const long = { x: 0.32, w: 5.95, low: 3.8, high: 5.12 },
        vent = { x: -0.88, w: 0.4, low: 2.4, high: 2.72 }
      // The vent lies below the window, so the wall is cut in two halves.
      side(k, p[19], [cx + r, p[24][1]], (w) => {
        const split = 3
        pierced(k, w, base, split, orange, [vent])
        k.at(0, split, 0, 0, () =>
          pierced(k, w, 0, band + 0.02 - split, orange, [
            { ...long, low: long.low - split, high: long.high - split },
          ])
        )
        k.box(0, split, 0, w, 0.014, 0.012, joint)
        glazed(k, vent, 1)
        glazed(k, long, 4)
        coping(k, w)
      })
      // A walled yard about 1.7 m high, hidden behind the street wall.
      for (const i of [20, 21, 22])
        side(k, p[i], i === 22 ? p[23] : p[i + 1], (w) => {
          pierced(k, w, base, 1.62, orange)
          k.box(0, 1.68, -0.12, w + 0.06, 0.12, 0.42, dark)
        })

      // Lobby in the angle behind the Katharine Stephen Room.
      const corner: Vec2 = [p[19][0], p[14][1]]
      modern(k, corner, p[19], base)
      for (const i of [15, 16, 17])
        side(k, p[i], p[i + 1], (w) => {
          k.box(0, 0.06, -0.06, w, 0.24, 0.2, dark)
          k.box(0, 1.7, -0.08, w, 3.2, 0.04, dusk)
          for (const s of sides) k.box((s * (w - 0.07)) / 2, 1.7, -0.05, 0.08, 3.2, 0.12, frame)
          k.box(0, 2.3, -0.05, w, 0.06, 0.1, frame)
          k.box(0, 3.36, -0.04, w + 0.06, 0.26, 0.22, dark)
        })
      plane(
        k,
        [p[15], p[16], p[17], p[18], corner].map(([x, z]): Point => [x, 3.45, z]),
        sheet
      )

      // East wing. Projecting box window in the gable towards the court.
      const tall = { x: -2.2, w: 0.46, low: 2.75, high: 4.45 },
        wide = { x: 0.6, w: 1.2, low: 2.75, high: 4.75 }
      modern(k, p[14], [corner[0] + 0.02, corner[1]], base, [tall, wide], () => {
        glazed(k, tall, 1)
        glazed(k, wide, 2)
      })
      const ground = { x: 0.05, w: 1.4, low: 0.32, high: 2.05 }
      modern(k, p[13], p[14], base, [ground], () => glazed(k, ground, 1))
      modern(k, p[12], p[13], base)
      const half = 2.62
      side(k, p[11], p[12], (w) => {
        const doors = { x: -0.1, w: 1.75, low: 0.08, high: 2.05 }
        pierced(k, w, base, band + 0.02, orange, [doors])
        glazed(k, doors, 2)
        coping(k, w, -w / 2, -half - 0.02)
        coping(k, w, half + 0.02, w / 2)
        peak(k, half)
        // Dark box, glazed above a solid panel and down both cheeks.
        k.at(-0.2, 0, 0.32, 0, () => {
          const b = 3.4
          k.box(0, 2.16, 0, b + 0.1, 0.22, 0.72, frame)
          k.box(0, 5.2, 0.02, b + 0.14, 0.12, 0.76, frame)
          k.box(0, 2.76, 0.3, b, 1.0, 0.06, 'enamel:#323c4b')
          k.box(0, 4.2, 0.28, b, 1.9, 0.04, dusk)
          k.box(0, 3.72, -0.05, b - 0.1, 3, 0.5, '#20272d')
          for (const s of sides) {
            k.box(s * (b / 2 - 0.02), 3.7, 0.02, 0.05, 2.9, 0.58, 'glass:#5d6d74')
            for (const z of [-0.28, 0.31]) k.box((s * b) / 2, 3.68, z, 0.09, 3, 0.09, frame)
          }
          for (const x of [-0.25, 0.25]) k.box(x * b, 3.68, 0.32, 0.06, 2.96, 0.08, frame)
          k.box(0, 3.28, 0.33, b, 0.07, 0.08, frame)
        })
      })
      modern(k, p[10], p[11], base)
      const small = { x: 0, w: 0.95, low: 0.4, high: 2.05 }
      modern(k, p[9], p[10], base, [small], () => glazed(k, small, 1))
      modern(k, p[8], p[9], base)
      modern(k, p[7], p[8], base)
      modern(k, p[6], p[7], base)
      modern(k, p[5], p[6], base)

      // Inner court. The cross range ends in another gable.
      const crossX = 4.1
      side(k, p[4], p[5], (w) => {
        const holes = [6.6, 9.4, 12.2, 15].map((x) => ({ x: x - w / 2 + 0.6, w: 1.5, low: 1, high: 2.6 }))
        pierced(k, w, base, band + 0.02, orange, holes, false)
        for (const o of holes) glazed(k, o, 2)
        coping(k, w, -w / 2, crossX - w / 2 - 2.4)
        coping(k, w, crossX - w / 2 + 2.4, w / 2)
        k.at(crossX - w / 2, 0, 0, 0, () => peak(k, 2.34))
      })
      modern(k, p[3], p[4], base)
      modern(k, [west, p[2][1]], p[3], base)

      // West face with both long gables over the old library's roofs.
      const n = { z: -14.6, half: 2.72 },
        s = { z: -7.95, half: 2.66 }
      side(k, [west, north], [west, p[2][1]], (w) => {
        const u = (z: number) => z - (north + p[2][1]) / 2
        pierced(k, w, base, band + 0.02, orange)
        coping(k, w, -w / 2, u(n.z) - n.half - 0.05)
        coping(k, w, u(n.z) + n.half + 0.05, u(s.z) - s.half - 0.05)
        coping(k, w, u(s.z) + s.half + 0.05, w / 2)
        for (const g of [n, s]) k.at(u(g.z), 0, 0, 0, () => peak(k, g.half))
        // Hopper and pipe beside the first gable.
        k.box(u(-17.55), 5.35, 0.16, 0.3, 0.34, 0.28, frame)
        k.cyl(u(-17.55), 4, 0.14, 0.055, 0.055, 2.6, frame, 8)
      })

      // Flat roofs between the outer walls.
      for (const [x0, x1, z0, z1] of [
        [west, 0, north, p[2][1]],
        [0, p[5][0], north, 0],
        [p[5][0], corner[0], north, p[6][1]],
        [corner[0], p[13][0], corner[1], p[7][1]],
        [p[13][0], p[11][0], p[12][1], p[11][1]],
        [p[7][0], p[9][0], p[7][1], p[8][1]],
      ])
        plane(
          k,
          [
            [x0, flat, z0],
            [x1, flat, z0],
            [x1, flat, z1],
            [x0, flat, z1],
          ],
          sheet
        )
      // Galvanised rail on the flat at the corner, seen in 2009 and 2017.
      const guard: Vec2[] = [
        [20.35, -18.2],
        [20.35, -19.35],
        [14.6, -19.4],
      ]
      for (let i = 1; i < guard.length; i++) {
        const [a, b] = [guard[i - 1], guard[i]]
        for (const y of [6.62, 7.02]) k.rod(a[0], y, a[1], b[0], y, b[1], 0.018, steel, 6)
      }
      for (const [x, z] of [...guard, [18.4, -19.37], [16.5, -19.38]])
        k.box(x, 6.5, z, 0.035, 1.1, 0.035, steel)
      const east = 20.4
      k.at(0, 0, n.z, 0, () => lantern(k, west + 0.05, east, n.half, [true, true]))
      k.at(0, 0, s.z, 0, () => lantern(k, west + 0.05, 19.6, s.half, [true, true]))
      side(k, [east, n.z + n.half], [east, n.z - n.half], () => peak(k, n.half, flat))
      side(k, [19.6, s.z + s.half], [19.6, s.z - s.half], () => peak(k, s.half, flat))
      const wingZ = (p[11][1] + p[12][1]) / 2
      k.at(0, 0, wingZ, 0, () => lantern(k, 23.4, p[11][0] - 0.05, half, [true, true]))
      side(k, [23.4, wingZ - half], [23.4, wingZ + half], () => peak(k, half, flat))
      // The cross range runs from the northern rooflight to the court.
      k.at(crossX, 0, 0, -Math.PI / 2, () => lantern(k, n.z + 0.3, -0.05, 2.34, [false, true]))

      oldLibrary(k, p, base, west, north)
    })
    if (k.scope !== 'building')
      terrain(k, () => {
        for (const id of ['library-wall', 'library-return']) {
          const { a, b } = span(id)
          streetWall(k, a, b)
        }
      })
    libraryGrounds(k)
    return true
  },
}

function oldLibrary(k: Kit, p: Vec2[], base: number, west: number, north: number) {
  const x0 = -20.7,
    x1 = -14.35,
    mid = (x0 + x1) / 2,
    w = x1 - x0
  const eave = 5.9,
    ridge = 8.45,
    south = -6.6
  side(k, [x1, north], [x0, north], (d) => naveGable(k, d, base, eave, ridge, true))
  side(k, [x0, south], [x1, south], (d) => {
    naveGable(k, d, 3.6, eave, ridge, false)
    // Half-round light over the lower roofs at the garden end.
    fanlight(k, 0, 6.35, 2.2, 6, 0.1, 0.02)
  })
  for (const x of [x0, x1]) {
    const s = x === x0 ? -1 : 1
    plane(
      k,
      [
        [x + s * 0.2, eave - 0.1, north],
        [x + s * 0.2, eave - 0.1, south],
        [mid, ridge, south],
        [mid, ridge, north],
      ],
      tile
    )
    const a: Vec2 = [x, north],
      b: Vec2 = [x, south]
    side(k, s > 0 ? b : a, s > 0 ? a : b, (d) => {
      k.box(0, (eave + base) / 2, -0.15, d, eave - base, 0.3, red)
      k.box(0, eave - 0.12, 0.04, d - 0.7, 0.16, 0.26, 'enamel:#4d565c')
    })
  }
  k.rod(mid, ridge, north, mid, ridge, south, 0.1, 'slate:#a86a52', 6)
  apse(k, -9.5, -15.3, 4.05, mid + 1, base)

  // Blue-brick link along the street, under the apse.
  const link = 3.02
  side(k, [west, north], [x1, north], (d) => {
    const light = { x: -d / 2 + 2.45, w: 0.7, low: 0.5, high: 2.2 }
    pierced(k, d, base, link - 0.1, blue, [light], false)
    glazed(k, light, 1, undefined, 'glass:#8fa6a8')
    k.box(0, link, -0.12, d + 0.04, 0.24, 0.44, dark)
    k.cyl(-d / 2 + 0.3, 1.5, 0.1, 0.05, 0.05, 2.7, frame, 8)
    k.box(-d / 2 + 0.3, 2.72, 0.12, 0.3, 0.24, 0.22, frame)
  })
  const lower = (a: number, b: number, c: number, d: number, y: number, finish = sheet) =>
    plane(
      k,
      [
        [a, y, c],
        [b, y, c],
        [b, y, d],
        [a, y, d],
      ],
      finish
    )
  lower(x1, west, north, -11, link - 0.05)
  // Higher flats south of the apse, stepping down towards the court.
  const step = (a: Vec2, b: Vec2, low: number, high: number) =>
    side(k, a, b, (d) => {
      k.box(0, (low + high) / 2, -0.12, d, high - low, 0.24, red)
      k.box(0, high, -0.1, d, 0.1, 0.36, lead)
    })
  lower(x1, west, -11, -6.2, 5.28)
  step([west, -11], [x1, -11], 2.8, 5.32)
  lower(x0, west, -6.25, -3.4, 6.05)
  step([x0, -3.4], [west, -3.4], 3.5, 6.1)
  step([west, -6.25], [x1, -6.25], 5.2, 6.1)
  step([x0, -6.25], [x0, -3.4], 3.5, 6.1)

  // Low rooms to the west and south around a small light well.
  const g = p[33],
    q = p[34],
    low = 3.95
  const well = [-24.2, -21.6, -16.6, -7.4]
  lower(g[0], x0, g[1] - 0.02, well[2], 4.4)
  lower(g[0], well[0], well[2], well[3], low)
  lower(well[1], x0, well[2], well[3], low)
  lower(q[0], x0, well[3], q[1], low)
  lower(well[0], well[1], well[2], well[3], 2.5, 'flags:#a9a59b')
  // The well is seen from inside, so its walls face inwards.
  for (const [a, b] of [
    [
      [well[1], well[2]],
      [well[0], well[2]],
    ],
    [
      [well[0], well[2]],
      [well[0], well[3]],
    ],
    [
      [well[0], well[3]],
      [well[1], well[3]],
    ],
    [
      [well[1], well[3]],
      [well[1], well[2]],
    ],
  ] as [Vec2, Vec2][])
    side(k, b, a, (d) => {
      k.box(0, 3.22, -0.1, d, 1.5, 0.2, white)
      const lights = Math.max(1, Math.round(d / 1.6))
      for (let i = 0; i < lights; i++)
        panes(k, d * ((i + 0.5) / lights - 0.5), 2.62, d / lights - 0.2, 1.1, 3, 2, {
          frame: 0.06,
          cill: false,
        })
    })
  const face = (a: Vec2, b: Vec2, height: number, bays: number) =>
    wall(k, a, b, base, height, red, (d) => {
      k.box(0, height - 0.02, 0.03, d, 0.16, 0.4, lead)
      for (let i = 0; i < bays; i++)
        panes(k, d * ((i + 0.5) / bays - 0.5), 1, 1.15, 1.95, 3, 4, { frame: 0.1, rail: 0.5 })
    })
  shingledBay(k, [x0, g[1]], g, base, g[1] - north)
  face(g, q, low, 0)
  face(q, p[0], low, 2)
  const link2 = 3.7
  face(p[0], p[1], link2, 2)
  face(p[1], p[2], link2, 0)
  face(p[2], [west, p[2][1]], link2, 0)
  plane(
    k,
    [
      [x0, link2, -3.45],
      [p[2][0], link2, -3.45],
      [p[2][0], link2, p[2][1]],
      [p[1][0], link2, p[1][1]],
      [p[0][0], link2, p[0][1]],
      [x0, link2, p[0][1] - 0.03],
    ],
    sheet
  )
  lower(p[2][0], west, -3.45, p[2][1], link2)
}
export default model
