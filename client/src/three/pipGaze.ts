import { type Ray, Vector3 } from 'three'
import { terrainHeight, type PipGaze, type Pose } from '@camwalk/shared'
import type { Feature } from '../geo'
import blockViews from '../geo/blockViews.json'
import regionalViews from '../geo/regionalBlockViews.json'
import { surveyHeight } from '../geo/heights'
import { landmarkSites } from '../geo/landmarkSites'
import { mapDirectory, physicalPosition } from '../geo/walkingRoute'
import { camDeckHeight, camHeadroom, raised } from './bridgeProfile'
import { fountain } from './CitySurface'
import { foundationLevel, roofProfiles } from './foundations'
import { lodgePlan } from './Kings'
import { target, type Place } from './layout'
import { collegeBase } from './pembrokeGround'
import { bridges, mappedSolids, mappedWater, marketRoofs, nearbyStreet, nearest, occupies } from './streetPlan'
import { inCam } from './terrainMesh'
import { walkHeight } from './walkHeight'

export const pipGazeRange = 120

// Plaques and a few distinct structures that have no solid footprint.
// The passage beneath the gate remains open.
let sights: Place[] | undefined
function sightTargets() {
  const [gateX, gateY, gateZ] = lodgePlan.origin
  return [
    ...landmarkSites.map(({ id, name, view: [x, z], y }) => {
      // Pembroke’s tablet is attached to the rigid arcade. The remaining
      // memorials follow the terrain at their mapped display positions.
      const base = id === 'n4648698354' ? collegeBase : terrainHeight(x, z)
      return target('lore', name, x, base + y, z, 0.7, 0.7, 0.7)
    }),
    target(
      'lore',
      'Market Square fountain',
      fountain[0],
      terrainHeight(...fountain) + 0.68,
      fountain[1],
      3.9,
      1.36,
      3.9
    ),
    target('lore', 'King’s College Gate', gateX, gateY + 8.43, gateZ, lodgePlan.depth, 5.92, 13.66),
  ]
}

function buildingLabel(f: Feature) {
  const street = f.tags['addr:street']
  const number = f.tags['addr:housenumber']
  return (
    blockViews.find((b) => b.id === f.id)?.name ??
    regionalViews.find((b) => b.id === f.id)?.name ??
    f.tags.name?.replaceAll("'", '’') ??
    (street && number ? number + ' ' + street : undefined)
  )
}

function subject(ray: Ray, interactions: readonly Place[], stop: number, player: Pose) {
  const point = new Vector3()
  let fixture: string | undefined
  // Use the same target boxes and surface tolerance as Pilot, even if
  // the subject is too far away to interact with.
  let distance = stop + 0.3
  sights ??= sightTargets()
  for (const place of [...interactions, ...sights]) {
    const name =
      place.action === 'lore' ? place.label : place.action === 'tip' ? 'Street saxophonist' : place.stall?.name
    if (!name || !ray.intersectBox(place.box, point)) continue
    const d = ray.origin.distanceTo(point)
    if (d > distance) continue
    fixture = name
    distance = d
  }

  // Rapier stops the view at street obstacles. Its walking colliders end
  // as low as 5 m, so also check the surveyed upper floors. Sample just
  // inside the final surface to catch thin walls regardless of step size.
  const end = fixture ? Math.max(0, distance - 0.3) : stop + 0.05
  const steps = Math.ceil(end / 0.25)
  for (let i = 0; i <= steps; i++) {
    const { x, y, z } = ray.at(Math.min(i * 0.25, end), point)
    // Test the solid span before the street. Below the arch, the view
    // from a punt continues to the Cam even if a road occupies the same X/Z.
    const deck = camDeckHeight(x, z)
    if (deck !== undefined && y >= camHeadroom(x, z) && y <= deck + 1.15) {
      const distanceSq = (f: Feature) => nearest(x, z, f.points[0], f.points.at(-1)!)
      return bridges.filter(raised).sort((a, b) => distanceSq(a) - distanceSq(b))[0]?.tags.name
    }
    const floor = inCam(x, z) ? 0 : walkHeight(x, z, y)
    if (y <= floor + 0.02) {
      const water = mappedWater(x, z)?.find((f) => occupies(x, z, f))
      if (water) return water.tags.name
      // On long, clear views the centre may meet the ground far beyond
      // the street in the foreground. Verify the street along the view.
      if (i * 0.25 < 24) return
      const street = nearbyStreet(player)
      if (street && [12, 24].every((d) => nearbyStreet(ray.at(d, point)) === street)) return street
      return
    }
    for (const f of mappedSolids(x, z) ?? []) {
      if (!f.tags.building || !occupies(x, z, f)) continue
      if (f.tags.building === 'roof') {
        if (!fixture && i === steps && stop < pipGazeRange && marketRoofs.includes(f))
          return 'Market Square stalls'
        continue
      }
      const height =
        parseFloat(f.tags.height) || surveyHeight(f.id)?.eaves || Number(f.tags['building:levels'] || 3) * 3.4
      if (y <= (roofProfiles.get(f)?.(x, z) ?? foundationLevel(f) + height)) return buildingLabel(f)
    }
  }
  return fixture
}

// Called only when Pip needs a view. Keep nearby map pins separate from
// the camera subject, and measure from the player rather than the camera.
export function readPipGaze(
  player: Pose,
  ray: Ray,
  zoom: number,
  interactions: readonly Place[],
  stop = pipGazeRange
): PipGaze {
  const { x, y, z, yaw, pitch } = player
  const pins: { name: string; metres: number }[] = []
  for (const place of mapDirectory) {
    const [a, b] = physicalPosition(place)
    const metres = Math.hypot(a - x, b - z)
    if (metres <= 60) pins.push({ name: place.name, metres })
  }
  const nearby = pins
    .sort((a, b) => a.metres - b.metres)
    .slice(0, 5)
    .map(({ name }) => name)
  return { x, y, z, yaw, pitch, zoom, target: subject(ray, interactions, stop, player), nearby }
}
