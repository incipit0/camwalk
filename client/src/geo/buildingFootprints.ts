import { city, type Feature } from './index'
import { region } from './region'

// A split OSM multipolygon can have several independently rendered parts.
// Keep the part suffix in module names, but link to the original OSM object.
export const buildingId = /^[wr]\d+(?:\.\d+)?$/
export const blockFile = (name: string) => name.endsWith('.ts') && buildingId.test(name.slice(0, -3))
export const buildingUrl = (id: string) =>
  'https://www.openstreetmap.org/' + (id.startsWith('w') ? 'way/' : 'relation/') + id.slice(1).split('.')[0]

export const buildingFootprints = new Map<string, Feature>()
for (const layer of [city.buildings, region.buildings]) {
  for (const building of layer) {
    const { id } = building
    if (!buildingId.test(id) || buildingFootprints.has(id)) throw Error('Invalid or duplicate footprint ' + id)
    buildingFootprints.set(id, building)
  }
}
