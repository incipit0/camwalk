// Check the subset emitted by portableBuilding: a single self-contained GLB,
// with transforms baked into tightly packed floats and indexed triangles.
import assert from 'node:assert/strict'
import { Box3, Vector3 } from 'three'

const vector = (v) => Array.isArray(v) && v.length === 3 && v.every(Number.isFinite)
const unit = (n) => Number.isFinite(n) && n >= 0 && n <= 1

function matches(box, bounds) {
  return ['min', 'max'].every(
    (side) => vector(bounds?.[side]) && box[side].distanceTo(new Vector3(...bounds[side])) < 0.001
  )
}

function ref(list, index, label) {
  assert(Number.isInteger(index) && list?.[index], `Missing ${label} ${index}`)
  return list[index]
}

export function validateBuilding(
  glb,
  { id, layer, name, origin, units, upAxis, bounds, sources, colorSource = 'vertex' }
) {
  assert(/^[wr]\d+(\.\d+)?$/.test(id) && ['core', 'region'].includes(layer) && name?.trim(), 'Invalid building')
  assert(units === 'm' && upAxis === 'Y' && vector(origin), 'Expected Y-up map metres')
  assert(['vertex', 'material'].includes(colorSource), 'Unexpected colour source')
  assert(glb.toString('ascii', 0, 4) === 'glTF' && glb.readUInt32LE(4) === 2, 'Expected GLB 2.0')
  assert.equal(glb.readUInt32LE(8), glb.length, 'Incorrect GLB length')
  let offset = 12
  function chunk(type) {
    const size = glb.readUInt32LE(offset)
    assert.equal(glb.toString('ascii', offset + 4, offset + 8), type, 'Unexpected GLB chunk')
    offset += 8 + size
    assert(size % 4 === 0 && offset <= glb.length, 'Invalid GLB chunk size')
    return glb.subarray(offset - size, offset)
  }
  const g = JSON.parse(chunk('JSON').toString('utf8'))
  const bin = chunk('BIN\0')
  assert(offset === glb.length && g.asset.version === '2.0' && !g.extensionsRequired?.length, 'Unsupported GLB')
  assert.deepEqual(g.buffers, [{ byteLength: bin.length }], 'Expected one embedded buffer')

  function view(index) {
    const { buffer, byteOffset = 0, byteLength, byteStride } = ref(g.bufferViews, index, 'bufferView')
    assert(buffer === 0 && Number.isInteger(byteOffset) && byteOffset >= 0, 'Invalid buffer offset')
    assert(
      Number.isInteger(byteLength) && byteLength > 0 && byteOffset + byteLength <= bin.length,
      'Invalid buffer length'
    )
    return { byteOffset, byteLength, byteStride }
  }
  function read(index, semantic, width, count) {
    const a = ref(g.accessors, index, semantic)
    const { byteOffset, byteLength, byteStride } = view(a.bufferView)
    const Type = width === 1 ? { 5123: Uint16Array, 5125: Uint32Array }[a.componentType] : Float32Array
    assert(Type && (width === 1 || a.componentType === 5126) && !a.sparse && !a.normalized, semantic)
    assert.equal(a.type, width === 1 ? 'SCALAR' : 'VEC' + width, semantic)
    assert(Number.isInteger(a.count) && a.count > 0 && (!count || count === a.count), semantic + ' count')
    const stride = width * Type.BYTES_PER_ELEMENT
    const start = a.byteOffset ?? 0
    assert(
      (byteStride ?? stride) === stride &&
        Number.isInteger(start) &&
        start >= 0 &&
        start + a.count * stride <= byteLength,
      semantic + ' range'
    )
    const data = new Type(bin.buffer, bin.byteOffset + byteOffset + start, a.count * width)
    assert(data.every(Number.isFinite), 'Non-finite ' + semantic)
    return data
  }

  for (const image of g.images ?? []) {
    assert(!('uri' in image), 'External image')
    const { byteOffset, byteLength } = view(image.bufferView)
    const signature = { 'image/png': '89504e470d0a1a0a', 'image/jpeg': 'ffd8ff' }[image.mimeType]
    assert(
      signature &&
        byteLength > 16 &&
        bin.toString('hex', byteOffset, byteOffset + signature.length / 2) === signature,
      'Invalid embedded image'
    )
  }
  for (const texture of g.textures ?? []) {
    ref(g.images, texture.source, 'image')
    if (texture.sampler !== undefined) ref(g.samplers, texture.sampler, 'sampler')
  }
  for (const material of g.materials ?? []) {
    const pbr = material.pbrMetallicRoughness
    assert(pbr && unit(pbr.metallicFactor ?? 1) && unit(pbr.roughnessFactor ?? 1), 'Invalid PBR material')
    if (pbr.baseColorFactor)
      assert(pbr.baseColorFactor.length === 4 && pbr.baseColorFactor.every(unit), 'Invalid base colour')
    for (const [key, value] of Object.entries({ ...material, ...pbr })) {
      if (!key.endsWith('Texture')) continue
      const texture = ref(g.textures, value.index, key)
      assert.equal(value.texCoord ?? 0, 0, 'Missing UV set')
      if (material.name === 'camwalk:matteShade' && key === 'baseColorTexture') {
        assert.equal(colorSource, 'material')
        assert.equal(material.extras?.generated, 'linear ramp')
        const sampler = ref(g.samplers, texture.sampler, 'sampler')
        assert(sampler.magFilter === 9729 && sampler.minFilter === 9729, 'Expected linear filtering')
        const image = ref(g.images, texture.source, 'image')
        const { byteOffset, byteLength } = view(image.bufferView)
        assert(image.mimeType === 'image/png' && byteLength >= 24)
        assert.equal(bin.readUInt32BE(byteOffset + 16), 2)
        assert.equal(bin.readUInt32BE(byteOffset + 20), 2)
      } else if (material.name !== 'camwalk:sign') {
        const credit = material.extras?.credit
        assert(
          credit?.license === 'CC0-1.0' &&
            credit.creator &&
            credit.source?.startsWith('https://polyhaven.com/a/'),
          'Missing material credit for ' + material.name
        )
      }
    }
  }

  const scene = ref(g.scenes, g.scene, 'scene')
  const root = ref(g.nodes, scene.nodes[0], 'root')
  assert.deepEqual(root.extras?.camwalk, { id, layer, origin }, 'GLB placement differs from metadata')
  assert.deepEqual(root.extras?.sources, sources, 'GLB source credits differ from metadata')
  const seen = new Set()
  const box = new Box3()
  const normal = new Vector3()
  let triangles = 0,
    meshes = 0
  function visit(index) {
    const node = ref(g.nodes, index, 'node')
    assert(!seen.has(index), 'Repeated scene node')
    seen.add(index)
    assert(!node.matrix && !node.translation && !node.scale && !node.rotation, 'Unbaked transform')
    for (const child of node.children ?? []) visit(child)
    if (node.mesh === undefined) return
    const mesh = ref(g.meshes, node.mesh, 'mesh')
    meshes++
    for (const p of mesh.primitives) {
      assert.equal(p.mode ?? 4, 4, 'Expected triangles')
      ref(g.materials, p.material, 'material')
      const { POSITION, NORMAL, TEXCOORD_0, COLOR_0 } = p.attributes
      const position = read(POSITION, 'POSITION', 3)
      const count = position.length / 3
      const part = new Box3().setFromArray(position)
      assert(matches(part, g.accessors[POSITION]), 'Incorrect POSITION bounds')
      box.union(part)
      const normals = read(NORMAL, 'NORMAL', 3, count)
      for (let i = 0; i < normals.length; i += 3)
        assert(Math.abs(normal.fromArray(normals, i).lengthSq() - 1) < 0.001, 'Non-unit normal')
      read(TEXCOORD_0, 'TEXCOORD_0', 2, count)
      if (colorSource === 'material') assert.equal(COLOR_0, undefined, 'Unexpected vertex tint')
      else assert(read(COLOR_0, 'COLOR_0', 3, count).every(unit), 'Invalid vertex tint')
      const indices = read(p.indices, 'indices', 1)
      assert(indices.length % 3 === 0 && indices.every((i) => i < count), 'Invalid triangle indices')
      triangles += indices.length / 3
    }
  }
  scene.nodes.forEach(visit)
  const size = box.getSize(new Vector3()).toArray()
  assert(triangles && size.every((d) => d > 0 && d < 500), 'Empty or implausibly sized building')
  assert(box.min.x <= 0 && box.max.x >= 0 && box.min.z <= 0 && box.max.z >= 0, 'Misplaced building')
  assert(matches(box, bounds), 'GLB bounds differ from metadata')
  return { triangles, materials: g.materials.length, meshes }
}
