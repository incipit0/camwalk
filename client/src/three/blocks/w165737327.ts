import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { yawOf } from '../streetPlan'
import type { BuildingDetail } from './types'

// Trinity Hall, Jerwood Library. The 2016 appraisal shows the stepped river
// bays on p. 4, their lower lights on p. 2 and names brick, limed oak and tile
// on p. 5. Pitches, depths, upper lights and the court return are estimates.
// https://www.greatercambridgeplanning.org/media/k14fr2v5/garret-hostel-lane.pdf#page=4
// https://www.cambridge2000.com/cambridge2000/html/0007/P7211825.html
const brick = 'brick:#ecb995'
const tiles = 'slate:#b4977a'
const oak = '#bdb3a1'
const panel = '#8d8578'
const glass = 'glass:#536d70'
const lead = 'metal:#454440'
const spring = 6.38
type Point = [number, number, number]

function lights(k: Kit, x: number, y: number, z: number, w: number, h: number, count: number) {
  k.box(x, y, z, w, h, 0.09, 'glass:#435156')
  for (let i = 0; i <= count; i++) k.box(x + w * (i / count - 0.5), y, z + 0.052, 0.092, h, 0.092, oak)
  for (const side of [-1, 1]) k.box(x, y + (side * h) / 2, z + 0.03, w + 0.11, 0.092, 0.153, oak)
}

// Six lights across each oriel. Carry the posts from the boarded apron
// into the triangular head, clipping both transoms to the unequal pitches.
function bay(k: Kit, left: Point, peak: Point, right: Point) {
  const [a, , z] = left
  const [ridge, top] = peak
  const b = right[0]
  const w = b - a
  const mid = (a + b) / 2
  const rise = top - spring
  const cut = (x: number, y: number) => x + ((ridge - x) * (y - spring)) / rise
  lights(k, mid, 1.78, 0.028, w - 1.05, 1.26, 5)
  k.box(mid, 4.82, z / 2 - 0.042, w, 3.13, z + 0.054, panel)
  k.box(mid, 3.237, z / 2, w + 0.036, 0.11, z + 0.164, lead)
  k.box(mid, 5.19, z, w - 0.04, 2.19, 0.068, glass)
  const l: Point = [cut(a, 7.8), 7.8, z]
  const r: Point = [cut(b, 7.8), 7.8, z]
  k.tri(left, right, r, panel)
  k.tri(left, r, l, panel)
  k.tri(l, r, peak, glass)
  for (let i = 0; i <= 6; i++) {
    const x = a + (w * i) / 6
    const y = top - (rise * Math.abs(x - ridge)) / (x < ridge ? ridge - a : b - ridge)
    k.box(x, (3.3 + y) / 2, z + 0.047, 0.112, y - 3.3, 0.145, oak)
  }
  k.box(ridge, (9.24 + top) / 2, z + 0.047, 0.103, top - 9.24, 0.145, oak)
  for (const y of [4.09, 4.72, spring, 7.8, 9.24]) {
    const l = y <= spring ? a : cut(a, y)
    const r = y <= spring ? b : cut(b, y)
    k.box((l + r) / 2, y, z + 0.058, r - l + 0.054, 0.108, 0.14, oak)
  }
  for (const end of [a, b]) {
    const x = (end + ridge) / 2
    const y = (spring + top) / 2
    const run = ridge - end
    const slope = Math.atan2(rise, run)
    const span = Math.hypot(run, rise)
    k.box(x, y, z + 0.052, span + 0.15, 0.208, 0.324, oak, 0, 0, slope)
    k.box(x, y + 0.147, z + 0.074, span + 0.21, 0.141, 0.432, lead, 0, 0, slope)
  }
}

export default {
  id: 'w165737327',
  name: 'Trinity Hall · Jerwood Library',
  view: [-239.82, -207.33, -228.5, -210.91, 5.1],
  wall: brick,
  roof: tiles,
  // Let the ordinary five walls keep their terrain footings. Close them
  // at the valleys and carry the roof up to the surveyed 13.3 m ridge.
  eaves: spring,
  roofRise: 0,
  facade: () => true,
  extra(k, { points: [court, south, north, lane, step] }) {
    const yaw = yawOf(north, south)
    const cos = Math.cos(yaw),
      sin = Math.sin(yaw)
    // X runs down the river wall from the bridge. Positive Z is over the Cam.
    function corner([x, z]: Vec2, h: number): Point {
      const u = x - north[0],
        v = z - north[1]
      return [u * cos - v * sin, h, u * sin + v * cos]
    }
    k.at(north[0], 0, north[1], yaw, () => {
      // a through e follow the original ring, starting at the court.
      const a = corner(court, 10.38),
        b = corner(south, spring)
      const c = corner(north, spring),
        d = corner(lane, 10.38),
        e = corner(step, 10.38)
      function along(p: Point, q: Point, t: number, y: number): Point {
        return [p[0] + (q[0] - p[0]) * t, y, p[2] + (q[2] - p[2]) * t]
      }
      const laneRidge = along(d, c, 0.46, 13.3),
        laneEave = along(d, c, 0.83, d[1])
      const courtRidge = along(b, a, 0.72, 13.3),
        courtEave = along(b, a, 0.36, a[1])
      const near: Point = [0, spring, 0.54],
        far: Point = [b[0], spring, 1.17]
      const first: Point = [3.56, 12.31, near[2]],
        second: Point = [8.68, 11.37, far[2]]
      const inner: Point = [4.81, spring, near[2]],
        outer: Point = [4.81, spring, far[2]]
      const firstBack: Point = [2.53, 12.31, -3.68],
        secondBack: Point = [6.71, 11.37, -3.32]
      const valley: Point = [4.81, 8.32, -3.12]
      bay(k, near, first, inner)
      bay(k, outer, second, far)

      // The right-hand bay turns the corner above the brickwork.
      k.at(b[0], 0, 0, Math.PI / 2, () => {
        lights(k, -0.56, 5.19, 0.036, 1.05, 2.19, 2)
        k.box(-0.56, 4.72, 0.09, 1.09, 0.108, 0.122, oak)
      })

      // The tiled courses follow each ridge. Use local coordinates for
      // continuous UVs over adjoining triangles, even on near-vertical faces.
      function pitch(u: (point: Point) => number, faces: [Point, Point, Point][]) {
        for (const face of faces)
          k.tri(
            ...face,
            tiles,
            face.map((point) => [u(point), point[1]])
          )
      }
      pitch(
        ([x, , z]) => 0.89 * x - 0.46 * z,
        [
          [d, laneRidge, e],
          [e, laneRidge, courtRidge],
          [e, courtRidge, a],
          [laneEave, firstBack, laneRidge],
          [laneRidge, firstBack, courtRidge],
          [firstBack, valley, courtRidge],
          [valley, secondBack, courtRidge],
          [secondBack, courtEave, courtRidge],
        ]
      )
      pitch(
        (point) => point[2],
        [
          [near, first, c],
          [c, first, laneEave],
          [laneEave, first, firstBack],
          [first, inner, firstBack],
          [inner, valley, firstBack],
          [inner, outer, valley],
          [outer, second, valley],
          [second, secondBack, valley],
          [second, far, b],
          [second, b, secondBack],
          [secondBack, b, courtEave],
        ]
      )

      // The short masonry step turns onto Thornton's party wall. Complete
      // the upper walls to the same vertices as the roof above them.
      for (const line of [
        [d, laneRidge, laneEave, c],
        [b, courtEave, courtRidge, a],
        [a, e, d],
      ]) {
        let u = 0
        for (let i = 1; i < line.length; i++) {
          const x = line[i - 1],
            y = line[i]
          const lo: Point = [x[0], spring, x[2]],
            hi: Point = [y[0], spring, y[2]]
          const end = u + Math.hypot(y[0] - x[0], y[2] - x[2])
          if (x[1] > spring)
            k.tri(lo, y, x, brick, [
              [u, spring],
              [end, y[1]],
              [u, x[1]],
            ])
          if (y[1] > spring)
            k.tri(lo, hi, y, brick, [
              [u, spring],
              [end, spring],
              [end, y[1]],
            ])
          u = end
        }
      }
      // Capped flue visible between the two gables from the west.
      k.box(2.85, 13.16, -5.54, 1.29, 3.95, 1.04, brick)
      for (const y of [14.72, 15.11]) k.box(2.85, y, -5.54, 1.47, 0.17, 1.19, brick)
    })
    k.at(lane[0], 0, lane[1], yawOf(lane, north), () => {
      // The low lights sit behind the bridge rail. The upper bay projects
      // above the footway, leaving the brick pier and its return exposed.
      lights(k, 1.96, 1.78, 0.03, 3.33, 1.26, 5)
      k.box(1.96, 6.805, 0.164, 3.57, 7.01, 0.42, panel)
      for (const [y, h] of [
        [5.19, 2.19],
        [8.52, 1.44],
        [9.85, 0.84],
      ])
        lights(k, 1.96, y, 0.393, 3.44, h, 7)
      k.box(1.96, 3.307, 0.21, 3.64, 0.09, 0.486, lead)
      k.box(4.62, 4.74, 0.038, 1.74, 9.64, 0.16, brick)
      k.box(4.62, 9.56, 0.06, 1.82, 0.117, 0.19, 'stone:#ad987e')
    })
    k.at(south[0], 0, south[1], yawOf(south, court), () => {
      for (const x of [2.22, 7.85]) {
        lights(k, x, 1.78, 0.033, 3.45, 1.26, 4)
        lights(k, x, 5.19, 0.033, 3.45, 2.19, 4)
      }
      lights(k, 7.85, 8.52, 0.033, 3.45, 1.44, 4)
    })
  },
} satisfies BuildingDetail
