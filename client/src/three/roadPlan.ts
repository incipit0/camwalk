import { city, type Feature, type Vec2 } from '../geo'

// Measurements of the mapped roads. This file imports only the map, so the
// plans of walls and posts can use it before the street plan is ready.
export function roadWidth({ id, tags }: Feature) {
  // Keep a footway between the narrow lane and the mapped churchyard rail.
  if (id === 'w3993082') return 3.08
  // The tagged width includes footways through the Trumpington junction.
  if (id === 'w3993100') return 7.04
  if (id === 'w365877271') return 3.05
  // Both pavements on Magdalene Bridge lack bridge tags. Use the
  // combined span for landings and cuts in the Cam bank walls.
  if (id === 'w3992971') return 9.24
  // Thornton Road and St Margaret's Road, from kerb to kerb in the intensity
  // of the Environment Agency lidar flown in December 2019 and February 2023.
  if (id === 'w4076056') return 6.5
  if (id === 'w4076061') return 5.4
  if (tags.bridge) {
    const widths: Record<string, number> = {
      "King's College Bridge": 5.24,
      'Clare Bridge': 5.8,
      'Trinity Bridge': 4.3,
      'Garret Hostel Lane Bridge': 3.8,
      // Clear band between parapets in the regional 1 m DSM profiles.
      'Wren Bridge': 3.7,
    }
    if (widths[tags.name]) return widths[tags.name]
  }
  const explicit = Number.parseFloat(tags.width)
  if (explicit > 0 && explicit < 15) return explicit
  switch (tags.highway) {
    case 'pedestrian':
      return 5
    case 'residential':
    case 'living_street':
    case 'unclassified':
    case 'tertiary':
      return 5.9
    case 'motorway':
    case 'trunk':
      return 10
    case 'motorway_link':
    case 'trunk_link':
    case 'primary_link':
    case 'secondary_link':
      return 5
    case 'secondary':
      return 7
    case 'primary':
      return 8
    case 'cycleway':
      return 2.9
    case 'service':
      return 3.6
    default:
      return tags.name === 'Mathematical Bridge' ? 2.8 : 1.64
  }
}
export const length = ([x, z]: Vec2, [a, b]: Vec2) => Math.hypot(x - a, z - b)

// The bus gate is a single carriageway which widens around a short central
// refuge. The two mapped lane axes share endpoints. Their inner kerbs would
// otherwise turn into long spikes as the lanes merge. Use the midpoint of
// each opposing pair and estimate 2 m from each axis to its outside kerb.
// Keep both original axes for navigation, the U1 route and street queries.
const roadPoints = (id: string) => city.roads.find((f) => f.id === id)!.points
const toQueensRoad = roadPoints('w53662296')
const gateWidths = new Map<Vec2, number>()
export const gateAxis = roadPoints('w53662295').map((p, i) => {
  const q = toQueensRoad.at(-1 - i)!
  const centre: Vec2 = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]
  gateWidths.set(centre, Math.max(5.9, length(p, q) + 4))
  return centre
})
export const gatePavement = { left: 1.88, right: 2.33, widths: gateWidths }

export function yawOf([x, z]: Vec2, [a, b]: Vec2) {
  return Math.atan2(z - b, a - x)
}
export function nearest(x: number, z: number, a: Vec2, b: Vec2) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1]
  const t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1)))
  return (x - a[0] - dx * t) ** 2 + (z - a[1] - dz * t) ** 2
}
