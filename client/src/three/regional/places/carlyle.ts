import { terrainHeight } from '@camwalk/shared'
import type { Feature, Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { foundationLevel, wallProfile } from '../../foundations'
import { terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import {
  black,
  brown,
  deck,
  doorway,
  facing,
  glassOf,
  light,
  masonry,
  pale,
  pitched,
  plane,
  red,
  slate,
  stack,
  stone,
  tile,
  white,
  type Hole,
} from '../carlyleParts'
import { panel, sheet, type Point } from '../homeFinish'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { gardenWall, pave, shrub } from '../placeParts'
import { cars, forecourt, office, spurs, yaw } from './plans/carlyle'

// Grasmere Gardens, Holland Cottages and the ground round the offices.
//
// Grasmere Gardens: homes by Eric Lyons on the site of the Cambridge Scientific
// Instrument Company, begun in 1977, with additions by Cambridge Design of 1981
// (conservation area appraisal, June 2012). The garden front follows an agent's
// photograph: brown brick, blue frames and posts, a timber balcony all along the
// second floor, boarded stairs to the gardens and windows in a tiled roof.
// https://www.rightmove.co.uk/properties/173818484
// https://www.greatercambridgeplanning.org/media/1616/castle-and-victoria-road-conservation-area-appraisal-2012_with-addendum-2013.pdf
// The street front has no photograph. Its decks and stair towers follow four
// mapped strips which the survey found as high as the eaves.
//
// Holland Cottages: four of before 1886. The same appraisal lists gault brick, red
// bands, pointed red arches over the doors, the two in the middle side by side,
// two sashes with a stone mullion, timber bays on the first floor with a panel
// below them, moulded squares and a name stone. Sizes and colours follow the end
// of number 4 in https://www.rightmove.co.uk/properties/139443260 (September 2023).
//
// Eaves and ridges: Environment Agency 1 m lidar, 11 December 2019. Rear walls, the
// number of bays, the parking bays, cars, shrubs and wall heights are estimates.
const blue = '#5674a6',
  timber = '#b98a54',
  grey = '#8b8c88'

/** Height of the ground beside a wall over the floor of its building. */
const groundAt = (level: number, a: Vec2, b: Vec2, t: number) =>
  terrainHeight(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t) - level
/** The place `out` metres outside corner i of a run of walls, mitred at the bends. */
function outside(line: Vec2[], i: number, out: number): Vec2 {
  const turns = [i - 1, i].filter((j) => j >= 0 && j < line.length - 1).map((j) => yawOf(line[j], line[j + 1]))
  const mean = turns.reduce((s, y) => s + y, 0) / turns.length,
    far = out / Math.cos(turns[0] - mean)
  return [line[i][0] + Math.sin(mean) * far, line[i][1] + Math.cos(mean) * far]
}
const lerp = (a: Vec2, b: Vec2, t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

const crescent = region.buildings.find((b) => b.id === 'w890382554')!
const floors = [0.05, 2.65, 5.25],
  eaves = 7.9,
  ridge = 11.2
const plainDoor = (k: Kit, x: number, y: number, h = 2.1): Hole => ({
  x,
  y,
  w: 0.92,
  h,
  fill(z) {
    sheet(k, x - 0.46, x + 0.46, y, y + h, z, blue)
    sheet(k, x - 0.24, x + 0.24, y + h - 0.85, y + h - 0.3, z + 0.012, glassOf(1))
  },
})

/** The corners of an access deck, from the first one on the wall of the crescent. */
function deckCorners(site: Feature) {
  const from = length(site.points[0], site.points[1]) > 5 ? 0 : 7
  return site.points.map((_, i) => site.points[(i + from) % 8])
}
const galleries = ['w890382555', 'w890382556', 'w890382557', 'w890382558'].map((id) =>
  deckCorners(region.buildings.find((b) => b.id === id)!)
)
/** True where a door 0.92 m wide on an upper floor has a deck before it. */
const served = ([x, z]: Vec2) =>
  galleries.some(([a, b]) => {
    const w = length(a, b),
      [ux, uz] = [(b[0] - a[0]) / w, (b[1] - a[1]) / w],
      along = (x - a[0]) * ux + (z - a[1]) * uz
    return along > 0.6 && along < w - 0.6 && Math.abs((x - a[0]) * uz - (z - a[1]) * ux) < 1
  })

function terraces(k: Kit, site: Feature) {
  const p = site.points,
    level = foundationLevel(site)
  // Garden walls run from corner 0 to 4 and those at the street from 5 to 9.
  const crest = [0, 1, 2, 3, 4].map((i) => lerp(p[i], p[9 - i], 0.5))
  // Outer line of the balcony, mitred at the bends.
  const garden = p.slice(0, 5)
  const beside = (i: number, out: number) => outside(garden, i, out)
  const roof = (a: Vec2, b: Vec2, c: Vec2, d: Vec2) =>
    facing(k, a, b, (w) => {
      const local = ([x, z]: Vec2): Vec2 => {
        const [dx, dz] = [x - a[0], z - a[1]],
          [ux, uz] = [(b[0] - a[0]) / w, (b[1] - a[1]) / w]
        return [dx * ux + dz * uz, dx * -uz + dz * ux]
      }
      const [r, l] = [local(c), local(d)]
      const over = 0.3,
        slope = (ridge - eaves) / -((l[1] + r[1]) / 2),
        low = eaves - slope * over
      plane(k, [[0, low, over], [w, low, over], [r[0], ridge, r[1]], [l[0], ridge, l[1]]], tile) // prettier-ignore
      k.box(w / 2, low - 0.02, over + 0.03, w, 0.14, 0.09, black)
      k.box(w / 2, low + 0.03, over / 2, w, 0.03, over, white)
      const n = Math.round(w / 3.3)
      for (let i = 0; i < n; i++) {
        const x = ((i + 0.5) * w) / n
        const at = (u: number, back: number, up: number): Point => [x + u, eaves + slope * back + up, -back]
        for (const [half, s, S, up, tint] of [
          [0.62, 1.15, 2.5, 0.09, blue],
          [0.52, 1.27, 2.38, 0.11, glassOf(i)],
        ] as const) {
          const [q0, q1, q2, q3] = [at(-half, s, up), at(half, s, up), at(half, S, up), at(-half, S, up)]
          k.tri(q0, q1, q2, tint)
          k.tri(q0, q2, q3, tint)
        }
      }
    })
  for (let i = 0; i < 4; i++) {
    const [a, b] = [p[i], p[i + 1]],
      [c, d] = [p[8 - i], p[9 - i]]
    // Garden front.
    const { base } = wallProfile(a, b, level, -0.12)
    const [o, q] = [beside(i, 1.5), beside(i + 1, 1.5)],
      [v, t] = [beside(i, 1.75), beside(i + 1, 1.75)]
    facing(k, a, b, (w) => {
      const n = Math.round(w / 3.3),
        bay = w / n
      const frame = { frame: blue, lights: 2, rail: 0 }
      for (let j = 0; j < n; j++) {
        // Each bay is cut on its own, because the ground falls from one to the next.
        const holes: Hole[] = []
        const x = (j + 0.5) * bay,
          g = groundAt(level, a, b, (j + 0.5) / n)
        if (j % 2) holes.push(plainDoor(k, x + 0.6, g + 0.08))
        holes.push(light(k, j % 2 ? x - 0.65 : x + 0.2, g + 1, 1.15, 1.1, { ...frame, n: j }))
        holes.push(light(k, x + 0.25, floors[1] + 0.85, 1.6, 1.2, { ...frame, n: j + 2 }))
        holes.push(light(k, x - 0.7, floors[2] + 0.05, 0.95, 2.05, { frame: blue, rail: 0, n: j }))
        holes.push(light(k, x + 0.65, floors[2] + 0.95, 1.2, 1.15, { ...frame, n: j + 5 }))
        masonry(k, [j * bay, (j + 1) * bay], [base, eaves], brown, holes, 0.08)
        // Boarded side of a stair from the first floor to the garden.
        if (j % 2) continue
        const l = x - bay / 2 + 0.12,
          top = floors[1] + 0.1,
          r = l + 1.5,
          foot = g - 0.1
        for (const [z, s] of [
          [1.05, 1],
          [0.97, -1],
        ]) {
          const ring: Point[] = [[l, foot, z], [r, foot, z], [r, foot + 0.25, z], [l, top, z]] // prettier-ignore
          if (s < 0) ring.reverse()
          k.tri(ring[0], ring[1], ring[2], timber)
          k.tri(ring[0], ring[2], ring[3], timber)
        }
        k.tri([l, top, 1.05], [r, foot + 0.25, 1.05], [r, foot + 0.25, 0.05], grey)
        k.tri([l, top, 1.05], [r, foot + 0.25, 0.05], [l, top, 0.05], grey)
        k.at(l, 0, 0, -Math.PI / 2, () => sheet(k, 0.05, 1.05, foot, top, 0, timber))
      }
    })
    const raise = ([x, z]: Vec2, y: number): Point => [x, y, z]
    // Balcony and the pale canopy over it.
    for (const [m, r, y, Y, tint] of [
      [o, q, floors[2] - 0.02, floors[2] - 0.02, grey],
      [v, t, eaves - 0.12, eaves - 0.5, white],
    ] as const) {
      const up = [raise(a, y), raise(m, Y), raise(r, Y), raise(b, y)]
      const under = up.map(([x, h, z]): Point => [x, h - 0.12, z]).reverse()
      for (const f of [up, under]) {
        k.tri(f[0], f[1], f[2], tint)
        k.tri(f[0], f[2], f[3], tint)
      }
    }
    facing(k, v, t, (w) => k.box(w / 2, eaves - 0.56, 0, w, 0.14, 0.05, white))
    facing(k, o, q, (w) => {
      k.box(w / 2, floors[2] - 0.1, -0.02, w, 0.2, 0.06, timber)
      for (const y of [0.22, 0.44, 0.66, 0.88]) k.box(w / 2, floors[2] + y, -0.02, w, 0.15, 0.03, timber)
      k.box(w / 2, floors[2] + 1.02, -0.02, w, 0.05, 0.1, timber)
      const n = Math.round(length(a, b) / 3.3)
      for (let j = i ? 1 : 0; j <= n; j++) {
        const x = Math.max(0.08, Math.min(w - 0.08, (j / n) * w)),
          g = groundAt(level, o, q, j / n) - 0.1
        k.box(x, (g + eaves - 0.62) / 2, -0.1, 0.11, eaves - 0.62 - g, 0.11, blue)
        k.box(x, eaves - 0.75, -0.62, 0.07, 0.09, 1.25, blue, -0.35)
      }
    })
    // Street front behind the decks.
    const street = wallProfile(c, d, level, -0.12)
    facing(k, c, d, (w) => {
      const n = Math.round(w / 3.3),
        bay = w / n
      const holes: Hole[] = []
      for (let j = 0; j < n; j++) {
        const x = (j + 0.5) * bay,
          g = groundAt(level, c, d, (j + 0.5) / n)
        for (const y of [g + 0.08, floors[1], floors[2]]) {
          const door = y < 1.5 || served(lerp(c, d, (x - 0.75) / w))
          holes.push(
            door
              ? plainDoor(k, x - 0.75, y)
              : light(k, x - 0.75, y + 1, 1.05, 1.05, { frame: blue, lights: 2, rail: 0, n: j + 3 })
          )
          holes.push(light(k, x + 0.6, y + 1, 1.05, 1.05, { frame: blue, lights: 2, rail: 0, n: j }))
        }
      }
      // The joinery lies on the wall here, which keeps the long street side light.
      masonry(k, [0, w], [street.base, eaves], brown, holes, 0)
    })
    roof(a, b, crest[i + 1], crest[i])
    roof(c, d, crest[i], crest[i + 1])
  }
  // Gable ends.
  for (const [a, b] of [
    [p[4], p[5]],
    [p[9], p[0]],
  ]) {
    const { base } = wallProfile(a, b, level, -0.12)
    facing(k, a, b, (w) => {
      panel(k, 0, w, base, eaves, 0, brown)
      plane(k, [[0, eaves, 0], [w, eaves, 0], [w / 2, ridge, 0]], brown) // prettier-ignore
    })
  }
}

/** Access decks with a stair tower in front of one part of the crescent. */
function decks(k: Kit, site: Feature) {
  // The tower has corners 3 to 6.
  const p = deckCorners(site)
  const own = foundationLevel(site),
    up = foundationLevel(crescent) - own
  const strip = [p[0], p[1], p[2], p[7]]
  const raise = (y: number) => strip.map(([x, z]): Point => [x, y, z])
  for (const y of [floors[1], floors[2], eaves - 0.2]) {
    deck(k, strip, up + y, y < 7 ? grey : '#6b6c6a')
    const under = raise(up + y - 0.18).reverse()
    k.tri(under[0], under[1], under[2], white)
    k.tri(under[0], under[2], under[3], white)
  }
  facing(k, p[2], p[7], (w) => {
    const n = Math.round(w / 3.2)
    for (const y of [floors[1], floors[2], eaves - 0.2])
      k.box(w / 2, up + y - 0.09, -0.04, w, 0.2, 0.09, y < 7 ? timber : white)
    for (const y of [floors[1], floors[2]])
      for (const v of [0.24, 0.5, 0.76, 1]) k.box(w / 2, up + y + v, -0.05, w, 0.17, 0.03, timber)
    for (let j = 0; j <= n; j++) {
      const x = Math.max(0.07, Math.min(w - 0.07, (j / n) * w)),
        g = groundAt(own, p[2], p[7], j / n) - 0.1,
        top = up + eaves - 0.3
      k.box(x, (g + top) / 2, -0.12, 0.11, top - g, 0.11, blue)
    }
  })
  for (const [a, b] of [
    [p[1], p[2]],
    [p[7], p[0]],
  ])
    facing(k, a, b, (w) => {
      for (const y of [floors[1], floors[2]]) k.box(w / 2, up + y + 0.55, -0.03, w, 1, 0.04, timber)
    })
  const top = up + 8.45
  ;[
    [p[3], p[4]],
    [p[4], p[5]],
    [p[5], p[6]],
  ].forEach(([a, b], i) =>
    facing(k, a, b, (w) => {
      const base = Math.min(-0.12, groundAt(own, a, b, 0), groundAt(own, a, b, 1)) - 0.2
      const holes =
        i === 1
          ? [
              plainDoor(k, w / 2, groundAt(own, a, b, 0.5) + 0.06, 2.15),
              light(k, w / 2, up + floors[1] + 0.4, 0.8, 4.6, { frame: blue, rail: 0.5 }),
            ]
          : []
      masonry(k, [0, w], [base, top], brown, holes, 0.08)
      k.box(w / 2, top + 0.03, -0.1, w + 0.1, 0.1, 0.3, black)
    })
  )
  facing(k, p[6], p[3], (w) => panel(k, 0, w, up + eaves - 0.3, top, 0, brown))
  deck(k, [p[3], p[4], p[5], p[6]], top, '#6b6c6a')
}

function cottages(k: Kit, site: Feature) {
  const [r, s, a, b] = site.points,
    level = foundationLevel(site)
  const high = 5.6,
    crest = 7.9
  const paints = ['#6f2f2c', '#3a3d40', '#2f6a45', '#8fb8c4']
  facing(k, a, b, (w) => {
    const each = w / 4,
      { base } = wallProfile(a, b, level, -0.12)
    const holes: Hole[] = [],
      ends = [0, 1, 0, 1].map((right, i) => (right ? (i + 1) * each - 0.95 : i * each + 0.95))
    ends.forEach((x, i) => {
      const y = groundAt(level, a, b, x / w) + 0.32
      holes.push(doorway(k, x, y, 0.92, 2.06, paints[i], stone))
      // Second step down to the pavement.
      k.box(x, y - 0.22, 0.24, 1.15, 0.2, 0.62, '#bdb5a6')
      const mid = i % 2 ? i * each + 1.75 : (i + 1) * each - 1.75
      for (const u of [-0.47, 0.47])
        holes.push(light(k, mid + u, 1.02, 0.78, 1.35, { frame: white, n: i + u * 4 }))
      k.box(mid, 1.7, 0.02, 0.14, 1.36, 0.06, stone)
      k.box(mid, 0.96, 0.05, 1.9, 0.12, 0.16, stone)
      // Red triangle over the door on two stone blocks.
      const foot = y + 2.12,
        z = 0.035
      for (const t of [-1, 1]) {
        const outer: Vec2[] = [
          [x + t * 0.7, foot],
          [x + t * 0.42, foot],
          [x, foot + 0.36],
          [x, foot + 0.62],
        ]
        const ring = (t < 0 ? outer : [...outer].reverse()).map(([u, v]): Point => [u, v, z])
        plane(k, t < 0 ? ring : [ring[2], ring[3], ring[0], ring[1]], red)
        k.box(x + t * 0.6, foot - 0.05, 0.02, 0.28, 0.12, 0.07, stone)
      }
      // Timber bay on the first floor.
      const [half, out, low, head] = [1, 0.48, 3.05, high - 0.12]
      k.at(mid, 0, 0, 0, () => {
        const sides: [Vec2, Vec2, number][] = [
          [[-half, 0], [-half + 0.3, out], 1],
          [[-half + 0.3, out], [half - 0.3, out], 2],
          [[half - 0.3, out], [half, 0], 1],
        ] // prettier-ignore
        for (const [m, n, lights] of sides)
          facing(k, m, n, (l) => {
            sheet(k, 0, l, low, head, 0, white)
            sheet(k, 0.07, l - 0.07, low + 0.1, low + 0.6, 0.012, '#dcdad1')
            const size = (l - 0.06) / lights
            for (let j = 0; j < lights; j++) {
              const [u, U] = [0.03 + j * size + 0.05, 0.03 + (j + 1) * size - 0.05]
              sheet(k, u, U, low + 0.78, low + 1.72, 0.012, glassOf(i + j))
              sheet(k, u, U, low + 1.79, head - 0.1, 0.012, glassOf(i + j + 1))
              sheet(k, (u + U) / 2 - 0.015, (u + U) / 2 + 0.015, low + 0.78, low + 1.72, 0.02, white)
              sheet(k, u, U, low + 1.23, low + 1.26, 0.02, white)
            }
          })
        k.box(0, low - 0.03, out / 2, 1.72, 0.09, out + 0.04, white)
        k.box(0, head + 0.03, out / 2 + 0.02, 1.86, 0.08, out + 0.08, white)
      })
    })
    masonry(k, [0, w], [base, high], pale, holes)
    // Red courses at sill and lintel level, broken by the openings.
    for (const [y, h] of [
      [0.9, 0.09],
      [2.4, 0.09],
    ]) {
      let from = 0
      for (const x of [...ends].sort((m, n) => m - n)) {
        panel(k, from, x - 0.6, y, y + h, 0.008, red)
        from = x + 0.6
      }
      if (w > from) panel(k, from, w, y, y + h, 0.008, red)
    }
    panel(k, 0, w, 2.86, 3.02, 0.012, red)
    panel(k, 0, w, high - 0.22, high - 0.08, 0.012, red)
    for (const u of [0.45, each, 3 * each, w - 0.45]) k.box(u, 4.1, 0.015, 0.34, 0.34, 0.03, '#a05b41')
    k.box(w / 2, 4.15, 0.02, 1.3, 0.36, 0.05, stone)
    for (const [x, pots, wide] of [
      [0.35, 4, 1.1],
      [w / 2, 8, 1.8],
      [w - 0.35, 4, 1.1],
    ])
      k.at(x, 0, -3.9, x > 1 && x < w - 1 ? 0 : Math.PI / 2, () =>
        stack(k, 0, 0, [crest - 0.9, crest + 1.25], wide, pots, pale)
      )
  })
  facing(k, r, s, (w) => {
    const { base } = wallProfile(r, s, level, -0.12)
    const holes = [0, 1, 2, 3].flatMap((i) => {
      const x = (i + 0.5) * (w / 4)
      return [
        light(k, x + 0.9, 3.75, 0.95, 1.4, { frame: white, n: i }),
        light(k, x - 0.9, 0.95, 1.1, 1.3, { frame: white, n: i + 3 }),
        doorway(k, x + 0.9, groundAt(level, r, s, (x + 0.9) / w) + 0.08, 0.85, 2.05, paints[3 - i]),
      ]
    })
    masonry(k, [0, w], [base, high], pale, holes)
  })
  for (const [m, n] of [
    [s, a],
    [b, r],
  ])
    facing(k, m, n, (w) => {
      const { base } = wallProfile(m, n, level, -0.12)
      masonry(k, [0, w], [base, high], pale, [light(k, w / 2, 3.9, 0.6, 1.1, { frame: white })])
      for (const y of [2.86, high - 0.1]) panel(k, 0, w, y, y + 0.14, 0.01, red)
    })
  pitched(k, [a, b, r, s], [high, crest], slate, { wall: pale })
}

function* grounds(k: Kit) {
  // Tarmac round both offices and in the car park behind them. It runs on under the walls.
  pave(
    k,
    [
      [212.4, -1034.4],
      [253.4, -1052.3],
      [252.4, -1066],
      [238.6, -1084.6],
      [262.6, -1105.7],
      [229.5, -1141.6],
      [203, -1117.2],
      [205.5, -1112.4],
      [190.5, -1098.4],
      [186, -1097.4],
      [163.2, -1123],
      [160.2, -1122],
      [138.4, -1101.9],
      [141.6, -1103],
      [180, -1069.6],
    ],
    -0.028,
    'asphalt:#a3a19c'
  )
  yield
  // Path under the decks to the front doors, and from each stair to the road.
  const street = crescent.points.slice(5)
  for (let i = 0; i < 4; i++) {
    pave(
      k,
      [street[i], street[i + 1], outside(street, i + 1, 1.9), outside(street, i, 1.9)],
      -0.014,
      'asphalt:#a3a19c'
    )
    yield
  }
  for (const [a, b] of spurs) {
    const d = length(a, b),
      [x, z] = [((b[1] - a[1]) / d) * 0.8, ((a[0] - b[0]) / d) * 0.8]
    pave(
      k,
      [
        [a[0] + x, a[1] + z],
        [b[0] + x, b[1] + z],
        [b[0] - x, b[1] - z],
        [a[0] - x, a[1] - z],
      ],
      -0.014,
      'asphalt:#a3a19c'
    )
    yield
  }
  // White lines between the lanes.
  const rows: [u: number, long: number][] = [
    [47, 4.8],
    [57.1, 4.4],
    [61.5, 4.4],
    [70.2, 4.8],
  ]
  for (const [u, long] of rows) {
    terrain(k, () => {
      for (let v = 24; v < 60.6; v += 2.5) {
        const [x, z] = office(u, v)
        k.at(x, 0, z, yaw, () => k.box(0, -0.018, 0, long, 0.004, 0.09, 'marking:#dcdad0'))
      }
    })
    yield
  }
  for (const [u, v, paint] of cars) {
    parkedCar(k, { centre: office(u, v), yaw, paint, scale: 1, height: 1 })
    yield
  }
  gardenWall(k, forecourt, 0.6, 'stock:#c9b48f', 'stone:#c9c0b0', 0.22)
  yield
  // Shrubs in the gardens below the balcony.
  for (const [x, z, size] of [
    [163.5, -1141.5, 1.1],
    [168.8, -1144.2, 0.8],
    [177, -1144, 1.2],
    [186.5, -1142, 0.9],
    [193.5, -1140, 1.1],
    [200, -1134, 0.9],
    [156.6, -1136.5, 1],
  ]) {
    shrub(k, x, z, size)
    yield
  }
}

export default {
  paint: grounds,
  homes: {
    w136618765: cottages,
    w890382554: terraces,
    w890382555: decks,
    w890382556: decks,
    w890382557: decks,
    w890382558: decks,
  },
} satisfies Place
