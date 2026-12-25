import type Rapier from '@dimforge/rapier3d-compat'
import { anchorLandingHeight, camDeckHeight, insetCityPoint, spawn, teamSize, type Pose } from '@camwalk/shared'
import type { Vec2 } from '../geo'
import {
  arrivalViews,
  mapDirectory,
  destinations,
  distance,
  enclosedGround,
  inCity,
  snapDestination,
  walkingRoute,
  publicApproach,
} from '../geo/walkingRoute'
import { landingStop } from '../geo/landingRoute'
import { anchorSteps } from './bridgeProfile'
import { cafe, marketFurniture, fountain } from './CitySurface'
import { regionalFloor, walkHeight } from './walkHeight'
import { axisHeight, halfHeight, radius, sameLevel, standingEyeHeight } from './motor'
import { nearGround } from './nearGround'
import { regionalCrossing, streetClear } from './streetPlan'
import { regionalDeck, regionalDeckHeight } from './regional/bridgeDecks'
import { onRailwayBelowDeck } from './regional/railBoundary'
import { inCam } from './terrainMesh'
import { streetObstacles } from './fixtures'
import { streetViews } from '../geo/previews'
import type { GroundWalk } from './groundWalk'

export type Leader = { id: string; pose: Pose; mirror: boolean; warp: boolean; slot: number }
export type Travel = {
  id: number
  kind: 'walk' | 'teleport'
  point: Vec2
  label: string
  ground?: GroundWalk
  leader?: Leader
  meet?: Pick<Leader, 'id' | 'pose' | 'slot'>
}

const down = { x: 0, y: -1, z: 0 },
  upright = { x: 0, y: 0, z: 0, w: 1 }

// Keep the circular 1 cm tolerance, but skip the distance calculation for
// directory entries that cannot share this approach.
function sameApproach(a: Vec2, b: Vec2) {
  return Math.abs(a[0] - b[0]) <= 0.01 && distance(a, b) < 0.01
}
function facing(point: Vec2) {
  if (sameApproach(point, destinations.parade)) return 0.16
  if (sameApproach(point, destinations.market))
    return Math.atan2(point[0] - fountain[0], point[1] - fountain[1])
  if (distance(point, destinations.dock) < 0.3) return Math.atan2(point[0] + 107.8, point[1] - 274.2)
}

// Constrain the fixed ray to the intended level. A ray from street level
// could reach the bank below a bridge. A ray from the sky hits roofs.
export function probeFloor(world: Rapier.World, rapier: typeof Rapier, x: number, z: number, feet?: number) {
  nearGround(world, x, z)
  const floor = walkHeight(x, z, feet)
  // Probe from inside the standing capsule. A low soffit can leave
  // enough clearance for the walker despite being below two metres.
  const origin = floor + standingEyeHeight
  const cast = (u: number, v: number) =>
    world.castRayAndGetNormal(
      new rapier.Ray({ x: u, y: origin, z: v }, down),
      standingEyeHeight + 0.25,
      true,
      rapier.QueryFilterFlags.ONLY_FIXED
    )
  // Vertical rays can miss exactly along a rotated heightfield row.
  // Borrow the normal just inside a cell on matching dry ground.
  const centre = cast(x, z)
  const ground = centre ?? cast(x + 0.002, z + 0.002)
  if (!ground || ground.normal.y < 0.75) return
  if (
    !centre &&
    (inCam(x, z) ||
      ground.collider.shapeType() !== rapier.ShapeType.HeightField ||
      Math.abs(ground.timeOfImpact - standingEyeHeight) > 0.002)
  )
    return
  const y = centre ? origin - centre.timeOfImpact : floor
  if (Math.abs(y - floor) > 0.25) return
  if (onRailwayBelowDeck(x, z, radius + 0.04)) {
    const deck = regionalDeckHeight(x, z)
    if (deck === undefined || y < deck - 0.25) return
  }
  // A lower towpath is valid. The survey under the channel beyond
  // it is not a landing, even within a bridge's map footprint.
  if (inCam(x, z) && regionalCrossing(x, z, 0.22, (way) => !!regionalDeck(way, 0))) {
    const deck = regionalDeckHeight(x, z)
    if (deck === undefined || y < deck - 0.25) return
  }
  return { y, normal: ground.normal }
}

// A replacement world supplies its own collision. Legacy exports with a
// floor at Y=0 would drop every new walker several metres below the city
// used by their peers, arrival pins and interactions.
export function supportsCitySpawns(world: Rapier.World, rapier: typeof Rapier) {
  for (let slot = 0; slot < teamSize; slot++) {
    const { x, z } = spawn('parade', slot)
    // Gravity settles a small gap. Starting inside a raised floor leaves the
    // capsule embedded because the motor only corrects requested motion.
    const floor = probeFloor(world, rapier, x, z)
    if (!floor || floor.y > walkHeight(x, z) + 0.02) return false
  }
  return true
}

// Instant moves can cross the thin walls of hollow collision meshes.
// Check their interiors too, even when the standing capsule fits inside.
export function clearLanding(pos: Vec2, obstacles = streetObstacles, feet = regionalFloor(...pos)) {
  if (!streetClear(...pos, radius + 0.04, false, feet)) return false
  if (marketFurniture.some((f) => distance(pos, f.pos) < f.r + radius + 0.08)) return false
  if (distance(pos, fountain) < 2.43 || cafe.some((table) => distance(pos, table) < 0.9)) return false
  return !obstacles.some((f) => distance(pos, f.pos) < f.r + radius + 0.04)
}

// A map coordinate has no altitude. Check the mapped solids first (a
// hollow trimesh building may look clear from inside), then find the
// true surface height and test the whole player against live physics.
export function safeLanding(
  world: Rapier.World,
  rapier: typeof Rapier,
  player: Rapier.RigidBody,
  point: Vec2,
  referenceY?: number
) {
  // A building just beyond the edge of the walk can have its approach inside.
  const subject = publicApproach(point)
  if (!inCity(subject)) return
  const approach = inCity(point) ? publicApproach(insetCityPoint(...point, 0.4)) : subject
  // A guard rail can block the exact pin. Keep the rings of replacement
  // positions on the requested floor, including a towpath below a span.
  const anchorLevel = anchorSteps.heightAt(...approach) ?? anchorLandingHeight(...approach)
  const pinnedLevel =
    anchorLevel ??
    camDeckHeight(...approach) ??
    (regionalDeckHeight(...approach) === undefined ? undefined : walkHeight(...approach, referenceY))
  // A full capsule of vertical tolerance could send a porch pin halfway
  // down the adjoining staircase. Allow the grade of one search ring.
  const tolerance = anchorLevel === undefined ? 2 * axisHeight : 0.5
  const site =
    arrivalViews.find((v) => sameApproach(v.pos, approach)) ??
    (facing(approach) === undefined ? streetViews.find((v) => sameApproach(v.pos, approach)) : undefined)
  const shape = new rapier.Capsule(halfHeight, radius + 0.012)
  function probe(pos: Vec2, obstacles: typeof streetObstacles) {
    const [x, z] = pos
    if (!clearLanding(pos, obstacles, referenceY === undefined ? undefined : walkHeight(x, z, referenceY)))
      return
    const ground = probeFloor(world, rapier, x, z, referenceY)
    if (!ground) return
    if (pinnedLevel !== undefined && Math.abs(ground.y - pinnedLevel) >= tolerance) return
    // On a gradient the lower sphere touches the uphill side first.
    const feet = ground.y + 0.02 + shape.radius * (1 / ground.normal.y - 1)
    const centre = { x, y: feet + axisHeight, z }
    const occupied = () =>
      world.intersectionWithShape(
        centre,
        upright,
        shape,
        rapier.QueryFilterFlags.EXCLUDE_SENSORS,
        undefined,
        undefined,
        player
      )
    const obstacle = occupied()
    if (obstacle) {
      // At a kerb the centre ray may hit the road while the capsule
      // touches the higher flagstones. Find the support under the full
      // footprint without shifting an otherwise valid pin sideways.
      if (obstacle.parent()?.isFixed() === false) return
      const lift = 0.1
      centre.y += lift
      const kerb = world.castShape(
        centre,
        upright,
        down,
        shape,
        0.005,
        lift,
        true,
        rapier.QueryFilterFlags.ONLY_FIXED
      )
      if (!kerb || kerb.time_of_impact <= 0) return
      centre.y -= kerb.time_of_impact
      if (occupied()) return
    }
    return {
      x,
      y: centre.y - axisHeight,
      z,
      snapped: distance(point, pos) > 0.001,
      // A bicycle or visitor can force a nearby landing. Re-aim from
      // where the capsule actually landed, keeping the same subject.
      yaw: site
        ? Math.atan2(x - site.view[0], z - site.view[1])
        : (facing(approach) ??
          (distance(pos, approach) > 2 && mapDirectory.some((w) => sameApproach(w.pos, approach))
            ? Math.atan2(x - approach[0], z - approach[1])
            : undefined)),
      pitch:
        site && distance(site.pos, pos) > 0.001
          ? Math.atan2(Math.tan(site.pitch) * distance(site.pos, site.view), distance(pos, site.view))
          : site?.pitch,
    }
  }
  // Preserve unrounded pins on open ground. A bicycle may be blocking
  // the nearest map cell, so also sample a small area around each option.
  function nearby(p: Vec2) {
    const rings = 6,
      spacing = 0.4
    // All 169 probes share this conservative box. Recompute it around the
    // snapped point if the first search fails. Each probe still checks the
    // exact fixture radii and live Rapier colliders.
    const reach = Math.ceil(rings * spacing + radius + 0.04)
    const obstacles = streetObstacles.filter(
      (f) => Math.abs(p[0] - f.pos[0]) <= reach + f.r && Math.abs(p[1] - f.pos[1]) <= reach + f.r
    )
    const exact = probe(p, obstacles)
    if (exact) return exact
    const stop = anchorLevel === undefined ? undefined : landingStop(p)
    const centred = stop && probe(stop, obstacles)
    if (centred) return centred
    // Beside a bridge the first free spot may be several metres
    // overhead. Prefer the bank in the same search area, keeping a
    // safe alternative when there is no room beside the water.
    const level = pinnedLevel ?? walkHeight(...p, referenceY)
    let fallback: ReturnType<typeof probe>
    for (let i = 1; i <= rings; i++) {
      const r = i * spacing
      for (let j = 0; j < 8 * i; j++) {
        const a = (j * Math.PI) / (4 * i)
        const landing = probe([p[0] + r * Math.cos(a), p[1] + r * Math.sin(a)], obstacles)
        if (!landing) continue
        if (sameLevel(landing.y, level)) return landing
        fallback ??= landing
      }
    }
    return fallback
  }
  const exact = nearby(approach)
  // The closest ground to a pin on a building or a wall can be a yard with no
  // way out. Land on the street side instead. An open pin stays where it is,
  // and a friend inside the yard is still joined there.
  const yard =
    exact &&
    referenceY === undefined &&
    distance([exact.x, exact.z], approach) > 0.001 &&
    enclosedGround([exact.x, exact.z])
  if (exact && !yard) return exact
  const snapped = snapDestination(approach)
  return (snapped && nearby(snapped)) || exact
}

// Advance along the same path drawn by the map. Steering only supplies a
// desired velocity. Every step still goes through the ordinary controller.
export function followRoute(
  start: Pose,
  point: Vec2,
  targetY?: number,
  path = walkingRoute([start.x, start.z], point, start.y, targetY)
) {
  let index = 1,
    best = Infinity,
    descending = false,
    stalled = 0
  return {
    // Streaming can inspect upcoming bends without steering or advancing the walker.
    *waypoints() {
      for (let i = index; i < path.length; i++) yield path[i] as readonly [number, number]
    },
    step(p: Pick<Pose, 'x' | 'z'>, speed: number, dt: number) {
      if (!path.length) return 'unreachable' as const
      while (index < path.length) {
        const [x, z] = path[index]
        const dx = x - p.x,
          dz = z - p.z,
          d = Math.hypot(dx, dz)
        if (d < 0.15) {
          index++
          best = Infinity
          stalled = 0
          continue
        }
        // A sprint over the crest of a steep flight can launch the
        // capsule clear of the steps. Check the grade once per leg.
        if (best === Infinity) descending = d < 8 && walkHeight(p.x, p.z) - walkHeight(x, z) > d * 0.3
        if (d < best - 0.035) {
          best = d
          stalled = 0
        } else if ((stalled += dt) > 1.6) return 'blocked' as const
        const scale = Math.min((descending ? Math.min(speed, 4) : speed) / d, 1 / dt)
        return { x: dx * scale, z: dz * scale }
      }
      return 'arrived' as const
    },
  }
}
