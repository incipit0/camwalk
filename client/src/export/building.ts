import { Box2, Group, Vector2 } from 'three'
import { city } from '../geo'
import { buildingFootprints } from '../geo/buildingFootprints'
import { surveyMesh } from '../surveyMesh'
import { paintCoreBuilding } from '../three/Architecture'
import { buildingDetails } from '../three/blocks'
import { packsFor } from '../three/regional/placePainters'
import { placeHomes } from '../three/regional/places'
import { foundationLevel } from '../three/foundations'
import { Kit } from '../three/kit'
import { MaterialKit } from './materialKit'

export type Building = {
  root: Group
  id: string
  name: string
  layer: 'core' | 'region'
  /** Footprint bounds centre at the building's rigid floor, in CamWalk world metres. */
  origin: [number, number, number]
}

export async function buildBuilding(id: string, splitColors = false): Promise<Building> {
  const footprint = buildingFootprints.get(id)
  if (!footprint) throw new Error('Unknown building ID ' + id)
  const layer = city.buildings.includes(footprint) ? 'core' : 'region'
  const paint = layer === 'core' ? paintCoreBuilding : (await import('../three/Region')).paintRegionalBuilding
  const place = placeHomes.get(id)
  for (const pack of buildingDetails.tile([footprint], packsFor(place ? [place] : []))?.packs ?? [])
    await pack.load()

  // Across a whole pitched roof, adjacent faces must share every lifted
  // edge. Use the aerial survey grid instead of the walk's adaptive splits.
  const kit = splitColors ? new MaterialKit() : new Kit('building')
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
  // Kit('building') keeps its floor at local Y = 0. The origin alone
  // restores the live foundation, including quays and sloping sites.
  return { root, id, name, layer, origin: [x, foundationLevel(footprint), z] }
}
