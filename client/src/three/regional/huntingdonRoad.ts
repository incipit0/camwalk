import { Color } from 'three'
import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { yawOf } from '../streetPlan'
import { arrow, cycle } from './madingleyFurniture'
import { bend, dropped, kerb, landing, lip, low, paint, patch, road, strip, stripe } from './madingleyRoad'
import { pave } from './placeParts'
import {
  copperHedge,
  darkFence,
  greyFence,
  island,
  on,
  secondWall,
  thornton,
  wall,
} from './places/plans/huntingdon'

// The carriageway, cycle lanes, footways and paint of Huntingdon Road from the
// fork by the filling station. All positions are metres along the mapped axis
// and to its south-west side. The place huntingdonJunction draws the road on
// from the two seams, past Eddington Avenue.
export const seam = 212,
  /** Here the south-west footway opens into the shared path. */
  opening = 205.4
export const path = 'asphalt:#a99f95',
  redLane = 'asphalt:#ad8278',
  // Weathered concrete, a fifth lighter than the asphalt in the photographs of 2019 and 2026
  stone = 'portland:#908f8b',
  dark = 'asphalt:#8c8a87',
  soil = 'aggregate:#93876f',
  turf = 'grass:#7d9d58',
  white = 'marking:#dcdacf'
/** End of the wide road beyond the junction, where the mapped width returns. */
export const roadEnd = 335.53

/** An offset that changes evenly between pairs of distance and value. */
export const taper =
  (...flat: number[]) =>
  (s: number) => {
    let i = 2
    while (i < flat.length - 2 && s > flat[i]) i += 2
    const t = Math.max(0, Math.min(1, (s - flat[i - 2]) / (flat[i] - flat[i - 2])))
    return flat[i - 1] + (flat[i + 1] - flat[i - 1]) * t
  }
type Offset = number | ((s: number) => number)
const at = (o: Offset, s: number) => (typeof o === 'number' ? o : o(s))

// The mapped road beyond each end is 8 m wide, so both kerbs return to it. From
// s 215 they follow the 1 m terrain of 2019 and 2023, which shows each kerb
// within about 20 cm. The mapped boundaries before the shared path lie up to
// 1.7 m south-west of that survey, and the kerb there stays with them.
export const north = taper(
  0,
  -4.1,
  5,
  -5,
  15,
  -5.8,
  30,
  -6.5,
  50,
  -6.6,
  65,
  -7.1,
  90,
  -7.4,
  120,
  -8,
  135,
  -8.2,
  165,
  -8,
  185,
  -7.6,
  195,
  -7.6,
  204,
  -7.8,
  214,
  -8.35,
  242,
  -8.3,
  250,
  -8.05,
  260,
  -7.5,
  270,
  -7.15,
  281,
  -6.9,
  312,
  -6.8,
  333,
  -4,
  roadEnd,
  -4
)
export const south = taper(
  0,
  4.1,
  10,
  5.5,
  20,
  6,
  50,
  6.2,
  65,
  5.8,
  80,
  5.3,
  95,
  4.9,
  110,
  4.6,
  140,
  4.3,
  165,
  4,
  205,
  4,
  215,
  3.9,
  222,
  4,
  229,
  4.6,
  236,
  5.3,
  243,
  6.1,
  250,
  6.6
)
// White lines beside the two cycle lanes. The city one passes the bus stop.
export const cityLine = taper(
  0,
  -3.5,
  10,
  -3.7,
  30,
  -4.5,
  50,
  -4.6,
  65,
  -5.1,
  90,
  -5.3,
  120,
  -5.9,
  126,
  -5.9,
  138,
  -4.45,
  160,
  -4.45,
  172,
  -5.7,
  185,
  -5.4,
  195,
  -5.4,
  204,
  -5.6,
  214,
  -6.15,
  244,
  -6.1
)
export const outLine = taper(
  0,
  3.6,
  10,
  4.1,
  20,
  4.6,
  50,
  4.8,
  65,
  4.4,
  80,
  3.9,
  95,
  3.5,
  110,
  3.2,
  140,
  2.9,
  165,
  2.6,
  215,
  2.6,
  222,
  2.75,
  229,
  3.3,
  236,
  3.9,
  243,
  4.6
)
// The hatched strip and the right-turn lanes between the two streams
export const inner = taper(
  0,
  0,
  14,
  0,
  28,
  -1.2,
  50,
  -1.3,
  65,
  -1.6,
  84,
  -2.1,
  96,
  -2.1,
  120,
  -2.8,
  128,
  -2.8,
  140,
  -1.6,
  160,
  -1.6,
  172,
  -2.5,
  188,
  -2.4,
  202,
  -0.9,
  206,
  -1.1,
  218,
  -3.3,
  244,
  -3.2
)
export const outer = taper(
  0,
  0,
  14,
  0,
  28,
  1.3,
  50,
  1.5,
  65,
  1.1,
  84,
  0.3,
  96,
  0.3,
  120,
  -0.2,
  128,
  -0.2,
  140,
  -0.1,
  160,
  -0.1,
  172,
  -0.6,
  188,
  -0.5,
  206,
  -0.4,
  218,
  -0.3,
  240,
  0
)

export const every = (from: number, to: number, step = 5) => {
  const list = [from]
  for (let s = (Math.floor(from / step) + 1) * step; s < to - 0.01; s += step) list.push(s)
  return [...list, to]
}
export const line = (o: Offset, from: number, to: number) => every(from, to).map((s) => on(s, at(o, s)))

/** Outer edge of the painted strip that holds the wands. */
export const buffer = (s: number) => cityLine(s) + Math.min(0.5, Math.max(0, s - 162) / 20)

/**
 * Three mapped side roads end on the axis of this one. A few millimetres of
 * lift keep its surfaces above theirs.
 */
export function* lifted(k: Kit, parts: Generator<void>) {
  for (let done = false; !done; ) {
    k.at(0, 0.006, 0, 0, () => {
      done = !!parts.next().done
    })
    yield
  }
}

/** A flat band between two offsets. The second is the more south-westerly. */
export function band(
  k: Kit,
  l: Offset,
  r: Offset,
  from: number,
  to: number,
  y: number,
  finish: string | ((s: number) => string)
) {
  const stops = every(from, to)
  stops.slice(1).forEach((b, i) => {
    const a = stops[i],
      tint = typeof finish === 'string' ? finish : finish((a + b) / 2)
    const p = on(a, at(l, a)),
      q = on(b, at(r, b)),
      u = on(a, at(r, a)),
      v = on(b, at(l, b))
    k.tri([p[0], y, p[1]], [u[0], y, u[1]], [q[0], y, q[1]], tint)
    k.tri([p[0], y, p[1]], [q[0], y, q[1]], [v[0], y, v[1]], tint)
  })
}
// The avenue has the same asphalt. It fades into the general road colour at both ends.
export const tar = (s: number) => {
  const t = Math.max(0, Math.min(1, s / 25, (roadEnd - s) / 25))
  return 'asphalt:#' + new Color('#c6c1b7').lerp(new Color('#a3a29f'), t).getHexString()
}

// Both kerbs of the Thornton Road mouth, as single lines from road to road.
const mouth = 14
const westKerb = [
  ...line(north, 0, 90).slice(0, -1),
  ...bend([...on(90, north(90)), 0, ...thornton(7.6, -2.95), 6.5, ...thornton(mouth, -2.95), 0]),
]
const eastKerb = [
  ...bend([...thornton(mouth, 2.95), 0, ...thornton(8.3, 2.95), 6.5, ...on(125, north(125)), 0]),
  ...line(north, 125, seam).slice(1),
]
const crossing = 89.6
/** The drive between the two walls */
const drive = [206, 208.6]
const forecourt = Array.from({ length: 12 }, (_, i) => 31 + i * 3)
const west = dropped(westKerb, [
  on(0, north(0)),
  ...[...forecourt, 67.5, crossing].map((s) => on(s, north(s))),
  thornton(9.5, -4.2),
])
const east = dropped(eastKerb, [thornton(10.2, 4.2), ...drive.map((s) => on(s, north(s)))])
const southKerb = dropped(
  [...line(south, 0, opening - 1.5), on(opening, south(opening))],
  [...[0, crossing, 98.6, 101.8, 141, 144].map((s) => on(s, south(s)))]
)
/** Behind the footways. The fences and walls stand on a strip of bare earth. */
const westBack = [
  [0, -5.8],
  [14, -8.1],
  [27, -8.8],
  [60, -8.9],
  [70, -9.3],
  [95, -9.4],
  [99.4, -9.9],
  [101.4, -11.2],
].map(([s, o]) => on(s, o))
const eastBack = [
  [120.4, -11.8],
  [125, -10.2],
  [131, -9.8],
  [150, -9.7],
  [165, -9.9],
  [203, -10],
  [204.6, -10.7],
  [seam, -10.7],
].map(([s, o]) => on(s, o))

type Cover = [side: 1 | -1, front: Vec2[], back: Vec2[]]
/**
 * The next mapped road drops its pavements below the carriageway over its first
 * 5 m. Tarmac with a flush kerb covers them up to their ramps. Both lines run
 * south-east.
 */
export function cover(k: Kit, [side, front, back]: Cover) {
  pave(k, [...front, ...[...back].reverse()], 0.001, path)
  terrain(k, () => kerb(k, { line: front, lift: [0, 0] }, side, false, stone))
}
/** Two roads begin at the fork, and their flags would overlap at one level. */
const forkCover: Cover[] = [
  [-1, [[-1934.9, -2321], on(0, north(0))], [[-1933.5, -2322.8], on(0, -6.2)]],
  [1, [[-1939.5, -2313.5], on(0, south(0))], [[-1940.5, -2311.5], on(0, 6.3)]],
]

export function* roadSurfaces(k: Kit) {
  terrain(k, () => {
    band(k, north, south, 0, seam, road, tar)
    // Dip below the neighbouring surfaces. Their square ends would leave a crack at each bend.
    strip(k, [on(0, south(0)), on(0, north(0))], -0.8, 0, -0.03, road, tar(0))
  })
  yield
  // The mouth of Thornton Road, up to the two corner kerbs
  pave(
    k,
    [
      ...line((s) => north(s) + 0.3, 90, 125),
      ...eastKerb.slice(0, eastKerb.length - every(125, seam).length + 1).reverse(),
      ...westKerb.slice(every(0, 90).length - 1).reverse(),
    ],
    road,
    tar(100)
  )
  yield
  terrain(k, () => {
    // Trenches and patches run with the traffic.
    for (const [from, to, o, w] of [
      [18, 46, -2.6, 0.6],
      [52, 80, 2.7, 0.5],
      [97, 126, 1.6, 0.7],
      [120, 134, -4.6, 0.5],
      [150, 186, 0.9, 0.55],
      [168, 200, -3.7, 0.45],
    ])
      band(k, o - w / 2, o + w / 2, from, to, patch, dark)
    // The dark channel at each kerb fills the last 20 cm.
    band(k, (s) => north(s) + 0.2, cityLine, 2, seam, patch - 0.002, redLane)
    band(k, outLine, (s) => south(s) - 0.2, 2, seam, patch - 0.002, redLane)
  })
  yield
}

export function* footways(k: Kit) {
  for (const part of forkCover) cover(k, part)
  pave(k, [...westKerb, thornton(mouth, -6), ...[...westBack].reverse()], 0.001, path)
  yield
  pave(k, [...eastKerb, ...[...eastBack].reverse(), thornton(mouth, 6.9)], 0.001, path)
  yield
  // Bare earth and leaf litter between the footway and the boundaries
  pave(
    k,
    [
      ...eastBack.slice(0, 6),
      ...wall.slice(0, 4).reverse(),
      ...[...copperHedge].reverse(),
      ...[...greyFence].reverse(),
      ...darkFence.slice(3).reverse(),
    ],
    -0.008,
    soil
  )
  pave(k, [on(204.8, -10.6), on(221, -10.6), ...secondWall.slice(1).reverse()], -0.008, soil)
  yield
  terrain(k, () => {
    // Feet stay on the ground beside this road, as the plan explains.
    for (const [edge, side, width] of [
      [west, -1, 1.2],
      [east, -1, 1.2],
      [southKerb, 1, 1.9],
    ] as const) {
      kerb(k, low(edge, 0.5), side, false, stone)
      lip(k, low(edge, 0.22), side, width, 0.003, path)
    }
    strip(k, southKerb.line, 1.9, 2.5, 0.003, -0.05, soil)
  })
  yield
  // The exchange opening: a drive along its whole north-west side, mown grass
  // towards the road, and tarmac below the apron of the building.
  pave(
    k,
    [
      [96.8, 6.6],
      [103.6, 6.5],
      [104.6, 11],
      [119.2, 10.6],
      [118.8, 19.4],
      [105.6, 20],
      [105.6, 41],
      [108.3, 65],
      [103.2, 65.6],
      [99.4, 41],
      [97.8, 20],
      [97.4, 11],
    ].map(([s, o]) => on(s, o)),
    -0.045,
    'asphalt:#a7a39b'
  )
  pave(
    k,
    [
      [104.2, 6.4],
      [120, 6.2],
      [119.3, 10.6],
      [105.2, 11],
    ].map(([s, o]) => on(s, o)),
    -0.004,
    turf
  )
  yield
  // Gaps in the island and the side road have dropped kerbs and blisters.
  terrain(k, () => {
    landing(k, westKerb, on(crossing, north(crossing)), -0.8)
    landing(k, southKerb.line, on(crossing, south(crossing)), 0.8)
    landing(k, westKerb, thornton(9.5, -4.2), -0.8, 'tactile:#cdbf9f')
    landing(k, eastKerb, thornton(10.2, 4.2), -0.8, 'tactile:#cdbf9f')
  })
  yield
}

/** A closed kerb from distance, offset and corner radius. */
export const ring = (...corners: [s: number, o: number, radius: number][]) =>
  bend(
    corners.flatMap(([s, o, radius]) => [...on(s, o), radius]),
    true
  )
const { from: near, to: far } = island
/** The crossing refuge, and the platform of the city-bound bus stop. */
const refuge = ring(
  [near, -1.5, 0.6],
  [near + 2, -2, 0.5],
  [far - 2, -2, 0.5],
  [far, -1.1, 0.6],
  [far - 2, 0.2, 0.5],
  [near + 2, 0.2, 0.5]
)
const platform = ring(
  [136, -6.2, 0.4],
  [139.5, -4.75, 1.5],
  [160, -4.75, 1.5],
  [163.4, -6.2, 0.4],
  [160, -6.55, 1.5],
  [139.5, -6.55, 1.5]
)
/** Paving with a full kerb all round. */
export function kerbed(k: Kit, edge: Vec2[], finish: string) {
  pave(k, edge, 0.013, finish)
  const area = edge.reduce((sum, [x, z], i) => {
    const [u, v] = edge[(i + 1) % edge.length]
    return sum + x * v - u * z
  }, 0)
  terrain(k, () => kerb(k, { line: edge, lift: edge.map(() => 0.5) }, area > 0 ? 1 : -1, true, stone))
}
export function* islands(k: Kit) {
  kerbed(k, refuge, 'pavers:#b9ada1')
  yield
  kerbed(k, platform, path)
  yield
}

export const heading = (s: number) => yawOf(on(s, 0), on(s + 1, 0))
/** Diagonal bars across the central strip. */
export function hatch(k: Kit, from: number, to: number, l = inner, r = outer) {
  for (let s = from; s < to; s += 2.6) {
    const a = l(s) + 0.12,
      b = r(s + 1.4) - 0.12
    if (b - a > 0.3) strip(k, [on(s, a), on(s + 1.4, b)], -0.08, 0.08, paint, paint, white)
  }
}
export function* markings(k: Kit) {
  terrain(k, () => {
    for (const [o, from, to] of [
      [cityLine, 3, 101],
      [cityLine, 121, seam],
      [outLine, 3, 96],
      [outLine, 105, 139],
      [outLine, 146, seam],
    ] as const)
      stripe(k, line(o, from, to), 0, 0.17, white)
    // The cycle lanes stay marked across the side road and both drives.
    stripe(k, line(cityLine, 101, 121), 0, 0.17, white, 1, 1)
    stripe(k, line(north, 103, 119), 0, 0.12, white, 1, 1)
    stripe(k, line(outLine, 96, 105), 0, 0.17, white, 1, 1)
    stripe(k, line(outLine, 139, 146), 0, 0.17, white, 1, 1)
    // A second line opens from the first where the wands begin.
    stripe(k, line(buffer, 164, 203), 0, 0.14, white)
  })
  yield
  terrain(k, () => {
    for (const [from, to] of [
      [14, 82],
      [97, 107],
      [117, 201],
    ])
      for (const o of [inner, outer]) stripe(k, line(o, from, to), 0, 0.1, white, 4, 2)
    hatch(k, 18, 50)
    hatch(k, 77, 83)
    hatch(k, 97, 106)
    hatch(k, 143, 200)
    stripe(k, line(0, 1, 13), 0, 0.1, white, 2, 4)
    // Give way from Thornton Road
    for (const t of [8.7, 9]) stripe(k, [thornton(t, 0), thornton(t, 2.6)], 0, 0.14, white, 0.6, 0.3)
    stripe(k, [thornton(10.5, 0), thornton(mouth, 0)], 0, 0.1, white)
    // Traffic from Cambridge turns right for the filling station and the side road.
    for (const [s, o] of [
      [71, -0.3],
      [124, -1.5],
      [134, -1.3],
    ])
      arrow(k, ...on(s, o), heading(s) + Math.PI / 2, 1)
  })
  yield
  terrain(k, () => {
    for (const s of [24, 72, 127, 169, 198]) {
      const o = (north(s) + cityLine(s)) / 2
      cycle(k, ...on(s, o), heading(s) - Math.PI / 2)
    }
    for (const s of [180, 122, 58]) {
      const o = (south(s) + outLine(s)) / 2
      cycle(k, ...on(s, o), heading(s) + Math.PI / 2)
    }
    // Zebra over the cycle track to the bus stop
    for (let i = 0; i < 3; i++)
      strip(k, [on(153.4, -7.8 + i * 0.5), on(155.6, -7.8 + i * 0.5)], 0, 0.25, paint, paint, white)
    // Gullies at the foot of each kerb
    for (const s of [22, 58, 96, 131, 178]) gully(k, s, north(s) + 0.28)
    for (const s of [34, 76, 112, 151, 188]) gully(k, s, south(s) - 0.28)
  })
  yield
}
export function gully(k: Kit, s: number, o: number) {
  strip(k, [on(s - 0.26, o), on(s + 0.26, o)], -0.21, 0.21, paint, paint, 'grate:#6d6c69')
}
