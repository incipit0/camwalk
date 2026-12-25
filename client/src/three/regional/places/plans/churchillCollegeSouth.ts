import { box, posts, ranges, type Cover } from '../../churchillCollegeGrids'
import type { PlacePlan } from '../../places'

/** Covered way between East Court and South Court. */
export const link: Cover = { from: [17.9, 116.2], to: [40.3, 116.2], level: 7.68 }

export default {
  bounds: [-1028, -881, -1000, -864],
  solids: posts(link).map(([u, v]) => [
    'post of the covered way',
    box(ranges, u - 0.16, v - 0.16, u + 0.16, v + 0.16),
    2.5,
  ]),
} satisfies PlacePlan
