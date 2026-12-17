import core from '../../client/src/geo/blockViews.json'
import region from '../../client/src/geo/regionalBlockViews.json'

// Only offline tools and tests need the combined inventory. Runtime search
// handles the regional directory separately from the centre's photo atlas.
export const views = [
  ...core.map((site) => ({ ...site, regional: false })),
  ...region.map((site) => ({ ...site, regional: true })),
]
