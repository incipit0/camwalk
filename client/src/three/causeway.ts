import { city, type Vec2 } from '../geo'

// The two mapped drains are separate from the large Cam polygons. Keep
// each bank open where the public footpaths meet the end of the causeway.
export const channels = ['w26200347', 'w26200381'].map((id, i) =>
  city.rivers.find((f) => f.id === id)!.points.slice(i ? 1 : 0, i ? 6 : 4)
)
export const causeway = city.roads.find((f) => f.id === 'w143623495')!.points.slice(3, 5)
export const rails = [-2.02, 2.02].map((d) => causeway.map(([x, z]): Vec2 => [x + d * 0.0109, z + d]))
export const lanterns: Vec2[] = Array.from({ length: 5 }, (_, i) => [-386.3 + i * 27.4, -190.985 - i * 0.299])
