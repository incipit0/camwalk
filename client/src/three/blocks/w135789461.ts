import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { sheet, type P3 } from '../regional/placeParts'
import { deck, lining, onEdge, pane, pierced, railings, type Hole } from '../regional/regentRoad'
import type { BuildingDetail } from './types'

// Entopia Building, the telephone exchange of 1939 by George Ford, home of the
// Cambridge Institute for Sustainability Leadership since its refit of 2022.
// Bays, reveals, frames, canopy and roofs: geograph.org.uk/photo/7135391 (April
// 2022) and 5708977 (2017, before the new windows). Window heights are scaled
// from the first of these. Roof levels: 1 m survey of the Environment Agency,
// which also shows the wall 2 m behind the mapped line of the railings. The north
// and rear sides, the forecourt and the place of the solar canopy are estimates.
// https://www.architype.co.uk/projects/the-entopia-building
const brick = 'stock:#fff8ea',
  groove = 'matte:#5f523b',
  stone = 'portland:#f0eadc',
  white = 'matte:#f3f4f2',
  glass = 'glass:#2f3a40',
  tile = 'slate:#c2a383',
  lead = 'metal:#8d9aa2',
  redBrick = 'brick:#9c7a66',
  iron = 'enamel:#1d1f21',
  tube = 'metal:#a7adae'
const foot = -0.7,
  eaves = 11.5,
  crown = 16
const rows: Vec2[] = [
  [0.95, 1.95],
  [4.4, 2.4],
  [8.35, 1.85],
]

/** A window without bars in a broad white reveal. */
function light(k: Kit, x: number, row: number, frame: 'none' | 'plain' | 'eared') {
  const [y, h] = rows[row],
    w = row === 1 ? 1.35 : 1.25
  const hole = { x: x - w / 2, y, w, h }
  lining(k, hole, 0.3, white, [0.05, 0.05])
  pane(k, { ...hole, x: hole.x + 0.05, w: w - 0.1 }, 0.3, white, glass, 0.07)
  if (frame === 'none') {
    k.box(x, y - 0.07, 0.05, w + 0.2, 0.13, 0.16, stone)
    return
  }
  const tall = frame === 'eared'
  for (const s of [-1, 1]) k.box(x + s * (w / 2 + 0.1), y + h / 2, 0.03, 0.2, h + 0.3, 0.1, stone)
  k.box(x, y + h + 0.11, 0.035, w + (tall ? 0.62 : 0.4), 0.22, 0.12, stone)
  k.box(x, y - 0.12, 0.06, w + 0.5, 0.18, 0.18, stone)
  if (!tall) return
  k.box(x, y + h + 0.36, 0.03, w + 0.44, 0.28, 0.09, stone)
  k.box(x, y + h + 0.58, 0.13, w + 0.8, 0.16, 0.34, stone)
  for (const s of [-1, 1]) k.box(x + s * (w / 2 + 0.16), y + h + 0.36, 0.1, 0.16, 0.3, 0.2, stone)
}

type Style = { bays: number[]; eared?: number[]; door?: number; plain?: boolean; high?: number; extra?: Hole[] }
/** Three storeys of one side, with banded brick below the stone course. */
function front(k: Kit, w: number, { bays, eared = [], door = -1, plain, high = eaves, extra = [] }: Style) {
  const holes = bays.flatMap((x, i) =>
    rows.map(([y, h], row): Hole => {
      const wide = row === 1 ? 1.35 : 1.25
      return !row && i === door ? { x: x - 0.75, y: 0.15, w: 1.5, h: 2.75 } : { x: x - wide / 2, y, w: wide, h }
    })
  )
  const low = [...holes.filter(({ y }) => y < 3), ...extra]
  pierced(k, [0, w], [foot, high], [...holes, ...extra], brick)
  for (let y = 0.35; y < 3.2; y += 0.45) {
    let from = 0
    const stops = low.filter((o) => y > o.y - 0.16 && y < o.y + o.h).sort((a, b) => a.x - b.x)
    for (const { x, w: size } of [...stops, { x: w, w: 0 }]) {
      if (x - from > 0.05) k.at(0, 0, 0.012, 0, () => pierced(k, [from, x], [y, y + 0.05], [], groove))
      from = x + size
    }
  }
  k.box(w / 2, 3.48, 0.03, w + 0.12, 0.45, 0.12, stone)
  k.box(w / 2, 3.73, 0.06, w + 0.18, 0.08, 0.2, stone)
  bays.forEach((x, i) =>
    rows.forEach((_, row) => {
      if (!row && i === door) return
      light(k, x, row, row !== 1 || plain ? 'none' : eared.includes(i) ? 'eared' : 'plain')
    })
  )
}
/** Stone cornice and lead gutter along the top of a wall. */
function cornice(k: Kit, w: number, y: number) {
  k.box(w / 2, y - 0.42, 0.06, w + 0.2, 0.22, 0.22, stone)
  k.box(w / 2, y - 0.24, 0.14, w + 0.36, 0.16, 0.38, stone)
  k.box(w / 2, y - 0.02, 0.17, w + 0.44, 0.28, 0.42, lead)
}
const evenly = (n: number, from: number, pitch: number) => Array.from({ length: n }, (_, i) => from + i * pitch)

/** Door in its stone case, with a small carved panel in the course above. */
function doorway(k: Kit, x: number) {
  const hole = { x: x - 0.75, y: 0.15, w: 1.5, h: 2.75 }
  lining(k, hole, 0.35, stone)
  k.box(x, 1.45, -0.32, 1.5, 2.6, 0.06, 'matte:#2c2a28')
  k.box(x, 2.6, -0.28, 1.36, 0.42, 0.03, glass)
  for (const s of [-1, 1]) {
    k.box(x + s * 0.36, 1.25, -0.28, 0.6, 1.9, 0.03, 'matte:#3a3633')
    k.box(x + s * 0.93, 1.55, 0.06, 0.34, 3.1, 0.18, stone)
    k.box(x + s * 0.93, 3.12, 0.14, 0.24, 0.3, 0.26, stone)
  }
  k.box(x, 3.02, 0.06, 1.6, 0.26, 0.16, stone)
  k.box(x, 3.32, 0.2, 2.4, 0.14, 0.46, stone)
  k.box(x, 3.72, 0.1, 1.1, 0.7, 0.16, stone)
  k.box(x, 3.72, 0.19, 0.8, 0.44, 0.04, 'portland:#d8cfbb')
}

/**
 * A roof slope from its eaves up to its top edge. Each lift is shorter than one
 * scan of the tiles, because `sheet` can lose a top corner when it cuts the slope.
 */
function tiles(k: Kit, a: P3, b: P3, c: P3, d: P3) {
  const n = Math.ceil(Math.hypot(b[1] - c[1], b[0] - c[0], b[2] - c[2]) / 2.7)
  const at = (p: P3, q: P3, i: number): P3 => [
    p[0] + ((q[0] - p[0]) * i) / n,
    p[1] + ((q[1] - p[1]) * i) / n,
    p[2] + ((q[2] - p[2]) * i) / n,
  ]
  for (let i = 0; i < n; i++) sheet(k, [at(a, d, i), at(b, c, i), at(b, c, i + 1), at(a, d, i + 1)], tile)
}

function dormer(k: Kit) {
  k.box(0, 0.55, -0.7, 1.05, 1.1, 1.4, white)
  k.cyl(0, 1.1, -0.7, 0.525, 0.525, 1.4, white, 16, Math.PI / 2)
  k.cyl(0, 1.12, -0.72, 0.57, 0.57, 1.3, lead, 16, Math.PI / 2)
  k.box(0, 0.62, 0.006, 0.66, 0.9, 0.02, glass)
  k.cyl(0, 1.07, 0.004, 0.33, 0.33, 0.02, glass, 16, Math.PI / 2)
  k.box(0, 0.62, 0.02, 0.05, 1.2, 0.02, white)
  k.box(0, 0.02, 0.03, 1.15, 0.1, 0.14, white)
}

const model: BuildingDetail = {
  id: 'w135789461',
  name: 'Entopia Building',
  aliases: ['Cambridge Institute for Sustainability Leadership', 'CISL'],
  view: [487, 192, 495.5, 181, 6],
  wall: brick,
  roof: tile,
  eaves,
  roofRise: 4.5,
  mass(k, site) {
    const ring = site.points
    if (ring.length !== 8) return false
    // The street stands about 20 cm above the median of the corners.
    k.at(0, 0.2, 0, 0, () => {
      onEdge(k, ring[7], ring[0], (w) => street(k, w))
      wing(k, ring)
    })
    return true
  },
}

/** The main block. X runs south along the railings and Z towards the street. */
function street(k: Kit, w: number) {
  const face = -1.95,
    rear = -14.42
  const bays = evenly(9, w / 2 - 12.4, 3.1)
  k.at(0, 0, face, 0, () => {
    front(k, w, { bays, eared: [0, 4, 8], door: 4 })
    cornice(k, w, eaves)
    doorway(k, bays[4])
    for (const x of [bays[0] + 1.55, bays[7] + 1.55]) {
      k.rod(x, -0.3, 0.12, x, 10.3, 0.12, 0.055, iron, 8)
      k.box(x, 10.4, 0.14, 0.26, 0.34, 0.22, iron)
      for (const y of [1.6, 4.9, 8]) k.box(x, y, 0.1, 0.18, 0.05, 0.14, iron)
    }
  })
  // Park Terrace side, then the north and the rear
  k.at(w, 0, face, Math.PI / 2, () => {
    const side = 13.3
    front(k, side, { bays: [3.7, 6.65, 9.6], eared: [1] })
    cornice(k, side, eaves)
    k.sign(1.15, 2.6, 0.02, 1.35, 0.2, 'PARK TERRACE', '#efece2', '#1f2021', 0, {
      font: 'Arial,sans-serif',
      weight: 600,
      height: 0.62,
    })
  })
  k.at(0.05, 0, rear, -Math.PI / 2, () => {
    front(k, face - rear, { bays: [2.4, 6.2, 10], plain: true })
    cornice(k, face - rear, eaves)
  })
  k.at(10.3, 0, rear, Math.PI, () => {
    front(k, 10.25, { bays: [1.9, 5.1, 8.3], plain: true })
    cornice(k, 10.25, eaves)
  })
  k.at(w + 0.1, 0, -15.25, Math.PI, () => {
    pierced(k, [0, 3.8], [foot, eaves], [], brick)
    cornice(k, 3.8, eaves)
  })
  k.at(w, 0, -15.25, Math.PI / 2, () => pierced(k, [-0.1, 0.02], [foot, eaves], [], brick))

  // Hipped tiles up to a flat crown. The brick roof block rises from the rear slope.
  const [l, r, n, s] = [-0.3, w + 0.35, -15.3, face + 0.35]
  const inset = 4.35
  const low: P3[] = [
    [l, eaves + 0.08, s],
    [r, eaves + 0.08, s],
    [r, eaves + 0.08, n],
    [l, eaves + 0.08, n],
  ]
  const high: P3[] = [
    [l + inset, crown, s - inset],
    [r - inset, crown, s - inset],
    [r - inset, crown, n + inset],
    [l + inset, crown, n + inset],
  ]
  low.forEach((p, i) => {
    const j = (i + 1) % 4
    tiles(k, p, low[j], high[j], high[i])
    const [a, b] = [p, high[i]]
    k.rod(a[0], a[1], a[2], b[0], b[1], b[2], 0.09, tile, 6)
    k.rod(b[0], b[1], b[2], high[j][0], high[j][1], high[j][2], 0.09, tile, 6)
  })
  sheet(k, high, 'matte:#77756f')
  k.box(13.5, 15.25, -11.6, 13, 6.5, 5.6, redBrick)
  k.box(13.5, 18.53, -11.6, 13.1, 0.1, 5.7, 'matte:#8a8379')
  for (const y of [18.95, 19.4]) {
    for (const z of [-8.95, -14.25]) k.box(13.5, y, z, 12.7, 0.045, 0.045, tube)
    for (const x of [7.15, 19.85]) k.box(x, y, -11.6, 0.045, 0.045, 5.3, tube)
  }
  for (let i = 0; i <= 6; i++)
    for (const z of [-8.95, -14.25]) k.box(7.15 + i * 2.116, 19, z, 0.045, 0.85, 0.045, tube)

  // The railings stand on the mapped line, with a sunken area behind them.
  const gate = bays[4]
  for (const [a, b] of [
    [0.02, gate - 1.05],
    [gate + 1.05, w - 0.05],
  ]) {
    k.box((a + b) / 2, 0.02, -0.17, b - a, 1.46, 0.34, stone)
    k.box((a + b) / 2, 0.78, -0.17, b - a + 0.06, 0.08, 0.42, stone)
    k.at(a, 0, -0.17, 0, () => railings(k, b - a, 0.82, 0.95))
  }
  for (const x of [0.17, w - 0.2]) {
    k.box(x, 0.02, (face - 0.34) / 2, 0.3, 1.46, 0.34 - face - 0.34, stone)
    k.at(x, 0, -0.34, Math.PI / 2, () => railings(k, -face - 0.34, 0.76, 1))
  }
  // Stone landing to the old front door, behind a closed gate
  k.box(gate, -0.25, face / 2, 2.1, 0.8, -face, stone)
  k.at(gate - 1.05, 0, -0.12, 0, () => railings(k, 2.1, 0.16, 1.55))
  for (const s of [-1, 1])
    k.at(gate + s * 1.02, 0, -0.34, Math.PI / 2, () => railings(k, -face - 0.34, 0.16, 1.05))
  const pit = () =>
    k.convexGround(
      [
        [0.3, face],
        [0.3, -0.3],
        [w - 0.3, -0.3],
        [w - 0.3, face],
      ],
      k.scope === 'district' ? -0.03 : -0.2,
      'matte:#3d3a36'
    )
  terrain(k, pit)
}

/** The lower wing on Park Terrace, with the entrance in the angle. */
function wing(k: Kit, ring: Vec2[]) {
  const [, , a, b, c, d] = ring
  const height = 10.1
  onEdge(k, a, b, (w) => {
    const bays = evenly(5, 7.2, 3.15)
    // The forecourt lies 30 cm below the front street.
    const lobby = { x: 1, y: -0.32, w: 3.9, h: 3.17 }
    front(k, w, { bays, plain: true, high: height, extra: [lobby] })
    cornice(k, w, height)
    for (const x of [2.1, 4.4])
      for (const row of [1, 2]) {
        // Blank panels stand for the windows of the stair behind the canopy.
        const [y, h] = rows[row]
        k.box(x, y + h / 2, 0.012, 1.1, h, 0.03, white)
        k.box(x, y + h / 2, 0.03, 0.94, h - 0.16, 0.02, glass)
      }
    lining(k, lobby, 0.3, white)
    pane(k, lobby, 0.3, 'matte:#2b2d2e', 'glass:#46555b', 0.08)
    for (const x of [2, 2.95, 3.9]) k.box(x, 1.26, -0.27, 0.07, 3.17, 0.08, 'matte:#2b2d2e')
    for (const s of [-1, 1]) k.box(2.95 + s * 0.12, 0.8, -0.2, 0.035, 0.6, 0.05, 'metal:#b9bdbd')
    // Canopy on two pairs of columns, with the name standing on its edge
    k.box(2.75, 3.28, 1.3, 5.5, 0.34, 2.75, stone)
    k.box(2.75, 3.47, 1.3, 5.62, 0.07, 2.87, stone)
    for (const x of [0.9, 1.5, 4.2, 4.8]) {
      k.cyl(x, 1.5, 2.35, 0.13, 0.15, 3.3, stone, 14)
      k.box(x, 3.06, 2.35, 0.4, 0.12, 0.4, stone)
      k.box(x, -0.12, 2.35, 0.4, 0.36, 0.4, stone)
    }
    k.sign(2.75, 3.76, 2.66, 5.2, 0.5, 'ENTOPIA BUILDING', 'transparent', '#26282a', 0, {
      font: 'Arial,sans-serif',
      weight: 700,
      height: 0.86,
      border: false,
    })
  })
  onEdge(k, b, c, (w) => {
    front(k, w, { bays: [2.4, 7.2, 12], plain: true, high: height })
    cornice(k, w, height)
  })
  onEdge(k, c, d, (w) => {
    const gate = { x: 15.4, y: -0.6, w: 3.4, h: 3.6 }
    front(k, w, { bays: [2.6, 7, 11.4], plain: true, high: height, extra: [gate] })
    cornice(k, w, height)
    lining(k, gate, 0.3, stone)
    k.at(0, 0, -0.3, 0, () => {
      pierced(k, [15.4, 18.8], [-0.6, 3], [], 'matte:#5d666a')
      for (let y = -0.25; y < 3; y += 0.35) k.box(17.1, y, 0.012, 3.36, 0.03, 0.02, 'matte:#454c50')
    })
  })

  // The tiles run on into the main roof and stop at a flat top.
  const out = (p: Vec2, q: Vec2, by: number): Vec2 => {
    const t = by / Math.hypot(p[0] - q[0], p[1] - q[1])
    return [p[0] + (p[0] - q[0]) * t, p[1] + (p[1] - q[1]) * t]
  }
  const [A, B, C, D] = [out(a, b, 4), out(b, a, 0.35), out(c, d, 0.35), out(d, c, 4)]
  const mix = (p: Vec2, q: Vec2, by: number) => out(p, q, -by)
  const inset = 3.4
  const crest = [
    mix(A, D, inset),
    mix(mix(B, A, inset), mix(C, D, inset), inset),
    mix(mix(C, D, inset), mix(B, A, inset), inset),
    mix(D, A, inset),
  ]
  const eave = height + 0.1,
    flat = 15
  const base = [A, B, C, D]
  for (const i of [0, 1, 2]) {
    const lift = (p: Vec2, y: number): P3 => [p[0], y, p[1]]
    tiles(k, lift(base[i], eave), lift(base[i + 1], eave), lift(crest[i + 1], flat), lift(crest[i], flat))
  }
  deck(k, crest, flat, 'matte:#77756f')
  onEdge(k, a, b, () => {
    // White round-headed dormers between the bays of the floors below
    for (const x of evenly(4, 8.8, 3.15)) k.at(x, eave + 0.95, -0.4, 0, () => dormer(k))
  })
  // Solar panels on a light steel frame, tilted to the south
  onEdge(k, a, b, () =>
    k.at(5.2, 17.1, -5.4, 0, () => {
      k.box(0, 0, 0, 9, 0.07, 4, 'glass:#1d2733', 0.13)
      for (let i = 0; i <= 6; i++) k.box(-4.5 + i * 1.5, 0.02, 0, 0.06, 0.13, 4.1, 'metal:#5b6266', 0.13)
      for (const z of [-2, 2]) k.box(0, -0.13 * z, z, 9.1, 0.14, 0.07, 'metal:#5b6266')
      for (const x of [-3.6, 0, 3.6])
        for (const z of [-1.7, 1.7]) k.box(x, -1.3, z, 0.09, 2.6, 0.09, 'metal:#5b6266')
    })
  )
}
export default model
