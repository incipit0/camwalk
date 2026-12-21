import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import { terrainHeight } from '@camwalk/shared'
import { build, disposeGroup, Kit, terrain } from '../../client/src/three/kit'
import { releaseSharedTextures } from '../../client/src/three/materials'
import { beginTextureDetail } from '../../client/src/three/textureDetail'

function frustum(camera: T.Camera) {
  camera.updateMatrixWorld()
  return new T.Frustum().setFromProjectionMatrix(
    new T.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
  )
}

test('Opaque Kit batches reuse their shadow material across district disposal', () => {
  const first = build((k) => k.box(0, 1, 0, 1, 2, 1, 'metal:#999'))
  const next = build((k) => {
    k.box(0, 2, 0, 1, 4, 1, '#bbb')
    k.box(0, 1, 1, 1, 1, 0.05, 'plateGlass:#fff')
  })
  const [post] = first.children
  const [pier, pane] = next.children
  assert.ok(post instanceof T.InstancedMesh)
  assert.ok(pier instanceof T.InstancedMesh)
  assert.ok(pane instanceof T.InstancedMesh)
  assert.ok(post.castShadow && pier.castShadow)
  const depth = post.customDepthMaterial
  assert.ok(depth instanceof T.MeshDepthMaterial)
  assert.equal(depth.depthPacking, T.RGBADepthPacking)
  assert.equal(pier.customDepthMaterial, depth)
  assert.equal(pane.customDepthMaterial, undefined)
  let released = 0
  const onRelease = () => released++
  depth.addEventListener('dispose', onRelease)
  try {
    disposeGroup(first)
    assert.equal(released, 0)
    assert.equal(pier.customDepthMaterial, depth)
    depth.map = new T.Texture()
    disposeGroup(next)
    assert.equal(released, 0)
    releaseSharedTextures()
    assert.equal(released, 1)
    assert.equal(depth.map, null)
  } finally {
    depth.removeEventListener('dispose', onRelease)
  }
})

test('Aligned and tilted fittings share a nested façade transform without reusing a previous rotation', () => {
  const turns = [0, -0.4, 0, 0.18, 0]
  const group = build((k) => {
    k.at(-98.8, 1, 71.1, 2.53, () => {
      k.at(4, 2, -3, -0.8, () => {
        for (const turn of turns) k.box(3.5, 2.2, -0.26, 2, 0.5, 0.09, '#c09065', turn)
      })
    })
  })
  const batch = group.children[0]
  assert.ok(batch instanceof T.InstancedMesh)
  const base = new T.Matrix4()
    .makeRotationY(2.53)
    .setPosition(-98.8, 1, 71.1)
    .multiply(new T.Matrix4().makeRotationY(-0.8).setPosition(4, 2, -3))
  turns.forEach((turn, i) => {
    const local = new T.Matrix4()
      .makeRotationX(turn)
      .scale(new T.Vector3(2, 0.5, 0.09))
      .setPosition(3.5, 2.2, -0.26)
    const expected = new Float32Array(local.premultiply(base).elements)
    const actual = batch.instanceMatrix.array.slice(i * 16, i * 16 + 16)
    assert.ok(actual.every((value, index) => value === expected[index]))
  })
  disposeGroup(group)
})

test('Distant street details cull independently for the walk and the shadow map', () => {
  const model = build((k) => {
    for (const x of [-260, 260])
      for (const z of [-160, 160])
        k.at(x, 0, z, 0, () => {
          for (let i = 0; i < 1024; i++)
            k.box((i % 32) - 16, 1, Math.floor(i / 32) - 16, 0.2, 2, 0.2, x < 0 ? '#f00' : '#00f')
        })
  })
  const batches = model.children.map((obj) => {
    assert.ok(obj instanceof T.InstancedMesh)
    return obj
  })
  assert.equal(batches.length, 4)
  const { geometry, material } = batches[0]
  assert.ok(material instanceof T.Material)
  const walk = new T.PerspectiveCamera(75, 16 / 9, 0.08, 310)
  walk.position.set(-260, 1.65, -118)
  const sun = new T.OrthographicCamera(-36, 36, 36, -36, 0.5, 142)
  sun.position.set(266, 36, 208)
  sun.lookAt(260, 3, 160)
  const view = frustum(walk),
    shadow = frustum(sun)
  const matrix = new T.Matrix4(),
    color = new T.Color()
  const positions = new Set<string>()
  let released = 0
  for (const batch of batches) {
    assert.equal(batch.geometry, geometry)
    assert.equal(batch.material, material)
    assert.ok(batch.castShadow && batch.receiveShadow)
    assert.equal(batch.count, 1024)
    for (let i = 0; i < batch.count; i++) {
      batch.getMatrixAt(i, matrix)
      batch.getColorAt(i, color)
      const point = new T.Vector3().setFromMatrixPosition(matrix)
      const { x, z } = point
      positions.add([x, z].join(','))
      assert.equal(color.getHex(), x < 0 ? 0xff0000 : 0x0000ff)
      assert.ok(batch.boundingSphere?.containsPoint(point))
    }
    const center = batch.boundingSphere!.center
    assert.equal(view.intersectsObject(batch), center.x < 0 && center.z < 0)
    assert.equal(shadow.intersectsObject(batch), center.x > 0 && center.z > 0)
    batch.addEventListener('dispose', () => released++)
  }
  assert.equal(positions.size, 4096)
  let geometryDisposals = 0,
    materialDisposals = 0
  geometry.addEventListener('dispose', () => geometryDisposals++)
  material.addEventListener('dispose', () => materialDisposals++)
  disposeGroup(model)
  assert.equal(released, 4)
  assert.equal(geometryDisposals, 1)
  assert.equal(materialDisposals, 1)
})

test('A scaled instance stays visible when its centre falls outside the frustum', () => {
  const model = build((k) => {
    for (const x of [-240, 240]) for (let i = 0; i < 100; i++) k.ball(x, 1, i / 10, 12, 0.2, 0.2, '#fff')
  })
  assert.equal(model.children.length, 2)
  const camera = new T.OrthographicCamera(-2, 2, 2, -2, 0.1, 50)
  camera.position.set(230, 1, 20)
  const view = frustum(camera)
  assert.ok(!view.containsPoint(new T.Vector3(240, 1, 0)))
  const visible = model.children.filter((mesh) => view.intersectsObject(mesh))
  assert.equal(visible.length, 1)
  assert.ok(visible[0] instanceof T.InstancedMesh && visible[0].boundingSphere!.center.x > 0)
  disposeGroup(model)
})

test('Sparse, compact and transparent batches retain a single draw and the original pane order', () => {
  const model = build((k) => {
    for (const x of [-240, 240]) k.box(x, 1, 0, 1, 1, 1, 'metal:#fff')
    for (let i = 0; i < 1024; i++) {
      k.ball(i / 100, 1, 0, 0.2, 0.2, 0.2, '#fff')
      k.box(i % 2 ? -240 : 240, 1, i / 100, 1, 1, 1, 'plateGlass:#fff')
    }
  })
  assert.equal(model.children.length, 3)
  const panes = model.children[2]
  assert.ok(panes instanceof T.InstancedMesh)
  assert.equal(panes.castShadow, false)
  assert.equal(panes.count, 1024)
  const matrix = new T.Matrix4()
  for (let i = 0; i < panes.count; i++) {
    panes.getMatrixAt(i, matrix)
    assert.equal(matrix.elements[12], i % 2 ? -240 : 240)
  }
  disposeGroup(model)
})

test('Tight bounds cull a long railing behind the camera and contain every rotated vertex', () => {
  const model = build((k) => {
    k.box(0, 1, 40, 50, 0.1, 0.1, 'metal:#fff')
    k.at(16, 0, 8, 0.3, () => {
      for (const x of [-7, 1, 23]) {
        k.box(x, 0.4, x * 2, 1, 7, 0.4, '#fff', 1.1, 0.4, 0.3)
        k.cyl(x, 1, 0, 0.8, 0.6, 0.2, '#ff0', 7, -0.3, 0.2)
        k.ball(15, x, -3, 0.3, 1.7, 0.1, '#f00')
      }
    })
  })
  const view = frustum(new T.PerspectiveCamera(75, 16 / 9, 0.08, 310))
  assert.ok(!view.intersectsObject(model.children[0]))
  const matrix = new T.Matrix4()
  const vertex = new T.Vector3()
  for (const batch of model.children) {
    assert.ok(batch instanceof T.InstancedMesh && batch.boundingSphere)
    const position = batch.geometry.attributes.position
    for (let i = 0; i < batch.count; i++) {
      batch.getMatrixAt(i, matrix)
      for (let j = 0; j < position.count; j++) {
        vertex.fromBufferAttribute(position, j).applyMatrix4(matrix)
        assert.ok(batch.boundingSphere.distanceToPoint(vertex) < 1e-6)
      }
    }
  }
  disposeGroup(model)
})

test('Distinct ironwork tapers share one draw with their colour, normals, placement and shadows intact', () => {
  const model = build((k) => {
    k.at(4, 5, 6, 0.4, () => {
      k.cyl(0, 0, 0, 0.5, 1, 2, 'metal:#f00', 8)
      k.cyl(0, 0, 1, 0.5, 1, 2, 'metal:#0f0', 8)
      k.cyl(0, 0, 2, 0.25, 1, 2, 'metal:#00f', 8)
      for (let i = 0; i < 20; i++) k.cyl(i, 0, 10, 1, 1, 2, 'metal:#fff', 8)
    })
  })
  assert.equal(model.children.length, 2)
  const [mesh, repeated] = model.children
  assert.ok(repeated instanceof T.InstancedMesh && repeated.count === 20)
  assert.ok(mesh instanceof T.Mesh && !(mesh instanceof T.InstancedMesh))
  assert.ok(
    mesh.material instanceof T.MeshStandardMaterial && repeated.material instanceof T.MeshStandardMaterial
  )
  assert.ok(mesh.castShadow && mesh.receiveShadow && mesh.material.vertexColors)
  assert.equal(mesh.material.metalness, repeated.material.metalness)
  const g = mesh.geometry
  let offset = 0
  for (const [i, color] of [0xff0000, 0x00ff00, 0x0000ff].entries()) {
    const part = new T.CylinderGeometry(i === 2 ? 0.25 : 0.5, 1, 1, 8)
    const placement = new T.Matrix4().makeRotationY(0.4).setPosition(4, 5, 6)
    part.applyMatrix4(placement.multiply(new T.Matrix4().makeScale(1, 2, 1).setPosition(0, 0, i)))
    for (const key of ['position', 'normal', 'uv']) {
      const src = part.attributes[key]
      const start = offset * src.itemSize
      assert.deepEqual(g.attributes[key].array.slice(start, start + src.array.length), src.array)
    }
    for (let j = 0; j < part.attributes.position.count; j++) {
      const rgb = new T.Color().fromBufferAttribute(g.attributes.color, offset++)
      assert.equal(rgb.getHex(), color)
    }
    part.dispose()
  }
  assert.equal(g.attributes.position.count, offset)
  assert.equal(g.index?.count, 3 * 8 * 4 * 3)
  disposeGroup(model)
})

test('Paving keeps world UVs alongside explicit survey coordinates in the same finish', () => {
  const model = build((k) => {
    k.at(1, 0, 2, 0, () => k.tri([0, 0, 0], [1, 0, 0], [1, 0, 2], '#f00'))
    k.tri([0, 0, 0], [0, 1, 0], [1, 0, 0], '#00f', [
      [1, 2],
      [3, 4],
      [5, 6],
    ])
  })
  const mesh = model.children[0]
  assert.ok(mesh instanceof T.Mesh)
  assert.deepEqual([...mesh.geometry.attributes.uv.array], [1, -2, 2, -2, 2, -4, 1, 2, 3, 4, 5, 6])
  assert.deepEqual(
    [...mesh.geometry.attributes.color.array],
    [1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1]
  )
  disposeGroup(model)
})

test('Growing face buffers preserve kerb precision, winding and exact Three normals', () => {
  const kit = new Kit()
  const positions: number[] = [],
    colors: number[] = [],
    uv: number[] = [],
    kerbs: number[][] = []
  for (let i = 0; i < 137; i++) {
    // Both heights round to the same GPU float, on opposite sides of the kerb limit.
    const x = 122.123456789 + i
    const y = i % 2 ? 0.13 : 0.130000001
    const a: [number, number, number] = [x, y, 0]
    const b: [number, number, number] = [x + 0.13, y + i / 137, 0.212]
    const c: [number, number, number] = i === 0 ? a : [x + 0.91, y, 0]
    const rgb = i % 2 ? [1, 0, 0] : [0, 0, 1]
    kit.tri(a, b, c, i % 2 ? 'metal:#f00' : 'metal:#00f', [
      [i, 0],
      [i, 1],
      [i + 1, 1],
    ])
    if (i % 2) kerbs.push([x, 0, x + 0.91, 0])
    positions.push(...a, ...b, ...c)
    colors.push(...rgb, ...rgb, ...rgb)
    uv.push(i, 0, i, 1, i + 1, 1)
  }
  assert.deepEqual([...kit.kerbs()], kerbs)
  const group = kit.finish()
  const mesh = group.children[0]
  assert.ok(mesh instanceof T.Mesh)
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geometry.computeVertexNormals()
  assert.deepEqual(mesh.geometry.attributes.position.array, geometry.attributes.position.array)
  assert.deepEqual(mesh.geometry.attributes.normal.array, geometry.attributes.normal.array)
  assert.deepEqual(mesh.geometry.attributes.color.array, new Float32Array(colors))
  assert.deepEqual(mesh.geometry.attributes.uv.array, new Float32Array(uv))
  geometry.dispose()
  disposeGroup(group)
})

test('Live plain Kit triangles keep their geometry and pack only the attributes read in the walk', (t) => {
  const make = (scope: 'district' | 'building' = 'district') => {
    const kit = new Kit(scope)
    for (const tint of ['#725232', 'metal:#a67753', '!#ffa623', 'glass:#783424']) {
      kit.tri([1, 2, 3], [4, 2, 8], [0, 1, 2], tint, [
        [2, 1],
        [3, 4],
        [8, 7],
      ])
    }
    const model = kit.finish()
    t.after(() => disposeGroup(model))
    return model.children.map((object) => {
      assert.ok(object instanceof T.Mesh)
      return object
    })
  }
  const full = make()
  t.after(beginTextureDetail())
  const live = make()
  const exported = make('building')
  for (const [i, mesh] of live.entries()) {
    const source = full[i].geometry.attributes
    const data = mesh.geometry.attributes
    assert.deepEqual(data.position.array, source.position.array)
    for (const key of ['position', 'normal', 'color', 'uv']) {
      assert.deepEqual(exported[i].geometry.attributes[key].array, source[key].array)
      if (i === 3) assert.deepEqual(data[key].array, source[key].array)
    }
    if (i === 3) continue
    assert.equal(
      Object.values(mesh.material).some((p) => p instanceof T.Texture),
      false
    )
    assert.equal(mesh.material.onBeforeCompile, T.Material.prototype.onBeforeCompile)
    assert.equal(data.uv, undefined)
    assert.ok(data.normal.normalized && data.normal.array instanceof Int16Array)
    assert.ok(data.color.normalized && data.color.array instanceof Uint16Array)
    for (const [key, scale] of [
      ['normal', 32767],
      ['color', 65535],
    ] as const) {
      for (let j = 0; j < source[key].array.length; j++) {
        assert.ok(Math.abs(data[key].array[j] / scale - source[key].array[j]) <= 0.5 / scale + 1e-7)
      }
    }
  }
})

test('The Jesus Lane centre dash follows the asphalt over the survey fold at Park Street', (t) => {
  t.mock.method(T.TextureLoader.prototype, 'load', () => new T.Texture())
  const yaw = Math.atan2(-11.21, -13.35)
  const group = build((k) => {
    terrain(k, () =>
      k.at(201.57, -0.008, -484.54, yaw, () => {
        k.box(0.91, 0.005, 0, 1.94, 0.002, 0.091, 'marking:#dfddd3')
        // The small vertical restriction ticks on the kerb are still solid.
        k.box(0.075, 0.019, 2.97, 0.065, 0.037, 0.01, 'marking:#d1b467')
      })
    )
  })
  t.after(() => disposeGroup(group))
  group.updateMatrixWorld()
  const ray = new T.Raycaster(new T.Vector3(), new T.Vector3(0, -1, 0))
  for (let i = 0; i < 37; i++) {
    const x = 201.57 + 0.05 * i * Math.cos(yaw),
      z = -484.54 - 0.05 * i * Math.sin(yaw)
    const ground = terrainHeight(x, z)
    ray.ray.origin.set(x, ground + 1, z)
    const [dash] = ray.intersectObject(group)
    assert.ok(dash && Math.abs(dash.point.y - ground + 0.002) < 0.00001)
  }
  const tick = group.children.find((obj) => obj instanceof T.InstancedMesh)
  assert.equal(tick?.count, 1)
})

test('Rigid triangles shade shared materials per corner, in full and compact batches', (t) => {
  t.after(beginTextureDetail())
  const shade = (k: Kit) => k.tri([0, 0, 0], [1, 0, 0], [0, 1, 0], '#f1ac65', undefined, [0.2, 0.7, 1])
  const tint = new T.Color('#f1ac65')
  for (const k of [new Kit(), new Kit('building')]) {
    shade(k)
    k.tri([1, 0, 0], [1, 1, 0], [0, 1, 0], '#f1ac65')
    const model = k.finish()
    t.after(() => disposeGroup(model))
    assert.equal(model.children.length, 1)
    const mesh = model.children[0]
    assert.ok(mesh instanceof T.Mesh)
    const color = mesh.geometry.getAttribute('color')
    assert.equal(color.normalized, k.scope === 'district')
    for (const [i, scale] of [0.2, 0.7, 1, 1, 1, 1].entries()) {
      const rgb = new T.Color().fromBufferAttribute(color, i)
      assert.ok(Math.abs(rgb.r - tint.r * scale) < 0.00001)
      assert.ok(Math.abs(rgb.g - tint.g * scale) < 0.00001)
      assert.ok(Math.abs(rgb.b - tint.b * scale) < 0.00001)
    }
  }
  const city = new Kit()
  assert.throws(() => terrain(city, () => shade(city)), /uniform triangle tint/)
})

test('Opposite kerb ramps retain their area without a collapsed triangle at either tip', (t) => {
  const group = build((k) => {
    terrain(k, () => {
      const at = (x: number, h = 0): [number, number, number] => [x, h, -1002.25]
      k.groundWall(at(0), at(0), at(12, 0.1), at(12), '#888')
      k.groundWall(at(12), at(12, 0.1), at(24), at(24), '#888')
    })
  })
  t.after(() => disposeGroup(group))
  const mesh = group.children[0]
  assert.ok(mesh instanceof T.Mesh)
  const { index, attributes } = mesh.geometry
  assert.ok(index)
  const triangle = new T.Triangle()
  let area = 0
  for (let i = 0; i < index.count; i += 3) {
    triangle.setFromAttributeAndIndices(
      attributes.position,
      index.getX(i),
      index.getX(i + 1),
      index.getX(i + 2)
    )
    assert.ok(triangle.getArea() > 0)
    area += triangle.getArea()
  }
  assert.ok(Math.abs(area - 1.2) < 0.0001)
})

test('Discarded imports release textures once across slots and meshes, preserving shared maps', () => {
  const color = new T.Texture()
  const details = new T.Texture()
  const shared = new T.Texture()
  shared.userData.shared = true
  const glass = new T.MeshStandardMaterial({ map: color, normalMap: details, roughnessMap: details })
  const trim = new T.MeshStandardMaterial({ map: shared, metalnessMap: details })
  const geometry = new T.BoxGeometry()
  const root = new T.Group().add(new T.Mesh(geometry, [glass, trim]), new T.Mesh(geometry, glass))
  const disposed: string[] = []
  for (const [name, item] of Object.entries({ color, details, shared, glass, trim, geometry })) {
    item.addEventListener('dispose', () => disposed.push(name))
  }
  disposeGroup(root, 'imported')
  assert.deepEqual(disposed.sort(), ['color', 'details', 'geometry', 'glass', 'trim'])
  shared.dispose()
})
