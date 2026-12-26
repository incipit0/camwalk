import type { Vec2 } from '../../../geo'
import type { Place } from '../placePainters'
import { pave, shrub } from '../placeParts'

// The mature screen to the street, parking behind Sherlock Court and
// lower shrub borders around the lawn of Sherlock Close are visible in
// brochures, undated, consulted 26 December 2026.
// https://media.onthemarket.com/properties/5346021/641696377/document-0.pdf
// https://www.onthemarket.com/details/15764708/
// https://www.onthemarket.com/details/16497015/
// OSM w429217191 ends at the corner of the building. Continue from that
// point to the garage doors. The shape of the turning area, drainage,
// materials and the positions of shrubs within the gardens are estimates.

// Along the doors of w166944070, then out into the yard.
const yard = (u: number, out: number): Vec2 => [
  -1014.2 - 0.653533 * u - 0.756898 * out,
  -1639 + 0.756898 * u - 0.653533 * out,
]
// Parallel to the front of the block on the west edge of the garden.
const lawn = (u: number, out: number): Vec2 => [
  -1007.5 + 0.644537 * u + 0.764573 * out,
  -1669.8 - 0.764573 * u + 0.644537 * out,
]

export default {
  *paint(k) {
    // Keep the end of the mapped lane above the throat of the apron.
    pave(
      k,
      [
        yard(-0.28, 0),
        yard(31.5, 0),
        yard(31.5, 8.85),
        yard(7.2, 8.85),
        yard(5.6, 10.94),
        yard(5.6, 12.75),
        yard(2.07, 12.75),
        yard(2.07, 10.94),
        yard(-0.28, 8.9),
      ],
      -0.032,
      'aggregate:#87827a'
    )
    yield
    // A concrete strip at the thresholds, with a recessed drain.
    pave(k, [yard(0, 0), yard(30, 0), yard(30, 0.85), yard(0, 0.85)], -0.019, 'aggregate:#bcb8af')
    pave(k, [yard(0, 0.85), yard(30, 0.85), yard(30, 0.98), yard(0, 0.98)], -0.021, 'aggregate:#514d48')
    yield
    // The rear wall of the flats diverges a little from the garage line.
    for (const [u, size] of [
      [9.8, 0.52],
      [10.5, 0.44],
      [11.4, 0.62],
      [25.3, 0.64],
      [26.1, 0.5],
      [27.1, 0.49],
      [28.1, 0.6],
    ]) {
      const [x, z] = yard(u, 10.1 + 0.01 * u)
      shrub(k, x, z, size, '#627545')
    }
    yield
    // Low informal beds at the edges of the shared green. Keep away from
    // the two entrance paths and from the curve of w198204474.
    for (const [u, out, yaw] of [
      [0.9, 18.3, 1.55],
      [8.3, 26.2, -0.1],
      [23.2, 24.5, -0.825],
      [31.5, 10.6, -1.03],
    ]) {
      for (let i = 0; i < 6; i++) {
        const [x, z] = lawn(
          u + 0.74 * i * Math.cos(yaw),
          out + 0.74 * i * Math.sin(yaw) + 0.28 * Math.sin(1.5 * i)
        )
        shrub(k, x, z, 0.37 + 0.065 * (i % 3), i % 3 === 1 ? '#839054' : '#587846')
      }
      yield
    }
  },
} satisfies Place
