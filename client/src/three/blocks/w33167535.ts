import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  archRing,
  buttress,
  plate,
  pointedWindow,
  tileSlope,
  windowHole,
  type Arch,
  type Pt,
} from '../regional/bodleyMasonry'
import {
  belfry,
  both,
  clock,
  coping,
  crenels,
  cross,
  dark,
  dressed,
  figure,
  greatTracery,
  lead,
  mould,
  opened,
  pierced,
  pinnacle,
  portal,
  portalHole,
  rose,
  roseHole,
  sidesOf,
  stone,
  string,
  taper,
  tile,
  traceried,
} from '../regional/englishMartyrsParts'
import { sheet } from '../regional/placeParts'
import { deck, face, fronted } from '../regional/trumpingtonRowParts'
import { part } from '../regional/unionRoadParts'
import type { BuildingDetail } from './types'

// Church of Our Lady and the English Martyrs, A. M. Dunn and Hansom of Newcastle, 1887 to 1890. Grade I
// since November 2022: Decorated style, cruciform, with a polygonal apse, a central lantern and a
// north-west tower with a spire. https://historicengland.org.uk/listing/the-list/list-entry/1349061
// New Town and Glisson Road appraisal, Cambridge City Council, 2012: Bath stone from Corsham Down.
// https://en.wikipedia.org/wiki/Our_Lady_and_the_English_Martyrs_Church gives 65 m for the spire.
//
// Measured: the plan from the map outline. Ridges at 18.9 and 20.4 m, the lantern at 28.3 m, aisles,
// transepts, apse, sacristy and the tiled octagon beside the tower from the Environment Agency 1 m
// height survey flown on 11 December 2019.
// Seen: both street sides and the tower, in geograph.org.uk/photo/7199999 (24 December 2021), 6462833
// (28 October 2018), 5030180 (20 February 2016), 4303134 (29 October 2014) and 7646245 (3 March 2023).
// The stages of the tower are scaled from the first of these.
//
// Estimated: the side towards the Scott Polar Research Institute, the sacristy windows, tracery patterns
// and all carving, which is only suggested.

// X runs from the street front to the apse and v across, from the outer corner on Lensfield Road
// farthest from the junction. Z is minus v.
const foot = -0.8
const mid = 12.95
const ante = { from: 0.35, to: 8.2, eaves: 14, ridge: 18.9 }
const nave = { from: 8.2, to: 28.3, half: 4.6, eaves: 15.6, ridge: 20.4 }
const cross0 = { x: 33.1, half: 4.4, near: 0.3, far: 25.3, eaves: 15.5, ridge: 20.6 }
const lantern = { half: 4.9, top: 28.6 }
const apse = { x: 46.6, r: 4.9 }
const tower = { x: 3.95, v: 24.4, half: 3.7 }
const octagon: Pt = [9.75, -24.7]

const south = (k: Kit, v: number, paint: () => void) => k.at(0, 0, -v, 0, paint)
const north = (k: Kit, v: number, paint: () => void) => k.at(0, 0, -v, Math.PI, paint)
const west = (k: Kit, x: number, paint: () => void) => k.at(x, 0, 0, -Math.PI / 2, paint)
const east = (k: Kit, x: number, paint: () => void) => k.at(x, 0, 0, Math.PI / 2, paint)

const slab = (a: number, b: number, low: number, high: number): Pt[] => [
  [a, low],
  [b, low],
  [b, high],
  [a, high],
]
type Win = [arch: Arch, lights: number]
/** Wall of one plane with its windows. */
function wall(k: Kit, outline: Pt[], windows: Win[] = [], more: Pt[][] = [], near = false) {
  plate(k, outline, [...windows.map(([a]) => opened(a)), ...more], 0, stone)
  for (const [a, lights] of windows) traceried(k, a, lights, near)
}
const gable = (x: number, half: number, eaves: number, apex: number): Pt[] => [
  [x - half, foot],
  [x + half, foot],
  [x + half, eaves],
  [x, apex],
  [x - half, eaves],
]
/** Two slopes with their ridge along X, or across it. */
function roof(k: Kit, [a, b]: Vec2, middle: number, half: number, eaves: number, ridge: number, along = true) {
  for (const s of both) {
    const at = (t: number, y: number, o: number): [number, number, number] =>
      along ? [t, y, s * o - middle] : [middle + s * o, y, -t]
    const [p, q] = s > 0 === along ? [a, b] : [b, a]
    const [l, r] = along ? [p, q] : [q, p]
    tileSlope(k, at(l, eaves, half), at(r, eaves, half), at(r, ridge, 0), at(l, ridge, 0), tile)
  }
}

function westFront(k: Kit) {
  const light2 = (v: number, w: number): Win => [{ x: -v, w, sill: 6, spring: 9.7, apex: 11.4 }, 2]
  west(k, ante.from, () => {
    wall(k, slab(-7.9, -0.3, foot, ante.eaves), [light2(5.6, 1.6), light2(2.6, 1.6)], [], true)
    wall(k, slab(-20.8, -17.9, foot, ante.eaves), [light2(19.75, 1.15)], [], true)
    for (const [a, b] of [
      [-7.9, -0.3],
      [-20.8, -17.9],
    ]) {
      pierced(k, a, b, ante.eaves)
      string(k, a, b, 5.4)
      k.box((a + b) / 2, 0.1, 0.1, b - a, 1.9, 0.24, mould)
    }
    for (const v of [4.1, 0.75])
      buttress(
        k,
        -v,
        0.8,
        foot,
        [
          [5.4, 1],
          [11.2, 0.6],
        ],
        stone,
        mould,
        1.3
      )
  })
  // Street gable with the great window over the door
  west(k, 0, () => {
    const great: Arch = { x: -mid, w: 5.3, sill: 6.7, spring: 11.3, apex: 15.8 }
    const door: Arch = { x: -mid, w: 2.7, sill: 0.05, spring: 2.5, apex: 4.3 }
    plate(k, gable(-mid, 4.8, 15.3, 21.2), [windowHole(great, 0.3), portalHole(door)], 0, stone)
    pointedWindow(k, great, greatTracery(great), dressed, { depth: 0.5, drop: 0.3 })
    portal(k, door, 6.6)
    coping(k, -mid, 4.8, 15.3, 21.2, 1.3)
    figure(k, -mid, 17.2, 2.2)
    for (const s of both) {
      for (const [x, y, h] of [
        [1.05, 16.7, 1.6],
        [1.9, 16.3, 1.25],
        [2.7, 15.7, 1.1],
      ])
        figure(k, -mid + s * x, y, h)
      figure(k, -mid + s * 3, 4.6, 1.2)
      string(k, -mid + s * 2.5, -mid + s * 4, 6.2)
      k.box(-mid + s * 3.05, 0.1, 0.08, 1.7, 1.9, 0.2, mould)
    }
  })
  for (const v of [mid - 4.95, mid + 4.95]) {
    const at: Pt = [0.05, -v]
    taper(k, at, [foot, 12.9], [0.95, 0.95], stone)
    for (const y of [1, 6.2, 9.7]) taper(k, at, [y, y + 0.22], [1.06, 1.02], mould)
    taper(k, at, [12.9, 13.2], [1.12, 1.12], mould)
    taper(k, at, [13.2, 15.3], [0.68, 0.68], dark)
    sidesOf(k, at, 1, [0, 1, 2, 3, 4, 5, 6, 7], () => k.box(-0.38, 14.25, -0.08, 0.17, 2.1, 0.17, stone))
    taper(k, at, [15.3, 15.6], [1.15, 1.15], mould)
    taper(k, at, [15.6, 18.3], [1.08, 0.04], mould)
    west(k, 0.05, () => cross(k, -v, 18.2, 0, 0.8))
  }
  // Gabled end away from the junction, and the inner wall over the aisles
  const half = (ante.to - ante.from) / 2,
    x = ante.from + half
  south(k, 0.3, () => {
    wall(k, gable(x, half, ante.eaves, ante.ridge + 0.4), [[{ x, w: 3, sill: 5.6, spring: 9.6, apex: 12 }, 3]])
    coping(k, x, half, ante.eaves, ante.ridge + 0.4)
    string(k, ante.from, ante.to, 5)
    for (const s of both)
      buttress(
        k,
        x + s * (half - 0.4),
        0.8,
        foot,
        [
          [5, 1],
          [11, 0.6],
        ],
        stone,
        mould,
        1.3
      )
  })
  east(k, ante.to, () => {
    plate(k, slab(0.3, 8.4, foot, ante.eaves), [], 0, stone)
    plate(k, slab(17.5, 20.8, 5, ante.eaves), [], 0, stone)
  })
  roof(k, [0.3, 20.9], x, half + 0.1, ante.eaves - 0.05, ante.ridge, false)
  // Low chapel in the corner behind it
  part(k, { at: [ante.to, 12.5, 0.6, 4.7], foot, top: 5.6, wall: stone, roof: false, left: false, back: false })
  tileSlope(k, [12.6, 5.6, -0.5], [12.6, 5.6, -4.7], [ante.to, 9, -4.7], [ante.to, 9, -0.5], tile)
}

function naveSides(k: Kit) {
  const bay = (nave.to - nave.from) / 4
  const middles = [0, 1, 2, 3].map((i) => nave.from + (i + 0.5) * bay)
  const { half, eaves } = nave
  const sides = [
    { turn: south, s: 1, wall: mid - half, outer: 4.6, from: 12.5, low: 7.2, apex: 6.1 },
    { turn: north, s: -1, wall: mid + half, outer: 22.3, from: 11.6, low: 5.7, apex: 5.1 },
  ]
  for (const { turn, s, wall: v, outer, from, low, apex } of sides) {
    const span = (a: number, b: number): Vec2 => (s > 0 ? [a, b] : [-b, -a])
    turn(k, v, () => {
      const [a, b] = span(nave.from, nave.to)
      wall(
        k,
        slab(a, b, low + 1, eaves),
        middles.map((x): Win => [{ x: s * x, w: 2.5, sill: 11.6, spring: 13.3, apex: 15 }, 3])
      )
      k.box((a + b) / 2, eaves + 0.05, 0.05, b - a, 0.4, 0.3, mould)
      for (let i = 1; i < 4; i++) k.box(s * (nave.from + i * bay), 13.2, 0.12, 0.6, 4.6, 0.3, stone)
    })
    turn(k, outer, () => {
      const [a, b] = span(from, cross0.x - cross0.half + 0.1)
      wall(
        k,
        slab(a, b, foot, low),
        middles.slice(1).map((x): Win => [{ x: s * x, w: 2.3, sill: 2.4, spring: apex - 1.4, apex }, 3]),
        [],
        s < 0
      )
      pierced(k, a, b, low, 0.7)
      k.box((a + b) / 2, 0.1, 0.1, b - a, 1.8, 0.24, mould)
      for (let i = 1; i < 4; i++)
        buttress(
          k,
          s * (nave.from + i * bay),
          0.75,
          foot,
          [
            [2.6, 1],
            [low - 0.6, 0.6],
          ],
          stone,
          mould,
          0.9
        )
    })
    const [p, q] = s > 0 ? [ante.to, nave.to + 0.5] : [nave.to + 0.5, ante.to]
    const top = s > 0 ? 11 : 10.3
    tileSlope(k, [p, low + 0.1, -outer], [q, low + 0.1, -outer], [q, top, -v], [p, top, -v], tile)
  }
  roof(k, [0.2, 29], mid, half + 0.2, eaves, nave.ridge)
}

function crossing(k: Kit) {
  const { x, half, near, far, eaves, ridge } = cross0
  for (const [turn, v, s] of [
    [north, far, -1],
    [south, near, 1],
  ] as const)
    turn(k, v, () => {
      const c = s * x
      wall(k, gable(c, half, eaves, ridge + 0.5), [], [roseHole(c, 10.7, 2.45)])
      rose(k, c, 10.7, 2.45)
      plate(k, archRing({ x: c, w: 0.8, sill: 17, spring: 17.7, apex: 18.6 }), [], 0.02, dark)
      coping(k, c, half, eaves, ridge + 0.5)
      for (const y of [1, 6.9, 15.4]) string(k, c - half, c + half, y)
      for (const t of both)
        buttress(
          k,
          c + t * (half - 0.45),
          0.95,
          foot,
          [
            [6.9, 1.25],
            [13.6, 0.75],
          ],
          stone,
          mould,
          1.6
        )
    })
  for (const [a, b] of [
    [near, mid - nave.half],
    [mid + nave.half, far],
  ]) {
    west(k, x - half, () => plate(k, slab(-b, -a, foot, eaves), [], 0, stone))
    east(k, x + half, () => plate(k, slab(a, b, foot, eaves), [], 0, stone))
  }
  roof(k, [near - 0.05, far + 0.05], x, half + 0.15, eaves, ridge, false)

  // Lantern
  const { half: r, top } = lantern
  for (let i = 0; i < 4; i++)
    k.at(x, 0, -mid, (i * Math.PI) / 2, () =>
      k.at(0, 0, r, 0, () => {
        wall(
          k,
          slab(-r, r, 15, top),
          both.map((s): Win => [{ x: s * 1.95, w: 2.1, sill: 21.7, spring: 24.9, apex: 27.1 }, 2])
        )
        for (const y of [21, top]) string(k, -r, r, y, 0.18, 0.24)
        crenels(k, -r, r, top + 0.1, 5)
        k.box(0, 24.4, 0.14, 0.5, 6.6, 0.28, stone)
        pinnacle(k, 0, top + 0.6, -0.1, 0.45, 3)
      })
    )
  deck(
    k,
    [
      [x - r, -mid + r],
      [x + r, -mid + r],
      [x + r, -mid - r],
      [x - r, -mid - r],
    ].map(([a, b]): Vec2 => [a, b]),
    28.3,
    lead
  )
  // The stair turret at the corner towards the apse and the rectory is the tallest.
  for (const s of both)
    for (const t of both) {
      const at: Pt = [x + s * r, t * r - mid],
        tall = s > 0 && t > 0 ? 3 : 0
      taper(k, at, [15, top + 1.5 + tall], [0.85, 0.85], stone)
      for (const y of [21, top]) taper(k, at, [y - 0.1, y + 0.14], [0.98, 0.98], mould)
      taper(k, at, [top + 1.5 + tall, top + 1.75 + tall], [1, 1], mould)
      pinnacle(k, at[0], top + 1.6 + tall, at[1], 0.6, 3.6)
    }
}

function eastEnd(k: Kit) {
  const { x, r } = apse,
    { eaves } = nave
  const ring = Array.from({ length: 6 }, (_, i): Vec2 => {
    const t = Math.PI / 2 - (i * Math.PI) / 5
    return [x + r * Math.cos(t), r * Math.sin(t) - mid]
  })
  const window = (c: number, w = 1.6): Win => [{ x: c, w, sill: 7.6, spring: 11.9, apex: 14 }, 2]
  const [near, far] = [mid - r, mid + r]
  south(k, near, () => {
    wall(k, slab(37.5, x, foot, eaves), [window(44.6)])
    k.box(42, eaves + 0.05, 0.05, 9.2, 0.4, 0.3, mould)
  })
  north(k, far, () => {
    wall(k, slab(-x, -37.5, foot, eaves), [window(-44.4)])
    k.box(-42, eaves + 0.05, 0.05, 9.2, 0.4, 0.3, mould)
    string(k, -x, -42, 6.9)
  })
  for (let i = 0; i < 5; i++) {
    face(k, ring[i], ring[i + 1], (w) => {
      wall(k, slab(0, w, foot, eaves), [window(w / 2, 1.5)])
      k.box(w / 2, eaves + 0.05, 0.05, w + 0.1, 0.4, 0.3, mould)
      string(k, 0, w, 6.9)
      k.box(w / 2, 0.1, 0.08, w, 1.8, 0.2, mould)
    })
    const [a, b] = [ring[i], ring[i + 1]]
    sheet(
      k,
      [
        [a[0], eaves + 0.2, a[1]],
        [b[0], eaves + 0.2, b[1]],
        [x, nave.ridge - 0.4, -mid],
      ],
      tile
    )
  }
  ring.forEach(([u, z], i) =>
    k.at(u, 0, z, (i * Math.PI) / 5, () =>
      buttress(
        k,
        0,
        0.75,
        foot,
        [
          [6.9, 1.3],
          [13, 0.8],
        ],
        stone,
        mould,
        1.4
      )
    )
  )
  roof(k, [37.5, x], mid, r + 0.1, eaves + 0.2, nave.ridge - 0.4)

  // Chapel towards Hills Road, under a tiled roof hipped at its end
  const c = { from: 37.5, to: 42.1, near: 18.6, far: 26.3, eaves: 5.3, top: 10.4 }
  north(k, c.far, () => {
    wall(
      k,
      slab(-c.to, -c.from, foot, c.eaves),
      [38.8, 40.9].map((u): Win => [{ x: -u, w: 1.35, sill: 1.9, spring: 3.4, apex: 4.7 }, 2]),
      [],
      true
    )
    pierced(k, -c.to, -c.from, c.eaves, 0.6)
    buttress(k, -c.to + 0.35, 0.7, foot, [[4, 0.9]], stone, mould, 0.9)
  })
  east(k, c.to, () => {
    wall(
      k,
      slab(c.near - 1, c.far, foot, c.eaves),
      [20.6, 24.1].map((v): Win => [{ x: v, w: 1.7, sill: 1.9, spring: 3.3, apex: 4.8 }, 2]),
      [],
      true
    )
    pierced(k, c.near - 1, c.far, c.eaves, 0.6)
    for (const v of [22.35, c.far - 0.35]) buttress(k, v, 0.7, foot, [[4, 0.9]], stone, mould, 0.9)
  })
  tileSlope(
    k,
    [c.to, 5.5, -c.near + 1],
    [c.to, 5.5, -c.far],
    [c.from, c.top, -c.far + 2.8],
    [c.from, c.top, -c.near + 1],
    tile
  )
  sheet(
    k,
    [
      [c.to, 5.5, -c.far],
      [c.from, 5.5, -c.far],
      [c.from, c.top, -c.far + 2.8],
    ],
    tile
  )

  // Aisle and sacristy towards the rectory
  south(k, 4.8, () => plate(k, slab(c.from, 45.6, 5, 7.6), [], 0, stone))
  east(k, 45.6, () =>
    plate(
      k,
      [
        [4.8, foot],
        [near, foot],
        [near, 12.3],
        [4.8, 7.6],
      ],
      [],
      0,
      stone
    )
  )
  tileSlope(k, [c.from, 7.6, -4.7], [45.7, 7.6, -4.7], [45.7, 12.3, -near], [c.from, 12.3, -near], tile)
  const look = { across: 3, bars: [0.6], frame: mould, glass: dressed.glass, sill: mould }
  const lights = (n: number) => (w: number) => ({
    holes: Array.from({ length: n }, (_, i) => ({
      x: ((i + 0.5) * w) / n,
      w: 1.7,
      sill: 1.5,
      head: 3.7,
      depth: 0.2,
    })),
    look,
  })
  const low = { foot, top: 5.4, wall: stone, coping: mould, lining: mould, roof: lead }
  part(k, { ...low, at: [36.2, 41.5, -9.1, 0.3], front: lights(2), right: lights(2), left: lights(3) })
  part(k, { ...low, at: [41.5, 45.6, -4.9, 4.8], front: lights(1), right: lights(3), left: false, back: false })
}

function spireTower(k: Kit) {
  const { x, v, half: r } = tower
  const stages = [
    { from: foot, top: 14.9, out: 1.1, cap: 1.9 },
    { from: 14.9, top: 21.9, out: 0.75, cap: 1.7 },
    { from: 21.9, top: 32.6, out: 0.42, cap: 1.2 },
  ]
  k.at(x, 0, -v, 0, () => {
    for (let i = 0; i < 4; i++)
      k.at(0, 0, 0, (i * Math.PI) / 2, () =>
        k.at(0, 0, r, 0, () => {
          const [joined, road, street] = [i === 0, i === 2, i === 3]
          const door: Arch = { x: 0, w: 1.9, sill: 0.05, spring: 2.6, apex: 4.2 }
          const slit: Arch = { x: 0, w: 0.75, sill: 16.2, spring: 18.3, apex: 19 }
          const low: Win[] = street ? [[{ x: -0.2, w: 1, sill: 2.4, spring: 4.4, apex: 5.4 }, 1]] : []
          if (!joined) wall(k, slab(-r, r, foot, 14.9), low, road ? [portalHole(door)] : [])
          else plate(k, slab(-r, r, 8, 14.9), [], 0, stone)
          if (road) portal(k, door, 6.4)
          if (street) for (const y of [4.6, 7.6, 10.6]) k.box(-2.15, y, 0.01, 0.24, 1.3, 0.03, dark)
          plate(k, slab(-r, r, 14.9, 20), [windowHole(slit)], 0, stone)
          pointedWindow(k, slit, undefined, dressed)
          plate(k, archRing(slit), [], -0.34, dark)
          // Sunk grid under the bells
          plate(k, slab(-2.6, 2.6, 20.2, 22.1), [], 0.015, dark)
          for (let n = 0; n <= 9; n++) k.box(-2.6 + n * 0.578, 21.15, 0.03, 0.13, 1.95, 0.06, mould)
          for (const y of [20.2, 21.15, 22.05]) k.box(0, y, 0.032, 5.3, 0.11, 0.064, mould)
          const bells = both.map((s): Arch => ({ x: s * 1.28, w: 1.65, sill: 23.6, spring: 29.7, apex: 32 }))
          plate(
            k,
            slab(-r, r, 20, 34.2),
            bells.map((a) => archRing(a, 0.15, 0.3)),
            0,
            stone
          )
          for (const a of bells) belfry(k, a, 27.2)
          k.box(0, 27.6, 0.12, 0.34, 8.8, 0.24, stone)
          for (const y of [14.9, 23, 34.1]) string(k, -r, r, y, 0.2, 0.26)
          // Plinth, broken for the door
          const gap = road ? 1.95 : 0
          if (!joined) for (const s of both) k.box((s * (r + gap)) / 2, 0.2, 0.12, r - gap, 2.1, 0.28, mould)
          for (let n = 0; n < 6; n++) k.box(-3 + n * 1.2, 33.75, 0.09, 0.36, 0.3, 0.2, mould)
          pierced(k, -r, r, 34.3, 1.15)
          for (const s of both)
            for (const { from, top, out, cap } of stages)
              if (!joined || from > 14) buttress(k, s * (r - 0.55), 1.05, from, [[top, out]], stone, mould, cap)
        })
      )
    for (const s of both)
      for (const t of both) {
        pinnacle(k, s * (r + 0.15), 33.2, t * (r + 0.15), 0.62, 4.2)
        // Turrets at the foot of the spire
        k.box(s * 2.55, 37.6, t * 2.55, 1.35, 5, 1.35, stone)
        k.box(s * 2.55, 40.1, t * 2.55, 1.6, 0.2, 1.6, mould)
        pinnacle(k, s * 2.55, 40.1, t * 2.55, 0.85, 4.2)
      }
    // Spire, with a gabled light towards each side
    taper(k, [0, 0], [34.6, 64.3], [3.35, 0.07], stone)
    for (const y of [46.5, 54.5]) {
      const at = (h: number) => 3.35 - ((h - 34.6) * 3.28) / 29.7
      taper(k, [0, 0], [y, y + 0.3], [at(y) + 0.07, at(y + 0.3) + 0.07], mould)
    }
    k.rod(0, 64, 0, 0, 65.4, 0, 0.05, dark, 6)
    k.box(0, 65, 0, 0.6, 0.07, 0.07, dark)
    for (let i = 0; i < 4; i++)
      k.at(0, 0, 0, (i * Math.PI) / 2, () => {
        k.box(0, 38.2, 2.35, 1.3, 5.4, 1.1, stone)
        k.at(0, 0, 2.9, 0, () => {
          plate(k, archRing({ x: 0, w: 0.7, sill: 36.6, spring: 39.3, apex: 40.3 }), [], 0.015, dark)
          k.box(0, 38.2, 0.03, 0.1, 3, 0.05, mould)
          plate(
            k,
            [
              [-0.75, 40.9],
              [0.75, 40.9],
              [0, 42.7],
            ],
            [],
            0.01,
            stone
          )
        })
        for (const s of both)
          k.at(s * 0.4, 41.8, 2.1, 0, () => k.box(0, 0, 0, 0.12, 2.05, 1.75, mould, 0, 0, s * 0.4))
      })
    k.at(0, 0, 0, Math.PI, () => clock(k, 2.55, 22.7, r))
  })
}

/** Tiled octagon in the angle between the tower and the aisle. */
function baptistery(k: Kit) {
  const r = 2.45,
    seen = [1, 2, 3, 4, 5]
  taper(k, octagon, [foot, 1.1], [r + 0.12, r + 0.12], mould)
  sidesOf(k, octagon, r, seen, () => {
    const w = r * Math.sin(Math.PI / 8)
    wall(k, slab(-w, w, foot, 8.4), [[{ x: 0, w: 1.05, sill: 3.4, spring: 5.9, apex: 7 }, 2]], [], true)
    string(k, -w, w, 2.9)
  })
  taper(k, octagon, [foot, 8.4], [r - 0.02, r - 0.02], stone, { skip: seen })
  taper(k, octagon, [8.3, 8.7], [r + 0.2, r + 0.2], mould)
  taper(k, octagon, [8.7, 13.8], [r + 0.15, 0.04], tile)
  k.box(octagon[0], 13.9, octagon[1], 0.2, 0.5, 0.2, mould)
}

const model: BuildingDetail = {
  id: 'w33167535',
  name: 'Church of Our Lady and the English Martyrs',
  aliases: ['OLEM', 'Our Lady and the English Martyrs', 'Catholic Church, Hyde Park Corner'],
  view: [662, 536, 667, 566, 14],
  wall: stone,
  roof: tile,
  eaves: 15.6,
  roofRise: 0,
  mass(k, site) {
    if (site.points.length !== 26) return false
    fronted(k, site, 25, () => {
      westFront(k)
      naveSides(k)
      crossing(k)
      eastEnd(k)
      spireTower(k)
      baptistery(k)
    })
    return true
  },
}
export default model
