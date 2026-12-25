import type { Feature, Vec2 } from '../../../geo'
import { rng } from '../../../art/pixel'
import { rigid, terrain, type Kit } from '../../kit'
import { clump } from '../../plants'
import { length, yawOf } from '../../streetPlan'
import {
  arms,
  ashlar,
  bench,
  edge,
  fill,
  gateLeaf,
  glaze,
  gravel,
  iron,
  lamp,
  lead,
  masonry,
  offset,
  pale,
  rect,
  sill,
  slate,
  sweep,
  weathered,
  type Hole,
} from '../downingWest'
import type { Place } from '../placePainters'
import { alongParts, pave, sheet, shrub, stack, type P3 } from '../placeParts'
import { strip } from '../ruralParts'
import {
  benches,
  borders,
  boundary,
  doors,
  gates,
  howard,
  lamps,
  leaves,
  screens,
  sideGate,
} from './plans/kennyCourt'

// Kenny Court of Downing College, the north garden of the Howard Building, the college
// wall with its two gates on Tennis Court Road, and the hostel at the corner of
// Fitzwilliam Street.
// Lawn, borders, benches, lamps and screen walls: Cambridge 2000 photo P6271559, 27 June 2000,
//   https://www.cambridge2000.com/cambridge2000/html/2000/P6271559.html
// North garden: The wub, February 2009, CC BY-SA 3.0, on Wikimedia Commons.
// Wall, gates and hostel: council appraisal of Tennis Court Road, 2016,
//   https://www.greatercambridgeplanning.org/media/1553/historic-core-appraisal-2016-tennis-court-road.pdf
// and the listing, https://britishlistedbuildings.co.uk/101125517
// Trees and the heights of the hostel: Environment Agency 1 m lidar. The trees are moved
// about 7 m north to agree with the mapped walls.
// Estimated: every elevation of the hostel and its plant box, the sizes and ironwork of both
// gates, the side gate, the species, and the planting away from the lawn.
const bed = -0.034,
  lawn = -0.002,
  over = -0.012, // Just above the slabs that the core map lays on its own footpaths
  grass = 'grass:#78a556',
  shade = 'grass:#6f9150',
  light = 'grass:#90bd68',
  dark = 'grass:#6d9b4e',
  soil = 'aggregate:#6d5a40',
  yard = 'asphalt:#a7a197',
  brick = 'stock:#e9deca',
  sooty = 'stock:#7d7568'

/** Corners of the lawn, carried on to the path at its foot. */
const court: Vec2[] = [
  [332.7, 362.6],
  [345.2, 384.8],
  [363.9, 374.2],
  [350.9, 352.1],
]
const mix = (a: Vec2, b: Vec2, t: number): Vec2 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]

function* mown(k: Kit) {
  const [a, b, c, d] = court,
    n = 12
  for (let i = 0; i < n; i++) {
    const [t, u] = [i / n, (i + 1) / n]
    pave(k, [mix(a, d, t), mix(b, c, t), mix(b, c, u), mix(a, d, u)], lawn, i % 2 ? light : dark)
    if (i % 3 === 2) yield
  }
  terrain(k, () =>
    court.forEach((p, i) => {
      const q = court[(i + 1) % 4]
      k.groundWall(
        [p[0], bed - 0.02, p[1]],
        [p[0], lawn, p[1]],
        [q[0], lawn, q[1]],
        [q[0], bed - 0.02, q[1]],
        soil
      )
    })
  )
  yield
}

/** A level band along a line, wide enough to join at small bends. */
function band(k: Kit, line: Vec2[], half: number, y: number, finish: string) {
  const l = offset(line, half),
    r = offset(line, -half)
  for (let i = 1; i < line.length; i++) pave(k, [l[i - 1], l[i], r[i], r[i - 1]], y, finish)
}

// Two footpaths of the core map cross the court.
const passages: Vec2[][] = [
  [
    [343.4, 335.35],
    [351.02, 347.58],
    [367, 374.9],
  ],
  [
    [353.6, 329.2],
    [359.37, 339.89],
  ],
  [
    [361.02, 339.68],
    [362.79, 342.73],
    [368.8, 353.02],
    [377.9, 368.63],
  ],
]

/** Slabs under the college wall, in pieces short enough to follow the ground. */
function* spreadLine(k: Kit, by: (t: number, east: number) => Vec2) {
  for (let t = 3; t < 48; t += 5) {
    const end = Math.min(48, t + 5)
    pave(k, [by(t, 2.6), by(t, 3.7), by(end, 3.7), by(end, 2.6)], -0.042, 'asphalt:#a7a197')
    yield
  }
}

function* paving(k: Kit) {
  const lay = (y: number, finish: string, ...rings: Vec2[][]) =>
    rings.forEach((ring) => pave(k, ring, y, finish))
  // Grass behind the wall, beside the drive and round the Howard Building
  lay(-0.046, shade, [
    [301.7, 361.4],
    [320.5, 349.6],
    [327, 360.9],
    [327.2, 361.4],
    [316.7, 367.6],
    [328.1, 387.2],
    [330.6, 393.6],
    [321.2, 399],
    [320, 398.6],
  ])
  yield
  lay(
    -0.046,
    grass,
    [
      [323.9, 347.5],
      [342.2, 336.3],
      [343.1, 339.1],
      [325.3, 349.5],
    ],
    [
      [328.1, 387.2],
      [338.4, 381.3],
      [342.3, 388],
      [330.6, 394.8],
    ],
    [
      [341, 391.1],
      [359, 380.8],
      [360.4, 380],
      [363.9, 386.4],
      [363.3, 385.4],
      [352.9, 391.6],
      [342.2, 397.7],
    ],
    [
      [323.3, 401.2],
      [341, 391.1],
      [342.2, 397.7],
      [345.1, 402.6],
      [347.2, 406.8],
      [346.6, 407.8],
      [324.3, 407.8],
      [322.2, 403.5],
    ]
  )
  yield
  // Gravel round the lawn, up to both screens and the ranges on the east
  lay(
    bed,
    gravel,
    [
      [327.2, 361.4],
      [331.8, 360.7],
      [332.7, 362.6],
      [345.2, 384.8],
      [346.6, 387],
      [342.4, 389.4],
      [338.4, 381.3],
    ],
    [
      [331.8, 360.7],
      [349.8, 350],
      [350.9, 352.1],
      [332.7, 362.6],
    ],
    [
      [343.1, 339.1],
      [342.2, 336.3],
      [345.7, 334.3],
      [346.91, 336.62],
      [352.69, 346.63],
      [365.49, 368.81],
      [367.3, 374.8],
      [364.3, 376.4],
      [363.9, 374.2],
      [350.9, 352.1],
      [349.8, 350],
    ],
    [
      [359.9, 339.5],
      [367.45, 334.9],
      [373, 331.55],
      [373, 339.3],
      [368.9, 339.9],
      [363.9, 342.8],
      [369.1, 351.2],
      [370.3, 353.6],
      [377.5, 365.7],
      [375, 370.6],
      [367.3, 374.8],
      [365.49, 368.81],
      [373.91, 363.57],
      [367.92, 353.31],
    ],
    // East front of the Howard Building
    [
      [360.4, 379],
      [364.3, 376.7],
      [375.6, 397.4],
      [372.6, 399.2],
      [369.3, 394.9],
      [363.3, 385.4],
    ]
  )
  yield
  // Paths: the long one from the Fitzwilliam Gate, the one from the drive and the one to the north door
  band(
    k,
    [
      [318.5, 402.2],
      [345, 387],
      [374, 370.35],
    ],
    1.6,
    bed,
    gravel
  )
  band(
    k,
    [
      [322.3, 348.2],
      [329.3, 360.3],
      [330, 361.6],
    ],
    1.2,
    bed,
    gravel
  )
  // The first of them runs up to the cut edge of the lawn.
  const [, foot, corner] = court
  lay(bed - 0.002, gravel, [foot, corner, [364.2, 374.8], [345.6, 385.5]])
  lay(bed, gravel, [howard(11.05, 0.9), howard(13.35, 0.9), howard(13.35, 7), howard(11.05, 7)])
  yield
  for (const line of passages) {
    band(k, line, 0.88, over, gravel)
    yield
  }
  // Earth under the borders
  for (const [, at, [from, to], [back, front]] of borders) {
    lay(-0.026, soil, [at(from, back - 0.1), at(from, front), at(to, front), at(to, back - 0.1)])
    yield
  }
  // Footing of the wall along the road, and the ground in front of both gates
  const by = (t: number, east: number): Vec2 => [
    297 + 0.445 * t + 0.8955 * east,
    361.6 + 0.8955 * t - 0.445 * east,
  ]
  lay(-0.042, 'asphalt:#a7a197', [by(-6.8, 0), by(-6.8, 3.4), by(3, 5), by(3, 0)])
  yield* spreadLine(k, by)
  // Asphalt yard behind the hostel, and slabs between its front and the pavement
  lay(bed, yard, [
    [297.7, 368.6],
    [301.6, 375.9],
    [284.1, 384.9],
    [277.4, 387.6],
    [276.4, 384.2],
    [278.3, 379.6],
    [281.1, 378.1],
    [278.5, 372.8],
    [288, 368.2],
    [290.2, 372.6],
  ])
  terrain(k, () => {
    const [a, b, c]: P3[] = [
      [292, 0.02, 358],
      [292.6, 0.05, 356.1],
      [271, 0.05, 369.1],
    ]
    k.tri(a, b, c, 'pavement:#cbc5b9')
  })
  yield
}

// ---- Planting ----

/** Gold euonymus and privet, purple berberis, and green domes. */
const mixed = ['#b9b04a', '#54703c', '#59413d', '#4c6a3a', '#8b9a4c', '#5f7d49'],
  evergreen = ['#4c6a3a', '#54703c', '#3f5a34', '#6d7f4b']
function* planting(k: Kit) {
  for (const [i, [name, at, [from, to], [back, front]]] of borders.entries()) {
    const rand = rng(97 * i + 5),
      leaf = name.startsWith('howard') ? evergreen : mixed,
      tall = name === 'east' ? 1.9 : name === 'west' ? 1.15 : name.startsWith('howard') ? 1.75 : 1.35
    const deep = front - back,
      rows = deep > 1.4 ? 2 : 1
    for (let row = 0; row < rows; row++) {
      const step = row ? 0.95 : tall * 0.95,
        n = Math.floor((to - from - 0.6) / step)
      for (let j = 0; j < n; j++) {
        // Low domes stand in front of the tall shrubs.
        const size = row ? 0.5 + rand(0.35) : tall * (0.75 + rand(0.4)),
          [x, z] = at(
            from + 0.5 + (j + 0.5) * ((to - from - 1) / n) + rand(0.3) - 0.15,
            row ? front - 0.42 : back + (rows > 1 ? 0.62 : deep / 2)
          )
        shrub(k, x, z, size, leaf[Math.floor(rand(leaf.length))])
        if (j % 3 === 2) yield
      }
      yield
    }
  }
  // Grasses at the sunny end of the loggia, and evergreens under the trees by the wall
  const rand = rng(411)
  for (let i = 0; i < 14; i++) {
    const [x, z] = [366.9 + i * 0.21 + rand(0.2), 398.7 - i * 0.13 + rand(0.6)]
    rigid(k, k.ground(x, z), () =>
      clump(k, [x, -0.03, z], 0.35 + rand(0.3), 0.4, i % 3 ? '#8d9a62' : '#b3a878', {
        seed: rand(6),
        cards: 14,
      })
    )
  }
  yield
  for (let i = 0; i < 13; i++) {
    const t = 0.05 + i * 0.07,
      [x, z] = mix([302.9, 362.2], [320.2, 397], t)
    shrub(k, x + rand(1.2), z + rand(0.8), 1.1 + rand(0.9), i % 3 ? '#3f5a34' : '#55703f')
    if (i % 3 === 2) yield
  }
}

// ---- The college wall ----

function* wall(k: Kit) {
  const rand = rng(1932)
  for (const line of boundary)
    yield* alongParts(k, line, 2.6, (size) => {
      // Repairs of several dates, some almost black
      const tint = [brick, '#ddd0b6', '#e2d6be', '#d2c5ab'][Math.floor(rand(4))].replace(/^#/, 'stock:#')
      k.box(0, 1.03, 0, size + 0.01, 2.5, 0.34, tint)
      k.box(0, 0.12, 0, size + 0.01, 0.5, 0.42, sooty)
      k.box(0, 2.34, 0, size + 0.01, 0.12, 0.38, 'stock:#b5a98f')
      // Courses replaced in a paler or browner brick
      if (rand() < 0.45) {
        const patch = rand() < 0.5 ? 'stock:#c2b08c' : 'stock:#efe2c6'
        k.box(rand(0.8) - 0.4, 0.75 + rand(1.1), 0.171, 1.2 + rand(0.5), 0.3 + rand(0.2), 0.01, patch)
      }
    })
  for (const [i, { piers, pier, high }] of gates.entries())
    for (const [j, [x, z]] of piers.entries()) {
      const [a, b] = boundary[1],
        yaw = yawOf(a, b)
      terrain(k, () =>
        k.at(x, 0, z, yaw, () => {
          const body = high - 0.42
          k.box(0, body / 2 - 0.05, 0, pier, body + 0.1, pier, brick)
          k.box(0, 0.12, 0, pier + 0.12, 0.54, pier + 0.12, i ? sooty : 'portland:#a69f90')
          if (!i)
            // Small quoins at alternate courses
            for (let n = 0; n < 7; n++)
              for (const s of [-1, 1])
                k.box(
                  (s * pier) / 2 - s * 0.09,
                  0.6 + n * 0.34,
                  0,
                  n % 2 ? 0.2 : 0.3,
                  0.2,
                  pier + 0.03,
                  'portland:#c3b9a4'
                )
          k.box(0, body + 0.04, 0, pier + 0.1, 0.1, pier + 0.1, weathered)
          k.box(0, body + 0.16, 0, pier + 0.26, 0.15, pier + 0.26, pale)
          if (i) k.box(0, body + 0.27, 0, pier + 0.12, 0.08, pier + 0.12, weathered)
          else k.cyl(0, body + 0.33, 0, 0.12, (pier + 0.2) / Math.SQRT2, 0.2, weathered, 4, 0, Math.PI / 4)
          // The arms face the road on the Fitzwilliam Gate.
          if (i) arms(k, 0, body - 0.62, pier / 2 + 0.06, 0.42)
        })
      )
      // Leaves stand open along the drive.
      const [p, q] = leaves[i * 2 + j]
      terrain(k, () => k.at(p[0], 0, p[1], yawOf(p, q), () => gateLeaf(k, length(p, q), 2.35)))
      yield
    }
  const [p, q] = sideGate
  terrain(k, () => k.at(p[0], 0, p[1], yawOf(p, q), () => gateLeaf(k, length(p, q), 1.95)))
  // Coped stone walls with end piers beside Kenny A
  for (const [i, [a, b]] of screens.entries()) {
    terrain(k, () =>
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
        const w = length(a, b),
          x = ((i % 2 ? -1 : 1) * w) / 2
        k.box(0, 1.2, 0, w, 2.7, 0.3, ashlar)
        k.box(0, 2.6, 0, w + 0.06, 0.14, 0.42, weathered)
        k.box(x, 1.27, 0, 0.42, 2.84, 0.42, 'portland:#d2c4ac')
        k.box(x, 2.75, 0, 0.54, 0.14, 0.54, weathered)
      })
    )
    yield
  }
}

/** Two stone steps against a wall. */
const steps = (k: Kit) => {
  k.box(0, 0.08, 0.14, 2.1, 0.44, 0.28, 'portland:#aca8a3')
  k.box(0, 0, 0.3, 2.34, 0.3, 0.6, 'portland:#aca8a3')
}

// ---- The hostel ----

/** X along Fitzwilliam Street from the corner, +Z out to it. The corner block faces the lane at x = 0. */
const roof = (k: Kit, ring: Vec2[], y: number, top: number, by: number, sides: number[]) => {
  const low = offset(ring, 0.02, true),
    high = offset(ring, -by, true)
  for (const i of sides) {
    const j = (i + 1) % 4
    sheet(
      k,
      [low[i], low[j], high[j], high[i]].map(([x, z], n): P3 => [x, n < 2 ? y : top, z]),
      'slate:#767c86'
    )
    k.rod(low[i][0], y, low[i][1], high[i][0], top, high[i][1], 0.06, lead, 5)
  }
  return high.map(([x, z]): P3 => [x, top, z])
}
const red = 'stock:#eec8a0' // Rubbed arches
function sashes(k: Kit, holes: Hole[], rows = 2) {
  for (const h of holes) {
    glaze(k, h, 2, rows)
    sill(k, h, 'portland:#c2bbaf')
    const [y, w] = [h.y + h.h, h.w / 2]
    fill(
      k,
      [
        [h.x - w, y],
        [h.x + w, y],
        [h.x + w + 0.12, y + 0.3],
        [h.x - w - 0.12, y + 0.3],
      ],
      0.005,
      red
    )
  }
}
const openings = (xs: number[], y: number, w: number, h: number) => xs.map((x): Hole => ({ x, y, w, h }))
function dormer(k: Kit, x: number, y: number, back: number) {
  k.box(x, y + 0.85, -back - 0.75, 1.3, 1.7, 1.5, lead)
  k.at(x, 0, -back + 0.012, 0, () => {
    const hole = { x: 0, y: y + 0.16, w: 0.95, h: 1.32 }
    fill(k, rect(0, y, 1.3, 1.7), 0, '#e6e1d4', [rect(0, hole.y, hole.w, hole.h)])
    glaze(k, hole, 2, 2, { back: -0.005 })
  })
  k.box(x, y + 1.74, -back - 0.65, 1.56, 0.1, 1.6, lead)
}

function hostel(k: Kit, site: Feature) {
  const [corner, next] = [site.points[8], site.points[9]]
  // Every part of a wall by its ends, in the frame of the hostel
  const front = (a: Vec2, b: Vec2, paint: (w: number) => void) =>
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => paint(length(a, b)))
  const plain = (w: number, [y, top]: Vec2, holes: Hole[]) =>
    masonry(k, [-w / 2, w / 2], [y, top], brick, holes, { depth: 0.13, scan: [1, 1] })
  k.at(corner[0], 0, corner[1], yawOf(corner, next), () => {
    const foot = -0.6
    const block: Vec2[] = [
      [0, 0],
      [8.35, 0],
      [8.35, -12.05],
      [0, -12.05],
    ]
    const range: Vec2[] = [
      [8.35, 0],
      [25.09, 0],
      [25.05, -7],
      [8.35, -7],
    ]
    // Tennis Court Road: four bays, with the door in the second
    front(block[3], block[0], (w) => {
      const xs = [1.7, 4.6, 7.5, 10.4].map((u) => u - w / 2),
        door: Hole = { x: xs[1], y: 0.36, w: 1.05, h: 2.45 }
      const holes = [
        ...openings([xs[0], xs[2], xs[3]], 1.3, 1.05, 1.8),
        ...openings(xs, 4.3, 1.05, 1.8),
        ...openings(xs, 7.15, 1.05, 1.65),
      ]
      plain(w, [foot, 9.4], [...holes, door])
      sashes(k, holes)
      k.box(door.x, 1.42, -0.1, 1.05, 2.12, 0.05, 'matte:#26362f')
      k.box(door.x, 2.66, -0.1, 1.05, 0.3, 0.03, 'glass:#46505a')
      for (const s of [-1, 1]) {
        for (const y of [0.85, 1.8])
          k.box(door.x + s * 0.25, y, -0.07, 0.36, y > 1 ? 0.95 : 0.6, 0.02, 'matte:#2e4138')
        k.box(door.x + s * 0.68, 2.9, 0.12, 0.14, 0.34, 0.24, pale)
      }
      k.box(door.x, 2.47, -0.08, 1.05, 0.06, 0.06, '#e6e1d4')
      k.box(door.x, 3.12, 0.17, 1.7, 0.14, 0.36, pale)
      k.box(door.x, 0.26, 0.06, 1.3, 0.2, 0.22, weathered)
      for (const x of xs) dormer(k, x, 9.95, 0.12)
    })
    // Fitzwilliam Street: two tall bays at the corner, then five lower ones
    front(block[0], block[1], (w) => {
      const xs = [-1.9, 1.9]
      const holes = [1.3, 4.3, 7.15].flatMap((y) => openings(xs, y, 1.05, y > 7 ? 1.65 : 1.8))
      plain(w, [foot, 9.4], holes)
      sashes(k, holes)
      for (const x of xs) dormer(k, x, 9.95, 0.12)
    })
    front(range[0], range[1], (w) => {
      const xs = [-6.6, -3.3, 0, 3.3, 6.6]
      const holes = [1.1, 4.4].flatMap((y) => openings(xs, y, 1.05, 1.75))
      plain(w, [foot, 7.4], holes)
      sashes(k, holes)
      for (const x of xs) dormer(k, x, 7.95, 0.16)
      k.rod(w / 2 - 0.5, 0, 0.09, w / 2 - 0.5, 7.4, 0.09, 0.05, iron, 6)
    })
    front(block[2], block[3], (w) => {
      const holes = [1.3, 4.3, 7.15].flatMap((y) => openings([-2.2, 2.2], y, 0.95, 1.6))
      plain(w, [foot, 9.4], holes)
      sashes(k, holes)
    })
    // Backs, with the low additions in the yard
    front([8.35, -7], block[2], (w) => {
      const holes = [1.4, 4.3, 7.15].flatMap((y) => openings([0.4], y, 0.95, 1.6))
      plain(w, [foot, 9.4], holes)
      sashes(k, holes)
    })
    front([8.35, 0], [8.35, -7], (w) => plain(w, [7.3, 9.4], []))
    front([18.95, -7], [8.35, -7], (w) => {
      const holes = [1.1, 4.4].flatMap((y) => openings([-3.4, 0, 3.4], y, 0.95, 1.6))
      plain(w, [foot, 7.4], holes)
      sashes(k, holes)
    })
    front([25.05, -7], [18.95, -7], (w) => plain(w, [4.1, 7.4], []))
    front(range[1], range[2], (w) => plain(w, [foot, 7.4], []))
    for (const [ring, h, open] of [
      [
        [
          [18.95, -7],
          [25.05, -7],
          [25.05, -10.33],
          [18.95, -10.33],
        ],
        4.3,
        true,
      ],
      [
        [
          [19, -10.33],
          [22.2, -10.33],
          [22.2, -12.7],
          [19, -12.7],
        ],
        3.1,
        false,
      ],
    ] as [Vec2[], number, boolean][]) {
      for (const i of [1, 2, 3]) {
        front(ring[i], ring[(i + 1) % 4], (w) => {
          const holes = open && i > 1 ? openings([w > 4 ? 1.6 : 0], 1.3, 0.9, 1.4) : []
          plain(w, [foot, h], holes)
          sashes(k, holes)
        })
      }
      sweep(
        k,
        ring,
        [
          [0, h - 0.02],
          [0.05, h],
          [0.05, h + 0.08],
          [-0.2, h + 0.08],
        ],
        weathered,
        true
      )
      sheet(
        k,
        ring.map(([x, z]): P3 => [x, h + 0.06, z]),
        'matte:#6f6e6a'
      )
    }

    // Eaves course and gutter, then the steep slates and the low top
    for (const [ring, y] of [
      [block, 9.4],
      [range, 7.4],
    ] as [Vec2[], number][])
      sweep(
        k,
        ring,
        [
          [0, y - 0.16],
          [0.06, y - 0.14],
          [0.06, y - 0.04],
          [0.16, y + 0.06],
          [0.2, y + 0.16],
          [0, y + 0.2],
        ],
        'portland:#beb7aa',
        true
      )
    const [a, b, c, d] = roof(k, block, 9.58, 14.6, 1.25, [0, 1, 2, 3])
    const depth = (a[2] - d[2]) / 2,
      [p, q]: P3[] = [
        [(a[0] + b[0]) / 2, 16, a[2] - depth * 0.55],
        [(a[0] + b[0]) / 2, 16, d[2] + depth * 0.55],
      ]
    for (const face of [
      [a, b, p],
      [b, c, q, p],
      [c, d, q],
      [d, a, p, q],
    ])
      sheet(k, face, slate)
    k.rod(...p, ...q, 0.08, lead, 6)
    const [e, f, g, h] = roof(k, range, 7.58, 11.4, 1, [0, 1, 2]),
      join = 8.2
    const [r, s]: P3[] = [
      [join, 13, -3.5],
      [f[0] - 2.4, 13, -3.5],
    ]
    for (const face of [
      [[join, 11.4, e[2]], f, s, r],
      [f, g, s],
      [g, [join, 11.4, h[2]], r, s],
    ] as P3[][])
      sheet(k, face, slate)
    k.rod(...r, ...s, 0.08, lead, 6)
    stack(k, 8.4, -5.2, 12, 16.9, brick, 3)
    stack(k, 23.9, -3.5, 12.2, 14.3, brick, 4)
    k.at(4.2, 0, -11.5, 0, () => stack(k, 0, 0, 10, 16.7, brick, 3))
  })
}

/** Louvred plant box in the yard. */
function plant(k: Kit, site: Feature) {
  const tint = 'metal:#8d9294',
    ring = site.points
  sweep(
    k,
    ring,
    [
      [0, -0.15],
      [0, 1.55],
    ],
    tint,
    true
  )
  sheet(
    k,
    offset(ring, 0.05, true).map(([x, z]): P3 => [x, 1.62, z]),
    'metal:#a3a7a8'
  )
  sweep(
    k,
    ring,
    [
      [0, 1.55],
      [0.05, 1.56],
      [0.05, 1.62],
    ],
    tint,
    true
  )
  ring.forEach((a, i) => {
    const b = ring[(i + 1) % ring.length]
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      for (let y = 0.3; y < 1.45; y += 0.14)
        k.box(0, y, 0.02, length(a, b) - 0.2, 0.09, 0.02, 'metal:#767b7d', 0.5)
    })
  })
}

const yardWays = new Set(['w134022549', 'w134022518'])
const widths: Record<string, number> = { w134800835: 1.42, w134800829: 1.15, w134800832: 1.1, w134800827: 0.95 }

const place: Place = {
  ribbon(k, f, _, section) {
    if (f.tags.highway === 'steps') return
    // The paths behind the hostel cross its yard without a change of surface.
    if (yardWays.has(f.id)) return strip(k, section, -0.82, 0.82, yard, -0.028)
    const half = widths[f.id] ?? 1.2
    strip(k, section, -half, half, gravel, -0.028)
  },
  *paint(k) {
    yield* paving(k)
    yield* mown(k)
    yield* wall(k)
    for (const [[x, z], yaw] of doors) rigid(k, k.ground(x, z) - 0.03, () => k.at(x, 0, z, yaw, () => steps(k)))
    for (const [x, z] of benches) rigid(k, k.ground(x, z), () => k.at(x, 0, z, 0.536, () => bench(k)))
    for (const [x, z] of lamps) rigid(k, k.ground(x, z), () => k.at(x, 0, z, 0.5, () => lamp(k)))
    yield
    yield* planting(k)
  },
  homes: { w134022563: hostel, w134022591: plant },
}
export default place
