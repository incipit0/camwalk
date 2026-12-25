import { terrainHeight } from '@camwalk/shared'
import type { Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { raisedFootway } from '../footways'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { along, boardFence, hedge, lampColumn, type P3 } from '../placeParts'
import { sapling, thicket } from '../ruralParts'
import { corner, garage, home } from '../wellbrookEastHomes'
import { buffDark, buffPale, railings, tileWarm } from '../wellbrookParts'
import {
  beds,
  bend,
  cars,
  court,
  divisions,
  edge,
  edging,
  fences,
  garages,
  hedges,
  lamps,
  lane,
  rails,
  saplings,
  screen,
} from './plans/wellbrookEast'

// Wellbrook Way, Girton: the homes on both sides of the north-east arm, w4076046,
// the rear court on w486138220 and two homes on w1369938893.
//
// Outlines: OpenStreetMap contributors. Eaves, ridges, low wings, garages and the
// tall hedge: Environment Agency 1 m LiDAR, 11 December 2019.
// Type of the corner homes, brick, tiles, canopies, railings, lamps and block
// paving: Hugh Venables, 1 September 2012, CC BY-SA 2.0.
// https://www.geograph.org.uk/photo/3154134
// Type of the plain rows and of the attic home with two gabled dormers: Keith
// Edkins, 9 May 2010, CC BY-SA 2.0. https://www.geograph.org.uk/photo/1849491
//
// No photograph shows these homes themselves. Estimated: their windows and
// doors, all backs, door colours, garage doors, front gardens, fences, lamp
// positions and parked cars. The survey shows a flatter roof top on w885569946
// than the plain gable used here.

const blocks = 'herringbone:#b6bcbe',
  channel = 'setts:#958f88',
  lip = 'stone:#8c8983',
  slabs = 'flags:#cbbfa9',
  lawn = 'grass:#6f8a4c',
  bed = 'aggregate:#7b6650'
type Line = typeof lane

/** Block paving shares the grid of the neighbouring streets, so joins do not show. */
const grid = ([x, , z]: P3): Vec2 => [
  (x + 1830.8) * 0.78379 + (z + 2859) * 0.62102,
  (z + 2859) * 0.78379 - (x + 1830.8) * 0.62102,
]
/** Two faces over four corners in order round the outline, always seen from above. */
function face(k: Kit, a: P3, b: P3, c: P3, d: P3, finish: string) {
  const up = (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]) < 0
  const [p, q] = up ? [b, d] : [d, b]
  k.tri(a, p, c, finish, [a, p, c].map(grid))
  k.tri(a, c, q, finish, [a, c, q].map(grid))
}
/**
 * Ground between two distances along a line and two offsets from it. The near
 * side may lie at another height than the far side.
 */
function plot(
  k: Kit,
  at: Line,
  t: number,
  T: number,
  o: number,
  O: number,
  y: number,
  finish: string,
  near = y
) {
  const p = (u: number, v: number, h: number): P3 => [at(u, v)[0], h, at(u, v)[1]]
  terrain(k, () => face(k, p(t, o, near), p(T, o, near), p(T, O, y), p(t, O, y), finish))
}
/** Drive or path from the back of the footway. Its first metre meets the footway level. */
function drive(k: Kit, at: Line, t: number, T: number, O: number, finish: string, from = 4.35) {
  const s = Math.sign(O),
    o = (from + 0.95) * s
  plot(k, at, t, T, from * s, o, -0.028, finish, 0.061)
  plot(k, at, t, T, o, O, -0.028, finish)
}

const mixed = { core: ['#86a35a', '#93a562', '#7a9650'], rough: 0.24, sprays: 17, size: 0.52 }
/** Low planting beside a line, with its leafy side to the street. */
function planting(k: Kit, at: Line, t: number, T: number, o: number, size: number) {
  const line = [at(t, o), at((t + T) / 2, o), at(T, o)]
  thicket(k, o > 0 ? line.reverse() : line, size * 1.15, size, mixed)
}
/** Garden fence seen mostly from above: panels between posts under one rail. */
function division(k: Kit, line: Vec2[]) {
  along(k, line, 2.4, (size) => {
    k.box(0, 0.86, 0, size, 1.76, 0.03, 'matte:#8a7558')
    k.box(0, 1.76, 0, size, 0.05, 0.08, 'matte:#7d694e')
    k.box(-size / 2, 0.9, 0, 0.1, 1.9, 0.1, 'matte:#7d694e')
  })
}
/** Clipped balls beside a door, as at the crossroads. */
function balls(k: Kit, at: Line, t: number, o: number) {
  for (const s of [-1, 1]) {
    const [x, z] = at(t + s * 1.15, o)
    terrain(k, () => k.ball(x, 0.42, z, 0.46, 0.46, 0.46, 'grass:#58743b'))
  }
}

function gardens(k: Kit) {
  // Drives of the unmapped garages.
  drive(k, lane, 34.9, 40.4, -15.7, blocks)
  drive(k, lane, 59.6, 64.5, -16.1, blocks)
  drive(k, lane, 51.7, 55.9, 10.6, blocks)
  drive(k, edge, 4.7, 8.5, 10.8, blocks)
  drive(k, edge, 17.8, 22.4, 11.1, blocks)
  // Front paths, each to the middle of its door.
  for (const [at, t, O] of [
    [lane, 30.1, -8.1],
    [lane, 44.9, -7],
    [lane, 54.85, -7.2],
    [lane, 39.5, 6.7],
    [edge, 13.1, 6.9],
    [edge, 27.7, 7.8],
  ] as [Line, number, number][])
    drive(k, at, t - 0.65, t + 0.65, O, slabs)
  drive(k, lane, 31.95, 34.95, 7.1, slabs) // Shared by two doors
  drive(k, edge, -2.25, -0.95, 8.1, slabs, 5)
  plot(k, bend, 4.95, 6.25, 0, 2, -0.028, slabs)
  plot(k, bend, 4.95, 6.25, 3.05, 2, -0.028, slabs, 0.068)
  // Lawns, and beds along the walls.
  for (const [at, t, T, o, O] of [
    [lane, 25.4, 29.4, -4.6, -8],
    [lane, 30.8, 34.8, -4.6, -8],
    [lane, 40.6, 44.2, -4.6, -7],
    [lane, 45.6, 49.4, -4.6, -7],
    [lane, 50.2, 54.1, -4.6, -7.1],
    [lane, 55.6, 59.5, -4.6, -7.1],
    [edge, 9, 12.4, 4.6, 6.9],
    [edge, 13.8, 17.6, 4.6, 6.9],
    [edge, 22.6, 27, 4.6, 7.7],
    [edge, 28.4, 36.9, 4.6, 7.7],
  ] as [Line, number, number, number, number][])
    plot(k, at, t, T, o, O, -0.036, lawn)
  for (const [at, t, T, o, O] of [
    [lane, 28.5, 31.9, 4.6, 7],
    [lane, 35.1, 38.8, 4.6, 6.6],
    [lane, 40.2, 43.2, 4.6, 6.6],
    [lane, 56.3, 62, 4.6, 6.2],
    [lane, 24, 25.6, -4.9, -19.6],
  ] as [Line, number, number, number, number][])
    plot(k, at, t, T, o, O, -0.034, bed)
}

function rearCourt(k: Kit) {
  plot(k, court, -8.4, 21.45, 1.65, -8.95, -0.028, blocks)
  // Drives and door paths on the east side, with planting between them.
  for (const [t, T, O] of [
    [-8.4, -3.6, 5.2],
    [3.3, 10.2, 5.3],
    [16.9, 21.6, 4.9],
  ])
    plot(k, court, t, T, 1.65, O, -0.028, blocks)
  for (const [t, T, o, O] of [
    [-3.6, 3.3, 1.8, 4.3],
    [10.2, 16.9, 1.8, 3.9],
  ])
    plot(k, court, t, T, o, O, -0.02, bed)
  // Beds under the windows of the west side stand on the paving.
  for (const [t, T, o] of [
    [-3.2, 2.2, -7.1],
    [10.6, 16.3, -8],
  ])
    plot(k, court, t, T, o, o + 0.95, -0.016, bed)
}

const place: Place = {
  at: [-1804, -2888],
  reach: 85,
  ribbon(k, f, i, s) {
    // Leave the crossroads and the lane past the court to the streets that run through.
    const drive = f.id === 'w486138220',
      from = f.id === 'w4076046' && i === 0 ? 2.9 / s.d : 0,
      to = drive && i === f.points.length - 2 ? 1 - 2.9 / s.d : 1
    const band = (l: number, r: number, y: number, finish: string) =>
      face(k, s.point(from, l, y), s.point(from, r, y), s.point(to, r, y), s.point(to, l, y), finish)
    band(-s.half, s.half, -0.009, blocks)
    for (const side of [-1, 1]) {
      const r = side * s.half
      band(r - side * 0.22, r, -0.006, channel)
      if (drive) continue
      band(r, r + side * 1.5, -0.036, blocks)
      band(r, r + side * 0.1, -0.03, lip)
      raisedFootway(f, i, side, s, undefined, (a, b, c, d) => {
        const mix = (p: P3, q: P3, t: number, y?: number): P3 => [
          p[0] + (q[0] - p[0]) * t,
          y ?? p[1] + (q[1] - p[1]) * t,
          p[2] + (q[2] - p[2]) * t,
        ]
        const p = mix(a, b, 0.065),
          q = mix(d, c, 0.065)
        face(k, a, p, q, d, lip)
        face(k, p, b, c, q, blocks)
        // Fall to the gardens behind.
        face(k, b, mix(a, b, 1.2, -0.05), mix(d, c, 1.2, -0.05), c, lawn)
        k.groundWall([a[0], -0.04, a[2]], a, d, [d[0], -0.04, d[2]], lip)
      })
    }
  },
  *paint(k) {
    gardens(k)
    yield
    rearCourt(k)
    yield
    for (const { at, t, o, d, ...shed } of Object.values(garages)) {
      const s = Math.sign(o),
        [x, z] = at(t, o + (s * d) / 2),
        [X, Z] = at(t, o)
      rigid(k, terrainHeight(X, Z) - 0.02, () =>
        k.at(x, 0, z, Math.atan2(X - x, Z - z), () => garage(k, { d, ...shed }))
      )
    }
    yield
    for (const [line, depth, height] of Object.values(hedges)) hedge(k, line, height, depth, '#7b9a55')
    for (const line of Object.values(rails)) railings(k, line)
    yield
    for (const line of Object.values(fences)) boardFence(k, line)
    for (const line of divisions) division(k, line)
    yield
    thicket(k, ...screen)
    yield
    for (const [i, bed] of beds.entries()) {
      planting(k, ...bed)
      if (i % 8 === 7) yield
    }
    for (const [at, t, o] of [
      [lane, 30.1, -7.2],
      [edge, -1.6, 7.2],
      [bend, 5.6, 0.9],
    ] as [Line, number, number][])
      balls(k, at, t, o)
    // Behind the railings, towards the green and the footpath
    for (const [line, depth, height] of edging) thicket(k, line, depth, height, mixed)
    for (const tree of saplings) sapling(k, ...tree)
    yield
    for (const [at, t, o] of lamps) {
      const [x, z] = at(t, o),
        [X, Z] = at(t, 0)
      lampColumn(k, x, z, Math.atan2(X - x, Z - z), at === court ? 4.6 : 6)
    }
    yield
    for (const { at, t, o, turn, paint } of Object.values(cars)) {
      const [x, z] = at(t, o),
        [X, Z] = at(t, o + turn * Math.sign(o))
      parkedCar(k, {
        way: 'w486138220',
        segment: 0,
        centre: [x, z],
        yaw: Math.atan2(X - x, Z - z),
        paint,
        scale: 1 - (paint % 3) * 0.05,
        height: 1,
        panels: [],
      })
    }
  },
  homes: {
    // Terrace on the east side. The end homes stand three metres forward.
    w885569946: home({
      front: 2,
      eaves: 5.1,
      ridge: 8.1,
      door: 1,
      ends: ['blank', 'open'],
      paint: '#2f3a44',
    }),
    w486138189: home({ front: 2, ...terrace(), door: -1, ends: ['joined', 'blank'], paint: '#efeeea' }),
    w486138233: home({ front: 2, ...terrace(), door: 1, ends: ['joined', 'joined'], paint: '#5b2c2e' }),
    w1098930169: home({
      front: 2,
      ...terrace(),
      mast: -1,
      door: 1,
      ends: ['blank', 'joined'],
      paint: '#efeeea',
    }),
    w486138232: home({
      front: 2,
      eaves: 5,
      ridge: 8,
      door: -1,
      ends: ['open', 'blank'],
      paint: '#33453f',
      style: 'leanTo',
    }),
    w486138186: corner({
      front: 3,
      side: 1,
      eaves: 5.1,
      ridge: 7.8,
      wing: { eaves: 3.5, ridge: 6.1 },
      paint: '#2d3136',
    }),
    // West side
    w486138226: corner({
      front: 0,
      side: -1,
      eaves: 5.05,
      ridge: 7.7,
      wing: { eaves: 3.6, ridge: 5.8 },
      paint: '#efeeea',
    }),
    w486138227: home({
      front: 0,
      eaves: 5,
      ridge: 7.7,
      mast: 1,
      brick: buffPale,
      paint: '#364a5c',
      style: 'leanTo',
    }),
    w486138201: home({ front: 0, eaves: 5.1, ridge: 7.9, depth: 6.9, back: -1, paint: '#efeeea' }),
    w486138198: corner({
      front: 2,
      side: 1,
      eaves: 5.05,
      ridge: 7.8,
      wing: { eaves: 3.5, ridge: 6.15 },
      paint: '#33453f',
    }),
    // Facing the field path from the south
    w259787672: home({
      front: 1,
      eaves: 5.05,
      ridge: 7.8,
      depth: 6.9,
      back: -1,
      brick: buffPale,
      tiles: tileWarm,
      paint: '#5b2c2e',
      style: 'leanTo',
    }),
    w259787671: home({ front: 1, eaves: 5.35, ridge: 9.5, mast: -1, dormers: [-2.7, 2.7], paint: '#2d3136' }),
    // Rear court, west then east. Every home has a garage beside its door.
    w616595466: home({
      front: 0,
      ...pair('w616595466', 'w486138225'),
      door: -1,
      mast: -1,
      ends: ['blank', 'joined'],
    }),
    w486138225: home({
      front: 0,
      ...pair('w616595466', 'w486138225'),
      door: 1,
      ends: ['joined', 'blank'],
      paint: '#2f3a44',
    }),
    w616595465: home({ front: 0, ...pair('w616595465', 'w486138185'), door: -1, ends: ['blank', 'joined'] }),
    w486138185: home({ front: 0, ...pair('w616595465', 'w486138185'), door: 1, ends: ['joined', 'blank'] }),
    w616595463: home({
      front: 2,
      ...pair('w616595463', 'w486138203'),
      brick: buffDark,
      door: 1,
      ends: ['joined', 'blank'],
      paint: '#33453f',
    }),
    w486138203: home({
      front: 2,
      ...pair('w616595463', 'w486138203'),
      brick: buffDark,
      door: -1,
      ends: ['blank', 'joined'],
    }),
    w616595464: home({
      front: 2,
      ...pair('w616595464', 'w486138219'),
      brick: buffDark,
      door: 1,
      ends: ['joined', 'blank'],
    }),
    w486138219: home({
      front: 2,
      ...pair('w616595464', 'w486138219'),
      brick: buffDark,
      door: -1,
      ends: ['blank', 'joined'],
      paint: '#5b2c2e',
    }),
  },
}
export default place

function terrace() {
  return { eaves: 5.1, ridge: 8.15, row: ['w486138189', 'w486138233', 'w1098930169'] }
}
function pair(...row: string[]) {
  return { eaves: 5.05, ridge: 7.6, row }
}
