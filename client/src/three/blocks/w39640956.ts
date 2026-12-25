import type { Feature, Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { foliage, leafyShrub } from '../plants'
import {
  block,
  bracket,
  column,
  curve,
  deck,
  disc,
  face,
  glazing,
  grow,
  onSide,
  palm,
  punched,
  rect,
  ring,
  soffit,
  spandrel,
  sweep,
} from '../regional/judgeParts'
import { sainsbury } from '../regional/judgeSainsbury'
import { pave, type P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// Cambridge Judge Business School. Old Addenbrooke's Hospital of 1766 and the
// 1820s, refronted by Matthew Digby Wyatt in 1863 to 1866, converted by John
// Outram in 1991 to 1995, with an east wing by Stanton Williams of 2015 to 2018.
// https://historicengland.org.uk/listing/the-list/list-entry/1126031
// https://www.geograph.org.uk/photo/8207326 (29 November 2025): the whole front,
// from which its bays, storeys and colours are scaled.
// https://www.geograph.org.uk/photo/7780785 (July 2023) and 7018302: door and bay.
// https://www.geograph.org.uk/photo/6535877: south half of the front, over Browns.
// Undated Commons views of the front in steep perspective and of the north court
// give the arcades, the striped columns, the Gallery and its palms.
// Outline: OpenStreetMap. Heights: Environment Agency 1 m survey. The number of
// bays in the wings, the letters on the north frieze, the rear windows and the
// columns above the yard are estimates. A low link of about 2018 in the north
// court lies outside the mapped outline, so it is left out.
const gault = 'paintedStock:#d6c291',
  red = 'paintedStock:#b4583a',
  stone = 'portland:#dccfae',
  blue = '#2a4096',
  glass = 'glass:#33454f',
  navy = '#1f2a44',
  black = '#1d2024',
  green = '#7f9a72',
  engineering = 'paintedStock:#46484c',
  yellow = 'paintedStock:#d0ae66',
  felt = 'matte:#6f6d66'
const foot = -0.5,
  /** Main wall. The path runs close by, so steps and buttresses stay near the outline. */
  wall = -0.4,
  roof = 19.8
const bay = 35.8 / 9,
  pitch = 2.24,
  arcades = [35.8, 55.6],
  centre = 51.3

/** Sash with one post and a meeting rail, set back in its opening. */
const sash = (k: Kit, x: number, y: number, w: number, h: number, z: number, posts = [0.5]) =>
  glazing(k, [x - w / 2, x + w / 2], [y, y + h], z, blue, glass, { posts, rails: [0.5] })

const cornice = (z: number, y: number): Vec2[] => [
  [z, y],
  [z + 0.1, y + 0.08],
  [z + 0.1, y + 0.58],
  [z + 0.72, y + 0.74],
  [z + 0.72, y + 0.8],
  [z + 0.88, y + 0.82],
  [z + 0.88, y + 1.16],
  [z - 0.9, y + 1.36],
  [z - 0.9, roof],
]
const corniceTints = [stone, gault, green, green, navy, navy, 'slate:#4b5563', felt]
/** Green cornice on black brackets under a dark blue edge. */
function eaves(k: Kit, x: number, X: number, z: number, y: number, turn: Vec2 = [0, 0], brackets = true) {
  sweep(k, x, X, cornice(z, y), corniceTints, turn)
  const n = brackets ? Math.round((X - x) / 0.66) : 0
  for (let i = 0; i < n; i++) {
    const c = x + ((i + 0.5) * (X - x)) / n
    bracket(k, c, 0.2, [y + 0.16, y + 0.72], [z + 0.1, z + 0.68], black)
  }
}

/** Buttress in two stages with stone weatherings. */
function buttress(k: Kit, x: number) {
  const h = 0.36,
    out = [wall + 0.66, wall + 0.32, wall + 0.12]
  sweep(
    k,
    x - h,
    x + h,
    [
      [out[0], foot],
      [out[0], 4.7],
      [out[1], 5.35],
      [out[1], 9.6],
      [out[2], 10.2],
    ],
    [gault, stone, gault, stone]
  )
  for (const s of [-1, 1])
    for (const [y, Y, z, inner, top] of [
      [foot, 4.7, out[0], out[1], 5.35],
      [5.35, 9.6, out[1], out[2], 10.2],
    ]) {
      const side: P3[] = [
        [x + s * h, y, z],
        [x + s * h, y, wall],
        [x + s * h, top, wall],
        [x + s * h, top, inner],
        [x + s * h, Y, z],
      ]
      face(k, s > 0 ? side : side.reverse(), gault)
    }
}

/** Bays of a long wing. The blind arcade stands forward and carries the top storey. */
function wing(k: Kit, x: number, n: number, end: number, corner: -1 | 1) {
  const front = wall + 0.16,
    X = x + n * bay,
    quarter = bay / 4,
    spring = 13.3,
    r = 0.76,
    shelf = 14.75
  for (let i = 0; i < n; i++) {
    const l = x + i * bay,
      c = l + bay / 2
    punched(
      k,
      [l, l + bay],
      [foot, shelf + 0.1],
      wall,
      c,
      [
        { y: 1.6, w: 1.3, h: 1.8, rise: 0.22, steps: 4 },
        { y: 6, w: 1.3, h: 3.2 },
        { y: 11, w: 1.2, h: 2.9, rise: 0.6, steps: 6 },
      ],
      gault
    )
    const back = wall - 0.16
    sash(k, c, 1.6, 1.3, 1.8, back)
    sash(k, c, 6, 1.3, 3.2, back)
    sash(k, c, 11, 1.2, 2.9, back)
    ring(k, c, spring, back + 0.035, 0.52, 0.61, blue, 6, Math.PI)
    for (const q of i ? [l, c] : [c]) {
      const head = curve(q, spring, r, r, 5)
      spandrel(k, head, shelf, front, gault)
      for (const [a, b] of [
        [q - quarter, q - r],
        [q + r, q + quarter],
      ])
        rect(k, a, b, spring, shelf, front, gault)
      soffit(k, head, front, wall, red)
      ring(k, q, spring, front + 0.015, r, quarter - 0.01, red, 5, Math.PI)
    }
    for (const q of [c - quarter, c + quarter]) {
      block(k, [q - 0.08, q + 0.08], [10.8, 13.05], [wall, wall + 0.14], stone, 'flr')
      block(k, [q - 0.19, q + 0.19], [13.05, spring], [wall, front + 0.02], stone, 'flr')
    }
    // Two narrow lights over each bay.
    for (const [a, b, q] of i
      ? [
          [l - quarter, l + quarter, l],
          [l + quarter, l + 3 * quarter, c],
        ]
      : [[l + quarter, l + 3 * quarter, c]]) {
      punched(k, [a, b], [15.05, 19.2], front, q, [{ y: 16.1, w: 0.75, h: 2.7 }], gault)
      sash(k, q, 16.1, 0.75, 2.7, front - 0.16, [])
    }
  }
  // Plain ends beside the arcades and at the corners.
  for (const [a, b] of [
    [x, x + quarter],
    [X - quarter, X],
  ]) {
    rect(k, a, b, 10.8, shelf, front, gault)
    rect(k, a, b, 15.05, 19.2, front, gault)
    block(k, [a, b], [10.8, shelf], [wall, front], gault, 'lr')
  }
  const [low, high] = [Math.min(x, end), Math.max(X, end)]
  if (end > X) {
    rect(k, X, end, foot, 10.8, wall, gault)
    rect(k, X, end, 10.8, 19.2, front, gault)
  }
  for (const [z, y, h, d] of [
    [wall, 5.38, 0.3, 0.09],
    [wall, 10.5, 0.3, 0.24],
    [front, shelf, 0.3, 0.1],
  ])
    sweep(
      k,
      low,
      high,
      [
        [z, y],
        [z + d, y + 0.08],
        [z + d, y + h - 0.04],
        [z, y + h],
      ],
      stone
    )
  rect(k, low, high, 15.5, 15.95, front + 0.012, 'paintedStock:#b3bd92')
  block(k, [low, high], [foot, 0.55], [wall, wall + 0.08], stone, 'ft')
  for (let i = 0; i <= n; i++) buttress(k, x + i * bay + (i ? (i === n && end <= X ? -0.4 : 0) : 0.4))
  if (end > X) buttress(k, end - 0.4)
  eaves(k, low, high, front, 19.2, corner < 0 ? [1, 0] : [0, 1])
}

/** Five open arches on each of two storeys, a colonnade and a loggia. */
function arcade(k: Kit, x: number, cool: number, letters: string) {
  const n = 5,
    X = x + n * pitch,
    ends: Vec2 = [x, X]
  const supports = Array.from({ length: n + 1 }, (_, i) => x + i * pitch + (i ? (i === n ? -0.22 : 0) : 0.22))
  const arches = (spring: number, top: number, depth: number, r: number) => {
    for (let i = 0; i < n; i++) {
      const c = x + (i + 0.5) * pitch,
        head = curve(c, spring, r, r, 8)
      spandrel(k, head, top, wall, gault)
      rect(k, c - pitch / 2, c - r, spring, top, wall, gault)
      rect(k, c + r, c + pitch / 2, spring, top, wall, gault)
      soffit(k, head, wall, wall - depth, red)
      ring(k, c, spring, wall + 0.015, r, pitch / 2 - 0.01, red, 8, Math.PI)
    }
  }
  const course = (y: number, h: number, d: number) =>
    sweep(
      k,
      x,
      X,
      [
        [wall, y],
        [wall + d, y + 0.07],
        [wall + d, y + h - 0.05],
        [wall, y + h],
      ],
      stone
    )
  /** End walls and ceiling of an open storey. */
  const room = (y: number, Y: number, back: number, tint: string, ceiling: string) => {
    block(k, [x - 1, x], [y, Y], [back, wall], tint, 'r')
    block(k, [X, X + 1], [y, Y], [back, wall], tint, 'l')
    block(k, ends, [Y, Y + 1], [back, wall], ceiling, 'u')
  }

  // Ground: walk with red and blue walls behind stone columns.
  const back = wall - 2.7,
    floor = 0.16
  arches(3.4, 5.4, 0.42, 0.86)
  room(floor, 4.6, back, '#5f9fc6', '#d5ccb4')
  block(k, ends, [foot, floor], [back, wall + 0.05], 'flags:#d0c5ad', 'ft')
  block(k, ends, [foot, floor - 0.15], [wall, wall + 0.42], stone, 'ftlr')
  for (const q of supports) {
    block(k, [q - 0.29, q + 0.29], [floor, 0.92], [wall - 0.5, wall + 0.05], stone, 'flrt')
    column(k, q, wall - 0.21, 0.92, 3.4, 0.17, stone)
  }
  for (let i = 0; i < n; i++) {
    const c = x + (i + 0.5) * pitch
    rect(k, c - pitch / 2, c + pitch / 2, floor, 4.6, back, i === cool ? '#5f9fc6' : '#c65340')
    if (i === cool) {
      ring(k, c, 2.9, back + 0.02, 0.36, 0.5, '#23357f', 12)
      disc(k, c, 2.9, back + 0.02, 0.36, '#d5ccb4', 12)
      continue
    }
    glazing(k, [c - 0.66, c + 0.66], [floor, 2.75], back + 0.03, blue, glass, { posts: [0.5], rails: [0.36] })
    face(
      k,
      [...curve(c, 2.75, 0.66, 0.66, 8)].reverse().map(([u, y]): P3 => [u, y, back + 0.03]),
      glass
    )
    ring(k, c, 2.75, back + 0.06, 0.58, 0.68, blue, 8, Math.PI)
  }

  // First floor: glass with a large circle in each arch.
  const pane = wall - 0.42,
    bar = '#22404a'
  course(5.4, 0.3, 0.12)
  rect(k, x, X, 5.65, 5.95, wall, gault)
  block(k, ends, [5.6, 5.95], [pane, wall], stone, 't')
  arches(8.3, 9.95, 0.42, 0.87)
  rect(k, x, X, 5.95, 9.35, pane, glass)
  rect(k, x, X, 5.95, 6.05, pane + 0.03, bar)
  rect(k, x, X, 7.36, 7.46, pane + 0.03, bar)
  for (const q of supports) column(k, q, wall - 0.2, 5.95, 8.3, 0.14, stone, 6)
  for (let i = 0; i < n; i++) {
    const c = x + (i + 0.5) * pitch
    ring(k, c, 8.29, pane + 0.05, 0.77, 0.86, bar, 14)
    rect(k, c - 0.035, c + 0.035, 6.05, 7.36, pane + 0.03, bar)
  }

  // Second floor: patterned brick panels under slim columns.
  const deep = wall - 2.2,
    lintel = 14.25
  course(9.9, 0.26, 0.12)
  rect(k, x, X, 10.12, 11.05, wall - 0.03, 'paintedStock:#a9623d')
  block(k, ends, [11.05, 11.2], [wall - 0.34, wall + 0.05], stone, 'ftb')
  for (const q of supports) {
    block(k, [q - 0.19, q + 0.19], [10.12, 11.05], [wall - 0.03, wall + 0.03], stone)
    column(k, q, wall - 0.17, 11.2, lintel, 0.12, stone, 6)
  }
  for (let i = 0; i < n * 6; i++) {
    const c = x + ((i + 0.5) * pitch) / 6,
      y = 10.585,
      z = wall - 0.018
    face(
      k,
      [
        [c, y - 0.36, z],
        [c + 0.16, y, z],
        [c, y + 0.36, z],
        [c - 0.16, y, z],
      ],
      i % 2 ? 'paintedStock:#dba750' : 'paintedStock:#6f4334'
    )
  }
  room(10.9, lintel, deep, '#4f94b8', '#d8cfb8')
  rect(k, x, X, 10.9, lintel, deep, 'paintedStock:#b7a67c')
  for (let i = 0; i < n; i++) {
    const c = x + (i + 0.5) * pitch
    glazing(k, [c - 0.8, c + 0.8], [11, 13.8], deep + 0.03, i === cool ? '#4f94b8' : '#dfd9c8', glass, {
      posts: [0.33, 0.67],
      rails: [0.36, 0.7],
    })
  }
  rect(k, x, X, lintel, 15.6, wall, stone)
  k.sign(x + (n * pitch) / 2, 14.93, wall + 0.012, 10.6, 0.62, letters, 'transparent', '#84734e', 0, {
    font: 'Georgia,serif',
    weight: 700,
    height: 0.62,
    tracking: letters.length > 9 ? 0.55 : 1.15,
    border: false,
  })

  // Top loggia: lattice rail between posts half red and half light blue.
  const rail = wall - 0.05,
    plum = '#6d2f40',
    top = 18.85
  sweep(
    k,
    x,
    X,
    [
      [wall, 15.55],
      [wall + 0.2, 15.7],
      [wall + 0.2, 15.88],
      [wall - 0.4, 15.92],
    ],
    stone
  )
  for (const y of [15.96, 16.72]) rect(k, x, X, y, y + 0.09, rail, plum)
  for (let i = 0; i < n * 4; i++) {
    const a = x + (i * pitch) / 4,
      b = a + pitch / 4
    for (const [l, r] of [
      [a, b],
      [b, a],
    ])
      face(
        k,
        l < r
          ? [
              [l, 16.02, rail],
              [l + 0.08, 16.02, rail],
              [r, 16.72, rail],
              [r - 0.08, 16.72, rail],
            ]
          : [
              [l - 0.08, 16.02, rail - 0.01],
              [l, 16.02, rail - 0.01],
              [r + 0.08, 16.72, rail - 0.01],
              [r, 16.72, rail - 0.01],
            ],
        plum
      )
  }
  for (const q of supports) {
    block(k, [q - 0.18, q + 0.18], [15.9, 17], [wall - 0.4, wall], 'paintedStock:#8e3b30', 'flr')
    block(k, [q - 0.15, q + 0.15], [17, top], [wall - 0.36, wall - 0.03], '#8ec3dd', 'flr')
  }
  // The ceiling lies just above the underside of the plum edge.
  room(15.9, top + 0.01, deep, '#a86a52', '#cfc4ac')
  rect(k, x, X, 15.9, top, deep, '#8a6654')
  for (let i = 0; i < n; i++) sash(k, x + (i + 0.5) * pitch, 16.6, 1.3, 1.9, deep + 0.03)
  block(k, ends, [top, 19.12], [wall - 0.5, wall + 0.34], plum, 'fu')
  for (let i = 0; i < 30; i++) disc(k, x + ((i + 0.5) * n * pitch) / 30, 19.1, wall + 0.355, 0.18, '#7f3344', 5)
  face(
    k,
    [
      [x, 19.2, wall + 0.4],
      [X, 19.2, wall + 0.4],
      [X, 20.4, wall - 2.6],
      [x, 20.4, wall - 2.6],
    ],
    'slate:#4b5563'
  )
}

/** Central pavilion with its porch, canted bay and pediment. */
function pavilion(k: Kit) {
  const half = 4.3,
    plane = -0.25,
    top = 19.6
  const storeys = [
    { y: 6.2, h: 3.5 },
    { y: 11.3, h: 3.6 },
  ]
  for (const s of [-1, 1]) {
    const c = s * 3.55,
      a = s < 0 ? -half : 2.8
    punched(
      k,
      [a, a + 1.5],
      [foot, top],
      plane,
      c,
      [{ y: 1.8, h: 2.6 }, ...storeys, { y: 15.95, h: 3 }].map((o) => ({ ...o, w: 0.72 })),
      gault
    )
    for (const { y, h } of [{ y: 1.8, h: 2.6 }, ...storeys, { y: 15.95, h: 3 }])
      sash(k, c, y, 0.72, h, plane - 0.16, [])
    rect(k, a, a + 1.5, 15.2, 15.7, plane + 0.012, 'paintedStock:#b3bd92')
    block(k, [a, a + 1.5], [10.3, 10.52], [plane, plane + 0.09], stone, 'ftlru')
  }
  block(k, [-half, half], [foot, top], [wall - 0.1, plane], gault, 'lr')
  rect(k, -2.8, 2.8, 4.9, 5.4, plane, gault)
  for (const x of [-2.8, 2.1]) rect(k, x, x + 0.7, foot, 5, plane, gault)

  // Canted bay over the porch.
  const front = 0.56,
    plan: Vec2[] = [
      [-2.8, plane],
      [-1.6, front],
      [1.6, front],
      [2.8, plane],
    ]
  plan.slice(1).forEach((b, i) =>
    onSide(k, plan[i], b, (w) => {
      const size = i === 1 ? 1.4 : 0.58
      punched(
        k,
        [0, w],
        [5.15, 16.2],
        0,
        w / 2,
        storeys.map((o) => ({ ...o, w: size })),
        gault
      )
      for (const { y, h } of storeys)
        glazing(k, [w / 2 - size / 2, w / 2 + size / 2], [y, y + h], -0.16, blue, glass, {
          posts: i === 1 ? [0.27, 0.73] : [],
          rails: [0.5],
        })
      for (const y of [5.45, 10.3, 15.95])
        sweep(
          k,
          0,
          w,
          [
            [0, y],
            [0.09, y + 0.06],
            [0.09, y + 0.2],
            [0, y + 0.26],
          ],
          stone,
          [0.5, 0.5]
        )
      // Green cast rail along the edge of its roof.
      rect(k, 0.1, w - 0.1, 16.3, 16.72, -0.1, green)
    })
  )
  face(
    k,
    plan.map(([x, z]): P3 => [x, 16.25, z]),
    'metal:#8b8f8c'
  )

  // Recess above it, with a triple window between striped columns.
  const deep = plane - 0.62
  rect(k, -2.8, 2.8, 16.2, top, deep, gault)
  block(k, [-2.8, 2.8], [16.2, top], [deep, plane], gault, 'u')
  block(k, [-3.8, -2.8], [16.2, top], [deep, plane], gault, 'r')
  block(k, [2.8, 3.8], [16.2, top], [deep, plane], gault, 'l')
  block(k, [-2.8, 2.8], [16.1, 16.26], [deep, plane], 'metal:#8b8f8c', 't')
  glazing(k, [-1.1, 1.1], [16.8, 19], deep + 0.03, blue, glass, {
    posts: [0.25, 0.75],
    rails: [0.42],
    edge: 0.11,
  })
  for (const s of [-1, 1])
    for (const [y, h, tint] of [
      [16.25, 0.9, stone],
      [17.15, 0.8, 'paintedStock:#cf9a60'],
      [17.95, 0.75, stone],
      [18.7, 0.9, 'paintedStock:#cf9a60'],
    ] as const)
      k.cyl(s * 1.62, y + h / 2, plane - 0.28, 0.3, 0.3, h, tint, 8)

  // Pediment.
  const wide = 5.2,
    base = 20.4,
    slope = 0.61,
    out = 0.6
  rect(k, -half, half, top, 20.06, plane + 0.05, stone)
  for (let i = 0; i < 22; i++) {
    const c = ((i + 0.5) / 22 - 0.5) * 2 * (half - 0.05)
    bracket(k, c, 0.2, [19.62, 20.05], [plane + 0.05, out - 0.06], black)
  }
  block(k, [-wide, wide], [20.05, base], [plane - 3, out], green, 'flru')
  face(
    k,
    [
      [-wide, base, plane + 0.06],
      [wide, base, plane + 0.06],
      [0, base + wide * slope, plane + 0.06],
    ],
    'paintedStock:#dcc58a'
  )
  const apex = base + wide * slope
  for (const s of [-1, 1]) {
    const band = (low: number, high: number, z: number, tint: string) => {
      // Between two lines parallel to the slope, cut off level at the foot.
      const at = (rise: number, y: number) => s * Math.max(0, wide + (rise - (y - base)) / slope)
      const p: P3[] = [
        [at(low, base), base, z],
        [at(high, base), base, z],
        [0, apex + high, z],
        [0, apex + low, z],
      ]
      face(k, s > 0 ? p : p.reverse(), tint)
    }
    band(-0.42, 0, out + 0.01, green)
    band(-0.04, 0.34, out + 0.06, navy)
    const edge = (rise: number, z: number, x = 0): P3 => [x, x ? base : apex + rise, z]
    const run = s * (wide - 0.42 / slope)
    const under: P3[] = [edge(0, plane, run), edge(-0.42, plane), edge(-0.42, out), edge(0, out, run)]
    face(k, s > 0 ? under : under.reverse(), green)
    const eave = s * (wide + 0.34 / slope)
    const slab: P3[] = [
      [eave, base, out + 0.06],
      [eave, base, -10],
      [0, apex + 0.34, -10],
      [0, apex + 0.34, out + 0.06],
    ]
    face(k, s > 0 ? slab : slab.reverse(), 'slate:#4b5563')
    block(k, s > 0 ? [half - 1, half] : [-half, 1 - half], [roof, base], [-10, plane], gault, s > 0 ? 'r' : 'l')
  }

  // Porch: stone frame, a blue door case and a chequer of roundels.
  const wide2 = 2.15,
    porch = 0.46,
    door = porch - 0.6
  punched(
    k,
    [-wide2, wide2],
    [foot, 4.95],
    porch,
    0,
    [{ y: foot, w: 2.2, h: 4.5, rise: 0.9, steps: 8 }],
    stone,
    0.6
  )
  block(k, [-wide2, wide2], [foot, 4.95], [plane, porch], stone, 'lr')
  block(k, [-wide2 - 0.16, wide2 + 0.16], [4.95, 5.22], [plane, 0.66], stone, 'flrtu')
  for (const s of [-1, 1])
    face(
      k,
      [
        [s * 1.6 - 0.72, 5.22, porch + 0.12],
        [s * 1.6 + 0.72, 5.22, porch + 0.12],
        [s * 1.6, 5.62, porch + 0.12],
      ],
      'stone:#8d8068'
    )
  rect(k, -1.1, 1.1, foot, 4, door, blue)
  disc(k, 0, 3.1, door + 0.015, 0.74, black, 16)
  ring(k, 0, 3.1, door + 0.03, 0.6, 0.7, '#8c7a3e', 16)
  face(
    k,
    [
      [0, 2.66, door + 0.035],
      [0.26, 3, door + 0.035],
      [0.26, 3.42, door + 0.035],
      [-0.26, 3.42, door + 0.035],
      [-0.26, 3, door + 0.035],
    ],
    '#b1893c'
  )
  const low = -0.12,
    step = 0.405,
    col = 0.48
  rect(k, -2 * col, 2 * col, low, low + 6 * step, door + 0.02, '#7c2027')
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 6; j++)
      if ((i + j + (i > 1 ? 1 : 0)) % 2)
        rect(k, (i - 2) * col, (i - 1) * col, low + j * step, low + (j + 1) * step, door + 0.03, '#ece7da')
  for (const s of [-1, 1])
    for (let j = 0; j < 3; j++) {
      disc(k, s * col, low + (2 * j + 1) * step, door + 0.04, 0.31, black, 10)
      disc(k, s * col, low + (2 * j + 1) * step, door + 0.05, 0.15, '#3b4048', 8)
    }
  rect(k, -0.02, 0.02, low, low + 6 * step, door + 0.055, blue)
  block(k, [-1.1, 1.1], [foot, low], [door, porch], stone, 't')
  if (k.scope !== 'district') return
  for (const s of [-1, 1]) {
    const x = s * 2.78
    block(k, [x - 0.24, x + 0.24], [foot, 0.32], [plane + 0.12, plane + 0.6], '#6d7274', 'flrt')
    k.cyl(x, 0.6, plane + 0.36, 0.03, 0.03, 0.6, '#5c4b39', 6)
    leafyShrub(k, [x, 0.82, plane + 0.36], 0.66, 0.68, foliage('#3f5f33'), { cards: 34, seed: s })
  }
}

/** Plain brick side with rows of blue sashes at an even pitch. */
function rear(k: Kit, a: Vec2, b: Vec2, bays: number, turn: Vec2 = [0, 0], brackets = false) {
  onSide(k, a, b, (w) => {
    const rows = [
      { y: 1.4, h: 2 },
      { y: 6.2, h: 2.5 },
      { y: 11.2, h: 2.3 },
      { y: 16, h: 2 },
    ]
    for (let i = 0; i < bays; i++) {
      const size = w / bays,
        c = (i + 0.5) * size
      punched(
        k,
        [i * size, i * size + size],
        [foot, 19.2],
        0,
        c,
        rows.map((o) => ({ ...o, w: 1.1 })),
        gault
      )
      for (const { y, h } of rows) sash(k, c, y, 1.1, h, -0.16)
    }
    if (!bays) rect(k, 0, w, foot, 19.2, 0, gault)
    for (const y of [5.4, 10.5, 15.3]) block(k, [0, w], [y, y + 0.22], [0, 0.05], stone, 'fu')
    eaves(k, 0, w, 0, 19.2, turn, brackets)
  })
}

/** East end of the south range: narrow lights in threes, seen from the lane. */
function threes(k: Kit, a: Vec2, b: Vec2) {
  onSide(k, a, b, (w) => {
    const rows = [
      { y: 2.7, h: 2.1, rise: 0.3, steps: 4 },
      { y: 6.8, h: 2.2, rise: 0.3, steps: 4 },
      { y: 12.1, h: 2.2, rise: 0.3, steps: 4 },
      { y: 16.6, h: 1.6 },
    ]
    const c = [0, 1, 2].map((i) => w / 2 + (i - 1) * 1.35),
      edges = [0, w / 2 - 0.675, w / 2 + 0.675, w]
    c.forEach((x, i) => {
      punched(
        k,
        [edges[i], edges[i + 1]],
        [foot, 19.2],
        0,
        x,
        rows.map((o) => ({ ...o, w: 0.62 })),
        gault
      )
      for (const { y, h } of rows) sash(k, x, y, 0.62, h, -0.16, [])
    })
    for (const [y, tint] of [
      [1.6, red],
      [5.4, stone],
      [10.5, stone],
      [15.5, stone],
    ] as const)
      block(k, [0, w], [y, y + 0.26], [0, 0.05], tint, 'ftu')
    eaves(k, 0, w, 0, 19.2, [1, 1])
  })
}

const orange = 'paintedStock:#b9683d',
  white = '#e9e6dc'
/** Giant round column of the Ark: from its foot, or from the roof in front of it. */
function giant(k: Kit, x: number, z: number, from: number) {
  const parts: [top: number, tint: string][] = [
    [0.7, engineering],
    [1.3, white],
    [1.9, engineering],
    [3.2, white],
    [9, 'paintedStock:#bf9f5c'],
    [10.5, white],
    [18.4, orange],
    [18.95, white],
    [20.72, black],
  ]
  let y = from
  for (const [top, tint] of parts) {
    if (top <= from) continue
    // The black neck spreads below the beam.
    k.cyl(x, (y + top) / 2, z, tint === black ? 1 : 0.75, 0.75, top - y, tint, from > 5 ? 8 : 10)
    y = top
  }
}

/** Blue-framed glass wall between giant columns. */
function arkWall(k: Kit, a: Vec2, b: Vec2, n: number, from: number, first: number, last: number) {
  onSide(k, a, b, (w) => {
    const z = -0.12,
      top = 20.9,
      size = w / n
    rect(k, 0, w, from, top, z, 'glass:#4d6975')
    for (let y = Math.ceil(from) + 0.3; y < 18.6; y += 0.95) rect(k, 0, w, y, y + 0.09, z + 0.05, blue)
    for (let y = Math.ceil(from) + 0.6; y < 18; y += 1.9) rect(k, 0, w, y, y + 0.06, z + 0.07, '#dfe5e6')
    rect(k, 0, w, 18.62, 18.8, z + 0.06, blue)
    for (let i = 0; i < n; i++) {
      const c = (i + 0.5) * size
      rect(k, c - 0.09, c + 0.09, from, top, z + 0.09, '#243a3c')
      for (const s of [-1, 1]) {
        rect(k, c + s * (size / 2 - 0.82) - 0.06, c + s * (size / 2 - 0.82) + 0.06, from, top, z + 0.08, blue)
        if (last >= first) ring(k, c + s * 0.78, 19.75, z + 0.07, 0.62, 0.74, blue, 10)
      }
    }
    for (let i = first; i <= last; i++) {
      giant(k, i * size, -0.05, from)
      for (const s of [-1, 1]) {
        const c = i * size + s * 0.42
        disc(k, c, 21, 1.1, 0.26, '#e4e7dc', 8)
        block(k, [c - 0.2, c + 0.2], [20.8, 21.2], [0.4, 1.09], '#cdd5c2', 'lru')
      }
    }
    // Green beam below the roof.
    sweep(
      k,
      0,
      w,
      [
        [-0.1, 20.7],
        [0.5, 20.7],
        [0.62, 21.3],
        [1.15, 21.45],
      ],
      ['#6f8a66', '#8aa57d', '#6f8a66'],
      [0.6, 0.6]
    )
  })
}

function ark(k: Kit) {
  // South-west, south, south-east, north-east and north-west corners.
  const plan: Vec2[] = [
    [74.52, -10.63],
    [81.62, -16.87],
    [81.6, -21.3],
    [33.09, -21.6],
    [25.73, -12.73],
  ]
  const [a, b, c, d, e] = plan
  arkWall(k, c, d, 11, 10.7, 1, 11)
  arkWall(k, d, e, 2, foot, 1, 1)
  arkWall(k, a, b, 2, 7.5, 1, 0)
  // Plain wall below it, to the narrow court beside the south block
  onSide(k, a, b, (w) => rect(k, 0, w, foot, 7.5, 0, gault))
  arkWall(k, b, c, 1, 8, 1, 1)
  onSide(k, e, a, (w) => rect(k, 0, w, roof, 21.9, 0, navy))
  // Corner column of the north court, down to the paving.
  onSide(k, d, e, () => giant(k, 0, -0.05, foot))
  const edge = grow(plan, 1.15),
    south: P3 = [75, 25.3, -15.9],
    north: P3 = [36.5, 25.3, -16.7]
  const up = (i: number): P3 => [edge[i][0], 21.95, edge[i][1]]
  edge.forEach((p, i) => onSide(k, p, edge[(i + 1) % 5], (w) => rect(k, 0, w, 21.42, 21.96, 0, navy)))
  for (const facet of [
    [up(0), up(1), south],
    [up(1), up(2), south],
    [up(2), up(3), north, south],
    [up(3), up(4), north],
    [up(4), up(0), south, north],
  ])
    face(k, facet, 'slate:#5f7364')
}

/** Stepped brick diamonds, cream inside red. */
function diamonds(k: Kit, x: number, z: number, from: number) {
  for (let i = 0; i < 3; i++)
    for (let j = -3; j <= 3; j++) {
      const y = from + i * 2.3 + j * 0.3,
        w = 0.62 * (1 - Math.abs(j) / 4)
      rect(k, x - w, x + w, y - 0.15, y + 0.15, z + 0.015, i === 1 ? 'paintedStock:#8f8b84' : red)
      if (Math.abs(j) < 3)
        rect(k, x - w + 0.15, x + w - 0.15, y - 0.15, y + 0.15, z + 0.025, 'paintedStock:#e2d3b1')
    }
}

/** Low wing of yellow brick with a garden of palms on its roof. */
function gallery(k: Kit, p: Vec2[]) {
  const base = 2.4,
    top = 10.3,
    edge = 10.7
  /** Black foot, green stone band and wavy balustrade. */
  const trim = (w: number, x = 0) => {
    rect(k, x, w, foot, base, 0, engineering)
    rect(k, x, w, top - 0.5, top - 0.02, 0.012, engineering)
    block(k, [x, w], [top, edge], [0, 0.14], '#8fa38c', 'ftlru')
    const n = Math.round((w - x) / 1.1),
      wave = (i: number) => 11.42 + 0.2 * Math.cos(i * 1.6)
    for (let i = 0; i < n; i++) {
      const [l, r] = [i, i + 1].map((j) => x + ((w - x) * j) / n)
      face(
        k,
        [
          [l, edge, 0],
          [r, edge, 0],
          [r, wave(i + 1), 0],
          [l, wave(i), 0],
        ],
        i % 3 === 1 ? yellow : '#54605a'
      )
      face(
        k,
        [
          [l, wave(i) - 0.05, 0.08],
          [r, wave(i + 1) - 0.05, 0.08],
          [r, wave(i + 1) + 0.12, 0.08],
          [l, wave(i) + 0.12, 0.08],
        ],
        '#5b8584'
      )
    }
  }
  // End to the north court: a blank front with round vents and a green door.
  onSide(k, p[26], p[27], (w) => {
    rect(k, 0, w, base, top, 0, yellow)
    trim(w)
    diamonds(k, 0.62, 0, 4)
    diamonds(k, w - 0.62, 0, 4)
    block(k, [1.3, w - 1.3], [base, top], [0, 0.3], yellow, 'flr')
    block(k, [1.3, w - 1.3], [foot, base], [0, 0.32], engineering, 'flrt')
    rect(k, 1.7, 3, foot, 2.05, 0.34, '#1f5b3d')
    for (const [x, y] of [
      [2.3, 9.2],
      [2.3, 6.4],
      [2.3, 3.6],
      [5.9, 8],
      [5.9, 5.4],
      [5.9, 2.95],
    ])
      for (const s of [-1, 1]) {
        disc(k, x + s * 0.3, y, 0.312, 0.29, white, 8)
        disc(k, x + s * 0.3, y, 0.324, 0.18, black, 8)
      }
  })
  // Returns beside it, up to the lane wing and to the Ark
  for (const i of [25, 27]) onSide(k, p[i], p[i + 1], (w) => rect(k, 0, w, foot, edge + 0.6, 0, yellow))
  // Side to the lane, seen past the Castle.
  onSide(k, p[13], p[14], (w) => {
    const bays = 4,
      ends = 1.3,
      size = (w - 2 * ends) / bays
    trim(w)
    for (const x of [0, w - ends]) rect(k, x, x + ends, base, top, 0, yellow)
    diamonds(k, ends / 2, 0, 4)
    diamonds(k, w - ends / 2, 0, 4)
    for (let i = 0; i < bays; i++) {
      const l = ends + i * size,
        c = l + size / 2,
        rows = [3, 5.6, 8.2]
      punched(
        k,
        [l, l + size],
        [base, top],
        0,
        c,
        rows.map((y) => ({ y, w: 2.6, h: 1.3 })),
        'paintedStock:#c4a262',
        0.2
      )
      for (const y of rows) {
        glazing(k, [c - 1.3, c + 1.3], [y, y + 1.3], -0.2, blue, glass, { posts: [0.33, 0.67], edge: 0.1 })
        rect(k, l, l + size, y - 0.5, y - 0.3, 0.012, 'paintedStock:#5a4038')
        rect(k, l, l + size, y - 0.24, y - 0.08, 0.012, 'paintedStock:#e2d3b1')
      }
    }
    if (k.scope === 'district')
      for (const [i, x] of [2.2, 6.4, 12.3].entries()) {
        leafyShrub(k, [x + 1.4, edge, -0.8], 1.5, 1.3, foliage('#55713d'), { seed: i, cards: 30 })
        palm(k, x, edge, -1.5, 3.2 + i * 0.35, i)
      }
  })
  onSide(k, p[12], p[13], (w) => {
    rect(k, 0, w, base, top, 0, yellow)
    trim(w)
  })
  deck(k, [p[12], p[13], p[14], p[25], p[26], p[27], [33.1, -21.6], [69.75, -21.4]], edge, felt)
  if (k.scope === 'district')
    for (const [i, x] of [33.4, 36.2].entries()) palm(k, x, edge, -28.4 + i * 3.8, 3.9 - i * 0.5, i + 3)
  // Low link to the Castle, whose tower takes the rest of this outline.
  const link = 8,
    tower = -23.8
  // It ends at the corner of the tower.
  onSide(k, p[9], [92.3, tower - 0.5], (w) => {
    rect(k, 0, w, foot, link, 0, gault)
    block(k, [0, w], [link - 0.3, link], [0, 0.08], stone, 'ftu')
  })
  onSide(k, p[8], p[9], (w) => rect(k, 0, w, foot, link, 0, gault))
  onSide(k, [70.8, tower], p[12], (w) => rect(k, 0, w, foot, link, 0, gault))
  onSide(k, [70.8, -21.4], p[12], (w) => rect(k, 0, w, link, edge, 0, yellow))
  deck(k, [[70, -21.4], [81.6, -21.3], p[8], p[9], [92.55, tower], [70.8, tower], p[12]], link, felt)
}

/** Slabs from the path to the foot of the west front, just under the paving of the forecourt. */
function apron(k: Kit) {
  terrain(k, () =>
    k.convexGround(
      [
        [-0.3, wall],
        [-0.3, 1.45],
        [97.4, 1.45],
        [97.4, wall],
      ],
      -0.034,
      'pavement:#a6968a'
    )
  )
}

/** Paving of the yard between the east wing, the Gallery and the Castle. */
function yard(k: Kit) {
  // Just over the ribbons of the mapped drives, which stay clear.
  pave(
    k,
    [
      [335.9, 444.7],
      [332.85, 437.3],
      [332.7, 436.8],
      [318.7, 444.3],
      [318, 442.6],
      [316.9, 442.8],
      [314.3, 436.9],
      [310.9, 438.3],
      [318.1, 453.1],
      [316.6, 453.8],
      [317.5, 455.1],
      [329.4, 448.9],
    ],
    -0.003,
    'herringbone:#ffe4b4'
  )
  for (const [x, z] of [
    [316.4, 447.2],
    [318.6, 451.2],
  ])
    terrain(k, () => k.cyl(x, 0.38, z, 0.15, 0.23, 0.84, 'matte:#e6e2d8', 10))
}

const model: BuildingDetail = {
  id: 'w39640956',
  name: 'Cambridge Judge Business School',
  view: [256.5, 462.9, 282.3, 449.8, 8],
  wall: gault,
  eaves: 19.6,
  roofRise: 0,
  mass(k: Kit, site: Feature) {
    if (site.points.length !== 36) return false
    // X runs south along the west front from its north corner. Z faces the avenue.
    const [x, z] = site.points[35],
      yaw = -1.1237,
      c = Math.cos(yaw),
      s = Math.sin(yaw)
    const p = site.points.map(([u, v]): Vec2 => [(u - x) * c - (v - z) * s, (u - x) * s + (v - z) * c])
    k.at(x, 0, z, yaw, () => {
      const end = p[1][0]
      wing(k, 0, 9, 0, -1)
      wing(k, arcades[1] + 5 * pitch, 7, end, 1)
      arcade(k, arcades[0], 0, 'ADDENBROOKES')
      arcade(k, arcades[1], 4, 'HOSPITAL')
      k.at(centre, 0, 0, 0, () => pavilion(k))
      // Ends and back of the front range.
      rear(k, p[34], [0, wall], 3, [1, 1], true)
      rear(k, [end, wall], p[2], 2, [1, 0], true)
      rear(k, p[2], p[3], 0)
      rear(k, p[3], p[4], 3, [0, 1])
      threes(k, p[4], p[5])
      rear(k, p[5], p[6], 0, [1, 0])
      rear(k, p[6], p[7], 0)
      rear(k, p[29], p[30], 4)
      onSide(k, p[30], p[34], (w) => {
        rect(k, 0, w, 5.3, 19.2, 0, gault)
        eaves(k, 0, w, 0, 19.2, [0, 1])
      })
      for (const i of [30, 31, 32]) onSide(k, p[i], p[i + 1], (w) => rect(k, 0, w, foot, 5.3, 0, gault))
      onSide(k, p[33], p[34], (w) => rect(k, 0, w, foot, 5.3, 0, gault))
      deck(k, [p[30], p[31], p[32], p[33]], 5.3, felt)
      deck(k, [[0, wall], ...[34, 30, 29, 7, 6, 5, 4, 3, 2].map((i) => p[i]), [end, wall]], roof, felt)
      ark(k)
      gallery(k, p)
      sainsbury(k, p)
      if (k.scope === 'district') apron(k)
    })
    if (k.scope === 'district') yard(k)
    return true
  },
}
export default model
