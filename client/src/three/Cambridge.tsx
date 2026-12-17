import { RiverBirds } from './RiverBirds'
import { XuMemorial } from './XuMemorial'
import { memorialModels } from './Memorials'
import { xuZhimo } from '../geo/xuZhimo'
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { useFrame, useLoader, useThree } from '@react-three/fiber'
import * as T from 'three'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'
import { Stars } from '@react-three/drei'
import type { RoofSampler } from '../surveyMesh'
import { districts } from './Architecture'
import { regionalDistricts } from './Region'
import { requestDetail, type DetailPack } from './blocks/detailPacks'
import { ground, details, lamps } from './Streets'
import { stMary } from './StMary'
import { kings } from './Kings'
import { ChapelPhoto } from './ChapelPhoto'
import { TrinityPhoto } from './TrinityPhoto'
import { BenetStreet } from './BenetStreet'
import { SidneyCollege } from './SidneyCollege'
import { SouthernSidney } from './SouthernSidney'
import { NorthSidney } from './NorthSidney'
import { QueensPhoto } from './QueensPhoto'
import { MarketPhoto } from './MarketPhoto'
import { OldCavendish } from './OldCavendish'
import { MillLane } from './MillLane'
import { ParadePhoto } from './ParadePhoto'
import { CorpusClock } from './CorpusClock'
import { stalls } from './Stalls'
import { Trees } from './Trees'
import { People } from './People'
import { River } from './River'
import { GroundShadows } from './GroundShadows'
import { riverside } from './Bridges'
import { Model } from './Model'
import { riverTime, nightGlow, wetness } from './materials'

function Sky({ night, rain }: { night: boolean; rain: boolean }) {
  const [light, sky] = useLoader(RGBELoader, ['/materials/cambridge.hdr', '/materials/sky.hdr'])
  const scene = useThree((s) => s.scene)
  useLayoutEffect(() => {
    light.mapping = sky.mapping = T.EquirectangularReflectionMapping
    scene.environment = light
    scene.environmentIntensity = night ? 0.115 : rain ? 0.54 : 0.46
    nightGlow.value = night ? 1 : 0
    wetness.value = rain ? 1 : 0
    scene.background = night ? new T.Color('#131e33') : sky
    scene.backgroundIntensity = rain ? 0.42 : 0.685
    scene.backgroundRotation.y = 1.55
    return () => {
      scene.environment = null
      scene.background = null
      scene.environmentIntensity = scene.backgroundIntensity = 1
      scene.backgroundRotation.y = 0
      nightGlow.value = wetness.value = 0
    }
  }, [night, rain, scene, light, sky])
  return null
}

function LampHalos({ rain }: { rain: boolean }) {
  const locations = useMemo(
    () => new Float32Array(lamps.flatMap(([x, z]) => [x, x < 30 && z < 0 ? 4.71 : 4.44, z])),
    []
  )
  const uniforms = useMemo(() => ({ pixelSize: { value: 0 }, haze: { value: 0 } }), [])
  useFrame(({ gl, camera }) => {
    uniforms.pixelSize.value = gl.domElement.height * camera.projectionMatrix.elements[5]
    uniforms.haze.value = rain ? 1.12 : 0.63
  })
  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[locations, 3]} />
      </bufferGeometry>
      <shaderMaterial
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={T.AdditiveBlending}
        vertexShader={`
        uniform float pixelSize;
        varying float visibility;
        void main(){
          vec4 p=modelViewMatrix*vec4(position,1.);
          visibility=1.-smoothstep(30.,134.,-p.z);
          gl_PointSize=clamp(1.82*pixelSize/-p.z,3.,280.);
          p.z+=.33;
          gl_Position=projectionMatrix*p;
        }
      `}
        fragmentShader={`
        uniform float haze;
        varying float visibility;
        void main(){
          vec2 d=(gl_PointCoord-.5)*2.;
          d.x*=1.13;
          float r=length(d);
          float glow=(exp(-r*4.32)*.34+.88*exp(-r*r*39.))*(1.-smoothstep(.74,1.,r));
          gl_FragColor=vec4(1.,.514,.168,glow*haze*visibility);
        }`}
      />
    </points>
  )
}

// Keep a projected texel fixed on the street as the shadow frustum follows
// the camera. Snapping in X/Z alone makes shadows crawl on narrow frames.
const sunlightOffset = new T.Vector3(6, 33, 48)
const lightRight = new T.Vector3().crossVectors(new T.Vector3(0, 1, 0), sunlightOffset).normalize()
const lightUp = new T.Vector3().crossVectors(sunlightOffset, lightRight).normalize()
const shadowSpan = 72
export function Sunlight({ night, rain }: { night: boolean; rain: boolean }) {
  const sunlight = useRef<T.DirectionalLight>(null)
  const stars = useRef<T.Points>(null)
  const renderer = useThree((s) => s.gl)
  const candidates = useMemo(() => lamps.slice(), [])
  const lights = useRef<T.PointLight[]>([])
  useLayoutEffect(() => {
    const old = renderer.toneMapping
    sunlight.current?.shadow.camera.updateProjectionMatrix()
    renderer.toneMapping = T.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.1
    return () => {
      renderer.toneMapping = old
      renderer.toneMappingExposure = 1
    }
  }, [renderer])
  useFrame(({ camera, clock }) => {
    riverTime.value = clock.elapsedTime
    const sun = sunlight.current!
    stars.current?.position.copy(camera.position)
    const { x, z } = camera.position
    const center = sun.target.position.set(x, 3, z)
    const pitch = shadowSpan / sun.shadow.mapSize.x
    for (const axis of [lightRight, lightUp]) {
      const distance = axis.dot(center)
      center.addScaledVector(axis, Math.round(distance / pitch) * pitch - distance)
    }
    sun.position.copy(center).add(sunlightOffset)
    sun.target.updateMatrixWorld()
    const d = ([a, b]: number[]) => (a - x) ** 2 + (b - z) ** 2
    candidates.sort((a, b) => d(a) - d(b))
    lights.current.forEach((l, i) => {
      const [a, b] = candidates[i]
      l.position.set(a, 4.2, b)
      l.intensity = night ? 48 : 0
    })
  })
  return (
    <>
      <Suspense fallback={<color attach="background" args={[night ? '#182031' : '#cbdfef']} />}>
        <Sky night={night} rain={rain} />
      </Suspense>
      {night && !rain && <Stars ref={stars} radius={105} depth={40} count={2600} factor={2.2} fade />}
      {night && <LampHalos rain={rain} />}
      <fog
        attach="fog"
        args={[
          night ? '#17243b' : rain ? '#aab5b9' : '#cbd8e1',
          night ? 28 : rain ? 24 : 68,
          night ? 166 : rain ? 156 : 308,
        ]}
      />
      <hemisphereLight
        args={[night ? '#abbfff' : '#dceaff', night ? '#978371' : '#dec5ab', night ? 0.39 : rain ? 0.71 : 0.66]}
      />
      <directionalLight
        ref={sunlight}
        castShadow
        intensity={night ? 0.28 : rain ? 0.52 : 3.92}
        color={night ? '#9cb4ed' : rain ? '#fffbee' : '#ffedd7'}
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-shadowSpan / 2}
        shadow-camera-right={shadowSpan / 2}
        shadow-camera-top={shadowSpan / 2}
        shadow-camera-bottom={-shadowSpan / 2}
        shadow-normalBias={0.024}
        shadow-bias={-0.00023}
        shadow-camera-far={142}
        shadow-radius={2}
      />
      {night &&
        [0, 1, 2].map((i) => (
          <pointLight
            key={i}
            ref={(l) => {
              if (l) lights.current[i] = l
            }}
            color="#ffbf76"
            distance={16}
          />
        ))}
    </>
  )
}

function FetchDetail({ pack }: { pack: DetailPack }) {
  useEffect(() => requestDetail(pack), [pack])
  return null
}

type Tile = (typeof regionalDistricts)[number]
function DetailedTile({ tile }: { tile: Tile }) {
  const { subscribe, revision } = tile.detail!
  const version = useSyncExternalStore(subscribe, revision)
  // Replace the fitted geometry through Model's normal disposal path.
  return <Model key={version} paint={tile.paint} />
}

function RegionalTiles({ x, z }: { x: number; z: number }) {
  const visible: Tile[] = []
  const packs = new Set<DetailPack>()
  for (const tile of regionalDistricts) {
    if (tile.near(x, z)) visible.push(tile)
    // One diagonal centre update ahead of the 344 m paint radius. Use
    // actual tile extents so a teleport requests its destination directly.
    if (tile.detail && tile.near(x, z, 416)) {
      for (const pack of tile.detail.packs) packs.add(pack)
    }
  }
  return (
    <>
      {Array.from(packs, (pack) => (
        <FetchDetail key={pack.key} pack={pack} />
      ))}
      {visible.map((t) =>
        t.detail ? <DetailedTile key={t.key} tile={t} /> : <Model key={t.key} paint={t.paint} />
      )}
    </>
  )
}

export function Neighbourhood({ sample }: { sample?: RoofSampler } = {}) {
  const blocks = useMemo(
    () =>
      sample
        ? districts.map((d) => ({ ...d, paint: (k: Parameters<typeof d.paint>[0]) => d.paint(k, sample) }))
        : districts,
    [sample]
  )
  // Bound detail to a moving set of blocks. The far edge disappears in the fog.
  const [at, setAt] = useState({ x: 8, z: -13 })
  useFrame(({ camera }) => {
    const { x, z } = camera.position
    if (Math.abs(at.x - x) > 45 || Math.abs(at.z - z) > 45) setAt({ x, z })
  })
  return (
    <>
      {blocks
        .filter((t) => Math.hypot(t.x - at.x, t.z - at.z) < 285)
        .map((t) => (
          <Model key={t.key} paint={t.paint} />
        ))}
      <Model paint={ground} />
      <RegionalTiles x={at.x} z={at.z} />
      <Model paint={details} />
      {memorialModels.map(({ id, view: [x, z], paint }) =>
        Math.hypot(x - at.x, z - at.z) < 158 ? <Model key={id} paint={paint} /> : null
      )}
      <Model paint={kings} />
      <ChapelPhoto />
      <MarketPhoto />
      {Math.hypot(at.x - 172, at.z + 353) < 230 && <SidneyCollege />}
      {Math.hypot(at.x - 186, at.z + 316) < 247 && <NorthSidney />}
      {Math.hypot(at.x - 233, at.z + 205) < 245 && <SouthernSidney />}
      {Math.hypot(at.x - 50, at.z - 10) < 285 && <BenetStreet />}
      {Math.hypot(at.x - 25, at.z + 342) < 255 && <TrinityPhoto />}
      {Math.hypot(at.x + 145, at.z - 203) < 235 && <QueensPhoto />}
      <Suspense fallback={null}>
        <ParadePhoto />
      </Suspense>
      {Math.hypot(at.x - 83, at.z - 59) < 240 && <OldCavendish />}
      <CorpusClock />
      <Model paint={stMary} />
      <Model paint={stalls} />
      <Model paint={riverside} />
      {Math.hypot(at.x - xuZhimo.view[0], at.z - xuZhimo.view[1]) < 208 && <XuMemorial />}
      {Math.hypot(at.x + 103, at.z - 275) < 255 && <MillLane />}
      <River />
      <RiverBirds />
      <GroundShadows />
      <Trees />
      <People />
    </>
  )
}
