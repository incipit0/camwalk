import { rng } from '../../art/pixel'
import type { Vec2 } from '../../geo'
import { bicycle } from '../furniture'
import { terrain, type Kit } from '../kit'
import { yawOf } from '../streetPlan'
import { hedgerow } from './cotonHedge'
import { youngHedge } from './eddingtonGround'
import { along, cycleStand, pave, shrub, type P3 } from './placeParts'
import { hedges, low, rails } from './places/plans/fiveAcresHomes'
import { leafCard, sapling } from './ruralParts'

// The gate, rails, flagpole, lantern, birch and cycle stands are placed from
// the court photograph of 26 October 2000. Hedge lines and heights follow
// 1 m lidar. The paved area and beds are estimates.
const origin: Vec2 = [-1753.6, -1781.6],
  turn = 0.979
/** Map point from metres south and east of the building's north corner. */
const at = (s: number, t: number): Vec2 => [origin[0] - 0.558 * s + 0.83 * t, origin[1] + 0.83 * s + 0.558 * t]
const oak = 'matte:#8b8069',
  steel = 'metal:#8d9292',
  dark = 'metal:#23423b'

/** Loose leafy hedge. Its denser side is on the right of the line. */
export function leafy(k: Kit, line: Vec2[], height: number, depth: number) {
  hedgerow(
    k,
    line.map(([x, z], i) => [x, z, height * (1 + ((i * 7) % 5) * 0.03), depth])
  )
}
const greens = ['#c3d0a4', '#a5ba8a', '#b9c88f', '#93ad7f']
/** Rounded bush, as wide as it is high, with sprays on every side. */
function bush(k: Kit, x: number, z: number, size: number) {
  const rand = rng(Math.round(x * 31 + z * 57 + 900000))
  terrain(k, () =>
    k.at(x, 0, z, 0, () => {
      k.ball(0, size * 0.24, 0, size * 0.42, size * 0.42, size * 0.42, 'grass:#5b7639')
      const count = 34 + Math.round(size * 16)
      for (let i = 0; i < count; i++) {
        // Steps of the golden angle spread the sprays evenly, from the foot to the top.
        const turn = i * 2.4,
          rise = (i + rand()) / count,
          ring = size * 0.39 * Math.sqrt(1 - rise ** 2),
          reach = size * (0.24 + rand(0.12)) + 0.12
        const [u, v] = [Math.cos(turn), Math.sin(turn)]
        leafCard(
          k,
          (across, up) => {
            const out = ring + up * reach * (0.75 - rise * 0.5)
            return [
              u * out - v * across * 0.24 * reach,
              size * 0.62 * rise + up * reach * (0.45 + rise * 0.45),
              v * out + u * across * 0.24 * reach,
            ]
          },
          greens[i % 4]
        )
      }
    })
  )
}

function railFence(k: Kit) {
  along(k, rails, 1.9, (size, _, last) => {
    for (const x of last ? [-size / 2, size / 2] : [-size / 2]) k.box(x, 0.5, 0, 0.12, 1.3, 0.1, oak)
    for (const y of [0.5, 0.98]) k.box(0, y, 0.07, size + 0.02, 0.14, 0.05, oak)
  })
  // Pale kerb round the planted verge in front of the rails.
  along(k, [at(9.5, 26.9), at(3, 26.4), at(-2.2, 28.2), at(-8, 28.7)], 1.8, (size) => {
    k.box(0, 0, 0, size, 0.16, 0.14, 'portland:#cfcabd')
  })
}

function gate(k: Kit) {
  const [a, b] = [at(9.2, 27.4), at(9.7, 24.4)]
  terrain(k, () =>
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(b, a) + Math.PI, () => {
      for (const x of [-1.52, 1.52]) {
        k.box(x, 0.5, 0, 0.24, 1.4, 0.24, oak)
        k.cyl(x, 1.2, 0, 0.12, 0.12, 0.24, oak, 12, Math.PI / 2)
      }
      for (const y of [0.25, 0.95]) k.box(0, y, 0, 2.8, 0.05, 0.05, 'metal:#26282a')
      for (let i = 1; i < 18; i++) k.box(-1.4 + i * 0.156, 0.6, 0, 0.018, 0.7, 0.018, 'metal:#26282a')
      // Blue roundel with a white flame, and small dark lettering below it.
      k.cyl(0, 0.78, 0.06, 0.27, 0.27, 0.03, '#2f86c9', 20, Math.PI / 2)
      const flame: [P3, P3, P3][] = [
        [
          [-0.13, 0.7, 0.08],
          [-0.03, 0.6, 0.08],
          [0.03, 1, 0.08],
        ],
        [
          [0.01, 0.6, 0.08],
          [0.12, 0.68, 0.08],
          [0.06, 0.93, 0.08],
        ],
      ]
      for (const part of flame) k.tri(...part, '#eef3f6')
      k.sign(0, 0.36, 0.05, 1.5, 0.2, 'UNEP-WCMC', '#d9d4c6', '#20262b', 0, {
        border: false,
        pixelsPerMetre: 120,
      })
    })
  )
}

function flagpole(k: Kit) {
  const [x, z] = at(15.55, 17.55)
  terrain(k, () =>
    k.at(x, 0, z, turn, () => {
      k.cyl(0, 0.05, 0, 0.18, 0.2, 0.2, 'stone:#c4beb0', 12)
      k.cyl(0, 4.5, 0, 0.035, 0.065, 9, '#eceeee', 10)
      k.ball(0, 9.05, 0, 0.07, 0.07, 0.07, '#d8d3bd')
      // The flag hangs in soft folds. Both faces are drawn.
      const fold = (i: number, y: number): P3 => [0.05 + i * 0.42, y - i * i * 0.06, 0.12 * Math.sin(i * 1.9)]
      for (let i = 0; i < 4; i++) {
        const quad = [fold(i, 7.5), fold(i + 1, 7.5), fold(i + 1, 8.75), fold(i, 8.75)]
        const [a, b, c, d] = quad
        for (const [p, q, r] of [
          [a, b, c],
          [a, c, d],
          [a, c, b],
          [a, d, c],
        ])
          k.tri(p, q, r, 'matte:#6da5dc')
      }
      for (const side of [0.16, -0.16])
        k.cyl(0.85, 8.02, side, 0.27, 0.27, 0.012, 'matte:#e6eef5', 16, Math.PI / 2)
    })
  )
}

/** Tapered white lantern on a dark green post. */
function lantern(k: Kit, x: number, z: number) {
  terrain(k, () =>
    k.at(x, 0, z, 0, () => {
      k.cyl(0, 1.6, 0, 0.05, 0.06, 3.4, dark, 10)
      k.cyl(0, 3.52, 0, 0.21, 0.13, 0.5, '#eeeade', 12)
      k.cyl(0, 3.8, 0, 0.17, 0.24, 0.08, dark, 12)
    })
  )
}

export function* wcmcGrounds(k: Kit) {
  // Asphalt runs from the drive to the wing. The court has paler setts.
  pave(
    k,
    [at(11, 29), at(11, 19.6), at(24.6, 19.6), at(24.6, 23.9), at(46.5, 24.2), at(46.5, 31.5), at(17, 32)],
    -0.031,
    'asphalt:#c6c1b7'
  )
  // The drives meet in one wide paved mouth in front of the kerb.
  pave(
    k,
    [
      at(9.6, 27.2),
      at(3, 26.5),
      at(-2.2, 28.3),
      at(-8, 28.8),
      [-1722.6, -1774],
      [-1722.4, -1765.2],
      [-1727.2, -1759.2],
      [-1732.6, -1756.6],
    ],
    -0.031,
    'asphalt:#c6c1b7'
  )
  pave(
    k,
    [at(8.2, 13.5), at(8.2, 17.8), at(11, 19.75), at(24.9, 19.75), at(24.9, 13.5)],
    -0.034,
    'setts:#b7ab98'
  )
  yield
  railFence(k)
  gate(k)
  yield
  leafy(k, hedges.court, 2.1, 1.9)
  // Low cover fills the verge between the rails and the kerb.
  youngHedge(k, [at(8.9, 25.6), at(2.9, 25.6), at(-2.3, 27.4), at(-7.8, 27.9)], 0.5, 1.5)
  yield
  leafy(k, hedges.north.slice().reverse(), 2.4, 2)
  yield
  leafy(k, hedges.west, 2.1, 2)
  yield
  leafy(k, hedges.east, 1.8, 1.8)
  yield
  flagpole(k)
  lantern(k, -1740.4, -1750.6)
  for (const tree of low) sapling(k, ...tree)
  yield
  for (const [s, t, size] of [
    [0.2, 21.8, 2.7],
    [-4.4, 23.2, 3.1],
    [-7.6, 22.6, 2.8],
    [-3.4, 20.4, 2.3],
    [-8.4, 19.4, 2.9],
    [38, 33.6, 1.6],
    [35, 34.6, 1.8],
    [41, 32.8, 1.4],
    [55, 26, 1.6],
    [56, 30, 1.9],
    [55.4, 34, 1.6],
  ])
    bush(k, ...at(s, t), size)
  yield
  for (const [s, t, size, tint] of [
    [23.9, 17.3, 1, '#64814c'],
    [23.8, 18.2, 0.9, '#8aa07c'],
    [14.4, 17.2, 0.8, '#5d7f45'],
    [16.8, 17.6, 0.9, '#6d8748'],
    [44, 15, 1.1, '#5d7f45'],
  ] as const)
    shrub(k, ...at(s, t), size, tint)
  yield
  // Stands along the wing, with two of the bicycles seen there.
  for (let i = 0; i < 5; i++) {
    const [x, z] = at(23.3, 19 + i * 0.9)
    terrain(k, () => k.at(x, 0, z, turn + Math.PI / 2, () => cycleStand(k, 0, 0, steel)))
  }
  for (const [t, tint] of [
    [22.4, '#d9b32c'],
    [20.6, '#3b4a57'],
  ] as const) {
    const [x, z] = at(23.3, t)
    terrain(k, () => k.at(x, 0, z, turn + Math.PI / 2, () => bicycle(k, tint, false)))
  }
}
