import type { Feature, Vec2 } from '../../geo'
import { foundationLevel } from '../foundations'
import { regionalHeight } from '../../geo/regionalHeights'
import type { BuildingDetail } from '../blocks/types'
import { housePlan } from './housing'
import { shopRows } from './streetStudies'
import { apartmentPlan } from './apartments'
import { institutionPlan } from './institutions'
import { homeStoreys, otherHomePlan } from './otherHomes'
import { civicEaves, civicPlan } from './civic'
import { workplacePlan, workplaceStoreys } from './workplaces'
import { garagePlan } from './garages'
import { namedUse, structurePlan } from './structures'

// Check the selected elevation first. A return from a lower wing or tree
// should never squeeze a storey out of the facade. Keep explicit heights,
// incompatible roof shapes and special-purpose designs on their own plans.
function fixedDimensions(t: Feature['tags']) {
  return t.height || t['roof:height'] || t['roof:levels'] || t['roof:direction'] || t['roof:orientation']
}
function fitRoof(b: Feature, floors: number, dwelling: boolean) {
  const t = b.tags
  if (fixedDimensions(t)) return
  const sample = regionalHeight(b.id)
  if (!sample) return
  const { eaves, ridge, eaveEdge } = sample
  const height = eaves / floors
  const shape = t['roof:shape']
  const rise = ridge - eaves
  const compact = dwelling && floors === 2 && eaveEdge !== undefined
  if (height < (compact ? 2.6 : 2.8) || height > 4.2 || eaves < 3) return
  if (shape && !(shape === 'flat' && !rise) && !(shape === 'gabled' && rise)) return
  if (eaveEdge === undefined && rise > 4) return
  return sample
}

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
  const parade = !model ? shopRows.get(b.id) : undefined
  const known = !model ? (homeStoreys(b) ?? workplaceStoreys(b)) : undefined
  const estimated = !model && !known ? structurePlan(b) : undefined
  const levels =
    Number(t['building:levels']) ||
    (parade && (parade.floors ?? 2)) ||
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
          (!parade && estimated?.eaves) ||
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
  const terrace = plan?.plot?.row
  const wall =
    (t['building:material'] ? undefined : (terrace?.wall ?? parade?.wall)) ??
    plan?.wall ??
    institution?.wall ??
    treatment?.wall
  const roof = treatment && 'roof' in treatment ? treatment.roof : undefined
  const flat = t['roof:shape'] === 'flat' || t.building === 'commercial' || b.points.length > 24 || industrial
  const ordinary =
    plan ||
    home?.kind === 'house' ||
    home?.kind === 'villa' ||
    home?.kind === 'row' ||
    flats?.kind === 'brick' ||
    flats?.kind === 'buff' ||
    institution?.kind === 'college' ||
    institution?.kind === 'classroom' ||
    institution?.kind === 'residence' ||
    workplace?.kind === 'shop' ||
    workplace?.kind === 'office' ||
    structure?.kind === 'street' ||
    structure?.kind === 'range'
  const measured = ordinary && !model && !known ? fitRoof(b, floors, house) : undefined
  let eaveEdge = measured?.eaveEdge
  let eaves = measured?.eaves ?? h
  let rise = measured
    ? measured.ridge - measured.eaves
    : (treatment?.roofRise ?? (flat ? 0 : house ? 2.2 : 1.75))
  // Shared rooflines use metres over the Cam. A street section of a
  // deeper commercial site uses heights over its own foundation.
  if (!fixedDimensions(t) && !t['roof:shape']) {
    if (terrace?.levels && floors === 2) {
      eaves = terrace.levels[0] - foundationLevel(b)
      rise = terrace.levels[1] - terrace.levels[0]
    } else if (parade?.heights) {
      eaves = parade.heights[0]
      rise = parade.heights[1] - eaves
      if (parade.frontGable) eaveEdge = parade.edge % 2 ? 0 : 1
    }
  }
  return {
    floors,
    h: eaves,
    measured,
    eaveEdge,
    parade,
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
