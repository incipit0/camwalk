import type { PlacePlan } from '../../places'

type Vec2 = [number, number]
type Quad = [Vec2, Vec2, Vec2, Vec2]
/** Metres east along the front of Gatehouse Court, then towards the street. */
export const court = (s: number, t: number): Vec2 => [
  -879.9 + 0.885 * s - 0.465 * t,
  -1151 + 0.465 * s + 0.885 * t,
]
/** Metres east along the south front of the Auditorium, then towards Gatehouse Court. */
export const lawn = (s: number, t: number): Vec2 => [
  -858.7 + 0.879 * s - 0.477 * t,
  -1194.6 + 0.477 * s + 0.879 * t,
]
/** Metres south along the west range of New Court, then west from its back wall. */
export const range = (s: number, t: number): Vec2 => [
  -864.2 - 0.477 * s - 0.879 * t,
  -1249.5 + 0.879 * s - 0.477 * t,
]
type Frame = typeof court
const line = (at: Frame, ...flat: number[]) =>
  Array.from({ length: flat.length / 2 }, (_, i) => at(flat[i * 2], flat[i * 2 + 1]))
const box = (at: Frame, s: number, t: number, w: number, d: number): Quad => [
  at(s - w / 2, t - d / 2),
  at(s + w / 2, t - d / 2),
  at(s + w / 2, t + d / 2),
  at(s - w / 2, t + d / 2),
]

export const beech = {
  west: line(court, -30.2, 17.3, 8, 16.56, 9.5, 16.5),
  east: line(court, 16.6, 16.1, 33.6, 17.4),
}
/** Yew at the ends of the beech, then along the front path and the cycle path. */
export const yews: [line: Vec2[], depth: number, height: number][] = [
  [line(court, 9.7, 16.5, 9.7, 14.6), 0.9, 1.7],
  [line(court, 15.95, 16.7, 15.95, 14.75), 0.9, 1.7],
  [line(court, 15.85, 1.1, 15.85, 11.2), 0.7, 0.95],
  [line(court, 42.35, 19.4, 42.4, 15.6, 41, 14.75, 35.5, 14.65), 0.7, 1],
  [line(court, 46.2, 20, 46.05, 14.2, 44.8, 11.75, 42.5, 11.05, 37, 11.05), 0.7, 1],
]
/** Black railings, the car park gate and the front gate. Both gates stand open. */
export const rails: Vec2[][] = [
  line(court, 16.7, 3.2, 40.6, 3.2),
  line(court, 42.2, 3.2, 49.1, 3.2),
  line(court, 0, 0.5, -3.7, 0.5),
]
export const leaves: Vec2[][] = [
  line(court, 40.6, 3.2, 40.75, 4.7),
  line(court, -3.7, 0.5, -4.2, 2.9),
  line(court, 16.7, 14.75, 18.4, 14.75),
]
export const sign = { at: court(11, 16.55), w: 1.7, d: 0.4 }
export const flagpole = court(11, 11.4)
/** Posts of the arch over the cycle path. */
export const arch: [Vec2, Vec2] = [court(42.7, 15.9), court(45.75, 15.9)]
export const board = court(40.3, 19.6)
export const camera = court(17.4, 15.2)
/** Cycle stands behind the hedge, from and to in metres along the front. */
export const stands = {
  t: 6.6,
  runs: [
    [18.4, 26.4],
    [28.8, 37.4],
  ] as Vec2[],
}
/** Slim lamps with a disc over the light. */
export const lamps: Vec2[] = [
  ...line(court, 20.2, 4.2, 28.2, 4.2, 36.4, 4.2, -2.2, 13.9),
  ...line(court, 47.6, -9.2, 54.8, -20),
  ...line(lawn, 24.4, 5.6),
]
export const bollards = line(lawn, 26.2, 1, 27.6, 3.6, 28, 9)
/** Bays on both sides of the car park, 2.45 m wide. */
export const bays = {
  street: { from: -28.2, count: 13, t: [11.2, 15.8] },
  lodge: { from: -31, count: 6, t: [2.2, 6.8] },
}
export const cars: [s: number, t: number, paint: number, turned: boolean][] = [
  [bays.street.from + 3.5 * 2.45, 13.5, 4, true],
  [bays.lodge.from + 4.5 * 2.45, 4.6, 3, false],
]
/** The gravel garden, and the rails of the bridge that crosses it. */
export const garden = { left: 34.45, right: 44.7, back: -17, front: 16 }
export const bridge = [line(lawn, 40.5, 13.75, 45.2, 13.95), line(lawn, 45.2, 15.85, 40.5, 15.65)]
/** Beds in front of New Court. Clipped box runs round the first. */
export const beds = {
  box: line(range, 43.4, -22.3, 51.4, -22.3, 51.4, -16.4, 43.4, -16.4, 43.4, -22.3),
  wild: line(range, 34.4, -22.3, 41.9, -22.3, 41.9, -16.4, 34.4, -16.4),
}
export const timbers = [line(lawn, 36, 16.1, 40.3, 16.1), line(lawn, 44.75, 13.7, 44.75, -17.1, 34.6, -17.1)]

type Wall = NonNullable<PlacePlan['walls']>[number]
type Solid = NonNullable<PlacePlan['solids']>[number]
const each = <T>(list: T[], name: string, paint: (item: T) => Wall) =>
  list.map((item, i): Wall => {
    const [, ...rest] = paint(item)
    return [name + '-' + i, ...rest]
  })
const post = ([x, z]: Vec2, r: number): Quad => [
  [x - r, z - r],
  [x + r, z - r],
  [x + r, z + r],
  [x - r, z + r],
]

export default {
  bounds: [-922, -1212, -811, -1110],
  ways: [
    ...['w93722451', 'w112374501', 'w112374515', 'w100307856', 'w112374505'],
    ...['w100307860', 'w100307862', 'w1532421679'],
    ...['w107105704', 'w107105709', 'w155187238', 'w155187239', 'w155187244', 'w155187250'],
    ...['w93411676', 'w93411677', 'w93411697'],
  ],
  // Heights and crowns: first returns of the 1 m lidar, December 2019.
  trees: [
    [-843.8, -1178, 18, 14, 'Fagus'],
    [-849.5, -1161.1, 22, 14, 'Fagus'],
    [-842.8, -1123.9, 22, 10, 'Tilia'],
    [-837.5, -1132.8, 23, 10, 'Tilia'],
    [-832.3, -1141.6, 22, 10, 'Tilia'],
    [-827.2, -1151, 26, 10, 'Tilia'],
    [-831.9, -1119.6, 21, 9, 'Tilia'],
    [-827.7, -1127.5, 21, 10, 'Tilia'],
    [-823.4, -1137.4, 25, 9, 'Tilia'],
    [-817.1, -1146.2, 23, 11, 'Tilia'],
    [-810.9, -1154, 25, 12, 'Tilia'],
  ],
  walls: [
    ['beech-west', beech.west, 1.1, 2.2],
    ['beech-east', beech.east, 1.1, 1.7],
    ...each(yews, 'yew', ([at, depth, height]) => ['', at, depth, height]),
    ...each(rails, 'rail', (at) => ['', at, 0.08, 1.8]),
    ...each(leaves, 'leaf', (at) => ['', at, 0.08, 1.8]),
    ...each(stands.runs, 'stands', ([a, b]) => [
      '',
      line(court, a - 0.3, stands.t, b + 0.3, stands.t),
      1.7,
      0.9,
    ]),
    ...each(bridge, 'bridge', (at) => ['', at, 0.08, 1]),
    ...each(timbers, 'timber', (at) => ['', at, 0.16, 0.35]),
    ['box', beds.box, 0.38, 0.38],
  ],
  solids: [
    ['sign', box(court, 11, 16.55, sign.w, sign.d), 1.05],
    ['flagpole', post(flagpole, 0.16), 3],
    ['camera', post(camera, 0.1), 3],
    ['board', box(court, 40.3, 19.6, 1.9, 0.12), 1.1],
    ...arch.map((p, i): Solid => ['arch-' + i, post(p, 0.07), 2.7]),
    ...lamps.map((p, i): Solid => ['lamp-' + i, post(p, 0.08), 3]),
    ...bollards.map((p, i): Solid => ['bollard-' + i, post(p, 0.08), 0.9]),
    ...cars.map(([s, t], i): Solid => ['car-' + i, box(court, s, t, 1.85, 4.4), 1.45]),
  ],
} satisfies PlacePlan
