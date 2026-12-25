import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { glazed, houseDoor, sheet } from '../regional/placeParts'
import { panel, pier, sheer, tint } from '../regional/tenisonSouthParts'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// The community building at the mouth of George Pateman Court. Buff brick, an upper floor that
// stands out over the path to Tenison Road, four tall brown windows, blue doors under the
// overhang and a brick stack with a steel flue, seen in October 2015 and July 2023:
// https://www.geograph.org.uk/photo/4849993 and https://www.geograph.org.uk/photo/7906812
// The Environment Agency 1 m survey of 11 December 2019 gives the slopes of the roof, the reach
// of the overhang and the low part at the back.
// Windows to the south and west, the ground floor and the height of the stack are estimates.
// The low wing with the name of the court is in regional/places/tenisonSouthCourt.ts.
const a: Vec2 = [1174.4, 942.1],
  b: Vec2 = [1176.7, 932.1]
const wide = 10.26,
  half = wide / 2
const brick = 'gault:#c0a473',
  brown = '#5b4a3d',
  tiles = tint('concrete:#6a5140'),
  blue = '#25406b'
/** Reach of the upper floor over the path, and its underside. */
const reach = 2.1,
  under = 2.55
/** Roof from front to back: distance from the ground floor wall and height. */
const front: Vec2 = [reach, 5.35],
  crest: Vec2 = [-0.4, 6.7],
  step: Vec2 = [-5, 4.8],
  low: Vec2 = [-5, 3.55],
  back: Vec2 = [-7.5, 3.05]
const window = { frame: brown, sill: 'matte:#a08a62' }

/** End wall seen from outside. `s` is 1 at the south end, where the front is on the right. */
function end(k: Kit, s: 1 | -1) {
  const ring = ([[-7.5, -0.12], [0, -0.12], [0, under], [reach, under], front, crest, step, low, back] as Vec2[]).map(([z, y]): Vec2 => [s * z, y]) // prettier-ignore
  sheer(k, s > 0 ? ring : ring.reverse(), 0, brick)
}
const slope = (k: Kit, p: Vec2, q: Vec2, over = 0.18) =>
  sheet(
    k,
    [
      [-half - over, p[1], p[0]],
      [half + over, p[1], p[0]],
      [half + over, q[1], q[0]],
      [-half - over, q[1], q[0]],
    ],
    tiles
  )

const model: BuildingDetail = {
  id: 'w134686530',
  name: 'George Pateman Court Community Centre',
  view: [1187, 931, 1176.5, 937, 3.4],
  wall: tint(brick),
  eaves: 5.4,
  roofRise: 0,
  facade: () => true,
  mass(k) {
    k.at((a[0] + b[0]) / 2, 0, (a[1] + b[1]) / 2, yawOf(a, b), () => {
      // Ground floor below the overhang, with the blue doors at its north end.
      panel(k, [-half, half], [-0.12, under], 0, brick)
      houseDoor(k, 4.1, 0, blue, blue)
      houseDoor(k, 3.05, 0, blue, blue)
      for (const x of [-3.2, -0.6]) glazed(k, x, 0.95, 1.7, 1.2, { ...window, lights: 3 })
      // Upper floor.
      panel(k, [-half, half], [under, 5.35], reach, brick)
      k.box(0, under + 0.03, reach / 2, wide - 0.02, 0.06, reach - 0.02, 'matte:#cfc8b6')
      k.at(0, 0, reach, 0, () => {
        for (const x of [-3.9, -1.3, 1.3, 3.9])
          glazed(k, x, 3.55, 0.8, 1.45, { ...window, lights: 2, transom: 0.72 })
      })
      k.box(0, 5.27, reach + 0.12, wide + 0.3, 0.18, 0.16, 'enamel:#e8e6de')
      k.at(-half, 0, 0, -Math.PI / 2, () => {
        end(k, 1)
        glazed(k, -3.4, 0.95, 1.7, 1.2, { ...window, lights: 3 })
        glazed(k, -2.6, 3.4, 1.1, 1.1, window)
      })
      k.at(half, 0, 0, Math.PI / 2, () => end(k, -1))
      k.at(0, 0, back[0], Math.PI, () => {
        panel(k, [-half, half], [-0.12, back[1]], 0, brick)
        for (const x of [-2.8, 0.4]) glazed(k, x, 0.95, 1.9, 1.2, { ...window, lights: 3 })
        houseDoor(k, 3.4, 0, blue, blue, false)
      })
      k.at(0, 0, step[0], Math.PI, () => panel(k, [-half, half], [low[1], step[1]], 0, brick))
      slope(k, [front[0] + 0.2, front[1] - 0.05], [crest[0], crest[1] + 0.06])
      slope(k, [crest[0], crest[1] + 0.06], [step[0] - 0.2, step[1]])
      slope(k, low, [back[0] - 0.2, back[1]])
      for (const s of [-1, 1])
        for (const [p, q] of [
          [front, crest],
          [crest, step],
          [low, back],
        ]) {
          const d = Math.hypot(q[0] - p[0], q[1] - p[1])
          k.at(s * (half + 0.1), (p[1] + q[1]) / 2 - 0.06, (p[0] + q[0]) / 2, 0, () =>
            k.box(0, 0, 0, 0.16, 0.18, d, 'matte:#3b332c', Math.atan2(q[1] - p[1], p[0] - q[0]))
          )
        }
      // Brick stack at the north wall and the steel flue in front of it.
      pier(k, half - 0.12, -4.5, 0.75, 1.15, [-0.12, 7.75], brick)
      k.box(half - 0.12, 7.77, -4.5, 0.87, 0.12, 1.27, 'matte:#8d8371')
      k.rod(half + 0.42, 3.4, -3.4, half + 0.42, 8.3, -3.4, 0.11, 'metal:#b9bcbd', 10)
    })
    return true
  },
}
export default model
