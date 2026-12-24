import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  Camera,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  PlaneGeometry,
  Scene,
  Texture,
  type Material,
  type WebGLRenderer,
} from 'three'
import {
  clearPreparation,
  prepareArrivalPhoto,
  prepareShader,
  prepareTravel,
  renderStreet,
} from '../../client/src/three/renderStreet'
import { onArrivalFrame } from '../../client/src/three/districtPlan'
import { flintProgram, nightGlow, shopGlass } from '../../client/src/three/materials'

test('The travel shader reserves flint without starting a scan download', () => {
  const placeholder = new Texture()
  const material = flintProgram(placeholder)
  assert.equal(material.customProgramCacheKey(), 'flint-true')
  assert.equal(material.map, placeholder)
  assert.equal(material.normalMap, placeholder)
  assert.equal(material.roughnessMap, placeholder)
  material.dispose()
  placeholder.dispose()
})

test('The travel placeholder compiles the glazed shopfront with the shared lighting uniform', () => {
  const placeholder = new Texture()
  const material = shopGlass(placeholder)
  const shader = {
    uniforms: {},
    vertexShader: '#include <begin_vertex>',
    fragmentShader: '#include <roughnessmap_fragment>\n#include <emissivemap_fragment>',
  } as Parameters<typeof material.onBeforeCompile>[0]
  material.onBeforeCompile(shader, {} as WebGLRenderer)
  assert.equal(material.map, placeholder)
  assert.equal(shader.uniforms.nightGlow, nightGlow)
  assert.match(shader.vertexShader, /elevation=localY/)
  assert.match(shader.fragmentShader, /nightGlow\*glass/)
  material.dispose()
  placeholder.dispose()
})

test('The lift inspects only ready programs and yields before the next one', (t) => {
  let time = 0
  t.mock.method(performance, 'now', () => time)
  let ready = false
  const inspected: number[] = []
  const program = (id: number) => ({
    isReady: () => id !== 0 || ready,
    getUniforms() {
      inspected.push(id)
      time += 3
    },
  })
  const programs = [program(0), program(1), program(2)]
  const renderer = { info: { programs } } as unknown as WebGLRenderer
  prepareTravel(renderer)
  assert.deepEqual(inspected, [1])
  prepareTravel(renderer)
  ready = true
  prepareTravel(renderer)
  prepareTravel(renderer)
  assert.deepEqual(inspected, [1, 2, 0])
  // A restored context can use the same ID with a new program.
  programs.splice(0, programs.length, program(1))
  prepareTravel(renderer)
  assert.deepEqual(inspected, [1, 2, 0, 1])
})

function street(camera = new Camera()) {
  const scene = new Scene()
  const linking = new Set<Material>()
  const batches: number[] = []
  const draws: Mesh[][] = []
  const renderer = {
    compile(root: Group, view: Camera, target: Scene) {
      assert.equal(view, camera)
      assert.equal(target, scene)
      batches.push(root.children.length)
      const materials = new Set<Material>()
      root.traverse((object) => {
        if (object instanceof Mesh) {
          for (const m of [object.material].flat()) materials.add(m)
        }
      })
      return materials
    },
    properties: { get: (m: Material) => ({ currentProgram: { isReady: () => !linking.has(m) } }) },
    render() {
      const drawn: Mesh[] = []
      scene.traverseVisible((object) => {
        if (object instanceof Mesh) drawn.push(object)
      })
      draws.push(drawn)
    },
  }
  function draw() {
    renderStreet(renderer as unknown as WebGLRenderer, scene, camera)
    return draws.at(-1)
  }
  return { scene, linking, batches, draw, renderer }
}

test('Late shaders link in one batch without withholding unrelated elevations or changing parents', () => {
  const { scene, linking, batches, draw } = street()
  const shop = new Group()
  const window = new Mesh(undefined, new MeshBasicMaterial())
  const frame = new Mesh()
  const hidden = new Mesh()
  hidden.visible = false
  shop.add(window, frame, hidden)
  const neighbour = new Mesh()
  scene.add(shop, neighbour)
  prepareShader(scene, shop)
  prepareShader(scene, neighbour)
  linking.add(window.material)
  assert.deepEqual(draw(), [frame, neighbour])
  assert.equal(window.visible, true)
  assert.equal(hidden.visible, false)
  assert.equal(neighbour.parent, scene)
  assert.equal(shop.parent, scene)
  linking.clear()
  assert.deepEqual(draw(), [window, frame, neighbour])
  assert.deepEqual(batches, [2])
})

test('Cancelling late work and losing a context leaves no old compilation requests', () => {
  const { scene, linking, batches, draw } = street()
  const mesh = new Mesh(undefined, new MeshBasicMaterial())
  scene.add(mesh)
  const cancel = prepareShader(scene, mesh)
  cancel()
  assert.deepEqual(draw(), [mesh])
  prepareShader(scene, mesh)
  linking.add(mesh.material)
  assert.deepEqual(draw(), [])
  clearPreparation(scene)
  assert.deepEqual(draw(), [mesh])
  assert.deepEqual(batches, [1])
})

test('A failed render restores the visibility of a pending projection', () => {
  const { scene, linking, draw, renderer } = street()
  const mesh = new Mesh(undefined, new MeshBasicMaterial())
  scene.add(mesh)
  prepareShader(scene, mesh)
  linking.add(mesh.material)
  renderer.render = () => {
    assert.equal(mesh.visible, false)
    throw new Error('lost')
  }
  assert.throws(draw, /lost/)
  assert.equal(mesh.visible, true)
})

test('A released program can leave a batch and a pending material has a finite wait', (t) => {
  const { scene, batches, draw, renderer } = street()
  let now = 100
  t.mock.method(performance, 'now', () => now)
  const waiting = new MeshBasicMaterial()
  const released = new MeshBasicMaterial()
  const shop = new Mesh(undefined, [released, waiting])
  const wall = new Mesh(undefined, released)
  const front = new Group().add(shop, wall)
  scene.add(front)
  prepareShader(scene, front)
  let polls = 0
  t.mock.method(renderer.properties, 'get', (material: Material) => {
    if (material === released) return {}
    polls++
    return { currentProgram: { isReady: () => false } }
  })
  assert.deepEqual(draw(), [wall])
  now += 899
  assert.deepEqual(draw(), [wall])
  now++
  assert.deepEqual(draw(), [shop, wall])
  assert.equal(polls, 2)
  assert.deepEqual(batches, [1])
})

test('Simultaneous first views yield between large photos and after five small ones', () => {
  const { scene, draw, batches } = street()
  const meshes = [2048, 384, 384, 384, 384, 384, 384].map((width) => {
    const map = new Texture()
    map.image = { width, height: width }
    const mesh = new Mesh(undefined, new MeshBasicMaterial({ map }))
    scene.add(mesh)
    prepareShader(scene, mesh)
    return mesh
  })
  assert.deepEqual(draw(), meshes.slice(0, 1))
  assert.deepEqual(draw(), meshes.slice(0, 6))
  assert.deepEqual(draw(), meshes)
  assert.deepEqual(batches, [7])
})

test('Prepare one decoded photograph per lift frame inside the destination view', () => {
  const camera = new PerspectiveCamera(60, 1, 0.1, 310)
  const target = { x: 240, z: 0, yaw: Math.PI / 2 }
  const { scene } = street(camera)
  const group = new Group()
  group.visible = false
  group.position.x = target.x
  scene.add(group)
  const submitted: Texture[] = []
  const gl = {
    initTexture(map: Texture) {
      submitted.push(map)
    },
  } as WebGLRenderer
  function photo(x: number, z = 0) {
    const map = new Texture()
    map.image = { width: 960, height: 640 }
    const mesh = new Mesh(new PlaneGeometry(2, 4), new MeshBasicMaterial({ map }))
    mesh.position.set(x, 0, z)
    group.add(mesh)
    return { map, cancel: prepareShader(scene, mesh) }
  }
  const far = photo(-70)
  const near = photo(-22)
  const aside = photo(-14, 32)
  photo(25)
  photo(-100)
  photo(-3).cancel()
  const pending = photo(-6)
  pending.map.image = null
  const next = () => prepareArrivalPhoto(gl, scene, camera, target)
  next()
  assert.deepEqual(submitted, [near.map])
  next()
  next()
  assert.deepEqual(submitted, [near.map, far.map])
  assert.equal(group.visible, false)
  prepareArrivalPhoto(gl, scene, camera, { ...target, yaw: Math.PI })
  assert.equal(submitted.at(-1), aside.map)
  prepareArrivalPhoto(gl, scene, camera, { ...target })
  assert.equal(submitted.at(-1), near.map)
  clearPreparation(scene)
  next()
  assert.equal(submitted.length, 4)
})

test('A distant frontage leaves slots for nearer windows and catches up on zoom', () => {
  const camera = new PerspectiveCamera(60, 1, 0.1, 310)
  const { scene, draw, batches } = street(camera)
  const windows = [190, 180, 170, 160, 150, 90, 70, 4].map((distance) => {
    const map = new Texture()
    map.image = { width: 384, height: 256 }
    const mesh = new Mesh(new PlaneGeometry(4, 6), new MeshBasicMaterial({ map }))
    mesh.position.z = -distance
    scene.add(mesh)
    prepareShader(scene, mesh)
    return mesh
  })
  assert.deepEqual(draw(), [...windows.slice(0, 2), ...windows.slice(5)])
  assert.ok(windows.every((mesh) => mesh.visible))
  camera.zoom = 4
  camera.updateProjectionMatrix()
  assert.deepEqual(draw(), windows)
  assert.deepEqual(batches, [8])
})

test('Off-camera projections share the first turn budget while the nearby shop draws immediately', () => {
  const camera = new PerspectiveCamera(60, 1, 0.1, 400)
  const { scene, draw, batches } = street(camera)
  const objects = [80, 100, 5].map((z) => {
    const map = new Texture()
    map.image = { width: 1024, height: 1024 }
    const mesh = new Mesh(new PlaneGeometry(3, 3), new MeshBasicMaterial({ map }))
    mesh.position.z = z
    scene.add(mesh)
    prepareShader(scene, mesh)
    return mesh
  })
  // This test renderer records visibility just before frustum culling.
  // Neither of these off-camera calls should consume the first upload.
  assert.deepEqual(draw(), objects)
  assert.deepEqual(draw(), objects)
  camera.rotation.y = Math.PI
  camera.updateMatrixWorld()
  assert.deepEqual(draw(), [objects[0], objects[2]])
  assert.deepEqual(draw(), objects)
  assert.deepEqual(batches, [3])
})

test('Only a linking photo in the near view can defer a landing, within the same deadline', (t) => {
  const camera = new PerspectiveCamera()
  let now = 100
  t.mock.method(performance, 'now', () => now)
  const { scene, draw, linking } = street(camera)
  const mesh = new Mesh(new PlaneGeometry(), new MeshBasicMaterial({ map: new Texture() }))
  mesh.material.map!.image = { width: 120, height: 180 }
  mesh.position.z = -8
  scene.add(mesh)
  prepareShader(scene, mesh)
  linking.add(mesh.material)
  onArrivalFrame(camera, () => {})
  assert.equal(draw(), undefined)
  now += 151
  assert.deepEqual(draw(), [])
  linking.clear()
  now++
  assert.deepEqual(draw(), [mesh])
  onArrivalFrame(camera, () => {})
  mesh.position.z = -50
  linking.add(mesh.material)
  prepareShader(scene, mesh)
  assert.deepEqual(draw(), [])
})

test('A late photograph keeps its first draw budget only while mounted', () => {
  const { scene, draw, batches } = street()
  const add = () => {
    const map = new Texture()
    const mesh = new Mesh(undefined, new MeshBasicMaterial({ map }))
    scene.add(mesh)
    const remove = prepareShader(scene, mesh)
    return { map, mesh, remove }
  }
  const old = add()
  const a = add()
  const b = add()
  draw()
  old.remove()
  scene.remove(old.mesh)
  for (const picture of [old, a, b]) picture.map.image = { width: 1024, height: 1024 }
  assert.deepEqual(draw(), [a.mesh])
  assert.deepEqual(draw(), [a.mesh, b.mesh])
  assert.deepEqual(batches, [3])
})
