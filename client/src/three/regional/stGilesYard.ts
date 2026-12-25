import type { Vec2 } from '../../geo'
import { terrain, type Kit } from '../kit'
import { length, yawOf } from '../streetPlan'

// Boundary of St Giles’ churchyard on Castle Street and Chesterton Lane.
// Brick walls with a half-round brick coping meet at a pair of gate piers
// facing the junction. Dimensions and the height of the taller stretch by
// the east end are estimates from the photographs.
// https://www.geograph.org.uk/photo/5337200 (gates and memorial, October 2016)
// https://www.geograph.org.uk/photo/5027389 (memorial, March 2016)
// https://historicengland.org.uk/listing/the-list/list-entry/1428626
const stock = 'stock:#c0b7a0',
  cap = 'stock:#a89f89',
  iron = 'metal:#24272a',
  portland = 'portland:#e6e1d2',
  bronze = 'metal:#5f9b8b'
const sides = [-1, 1]

export const castleStreetWall: Vec2[] = [
  [-200.9, -798.1],
  [-174.4, -769.9],
  [-169.6, -767.4],
]
export const chestertonLaneWall: Vec2[] = [
  [-165.3, -767.15],
  [-161.4, -767.75],
  [-158.6, -769.05],
  [-151.7, -777.2],
  [-146.2, -786.2],
]
export const eastWall: Vec2[] = [
  [-146.2, -786.2],
  [-140.9, -795.1],
  [-133.4, -808.9],
]

function wall(k: Kit, points: Vec2[], h: number) {
  for (let i = 1; i < points.length; i++) {
    const [a, b] = [points[i - 1], points[i]],
      span = length(a, b),
      n = Math.ceil(span / 3)
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      for (let j = 0; j < n; j++) {
        const w = span / n,
          x = -span / 2 + (j + 0.5) * w
        k.box(x, h / 2 - 0.12, 0, w + 0.03, h + 0.24, 0.33, stock)
        k.box(x, h + 0.035, 0, w + 0.03, 0.08, 0.42, cap)
        k.box(x, h + 0.11, 0, w + 0.03, 0.09, 0.28, cap)
      }
    })
  }
}

function pier(k: Kit, x: number, z: number, yaw: number, h: number) {
  k.at(x, 0, z, yaw, () => {
    k.box(0, h / 2 - 0.12, 0, 0.58, h + 0.24, 0.58, stock)
    k.box(0, h + 0.05, 0, 0.7, 0.11, 0.7, cap)
    k.box(0, h + 0.15, 0, 0.56, 0.1, 0.56, cap)
  })
}

// One open leaf of the gates, folded back into the churchyard.
function leaf(k: Kit, w: number) {
  for (const y of [0.16, 1.02, 1.72]) k.box(w / 2, y, 0, w, 0.045, 0.03, iron)
  const n = 9
  for (let i = 0; i <= n; i++) {
    const x = (w * i) / n
    k.box(x, 0.98, 0, 0.022, 1.72, 0.022, iron)
    k.cyl(x, 1.9, 0, 0.002, 0.026, 0.12, iron, 4)
  }
}

// Calvary by Bodley and Hare, unveiled in 1920: a bronze figure on a tall
// Portland stone cross above a square plinth and two octagonal steps.
function memorial(k: Kit) {
  for (const [y, r] of [
    [0.02, 1.28],
    [0.25, 0.98],
  ])
    k.cyl(0, y, 0, r, r, 0.26, portland, 8, 0, Math.PI / 8)
  k.box(0, 0.44, 0, 0.98, 0.16, 0.98, portland)
  k.box(0, 0.8, 0, 0.84, 0.72, 0.84, portland)
  k.box(0, 1.2, 0, 0.98, 0.12, 0.98, portland)
  k.box(0, 0.82, 0.43, 0.54, 0.5, 0.02, '#4f7f74')
  k.cyl(0, 1.39, 0, 0.15, 0.3, 0.27, portland, 8, 0, Math.PI / 8)
  k.cyl(0, 2.45, 0, 0.09, 0.135, 1.95, portland, 8, 0, Math.PI / 8)
  k.cyl(0, 3.47, 0, 0.16, 0.1, 0.12, portland, 8, 0, Math.PI / 8)
  k.box(0, 4.08, 0, 0.13, 1.15, 0.12, portland)
  k.box(0, 4.33, 0, 0.88, 0.13, 0.12, portland)
  // The figure is a simple silhouette with raised arms and joined feet.
  k.cyl(0, 4.04, 0.11, 0.08, 0.06, 0.38, bronze, 8)
  k.cyl(0, 3.67, 0.11, 0.06, 0.035, 0.4, bronze, 8)
  k.ball(0.015, 4.33, 0.13, 0.06, 0.08, 0.065, bronze)
  for (const s of sides) k.rod(s * 0.05, 4.2, 0.11, s * 0.38, 4.36, 0.09, 0.026, bronze, 6)
}

function noticeboard(k: Kit, w: number, h: number, tint: string) {
  for (const s of sides) k.box(s * (w / 2 - 0.04), 0.95, -0.03, 0.08, 1.95, 0.08, tint)
  k.box(0, 1.55, 0, w, h, 0.07, tint)
  k.box(0, 1.55 + h / 2 + 0.03, 0.02, w + 0.1, 0.07, 0.15, tint)
}

export function churchyard(k: Kit) {
  terrain(k, () => {
    wall(k, castleStreetWall, 1.12)
    wall(k, chestertonLaneWall, 1.22)
    wall(k, eastWall, 2.15)
    pier(k, -146.2, -786.2, yawOf(eastWall[0], eastWall[1]), 2.3)
    const [p, q] = [castleStreetWall.at(-1)!, chestertonLaneWall[0]],
      yaw = yawOf(p, q)
    pier(k, ...p, yaw, 1.95)
    pier(k, ...q, yaw, 1.95)
    pier(k, ...castleStreetWall[0], yawOf(castleStreetWall[0], castleStreetWall[1]), 1.25)
    k.at(p[0], 0, p[1], yaw, () => k.at(0.36, 0, -0.1, 1.45, () => leaf(k, 1.5)))
    k.at(q[0], 0, q[1], yaw, () => k.at(-0.36, 0, -0.1, 1.72, () => leaf(k, 1.5)))
    k.at(-160.6, 0, -770.6, -0.55, () => memorial(k))
    k.at(-172.3, 0, -770.6, 0.52, () => {
      noticeboard(k, 1.62, 1.02, '#7c2a2c')
      k.sign(0, 1.72, 0.042, 1.42, 0.26, 'ST GILES’ CHURCH', '#7c2a2c', '#efe4cf', 0, { height: 0.72 })
    })
    k.at(-156.6, 0, -773.2, 0.72, () => noticeboard(k, 1.5, 0.95, '#23262a'))
    // Ball-topped bollards each side of the west drive.
    for (const [x, z] of [
      [-202.2, -799.1],
      [-205.4, -804.6],
    ]) {
      k.cyl(x, 0.5, z, 0.085, 0.105, 1.1, iron, 10)
      k.cyl(x, 0.78, z, 0.115, 0.115, 0.06, '#d8d4c6', 10)
      k.ball(x, 1.14, z, 0.115, 0.115, 0.115, iron)
    }
  })
}
