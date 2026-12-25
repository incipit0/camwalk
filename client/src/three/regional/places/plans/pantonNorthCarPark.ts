import type { Vec2 } from '../../../../geo'
import type { PlacePlan } from '../../places'

type Quad = [Vec2, Vec2, Vec2, Vec2]
/** Metres along a line from its first point, and to its right. */
const from =
  ([x, z]: Vec2, [X, Z]: Vec2) =>
  (u: number, v: number): Vec2 => {
    const d = Math.hypot(X - x, Z - z),
      [c, s] = [(X - x) / d, (Z - z) / d]
    return [x + c * u - s * v, z + s * u + c * v]
  }

/** The four lanes between the bays, each from its end at Panton Street. */
export const lanes = [
  from([466.8, 667.2], [492, 662.2]),
  from([469.9, 682.2], [497, 677.2]),
  from([474, 697.5], [501.9, 691.9]),
  from([472.8, 715.1], [507.3, 707.6]),
]
/** Rows of bays: lane, side, start along the lane and number of bays. */
export const rows: [lane: number, side: 1 | -1, start: number, count: number][] = [
  [0, -1, 3, 7],
  [0, 1, 3, 7],
  [1, -1, 3, 8],
  [1, 1, 3, 8],
  [2, -1, 3, 8],
  [2, 1, 3, 8],
  [3, -1, 7, 9],
]
export const bay = { wide: 2.5, near: 1.95, far: 6.7 }
/** Parked cars: row, bay and paint. */
const parked: [row: number, bay: number, paint: number][] = [
  [0, 1, 3],
  [0, 4, 0],
  [1, 2, 6],
  [1, 5, 1],
  [2, 2, 5],
  [2, 6, 2],
  [3, 0, 1],
  [3, 4, 7],
  [4, 5, 0],
  [5, 3, 4],
  [6, 2, 2],
  [6, 5, 6],
]
export const cars = parked.map(([row, n, paint]) => {
  const [lane, side, start] = rows[row],
    at = lanes[lane],
    middle = start + (n + 0.5) * bay.wide
  const [centre, nose] = [at(middle, side * 4.45), at(middle, side * 6)]
  return { centre, yaw: Math.atan2(nose[0] - centre[0], nose[1] - centre[1]), paint }
})

/** Hedge behind the footway of Panton Street, open at the ends of the lanes. */
const street = [from([458.5, 653.3], [466.9, 689.5]), from([466.9, 689.5], [474.3, 723])],
  bend = 37.16,
  beside = (s: number): Vec2 => (s < bend ? street[0](s, -5) : street[1](s - bend, -5))
export const hedges: Vec2[][] = [
  [beside(17.3), beside(28.8)],
  [beside(32.6), beside(bend), beside(44.6)],
  [beside(48.4), beside(59.4)],
]
/** Posts which keep cars from the footway, on both sides of each opening. */
export const bollards = [15.4, 30.7, 46.5].flatMap((s) => [beside(s - 1), beside(s + 1)])

export const tarmac: Vec2[] = [
  [464.9, 660.8],
  [490.3, 655.7],
  [492.4, 662.1],
  [510.6, 716.2],
  [499.6, 719.4],
  [495.6, 721],
  [493.8, 714.8],
  [477, 719.6],
  [471.6, 689.3],
]

const footprint = ([x, z]: Vec2, yaw: number): Quad => {
  const [c, s] = [Math.cos(yaw), Math.sin(yaw)]
  const at = (u: number, v: number): Vec2 => [x + u * c + v * s, z - u * s + v * c]
  return [at(-0.92, -2.2), at(0.92, -2.2), at(0.92, 2.2), at(-0.92, 2.2)]
}

export default {
  bounds: [463, 653, 515, 723],
  walls: hedges.map((line, i): [string, Vec2[], number, number] => ['hedge-' + i, line, 0.8, 2.2]),
  solids: cars.map(({ centre, yaw }, i): [string, Quad, number] => ['car-' + i, footprint(centre, yaw), 1.4]),
  // Heights and crowns from the survey of December 2019, moved off the drive by up to 3 m. The limes are named
  // in the appraisal, the other genera are estimates.
  trees: [
    [492, 654.2, 17, 10, 'Tilia'],
    [483.4, 654.6, 10, 5.5, 'Tilia'],
    [466.9, 662, 9.5, 4, 'Carpinus'],
    [474.2, 673.5, 6.5, 4.5, 'Prunus'],
  ],
} satisfies PlacePlan
