import {
  Frustum,
  Group,
  Matrix4,
  Mesh,
  PerspectiveCamera,
  Points,
  Sphere,
  Texture,
  type Camera,
  type Material,
  type Scene,
  type WebGLRenderer,
} from 'three'
import { finishLamps, updateLamps } from './streetLights'
import { landingRange } from './textureDetail'
import { holdingArrival } from './districtPlan'
import { renderLandscape } from './riverWindow'

// Optional elevations can arrive after the initial compile. Link them with
// the street lighting, without uploading off-screen photos or delaying input.
type Preparation = { materials: Set<Material>; until: number; checked: number }
type Late = Map<Mesh | Group, Preparation | null>
const late = new WeakMap<Scene, Late>()
const projection = new Matrix4()
const frustum = new Frustum()
const bounds = new Sphere()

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
  finishLamps(scene)
}

function linking(mesh: Mesh | Points, work: Preparation) {
  const m = mesh.material
  return Array.isArray(m) ? m.some((item) => work.materials.has(item)) : work.materials.has(m)
}

function photoDistance(mesh: Mesh, camera: PerspectiveCamera) {
  mesh.updateWorldMatrix(true, false)
  if (!frustum.intersectsObject(mesh)) return Infinity
  const sphere = bounds.copy(mesh.geometry.boundingSphere!).applyMatrix4(mesh.matrixWorld)
  return sphere.distanceToPoint(camera.position) / camera.zoom
}

// compile() links hidden meshes. Three still checks the program log and
// discovers uniforms synchronously on first use. Spend a little of the
// lift on ready programs before the first draw submits new geometry.
type LinkedProgram = { isReady?(): boolean; getUniforms?(): unknown }
const inspected = new WeakSet<object>()
export function prepareTravel(gl: WebGLRenderer) {
  const until = performance.now() + 2
  for (const program of gl.info.programs ?? []) {
    if (inspected.has(program)) continue
    const pending: LinkedProgram = program
    if (pending.isReady?.()) {
      program.getUniforms()
      inspected.add(program)
    }
    if (performance.now() >= until) break
  }
}

// The street behind the rising light can already have decoded images.
// Submit one per frame, nearest first. Three skips existing uploads.
// The destination object is new for every journey.
type Landing = { x: number; z: number; yaw: number }
const staged = new WeakMap<Texture, Landing>()
export function prepareArrivalPhoto(gl: WebGLRenderer, scene: Scene, camera: Camera, target: Landing) {
  const queue = late.get(scene)
  if (!queue?.size || !(camera instanceof PerspectiveCamera)) return
  const forwardX = -Math.sin(target.yaw)
  const forwardZ = -Math.cos(target.yaw)
  const slope = 1 / camera.projectionMatrix.elements[0]
  const edge = Math.hypot(1, slope)
  let nearest = landingRange
  let next: Texture | undefined
  for (const mesh of queue.keys()) {
    if (!(mesh instanceof Mesh) || !mesh.visible) continue
    const map = 'map' in mesh.material && mesh.material.map
    if (!(map instanceof Texture) || !map.image || staged.get(map) === target) continue
    // The parent stays hidden until arrival. Include the four metres
    // behind the avatar where the camera can sit, even on a slope.
    mesh.updateWorldMatrix(true, false)
    if (!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere()
    bounds.copy(mesh.geometry.boundingSphere!).applyMatrix4(mesh.matrixWorld)
    const dx = bounds.center.x - target.x
    const dz = bounds.center.z - target.z
    const depth = forwardX * dx + forwardZ * dz + 4
    const side = Math.abs(forwardZ * dx - forwardX * dz)
    if (depth < -bounds.radius || side > slope * depth + edge * bounds.radius) continue
    const distance = Math.hypot(dx, dz) - bounds.radius
    if (distance >= nearest) continue
    nearest = distance
    next = map
  }
  if (next) {
    gl.initTexture(next)
    staged.set(next, target)
  }
}

export function renderStreet(gl: WebGLRenderer, scene: Scene, camera: Camera) {
  updateLamps(gl, scene, camera)
  const queue = late.get(scene)
  if (!queue?.size) {
    renderLandscape(gl, scene, camera)
    return true
  }
  // compile traverses the target scene for lights. Give it a single view
  // of the newly attached subtrees without reparenting their objects.
  let batch: Group | undefined
  for (const [object, work] of queue) if (!work) (batch ??= new Group()).children.push(object)
  const now = performance.now()
  if (batch) {
    const work = { materials: gl.compile(batch, camera, scene), until: now + 900, checked: -1 }
    for (const [object, pending] of queue) if (!pending) queue.set(object, work)
  }
  const hidden: (Mesh | Points)[] = []
  // Several Suspense boundaries can resolve together. Admit a few of
  // these new projections per frame. A single large photo can always pass.
  const perspective = camera instanceof PerspectiveCamera && !gl.xr?.isPresenting
  if (perspective)
    frustum.setFromProjectionMatrix(
      projection.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)
    )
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
          const props = gl.properties.get(material) as { currentProgram?: LinkedProgram }
          const program = props.currentProgram
          if (program?.isReady?.() !== false) {
            // A frontage can mount after the lift. Finish its ready program
            // before geometry uploads force the driver to drain a long queue.
            if (
              program &&
              !inspected.has(program) &&
              holdingArrival(camera, true) &&
              gl.extensions?.has('KHR_parallel_shader_compile')
            ) {
              program.getUniforms?.()
              inspected.add(program)
            }
            work.materials.delete(material)
          }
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
          if ((child instanceof Mesh || child instanceof Points) && linking(child, work)) {
            child.visible = false
            hidden.push(child)
          }
        })
        continue
      }
      let ready = !linking(object, work)
      let photoLimit = 5
      const map = 'map' in object.material && object.material.map
      if (
        map instanceof Texture &&
        perspective &&
        object.visible &&
        map.image &&
        (ready || holdingArrival(camera, true))
      ) {
        const distance = photoDistance(object, camera)
        if (ready && distance === Infinity) continue
        if (distance <= 18) {
          // A cached elevation can still need its shader. Don't expose the
          // bare wall for one frame or wait on downloads and distant photos.
          if (!ready) return false
          queue.delete(object)
          continue
        }
        // Even a thumbnail can take several milliseconds to upload.
        // Leave room for nearer windows when a distant street appears.
        if (distance > 120) photoLimit = 2
      }
      if (ready && map instanceof Texture) {
        // Mounting an elevation behind the camera doesn't upload it. Keep
        // the limit until the turn where Three can actually submit the map.
        if (!map.image || !object.visible) continue
        const { width, height } = map.image
        if (photos && (photos >= photoLimit || pixels + width * height > 1024 ** 2)) ready = false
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
    renderLandscape(gl, scene, camera)
    return true
  } finally {
    for (const object of hidden) object.visible = true
  }
}
