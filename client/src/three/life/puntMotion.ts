import { CatmullRomCurve3, MathUtils, Vector3 } from 'three'
import type { Vec2 } from '../../geo'

// Approximate runs along the Backs, including the moorings described at
// https://www.scudamores.com/college-backs-guide and
// https://www.scudamores.com/college-backs-punt-hire. Follow OSM w144555406,
// returning on the opposite side. Turn short of the narrow arches to
// leave room for self-hire traffic and keep clear of the moored fleets.
function reach(points: Vec2[], speed: number, offset: number, berth = false) {
  const path = new CatmullRomCurve3(
    points.map(([x, z]) => new Vector3(x, 0, z)),
    true
  )
  // Resolve each knot in the distance table to avoid speed jumps where a
  // long straight section gives way to a very short turn.
  path.arcLengthDivisions = 40 * points.length
  const length = path.getLength()
  const strokes = Math.round(length / 3.9)
  const stride = length / strokes
  const stop = berth ? 20 : 0
  const ramp = berth ? 4 : 0
  const duration = length / speed + stop + ramp
  const position = new Vector3(),
    bow = new Vector3(),
    stern = new Vector3()
  const pose = { x: 0, z: 0, yaw: 0, speed, ashore: 0, phase: 0, stroke: 0 }
  function sample(seconds: number, out = pose) {
    const t = (seconds + offset) % duration
    const depart = Math.max(0, t - stop)
    const arrival = duration - t
    // Ramp on and off the berth. Integrate the speed so changeovers don't skip.
    const cruise =
      depart < ramp
        ? depart ** 2 / (2 * ramp)
        : arrival < ramp
          ? length / speed - arrival ** 2 / (2 * ramp)
          : depart - ramp / 2
    const cycle = (cruise * speed) / stride
    const pulse = cycle * Math.PI * 2
    const u = (cycle - (0.15 * Math.sin(pulse)) / (2 * Math.PI)) / strokes
    path.getPointAt(u, position)
    // Sight along the hull rather than snapping the deck around a tight bend.
    path.getPointAt((u + 2.8 / length) % 1, bow)
    path.getPointAt((u + 1 - 2.8 / length) % 1, stern)
    out.x = position.x
    out.z = position.z
    out.yaw = Math.atan2(stern.z - bow.z, bow.x - stern.x)
    out.speed = speed * (1 - 0.15 * Math.cos(pulse)) * (berth ? Math.min(1, depart / ramp, arrival / ramp) : 1)
    out.ashore = MathUtils.smoothstep(Math.min(t, stop - t), 1, 7)
    out.phase = cycle % 1
    out.stroke = (out.phase - (0.15 * Math.sin(pulse)) / (2 * Math.PI)) * stride
    return out
  }
  return { sample, duration }
}

export type PuntPose = ReturnType<ReturnType<typeof reach>['sample']>
export function puntRoutes() {
  const routes = [
    // Trinity side, alongside the gap in the Garret Hostel landing rail.
    // https://www.trin.cam.ac.uk/about/punting/ • https://www.geograph.org.uk/photo/6299081
    reach(
      [
        [-234.5, -227.5],
        [-235.26, -234.5],
        [-241, -259],
        [-244.7, -280],
        [-248.8, -285],
        [-253, -280],
        [-250.8, -259],
        [-246.7, -231],
        [-245, -220],
        [-241, -216],
        [-236.6, -217],
        [-234.87, -221],
        [-234.44, -224.5],
      ],
      0.89,
      0,
      true
    ),
    // Clare to King's. Keep north of the birds on the upstream turn.
    reach(
      [
        [-231, 0],
        [-234, -25],
        [-232, -60],
        [-232, -91],
        [-236, -99],
        [-241, -94],
        [-239, -58],
        [-237, -14],
        [-236, 1],
        [-233, 3],
      ],
      1.08,
      0
    ),
    // Downstream of Mathematical Bridge. The banks narrow south of King's.
    reach(
      [
        [-174.5, 178],
        [-190, 145],
        [-211, 95],
        [-222, 55],
        [-224, 42],
        [-228, 37],
        [-233, 42],
        [-228, 62],
        [-216, 98],
        [-204, 133],
        [-184, 171],
        [-177.8, 182],
      ],
      1.14,
      1
    ),
    // Mill Pond. Turn along the south bank to keep the launch line clear of
    // the stern pole. For the wharf and moored fleet, see the May 2026 view
    // by Tilman2007 (client/public/mill-lane/credits.html).
    reach(
      [
        [-126.1, 280.6],
        [-138.4, 285.1],
        [-150.2, 290.4],
        [-153.4, 293.3],
        [-152.2, 296],
        [-147.3, 294.8],
        [-136.8, 288.9],
        [-124.3, 285],
        [-121.3, 281.9],
        [-122.1, 280],
      ],
      0.78,
      2
    ),
    // A shorter outing between Clare and Garret Hostel.
    reach(
      [
        [-237, -189],
        [-241, -193],
        [-245, -187],
        [-242, -133],
        [-238, -125],
        [-233, -131],
      ],
      0.92,
      9
    ),
    // Separate upper river (w100538585), clear of the rollers by The Mill.
    reach(
      [
        [-101, 343],
        [-104, 333],
        [-108, 340],
        [-109, 368],
        [-114, 421],
        [-116, 456],
        [-115.5, 463],
        [-113, 465],
        [-110.5, 463],
        [-110, 459],
        [-109, 426],
        [-103, 372],
      ],
      1,
      3
    ),
  ]
  // A second boat shares each of the longer college reaches on dry days.
  // Reuse the arc length tables, keeping a separate pose for each hull.
  for (const r of [routes[1], routes[2]]) {
    const other = { ...r.sample(0) }
    routes.push({ duration: r.duration, sample: (t) => r.sample(t + 0.47 * r.duration, other) })
  }
  return routes
}
