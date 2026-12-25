import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import {
  band,
  casement,
  creeper,
  panel,
  pierced,
  slate,
  wall,
  white,
  type Hole,
} from '../regional/libraryParts'
import { pitched, sheet, type P3 } from '../regional/placeParts'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// 119 Mill Road: a three-storey range and a pair of older gabled cottages. The
// Cambridge Maths School has used it since September 2023 (Ofsted, June 2026,
// https://reports.ofsted.gov.uk/provider/46/149596).
// Front and creeper: Allies and Morrison and Beacon Planning, views of 2017,
//   https://pactcambridge.org/wp-content/uploads/17_2245_FUL-TOWNSCAPE_AND_VIEWS_ASSESSMENT-2264815.pdf
// Front in about 2021: https://www.cfci.org.uk/awards/awards-winners/2022-2/former-mill-road-library-cambridge/
// East side, about 2020 and September 2023:
//   https://www.rocktownsend.co.uk/residential-projects/phase-2-mill-road-cambridge
// Roof ridges, valleys and flat roofs: 1 m lidar. The ridges of the cottages run
// back from the street. Ground-floor openings of the cottages are estimates.
const buff = 'stock:#e8cf9f',
  gable = 'stock:#dcc59c',
  old = 'stock:#a08868',
  red = 'brick:#c99f86',
  felt = '#85878a',
  foot = -0.4
const leaves = ['#5f7f38', '#6f8a3e', '#8a6038', '#55752f', '#93803f', '#7b8f45', '#67823a'],
  bare = ['#8a7a55', '#7f8450', '#84663f']

/** White window with red courses above and below it. */
function light(k: Kit, x: number, sill: number, w = 1.05, h = 1.25, dressed = true) {
  const hole: Hole = [x - w / 2, x + w / 2, sill, sill + h]
  casement(k, hole, { frame: white, back: 0.012, lights: 1, rail: h * 0.55, glass: 'glass:#4c585f' })
  if (!dressed) return k.box(x, sill - 0.05, 0.05, w + 0.1, 0.08, 0.12, white)
  k.box(x, sill - 0.09, 0.02, w + 0.24, 0.16, 0.05, red)
  k.box(x, sill + h + 0.1, 0.008, w + 0.24, 0.2, 0.03, red)
}

/** Shallow white bay window at first floor. */
function oriel(k: Kit, x: number, sill: number, w: number) {
  const d = 0.42,
    h = 1.35
  k.box(x, sill - 0.16, d / 2, w + 0.06, 0.32, d + 0.02, white)
  k.box(x, sill + h + 0.07, d / 2 + 0.03, w + 0.14, 0.14, d + 0.08, white)
  k.at(x, 0, d, 0, () => casement(k, [-w / 2, w / 2, sill, sill + h], { frame: white, lights: 3, rail: 0.85 }))
  for (const s of [-1, 1])
    k.at(x + (s * w) / 2, 0, d / 2, (s * Math.PI) / 2, () =>
      casement(k, [-d / 2, d / 2, sill, sill + h], { frame: white, rail: 0.85 })
    )
}

/** Brick bay on both floors of a cottage, with white windows. */
function canted(k: Kit, x: number) {
  const plan: Vec2[] = [
    [-1.2, 0],
    [-0.72, 0.6],
    [0.72, 0.6],
    [1.2, 0],
  ]
  k.at(x, 0, 0, 0, () => {
    plan.slice(1).forEach(([X, Z], i) => {
      const [u, v] = plan[i],
        w = Math.hypot(X - u, Z - v)
      k.at((u + X) / 2, 0, (v + Z) / 2, yawOf([u, v], [X, Z]), () => {
        const g = i === 1 ? 0.6 : 0.27,
          holes: Hole[] = [
            [-g, g, 0.75, 2.05],
            [-g, g, 3.1, 4.5],
          ]
        pierced(k, [-w / 2, w / 2], [foot, 5.05], holes, old)
        for (const hole of holes) casement(k, hole, { frame: white, back: -0.05, rail: 0.78 })
        for (const y of [0.7, 3.05]) k.box(0, y, 0.03, 2 * g + 0.12, 0.09, 0.14, 'stone:#b9ae9b')
      })
    })
    sheet(
      k,
      [
        [-1.2, 5.05, 0.005],
        [-0.72, 5.05, 0.6],
        [0.72, 5.05, 0.6],
        [1.2, 5.05, 0.005],
      ],
      '#6f675c'
    )
  })
}

/** Carved white boards and a spike on a front gable, with its peak at x = 0. */
function carved(k: Kit, half: number, eaves: number, ridge: number) {
  const pitch = Math.atan2(ridge - eaves, half),
    n = 9
  for (const s of [-1, 1])
    for (let i = 0; i < n; i++) {
      const t = (i + 0.6) / n
      k.box(
        s * half * (1.04 - t),
        eaves + (ridge - eaves) * t - 0.27,
        0.24,
        0.26,
        0.16,
        0.035,
        white,
        0,
        0,
        -s * pitch
      )
    }
  k.box(0, ridge + 0.1, 0.25, 0.09, 1.5, 0.09, white)
  k.cyl(0, ridge + 1.05, 0.25, 0.005, 0.06, 0.42, white, 4)
  k.box(0, ridge - 0.62, 0.24, 0.2, 0.16, 0.05, white)
}

function range(k: Kit) {
  // X runs east along the south gable from its street corner, and Z south.
  const w = 7.8,
    long = 31.07,
    eaves = 8.2,
    ridge = 10.95
  k.at(w / 2, 0, -long / 2, Math.PI / 2, () =>
    pitched(k, {
      w: long / 2,
      d: w / 2,
      eaves,
      ridge,
      finish: slate,
      wall: gable,
      over: 0.3,
      verge: 0.12,
      trim: white,
    })
  )
  // South gable, with its lower right part behind the stack
  k.at(w / 2, 0, 0, 0, () => {
    const n = w / 2
    panel(k, -n, n, foot, eaves, gable)
    light(k, -2.3, 5.75, 0.7, 1.35, false)
    light(k, -1.05, 5.75, 0.7, 1.35, false)
    for (const x of [-2.3, -1.05]) k.box(x, 7.2, 0.01, 0.86, 0.2, 0.03, red)
    oriel(k, -1.55, 3.7, 1.75)
    k.box(-n + 0.1, 5.4, 0.08, 0.1, 5.4, 0.1, white)
    k.box(-n + 0.1, 8, 0.12, 0.26, 0.26, 0.2, white)
    creeper(k, [-n + 0.35, 1.6], [3.1, 10.6], 420, bare, {
      size: 0.27,
      clear: [
        [-2.7, -0.7, 5.7, 7.3],
        [-2.5, -0.6, 3.4, 5.2],
      ],
      z: 0.01,
      patch: 0.5,
      top: (x) => eaves + (1 - Math.abs(x) / n) * (ridge - eaves) - 0.1,
    })
  })
  // Porch across the foot of the gable
  k.at(2.3, 0, 0, 0, () => {
    const n = 2,
      d = 1.55
    sheet(
      k,
      [
        [-n - 0.15, 2.25, d + 0.2],
        [n + 0.1, 2.25, d + 0.2],
        [n + 0.1, 3.05, 0],
        [-n - 0.15, 3.05, 0],
      ],
      'slate:#7d6f62'
    )
    k.box(-0.02, 2.22, d + 0.24, 2 * n + 0.3, 0.12, 0.1, white)
    k.at(0, 0, d, 0, () => {
      pierced(k, [-n, n], [foot, 2.3], [[-1.35, -0.4, 0, 2.05]], 'stock:#d8c9a8')
      panel(k, -1.35, -0.4, 0, 2.05, '#e4dfd0', -0.05)
      k.box(-0.87, 1.02, -0.02, 0.8, 1.94, 0.05, '#d9d2be')
      k.box(-0.55, 1.05, 0.03, 0.05, 0.14, 0.06, 'metal:#8d8d88')
      casement(k, [0.1, 1.55, 0.95, 1.95], { frame: white, back: 0.01, lights: 2 })
    })
    for (const s of [-1, 1])
      k.at(s * n, 0, d / 2, (s * Math.PI) / 2, () => {
        panel(k, -d / 2, d / 2, foot, 2.3, 'stock:#d8c9a8')
        k.tri([-s * (d / 2), 2.3, 0], [s * (d / 2), 2.3, 0], [s * (d / 2), 3, 0], 'stock:#d8c9a8')
      })
  })
  // The side towards the library is out of sight.
  k.at(0, 0, -long / 2, -Math.PI / 2, () => panel(k, -long / 2, long / 2, foot, eaves, buff))
  // East side, free of the cottages north of its middle. Distances run from its north end.
  k.at(w, 0, -long / 2, Math.PI / 2, () => {
    const n = long / 2,
      at = (d: number) => n - d
    panel(k, at(17.7), n, foot, eaves, buff)
    panel(k, -n, at(17.7), 3, eaves, buff)
    for (const d of [1.4, 3.05, 4.8, 7.3, 9.9, 12.2, 14.6, 16.6, 19.2]) light(k, at(d), 6.35)
    for (const d of [1.4, 3.05]) light(k, at(d), 3.55)
    for (const d of [6.3, 10]) oriel(k, at(d), 3.55, 2)
    for (const d of [1.4, 3.05, 4.9, 8.4, 11.6]) light(k, at(d), 0.75, 1.05, 1.1)
    k.box(at(0.15), 4, 0.07, 0.1, 8, 0.1, white)
    k.cyl(at(2.2), 2.55, 0.09, 0.14, 0.14, 0.16, '#e6e4da', 10, Math.PI / 2)
    // Roof lights on the slope above
    const pitch = Math.atan2(ridge - eaves, w / 2)
    for (const d of [2.6, 6.6, 10.8, 14.6, 20.5]) {
      const y = 9.75,
        z = -((y - eaves) / (ridge - eaves)) * (w / 2)
      k.box(at(d), y + 0.05, z + 0.04, 0.95, 0.09, 1.25, '#dfe1dd', pitch)
      k.box(at(d), y + 0.09, z + 0.06, 0.76, 0.06, 1.05, 'glass:#73838c', pitch)
    }
  })
  k.at(w / 2, 0, -long, Math.PI, () => {
    panel(k, -w / 2, w / 2, foot, eaves, buff)
    light(k, 0, 6.2)
    // Lean-to at the north end, outside the mapped outline
    const n = 3.2,
      d = 2.4
    k.at(-0.4, 0, 0, 0, () => {
      sheet(
        k,
        [
          [-n - 0.1, 2.6, d + 0.15],
          [n + 0.1, 2.6, d + 0.15],
          [n + 0.1, 3.75, 0],
          [-n - 0.1, 3.75, 0],
        ],
        slate
      )
      k.box(0, 2.56, d + 0.18, 2 * n + 0.3, 0.12, 0.1, white)
      k.at(0, 0, d, 0, () => panel(k, -n, n, foot, 2.65, buff))
      for (const s of [-1, 1])
        k.at(s * n, 0, d / 2, (s * Math.PI) / 2, () => {
          panel(k, -d / 2, d / 2, foot, 2.65, buff)
          k.tri([-s * (d / 2), 2.65, 0], [s * (d / 2), 2.65, 0], [s * (d / 2), 3.75, 0], buff)
          if (s < 0) light(k, 0, 0.8, 1.05, 1.1)
        })
    })
  })
}

function cottages(k: Kit) {
  // X runs east along the front and Z south. The street is at z = 0.
  const eaves = 5.3,
    ridge = 7.35
  const parts: [l: number, r: number, back: number][] = [
    [0, 5.9, 11.3],
    [5.9, 12.1, 10.3],
  ]
  const side = 14.68
  for (const [l, r, back] of parts) {
    const half = (r - l) / 2,
      mid = (l + r) / 2
    k.at(mid, 0, -back / 2, Math.PI / 2, () =>
      pitched(k, {
        w: back / 2,
        d: half,
        eaves,
        ridge,
        finish: 'slate:#5f5a55',
        wall: old,
        over: 0.22,
        verge: 0.24,
        trim: white,
      })
    )
    k.at(mid, 0, 0, 0, () => {
      panel(k, -half, half, foot, eaves, old)
      canted(k, 0)
      carved(k, half + 0.2, eaves - 0.12, ridge)
      const door = 6.1 - mid
      creeper(k, [-half + 0.1, half - 0.1], [0.1, 6.9], 640, leaves, {
        clear: [
          [-1.1, 1.1, 0, 4.95],
          [door - 0.65, door + 0.65, 0, 2.9],
        ],
        top: (x) => eaves + (1 - Math.abs(x) / half) * (ridge - eaves) - 0.22,
      })
      // Leaves on the front of the bay, clear of its glass
      k.at(0, 0, 0.6, 0, () =>
        creeper(k, [-0.7, 0.7], [0.2, 5.1], 110, leaves, {
          clear: [
            [-0.5, 0.5, 0.8, 1.9],
            [-0.5, 0.5, 3.2, 4.4],
          ],
          size: 0.3,
          patch: 0.85,
        })
      )
    })
    if (l) k.at(mid, 0, -back, Math.PI, () => panel(k, -half, half, 3, eaves, old))
  }
  // Front door in a small gabled porch between the bays
  k.at(6.1, 0, 0, 0, () => {
    k.box(0, 1.03, 0.03, 0.95, 2.06, 0.08, '#39453f')
    k.box(0, 1.6, 0.075, 0.5, 0.6, 0.02, 'glass:#5b666c')
    for (const s of [-1, 1]) {
      k.box(s * 0.38, 2.5, 0.3, 0.98, 0.08, 0.66, 'slate:#5f5a55', 0, 0, -s * 0.72)
      k.box(s * 0.38, 2.44, 0.64, 0.98, 0.14, 0.04, white, 0, 0, -s * 0.72)
      k.box(s * 0.62, 2.02, 0.3, 0.08, 0.1, 0.6, white)
    }
  })
  // West flank, with a slim window and the way to the porch
  k.at(0, 0, -1.7, -Math.PI / 2, () => {
    panel(k, -1.72, 1.72, foot, eaves, old)
    creeper(k, [-1.6, 1.6], [0.3, 5.2], 200, leaves, { patch: 0.6 })
  })
  // Lower strip on the east, with its flat roof
  k.at((12.1 + side) / 2, 0, 0, 0, () => {
    const n = (side - 12.1) / 2
    panel(k, -n, n, foot, 5.35, old)
    creeper(k, [-n, n], [0.1, 5.35], 230, leaves, { patch: 0.85 })
  })
  sheet(
    k,
    [
      [12.1, 5.32, 0],
      [side, 5.32, 0],
      [side, 5.32, -10.3],
      [12.1, 5.32, -10.3],
    ],
    felt
  )
  k.at(side, 0, -5.15, Math.PI / 2, () => {
    panel(k, -5.15, 5.15, foot, 5.35, old)
    light(k, -0.6, 3.05, 0.95, 1.4, false)
    for (const x of [-3.4, 0.4, 3]) light(k, x, 0.8, 0.95, 1.1, false)
    band(k, -5.15, 5.15, 5.24, 5.4, 0.1, '#5c5a55')
    creeper(k, [-5, 5], [0.2, 5.1], 480, [...bare, ...leaves], {
      patch: 0.55,
      clear: [[-1.2, 0, 2.9, 4.5], ...[-3.4, 0.4, 3].map((x): Hole => [x - 0.6, x + 0.6, 0.7, 2])],
    })
  })
  k.at(13.39, 0, -10.3, Math.PI, () => panel(k, -1.29, 1.29, 3, 5.35, old))

  // Later flat-roofed parts behind, with white fascias
  const flat = (l: number, r: number, front: number, back: number, top: number) =>
    sheet(
      k,
      [
        [l, top, front],
        [r, top, front],
        [r, top, back],
        [l, top, back],
      ],
      felt
    )
  const back = -21.04
  flat(2.9, 7.9, -11.2, back, 5.75)
  flat(7.9, side, -10.3, back, 3.15)
  k.at(7.9, 0, (-10.3 + back) / 2, Math.PI / 2, () => {
    const n = (-back - 10.3) / 2
    panel(k, -n, n, 3, 5.8, buff)
    band(k, -n, n, 5.6, 5.86, 0.12, '#dcd9cf')
    for (const x of [-3, 0, 3]) light(k, x, 3.75, 1.05, 1.1)
  })
  k.at(side, 0, (-10.3 + back) / 2, Math.PI / 2, () => {
    const n = (-back - 10.3) / 2
    panel(k, -n, n, foot, 3.2, buff)
    band(k, -n, n, 3, 3.25, 0.12, '#dcd9cf')
    for (const x of [-3.6, -0.6, 2.8]) light(k, x, 0.8, 1.05, 1.1)
  })
  k.at((3.1 + side) / 2, 0, back, Math.PI, () => {
    // Facing the lawn, with the higher part on the right
    const n = (side - 3.1) / 2,
      step = n - 4.8
    panel(k, -n, step, foot, 3.2, buff)
    panel(k, step, n, foot, 5.8, buff)
    band(k, -n, step, 3, 3.25, 0.12, '#dcd9cf')
    band(k, step, n, 5.6, 5.86, 0.12, '#dcd9cf')
    for (const x of [-4.2, -1.2])
      casement(k, [x - 1.1, x + 1.1, 0.1, 2.3], { frame: white, back: 0.012, lights: 3, rail: 1.95 })
    light(k, step + 2.2, 3.75, 1.5)
    light(k, step + 2.2, 0.8, 1.5)
  })

  // Tall stack in the corner beside the range
  k.box(-0.62, 5.05, -2.95, 1.04, 11.1, 0.84, old)
  k.box(-0.62, 10.35, -2.95, 1.2, 0.14, 1, 'stock:#7b664d')
  k.box(-0.62, 10.6, -2.95, 1.3, 0.16, 1.1, 'stock:#8d7559')
  k.cyl(-0.62, 10.95, -2.95, 0.13, 0.17, 0.55, '#a06a4c', 8)
  k.at(-0.62, 0, -2.52, 0, () =>
    creeper(k, [-0.5, 0.5], [0.2, 9], 150, [...leaves, ...bare], { size: 0.3, patch: 0.6 })
  )
}

const model: BuildingDetail = {
  id: 'w135009395',
  name: 'Cambridge Maths School, 119 Mill Road',
  view: [1546.6, 558.8, 1549.5, 549.8, 3],
  wall: buff,
  eaves: 8.2,
  roofRise: 0,
  mass(k, { points }) {
    if (points.length !== 8) return false
    const [inner, front, frontEast] = points,
      [x, z] = points[7]
    k.at(x, 0, z, yawOf(points[7], inner), () => range(k))
    k.at(front[0], 0, front[1], yawOf(front, frontEast), () => cottages(k))
    return true
  },
}
export default model
