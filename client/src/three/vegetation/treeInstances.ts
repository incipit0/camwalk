import * as T from 'three'

// Reuse one set of staging buffers across cells. A mature tree can have
// hundreds of branches and sprays. Copying each transform here lets the next
// one reuse the same Matrix4 and Color without keeping those objects alive.
export class TreeInstances {
  private matrices = new Float32Array()
  private colors = new Float32Array()
  private used = 0

  get count() {
    return this.used
  }

  clear() {
    this.used = 0
  }

  add(matrix: T.Matrix4, color: T.Color) {
    if (this.matrices.length === this.count * 16) {
      const size = Math.max(32, 2 * this.count)
      const matrices = new Float32Array(size * 16)
      const colors = new Float32Array(size * 3)
      matrices.set(this.matrices)
      colors.set(this.colors)
      this.matrices = matrices
      this.colors = colors
    }
    matrix.toArray(this.matrices, this.count * 16)
    color.toArray(this.colors, this.count * 3)
    this.used++
  }

  private copyTo(mesh: T.InstancedMesh, offset: number) {
    mesh.instanceMatrix.array.set(this.matrices.subarray(0, this.count * 16), offset * 16)
    mesh.instanceColor!.array.set(this.colors.subarray(0, this.count * 3), offset * 3)
  }

  mesh(geometry: T.BufferGeometry, material: T.Material, detail?: TreeInstances) {
    // The distant silhouette stays at the front of both instance buffers.
    // Drawing additional foliage nearby only requires changing mesh.count.
    const count = this.count + (detail?.count ?? 0)
    const mesh = new T.InstancedMesh(geometry, material, count)
    mesh.instanceColor = new T.InstancedBufferAttribute(new Float32Array(count * 3), 3)
    this.copyTo(mesh, 0)
    detail?.copyTo(mesh, this.count)
    return mesh
  }
}
