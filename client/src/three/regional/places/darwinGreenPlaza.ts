import type { Vec2 } from '../../../geo'
import type { Kit } from '../../kit'
import { boundarySpan } from '../boundarySpan'
import type { Place } from '../placePainters'
import { along, cycleStand, pave, shrub, type P3 } from '../placeParts'
import type { roadSection } from '../roadSection'
import { strip } from '../ruralParts'
import { gardens, seats, stands } from './plans/darwinGreenPlaza'

// Darwin Green Plaza. The 2014 public-realm report §§2.3–6, 8.24–6,
// 8.42–5 describes grey courses, plough lines, rain gardens, cycle
// parking and pebble seats. The broad paved areas, set back from the
// shop fronts and from the carriageway, are visible in the 2024 photos.
// Estimate the pattern and the furniture, keeping the market space open.
// https://democracy.cambridge.gov.uk/documents/s27331/141410REM%20Public%20realm%20for%20Darwin%20Green%20Local%20Centre.pdf
// https://www.geograph.org.uk/photo/7850229
// https://www.andrewhatfield.co.uk/blog/darwin-green-cambridge-for-david-wilson-homes
const silver = 'pavers:#d0cfc9'
const cement = 'stone:#b9b5aa'
const plough: [Vec2, Vec2][] = [
  // Perpendicular to the shop windows on the north side.
  [
    [-1179.84, -2406.9],
    [-1189.34, -2397.88],
  ],
  [
    [-1171.79, -2398.42],
    [-1184.12, -2386.71],
  ],
  [
    [-1164.83, -2391.09],
    [-1177.67, -2378.91],
  ],
  [
    [-1162.63, -2388.77],
    [-1191.35, -2361.51],
  ],
  [
    [-1157.61, -2383.48],
    [-1179.73, -2362.48],
  ],
  [
    [-1151.27, -2376.8],
    [-1168.68, -2360.28],
  ],
  [
    [-1142.32, -2367.37],
    [-1153.42, -2356.84],
  ],
  [
    [-1139.23, -2364.11],
    [-1148.07, -2355.71],
  ],
  [
    [-1132.34, -2356.86],
    [-1139.4, -2350.16],
  ],
  [
    [-1124.84, -2348.95],
    [-1132.24, -2341.93],
  ],
  [
    [-1122.08, -2346.05],
    [-1129.41, -2339.1],
  ],
  // Turning slightly at the community rooms opposite.
  [
    [-1156.14, -2318.53],
    [-1135.61, -2335.45],
  ],
  [
    [-1158.24, -2321.08],
    [-1137.09, -2338.51],
  ],
  [
    [-1166.38, -2330.96],
    [-1145.93, -2347.81],
  ],
  [
    [-1168.73, -2333.81],
    [-1150.35, -2348.96],
  ],
  [
    [-1172.8, -2338.75],
    [-1158.29, -2350.71],
  ],
  [
    [-1177.51, -2344.46],
    [-1167.45, -2352.76],
  ],
  [
    [-1179.86, -2347.32],
    [-1172.07, -2353.74],
  ],
]

// Low rounded concrete seats, flattened across the top and pulled
// in at the ground. Their axes are also used in the collision plan.
function pebble(k: Kit, w: number, d: number, finish: string) {
  const point = (i: number, h: number, r: number): P3 => {
    const a = (i * Math.PI) / 6
    return [0.5 * w * r * Math.cos(a), h, 0.5 * d * r * Math.sin(a)]
  }
  for (let i = 0; i < 12; i++) {
    let a = point(i, -0.045, 0.72),
      b = point(i + 1, -0.045, 0.72)
    for (const [h, r] of [
      [0.11, 0.96],
      [0.26, 1],
      [0.403, 0.88],
      [0.46, 0.63],
    ]) {
      const c = point(i, h, r),
        e = point(i + 1, h, r)
      k.tri(a, c, e, finish)
      k.tri(a, e, b, finish)
      a = c
      b = e
    }
    k.tri([0, 0.46, 0], b, a, finish)
  }
}

function rainGarden(k: Kit, line: [Vec2, Vec2]) {
  along(k, line, 6, (w) => {
    const end = w / 2 - 0.085
    k.box(0, 0.047, -0.186, w - 0.26, 0.16, 1.14, 'aggregate:#746554')
    for (const x of [-end, end]) k.box(x, 0.136, -0.15, 0.17, 0.38, 1.56, cement)
    k.box(0, 0.136, -0.844, w - 0.34, 0.38, 0.17, cement)
    k.box(0, 0.173, 0.64, w - 0.32, 0.43, 0.56, cement)
    for (let j = 0; j < 5; j++)
      k.box(0, 0.427, 0.418 + j * 0.111, w - 0.24, 0.076, 0.094, j % 2 ? '#a17a54' : '#927152')
  })
  const [[x, z], [u, v]] = line
  for (const [i, t] of [0.1, 0.24, 0.56, 0.73, 0.89].entries()) {
    const offset = i % 2 ? 0.059 : -0.042
    shrub(
      k,
      x + (u - x) * t - (v - z) * offset,
      z + (v - z) * t + (u - x) * offset,
      i % 2 ? 0.52 : 0.68,
      i % 2 ? '#687e4c' : '#74885a'
    )
  }
}

// The usual 2.95 m half-width reaches through the Balfour Lane garage
// doors. Move the running surface east where the two low houses pinch
// the west margin. The eastern flags meet the private forecourts and
// the other end returns to the Galton Road junction without a step.
function balfour(k: Kit, index: number, s: ReturnType<typeof roadSection>) {
  type Width = [paving: number, left: number, right: number, edge: number]
  const bend: Width = [-4.48, -3.25, 1.65, 3.13]
  const joint: Width = [-4.57, -3.4, 1.33, 2.88]
  const lane: Width = [-5.68, -4.03, 1.04, 2.33]
  const end: Width = [-4.43, -2.95, 2.95, 4.43]
  function run(t: number, u: number, a: Width, b: Width) {
    const edge = (i: number, dr = 0): Vec2 => [a[i] + dr, b[i] + dr]
    strip(k, s, edge(0), edge(1), 'flags:#d4cabe', -0.016, t, u)
    strip(k, s, edge(1), edge(2), 'herringbone:#ad9e8e', -0.012, t, u)
    strip(k, s, edge(2), edge(3), 'flags:#d4cabe', -0.016, t, u)
    strip(k, s, edge(1), edge(1, 0.15), 'pavers:#797770', -0.011, t, u)
    strip(k, s, edge(2, -0.15), edge(2), 'pavers:#797770', -0.011, t, u)
  }
  if (!index) {
    // Fill the outside of the turn where w1545656969 drops its kerbs.
    pave(
      k,
      [
        [-1165.08, -2453.57],
        [-1166.85, -2456.11],
        [-1169.31, -2454.17],
        [-1167.53, -2451.47],
      ],
      -0.018,
      'flags:#d4cabe'
    )
    run(0, 1, bend, joint)
    return
  }
  run(0, 12 / s.d, joint, lane)
  run(12 / s.d, 88 / s.d, lane, lane)
  run(88 / s.d, 1, lane, end)
}

const place: Place = {
  ribbon(k, f, index, s) {
    if (f.id === 'w656658120') return balfour(k, index, s)
    // These four ways are closed pedestrian areas. Fill their interiors
    // and carry the paving past their line to the doors and dropped kerbs.
    const court = f.id === 'w1213801109',
      reverse = court || f.id === 'w1431133619'
    const finish = court ? 'herringbone:#cbc2b3' : silver
    if (!index) pave(k, f.points.slice(0, -1), -0.027, finish)
    const side = reverse ? -1 : 1
    strip(k, s, side * (court ? -1.45 : -2.12), 0, finish, -0.027)
    strip(k, s, 0, side * 0.18, 'pavers:#96958d', -0.025)
  },
  *paint(k) {
    for (const [i, [a, b]] of plough.entries()) {
      const w = i % 3 === 0 ? 0.46 : 0.24
      pave(k, boundarySpan(a, b, w).points, -0.023, 'pavers:#a8a99f')
      if (i % 4 === 0) pave(k, boundarySpan(a, b, 0.082).points, -0.022, 'pavers:#767873')
      yield
    }
    for (const bed of gardens) {
      rainGarden(k, bed)
      yield
    }
    for (const [i, [a, b, d]] of seats.entries()) {
      along(k, [a, b], 4, (w) => pebble(k, w, d, i % 2 ? 'stone:#bab7ab' : 'stone:#d6d1c6'))
      yield
    }
    for (const line of stands) {
      along(k, line, 6, (w) => {
        const n = Math.round(w) + 1
        for (let i = 0; i < n; i++) cycleStand(k, (i / (n - 1) - 0.5) * (w - 0.08), 0, 'metal:#7d8381')
      })
      yield
    }
  },
}
export default place
