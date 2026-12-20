import type { Marker } from './index'
import { centreTrees } from './centreTrees'
import westernCrowns from '../three/vegetation/westCanopy.json'

export {
  canopySizes,
  centreTrees,
  grantaTrees,
  regionalBranchRadius,
  regionalTreePoint,
  trinityTrees,
} from './centreTrees'

// tools/terrain/west_canopy.py stores X, Z, height and crown radius in
// decimetres. Pack both signed positions into a stable numeric seed. A new
// peak elsewhere must not change the existing trees' branch directions.
export const westernTrees = westernCrowns.map<Marker>(([x, z, height, radius]) => ({
  id: 'v' + ((x & 0xffff) * 65536 + (z & 0xffff)),
  point: [x / 10, z / 10],
  tags: { height: String(height / 10), diameter_crown: String(radius / 5) },
}))
// Rendering streams the western trees separately. Keep every trunk in the
// same fixed collision, pedestrian, walking and atlas lists during travel.
export const allTrees = [...centreTrees, ...westernTrees]
