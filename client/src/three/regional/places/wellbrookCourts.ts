import type { Vec2 } from '../../../geo'
import type { Kit } from '../../kit'
import type { Place } from '../placePainters'
import { pave } from '../placeParts'

// Short connections where the front of a row outlasts the road. The ends
// of the ways and the front corners are from OpenStreetMap, 26 Dec 2026.
// Between them the exact paving and the turn of the gravel drive are
// estimates. Keep the new ground under both the paths and the garden strips.
const blocks = 'herringbone:#b9a493'
const flags = 'flags:#cfc8ba'

// Metres along the front of the house, then out towards the street.
function from(k: Kit, x: number, z: number, dx: number, dz: number) {
  return (finish: string, ...line: Vec2[]) =>
    pave(
      k,
      line.map(([u, v]): Vec2 => [x + u * dx - v * dz, z + u * dz + v * dx]),
      -0.025,
      finish
    )
}

const place: Place = {
  *paint(k) {
    // Western court. Wellbrook Way ends square to the first door of the
    // terrace (w1098930183). Its side spur ends short of the last drive.
    const west = from(k, -2062.6, -2956.2, 0.61415, -0.78919)
    west(blocks, [3.06, 0.02], [4.16, 0.02], [4.16, 4.75], [3.06, 4.75])
    west(blocks, [-23.58, 12.46], [-20.36, 12.46], [-20.36, 18.47], [-23.58, 18.47])
    // Stay on the open side of the spur and meet the existing gravel at
    // w1368846477, with the last length square to its front door.
    west(
      'aggregate:#cdb892',
      [-23.58, 15.47],
      [-25.5, 15.47],
      [-34.95, 24.92],
      [-34.92, 29.88],
      [-31.91, 29.88],
      [-31.93, 26.14],
      [-24.24, 18.47],
      [-23.58, 18.47]
    )
    yield
    // At the grass break between w1369938890 and w1369947969, each
    // terrace returns to its own street. Keep the grass between them.
    const bend = from(k, -1908.5, -2833.2, -0.79481, -0.60686)
    // Flagged path of w1098930204 and flush strip outside w1098930209.
    bend(flags, [0.45, 1.5], [1.45, 1.5], [1.45, 3.42], [5.9, 3.42], [5.9, 4.44], [0.45, 4.44])
    bend('pavement:#cbc5b9', [-6.34, 0.25], [-1.25, 0.21], [-1.24, 1.36], [-6.32, 1.41])
    // Opposite, w486142400 meets the end of the footway at an angle.
    // The two doors of w486142361 share one short drive.
    bend(flags, [5.58, 13.16], [6.58, 13.16], [6.84, 11.99], [5.84, 11.99])
    bend(flags, [-5.54, 12.76], [-3.78, 12.76], [-3.78, 13.85], [-5.54, 13.85])
    bend(blocks, [-7.2, 8.39], [-5.42, 8.39], [-5.42, 9.77], [-7.2, 9.77])
    yield
    // At the mouth of Wellbrook Way, run just in front of the two picket
    // gates and cut the end to meet the diagonal path w919119098.
    const cottages = from(k, -2086.5, -3037.8, -0.15093, 0.98854)
    cottages(
      flags,
      [0.45, 5.81],
      [1.45, 5.81],
      [1.45, 6.83],
      [9.66, 6.83],
      [9.66, 5.81],
      [10.66, 5.81],
      [10.66, 7.9],
      [1.45, 7.9],
      [1.45, 9.11],
      [0.45, 7.95]
    )
  },
}
export default place
