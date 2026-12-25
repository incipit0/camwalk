import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { sheet, walls } from '../regional/placeParts'
import { cheek, face, ledge } from '../regional/stPetersFront'
import type { BuildingDetail } from './types'

// William Stone Building, Peterhouse, by Leslie Martin and Colin St John Wilson, 1963 to
// 1964, listed Grade II in 1993:
//   https://britishlistedbuildings.co.uk/101265227-william-stone-building-peterhouse-college-cambridge-market-ward
// West side, both ends and the entrance: Magnus Manske, 8 November 2014, Wikimedia Commons,
//   "William Stone Building, Cambridge" 1 to 3. The whole west side: Cambridge 2000,
//   taken in 2000, P6181393.
// Outline: OpenStreetMap. Tops of the body and of the lift tower: Environment Agency 1 m
// survey. The survey also shows a lower part at the north-east. That is the open recess
// of the entrance, because the photographs show both of its walls at full height.
// Estimated: storey height, depth of the glass, windows beside the tower at the south.
const brick = 'stock:#e3cdc3',
  course = 'stock:#d3bcb1',
  sill = 'stock:#efdacf',
  line = '#e9e4d6',
  frame = 'matte:#2b2523',
  glass = 'glass:#46545c',
  concrete = 'stone:#c9c4b8',
  felt = 'matte:#74756f'
const low = -0.7,
  first = 1.45,
  storey = 2.6,
  high = 1.35,
  eaves = 21,
  top = 22.2,
  tower = 23.2,
  deep = 0.2

/** Upright face from a to b, with outdoors to the right of the way back. */
const wall = (
  k: Kit,
  [x, z]: Vec2,
  [X, Z]: Vec2,
  y: number,
  Y: number,
  finish: string,
  lean?: [Vec2, Vec2]
) => {
  const [p, q] = lean ?? [
    [x, z],
    [X, Z],
  ]
  sheet(
    k,
    [
      [x, y, z],
      [X, y, Z],
      [q[0], Y, q[1]],
      [p[0], Y, p[1]],
    ],
    finish
  )
}

/** Move a line indoors. Bends keep a mitre. */
function indoors(points: Vec2[], by: number): Vec2[] {
  const side = (a: Vec2, b: Vec2): Vec2 => {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1])
    return [(b[1] - a[1]) / d, (a[0] - b[0]) / d]
  }
  return points.map((p, i) => {
    const m = side(points[i && i - 1], points[i || 1]),
      n = i < points.length - 1 ? side(p, points[i + 1]) : m,
      fit = by / (1 + m[0] * n[0] + m[1] * n[1])
    return [p[0] + (m[0] + n[0]) * fit, p[1] + (m[1] + n[1]) * fit]
  })
}

/** The glazed side: bands of brick and glass that wrap every corner of the stagger. */
function bands(k: Kit, outer: Vec2[]) {
  const inner = indoors(outer, deep),
    front = indoors(outer, deep - 0.05),
    edges = outer.slice(1).map((b, i) => [i, outer[i], b] as const)
  for (const [i, a, b] of edges) {
    const d = Math.hypot(b[0] - a[0], b[1] - a[1]),
      [p, q] = [inner[i], inner[i + 1]],
      [f, g] = [front[i], front[i + 1]],
      on = (t: number): Vec2 => [f[0] + (g[0] - f[0]) * t, f[1] + (g[1] - f[1]) * t]
    wall(k, a, b, low, first - 0.2, brick)
    wall(k, a, b, first - 0.2, first, sill, [p, q])
    for (let s = 0; s < 8; s++) {
      const y = first + s * storey,
        Y = y + high
      wall(k, p, q, y, Y, glass)
      wall(k, f, g, y, y + 0.09, frame)
      wall(k, f, g, Y - 0.09, Y, frame)
      if (d > 3) wall(k, f, g, y + 0.36, y + 0.4, frame)
      // One light for each of the narrow returns, about a metre each on the long sides
      const n = d > 3 ? Math.round(d / 1.15) : 1
      for (let j = 1; j < n; j++) wall(k, on((j - 0.045) / n), on((j + 0.045) / n), y, Y, frame)
      for (let j = 0; j < n; j++) {
        const seed = (i * 5 + s * 7 + j * 3) % 9
        if (seed > 4) continue
        const [from, to] = seed < 2 ? [0.06, 0.94] : seed < 4 ? [0.06, 0.4] : [0.58, 0.94]
        const cloth = indoors([on((j + from) / n), on((j + to) / n)], 0.03)
        wall(k, cloth[0], cloth[1], y + 0.09, Y - 0.09, seed % 2 ? 'matte:#aebfb0' : 'matte:#c9cdbd')
      }
      // Soffit under the band above, or under the copper
      sheet(
        k,
        [
          [p[0], Y, p[1]],
          [q[0], Y, q[1]],
          [b[0], Y, b[1]],
          [a[0], Y, a[1]],
        ].reverse() as [number, number, number][],
        line
      )
      if (s === 7) continue
      wall(k, a, b, Y, Y + 0.08, line)
      wall(k, a, b, Y + 0.08, Y + storey - high - 0.2, s > 5 ? course : brick)
      wall(k, a, b, Y + storey - high - 0.2, Y + storey - high, sill, [p, q])
    }
    // Copper in narrow sheets, streaked by the weather
    const sheets = Math.max(2, Math.round(d / 0.42))
    for (let j = 0; j < sheets; j++) {
      const at = (t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]
      const tint = ['#5f8579', '#6d9486', '#54776d', '#688c80', '#4b6a62'][(i * 3 + j * 2 + (j % 3)) % 5]
      wall(k, at(j / sheets), at((j + 1) / sheets), eaves, top, 'metal:' + tint)
    }
  }
  // Dark posts where two panes meet at a corner
  for (const [x, z] of front.slice(1, -1))
    for (let s = 0; s < 8; s++) k.box(x, first + s * storey + high / 2, z, 0.1, high, 0.1, frame)
}

/** A dark strip of panel and glass under a thin white line, set in a blank wall. */
function strip(k: Kit, x: number, w: number, y: number) {
  face(k, x - w / 2, x + w * 0.16, y, y + 0.66, 0.012, 'matte:#352a25')
  face(k, x + w * 0.16, x + w / 2, y, y + 0.66, 0.012, glass)
  k.box(x + w * 0.16, y + 0.33, 0.02, 0.06, 0.66, 0.04, frame)
  k.box(x, y + 0.7, 0.03, w + 0.1, 0.07, 0.08, line)
  k.box(x, y - 0.03, 0.03, w + 0.04, 0.07, 0.08, course)
}

/** Brick steps with yellow nosings across the recess, then up to the door. */
function entrance(k: Kit) {
  const tread = 'stock:#bba596',
    yellow = '#cfa93f'
  const step = (x: number, X: number, z: number, Z: number, y: number) => {
    // The steps face north, so work from behind them.
    k.at(0, 0, 0, Math.PI, () => {
      face(k, -X, -x, y - 0.5, y, -z, tread)
      ledge(k, -X, -x, -Z, -z, y, tread)
      cheek(k, -x, y - 0.5, y, -Z, -z, 1, tread)
      cheek(k, -X, y - 0.5, y, -Z, -z, -1, tread)
      k.box(-(x + X) / 2, y + 0.004, -z - 0.03, X - x, 0.02, 0.07, yellow)
    })
  }
  for (let i = 0; i < 3; i++) step(164.52, 169.15, 566.95 + i * 0.32, i < 2 ? 567.9 : 572.2, 0.16 * (i + 1))
  for (let i = 0; i < 3; i++) step(164.52, 166.38, 568.4 + i * 0.32, 572.2, 0.48 + 0.16 * (i + 1))
  k.at(165.45, 0, 572.2, Math.PI, () => {
    face(k, -0.92, 0.92, 0.96, 3.25, 0.02, frame)
    k.box(0.28, 2.02, 0.05, 1, 2.1, 0.06, 'matte:#6a4631')
    face(k, -0.86, -0.3, 1.05, 3.1, 0.035, glass)
    k.box(0.66, 2, 0.1, 0.05, 0.3, 0.06, 'metal:#b9b4a6')
  })
  k.box(165.45, 3.36, 571.4, 1.86, 0.16, 1.7, concrete)
}

const model: BuildingDetail = {
  id: 'w157556187',
  name: 'William Stone Building',
  view: [135, 584, 158, 577, 9],
  wall: 'stock:#e3cdc3',
  roof: felt,
  eaves: top,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 20) return false
    const ring = site.points,
      [n, s] = [ring[17], ring[6]],
      wrap = 1.35
    bands(k, [[n[0] + wrap, n[1]], ...ring.slice(17), ...ring.slice(0, 7), [s[0] + wrap, s[1]]])
    walls(k, site, top, ({ w }, _, edge) => {
      if (edge >= 17 || edge < 6) return
      const [l, r] = [-w / 2, w / 2]
      if (edge === 6 || edge === 16) {
        // Blank ends. They close the bands and stand a little above the copper.
        const [x, X, close] = edge === 6 ? [l + wrap, r, l + wrap] : [l, r - wrap, r - wrap]
        face(k, x, X, low, top + 0.25, 0, brick)
        for (let i = 0; i < 8; i++) {
          const y = first + i * storey
          cheek(k, close, y - 0.2, y + high, -deep, 0, edge === 6 ? -1 : 1, brick)
        }
        cheek(k, close, top, top + 0.25, -0.35, 0, edge === 6 ? -1 : 1, brick)
        k.box((x + X) / 2, top + 0.28, -0.15, X - x, 0.07, 0.34, concrete)
        k.box(edge === 6 ? x + 0.45 : X - 0.4, 11, 0.012, 0.025, 22, 0.02, 'metal:#77736c')
        return
      }
      const tall = edge > 7 && edge < 15
      face(k, l, r, low, (tall ? tower : top) + 0.12, 0, edge === 12 ? course : brick)
      if (edge === 15) for (let i = 0; i < 8; i++) strip(k, r - 3.1, 3.1, 2.3 + i * storey)
      if (edge === 7) for (let i = 0; i < 8; i++) strip(k, 0, 2.4, 2.3 + i * storey)
      if (edge === 15) k.box(r - 2.2, 0.55, 0.05, 0.5, 0.4, 0.12, frame)
      if (edge === 11) k.box(r - 0.3, 11.5, 0.012, 0.025, 23, 0.02, 'metal:#77736c')
    })
    // Flat roofs. The tower stands above the rest.
    const flat = (x: number, X: number, z: number, Z: number, y: number) =>
      sheet(
        k,
        [
          [x, y, Z],
          [X, y, Z],
          [X, y, z],
          [x, y, z],
        ],
        felt
      )
    flat(159, 164.45, 565.3, 568.4, top)
    flat(157.45, 164.5, 568.4, 572.2, top)
    flat(157.45, 166.4, 572.2, 576.6, top)
    flat(159, 167.8, 576.6, 580, top)
    flat(160.7, 167.8, 580, 583.4, top)
    flat(162.4, 167.85, 583.4, 586.85, top)
    flat(166.4, 169.2, 567.95, 572.7, tower + 0.1)
    flat(166.4, 170.05, 572.7, 583, tower + 0.1)
    wall(k, [166.4, 572.2], [166.4, 583], top, tower + 0.12, brick)
    wall(k, [166.4, 583], [167.8, 583], top, tower + 0.12, brick)
    for (const [x, z] of [
      [161.6, 571],
      [163.4, 579],
    ]) {
      k.box(x, top + 0.35, z, 1.1, 0.7, 0.9, 'metal:#8f9593')
      k.box(x, top + 0.73, z, 1.3, 0.07, 1.1, 'metal:#7f8583')
    }
    k.rod(168.6, tower, 575, 168.6, tower + 2.2, 575, 0.03, 'metal:#8f9593', 6)
    entrance(k)
    return true
  },
}
export default model
