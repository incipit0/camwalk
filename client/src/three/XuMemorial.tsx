import { useEffect, useMemo, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { terrainHeight } from '@camwalk/shared'
import * as T from 'three'
import { xuZhimo } from '../geo/xuZhimo'
import { xuStoneGeometry } from './XuStone'
import { carveMarble, xuAtlas, xuPhoto } from './xuMarble'
import { detailUpload } from './firstUpload'
import { textureURL } from './textureURL'
import { progressiveTextures } from './textureDetail'
import { prepareShader } from './renderStreet'

async function loadMarble(map: T.Texture, signal: AbortSignal) {
  const url = textureURL(xuPhoto)
  if (url !== xuPhoto) {
    try {
      if (progressiveTextures) return await detailUpload(map, url, signal)
      map.image = await new T.ImageLoader().loadAsync(url)
      map.needsUpdate = true
      return map
    } catch {
      signal.throwIfAborted()
    }
  }
  // Standalone viewers and older caches may only have the original JPEG.
  const image = await new T.ImageLoader().loadAsync(xuPhoto)
  signal.throwIfAborted()
  const { left, top, width, height } = xuAtlas
  const atlas = document.createElement('canvas')
  atlas.width = width
  atlas.height = height
  const ctx = atlas.getContext('2d')!
  ctx.drawImage(image, left, top, width, height, 0, 0, width, height)
  const pixels = ctx.getImageData(0, 0, width, height)
  carveMarble(pixels.data)
  ctx.putImageData(pixels, 0, 0)
  map.image = atlas
  map.needsUpdate = true
  return map
}

// Isolate the inscription atlas from the large source image. It only needs
// GPU storage while in this part of the Backs. Render the untextured stone
// immediately, even on a slow connection or if the JPEG is unavailable.
function useMarble() {
  const stone = useMemo(() => {
    const surface = new T.MeshStandardMaterial({ color: 0xc6c3bb, vertexColors: true, roughness: 0.72 })
    const flank = new T.MeshStandardMaterial({ color: 0xaca398, vertexColors: true, roughness: 0.96 })

    const mesh = new T.Mesh(xuStoneGeometry(), [surface, flank])
    mesh.name = xuZhimo.name
    mesh.castShadow = mesh.receiveShadow = true
    return mesh
  }, [])
  const scene = useThree((s) => s.scene)
  const [nearby, setNearby] = useState(!progressiveTextures)
  // The engraving is just a few pixels at a distance. Leave time for
  // the download on approach and bring it forward for a zoomed view.
  useFrame(({ camera }) => {
    if (nearby) return
    const [x, z] = xuZhimo.view
    if (Math.hypot(camera.position.x - x, camera.position.z - z) <= 72 * camera.zoom) setNearby(true)
  })
  useEffect(() => {
    if (!nearby) return
    const request = new AbortController()
    const map = new T.Texture()
    map.name = xuPhoto
    map.colorSpace = T.SRGBColorSpace
    map.anisotropy = 8
    // Link the two textured materials while the file loads. The plain
    // stone shares the city's vertex-colour shader, even in reflections.
    const original = stone.material
    const engraved = original.map(
      (m, i) =>
        new T.MeshStandardMaterial({
          roughness: m.roughness,
          vertexColors: true,
          map,
          bumpMap: map,
          bumpScale: i === 0 ? 0.0018 : 0.012,
        })
    )
    // The polished marble was photographed in bright sunlight. Keep the
    // chisel cuts distinct under the game's softer reflected sky light.
    engraved[0].onBeforeCompile = (shader) => {
      shader.fragmentShader = shader.fragmentShader.replace(
        '#include <map_fragment>',
        `
        #include <map_fragment>
        #ifdef USE_MAP
          float luminanceStone=dot(sampledDiffuseColor.rgb,vec3(.299,.587,.114));
          float engraving=smoothstep(.13,.58,luminanceStone);
          diffuseColor.rgb*=mix(.135,.93,engraving);
        #endif
      `
      )
    }
    const cancel = progressiveTextures ? prepareShader(scene, new T.Mesh(stone.geometry, engraved)) : undefined
    loadMarble(map, request.signal).then(
      () => {
        if (!request.signal.aborted) stone.material = engraved
      },
      () => {
        // The plain stone remains visible if neither picture loads.
      }
    )
    return () => {
      request.abort()
      cancel?.()
      stone.material = original
      engraved.forEach((m) => m.dispose())
      map.dispose()
    }
  }, [nearby, scene, stone])
  useEffect(
    () => () => {
      stone.geometry.dispose()
      stone.material.forEach((m) => m.dispose())
    },
    [stone]
  )
  return stone
}

export function XuMemorial() {
  const stone = useMarble()
  const {
    view: [x, z],
    yaw,
  } = xuZhimo
  return <primitive object={stone} position={[x, terrainHeight(x, z), z]} rotation-y={yaw} />
}
