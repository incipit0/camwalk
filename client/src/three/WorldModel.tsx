import { Component, Suspense, useRef, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useGLTF, Html } from '@react-three/drei'
import { RigidBody, useAfterPhysicsStep, type RapierRigidBody } from '@react-three/rapier'
import { Neighbourhood, Sunlight } from './Cambridge'
import { collisionSurface } from './CitySurface'
import { Pembroke } from './Pembroke'
import { MarketLife } from './MarketLife'

const url = '/models/cambridge.glb'
class ModelBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}
// Automatic mesh colliders are built in an effect. Wait for a completed
// simulation step containing the new body before spawning the KCC/props.
function Foundation({ mesh, children }: { mesh: ReactNode; children: ReactNode }) {
  const ref = useRef<RapierRigidBody>(null)
  const [ready, show] = useState(false)
  useAfterPhysicsStep(() => {
    if (!ready && ref.current && ref.current.numColliders() > 0) show(true)
  })
  return (
    <>
      <RigidBody ref={ref} type="fixed" colliders="trimesh" includeInvisible>
        {mesh}
      </RigidBody>
      {ready ? children : <Loading />}
    </>
  )
}
function ExportedCity({ children }: { children: ReactNode }) {
  const { scene } = useGLTF(url)
  const usable = useMemo(() => {
    let triangles = false
    scene.traverse((object) => {
      if ('isMesh' in object && object.isMesh) triangles = true
    })
    return triangles
  }, [scene])
  if (!usable) throw new Error('The Cambridge model needs mesh geometry.')
  return <Foundation mesh={<primitive object={scene} dispose={null} />}>{children}</Foundation>
}
function LocalCity({ children }: { children: ReactNode }) {
  const shell = useMemo(collisionSurface, [])
  return (
    <>
      <Neighbourhood />
      <Pembroke />
      <Foundation mesh={<mesh geometry={shell} visible={false} />}>
        <MarketLife />
        {children}
      </Foundation>
    </>
  )
}

function Loading() {
  return (
    <Html center>
      <div className="world-loading">Opening King’s Parade…</div>
    </Html>
  )
}
export function WorldModel({ night, rain, children }: { night: boolean; rain: boolean; children: ReactNode }) {
  const [custom, setCustom] = useState<boolean>()
  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 4500)
    let alive = true
    // Vite and some SPA hosts return index.html with HTTP 200 for misses.
    fetch(url, { method: 'HEAD', cache: 'no-cache', signal: controller.signal })
      .then((res) => {
        if (alive)
          setCustom(
            res.ok &&
              res.status !== 204 &&
              res.headers.get('content-length') !== '0' &&
              !/text\/html/i.test(res.headers.get('content-type') || '')
          )
      })
      .catch(() => {
        if (alive) setCustom(false)
      })
      .finally(() => clearTimeout(timer))
    return () => {
      alive = false
      clearTimeout(timer)
      controller.abort()
    }
  }, [])
  if (custom === undefined) return <Loading />
  // Mount the player only once its ground exists. Entering a room never
  // changes the selected model, camera, or physics world.
  const local = <LocalCity>{children}</LocalCity>
  return (
    <Suspense fallback={<Loading />}>
      <Sunlight night={night} rain={rain} />
      {custom ? (
        <ModelBoundary fallback={local}>
          <ExportedCity>{children}</ExportedCity>
        </ModelBoundary>
      ) : (
        local
      )}
    </Suspense>
  )
}
