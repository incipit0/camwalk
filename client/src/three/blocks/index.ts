/// <reference types="vite/client" />
import { city } from '../../geo'
import type { BuildingDetail } from './types'

// New site files are self-registering. Restrict discovery to OSM IDs so
// helpers and prototype studies cannot silently become active buildings.
export function indexBuildings(modules: Record<string, BuildingDetail>) {
  const ids = new Set(city.buildings.map(({ id }) => id))
  const models = new Map<string, BuildingDetail>()
  for (const [path, model] of Object.entries(modules)) {
    const id = path.split('/').pop()!.slice(0, -3)
    if (!ids.has(id) || id !== model.id || models.has(id))
      throw new Error('Duplicate, unknown or mismatched building ID at ' + path)
    models.set(id, model)
  }
  return models
}

export const buildingDetails = indexBuildings(
  import.meta.glob<BuildingDetail>('./[wr]*[0-9].ts', { eager: true, import: 'default' })
)
