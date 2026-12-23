import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import { saxCase, saxCorner } from '@camwalk/shared'
import { allTrees } from '../../client/src/geo/trees'
import { cafe, chairs, fountain, marketFurniture } from '../../client/src/three/CitySurface'
import { streetObstacles } from '../../client/src/three/fixtures'
import { active, motion, pedestrians, surveyPedestrians } from '../../client/src/three/life/pedestrians'
import { crowd } from '../../client/src/three/People'
import { sidneyFurniture } from '../../client/src/three/SidneyPaving'
import { nearest, streetAxes, streetClear } from '../../client/src/three/streetPlan'
import { walkHeight } from '../../client/src/three/walkHeight'

test('Each walker, listener and trader keeps a sole planted on the local surface', () => {
  const people = crowd(true)
  const batches = people.group.children as T.InstancedMesh[]
  const shoes = batches.find((m) => m.geometry instanceof T.SphereGeometry)!
  const matrix = new T.Matrix4()
  const scale = new T.Vector3()
  try {
    for (const time of [0, 3.4, 10.421, 43.72]) {
      people.update(time)
      const clearances: number[] = []
      for (let i = 0; i < shoes.count; i++) {
        shoes.getMatrixAt(i, matrix)
        scale.setFromMatrixScale(matrix)
        // The shoe soles share the sphere batch with heads, fingers and
        // accessories. Their proportions are independent of actor scale.
        if (
          !scale.x ||
          Math.abs(scale.y / scale.x - 0.018 / 0.064) > 1e-5 ||
          Math.abs(scale.z / scale.x - 0.134 / 0.064) > 1e-5
        )
          continue
        const e = matrix.elements
        clearances.push(e[13] - scale.y - walkHeight(e[12], e[14]))
      }
      assert.equal(clearances.length, 2 * batches[0].count)
      for (let i = 0; i < clearances.length; i += 2) {
        const low = Math.min(clearances[i], clearances[i + 1])
        assert.ok(Math.abs(low) < 0.001, `walker ${i / 2} at ${time} s has sole clearance ${low} m`)
      }
    }
  } finally {
    people.dispose()
  }
})

test('Pedestrian paths clear buildings, furniture, shared seats and moving traffic', () => {
  const obstacles = [
    ...streetObstacles,
    ...sidneyFurniture,
    ...marketFurniture,
    ...allTrees.map((t) => ({ pos: t.point, r: 0.22 })),
    ...cafe.map((pos) => ({ pos, r: 0.53 })),
    ...chairs.map((c) => ({ pos: [c.x, c.z], r: 0.29 })),
    { pos: fountain, r: 2.32 },
  ]
  const lanes = streetAxes.filter(
    (w) => ['w3993048', 'w3993069'].includes(w.id) || w.tags.name === 'Silver Street'
  )
  for (const { x, z, dx, dz, length, seatHeight } of pedestrians) {
    const start = [x, z] as [number, number]
    const end = [x + dx, z + dz] as [number, number]
    if (seatHeight) {
      for (const chair of chairs) assert.ok(Math.hypot(chair.x - x, chair.z - z) > 1)
      continue
    }
    const hit = obstacles.find(({ pos, r }) => nearest(pos[0], pos[1], start, end) < (r + 0.3) ** 2)
    assert.equal(hit, undefined, `Blocked path from ${start} by ${hit?.pos}`)
    const steps = Math.max(1, Math.ceil(length / 0.25))
    for (let n = 0; n <= steps; n++) {
      const px = x + (dx * n) / steps,
        pz = z + (dz * n) / steps
      assert.ok(streetClear(px, pz, 0.32), `Pedestrian obstruction at ${px},${pz}`)
      for (const lane of lanes) {
        for (let i = 1; i < lane.points.length; i++)
          assert.ok(nearest(px, pz, lane.points[i - 1], lane.points[i]) > 2.3 ** 2, `Too close to ${lane.id}`)
      }
    }
  }
})

test('Sidney Street crossings pause, look both ways and stay clear of passing pairs through the complete cycle', () => {
  const poses = pedestrians
    .filter((p) => p.x > 219 && p.x < 243 && p.z < -180 && p.z > -224)
    .map((p) => ({ at: motion(p), cross: p.action === 'cross' }))
  assert.equal(poses.filter((p) => p.cross).length, 2)
  let lookingLeft = false,
    lookingRight = false
  for (let i = 0; i < 2800; i++) {
    const t = i / 10
    for (const walker of poses) {
      if (!walker.cross) continue
      const p = walker.at(t)
      if (p.walk === 0) {
        lookingLeft ||= p.look > 0.6
        lookingRight ||= p.look < -0.6
      }
      for (const other of poses) {
        if (other === walker) continue
        const q = other.at(t)
        assert.ok((p.x - q.x) ** 2 + (p.z - q.z) ** 2 > 0.72 ** 2)
      }
    }
  }
  assert.ok(lookingLeft && lookingRight)
})

test('Listeners face the musician, tip, and leave the approach clear throughout the performance', () => {
  const audience = pedestrians.slice(surveyPedestrians.length)
  const paths = audience.map(motion)
  const arrivals = new Set<number>(),
    departures = new Set<number>(),
    tippers = new Set<number>()
  const here = new Set<number>()
  for (let i = 0; i <= 1024; i++) {
    const poses = paths.map((at) => at(i / 20))
    for (const [j, p] of poses.entries()) {
      const { x, z, yaw } = p
      assert.ok(nearest(x, z, [210.6, -239.4], [saxCorner.x, saxCorner.z]) > 1.2 ** 2)
      for (let k = 0; k < j; k++) assert.ok(Math.hypot(x - poses[k].x, z - poses[k].z) > 0.8)
      if (p.listening === 1) {
        assert.equal(p.walk, 0)
        assert.ok(Math.cos(yaw - Math.atan2(x - saxCorner.x, z - saxCorner.z)) > 0.99)
        if (i && !here.has(j)) arrivals.add(j)
        here.add(j)
      } else if (here.delete(j)) departures.add(j)
      if (p.tipAge >= 0 && p.tipAge < 1) {
        assert.equal(p.listening, 1)
        assert.ok(Math.hypot(x - saxCase.x, z - saxCase.z) < 2.85)
        tippers.add(j)
      }
    }
    assert.ok(here.size >= 3)
  }
  assert.ok(tippers.size >= 2)
  for (const id of tippers) assert.ok(arrivals.has(id) && departures.has(id))
  assert.ok(audience.filter((p) => active(p, { night: false, rain: true })).length < audience.length)
})

test('Night and rain thin groups, stop browsing and preserve shelter occupants and commuters', () => {
  const visible = (night: boolean, rain: boolean) => pedestrians.filter((p) => active(p, { night, rain }))
  for (const people of [visible(true, false), visible(false, true), visible(true, true)]) {
    assert.ok(people.length < pedestrians.length)
    assert.ok(people.some((p) => p.action === 'shelter'))
    assert.ok(people.some((p) => p.x > 1300 && p.speed > 0))
    assert.ok(!people.some((p) => p.action.startsWith('browse') || p.action === 'sit'))
    for (const p of people)
      if (p.lane)
        assert.ok(people.some((q) => p.party === q.party && p.lane === -q.lane && p.phase === q.phase))
  }
  const browse = pedestrians.find((p) => p.action === 'browseRight')!
  const at = motion(browse)
  const pose = { ...at(0) }
  assert.equal(pose.walk, 0)
  assert.ok(Math.abs(Math.cos(pose.yaw - browse.yaw)) < 0.01)
  at(47)
  assert.deepEqual(at(0), pose)
})

test('The Sidney Street audience and Market Square diners remain visible on the approach', () => {
  const people = crowd(true)
  const coats = people.group.children[0] as T.InstancedMesh
  const transform = new T.Matrix4()
  const camera = new T.PerspectiveCamera(75, 16 / 9, 0.08, 310)
  function visibleFrom(x: number, z: number, px: number, pz: number) {
    camera.position.set(x, 5, z)
    camera.lookAt(px, 4, pz)
    camera.updateMatrixWorld()
    people.update(0, camera)
    for (let i = 0; i < coats.count; i++) {
      coats.getMatrixAt(i, transform)
      const e = transform.elements
      if (Math.hypot(e[12] - px, e[14] - pz) < 0.3) return true
    }
    return false
  }
  try {
    assert.ok(visibleFrom(246, -175, 205.08, -235.65))
    assert.ok(visibleFrom(236, -195, 205.08, -235.65))
    // At the edge of the view the nearer listener appears first.
    assert.ok(visibleFrom(88, -235.65, 205.08, -235.65))
    assert.ok(!visibleFrom(88, -235.65, 210.85, -235.55))
    assert.ok(visibleFrom(-20, -145, 91.11, -144.72))
    assert.ok(!visibleFrom(-50, -145, 91.11, -144.72))
  } finally {
    people.dispose()
  }
})

test('Umbrellas batch only in rain and a weather change leaves the dry survey reproducible', () => {
  const people = crowd()
  const batches = people.group.children as T.InstancedMesh[]
  const draws = () => batches.filter((m) => m.visible)
  people.update(0)
  assert.equal(draws().length, 4)
  const dry = draws().map((m) => m.instanceMatrix.array.slice(0, m.count * 16))
  people.update(42, undefined, { rain: true, night: false })
  assert.equal(draws().length, 5)
  people.update(0)
  assert.deepEqual(
    draws().map((m) => m.instanceMatrix.array.slice(0, m.count * 16)),
    dry
  )
  const camera = new T.PerspectiveCamera(75, 16 / 9, 0.08, 310)
  camera.position.set(-230, 1.65, 13)
  camera.rotation.y = -Math.PI / 2
  camera.updateMatrixWorld()
  people.update(0, camera)
  assert.ok(people.group.visible)
  const transform = new T.Matrix4()
  for (const mesh of draws())
    for (let i = 0; i < mesh.count; i++) {
      mesh.getMatrixAt(i, transform)
      assert.ok(transform.elements[12] < 100, 'Do not draw the station past the fog in the Cam mirror')
    }
  people.dispose()
})
