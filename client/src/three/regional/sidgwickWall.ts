import type { Vec2 } from '../../geo'
import { boundarySpan } from './boundarySpan'

// Brick site edge on the north side of Sidgwick Avenue, between
// w132558197 and w112683013, resuming east of the small w135449871.
// Keep both campus paths open. Positions, wall height and coping are
// estimated from the footprints and the dated avenue views.
// https://www.geograph.org.uk/photo/4055327
// https://www.geograph.org.uk/photo/4055322
function run(left: Vec2, right: Vec2, segment: number, bays: number) {
  const point = (i: number): Vec2 => [
    left[0] + ((right[0] - left[0]) * i) / bays,
    left[1] + ((right[1] - left[1]) * i) / bays,
  ]
  return Array.from({ length: bays }, (_, i) => ({
    ...boundarySpan(point(i), point(i + 1), 0.384),
    height: 1.727,
    segment,
    first: i === 0,
    last: i === bays - 1,
    id: 'w1590428804-wall-' + segment + '-' + i,
  }))
}
export const sidgwickWall = [
  ...run([-532.74, 392.69], [-466.42, 391.19], 1, 13),
  ...run([-458.63, 391.03], [-430.69, 389.96], 2, 6),
]
