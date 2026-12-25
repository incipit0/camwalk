import { glasshouse, foot } from '../regional/botanicWestParts'
import { onSite } from '../regional/hillsVillas'
import type { BuildingDetail } from './types'

// The Alpine Glasshouse behind the main range of the Botanic Garden. Three glazed
// spans side by side with a lower porch on the south side, from the mapped outline.
// Its name is on the map. The height survey of December 2019 returns single bars
// between 2.6 and 3.8 m, which set the eaves and ridges. The number of spans, the
// brick plinth and the doors are estimates. No photograph was found.
// https://www.parksandgardens.org/places/cambridge-university-botanic-garden-glasshouse-range
const model: BuildingDetail = {
  id: 'w138142282',
  name: 'Alpine Glasshouse',
  view: [588, 1056.5, 587.05, 1049.55, 2.4],
  wall: 'glass:#a9bcbc',
  eaves: 2.5,
  roofRise: 0,
  mass(k, site) {
    const p = site.points
    if (p.length !== 8) return false
    const base = foot(k)
    // Along the south side, from its west end
    onSite(k, p[0], p[4], () => {
      const wide = 12.7 / 6
      for (const i of [0, 1, 2])
        k.at(wide * (2 * i + 1), 0, -6.4, Math.PI / 2, () =>
          glasshouse(k, { long: 6.35, wide, eaves: 2.5, ridge: 3.75, base, door: i === 2 ? 'left' : undefined })
        )
      k.at(9.95, 0, 2, Math.PI / 2, () =>
        glasshouse(k, { long: 2.05, wide: 2.6, eaves: 2.2, ridge: 3.2, base, door: 'left', open: ['right'] })
      )
    })
    return true
  },
}
export default model
