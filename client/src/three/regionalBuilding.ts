import type { Feature, Vec2 } from '../geo'
import { region } from '../geo/region'
import { terrain, type Kit } from './kit'
import { plainSash } from './blocks/sashWindow'
import { foundationLevel, wallProfile } from './foundations'
import { buildingDetails } from './blocks'
import { length, yawOf } from './streetPlan'
import { blocks, clay, doorway, paints, roof, stone } from './Architecture'
import { gabledRoof, pitchedCap, paintHouseFront, sharedBuildingWalls, type Pavement } from './regional/housing'
import { paintApartments } from './regional/apartments'
import { paintInstitution } from './regional/institutions'
import { duplicateOutlines } from './regional/outlines'
import { buildingLayout } from './regional/layout'
import { joinery } from './regional/streetStudies'
import { paintOtherHome } from './regional/otherHomes'
import { paintCivic } from './regional/civic'
import { paintWorkplace } from './regional/workplaces'
import { arcadeReturn, paintRow } from './regional/parade'
import { paintStructure } from './regional/structures'
import { garageRoof, paintGarage } from './regional/garages'
import { pavedFront, shopPaving } from './regional/shopPaving'
import { groundFloor, type StreetElevation } from './regional/groundFloor'
import { homePlans } from './regional/homePlan'
import { suburbanHomes } from './regional/suburbanHome'
import { flatBlocks } from './regional/homeBlockPaint'
import { estate } from './regional/estatePlan'
import { scenery } from './regional/scenery'

const duplicates = duplicateOutlines(region.buildings)
// No front opens on to a neighbour. Towards a model a wall keeps its windows,
// because they can show above it.
export const partyWalls = new WeakSet<Vec2>()
// The Marque's apex starts on the fifth-floor roof of the projecting wings.
const sharedWalls = sharedBuildingWalls(
  region.buildings.filter((b) => !duplicates.has(b.id) && b.id !== 'w384977572'),
  // The flats of the Lichfield Road estate fill their outlines, so a wall against one is a party wall.
  (id) => buildingDetails.has(id) && !(id in estate),
  partyWalls
)

/** The homes of a row whose painter is the house kit alone. */
export function homeRow(b: Feature) {
  if (!duplicates.has(b.id) && !buildingDetails.has(b.id)) return homePlans.get(b.id)
}

// For buildings outside the detailed core, use the actual surveyed footprint
// and tagged dimensions. Only the elevation facing a street gets a doorway.
export function regionalBuilding(k: Kit, footprint: Feature, front?: Vec2, pavement?: Pavement) {
  if (duplicates.has(footprint.id)) return
  const model = buildingDetails.get(footprint.id)
  if (model?.mass?.(k, footprint)) return
  if (!model && suburbanHomes(k, footprint)) return
  // A block in a street file can have a model as well, for its view, its name and what the kit lacks.
  if (!model?.facade && flatBlocks(k, footprint, model?.extra)) return
  const paint = scenery.get(footprint.id)
  if (paint) return paint(k, footprint)
  const b = model?.shell?.(footprint) ?? footprint
  const t = b.tags,
    id = Number.parseInt(b.id.slice(1)) || 0
  const {
    floors,
    h,
    eaveEdge: axis,
    wall,
    roof: material,
    rise,
    plan,
    flats,
    institution,
    home,
    workplace,
    parade,
    civic,
    garage,
    structure,
    house,
    college,
    industrial,
  } = buildingLayout(b, sharedWalls, front, model)
  const tint =
    wall ??
    (t['building:material'] === 'brick' ? 'brick:#cfaa8b' : college ? stone : blocks[id % blocks.length])
  const finish = material ?? (t['roof:material'] === 'tile' ? clay : 'slate:#b6b3af')
  const windows = !model && (!!plan?.plot || !!parade || joinery.has(b.id))
  const bottom = home?.base ?? -0.12
  const level = foundationLevel(footprint)
  const cap = axis === undefined ? undefined : pitchedCap(k, b, axis, h, rise, tint, finish, true)
  const ridge = cap ?? (plan && gabledRoof(k, plan, h, rise, tint, finish))
  if (!ridge && !(garage && garageRoof(k, garage, b, h))) roof(k, b, h, rise, finish)
  model?.extra?.(k, footprint, h)
  const paved = pavedFront(b, front)
  for (const loop of [b.points, ...(b.holes ?? [])]) {
    const signed = loop.reduce((s, [x, z], i) => {
      const [u, v] = loop[(i + 1) % loop.length]
      return s + x * v - z * u
    }, 0)
    const ring = signed > 0 === (loop === b.points) ? loop.slice().reverse() : loop
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i],
        v = ring[(i + 1) % ring.length],
        w = length(a, v)
      if (w < 0.01) continue
      const x = (a[0] + v[0]) / 2,
        z = (a[1] + v[1]) / 2,
        yaw = yawOf(a, v)
      k.at(x, 0, z, yaw, () => {
        const profile = k.scope === 'building' || bottom > 0 ? undefined : wallProfile(a, v, level, bottom)
        const base = profile?.base ?? bottom
        k.box(0, (h + base) / 2, -0.1, w + 0.04, h - base, 0.2, tint)
        const face: StreetElevation = { a, b: v, w, h, x, z, yaw, joinery: windows }
        const start = ring === loop ? a : v
        if (start === paved) terrain(k, () => shopPaving(k, b.id, face))
        if (model?.facade?.(k, face)) return
        if (sharedWalls.has(start)) return
        // The street normal is always the local positive Z axis. A front
        // point is the first endpoint in the original, un-reversed ring.
        const facade = start === front
        // Even a level road can have a raised pavement at the door.
        // Allow one masonry course of variation on secondary walls.
        const shops = parade && start === b.points[parade.edge]
        if (profile && !model) face.ground = groundFloor(face, level, profile, facade || shops ? 0 : 0.075)
        if (shops) return paintRow(k, face, parade, floors, id, parade.frontGable && cap ? rise : 0)
        if (!model && b.id === 'w172147515' && loop === b.points) {
          const edge = loop.indexOf(start)
          if (edge >= 2 && edge <= 6) return arcadeReturn(k, face, edge === 4)
        }
        if (home) return paintOtherHome(k, home, face, facade, pavement)
        if (workplace) return paintWorkplace(k, workplace, face, facade)
        if (civic) return paintCivic(k, civic, face, facade)
        if (garage) return paintGarage(k, garage, face, facade, pavement)
        if (structure) return paintStructure(k, structure, face, facade, floors, pavement)
        if (w < 1.8) return
        if (flats && paintApartments(k, flats, face, facade, pavement)) return
        if (institution && paintInstitution(k, institution, face, facade)) return
        k.box(0, h - 0.05, 0.028, w, 0.17, 0.26, 'stone:#a99e90')
        if (industrial) return
        const { ground } = face
        if (facade) {
          // A long terrace can span several metres of relief. Keep
          // the stone course near the foot of the wall even at its
          // downhill end, leaving the brickwork above it exposed.
          const bottom = ground?.plinth ?? -0.009
          const top = 0.317 + (ground?.low ?? 0)
          k.box(0, (bottom + top) / 2, 0.047, w, top - bottom, 0.157, 'stone:#91877a')
          k.box(0, h - 0.254, 0.081, w, 0.088, 0.224, 'metal:#4e4841')
          const end = ground?.plinth ?? 0
          k.cyl(0.198 - w / 2, (h + end) / 2 - 0.135, 0.103, 0.054, 0.054, h - 0.27 - end, 'metal:#4e4841', 7)
          if (plan) {
            const endGable = cap !== undefined && axis !== plan.frontIndex % 2
            paintHouseFront(k, plan, face, tint, rise, ridge, pavement, endGable)
            return
          }
          if (house && rise && w > 4.5) {
            const cx = (id % 2 ? 1 : -1) * w * 0.322
            k.box(cx, h + 0.95, -1.245, 0.69, 2.16, 0.824, tint)
            k.box(cx, h + 2.038, -1.245, 0.815, 0.174, 0.978, 'stone:#c8b8a1')
            for (const s of [-1, 1]) k.cyl(cx + s * 0.148, h + 2.35, -1.245, 0.105, 0.132, 0.52, '#915844', 8)
          }
        }
        const bays = Math.max(1, Math.round(w / 3.18))
        const door = house ? (id % 2 ? 0 : bays - 1) : Math.floor(bays / 2)
        const width = Math.min(1.45, (w / bays) * 0.55)
        const full = Math.min((h / floors) * 0.55, 2.32)
        for (let j = 0; j < bays; j++) {
          const x = w * ((j + 0.5) / bays - 0.5)
          const entry = facade && j === door && h / floors >= 2.54
          const fit = entry && ground ? { step: ground.threshold(x), plinth: ground.plinth } : undefined
          if (entry) doorway(k, x, w / bays, college, paints[id % paints.length], fit)
          // On the low return of a sloping row, keep the whole stack
          // of windows together when the ground drops by several courses.
          const course = !entry && ground ? ground.sill(x, width) : undefined
          const shift = course === undefined ? 0 : Math.min(0, course + 0.375)
          for (let l = entry ? 1 : 0; l < floors; l++) {
            const centre = (h * (l + 0.53)) / floors + shift
            const sill =
              !l && course !== undefined
                ? course
                : l === 1 && fit
                  ? fit.step + (college ? 3.25 : 2.72)
                  : -Infinity
            const height = Math.min(full, centre + full / 2 - sill)
            if (height < 0.4) continue
            const y = centre + (full - height) / 2
            if (windows) plainSash(k, x, y, 0.005, width, height)
            else k.box(x, y, 0.028, width, height, 0.089, 'sash:#eadfc8')
            k.box(x, y - height / 2, 0.05, width + 0.24, 0.116, 0.224, 'stone:#bdb6a5')
            if (facade) k.box(x, y + height / 2 + 0.054, 0.052, width + 0.142, 0.144, 0.143, 'stone:#dac6a9')
          }
        }
      })
    }
  }
}
