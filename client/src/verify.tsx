// Vite development page only. Use the live play renderer without a room or player.
import { useLayoutEffect, useRef } from 'react'
import { createRoot } from 'react-dom/client'
import { useFrame, useThree } from '@react-three/fiber'
import { useRapier } from '@react-three/rapier'
import { useProgress } from '@react-three/drei'
import { PlayScene } from './three/PlayScene'
import { CrowdMode } from './three/People'
import { standingEyeHeight } from './three/motor'
import { camDeckHeight } from './three/bridgeProfile'
import { buildingDetails } from './three/blocks'
import type { Vec2 } from './geo'

type Pose = { pos: Vec2; view: Vec2; pitch: number }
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
  const pending = useRef(false)
  const settled = useRef(0)
  useLayoutEffect(() => {
    window.verifyAt = ({ pos: [x, z], view, pitch }) => {
      // Read the actual collision surface, including raised decks. Never snap to
      // a different location and silently grade a different view.
      const y = 2 + (camDeckHeight(x, z) ?? 0)
      const floor = world.castRayAndGetNormal(
        new rapier.Ray({ x, y, z }, { x: 0, y: -1, z: 0 }),
        y + 0.1,
        true,
        rapier.QueryFilterFlags.ONLY_FIXED
      )
      if (!floor || floor.normal.y < 0.75) return false
      camera.position.set(x, standingEyeHeight + y - floor.timeOfImpact, z)
      camera.rotation.set(pitch, Math.atan2(x - view[0], z - view[1]), 0, 'YXZ')
      camera.updateMatrixWorld()
      window.verifiedFrame = undefined
      settled.current = 0
      pending.current = true
      return true
    }
    return () => {
      delete window.verifyAt
    }
  }, [camera, world, rapier])

  // Priority 2 reads the finished colour pass in the same frame as Optics.
  // No preserveDrawingBuffer override, even on the direct WebGL fallback.
  useFrame(({ gl, scene }) => {
    if (!pending.current || !('fov' in camera)) return
    if (!scene.environment || useProgress.getState().active) {
      settled.current = 0
      return
    }
    if (++settled.current < 8) return
    pending.current = false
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
