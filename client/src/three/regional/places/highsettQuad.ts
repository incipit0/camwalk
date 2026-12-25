import type { Feature, Vec2 } from '../../../geo'
import { rigid, terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { eastWay, outerRanges, southRange, undercroft, westWay } from '../highsettRanges'
import {
  arched,
  black,
  chimney,
  deck,
  flat,
  gravel,
  gutter,
  iron,
  onSite,
  pipe,
  railings,
  rect,
  sash,
  wall,
  type Opening,
} from '../hillsVillas'
import { parkedCar } from '../parking'
import type { Place } from '../placePainters'
import { boardFence, cycleStand, gardenWall, hedge, pave, sheet, shrub, type P3 } from '../placeParts'
import { frame, hills, mouth } from './plans/hillsRoadEast'
import {
  claremont,
  court,
  ends,
  gate,
  gates,
  parking,
  pool,
  range,
  southHedge,
  street,
  terrace,
} from './plans/highsettQuad'

// First court of Highsett, by Eric Lyons for Span, 1958 to 1960, with its street
// wall and gardens, and the west end of Claremont. Highsett: photograph of the
// street front, December 2018, on Wikimedia Commons, and Geograph 6430607, 2018.
// Claremont: Geograph 5399601, 2017, and 6669318 and 6669319, July 2019.
// Roof heights, trees and the line of the wall: Environment Agency 1 m lidar, 2022.
// Estimated: storey levels, the order of rooms, positions of the open ways and
// garages, the pool, planting, and everything on the court side.
const brown = 'stock:#e4d8b4',
  soil = 'aggregate:#76604d',
  lawn = 'grass:#78a556',
  slabs = 'flags:#c4bdb0'
const east = frame([958.2, 894.8], [932.5, 848.3])
const band = (f: (s: number, o: number) => Vec2, [s, S]: Vec2, [o, O]: Vec2) => [
  f(s, o),
  f(S, o),
  f(S, O),
  f(s, O),
]
const along = (a: Vec2, b: Vec2, paint: (d: number) => void, k: Kit) =>
  terrain(k, () => k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => paint(length(a, b))))

/** Brown brick with barred slits, iron gates and the name plate. */
function* streetWall(k: Kit) {
  const slits = [57.4, 64.6, 68.2, 76.4, 84.6, 92.8]
  const run = (from: number, to: number) =>
    gardenWall(k, [street(from), street(to)], 1.97, brown, 'stock:#c9bd9c', 0.3)
  const stops: Vec2[] = [gate, gates, ...slits.map((s): Vec2 => [s, s + 0.26])]
  let from = ends[0]
  for (const [a, b] of stops.sort((p, q) => p[0] - q[0])) {
    run(from, a)
    from = b
    yield
  }
  run(from, 98.03)
  run(98.03, ends[1])
  yield
  for (const s of slits)
    along(
      street(s),
      street(s + 0.26),
      (d) => {
        k.box(0, 0.35, 0, d + 0.02, 1.1, 0.3, brown)
        k.box(0, 1.44, -0.03, d + 0.02, 1.1, 0.03, black)
        for (const u of [-0.07, 0.07]) k.box(u, 1.44, 0.02, 0.025, 1.12, 0.025, iron)
      },
      k
    )
  yield
  railings(k, street(gate[0]), street(gate[1]), 1.85, { pitch: 0.1, posts: 1.1 })
  railings(k, street(gates[0]), street(gates[1]), 1.9, { pitch: 0.12, posts: 1.8 })
  yield
  along(
    street(68.6),
    street(70.5),
    (d) => {
      k.box(0, 1.76, 0.17, d, 0.52, 0.05, 'slate:#5a6167')
      k.sign(0, 1.76, 0.2, d - 0.04, 0.48, 'HIGHSETT', '#3c4247', '#d9d6cb', 0, {
        border: false,
        height: 0.46,
        weight: 500,
        tracking: 0.12,
        font: 'Georgia,serif',
      })
    },
    k
  )
  for (const s of [59.5, 61.35])
    along(
      hills(s - 0.7, -7.33),
      hills(s + 0.7, -7.33),
      () => {
        k.box(0, 0.62, 0, 1.4, 1.2, 0.44, 'matte:#33523f')
        k.box(0, 1.24, 0, 1.46, 0.05, 0.5, 'matte:#2b4535')
        k.box(0, 0.62, 0.225, 0.02, 1.1, 0.01, 'matte:#22382b')
      },
      k
    )
  // The wall ends in a slatted gate and a dark brick return beside No. 51.
  const [a, b, c]: Vec2[] = [street(ends[1]), [907.75, 925.2], [909.2, 928.7]]
  boardFence(k, [a, b], 1.75, '#3f3a36')
  gardenWall(k, [b, c], 1.75, 'stock:#868b94', 'stone:#d5cfc2', 0.3)
}

function* westGarden(k: Kit) {
  pave(
    k,
    [street(52), street(98.03), street(ends[1]), [909, 928.4], [914.4, 918.2], range(9.6, 0), range(8.5, 8.5)],
    -0.03,
    lawn
  )
  yield
  pave(
    k,
    [street(51.9), mouth(9, 2.95), mouth(16.2, 2.3), range(9.5, 0), range(8.5, 8.4)],
    -0.003,
    'asphalt:#a19f9b'
  )
  pave(k, band(range, [0.1, undercroft], [-5.6, 0]), -0.003, 'asphalt:#8f8d8a')
  for (const u of [3.2, 6.2])
    terrain(k, () => {
      const [a, b] = [range(u, -4.8), range(u, 0.4)]
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () =>
        k.box(0, 0.003, 0, 5.2, 0.006, 0.09, 'marking:#e6e4dc')
      )
    })
  yield
  // From the main gates through the range to the court.
  const [a, b] = [street(gates[0] + 0.4), street(gates[1] - 0.4)]
  pave(k, [a, b, range(25.9, 0), range(23.3, 0)], -0.003, slabs)
  pave(k, band(range, westWay, [-8.2, 0.02]), -0.002, slabs)
  // Beds along the wall, the range and the hedge.
  for (const [s, S] of [
    [53, 70.3],
    [74.6, 101],
  ])
    pave(k, [street(s), street(S), hills(S, -9.6), hills(s, -9.6)], -0.012, soil)
  for (const part of [
    [10, 22.8],
    [26.4, 52],
  ] as Vec2[])
    pave(k, band(range, part, [0, 1.3]), -0.012, soil)
  yield
  hedge(k, parking, 1.8, 0.8, '#3f5f37')
  yield
  // Dense evergreens over the wall, then a looser border below the windows.
  const deep = ['#3c5a35', '#466a3b', '#54703f', '#3f6140']
  const border: [s: number, o: number, size: number][] = [
    [55.4, -9.3, 1.7],
    [58.6, -9, 1.4],
    [63.6, -9.2, 1.8],
    [69.2, -9, 1.2],
    [78.6, -9.4, 2.7],
    [81.3, -9.6, 3],
    [83.9, -9.3, 2.5],
    [87.3, -9.3, 2],
    [93.2, -9.2, 2.4],
    [96.5, -9.4, 2.9],
    [100, -9.6, 2.4],
  ]
  for (const [i, [s, o, size]] of border.entries()) {
    shrub(k, ...hills(s, o), size, deep[i % 4])
    if (i % 2) yield
  }
  for (let u = 11; u < 52; u += 3.4) {
    if (u > 20.5 && u < 28.5) continue
    shrub(k, ...range(u, 0.9), 0.8 + ((u * 7) % 5) * 0.12, u % 2 > 1 ? '#b59b3c' : deep[Math.round(u) % 4])
    if (u % 7 < 3.4) yield
  }
  yield
  for (const [i, u] of [4.7, 7.7].entries()) {
    parkedCar(k, {
      way: 'w4235429',
      segment: 0,
      centre: range(u, -2.7),
      yaw: -1.064,
      paint: i ? 4 : 3,
      scale: 0.94,
      height: 1,
    })
    yield
  }
}

function* courtyard(k: Kit) {
  pave(
    k,
    [
      [899.9, 875.4],
      [928.5, 859.9],
      [944, 888.2],
      [938.9, 890.7],
      [937.8, 888.6],
      [919.5, 898.9],
      [920.4, 900.6],
      [915.2, 903.7],
    ],
    -0.03,
    lawn
  )
  yield
  const path = (a: Vec2, b: Vec2, w = 1.8) =>
    pave(k, band(frame(a, b), [0, length(a, b)], [-w / 2, w / 2]), -0.004, slabs)
  path([902.4, 874.4], [911.8, 892.4], 2)
  path([911.4, 891.6], [916.5, 900.4], 2)
  path([924.6, 862.7], [934.5, 879], 2)
  path([934.1, 878.2], [938.8, 888], 2)
  path([937.9, 876.6], [911.4, 892.1])
  pave(k, band(east, eastWay, [-8.95, 0.02]), -0.002, slabs)
  // Ways under both links of the south range, and the terrace of the pool.
  pave(
    k,
    [
      [915, 903.6],
      [920.6, 900.4],
      [922.2, 904.7],
      [917.1, 907.5],
    ],
    -0.003,
    slabs
  )
  pave(
    k,
    [
      [938.6, 890.8],
      [944, 888],
      [946, 891.4],
      [941.2, 894.1],
    ],
    -0.003,
    slabs
  )
  pave(k, band(court, [-10.3, 4.2], [-4.4, 4.2]), -0.005, slabs)
  yield
  rigid(k, k.ground(...pool.at), () =>
    k.at(pool.at[0], 0, pool.at[1], yawOf(court(0, 0), court(1, 0)), () => {
      const h = pool.half
      for (const [y, w, tall] of [
        [0.06, h * 2 - 0.3, 0.22],
        [0.31, h * 2, 0.26],
      ])
        for (const s of [-1, 1]) {
          k.box(0, y, s * (w / 2 - 0.18), w, tall, 0.36, 'stock:#dcd8cc')
          k.box(s * (w / 2 - 0.18), y, 0, 0.36, tall, w - 0.72, 'stock:#dcd8cc')
        }
      deck(
        k,
        [
          [-h, h],
          [h, h],
          [h, -h],
          [-h, -h],
        ].map(([x, z]): Vec2 => [x * 0.82, z * 0.82]),
        0.26,
        'water:#5b6d5c'
      )
      for (let i = 0; i < 16; i++)
        k.box(
          -1.1 + ((i * 7) % 11) * 0.17,
          0.5,
          -0.9 + ((i * 5) % 9) * 0.2,
          0.02,
          0.7,
          0.03,
          '#7f9a4a',
          0,
          i,
          0.08
        )
    })
  )
  for (const [x, z, yaw] of [
    [913, 883.4, 1.07],
    [926.6, 882.6, 2.64],
  ])
    rigid(k, k.ground(x, z), () => k.at(x, 0, z, yaw, () => bench(k)))
  yield
  for (const [i, [x, z]] of (
    [
      [905.6, 873.6],
      [910.4, 871],
      [915.3, 868.4],
      [921.6, 865],
      [931.3, 868],
      [934.7, 874],
      [940.4, 884.2],
      [933.6, 889.9],
      [929, 892.4],
      [924.4, 895],
      [907.4, 887.4],
      [903.6, 880.2],
    ] as Vec2[]
  ).entries()) {
    shrub(k, x, z, 0.8 + (i % 4) * 0.16, i % 3 ? '#5d7f45' : '#8d9a45')
    if (i % 4 === 3) yield
  }
}
function bench(k: Kit) {
  const oak = 'matte:#8d7657'
  for (let i = 0; i < 4; i++) k.box(0, 0.44, -0.2 + i * 0.13, 1.6, 0.03, 0.1, oak)
  for (let i = 0; i < 3; i++) k.box(0, 0.58 + i * 0.13, -0.27 - i * 0.02, 1.6, 0.09, 0.03, oak)
  for (const s of [-0.75, 0.75]) {
    k.box(s, 0.4, -0.26, 0.07, 0.95, 0.07, oak)
    k.box(s, 0.28, 0.2, 0.07, 0.65, 0.07, oak)
  }
}

function* southGardens(k: Kit) {
  pave(
    k,
    [
      [914.4, 918.2],
      [921, 914.6],
      [917.1, 907.5],
      [922.2, 904.7],
      [923.4, 906.9],
      [942.5, 896.4],
      [941.2, 894.1],
      [946, 891.4],
      [950.3, 899.2],
      [955, 906],
      [951.7, 920.1],
      [931.6, 931.1],
      [927, 932.8],
      [921.2, 922.4],
      [909.2, 928.7],
      [906.7, 922.8],
    ],
    -0.03,
    lawn
  )
  yield
  hedge(k, southHedge, 1.8, 0.8, '#4a6b3a')
  yield
  for (const [x, z, size] of [
    [925.5, 907.4, 1.1],
    [930, 904.9, 0.9],
    [935, 902.2, 1.2],
    [940, 899.3, 0.9],
    [923.4, 918.6, 1.7],
    [926.4, 920.5, 2.1],
    [929.8, 923.4, 1.8],
  ])
    shrub(k, x, z, size, size > 1.5 ? '#41603a' : '#6d8a4a')
  yield
}

/** South side of No. 51, the garden of Claremont and the mouth of its drive. */
function* drive(k: Kit) {
  pave(k, band(claremont, [-0.1, 14.1], [0, 4.1]), 0.001, 'setts:#fbf6ef')
  // Raised bed under the street window, and three cycle hoops.
  const bed = [claremont(0.4, 0.3), claremont(0.4, 1.15), claremont(8.7, 1.15), claremont(8.7, 0.3)]
  gardenWall(k, bed, 0.38, 'stock:#868b94', 'stock:#7a7f88', 0.2)
  pave(k, band(claremont, [0.4, 8.7], [0.05, 1.1]), 0.3, 'aggregate:#5d4c3d')
  yield
  for (let i = 0; i < 6; i++) {
    const [x, z] = claremont(1.2 + i * 1.3, 0.65)
    rigid(k, k.ground(x, z) + 0.3, () => {
      for (let j = 0; j < 4; j++)
        k.box(
          x + (j % 2) * 0.24 - 0.12,
          0.2,
          z + (j >> 1) * 0.2 - 0.1,
          0.05,
          0.4,
          0.26,
          'foliage:#7f9550',
          0.2,
          j * 1.3,
          0.3
        )
    })
  }
  for (const s of [10, 11, 12]) {
    const [x, z] = claremont(s, 2.6)
    terrain(k, () => k.at(x, 0, z, yawOf(claremont(0, 0), claremont(1, 0)), () => cycleStand(k, 0, 0)))
  }
  yield
  pave(k, [terrace(-3.6, 0), terrace(3.2, 0), terrace(2.4, 3.3), terrace(-3.4, 3.45)], -0.017, soil)
  pave(k, [terrace(3.2, 0), terrace(9, 0), terrace(6, 1.8), terrace(2.4, 3.3)], -0.016, gravel)
  hedge(k, [terrace(-3, 2.9), terrace(1.2, 2.9)], 1.3, 0.9, '#3f6138')
  hedge(k, [terrace(-3.4, -5), terrace(-3.4, 2.6)], 1.6, 0.8, '#4c6e3a')
  yield
  for (const [s, o, size, tint] of [
    [-1.6, 1.5, 1.4, '#93873c'],
    [0.4, 1.7, 1.2, '#5d7f45'],
    [2.2, 1.9, 0.9, '#a8983f'],
    [3.9, 0.9, 0.7, '#46683a'],
    [8.8, 0.7, 0.6, '#7b4a3a'],
  ] as [number, number, number, string][])
    shrub(k, ...terrace(s, o), size, tint)
  yield
  for (const [x, z] of [
    [922.2, 946.9],
    [925.8, 953.4],
  ])
    rigid(k, k.ground(x, z), () => {
      k.cyl(x, 0.42, z, 0.07, 0.085, 1, iron, 10)
      k.cyl(x, 0.93, z, 0.1, 0.1, 0.05, iron, 10)
      k.ball(x, 1.03, z, 0.09, 0.09, 0.09, iron)
    })
  const [x, z] = [929.6, 944.3]
  rigid(k, k.ground(x, z), () =>
    k.at(x, 0, z, yawOf([0, 0], [-0.478, -0.878]), () => {
      for (const s of [-0.28, 0.28]) k.box(s, 0.5, 0, 0.05, 1, 0.05, iron)
      k.box(0, 0.85, 0.03, 0.7, 0.5, 0.03, '#ece9df')
    })
  )
  lantern(k, 940.2, 946.1)
}
/** Victorian street lantern with a ladder bar. */
function lantern(k: Kit, x: number, z: number) {
  rigid(k, k.ground(x, z), () =>
    k.at(x, 0, z, 0.5, () => {
      k.cyl(0, 0.35, 0, 0.09, 0.13, 0.9, iron, 10)
      k.cyl(0, 1.65, 0, 0.045, 0.07, 1.9, iron, 10)
      k.cyl(0, 2.55, 0, 0.09, 0.05, 0.12, iron, 10)
      k.box(0, 2.42, 0, 0.7, 0.03, 0.03, iron)
      k.cyl(0, 2.9, 0, 0.2, 0.11, 0.5, 'glass:#a9b3ae', 4, 0, Math.PI / 4)
      for (const a of [0, 1, 2, 3]) {
        const [s, c] = [Math.sin((a * Math.PI) / 2), Math.cos((a * Math.PI) / 2)]
        k.rod(s * 0.11, 2.64, c * 0.11, s * 0.2, 3.16, c * 0.2, 0.012, iron, 4)
      }
      k.cyl(0, 3.24, 0, 0.05, 0.25, 0.18, iron, 4)
      k.cyl(0, 3.38, 0, 0.012, 0.05, 0.12, iron, 6)
    })
  )
}

function* mouthPaint(k: Kit) {
  terrain(k, () => {
    for (const s of [4.7, 5.1])
      for (let o = -2.7; o < 2.6; o += 0.9) {
        const [x, z] = mouth(s, o + 0.3)
        k.at(x, 0, z, yawOf(mouth(0, 0), mouth(0, 1)), () =>
          k.box(0, 0.003, 0, 0.6, 0.006, 0.18, 'marking:#e6e4dc')
        )
      }
    for (const side of [-1, 1])
      for (const o of [2.55, 2.7]) {
        const [a, b] = [mouth(5.4, side * o), mouth(18, side * o)]
        k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () =>
          k.box(0, 0.003, 0, length(a, b), 0.006, 0.06, 'marking:#d9b73c')
        )
      }
  })
  yield
}

// West end of Claremont: dark gault, two stone bays and a carved door head. The
// next house keeps the standard model, so the roof ends square against it.
const smoke = 'stock:#d2d6d4',
  ashlar = 'stone:#c6bfb0'
function claremontEnd(k: Kit, site: Feature) {
  const [a, b] = site.points,
    [l, r] = [3.4, 11.86],
    d = 6.7,
    eaves = 6.9,
    ridge = 9
  const single = (x: number): Opening => ({ ...sash(x, 4.15, 0.98, 1.8), cols: [], rows: [0.5], sill: ashlar })
  onSite(k, a, b, () => {
    const xs = [5.05, 7.5, 9.95]
    wall(k, [l, r, -0.4, eaves], smoke, [
      ...xs.map(single),
      {
        ring: arched(7.5, 0.1, 1.15, 2.75),
        glass: '#2c3b36',
        rows: [0.76],
        bar: 0.06,
        deep: 0.35,
        frame: '#dcd8cc',
      },
    ])
    for (const x of [xs[0], xs[2]]) stoneBay(k, x)
    // Four panels, a knob and a step.
    for (const u of [-0.24, 0.24])
      for (const [y, h] of [
        [0.52, 0.62],
        [1.42, 0.86],
      ])
        k.box(7.5 + u, y, -0.335, 0.36, h, 0.02, '#3a4d46')
    k.ball(7.9, 1.05, -0.31, 0.035, 0.035, 0.035, 'metal:#b59a5b')
    k.box(7.5, 0.02, 0.05, 1.35, 0.14, 0.55, ashlar)
    // Keystone with a carved head, and blocks at the springing.
    k.box(7.5, 3.02, 0.1, 0.26, 0.42, 0.2, ashlar)
    k.box(7.5, 3.02, 0.22, 0.16, 0.24, 0.08, ashlar)
    for (const s of [-1, 1]) k.box(7.5 + s * 0.85, 2.2, 0.05, 0.46, 0.14, 0.12, ashlar)
    k.sign(4.05, 4.62, 0.03, 0.9, 0.2, 'CLAREMONT', '#c6ae80', '#6b5a3c', 0, {
      border: false,
      height: 0.6,
      weight: 600,
    })
    for (let x = l + 0.25; x < r; x += 0.47) k.box(x, eaves - 0.24, 0.14, 0.12, 0.24, 0.28, ashlar)
    k.box((l + r) / 2, eaves - 0.42, 0.03, r - l, 0.1, 0.06, ashlar)
    k.box((l + r) / 2, eaves - 0.05, 0.16, r - l, 0.1, 0.34, '#d9d3c4')
    k.at(l, 0, -d / 2, -Math.PI / 2, () => flat(k, -d / 2, d / 2, -0.4, eaves, 0, smoke))
    k.at((l + r) / 2, 0, -d, Math.PI, () =>
      wall(k, [-(r - l) / 2, (r - l) / 2, -0.4, eaves], smoke, [
        ...[-2.6, 0.2, 2.8].map((x) => ({ ...single(x), sill: ashlar })),
        ...[-2.6, 2.8].map((x): Opening => ({ ...sash(x, 1, 1, 1.5), cols: [], rows: [0.5] })),
        { ring: rect(0.2, 0.05, 0.9, 2.2), glass: '#4b5d57' },
      ])
    )
    pipe(k, r - 0.12, -0.2, eaves - 0.3)
    // Roof, hipped at the west and square at the party wall.
    const over = 0.35,
      slope = (ridge - eaves) / (d / 2),
      low = eaves - slope * over,
      slate = 'slate:#dadde0'
    const p = (x: number, y: number, z: number): P3 => [x, y, z]
    const peak = p(l + d / 2, ridge, -d / 2)
    sheet(k, [p(l - over, low, over), p(r, low, over), p(r, ridge, -d / 2), peak], slate)
    sheet(k, [p(r, low, -d - over), p(l - over, low, -d - over), peak, p(r, ridge, -d / 2)], slate)
    sheet(k, [p(l - over, low, -d - over), p(l - over, low, over), peak], slate)
    k.at(r, 0, -d / 2, Math.PI / 2, () =>
      sheet(k, [p(-d / 2, eaves, 0), p(d / 2, eaves, 0), p(0, ridge, 0)], smoke)
    )
    for (const z of [over + 0.04, -d - over - 0.04])
      k.box((l - over + r) / 2, low - 0.02, z, r - l + over, 0.1, 0.11, gutter)
    k.box(l - over - 0.04, low - 0.02, -d / 2, 0.11, 0.1, d + 2 * over, gutter)
    k.rod(...peak, r, ridge, -d / 2, 0.08, slate, 6)
    k.rod(l - over, low + 0.03, over, ...peak, 0.05, 'metal:#7d8387', 4)
    chimney(k, [9.4, -d / 2], [1.25, 0.8], [8.4, 11], smoke, { pots: 3 })
    k.box(9.4, 9.75, -d / 2, 1.36, 0.1, 0.9, ashlar)
    // Low lean-to at the west end.
    k.at(l / 2, 0, -d / 2, 0, () => {
      const h = 2.1
      k.at(0, 0, d / 2 - 0.4, 0, () =>
        wall(
          k,
          [
            [-l / 2, -0.4],
            [l / 2, -0.4],
            [l / 2, 2.85],
            [-l / 2, h],
          ],
          smoke,
          [{ ring: rect(0.4, 0.05, 0.9, 1.95), glass: '#3a5148' }]
        )
      )
      k.at(0, 0, -d / 2, Math.PI, () =>
        wall(
          k,
          [
            [-l / 2, -0.4],
            [l / 2, -0.4],
            [l / 2, h],
            [-l / 2, 2.85],
          ],
          smoke
        )
      )
      k.at(-l / 2, 0, -0.2, -Math.PI / 2, () =>
        wall(k, [-d / 2 + 0.2, d / 2 - 0.2, -0.4, h], smoke, [
          { ...sash(0.8, 0.95, 1.1, 0.95), cols: [0.5], rows: [] },
        ])
      )
      sheet(
        k,
        [
          p(-l / 2 - 0.15, h - 0.03, -d / 2 - 0.1),
          p(-l / 2 - 0.15, h - 0.03, d / 2 - 0.25),
          p(l / 2, 2.88, d / 2 - 0.25),
          p(l / 2, 2.88, -d / 2 - 0.1),
        ],
        slate
      )
    })
  })
}
/** Canted stone bay with a moulded flat cap. */
function stoneBay(k: Kit, x: number) {
  const line: Vec2[] = [
    [x - 1.1, 0],
    [x - 0.68, 0.6],
    [x + 0.68, 0.6],
    [x + 1.1, 0],
  ]
  line.slice(1).forEach((b, i) => {
    const a = line[i],
      w = length(a, b),
      n = i === 1 ? 2 : 1
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () =>
      wall(
        k,
        [-w / 2, w / 2, -0.4, 2.85],
        ashlar,
        Array.from({ length: n }, (_, j) => ({
          ring: rect(((j + 0.5) / n - 0.5) * (w - 0.08), 0.75, n > 1 ? 0.55 : 0.46, 1.75),
          rows: [0.5],
          deep: 0.09,
        }))
      )
    )
  })
  const cap = (d: number): Vec2[] => [
    [x - 1.1 - d, 0],
    [x - 0.68 - d * 0.6, 0.6 + d],
    [x + 0.68 + d * 0.6, 0.6 + d],
    [x + 1.1 + d, 0],
  ]
  for (const [d, y, h] of [
    [0.07, 2.72, 0.13],
    [0.16, 2.85, 0.16],
  ]) {
    const ring = cap(d)
    ring.slice(1).forEach((b, i) => {
      const a = ring[i]
      sheet(
        k,
        [
          [a[0], y, a[1]],
          [b[0], y, b[1]],
          [b[0], y + h, b[1]],
          [a[0], y + h, a[1]],
        ],
        ashlar
      )
    })
    deck(k, ring, y, ashlar, true)
    deck(k, ring, y + h, ashlar)
  }
}

const place: Place = {
  *paint(k) {
    yield* mouthPaint(k)
    yield* streetWall(k)
    yield* westGarden(k)
    yield* courtyard(k)
    yield* southGardens(k)
    yield* drive(k)
  },
  homes: {
    w134696847: outerRanges,
    w134696856: southRange,
    w134806818: claremontEnd,
  },
}
export default place
