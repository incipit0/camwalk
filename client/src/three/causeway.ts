import { city, type Vec2 } from '../geo'
import { streetSections } from './streetSections'

// The two mapped drains are separate from the large Cam polygons. Keep
// each bank open where the public footpaths meet the end of the causeway.
export const channels = ['w26200347', 'w26200381'].map((id, i) =>
  city.rivers.find((f) => f.id === id)!.points.slice(i ? 1 : 0, i ? 6 : 4)
)
export const hostelApproach = city.roads.find((f) => f.id === 'w143623495')!.points.slice()
hostelApproach[0] = [-421.5, -194.744]
export const causeway = hostelApproach.slice(3, 5)
// Keep the final posts on the angled ends of the coping. A constant
// normal would move the two east ends 43 cm in opposite directions.
const ends = streetSections(hostelApproach).slice(3, 5)
export const rails = [-2.02, 2.02].map((offset) =>
  ends.map((end): Vec2 => {
    const [x, , z] = end.point(offset, 0)
    return [x, z]
  })
)
export const railTop = 1.036

// At the east end of Garret Hostel Bridge, keep the approach to the
// slip open beyond the lamp. All offsets are from the axis of the lane.
export const hostelSlip = (() => {
  const [start, end] = city.roads.find((f) => f.id === 'w1243707570')!.points
  const angle = Math.atan2(start[1] - end[1], end[0] - start[0])
  const run = Math.hypot(end[0] - start[0], end[1] - start[1]) - 0.36
  const offset = -1.93
  const c = Math.cos(angle),
    s = Math.sin(angle)
  const point = (u: number, v: number): Vec2 => [start[0] + c * u + s * v, start[1] - s * u + c * v]
  const corner = point(1.834, 1.94)
  const rails: [Vec2, Vec2][] = [
    [point(0, offset), point(run, offset)],
    [point(0, 1.903), corner],
    [corner, point(1.834, 2.84)],
  ]
  const bollards = [-0.969, 0.969].map((v) => point(run - 1.628, v))
  // The cobbled slip is only 1.74 m wide beside wall w779386754. Leave
  // via the opening beyond the lamp, on the east side of both bollards.
  const head = run + 1.83
  const street = point(head, -1.05)
  const turns = [point(head, -2.84)]
  function access(x: number, z: number) {
    const u = (x - start[0]) * c - (z - start[1]) * s
    const v = (x - start[0]) * s + (z - start[1]) * c
    // The Cam bank reaches u = -1.88 beside the bridge rail.
    // Turn onto the slip at the bank, before the centreline meets the river.
    if (u >= -1.9 && u <= head && v < offset && v > offset - 2)
      return { street, turns, lane: point(Math.max(0, u), -2.84) }
  }
  return { start, angle, run, offset, rails, bollards, access, lamp: point(run + 0.407, -1.959) }
})()
export const lanterns: Vec2[] = Array.from({ length: 5 }, (_, i) => [-386.3 + i * 27.4, -190.985 - i * 0.299])
