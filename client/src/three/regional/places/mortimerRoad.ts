import type { Feature, Vec2 } from '../../../geo'
import { region } from '../../../geo/region'
import { rigid, terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { villas, type Villa } from '../mortimerVillas'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import {
  along,
  alongParts,
  cycleStand,
  gardenWall,
  hedge,
  lampColumn,
  pave,
  pitched,
  sheet,
  shrub,
  type P3,
} from '../placeParts'
import { roadSection } from '../roadSection'
import plan, { bay, cars, fenners, gatePiers, pairs, plot, road, sheds } from './plans/mortimerRoad'

// Nos 1 to 8 Mortimer Road, its west verge and the gates at the south end.
// Houses, walls, doors, side gates and lamps: Capturing Cambridge, Mortimer Road,
// photographs of January 2021, and Cambridge 2000 PC272960, 27 December 2000.
// https://capturingcambridge.org/petersfield/mortimer-road/mortimer-road/
// Corner of No. 1 and road markings: Geograph 6732823, Michael Dibb, 11 September 2020.
// Verge, fence and trees: Geograph 7867429, N Chadwick, 28 July 2023.
// South gates, piers and railings: Geograph 1162697, Mr Addlepated, 23 December 2008.
// Eaves, ridges, stacks, crowns and the 2.2 m set-back: Environment Agency 1 m lidar.
// Estimated: the garden side of the houses, sheds, rear walls, planting, the bays of
// the car park, and the open gates. They are open by day but were seen shut.

const white = 'marking:#dedbcf',
  yellow = 'marking:#d0ac4e',
  black = 'metal:#26292b',
  teal = '#5f8f8b',
  blue = '#3a7299',
  gault = 'stock:#f7f3dc',
  coping = 'stone:#c2baab',
  brick = 'stock:#e6eade',
  gravel = 'aggregate:#b5a486',
  tarmac = 'asphalt:#ab9d94'

const looks: Villa[] = [
  { brick, door: teal, yard: 0.25, stacks: [11.4, 14.1, 13.9, 13.9] },
  { brick: 'stock:#e9ece0', door: blue, yard: 0.68, stacks: [14.3, 14, 13.9, 14.1] },
  { brick: 'stock:#f4f6ea', door: teal, yard: 1, white: true, stacks: [14.2, 13.9, 14, 13.9] },
  { brick: 'stock:#eff3ee', door: teal, yard: 1.45, white: true, stacks: [14, 14.2, 13.9, 14.4] },
]

function frame(k: Kit, i: number, paint: () => void) {
  const { a, b } = pairs[i]
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), paint)
}
function house(i: number) {
  return (k: Kit, site: Feature) => {
    if (site.points.length !== 4) return
    frame(k, i, () => {
      villas(k, looks[i])
      if (i) return
      // The street name is cut in a stone plate near the corner.
      k.box(-6.78, 6.3, -2.18, 1.02, 0.44, 0.05, 'stone:#fff3dc')
      for (const [y, text, w] of [
        [6.41, 'MORTIMER', 0.92],
        [6.2, 'ROAD', 0.5],
      ] as const)
        k.sign(-6.78, y, -2.15, w, 0.19, text, 'transparent', '#3b3329', 0, {
          border: false,
          height: 0.8,
          weight: 600,
          font: 'Arial, sans-serif',
          pixelsPerMetre: 400,
        })
    })
  }
}

/** Curved sheet roof on steel posts, open to the road along local +Z. */
function shelter(k: Kit, site: Feature) {
  const [, b, c] = site.points,
    w = length(b, c) / 2,
    steel = 'metal:#9da3a4',
    zinc = 'metal:#b4b9ba'
  k.at((b[0] + c[0]) / 2, 0, (b[1] + c[1]) / 2, yawOf(b, c), () => {
    const curve: Vec2[] = [
      [0.2, 2.62],
      [-0.4, 2.86],
      [-1.15, 2.96],
      [-1.9, 2.84],
      [-2.42, 2.58],
    ]
    curve.slice(1).forEach(([z, y], i) => {
      const [Z, Y] = curve[i]
      const face: P3[] = [
        [-w, Y, Z],
        [w, Y, Z],
        [w, y, z],
        [-w, y, z],
      ]
      sheet(k, face, zinc)
      sheet(k, face.map(([p, q, r]): P3 => [p, q - 0.03, r]).reverse(), zinc)
    })
    k.box(0, 2.6, 0.2, 2 * w, 0.09, 0.04, steel)
    k.box(0, 2.56, -2.42, 2 * w, 0.09, 0.04, steel)
    for (let i = 0; i < 5; i++) {
      const x = (i / 2 - 1) * (w - 0.08)
      for (const [z, h] of [
        [0.06, 2.66],
        [-2.24, 2.66],
      ])
        k.box(x, h / 2 - 0.1, z, 0.07, h + 0.2, 0.07, steel)
      k.box(x, 2.6, -1.1, 0.06, 0.06, 2.3, steel)
    }
    for (const s of [-1, 1]) {
      k.box(s * w, 1.35, -1.1, 0.02, 2.1, 2.1, 'glass:#8ea2a6')
      for (const y of [0.3, 2.4]) k.box(s * w, y, -1.1, 0.05, 0.05, 2.3, steel)
    }
    for (let i = 0; i < 8; i++) cycleStand(k, (i - 3.5) * 1.35, -1.2)
    k.convexGround(
      [
        [-w, -2.4],
        [-w, 0.1],
        [w, 0.1],
        [w, -2.4],
      ],
      0.012,
      'asphalt:#a7a29a'
    )
  })
}

/** Black park fence: two rails between square posts with ball tops. */
function* parkRail(k: Kit, line: Vec2[]) {
  yield* alongParts(k, line, 1.8, (w, _, last) => {
    for (const y of [0.5, 0.9]) k.box(0, y, 0, w, 0.045, 0.045, black)
    for (const x of last ? [-w / 2, w / 2] : [-w / 2]) {
      k.box(x, 0.46, 0, 0.09, 1.04, 0.09, black)
      k.cyl(x, 1.01, 0, 0.06, 0.04, 0.06, black, 6)
      k.cyl(x, 1.075, 0, 0.025, 0.06, 0.07, black, 6)
    }
  })
}

/** Upright bars between two rails, from `foot` to the height at each place along. */
function bars(k: Kit, w: number, foot: number, top: (t: number) => number, gold: boolean, gap = 0.14) {
  const n = Math.max(2, Math.round(w / gap))
  for (let i = 1; i < n; i++) {
    const x = (i / n - 0.5) * w,
      h = top(i / n)
    k.box(x, (foot + h) / 2, 0, 0.018, h - foot, 0.018, black)
    if (gold) k.box(x, h + 0.04, 0, 0.032, 0.09, 0.032, '#c9a54c')
  }
}
function railing(k: Kit, line: Vec2[], foot: number, top: number, gold = false) {
  along(k, line, 1.8, (w, _, last) => {
    for (const y of [foot + 0.1, top - 0.12]) k.box(0, y, 0, w, 0.035, 0.035, black)
    bars(k, w, foot, () => top, gold)
    for (const x of last ? [-w / 2, w / 2] : [-w / 2])
      k.box(x, (foot + top) / 2 - 0.05, 0, 0.05, top - foot + 0.2, 0.05, black)
  })
}
/** An iron gate leaf from its hinge. The bars rise towards the end where they meet, or towards the hinge. */
function leaf(k: Kit, line: Vec2[], towards: 'hinge' | 'end', board = '', side = 1) {
  along(k, line, 9, (w) => {
    const top = (t: number) => 1.72 + 0.36 * (towards === 'end' ? t : 1 - t) ** 2
    for (const x of [-w / 2, w / 2]) k.box(x, 1.02, 0, 0.055, 1.9, 0.055, black)
    for (const y of [0.16, 0.95, 1.6]) k.box(0, y, 0, w, 0.045, 0.045, black)
    bars(k, w, 0.16, top, true, 0.13)
    if (!board) return
    k.box(0, 0.98, side * 0.035, w - 0.1, 0.26, 0.03, '#17191b')
    k.sign(0, 0.98, side * 0.053, w - 0.2, 0.2, board, '#17191b', '#eceae2', side > 0 ? 0 : Math.PI, {
      border: false,
      height: 0.62,
      weight: 600,
      font: 'Arial, sans-serif',
      pixelsPerMetre: 260,
    })
  })
}

function brickPier(k: Kit, [x, z]: Vec2, w: number, d: number, high: number, yaw: number) {
  terrain(k, () =>
    k.at(x, 0, z, yaw, () => {
      k.box(0, high / 2 - 0.15, 0, w, high + 0.3, d, gault)
      k.box(0, 0.12, 0, w + 0.1, 0.5, d + 0.1, gault)
      k.box(0, high + 0.05, 0, w + 0.14, 0.12, d + 0.14, 'stone:#ece4d2')
      k.box(0, high + 0.15, 0, w - 0.1, 0.1, d - 0.1, 'stone:#ece4d2')
    })
  )
}

/** Boarded gate or fence with a trellis of the same colour. */
function boards(k: Kit, line: Vec2[], tint: string) {
  along(k, line, 3, (w) => {
    k.box(0, 0.88, 0, w, 1.72, 0.04, tint)
    const n = Math.max(1, Math.round(w / 0.5))
    for (let i = 0; i <= n; i++) k.box((i / n - 0.5) * w, 0.9, 0.012, 0.045, 1.84, 0.05, tint)
    for (const y of [0.3, 1.45, 1.78]) k.box(0, y, 0.016, w, 0.07, 0.05, tint)
  })
}

function shed(k: Kit, [i, [a, b], [v, V], high, kind, doors]: (typeof sheds)[number]) {
  const tint = i === 1 && kind === 'flat' ? blue : teal,
    w = b - a,
    deep = V - v,
    wall = 'stock:#eae8d8'
  frame(k, i, () =>
    k.at((a + b) / 2, 0, -v, 0, () =>
      rigid(k, k.ground(0, -deep / 2), () => {
        const eaves = kind === 'flat' ? high : high - 0.42 * w
        k.box(0, eaves / 2 - 0.2, -deep / 2, w, eaves + 0.4, deep, wall)
        if (kind === 'flat') {
          k.box(0, high + 0.03, -deep / 2, w + 0.06, 0.08, deep + 0.06, 'brick:#9d6450')
          k.box(0, high + 0.04, -deep / 2, w - 0.4, 0.08, deep - 0.4, 'matte:#54585a')
        } else
          k.at(0, 0, -deep / 2, Math.PI / 2, () =>
            pitched(k, {
              w: deep / 2,
              d: w / 2,
              eaves,
              ridge: high,
              finish: 'slate:#a69b8d',
              wall,
              over: 0.18,
              verge: 0.12,
              trim: '#5a5148',
            })
          )
        const door = Math.min(2.15, (w - 0.3) / doors - 0.2),
          head = Math.min(2.1, eaves - 0.05)
        for (let j = 0; j < doors; j++) {
          const x = ((j + 0.5) / doors - 0.5) * (w - 0.3)
          k.box(x, head / 2, 0.02, door + 0.12, head + 0.06, 0.05, '#e4e1d7')
          for (const s of [-1, 1]) {
            k.box(x + (s * door) / 4, head / 2, 0.045, door / 2 - 0.02, head, 0.04, tint)
            for (const y of [0.35, head - 0.3])
              k.box(x + (s * door) / 4, y, 0.07, door / 2 - 0.1, 0.1, 0.02, tint)
          }
        }
      })
    )
  )
}

// Station and offset along Mortimer Road, then size and tint.
const shrubs: [s: number, n: number, size: number, tint?: string][] = [
  [24.6, 5.6, 0.9],
  [27.4, 5.6, 1.1],
  [39.6, 5.7, 1.15],
  [41.7, 5.8, 1.35, '#7b6a4c'],
  [48.7, 5.8, 1.3, '#75694a'],
  [51.6, 5.7, 1],
  [61.6, 5.7, 0.8],
  [71.4, 5.9, 1.15, '#a3a866'],
  [73.6, 5.8, 0.85, '#8f9a55'],
  [86.7, 6, 1.5, '#44603d'],
  [83.8, 5.9, 0.9],
  [94.3, 5.9, 0.9, '#8c9a5e'],
  [97.2, 5.9, 1.1],
]
const beds: [x: number, z: number, size: number, tint?: string][] = [
  [963.9, 331.9, 0.9],
  [962.7, 332.9, 0.8, '#7d9152'],
  [964.6, 334.2, 1.2],
  [964.3, 336.6, 1, '#7a5a44'],
  [966, 338.6, 1.3, '#557447'],
  [967.4, 340.4, 1.1],
  [970.2, 339.6, 1.2, '#4b6a42'],
  [973, 340, 0.9],
  [976.5, 341.6, 1.1, '#8a9a5a'],
]

const foot = 4.47
const at = ([x, z]: Vec2): [number, number, number] => [x, 0, z]
/** Station of a point along the straight part of the road. */
const station = ([x, z]: Vec2) => (z - 227.8) * 0.8815 - (x - 1014) * 0.4721

function* markings(k: Kit) {
  const way = region.roads.find((f) => f.id === 'w4235416')
  if (!way) return
  const last = way.points.length - 2
  for (let i = 0; i <= last; i++) {
    const { point, d, half } = roadSection(way, i)
    const band = (from: number, to: number, l: number, r: number, tint: string) => {
      const [p, q, t, u] = [
        point(from / d, l, -0.003),
        point(from / d, r, -0.003),
        point(to / d, r, -0.003),
        point(to / d, l, -0.003),
      ]
      terrain(k, () => {
        k.tri(p, q, t, tint)
        k.tri(p, t, u, tint)
      })
    }
    // Double yellow lines on both sides. They stop short of the gates.
    for (const side of [-1, 1])
      for (const inset of [0.2, 0.34])
        band(
          i ? 0 : 3.6,
          i === last ? 4.6 : d,
          side * (half - inset) - 0.03,
          side * (half - inset) + 0.03,
          yellow
        )
    yield
    if (i === 1) {
      for (let s = 0.6; s < d - 3; s += s < 12 ? 6 : 6.5) {
        band(s, s + (s < 12 ? 4 : 2), -0.05, 0.05, white)
        if ((s | 0) % 4 === 0) yield
      }
    }
  }
  // Give way at Mill Road, along its kerb line.
  terrain(k, () =>
    k.at(1016.6 - 0.538 * 3.35, 0, 224 + 0.843 * 3.35, Math.atan2(-0.538, 0.843), () => {
      for (const z of [0, 0.32])
        for (let x = -2.5; x < 2.7; x += 0.92) k.box(x, -0.003, z, 0.6, 0.002, 0.2, white)
    })
  )
}

const place: Place = {
  *paint(k) {
    const spot = (s: number, n = foot) => road(s, n)
    // Front gardens up to each house, then the drives between the pairs.
    for (const [i, { path }] of pairs.entries()) {
      const [from, to] = [-7.6, 7.6].map((x) => station(plot(i, x, 0)))
      pave(k, [spot(from), plot(i, -7.6, 2.35), plot(i, 7.6, 2.35), spot(to)], -0.034, gravel)
      for (const s of [-1, 1])
        pave(
          k,
          [
            spot(path + s * 1.07 - 0.65),
            plot(i, s * 1.07 - 0.65, 1.75),
            plot(i, s * 1.07 + 0.65, 1.75),
            spot(path + s * 1.07 + 0.65),
          ],
          -0.026,
          'flags:#b3aa9a'
        )
      const next = pairs[i + 1]
      if (next)
        pave(
          k,
          [spot(to), plot(i, 7.6, 4.2), plot(i + 1, -7.6, 4.2), spot(station(plot(i + 1, -7.6, 0)))],
          -0.034,
          i === 1 ? gravel : 'asphalt:#a7a096'
        )
      yield
    }
    pave(
      k,
      [spot(7.9), plot(0, -13.7, 4.4), plot(0, -7.6, 4.4), spot(station(plot(0, -7.6, 0)))],
      -0.034,
      gravel
    )
    pave(
      k,
      [spot(97.4), plot(3, 7.6, 4.4), [972.4, 325.6], [968.8, 323.6], spot(101)],
      -0.04,
      'aggregate:#8d7a60'
    )
    // The footway widens to the garden wall at the corner of Wollaston Road.
    pave(
      k,
      [
        spot(96, 4.4),
        spot(96, 4.6),
        [970.5, 319],
        [969.3, 321.4],
        [968.6, 323.8],
        [967.5, 324.4],
        spot(105, 4.4),
      ],
      -0.034,
      'pavement:#cbc5b9'
    )
    // At the corner of Mill Road the ground falls from the raised footway to the garden wall.
    terrain(k, () => {
      const p = (s: number, n: number, y: number): P3 => [road(s, n)[0], y, road(s, n)[1]]
      const [a, b, c, d, e, f, g] = [
        p(0.2, 4.42, -0.034),
        p(1.6, 4.42, 0.058),
        p(4.6, 4.42, 0.058),
        p(4.6, 4.62, 0.04),
        p(2.3, 4.95, 0),
        p(1.44, 5.75, -0.02),
        p(0.6, 5.9, -0.034),
      ]
      for (const [q, r, s] of [
        [e, g, f],
        [e, a, g],
        [e, b, a],
        [e, c, b],
        [e, d, c],
      ])
        k.tri(q, s, r, 'pavement:#cbc5b9')
    })
    // Car park between the wall, the gates and the Fenners Building.
    pave(
      k,
      [
        [938, 354.8],
        [938, 321.6],
        [941.8, 322],
        [950.4, 327.4],
        [955.7, 330.6],
        [958.6, 332],
        [961.2, 333.3],
        [967, 343.3],
        ...[70.6, 65, 60, 55, 50, 46].map((s) => fenners(s, 12)),
      ],
      -0.036,
      tarmac
    )
    pave(
      k,
      [
        gatePiers.stop,
        gatePiers.mid,
        gatePiers.east,
        [967.2, 333.1],
        [977, 338.2],
        [977.6, 342.6],
        [967.2, 343],
      ],
      -0.04,
      'aggregate:#83705a'
    )
    pave(k, [bay(1.2, 0.15), bay(13.7, 0.15), bay(13.7, 5), bay(1.2, 5)], -0.032, 'asphalt:#8b8a88')
    pave(
      k,
      [
        [936.7, 321.7],
        [938.2, 321.7],
        [938, 348.4],
        [936.7, 348.4],
      ],
      -0.03,
      'aggregate:#83705a'
    )
    terrain(k, () => {
      for (let i = 0; i < 6; i++) {
        const [x, z] = bay(1.2 + i * 2.5, 2.6)
        k.box(x, -0.028, z, 0.09, 0.002, 4.8, 'marking:#dcd9ce', 0, Math.atan2(-0.5295, 0.8483))
      }
    })
    yield
    yield* markings(k)

    for (const [name, line, depth, height] of plan.walls) {
      const kind = name.split('-')[0]
      if (kind === 'rail') yield* parkRail(k, line)
      else if (kind === 'hedge') hedge(k, line, height, depth, name === 'hedge-park' ? '#4f7340' : '#5d7a45')
      else if (kind === 'low') gardenWall(k, line, height - 0.06, brick, coping)
      else if (kind === 'mill') gardenWall(k, line, height - 0.06, 'stock:#ebe8d8', coping, depth)
      else if (kind === 'garden') gardenWall(k, line, height - 0.06, 'stock:#e2d0b4', coping, depth)
      else if (kind === 'gate') boards(k, line, name === 'gate-8' ? '#8b7a5e' : teal)
      else if (kind === 'board') boards(k, line, '#7a6148')
      else if (kind === 'gault') gardenWall(k, line, height - 0.06, gault, 'stone:#dcd3c0', depth)
      else if (kind === 'dwarf') {
        gardenWall(k, line, 0.55, gault, 'stone:#dcd3c0', depth)
        railing(k, line, 0.6, height - 0.05, true)
      }
      yield
    }
    // Iron railing in front of No. 1.
    railing(k, [plot(0, -7.4, 0.7), plot(0, -1.95, 0.7), plot(0, -1.95, 1.7)], 0, 1)
    yield
    for (const item of sheds) {
      shed(k, item)
      yield
    }

    // Gates. Ball-topped iron posts carry the two leaves across Wollaston Road.
    const west = Math.atan2(-0.4526, 0.8917)
    leaf(
      k,
      [
        [967.75, 324.35],
        [969.9, 325.15],
      ],
      'hinge'
    )
    leaf(
      k,
      [
        [965.75, 328.8],
        [967.95, 329.7],
      ],
      'hinge'
    )
    leaf(
      k,
      [
        [960.7, 333.3],
        [960.4, 335.6],
      ],
      'end',
      'UNIVERSITY OF CAMBRIDGE',
      1
    )
    leaf(
      k,
      [
        [956.6, 331.1],
        [955.5, 333.2],
      ],
      'end',
      'FENNER’S GROUND',
      -1
    )
    yield
    terrain(k, () => {
      for (const [x, z] of [
        [967.68, 324.2],
        [965.68, 328.88],
      ]) {
        k.box(x, 1.05, z, 0.2, 2.4, 0.2, black, 0, 0.4)
        k.box(x, 2.27, z, 0.28, 0.06, 0.28, black, 0, 0.4)
        k.ball(x, 2.42, z, 0.12, 0.12, 0.12, black)
      }
    })
    brickPier(k, gatePiers.stop, 0.68, 0.68, 2.2, west)
    brickPier(k, gatePiers.mid, 0.68, 0.68, 2.2, west)
    brickPier(k, gatePiers.east, 0.7, 0.5, 2, west)
    brickPier(k, gatePiers.west, 1.05, 0.68, 2.15, -0.5295)
    yield

    // Lamps at the back of the footway. The middle one carries a 20 repeater.
    const face = Math.atan2(-0.8815, -0.4721)
    for (const s of [21.5, 46.5, 89.1]) lampColumn(k, ...road(s, 4.3), face, 6, 'metal:#9aa0a0')
    terrain(k, () =>
      k.at(...at(road(46.5, 4.3)), Math.atan2(0.4721, -0.8815), () => {
        k.cyl(0, 2.6, 0.1, 0.16, 0.16, 0.02, '#c0272d', 16, Math.PI / 2)
        k.cyl(0, 2.6, 0.106, 0.12, 0.12, 0.02, '#f1f0ea', 16, Math.PI / 2)
        k.sign(0, 2.6, 0.119, 0.17, 0.12, '20', 'transparent', '#1b1b1b', 0, {
          border: false,
          height: 0.95,
          font: 'Arial, sans-serif',
          pixelsPerMetre: 900,
        })
      })
    )
    // Car park lamp with a flat cone over its lantern.
    terrain(k, () => {
      k.cyl(949.6, 1.9, 337.8, 0.05, 0.07, 4, 'metal:#8f9596', 8)
      k.cyl(949.6, 4, 337.8, 0.13, 0.09, 0.3, '#d9dcd6', 8)
      k.cyl(949.6, 4.2, 337.8, 0.08, 0.36, 0.12, 'metal:#8f9596', 12)
    })
    for (const { at, yaw, paint } of cars)
      parkedCar(k, { way: 'w1504423733', segment: 0, centre: at, yaw, paint, scale: 1, height: 1 })
    yield
    for (const [s, n, size, tint] of shrubs) {
      shrub(k, ...road(s, n), size, tint)
      yield
    }
    for (const [x, z, size, tint] of beds) {
      shrub(k, x, z, size, tint)
      yield
    }
  },
  ribbon(k, _f, _index, { point, half }) {
    const [a, b, c, d] = [
      point(0, -half, -0.021),
      point(0, half, -0.021),
      point(1, half, -0.021),
      point(1, -half, -0.021),
    ]
    k.tri(a, b, c, tarmac)
    k.tri(a, c, d, tarmac)
  },
  homes: {
    ...Object.fromEntries(pairs.map(({ id }, i) => [id, house(i)])),
    w663834525: shelter,
  },
}
export default place
