import { Suspense, type MutableRefObject, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { Optics } from './Optics'
import { preloadLighting } from './Sky'
import { WorldModel } from './WorldModel'
import { Rain } from './Environment'
import { startupMark } from './startup'

const renderer = {
  antialias: true,
  alpha: false,
  powerPreference: 'high-performance',
} as const
const camera = { near: 0.08, far: 310, fov: 75 }

// Keep street verification on the same renderer, lighting and physics as live play.
export function PlayScene({
  canvas,
  night,
  rain,
  suspended,
  children,
}: {
  canvas?: MutableRefObject<HTMLCanvasElement | null>
  night: boolean
  rain: boolean
  suspended?: boolean
  children: ReactNode
}) {
  return (
    <Canvas
      gl={renderer}
      frameloop={suspended ? 'never' : 'always'}
      camera={camera}
      dpr={[1, 1.5]}
      flat
      shadows
      onCreated={({ gl }) => {
        startupMark('renderer-ready')
        // Fetch in parallel with Rapier startup and the optional GLB probe.
        preloadLighting()
        if (canvas) canvas.current = gl.domElement
      }}
    >
      <Optics />
      <Suspense fallback={null}>
        <Physics gravity={[0, -20, 0]} timeStep={1 / 60} updatePriority={-2} colliders={false}>
          <WorldModel night={night} rain={rain}>
            {rain && <Rain />}
            {children}
          </WorldModel>
        </Physics>
      </Suspense>
    </Canvas>
  )
}
