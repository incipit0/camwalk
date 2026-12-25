import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length } from '../streetPlan'
import { sheet, threshold, walls, type P3 } from './placeParts'

// Shared parts of the four brick pavilions by Mill Park: slot windows that move
// from floor to floor, balconies in glass or in bronze with a pattern of leaves,
// a bronze ground storey and a bronze attic. places/millPark.ts lists the sources.
const brick = 'stock:#bdc3d3',
  bronze = 'metal:#7a6f57',
  attic = 'metal:#6e675c',
  frame = 'matte:#3a3733',
  slab = 'matte:#8fa09a',
  glass = ['glass:#4a565b', 'glass:#66747a', 'glass:#535f5e'],
  leaf = 'perforated:#a4977a',
  rail = 'matte:#4d5250'
const ground = 3.4,
  storey = 3.05

export type Pavilion = {
  /** Top of the brick and of the whole building, above the foundation. */
  wall: number
  top: number
  /** Bronze ground storey on a long side: metres from Mill Park where it starts and stops, then the door. */
  north?: [from: number, to: number, door?: number, name?: string]
  south?: [from: number, to: number, door?: number, name?: string]
  /** The top storey is an open brick frame. */
  open?: boolean
  /** The balconies of the south side stay inside the wall. */
  inset?: boolean
  /** The park end has a row of obscured glass at the ground. */
  shop?: boolean
  phase: number
}
type Gap = {
  x: number
  y: number
  w: number
  h: number
  depth?: number
  /** One brick jamb slopes in from this side. */
  splay?: number
  lights?: number
  balcony?: 'glass' | 'leaf'
  inset?: boolean
  tone?: number
}

const flat = (k: Kit, l: number, r: number, y: number, Y: number, z: number, tint: string) => {
  if (r - l > 1e-3 && Y - y > 1e-3)
    sheet(
      k,
      [
        [l, y, z],
        [r, y, z],
        [r, Y, z],
        [l, Y, z],
      ],
      tint
    )
}

/** One storey of brick with its openings, from left to right. */
function course(k: Kit, w: number, y: number, Y: number, gaps: Gap[]) {
  let from = -w / 2
  for (const g of [...gaps].sort((a, b) => a.x - b.x)) {
    const l = g.x - g.w / 2,
      r = g.x + g.w / 2
    flat(k, from, l, y, Y, 0, brick)
    flat(k, l, r, y, g.y, 0, brick)
    flat(k, l, r, g.y + g.h, Y, 0, brick)
    from = r
  }
  flat(k, from, w / 2, y, Y, 0, brick)
  for (const g of gaps) opening(k, g)
}

/** Depth lies across a quad between two points of an elevation. */
function fold(k: Kit, a: Vec2, b: Vec2, front: number, back: number, tint: string) {
  sheet(
    k,
    [
      [a[0], a[1], front],
      [a[0], a[1], back],
      [b[0], b[1], back],
      [b[0], b[1], front],
    ],
    tint
  )
}

function opening(k: Kit, g: Gap) {
  const { y, h, splay = 0, depth = 0.24, lights = 1, tone = 0 } = g
  let l = g.x - g.w / 2,
    r = g.x + g.w / 2
  const back = -depth,
    top = y + h
  if (splay) {
    // The brick slopes in to the glass from one side.
    const edge = splay < 0 ? l : r,
      inner = edge - splay * slope
    const ring: P3[] = [
      [edge, y, 0],
      [inner, y, back],
      [inner, top, back],
      [edge, top, 0],
    ]
    sheet(k, ring, brick)
    k.tri([edge, top, 0], [inner, top, 0], [inner, top, back], brick)
    k.tri([edge, y, 0], [inner, y, back], [inner, y, 0], brick)
    if (splay < 0) l = inner
    else r = inner
  }
  for (const [x, side] of [
    [l, -1],
    [r, 1],
  ])
    if (side !== splay) fold(k, [x, y], [x, top], 0, back, brick)
  fold(k, [l, top], [r, top], 0, back, brick)
  fold(k, [l, y], [r, y], 0, back, g.balcony ? slab : frame)
  flat(k, l, r, y, top, back, frame)
  const pane = (r - l - 0.1) / lights
  for (let i = 0; i < lights; i++) {
    const a = l + 0.07 + i * pane,
      tint = glass[(tone + i) % 3]
    // Tall windows have a solid light at the foot.
    const foot = lights === 1 && h > 2 ? 0.62 : 0
    if (foot) flat(k, a, a + pane - 0.05, y + 0.06, y + foot, back + 0.014, 'glass:#3a4245')
    flat(k, a, a + pane - 0.05, y + foot + 0.06, top - 0.06, back + 0.014, tint)
  }
  if (g.balcony) balcony(k, (l + r) / 2, y, g.balcony, g.inset)
}
const slope = 0.95

/** Slab, screen and handrail. `inset` keeps the screen at the wall. */
function balcony(k: Kit, x: number, y: number, kind: 'glass' | 'leaf', inset = false) {
  const w = inset ? 2.6 : 2.75,
    d = inset ? 0.06 : 1.5,
    height = 1.13
  if (!inset) k.box(x, y - 0.19, d / 2, w, 0.34, d, slab)
  const tint = kind === 'leaf' ? leaf : 'plateGlass:#c3d3d3',
    size = kind === 'leaf' ? 0.75 : 1
  const screen = (a: Vec2, b: Vec2) => {
    const run = length(a, b) * size,
      up = height * size
    const p: P3[] = [
      [a[0], y, a[1]],
      [b[0], y, b[1]],
      [b[0], y + height, b[1]],
      [a[0], y + height, a[1]],
    ]
    k.tri(p[0], p[1], p[2], tint, [
      [0, 0],
      [run, 0],
      [run, up],
    ])
    k.tri(p[0], p[2], p[3], tint, [
      [0, 0],
      [run, up],
      [0, up],
    ])
  }
  const l = x - w / 2 + 0.03,
    r = x + w / 2 - 0.03,
    z = d - 0.03
  screen([l, z], [r, z])
  k.box(x, y + height, z, w, 0.045, 0.05, rail)
  if (inset) return
  screen([l, 0], [l, z])
  screen([r, z], [r, 0])
  for (const u of [l, r]) k.box(u, y + height, d / 2, 0.05, 0.045, d, rail)
}

/** Dark metal bay with glass on three sides. */
function oriel(k: Kit, x: number, y: number, tone: number) {
  const w = 1.7,
    h = 1.6,
    d = 0.6
  k.box(x, y + h / 2, d / 2, w, h, d, frame)
  flat(k, x - w / 2 + 0.1, x + w / 2 - 0.1, y + 0.12, y + h - 0.12, d + 0.012, glass[tone % 3])
  for (const s of [-1, 1]) {
    const u = x + s * (w / 2 + 0.012)
    sheet(
      k,
      [
        [u, y + 0.12, 0.08],
        [u, y + 0.12, d - 0.1],
        [u, y + h - 0.12, d - 0.1],
        [u, y + h - 0.12, 0.08],
      ],
      glass[(tone + 1) % 3]
    )
  }
}

/** Bronze screens over the ground storey between two points, with glazed doors at one of them. */
function screens(k: Kit, l: number, r: number, base: number, door?: number, step = 0, name?: string) {
  const top = ground - 0.08
  k.box((l + r) / 2, (base + top) / 2, 0.03, r - l, top - base, 0.06, bronze)
  k.box((l + r) / 2, top + 0.03, 0.05, r - l + 0.06, 0.08, 0.12, 'metal:#a39a83')
  const panels = (a: number, b: number) => {
    if (b - a < 0.9) return
    const n = Math.max(1, Math.round((b - a) / 2.5)),
      w = (b - a) / n
    for (let i = 0; i < n; i++) {
      const p = a + i * w + 0.12,
        q = p + w - 0.24
      // Every fourth panel is a plain pair of doors.
      if (i % 4 === 2) {
        for (const x of [(p + q) / 2 - 0.02, (p + q) / 2 + 0.02])
          k.box(x, (step + 2.7) / 2 + 0.05, 0.065, 0.02, 2.6 - step, 0.012, frame)
        continue
      }
      const low = base + 0.3,
        run = (q - p) * 0.75,
        up = (top - 0.2 - low) * 0.75
      k.tri([p, low, 0.075], [q, low, 0.075], [q, top - 0.2, 0.075], leaf, [
        [0, 0],
        [run, 0],
        [run, up],
      ])
      k.tri([p, low, 0.075], [q, top - 0.2, 0.075], [p, top - 0.2, 0.075], leaf, [
        [0, 0],
        [run, up],
        [0, up],
      ])
    }
  }
  if (door === undefined) return panels(l, r)
  panels(l, door - 1.5)
  panels(door + 1.2, r)
  flat(k, door - 1, door + 1, step, step + 2.4, 0.075, glass[2])
  for (const x of [-1, 0, 1]) k.box(door + x, step + 1.2, 0.09, 0.08, 2.4, 0.06, frame)
  k.box(door, step + 2.42, 0.09, 2.08, 0.08, 0.06, frame)
  k.rod(door + 0.14, step + 0.8, 0.15, door + 0.14, step + 1.5, 0.15, 0.016, 'metal:#b9bdbd', 6)
  if (name)
    k.sign(door - 0.35, step + 2.72, 0.068, 1.5, 0.42, name, 'transparent', '#f2efe6', 0, {
      font: 'Arial,sans-serif',
      weight: 500,
      height: 0.72,
      border: false,
    })
}

/** Set-back top storey under a thin canopy with cut corners. */
function crown(k: Kit, w: number, d: number, from: number, top: number, back: number) {
  const x = w / 2 - back,
    z = d / 2 - back,
    head = top - 0.3
  for (let i = 0; i < 4; i++) {
    const [half, out] = i % 2 ? [z, x] : [x, z],
      turn = (i * Math.PI) / 2
    k.at(out * Math.sin(turn), 0, out * Math.cos(turn), turn, () => {
      flat(k, -half, half, from, head, 0, attic)
      const n = Math.round((2 * half) / 3.4),
        bay = (2 * half) / n
      for (let j = 0; j < n; j++) {
        const u = (j + 0.5) * bay - half
        flat(k, u - bay * 0.36, u + bay * 0.36, from + 0.35, head - 0.18, 0.02, glass[(i + j) % 3])
        k.box(u, (from + head) / 2 + 0.1, 0.03, 0.07, head - from - 0.5, 0.05, frame)
      }
    })
  }
  const X = x + 0.75,
    Z = z + 0.75,
    cut = 1.5
  const edge: Vec2[] = [
    [-X + cut, Z],
    [X - cut * 1.6, Z],
    [X, Z - cut],
    [X, -Z + cut * 1.4],
    [X - cut, -Z],
    [-X + cut * 1.6, -Z],
    [-X, -Z + cut],
    [-X, Z - cut * 1.4],
  ]
  const upper = edge.map(([u, v]): P3 => [u * 0.965, top, v * 0.95])
  sheet(k, upper, 'metal:#8a8478')
  sheet(k, edge.map(([u, v]): P3 => [u, head, v]).reverse(), attic)
  edge.forEach(([u, v], i) => {
    const j = (i + 1) % 8
    sheet(k, [[u, head, v], [edge[j][0], head, edge[j][1]], upper[j], upper[i]], 'metal:#837c6e')
  })
}

export function pavilion(k: Kit, site: Feature, spec: Pavilion) {
  const { wall, top, open, phase } = spec
  const floors = Math.floor((wall - ground + 0.1) / storey) - (open ? 1 : 0)
  const level = (n: number) => ground + (n - 1) * storey,
    upper = open ? level(floors + 1) : wall
  walls(k, site, wall, (face, base, i) => {
    const { w } = face
    const at = (u: number) => (i === 1 ? u - w / 2 : w / 2 - u)
    const kind = (n: number, j: number) => ((n + j + phase) % 3 ? 'glass' : 'leaf')
    const square = (x: number, n: number, tone: number): Gap => ({
      x,
      y: level(n) + 0.85,
      w: 1.15,
      h: 1.45,
      tone,
    })
    const tall = (x: number, n: number, tone: number, splay = 0, narrow = false): Gap => ({
      x,
      y: level(n) + 0.12,
      w: (narrow ? 0.75 : 1.1) + (splay ? slope : 0),
      h: 2.3,
      splay,
      tone,
    })
    const doors = (x: number, n: number, balcony: 'glass' | 'leaf', more: Partial<Gap> = {}): Gap => ({
      x,
      y: level(n) + 0.02,
      w: 2.4,
      h: 2.4,
      lights: 3,
      balcony,
      tone: n + phase,
      ...more,
    })
    const corner = (x: number, n: number): Gap => ({
      x,
      y: n ? level(n) + 0.08 : 0.4,
      w: 2.7,
      h: n ? 2.5 : 2.45,
      depth: 0.42,
      lights: 2,
      tone: n + phase,
    })
    for (let n = 1; n <= floors; n++) {
      const shift = (n + phase) % 2 ? 0.45 : -0.45,
        gaps: Gap[] = []
      if (i === 0) {
        // Small windows and one metal bay on each floor face the street.
        const bay = (n * 2 + phase) % 5
        for (let j = 0; j < 5; j++) {
          const x = ((j + 0.5) / 5 - 0.5) * (w - 1.2) + shift * (j % 2 ? 1 : -1)
          if (j === bay) oriel(k, x, level(n) + 0.7, n + j)
          else gaps.push((n + j) % 2 ? tall(x, n, n + j, 0, true) : square(x, n, n + j))
        }
      } else if (i === 2) {
        gaps.push(doors(-w / 2 + 1.6, n, kind(n, 0)))
        gaps.push(square(-w / 2 + 4.6, n, n))
        gaps.push(tall(-w / 2 + 6.6, n, n + 1))
        gaps.push(doors(1.15 + (w > 17 ? 0.6 : 0), n, kind(n, 1)))
        if (w > 17) gaps.push(square(4.4, n, n + 2))
        gaps.push(doors(w / 2 - 1.95, n, kind(n, 2), { w: 2.7, depth: 0.95 }))
      } else {
        const inset = i === 3 && spec.inset,
          more = inset ? { inset, depth: 1.1 } : {}
        gaps.push(doors(at(3.2 + (inset ? 0 : shift)), n, kind(n, i), more))
        gaps.push(square(at(6.5 - shift * 0.4), n, n + i))
        gaps.push(doors(at(9.6 - (inset ? 0 : shift)), n, kind(n, i + 1), more))
        gaps.push(square(at(12.7 + shift * 0.4), n, n + i + 1))
        gaps.push(tall(at(15.7), n, n + i, i === 1 ? 1 : -1))
        gaps.push(square(at(18.4 - shift * 0.4), n, n + i + 2))
        if (w > 25.2) gaps.push(tall(at(20.9), n, n + i + 1, i === 1 ? -1 : 1))
        gaps.push(corner(at(w - 1.95), n))
      }
      course(k, w, level(n), n < floors ? level(n + 1) : upper, gaps)
    }
    // Ground storey
    const step = (u: number) => threshold(k, site, face, u)
    const low: Gap[] = []
    let zone: [number, number, number?, string?] | undefined
    if (i === 0) {
      zone = [w / 2 - 6.6, w / 2 - 0.6]
      for (const x of [-w / 2 + 2.2, -w / 2 + 5.2]) low.push({ x, y: 1, w: 1.1, h: 1.5, tone: 1 })
    } else if (i === 2) {
      if (!spec.shop)
        for (const [x, size] of [
          [-w / 2 + 1.6, 2.4],
          [-w / 2 + 6.4, 1.1],
          [1.15 + (w > 17 ? 0.6 : 0), 2.4],
          [w / 2 - 1.95, 2.7],
        ])
          low.push({ x, y: 0.42, w: size, h: 2.4, lights: size > 2 ? 3 : 1, tone: 1 })
    } else {
      const side = i === 1 ? spec.north : spec.south
      if (side) {
        const [a, b] = [at(side[0]), at(side[1])]
        zone = [Math.min(a, b), Math.max(a, b), side[2] === undefined ? undefined : at(side[2]), side[3]]
      }
      for (const u of [2.6, 6, 9.4, 12.8, 16, 19.2])
        if (!side || u > side[1] + 0.9 || u < side[0] - 0.9)
          low.push({ x: at(u), y: 0.42, w: 1.1, h: 2.4, tone: Math.round(u) })
      if (!spec.shop || i === 1) low.push(corner(at(w - 1.95), 0))
    }
    course(k, w, base, ground, low)
    if (zone) screens(k, zone[0], zone[1], base, zone[2], zone[2] === undefined ? 0 : step(zone[2]), zone[3])
    if (spec.shop && i > 1) {
      // Obscured glass in bronze frames, round the corner by the park
      const [a, b] = i === 2 ? [-w / 2 + 1.1, w / 2 - 0.9] : [-w / 2 + 0.9, -w / 2 + 6.4],
        n = Math.round((b - a) / 1.9)
      k.box((a + b) / 2, ground / 2, 0.02, b - a, ground - 0.1, 0.04, bronze)
      for (let j = 0; j < n; j++) {
        const x = a + ((j + 0.5) * (b - a)) / n
        flat(k, x - 0.84, x + 0.84, 0.22, 2.75, 0.052, j % 4 ? 'glass:#8fa3a3' : 'glass:#51605f')
      }
    }
    // Darker headers stand out of the brick on the street front.
    if (i === 0)
      for (let j = 0; j < 44; j++) {
        const x = (((j * 0.618) % 1) - 0.5) * (w - 1),
          y = ground + 0.5 + ((j * 0.7549) % 1) * (upper - ground - 1)
        if (Math.abs(((((y - ground) % storey) + storey) % storey) - 1.5) < 1 && j % 2) continue
        k.box(x, y, 0.03, 0.11, 0.07, 0.06, 'stock:#9798a6')
      }
    if (open) {
      const n = Math.round(w / 3.6),
        bay = (w - 0.8) / n
      for (let j = 0; j <= n; j++) {
        // A corner post belongs to the wall on its left.
        if (j === n) continue
        k.box(
          -w / 2 + 0.4 + j * bay,
          (upper + wall) / 2 - 0.28,
          -0.25,
          j ? 0.7 : 0.8,
          wall - upper - 0.56,
          0.5,
          brick
        )
      }
      k.box(0, wall - 0.28, -0.25, w, 0.56, 0.5, brick)
      flat(k, -w / 2 + 0.4, w / 2 - 0.4, upper + 0.05, upper + 1.1, -0.22, 'plateGlass:#c3d3d3')
      k.box(0, upper + 1.12, -0.22, w - 0.8, 0.05, 0.05, rail)
    }
    k.box(0, wall + 0.03, -0.22, w + 0.04, 0.07, 0.52, 'metal:#5a544c')
    if (!open) k.box(0, wall + 0.75, -0.9, w - 1.7, 0.045, 0.045, rail)
  })
  const [a, b, c] = site.points,
    d = length(b, c),
    w = length(a, b)
  const middle = site.points.reduce((s, p) => [s[0] + p[0] / 4, s[1] + p[1] / 4], [0, 0])
  const yaw = Math.atan2(a[1] - b[1], b[0] - a[0])
  k.at(middle[0], 0, middle[1], yaw, () => {
    const roof = open ? upper : wall - 0.02
    sheet(
      k,
      [
        [-w / 2, roof, d / 2],
        [w / 2, roof, d / 2],
        [w / 2, roof, -d / 2],
        [-w / 2, roof, -d / 2],
      ],
      'matte:#77746f'
    )
    crown(k, w, d, roof, open ? top - 0.42 : top, open ? 1.7 : 1.9)
  })
}
