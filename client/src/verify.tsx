// Vite development page only. Use the live play renderer without a room or player.
import { useLayoutEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { useFrame, useThree } from '@react-three/fiber'
import { useRapier } from '@react-three/rapier'
import { surveyReady } from './surveyReady'
import { PlayScene } from './three/PlayScene'
import { CrowdMode } from './three/People'
import { standingEyeHeight } from './three/motor'
import { probeFloor } from './three/navigation'
import { buildingDetails } from './three/blocks'
import type { Vec2 } from './geo'

type Pose = { pos: Vec2; view: Vec2; pitch: number; zoom?: number }
export type Capture = {
  image: string
  fov: number
  aspect: number
  eyeHeight: number
  elevation: number
  optics: 'Optics' | 'direct'
}
declare global {
  interface Window {
    verifyAt?: (site: Pose) => boolean
    verifiedFrame?: Capture
  }
}
function Camera() {
  const camera = useThree((s) => s.camera)
  const { world, rapier } = useRapier()
  const pending = useRef<ReturnType<typeof surveyReady> | null>(null)
  useLayoutEffect(() => {
    window.verifyAt = ({ pos: [x, z], view, pitch, zoom = 1 }) => {
      // Use the same fixed collision surface as teleportation without
      // snapping elsewhere and silently grading a different view.
      const floor = probeFloor(world, rapier, x, z)
      if (!floor) return false
      camera.position.set(x, standingEyeHeight + floor.y, z)
      camera.rotation.set(pitch, Math.atan2(x - view[0], z - view[1]), 0, 'YXZ')
      camera.zoom = zoom
      camera.updateProjectionMatrix()
      camera.updateMatrixWorld()
      window.verifiedFrame = undefined
      pending.current = surveyReady()
      return true
    }
    return () => {
      delete window.verifyAt
    }
  }, [camera, world, rapier])

  // Priority 2 reads the finished colour pass in the same frame as Optics.
  // No preserveDrawingBuffer override, even on the direct WebGL fallback.
  useFrame(({ gl, scene }) => {
    if (!pending.current || !('fov' in camera) || !scene.environment || !pending.current()) return
    pending.current = null
    window.verifiedFrame = {
      fov: camera.getEffectiveFOV(),
      aspect: camera.aspect,
      eyeHeight: standingEyeHeight,
      elevation: camera.position.y - standingEyeHeight,
      optics: gl.extensions.has('EXT_color_buffer_float') && !gl.xr.isPresenting ? 'Optics' : 'direct',
      image: gl.domElement.toDataURL('image/webp', 0.95),
    }
  }, 2)
  return null
}

await buildingDetails.loadAll()
const params = new URLSearchParams(location.search)
createRoot(document.querySelector('main')!).render(
  <CrowdMode.Provider value="still">
    <PlayScene rain={params.has('rain')} night={params.has('night')}>
      <Camera />
    </PlayScene>
  </CrowdMode.Provider>
)
