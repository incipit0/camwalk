import type { Feature, Vec2 } from '../../geo'
import type { BuildingDetail } from '../blocks/types'
import { housePlan } from './housing'
import { apartmentPlan } from './apartments'
import { institutionPlan } from './institutions'
import { homeStoreys, otherHomePlan } from './otherHomes'
import { civicEaves, civicPlan } from './civic'
import { workplacePlan, workplaceStoreys } from './workplaces'
import { garagePlan } from './garages'
import { namedUse, structurePlan } from './structures'

// The same survey supplies the shell, the frontage and the wall materials.
// Never infer a new use or storey count for an individually modelled site.
export function buildingLayout(feature: Feature, shared: WeakSet<Vec2>, front?: Vec2, model?: BuildingDetail) {
  const b = model ? feature : namedUse(feature)
  const t = b.tags,
    id = Number.parseInt(b.id.slice(1)) || 0
  const college = ['church', 'chapel', 'university', 'college'].includes(t.building)
  const house = ['house', 'residential', 'terrace', 'semidetached_house', 'detached'].includes(t.building)
  const industrial = ['industrial', 'warehouse', 'hangar'].includes(t.building)
  const garage = !model ? garagePlan(b, front) : undefined
  const known = !model ? (homeStoreys(b) ?? workplaceStoreys(b)) : undefined
  const estimated = !model && !known ? structurePlan(b) : undefined
  const levels =
    Number(t['building:levels']) ||
    known ||
    garage?.storeys ||
    estimated?.storeys ||
    (industrial ? 1 : college ? 3 : house ? 2 : 2 + (id % 2))
  const floors = Math.max(1, Math.min(14, Math.round(levels)))
  const h =
    model?.eaves ??
    Math.max(
      1.8,
      Math.min(
        62,
        Number.parseFloat(t.height) ||
          garage?.eaves ||
          estimated?.eaves ||
          (!model && civicEaves(b)) ||
          (industrial ? 6.5 : (college ? 3.85 : 3.05) * floors + 0.64)
      )
    )
  const plan = !model && front ? housePlan(b, front, shared, h, floors) : undefined
  const flats = !model && !plan ? apartmentPlan(b, h, floors, front) : undefined
  const institution = !model ? institutionPlan(b, h, floors, front) : undefined
  const home = !model && !plan && !flats ? otherHomePlan(b, h, floors, front) : undefined
  const workplace = !model && !home ? workplacePlan(b, h, floors, front) : undefined
  const civic = !model && !institution ? civicPlan(b, h, floors, front) : undefined
  const structure = !workplace && !home ? estimated : undefined
  const treatment = model ?? flats ?? home ?? workplace ?? civic ?? garage ?? structure
  const wall = plan?.wall ?? institution?.wall ?? treatment?.wall
  const roof = treatment && 'roof' in treatment ? treatment.roof : undefined
  const flat = t['roof:shape'] === 'flat' || t.building === 'commercial' || b.points.length > 24 || industrial
  const rise = treatment?.roofRise ?? (flat ? 0 : house ? 2.2 : 1.75)
  return {
    floors,
    h,
    wall,
    roof,
    rise,
    plan,
    flats,
    institution,
    home,
    workplace,
    civic,
    garage,
    structure,
    house,
    college,
    industrial,
  }
}
