import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { leafCard } from '../plants'
import { beam } from '../regional/conduitShell'
import {
  archBand,
  chimney,
  level,
  on,
  pane,
  pierced,
  sash,
  shelf,
  white,
  type Hole,
} from '../regional/groveParts'
import { sheet, type P3 } from '../regional/placeParts'
import type { BuildingDetail } from './types'

// The Grove, a villa of 1813 to 1814 in the grounds of Fitzwilliam College.
// All four sides follow photographs by Chris, 6 August 2023: entrance front
// 7565777, bow 7565767, garden front 7565757 and gable end 7565770 on
// geograph.org.uk. Eaves, ridges and stacks: Environment Agency 1 m lidar.
// Listed building 1331922 gives the dates.
// Estimated: sizes of openings read from the photographs, pots and roof hips
// behind the eaves.

const brick = 'paintedStock:#c9ba95',
  // Rubbed bricks of the arches, and the sheltered brick behind them.
  gauged = 'paintedStock:#d6c9a7',
  shaded = 'paintedStock:#bbab88',
  stone = 'stone:#f1ead9',
  stucco = 'plaster:#e8d3b4',
  slate = 'slate:#8b95a1',
  lead = 'metal:#8f979d',
  dark = 'metal:#33383b',
  glass = 'glass:#39444d'
const eaves = 7.73,
  foot = -0.5,
  band = 4.55
const upper = 5.1

/** Sash or French window in a cut opening. */
type Light = { x: number; y: number; w: number; h: number; cols?: number; rows?: number; rail?: boolean }
const high = (x: number, w = 1.15): Light => ({ x, y: upper, w, h: 1.9 })
const french = (x: number, w = 1.2, h = 2.9): Light => ({ x, y: 0.42, w, h, rows: 5, rail: false })
const hole = ({ x, y, w, h }: Light): Hole => ({ x, y, w, h, deep: 0.11, lining: stucco })

function light(k: Kit, l: Light, z = 0) {
  sash(k, l.x, l.y, l.w, l.h, z - 0.11, { ...l, fine: true, glass })
  k.box(l.x, l.y - 0.055, z + 0.02, l.w + 0.2, 0.11, 0.16, stone)
}
/** Bracketed eaves with the lead gutter along their edge. */
function cornice(k: Kit, w: number, l = 0, r = w, reach = 0.4) {
  k.box((l + r) / 2, eaves - 0.05, reach / 2 - 0.1, r - l + 0.02, 0.1, reach + 0.2, white)
  k.box((l + r) / 2, eaves + 0.07, reach, r - l + 0.12, 0.2, 0.14, lead)
  const n = Math.max(1, Math.round((r - l) / 0.5))
  for (let i = 0; i < n; i++)
    k.box(l + ((i + 0.5) * (r - l)) / n, eaves - 0.19, 0.12, 0.13, 0.18, 0.24, '#d9c69d')
}
/** Turns the soffit and gutter round an outer corner p between the walls a to p and p to b. */
function eavesCorner(k: Kit, a: Vec2, p: Vec2, b: Vec2) {
  const out = ([x, z]: Vec2, [u, v]: Vec2): Vec2 => {
    const d = Math.hypot(u - x, v - z)
    return [(z - v) / d, (u - x) / d]
  }
  const m = out(a, p),
    n = out(p, b),
    share = 1 + m[0] * n[0] + m[1] * n[1]
  for (const [reach, low, top, finish] of [
    [0.4, -0.1, 0, white],
    [0.47, -0.03, 0.17, lead],
  ] as const) {
    const at = (x: number, z: number, y: number): P3 => [p[0] + x * reach, eaves + y, p[1] + z * reach]
    const ring = (y: number) => [
      at(0, 0, y),
      at(m[0], m[1], y),
      at((m[0] + n[0]) / share, (m[1] + n[1]) / share, y),
      at(n[0], n[1], y),
    ]
    const [under, over] = [ring(low), ring(top)]
    sheet(k, [...under].reverse(), finish)
    sheet(k, over, finish)
    for (const i of [1, 2]) sheet(k, [under[i], under[i + 1], over[i + 1], over[i]], finish)
  }
}
const string = (k: Kit, w: number) => k.box(w / 2, band, 0, w, 0.13, 0.08, brick)

/** Arched recess with a stucco band over the window at its back. */
function recess(k: Kit, x: number, w: number, l: Light) {
  const top = 3.36
  pierced(k, [x - w / 2, x + w / 2], [foot, top + 0.9], shaded, [hole(l)], -0.16)
  archBand(k, arch(x, w), 0.24, gauged)
  k.box(x, top + 0.14, -0.15, w, 0.28, 0.05, stucco)
  light(k, l, -0.16)
}
const arch = (x: number, w: number): Hole => ({ x, w, y: foot, h: 3.36 - foot, rise: 0.85, deep: 0.16 })

function steps(k: Kit, x: number, w = 1.9) {
  for (let i = 0; i < 3; i++)
    k.box(x, 0.14 * i - 0.06, 0.45 - i * 0.15, w - i * 0.12, 0.28, 0.9 - i * 0.3, 'stone:#ddd6c6')
}
/** Cast iron urn with a trailing plant. */
function urn(k: Kit, x: number) {
  k.box(x, 0.3, 0.3, 0.34, 0.6, 0.34, dark)
  k.cyl(x, 0.68, 0.3, 0.1, 0.16, 0.16, dark, 8)
  k.cyl(x, 0.9, 0.3, 0.27, 0.1, 0.3, dark, 8)
}
function wall(
  k: Kit,
  a: Vec2,
  b: Vec2,
  lights: Light[],
  arches: [number, number, Light][] = [],
  more: Hole[] = []
) {
  on(k, a, b, (w) => {
    const holes = [...lights.map(hole), ...arches.map(([x, wide]) => arch(x, wide)), ...more]
    pierced(k, [0, w], [foot, eaves], brick, holes)
    for (const l of lights) light(k, l)
    for (const [x, wide, l] of arches) recess(k, x, wide, l)
    string(k, w)
    cornice(k, w)
  })
}

function porch(k: Kit, x: number) {
  const back = -1.3,
    [l, r] = [x - 1.55, x + 1.55]
  k.box(x, 0.02, -0.55, 3.1, 0.2, 1.5, 'stone:#e6dfcf')
  pane(k, l, r, 0.1, 3.4, back, 'plaster:#efe9dc')
  shelf(k, l, r, 3.36, back, -0.12, 'plaster:#efe9dc', -1)
  k.box(x, 3.5, -0.13, 3.1, 0.28, 0.24, stucco)
  pane(k, l, r, 3.62, 4.3, -0.14, shaded)
  archBand(k, arch(x, 3.1), 0.24, gauged)
  // Six-panelled blue door beside a narrow light.
  k.box(x + 0.15, 1.32, back + 0.03, 1.5, 2.46, 0.06, white)
  k.box(x + 0.3, 1.24, back + 0.07, 1, 2.26, 0.05, '#1d3f86')
  for (const s of [-1, 1])
    for (const [y, h] of [
      [0.5, 0.6],
      [1.3, 0.75],
      [2.05, 0.4],
    ])
      k.box(x + 0.3 + s * 0.23, y, back + 0.098, 0.34, h, 0.014, '#244a96')
  k.box(x + 0.68, 1.18, back + 0.11, 0.05, 0.1, 0.05, 'metal:#c9b06a')
  k.box(x - 0.42, 1.3, back + 0.065, 0.24, 2.2, 0.02, glass)
  k.box(x + 1.05, 2.75, back + 0.12, 0.18, 0.3, 0.18, dark)
  for (const s of [-1, 1]) {
    const u = x + s * 1.24
    k.box(u, 0.2, -0.12, 0.5, 0.18, 0.5, stone)
    k.cyl(u, 0.35, -0.12, 0.22, 0.24, 0.12, stone, 12)
    k.cyl(u, 1.77, -0.12, 0.165, 0.2, 2.72, stone, 14)
    k.cyl(u, 3.19, -0.12, 0.24, 0.17, 0.12, stone, 12)
    k.box(u, 3.3, -0.12, 0.5, 0.11, 0.5, stone)
  }
}

// Plan, in metres from the east corner along the entrance front (u, towards the
// bow) and out from it (v). The body lies at negative v.
const bow = { u: 17.95, v: -8.35, r: 2.98 }
/** Point on the bow by its angle from the axis, positive towards the garden. */
const round = (turn: number, r = bow.r): Vec2 => [
  bow.u + r * Math.cos((turn * Math.PI) / 180),
  bow.v - r * Math.sin((turn * Math.PI) / 180),
]
const half = (Math.asin(0.7 / bow.r) * 180) / Math.PI

function drawBow(k: Kit) {
  // Three flats carry the windows. The wall between them turns in short facets.
  const turns: [number, number, boolean][] = []
  let from = -90
  for (const mid of [-57, 0, 57]) {
    const n = mid < -50 ? 2 : 3,
      to = mid - half
    for (let i = 0; i < n; i++)
      turns.push([from + ((to - from) * i) / n, from + ((to - from) * (i + 1)) / n, false])
    turns.push([mid - half, mid + half, true])
    from = mid + half
  }
  for (let i = 0; i < 2; i++)
    turns.push([from + ((90 - from) * i) / 2, from + ((90 - from) * (i + 1)) / 2, false])
  for (const [a, b, open] of turns)
    on(k, round(a), round(b), (w) => {
      const lights = open ? [high(w / 2, 1.05), french(w / 2, 1.16, 3)] : []
      pierced(k, [0, w], [foot, eaves], brick, lights.map(hole))
      for (const l of lights) light(k, l)
      if (open) steps(k, w / 2, 1.8)
      string(k, w)
      cornice(k, w, -0.03, w + 0.03)
    })
  // The bow stands slightly in front of the walls beside it.
  for (const [a, b] of [
    [[17.7, bow.v + bow.r], round(-90)],
    [round(90), [17.7, bow.v - bow.r]],
  ] as [Vec2, Vec2][])
    on(k, a, b, (w) => pierced(k, [0, w], [foot, eaves], brick, []))
  const rim = [-90, -60, -30, 0, 30, 60, 90].map((t): P3 => {
    const [u, v] = round(t, bow.r + 0.4)
    return [u, eaves + 0.14, v]
  })
  rim.slice(1).forEach((b, i) => sheet(k, [rim[i], b, [15, 8.75, bow.v]], slate))
}

/** Canted bay on the garden front and the two walls beside it. */
function garden(k: Kit) {
  wall(k, [17.94, -16.62], [9.5, -16.72], [high(3.3), high(6.6), french(3.3, 1.3), french(6.6, 1.3)])
  const bay: Vec2[] = [
    [9.5, -16.72],
    [7.76, -18.6],
    [5.61, -18.61],
    [3.87, -16.81],
  ]
  bay.slice(1).forEach((b, i) => {
    const a = bay[i],
      m = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2
    wall(k, a, b, [high(m), french(m, 1.2, 2.75)])
  })
  wall(k, [3.87, -16.81], [-0.38, -16.77], [high(2), french(2, 1.3)])
  const edge: P3[] = [
    [10, 8, -17.05],
    [7.93, eaves + 0.14, -19.02],
    [5.44, eaves + 0.14, -19.02],
    [3.4, 8, -17.1],
  ]
  const back: P3 = [6.7, 8.75, -13]
  edge.slice(1).forEach((b, i) => sheet(k, [edge[i], b, back], slate))
  for (const [u, v] of [
    [9.62, -16.86],
    [3.75, -16.95],
  ])
    k.rod(u, 0, v, u, 7.5, v, 0.05, white, 6)
}

/** White trellis verandah with a tented roof between the bow end and the bay. */
function verandah(k: Kit) {
  const [l, r, front, wallLine] = [7.9, 15.6, -18.75, -16.75]
  const iron = '#f3f2ec'
  // The roof sags between the wall and the eaves. Both sides show.
  const fall: Vec2[] = [
    [wallLine, 3.95],
    [-17.45, 3.6],
    [-18.15, 3.38],
    [front - 0.25, 3.24],
  ]
  fall.slice(1).forEach(([v, y], i) => {
    const [V, Y] = fall[i]
    const top: P3[] = [
      [r + 0.2, y, v],
      [l - 0.2, y, v],
      [l - 0.2, Y, V],
      [r + 0.2, Y, V],
    ]
    sheet(k, top, 'metal:#767d82')
    sheet(k, top.map(([u, h, w]): P3 => [u, h - 0.04, w]).reverse(), '#d9d6cc')
  })
  for (let u = l; u <= r + 0.01; u += (r - l) / 10)
    fall
      .slice(1)
      .forEach(([v, y], i) =>
        beam(k, [u, fall[i][1] + 0.02, fall[i][0]], [u, y + 0.02, v], 0.05, 0.04, 'metal:#6b7277')
      )
  k.box((l + r) / 2, 3.2, front - 0.25, r - l + 0.44, 0.1, 0.08, iron)

  const trellis = (a: Vec2, b: Vec2, bays: number) =>
    on(k, a, b, (w) => {
      const bay = w / bays,
        post = 0.3
      for (const y of [3.12, 2.84]) k.box(w / 2, y, 0, w, 0.045, 0.045, iron)
      for (let i = 0; i <= bays; i++) {
        const x = Math.min(Math.max(i * bay, post / 2), w - post / 2)
        for (const s of [-1, 1]) k.box(x + (s * post) / 2, 1.45, 0, 0.045, 2.9, 0.045, iron)
        for (let j = 0; j < 7; j++) {
          const y = 0.35 + j * 0.38
          k.box(x, y, 0, 0.42, 0.022, 0.02, iron, 0, 0, j % 2 ? 0.86 : -0.86)
        }
        if (i === bays) break
        // Scalloped arch under the frieze.
        const from = i * bay + post / 2 + (i ? 0 : post / 2),
          to = (i + 1) * bay - post / 2 - (i === bays - 1 ? post / 2 : 0),
          mid = (from + to) / 2,
          rx = (to - from) / 2
        const at = (j: number): P3 => [
          mid - rx * Math.cos((Math.PI * j) / 8),
          2.05 + 0.75 * Math.sin((Math.PI * j) / 8),
          0,
        ]
        for (let j = 0; j < 8; j++) beam(k, at(j), at(j + 1), 0.05, 0.035, iron)
        for (const s of [-1, 1])
          beam(k, [mid + s * rx, 2.5, 0], [mid + s * rx * 0.55, 2.84, 0], 0.03, 0.02, iron)
        for (let j = 0; j < 5; j++) {
          const x = from + ((j + 0.5) * (to - from)) / 5
          k.box(x, 2.98, 0, 0.34, 0.02, 0.02, iron, 0, 0, j % 2 ? 0.8 : -0.8)
        }
      }
    })
  trellis([r, front], [l, front], 4)
  trellis([r, wallLine], [r, front], 1)
  k.box((l + r) / 2, -0.12, (front + wallLine) / 2, r - l, 0.3, 2.1, 'stone:#e6dfce')
}

/** Canted oriel of cream stucco over the open porch at the south corner. */
function oriel(k: Kit) {
  const cream = 'plaster:#e3d2b0',
    low = 3.75
  const ring: Vec2[] = [
    [-0.38, -16.77],
    [-1.3, -16.58],
    [-2.03, -15.89],
    [-2, -14.12],
    [-0.96, -13.04],
    [-0.11, -13.02],
  ]
  ring.slice(1).forEach((b, i) =>
    on(k, ring[i], b, (w) => {
      const l: Light = {
        x: w / 2,
        y: 4.85,
        w: i === 2 ? 1.45 : Math.min(0.78, w - 0.2),
        h: 2.1,
        cols: i === 2 ? 4 : 2,
      }
      const lights = i ? (i < 4 ? [l] : []) : []
      pierced(k, [0, w], [low, eaves], cream, lights.map(hole))
      for (const each of lights) light(k, each)
      k.box(w / 2, low + 0.12, 0.03, w + 0.06, 0.26, 0.12, cream)
      cornice(k, w)
    })
  )
  level(k, [...ring].reverse(), low, cream)
  const top = ring.map(([u, v]): P3 => [u - 0.35 * Math.min(1, -u), eaves + 0.14, v + (v < -15 ? -0.3 : 0.3)])
  top.slice(1).forEach((b, i) => sheet(k, [top[i], b, [1.4, 8.3, -14.9]], slate))
  // Back wall of the porch with its door and small window.
  on(k, [-0.11, -16.75], [-0.11, -13.02], (w) => {
    const window: Light = { x: 1, y: 1.3, w: 0.8, h: 1.1, cols: 2 },
      door: Light = { x: 2.55, y: 0.1, w: 0.95, h: 2.4, cols: 2, rows: 4, rail: false }
    pierced(k, [0, w], [foot, low], brick, [hole(window), hole(door)])
    light(k, window)
    sash(k, door.x, door.y, door.w, door.h, -0.11, { ...door, glass })
  })
  for (const [u, v] of [
    [-0.62, -16.45],
    [-0.45, -13.22],
  ])
    k.box(u, (low + foot) / 2, v, 0.62, low - foot, 0.42, brick)
  // A slim column wound with the stem of a climber, whose leaves cross the oriel.
  k.box(-1.72, 0.02, -15, 0.42, 0.24, 0.42, stone)
  k.cyl(-1.72, 1.9, -15, 0.13, 0.15, 3.6, stone, 8)
  const coil = (i: number): P3 => [
    -1.72 + 0.18 * Math.cos(i * 1.05),
    0.1 + i * 0.24,
    -15 + 0.18 * Math.sin(i * 1.05),
  ]
  for (let i = 0; i < 15; i++) k.rod(...coil(i), ...coil(i + 1), 0.035, '#8b7a63', 5)
  for (let i = 0; i < 46; i++) {
    const v = -16.6 + ((i * 0.618) % 1) * 3.6,
      y = 3.3 + ((i * 0.37) % 1) * (v < -15.4 ? 2.6 : 1.3),
      u = -2.12 + 0.9 * Math.max(0, Math.abs(v + 15) - 0.95)
    const lean = ((i * 0.29) % 1) - 0.5
    leafCard(
      k,
      (across, up) => [u - 0.2 * up, y + 0.5 * up * (1 - Math.abs(lean)), v + 0.13 * across + 0.5 * lean * up],
      i % 3 ? '#8fb06c' : '#a9bd72',
      [0.6, 1]
    )
  }
}

/** Gable end with its pediment, and the plain wall behind the modern wing. */
function gable(k: Kit) {
  on(k, [-0.11, -13.02], [0, 0], (w) => {
    const middle = 4.7,
      apex = 10.55,
      end = 9.4
    const small: Light = { x: 0.62, y: 5.5, w: 0.8, h: 1.1, cols: 2 }
    const upstairs = [high(2.95), high(6.45), small, { ...small, x: 10.7, w: 0.95 }]
    const door: Light = { x: 2.6, y: 0.12, w: 1, h: 2.3, cols: 3, rows: 5, rail: false },
      low: Light = { x: 6.4, y: 1.1, w: 1.15, h: 1.9 }
    pierced(k, [0, w], [foot, eaves], brick, [...upstairs, door, low].map(hole))
    for (const l of [...upstairs, low]) light(k, l)
    sash(k, door.x, door.y, door.w, door.h, -0.11, { ...door, fine: true, glass })
    k.box(door.x, 0.02, 0.2, 1.3, 0.2, 0.6, stone)
    string(k, w)
    cornice(k, w, end, w)
    k.box(end / 2, eaves - 0.12, 0.03, end, 0.16, 0.14, brick)
    k.box(end / 2, eaves - 0.42, 0.02, end, 0.08, 0.08, brick)

    // Two lunettes light the attic. The bell hangs under the apex.
    const slope = (apex - eaves) / middle
    k.tri([0, eaves, 0], [end, eaves, 0], [middle, apex, 0], brick)
    for (const x of [2.95, 6.45]) {
      const fan = (r: number, z: number, finish: string, y = eaves) => {
        const at = (i: number): P3 => [
          x - r * Math.cos((i * Math.PI) / 8),
          y + r * 0.62 * Math.sin((i * Math.PI) / 8),
          z,
        ]
        for (let i = 1; i < 7; i++) k.tri(at(0), at(i + 1), at(i), finish)
        k.tri(at(0), at(8), at(7), finish)
      }
      fan(1.05, 0.012, 'paintedStock:#c6b68f')
      fan(0.62, 0.024, white, eaves + 0.08)
      fan(0.52, 0.036, glass, eaves + 0.12)
      for (const s of [-0.17, 0.17]) k.box(x + s, eaves + 0.26, 0.045, 0.03, 0.27, 0.02, white)
      k.box(x, eaves + 0.05, 0.05, 1.4, 0.07, 0.12, stone)
    }
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      k.box(middle + 0.3 * Math.cos(a), 9 + 0.3 * Math.sin(a), 0.02, 0.09, 0.09, 0.05, '#cbb588')
    }
    k.box(middle, 9.62, 0.16, 0.05, 0.05, 0.34, dark)
    k.cyl(middle, 9.36, 0.28, 0.06, 0.17, 0.3, dark, 10)
    for (const s of [-1, 1]) {
      const x = middle + s * (middle + 0.35),
        y = eaves - slope * 0.35
      beam(k, [x, y + 0.12, 0.2], [middle, apex + 0.12, 0.2], 0.2, 0.5, white)
      beam(k, [x, y + 0.26, 0.24], [middle, apex + 0.26, 0.24], 0.1, 0.56, lead)
      for (let i = 1; i < 10; i++) {
        const t = i / 10
        k.box(x + (middle - x) * t, y + (apex - y) * t - 0.07, 0.13, 0.13, 0.17, 0.26, '#d9c69d')
      }
    }
  })
}

/** Dark-framed dining room of glass with a flat roof and louvres over its eaves. */
function glassWing(k: Kit) {
  const [l, r, front, back] = [-7.7, -0.12, -7.95, -3.1],
    top = 3.42
  const side = (a: Vec2, b: Vec2, bays: number, solid = 0) =>
    on(k, a, b, (w) => {
      pane(k, solid, w, 0.1, top, 0, 'glass:#46535a')
      if (solid) pane(k, 0, solid, foot, top, 0, dark)
      k.box(w / 2, -0.2, 0, w, 0.7, 0.14, dark)
      for (let i = 0; i <= bays; i++)
        k.box(solid + ((w - solid) * i) / bays, top / 2, 0.02, 0.11, top, 0.13, dark)
      k.box(w / 2, top - 0.1, 0.03, w, 0.3, 0.16, dark)
    })
  side([r, front], [l, front], 4, 1.1)
  side([l, front], [l, back], 2)
  side([l, back], [r, back], 4)
  // Tables stand behind the glass at the corner that a walker passes.
  level(
    k,
    [
      [l - 0.15, front - 0.2],
      [l - 0.15, back + 0.2],
      [r, back + 0.2],
      [r, front - 0.2],
    ],
    3.73,
    'matte:#75787a'
  )
  on(k, [r, front], [l, front], (w) => {
    k.box(w / 2, 3.58, 0.08, w + 0.3, 0.3, 0.3, dark)
    for (let i = 0; i < 6; i++)
      k.box(w / 2 + 0.1, 3.55 - i * 0.012, 0.32 + i * 0.16, w + 0.5, 0.035, 0.12, 'metal:#66768a', 0.35)
    for (let i = 0; i < 5; i++) k.box(0.3 + (i * w) / 4.3, 3.47, 0.68, 0.06, 0.06, 1.05, dark)
  })
  for (const u of [-6.2, -4, -1.8]) k.box(u, 3.95, -5.2, 1.3, 0.42, 1.3, 'metal:#aeb3b5')
}

function roofs(k: Kit) {
  const o = 0.4,
    y = eaves + 0.14,
    top = 8.85,
    run = 4.2
  const [l, r, f, b] = [-o, 17.85 + o, o, -16.75 - o]
  const outer: P3[] = [
      [l, y, f],
      [r, y, f],
      [r, y, b],
      [l, y, b],
    ],
    inner: P3[] = [
      [l + run, top, f - run],
      [r - run, top, f - run],
      [r - run, top, b + run],
      [l + run, top, b + run],
    ]
  outer.forEach((p, i) => {
    const j = (i + 1) % 4
    sheet(k, [p, outer[j], inner[j], inner[i]], slate)
  })
  sheet(k, inner, 'metal:#7d8489')
  // Main ridge behind the pediment, with a hip at its inner end.
  const ridge = 10.62,
    [v, V] = [-13.4, -3.25],
    mid = (v + V) / 2,
    low = eaves - 0.1
  const near: P3 = [-0.45, ridge + 0.1, mid],
    far: P3 = [6.2, ridge + 0.1, mid]
  sheet(k, [[-0.45, low, V], [10.4, low, V], far, near], slate)
  sheet(k, [[10.4, low, v], [-0.45, low, v], near, far], slate)
  sheet(k, [[10.4, low, V], [10.4, low, v], far], slate)
  k.rod(...near, ...far, 0.09, slate, 6)

  const grey = 'stock:#b9b097'
  chimney(k, 4.6, -11.4, [8, 11.95], [0.95, 0.75], grey, 3)
  chimney(k, 8.4, -11.6, [8, 10.6], [1.5, 0.7], grey, 5)
  chimney(k, 7.3, -3.6, [8, 10.4], [0.9, 0.7], 'stock:#8d877c', 2)
  chimney(k, 12.4, -4.6, [8, 10], [1.1, 0.7], grey, 3)
  chimney(k, 14.2, -11.8, [8, 10.1], [1.5, 0.7], grey, 4)
}

const model: BuildingDetail = {
  id: 'w37915855',
  name: 'The Grove, Fitzwilliam College',
  view: [-796, -1183, -782.1, -1202, 4],
  wall: brick,
  roof: slate,
  eaves,
  mass(k, site) {
    if (site.points.length !== 26) return false
    k.at(-761.6, 0, -1207.7, 2.38, () => {
      const door = 10.75
      on(k, [0, 0], [17.82, 0], (w) => {
        const slim = [4.62, 8.5].map((x): Light => ({ x, y: 1.6, w: 0.44, h: 1.35, cols: 1, rows: 2 })),
          tiny: Light = { x: 1.8, y: 6.45, w: 0.95, h: 0.55, cols: 2, rows: 1, rail: false },
          lights = [high(6.6), high(door), high(14.95), ...slim, tiny]
        const bays: [number, number, Light][] = [
          [6.6, 2.45, { x: 6.6, y: 0.95, w: 1.15, h: 2.35 }],
          [14.95, 2.7, { x: 14.95, y: 0.95, w: 1.2, h: 2.35 }],
        ]
        pierced(k, [0, w], [foot, eaves], brick, [
          ...lights.map(hole),
          ...bays.map(([x, wide]) => arch(x, wide)),
          { ...arch(door, 3.1), deep: 1.3, lining: 'plaster:#efe9dc' },
          { x: 1.8, y: 4.75, w: 1.05, h: 1.35, deep: 0.07, back: brick },
        ])
        for (const l of lights) light(k, l)
        for (const [x, wide, l] of bays) recess(k, x, wide, l)
        porch(k, door)
        // Low kitchen window beside the entrance path.
        sash(k, 1.9, 1.25, 1.9, 1.3, 0.02, { cols: 3, rows: 1, rail: false, fine: true, glass })
        k.box(w / 2 + 2, band, 0, w - 4, 0.13, 0.08, brick)
        cornice(k, w)
        k.rod(4, 0, 0.12, 4, 7.5, 0.12, 0.05, white, 6)
      })
      for (const [a, b] of [
        [
          [17.82, 0],
          [17.81, -5.38],
        ],
        [
          [17.81, -11.32],
          [17.94, -16.62],
        ],
      ] as [Vec2, Vec2][]) {
        const m = -(b[1] - a[1]) / 2
        wall(k, a, b, [high(m)], [[m, 2.4, { ...french(m), h: 2.88 }]])
        on(k, a, b, () => {
          steps(k, m)
          for (const s of [-1, 1]) urn(k, m + s * 1.3)
        })
      }
      drawBow(k)
      garden(k)
      verandah(k)
      oriel(k)
      gable(k)
      glassWing(k)
      roofs(k)
      const corners: Vec2[] = [
        [-0.11, -13.02],
        [0, 0],
        [17.82, 0],
        [17.81, -5.38],
        [17.81, -11.32],
        [17.94, -16.62],
        [9.5, -16.72],
        [7.76, -18.6],
        [5.61, -18.61],
        [3.87, -16.81],
        [-0.38, -16.77],
        [-1.3, -16.58],
        [-2.03, -15.89],
        [-2, -14.12],
        [-0.96, -13.04],
      ]
      for (const i of [1, 2, 5, 7, 8, 10, 11, 12, 13])
        eavesCorner(k, corners[i - 1], corners[i], corners[i + 1])
      for (const v of [-5.5, -11.2]) k.rod(18, 0, v, 18, 7.5, v, 0.05, white, 6)
    })
    return true
  },
}
export default model
