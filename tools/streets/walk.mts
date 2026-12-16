import { mkdirSync, writeFileSync } from 'node:fs'
import R from '@dimforge/rapier3d-compat'
import { spawn } from '@camwalk/shared'
import { collisionSurface } from '../../client/src/three/CitySurface'
import { collegeGeometry } from '../../client/src/three/Pembroke'
import { gate, collegeYaw } from '../../client/src/three/pembrokePlan'
import { pedestrian, radius, halfHeight } from '../../client/src/three/motor'
import { followRoute } from '../../client/src/three/navigation'
import { distance } from '../../client/src/geo/walkingRoute'
import type { Vec2 } from '../../client/src/geo'
import sample from './sample.json'

// One capsule, one spawn, fixed 60 Hz. A failed leg stays at the actual
// point of failure. Record the track to audit the route as well as the views.
await R.init()
const world = new R.World({ x: 0, y: -20, z: 0 })
const p = spawn('parade', 0)
const here = (): Vec2 => [p.x, p.z]
const report = {
  metres: 0,
  frames: 0,
  track: [] as Vec2[],
  stops: [] as { id: string; status: string; from: number; to: number; miss: number }[],
}
const mark = () => report.track.push(here().map((x) => Math.round(x * 100) / 100) as Vec2)
const actor = pedestrian(world)
try {
  for (const [geometry, x, z, angle] of [
    [collisionSurface(), 0, 0, 0],
    [collegeGeometry(), ...gate, collegeYaw],
  ] as const) {
    world.createCollider(
      R.ColliderDesc.trimesh(
        Float32Array.from(geometry.getAttribute('position').array),
        Uint32Array.from(geometry.index!.array)
      )
        .setTranslation(x, 0, z)
        .setRotation({ x: 0, y: Math.sin(angle / 2), z: 0, w: Math.cos(angle / 2) })
    )
    geometry.dispose()
  }
  const body = world.createRigidBody(R.RigidBodyDesc.kinematicPositionBased())
  const capsule = world.createCollider(R.ColliderDesc.capsule(halfHeight, radius), body)
  actor.place(body, p)
  world.step()
  mark()
  const pending = sample.map(({ id, pos }) => ({ id, pos: pos as Vec2 }))
  while (pending.length) {
    pending.sort((a, b) => distance(here(), a.pos) - distance(here(), b.pos))
    const { id, pos } = pending.shift()!
    const guide = followRoute(p, pos)
    const from = report.track.length - 1
    let status = 'timeout'
    for (let i = 0; i < 36000; i++) {
      const v = guide.step(p, 4, world.timestep)
      if (typeof v === 'string') {
        status = v
        break
      }
      const before = here()
      actor.move(body, capsule, p, v.x, v.z, false)
      world.step()
      if (!Number.isFinite(p.x + p.y + p.z) || p.y < -0.04 || p.y > 1.8)
        throw Error(id + ' invalid foot position ' + JSON.stringify(p))
      report.metres += distance(before, here())
      if (++report.frames % 15 === 0) mark()
    }
    mark()
    const miss = +distance(here(), pos).toFixed(2)
    if (status === 'arrived' && miss > 1.5) status = 'off target'
    report.stops.push({ id, status, from, to: report.track.length - 1, miss })
    if (status !== 'arrived') console.log(id, status, here(), miss)
  }
  report.metres = Math.round(report.metres)
  const arrivals = report.stops.filter((v) => v.status === 'arrived').length
  console.log(
    arrivals + '/' + sample.length + ' reached, ' + report.metres + ' m, ' + report.frames + ' physics steps'
  )
  mkdirSync('test-results/streets', { recursive: true })
  writeFileSync('test-results/streets/walk.json', JSON.stringify(report))
  if (arrivals !== sample.length) process.exitCode = 1
} finally {
  actor.dispose()
  world.free()
}
