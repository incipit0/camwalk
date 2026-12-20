import assert from 'node:assert/strict'
import { test } from 'node:test'
import * as T from 'three'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'
import { faceUVs } from '../../client/src/export/faceUVs'
import { MaterialKit } from '../../client/src/export/materialKit'
import { portableBuilding } from '../../client/src/export/portable'
import { windowUV } from '../../client/src/export/materials/interior'
import { Kit } from '../../client/src/three/kit'

const { validateBuilding } = await import(new URL('../../tools/export/validate.mjs', import.meta.url).href)

test('shop panorama seams interpolate past the edge and unlisted photos stay out of a GLB', async () => {
  const uv = new T.Vector2()
  windowUV(uv, 0, 0, 0.99)
  assert.deepEqual(uv.toArray(), [0.99, 0.48])
  windowUV(uv, 1, 1, 0.99)
  assert.ok(uv.x > 1 && uv.y > 0.48)

  const source = new T.Group()
  const paint = new T.MeshStandardMaterial({ map: new T.Texture(), name: 'localPhoto' })
  source.add(new T.Mesh(new T.BoxGeometry(), paint))
  const { root, warnings } = await portableBuilding(source)
  const [mesh] = root.children
  assert.ok(mesh instanceof T.Mesh)
  assert.equal(mesh.material.map, null)
  assert.equal(warnings.length, 1)
})

test('the Petty Cury display keeps the same panorama crop and distinct sides at half precision', async () => {
  // The 11 m window at 30–31 Petty Cury is just 4 cm deep.
  const map = new T.Texture()
  map.image = { width: 1024, height: 512 }
  const paint = new T.MeshStandardMaterial({ map, name: 'shopWindow' })
  const pane = new T.InstancedMesh(new T.BoxGeometry(), paint, 1)
  const seed = 0.789804 + Math.atan2(5.535, 2.75) / (2 * Math.PI)
  pane.setMatrixAt(0, new T.Matrix4().makeScale(11.03, 3.251, 0.04).setPosition(seed / 8.568, 0, 0))
  const [window] = (await portableBuilding(new T.Group().add(pane))).root.children
  assert.ok(window instanceof T.Mesh)
  const uv = window.geometry.attributes.uv
  const u = uv.getX(4)
  const v = uv.getX(5)
  const edge = seed - Math.atan2(11.03 / 2, 2.75) / (2 * Math.PI)
  assert.ok(Math.abs((u + v) / 2 + 1 - edge) < 1e-6)
  assert.equal(v - u, 1 / 1024)
  assert.notEqual(T.DataUtils.toHalfFloat(u), T.DataUtils.toHalfFloat(v))
  const front = uv.getX(16)
  assert.ok(Math.abs(front - (u + v) / 2) < 1e-6)
})

test('plain returns get usable UVs while authored UVs and glass tags survive export', async () => {
  const source = new T.Group()
  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute([1, 0, 0, 1, 0, 2, 1, 3, 2], 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute([1, 0, 1, 0, 1, 3], 2))
  const glass = new T.MeshStandardMaterial({ name: 'plateGlass', transparent: true, depthWrite: false })
  source.add(new T.Mesh(geometry, glass))
  const [repaired] = (await portableBuilding(source)).root.children
  assert.ok(repaired instanceof T.Mesh)
  assert.equal(repaired.material.name, 'camwalk:plateGlass:glass')
  assert.equal(repaired.material.opacity, 0.15)
  assert.deepEqual([...repaired.geometry.attributes.uv.array], [0, 0, 2, 0, 2, 3])
  const uv = [1, 4, 1, 7, 8, 7]
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  const [preserved] = (await portableBuilding(source)).root.children
  assert.ok(preserved instanceof T.Mesh)
  assert.deepEqual([...preserved.geometry.attributes.uv.array], uv)
})

test('distant metre projections keep their texture phase and small details when packed to half floats', async () => {
  const paint = new T.MeshStandardMaterial()
  paint.customProgramCacheKey = () => 'cambridge-metre-uv'
  const instance = new T.InstancedMesh(new T.BoxGeometry(), paint, 1)
  instance.setMatrixAt(0, new T.Matrix4().makeScale(0.125, 0.25, 0.125).setPosition(1200.125, 12.5, 200))
  const group = new T.Group().add(instance)
  const [box] = (await portableBuilding(group)).root.children
  assert.ok(box instanceof T.Mesh)
  const uv = box.geometry.attributes.uv
  const half = (n: number) => T.DataUtils.fromHalfFloat(T.DataUtils.toHalfFloat(n))
  assert.deepEqual([half(uv.getX(0)), half(uv.getX(1))], [0.0625, 0.1875])

  const geometry = new T.BufferGeometry()
  geometry.setAttribute('position', new T.Float32BufferAttribute([0, 0, 0, 3, 0, 0, 0, 0, 2], 3))
  geometry.setAttribute('uv', new T.Float32BufferAttribute([1200.25, -900, 1203.25, -900, 1200.25, -898], 2))
  const [face] = (await portableBuilding(new T.Group().add(new T.Mesh(geometry, paint)))).root.children
  assert.ok(face instanceof T.Mesh)
  const local = face.geometry.attributes.uv
  assert.equal(local.getX(1) - local.getX(0), 3)
  assert.equal(local.getY(2) - local.getY(0), 2)
  assert.equal(local.getX(0) + 1202, 1200.25)
})

test('stone returns and clipped roof edges survive half-float packing without wrapping a single corner', () => {
  const points = new Float32Array([0, 0, 0, 0, 0, 0.6, 0, 0.9, 0.6])
  const normal = new Float32Array([1, 0, 0])
  const uv = new Float32Array([1, 0, 1, 0, 1, 0.3])
  const map = new T.Matrix3().makeScale(1 / 3, 1 / 3)
  faceUVs(points, normal, uv, 0, map)
  assert.ok(Math.abs(uv[2] - uv[0] - 0.2) < 1e-6 && Math.abs(uv[5] - uv[1] - 0.3) < 1e-6)

  // Two points fall into the same packed pixel. The triangle has a
  // nonzero signed area in the source and must retain that orientation.
  const tiny = new Float32Array([0.2, 0.4, 0.4, 0.3, 0.2, 0.400001])
  const before = tiny.slice()
  faceUVs(points, normal, tiny, 0, map)
  const packed = tiny.map((n) => T.DataUtils.fromHalfFloat(T.DataUtils.toHalfFloat(n)))
  const [u, v, x, y, a, b] = packed
  assert.ok((x - u) * (b - v) - (y - v) * (a - u) > 0)
  assert.ok(tiny.every((n, i) => Math.abs(n - before[i]) < 1 / 1024))
})

test('material-only export separates flat tints, reindexes geometry and refuses lossy gradients', async () => {
  const mesh = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshStandardMaterial(), 3)
  const source = new T.Group().add(mesh)
  for (let i = 0; i < 3; i++) {
    mesh.setMatrixAt(i, new T.Matrix4().makeTranslation(2 * i, 0, 0))
    mesh.setColorAt(i, new T.Color(i % 2, 0.5, 1))
  }
  const { root } = await portableBuilding(source, true)
  assert.equal(root.children.length, 2)
  for (const [i, part] of root.children.entries()) {
    assert.ok(part instanceof T.Mesh)
    assert.deepEqual(part.material.color.toArray(), [i, 0.5, 1])
    assert.equal(part.geometry.attributes.color, undefined)
    assert.equal(part.geometry.attributes.position.count, 24 * (2 - i))
    assert.equal(part.geometry.index.count, 36 * (2 - i))
    assert.ok(part.geometry.index.array.every((j: number) => j < part.geometry.attributes.position.count))
    assert.equal(new T.Box3().setFromObject(part).max.x, 4.5 - 2 * i)
  }
  mesh.material.vertexColors = true
  const color = new T.BufferAttribute(new Float32Array(24 * 3).fill(1), 3)
  mesh.geometry.setAttribute('color', color)
  color.setXYZ(0, 0, 0, 0)
  await assert.rejects(portableBuilding(source, true), /gradient/)
})

test('Material-only Kit paint preserves scalar shading on one shared ramp', async () => {
  const draw = (kit: Kit) => {
    kit.tri([0, 0, 0], [1, 0, 0], [0, 1, 0], '#f1ac65', undefined, [0.2, 0.2, 1])
    kit.tri([1, 0, 0], [1, 1, 0], [0, 1, 0], '#ccba98', undefined, [1, 0.53, 0])
    return kit.finish()
  }
  const [plain] = (await portableBuilding(draw(new Kit('building')))).root.children
  assert(plain instanceof T.Mesh && !plain.material.map)
  const { root } = await portableBuilding(draw(new MaterialKit()), true)
  assert.equal(root.children.length, 2)
  const maps = new Set()
  for (const [face, part] of root.children.entries()) {
    assert(part instanceof T.Mesh)
    const { map, color } = part.material
    assert(map instanceof T.DataTexture)
    maps.add(map)
    assert.equal(map.magFilter, T.LinearFilter)
    assert.equal(map.minFilter, T.LinearFilter)
    assert.equal(map.generateMipmaps, false)
    const row = [0, 0, 0, 255, 255, 255, 255, 255]
    assert.deepEqual(map.image.data, new Uint8Array([...row, ...row]))
    assert.equal(part.geometry.attributes.color, undefined)
    assert.equal(part.geometry.index.count, 3)
    const { uv } = part.geometry.attributes
    for (let i = 0; i < 3; i++) {
      const u = uv.getX(i)
      assert(u >= 0.25 && u <= 0.75)
      const sample = color.clone().multiplyScalar(2 * u - 0.5)
      const expected = new T.Color().fromBufferAttribute(plain.geometry.attributes.color, face * 3 + i)
      assert(Math.abs(sample.r - expected.r) < 1e-6)
      assert(Math.abs(sample.g - expected.g) < 1e-6)
      assert(Math.abs(sample.b - expected.b) < 1e-6)
    }
  }
  assert.equal(maps.size, 1)
  const textured = new MaterialKit()
  const uv: [number, number][] = [
    [0, 0],
    [1, 0],
    [0, 1],
  ]
  textured.tri([0, 0, 0], [1, 0, 0], [0, 1, 0], '#f1ac65', uv, [0.2, 0.2, 1])
  await assert.rejects(portableBuilding(textured.finish(), true), /gradient/)
})

test('engine material calibration records the original paint without changing the Blender copy', async () => {
  const source = new T.Group()
  const paint = new T.MeshStandardMaterial({ color: 0x000000 })
  source.add(new T.Mesh(new T.BoxGeometry(), paint))
  const { root, warnings } = await portableBuilding(source, true)
  const [part] = root.children
  assert.ok(part instanceof T.Mesh)
  assert.deepEqual(part.material.userData.originalLinearRGB, [0, 0, 0])
  assert.equal(part.material.color.r, 0.0201)
  assert.equal(warnings.length, 1)
  const [original] = (await portableBuilding(source)).root.children
  assert.ok(original instanceof T.Mesh)
  assert.equal(original.geometry.attributes.color.getX(0), 0)
})

test('A standalone GLB retains its full map ID, local geometry and vertex attributes', async (t) => {
  // GLTFExporter reads the binary blob through the browser FileReader API.
  if (typeof FileReader === 'undefined') {
    class Reader {
      result?: ArrayBuffer
      onloadend?: () => void
      async readAsArrayBuffer(blob: Blob) {
        this.result = await blob.arrayBuffer()
        this.onloadend?.()
      }
    }
    Object.assign(globalThis, { FileReader: Reader })
    t.after(() => {
      Reflect.deleteProperty(globalThis, 'FileReader')
    })
  }

  // Only the placement moves vertically. The baked mesh stays at its
  // authored local floor even for a site well above the river.
  const placement = { id: 'r123.2', layer: 'region', origin: [1200, 7.125, -300] }
  const bounds = { min: [-3, 0, -3], max: [3, 8, 3] }
  const info = { ...placement, name: 'Example', units: 'm', upAxis: 'Y', bounds }
  const source = new T.Group()
  source.position.set(-1200, 0, 300)
  const row = new T.Group()
  row.position.set(1200, 4, -300)
  source.add(row)
  const box = new T.BoxGeometry(2, 8, 6)
  const vertices = box.attributes.position.count
  box.setAttribute('color', new T.BufferAttribute(new Float32Array(vertices * 3).fill(0.5), 3))
  const paint = new T.MeshStandardMaterial({ vertexColors: true, color: new T.Color(1, 0.5, 1) })
  const pair = new T.InstancedMesh(box, paint, 2)
  pair.setMatrixAt(0, new T.Matrix4().makeTranslation(-2, 0, 0))
  pair.setMatrixAt(1, new T.Matrix4().makeScale(-1, 1, 1).setPosition(2, 0, 0))
  pair.setColorAt(0, new T.Color(0.5, 1, 1))
  pair.setColorAt(1, new T.Color(1, 1, 0.5))
  row.add(pair, new T.Mesh(box, paint))

  const { root, warnings } = await portableBuilding(source)
  assert.deepEqual(warnings, [])
  assert.equal(root.children.length, 1)
  const [mesh] = root.children
  assert(mesh instanceof T.Mesh && !(mesh instanceof T.InstancedMesh))
  const { color } = mesh.geometry.attributes
  const tint = (i: number) => new T.Color().fromBufferAttribute(color, i * vertices).toArray()
  assert.deepEqual(
    [tint(0), tint(1), tint(2)],
    [
      [0.25, 0.25, 0.5],
      [0.5, 0.25, 0.25],
      [0.5, 0.25, 0.5],
    ]
  )
  // Preserve outward winding when the second instance is mirrored.
  assert.equal(mesh.geometry.index.getX(box.index!.count + 1), vertices + box.index!.getX(2))
  root.userData.camwalk = placement
  const glb = Buffer.from((await new GLTFExporter().parseAsync(root, { binary: true })) as ArrayBuffer)
  assert.deepEqual(validateBuilding(glb, info), { triangles: 36, materials: 1, meshes: 1 })
  assert.throws(() => validateBuilding(glb.subarray(0, -4), info), /length/)
  assert.throws(() => validateBuilding(glb, { ...info, id: 'r123' }), /placement/)
  assert.throws(() => validateBuilding(glb, { ...info, origin: [1200, 0, -300] }), /placement/)
  assert.throws(() => validateBuilding(glb, { ...info, origin: [1200, NaN, -300] }), /metres/)
  assert.throws(() => validateBuilding(glb, { ...info, units: 'cm' }), /metres/)
  assert.throws(() => validateBuilding(glb, { ...info, bounds: { ...bounds, max: [3, 9, 3] } }), /bounds/)

  // Mutate actual binary data while leaving the serialized accessor min/max unchanged.
  const end = 20 + glb.readUInt32LE(12)
  const g = JSON.parse(glb.toString('utf8', 20, end))
  const { attributes, indices } = g.meshes[0].primitives[0]
  function corrupt(index: number, value: number) {
    const copy = Buffer.from(glb)
    const a = g.accessors[index]
    const offset = end + 8 + g.bufferViews[a.bufferView].byteOffset + (a.byteOffset ?? 0)
    if (index === indices) copy.writeUInt16LE(value, offset)
    else copy.writeFloatLE(value, offset)
    return () => validateBuilding(copy, info)
  }
  assert.throws(corrupt(indices, 65535), /indices/)
  assert.throws(corrupt(attributes.POSITION, NaN), /POSITION/)
  assert.throws(corrupt(attributes.NORMAL, 42), /normal/)
  assert.throws(corrupt(attributes.TEXCOORD_0, Infinity), /TEXCOORD_0/)
  assert.throws(corrupt(attributes.COLOR_0, -1), /tint/)
})
