import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { region } from '../../geo/region'
import { rigid, terrain, type Kit } from '../kit'
import { yawOf } from '../streetPlan'
import { spray } from '../XuGarden'
import { raisedFootway } from './footways'
import {
  axis,
  churchCurve,
  churchLane,
  churchPoint,
  churchReturn,
  collegeLine,
  gateCentre,
  gateLine,
  gateOpening,
  gateway,
  jesusLaneWalls,
  passage,
  store,
  wallTop,
  westcottLine,
  type LaneWall,
  type WallKind,
} from './jesusLaneWalls'
import { wallFaces } from './laneMasonry'
import { footWidth, profiles, roadSection } from './roadSection'

// Masonry, ironwork and paving on the spans in jesusLaneWalls. The college
// gates open on the mapped paths, so both stay clear for walkers. The arms on
// the overthrow, the scrolls and the bicycles are simplified.
type P = [number, number, number]
const both = [-1, 1]
const stone = 'portland:#d8c9a4',
  cap = 'portland:#8f887a',
  green = 'portland:#a5a37f',
  rubbed = 'brick:#b98a80'
const iron = 'metal:#1f2021',
  gilt = '#c79a3c',
  black = 'matte:#312f2d'
const flags = 'pavement:#cbc5b9',
  gravel = 'aggregate:#b69c78'
const leaf = ['#bcd592', '#d3e3a2', '#a6c181', '#dfe8ac', '#c2d48e']
const walls: Record<'sooty' | 'red' | 'brown' | 'gault', string> = {
  sooty: 'brick:#8f9791',
  red: 'brick:#a9aca3',
  brown: 'stock:#b3a084',
  gault: 'stock:#e4d8b8',
}

// Bays follow the ground. One bond runs along the whole line on both faces,
// with a dentil course and bricks on edge along the top.
function masonry(k: Kit, { width: w, height: h, kind }: LaneWall, start: number) {
  const tint = walls[kind as keyof typeof walls]
  const d = kind === 'gault' ? 0.26 : 0.33
  // The core closes the ends and carries the shadow.
  k.box(0, h / 2 - 0.23, 0, w, h + 0.24, d - 0.012, tint)
  wallFaces(k, w, -0.35, h - 0.02, d, tint, start)
  k.box(0, h - 0.15, 0, w, 0.075, d + 0.07, tint)
  k.box(0, h - 0.055, 0, w, 0.11, d + 0.03, kind === 'gault' ? 'stock:#c6bb9c' : 'brick:#a99d92')
}

function boards(k: Kit, x: number, z: number, w: number, low: number, high: number, tint: string) {
  k.box(x, (low + high) / 2, z, w, high - low, 0.05, tint)
  const n = Math.round(w / 0.15)
  for (let i = 1; i < n; i++)
    k.box(x + (i / n - 0.5) * w, (low + high) / 2, z + 0.027, 0.014, high - low - 0.04, 0.006, '#141312')
}

// Stone blocks at the four corners, long and short in turn, with red brick
// showing between them. A moulded cornice, a gadrooned cap and a ball.
function gatePier(k: Kit) {
  const s = 1.06
  k.box(0, 1.65, 0, s - 0.05, 3.3, s - 0.05, rubbed)
  for (const x of both)
    for (const z of both) {
      k.box(x * 0.43, 0.07, z * 0.43, 0.4, 0.5, 0.4, green)
      k.box(x * 0.43, 0.34, z * 0.43, 0.36, 0.05, 0.36, stone)
      for (let i = 0; i < 12; i++) {
        const b = i % 2 ? 0.31 : 0.45
        const y = 0.47 + i * 0.249
        k.box(x * (s / 2 - b / 2 + 0.012), y, z * (s / 2 - b / 2 + 0.012), b, 0.232, b, stone)
        k.box(x * (s / 2 - b / 2), y, z * (s / 2 - b / 2), b - 0.02, 0.25, b - 0.02, 'portland:#a59a80')
      }
    }
  for (const [y, w, h] of [
    [3.37, 1.16, 0.09],
    [3.45, 1.3, 0.08],
    [3.53, 1.44, 0.09],
    [3.61, 1.52, 0.07],
  ])
    k.box(0, y, 0, w, h, w, cap)
  k.cyl(0, 3.73, 0, 0.47, 1.02, 0.18, cap, 4, 0, Math.PI / 4)
  k.cyl(0, 3.88, 0, 0.42, 0.36, 0.13, cap, 16)
  k.cyl(0, 3.99, 0, 0.24, 0.43, 0.1, cap, 16)
  k.cyl(0, 4.12, 0, 0.11, 0.2, 0.17, cap, 16)
  globe(k, 4.46, 0.3)
}
function globe(k: Kit, y: number, r: number) {
  const n = 11
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI) / n,
      b = ((i + 1) * Math.PI) / n
    k.cyl(
      0,
      y - (r * (Math.cos(a) + Math.cos(b))) / 2,
      0,
      r * Math.sin(b),
      r * Math.sin(a),
      r * (Math.cos(a) - Math.cos(b)),
      cap,
      16
    )
  }
}

/** One flat iron scroll, wound inwards from its outer end. */
function scroll(k: Kit, x: number, y: number, r: number, from: number, turn: number, tint = iron) {
  const at = (i: number): [number, number, number] => {
    const t = i / 9,
      a = from + turn * t,
      q = r * (1 - 0.78 * t)
    return [x + q * Math.cos(a), y + q * Math.sin(a), 0]
  }
  for (let i = 0; i < 9; i++) k.rod(...at(i), ...at(i + 1), 0.0115, tint, 6)
}

// Two fixed grilles, with bars running on over the opening to a scrolled
// overthrow. The panel carries the college arms in the photographs.
function gates(k: Kit) {
  const half = gateway / 2,
    rail = 2.08,
    top = 2.8
  for (const s of both) {
    const l = gateOpening / 2,
      w = half - l,
      x = s * (l + w / 2)
    for (const u of [l + 0.02, half - 0.02]) k.box(s * u, top / 2, 0, 0.045, top, 0.045, iron)
    for (const y of [0.1, 0.62, 1.02, 1.12]) k.box(x, y, 0, w, 0.03, 0.03, iron)
    for (let i = 1; i < 6; i++) k.box(s * (l + (i * w) / 6), rail / 2 + 0.05, 0, 0.018, rail - 0.1, 0.018, iron)
    for (let i = 0; i < 5; i++) k.box(s * (l + ((i + 0.5) * w) / 6), 0.36, 0, 0.014, 0.52, 0.014, iron)
    for (let i = 0; i < 3; i++) scroll(k, s * (l + 0.13 + i * 0.2), 0.82, 0.09, i * 2.1, 5.2)
  }
  k.box(0, rail, 0, gateway, 0.045, 0.045, iron)
  k.box(0, top, 0, gateway, 0.045, 0.05, iron)
  k.box(0, top + 0.2, 0, gateway, 0.035, 0.04, iron)
  for (let i = 1; i < 27; i++)
    k.box(half * ((2 * i) / 27 - 1), (rail + top) / 2, 0, 0.018, top - rail, 0.018, iron)
  for (let i = 0; i < 14; i++) scroll(k, half * ((2 * i + 1) / 14 - 1), top + 0.1, 0.078, i * Math.PI, 5.4)
  const y = top + 0.22
  for (const s of both) {
    for (const [x, h, r, from] of [
      [0.44, 0.52, 0.17, 0],
      [0.41, 0.2, 0.17, 2.6],
      [0.72, 0.18, 0.15, 0.4],
      [0.76, 0.42, 0.12, 2.8],
      [1.02, 0.14, 0.12, 0.5],
      [1.28, 0.11, 0.095, 2.7],
      [0.27, 0.78, 0.12, 1.2],
    ])
      scroll(k, s * x, y + h, r, s > 0 ? from : Math.PI - from, s * 5)
    k.rod(s * 0.27, y, 0, s * 0.27, y + 0.72, 0, 0.014, iron, 6)
    k.rod(s * 0.9, y, 0, s * 0.9, y + 0.4, 0, 0.011, iron, 6)
    k.ball(s * 0.9, y + 0.45, 0, 0.022, 0.07, 0.022, iron)
    k.rod(s * 1.44, y - 0.02, 0, s * 0.62, y + 0.56, 0, 0.012, iron, 6)
  }
  k.box(0, y + 0.42, 0, 0.42, 0.46, 0.03, gilt)
  for (const z of both) {
    k.box(0, y + 0.42, z * 0.018, 0.34, 0.38, 0.012, '#a83a30')
    k.box(0, y + 0.44, z * 0.026, 0.19, 0.2, 0.01, '#ece6d8')
    k.cyl(0, y + 0.34, z * 0.026, 0.095, 0.095, 0.01, '#ece6d8', 14, Math.PI / 2)
    for (const [u, v] of [
      [-0.048, 0.48],
      [0.048, 0.48],
      [0, 0.37],
    ])
      k.box(u, y + v, z * 0.032, 0.045, 0.06, 0.006, '#22211f')
  }
  k.rod(0, y + 0.64, 0, 0, y + 1.22, 0, 0.018, gilt, 6)
  for (const [h, r] of [
    [0.72, 0.085],
    [0.88, 0.065],
    [1.02, 0.045],
  ])
    for (const s of both) k.ball(s * r, y + h, 0, r * 0.62, 0.035, 0.016, gilt)
  k.ball(0, y + 1.24, 0, 0.03, 0.07, 0.03, gilt)
}

const parts: Partial<Record<WallKind, (k: Kit, wall: LaneWall, start: number) => void>> = {
  sooty: masonry,
  red: masonry,
  brown: masonry,
  gault: masonry,
  // Weathered planks under a flat brick arch, beside No. 32.
  door(k, { width: w, height: h }) {
    k.box(0, h - 0.33, 0, w, 0.66, 0.33, walls.sooty)
    k.box(0, 2.13, 0.16, w + 0.08, 0.1, 0.05, 'brick:#a99d92')
    k.box(0, h - 0.055, 0, w, 0.11, 0.36, 'brick:#a99d92')
    for (const s of both) k.box(s * (w / 2 - 0.04), 1.04, -0.02, 0.08, 2.1, 0.12, '#4a3a2c')
    boards(k, 0, -0.03, w - 0.16, 0.03, 2.08, 'matte:#6d553d')
    k.box(w / 2 - 0.18, 1.05, 0.02, 0.05, 0.09, 0.05, iron)
  },
  // The same wall steps up to stone blocks on either side of a boarded gate.
  sideGate(k, { width: w }) {
    boards(k, 0, 0.02, w - 0.02, 0.04, 2.02, 'matte:#7b685a')
    k.rod(-w / 2 + 0.05, 0.1, 0.06, w / 2 - 0.05, 1.96, 0.06, 0.03, 'matte:#7b685a', 6)
    for (const s of both) {
      k.box(s * (w / 2 + 0.14), wallTop / 2, 0, 0.29, wallTop + 0.02, 0.37, 'brick:#c2afa0')
      for (const y of [0.5, 1.72]) k.box(s * (w / 2 + 0.11), y, 0, 0.24, 0.24, 0.385, stone)
    }
  },
  gatePier: (k) => gatePier(k),
  drivePier(k, { height: h }) {
    k.box(0, h / 2 - 0.2, 0, 0.68, h + 0.2, 0.68, walls.red)
    k.box(0, h - 0.06, 0, 0.84, 0.1, 0.84, cap)
    k.box(0, h + 0.02, 0, 0.72, 0.07, 0.72, cap)
    k.cyl(0, h + 0.09, 0, 0.09, 0.2, 0.09, cap, 16)
    globe(k, h + 0.36, 0.25)
  },
  driveLeaf(k, { width: w, height: h }) {
    boards(k, 0, 0, w, 0.08, h, black)
    for (const y of [0.35, h - 0.3]) for (const z of both) k.box(0, y, z * 0.045, w, 0.13, 0.03, black)
  },
  fence(k, { width: w, height: h }) {
    const timber = 'matte:#96754e'
    boards(k, 0, 0, w, 0.03, h - 0.28, timber)
    for (const s of [-1, 0, 1]) k.box((s * (w - 0.1)) / 2, h / 2, -0.06, 0.09, h, 0.09, timber)
    k.box(0, h - 0.27, 0, w, 0.05, 0.07, timber)
    k.box(0, h - 0.02, 0, w, 0.04, 0.05, timber)
    const n = Math.round(w / 0.16)
    for (let i = 0; i <= n; i++) k.box((i / n - 0.5) * w, h - 0.15, 0, 0.022, 0.24, 0.02, timber)
    k.box(0, h - 0.15, 0, w, 0.022, 0.024, timber)
  },
  // A flat-roofed store in newer red brick, with black doors to the street.
  store(k, { height: h }) {
    const { width: w, front, back } = store,
      z = (front - back) / 2,
      fresh = 'brick:#e6cdb6'
    const opening = 2.3
    const head = 2.2
    k.box(0, h / 2 - 0.15, -0.16, w, h + 0.3, 2 * z - 0.32, fresh)
    for (const s of both)
      k.box(
        s * (opening / 2 + (w - opening) / 4),
        h / 2 - 0.15,
        z - 0.17,
        (w - opening) / 2,
        h + 0.3,
        0.34,
        fresh
      )
    k.box(0, (head + h) / 2, z - 0.17, opening, h - head, 0.34, fresh)
    k.box(0, head + 0.11, z + 0.004, opening + 0.24, 0.22, 0.014, 'brick:#c69a84')
    for (const s of both) boards(k, (s * opening) / 4, z - 0.24, opening / 2 - 0.012, 0.03, head, black)
    k.box(0, 0.01, z - 0.2, opening, 0.06, 0.4, 'stone:#8d887d')
    // Bricks on edge round a felt roof.
    k.box(0, h + 0.012, 0, w - 0.3, 0.03, 2 * z - 0.3, '#55534f')
    for (const s of both) {
      k.box(0, h + 0.045, s * (z - 0.1), w + 0.05, 0.1, 0.25, 'brick:#a8968a')
      k.box(s * (w / 2 - 0.1), h + 0.045, 0, 0.25, 0.1, 2 * z - 0.45, 'brick:#a8968a')
    }
  },
}
function draw(k: Kit, host: LaneWall['host']) {
  let start = 0
  for (const wall of jesusLaneWalls) {
    const part = wall.host === host && parts[wall.kind]
    if (!part) continue
    const from = start
    start += wall.width
    const [x, z] = wall.centre
    // Walls take the slope of the ground. Everything with a moving leaf or an
    // upright profile stands level on its own spot.
    const paint = () => k.at(x, 0, z, wall.yaw, () => part(k, wall, from))
    if (wall.kind in walls) paint()
    else rigid(k, k.ground(x, z), paint)
  }
}

function patch(k: Kit, ring: Vec2[], y: number, tint: string) {
  const area = ring.reduce((sum, [x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length]
    return sum + z * u - x * v
  }, 0)
  k.convexGround(area < 0 ? ring.slice().reverse() : ring, y, tint)
}

/** Back edge of the public flags along one side of a way, with its real height. */
function backOfFlags(id: string, side: number) {
  const way = region.roads.find((f) => f.id === id)!
  const line: P[] = []
  const push = (p: P) => {
    const q = line.at(-1)
    if (!q || Math.hypot(p[0] - q[0], p[2] - q[2]) > 0.02) line.push(p)
  }
  for (let i = 0; i < way.points.length - 1; i++) {
    const section = roadSection(way, i),
      r = side * (section.half + footWidth(way))
    const raised: P[] = []
    raisedFootway(way, i, side, section, undefined, (_, b, c) => raised.push(b, c))
    const near = (p: P, q?: P) => q && Math.hypot(p[0] - q[0], p[2] - q[2]) < 0.05
    const a = section.point(0, r, -0.037),
      b = section.point(1, r, -0.037)
    if (!near(a, raised[0])) push(a)
    raised.forEach(push)
    if (!near(b, raised.at(-1))) push(b)
  }
  const fine: P[] = []
  line.forEach((a, i) => {
    const b = line[i + 1]
    if (!b) return fine.push(a)
    const n = Math.ceil(Math.hypot(b[0] - a[0], b[2] - a[2]) / 1.4)
    for (let j = 0; j < n; j++) fine.push(a.map((v, m) => v + ((b[m] - v) * j) / n) as P)
  })
  return fine
}

// The mapped footway is 1.48 m wide. Real flags run back to the walls. Fall
// gently to the foot of each one, below the lanes that cross at the gates.
function pave(k: Kit, id: string, side: number, wall: Vec2[], reach = 6) {
  const front = backOfFlags(id, side)
  const strip = front.map(([x, y, z], i): [P, P] | undefined => {
    const a = front[Math.max(0, i - 1)],
      b = front[Math.min(front.length - 1, i + 1)]
    const l = Math.hypot(b[0] - a[0], b[2] - a[2])
    const nx = (-side * (b[2] - a[2])) / l,
      nz = (side * (b[0] - a[0])) / l
    let best = reach
    for (let j = 1; j < wall.length; j++) {
      const [u, v] = wall[j - 1],
        dx = wall[j][0] - u,
        dz = wall[j][1] - v
      const det = nx * dz - nz * dx
      if (Math.abs(det) < 1e-6) continue
      const t = ((u - x) * dz - (v - z) * dx) / det,
        s = ((u - x) * nz - (v - z) * nx) / det
      if (t > 0 && s >= -0.001 && s <= 1.001) best = Math.min(best, t)
    }
    if (best === reach) return
    const rise = Math.max(0, Math.min(1, (y + 0.037) / 0.103))
    return [
      [x - 0.03 * nx, y - 0.005, z - 0.03 * nz],
      [x + best * nx, -0.036 + 0.044 * rise, z + best * nz],
    ]
  })
  const up = (a: P, b: P, c: P) => {
    const n = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])
    if (Math.abs(n) > 1e-4) k.tri(a, n > 0 ? b : c, n > 0 ? c : b, flags)
  }
  for (let i = 1; i < strip.length; i++) {
    const p = strip[i - 1],
      q = strip[i]
    if (!p || !q) continue
    up(p[0], q[0], q[1])
    up(p[0], q[1], p[1])
  }
}

/** A light bicycle leaning on a wall. Its wheels run along local X, with the wall at −Z. */
function leaningBike(k: Kit, tint: string, basket: boolean) {
  const lean = 0.17
  const at = (x: number, y: number, z = 0): P => [
    x,
    y * Math.cos(lean) + z * Math.sin(lean),
    z - y * Math.sin(lean),
  ]
  const rod = (a: P, b: P, r: number, c: string) => k.rod(...a, ...b, r, c, 6)
  const tyre = '#2b2829',
    steel = '#9b9d96'
  for (const hub of [-0.53, 0.53]) {
    const rim = (i: number, r: number) =>
      at(hub + r * Math.cos((i * Math.PI) / 8), 0.35 + r * Math.sin((i * Math.PI) / 8))
    for (let i = 0; i < 16; i++) rod(rim(i, 0.33), rim(i + 1, 0.33), 0.021, tyre)
    for (let i = 0; i < 4; i++) rod(rim(i * 2, 0.32), rim(i * 2 + 8, 0.32), 0.0035, steel)
  }
  const rear = at(-0.53, 0.35),
    crank = at(-0.05, 0.31),
    seat = at(-0.2, 0.8),
    head = at(0.38, 0.8)
  for (const [a, b] of [
    [rear, crank],
    [rear, seat],
    [seat, crank],
    [crank, head],
    [seat, head],
    [at(0.53, 0.35), head],
  ])
    rod(a, b, 0.016, tint)
  rod(seat, at(-0.23, 0.93), 0.013, steel)
  k.ball(...at(-0.24, 0.95), 0.13, 0.04, 0.075, '#2b2523')
  rod(head, at(0.36, 1.02), 0.016, steel)
  rod(at(0.33, 1.04, -0.24), at(0.33, 1.04, 0.24), 0.014, steel)
  rod(at(-0.05, 0.25, 0.07), at(-0.05, 0.38, -0.07), 0.011, steel)
  if (basket) k.box(...at(0.58, 0.88), 0.3, 0.22, 0.34, '#6f5a3e', -lean)
}
function bike(k: Kit, p: Vec2, yaw: number, lift: number, i: number) {
  const tints = ['#2f4a5e', '#7c2f2a', '#2c2d2e', '#8b8f90', '#3d5a45', '#a3762e']
  rigid(k, k.ground(...p), () => k.at(p[0], lift, p[1], yaw, () => leaningBike(k, tints[i % 6], i % 4 === 1)))
}

/** Evergreens leaning over a wall top, or a bush at ground level. */
function greenery(k: Kit, [x, z]: Vec2, low: number, high: number, r: number, seed: number) {
  const random = rng(seed)
  rigid(k, k.ground(x, z), () => {
    const n = Math.round(9 + 16 * r * (high - low))
    for (let i = 0; i < n; i++) {
      const a = i * 2.39996,
        t = (i + 0.5) / n,
        y = low + t * (high - low)
      const q = r * Math.sqrt(Math.max(0.08, 1 - (1.75 * t - 0.7) ** 2)) * (0.55 + random(0.45))
      spray(k, random, [x + q * Math.cos(a), y, z + q * Math.sin(a)], 0.5, leaf, 3)
    }
  })
}

/** Everything on the college side: garden walls, both gates and the Chimney. */
export function collegeWalls(k: Kit) {
  if (k.scope === 'building') return
  terrain(k, () => {
    draw(k, 'college')
    pave(k, 'w3986774', -1, collegeLine)
    pave(k, 'w53142667', -1, collegeLine)
    const [x, z] = gateCentre
    rigid(k, k.ground(x, z), () => k.at(x, 0, z, yawOf(gateLine.at(0), gateLine.at(1)), () => gates(k)))
    // Gravel on either side of the mapped flags, up to the two walls.
    const path = axis(gateCentre, [404, -561])
    for (const s of both) {
      const wall = s < 0 ? passage.west : passage.east
      const n = 8
      for (let i = 0; i < n; i++) {
        const t = (57 * i) / n,
          u = (57 * (i + 1)) / n
        const ring: Vec2[] = [
          path.at(t, s * 0.79),
          path.at(u, s * 0.79),
          wall.at((wall.length * (i + 1)) / n),
          wall.at((wall.length * i) / n),
        ]
        patch(k, ring, -0.028, gravel)
      }
    }
    // Lamps on brackets, and evergreens over the copings.
    for (const s of both) {
      const wall = s < 0 ? passage.west : passage.east
      for (const t of [9, 23, 37, 50]) {
        const [u, v] = wall.at(t, -s * 0.3)
        rigid(k, k.ground(u, v), () => k.ball(u, 1.98, v, 0.11, 0.1, 0.11, '#1d1d1e'))
      }
      for (const [i, t] of (s < 0 ? [4.5, 12, 14.6, 27.5, 30, 43] : [6, 8.4, 19, 33.2, 35.6, 46]).entries())
        greenery(k, wall.at(t, s * 0.75), 1.5, 3.1 + 0.5 * (i % 3), 0.95, 7 * i + 40 * s + 60)
    }
    // Bicycles stand along both walls, thinning out by the lane.
    for (const [s, stations] of [
      [-1, [8.2, 9.9, 13.4, 24.6, 26.4, 41.5, 43.2]],
      [1, [5.4, 7.2, 9.1, 18.3, 20.2, 31, 45.8]],
    ] as const)
      for (const [i, t] of stations.entries()) {
        const wall = s < 0 ? passage.west : passage.east
        const p = wall.at(t, -s * 0.38)
        bike(
          k,
          p,
          yawOf(wall.at(0), wall.at(1)) + (s < 0 ? 0 : Math.PI) + 0.06 * Math.sin(t * 5),
          -0.02,
          i + (s > 0 ? 3 : 0)
        )
      }
    crossing(k)
  })
}

/** Garden wall between Jesus Lane and Malcolm Street. */
export function malcolmGarden(k: Kit) {
  if (k.scope !== 'building') terrain(k, () => draw(k, 'malcolm'))
}

/** Store, fence and raised strip in front of Westcott House, with the paving up to it. */
export function westcottGround(k: Kit) {
  if (k.scope === 'building') return
  const { at } = westcottLine
  terrain(k, () => {
    draw(k, 'westcott')
    pave(k, 'w3986774', 1, [
      ...churchCurve.map(churchPoint),
      ...churchLane.map(churchPoint),
      ...churchReturn.map(churchPoint),
      at(-store.width, store.front),
      at(0, store.front),
      at(0, 0),
      at(38.1, 0),
      at(39.35, -0.05),
      [332.42, -499.2],
      [331.6, -499.32],
    ])
    pave(k, 'w53245471', -1, churchCurve.map(churchPoint))
    // Between the two runs, on the corner itself.
    patch(
      k,
      [
        [421.5, -478.6],
        [427.4, -476.8],
        [428.6, -470.4],
        [424.4, -469.6],
      ],
      -0.039,
      flags
    )
    // The strip under the windows stands one stone above the pavement. It
    // stops at the two low walls beside the gate.
    const edge = 1.62,
      top = 0.075
    for (const [from, to] of [
      [0, 21.8],
      [25.64, 37.9],
    ]) {
      const n = Math.round((to - from) / 1.9)
      for (let i = 0; i < n; i++) {
        const t = from + ((to - from) * i) / n,
          u = from + ((to - from) * (i + 1)) / n
        patch(k, [at(t, -0.02), at(t, edge), at(u, edge), at(u, -0.02)], top, 'asphalt:#a9a59b')
        const [x, z] = at((t + u) / 2, edge)
        k.at(x, 0, z, yawOf(at(t), at(u)), () =>
          k.box(0, top - 0.08, 0, u - t - 0.012, 0.19, 0.16, 'stone:#a7a296')
        )
      }
    }
    k.at(...at3(at(37.9, edge / 2)), yawOf(at(37.9, 0), at(37.9, edge)), () =>
      k.box(0, top - 0.08, 0, edge, 0.19, 0.16, 'stone:#a7a296')
    )
    for (const [i, t] of [6.9, 18.6, 27.1, 28.4, 34.2].entries())
      bike(k, at(t, 0.42), yawOf(at(0), at(1)) + 0.05 * Math.sin(3 * i), top, i + 1)
    // Growth behind the low church wall, and a little on its corner.
    greenery(k, at(-4.9, -2.7), 0.1, 2.6, 0.95, 5)
    greenery(k, at(-4.2, -1.5), 0, 1.3, 0.7, 8)
  })
}
const at3 = ([x, z]: Vec2): P => [x, 0, z]

// The signal crossing between the church and the Chimney, shown on green to
// traffic as in the photographs. Positions are estimated from the gate piers.
// https://www.geograph.org.uk/photo/8222012 (26 December 2025)
const middle = 34.6
export const signals: [along: number, side: number, faces: number[]][] = [
  [32.5, -1, [-1, 1]],
  [36.7, -1, [-1, 1]],
  [31, 1, [-1]],
  [36.4, 1, [1]],
]
function crossing(k: Kit) {
  const way = region.roads.find((f) => f.id === 'w3986774')!
  const { stations } = profiles.get(way)!
  // Stations run on from the first bend, across the joint by the Chimney.
  const at = (s: number, r: number): Vec2 => {
    const t = s + stations[1]
    const i = t < 0 ? 0 : t < stations[1] ? 0 : t < stations[2] ? 1 : 2
    const section = roadSection(way, i)
    const [x, , z] = section.point((t - stations[i]) / section.d, r, 0)
    return [x, z]
  }
  const mark = (s: number, u: number, r: number, q: number, w: number, tint = 'marking:#d9d7c7') => {
    const [a, b] = [at(s, r), at(u, q)]
    const l = Math.hypot(b[0] - a[0], b[1] - a[1])
    const nx = (-(b[1] - a[1]) / l) * (w / 2),
      nz = ((b[0] - a[0]) / l) * (w / 2)
    patch(
      k,
      [
        [a[0] - nx, a[1] - nz],
        [a[0] + nx, a[1] + nz],
        [b[0] + nx, b[1] + nz],
        [b[0] - nx, b[1] - nz],
      ],
      -0.002,
      tint
    )
  }
  for (const s of both) {
    // Stop line across the approaching lane, then two rows of studs.
    mark(middle + s * 3.2, middle + s * 3.2, s < 0 ? -2.85 : 0.08, s < 0 ? -0.08 : 2.85, 0.28)
    for (let r = -2.75; r < 2.8; r += 0.55) mark(middle + s * 1.35 - 0.05, middle + s * 1.35 + 0.05, r, r, 0.1)
    for (const r of [-2.62, 0, 2.62])
      for (let i = 0; i < 5; i++) {
        const u = middle + s * (3.7 + 1.9 * i)
        mark(u, u + s * 1.9, r - (i % 2 ? -0.15 : 0.15), r + (i % 2 ? -0.15 : 0.15), 0.09)
      }
  }
  // Double yellow lines on the south side, up to the zigzags.
  for (const [a, b] of [
    [-40, 20.6],
    [44.5, 78],
  ])
    for (const r of [2.5, 2.635]) {
      const n = Math.ceil((b - a) / 3)
      for (let i = 0; i < n; i++)
        mark(a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n, r, r, 0.05, 'marking:#d7b653')
    }
  const east = yawOf(at(20, 0), at(30, 0)) + Math.PI / 2
  for (const [s, side, faces] of signals) {
    const [x, z] = at(s, side * 3.22)
    rigid(k, k.ground(x, z), () =>
      k.at(x, 0.05, z, east, () => {
        const steel = 'metal:#8d9290'
        k.cyl(0, 1.75, 0, 0.057, 0.057, 3.5, steel)
        k.cyl(0, 0.1, 0, 0.085, 0.085, 0.24, steel)
        for (const f of faces) k.at(0.27 * f * (faces.length - 1), 0, 0, f > 0 ? 0 : Math.PI, () => lights(k))
        // Push button on the side of the post towards the crossing.
        k.at(0, 0, 0, s < middle ? 0 : Math.PI, () => {
          k.box(0, 1.14, 0.1, 0.17, 0.35, 0.13, '#d8a333')
          k.box(0, 1.14, 0.168, 0.13, 0.31, 0.012, '#191d1d')
        })
      })
    )
  }
}
// A single static phase. The coloured inserts take daylight and shadow.
function lights(k: Kit) {
  const casing = '#191d1d'
  k.box(0, 2.85, 0.076, 0.44, 1.13, 0.05, casing)
  for (const x of both) k.box(x * 0.215, 2.85, 0.103, 0.022, 1.13, 0.008, '#d9d9d2')
  for (const y of both) k.box(0, 2.85 + y * 0.555, 0.103, 0.44, 0.022, 0.008, '#d9d9d2')
  k.box(0, 2.85, 0.147, 0.36, 1.06, 0.13, casing)
  for (const [i, tint] of ['#512c2b', '#54422a', '#65d5a3'].entries()) {
    const y = 3.185 - i * 0.335
    k.cyl(0, y, 0.222, 0.12, 0.12, 0.04, casing, 12, Math.PI / 2)
    k.cyl(0, y, 0.245, 0.1, 0.1, 0.012, tint, 12, Math.PI / 2)
    k.box(0, y + 0.12, 0.3, 0.26, 0.018, 0.19, casing, 0.12)
    for (const s of both) k.box(s * 0.124, y + 0.05, 0.295, 0.014, 0.135, 0.17, casing, 0.12)
  }
}
