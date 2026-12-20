import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Pose } from '@camwalk/shared'
import * as T from 'three'
import { queensTimberGeometry } from '../../client/src/three/QueensBridge'
import { bridgeSection, camHeadroom } from '../../client/src/three/bridgeProfile'
import { cameraArm } from '../../client/src/three/cameraArm'
import { till } from '../../client/src/three/life/puntDeck'
import { canFloat } from '../../client/src/three/life/puntWater'
import { togglePunt } from '../../client/src/three/life/selfHire'
import { standingEyeHeight } from '../../client/src/three/motor'
import { bridges, length } from '../../client/src/three/streetPlan'

const bridge = bridges.find((f) => f.id === 'w148215555')!
const { point, w, height, angle } = bridgeSection(bridge)

test('The timber ramps meet the two raised thresholds and every plank carries the walking surface', () => {
  const span = length(bridge.points[0], bridge.points[1])
  const timber = new T.Mesh(queensTimberGeometry(), new T.MeshBasicMaterial())
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0))
  assert.ok(height(0) > 2 && height(1) > 2)
  for (let i = 0; i < 60; i++) {
    const t = (i + 0.5) / 60
    for (const v of [0, w - 0.12, -w + 0.12]) {
      ray.ray.origin.set(span * (t - 0.5), 6, v)
      const hit = ray.intersectObject(timber)[0]
      assert.ok(hit && Math.abs(hit.point.y - height(t)) < 0.004, 'Misaligned plank at ' + [t, v])
    }
  }
  timber.geometry.dispose()
  timber.material.dispose()
})

test('Mathematical Bridge blocks sky through the deck while keeping the punt passage clear', () => {
  const span = length(bridge.points[0], bridge.points[1])
  const timber = new T.Mesh(queensTimberGeometry(), new T.MeshBasicMaterial())
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, 1, 0))
  // Check seams as well as solid planks, including directly under the crown.
  for (let i = 1; i < 120; i++) {
    const t = i / 120
    for (const v of [0, w - 0.04, -w + 0.04]) {
      const clearance = camHeadroom(...point(t, v))
      if (clearance < 2.3) continue
      ray.ray.origin.set(span * (t - 0.5), 0, v)
      const hit = ray.intersectObject(timber)[0]
      assert.ok(hit && hit.point.y < height(t), 'Open seam at ' + [t, v])
      assert.ok(hit.point.y >= clearance, 'Timber below navigable height at ' + [t, v])
    }
  }
  timber.geometry.dispose()
  timber.material.dispose()
})

test('Taking the pole just past Mathematical Bridge keeps the camera below the deck', () => {
  // On the Mill Lane run the punter is 5.2 m past the crown while the
  // camera is still underneath it. Check the return journey too.
  for (const direction of [-1, 1]) {
    const yaw = direction < 0 ? angle : angle + Math.PI
    const [x, z] = point(0.5, direction * (5.2 + till.z))
    const [px, pz] = point(0.5, direction * 5.2)
    const punt = { id: 0, x, z, yaw, control: false, speed: 0, drive: 0, steer: 0, phase: 0, stroke: 0, low: 0 }
    const p: Pose = { x: px, y: till.height, z: pz, yaw, pitch: 0, punt }
    assert.ok(canFloat(x, z, yaw))
    assert.equal(camHeadroom(px, pz, 3), Infinity)
    togglePunt(p)
    assert.ok(punt.control)

    // Pilot's full-length arm on the first frame, before any collision correction.
    const forward = new T.Vector3(0, 0, -1).applyEuler(new T.Euler(p.pitch, p.yaw, 0, 'YXZ'))
    const arm = cameraArm(new T.Vector3(), forward).addScaledVector(forward, -1.5)
    const ceiling = camHeadroom(p.x + arm.x, p.z + arm.z)
    const upright = p.y + standingEyeHeight + arm.y + 0.08
    assert.ok(upright > ceiling, 'the untucked camera would clip the deck')
    assert.ok(upright - (0.54 + 1.13) * punt.low + 0.16 < ceiling, 'the whole camera ball must fit immediately')
  }
})
