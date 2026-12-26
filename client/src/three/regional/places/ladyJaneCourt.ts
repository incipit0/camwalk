import type { Place } from '../placePainters'
import { hedge, pave, shrub } from '../placeParts'
import plan, { at } from './plans/ladyJaneCourt'

// The south lawn, mature trees, shrub borders and pedestrian access from
// Cavendish Avenue are recorded in the 2026 particulars. Keep the lower
// planting below the long balcony rails. Gate positions, path bends and
// paved aprons stepped to match the seven bays are estimates.
// https://www.carterjonas.co.uk/flat/for-sale/cambridge/cah260084
// https://www.rightmove.co.uk/properties/173329502
// https://planning.org.uk/app/179/SNV375DXL5Q00  (2 December 2024)
const place: Place = {
  *paint(k) {
    pave(
      k,
      [
        at(5.79, 30.11),
        at(5.79, 9.42),
        at(8.38, 6.43),
        at(76.37, 6.43),
        at(76.37, 21.98),
        at(54.31, 21.98),
        at(35.32, 25.86),
        at(16.21, 30.88),
      ],
      -0.046,
      'grass:#89a861'
    )
    yield
    for (const [, line, depth, high] of plan.walls) {
      hedge(k, line, high, depth, '#587043')
      yield
    }
    // One path bends around the east end to the common stair on the
    // north. The other forks towards the recessed middle terraces.
    pave(
      k,
      [
        at(62.83, 5.28),
        at(64.47, 5.28),
        at(64.47, 11.17),
        at(77.37, 18.5),
        at(77.37, 44.63),
        at(61.11, 44.63),
        at(61.11, 43.01),
        at(75.75, 43.01),
        at(75.75, 19.45),
        at(62.83, 12.15),
      ],
      -0.023,
      'flags:#c6bfb0'
    )
    pave(
      k,
      [
        at(26.45, 5.28),
        at(28.04, 5.28),
        at(28.04, 14.57),
        at(33.46, 20.12),
        at(33.46, 26.57),
        at(31.87, 26.57),
        at(31.87, 20.78),
        at(26.45, 15.22),
      ],
      -0.023,
      'flags:#c6bfb0'
    )
    yield
    for (const [l, r, n] of [
      [8.38, 17.52, 33.83],
      [18.53, 28.79, 29.72],
      [29.58, 36.74, 28.34],
      [37.78, 47.18, 26.62],
      [48.19, 55.44, 25.26],
      [56.43, 64.98, 23.73],
      [65.96, 74.11, 25.11],
    ]) {
      pave(k, [at(l, n + 0.16), at(r, n + 0.16), at(r, n - 1.92), at(l, n - 1.92)], -0.032, 'flags:#bcad98')
      for (const u of [l + 0.14, r - 0.22]) {
        shrub(k, ...at(u, n - 2.19), 0.78, '#647640')
        shrub(k, ...at(u, n - 2.93), 0.63, '#869352')
      }
      yield
    }
    // Leave the main crowns and the direct sight line across the lawn clear.
    for (const [u, n, size] of [
      [8.18, 11.14, 1.31],
      [8.82, 12.48, 1.06],
      [9.15, 13.38, 0.87],
      [17.84, 9.14, 0.98],
      [19.08, 9.57, 1.25],
      [20.37, 9.32, 0.84],
      [38.16, 9.13, 1.07],
      [39.39, 9.19, 0.91],
      [53.74, 18.22, 1.15],
      [54.93, 18.76, 1.29],
      [56.14, 19.35, 0.82],
      [73.37, 10.65, 1.38],
      [74.12, 11.73, 1.13],
    ]) {
      shrub(k, ...at(u, n), size, size > 1.1 ? '#537548' : '#788949')
      yield
    }
  },
}
export default place
