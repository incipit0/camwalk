import type { Vec2 } from '../../geo'
import { near } from '../blocks/regionalDetails'
import type { BuildingDetail } from '../blocks/types'
import type { Kit } from '../kit'

export const ivory = '#f3efe1',
  iron = 'metal:#39393b',
  slate = 'slate:#73747b',
  stone = 'portland:#e0d5bf',
  sans = { font: 'Arial', border: false, weight: 600 }

export function millShop(
  front: Vec2,
  wall: string,
  eaves: number,
  draw: (k: Kit, w: number) => void
): Pick<BuildingDetail, 'wall' | 'roof' | 'eaves' | 'roofRise' | 'facade'> {
  return {
    wall,
    roof: slate,
    eaves,
    roofRise: 0,
    facade(k, { a, b, w }) {
      if (near(a, ...front)) draw(k, w)
      else if (b[0] > a[0] && b[1] > a[1] && w > 3.8) {
        // The narrow backs end on service yards, beyond the main roof.
        k.box(0, 1.077, 0.028, 1.046, 2.255, 0.067, iron)
        k.box(0, 1.584, 0.072, 0.874, 0.847, 0.046, 'glass:#96a39f')
        for (const s of [-1, 1]) {
          k.box(s * w * 0.286, 1.541, 0.039, 0.931, 1.122, 0.094, 'sash:#d2c7b5')
          if (eaves > 5) k.box(s * w * 0.234, 4.598, 0.038, 1.069, 1.539, 0.091, 'sash:#dcd4c4')
        }
      }
      return true
    },
  }
}

// The shop extensions at 44, 46 and 56 put the upstairs windows well
// behind the fascia. Follow the two surveyed party lines separately,
// since No 46 loses nearly a metre of width before the back eaves.
export function setBackHouse(
  k: Kit,
  w: number,
  front: number,
  height: number,
  wall: string,
  slope: Vec2,
  windows: number[]
) {
  const back = front + 7.44,
    ridge = front + 3.72,
    peak = height + 2.054
  function limits(depth: number) {
    return [-w / 2 + slope[0] * depth, w / 2 + slope[1] * depth]
  }
  const [a, b] = limits(front),
    [c, d] = limits(back),
    [l, r] = limits(ridge)
  for (const [x, y, z] of [
    [a, l, c],
    [b, r, d],
  ]) {
    k.tri([x, 3.52, -front], [x, height, -front], [z, height, -back], wall)
    k.tri([z, height, -back], [z, 3.52, -back], [x, 3.52, -front], wall)
    k.tri([x, height, -front], [y, peak, -ridge], [z, height, -back], wall)
  }
  for (const [left, right, depth] of [
    [a, b, front],
    [c, d, back],
  ]) {
    k.box(
      (left + right) / 2,
      (height + 3.52) / 2,
      -depth + (depth === front ? -0.06 : 0.06),
      right - left,
      height - 3.52,
      0.12,
      wall
    )
    k.tri([left, height, -depth], [right, height, -depth], [l, peak, -ridge], slate)
    k.tri([l, peak, -ridge], [right, height, -depth], [r, peak, -ridge], slate)
    k.rod(left, height, -depth, right, height, -depth, 0.091, iron)
  }
  k.rod(l, peak, -ridge, r, peak, -ridge, 0.078, iron)
  for (const pos of windows) {
    const x = a + (b - a) * pos
    k.box(x, height - 0.93, 0.017 - front, 1.153, 1.396, 0.09, ivory)
    for (const s of [-1, 1])
      k.box(x + s * 0.267, height - 0.93, 0.073 - front, 0.45, 1.223, 0.038, 'glass:#9cacb1')
    k.box(x, height - 1.645, 0.074 - front, 1.323, 0.092, 0.242, stone)
  }
}

export function highSash(k: Kit, x: number, y: number, w: number, h: number) {
  k.box(x, y, 0.021, w + 0.096, h + 0.068, 0.059, '#453d38')
  k.box(x, y, 0.064, w, h, 0.054, ivory)
  for (const s of [-1, 1])
    k.box(x, y + s * h * 0.235, 0.098, w - 0.138, h * 0.46 - 0.059, 0.043, 'glass:#99a8ac')
  k.box(x, y, 0.132, w - 0.06, 0.054, 0.069, ivory)
  for (const s of [-1, 1])
    k.box(x, y + s * (h / 2 + 0.078), 0.062, w + 0.277, s > 0 ? 0.154 : 0.1, 0.229, stone)
}
