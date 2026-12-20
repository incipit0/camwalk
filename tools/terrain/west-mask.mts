// Supply the offline survey with both geographic layers and all existing stems.
// Western additions are deliberately excluded so a rebuild is idempotent.
import { city, type Feature } from '../../client/src/geo'
import { region } from '../../client/src/geo/region'
import { centreTrees, regionalTreePoint } from '../../client/src/geo/centreTrees'
import fixtures from '../../client/src/geo/fixtures.json'

// Keep whole ways across the central boundary. Allow 28 m of planting
// either side and retain surrounding obstructions in a wider rectangle.
const queensRoad = new Set(['w3792612', 'w862944906', 'w1215347038', 'w53601936'])
const corridors = new Set([...queensRoad, 'w42691276', 'w3997803', 'w143475565'])
function nearby({ points }: Feature) {
  return (
    points.some(([x]) => x > -903) &&
    points.some(([x]) => x < -179) &&
    points.some(([, z]) => z > -756) &&
    points.some(([, z]) => z < 417)
  )
}

const margins: Record<string, number> = {
  primary: 9.5,
  tertiary: 8,
  residential: 7,
  living_street: 7,
  unclassified: 7,
  service: 4,
  pedestrian: 4.5,
  cycleway: 3.1,
  steps: 3.1,
}
// Reject crowns centred over a pavement even when their limbs extend
// beyond it. Include the coach bay, the eastern footway and the separate
// cycle path. Reserve at least 1.5 m for a leaning stem and flared base.
function clearance({ id, tags }: Feature) {
  if (id === 'w42691276') return 3.4
  if (id === 'w143475565') return 9.2
  if (queensRoad.has(id)) return 10.5
  return Math.max(margins[tags.highway] ?? 3, (Number(tags.width) || 0) / 2 + 2, tags.bridge ? 5.5 : 0)
}

const roads = [...city.roads, ...city.bridges, ...region.roads].filter((f) => nearby(f) && f.points.length > 1)
const area = (features: Feature[]) => features.filter(nearby).map(({ points, holes }) => [points, holes ?? []])
const lines = (features: Feature[]) => features.filter(nearby).map((f) => f.points)
const routes = roads.filter((f) => corridors.has(f.id))
if (new Set(routes.map((f) => f.id)).size !== corridors.size) throw Error('Review the western street IDs')
process.stdout.write(
  JSON.stringify({
    projection: city.projection,
    corridors: lines(routes),
    streets: roads.map((f) => [f.points, clearance(f)]),
    buildings: area([...city.buildings, ...city.parts, ...region.buildings]),
    water: area([...city.water, ...region.water]),
    rivers: lines(city.rivers),
    walls: lines(city.walls),
    plazas: area(city.plazas),
    objects: [...fixtures, ...city.entrances, ...city.pois, ...region.pois].map((f) => f.point),
    trees: [...centreTrees.map((t) => t.point), ...region.trees.map(regionalTreePoint)],
  })
)
