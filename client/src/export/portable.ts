import * as T from 'three'
import { faceUVs } from './faceUVs'
import { materialColors } from './materialColors'
import { shadeFinish, shadeRamp } from './materialKit'
import { finish, type Paint } from './materials/finish'
import { windowUV } from './materials/interior'

const copies = (mesh: T.Mesh) => (mesh instanceof T.InstancedMesh ? mesh.count : 1)
const unit = (x: number) => T.MathUtils.clamp(x, 0, 1)

// Bake all shapes sharing one Kit material together. Keeping the source
// vertex indices preserves hard edges, UV seams and smooth cylinder normals.
function bake(meshes: T.Mesh[], source: Paint, surface: ReturnType<typeof finish>) {
  const { material, metres, tint, uvTransform } = surface
  let vertexCount = 0
  let indexCount = 0
  for (const mesh of meshes) {
    const { attributes, index } = mesh.geometry
    vertexCount += attributes.position.count * copies(mesh)
    indexCount += (index ?? attributes.position).count * copies(mesh)
  }
  const positions = new Float32Array(vertexCount * 3)
  const normals = new Float32Array(vertexCount * 3)
  const colors = new Float32Array(vertexCount * 3)
  const uvs = new Float32Array(vertexCount * 2)
  const indices = vertexCount > 65535 ? new Uint32Array(indexCount) : new Uint16Array(indexCount)

  const instance = new T.Matrix4()
  const transform = new T.Matrix4()
  const normalMatrix = new T.Matrix3()
  const point = new T.Vector3()
  const normal = new T.Vector3()
  const edge = new T.Vector3()
  const uv = new T.Vector2()
  const tile = new T.Vector2()
  const repeats =
    !material.map || (material.map.wrapS === T.RepeatWrapping && material.map.wrapT === T.RepeatWrapping)
  const instanceColor = new T.Color()
  const color = new T.Color()
  const glow = source instanceof T.MeshBasicMaterial ? new T.Color(0) : null
  const back = source.side === T.BackSide
  let offset = 0
  let cursor = 0
  for (const mesh of meshes) {
    const geometry = mesh.geometry.attributes.normal ? mesh.geometry : mesh.geometry.clone()
    if (!geometry.attributes.normal) geometry.computeVertexNormals()
    const { index, attributes } = geometry
    const { position } = attributes
    const count = (index ?? position).count
    for (let i = 0; i < copies(mesh); i++) {
      transform.copy(mesh.matrixWorld)
      instanceColor.setScalar(1)
      const project = metres && mesh instanceof T.InstancedMesh
      const pane = surface.room && mesh instanceof T.InstancedMesh
      let section = 0
      if (mesh instanceof T.InstancedMesh) {
        mesh.getMatrixAt(i, instance)
        if (mesh.instanceColor) mesh.getColorAt(i, instanceColor)
        transform.multiply(instance)
        if (project || pane) edge.setFromMatrixScale(instance)
        if (project) {
          const m = instance.elements
          tile
            .set(m[12] + m[14], m[13])
            .applyMatrix3(uvTransform)
            .round()
        }
        if (pane) {
          const m = instance.elements
          const seed = m[12] * 8.568 + m[14] * 3.561
          // Centre the entire pane on the nearest panorama repeat. Keeping
          // the integer shift common to every vertex preserves the crop
          // while retaining half-float precision on the narrow returns.
          section = seed - Math.round(seed)
        }
      }
      normalMatrix.getNormalMatrix(transform)
      const mirrored = transform.determinant() < 0
      const reverse = mirrored !== back
      for (let v = 0; v < position.count; v++) {
        const j = offset + v
        point
          .fromBufferAttribute(position, v)
          .applyMatrix4(transform)
          .toArray(positions, j * 3)
        normal.fromBufferAttribute(attributes.normal, v)
        if (attributes.uv) uv.set(attributes.uv.getX(v), attributes.uv.getY(v))
        else uv.set(0, 0)
        if (pane) {
          // Continue the image around the shallow sides of a Kit box.
          const depth = position.getZ(v) * edge.z
          const x = position.getX(v) * edge.x
          const y = position.getY(v) * edge.y
          windowUV(uv, x, y, section, -normal.x * depth, -normal.y * depth)
        } else if (project) {
          // Match the metre UV shader in three/materials.ts, using the
          // instance axes and map position *before* local recentering.
          const top = Math.abs(normal.y) > 0.8
          const width = top || Math.abs(normal.x) <= Math.abs(normal.z) ? edge.x : edge.z
          const m = instance.elements
          uv.x = (uv.x - 0.5) * width + m[12] + m[14]
          uv.y = (uv.y - 0.5) * (top ? edge.z : edge.y) + m[13]
        }
        uv.applyMatrix3(uvTransform)
        if (project && repeats) uv.sub(tile)
        uv.toArray(uvs, j * 2)
        normal.applyNormalMatrix(normalMatrix)
        // A collapsed triangle still needs a unit normal in a glTF accessor.
        if (!normal.lengthSq()) normal.set(0, 1, 0)
        if (back) normal.negate()
        normal.toArray(normals, j * 3)
        color.copy(instanceColor).multiply(tint)
        if (source.vertexColors && attributes.color) {
          color.r *= attributes.color.getX(v)
          color.g *= attributes.color.getY(v)
          color.b *= attributes.color.getZ(v)
        }
        colors[j * 3] = unit(color.r)
        colors[j * 3 + 1] = unit(color.g)
        colors[j * 3 + 2] = unit(color.b)
        if (glow) glow.add(color)
      }
      for (let k = 0; k < count; k += 3) {
        if (!index && repeats)
          faceUVs(positions, normals, uvs, offset + k, material.map ? uvTransform : undefined)
        const b = k + (reverse ? 2 : 1)
        const c = k + (reverse ? 1 : 2)
        indices[cursor++] = offset + (index ? index.getX(k) : k)
        indices[cursor++] = offset + (index ? index.getX(b) : b)
        indices[cursor++] = offset + (index ? index.getX(c) : c)
      }
      offset += position.count
    }
  }
  const geometry = new T.BufferGeometry()
  geometry.setIndex(new T.BufferAttribute(indices, 1))
  geometry.setAttribute('position', new T.BufferAttribute(positions, 3))
  geometry.setAttribute('normal', new T.BufferAttribute(normals, 3))
  geometry.setAttribute('color', new T.BufferAttribute(colors, 3))
  geometry.setAttribute('uv', new T.BufferAttribute(uvs, 2))
  // Kit's unlit bulbs share one paint. Emission in core glTF is a
  // material factor, so use their mean tint and retain each base colour.
  if (glow && vertexCount) material.emissive.copy(glow).multiplyScalar(0.5 / vertexCount)
  return new T.Mesh(geometry, material)
}

/** Convert an isolated Kit group after Three's asset loads have settled. */
export async function portableBuilding(source: T.Group, splitColors = false) {
  if (typeof document !== 'undefined') await document.fonts.ready
  const root = new T.Group()
  root.name = source.name
  const batches = new Map<Paint, T.Mesh[]>()
  const textures = new Map<string, T.Texture>()
  let ramp: T.DataTexture | undefined
  const warnings = new Set<string>()
  source.updateWorldMatrix(true, true)
  source.traverseVisible((mesh) => {
    if (!(mesh instanceof T.Mesh) || !copies(mesh)) return
    const paint = mesh.material
    if (!(paint instanceof T.MeshStandardMaterial || paint instanceof T.MeshBasicMaterial))
      throw new Error('Expected a single Kit material on ' + mesh.name)
    if (!paint.visible) return
    const batch = batches.get(paint) ?? []
    batch.push(mesh)
    batches.set(paint, batch)
  })
  for (const [paint, meshes] of batches) {
    const surface = finish(paint, meshes[0].userData.sign, textures, warnings)
    if (splitColors && paint.name === shadeFinish && !paint.map) {
      ramp ??= shadeRamp()
      surface.material.map = ramp
      surface.material.userData.generated = 'linear ramp'
    }
    const mesh = bake(meshes, paint, surface)
    for (const part of splitColors ? materialColors(mesh, warnings) : [mesh]) {
      part.name = surface.material.name + '-' + (root.children.length + 1)
      root.add(part)
    }
  }
  if (!root.children.length) throw new Error('No visible building geometry to export')
  return { root, warnings: [...warnings] }
}
