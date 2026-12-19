import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import { clearPreparation, prepareShader, renderStreet } from '../../client/src/three/renderStreet'
import { prepareLamps, updateLamps } from '../../client/src/three/streetLights'

function street(count: number, parallel = true) {
  const scene = new T.Scene()
  scene.fog = new T.Fog(0xffffff, 28, 166)
  scene.environment = new T.Texture()
  const camera = new T.Camera()
  const sun = new T.DirectionalLight()
  sun.castShadow = true
  const lamps = new T.Group().add(new T.PointLight(), new T.PointLight(), new T.PointLight())
  lamps.visible = false
  scene.add(sun, lamps)
  const models = Array.from({ length: count }, () => new T.Mesh())
  const properties = new Map(models.map((m) => [m.material, { needsLights: true, currentProgram: {} }]))
  scene.add(...models, new T.Mesh(), new T.Mesh(undefined, models[0].material))
  const programs: { ready: boolean; isReady(): boolean }[] = []
  const batches: T.Object3D[][] = []
  const renderer = {
    info: { programs },
    extensions: { has: (name: string) => parallel && name === 'KHR_parallel_shader_compile' },
    properties: { get: (m: T.Material) => properties.get(m) ?? { needsLights: false } },
    compile(batch: T.Group, view: T.Camera, target: T.Scene) {
      assert.equal(view, camera)
      assert.notEqual(target, scene)
      assert.equal(target.environment, scene.environment)
      assert.equal(target.fog, scene.fog)
      assert.equal(target.children.includes(sun), true)
      assert.equal(target.children.filter((o) => o instanceof T.PointLight).length, lamps.visible ? 0 : 3)
      for (const object of batch.children) {
        assert.equal(object.parent, scene)
        programs.push({
          ready: !parallel,
          isReady() {
            return this.ready
          },
        })
      }
      batches.push(batch.children)
    },
  } as unknown as T.WebGLRenderer
  return { scene, lamps, models, programs, batches, update: () => updateLamps(renderer, scene, camera) }
}

test('Lighting stages distinct lit programs with the old lamp count still in use', () => {
  const { scene, lamps, models, programs, batches, update } = street(9)
  models[7].visible = false
  const cancel = prepareLamps(scene, lamps, true)
  update()
  update()
  update()
  assert.deepEqual(
    batches.map((b) => b.length),
    [3, 3]
  )
  assert.equal(lamps.visible, false)
  assert.equal(lamps.children[0].parent, lamps)
  scene.remove(models[8])
  programs[0].isReady = () => assert.fail('Polled a program released on travel')
  programs.shift()
  programs[0].ready = true
  update()
  assert.deepEqual(batches[2], [models[6], models[7]])
  assert.equal(lamps.visible, false)
  for (const p of programs) p.ready = true
  update()
  assert.equal(lamps.visible, true)
  cancel?.()
  prepareLamps(scene, lamps, false)
  update()
  clearPreparation(scene)
  assert.equal(lamps.visible, false)
  update()
  assert.equal(batches.length, 4)
})

test('Drivers without parallel compilation prepare one lighting variant per frame', () => {
  const { scene, lamps, batches, update } = street(3, false)
  prepareLamps(scene, lamps, true)
  for (let i = 1; i <= 3; i++) {
    update()
    assert.equal(batches.length, i)
    assert.equal(batches[i - 1].length, 1)
    assert.equal(lamps.visible, false)
  }
  update()
  assert.equal(lamps.visible, true)
})

test('A quick reversal abandons pending lights and a timed out link cannot block the switch', (t) => {
  let now = 0
  t.mock.method(performance, 'now', () => now)
  const { scene, lamps, batches, update } = street(1)
  const cancel = prepareLamps(scene, lamps, true)
  update()
  cancel?.()
  assert.equal(prepareLamps(scene, lamps, false), undefined)
  update()
  assert.equal(lamps.visible, false)
  assert.equal(batches.length, 1)
  prepareLamps(scene, lamps, true)
  update()
  now += 5000
  update()
  assert.equal(lamps.visible, true)
  assert.equal(batches.length, 2)
})

test('A sky group can stage its point materials independently without hiding the ready stars', () => {
  const scene = new T.Scene()
  const camera = new T.Camera()
  const stars = new T.Points()
  const halos = new T.Points()
  const sky = new T.Group().add(stars, halos)
  scene.add(sky)
  let ready = false
  const draws: boolean[][] = []
  const renderer = {
    compile: () => new Set([stars.material, halos.material]),
    properties: {
      get: (m: T.Material) => ({ currentProgram: { isReady: () => ready || m === stars.material } }),
    },
    render: () => draws.push([stars.visible, halos.visible]),
  } as unknown as T.WebGLRenderer
  prepareShader(scene, sky)
  renderStreet(renderer, scene, camera)
  assert.equal(halos.visible, true)
  ready = true
  renderStreet(renderer, scene, camera)
  assert.deepEqual(draws, [
    [true, false],
    [true, true],
  ])
})
