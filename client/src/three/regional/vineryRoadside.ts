import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { rigid, terrain, type Kit } from '../kit'
import { coat, shaded } from './homeFinish'
import type { Frame } from './homePlan'
import { frameOf, roadside, vineryRoad, type Loose, type Tree } from './millVineryEdges'
import { alongEdge, box, panel, sheetOf } from './vineryWork'

// Pavement of Vinery Road between Seymour Street and No. 34: the old wall and
// the trees of Davison House, the fences, the planted build-out and the posts
// and wires. Places and sources are in millVineryEdges.ts.
type V = [number, number, number]
type Random = ReturnType<typeof rng>

const iron = 'enamel:#23272a',
  steel = 'metal:#8c989d',
  wood = '#8f8579'

/** Paint in the frame of the road on the slope of the ground. X is U and Z is minus V. */
function onRoad(k: Kit, { x, z, dx, dz }: Frame, paint: () => void) {
  terrain(k, () => k.at(x, 0, z, Math.atan2(-dz, dx), paint))
}
/** One rigid object standing at a point of the road's plan. */
function put(k: Kit, [u, v]: Vec2, turn: number, paint: () => void) {
  k.at(u, 0, -v, turn, () => rigid(k, k.ground(0, 0), paint))
}

// One cut-out spray centred on p. It faces along n with its stem turned by
// spin, and light falls off towards the middle of the crown.
function spray(k: Kit, p: V, n: V, spin: number, size: number, tint: string, light: number) {
  const l = Math.hypot(...n) || 1,
    [x, y, z] = n.map((c) => c / l)
  const flat = Math.hypot(x, z) || 1e-6
  const a: V = [-z / flat, 0, x / flat],
    b: V = [y * a[2], z * a[0] - x * a[2], -y * a[0]]
  const c = Math.cos(spin) * size,
    s = Math.sin(spin) * size
  const at = (u: number, v: number): V => {
    const e = u * 0.44 * c - v * 0.5 * s,
      f = u * 0.44 * s + v * 0.5 * c
    return [p[0] + a[0] * e + b[0] * f, p[1] + a[1] * e + b[1] * f, p[2] + a[2] * e + b[2] * f]
  }
  const [q0, q1, q2, q3] = [at(-1, -1), at(1, -1), at(1, 1), at(-1, 1)]
  const paint = 'xuLeaves:' + tint,
    shade: V = [light, light, light]
  const [c0, c1, c2, c3]: Vec2[] = [
    [0, 0],
    [1, 0],
    [1, 1],
    [0, 1],
  ]
  k.tri(q0, q1, q2, paint, [c0, c1, c2], shade)
  k.tri(q0, q2, q3, paint, [c0, c2, c3], shade)
}

const looks = {
  street: { tints: ['#b2d977', '#9fc964', '#c0e288', '#8fb958'], bark: '#7a6f60', size: 1.02, thick: 17 },
  belt: { tints: ['#8fae66', '#7e9e58', '#9db572', '#6f8f4e'], bark: '#5d5346', size: 1.08, thick: 13 },
  robinia: { tints: ['#7fae84', '#6f9c76', '#93b988', '#628c69'], bark: '#54483c', size: 0.95, thick: 12 },
  bush: { tints: ['#c3d3a4', '#afc08d', '#d3dcb8', '#9ab07a'], bark: '#6a5f50', size: 0.62, thick: 22 },
}
/** Half width of a crown at a height from 0 at its foot to 1 at its top. */
function profile(f: number, cone: number) {
  const round = Math.sqrt(Math.max(0.03, 1 - (1.22 * f - 0.36) ** 2)),
    pointed = Math.min(1, 0.72 + f * 2.2) * (1.04 - 0.97 * f)
  return round * (1 - cone) + pointed * cone
}
function grow(k: Kit, { at, h, r: wide, clear, girth, cone, kind }: Tree) {
  const { tints, bark, size, thick } = looks[kind],
    r: Random = rng(Math.round(Math.abs(at[0] * 97 + at[1] * 53) * 7))
  put(k, at, 0, () => {
    const [ex, ez] = [r(0.7) - 0.35, r(0.7) - 0.35]
    const stem = (f: number): V => [ex * f * f, h * f, ez * f * f]
    const stops = [0, clear / h, 0.45, 0.68, 0.86]
    k.cyl(0, 0.1, 0, girth * 1.05, girth * 1.5, 0.5, bark, 9)
    for (let i = 1; i < stops.length; i++)
      k.rod(...stem(stops[i - 1]), ...stem(stops[i]), girth * (1.08 - stops[i - 1]), bark, 8)
    const limbs = kind === 'bush' ? 6 : 13
    for (let i = 0; i < limbs; i++) {
      const f = i / limbs,
        turn = i * 2.39996 + r(0.6),
        out = wide * profile(f + 0.06, cone) * (0.7 + r(0.14))
      const root = stem((clear * 0.95 + (h - clear) * f * 0.74) / h),
        y = clear + (h - clear) * (0.1 + 0.82 * f)
      k.rod(
        ...root,
        out * Math.cos(turn),
        y,
        out * Math.sin(turn),
        Math.max(0.02, girth * 0.42 * (1 - f)),
        bark,
        5
      )
    }
    // Leaves are densest at the outside. A slow swell of the outline and thin
    // places between the boughs keep the crown from looking clipped.
    const area = wide * (h - clear) * 2.4
    const count = Math.round(area * thick)
    const [p1, p2] = [r(6), r(6)]
    for (let i = 0; i < count; i++) {
      const f = (i + r()) / count
      if (r() > profile(f, cone) + 0.12) continue
      const turn = i * 2.39996 + r(0.9)
      const swell = 1 + 0.12 * Math.sin(3 * turn + 7 * f + p1) + 0.08 * Math.sin(5 * turn - 11 * f + p2)
      const depth = Math.sqrt(0.22 + 0.78 * r())
      const out = wide * profile(f, cone) * swell * depth
      const hang = kind === 'robinia' ? r(0.9) * depth : 0
      const p: V = [
        ex * f + out * Math.cos(turn),
        clear * 0.9 + (h - clear * 0.9) * f + r(0.5) - 0.25 - hang,
        ez * f + out * Math.sin(turn),
      ]
      spray(
        k,
        p,
        [Math.cos(turn) + r(1) - 0.5, 0.35 + f * 0.7 + r(0.8) - 0.4, Math.sin(turn) + r(1) - 0.5],
        r(Math.PI * 2),
        size * (0.75 + r(0.5)),
        tints[Math.floor(r(tints.length))],
        (0.42 + 0.58 * depth) * (0.84 + 0.16 * f)
      )
    }
  })
}

const old = coat('gault:#7f7565')
/** Upright brick wall over a rectangle of the plan. The foot and the top follow the ground. */
function brickWall(k: Kit, { u: [u0, u1], v: [v0, v1], high }: Loose) {
  const level = k.ground(u0, -v0)
  const corners: Vec2[] = [
    [u0, v0],
    [u1, v0],
    [u1, v1],
    [u0, v1],
  ]
  const thick = Math.min(u1 - u0, v1 - v0) + 0.05
  rigid(k, level, () =>
    corners.forEach((a, n) => {
      const b = corners[(n + 1) % 4]
      const long = Math.hypot(b[0] - a[0], b[1] - a[1]),
        bays = Math.max(1, Math.round(long / 3.4))
      const stops = Array.from({ length: bays + 1 }, (_, i): Vec2 => {
        const t = i / bays
        return [t * long, k.ground(a[0] + (b[0] - a[0]) * t, -(a[1] + (b[1] - a[1]) * t)) - level]
      })
      alongEdge(k, a, b, () => {
        for (let i = 0; i < bays; i++) {
          const [[x0, y0], [x1, y1]] = [stops[i], stops[i + 1]]
          sheetOf(
            k,
            [
              [x0, y0 - 0.25],
              [x1, y1 - 0.25],
              [x1, y1 + high],
              [x0, y0 + high],
            ],
            0,
            // No two bays have weathered alike.
            shaded(old, 0.93 + 0.07 * ((i * 5) % 3))
          )
          if (n > 1 || long < 1) continue
          // Weathered course on the top, once for each long side.
          k.box(
            (x0 + x1) / 2,
            high + (y0 + y1) / 2 + 0.035,
            0.025 - thick / 2,
            x1 - x0 + 0.01,
            0.09,
            thick,
            'stock:#a59a86',
            0,
            0,
            Math.atan2(y1 - y0, x1 - x0)
          )
        }
      })
    })
  )
}
/** Square pier with four brick faces and a cap. */
export function brickPier(
  k: Kit,
  w: number,
  high: number,
  paint = old,
  cap: { tint: string; out: number; point: number } = { tint: 'brick:#9b6a55', out: 0.03, point: 0 }
) {
  for (let i = 0; i < 4; i++)
    k.at(0, 0, 0, (i * Math.PI) / 2, () =>
      k.at(-w / 2, 0, w / 2, 0, () => panel(k, 0, w, -0.2, high, 0, paint))
    )
  const c = w / 2 + cap.out
  k.box(0, high + 0.04, 0, 2 * c, 0.09, 2 * c, cap.tint)
  if (!cap.point) return
  const ring: V[] = [
    [-c, high + 0.085, c],
    [c, high + 0.085, c],
    [c, high + 0.085, -c],
    [-c, high + 0.085, -c],
  ]
  ring.forEach((p, i) => k.tri(p, ring[(i + 1) % 4], [0, high + 0.085 + cap.point, 0], cap.tint))
}

const fresh = ['#cfae80', '#c4a173', '#d8ba8d', '#c9a878']
/** Upright boards between two points, with a post at each joint and the rails behind. */
function boards(k: Kit, a: Vec2, b: Vec2, high: number) {
  const long = Math.hypot(b[0] - a[0], b[1] - a[1]),
    yaw = Math.atan2(b[1] - a[1], b[0] - a[0])
  const bays = Math.max(1, Math.round(long / 1.9))
  for (let i = 0; i < bays; i++) {
    const t = (i + 0.5) / bays,
      w = long / bays
    put(k, [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], yaw, () => {
      const count = Math.round(w / 0.145)
      for (let j = 0; j < count; j++)
        k.box(
          ((j + 0.5) / count - 0.5) * w,
          high / 2 - 0.02,
          j % 2 ? 0.012 : 0,
          w / count + 0.01,
          high - 0.06,
          0.022,
          fresh[(i * 3 + j * 5 + (j >> 2)) % 4]
        )
      for (const y of [0.35, high - 0.3]) k.box(0, y, -0.035, w, 0.09, 0.045, fresh[1])
      k.box(w / 2, high / 2, 0, 0.1, high + 0.05, 0.1, fresh[1])
      if (!i) k.box(-w / 2, high / 2, 0, 0.1, high + 0.05, 0.1, fresh[1])
    })
  }
}
/** Level grey boards in bays between posts. */
function greyFence(k: Kit) {
  const { u, v, high } = roadside.grey,
    bays = Math.round((u[1] - u[0]) / 1.83),
    w = (u[1] - u[0]) / bays
  const tones = ['#5c6067', '#575b61', '#60646b', '#595d64']
  for (let i = 0; i < bays; i++)
    put(k, [u[0] + (i + 0.5) * w, (v[0] + v[1]) / 2], Math.PI, () => {
      const rows = 10,
        step = (high - 0.1) / rows
      for (let j = 0; j < rows; j++)
        k.box(
          0,
          0.05 + (j + 0.5) * step,
          j % 2 ? 0.006 : -0.004,
          w,
          step + 0.012,
          0.03,
          tones[(i * 3 + j * 7) % 4]
        )
      k.box(0, high - 0.03, 0, w, 0.05, 0.1, tones[1])
      for (const s of i ? [-1] : [-1, 1]) k.box((s * w) / 2, high / 2, 0, 0.1, high + 0.04, 0.12, '#4c5056')
    })
}

const tall = 8.7
function furniture(k: Kit) {
  const { poles, lamp, stinkPipe, cabinet, pillarBox, bollards } = roadside
  for (const p of poles)
    put(k, p, 0, () => {
      k.cyl(0, tall / 2 - 0.1, 0, 0.095, 0.135, tall + 0.2, wood, 10)
      k.box(0.17, tall - 0.42, 0, 0.16, 0.42, 0.3, 'metal:#4b5052')
      k.box(0, 1.9, 0.12, 0.09, 0.13, 0.01, '#d8d4c4')
    })
  put(k, lamp, 0, () => {
    k.cyl(0, 0.55, 0, 0.075, 0.075, 1.3, steel, 12)
    k.cyl(0, 3.5, 0, 0.042, 0.05, 4.9, steel, 10)
    k.rod(0, 5.93, 0, 0, 6.02, 0.42, 0.028, steel, 8)
    k.box(0, 6.04, 0.62, 0.17, 0.075, 0.52, 'metal:#c2c8c9', -0.08)
    k.box(0, 6.0, 0.64, 0.12, 0.02, 0.36, '#e9ebe4', -0.08)
  })
  // Victorian sewer vent, rusty below and mossy above, with a fluted foot.
  put(k, stinkPipe, 0, () => {
    const rust = '#8a5a48'
    k.cyl(0, 0.55, 0, 0.125, 0.14, 1.1, '#7d5c48', 12)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      k.box(0.128 * Math.cos(a), 0.5, 0.128 * Math.sin(a), 0.022, 0.86, 0.022, '#6d5442', 0, -a)
    }
    for (const [y, w] of [
      [0.06, 0.17],
      [0.98, 0.15],
      [1.12, 0.17],
      [1.18, 0.14],
    ])
      k.cyl(0, y, 0, w, w, 0.05, rust, 14)
    k.cyl(0, 1.9, 0, 0.088, 0.092, 1.45, rust, 12)
    k.cyl(0, 4.86, 0, 0.082, 0.088, 4.5, '#b3a682', 12)
  })
  put(k, [(cabinet.u[0] + cabinet.u[1]) / 2, (cabinet.v[0] + cabinet.v[1]) / 2], 0, () => {
    const w = cabinet.u[1] - cabinet.u[0],
      d = cabinet.v[1] - cabinet.v[0],
      h = cabinet.high
    k.box(0, h / 2, 0, w - 0.04, h - 0.08, d - 0.03, 'enamel:#b4b8b2')
    k.box(0, h - 0.03, 0, w, 0.06, d, 'enamel:#a9ada7')
    k.box(0, 0.03, 0, w - 0.06, 0.1, d - 0.04, '#8b8a84')
    for (const s of [-1, 1])
      k.box((s * w) / 4, h / 2, d / 2 - 0.012, w / 2 - 0.05, h - 0.2, 0.012, 'enamel:#bcc0ba')
    k.box(0.03, h / 2, d / 2, 0.02, 0.12, 0.02, iron)
  })
  // Pillar box with its slot towards the road. The photographs are too small to
  // show its cypher.
  put(k, pillarBox, 0, () => {
    const red = 'enamel:#b5232a'
    k.cyl(0, 0.32, 0, 0.085, 0.085, 0.7, iron, 12)
    k.box(0, 1, 0, 0.28, 0.66, 0.3, red)
    k.box(0, 1.35, 0, 0.32, 0.06, 0.35, red)
    k.cyl(0, 1.33, 0, 0.15, 0.17, 0.1, red, 12)
    k.box(0, 1.19, 0.152, 0.2, 0.03, 0.01, iron)
    k.box(0, 0.98, 0.152, 0.13, 0.16, 0.008, '#e8e6dc')
  })
  for (const p of bollards)
    put(k, p, 0, () => {
      k.cyl(0, 0.46, 0, 0.08, 0.085, 0.94, iron, 12)
      k.cyl(0, 0.79, 0, 0.087, 0.087, 0.09, 'enamel:#c23329', 12)
      k.cyl(0, 0.95, 0, 0.055, 0.092, 0.06, iron, 12)
    })
}

/** Priority for traffic from the north, on a post beside the first garden. */
function priority(k: Kit) {
  put(k, [4.75, 4.42], -Math.PI / 2, () => {
    k.cyl(0, 1.3, -0.04, 0.03, 0.03, 2.7, 'metal:#7d8286', 8)
    k.box(0, 2.3, 0, 0.5, 0.62, 0.02, '#eceeea')
    k.box(0, 2.3, 0.006, 0.46, 0.58, 0.02, 'enamel:#1c5fa8')
    for (const [x, w, up, tint] of [
      [-0.09, 0.07, 1, '#f2f3ef'],
      [0.12, 0.05, -1, '#c22f2b'],
    ] as const) {
      const tip = 2.3 + up * 0.2,
        neck = tip - up * 0.13
      k.box(x, 2.3 - up * 0.06, 0.018, w, 0.27, 0.008, tint)
      k.tri([x - up * w * 1.4, neck, 0.024], [x + up * w * 1.4, neck, 0.024], [x, tip, 0.024], tint)
    }
  })
  put(k, [5.85, 6.7], -Math.PI / 2, () => {
    for (const s of [-1, 1]) k.box(s * 0.4, 0.3, -0.03, 0.05, 0.7, 0.04, iron)
    k.sign(0, 0.62, 0, 1.12, 0.2, 'SEYMOUR STREET', '#efede4', '#24211f', 0, {
      font: 'Arial,sans-serif',
      weight: 700,
      height: 0.6,
      border: true,
      pixelsPerMetre: 360,
    })
  })
}

// Service lines sag a little on their way to the eaves of the houses. The two
// poles, the heavy cable over the road and the fans to the west follow the
// photographs. The homes which they reach are estimates.
const lines: [from: number, to: V][] = [
  [0, [-8.4, 5.75, 12.4]],
  [0, [6.6, 5.4, 5.7]],
  [0, [-1, 5.8, -8.6]],
  [0, [14.1, 5.8, -8.4]],
  [0, [24.6, 5.8, -7.6]],
  [1, [37.3, 5.8, -7.8]],
  [1, [27.5, 5.8, -7.4]],
  [1, [87, 5.8, -6.4]],
  [1, [95.4, 5.8, -6.4]],
  [1, [77, 5.3, 15.7]],
]
function wires(k: Kit) {
  for (const [from, [u, y, v]] of lines) {
    const [p, q] = roadside.poles[from]
    const start = k.ground(p, -q) + tall - 0.12,
      end = k.ground(u, -v) + y
    const long = Math.hypot(u - p, v - q)
    rigid(k, 0, () => {
      const at = (t: number): V => [
        p + (u - p) * t,
        start + (end - start) * t - long * 0.05 * t * (1 - t),
        -(q + (v - q) * t),
      ]
      for (let i = 0; i < 6; i++) k.rod(...at(i / 6), ...at((i + 1) / 6), 0.011, '#2a2c2e', 3)
    })
  }
}

/** Soil and rough grass inside a kerb, with double yellow lines round it. */
function buildOut(k: Kit) {
  const { island } = roadside
  const flat = island.map(([u, v]): Vec2 => [u, -v])
  k.convexGround(flat.slice().reverse(), 0.085, 'grass:#8e8f62')
  for (let i = 1; i < island.length; i++) {
    const [a, b] = [island[i - 1], island[i]]
    const long = Math.hypot(b[0] - a[0], b[1] - a[1]),
      yaw = Math.atan2(b[1] - a[1], b[0] - a[0])
    const [n, m] = [-(b[1] - a[1]) / long, (b[0] - a[0]) / long]
    put(k, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], yaw, () =>
      k.box(0, 0.03, 0.05, long + 0.05, 0.2, 0.14, 'stone:#aaa294')
    )
    for (const out of [0.22, 0.38])
      k.box(
        (a[0] + b[0]) / 2 + n * out,
        0.012,
        -((a[1] + b[1]) / 2 + m * out),
        long + 0.1,
        0.008,
        0.06,
        'marking:#d0b04c',
        0,
        yaw
      )
  }
  // Rough growth round the trunk.
  const r = rng(71)
  const { at } = roadside.trees[0]
  put(k, at, 0, () => {
    for (let i = 0; i < 46; i++) {
      const a = r(Math.PI * 2),
        d = 0.25 + r(0.55)
      spray(
        k,
        [1.7 * d * Math.cos(a), 0.17 + r(0.08), d * 0.8 * Math.sin(a)],
        [Math.cos(a), 1.2, Math.sin(a)],
        r(6),
        0.32 + r(0.2),
        '#8ba35e',
        0.8
      )
    }
  })
}

export function vineryRoadside(k: Kit) {
  const { wall, end, pier, grey, boards: fences, trees } = roadside
  onRoad(k, frameOf(vineryRoad, roadside.front), () => {
    // The footway runs up to the walls and fences.
    for (const [u0, u1, v0, v1] of [
      [wall.u[0], 75, 4.4, 4.88],
      [grey.u[0], grey.u[1], -4.73, -4.4],
    ])
      k.convexGround(
        box([u0, u1], [v0, v1]).map(([u, v]): Vec2 => [u, -v]),
        -0.039,
        'pavement:#cbc5b9'
      )
    brickWall(k, wall)
    brickWall(k, end)
    put(k, [(pier.u[0] + pier.u[1]) / 2, (pier.v[0] + pier.v[1]) / 2], 0, () =>
      brickPier(k, 0.35, pier.high - 0.09)
    )
    for (const { u, v, high } of fences) {
      const along = u[1] - u[0] > v[1] - v[0]
      if (along) boards(k, [u[0], (v[0] + v[1]) / 2], [u[1], (v[0] + v[1]) / 2], high)
      else boards(k, [(u[0] + u[1]) / 2, v[0]], [(u[0] + u[1]) / 2, v[1]], high)
    }
    greyFence(k)
    buildOut(k)
    furniture(k)
    priority(k)
    wires(k)
    for (const t of trees) grow(k, t)
  })
}
