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
export const lanterns: Vec2[] = Array.from({ length: 5 }, (_, i) => [-386.3 + i * 27.4, -190.985 - i * 0.299])
