import { ShapeUtils, Vector2 } from 'three'
import type { Vec2 } from '../../geo'
import { rng } from '../../art/pixel'
import { rigid, terrain, type Kit } from '../kit'
import { spray } from '../XuGarden'
import { iron } from './emmanuelFront'
import { facePoint, piers, queens } from './emmanuelQueens'
import { gardenCorner } from './emmanuelWalls'

// The inner court between the Queen’s Building, the Old Library and the
// Master’s Lodge. Buff gravel with one flagged way from the cloister arch.
// The gates stand open here, because the path from Emmanuel Street needs them.
// https://www.geograph.org.uk/photo/7818077 (16 July 2023, hedge, gate and paving)
// https://www.geograph.org.uk/photo/5553483 (18 September 2017, the court)
const [cx, cz] = queens.centre
const c = Math.cos(queens.yaw),
  s = Math.sin(queens.yaw)
/** From the hall's own axes to map metres. */
export const world = (x: number, z: number): Vec2 => [cx + x * c + z * s, cz - x * s + z * c]
const onFace = (i: number, out: number): Vec2 => {
  const [x, , z] = facePoint(piers[i], out, 0)
  return world(x, z)
}

// Tuck the gravel under each wall. Past the garden end it also covers the
// verge of the mapped service way, which follows the edge of the court.
export const court: Vec2[] = [
  [429.15, -44.25],
  [432, -47.75],
  onFace(27, -0.5),
  ...[0, 7, 8, 9, 10, 11, 12].map((i) => onFace(i, -0.5)),
  [464.3, -35.6],
  [466.9, -33.9],
  [467, -30.6],
  [470.4, -26.2],
  [462.8, -19.9],
  [468.6, -12.4],
  [467.8, -11.9],
  [458.6, -6.5],
  [447.5, -24.3],
  [443, -21.2],
]

/** Hinges of the two leaves: the railing post, then the end of the cloister range. */
export const gatePosts: Vec2[] = [
  [431.9, -47.7],
  [429.42, -44.65],
]
export const leaf = 1.92
// Fold each leaf back into the court, nearly along the walls beside it.
export const leaves = [0.776, 0.7].map((x, i): [Vec2, Vec2] => {
  const [u, v] = gatePosts[i],
    z = Math.sqrt(1 - x * x)
  return [
    [u, v],
    [u + leaf * x, v + leaf * z],
  ]
})
// The kerb passes 2.3 m in front of the hall on the published section.
// Its line on either side follows the photographs and the garden boundary.
// https://www.geograph.org.uk/photo/711215 (22 February 2008)
// https://cambridge2000.com/cambridge2000/html/0006/P6181390.html (18 June 2000)
export const railing: Vec2[] = [
  gatePosts[0],
  world(-17.74, 3),
  world(-17.66, 0.4),
  world(-17.55, -2.4),
  world(-17.46, -5.4),
  world(-17.4, -8.4),
  // On to the corner of the garden wall, as in 711215 and P6181390.
  [441.58, -59.28],
  [442.72, -60.8],
]
// Back of the Emmanuel Street footway, then the outside of the railings.
const forecourt: Vec2[] = [
  [429.15, -44.25],
  [425.25, -43.1],
  [436.85, -57.28],
  // Lap a little under the setts in front of the garden wall.
  [441.45, -63.27],
  [gardenCorner[0] + 0.25, gardenCorner[1] - 0.31],
  ...railing.slice(1, -1).reverse(),
  [432, -47.75],
]
const hedge = ['#a9c67d', '#7e9a58', '#8fb067', '#c3d792', '#6c8a4c']

export function strip(k: Kit, a: Vec2, b: Vec2, paint: (w: number) => void) {
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, Math.atan2(a[1] - b[1], b[0] - a[0]), () =>
    paint(Math.hypot(b[0] - a[0], b[1] - a[1]))
  )
}

// Plain square bars standing a hand's breadth above the top rail.
export function pickets(k: Kit, w: number, foot: number, top: number) {
  const n = Math.round(w / 0.128)
  for (let i = 1; i < n; i++) k.box(w * (i / n - 0.5), (foot + top) / 2, 0, 0.019, top - foot, 0.019, iron)
  for (const y of [foot + 0.14, top - 0.2]) k.box(0, y, 0, w, 0.044, 0.028, iron)
}
export const post = (k: Kit, [x, z]: Vec2, top: number, w = 0.075) => {
  k.box(x, top / 2 - 0.08, z, w, top + 0.16, w, iron)
  k.box(x, top + 0.02, z, w + 0.03, 0.04, w + 0.03, iron)
}

function boundary(k: Kit) {
  const random = rng(13419053)
  for (let i = 1; i < railing.length; i++) {
    strip(k, railing[i - 1], railing[i], (w) => {
      k.box(0, 0.04, 0, w + 0.03, 0.26, 0.21, 'stone:#b7aa95')
      pickets(k, w, 0.17, 2.12)
      // Clipped evergreen, a little lower than the bars and 1.1 m deep.
      // Local -Z is the college side, as the railings run from the gate.
      const from = i === 1 ? 0.35 : 0
      k.box(from / 2, 0.84, 0.72, w - from, 1.68, 1.02, 'grass:#c0d780')
      for (let u = from - w / 2 + 0.06; u < w / 2; u += 0.15) {
        for (const v of [0.3, 0.62, 0.94, 1.17])
          rigid(k, k.ground(u, v), () => spray(k, random, [u, 1.6, v], 0.21, hedge, 2))
        for (let y = 0.2; y < 1.66; y += 0.145)
          rigid(k, k.ground(u, 0.2), () => spray(k, random, [u + random(0.12), y, 0.22], 0.2, hedge, 2, true))
      }
      if (i > 1) return
      for (let v = 0.3; v < 1.2; v += 0.17)
        for (const y of [0.3, 0.72, 1.12, 1.5])
          rigid(k, k.ground(from - w / 2, v), () => spray(k, random, [from - w / 2, y, v], 0.2, hedge, 2))
    })
    if (i > 1) post(k, railing[i - 1], 2.13)
  }
  post(k, railing[railing.length - 1], 2.2, 0.1)
}

function gates(k: Kit) {
  leaves.forEach(([hinge, end], i) => {
    post(k, hinge, 2.36, 0.12)
    strip(k, hinge, end, (w) => {
      pickets(k, w, 0.12, 2.12)
      for (const side of [-1, 1]) k.box(side * (w / 2 - 0.02), 1.1, 0, 0.045, 2, 0.04, iron)
      // One brace falls from the hinge to the foot of the meeting stile.
      const y = 1.66
      k.box(0, 1.09, 0.026, Math.hypot(w, y), 0.03, 0.014, iron, 0, 0, -Math.atan2(y, w))
      k.box(w / 2 - 0.06, 1.04, i ? 0.03 : -0.03, 0.1, 0.17, 0.05, iron)
    })
  })
}

/** Everything on the ground. None of it belongs in a standalone building. */
export function innerCourt(k: Kit) {
  if (k.scope === 'building') return
  const flat = (points: Vec2[], y: number, finish: string) => {
    const ring = points.map((p) => new Vector2(...p))
    const at = (i: number): [number, number, number] => [points[i][0], y, points[i][1]]
    for (const [a, b, c] of ShapeUtils.triangulateShape(ring, [])) k.tri(at(a), at(c), at(b), finish)
  }
  terrain(k, () => {
    flat(forecourt, 0.004, 'herringbone:#d3d6c4')
    flat(court, 0.007, 'xuGravel:#dcc294')
    // Bare earth under the hedge and the drip line of the round end.
    flat([...railing, onFace(24, -0.5), onFace(26, -0.5), onFace(27, -0.5)], 0.006, 'aggregate:#5d4d3a')
    // The flagged way climbs over its last 2 m to the floor of the hall.
    const way: [number, number, number][] = [
      [-2.71, 5.86, 0.168],
      [-2.81, 8, 0.022],
      [-3.12, 14.6, 0.022],
    ]
    for (let i = 1; i < way.length; i++) {
      const [x, z, y] = way[i - 1],
        [u, v, h] = way[i]
      const at = (x: number, z: number, y: number): [number, number, number] => {
        const p = world(x, z)
        return [p[0], y, p[1]]
      }
      const w = 0.97
      const a = at(x - w, z, y),
        b = at(x + w, z, y),
        c = at(u + w, v, h),
        d = at(u - w, v, h)
      k.tri(a, d, c, 'flags:#ece2cf')
      k.tri(a, c, b, 'flags:#ece2cf')
      if (i > 1) continue
      // Close the sides of the slope with the same stone.
      k.tri([a[0], 0, a[2]], [d[0], 0, d[2]], a, 'stone:#b7aa95')
      k.tri([a[0], 0, a[2]], a, [d[0], 0, d[2]], 'stone:#b7aa95')
      k.tri([b[0], 0, b[2]], b, [c[0], 0, c[2]], 'stone:#b7aa95')
      k.tri([b[0], 0, b[2]], [c[0], 0, c[2]], b, 'stone:#b7aa95')
    }
    boundary(k)
    gates(k)
  })
}
