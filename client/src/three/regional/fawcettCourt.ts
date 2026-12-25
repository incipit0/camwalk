import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length, yawOf } from '../streetPlan'
import { sheet, threshold, type P3 } from './placeParts'

// Fawcett Court, MacCormac Jamieson Prichard, 2003-04. Two four-storey blocks
// of dark boards over cream blockwork, joined by a lower range at the back.
// The mapped outline is the timber. The blockwork below stands inside it.
const block = 'portland:#ece5d6',
  joint = '#a59d8d',
  steel = 'metal:#34383b',
  frame = 'metal:#25282b',
  glass = 'glass:#53646e',
  soffit = 2.7,
  storey = 2.75,
  sill = 3.65
// The lower boards have kept more red than the exposed top floors.
const lower = ['#4b3a32', '#54413a', '#463730', '#503d33', '#40332e', '#574236', '#4a3a33'],
  upper = ['#463b36', '#4f433d', '#3f3632', '#4a403b', '#564a44', '#443b37', '#4d423c']
const noise = (n: number) => {
  const v = Math.sin(n * 127.1 + 11.7) * 43758.5453
  return v - Math.floor(v)
}

function face(k: Kit, x: number, y: number, z: number, w: number, h: number, tint: string) {
  const l = x - w / 2,
    r = x + w / 2
  sheet(
    k,
    [
      [l, y, z],
      [r, y, z],
      [r, y + h, z],
      [l, y + h, z],
    ],
    tint
  )
}

/** Cream split blocks from local x U to V, with a fine joint at each course. */
export function blockwork(k: Kit, u: number, v: number, y: number, top: number, depth = 0.3) {
  if (v - u < 0.02) return
  k.box((u + v) / 2, (y + top) / 2, -depth / 2, v - u, top - y, depth, block)
  for (let i = Math.ceil((y + 0.05) / 0.225); i * 0.225 < top - 0.05; i++)
    face(k, (u + v) / 2, i * 0.225 - 0.008, 0.01, v - u, 0.016, joint)
}

function boards(k: Kit, u: number, v: number, y: number, top: number, seed: number) {
  const tints = y > 6 ? upper : lower
  for (let x = u, i = 0; x < v - 0.01; i++) {
    const n = noise(seed + i * 3.7),
      w = Math.min(v - x, 0.15 + 0.17 * n)
    // Every few boards leave a dark open joint against the backing.
    const gap = i % 4 === 2 ? 0.018 : 0
    if (w > gap)
      face(k, x + w / 2, y, 0.012, w - gap, top - y, 'matte:' + tints[Math.floor(noise(seed + i * 9.1) * 7)])
    x += w
  }
}

type Kind = 'box' | 'pair' | 'slot' | 'corner'
/** Distance along the wall, width, kind, then the only floor if it is not on all of them. */
type Light = [along: number, width: number, kind: Kind, floor?: number]

// The larger windows project a little and hang a dark panel below the floor band.
function light(k: Kit, x: number, y: number, w: number, kind: Kind, m: number, seed: number) {
  const h = kind === 'slot' ? 1.2 : 1.3,
    deep = kind === 'box' || kind === 'corner',
    d = deep ? 0.13 : 0.07
  face(k, x, y, 0.024, w, h, glass)
  const post = kind === 'slot' ? 0 : kind === 'pair' ? 0 : m * w * (kind === 'corner' ? 0.06 : -0.24)
  const n = noise(seed)
  // Blinds and curtains, seen behind the glass in every dated photograph.
  if (kind !== 'slot' && n > 0.25)
    for (const s of [-1, 1]) {
      const edge = (s * w) / 2,
        span = Math.abs(edge - post) - 0.12,
        drop = h * (n > 0.72 ? 1 : 0.3 + 0.6 * noise(seed + s)) - 0.08
      if (span < 0.3 && n < 0.5) continue
      face(
        k,
        x + (edge + post) / 2,
        y + h - drop - 0.04,
        0.036,
        span,
        drop,
        n > 0.5 ? 'glass:#82454b' : 'glass:#a9b2b2'
      )
    }
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - 0.03), y + h / 2, d / 2, 0.06, h, d, frame)
    k.box(x, y + (h / 2) * (1 + s) - s * 0.03, d / 2, w, 0.06, d, frame)
  }
  if (kind !== 'slot') k.box(x + post, y + h / 2, 0.045, 0.15, h, 0.06, frame)
  if (!deep) return
  k.box(x, y - 0.24, d / 2 - 0.01, w, 0.4, d - 0.02, frame)
  face(k, x, y - 0.4, d - 0.008, w - 0.14, 0.24, 'glass:#4a555b')
}

/** Boards, floor bands and windows between two heights on the current wall. */
function timber(k: Kit, w: number, top: number, m: number, lights: Light[], ranges: Vec2[], seed: number) {
  const floors = [0, 1, 2].filter((i) => sill + i * storey < top - 1)
  for (const [p, q] of ranges) {
    const u = Math.min(m * (p - w / 2), m * (q - w / 2)),
      v = Math.max(m * (p - w / 2), m * (q - w / 2))
    k.box((u + v) / 2, (soffit + top) / 2, -0.15, v - u, top - soffit, 0.3, 'matte:#332a26')
    const rows = [soffit, ...floors.map((i) => sill + i * storey), top]
    for (let i = 1; i < rows.length; i++) boards(k, u, v, rows[i - 1], rows[i], seed + i * 31 + p)
    for (const y of [soffit + 0.05, ...rows.slice(1, -1)])
      k.box((u + v) / 2, y, 0.02, v - u + 0.03, 0.09, 0.07, frame)
  }
  lights.forEach(([along, size, kind, only], i) => {
    for (const j of floors)
      if (only === undefined || only === j)
        light(k, m * (along - w / 2), sill + j * storey + 0.05, size, kind, m, seed + i * 7 + j * 3)
  })
}

function coping(k: Kit, ring: Vec2[], top: number) {
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]
    k.at((a[0] + b[0]) / 2, top, (a[1] + b[1]) / 2, yawOf(a, b), () =>
      k.box(0, 0.01, -0.12, length(a, b) + 0.14, 0.2, 0.38, steel)
    )
  })
}

/** High windows and glazed doors in the blockwork, one pane for each light. */
function opening(k: Kit, x: number, y: number, w: number, h: number, lights: number, tint = glass) {
  k.box(x, y + h / 2, 0.02, w, h, 0.05, frame)
  const pane = w / lights
  for (let i = 0; i < lights; i++)
    face(k, x + (i - (lights - 1) / 2) * pane, y + 0.05, 0.057, pane - 0.09, h - 0.1, tint)
}

// Distances run from the outer south corner. The two blocks mirror each other
// across the court. The east elevation is the best recorded, in 2020 and 2024.
const outer: Light[] = [
    [1.5, 1.8, 'box'],
    [5.4, 1.8, 'pair'],
    [9.85, 1.7, 'box'],
    [11.83, 0.45, 'slot'],
    [15, 1.8, 'pair'],
    [19.8, 0.5, 'slot'],
    [21.85, 1.5, 'box'],
  ],
  court: Light[] = [
    [1.15, 2.3, 'corner'],
    [4.3, 1.5, 'box'],
    [8.6, 1.8, 'pair'],
    [12, 1, 'pair'],
    [21, 1.3, 'pair', 2],
  ]

function wing(k: Kit, site: Feature, corners: Vec2[], west: boolean, high: number) {
  const [o, inner, , back] = corners,
    w = length(o, inner),
    l = length(o, back),
    f = w / 13.7,
    m = west ? 1 : -1
  const at = (d: number, n: number): Vec2 => [
    o[0] + (d * (inner[0] - o[0])) / w + (n * (back[0] - o[0])) / l,
    o[1] + (d * (inner[1] - o[1])) / w + (n * (back[1] - o[1])) / l,
  ]
  // Visit a wall in the order south, court, north, outer side. Local x is
  // m times the distance from its middle, so both blocks share one layout.
  const run = (p: Vec2, q: Vec2, paint: (w: number, step: (u: number) => number) => void) => {
    const a = west ? p : q,
      b = west ? q : p,
      x = (a[0] + b[0]) / 2,
      z = (a[1] + b[1]) / 2,
      yaw = yawOf(a, b),
      size = length(a, b)
    k.at(x, 0, z, yaw, () => paint(size, (u) => threshold(k, site, { a, b, x, z, yaw, w: size, h: high }, u)))
  }
  const seed = west ? 3 : 200
  const south: Light[] = [
    [1.4 * f, 1.8, 'box'],
    [6.75 * f, 0.45, 'slot'],
    [w - 0.86, 1.7, 'corner'],
  ]
  run(o, inner, (d) => timber(k, d, high, m, south, [[0, d]], seed))
  const stair: Vec2 = [16.2, 17.7]
  run(inner, corners[2], (d) => {
    const ranges: Vec2[] = [
      [0, stair[0]],
      [stair[1], d],
    ]
    timber(k, d, high, m, court, ranges, seed + 40)
    // The common stair rises behind a tall recessed window over its door.
    const x = m * (16.95 - d / 2)
    face(k, x, soffit, -0.42, 1.5, high - soffit, glass)
    for (const s of [-1, 1]) k.box(x + s * 0.77, (soffit + high) / 2, -0.2, 0.06, high - soffit, 0.5, frame)
    for (let i = 0; i < 3; i++) {
      k.box(x, sill + i * storey, -0.38, 1.5, 0.22, 0.1, frame)
      face(k, x, sill + i * storey + 0.14, -0.4, 1.36, 0.95, 'glass:#a8b6b5')
    }
    k.box(x, soffit + 0.05, -0.2, 1.6, 0.12, 0.5, frame)
  })
  run(corners[2], back, (d) =>
    timber(
      k,
      d,
      high,
      m,
      [
        [d - 1.4, 1.7, 'box'],
        [d - 6.75 * f, 0.45, 'slot'],
        [2.2, 1.7, 'pair'],
      ],
      [[0, d]],
      seed + 80
    )
  )
  run(back, o, (d) =>
    timber(
      k,
      d,
      high,
      m,
      outer.map(([s, ...rest]): Light => [d - s, ...rest]),
      [[0, d]],
      seed + 120
    )
  )

  // Ground floor. An open porch takes the outer corner, and a second recess
  // with a low planted box takes the middle of the south end.
  const foot = k.scope === 'building' ? -0.12 : -0.45,
    e = 0.35
  const wall = (
    p: Vec2,
    q: Vec2,
    paint?: (place: (t: number) => number, step: (u: number) => number) => void,
    cuts: [number, number, number][] = []
  ) =>
    run(at(...p), at(...q), (d, step) => {
      const place = (t: number) => m * (t - d / 2)
      const piece = (t: number, u: number, top: number) => {
        const [a, b] = [place(t), place(u)].sort((a, b) => a - b)
        blockwork(k, a, b, foot, top)
      }
      let from = 0
      for (const [t, u, low] of cuts) {
        piece(from, t, soffit)
        piece(t, u, low)
        // A splayed opening leaves the blockwork's own depth in shadow.
        face(k, place((t + u) / 2), low, -0.29, u - t, soffit - low, glass)
        from = u
      }
      piece(from, d, soffit)
      paint?.(place, step)
    })
  const door = (x: number, y: number, size = 0.85) => {
    k.box(x, y + 1.08, 0.02, size, 2.16, 0.05, frame)
    face(k, x, y + 0.3, 0.052, size * 0.55, 1.55, 'glass:#39444a')
  }
  const [porch, left, right, end, deep] = [2 * f, 7.5 * f, 9.7 * f, 12.5 * f, 1.9]
  wall([e, deep], [porch, deep], (x, step) => door(x(porch - e - 0.5), step(x(porch - e - 0.5)), 0.8))
  wall([porch, deep], [porch, e])
  wall(
    [porch, e],
    [left, e],
    (x) => {
      const u = x(6.95 * f - porch)
      k.sign(u, 1.62, 0.03, 0.46, 0.68, 'Fawcett Court', '#272c31', '#e6e4dc', 0, {
        font: 'Arial,sans-serif',
        weight: 500,
        height: 0.105,
        border: false,
        pixelsPerMetre: 700,
      })
      k.box(u, 1.62, 0.012, 0.48, 0.7, 0.024, '#272c31')
    },
    [[2.8 * f, 3.9 * f, 1.25]]
  )
  wall([left, e], [left, deep])
  wall([left, deep], [right, deep], (x, step) => {
    const d = right - left
    opening(k, x(0.7), 1.15, 0.8, 1.1, 2)
    door(x(d - 0.42), step(x(d - 0.42)), 0.78)
    // Cream box with low planting, level with the front of the recess.
    k.at(x(0.72), 0, 1.42, 0, () => {
      blockwork(k, -0.7, 0.7, foot, 0.95, 0.5)
      k.box(0, 0.98, -0.25, 1.24, 0.1, 0.36, 'grass:#5a7344')
    })
  })
  wall([right, deep], [right, e])
  wall([right, e], [end, e], undefined, [[1.3 * f, 1.7 * f, 1.2]])
  wall([end, e], [end, l - e], (x, step) => {
    for (const s of [2.4, 7.4, 11.2]) opening(k, x(s), 1.15, 1.9, 1.35, 3)
    const u = x(16.95 - e),
      y = step(u)
    opening(k, u, y, 1.5, 2.3, 2, 'glass:#71807f')
    k.box(u, y + 1.05, 0.09, 0.04, 0.5, 0.05, 'metal:#b9bab6')
  })
  // The north wall runs on to close the gap beside the lower range.
  wall([w + 0.4, l - e], [e, l - e], (x) => {
    for (const s of [3.8, 11]) opening(k, x(s * f), 1.3, 1.8, 1.2, 2)
  })
  wall([e, l - e], [e, deep], (x) => {
    for (const [s, size, lights] of [
      [4.05, 1.9, 2],
      [5.95, 0.85, 1],
      [10.45, 3.5, 4],
      [15.45, 3.5, 4],
      [20.2, 0.4, 1],
      [22.15, 1.5, 2],
    ])
      opening(k, x(l - e - s), 1.4, size, 1.18, lights)
  })

  const lid = (y: number): P3[] => corners.map(([x, z]) => [x, y, z])
  const order = west ? [0, 1, 2, 3] : [3, 2, 1, 0]
  const up = lid(high - 0.12),
    down = lid(soffit)
  sheet(
    k,
    order.map((i) => up[i]),
    'matte:#6a6b69'
  )
  sheet(
    k,
    [...order].reverse().map((i) => down[i]),
    steel
  )
  coping(
    k,
    order.map((i) => corners[i]),
    high
  )
}

export function fawcettCourt(k: Kit, site: Feature) {
  if (site.points.length !== 12) return false
  const [ws, wl, el, es, eo, en, ei, ln, lm, wi, wn, wo] = site.points
  const high = 11.4,
    low = 8.55
  wing(k, site, [wo, ws, wi, wn], true, high)
  wing(k, site, [eo, es, ei, en], false, high)

  // The range at the back carries two floors of timber. Its north side has
  // no photograph, so the windows there repeat the recorded types.
  const link = (a: Vec2, b: Vec2, lights: Light[], seed: number, openings: number[], lap = 0) =>
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      const w = length(a, b)
      timber(k, w, low, 1, lights, [[0, w]], seed)
      k.at(0, 0, -0.35, 0, () => {
        // The ends reach the walls of both blocks, which stand further back.
        blockwork(k, -w / 2 - lap, w / 2 + lap, k.scope === 'building' ? -0.12 : -0.45, soffit)
        for (const x of openings) opening(k, x - w / 2, 1.15, 1.8, 1.35, 3)
      })
    })
  link(
    wl,
    el,
    [
      [2.2, 0.5, 'slot'],
      [5.1, 1.9, 'box'],
      [9.4, 1.8, 'pair'],
    ],
    400,
    [3.6, 8.4],
    1.3
  )
  link(
    ln,
    lm,
    [
      [1.9, 1.8, 'pair'],
      [4.4, 0.5, 'slot'],
      [6.6, 1.8, 'box'],
      [8.8, 0.5, 'slot'],
      [11, 1.8, 'pair'],
    ],
    440,
    [2.6, 6.4, 10.2]
  )
  link(ei, ln, [[1.8, 0.5, 'slot']], 480, [])
  link(lm, wi, [[2, 0.5, 'slot']], 500, [])
  const y =
    (h: number) =>
    (p: Vec2): P3 => [p[0], h, p[1]]
  sheet(k, [wl, el, ei, wi].map(y(low - 0.12)), 'matte:#6a6b69')
  sheet(k, [wi, ei, ln, lm].map(y(low - 0.12)), 'matte:#6a6b69')
  sheet(k, [lm, ln, el, wl].map(y(soffit)), steel)
  coping(k, [wl, el, ei, ln, lm, wi], low)
  // Low stair heads found in the 1 m survey, one near the court side of each block.
  for (const [x, z, w, d] of [
    [-1891.3, -654.5, 1.6, 3.4],
    [-1868, -653, 4, 2.2],
  ])
    k.box(x, high + 0.22, z, w, 0.75, d, steel, 0, yawOf(wo, ws))
  return true
}
