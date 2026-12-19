import { Group, Light, Mesh, Scene, type Camera, type Material, type WebGLRenderer } from 'three'

// The number of lights is part of Three's program key. A first night
// switch can otherwise compile the whole street one shader at a time.
type Change = {
  lamps: Group
  night: boolean
  until: number
  seen: Set<object>
  pending: Set<object>
  lighting: Scene
}
const changes = new WeakMap<Scene, Change>()

export function prepareLamps(scene: Scene, lamps: Group, night: boolean) {
  if (lamps.visible === night) return
  const change: Change = {
    lamps,
    night,
    until: performance.now() + 4500,
    seen: new Set(),
    pending: new Set(),
    lighting: new Scene(),
  }
  changes.set(scene, change)
  return () => {
    if (changes.get(scene) === change) changes.delete(scene)
  }
}

export function finishLamps(scene: Scene) {
  const change = changes.get(scene)
  if (!change) return
  change.lamps.visible = change.night
  changes.delete(scene)
}

export function updateLamps(gl: WebGLRenderer, scene: Scene, camera: Camera) {
  const change = changes.get(scene)
  if (!change) return
  if (!gl.info.programs || performance.now() >= change.until) return finishLamps(scene)
  const { lamps, night, seen, pending, lighting } = change
  // The ongoing street draw can replace currentProgram. Only poll the
  // exact programs we submitted and skip those released during travel.
  const before = new Set<object>(gl.info.programs)
  for (const program of pending) {
    if (!before.has(program) || (program as { isReady?(): boolean }).isReady?.() !== false)
      pending.delete(program)
  }
  // Without a completion query each link can stall the next draw.
  const parallel = gl.extensions.has('KHR_parallel_shader_compile')
  const limit = parallel ? Math.min(3, 6 - pending.size) : 1
  if (limit <= 0) return

  // Look up one live representative per program, including the view
  // behind the camera. No queue of mesh references survives a teleport.
  function needsLight(material: Material) {
    const { currentProgram, needsLights } = gl.properties.get(material) as {
      currentProgram?: object
      needsLights?: boolean
    }
    if (!needsLights || !currentProgram || seen.has(currentProgram)) return false
    seen.add(currentProgram)
    return true
  }
  const batch = new Group()
  batch.visible = false
  scene.traverse((object) => {
    if (batch.children.length >= limit || !(object instanceof Mesh)) return
    const m = object.material
    if (Array.isArray(m) ? m.some(needsLight) : needsLight(m)) batch.children.push(object)
  })
  if (!batch.children.length) {
    if (!pending.size) finishLamps(scene)
    return
  }

  // Compiling against the live scene with different lights would also
  // change the next shadow pass. Borrow the lights without reparenting.
  lighting.fog = scene.fog
  lighting.environment = scene.environment
  lighting.children.length = 0
  scene.traverseVisible((object) => {
    if (object instanceof Light && object.parent !== lamps) lighting.children.push(object)
  })
  if (night) lighting.children.push(...lamps.children)
  gl.compile(batch, camera, lighting)
  for (const program of gl.info.programs) {
    if (before.has(program)) continue
    pending.add(program)
    seen.add(program)
  }
}
