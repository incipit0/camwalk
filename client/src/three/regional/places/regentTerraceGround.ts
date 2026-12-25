import type { Vec2 } from '../../../geo'
import type { Kit } from '../../kit'
import { length } from '../../streetPlan'
import type { Place } from '../placePainters'
import { pave } from '../placeParts'
import { flags, floor, quilt, type Spot } from '../regentRoad'

// Paving between the raised footways of Regent Street and its fronts, from the University
// Arms to Lensfield Road and round the corner into Gonville Place, and the yards and margin
// of Regent Terrace behind them.
// The pavements reach the fronts in Geograph 6690287 to 6690309 (1 September 2020) and
// 7061655 to 7061681 (June 2021). Outlines: OpenStreetMap.
// Estimated: every joint and level, and the asphalt in the yards.
const yard = 'asphalt:#c6c1b7'
const high = 0.066, // Back of a raised footway
  low = -0.037, // The same where it drops at a side street
  level = -0.014

const westFoot: Spot[] = [
  [550.52, 310.34, high],
  [564.81, 336.36, high],
  [565.53, 337.67, low],
  [568.04, 342.24, low],
  [568.76, 343.55, high],
  [573.44, 352.07, high],
  [590.14, 381.28, high],
  [666.55, 517.74, high],
  [667.29, 519.05, low],
  [667.6, 519.61, low],
  [666.3, 522.9, low],
  [665.8, 524.3, high],
  [662.7, 532.4, high],
  [655.3, 543.9, high],
]
const westFronts: Vec2[] = [
  [547.5, 312],
  [559.8, 333.5],
  [557.7, 334.8],
  [562.1, 342.1],
  [566.1, 349.5],
  [568.2, 348.3],
  [577.5, 365.6],
  [586.5, 381.3],
  [589.2, 386.4],
  [593.6, 394.6],
  [594.1, 394.3],
  [598.5, 402.8],
  [601.6, 408.3],
  [605.7, 416.3],
  [611.5, 427.1],
  [614.3, 432.2],
  [618.6, 439.8],
  [618.1, 440.2],
  [626, 454.9],
  [626.8, 454.6],
  [630.3, 461.3],
  [632.9, 466.4],
  [636.3, 473],
  [639.4, 478.6],
  [642.5, 483.7],
  [646.7, 491.6],
  [654.6, 505.7],
  [659.9, 516.8],
  [658.7, 527.4],
  [655.8, 535.4],
  [651.8, 541.7],
]
const eastFoot: Spot[] = [
  [526.04, 246.12, high],
  [535.41, 264.11, high],
  [536.1, 265.44, low],
  [540.42, 273.54, low],
  [541.14, 274.86, high],
  [581.16, 347.73, high],
  [597.86, 376.92, high],
  [604.82, 389.36, high],
  [605.56, 390.67, low],
  [608.1, 395.21, low],
  [608.83, 396.52, high],
  [647.66, 465.86, high],
]
const eastFronts: Vec2[] = [
  [528.6, 245.4],
  [531.4, 243.6],
  [555.9, 279.9],
  [554.9, 279.4],
  [547.4, 284.2],
  [562, 310.9],
  [567.7, 321],
  [577.8, 338.7],
  [583.4, 349.6],
  [585.7, 348.2],
  [587.6, 351.1],
  [585.8, 352.2],
  [588.9, 356.9],
  [590.5, 355.9],
  [592.7, 359.4],
  [589.9, 361.3],
  [595.2, 370.9],
  [598.1, 369.4],
  [600.3, 373.2],
  [604.4, 380],
  [609.6, 389.5],
  [611.9, 393.8],
  [624.2, 416],
  [622.5, 417],
  [631.2, 433.8],
  [632.8, 433.7],
  [639.2, 446.3],
  [638.2, 446.9],
  [642.6, 454.1],
  [649.7, 466.9],
]
// The corner between Regent Street and Gonville Place: back of both footways, the same line
// half a metre in, and the fronts from Gonville Place round to Regent Street
const cornerFoot: Spot[] = [
  [647.66, 465.86, high],
  [671.59, 508.6, high],
  [672.07, 508.6, high],
  [676.98, 498.8, high],
  [686.39, 486.22, high],
  [710.31, 460.67, high],
]
const cornerIn: Spot[] = [
  [648.1, 465.6, level],
  [671.82, 508, level],
  [671.82, 508, level],
  [676.55, 498.53, level],
  [686, 485.9, level],
  [709.9, 460.3, level],
]
const cornerFronts: Vec2[] = [
  [708.1, 461.5],
  [700.5, 466.2],
  [701.9, 467.9],
  [680.8, 479.5],
  [684.1, 486.1],
  [671, 493.2],
  [667.1, 486.6],
  [661.9, 489.5],
  [649.7, 466.9],
]
// From the hotel along the edge of Regent Terrace, then back beneath the buildings
const yards: Vec2[] = [
  [554.9, 279.4],
  [574.2, 307],
  [588.1, 322.7],
  [616.5, 352.1],
  [682.4, 422.5],
  [686.1, 426.4],
  [710.5, 455.4],
  [713.2, 457.9],
  [711.6, 460.3],
  [707.4, 464.2],
  [684.1, 429.8],
  [677, 435.2],
  [683.8, 444.3],
  [690.8, 454.6],
  [673.9, 465.7],
  [670.2, 459.2],
  [663.3, 459.7],
  [658.7, 451],
  [645, 441],
  [634, 428],
  [626, 414.5],
  [611.9, 393.8],
  [609.6, 389.5],
  [606, 377],
  [600, 365],
  [592, 352],
  [580, 337],
  [570, 318],
  [560, 303],
  [552, 284],
]

/** Fall from the back of a footway within half a metre, then run level to the fronts. */
function apron(k: Kit, foot: Spot[], fronts: Vec2[], side: 1 | -1) {
  const inner = foot.map(([x, z], i): Spot => {
    const a = foot[Math.max(0, i - 1)],
      b = foot[Math.min(foot.length - 1, i + 1)],
      d = length([a[0], a[1]], [b[0], b[1]])
    return [x - (side * 0.5 * (b[1] - a[1])) / d, z + (side * 0.5 * (b[0] - a[0])) / d, level]
  })
  quilt(k, [foot, inner], flags)
  floor(k, [...inner, ...fronts.map(([x, z]): Spot => [x, z, level]).reverse()], flags)
}

function* ground(k: Kit) {
  apron(k, eastFoot, eastFronts, -1)
  yield
  apron(k, westFoot, westFronts, 1)
  yield
  quilt(k, [cornerFoot, cornerIn], flags)
  floor(k, [...cornerIn.slice(1), ...cornerFronts.map(([x, z]): Spot => [x, z, level]), cornerIn[0]], flags)
  yield
  pave(k, yards, -0.033, yard)
  // Under the bend of the Terrace, where two pieces of the road leave a gap
  pave(
    k,
    [
      [709.5, 455.8],
      [712.2, 450.9],
      [715.3, 452.6],
      [712.5, 457.5],
    ],
    -0.033,
    yard
  )
}

export default { paint: ground } satisfies Place
