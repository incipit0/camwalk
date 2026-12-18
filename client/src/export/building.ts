import { Box2, Group, Vector2 } from 'three'
import { city } from '../geo'
import { buildingFootprints } from '../geo/buildingFootprints'
import { surveyMesh } from '../surveyMesh'
import { paintCoreBuilding } from '../three/Architecture'
import { buildingDetails } from '../three/blocks'
import { Kit } from '../three/kit'

export type Building = {
  root: Group
  id: string
  name: string
  layer: 'core' | 'region'
  /** Footprint bounds centre at street level, in CamWalk world metres. */
  origin: [number, number, number]
}

export async function buildBuilding(id: string): Promise<Building> {
  const footprint = buildingFootprints.get(id)
  if (!footprint) throw new Error('Unknown building ID ' + id)
  const layer = city.buildings.includes(footprint) ? 'core' : 'region'
  const paint = layer === 'core' ? paintCoreBuilding : (await import('../three/Region')).paintRegionalBuilding
  for (const pack of buildingDetails.tile([footprint])?.packs ?? []) await pack.load()

  // Across a whole pitched roof, adjacent faces must share every lifted
  // edge. Use the aerial survey grid instead of the walk's adaptive splits.
  const kit = new Kit('building')
  paint(kit, id, surveyMesh)
  const body = kit.finish()
  if (!body.children.length) throw new Error('No standalone building geometry for ' + id)
  const name = buildingDetails.get(id)?.name || footprint.tags.name || id
  const bounds = new Box2().setFromPoints(footprint.points.map((p) => new Vector2(...p)))
  const { x, y: z } = bounds.getCenter(new Vector2())

  // Preserve world-space texture anchors until the portable mesh conversion
  // bakes this translation. The exported root itself stays at the origin.
  const root = new Group()
  root.name = name
  body.position.set(-x, 0, -z)
  root.add(body)
  root.updateMatrixWorld(true)
  return { root, id, name, layer, origin: [x, 0, z] }
}
