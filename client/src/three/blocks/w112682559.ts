import type { Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import { type Kit, terrain } from '../kit'
import {
  both,
  brickwork,
  downpipe,
  type Hole,
  panedWindow,
  rain,
  reveals,
  survey,
  tiles,
  vitrified,
} from '../regional/selwynRange'
import { panel, type Point, sheet } from './botolphMasonry'
import type { BuildingDetail } from './types'

// T. H. Lyon’s war memorial library, finished by the end of 1929 according to
// the college history. The bridge to C staircase is part of the same work. The low glazed wing to the east is Peter Hall’s of
// 1986–87, known only from a catalogue entry, and has since been refurbished.
// https://www.sel.cam.ac.uk/node/5616
// https://www.sel.cam.ac.uk/sites/default/files/assets/about/history/Selwyn-1882-1973.pdf
// https://www.geograph.org.uk/photo/5525329
// https://www.geograph.org.uk/photo/5011043
//
// Ridges follow the 2022 surface. The dormers and the plan of the roofs come
// from the 2023 college map. The rear windows are estimates.
const origin: Vec2 = [-796, 280.3],
  turn = (4.9 * Math.PI) / 180
const purple = 'brick:#908d90',
  // Cut faces miss the desaturation of the instanced boxes.
  walling = 'brick:#8d9196',
  orange = 'brick:#e6b198',
  modern = 'brick:#e2bba6',
  tile = 'slate:#a59a95',
  bars = 'enamel:#8199aa',
  pane = 'glass:#39424a',
  oak = 'matte:#b07a4c',
  pale = 'stone:#dcd6c8',
  white = '#e4e2da',
  sheetLead = 'matte:#b4b9ba'

const steel = (
  k: Kit,
  x: number,
  sill: number,
  w: number,
  h: number,
  nx: number,
  ny: number,
  z = -0.13,
  tint = bars
) => panedWindow(k, x, sill, w, h, nx, ny, z, tint)

/** Square opening with a rubbed orange-red flat arch. */
function squareWindow(k: Kit, x: number, sill: number, head: number, w: number) {
  reveals(k, { x, w, sill, head }, 0.16)
  steel(k, x, sill, w, head - sill, 4, 8)
  k.box(x, sill + (head - sill) * 0.5, -0.1, w, 0.055, 0.07, bars)
  k.box(x, head + 0.13, -0.1, w + 0.14, 0.26, 0.23, orange)
  k.box(x, sill - 0.04, -0.03, w + 0.12, 0.08, 0.24, pale)
}

/** Half-round head in short straight pieces. Returns points from left to right. */
const arc = (r: number, n: number) =>
  Array.from({ length: n + 1 }, (_, i): Vec2 => {
    const a = Math.PI * (1 - i / n)
    return [r * Math.cos(a), r * Math.sin(a)]
  })

/** Brick filling around a semicircle within a square opening. */
function roundHead(
  k: Kit,
  x: number,
  spring: number,
  r: number,
  top: number,
  tint: string,
  deep: number,
  lining: string,
  n = 14
) {
  const points = arc(r, n)
  for (let i = 0; i < n; i++) {
    const [a, b] = points[i],
      [c, d] = points[i + 1]
    k.tri([x + a, spring + b, 0], [x + c, spring + d, 0], [x + c, top, 0], tint)
    k.tri([x + a, spring + b, 0], [x + c, top, 0], [x + a, top, 0], tint)
    // Courses follow the curve, so the scan keeps its scale at the springing.
    const ring: Point[] = [
      [x + a, spring + b, 0],
      [x + a, spring + b, -deep],
      [x + c, spring + d, -deep],
      [x + c, spring + d, 0],
    ]
    const low = (Math.PI * r * i) / n,
      high = low + (Math.PI * r) / n
    const uv: [number, number][] = [
      [0, low],
      [deep, low],
      [deep, high],
      [0, high],
    ]
    for (const [e, f] of [
      [1, 2],
      [2, 3],
    ])
      k.tri(ring[0], ring[e], ring[f], lining, [uv[0], uv[e], uv[f]], [0.75, 0.75, 0.75])
  }
}

/** Ring of upright bricks around the same semicircle. */
function ring(k: Kit, x: number, spring: number, r: number, thick: number, n: number, z = -0.02) {
  for (let i = 0; i < n; i++) {
    const a = Math.PI * ((i + 0.5) / n),
      m = r + thick / 2
    k.box(
      x + m * Math.cos(a),
      spring + m * Math.sin(a),
      z,
      thick,
      (Math.PI * m) / n + 0.012,
      0.09,
      i % 4 === 1 ? 'brick:#d99c80' : orange,
      0,
      0,
      a
    )
  }
}

function plinth(k: Kit, w: number, base: number, gaps: Vec2[] = []) {
  let from = -w / 2
  for (const [a, b] of [...gaps, [w / 2, w / 2]]) {
    if (a - from > 0.05) {
      const x = (from + a) / 2,
        l = a - from
      k.box(x, (0.92 + base) / 2, 0.01, l, 0.92 - base, 0.11, purple)
      for (const y of [0.72, 1.16]) k.box(x, y, y > 1 ? 0.005 : 0.022, l, 0.075, 0.1, orange)
      k.box(x, 1.05, 0.01, l, 0.14, 0.07, purple)
    }
    from = b
  }
}

/** Stone-capped tumbled gable without an overhang. */
function verge(k: Kit, w: number, foot: number, apex: number) {
  for (const s of both) {
    const a = Math.atan2(apex - foot, w / 2),
      l = Math.hypot(apex - foot, w / 2)
    k.box((s * w) / 4, (foot + apex) / 2 + 0.035, -0.14, l + 0.05, 0.11, 0.34, vitrified, 0, 0, -s * a)
    // Corbelled brick courses at the foot of each slope.
    for (let i = 0; i < 4; i++)
      k.box(s * (w / 2 + 0.03 + i * 0.045), foot - 0.32 + i * 0.075, -0.16, 0.12, 0.075, 0.32, purple)
  }
  k.box(0, apex + 0.05, -0.14, 0.26, 0.14, 0.38, pale)
}

/** Dormer with a flat lead roof and pale casements, set into the slope. */
function flatDormer(k: Kit, w: number, h: number, deep: number) {
  k.box(0, h / 2, -deep / 2, w, h, deep, tile)
  k.box(0, h / 2, 0.02, w - 0.04, h - 0.06, 0.07, white)
  for (const s of both) {
    k.box((s * w) / 4.3, h / 2, 0.05, w * 0.41, h - 0.22, 0.03, pane)
    panel(k, (s * w) / 4.3, h / 2, 0.068, 0.02, h - 0.22, white)
    for (const j of both) panel(k, (s * w) / 4.3, h / 2 + j * h * 0.13, 0.069, w * 0.41, 0.02, white)
  }
  k.box(0, h + 0.03, -deep / 2 + 0.07, w + 0.16, 0.08, deep + 0.2, sheetLead)
}

/** Oak posts and panes above a low brick plinth. */
function glazedWall(
  k: Kit,
  w: number,
  base: number,
  sill: number,
  head: number,
  top: number,
  blind: Vec2[] = []
) {
  k.box(0, (base + sill) / 2, -0.12, w, sill - base, 0.24, orange)
  k.box(0, sill + 0.035, -0.08, w, 0.07, 0.36, 'brick:#5c5a60')
  k.box(0, (head + top) / 2, -0.12, w, top - head, 0.2, oak)
  panel(k, 0, (sill + head) / 2 + 0.03, -0.15, w, head - sill, pane, 0.95, 0.75)
  const n = Math.max(1, Math.round(w / 0.98))
  for (let i = 0; i <= n; i++) {
    const x = Math.max(-w / 2 + 0.05, Math.min(w / 2 - 0.05, w * (i / n - 0.5)))
    k.box(x, (sill + head) / 2, -0.09, 0.1, head - sill, 0.17, oak)
    if (i < n) {
      const m = x + w / n / 2
      for (const y of [sill + 0.11, head - 0.03]) k.box(m, y, -0.12, w / n, 0.06, 0.08, oak)
      if (i % 3 === 1) k.box(m, (sill + head) / 2, -0.12, 0.05, head - sill, 0.08, oak)
    }
  }
  for (const [a, b] of blind) k.box((a + b) / 2, (sill + top) / 2, -0.06, b - a, top - sill, 0.2, orange)
}

function gutter(k: Kit, w: number, y: number, z: number) {
  k.box(0, y, z, w, 0.09, 0.1, rain)
  k.box(0, y - 0.03, z / 2, w, 0.05, Math.abs(z), '#5b4a3d')
}

// Main range, one steep roof with coped gables at either end.
const south = 2.86,
  north = -4.4,
  middle = (south + north) / 2
const foot = 4.62,
  ridge = 9.62,
  pitch = (ridge - foot) / (south - middle)
// The passage under the bridge, clear from side to side.
export const passage = { v: 4.8, r: 1.4, spring: 1.7 }

function paint(k: Kit, level: number) {
  const wall = survey(k, origin, turn, level)

  // East gable, the view from the garden path. The tall round-headed light
  // stands between two square windows and all three have orange dressings.
  wall('e', north, south, 12.33, ({ w, base }) => {
    const holes: Hole[] = [
      { x: 0, w: 0.9, sill: 3.7, head: 7.2 },
      { x: -1.9, w: 1, sill: 1.42, head: 3.8 },
      { x: 1.9, w: 1, sill: 1.42, head: 3.8 },
    ]
    brickwork(k, w, base, foot, ridge + 0.18, holes, walling)
    for (const s of both) {
      squareWindow(k, s * 1.9, 1.42, 3.8, 1)
      sheet(
        k,
        [s * 0.45, 3.7, 0],
        [s * 0.45, 3.7, -0.16],
        [s * 0.45, 6.75, -0.16],
        [s * 0.45, 6.75, 0],
        walling,
        0.7
      )
    }
    roundHead(k, 0, 6.75, 0.45, 7.2, walling, 0.16, walling)
    ring(k, 0, 6.75, 0.45, 0.24, 13, -0.015)
    k.box(0, 7.43, 0, 0.2, 0.42, 0.14, white)
    steel(k, 0, 3.7, 0.9, 3.5, 4, 15)
    k.box(0, 6.75, -0.1, 0.9, 0.05, 0.05, bars)
    k.box(0, 3.65, -0.02, 1.04, 0.1, 0.27, pale)
    plinth(k, w, base)
    verge(k, w, foot, ridge + 0.18)
  })

  // West gable towards Grange Road, with both lights in one tall pale panel.
  wall('w', north, south, -12.86, ({ w, base }) => {
    const spring = 6.55
    brickwork(k, w, base, foot, ridge + 0.18, [{ x: 0, w: 1.4, sill: 1.35, head: 7.25 }], walling)
    roundHead(k, 0, spring, 0.7, 7.25, walling, 0.05, orange)
    ring(k, 0, spring, 0.7, 0.23, 15, -0.015)
    const lower = { x: 0, w: 0.86, sill: 1.6, head: 3.85 },
      upper = { x: 0, w: 0.86, sill: 5.0, head: 6.98 }
    k.at(0, 0, -0.045, 0, () => {
      for (const s of both) k.box(s * 0.565, 3.95, -0.05, 0.27, 5.2, 0.1, white)
      for (const [a, b] of [
        [1.35, lower.sill],
        [lower.head, upper.sill],
      ])
        k.box(0, (a + b) / 2, -0.05, 0.9, b - a, 0.1, white)
      const inner = arc(0.43, 12),
        outer = arc(0.7, 12)
      for (let i = 0; i < 12; i++) {
        const p = ([x, y]: Vec2): Point => [x, spring + y, 0]
        sheet(k, p(inner[i]), p(inner[i + 1]), p(outer[i + 1]), p(outer[i]), white)
      }
      steel(k, 0, lower.sill, 0.86, lower.head - lower.sill, 4, 6, -0.08, white)
      steel(k, 0, upper.sill, 0.86, upper.head - upper.sill, 4, 6, -0.08, white)
      k.box(0, 4.72, 0.02, 0.9, 0.07, 0.06, pale)
    })
    plinth(k, w, base)
    // Rendered base below the brick, stopping short of the corner.
    k.box(0, (base + 0.62) / 2, 0.035, w - 0.3, 0.62 - base, 0.12, 'plaster:#bdb7a9')
    verge(k, w, foot, ridge + 0.18)
  })

  // Long south wall. Three tall windows sit directly under the eaves.
  wall('s', -12.86, -0.6, 2.94, ({ w, at, base }) => {
    const windows = [-9.3, -6.1, -2.6].map((u): Hole => ({ x: at(u), w: 0.92, sill: 1.9, head: 4.0 }))
    const door = at(-11.6)
    brickwork(k, w, base, foot, foot, [...windows, { x: door, w: 1, sill: base, head: 2.35 }], walling)
    for (const { x } of windows) squareWindow(k, x, 1.9, 4.0, 0.92)
    reveals(k, { x: door, w: 1, sill: base, head: 2.35 }, 0.16)
    k.box(door, 1.2, -0.12, 1, 2.35, 0.06, '#3d4a4a')
    k.box(door, 2.47, -0.06, 1.14, 0.24, 0.17, orange)
    k.box(door, 0.06, 0.02, 1.2, 0.14, 0.5, pale)
    plinth(k, w, base, [[door - 0.55, door + 0.55]])
    downpipe(k, -w / 2 + 0.3, foot - 0.1, base + 0.1)
    gutter(k, w, foot - 0.12, 0.24)
  })
  wall('s', 5.43, 12.33, 2.86, ({ w, base }) => {
    brickwork(k, w, base, foot, foot, [], walling)
    plinth(k, w, base)
    downpipe(k, w / 2 - 1.1, foot - 0.1, base + 0.1)
    gutter(k, w, foot - 0.12, 0.24)
  })
  wall('n', -12.86, 9.06, north, ({ w, at, base }) => {
    const windows = [-10.2, -6.4, -2.6, 1.2, 5].map((u): Hole => ({ x: at(u), w: 0.92, sill: 2.7, head: 4.0 }))
    brickwork(k, w, base, foot, foot, windows, walling)
    for (const o of windows) {
      const { x } = o
      reveals(k, o, 0.16)
      steel(k, x, 2.7, 0.92, 1.3, 4, 4)
      k.box(x, 4.13, -0.1, 1.06, 0.26, 0.23, orange)
      k.box(x, 2.66, -0.03, 1.04, 0.08, 0.24, pale)
    }
    plinth(k, w, base)
    gutter(k, w, foot - 0.12, 0.24)
  })
  for (const s of both) {
    const edge = s > 0 ? south : north,
      out = edge + s * 0.24
    tiles(
      k,
      [
        [-12.62, foot - 0.24 * pitch, out],
        [12.09, foot - 0.24 * pitch, out],
        [12.09, ridge, middle],
        [-12.62, ridge, middle],
      ],
      tile
    )
    // Dormers on both slopes, four to the shed and three to the court side.
    for (const u of s > 0 ? [-9.4, -5.9, -2.6] : [-9.4, -5.6, -1.8, 2]) {
      k.at(u, 6.1, edge - (s * (6.1 - foot)) / pitch + s * 0.12, s > 0 ? 0 : Math.PI, () =>
        flatDormer(k, 1.55, 1.02, 0.95)
      )
    }
  }
  k.box(-0.26, ridge + 0.02, middle, 24.7, 0.12, 0.24, vitrified)

  // Bridge to C staircase. The passage below stays open from end to end.
  const a = -0.62,
    b = 5.43,
    end = 8.02,
    sideTop = 3.85,
    hung = 5.85
  const { v, r, spring } = passage,
    lip = 0.24
  for (const side of ['w', 'e'] as const)
    wall(side, south, end, side === 'w' ? a : b, ({ w, at, base }) => {
      const x = at(v)
      brickwork(k, w, base, sideTop, sideTop, [{ x, w: r * 2, sill: base, head: spring + r }], walling)
      roundHead(k, x, spring, r, spring + r, walling, lip, orange, 24)
      ring(k, x, spring, r, 0.25, 31)
      plinth(k, w, base, [[x - r, x + r]])
      // Dark tiles hang from the floor above, kicked out over the brick.
      k.box(0, (sideTop + hung) / 2 + 0.05, 0.04, w, hung - sideTop - 0.1, 0.16, tile)
      k.box(0, sideTop + 0.05, 0.075, w + 0.04, 0.12, 0.23, tile)
      k.box(0, sideTop - 0.05, 0.06, w, 0.07, 0.2, rain)
      k.box(0, hung - 0.02, 0.1, w, 0.075, 0.1, white)
      if (side === 'w') {
        k.box(at(6), 5.15, 0.1, 1.36, 1.25, 0.24, white)
        k.at(at(6), 0, 0.235, 0, () => steel(k, 0, 4.62, 1.2, 1.06, 6, 4, 0, white))
        k.box(at(6), 5.83, 0.16, 1.56, 0.09, 0.42, sheetLead)
      } else
        k.sign(x + r + 0.5, 1.72, 0.018, 0.42, 0.24, 'LIBRARY', '#191b1c', '#d8d8d2', 0, {
          height: 0.3,
          border: false,
        })
    })
  const below = k.scope === 'building' ? -0.12 : -0.4
  for (const [z, back] of [
    [v - r, 1],
    [v + r, -1],
  ])
    k.at((a + b) / 2, 0, z, back > 0 ? 0 : Math.PI, () =>
      sheet(k, [-3.02, below, 0], [3.02, below, 0], [3.02, spring, 0], [-3.02, spring, 0], walling, 0.5, 0.42)
    )
  if (k.scope === 'district')
    // Join the two mapped paths, which stop at either side of the bridge.
    terrain(k, () => {
      const z0 = v - 0.95,
        z1 = v + 0.95
      k.tri([a - 0.35, 0.012, z0], [a - 0.35, 0.012, z1], [b + 0.35, 0.012, z1], 'flags:#b7b1a6')
      k.tri([a - 0.35, 0.012, z0], [b + 0.35, 0.012, z1], [b + 0.35, 0.012, z0], 'flags:#b7b1a6')
    })
  // Brick barrel through the passage, between the orange linings at each end.
  // The photographs show it only in shadow, so its brick is an estimate.
  const vault = arc(r, 24),
    course = (Math.PI * r) / 24,
    long = b - a - 2 * lip
  const shade: [number, number, number] | undefined = k.scope === 'district' ? [0.5, 0.5, 0.5] : undefined
  for (let i = 0; i < 24; i++) {
    const [p, q] = vault[i],
      [s, t] = vault[i + 1]
    const near: Point = [a + lip, spring + q, v + p],
      far: Point = [b - lip, spring + q, v + p],
      on: Point = [b - lip, spring + t, v + s],
      back: Point = [a + lip, spring + t, v + s]
    const low = i * course,
      high = low + course
    k.tri(
      near,
      far,
      on,
      walling,
      [
        [0, low],
        [long, low],
        [long, high],
      ],
      shade
    )
    k.tri(
      near,
      on,
      back,
      walling,
      [
        [0, low],
        [long, high],
        [0, high],
      ],
      shade
    )
  }
  const half = (b - a) / 2,
    centre = (a + b) / 2,
    slope = (7.6 - hung) / half
  for (const s of both) {
    const u = centre + s * (half + 0.3)
    tiles(
      k,
      [
        [u, hung - 0.3 * slope, end + 0.45],
        [u, hung - 0.3 * slope, 1.6],
        [centre, 7.6, 0.4],
        [centre, 7.6, end + 0.45],
      ],
      tile
    )
  }
  k.box(centre, 7.62, 4.4, 0.22, 0.12, 8.1, vitrified)
  wall('s', a, b, end, ({ w, base }) => {
    brickwork(k, w, base, hung, 7.58, [], walling)
  })

  // Glazed link. Its south wall stands behind the outline so that the whole
  // of the library gable shows, as it does in the college photograph.
  const linkS = -4.5,
    linkN = -6.62,
    linkMid = (linkS + linkN) / 2,
    linkTop = 4.35
  wall('s', 12.33, 18.8, linkS, ({ w, base }) => glazedWall(k, w, base, 0.92, 2.36, 2.62))
  wall('n', 9.06, 18.9, linkN, ({ w, base }) => {
    const windows = [-2.4, 1.8].map((x): Hole => ({ x, w: 1.9, sill: 1.5, head: 2.3 }))
    brickwork(k, w, base, 2.62, 2.62, windows, modern)
    for (const o of windows) {
      const { x } = o
      reveals(k, o, 0.13, modern)
      steel(k, x, 1.5, 1.9, 0.8, 4, 1, -0.1, oak)
      k.box(x, 1.45, -0.02, 2, 0.08, 0.22, 'brick:#5c5a60')
    }
  })
  wall('w', linkN, north, 9.06, ({ w, base }) =>
    brickwork(k, w, base, 2.62, linkTop, [], modern, -(linkN + north) / 2 + linkMid)
  )
  const linkPitch = (linkTop - 2.62) / (linkS - linkMid)
  for (const s of both) {
    const w0 = s > 0 ? 12.33 : 8.86
    tiles(
      k,
      [
        [w0, 2.62 - 0.3 * linkPitch, linkMid + s * (linkS - linkMid + 0.3)],
        [19.6, 2.62 - 0.3 * linkPitch, linkMid + s * (linkS - linkMid + 0.3)],
        [19.6, linkTop, linkMid],
        [w0, linkTop, linkMid],
      ],
      tile
    )
  }
  k.box(14.2, linkTop + 0.02, linkMid, 10.7, 0.1, 0.2, vitrified)
  wall('s', 12.33, 18.8, linkS, ({ w }) => gutter(k, w, 2.18, 0.3))

  // East wing under a broader roof, hipped towards the garden with a small
  // glazed gablet. Rooflights follow the college map.
  const u0 = 18.88,
    u1 = 33.16,
    vs = -1.57,
    vn = -10.48,
    top = 5.9,
    mid = -6.5,
    low = 2.62
  const ts = (top - low) / (vs - mid),
    // One eaves level around the set-back bay, the garden end and the north.
    drip = top - (-2.33 - mid) * ts,
    tn = (top - drip) / (mid - vn + 0.3),
    northEave = drip + 0.3 * tn
  wall('s', 18.76, 30.42, vs, ({ w, base }) => {
    glazedWall(k, w, base, 0.92, 2.36, 2.62)
    gutter(k, w, low - 0.3 * ts + 0.02, 0.34)
  })
  const back = -2.63,
    rise = low + (vs - back) * ts
  wall('s', 30.42, u1, back, ({ w, base }) => brickwork(k, w, base, rise, rise, [], modern))
  // The short return follows the underside of the slope.
  wall('e', back, vs, 30.42, ({ w, base }) => {
    brickwork(k, w, base, low - 0.03, low - 0.03, [], modern)
    k.tri([-w / 2, low - 0.03, 0], [w / 2, low - 0.03, 0], [w / 2, rise - 0.03, 0], modern)
  })
  wall('n', u0, u1, vn, ({ w, base }) => {
    const windows = [-4.6, 0, 4.6].map((x): Hole => ({ x, w: 2.2, sill: 1.3, head: 2.6 }))
    brickwork(k, w, base, northEave, northEave, windows, modern)
    for (const o of windows) {
      const { x } = o
      reveals(k, o, 0.13, modern)
      steel(k, x, 1.3, 2.2, 1.3, 3, 1, -0.1, oak)
      k.box(x, 1.25, -0.02, 2.3, 0.08, 0.22, 'brick:#5c5a60')
    }
    gutter(k, w, northEave - 0.2, 0.3)
  })
  const hip = 28.6,
    te = (top - 0.95 - drip) / (u1 + 0.3 - hip - 1),
    eastEave = drip + 0.3 * te
  wall('e', vn, back, u1, ({ w, at, base }) => {
    const window: Hole = { x: at(-6.5), w: 2.4, sill: 0.95, head: 2.5 }
    brickwork(k, w, base, eastEave, eastEave, [window], modern)
    reveals(k, window, 0.13, modern)
    steel(k, at(-6.5), 0.95, 2.4, 1.55, 3, 1, -0.1, oak)
    k.box(at(-6.5), 0.9, -0.02, 2.5, 0.08, 0.22, 'brick:#5c5a60')
    // Taller side walls run up under the two long slopes.
    gutter(k, w, eastEave - 0.2, 0.3)
  })
  wall('w', vn, vs, u0, ({ w, at, base }) => {
    // A plain gable where the lower link roof meets the wing.
    const peak = at(mid)
    brickwork(k, w, base, low, low, [], modern)
    k.tri([-w / 2, low, 0], [w / 2, low, 0], [peak, top - 0.04, 0], modern)
    k.tri([-w / 2, low, 0], [peak, top - 0.04, 0], [-w / 2, northEave, 0], modern)
  })
  // Long slopes reach the hip lines.
  const over = u1 + 0.3,
    outS = vs + 0.34,
    outN = vn - 0.3
  const corner: Point = [over, drip, back + 0.3]
  const head = top - 0.95
  const hipS: Point = [hip + 1, head, mid + 0.95 / ts],
    hipN: Point = [hip + 1, head, mid - 0.95 / tn]
  const under = low - 0.34 * ts
  // The south slope stops at the set-back end bay.
  tiles(
    k,
    [
      [18.55, under, outS],
      [30.7, under, outS],
      [30.7, top - (back + 0.3 - mid) * ts, back + 0.3],
      [18.55, top - (back + 0.3 - mid) * ts, back + 0.3],
    ],
    tile
  )
  tiles(
    k,
    [[18.55, top - (back + 0.3 - mid) * ts, back + 0.3], corner, hipS, [hip, top, mid], [18.55, top, mid]],
    tile
  )
  tiles(k, [[18.55, drip, outN], [over, drip, outN], hipN, [hip, top, mid], [18.55, top, mid]], tile)
  tiles(k, [corner, [over, drip, outN], hipN, hipS], tile)
  // Glazed gablet between the ridge and the hip.
  k.tri(hipS, [hipN[0], hipN[1], hipN[2]], [hip, top, mid], pane)
  for (const p of [hipS, hipN]) k.rod(p[0] + 0.03, p[1], p[2], hip + 0.03, top, mid, 0.05, white, 6)
  k.rod(...hipS, ...hipN, 0.05, white, 6)
  k.box((18.55 + hip) / 2, top + 0.02, mid, hip - 18.55, 0.12, 0.22, vitrified)
  for (const u of [21.4, 24, 26.6])
    for (const s of both) {
      const t = s > 0 ? ts : tn,
        d = s > 0 ? 2.3 : 1.9
      k.box(u, top - d * t + 0.05, mid + s * d, 0.78, 0.09, 1.18, sheetLead, s * Math.atan(t))
      k.box(u, top - d * t + 0.075, mid + s * d, 0.64, 0.09, 1.04, 'glass:#5b6a75', s * Math.atan(t))
    }
}

const model: BuildingDetail = {
  id: 'w112682559',
  name: 'Selwyn College Old Library',
  partOf: 'w112682557',
  view: [-773, 285.5, -783.7, 281, 4.6],
  wall: purple,
  roof: tile,
  eaves: foot,
  mass(k, site) {
    const level = foundationLevel(site)
    k.at(origin[0], 0, origin[1], -turn, () => paint(k, level))
    return true
  },
}
export default model
