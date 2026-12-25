import { terrainHeight } from '@camwalk/shared'
import type { Feature, Vec2 } from '../../../geo'
import { foundationLevel } from '../../foundations'
import { bicycle } from '../../furniture'
import { rigid, terrain, type Kit } from '../../kit'
import { length, yawOf } from '../../streetPlan'
import { blockwork } from '../fawcettCourt'
import type { Place } from '../placePainters'
import { cycleStand, hedge, pave, sheet, shrub, walls } from '../placeParts'

// The grounds of Fawcett Court and the open cycle parking by the junction.
// Wall, porch, notice board, grit bin and shed roof: Geograph 6578943 (24 August
// 2020) and 7929059 (21 August 2024), https://www.geograph.org.uk/photo/7929059
// Court screen, planters and canopy: Geograph 1290066 and 1290074 (21 February 2009)
// Cycle parking: https://www.geograph.org.uk/photo/6004344 (9 November 2018)
// Lines of the walls, bed and paths: OpenStreetMap. Roof heights: 1 m LiDAR.
// Wall height, court paving, planting, hoop spacing and the tree are estimated.
const paving = 'flags:#e3dacc',
  dark = 'metal:#2c3033',
  silver = 'metal:#9ea2a2'

/** A straight wall with its face on the line from A to B, level along its top. */
function wall(k: Kit, a: Vec2, b: Vec2, level: number, top: number, both = false) {
  const w = length(a, b)
  rigid(k, level, () =>
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      blockwork(k, -w / 2, w / 2, -0.5, top)
      // Rain has greyed the blocks below the flat top in every recent view.
      k.box(0, top - 0.06, -0.15, w + 0.03, 0.17, 0.33, 'portland:#cbc5b8')
      k.box(0, top + 0.03, -0.15, w + 0.02, 0.03, 0.32, 'portland:#a9a59b')
      if (both) k.at(0, 0, -0.3, Math.PI, () => blockwork(k, -w / 2, w / 2, -0.5, top - 0.15, 0.05))
    })
  )
}

function avenueWall(k: Kit) {
  const corner: Vec2 = [-1860.92, -636.76],
    gate: Vec2 = [-1853.5, -663.7],
    latch: Vec2 = [-1853.29, -665.2],
    north: Vec2 = [-1852.5, -673.3]
  wall(k, [-1864.5, -637.13], corner, 13, 2.15)
  wall(k, corner, gate, 13, 2.15)
  wall(k, latch, north, 13.24, 2)
  wall(k, [-1852.3, -675.7], [-1850.4, -675.6], 13.22, 2, true)
  wall(k, [-1850.4, -675.6], [-1850.1, -677.4], 13.22, 2, true)

  // Metal gate to the cycle shed, just below its roof.
  const w = length(gate, latch)
  rigid(k, 13.22, () =>
    k.at((gate[0] + latch[0]) / 2, 0, (gate[1] + latch[1]) / 2, yawOf(gate, latch), () => {
      for (const s of [-1, 1]) k.box(s * (w / 2 - 0.05), 1.2, -0.1, 0.1, 2.5, 0.12, dark)
      k.box(0, 2.4, -0.1, w, 0.1, 0.12, dark)
      k.box(0, 1.22, -0.12, w - 0.2, 2.24, 0.04, 'metal:#3b4043')
      for (let i = 0; i < 9; i++) k.box((i - 4) * 0.145, 1.22, -0.085, 0.03, 2.2, 0.03, dark)
      k.box(w / 2 - 0.2, 1.1, -0.06, 0.12, 0.22, 0.05, silver)
      k.box(w / 2 + 0.3, 1.4, 0.02, 0.12, 0.18, 0.05, dark)
    })
  )

  // Framed notice board on the short return beside the porch.
  rigid(k, 13, () =>
    k.at(-1862.35, 0, -636.91, yawOf([-1864.5, -637.13], corner), () => {
      k.box(0, 1.4, 0.04, 0.62, 0.72, 0.06, dark)
      k.box(0, 1.4, 0.075, 0.5, 0.6, 0.012, '#cfd3b8')
      k.box(0.02, 1.36, 0.083, 0.34, 0.3, 0.006, '#8fa37c')
    })
  )
}

function gritBin(k: Kit) {
  const a: Vec2 = [-1868.2, -634.95],
    b: Vec2 = [-1866.95, -634.83],
    yellow = '#e2ae1e'
  terrain(k, () =>
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      k.box(0, 0.3, 0, 0.98, 0.62, 0.62, yellow)
      k.box(0, 0.64, 0.02, 1.12, 0.09, 0.74, '#d49f16', 0.32)
      k.box(0, 0.7, -0.17, 1.02, 0.18, 0.3, yellow, 0.32)
      k.box(0, 0.5, 0.36, 0.3, 0.06, 0.04, '#a87d12')
    })
  )
}

/** Steel and block screen in front of the court, with a gate standing open beside it. */
function courtScreen(k: Kit) {
  const a: Vec2 = [-1889.7, -639.2],
    b: Vec2 = [-1877.9, -637.9]
  const x = (a[0] + b[0]) / 2,
    z = (a[1] + b[1]) / 2
  rigid(k, terrainHeight(x, z), () =>
    k.at(x, 0, z, yawOf(a, b), () => {
      // A slim post and rail carry the gate beside the west block.
      k.box(-5.78, 0.95, 0, 0.09, 2.3, 0.09, dark)
      k.box(-5, 2.06, 0, 1.6, 0.08, 0.08, dark)
      // The open leaf rests against the end of the screen.
      k.at(-4.2, 0, 0.1, Math.PI / 2, () => {
        for (const u of [0, 1.25]) k.box(u, 1, 0, 0.06, 2, 0.06, dark)
        for (const y of [0.12, 1.96]) k.box(0.62, y, 0, 1.25, 0.06, 0.05, dark)
        for (let i = 1; i < 10; i++) k.box(i * 0.125, 1.04, 0, 0.025, 1.8, 0.025, dark)
      })
      for (const u of [-3.85, 0.35]) {
        k.at(u, 0, 1.05, 0, () => blockwork(k, -0.225, 0.225, -0.3, 2.55, 0.9))
        // The deeper sides of each pier keep the same courses.
        for (const s of [-1, 1])
          k.at(u + s * 0.225, 0, 0.6, (s * Math.PI) / 2, () => blockwork(k, -0.44, 0.44, -0.3, 2.54, 0.02))
      }
      // Light grille roof on a pale front beam.
      k.box(-1.75, 2.66, 1.1, 4.9, 0.2, 0.1, '#e4e0d4')
      for (let i = 0; i <= 7; i++) {
        const u = -4.15 + i * (4.8 / 7)
        k.box(u, 2.67, 1.155, 0.07, 0.21, 0.012, dark)
        k.box(u, 2.82, 0.05, 0.06, 0.1, 2.5, 'metal:#4b4f50')
      }
      for (let i = 0; i < 11; i++) k.box(-1.75, 2.89, -1.15 + i * 0.24, 5, 0.035, 0.1, 'metal:#77797a')
      // Glazed screen with a low bench on the street side.
      k.box(-1.75, 1.3, 0.55, 3.74, 1.86, 0.02, 'plateGlass:#c3cfcd')
      for (const u of [-3.6, -2.38, -1.12, 0.1]) k.box(u, 1.28, 0.55, 0.05, 2.5, 0.06, dark)
      for (const y of [0.36, 2.25]) k.box(-1.75, y, 0.55, 3.75, 0.05, 0.05, dark)
      for (let i = 0; i < 4; i++) k.box(-1.75, 0.46, 0.7 + i * 0.1, 3.7, 0.04, 0.075, '#5d5448')
      for (const u of [-3.2, -1.75, -0.3]) k.box(u, 0.1, 0.85, 0.06, 0.7, 0.36, dark)
      // Cream planter up to the east block.
      k.at(0, 0, 0.95, 0, () => blockwork(k, 0.6, 7.25, -0.3, 1, 0.95))
      k.box(3.92, 1.02, 0.47, 6.68, 0.05, 1, 'portland:#d6d0c3')
      k.box(3.7, 1.04, 0.47, 5.9, 0.07, 0.66, 'grass:#56663a')
      for (const [u, r, tint] of [
        [1.4, 0.42, '#3f6035'],
        [2.35, 0.3, '#6f7f4c'],
        [3.2, 0.38, '#5a5240'],
        [4.2, 0.43, '#42633a'],
        [5.1, 0.32, '#75824d'],
        [5.95, 0.4, '#4a6a3c'],
      ] as const)
        k.ball(u, 1.02 + r * 0.72, 0.5, r, r * 0.95, r, 'grass:' + tint)
    })
  )
}

function court(k: Kit) {
  const bed: Vec2[] = [
    [-1879.2, -639.9],
    [-1877.9, -650.6],
    [-1886.2, -651.6],
    [-1887.5, -641],
  ]
  rigid(k, 13.1, () => {
    bed.forEach((a, i) => {
      const b = bed[(i + 1) % 4],
        w = length(a, b)
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
        blockwork(k, -w / 2, w / 2, -0.3, 0.46, 0.25)
        k.box(0, 0.48, -0.13, w + 0.03, 0.05, 0.3, 'portland:#d0cabd')
      })
    })
    sheet(
      k,
      bed.map(([x, z]) => [x, 0.4, z]),
      'grass:#68804a'
    )
  })
  for (const [x, z, size, tint] of [
    [-1886.4, -642.3, 0.95, '#44653a'],
    [-1880.2, -641.2, 1, '#4a693c'],
    [-1886.2, -644.6, 1.15, '#6c7a4b'],
    [-1884.6, -642, 0.8, '#7b8350'],
    [-1879.4, -644.4, 1.2, '#557142'],
    [-1885.6, -648, 1, '#4f6b3f'],
    [-1885.3, -650.4, 1.2, '#5d7446'],
    [-1882.4, -650.2, 1.1, '#66794a'],
    [-1879.1, -649.6, 1.2, '#7a7a4c'],
    [-1879, -647.2, 0.9, '#6b6246'],
    [-1882, -641.5, 0.85, '#6d7c4a'],
  ] as const)
    shrub(k, x, z, size, tint)
}

/** Tall dry grass that grows along the foot of the avenue wall. */
function verge(k: Kit) {
  for (let i = 0; i < 64; i++) {
    const s = 8.6 + i * 0.32 + 0.12 * Math.sin(i * 2.4),
      h = 0.55 + 0.35 * Math.abs(Math.sin(i * 1.7))
    const x = -1861.4 + 0.265 * s + 0.16 + 0.1 * Math.sin(i * 5.1),
      z = -635 - 0.964 * s
    const tint = ['#b09a6b', '#9c8558', '#86844f', '#bba679'][(i * 5) % 4]
    rigid(k, terrainHeight(x, z), () =>
      k.at(x, 0, z, i * 1.3, () => {
        for (let j = 0; j < 11; j++) {
          const lean = 0.08 + 0.05 * (j % 5),
            tall = h * (0.65 + 0.09 * ((j * 3) % 5))
          k.at(0, 0, 0, j * 2.4, () =>
            k.tri([-0.03, -0.05, 0.02], [0.03, -0.05, 0.02], [0.02, tall, lean], 'grass:' + tint)
          )
        }
      })
    )
  }
  shrub(k, -1858.95, -643.35, 0.75, '#5c7145')
  // Low street nameplate, beyond the avenue path.
  terrain(k, () =>
    k.at(-1854.8, 0, -647, yawOf([-1861.4, -635], [-1853.5, -663.7]), () => {
      for (const s of [-1, 1]) k.box(s * 0.4, 0.2, -0.03, 0.05, 0.7, 0.05, '#dedcd4')
      k.box(0, 0.52, 0, 1.16, 0.2, 0.03, '#efeee8')
      k.sign(0, 0.52, 0.017, 1.14, 0.18, 'J J THOMSON AVENUE', '#f1f0ea', '#1f2224', 0, {
        font: 'Arial,sans-serif',
        weight: 600,
        height: 0.52,
        border: true,
        pixelsPerMetre: 500,
      })
    })
  )
}

// Local X runs from north to south and Z faces the junction.
const shelter = { x: -1811.93, z: -602.53, half: 9.2, deep: 4.2 }

function cycleShelter(k: Kit, site: Feature) {
  const { x, z, half, deep } = shelter,
    level = foundationLevel(site),
    pitch = 0.0585
  const under = (v: number) => 2.72 - v * pitch
  pave(k, site.points, -0.03, 'pavement:#b5b0a5')
  k.at(x, 0, z, yawOf(site.points[2], site.points[3]), () => {
    const foot = (u: number, v: number) => (k.scope === 'building' ? 0 : k.ground(u, v) - level) - 0.05
    const post = (u: number, v: number) => {
      const y = foot(u, v),
        top = under(v)
      k.box(u, (y + top) / 2, v, 0.15, top - y, 0.15, 'matte:' + (v > 1 ? '#8d8980' : '#77706a'))
    }
    // One low sheet metal pitch, rising away from the junction.
    const l = half + 0.55,
      d = deep + 0.55
    const roof = (a: number, b: number, lift: number, tint: string) =>
      sheet(
        k,
        [
          [a, under(d) + lift, d],
          [b, under(d) + lift, d],
          [b, under(-d) + lift, -d],
          [a, under(-d) + lift, -d],
        ],
        tint
      )
    for (let i = 0; i < 24; i++) {
      const a = -l + (i * l) / 12
      roof(a, a + l / 12, 0.27, i % 2 ? 'metal:#8b8d8e' : 'metal:#868889')
      if (i) k.box(a, under(0) + 0.285, 0, 0.03, 0.035, 2 * d, 'metal:#7d8081', pitch)
    }
    sheet(
      k,
      [
        [-l, under(-d) + 0.14, -d],
        [l, under(-d) + 0.14, -d],
        [l, under(d) + 0.14, d],
        [-l, under(d) + 0.14, d],
      ],
      'matte:#574b40'
    )
    for (const s of [-1, 1]) {
      k.box(0, under(s * d) + 0.2, s * d, 2 * l + 0.04, 0.17, 0.04, 'metal:#6b6f71')
      k.box(s * l, under(0) + 0.2, 0, 0.04, 0.17, 2 * d, 'metal:#6b6f71', pitch)
      k.box(0, under(s * 4.05) + 0.02, s * 4.05, 2 * half, 0.24, 0.1, 'matte:#6a5c4e')
    }
    k.box(0, under(0) + 0.02, 0, 2 * half, 0.22, 0.1, 'matte:#5c5044')
    for (let i = 0; i < 7; i++) {
      const u = -half + 0.1 + i * 3
      for (const v of [4.05, 0, -4.05]) post(u, v)
      k.box(u, under(0) + 0.06, 0, 0.09, 0.18, 8.2, 'matte:#5c5044', pitch)
    }
    // Vertical slats close the back, the north end and one bay beside the road.
    const slat = (u: number, v: number, turn: number, i: number) => {
      const y = foot(u, v) + 0.2
      k.at(u, 0, v, turn, () =>
        sheet(
          k,
          [
            [-0.065, y, 0],
            [0.065, y, 0],
            [0.065, under(v) - 0.05, 0],
            [-0.065, under(v) - 0.05, 0],
          ],
          'matte:' + (i % 3 ? '#4c443c' : '#5a5147')
        )
      )
    }
    for (let i = 0; i < 82; i++) slat(-half + 0.2 + i * 0.22, -4.14, 0, i)
    for (let i = 0; i < 46; i++) slat(-half, -4 + i * 0.178, Math.PI / 2, i)
    for (let i = 0; i < 17; i++) slat(-half + 0.2 + i * 0.178, 4.14, 0, i)
    for (const y of [0.55, 1.4, 2.25]) {
      k.box(0, y, -4.1, 2 * half, 0.1, 0.04, 'matte:#544a40')
      k.box(-half + 0.04, y, 0, 0.04, 0.1, 8.1, 'matte:#544a40')
      k.box(-half + 1.6, y, 4.1, 3, 0.1, 0.04, 'matte:#544a40')
    }
    k.box(half - 0.1, 1.7, 4.14, 0.34, 0.44, 0.02, '#b3282d')
    k.box(half - 0.1, 1.72, 4.152, 0.26, 0.05, 0.006, '#eeeae2')
    // Two rows of hoops, with an aisle down the middle.
    for (let i = 0; i < 16; i++)
      for (const v of [-2.7, 2.3]) {
        const u = -7.9 + i * 1.06
        k.at(0, foot(u, v) + 0.05, 0, 0, () => cycleStand(k, u, v, silver))
      }
  })
}

function cycleShed(k: Kit, site: Feature) {
  const [a, , , b] = site.points,
    n = 24
  pave(k, site.points, -0.03, 'pavement:#bdb7ab')
  k.at(-1864.5, 0, -667.28, yawOf(b, a), () => {
    // The thin roof shows above the avenue wall and sails over its gate.
    k.box(0.3, 2.74, 0, 24, 0.2, 5, 'metal:#33373a')
    k.box(0.3, 2.85, 0, 23.8, 0.04, 4.8, 'matte:#5f6263')
    k.box(0.3, 2.62, 0, 23.6, 0.06, 4.6, 'metal:#55595b')
    for (let i = 0; i < 8; i++)
      for (const v of [-1.95, 1.95]) k.box(-11.1 + i * 3.17, 1.25, v, 0.1, 2.75, 0.1, dark)
    for (let i = 0; i < n; i++) cycleStand(k, -10.4 + i * 0.9, 0, silver)
  })
}

function substation(k: Kit, site: Feature) {
  walls(k, site, 2.6, ({ w }, base, i) => {
    blockwork(k, -w / 2, w / 2, base, 2.6, 0.25)
    if (i) return
    // Louvred double door towards the avenue.
    k.box(0, 1.1, 0.02, 1.7, 2.24, 0.05, dark)
    for (const s of [-1, 1]) {
      k.box(s * 0.4, 1.08, 0.05, 0.76, 2.08, 0.03, 'metal:#40464a')
      for (let j = 0; j < 9; j++) k.box(s * 0.4, 0.3 + j * 0.2, 0.075, 0.66, 0.05, 0.03, dark, 0.5)
    }
    k.box(-0.4, 1.5, 0.1, 0.2, 0.26, 0.012, '#e0b526')
  })
  const [a, b] = site.points
  k.at(-1853.88, 2.66, -674.65, yawOf(a, b), () => {
    k.box(0, 0, 0, 2.75, 0.14, 3.25, 'portland:#c4beb1')
    k.box(0, 0.08, 0, 2.55, 0.03, 3.05, 'matte:#77786f')
  })
}

const place: Place = {
  at: [-1868, -650],
  reach: 45,
  // The forecourt already covers the east end of its own footpath.
  ribbon(k, f, index, { half, point }) {
    if (f.id !== 'w1575393568' || index) return
    const [a, b, c, d] = [
      point(0, -half, -0.021),
      point(0, half, -0.021),
      point(1, half, -0.021),
      point(1, -half, -0.021),
    ]
    k.tri(a, b, c, paving)
    k.tri(a, c, d, paving)
  },
  *paint(k) {
    // Fill the forecourt up to the mapped road edge, below the standard ribbons.
    pave(
      k,
      [
        [-1862.5, -627.2],
        [-1859.9, -627.3],
        [-1855.7, -629.6],
        [-1852.8, -633.4],
        [-1855.1, -633.2],
        [-1858.2, -633.9],
        [-1860.9, -636.8],
        [-1864.15, -637.3],
        [-1877.8, -638.7],
        [-1878, -637.9],
        [-1889.75, -639.2],
        [-1889.7, -639.7],
        [-1902.1, -641.1],
        [-1902.3, -639],
        [-1902.3, -632.1],
      ],
      -0.034,
      paving
    )
    // The same mapped paving runs on to the west, drawn there as a hollow band.
    pave(
      k,
      [
        [-1902.3, -632.1],
        [-1956.9, -638.9],
        [-1959.9, -641.8],
        [-1959.3, -647.1],
        [-1954.1, -646.4],
        [-1954.3, -644.8],
        [-1942.3, -643.3],
        [-1942.1, -644.6],
        [-1928, -643],
        [-1928.2, -641.8],
        [-1916.1, -640.3],
        [-1915.9, -642],
        [-1902.2, -640.3],
      ],
      -0.034,
      paving
    )
    // The avenue path ends at the forecourt. Slabs cover the rest of its line.
    pave(
      k,
      [
        [-1862.2, -634.8],
        [-1858.8, -633.8],
        [-1860.5, -628.1],
        [-1863.9, -629.1],
      ],
      -0.004,
      paving
    )
    yield
    pave(
      k,
      [
        [-1878, -637.9],
        [-1876.7, -638.5],
        [-1874.6, -655.2],
        [-1889.3, -657],
        [-1891.1, -639.7],
        [-1889.75, -639.2],
      ],
      -0.034,
      paving
    )
    pave(
      k,
      [
        [-1874.3, -664.2],
        [-1874.7, -660.8],
        [-1861.3, -659.1],
        [-1854.9, -658.6],
        [-1853.6, -663.7],
        [-1876.1, -666.6],
        [-1886.9, -668],
        [-1886.9, -665.8],
      ],
      -0.034,
      'flags:#cfc8bb'
    )
    yield
    avenueWall(k)
    gritBin(k)
    yield
    courtScreen(k)
    yield
    court(k)
    yield
    verge(k)
    hedge(
      k,
      [
        [-1876, -672.8],
        [-1857.6, -670.4],
      ],
      2.2,
      0.9,
      '#687a42'
    )
    yield
    // Two of the many bicycles usually left beside the junction.
    const { x, z } = shelter
    terrain(k, () =>
      k.at(x, 0, z, yawOf([-1814.9, -612.3], [-1817.3, -594]), () => {
        k.at(3.05, 0, 2.3, 0.05, () => bicycle(k, '#2f4a63', false))
        k.at(-3.3, 0, 2.35, Math.PI, () => bicycle(k, '#7b2f2c', false))
      })
    )
  },
  homes: { w25644866: cycleShelter, w164348275: cycleShed, w364164755: substation },
}
export default place
