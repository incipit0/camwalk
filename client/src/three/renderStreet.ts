import { Group, Mesh, Texture, type Camera, type Material, type Scene, type WebGLRenderer } from 'three'

// Optional elevations can arrive after the initial compile. Link them with
// the street lighting, without uploading off-screen photos or delaying input.
type Preparation = { materials: Set<Material>; until: number; checked: number }
type Late = Map<Mesh | Group, Preparation | null>
const late = new WeakMap<Scene, Late>()

export function prepareShader(scene: Scene, object: Mesh | Group) {
  const queue: Late = late.get(scene) ?? new Map()
  late.set(scene, queue)
  queue.set(object, null)
  return () => {
    queue.delete(object)
  }
}

export function clearPreparation(scene: Scene) {
  late.get(scene)?.clear()
}

function linking(mesh: Mesh, work: Preparation) {
  const m = mesh.material
  return Array.isArray(m) ? m.some((item) => work.materials.has(item)) : work.materials.has(m)
}

export function renderStreet(gl: WebGLRenderer, scene: Scene, camera: Camera) {
  const queue = late.get(scene)
  if (!queue?.size) return gl.render(scene, camera)
  // compile traverses the target scene for lights. Give it a single view
  // of the newly attached subtrees without reparenting their objects.
  let batch: Group | undefined
  for (const [object, work] of queue) if (!work) (batch ??= new Group()).children.push(object)
  const now = performance.now()
  if (batch) {
    const work = { materials: gl.compile(batch, camera, scene), until: now + 900, checked: -1 }
    for (const [object, pending] of queue) if (!pending) queue.set(object, work)
  }
  const hidden: Mesh[] = []
  // Several Suspense boundaries can resolve together. Admit a few of
  // these new projections per frame. A single large photo can always pass.
  let photos = 0
  let pixels = 0
  try {
    for (const [object, work] of queue) {
      if (!work) continue
      if (work.checked !== now) {
        work.checked = now
        // Match Three's compileAsync check, but stop polling on unmount or
        // context loss. A released material may no longer have a program.
        if (now >= work.until) work.materials.clear()
        for (const material of work.materials) {
          const props = gl.properties.get(material) as { currentProgram?: { isReady?(): boolean } }
          if (props.currentProgram?.isReady?.() !== false) work.materials.delete(material)
        }
      }
      if (object instanceof Group) {
        if (!work.materials.size) {
          queue.delete(object)
          continue
        }
        // A display shader can take longer than the surrounding stonework.
        // Draw every part of the new frontage that already has its program.
        object.traverseVisible((child) => {
          if (child instanceof Mesh && linking(child, work)) {
            child.visible = false
            hidden.push(child)
          }
        })
        continue
      }
      let ready = !linking(object, work)
      const map = 'map' in object.material && object.material.map
      if (ready && map instanceof Texture && map.image) {
        const { width, height } = map.image
        if (photos && (photos >= 5 || pixels + width * height > 1024 ** 2)) ready = false
        else {
          photos++
          pixels += width * height
        }
      }
      if (ready) queue.delete(object)
      else if (object.visible) {
        object.visible = false
        hidden.push(object)
      }
    }
    gl.render(scene, camera)
  } finally {
    for (const object of hidden) object.visible = true
  }
}
