import { RiverBirds } from './RiverBirds'
import { terrainHeight } from '@camwalk/shared'
import { walkHeight } from './walkHeight'
import { XuMemorial } from './XuMemorial'
import { memorialModels } from './Memorials'
import { xuDistrict } from './XuGarden'
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as T from 'three'
import { Stars } from '@react-three/drei'
import type { RoofSampler } from '../surveyMesh'
import { districts } from './Architecture'
import { inSections } from './kit'
import { useTravelTransition } from '../travelTransition'
import { DistrictStream } from './districtStream'
import { cameraRoutes, DistrictPlan, showPhoto, stagePhoto, type ArrivalPhotos } from './districtPlan'
import { progressiveTextures } from './textureDetail'
import { usePrepareShader } from './Optics'
import { prepareLamps } from './streetLights'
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
import { riverTime } from './materials'
import { useSky } from './Sky'

function NightSky({ rain }: { rain: boolean }) {
  const ref = usePrepareShader<T.Group>()
  const stars = useRef<T.Points>(null)
  useFrame(({ camera }) => {
    stars.current?.position.copy(camera.position)
  })
  return (
    <group ref={ref}>
      {!rain && <Stars ref={stars} radius={105} depth={40} count={2600} factor={2.2} fade />}
      <LampHalos rain={rain} />
    </group>
  )
}

function LampHalos({ rain }: { rain: boolean }) {
  const locations = useMemo(
    () =>
      new Float32Array(lamps.flatMap(([x, z]) => [x, walkHeight(x, z) + (x < 30 && z < 0 ? 4.71 : 4.44), z])),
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
export function Sunlight({ night, rain, children }: { night: boolean; rain: boolean; children?: ReactNode }) {
  // Build the city with its reflection environment from the first frame.
  // Adding it after the first draw recompiles every lit shader during play.
  const sky = useSky(night, rain)
  const sunlight = useRef<T.DirectionalLight>(null)
  const lampGroup = useRef<T.Group>(null)
  const initialNight = useRef(night)
  const scene = useThree((s) => s.scene)
  const renderer = useThree((s) => s.gl)
  const candidates = useMemo(() => lamps.slice(), [])
  useLayoutEffect(() => {
    const group = lampGroup.current!
    if (progressiveTextures) return prepareLamps(scene, group, night)
    group.visible = night
  }, [scene, night])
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
    const { x, z } = camera.position
    const center = sun.target.position.set(x, terrainHeight(x, z) + 3, z)
    const pitch = shadowSpan / sun.shadow.mapSize.x
    for (const axis of [lightRight, lightUp]) {
      const distance = axis.dot(center)
      center.addScaledVector(axis, Math.round(distance / pitch) * pitch - distance)
    }
    sun.position.copy(center).add(sunlightOffset)
    sun.target.updateMatrixWorld()
    if (!night) return
    const d = ([a, b]: number[]) => (a - x) ** 2 + (b - z) ** 2
    candidates.sort((a, b) => d(a) - d(b))
    lampGroup.current!.children.forEach((l, i) => {
      const [a, b] = candidates[i]
      l.position.set(a, walkHeight(a, b) + 4.2, b)
    })
  })
  return (
    <>
      {sky}
      {children}
      {night && <NightSky rain={rain} />}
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
      <group ref={lampGroup} name="Street lamps" visible={initialNight.current}>
        {[0, 1, 2].map((i) => (
          <pointLight key={i} color="#ffbf76" intensity={night ? 48 : 0} distance={16} />
        ))}
      </group>
    </>
  )
}

function FetchDetail({ pack }: { pack: DetailPack }) {
  useEffect(() => requestDetail(pack), [pack])
  return null
}

type NeighbourhoodProps = { sample?: RoofSampler; preparedGround?: T.Group }

export function Neighbourhood({ sample, preparedGround }: NeighbourhoodProps = {}) {
  const blocks = useMemo(
    () => [
      ...(sample ? districts.map((d) => ({ ...d, ...inSections((k) => d.sections(k, sample)) })) : districts),
      xuDistrict,
    ],
    [sample]
  )
  // Bound detail to a moving set of blocks. The far edge disappears in the fog.
  const { effect } = useTravelTransition()
  const stream = useMemo(() => new DistrictStream(), [])
  const canvas = useThree((s) => s.gl.domElement)
  const plan = useMemo(() => new DistrictPlan(blocks, regionalDistricts), [blocks])
  const drawn = useRef(false)
  const [view, setView] = useState(plan.current)
  const { centre: at, packs } = view
  const [landing, setLanding] = useState<ArrivalPhotos>()
  // Mount each staged group hidden. Keep its materials and image
  // requests in place when the real neighbourhood crosses into view.
  function layer(name: Parameters<typeof showPhoto>[1], content: ReactNode) {
    const visible = showPhoto(view, name)
    if (!visible && !landing?.names.includes(name)) return null
    return <group visible={visible}>{content}</group>
  }
  useLayoutEffect(() => {
    setView(plan.current)
    stream.select(plan.current.wanted)
    stream.buildPending(Infinity)
    const onLoss = () => stream.clearRecent()
    canvas.addEventListener('webglcontextlost', onLoss)
    return () => {
      canvas.removeEventListener('webglcontextlost', onLoss)
      stream.dispose()
    }
  }, [stream, plan, canvas])
  useFrame(({ camera, gl, scene }) => {
    if (gl.getContext().isContextLost()) return
    const { x, z } = camera.position
    const before = plan.current
    const next = plan.update(x, z, cameraRoutes.get(camera)?.current, progressiveTextures)
    if (next) {
      stream.select(next.wanted, next.ahead, progressiveTextures ? next.retained : undefined)
      // A route can be cancelled before React has mounted the last forecast.
      if (next.centre !== before.centre || next.packs !== before.packs || next.early !== before.early)
        setView(next)
    }
    const target = progressiveTextures && !gl.xr.isPresenting ? effect?.destination : undefined
    if (target || landing) {
      const photos = stagePhoto(plan.current, target, performance.now(), landing)
      if (photos !== landing) setLanding(photos)
    }
    // Give the current view first use of the budget during the lift.
    const until = target ? performance.now() + 3 : 0
    stream.buildPending(progressiveTextures ? 5 : Infinity, x, z, camera)
    stream.prepareArrival(target, blocks, until)
    // Nearby geometry now exists. Conditional layers such as Mill Lane
    // commit with the new centre, independently of later photo upgrades.
    plan.checkArrival(camera, at, stream)
    // Let the opening view paint all its signs together. Start limiting
    // new canvases after the first street pass, as the camera moves.
    if (!drawn.current && gl.renderLists.get(scene, 0).opaque.length) drawn.current = true
    stream.updateSigns(camera, gl.xr.isPresenting, progressiveTextures && drawn.current)
  })
  return (
    <>
      <primitive object={stream.root} />
      <Model terrain paint={ground} prepared={preparedGround} />
      {packs.map((pack) => (
        <FetchDetail key={pack.key} pack={pack} />
      ))}
      <Model terrain paint={details} />
      {memorialModels.map(({ id, view: [x, z], paint }) =>
        Math.hypot(x - at.x, z - at.z) < 158 ? <Model terrain key={id} paint={paint} /> : null
      )}
      <Model paint={kings} />
      <ChapelPhoto />
      <MarketPhoto />
      {layer('sidneyCollege', <SidneyCollege />)}
      {layer('northSidney', <NorthSidney />)}
      {layer(
        'southernSidney',
        <SouthernSidney target={showPhoto(view, 'southernSidney') ? undefined : landing?.target} />
      )}
      {layer('benet', <BenetStreet />)}
      {layer('trinity', <TrinityPhoto />)}
      {layer('queens', <QueensPhoto />)}
      <Suspense fallback={null}>
        <ParadePhoto />
      </Suspense>
      {layer('oldCavendish', <OldCavendish />)}
      <CorpusClock />
      <Model paint={stMary} />
      <Model paint={stalls} />
      <Model terrain paint={riverside} />
      {view.wanted.has(xuDistrict) && <XuMemorial />}
      {layer('millLane', <MillLane />)}
      <River />
      <RiverBirds />
      <GroundShadows />
      <Trees />
      <People />
    </>
  )
}
