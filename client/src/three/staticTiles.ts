import * as T from 'three'

// For static, shadow-receiving tiles. WebGLRenderer updates an LOD before
// visiting its children, once for the street camera and again for the Cam.
// The reflector replaces the projection's depth planes to clip against the
// water. Reapply camera.far in view space so fully fogged tiles stay culled.
export class StaticTiles extends T.LOD {
  private readonly clip = new T.Matrix4()
  private readonly view = new T.Frustum()
  private readonly boxes = new WeakMap<T.Object3D, T.Box3>()

  override update(camera: T.Camera) {
    if (!(camera instanceof T.PerspectiveCamera) || camera instanceof T.ArrayCamera) {
      for (const child of this.children) child.visible = true
      return
    }
    this.view.setFromProjectionMatrix(
      this.clip.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    )
    const e = camera.matrixWorldInverse.elements
    this.view.planes[4].setComponents(e[2], e[6], e[10], e[14] + camera.far)
    for (const child of this.children) {
      let box = this.boxes.get(child)
      if (!box) {
        box = new T.Box3().setFromObject(child)
        this.boxes.set(child, box)
      }
      child.visible = this.view.intersectsBox(box)
    }
  }

  // LOD.copy normally clones only mutually exclusive levels. Here every
  // child is an ordinary tile, including those hidden in the last pass.
  override copy(source: this, recursive = true) {
    super.copy(source, false)
    if (recursive) {
      for (const child of source.children) {
        const tile = child.clone()
        tile.visible = true
        this.add(tile)
      }
    }
    return this
  }
}
