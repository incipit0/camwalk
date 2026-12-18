import { useLayoutEffect, useMemo } from 'react'
import { useLoader, useThree } from '@react-three/fiber'
import * as T from 'three'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'
import { nightGlow, probeScale, wetness } from './materials'
import { outdoor, textureURL } from './textureURL'
import { optionalMap } from './usePhoto'

const maps = [outdoor.environment, outdoor.sky]
const rotation = new T.Matrix3().setFromMatrix4(new T.Matrix4().makeRotationY(-1.55))

type OutdoorMap = { texture: T.Texture | null; prepared: boolean }

// Resolve each panorama independently. A missing hashed file can coexist
// with a working partner, and the original HDR is already in public/.
export async function loadOutdoorMap(
  source: string,
  url: string,
  manager?: T.LoadingManager
): Promise<OutdoorMap> {
  if (url !== source) {
    try {
      const texture = await new T.TextureLoader(manager).loadAsync(url)
      texture.colorSpace = T.SRGBColorSpace
      texture.generateMipmaps = false
      texture.minFilter = T.LinearFilter
      return { texture, prepared: true }
    } catch {
      // Continue with the linear original, without the WebP transfer curve.
    }
  }

  try {
    // Parse inside the catch boundary as a missing HDR may return index.html.
    const buffer = await new T.FileLoader(manager).setResponseType('arraybuffer').loadAsync(source)
    if (!(buffer instanceof ArrayBuffer)) throw new Error('Expected HDR bytes')
    const { data, width, height, type } = new RGBELoader().parse(buffer)
    if (!width || !height || data.length !== width * height * 4) throw new Error('Incomplete HDR panorama')
    const texture = new T.DataTexture(data, width, height, T.RGBAFormat, type)
    texture.colorSpace = T.LinearSRGBColorSpace
    texture.minFilter = texture.magFilter = T.LinearFilter
    texture.flipY = true
    texture.needsUpdate = true
    return { texture, prepared: false }
  } catch {
    // The city can still use direct light, hemisphere light and the fog colour.
    return { texture: null, prepared: false }
  }
}

class OutdoorLoader extends T.Loader<OutdoorMap> {
  override load(source: string, onLoad: (map: OutdoorMap) => void) {
    void optionalMap(loadOutdoorMap(source, textureURL(source), this.manager), () => ({
      texture: null,
      prepared: false,
    })).then(onLoad)
  }
}

export function preloadLighting() {
  useLoader.preload(OutdoorLoader, maps)
}

export function useSky(night: boolean, rain: boolean) {
  const [light, sky] = useLoader(OutdoorLoader, maps)
  const scene = useThree((s) => s.scene)
  const uniforms = useMemo(
    () => ({
      panorama: { value: sky.texture },
      rotation: { value: rotation },
      intensity: { value: 0 },
      knee: { value: sky.prepared ? outdoor.skyKnee : 0 },
    }),
    [sky]
  )

  useLayoutEffect(() => {
    uniforms.intensity.value = rain ? 0.42 : 0.685
    if (light.texture) light.texture.mapping = T.EquirectangularReflectionMapping
    scene.environment = light.texture
    probeScale.value = light.prepared ? outdoor.range : 1
    scene.environmentIntensity = probeScale.value * (night ? 0.115 : rain ? 0.54 : 0.46)
    nightGlow.value = night ? 1 : 0
    wetness.value = rain ? 1 : 0
    scene.background = night
      ? new T.Color('#131e33')
      : sky.texture
        ? null
        : new T.Color(rain ? '#aab5b9' : '#cbd8e1')
    return () => {
      scene.environment = null
      scene.background = null
      scene.environmentIntensity = 1
      probeScale.value = 1
      nightGlow.value = wetness.value = 0
    }
  }, [night, rain, scene, light, sky, uniforms])

  // Project the panorama at the far plane. Only uncovered pixels need a sky
  // sample, and no six-face 1024² HDR render target is needed for the backdrop.
  if (night || !sky.texture) return null
  return (
    <mesh frustumCulled={false} renderOrder={10000}>
      <boxGeometry />
      <shaderMaterial
        side={T.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader={`
          uniform mat3 rotation;
          varying vec3 direction;
          void main() {
            direction = rotation * position;
            gl_Position = projectionMatrix * viewMatrix * vec4(position, 0.);
            gl_Position.z = gl_Position.w;
          }
        `}
        fragmentShader={`
          #include <common>
          uniform sampler2D panorama;
          uniform float knee, intensity;
          varying vec3 direction;
          void main() {
            vec3 sky = texture2D(panorama, equirectUv(normalize(direction))).rgb;
            // Undo the build-time x / (x + knee) curve before applying weather.
            if (knee > 0.) sky = knee * sky / max(vec3(.001), 1. - sky);
            gl_FragColor = vec4(sky * intensity, 1.);
            #include <tonemapping_fragment>
            #include <colorspace_fragment>
          }
        `}
      />
    </mesh>
  )
}
