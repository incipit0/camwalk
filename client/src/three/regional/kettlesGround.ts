import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { spray } from '../blocks/planting'
import { length, yawOf } from '../streetPlan'

// The visitor yard behind Castle Street, laid with buff-brown bricks, and the
// low garden wall that divides it from St Peter’s churchyard.
// https://www.geograph.org.uk/photo/5679728 (14 February 2018)
// https://www.geograph.org.uk/photo/5905716 (23 August 2018)
const red = 'herringbone:#e2d3b4',
  stock = 'stock:#cbbf9f',
  cap = 'stock:#aa9d81',
  slab = 'flags:#e3dacc',
  iron = 'metal:#202224'

export const visitorYard: Vec2[] = [
  [-216.6, -775.1],
  [-216.1, -773.6],
  [-214, -769.3],
  [-214.5, -768.4],
  [-217, -771.8],
  [-219.6, -771.1],
  [-217.6, -768.6],
  [-224.6, -763.7],
  [-226.7, -766.7],
  [-225.8, -768.4],
  [-225.1, -769.4],
]
export const gardenWall: Vec2[] = [
  [-209.9, -781.9],
  [-216.6, -777.3],
  [-223.4, -772.7],
  [-225.6, -771.6],
]

function low(k: Kit, a: Vec2, b: Vec2, h: number, tint = stock) {
  const w = length(a, b),
    n = Math.ceil(w / 2.5)
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
    for (let i = 0; i < n; i++) {
      const x = -w / 2 + ((i + 0.5) * w) / n
      k.box(x, h / 2 - 0.1, 0, w / n + 0.02, h + 0.2, 0.3, tint)
      k.box(x, h + 0.035, 0, w / n + 0.02, 0.08, 0.37, cap)
    }
  })
}

export function yardGround(k: Kit) {
  terrain(k, () => {
    // Fan from the inner corner of the entrance, which sees every vertex of
    // the bay between the galleries and the old cottage.
    const bays: Vec2[][] = [
      [visitorYard[6], visitorYard[7], visitorYard[8], visitorYard[9], visitorYard[10], visitorYard[5]],
      [visitorYard[5], visitorYard[10], visitorYard[0], visitorYard[4]],
      [visitorYard[0], visitorYard[1], visitorYard[2], visitorYard[3], visitorYard[4]],
    ]
    for (const bay of bays)
      for (let i = 2; i < bay.length; i++) {
        const [a, b, c] = [bay[0], bay[i - 1], bay[i]].map(([x, z]): [number, number, number] => [x, 0.021, z])
        const up = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2])
        if (up > 0) k.tri(a, b, c, red)
        else k.tri(a, c, b, red)
      }
    // Bricks run round the foot of the planter to the cottage wall.
    k.convexGround(
      [
        [-224.3, -769.9],
        [-224.6, -768.4],
        [-225.8, -768.4],
        [-227.7, -769.1],
        [-227.5, -769.6],
        [-225.2, -770.2],
      ],
      -0.034,
      red
    )
    // Slabs close the joints where the steps meet the two paths.
    for (const [x, z] of [
      [-225.2, -770.2],
      [-227.6, -769.5],
    ])
      k.convexGround(
        Array.from({ length: 8 }, (_, i): Vec2 => {
          const angle = (-i * Math.PI) / 4
          return [x + 0.84 * Math.cos(angle), z + 0.84 * Math.sin(angle)]
        }),
        -0.028,
        slab
      )
    for (let i = 1; i < gardenWall.length; i++) low(k, gardenWall[i - 1], gardenWall[i], 0.55)
    planter(k)
  })
}

// Brick planter with the old fig, fitted between the cottage wall and the
// mapped steps. The treads are left out, because the shared ground hardly
// rises between the yard and the House.
export const figPlanter: Vec2[] = [
  [-225.2, -768.1],
  [-224.5, -769.2],
  [-226.6, -768.6],
]
function planter(k: Kit) {
  const p = figPlanter
  for (let i = 1; i < p.length; i++) low(k, p[i - 1], p[i], 0.8)
  k.convexGround(
    [
      [-225.25, -768.15],
      [-226.55, -768.62],
      [-224.65, -769.15],
    ],
    0.66,
    '#4d4031'
  )
  k.at(-225.3, 0.62, -768.72, 0.3, () => {
    const bark = '#8b8174'
    for (const [x, y, z, X, Y, Z, r] of [
      [0, 0, 0, -0.45, 0.75, 0.1, 0.06],
      [0, 0, 0, 0.35, 0.8, 0.16, 0.06],
      [0, 0, 0, 0.02, 0.95, 0.3, 0.05],
      [-0.45, 0.75, 0.1, -0.85, 1.5, 0.1, 0.035],
      [-0.45, 0.75, 0.1, -0.2, 1.6, 0.2, 0.035],
      [0.35, 0.8, 0.16, 0.8, 1.55, 0.2, 0.035],
      [0.35, 0.8, 0.16, 0.3, 1.75, 0.1, 0.035],
    ])
      k.rod(x, y, z, X, Y, Z, r, bark, 6)
    // Broad leaves hang over the wall in front of the shuttered window.
    for (let i = 0; i < 26; i++) {
      const a = i * 2.4,
        r = 0.3 + 0.045 * i
      k.at(0, 0, 0, a, () =>
        spray(k, 0.08 * Math.sin(i * 5), 0.75 + 1.25 * ((i * 0.618) % 1), Math.min(r, 0.85) - 0.3, 0.5)
      )
    }
  })
}

// Railings on the plinth beside the steps and along the garden of the House.
export function railing(k: Kit, a: Vec2, b: Vec2, h = 1.05) {
  const w = length(a, b),
    n = Math.round(w / 0.13)
  k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
    for (const y of [0.12, h - 0.1]) k.box(0, y, 0, w, 0.035, 0.03, iron)
    for (let i = 0; i <= n; i++) k.box(-w / 2 + (i * w) / n, h / 2, 0, 0.018, h, 0.018, iron)
  })
}

// Front garden of the House: railings and a brick gate pier beside the paths
// across the green, with clipped hedges and loose shrubs behind them.
// https://www.geograph.org.uk/photo/5905342 (24 August 2018)
// https://www.geograph.org.uk/photo/6308667 (29 October 2019)
export const gardenRail: Vec2[] = [
  [-248.4, -763.6],
  [-245.2, -762.5],
  [-239.9, -761.6],
  [-235.9, -758],
  [-233.1, -763],
]
export function houseGarden(k: Kit) {
  terrain(k, () => {
    for (let i = 1; i < gardenRail.length; i++) {
      const a = gardenRail[i - 1],
        b = gardenRail[i]
      railing(k, a, b, 1.1)
      low(k, a, b, 0.12, 'stock:#b9ae94')
    }
    const [x, z] = gardenRail[3]
    k.at(x, 0, z, yawOf(gardenRail[2], gardenRail[3]), () => {
      k.box(0, 0.72, 0, 0.46, 1.64, 0.46, 'stock:#c39a80')
      k.box(0, 1.58, 0, 0.56, 0.1, 0.56, cap)
    })
    const hedge = (a: Vec2, b: Vec2, h: number) =>
      k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
        const w = length(a, b),
          n = Math.ceil(w / 0.5)
        k.box(0, h / 2 - 0.06, 0, w, h + 0.12, 0.7, 'grass:#4f6a38')
        for (let i = 0; i < n; i++)
          for (const s of [-1, 1])
            k.at(
              -w / 2 + ((i + 0.5) * w) / n,
              h * (0.55 + 0.3 * Math.sin(i * 2.1 + s)),
              s * 0.3,
              s < 0 ? Math.PI : 0,
              () => spray(k, 0, 0, 0, 0.21)
            )
      })
    hedge([-239.2, -762.4], [-236.4, -759.9], 0.95)
    hedge([-247.6, -764.4], [-244.8, -763.6], 0.8)
    for (const [x, z, r] of [
      [-242.9, -763.4, 0.55],
      [-241.2, -763, 0.45],
      [-234.6, -761.8, 0.7],
      [-246.4, -766.6, 0.6],
    ])
      for (let i = 0; i < 16; i++)
        k.at(x, 0, z, i * 2.4, () => spray(k, 0, 0.2 + r * 1.6 * ((i * 0.618) % 1), r * 0.6, r * 0.5))
  })
}
