import type { Feature, Vec2 } from '../../geo'
import { boundarySpan } from './boundarySpan'

// The edge of Romsey Recreation Ground along Vinery Road, the crossing at its
// gate and the street trees opposite. Keep the file free of rendering code so
// that the walk can use `parkEdges` as well.
//
// Every place is [metres along the road, metres west of its axis], from the
// corner of Danesbury Court towards Romsey Road. East is negative.
//
// The crowns come from the Environment Agency's laser survey flown on 11
// December 2019, whose highest returns stand in for the height of each tree.
// Trunks, girths and spreads are estimates. The map has only the outline of the
// wood. It names no single tree here, and the crossing is not on it either.
// https://www.geograph.org.uk/photo/5694580 (28 February 2018: crossing, gate, knee rail)
// https://www.geograph.org.uk/photo/6004250 (19 December 2018: railings, pier, pole, plane)
// https://www.geograph.org.uk/photo/4337267 (4 February 2015: pollards, zigzags, east beacon)
// https://www.geograph.org.uk/photo/4828397 (15 February 2016: the row from the south)
// https://www.geograph.org.uk/photo/5614185 (29 November 2017)
// https://www.geograph.org.uk/photo/7828482 (21 July 2024: summer crowns, ivy)
export const parkRoad = { id: 'w47185234', segment: 1 }
/** Both ends of that segment. The test compares them with the map. */
export const parkAxis: [Vec2, Vec2] = [
  [2411.7, 370.5],
  [2376.4, 515.6],
]
const [[x0, z0], [x1, z1]] = parkAxis
const long = Math.hypot(x1 - x0, z1 - z0)
const [dx, dz] = [(x1 - x0) / long, (z1 - z0) / long]
/** X runs south along the road and Z west. */
export const parkFrame = { x: x0, z: z0, yaw: Math.atan2(-dz, dx) }
export const parkPoint = ([along, west]: Vec2): Vec2 => [
  x0 + dx * along - dz * west,
  z0 + dz * along + dx * west,
]

/** Railings with upright bars. They leave the gate and the two mapped paths open. */
export const railings = {
  west: 6.5,
  high: 1.55,
  runs: [
    [21.85, 32],
    [34.8, 68],
    [70.6, 112],
    [114.6, 130.75],
  ] satisfies Vec2[],
}
/** Buff brick pier at the end of the railings, beside the fence of 89. */
export const pier = { at: [21.5, 6.5] as Vec2, wide: 0.58, high: 2 }
/** Square timber rail on short posts, just behind the kerb. The one to the south is cut off in the picture. */
export const kneeRail = {
  west: 3.12,
  high: 0.6,
  runs: [
    [21.3, 28.6],
    [35.3, 51.5],
  ] satisfies Vec2[],
}
/** Zebra stripes and, beyond the give-way lines, seven zigzags on either side. */
export const crossing = { from: 29.5, to: 32.3, zigzags: 7 }
export const beacons: Vec2[] = [
  [32.6, 3.12],
  [28.9, -3.12],
]
export const lampColumn: Vec2 = [29.6, 4.66]
/** Telegraph poles: brown beside 89, and pale green timber across the road. */
export const poles: { at: Vec2; tint: string }[] = [
  { at: [21.1, 4.62], tint: '#56402f' },
  { at: [26.1, -3.12], tint: '#87865a' },
]
/** Small red box on a post in the gateway. Its use cannot be read, so it stays without words. */
export const redBox: Vec2 = [32.3, 6.1]
export const litterBin: Vec2 = [30.3, 7.05]
/** Black car on the forecourt of 89, nose to the house and clear of the door. */
export const forecourtCar = { at: [16.7, 11.9] as Vec2, scale: 0.94, height: 1, paint: 6 }

export type ParkTree = { at: Vec2; h: number; r: number; kind: 'lime' | 'plane' | 'corner'; lean?: Vec2 }
/** Row of tall limes or elms behind the railings, a plane further in and the tree on the corner of Danesbury Court. */
export const parkTrees: ParkTree[] = [
  { at: [22.9, 8], h: 15.5, r: 4.6, kind: 'lime', lean: [-1, 0.8] },
  { at: [28.9, 8.1], h: 14.5, r: 4.4, kind: 'lime' },
  { at: [29.4, 14.4], h: 14, r: 6, kind: 'plane', lean: [0.9, -0.6] },
  { at: [37.2, 8.1], h: 15, r: 4.6, kind: 'lime', lean: [-1.1, 0.6] },
  { at: [43, 8.6], h: 16, r: 4.4, kind: 'lime' },
  { at: [49.6, 8.4], h: 20, r: 5, kind: 'lime' },
  { at: [55, 9.6], h: 16.5, r: 4.4, kind: 'lime' },
  { at: [60.9, 8.8], h: 19, r: 4.9, kind: 'lime' },
  { at: [73, 9.2], h: 14, r: 4.4, kind: 'lime' },
  { at: [79.6, 9.4], h: 19, r: 4.9, kind: 'lime' },
  { at: [86.6, 8.6], h: 22, r: 5.2, kind: 'lime' },
  { at: [96.2, 9], h: 14.5, r: 4.3, kind: 'lime' },
  { at: [107.2, 9.3], h: 13.5, r: 4.4, kind: 'lime' },
  { at: [120.2, 9.4], h: 24, r: 5.6, kind: 'lime' },
  { at: [126.3, 9.2], h: 19.5, r: 4.8, kind: 'lime' },
  { at: [-6.2, 6.9], h: 9, r: 3.6, kind: 'corner' },
]
/** Pollards at the kerb of the east footway: place, height and spread, and ivy up the trunk. */
export const pollards: { at: Vec2; h: number; r: number; ivy?: boolean }[] = [
  { at: [33.9, -3.1], h: 10.6, r: 2.3 },
  { at: [38.6, -3.1], h: 7.4, r: 1.7 },
  { at: [43.4, -3.1], h: 8.4, r: 2.3 },
  { at: [48.1, -3.1], h: 8, r: 2 },
  { at: [58, -3.1], h: 8.2, r: 2.4, ivy: true },
  { at: [66.7, -3.1], h: 8.2, r: 2.4, ivy: true },
  { at: [78.4, -3.1], h: 9.6, r: 2.4, ivy: true },
  { at: [87.3, -3.1], h: 8, r: 2.3 },
  { at: [102.3, -3.1], h: 8.4, r: 2.3, ivy: true },
  { at: [107.6, -3.1], h: 7, r: 2.1 },
  { at: [114.4, -3.1], h: 7.4, r: 2.3, ivy: true },
  { at: [125.5, -3.1], h: 9, r: 2.5, ivy: true },
  { at: [131.2, -3.1], h: 9, r: 2.8, ivy: true },
]

const bar = (id: string, a: Vec2, b: Vec2, depth: number | 'square', height: number) => ({
  ...boundarySpan(parkPoint(a), parkPoint(b), depth),
  id: 'vinery-park-' + id,
  height,
})
const post = (id: string, [along, west]: Vec2, wide: number, height: number) =>
  bar(id, [along - wide / 2, west], [along + wide / 2, west], 'square', height)
/** Everything solid here. The clear width of both footways runs from 3.23 to 4.15 m off the axis. */
export const parkEdges: (Feature & { height: number })[] = [
  ...railings.runs.map(([a, b], i) => bar('rail-' + i, [a, railings.west], [b, railings.west], 0.08, 1.55)),
  post('pier', pier.at, pier.wide, pier.high),
  ...kneeRail.runs.map(([a, b], i) => bar('knee-' + i, [a, kneeRail.west], [b, kneeRail.west], 0.1, 0.62)),
  ...beacons.map((at, i) => post('beacon-' + i, at, 0.14, 2.9)),
  post('lamp', lampColumn, 0.14, 3),
  ...poles.map((p, i) => post('pole-' + i, p.at, 0.2, 3)),
  post('red-box', redBox, 0.34, 1.25),
  post('litter-bin', litterBin, 0.56, 1),
  ...parkTrees.map((t, i) => post('tree-' + i, t.at, t.kind === 'corner' ? 0.4 : 0.8, 3)),
  // The bark spreads past the solid core, which leaves the footway its width.
  ...pollards.map((t, i) => post('pollard-' + i, t.at, 0.22, 3)),
  bar(
    'car',
    [forecourtCar.at[0], forecourtCar.at[1] - 2.07],
    [forecourtCar.at[0], forecourtCar.at[1] + 2.07],
    1.81,
    1.46
  ),
]
