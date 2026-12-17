import type { Feature, Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { length } from '../streetPlan'
import { cream, fanlight, iron, red, rowRoof, sash, slate, stoneBay } from './millNorth'

// The main ridge runs across the broad front range. The narrower rear
// returns continue below it. No. 39 has a longer side wall on Mackenzie.
export function frontRoof(k: Kit, b: Feature, h: number, wall: string, stacks: number[], depth?: number) {
  const p = b.points
  const right: Vec2 = depth
    ? [
        p[0][0] + ((p[1][0] - p[0][0]) * depth) / length(p[0], p[1]),
        p[0][1] + ((p[1][1] - p[0][1]) * depth) / length(p[0], p[1]),
      ]
    : p[1]
  rowRoof(k, { ...b, points: [p[0], right, p.at(-2)!, p.at(-1)!] }, h, wall, 2.66, stacks, 4)
}

// Mill Road Conservation Area Appraisal, printed p.43, specifies five
// moulded panels. The fanlights and hips follow the July 2021 street view.
// https://capturingcambridge.org/wp-content/uploads/2023/12/Mill-Road-North-Side.pdf#page=10
function entrance(k: Kit, number: string, paint: string, trim: string) {
  k.box(0, 1.255, 0.026, 1.3, 2.51, 0.06, '#393532')
  k.box(0, 1.205, 0.066, 1.04, 2.226, 0.047, paint)
  for (const [x, y, w, h] of [
    [-0.222, 0.564, 0.354, 0.708],
    [0.222, 0.564, 0.354, 0.708],
    [0, 1.112, 0.81, 0.204],
    [-0.222, 1.789, 0.354, 0.911],
    [0.222, 1.789, 0.354, 0.911],
  ]) {
    k.box(x, y, 0.095, w, h, 0.028, '#292625')
    k.box(x, y, 0.113, w - 0.054, h - 0.064, 0.039, paint)
  }
  for (const s of [-1, 1]) {
    k.box(s * 0.641, 1.244, 0.082, 0.138, 2.488, 0.172, trim)
    k.rod(0, 2.47, 0.079, s * 0.441, 2.893, 0.079, 0.017, cream)
  }
  fanlight(k, 0, 2.475, 0.64, trim)
  k.box(0, 2.454, 0.098, 1.19, 0.085, 0.082, trim)
  k.sign(0, 2.675, 0.101, 0.458, 0.234, number, 'transparent', '#f7efe0', 0, { font: 'Georgia', height: 0.96 })
  k.box(0, 1.112, 0.153, 0.327, 0.071, 0.053, 'metal:#bf9759')
  k.ball(0.399, 1.26, 0.155, 0.055, 0.055, 0.068, 'metal:#d9b16f')
  k.box(0, 0.042, 0.132, 1.37, 0.132, 0.324, 'stone:#c9b89f')
  sash(k, 0, 4.71, 1.023, 1.92, trim)
}

type Point = [number, number, number]
function bay(k: Kit, x: number, h: number, trim: string) {
  const depth = 0.62
  stoneBay(k, x, depth, trim, cream, h)
  // Lead hips over the three facets run back into the main slate pitch.
  const top: Point = [x, h + 1.092, -0.66]
  const rim: Point[] = [
    [x - 1.68, h - 0.036, 0],
    [x - 0.93, h - 0.036, depth + 0.128],
    [x + 0.93, h - 0.036, depth + 0.128],
    [x + 1.68, h - 0.036, 0],
  ]
  for (let i = 0; i < rim.length; i++) {
    if (i) k.tri(rim[i - 1], rim[i], top, slate)
    k.rod(...rim[i], ...top, 0.038, iron)
  }
  k.tri(rim[0], rim[3], top, slate)
  k.ball(x, top[1] + 0.062, top[2], 0.087, 0.145, 0.087, trim)
  // Leaf clusters at the two principal mullions on both floors.
  for (const y of [2.727, 5.761])
    for (const s of [-1, 1]) {
      const u = x + s * 0.818
      for (const leaf of [-1, 0, 1])
        k.ball(u + leaf * 0.071, y - Math.abs(leaf) * 0.043, depth + 0.114, 0.057, 0.099, 0.055, trim)
      k.box(u, y + 0.067, depth + 0.086, 0.273, 0.057, 0.16, trim)
    }
}

export function villas(k: Kit, w: number, h: number, houses: [number, 1 | -1, string, string][]) {
  const width = w / houses.length
  k.box(0, h - 0.248, 0.017, w, 0.119, 0.079, red)
  k.box(0, h - 0.091, 0.079, w + 0.11, 0.119, 0.189, iron)
  for (const [i, [number, side, paint, trim]] of houses.entries()) {
    const centre = (i + 0.5) * width - w / 2
    const door = centre + side * (width / 2 - 1.115)
    const x = centre - side * 1.004
    k.at(door, 0, 0, 0, () => entrance(k, String(number), paint, trim))
    bay(k, x, h, trim)
    // Keep the short ironwork opposite the bays only. On the Mackenzie
    // terrace the mapped pavement leaves no room for projecting gardens.
    if (number < 35) {
      k.box(x, 0.156, 0.864, 3.651, 0.374, 0.14, 'stock:#b9997d')
      k.box(x, 0.369, 0.864, 3.701, 0.089, 0.167, cream)
      k.box(x, 0.72, 0.864, 3.68, 0.036, 0.044, iron)
      for (let j = -8; j <= 8; j++) k.cyl(x + j * 0.222, 0.592, 0.864, 0.019, 0.019, 0.443, iron, 6)
    }
    if (i === 0 || side === 1)
      k.cyl(centre + side * (width / 2 - 0.119), h / 2, 0.095, 0.059, 0.059, h, iron, 8)
  }
}
