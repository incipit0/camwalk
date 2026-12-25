import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  at,
  back,
  block,
  box,
  brick,
  dark,
  deck,
  end,
  face,
  foot,
  front,
  grid,
  hung,
  paver,
  rib,
  runs,
  shade,
  slope,
  tile,
  tiles,
  upper,
  whole,
  type Run,
} from './robinsonParts'
import type { P3 } from './placeParts'
import { level, quad } from './wychfieldParts'

// The student range between the courts and the garden. It bends three times
// round the garden with one section throughout: two terraces step up from the
// court, a pantiled roof climbs to the garden and balconies step back down.
// Heights are from the lidar survey of December 2019, floors and the rhythm of
// the bays from the sections, plans and photographs in the Architects' Journal
// of 5 August 1981. The size of each window is estimated.
export const range = runs([
  [-932.09, -76.98],
  [-866.08, -62.73],
  [-829.12, -89.74],
  [-822.97, -168.76],
  [-834.82, -184.25],
])
const [herschel, court, long, high] = range
/** Distances in from the wall of the court. */
const terrace = 1.8,
  eaves = 4,
  ridge = 12.4,
  balcony = 13.4,
  oriel = 14.4
export const gardenWall = 14.6
const low = 14.4,
  top = 18.1,
  bend = 14.2,
  turret = 3.3
const roofAt = (v: number) => low + ((top - low) * (v - eaves)) / (ridge - eaves)

/** The straight of a run between its stair turrets. */
const straight = (r: Run, i: number): Vec2 => [
  i ? r.from * gardenWall + turret : 6.2,
  r.length - r.to * gardenWall - (i < 3 ? turret : 1.2),
]
const bays = ([a, b]: Vec2) => Math.round((b - a) / 4.4)

/** Tiled top storey on the garden, with a triangular recess in each bay that notches the roof. */
function topStorey(k: Kit, r: Run, part: Vec2) {
  const n = bays(part),
    bay = (part[1] - part[0]) / n,
    deep = 0.85,
    wide = bay - 2 * deep,
    neck = ridge - deep
  slope(k, r, part, [eaves - 0.25, roofAt(eaves - 0.25)], [neck, roofAt(neck)])
  const p = (x: number, v: number): P3 => {
    const [X, Z] = at(r, part[1] - x, v)
    return [X, roofAt(v), Z]
  }
  for (let i = 0; i < n; i++) {
    const x = i * bay
    tiles(k, [p(x + wide + deep, neck), p(x, neck), p(x, ridge), p(x + wide, ridge)])
    tiles(k, [p(x + bay, neck), p(x + wide + deep, neck), p(x + bay, ridge)])
  }
  back(k, r, ridge, part, () => {
    for (let i = 0; i < n; i++) {
      const x = i * bay,
        y = bend - 0.4
      quad(k, x, x + wide, y, top, 0, hung)
      grid(k, x + wide / 2 - 1.05, 15.3, [3, 1], 0.7, { tall: 0.95 })
      for (const [l, z, m, q] of [
        [x + wide, 0, x + wide + deep, -deep],
        [x + wide + deep, -deep, x + bay, 0],
      ]) {
        const s = deep * Math.SQRT2
        k.tri([l, y, z], [m, y, q], [m, top, q], hung, [
          [0, 0],
          [s, 0],
          [s, top - y],
        ])
        k.tri([l, y, z], [m, top, q], [l, top, z], hung, [
          [0, 0],
          [s, top - y],
          [0, top - y],
        ])
      }
    }
  })
}

type Lower = [from: number, to: number, kind: 'arcade' | 'restaurant' | 'plain']
function gardenSide(k: Kit, r: Run, part: Vec2, lower: Lower[]) {
  const n = bays(part),
    bay = (part[1] - part[0]) / n
  back(k, r, ridge, whole(r, ridge), (w) => quad(k, 0, w, 11.4, bend, 0, brick))
  back(k, r, balcony, whole(r, balcony), (w) => quad(k, 0, w, upper, 12.35, 0, brick))
  const [a, b] = [whole(r, ridge), whole(r, balcony)]
  level(k, [at(r, a[1], ridge), at(r, a[0], ridge), at(r, b[0], balcony), at(r, b[1], balcony)], 11.5, paver)
  const c = whole(r, gardenWall)
  level(
    k,
    [at(r, b[1], balcony), at(r, b[0], balcony), at(r, c[0], gardenWall), at(r, c[1], gardenWall)],
    upper,
    paver
  )
  back(k, r, balcony, part, () => {
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * bay
      if (i % 2) {
        // A study projects over the walkway on two ribs, with a balcony on its roof.
        for (const s of [-1, 1]) rib(k, x + s * 1.35, upper, 8.5, 0.3)
        grid(k, x - 0.85, 6.1, [2, 2], 0.85, { tall: 1.1 })
        k.at(0, 0, oriel - balcony, 0, () => {
          quad(k, x - 1.6, x + 1.6, 8.5, 12.35, 0, brick)
          grid(k, x - 1.05, 9.7, [3, 1], 0.7, { tall: 0.95 })
        })
        for (const s of [-1, 1])
          k.at(x + s * 1.6, 0, (oriel - balcony) / 2, (s * Math.PI) / 2, () =>
            quad(k, -0.5, 0.5, 8.5, 12.35, 0, brick)
          )
        for (const y of [8.5, 11.5]) flat(k, x - 1.6, x + 1.6, 0, 1, y)
        grid(k, x - 0.85, 12.0, [2, 1], 0.85, { z: ridge - balcony + 0.02, tall: 1.9 })
      } else {
        grid(k, x - 1.6, 6.9, [2, 1], 0.7)
        grid(k, x - 1.05, 9.7, [3, 1], 0.7, { tall: 0.95 })
        // The bays between are full height, with the balcony recessed on either side.
        quad(k, x - 1.6, x + 1.6, 12.35, bend, 0, brick)
        for (const s of [-1, 1])
          k.at(x + s * 1.6, 0, (ridge - balcony) / 2, (s * Math.PI) / 2, () =>
            quad(k, -0.5, 0.5, 11.5, bend, 0, brick)
          )
        flat(k, x - 1.6, x + 1.6, ridge - balcony, 0, bend)
        grid(k, x - 1.05, 12.6, [3, 1], 0.7, { tall: 0.95 })
      }
    }
  })
  for (const [from, to, kind] of lower)
    back(k, r, gardenWall, [from, to], (w) => {
      const m = Math.round(w / (kind === 'restaurant' ? 2.45 : 2.2)),
        step = w / m
      quad(k, 0, w, kind === 'plain' ? upper : foot, upper + 0.95, 0, brick)
      k.box(w / 2, upper + 1, -0.05, w, 0.12, 0.34, shade)
      if (kind === 'plain') return
      for (let i = 0; i <= m; i++) rib(k, i * step, foot, 6.5, 0.26)
      for (let i = 0; i < m; i++) {
        const x = i * step + 0.32,
          X = (i + 1) * step - 0.32
        if (kind === 'restaurant') {
          grid(k, x, -0.5, [2, 1], (X - x) / 2, { tall: 2.3 })
          quad(k, x, X, 1.9, 2.5, 0.03, dark)
          grid(k, x, 3.5, [2, 1], (X - x) / 2, { tall: 1.5 })
        } else {
          // An open passage runs behind the piers at the level of the courts.
          quad(k, x, X, 3.5, 5.6, 0.02, dark)
          k.box((x + X) / 2, 3.42, 0.04, X - x, 0.14, 0.16, shade)
          if (i % 4 === 1) grid(k, x + 0.2, 0.5, [2, 1], 0.6)
          if (i % 8 === 4) {
            quad(k, x + 0.2, X - 0.2, foot, 1.55, 0.03, 'matte:#5a3b2c')
            quad(k, x + 0.4, X - 0.4, 0.2, 1.3, 0.05, 'glass:#5d6a70')
          }
        }
      }
    })
}

function flat(k: Kit, l: number, r: number, z: number, Z: number, y: number) {
  k.tri([l, y, z], [l, y, Z], [r, y, Z], brick)
  k.tri([l, y, z], [r, y, Z], [r, y, z], brick)
}

function courtSide(k: Kit, r: Run, part: Vec2, floor: number) {
  const n = bays(part),
    bay = (part[1] - part[0]) / n
  const [a, b, c] = [whole(r, 0), whole(r, terrace), whole(r, eaves)]
  if (floor < upper) {
    front(k, r, 0, a, (w) => {
      quad(k, 0, w, floor, upper + 0.95, 0, brick)
      k.box(w / 2, upper + 1, -0.05, w, 0.12, 0.34, shade)
    })
    level(k, [at(r, a[0], 0), at(r, a[1], 0), at(r, b[1], terrace), at(r, b[0], terrace)], upper, paver)
    front(k, r, 0, part, () => {
      for (let i = 0; i < 2 * n; i++) {
        const x = (i * bay) / 2
        rib(k, x, floor, 6.3)
        if (i % 4 !== 3)
          quad(k, x + 0.42, x + bay / 2 - 0.42, floor, 5, 0.02, i % 4 === 1 ? 'glass:#3b474e' : dark)
      }
    })
  }
  front(k, r, terrace, b, (w) => quad(k, 0, w, upper, 9.5, 0, brick))
  level(k, [at(r, b[0], terrace), at(r, b[1], terrace), at(r, c[1], eaves), at(r, c[0], eaves)], 8.6, paver)
  front(k, r, terrace, part, () => {
    for (let i = 0; i < 2 * n; i++) {
      const x = (i * bay) / 2
      rib(k, x, upper, 8.9)
      if (i % 2) grid(k, x + 0.38, upper + 0.05, [2, 1], (bay / 2 - 0.76) / 2, { tall: 2.2 })
    }
  })
  front(k, r, eaves, c, (w) => quad(k, 0, w, 8.6, bend, 0, brick))
  front(k, r, eaves, part, (w) => {
    quad(k, 0, w, bend, low, 0, brick)
    k.box(w / 2, low - 0.12, 0.28, w, 0.12, 0.14, 'metal:#5b4a42')
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * bay
      if (i % 2) {
        grid(k, x - 1.05, 9.6, [3, 1], 0.7, { tall: 0.95 })
        grid(k, x - 0.7, 12.5, [2, 1], 0.7)
        continue
      }
      // Pairs of rooms step out over the terrace. Their roofs are balconies.
      const [l, X] = [x - 1.5, x + 1.5]
      quad(k, l, X, 8.6, 12.4, 1.3, brick)
      grid(k, x - 1.05, 9.7, [3, 1], 0.7, { z: 1.32, tall: 0.95 })
      for (const s of [-1, 1])
        k.at(x + s * 1.5, 0, 0.65, (s * Math.PI) / 2, () => quad(k, -0.65, 0.65, 8.6, 12.4, 0, brick))
      flat(k, l, X, 0, 1.3, 11.5)
      grid(k, x - 1.05, 11.6, [3, 1], 0.7, { tall: 2 })
    }
  })
}

const rooflights = (k: Kit, r: Run, [a, b]: Vec2, panels: boolean) => {
  const lift = (v: number): Vec2 => [v, roofAt(v) + 0.06]
  if (panels) for (const v of [5, 9.6]) slope(k, r, [a + 2, b - 2], lift(v), lift(v + 1.1), 'glass:#28313f')
  for (let i = 0, n = bays([a, b]); i < n; i++) {
    const u = a + ((i + 0.3) * (b - a)) / n
    slope(k, r, [u, u + 0.8], lift(7.4), lift(8.3), 'glass:#8fa0a8')
    if (i % 2) slope(k, r, [u + 1.5, u + 2.3], lift(8.6), lift(9.3), 'glass:#8fa0a8')
  }
}

export function* paintRange(k: Kit) {
  const lowers: Lower[][] = [
    [[0, whole(herschel, gardenWall)[1], 'arcade']],
    [[...whole(court, gardenWall), 'plain']],
    [
      [whole(long, gardenWall)[0], 40.6, 'plain'],
      [40.6, whole(long, gardenWall)[1], 'restaurant'],
    ],
    [[...whole(high, gardenWall), 'arcade']],
  ]
  for (const [i, r] of range.entries()) {
    const part = straight(r, i)
    topStorey(k, r, part)
    gardenSide(k, r, part, lowers[i])
    yield
    courtSide(k, r, part, i < 3 ? deck : upper)
    if (i < 3) rooflights(k, r, part, i < 2)
    // Stair turrets close each straight. Their roofs stand level with the ridge.
    if (i)
      block(
        k,
        box(r, [part[0] - turret, part[0]], [eaves + 0.6, ridge - 0.4]),
        bend - 0.3,
        i === 3 ? 16.4 : 18.4
      )
    if (i < 3) block(k, box(r, [part[1], part[1] + turret], [eaves + 0.6, ridge - 0.4]), bend - 0.3, 18.4)
    // Beyond them the roof is flat round the bend.
    const next = range[i + 1]
    if (next) {
      const from = part[1],
        to = straight(next, i + 1)[0]
      const middle = (v: number) => at(r, whole(r, v)[1], v)
      level(
        k,
        [at(r, from, eaves), middle(eaves), middle(ridge), at(r, from, ridge)],
        bend - 0.3,
        'matte:#a39a91'
      )
      level(
        k,
        [middle(eaves), at(next, to, eaves), at(next, to, ridge), middle(ridge)],
        bend - 0.3,
        'matte:#a39a91'
      )
    }
    yield
  }
  // West end on Herschel Court, with its hexagonal stair tower.
  const section = (garden: number, first: number): Vec2[] => [
    [first, foot],
    [first, 8.6],
    [eaves, 8.6],
    [eaves, low],
    [ridge, top],
    [ridge, bend],
    [balcony, bend],
    [balcony, upper],
    [garden, upper],
    [garden, foot],
  ]
  end(k, herschel, 6.2, section(gardenWall, terrace), false)
  block(k, box(herschel, [0, 6.2], [0, gardenWall]), foot, upper + 0.95, {
    roof: paver,
    rim: 0.95,
    open: [0, 1, 2],
  })
  block(k, box(herschel, [2.2, 6.2], [terrace, balcony]), upper, 11.6, { roof: paver, open: [1] })
  block(k, hexagon(at(herschel, 4.2, 6.6), 3.3), upper, 18.4)
  // North end above High Court, with a stair tower and a tall chimney at the corner of the garden.
  const last = high.length
  end(k, high, last - 1.2, section(gardenWall, terrace), true)
  block(k, box(high, [last - 1.2, last + 4.8], [0, 8.4]), foot, 8.6, { roof: paver })
  block(k, box(high, [last - 1.2, last + 3.6], [eaves - 0.5, 10]), 8, 16.4)
  block(k, box(high, [last + 2, last + 4.4], [8.4, 10.4]), foot, 18.5, { roof: dark })
}
const hexagon = ([x, z]: Vec2, r: number) =>
  Array.from(
    { length: 6 },
    (_, i): Vec2 => [x + r * Math.cos((i * Math.PI) / 3), z - r * Math.sin((i * Math.PI) / 3)]
  )

/** The low halls under the garden front: auditorium, common rooms and dining hall, with brick decks on top. */
const halls: Vec2[] = [
  [-840.2, -131.3],
  [-847.3, -128.9],
  [-848.8, -107.7],
  [-845.1, -103.5],
  [-847.2, -100.6],
  [-851, -98.2],
  [-859.9, -99.9],
  [-868.9, -93],
  [-869.8, -83.2],
  [-871, -82.3],
]
export function paintHalls(k: Kit) {
  const inner = [
    at(court, whole(court, gardenWall)[0], gardenWall),
    at(court, whole(court, gardenWall)[1], gardenWall),
    at(long, 40.6, gardenWall),
  ]
  level(k, [...halls, ...inner], upper, paver)
  halls.slice(1).forEach((b, i) =>
    face(k, halls[i], b, (w) => {
      quad(k, 0, w, foot, upper + 0.95, 0, brick)
      k.box(w / 2, upper + 1, -0.05, w, 0.12, 0.34, shade)
      const hall = i === 1,
        rooms = i === 3 || i === 4
      const n = Math.max(1, hall ? 8 : Math.round(w / 2.2)),
        step = w / n
      for (let j = 0; j <= n; j++) rib(k, j * step, foot, 6.5, hall ? 0.42 : 0.26)
      for (let j = 0; j < n; j++) {
        // Eight tall windows light the dining hall. The auditorium is blank.
        if (hall) grid(k, (j + 0.5) * step - 0.75, 2.7, [2, 1], 0.75, { tall: 2.9 })
        if (rooms) {
          grid(k, j * step + 0.35, -0.3, [2, 1], step / 2 - 0.35, { tall: 2.3 })
          grid(k, j * step + 0.35, 3.1, [2, 1], step / 2 - 0.35, { tall: 2.1 })
        }
      }
    })
  )
}
