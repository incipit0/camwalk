// Exercise the game's real directory and collision surfaces without starting
// a multiplayer session. A route plan only tests connectivity, not appearance.
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import R from '@dimforge/rapier3d-compat'
import { city, type Vec2 } from '../../client/src/geo/index'
import {
  mapDirectory,
  resolveWaypoint,
  destinations,
  exteriorEntrances,
  exteriorStops,
  distance,
  publicApproach,
  walkingOptions,
} from '../../client/src/geo/walkingRoute'
import { sites, physicalPosition, mapLink } from '../../client/src/geo/mapLabels'
import { streetImage, streetPreview, streetViews } from '../../client/src/geo/previews'
import { crippsApproach } from '../../client/src/geo/landmarkSites'
import { collisionSurface } from '../../client/src/three/CitySurface'
import { collegeGeometry } from '../../client/src/three/Pembroke'
import { gate, collegeYaw } from '../../client/src/three/pembrokePlan'
import { safeLanding } from '../../client/src/three/navigation'
import { radius, halfHeight } from '../../client/src/three/motor'

await R.init()
const world = new R.World({ x: 0, y: -20, z: 0 })
const metres = (a: Vec2, b: Vec2) => Number(distance(a, b).toFixed(2))
const memorials = new Map(
  city.pois
    .filter((n) => ['memorial', 'monument'].includes(n.tags.historic) && n.tags.name)
    .map((n) => [resolveWaypoint(n.tags.name)?.name, n.id])
)
function inspect() {
  for (const [geo, x, z, yaw] of [
    [collisionSurface(), 0, 0, 0],
    [collegeGeometry(), ...gate, collegeYaw],
  ] as const) {
    world.createCollider(
      R.ColliderDesc.trimesh(
        Float32Array.from(geo.getAttribute('position').array),
        Uint32Array.from(geo.index!.array)
      )
        .setTranslation(x, 0, z)
        .setRotation({ x: 0, y: Math.sin(yaw / 2), z: 0, w: Math.cos(yaw / 2) })
    )
    geo.dispose()
  }
  const actor = world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased())
  world.createCollider(R.ColliderDesc.capsule(halfHeight, radius), actor)
  world.step()
  return mapDirectory.map((place) => {
    const { name, pos } = place
    const site = sites.find((s) => s.name === name)
    const shot = streetViews.find((v) => v.name === name)
    const photo = shot ? streetImage(name) : null
    const entrance = exteriorStops.find((s) => s.name === name)?.gate
    const entrancePhoto = entrance && streetPreview(name)?.src
    const pin = physicalPosition(place)
    const landing = safeLanding(world, R, actor, pos)
    const { path: route, gate } = walkingOptions(destinations.parade, place)
    const walk = route.at(-1)
    const shift = landing ? metres(pos, [landing.x, landing.z]) : null
    const gap = walk ? metres(pos, walk) : null
    const flags: string[] = []
    if (resolveWaypoint(name)?.name !== name) flags.push('Name conflict')
    if (distance(publicApproach(pin), publicApproach(pos)) > 0.01) flags.push('Map pin mismatch')
    if (!landing) flags.push('No safe landing')
    if (shift !== null && shift > 2) flags.push('Landing over 2 m away')
    if (!walk) flags.push('No route from Parade')
    if (gap !== null && gap > 2) flags.push('Walk ends over 2 m away')
    const preview = entrance ? entrancePhoto : photo
    if ((entrance || shot) && (!preview || !existsSync('client/public' + preview)))
      flags.push('Missing preview')
    if (name === crippsApproach.name || name === 'Museum of Zoology' || exteriorEntrances.has(name))
      flags.push('Exterior only')
    else if (!shot && site) flags.push('No dedicated preview')
    const camera = entrance ?? shot
    if (camera && landing) {
      const expected = Math.atan2(landing.x - camera.view[0], landing.z - camera.view[1])
      if (landing.yaw === undefined || Math.cos(landing.yaw - expected) < Math.cos(Math.PI / 12))
        flags.push('Check view direction')
    }
    return {
      name,
      category: site?.category ?? 'Other',
      memorial: memorials.get(name),
      pos,
      pin,
      map: mapLink(pin),
      photo,
      entrance: exteriorEntrances.get(name),
      walkAlternative: gate?.name,
      entrancePhoto,
      landing: landing ? [landing.x, landing.z] : null,
      shift,
      gap,
      flags,
    }
  })
}
const rows = (() => {
  try {
    return inspect()
  } finally {
    world.free()
  }
})()
const counts: Record<string, number> = {}
for (const row of rows) for (const flag of row.flags) counts[flag] = (counts[flag] ?? 0) + 1
const report = {
  total: rows.length,
  memorials: rows.filter((x) => x.memorial).length,
  previews: rows.filter((x) => x.photo).length,
  entrancePreviews: rows.filter((x) => x.entrancePhoto).length,
  counts,
  rows,
}
// file:// pages cannot reliably fetch a sibling JSON file. Embed the same
// payload as inert data, escaping any closing script tag in a place name.
const template = await readFile(new URL('./destinations.html', import.meta.url), 'utf8')
const html = template.replace('"__DESTINATIONS__"', () => JSON.stringify(report).replaceAll('<', '\\u003c'))
await mkdir('test-results', { recursive: true })
await writeFile('test-results/destinations.json', JSON.stringify(report, null, 2))
await writeFile('test-results/destinations.html', html)
console.log(
  report.total,
  'destinations,',
  report.memorials,
  'memorials,',
  report.previews,
  'preview targets,',
  report.entrancePreviews,
  'shared entrance previews',
  counts
)
console.log(
  'Open test-results/destinations.html to review checks offline. Raw data in test-results/destinations.json'
)
if (
  counts['Missing preview'] ||
  counts['Name conflict'] ||
  counts['No safe landing'] ||
  counts['Map pin mismatch']
)
  process.exitCode = 1
