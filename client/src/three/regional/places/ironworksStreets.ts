import type { Feature, Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { bicycle } from '../../furniture'
import { rigid, terrain, type Kit } from '../../kit'
import { clump } from '../../plants'
import { length, yawOf } from '../../streetPlan'
import { panel } from '../../wallPanel'
import { face } from '../eddingtonGround'
import { raisedFootway } from '../footways'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { along, boardFence, cycleStand, gardenWall, lampColumn, pave, shrub, type P3 } from '../placeParts'
import { roadSection } from '../roadSection'
import { strip } from '../ruralParts'
import {
  beds,
  cars,
  corner,
  eagle,
  fences,
  gardenHeight,
  gardens,
  gardenEnd,
  hazell,
  headly,
  lamps,
  planters,
  stands,
} from './plans/ironworksStreets'

// Streets of the Ironworks: Headly Street north of the library, Hazell Street
// and Eagle Street. The map gives Headly Street paving stones, but it is asphalt
// in every photograph.
// Headly Street: Cambridge 2000, 5 June 2021,
//   https://www.cambridge2000.com/cambridge2000/html/2021/P60521094m.html
// Raised table, crossings, lines, bays, wall, beds and name plate in Eagle Street:
// photographs of about 2023, https://www.alliesandmorrison.com/projects/ironworks-mill-road
// and of September 2023,
//   https://www.rocktownsend.co.uk/residential-projects/phase-2-mill-road-cambridge
// The table in Eagle Street lies on the mapped crossing w1579969176, as in both.
// Estimated: the extent of the table at Headly Street, the gates between the
// homes, the spacing of the lamps, all planting and which bays are taken.
const tarmac = 'asphalt:#8d8d8c',
  walk = 'asphalt:#77787a',
  blocks = 'flags:#f3ebdd',
  table = 'flags:#d2d7da',
  chevron = 'flags:#8f969d',
  concrete = 'portland:#bab9b3',
  tactile = 'tactile:#d9b56b',
  yellow = 'marking:#d7b653',
  soil = 'aggregate:#6f5a47',
  gravel = 'aggregate:#e2dfd5'
type At = typeof headly
type Section = ReturnType<typeof roadSection>
const way = (id: string) => region.roads.find((f) => f.id === id)!
const half = 2.95,
  back = 4.43
/** The dark carriageway covers the paler one of the map, and paint covers both. */
const top = -0.003

/**
 * Asphalt and a pale kerb over a raised footway. The kerb of the map is wider
 * and its face is dark, so this one covers both.
 */
function footway(k: Kit, f: Feature, i: number, side: number, s: Section, own = false) {
  raisedFootway(f, i, side, s, { tri() {} }, (a, b, c, d) => {
    const at = (p: P3, q: P3, t: number, up = 0.006): P3 => [
      p[0] + (q[0] - p[0]) * t,
      p[1] + (q[1] - p[1]) * t + up,
      p[2] + (q[2] - p[2]) * t,
    ]
    const stone = (own ? 0.13 : 0.17) / 1.48
    const band = (from: number, to: number, finish: string) => {
      const [p, q, r, v] = [at(a, b, from), at(a, b, to), at(d, c, to), at(d, c, from)]
      face(k, p, q, r, finish)
      face(k, p, r, v, finish)
    }
    const flat = Math.max(a[1], d[1]) < -0.036
    // Only the south side of Hazell Street has a kerb without a break at a junction.
    band(0, stone, flat && (side < 0 || own || f.id === 'w1024284329') ? tarmac : concrete)
    band(stone, 1, walk)
    if (flat) return
    const [p, q] = [at(a, b, own ? 0 : -0.005), at(d, c, own ? 0 : -0.005)]
    k.groundWall([p[0], -0.03, p[2]], p, q, [q[0], -0.03, q[2]], concrete)
  })
}
/** One piece of paving. Small blocks run in courses along the street, four to the metre. */
function laid(k: Kit, corners: P3[], uv: Vec2[], finish: string) {
  const map = finish.startsWith('flags') ? uv.map(([s, r]): Vec2 => [s * 2.6, r * 2.6]) : undefined
  for (const [a, b, c] of [
    [0, 1, 2],
    [0, 2, 3],
  ])
    face(k, corners[a], corners[b], corners[c], finish, map && [map[a], map[b], map[c]])
}
/** Paving from the back of a raised footway to a wall, along part of one segment. */
function apron(k: Kit, s: Section, side: number, [from, to]: Vec2, [near, far]: Vec2, finish: string) {
  // Feet come down from the footway within 0.43 m.
  const toe = back + 0.43,
    low = -0.004
  const band = (inner: Vec2, outer: Vec2, y: number) => {
    const spots: P3[] = [
      [from, inner[0], y],
      [from, outer[0], low],
      [to, outer[1], low],
      [to, inner[1], y],
    ]
    laid(
      k,
      spots.map(([d, r, h]) => s.point(d / s.d, side * r, h)),
      spots.map(([d, r]) => [d, r]),
      finish
    )
  }
  if (Math.max(near, far) < toe + 0.3) return band([back, back], [near, far], 0.066)
  band([back, back], [toe, toe], 0.066)
  band([toe, toe], [near, far], low)
}

/** Asphalt behind a footway where it ramps from the level of a junction up to its full height. */
function rampBack(k: Kit, s: Section, side: number, low: number, high: number, far: number) {
  const spots: P3[] = [
    [low, back, -0.031],
    [low, far, -0.004],
    [high, far, -0.004],
    [high, back, 0.066],
  ]
  laid(
    k,
    spots.map(([d, r, y]) => s.point(d / s.d, side * r, y)),
    [],
    walk
  )
}

/** Rows of dark blocks that zigzag across a street, between two distances along it. */
function zigzag(k: Kit, at: At, [from, to]: Vec2, wide = 2.45) {
  const n = Math.round((2 * wide) / 0.3),
    p = (s: number, j: number): P3 => {
      const [x, z] = at(s + (j % 2 ? 0.055 : -0.055), (j / n) * 2 * wide - wide)
      return [x, 0.007, z]
    }
  terrain(k, () => {
    for (let s = from + 0.17; s < to - 0.3; s += 0.42)
      for (let j = 0; j < n; j++) {
        face(k, p(s, j), p(s, j + 1), p(s + 0.2, j + 1), chevron)
        face(k, p(s, j), p(s + 0.2, j + 1), p(s + 0.2, j), chevron)
      }
  })
}
const slab = (k: Kit, at: At, [s, S]: Vec2, [r, R]: Vec2, y: number, finish: string) => {
  const spots: Vec2[] = [
    [s, r],
    [s, R],
    [S, R],
    [S, r],
  ]
  const corners = spots.map(([u, v]): P3 => {
    const [x, z] = at(u, v)
    return [x, y, z]
  })
  terrain(k, () => laid(k, corners, spots, finish))
}

/** Quarter circle that rounds the kerb between a street and one across its start. Side 1 is right. */
const turn = (at: At, side: number, r = 1.6, back = 0): Vec2[] =>
  Array.from({ length: 6 }, (_, i) => {
    const a = (i / 5) * (Math.PI / 2),
      q = r - back
    return at(half + r - q * Math.sin(a), side * (half + r - q * Math.cos(a)))
  })
/** Asphalt corner between two footways that are level with the road there. */
function rounded(k: Kit, at: At, side: number, rest: [number, number][]) {
  const arc = turn(at, side)
  // The stones run on until the kerbs of both footways rise past them.
  const reach = half + 2.75,
    stone = 0.17
  const [front, rear] = [0, stone].map((r) => [
    at(reach, side * (half + r)),
    ...turn(at, side, 1.6, r),
    at(half + r, side * reach),
  ])
  pave(k, [...arc, ...rest.map(([s, r]) => at(s, r))], -0.018, walk)
  pave(k, [at(half, side * half), ...arc], top, tarmac)
  terrain(k, () =>
    front.slice(1).forEach((b, i) => {
      const [p, q, r, v] = [front[i], b, rear[i + 1], rear[i]].map(([x, z]): P3 => [x, 0.018, z])
      face(k, p, q, r, concrete)
      face(k, p, r, v, concrete)
      k.groundWall([p[0], -0.03, p[2]], p, q, [q[0], -0.03, q[2]], concrete)
    })
  )
}
/** Double yellow lines beside a kerb. */
function lines(k: Kit, at: At, from: number, to: number, side: number) {
  for (const inset of [0.26, 0.4])
    slab(k, at, [from, to], [side * (half - inset - 0.05), side * (half - inset)], 0.009, yellow)
}

/** Planted soil with shrubs and grasses in uneven rows. */
function border(k: Kit, at: At, [s, S]: Vec2, [r, R]: Vec2, n: number, seed: number, size = 0.55, y = 0.004) {
  slab(k, at, [s, S], [r, R], y, soil)
  for (let i = 0; i < n; i++) {
    const [u, v] = [(i + 0.5) / n, (((i + seed) * 0.618) % 1) * 0.6 + 0.2]
    const [x, z] = at(s + (S - s) * u, r + (R - r) * v),
      big = size * (0.8 + (((i + seed) * 0.37) % 1) * 0.5)
    if ((i + seed) % 3)
      rigid(k, k.ground(x, z), () => {
        const bloom = (i + seed) % 6 === 1
        clump(k, [x, 0, z], big * 0.9, big, bloom ? '#a596bd' : ['#93a56c', '#b3ab7c', '#7f9a62'][i % 3], {
          seed: i + seed,
          cards: 10,
          spikes: bloom,
        })
      })
    else shrub(k, x, z, big, ['#5d7f45', '#6b8450', '#4f7048'][(i + seed) % 3])
  }
}

/** Close-boarded fence with a shadow between its boards. */
function boards(k: Kit, line: Vec2[]) {
  boardFence(k, line, 1.8, '#a58f72')
  along(k, line, 1.83, (d) => {
    const n = Math.round(d / 0.15)
    for (const side of [0, Math.PI])
      k.at(0, 0, 0, side, () => {
        for (let i = 1; i < n; i++) panel(k, (i / n - 0.5) * d, 0.98, 0.018, 0.012, 1.6, 'matte:#5d4c3a')
      })
  })
}

/** Street name on two dark posts, readable from both sides. */
function plate(k: Kit, [x, z]: Vec2, yaw: number, text: string) {
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      for (const s of [-1, 1]) k.box(s * 0.44, 0.4, 0, 0.09, 1, 0.09, 'matte:#2b2d2e')
      k.box(0, 0.68, 0, 0.8, 0.2, 0.03, 'enamel:#eeece4')
      for (const side of [0, Math.PI])
        k.at(0, 0, 0, side, () =>
          k.sign(0, 0.68, 0.018, 0.78, 0.17, text, '#f0eee6', '#22231f', 0, {
            font: 'Arial,sans-serif',
            weight: 600,
            height: 0.6,
          })
        )
    })
  )
}

const place: Place = {
  ribbon(k, f, i, s) {
    strip(k, s, -half, half, tarmac, top)
    for (const side of [-1, 1]) footway(k, f, i, side, s, true)
    // Pale blocks from the footway to the walls of both rows
    apron(k, s, -1, [17.4, 146], [5.02, 5.15], blocks)
    apron(k, s, 1, [18, 24.7], [4.5, 5.12], blocks)
    apron(k, s, 1, [24.7, 93], [5.12, 5.12], blocks)
    apron(k, s, -1, [6.1, 17.4], [5.2, 5.02], gravel)
    rampBack(k, s, -1, 4.6, 6.1, 5.2)
  },
  *paint(k) {
    for (const [id, i, from, to] of [
      ['w1434947346', 1, 0, 1],
      ['w860622269', 0, 0, 1],
      ['w1024284329', 0, 0, 1],
      ['w1024284329', 1, 0, 1],
    ] as const) {
      const f = way(id),
        s = roadSection(f, i)
      terrain(k, () => {
        strip(k, s, -half, half, tarmac, top, from, to)
        for (const side of [-1, 1]) footway(k, f, i, side, s)
      })
      yield
    }
    // Table at the turn of Headly Street
    const bend = way('w1434947346').points
    const west: At = (s, r) => {
      const [a, b] = [bend[1], bend[2]],
        d = length(a, b),
        [u, v] = [(b[0] - a[0]) / d, (b[1] - a[1]) / d]
      return [b[0] + u * s - v * r, b[1] + v * s + u * r]
    }
    // The first arm laps over the second, because the street bends a little between them.
    for (const [at, run, y] of [
      [west, [-7, 0.06], 0.004],
      [hazell, [0, 8.5], 0.002],
      [headly, [2.9, 8.3], 0.002],
    ] as [At, Vec2, number][]) {
      slab(k, at, run, [-half, half], y, table)
      zigzag(k, at, run)
      yield
    }
    // Pale stones close each arm and edge it as far as the rounded corners.
    const mouth = half + 1.6
    for (const [at, end, left, right] of [
      [west, -7, -mouth, 0],
      [hazell, 8.5, mouth, 0],
      [headly, 8.3, mouth, mouth],
    ] as [At, number, number, number][]) {
      slab(k, at, [end - 0.12, end + 0.12], [-half, half], 0.008, concrete)
      for (const [start, side] of [
        [left, -1],
        [right, 1],
      ])
        slab(k, at, [Math.min(start, end), Math.max(start, end)], [side * 2.5, side * half], 0.0085, concrete)
    }
    slab(k, headly, [17.2, 18.95], [-5, -5.7], -0.003, 'aggregate:#cdb084')
    rounded(k, headly, -1, [
      [half, -9],
      [4.9, -9],
      [4.75, -5.15],
      [8, -5.12],
      [8, -half],
    ])
    rounded(k, headly, 1, [
      [half, 9],
      [5.15, 9],
      [5.2, 3.95],
      [8, 3.95],
      [8, half],
    ])
    yield
    // Table on the crossing in Eagle Street
    slab(k, corner, [13.2, 18.2], [-half, half], 0.002, table)
    zigzag(k, corner, [13.2, 18.2])
    for (const side of [-1, 1]) {
      slab(k, corner, [13, 18.4], [side * 2.5, side * half], 0.006, concrete)
      slab(k, corner, [13.1 + (side + 1) * 2.55, 13.3 + (side + 1) * 2.55], [-2.5, 2.5], 0.008, concrete)
    }
    rounded(k, corner, -1, [
      [half, -9.5],
      [4.45, -9.5],
      [4.6, -7.9],
      [8, -7.9],
      [8, -half],
    ])
    yield
    // Lines run round the corner into Hazell Street.
    for (const side of [-1, 1]) lines(k, corner, side < 0 ? 4.6 : 6, side < 0 ? 28.7 : 21.6, side)
    lines(k, eagle, 0, 58, -1)
    for (const inset of [0.285, 0.425]) {
      const arc = turn(corner, -1, 1.6 + inset).map(([x, z]): Vec2 => {
        const [u, v] = corner(-inset, inset),
          [p, q] = corner(0, 0)
        return [x + u - p, z + v - q]
      })
      along(k, arc, 9, (d) => k.box(0, 0.004, 0, d + 0.01, 0.005, 0.05, yellow))
    }
    // Blistered paving on both sides of each crossing. The footways are level there.
    for (const [at, s, r, y] of [
      [hazell, 8, half + 0.2, 0.048],
      [hazell, 8, -half - 1, 0.048],
      [headly, 17.4, half + 0.2, 0.048],
      [headly, 17.4, -half - 1, 0.048],
      [corner, 15.7, half + 0.2, 0.048],
      [corner, 15.7, -half - 1, 0.048],
    ] as [At, number, number, number][])
      pad(k, at, s, r, y)
    yield

    // Forecourts of Eagle Street
    const [first, second] = [0, 1].map((i) => roadSection(way('w1024284329'), i))
    terrain(k, () => {
      apron(k, first, -1, [25.6, first.d], [8.05, 8.2], blocks)
      apron(k, second, -1, [0, 64], [8.3, 7.8], blocks)
      // Asphalt widens to the bed on the west side and to the flats on the east.
      apron(k, first, -1, [6.1, 25.6], [6, 6], walk)
      apron(k, first, 1, [6.1, 21], [5.8, 5.9], walk)
      const [south, bend] = [roadSection(way('w860622269'), 0), roadSection(way('w1434947346'), 1)]
      apron(k, south, -1, [6.1, 43.6], [5.3, 5.1], blocks)
      apron(k, bend, -1, [0, 5.95], [5.25, 4.95], blocks)
      apron(k, bend, 1, [0, 5.95], [4.85, 4.85], walk)
      rampBack(k, bend, 1, 7.45, 5.95, 4.85)
      rampBack(k, south, -1, 4.6, 6.1, 5.3)
      rampBack(k, south, -1, south.d - 4.6, 43.6, 5.4)
      rampBack(k, bend, -1, 7.45, 5.95, 4.95)
      for (const side of [-1, 1]) rampBack(k, first, side, 4.6, 6.1, 5.9)
    })
    yield
    // Darker courses mark the spaces.
    for (const s of [2.5, 7.8, 10.8, 16.4, 21.9, 24.7, 30.3, 35.9, 39.2, 44.8, 50.3, 53, 58.6])
      slab(k, eagle, [s - 0.05, s + 0.05], [-4.9, -7.7], 0.002, chevron)
    beds.forEach((s, i) => border(k, eagle, [s - 1.35, s + 0.55], [-4.95, -7.6], 7, i * 2 + 1, 0.7))
    yield
    for (const [i, s] of [-1.6, 6.3, 12, 20.6, 25.9, 34.6, 40.4, 49, 54.2, 62].entries())
      border(k, eagle, [s - 0.8, s + 0.8], [-7.35, -7.75], 4, i, 0.5)
    yield
    // Bed along the flank and the garden wall
    border(k, corner, [4.8, 9.6], [-5.95, -7.85], 12, 3, 0.7)
    slab(k, corner, [9.5, 13.9], [-6, -7.95], -0.002, walk)
    yield
    border(k, corner, [13.8, 25.4], [-5.95, -7.9], 26, 1, 0.7)
    yield
    gardenWall(k, gardenEnd, 1.86, 'stock:#8a7b70', 'stock:#7c6f66', 0.3)
    for (const [, line] of fences) boards(k, line)
    yield
    // Low fences between the back gardens, estimated from the aerial photograph
    for (const line of gardens)
      along(k, line, 8, (d) =>
        k.box(0, gardenHeight / 2 - 0.05, 0, d, gardenHeight + 0.1, 0.05, 'matte:#94795a')
      )
    yield
    // Pockets beside the doors of both rows in Headly Street
    for (let i = 0; i < 6; i++)
      border(k, headly, [25.9 + i * 9.8, 27.9 + i * 9.8], [-4.58, -5.05], 4, i, 0.52, 0.05)
    for (const [i, s] of [30.9, 44.9, 58.9, 73.1].entries())
      border(k, headly, [s - 0.75, s + 0.75], [4.55, 5], 3, i + 2, 0.45, 0.05)
    yield
    // Low hedging under the windows of Hazell Street
    for (const [i, s] of [5.6, 11.8, 18, 24.1, 32.8, 40.4].entries())
      border(k, hazell, [s - 1.1, s + 1.1], [-4.55, -5], 4, i * 2, 0.55, 0.05)
    yield
    for (const s of planters) {
      const [x, z] = headly(s, -4.72)
      terrain(k, () => k.cyl(x, 0.24, z, 0.38, 0.2, 0.52, 'plaster:#efeee9', 16))
      rigid(k, k.ground(x, z) + 0.44, () => clump(k, [x, 0, z], 0.55, 0.6, '#9fb27a', { seed: s, cards: 12 }))
    }
    for (const [at, s, r, side] of lamps) {
      const [x, z] = at(s, r),
        [u, v] = at(s, r + side)
      lampColumn(k, x, z, Math.atan2(u - x, v - z))
    }
    plate(k, corner(22.4, 5.4), yawOf(corner(0, 0), corner(0, 1)), 'EAGLE STREET')
    plate(k, hazell(3.4, 4.75), yawOf(hazell(1, 0), hazell(0, 0)), 'HAZELL STREET')
    yield
    stands.forEach((s, i) => {
      const [x, z] = corner(s, -6.95)
      terrain(k, () =>
        k.at(x, 0, z, yawOf(corner(0, 0), corner(1, 0)), () => {
          cycleStand(k, 0, 0)
          if (i === 1) k.at(0.14, 0, 0, 0.05, () => bicycle(k, '#3d6a94', true))
          if (i === 2) k.at(-0.15, 0, 0, Math.PI - 0.06, () => bicycle(k, '#4b5055', false))
        })
      )
    })
    yield
    for (const [at, s, r, turned, paint] of cars) {
      const [a, b] = [at(s, r), at(s + (turned ? -1 : 1), r)]
      parkedCar(k, {
        way: '',
        segment: 0,
        centre: a,
        yaw: Math.atan2(b[0] - a[0], b[1] - a[1]),
        paint,
        scale: 1 - (paint % 3) * 0.058,
        height: paint % 2 ? 1.05 : 0.982,
      })
      yield
    }
  },
}
/** A pad on the drained surface of a footway, 0.8 m deep from the given offset. */
function pad(k: Kit, at: At, s: number, r: number, y: number) {
  const lift = (q: number) => 0.03 + (0.036 * (Math.abs(q) - half)) / 1.48 + y - 0.036
  terrain(k, () => {
    const p = (u: number, q: number): P3 => {
      const [x, z] = at(u, q)
      return [x, lift(q), z]
    }
    face(k, p(s - 0.6, r), p(s - 0.6, r + 0.8), p(s + 0.6, r + 0.8), tactile)
    face(k, p(s - 0.6, r), p(s + 0.6, r + 0.8), p(s + 0.6, r), tactile)
  })
}
export default place
