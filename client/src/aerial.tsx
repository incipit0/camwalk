// Development-only orthographic render. The game consumes the compressed tiles.
// Each tile is 210 metres square at six pixels per metre, north up.
import { Suspense, useLayoutEffect, useState, useRef } from 'react'
import type { DirectionalLight } from 'three'
import { createRoot } from 'react-dom/client'
import { Canvas, useThree } from '@react-three/fiber'
import { Physics } from '@react-three/rapier'
import { Environment } from '@react-three/drei'
import { surveyMesh } from './surveyMesh'
import { bridges, nearest } from './three/streetPlan'
import { bridgeSection, raised } from './three/CitySurface'
import { streetImage, streetViews } from './geo/previews'
import { shopApproaches } from './geo/shopApproaches'
import { christsGate } from './geo/walkingRoute'
import sample from '../../tools/streets/sample.json'
import { buildingDetails } from './three/blocks'
import { Neighbourhood, Sunlight } from './three/Cambridge'
import { CrowdMode } from './three/People'
import { Pembroke } from './three/Pembroke'

declare global {
  interface Window {
    framesToRender: string[]
    setTile: (tile: number) => void
    drawnTile: number
  }
}
// Never bake a fitted fallback into the atlas or omit deferred camera IDs.
await buildingDetails.loadAll()
// Keep frame numbers stable regardless of the network completion order.
const byId = (a: { id: string }, b: { id: string }) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0)
const params = new URLSearchParams(location.search)
const review = params.has('blocks')
const survey = params.has('survey')
const street = params.has('street') || review || survey
const views = survey
  ? sample.map((site) => ({ ...site, name: site.id }))
  : review
    ? [
        ...[...buildingDetails.values()].sort(byId).map(({ id, view: [x, z, tx, tz, y] }) => ({
          name: id,
          pos: [x, z],
          view: [tx, tz],
          pitch: Math.atan2(y - 1.68, Math.hypot(x - tx, z - tz)),
        })),
        // Eye-level inscription and sightline checks for the two junctions.
        { name: 'new-court-west', pos: [-208.81, -291.88], view: [-184.28, -289.03], pitch: 0.18 },
        { name: 'post-office', pos: [328.6, -98.22], view: [321.56, -94.57], pitch: 0.174 },
        { name: 'garret-deck', pos: [-243.11, -205.26], view: [-229.47, -213.66], pitch: -0.243 },
        { name: 'queens-lane', pos: [-83.76, 61.6], view: [-93.85, 63.42], pitch: 0.017 },
        { name: 'queens-east', pos: [-86.92, 62.12], view: [-65, 59.8], pitch: 0.058 },
        { name: 'kings-underpass', pos: [-68.04, 58.19], view: [-37.27, 55.07], pitch: 0.015 },
        { name: 'kings-east', pos: [-0.1, 51.57], view: [-13, 52.74], pitch: 0.04 },
        { name: 'whewell-garden', pos: [34.1, -381.1], view: [42.5, -367.8], pitch: 0.258 },
        { name: 'market-walk', pos: [171.55, -225.31], view: [164, -242], pitch: 0.012 },
        { name: 'hobson-walk', pos: [212.17, -253.93], view: [243, -264.3], pitch: 0.04 },
        { name: 'trinity-north', pos: [38.25, -351.94], view: [32, -381], pitch: -0.025 },
        { name: 'trinity-pillar', pos: [42.14, -356.93], view: [40.28, -357.58], pitch: -0.407 },
        { name: 'trinity-box-chapel', pos: [43.25, -353.61], view: [36.8, -362.55], pitch: 0.025 },
        { name: 'johns-crossing', pos: [35.52, -367.12], view: [31, -393], pitch: -0.155 },
        { name: 'south-trinity', pos: [33.33, -188.5], view: [38, -213], pitch: -0.13 },
        { name: 'trinity-cross', pos: [44.8, -257.8], view: [42.2, -238], pitch: -0.18 },
        { name: 'trinity-west-shops', pos: [52.07, -265.63], view: [44.9, -267.34], pitch: 0.22 },
        { name: 'trinity-shop-arches', pos: [48.67, -333.02], view: [41.15, -329.74], pitch: 0.2 },
        { name: 'trinity-rohan', pos: [49.43, -259.34], view: [44.8, -264], pitch: 0.054 },
        { name: 'parade-plate', pos: [4.14, 16.4], view: [8.84, 15.96], pitch: 0.53, zoom: 3 },
        { name: 'benet-plate', pos: [16.4, 21.46], view: [14.76, 15.73], pitch: 0.324, zoom: 2.5 },
        { name: 'caius-gate', pos: [19.2, -172.14], view: [16.4, -183.21], pitch: 0.22 },
        { name: 'senate-lane', pos: [15.4, -180.85], view: [-32, -179.35], pitch: 0.035 },
        { name: 'passage-cobbles', pos: [-10, -179.62], view: [-46, -177.32], pitch: -0.19 },
        { name: 'chop-corner', pos: [3.89, 20.04], view: [9, 16.4], pitch: 0.256 },
        { name: 'senate-post', pos: [16.52, -179.68], view: [21.11, -181.51], pitch: 0.214, zoom: 2.25 },
        { name: 'senate-plate', pos: [4.4, -179.97], view: [4.47, -183.36], pitch: 0.35, zoom: 2 },
        // Review shop arrivals without publishing them as atlas photographs.
        ...shopApproaches.map((site) => ({ ...site, name: 'approach-' + (site.node ?? site.id) })),
        { ...christsGate, name: 'christs-gate' },
        { name: 'caths-court-gate', pos: [7.92, 104.7], view: [-13.89, 109.23], pitch: 0.08 },
      ]
    : streetViews
window.framesToRender = street
  ? views.map((site) => (review ? site.name + '.webp' : streetImage(site.name)))
  : Array.from({ length: 16 }, (_, i) => '/atlas/' + i + '.webp')
function Street({ tile }: { tile: number }) {
  const camera = useThree((s) => s.camera)
  useLayoutEffect(() => {
    const {
      pos: [x, z],
      view,
      pitch,
    } = views[tile]
    let base = 0
    for (const bridge of bridges.filter(raised)) {
      const { w, height } = bridgeSection(bridge)
      const a = bridge.points[0],
        b = bridge.points.at(-1)!
      if (nearest(x, z, a, b) > w * w) continue
      const dx = b[0] - a[0],
        dz = b[1] - a[1]
      const t = ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz)
      if (t >= 0 && t <= 1) base = height(t)
    }
    camera.position.set(x, base + 1.68, z)
    const shot = views[tile]
    camera.zoom = 'zoom' in shot && typeof shot.zoom === 'number' ? shot.zoom : 1
    camera.updateProjectionMatrix()
    camera.rotation.set(pitch, Math.atan2(x - view[0], z - view[1]), 0, 'YXZ')
    camera.updateMatrixWorld()
    const timer = setTimeout(() => {
      window.drawnTile = tile
    }, 900)
    return () => clearTimeout(timer)
  }, [tile, camera])
  return <Sunlight night={params.has('night')} rain={params.has('rain')} />
}
function Overhead({ tile }: { tile: number }) {
  const x = -345 + 210 * (tile % 4),
    z = -345 + 210 * Math.floor(tile / 4)
  const sun = useRef<DirectionalLight>(null)
  const camera = useThree((s) => s.camera)
  useLayoutEffect(() => {
    const light = sun.current!
    light.position.set(x - 96, 126, z + 81)
    light.target.position.set(x, 0, z)
    light.target.updateMatrixWorld()
    light.shadow.camera.updateProjectionMatrix()
    camera.position.set(x, 240, z)
    camera.rotation.set(-Math.PI / 2, 0, 0)
    camera.updateMatrixWorld()
    const timer = setTimeout(() => {
      window.drawnTile = tile
    }, 1050)
    return () => clearTimeout(timer)
  }, [x, z, tile, camera])
  return (
    <>
      <Environment files="/materials/cambridge.hdr" environmentIntensity={0.44} />
      <hemisphereLight args={['#dfebff', '#d6bd8c', 0.54]} />

      <directionalLight
        ref={sun}
        castShadow
        intensity={4.35}
        color="#fff3e4"
        shadow-mapSize={[4096, 4096]}
        shadow-camera-left={-165}
        shadow-camera-right={165}
        shadow-camera-top={165}
        shadow-camera-bottom={-165}
        shadow-camera-far={360}
        shadow-normalBias={0.06}
        shadow-bias={-0.00008}
      />
    </>
  )
}
function Blocks() {
  return (
    <Physics paused gravity={[0, -20, 0]}>
      <CrowdMode.Provider value={survey || review ? 'still' : 'hidden'}>
        <Neighbourhood sample={street ? undefined : surveyMesh} />
      </CrowdMode.Provider>
      <Pembroke />
    </Physics>
  )
}
function Survey() {
  const [tile, set] = useState(0)
  useLayoutEffect(() => {
    window.setTile = set
  }, [])
  return (
    <Canvas
      orthographic={!street}
      gl={{ preserveDrawingBuffer: true, antialias: true }}
      shadows
      camera={street ? { near: 0.055, far: 440, fov: 66 } : { near: 0.5, far: 450, zoom: 6 }}
    >
      <Suspense fallback={null}>
        {street ? <Street tile={tile} /> : <Overhead tile={tile} />}
        <Blocks />
      </Suspense>
    </Canvas>
  )
}
createRoot(document.querySelector('main')!).render(<Survey />)
