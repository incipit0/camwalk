import { coat } from '../homeFinish'
import type { Place } from '../placePainters'
import { gardenWall, pave } from '../placeParts'
import { pale } from '../victoriaParkParts'
import { east, flank, gardenHeight, gardens, head, lows, mews, wallHeight, west } from './plans/greensRoad'

// Green's Road is a lane of tarmac from garden wall to garden wall, without
// kerbs: letting photograph of 2026,
// https://www.rightmove.co.uk/properties/174798674
// The same view shows low garden walls before the houses. Their line and height,
// tarmac as far as Victoria Road and in Albert Mews, the space before the houses at
// the far end, and the higher walls beside the corner houses are estimates.
// Pale brick of the walls across the lane
const brick = coat(pale).tint

const tarmac = 'asphalt:#8f8d8b'

const place: Place = {
  *paint(k) {
    // Just under the side lanes, which run on over it
    pave(k, [...west, ...[...east].reverse()], -0.013, tarmac)
    yield
    for (const part of [flank, mews, head]) pave(k, part, -0.014, tarmac)
    yield
    // Older, darker tarmac in the metre beside the walls
    for (const [edge, side] of [
      [west, 1],
      [east, -1],
    ] as const)
      pave(
        k,
        [...edge, ...edge.map(([x, z]): [number, number] => [x + side * 0.9, z]).reverse()],
        -0.011,
        'asphalt:#7d7b7a'
      )
    yield
    for (const line of lows) {
      gardenWall(k, line, wallHeight, brick)
      yield
    }
    for (const line of gardens) {
      gardenWall(k, line, gardenHeight, brick)
      yield
    }
  },
}
export default place
