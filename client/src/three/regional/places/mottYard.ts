import type { Feature, Vec2 } from '../../../geo'
import { terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { panel } from '../../wallPanel'
import { bushes } from '../hauserParts'
import { heading, origin, silver, type Plot } from '../mottParts'
import type { Place } from '../placePainters'
import { along, boardFence, glazed, pave, threshold, walls, type P3 } from '../placeParts'
import plan, { shrubs } from './plans/mottYard'

// Service road, gas yard and gate path round the Mott Building, the hut to
// its south and the round vessels to its west.
// Yard: geograph.org.uk/photo/7333236 (15 December 2017).
// Gate path: geograph.org.uk/photo/3869354 (12 January 2014).
// Outlines: OpenStreetMap, December 2026 (ODbL). Positions and heights of the
// compounds, tanks, sheds and stores: Environment Agency 1 m lidar, flight
// date unknown, moved up to 1.5 m north to keep the mapped road clear.
// The hut's walls, doors and windows were not seen and are estimates, as are
// the forms of the west plant and the low base w366109419, where the survey
// shows no vessel. The gate barriers stop short of the centre of the path.
const tar = 'asphalt:#8f8d89',
  patch = 'asphalt:#a39c90',
  yellow = 'marking:#82764c',
  green = 'matte:#5c6646',
  lit = 'matte:#68724f',
  mesh = 'perforated:#234a3b',
  dark = 'matte:#394a41',
  steel = 'metal:#a4a8a8',
  tube = 'metal:#e3b21c',
  black = 'metal:#26282a',
  pale = '#d8d6cd',
  bronze = 'matte:#8f6338',
  kerb = 'stone:#bfc0c0'

const at = (u: number, v: number): Vec2 => [
  origin[0] + 0.9907 * u + 0.1358 * v,
  origin[1] + 0.1358 * u - 0.9907 * v,
]
const area = (...ring: Vec2[]) => ring.map(([u, v]) => at(u, v))
const guard = (name: string) => plan.walls.find(([id]) => id === name)!
/** Furniture around one point, with X east and Z south along the building. */
const stand = (k: Kit, u: number, v: number, paint: () => void) => {
  const [x, z] = at(u, v)
  terrain(k, () => k.at(x, 0, z, heading, paint))
}

/** Profiled metal sheets on short legs. The ribs show on both sides. */
function ribbed(k: Kit, line: Vec2[], height: number, tint: string, rib = 'matte:#4b5e53') {
  along(k, line, 2.4, (w) => {
    k.box(0, height / 2 + 0.08, 0, w + 0.02, height - 0.16, 0.035, tint)
    k.box(0, height - 0.06, 0, w + 0.02, 0.16, 0.13, tint)
    k.box(-w / 2 + 0.1, height / 2 - 0.1, 0, 0.08, height, 0.06, steel)
    const n = Math.round(w / 0.32)
    for (let i = 0; i < n; i++)
      k.box(((i + 0.5) / n - 0.5) * w, height / 2 + 0.08, 0, 0.06, height - 0.16, 0.1, rib)
  })
}

function surfaces(k: Kit) {
  // Hardstanding fills the space between the road and the building.
  pave(k, area([-0.2, 0.3], [-0.2, -6.4], [94, -5], [94.3, 0.3]), -0.026, patch)
  pave(k, area([-0.2, 17.2], [13.2, 17.2], [13.1, 43.2], [-0.2, 43.2]), -0.026, patch)
  pave(k, area([6.1, 43.2], [9.8, 43.2], [9.8, 53.5], [6.1, 53.5]), -0.03, patch)
  const south: Vec2[][] = [
    [
      [-3.6, -9.9],
      [13.6, -9.7],
      [13.6, -5.9],
      [-3.6, -5.9],
    ],
    [
      [13.6, -9.7],
      [42, -9.1],
      [42, -5.5],
      [13.6, -5.9],
    ],
    [
      [42, -9.1],
      [86.4, -8.3],
      [86.4, -4.7],
      [42, -5.5],
    ],
    [
      [-3.6, -5.9],
      [0.1, -5.9],
      [0.1, 17.4],
      [-3.5, 17.4],
    ],
    [
      [-3.5, 17.4],
      [0.9, 17.4],
      [1.2, 43.2],
      [-3, 43.2],
    ],
    [
      [-3, 43.2],
      [1.4, 43.2],
      [1.4, 44.3],
      [0.35, 46.8],
      [0.9, 68.3],
      [1.6, 73.5],
      [-2, 73.4],
    ],
  ]
  for (const ring of south) pave(k, area(...ring), -0.013, tar)
  // Repaired trench across the corner, and faded double lines beside the kerb.
  pave(k, area([-3.4, -7.9], [10, -9.3], [10, -8.8], [-3.4, -7.4]), -0.0065, 'asphalt:#7b7976')
  const dashes: [Vec2, Vec2][] = [
    [
      [-0.3, -9.3],
      [40, -8.8],
    ],
    [
      [6.5, -6.65],
      [13.4, -6.7],
    ],
    [
      [18.4, -6.5],
      [40, -6.1],
    ],
    [
      [-3.1, -6],
      [-3, 17],
    ],
    [
      [-3, 18],
      [-2.4, 43],
    ],
  ]
  for (const [a, b] of dashes) {
    const d = length(a, b),
      n = Math.round(d / 3.1),
      dx = (b[0] - a[0]) / d,
      dy = (b[1] - a[1]) / d
    for (let i = 0; i < n; i++)
      for (const r of [0, 0.17]) {
        // Tyres have worn some strokes away.
        if ((i * 5 + (r ? 2 : 0)) % 7 === 0) continue
        const from = (i * d) / n,
          to = from + 2.9 - ((i * 3) % 4) * 0.4
        const p = (s: number, o: number) => at(a[0] + dx * s - dy * o, a[1] + dy * s + dx * o)
        pave(k, [p(from, r), p(to, r), p(to, r + 0.07), p(from, r + 0.07)], -0.001, yellow)
      }
  }
  along(
    k,
    [
      [-1825.2, -548.8],
      [-1825.9, -551.4],
      [-1822.4, -572.6],
    ],
    3,
    (w) => k.box(0, 0, 0, w + 0.02, 0.12, 0.14, kerb)
  )
}

/** Compounds, tank and cylinders along the south wall. */
function gasYard(k: Kit) {
  ribbed(k, area([0.3, -0.3], [0.3, -5.9]), 3.15, green, lit)
  ribbed(k, area([0.3, -5.9], [6.1, -5.9]), 2.3, green, lit)
  ribbed(k, area([6.1, -5.9], [6.1, -0.3]), 2.3, green, lit)
  ribbed(k, area([6.45, -0.3], [6.45, -6], [12.1, -6]), 2.3, green, lit)
  ribbed(k, area([12.1, -6], [12.1, -0.3]), 2.3, green, lit)
  stand(k, 2.3, -2.1, () => {
    k.box(0, 3.2, 0, 4.2, 0.12, 3.7, green)
    k.box(-1.35, 3.2, 2.8, 1.5, 0.12, 1.9, green)
    k.box(0, 3.14, 1.83, 4.2, 0.24, 0.06, green)
    k.box(2.08, 3.14, 0, 0.06, 0.24, 3.7, green)
    for (const x of [-0.5, 1.95]) k.box(x, 1.55, 1.7, 0.1, 3.1, 0.1, white)
    k.box(0.4, 0.75, -0.9, 1.6, 1.5, 0.9, steel)
    k.rod(-0.4, 2.5, 1.2, 1.3, 2.5, 1.2, 0.04, silver, 6)
    k.rod(1.3, 2.5, 1.2, 1.3, 0.2, 1.2, 0.04, silver, 6)
  })
  // Upright white tank with a shallow dome and lifting eyes.
  stand(k, 3.35, -4.85, () => {
    k.cyl(0, 2.3, 0, 0.88, 0.88, 4.2, white, 20)
    k.cyl(0, 4.5, 0, 0.74, 0.88, 0.2, white, 20)
    k.cyl(0, 4.67, 0, 0.36, 0.74, 0.16, white, 20)
    for (const y of [1.2, 4.38]) k.cyl(0, y, 0, 0.89, 0.89, 0.03, '#c4c1b6', 20)
    k.box(0, 4.86, 0, 0.18, 0.26, 0.04, white)
    k.box(0.92, 3.1, 0, 0.16, 0.22, 0.18, white)
    for (const [x, z] of [
      [-0.55, -0.55],
      [0.55, -0.55],
      [0, 0.7],
    ])
      k.box(x, 0.12, z, 0.16, 0.5, 0.16, steel)
  })
  // Three racks of brown cylinders, with their ends towards the road.
  stand(k, 9.3, -3.6, () => {
    for (let row = 0; row < 3; row++) {
      const y = 0.95 + row * 0.86
      for (let i = 0; i < (row < 2 ? 10 : 8); i++) {
        const x = (i - 4.5) * 0.535
        k.cyl(x, y, 0, 0.25, 0.25, 3.7, bronze, 10, Math.PI / 2)
        k.cyl(x, y, 1.93, 0.09, 0.25, 0.17, bronze, 10, Math.PI / 2)
        k.box(x, y, 2.04, 0.07, 0.07, 0.08, '#4c3a26')
      }
      for (const z of [-1.3, 1.3]) k.box(0, y - 0.34, z, 5.5, 0.1, 0.12, steel)
    }
    for (const x of [-2.76, 2.76]) for (const z of [-1.3, 1.3]) k.box(x, 1.45, z, 0.08, 2.9, 0.08, steel)
  })
  // White store with a curved roof beside the passage to the south door.
  stand(k, 15.95, -3.95, () => {
    k.box(0, 1.24, 0, 4.4, 2.68, 4.9, pale)
    const rise = (x: number) => 0.32 * (1 - (x / 2.28) ** 2)
    for (let i = 0; i < 6; i++) {
      const x = -2.28 + i * 0.76,
        X = x + 0.76
      k.tri([x, 2.58 + rise(x), 2.52], [X, 2.58 + rise(X), 2.52], [X, 2.58 + rise(X), -2.52], '#c9c8c1')
      k.tri([x, 2.58 + rise(x), 2.52], [X, 2.58 + rise(X), -2.52], [x, 2.58 + rise(x), -2.52], '#c9c8c1')
      k.box((x + X) / 2, 2.58 + (rise(x) + rise(X)) / 4, 2.46, 0.76, (rise(x) + rise(X)) / 2 + 0.02, 0.08, pale)
      k.box(
        (x + X) / 2,
        2.58 + (rise(x) + rise(X)) / 4,
        -2.46,
        0.76,
        (rise(x) + rise(X)) / 2 + 0.02,
        0.08,
        pale
      )
    }
    for (const x of [-1.2, 1.2]) k.box(x, 2, 2.46, 0.12, 0.3, 0.03, '#55585a')
    k.box(0, 1.02, 2.46, 1.7, 2, 0.03, '#cfcdc4')
    k.box(0, 1.02, 2.48, 0.03, 2, 0.02, '#8b8a83')
  })
}

/** Cabinets behind mesh, lean-to and coolers further along the south wall. */
function plantRow(k: Kit) {
  along(k, area([18.6, -6], [29.6, -6]), 2.75, (w, _, last) => {
    // Fine welded mesh, seen from both sides. The holes are 2 cm apart.
    for (const s of [-1, 1]) {
      const p = (x: number, y: number): P3 => [x * s, y, s * 0.004]
      const [l, r] = [-w / 2, w / 2]
      const uv = (x: number, y: number): Vec2 => [x * 2.4, y * 2.1]
      k.tri(p(l, 0.05), p(r, 0.05), p(r, 1.95), mesh, [uv(l, 0.05), uv(r, 0.05), uv(r, 1.95)])
      k.tri(p(l, 0.05), p(r, 1.95), p(l, 1.95), mesh, [uv(l, 0.05), uv(r, 1.95), uv(l, 1.95)])
    }
    for (const y of [0.1, 1, 1.94]) k.box(0, y, 0, w, 0.05, 0.05, dark)
    for (const x of last ? [-w / 2, w / 2] : [-w / 2]) k.box(x, 1, 0, 0.08, 2.1, 0.08, dark)
  })
  const boxes: [Plot, number, string][] = [
    [[19.4, -5.2, 21.6, -3.6], 2.9, pale],
    [[22.4, -5, 24.6, -3.2], 2.4, steel],
    [[25.2, -5.3, 28.8, -3.4], 2.7, '#c5c8c4'],
    [[66, -4.6, 69.4, -2.6], 1.9, steel],
    [[75, -3.1, 79, -0.7], 2.5, pale],
  ]
  for (const [[u, v, U, V], h, finish] of boxes)
    stand(k, (u + U) / 2, (v + V) / 2, () => {
      const w = U - u,
        d = V - v
      k.box(0, h / 2 - 0.1, 0, w, h + 0.2, d, finish)
      k.box(0, h + 0.03, 0, w + 0.12, 0.08, d + 0.12, steel)
      for (const y of [0.35, 0.5, 0.65]) k.box(0, h * y, d / 2 + 0.01, w * 0.6, h * 0.09, 0.03, 'metal:#6b7071')
    })
  stand(k, 26, -4.4, () => k.cyl(1.9, 3, 0, 0.1, 0.12, 3.4, silver, 8))
  stand(k, 51.1, -2.75, () => {
    k.box(0, 1.1, 0, 8.1, 2.5, 5.1, 'plaster:#a39785')
    k.box(0, 2.4, 0, 8.4, 0.16, 5.4, '#5c5b57')
    for (const x of [-2.2, 0.2, 2.6]) k.box(x, 1.5, 2.56, 1.7, 0.8, 0.05, 'metal:#777c7c')
    k.box(-3.6, 1, 2.56, 0.7, 2, 0.05, '#59645e')
  })
}

/** Shed, fences and small things on the far side of the road. */
function farSide(k: Kit) {
  ribbed(k, guard('green-path')[1], 2.2, dark)
  ribbed(k, guard('green-road')[1], 2.2, dark)
  boardFence(k, guard('boards-path')[1], 1.9, '#6d5d49')
  boardFence(k, guard('boards-road')[1], 2, '#a8926c')
  stand(k, 20.65, -16.8, () => {
    k.box(0, 1.15, 0, 9.4, 2.6, 4.7, 'matte:#574238')
    k.box(0, 2.48, 0, 9.6, 0.1, 4.9, '#6e6c67')
    for (let i = 0; i < 24; i++)
      for (const z of [-2.37, 2.37]) k.box(-4.5 + i * 0.391, 1.2, z, 0.07, 2.4, 0.05, 'matte:#574238')
  })
  bushes(k, guard('bramble')[1], 1.4, 0.95)
  stand(k, 11.45, -13.5, () => {
    k.box(0, 0.62, 0, 1.05, 1, 0.9, '#2f6f9c')
    k.box(0, 1.14, 0, 1.12, 0.1, 0.96, '#27597d')
  })
  stand(k, 11.5, -12, () => {
    k.box(0, 0.3, 0, 0.9, 0.7, 0.7, '#dfa720')
    k.box(0, 0.7, 0.04, 0.96, 0.14, 0.78, '#e9b52c', 0.16)
  })
  // Timber pole with a floodlight.
  stand(k, 8.8, -19.4, () => {
    k.cyl(0, 3.9, 0, 0.1, 0.15, 8, 'matte:#6a5e50', 8)
    k.rod(0, 6.4, 0, 0.6, 6.7, 0.3, 0.03, steel, 6)
    k.box(0.68, 6.66, 0.34, 0.34, 0.26, 0.2, steel, 0.4)
  })
  stand(k, 11.3, -10.15, () => {
    k.cyl(0, 1.3, 0, 0.038, 0.038, 2.8, steel, 8)
    k.at(-0.05, 2.35, 0, -Math.PI / 2, () => {
      k.cyl(0, 0, 0, 0.3, 0.3, 0.02, '#b8232c', 20, Math.PI / 2)
      k.box(0, 0, 0.012, 0.44, 0.1, 0.01, '#efefe9')
      k.cyl(0, 0, -0.016, 0.3, 0.3, 0.01, steel, 20, Math.PI / 2)
      k.box(0, -0.75, 0, 0.3, 0.45, 0.02, '#cfd0ca')
    })
  })
  for (const [name, [a, , c]] of plan.solids.filter(([id]) => id.startsWith('bollard'))) {
    const turn = name.endsWith('1') ? 2.6 : 0.4
    terrain(k, () =>
      k.at((a[0] + c[0]) / 2, 0, (a[1] + c[1]) / 2, turn, () => {
        k.cyl(0, 0.44, 0, 0.09, 0.09, 1.1, steel, 12)
        k.cyl(0, 0.01, 0, 0.17, 0.17, 0.04, steel, 12)
        // Orange paint survives on one side.
        k.box(0, 0.5, 0.07, 0.11, 0.85, 0.05, 'matte:#b9643a')
      })
    )
  }
}

/** Vessel bases and stores between the road and the west wall. */
function westYard(k: Kit) {
  stand(k, 10, 21.3, () => {
    k.box(0, 1.55, 0, 5.6, 3.7, 7.4, 'plaster:#93866f')
    k.box(0, 3.42, 0, 5.8, 0.14, 7.6, '#5c5b57')
    k.box(-1.2, 1.05, -3.73, 1.6, 2.2, 0.06, '#5d6a60')
    k.box(1.4, 2.2, -3.73, 1.6, 0.9, 0.06, 'metal:#777c7c')
  })
  stand(k, 6.9, 30.6, () => {
    k.box(0, 1.75, 0, 4.5, 2.7, 2.3, 'metal:#b6baba')
    for (const x of [-2, 0, 2]) for (const z of [-0.9, 0.9]) k.box(x, 0.2, z, 0.12, 0.7, 0.12, steel)
    for (const x of [-1.1, 1.1]) {
      for (const z of [-1.17, 1.17]) {
        k.box(x, 1.8, z, 1.7, 1.6, 0.04, 'metal:#5f6667')
        for (const y of [1.25, 1.6, 1.95, 2.3]) k.box(x, y, z * 1.02, 1.62, 0.09, 0.05, 'metal:#aab0af')
      }
      k.cyl(x, 3.16, 0, 0.7, 0.7, 0.16, 'metal:#6b7071', 14)
    }
    k.rod(2.3, 1, 0, 5.9, 1, 0, 0.12, silver, 8)
  })
  stand(k, 7.95, 47.25, () => {
    k.box(0, 1.5, 0, 2.6, 3.1, 11.4, '#aeb3ab')
    k.box(0, 3.08, 0, 2.75, 0.1, 11.55, '#7f837f')
    // Corrugated sides between posts, with paired doors at both ends.
    for (const s of [-1, 1]) {
      for (let i = 0; i < 28; i++) k.box(s * 1.31, 1.55, -5.4 + i * 0.4, 0.07, 2.6, 0.16, '#c0c5bd')
      for (const z of [-5.65, 5.65]) k.box(s * 1.28, 1.5, z, 0.16, 3.1, 0.16, '#7f837f')
      for (const x of [-0.6, 0.6]) {
        k.box(x, 1.45, s * 5.72, 1.12, 2.6, 0.05, '#a0a69f')
        for (const u of [-0.25, 0.25]) k.rod(x + u, 0.25, s * 5.77, x + u, 2.65, s * 5.77, 0.022, steel, 6)
      }
    }
    k.box(0, 2.3, 5.75, 0.9, 0.5, 0.02, 'metal:#777c7c')
  })
  bushes(k, guard('west-hedge')[1], 1.15, 2.1, { rough: 0.08, size: 0.4 })
  for (const [u, v, s] of shrubs)
    bushes(k, [at(u, v - s * 0.15), at(u, v + s * 0.15)], s * 0.8, s * 0.95, { size: 0.45 })
}

function gatePath(k: Kit) {
  const ring = (l: number, r: number) =>
    area(
      [13.45 + l, -9.6],
      [13.9 + l, -18.8],
      [14.3 + l, -29.5],
      [14.3 + r, -29.5],
      [14.1 + r, -18.8],
      [13.85 + r, -9.6]
    )
  pave(k, ring(-1, 1), -0.0065, 'asphalt:#8b8985')
  // Low concrete edges carry the rails across the ditch inside the hedge.
  for (const name of ['path-west', 'path-east'])
    along(k, guard(name)[1], 2.4, (w, _, last) => {
      k.box(0, 0.06, 0, w + 0.02, 0.3, 0.26, 'stone:#b4b6b8')
      for (const y of [0.56, 1.02]) k.box(0, y, 0, w + 0.02, 0.07, 0.05, black)
      for (const x of last ? [-w / 2, w / 2] : [-w / 2]) k.box(x, 0.58, 0, 0.06, 0.94, 0.06, black)
    })
  // Two staggered barriers of yellow tube. The centre line stays clear.
  for (const [u, U, v] of [
    [13.05, 13.86, -20.3],
    [14.72, 15.55, -18.5],
  ])
    stand(k, (u + U) / 2, v, () => {
      const w = U - u,
        z = v < -19 ? -0.75 : 0.75,
        outer = v < -19 ? -w / 2 : w / 2
      for (const y of [0.5, 1.02]) {
        k.rod(-w / 2, y, 0, w / 2, y, 0, 0.026, tube, 8)
        k.rod(outer, y, 0, outer, y, z, 0.026, tube, 8)
      }
      for (const x of [-w / 2, w / 2]) k.rod(x, -0.1, 0, x, 1.02, 0, 0.026, tube, 8)
      k.rod(outer, -0.1, z, outer, 1.02, z, 0.026, tube, 8)
    })
  stand(k, 16.15, -20.6, () => {
    for (const x of [-0.45, 0.45]) k.box(x, 0.95, -0.03, 0.06, 2.1, 0.06, black)
    k.box(0, 1.78, 0, 1.15, 0.6, 0.03, '#dcdcd6')
    k.sign(0, 1.78, 0.018, 1.13, 0.58, 'PRIVATE', '#dcdcd6', '#3a3f45', 0, {
      font: 'Arial,sans-serif',
      height: 0.36,
      border: false,
    })
  })
  walker(k, 14.3, -25.4)
}

/** Worn white walking figure, stretched for people heading north. */
function walker(k: Kit, u: number, v: number) {
  const mark = (ring: Vec2[]) =>
    pave(k, area(...ring.map(([x, y]): Vec2 => [u + x * 1.15, v + y * 1.7])), 0, 'marking:#d3d1c6')
  mark(
    Array.from({ length: 8 }, (_, i): Vec2 => [0.12 * Math.sin(-i * 0.785), 1.36 + 0.13 * Math.cos(i * 0.785)])
  )
  mark([
    [-0.13, 0.7],
    [0.12, 0.7],
    [0.13, 1.18],
    [-0.1, 1.18],
  ])
  mark([
    [-0.13, 0.72],
    [-0.32, 0],
    [-0.2, 0],
    [0.01, 0.72],
  ])
  mark([
    [0, 0.72],
    [0.2, 0],
    [0.33, 0],
    [0.12, 0.72],
  ])
  mark([
    [-0.12, 1.16],
    [-0.36, 0.78],
    [-0.28, 0.74],
    [-0.1, 1.02],
  ])
  mark([
    [0.13, 1.16],
    [0.12, 1.02],
    [0.29, 0.76],
    [0.36, 0.81],
  ])
}

const white = '#e4e2d9'

/** Single-storey hut of pale panels under a thin grey roof edge. */
function hut(k: Kit, site: Feature) {
  const h = 3.32,
    sheeting = '#c9c8bf',
    strip = '#aeada5'
  walls(k, site, h, (face, base, i) => {
    const { w } = face
    panel(k, 0, (base + h) / 2, 0, w, h - base, sheeting)
    k.box(0, (base + 0.28) / 2, 0.015, w + 0.03, 0.28 - base, 0.03, '#5f6060')
    k.box(0, h + 0.17, 0.06, w + 0.3, 0.4, 0.3, 'metal:#868b8d')
    const n = Math.max(3, Math.round(w / 3.2)),
      bay = w / n
    for (let j = 0; j <= n; j++) k.box((j / n - 0.5) * w, (0.28 + h) / 2, 0.02, 0.09, h - 0.28, 0.04, strip)
    if (w > 20) k.box(w / 2 - 0.35, h / 2, 0.06, 0.08, h, 0.09, '#75797a')
    for (let j = 0; j < n; j++) {
      const x = (j + 0.5) * bay - w / 2
      const door = i % 2 ? (w > 20 ? j === 2 || j === 8 : false) : j === 1
      if (!door) {
        if (w > 20 || j !== 1)
          glazed(k, x, 1.15, bay - 0.7, 1.25, { frame: '#e2e1da', lights: 2, transom: 0.7, sill: '' })
        continue
      }
      const foot = threshold(k, site, face, x)
      k.box(x, foot + 1.08, 0.02, 1.12, 2.2, 0.05, '#e2e1da')
      k.box(x, foot + 1.04, 0.05, 0.94, 2.06, 0.04, '#4f6470')
      k.box(x, foot + 1.55, 0.072, 0.5, 0.6, 0.012, 'glass:#4b555b')
      k.box(x + 0.36, foot + 1, 0.09, 0.05, 0.12, 0.05, silver)
      k.box(x, foot - 0.02, 0.18, 1.3, 0.08, 0.36, 'stone:#aaa59a')
    }
  })
  const [a, b, c, d] = site.points
  k.tri([a[0], h + 0.3, a[1]], [b[0], h + 0.3, b[1]], [c[0], h + 0.3, c[1]], 'matte:#85867f')
  k.tri([a[0], h + 0.3, a[1]], [c[0], h + 0.3, c[1]], [d[0], h + 0.3, d[1]], 'matte:#85867f')
  const mid: Vec2 = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2]
  k.at(mid[0], h + 0.3, mid[1], yawOf(b, c), () => {
    for (const x of [-13, -4.5, 6, 14]) k.box(x, 0.2, 1.4, 1.1, 0.5, 0.9, 'metal:#a5a9a8')
    for (let x = -16; x < 18; x += 6.4) k.box(x, 0.02, 0, 0.12, 0.06, 9.8, '#777872')
  })
}

function round(site: Feature) {
  const n = site.points.length
  const x = site.points.reduce((s, p) => s + p[0], 0) / n,
    z = site.points.reduce((s, p) => s + p[1], 0) / n
  return { x, z, r: site.points.reduce((s, p) => s + length(p, [x, z]), 0) / n }
}
/** Upright insulated vessel on a plinth, with a ladder and pipework. */
function vessel(k: Kit, site: Feature, top: number, tint: string) {
  const { x, z, r } = round(site)
  k.at(x, 0, z, heading, () => {
    k.cyl(0, 0.02, 0, r + 0.05, r + 0.05, 0.5, 'stone:#b0ab9f', 20)
    k.cyl(0, (top + 0.05) / 2, 0, r - 0.12, r - 0.12, top - 0.65, tint, 20)
    k.cyl(0, top - 0.14, 0, r * 0.62, r - 0.12, 0.28, tint, 20)
    k.cyl(0, top + 0.04, 0, r * 0.2, r * 0.62, 0.1, tint, 20)
    for (const t of [0.34, 0.66]) k.cyl(0, top * t, 0, r - 0.105, r - 0.105, 0.05, steel, 20)
    k.rod(0.3, top, 0, 0.3, top + 0.5, 0, 0.05, silver, 8)
    k.rod(0.35, 0.3, r - 0.02, 0.35, top - 0.4, r - 0.02, 0.04, silver, 6)
    for (const s of [-0.62, -0.24]) k.box(s, top / 2 + 0.1, r - 0.02, 0.04, top - 0.3, 0.04, steel)
    for (let y = 0.5; y < top - 0.2; y += 0.32) k.box(-0.43, y, r - 0.02, 0.38, 0.03, 0.03, steel)
  })
}

const place: Place = {
  at: [-1822, -495],
  reach: 92,
  *paint(k) {
    surfaces(k)
    yield
    gasYard(k)
    yield
    plantRow(k)
    yield
    farSide(k)
    yield
    westYard(k)
    yield
    gatePath(k)
  },
  // The road and gate path are wider than their ribbons and are paved above.
  ribbon() {},
  homes: {
    w164348348: hut,
    w366109420: (k, site) => vessel(k, site, 5, '#dcdbd2'),
    w366109421: (k, site) => vessel(k, site, 4.5, '#cfd1cc'),
    w366109419(k, site) {
      const { x, z, r } = round(site)
      k.at(x, 0, z, 0, () => {
        k.cyl(0, 0.1, 0, r, r, 0.7, 'stone:#b0ab9f', 22)
        k.cyl(0, 0.47, 0, r - 0.25, r - 0.25, 0.06, 'stone:#9d988c', 22)
        for (const [u, v] of [
          [-0.7, 0],
          [0.7, 0.2],
          [0, -0.8],
        ])
          k.cyl(u, 0.6, v, 0.08, 0.08, 0.3, steel, 8)
      })
    },
  },
}
export default place
