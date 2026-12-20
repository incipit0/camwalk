import {
  Component,
  Suspense,
  useRef,
  useCallback,
  useLayoutEffect,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Group } from 'three'
import { useGLTF } from '@react-three/drei'
import { useThree } from '@react-three/fiber'
import { RigidBody, useAfterPhysicsStep, useRapier, type RapierRigidBody } from '@react-three/rapier'
import { useOpeningPhase } from '../WalkOpening'
import { Neighbourhood, Sunlight } from './Cambridge'
import { cityCollision } from './CitySurface'
import { supportsCitySpawns } from './navigation'
import { Pembroke } from './Pembroke'
import { MarketLife } from './MarketLife'
import { preloadTrees, useTreeTextures } from './Trees'
import { chapelSurvey } from './ChapelPhoto'
import { paradePhotos } from './ParadePhoto'
import { preloadPhoto } from './usePhoto'
import { startupMark } from './startup'
import { beginUploads, endUploads } from './firstUpload'
import { preloadSurfaceColours } from './materials'
import { build, disposeGroup, terrain } from './kit'
import { ground } from './Streets'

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
// Wait for a completed simulation step containing the new body before
// spawning the KCC/props. Imported GLBs still need automatic mesh colliders.
function Foundation({
  mesh,
  children,
  onIncompatible,
}: {
  mesh?: ReactNode
  children: ReactNode
  onIncompatible?: () => void
}) {
  useOpeningPhase('movement')
  const ref = useRef<RapierRigidBody | null>(null)
  const { world, rapier } = useRapier()
  const attachSurface = useCallback(
    (body: RapierRigidBody | null) => {
      ref.current = body
      if (!body || body.numColliders() > 0) return
      // The local mesh is already in world metres. Skip cloning a hidden
      // mesh and scaling every vertex by 1. Rapier removes the collider
      // with its fixed body when the world unmounts.
      startupMark('surface-start')
      const surface = cityCollision()
      startupMark('surface-built')
      surface.attach(world, rapier, body)
      startupMark('collider-ready')
    },
    [world, rapier]
  )
  const [ready, show] = useState(false)
  const stepped = useRef(false)
  const gl = useThree((s) => s.gl)
  // The first fixed step can finish before React commits the player.
  // Keep the opening active through that gap.
  useLayoutEffect(() => {
    if (ready) endUploads(gl)
  }, [ready, gl])
  useAfterPhysicsStep(() => {
    // Rapier can take several fixed steps before React commits the state
    // update on a busy first frame. Publish readiness only once.
    if (!stepped.current && ref.current && ref.current.numColliders() > 0) {
      stepped.current = true
      if (onIncompatible && !supportsCitySpawns(world, rapier)) {
        console.warn('Cambridge model has no floor at the surveyed starting heights. Using the bundled city.')
        onIncompatible()
        return
      }
      startupMark('foundation-stepped')
      show(true)
    }
  })
  return (
    <>
      {mesh ? (
        <RigidBody ref={ref} type="fixed" colliders="trimesh" includeInvisible>
          {mesh}
        </RigidBody>
      ) : (
        <RigidBody ref={attachSurface} type="fixed" colliders={false} />
      )}
      {ready && children}
    </>
  )
}
function ExportedCity({ children, onIncompatible }: { children: ReactNode; onIncompatible: () => void }) {
  const { scene } = useGLTF(url)
  const rejected = useRef<Group | null>(null)
  useEffect(() => {
    return () => {
      // A primitive stays in the loader cache after it detaches. Drop only
      // a rejected floor, before the bundled city takes its place.
      if (rejected.current !== scene || scene.parent) return
      useGLTF.clear(url)
      disposeGroup(scene, 'imported')
    }
  }, [scene])
  const usable = useMemo(() => {
    let triangles = false
    scene.traverse((object) => {
      if ('isMesh' in object && object.isMesh) triangles = true
    })
    return triangles
  }, [scene])
  if (!usable) throw new Error('The Cambridge model needs mesh geometry.')
  return (
    <Foundation
      mesh={<primitive object={scene} dispose={null} />}
      onIncompatible={() => {
        rejected.current = scene
        onIncompatible()
      }}
    >
      {children}
    </Foundation>
  )
}
const market = <MarketLife />

function LocalCity({ floor, children }: { floor?: Group; children: ReactNode }) {
  // Trees reads this same loader cache near the end of Neighbourhood. Suspend
  // here first so the initial texture wait doesn't discard a whole city build.
  useTreeTextures()
  // Keep scenery stable when room and voice updates reach the players.
  const scenery = useMemo(
    () => (
      <>
        <Neighbourhood preparedGround={floor} />
        <Pembroke />
      </>
    ),
    [floor]
  )
  return (
    <>
      {scenery}
      <Foundation>
        {market}
        {children}
      </Foundation>
    </>
  )
}

export function WorldModel({ night, rain, children }: { night: boolean; rain: boolean; children: ReactNode }) {
  useOpeningPhase('street')
  const [custom, setCustom] = useState<boolean>()
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    startupMark('physics-ready')
    const stopUploads = beginUploads(gl)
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
      stopUploads()
      clearTimeout(timer)
      controller.abort()
    }
  }, [gl])
  const [prepare, setPrepare] = useState(false)
  // These two frontages are always mounted in the procedural city. Start
  // decoding them while the ground and districts are built. A slow photo
  // still suspends only its own elevation, and a GLB needs none of them.
  useEffect(() => {
    if (custom !== false) return
    startupMark('procedural-city')
    // Do not wait for the sky to finish before fetching the tree maps.
    preloadTrees()
    // Small projections cover the whole parade, including the shopfront
    // right beside the player, before the large scans finish arriving.
    for (const { no } of paradePhotos) preloadPhoto('/parade-photo/' + no + '.jpg')
    for (const [name] of chapelSurvey) preloadPhoto('/chapel/' + name + '.jpg')
    preloadSurfaceColours()
    // Let the browser dispatch the image requests before assembling the ground.
    const timer = setTimeout(() => setPrepare(true), 0)
    return () => clearTimeout(timer)
  }, [custom])
  // Build once outside the sky and tree Suspense boundary while their
  // images load. Own the group here so a cancelled join can release it.
  const floor = useMemo(() => (prepare ? build((k) => terrain(k, () => ground(k))) : undefined), [prepare])
  useEffect(() => {
    if (floor) return () => disposeGroup(floor)
  }, [floor])
  if (custom === undefined || (!custom && !floor)) return null
  // Mount the player only once its ground exists. Entering a room never
  // changes the selected model, camera, or physics world.
  const local = <LocalCity floor={floor}>{children}</LocalCity>
  return (
    <Suspense fallback={null}>
      <Sunlight night={night} rain={rain}>
        {custom ? (
          <ModelBoundary fallback={local}>
            <ExportedCity onIncompatible={() => setCustom(false)}>{children}</ExportedCity>
          </ModelBoundary>
        ) : (
          local
        )}
      </Sunlight>
    </Suspense>
  )
}
