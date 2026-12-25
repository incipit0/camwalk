import type { Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { five, one, seven, substation, thirtyThree, three, twentySeven } from '../glissonShops'
import { eight, fifteen, four, fourteen, nineteen, six, ten, twentyOne } from '../glissonVillas'
import { tiled } from '../hillsRoadStreet'
import { pier, railings } from '../hillsVillas'
import { roundel } from '../madingleyFurniture'
import { dropped, paint as line, patch, road, stationsOf, strip } from '../madingleyRoad'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { boardFence, gardenWall, hedge, lampColumn, pave, shrub } from '../placeParts'
import plan, { bins, cars, front, garages, heading, lamps, on, poles, posts } from './plans/glissonRoad'

// Glisson Road from Hills Road to the crossroads, with the shops at 27 to 33 Hills
// Road. Kerbs, roof heights, walls behind the houses and trees: Environment Agency
// 1 m lidar, 2022. Photographs on Geograph: 6911142, July 2021, 6767185, March 2021,
// and 6800131 (the shops), 737545 and 4303083 (No. 5), 4147363 and 7836282, July 2023
// (Nos 7 to 11), 7895421, October 2024 (No. 21 and the raised table), 7836285,
// 6522128 and 971814 (Nos 4 to 8), 6767193, March 2021, and 7167503, May 2022
// (Nos 10 to 16). House views of 2020 on Capturing Cambridge. The Tesco at 29 to
// 31 Hills Road was open in June 2025 (OpenStreetMap). Other shops stay blank.
// Estimated: rear walls and windows, floor levels, the drive between Nos 8 and 10,
// garden walls out of view of the street, the yard behind No. 5, planting, cars and
// the exact positions of bins, bollards and gates.
const tar = 'asphalt:#b9b5aa',
  slabs = 'flags:#cfcac0',
  blocks = 'herringbone:#efe0d0',
  setts = 'setts:#a08a78',
  granite = 'pavement:#b9b6b0',
  gravel = 'aggregate:#b8aa93',
  yellow = 'marking:#d7b653',
  white = 'marking:#dcdacf',
  gault = 'stock:#c3c6c8',
  coping = 'pavement:#cfcabd',
  iron = 'metal:#1f2326',
  blue = 'enamel:#a9c3cf',
  east = 139.7
const level = { yard: -0.012, garden: -0.03, foot: 0.008 }
const course: Vec2 = [0.785, -0.6194]

type Edge = (s: number) => number
const flat =
  (n: number): Edge =>
  () =>
    n
/** Straight lines between pairs of station and offset. */
const taper =
  (...p: number[]): Edge =>
  (s) => {
    let i = 0
    while (i < p.length - 4 && s > p[i + 2]) i += 2
    return p[i + 1] + (p[i + 3] - p[i + 1]) * Math.max(0, Math.min(1, (s - p[i]) / (p[i + 2] - p[i])))
  }
const north = taper(0, 5.3, 133, 5.3, east, 3.5),
  south = taper(0, -2.95, 5, -3.2, 133, -3.2, east, -3.5)
const plus =
  (f: Edge, d: number): Edge =>
  (s) =>
    f(s) + d
const row = (s: number, S: number, n: Edge, step = 6) => {
  const stops = [s, ...Array.from({ length: 40 }, (_, i) => i * step), 25.08, 133, S].filter(
    (v) => v >= s && v <= S
  )
  return [...new Set(stops)].sort((a, b) => a - b).map((v) => on(v, n(v)))
}
/** Surface between two offsets, the first further south. Its courses follow the street. */
function band(k: Kit, s: number, S: number, l: Edge, r: Edge, y: number, finish: string, step?: number) {
  const a = row(s, S, l, step),
    b = row(s, S, r, step)
  for (let i = 1; i < a.length; i++) tiled(k, [a[i - 1], a[i], b[i], b[i - 1]], y, finish, course)
}
const strokes = (k: Kit, s: number, S: number, n: Edge, width: number, finish: string, on = S - s, gap = 1) => {
  for (; s < S - 0.2; s += on + gap)
    band(k, s, Math.min(S, s + on), plus(n, -width / 2), plus(n, width / 2), line, finish)
}

/** Stone kerb with grass in its joints. The footway is on its left for side -1. */
function kerb(k: Kit, points: Vec2[], side: 1 | -1, drops: Vec2[] = [], half = 1.6, stone = granite) {
  const edge = dropped(points, drops, half),
    top = edge.lift.map((t) => 0.002 + t * 0.016)
  const between = (l: number, r: number, y: number | number[], finish: string) =>
    strip(k, edge.line, Math.min(l * side, r * side), Math.max(l * side, r * side), y, y, finish)
  terrain(k, () => {
    between(0, 0.16, top, stone)
    between(0.16, 0.2, 0.011, 'grass:#8b9468')
    between(-0.28, 0, patch, 'asphalt:#8b8883')
    edge.line.slice(1).forEach((b, i) => {
      const a = edge.line[i],
        [p, q, u, v] = side > 0 ? [b, a, top[i + 1], top[i]] : [a, b, top[i], top[i + 1]]
      k.groundWall([p[0], u, p[1]], [p[0], road, p[1]], [q[0], road, q[1]], [q[0], v, q[1]], 'stone:#8f8a80')
    })
  })
}

function* street(k: Kit) {
  band(k, 0, 118.5, south, north, road, tar)
  yield
  band(k, 131.2, east, south, north, road, tar)
  // The ribbons of the yard and the next street end inside this one.
  band(k, 21.8, 28, flat(-0.8), plus(north, -0.28), patch, tar)
  band(k, 133, east, plus(south, 0.28), plus(north, -0.28), patch, tar)
  // Raised table at the crossroads, between two ramps of setts
  band(k, 118.5, 119.5, south, north, road, setts)
  band(k, 119.5, 130.2, south, north, road, blocks)
  band(k, 130.2, 131.2, south, north, road, setts)
  yield
  // Old trench and patches in the tar
  band(k, 28, 112, flat(0.95), flat(1.55), patch, 'asphalt:#b5aaa1')
  for (const [s, S, n, N] of [
    [8, 12.5, -2.4, -0.4],
    [57, 61.5, -1, 0.6],
    [76.5, 79, 1.9, 3.4],
    [109, 113, -2.2, -0.6],
  ])
    band(k, s, S, flat(n), flat(N), patch, 'asphalt:#a5a198')
  yield
  for (const inset of [0.32, 0.5]) {
    strokes(k, 0.4, 11.4, plus(north, -inset), 0.07, yellow)
    strokes(k, 18.6, 32, plus(north, -inset), 0.07, yellow)
    strokes(k, 0.4, 32, plus(south, inset), 0.07, yellow)
  }
  yield
  strokes(k, 36, 116, plus(north, -2), 0.08, white, 0.9, 0.95)
  yield
  strokes(k, 36, 116, plus(south, 2), 0.08, white, 0.9, 0.95)
  yield
  // Kerbs, lowered at the yard, the substation, the drive and the garages
  const lowered = (stations: number[], n: number) => stations.map((s) => on(s, n))
  const island = [on(11.8, 5.3), on(13.2, 3.5), on(15.8, 3.5), on(18.2, 5.3)]
  kerb(k, row(0, 11.8, north), -1)
  kerb(k, island, -1, [], 1.6, 'stone:#e8e5dc')
  kerb(k, row(18.2, east, north), -1, lowered([25.4, 64.2, 125.5], 5.3), 2)
  yield
  kerb(k, row(0, east, south), 1, lowered([12, 59.9, 77, 94.8], -3.2), 2.2)
  pave(
    k,
    [on(11.8, 5.52), on(12, 5.3), on(13.28, 3.66), on(15.74, 3.66), on(18, 5.3), on(18.2, 5.52)],
    level.foot,
    gravel
  )
  yield
}

function* footways(k: Kit) {
  // Wide flags beside the shops run up to the older cycle path.
  const outer = plus(north, 0.2)
  pave(
    k,
    [
      [840.8, 809.95],
      [842.5, 810.25],
      [855.5, 800.05],
      on(5.9, 7.7),
      on(1.2, 7.7),
      on(1.2, 0.6),
      [844.3, 817.3],
      [838.9, 816.1],
    ],
    -0.041,
    'flags:#b7b2a6'
  )
  // Below the open corner of No. 27, inside its mapped outline
  pave(
    k,
    [
      [829.6, 784.7],
      [836.6, 795.8],
      [838.7, 794.4],
      [831.7, 783.3],
    ],
    -0.041,
    'flags:#b7b2a6'
  )
  pave(k, [on(-1.2, -2.9), on(1.2, -2.9), on(1.2, -5), on(-1.2, -5)], -0.041, 'flags:#b7b2a6')
  tiled(k, [on(0, 5.5), on(0, 10.7), on(5.78, 10.55), on(5.78, 5.5)], level.foot, slabs, course)
  band(k, 5.78, 14.4, outer, flat(10.6), level.foot, slabs)
  band(k, 14.4, 23.93, outer, flat(9.95), level.foot, slabs)
  band(k, 23.93, 28, outer, flat(7.7), level.foot, slabs)
  band(k, 28, 39.9, outer, flat(10.4), level.foot, slabs)
  yield
  band(k, 39.9, 121.6, outer, flat(7.74), level.foot, slabs)
  yield
  band(k, 121.6, east, outer, taper(121.6, 7.74, 133, 7.74, east, 5), level.foot, slabs)
  band(k, 121.6, 131.9, flat(7.74), flat(9.2), level.garden + 0.03, blocks)
  const inner = plus(south, -0.2)
  band(
    k,
    0,
    east,
    taper(0, -4.5, 4, -4.95, 19.8, -4.75, 21, -5.33, 133, -5.33, east, -5),
    inner,
    level.foot,
    slabs
  )
  yield
  // Covers and stopcocks
  for (const [s, n] of [
    [9, 6.8],
    [36.5, 6.4],
    [57, 6.9],
    [79, 6.5],
    [97, 6.8],
    [30, -4.4],
    [54, -4],
    [84, -4.6],
    [106, -4.2],
  ])
    band(k, s, s + 0.6, flat(n), flat(n + 0.45), level.foot + 0.004, 'metal:#7d7f7e')
  yield
}

/** Ground between the footways and the houses, with a path to every door. */
function* gardens(k: Kit) {
  band(k, 39.9, 60.4, flat(7.74), flat(10.2), level.garden, 'flags:#a9a498')
  band(k, 60.4, 67.7, flat(7.74), flat(10.4), 0, 'pavement:#c0bbb0')
  band(k, 67.7, 121.6, flat(7.74), flat(10.8), level.garden, gravel)
  band(k, 21, 119, flat(-7.35), flat(-5.33), level.garden, gravel)
  // Between Nos 2 and 4, as far as a gate
  pave(
    k,
    [on(19.6, -4.8), on(24, -5.2), on(24, -5.4), on(21, -5.4), on(21.1, -12), on(19.4, -12)],
    level.garden - 0.002,
    gravel
  )
  yield
  for (const s of [73, 82.8, 95.6, 107.3, 115.6])
    band(k, s - 0.65, s + 0.65, flat(7.7), flat(10.7), 0, 'flags:#c39d86')
  for (const s of [89.2, 101.2]) band(k, s - 1.05, s + 0.9, flat(7.7), flat(10.6), -0.005, slabs)
  for (const [s, w] of [
    [26.2, 0.7],
    [38.5, 0.7],
    [50.6, 0.7],
    [68.3, 0.9],
    [86.5, 1.1],
  ])
    band(k, s - w, s + w, flat(-7.4), flat(-5.3), 0, 'flags:#c39d86')
  for (const [s, S, n] of [
    [57.4, 62.3, -9],
    [74.35, 79.85, -7.7],
    [93, 96.55, -7.4],
  ])
    band(k, s, S, flat(n), flat(-5.3), -0.002, tar)
  yield
  for (const [s, n, size, tint] of [
    [69.3, 9.1, 0.8],
    [71, 8.6, 0.6, '#6f8a4e'],
    [77.2, 8.7, 1],
    [79.4, 8.9, 0.8, '#7a8f63'],
    [84.8, 8.7, 0.8],
    [91.6, 8.8, 0.7],
    [98.3, 8.8, 0.9, '#6f8a4e'],
    [103, 8.7, 0.7],
    [105.7, 8.8, 0.5, '#7a8f63'],
    [22.3, -5.95, 0.5],
    [30.3, -6, 0.7],
    [35, -5.95, 0.5, '#7a8f63'],
    [42.6, -6, 0.7],
    [47.2, -5.95, 0.5],
    [55.4, -6, 0.7, '#6f8a4e'],
    [63, -6, 0.5],
    [73.7, -6, 0.6],
    [81.2, -6, 0.7],
    [91.8, -6, 0.7, '#46653a'],
    [83.9, -6.1, 0.5, '#46653a'],
  ] as [number, number, number, string?][]) {
    shrub(k, ...on(s, n), size, tint)
    yield
  }
}

/** Asphalt yard behind No. 5, from its gates to the seam with Cambridge Place. */
function* yard(k: Kit) {
  pave(
    k,
    [
      on(23.85, 7.6),
      on(28.1, 7.6),
      on(28.1, 10.4),
      [865.7, 776],
      [875.4, 768.9],
      on(43.6, 36.8),
      [868, 755],
      [852.4, 768.4],
      [856.3, 773.5],
      [848.8, 779.1],
      [852.5, 784.7],
      [854.3, 781.1],
      [860.3, 776.5],
      on(23.85, 9.6),
    ],
    level.yard,
    tar
  )
  yield
  for (const s of [29.7, 32.4, 35.1]) band(k, s, s + 0.09, flat(23), flat(27.4), level.yard + 0.007, white)
  // The tree stands in a small kerbed bed.
  const [s, n] = [35.5, 30.2]
  band(k, s - 1.1, s + 1.1, flat(n - 1.1), flat(n + 1.1), 0.004, granite)
  band(k, s - 0.95, s + 0.95, flat(n - 0.95), flat(n + 0.95), 0.012, 'aggregate:#7a6552')
  yield
}

/** Boards or ironwork between two points, drawn along local +X from the first. */
const between = (k: Kit, [a, b]: Vec2[], paint: (d: number) => void) =>
  terrain(k, () => k.at(a[0], 0, a[1], yawOf(a, b), () => paint(length(a, b))))
/** Iron gate or railing in any colour. */
function bars(k: Kit, line: Vec2[], height: number, finish: string, pitch = 0.13) {
  between(k, line, (d) => {
    const n = Math.round(d / pitch)
    for (let i = 0; i <= n; i++) {
      const stout = !i || i === n
      k.box(
        (i * d) / n,
        height / 2 + 0.05,
        0,
        stout ? 0.06 : 0.02,
        height + (stout ? 0.12 : 0),
        stout ? 0.06 : 0.02,
        finish
      )
    }
    for (const y of [0.14, height - 0.12]) k.box(d / 2, y, 0, d, 0.045, 0.03, finish)
  })
}

function* fences(k: Kit) {
  const turn = yawOf(on(40, 0), on(50, 0))
  for (const [name, line, , height] of plan.walls) {
    const [kind, part] = name.split('-')
    if (kind === 'town') {
      // The wall of No. 9 is painted white.
      const pale = part === '1'
      gardenWall(k, line, 0.45, pale ? '#e4e2da' : gault, pale ? '#dcdad2' : coping)
      railings(k, line[0], line[1], 0.85, { from: 0.5 })
    } else if (kind === 'low') {
      gardenWall(k, line, height - 0.06, +part > 4 ? gault : 'stock:#f6ecd2', coping)
      for (const at of line) pier(k, at, turn, 0.34, height + 0.12, gault, coping)
    } else if (kind === 'blue') bars(k, line, height, blue)
    else if (kind === 'hedge') hedge(k, line, height, 0.6)
    else if (kind === 'rail') {
      const [low, tall] = +part > 7 ? [0.7, 0] : [0.5, 0.5]
      gardenWall(k, line, low, +part > 7 ? 'stock:#cfc9b8' : gault, coping)
      if (tall) railings(k, line[0], line[1], tall, { from: low + 0.05 })
      for (const at of line)
        pier(k, at, turn, 0.36, +part > 7 ? 0.95 : 1.1, +part > 7 ? '#e6e3da' : 'stock:#d8cba0', coping)
    } else if (kind === 'white') {
      between(k, line, (d) => {
        for (let i = 0; i < 13; i++) k.box(((i + 0.5) * d) / 13, 1.08, 0, 0.09, 2.05, 0.03, '#e4e3de')
        for (const y of [0.35, 1.75]) k.box(d / 2, y, -0.03, d, 0.06, 0.04, '#d3d2cc')
        for (const x of [0, d / 2, d]) k.box(x, 1.08, -0.02, 0.08, 2.2, 0.08, '#d3d2cc')
      })
    } else if (kind === 'leaf') bars(k, line, height, iron, 0.14)
    else if (kind === 'brick') {
      gardenWall(k, line, height, part === 'yard' ? 'stock:#d6c79f' : gault, 'brick:#9a7466')
      if (part === '6' || part === '8')
        between(k, line, (d) => k.box(d / 2, 0.95, 0.12, Math.min(0.85, d - 0.1), 1.8, 0.05, '#4a4038'))
    } else boardFence(k, line, height, part === 'drive' ? '#a08a68' : '#8a7a62')
    yield
  }
}

/** Two garages between the houses on the south side. */
function garage(k: Kit, [s, S, n, N]: number[], door: string, brick: string, pairs: number) {
  const a = on(S, n),
    b = on(s, n),
    w = S - s
  rigid(k, k.ground(...on((s + S) / 2, n)), () =>
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      const d = n - N
      k.box(w / 2, 1.2, -d / 2, w, 2.7, d, brick)
      k.box(w / 2, 2.6, -d / 2 + 0.05, w + 0.16, 0.14, d + 0.2, '#6f6d68')
      const leaf = (w - 0.5) / (pairs * 2)
      for (let i = 0; i < pairs * 2; i++) {
        const x = 0.25 + (i + 0.5) * leaf
        k.box(x, 1.06, 0.03, leaf - 0.04, 2.1, 0.06, door)
        for (const y of [0.4, 1.7]) k.box(x, y, 0.07, leaf - 0.12, 0.12, 0.03, door)
        k.box(x + (i % 2 ? -1 : 1) * (leaf / 2 - 0.12), 1.05, 0.08, 0.04, 0.2, 0.04, '#17191b')
      }
      for (let i = 0; i <= pairs; i++) k.box(0.25 + i * 2 * leaf, 1.08, 0.05, 0.1, 2.16, 0.1, '#d9d5c9')
    })
  )
}

const stand = (k: Kit, [x, z]: Vec2, yaw: number, paint: () => void) =>
  terrain(k, () => k.at(x, 0, z, yaw, paint))
function* furniture(k: Kit) {
  // Arms reach along local +Z, over the road.
  const toRoad = (n: number) => heading.across + (n > 0 ? 0 : Math.PI)
  for (const [s, n] of lamps) lampColumn(k, ...on(s, n), toRoad(n))
  const [s, n] = lamps[4]
  roundel(k, ...on(s, n), heading.along + Math.PI, 20)
  yield
  // Telegraph poles, with wires between them and out to the houses
  const wood = 'matte:#6a5440',
    feet = poles.map(([x, z]) => k.ground(x, z))
  poles.forEach((at, i) =>
    rigid(k, feet[i], () =>
      k.at(at[0], 0, at[1], heading.across, () => {
        k.cyl(0, 4.1, 0, 0.1, 0.14, 8.6, wood, 8)
        k.box(0, 8, 0, 0.9, 0.09, 0.09, wood)
        k.cyl(0, 7.4, 0, 0.17, 0.17, 0.3, '#3b3d3e', 8)
        for (const x of [-0.4, 0.4]) k.cyl(x, 8.1, 0, 0.03, 0.04, 0.12, '#d8d5ca', 6)
        for (let j = 0; j < 8; j++) k.box(j % 2 ? 0.17 : -0.17, 3 + j * 0.45, 0, 0.14, 0.025, 0.03, iron)
      })
    )
  )
  rigid(k, 0, () => {
    const wire = (a: Vec2, y: number, b: Vec2, Y: number, sag: number) => {
      const n = 6
      const at = (t: number) =>
        [a[0] + (b[0] - a[0]) * t, y + (Y - y) * t - 4 * sag * t * (1 - t), a[1] + (b[1] - a[1]) * t] as const
      for (let i = 0; i < n; i++) k.rod(...at(i / n), ...at((i + 1) / n), 0.009, '#2b2d2e', 3)
    }
    const [a, b] = poles
    for (const d of [-0.3, 0.3])
      wire([a[0] + d, a[1] + d], feet[0] + 8.1, [b[0] + d, b[1] + d], feet[1] + 8.1, 0.9)
    for (const [i, s, n, y] of [
      [0, 12, 10.3, 3.6],
      [0, 23, -6.6, 5.6],
      [0, 45, -6.6, 5.6],
      [0, 47, 9.6, 10.2],
      [1, 80, -6.5, 5.9],
      [1, 88, 9.5, 5.5],
      [1, 100, 10, 5.4],
      [1, 112, 9.4, 5.5],
      [1, 106, -7, 5.5],
    ]) {
      const to = on(s, n)
      wire(poles[i], feet[i] + 7.45, to, k.ground(...to) + y, 0.35)
    }
  })
  yield
  stand(k, on(102.9, 7.4), heading.across, () => {
    k.box(0, 0.75, 0, 0.34, 1.6, 0.3, '#1f2225')
    k.box(0, 1.3, 0.16, 0.24, 0.3, 0.02, '#9fb0b4')
    k.box(0, 1.78, 0, 0.3, 0.3, 0.06, '#2a62a8')
  })
  stand(k, on(5, 9.85), heading.across, () => {
    k.box(0, 0.6, 0, 1, 1.25, 0.42, '#a9aba6')
    k.box(0, 1.24, 0, 1.06, 0.05, 0.48, '#969892')
    k.box(0, 0.6, 0.22, 0.02, 1.1, 0.01, '#7d7f7b')
  })
  terrain(k, () => {
    for (const [x, z] of posts) {
      k.cyl(x, 0.44, z, 0.06, 0.07, 0.95, iron, 8)
      k.cyl(x, 0.8, z, 0.066, 0.066, 0.08, '#e2dfd4', 8)
    }
    for (const [x, z] of bins.litter) {
      k.cyl(x, 0.45, z, 0.25, 0.23, 0.95, '#22282a', 12)
      k.cyl(x, 0.98, z, 0.16, 0.27, 0.16, '#2c3335', 12)
    }
  })
  bins.yard.forEach((at, i) =>
    stand(k, at, heading.across - Math.PI / 2, () => {
      k.box(0, 0.65, 0, 1.2, 1.05, 0.95, i ? '#3f4346' : '#2f5a3c')
      k.box(0, 1.22, 0, 1.26, 0.1, 1.02, i ? '#33373a' : '#284d33')
      for (const x of [-0.48, 0.48])
        for (const z of [-0.36, 0.36]) k.cyl(x, 0.07, z, 0.08, 0.08, 0.05, '#1d1f21', 6, 0, 0, Math.PI / 2)
    })
  )
  yield
  garage(k, garages.dark, '#3a332d', 'stock:#c9bd97', 2)
  garage(k, garages.red, '#9b2f2a', gault, 1)
  yield
  for (const [centre, yaw, paint] of cars) {
    parkedCar(k, { way: 'w43868018', segment: 0, centre, yaw, paint, scale: 0.95, height: 1 })
    yield
  }
}

const place: Place = {
  *paint(k) {
    yield* street(k)
    yield* footways(k)
    yield* gardens(k)
    yield* yard(k)
    yield* fences(k)
    yield* furniture(k)
  },
  homes: {
    w134799577: twentySeven,
    w134799572: thirtyThree,
    w134811794: one,
    w134811791: three,
    w134811797: five,
    w134811802: seven,
    w964684638: substation,
    w134811804: fifteen,
    w134811792: nineteen,
    w134811793: twentyOne,
    w134799578: four,
    w134799570: six,
    w134799576: eight,
    w134799587: ten,
    w134799574: fourteen,
  },
}
export default place
