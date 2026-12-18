import * as T from 'three'

// Earth Online checks the linear luminance of dielectric base factors.
// Keep the original for editing and leave the vertex-colour version exact.
function calibrate(material: T.MeshStandardMaterial, warnings: Set<string>) {
  if (material.metalness >= 0.2 || material.name.endsWith(':glass')) return
  const { color } = material
  const luma = 0.2126 * color.r + 0.7152 * color.g + 0.0722 * color.b
  // A white factor preserves the brightness of a textured surface.
  if (luma >= 0.02 && (material.map || luma <= 0.9)) return
  material.userData.originalLinearRGB = color.toArray()
  // Stay inside the limits after the receiving engine rounds to float32.
  if (luma > 0) color.multiplyScalar((luma < 0.02 ? 0.0201 : 0.8999) / luma)
  else color.setScalar(0.0201)
  warnings.add(
    'Some base colours were calibrated for Earth Online. See each material’s extras.originalLinearRGB.'
  )
}

// Some engines use the vertex colour slot for packed UVs. Kit gives each
// triangle a uniform tint, so those consumers can recover the same colours
// from ordinary PBR factors. Keep each part's vertex buffer compact. A
// multi-material geometry would repeat the entire buffer in some importers.
export function materialColors(mesh: T.Mesh<T.BufferGeometry, T.MeshStandardMaterial>, warnings: Set<string>) {
  const { attributes, index } = mesh.geometry
  if (!index) throw new Error('Expected indexed building triangles')
  const color = attributes.color
  type Part = { vertices: number[]; indices: number[] }
  const parts = new Map<string, Part>()
  const owners: Part[] = []
  const local = new Uint32Array(color.count)
  for (let i = 0; i < color.count; i++) {
    const key = color.getX(i) + ',' + color.getY(i) + ',' + color.getZ(i)
    let part = parts.get(key)
    if (!part) {
      part = { vertices: [], indices: [] }
      parts.set(key, part)
    }
    owners[i] = part
    local[i] = part.vertices.length
    part.vertices.push(i)
  }
  for (let i = 0; i < index.count; i += 3) {
    const a = index.getX(i)
    const b = index.getX(i + 1)
    const c = index.getX(i + 2)
    const part = owners[a]
    if (part !== owners[b] || part !== owners[c])
      throw new Error('A colour gradient needs vertex colours. Export without --material-colors.')
    part.indices.push(local[a], local[b], local[c])
  }
  const meshes = []
  for (const { vertices, indices } of parts.values()) {
    if (!indices.length) continue
    const material = mesh.material.clone()
    material.vertexColors = false
    material.color.fromBufferAttribute(color, vertices[0])
    calibrate(material, warnings)
    const geometry = new T.BufferGeometry()
    geometry.setIndex(indices)
    for (const key of ['position', 'normal', 'uv']) {
      const source = attributes[key]
      if (!(source instanceof T.BufferAttribute)) throw new Error('Expected a packed ' + key + ' buffer')
      const result = new T.BufferAttribute(new Float32Array(vertices.length * source.itemSize), source.itemSize)
      for (let i = 0; i < vertices.length; i++) result.copyAt(i, source, vertices[i])
      geometry.setAttribute(key, result)
    }
    meshes.push(new T.Mesh(geometry, material))
  }
  return meshes
}
