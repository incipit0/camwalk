import type { Feature, Vec2 } from '../geo'
import { region } from '../geo/region'
import type { Kit } from './kit'
import { buildingDetails } from './blocks'
import { length, yawOf } from './streetPlan'
import { blocks, clay, doorway, paints, roof, stone } from './Architecture'
import { gabledRoof, housePlan, paintHouseFront, sharedHouseWalls, type Pavement } from './regional/housing'

export const partyWalls = sharedHouseWalls(region.buildings.filter((b) => !buildingDetails.has(b.id)))

// For buildings outside the detailed core, use the actual surveyed footprint
// and tagged dimensions. Only the elevation facing a street gets a doorway.
export function regionalBuilding(k: Kit, footprint: Feature, front?: Vec2, pavement?: Pavement) {
  const model = buildingDetails.get(footprint.id)
  const b = model?.shell?.(footprint) ?? footprint
  const t = b.tags,
    id = Number.parseInt(b.id.slice(1)) || 0
  const college = ['church', 'chapel', 'university', 'college'].includes(t.building)
  const house = ['house', 'residential', 'terrace', 'semidetached_house', 'detached'].includes(t.building)
  const ancillary = ['shed', 'garage', 'garages', 'outbuilding', 'hut', 'greenhouse'].includes(t.building)
  const industrial = ['industrial', 'warehouse', 'hangar'].includes(t.building)
  const levels = Number(t['building:levels'])
  const floors = Math.max(
    1,
    Math.min(14, Math.round(levels || (ancillary || industrial ? 1 : college ? 3 : 2 + (house ? 0 : id % 2))))
  )
  const h =
    model?.eaves ??
    Math.max(
      1.8,
      Math.min(
        62,
        Number.parseFloat(t.height) ||
          (ancillary ? 2.3 : industrial ? 6.5 : (college ? 3.85 : 3.05) * floors + 0.64)
      )
    )
  const plan = !model && front ? housePlan(b, front, partyWalls, h, floors) : undefined
  const tint =
    model?.wall ??
    plan?.wall ??
    (t['building:material'] === 'brick' ? 'brick:#cfaa8b' : college ? stone : blocks[id % blocks.length])
  // Do not subdivide huge estates into thousands of tiny roof triangles.
  const flat = t['roof:shape'] === 'flat' || t.building === 'commercial' || b.points.length > 24 || industrial
  const rise = model?.roofRise ?? (flat ? 0 : ancillary ? 0.62 : house ? 2.2 : 1.75)
  const finish = model?.roof ?? (t['roof:material'] === 'tile' ? clay : 'slate:#b6b3af')
  const ridge = plan && gabledRoof(k, plan, h, rise, tint, finish)
  if (!ridge) roof(k, b, h, rise, finish)
  model?.extra?.(k, footprint, h)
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
        k.box(0, (h - 0.12) / 2, -0.1, w + 0.04, h + 0.12, 0.2, tint)
        if (model?.facade?.(k, { a, b: v, w, h, x, z, yaw })) return
        const start = ring === loop ? a : v
        if (ancillary || w < 1.8 || partyWalls.has(start)) return
        k.box(0, h - 0.05, 0.028, w, 0.17, 0.26, 'stone:#a99e90')
        if (industrial) return
        // The street normal is always the local positive Z axis. A front
        // point is the first endpoint in the original, un-reversed ring.
        const facade = start === front
        if (facade) {
          k.box(0, 0.154, 0.047, w, 0.326, 0.157, 'stone:#91877a')
          k.box(0, h - 0.254, 0.081, w, 0.088, 0.224, 'metal:#4e4841')
          k.cyl(0.198 - w / 2, h / 2 - 0.135, 0.103, 0.054, 0.054, h - 0.27, 'metal:#4e4841', 7)
          if (plan) {
            paintHouseFront(k, plan, { a, b: v, w, h, x, z, yaw }, tint, rise, ridge, pavement)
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
        for (let j = 0; j < bays; j++)
          for (let l = 0; l < floors; l++) {
            const x = w * ((j + 0.5) / bays - 0.5),
              y = (h * (l + 0.53)) / floors
            if (facade && !l && j === door && h / floors >= 2.54) {
              doorway(k, x, w / bays, college, paints[id % paints.length])
              continue
            }
            const width = Math.min(1.45, (w / bays) * 0.55),
              height = Math.min((h / floors) * 0.55, 2.32)
            k.box(x, y, 0.028, width, height, 0.089, 'sash:#eadfc8')
            k.box(x, y - height / 2, 0.05, width + 0.24, 0.116, 0.224, 'stone:#bdb6a5')
            if (facade) k.box(x, y + height / 2 + 0.054, 0.052, width + 0.142, 0.144, 0.143, 'stone:#dac6a9')
          }
      })
    }
  }
}
