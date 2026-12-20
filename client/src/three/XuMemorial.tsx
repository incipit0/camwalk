import { useEffect, useMemo } from 'react'
import { terrainHeight } from '@camwalk/shared'
import * as T from 'three'
import { xuZhimo } from '../geo/xuZhimo'
import { Model } from './Model'
import { type Kit, terrain } from './kit'
import { xuGarden } from './XuGarden'
import { xuAtlas, xuStoneGeometry } from './XuStone'

// The low black board is on the right of the stone when approaching from
// King's Bridge. The text is a short account of the original garden notice.
function garden(k: Kit) {
  terrain(k, () => xuGarden(k))
  const { view, yaw, board } = xuZhimo
  // Keep the notice and its lettering in a single rigid frame.
  k.at(view[0], 0, view[1], yaw, () => {
    k.at(board.x, k.ground(board.x, board.z), board.z, -0.13, () => {
      const h = board.height - 0.107
      const metal = 'metal:#282c30'
      for (const side of [-1, 1]) {
        const x = side * board.width * 0.36
        k.box(x, 0.221, -0.018, 0.021, 0.46, 0.022, metal)
        for (const y of [h - 0.071, h + 0.071])
          k.cyl(x, y, 0.015, 0.006, 0.006, 0.009, 'metal:#c5c6c2', 10, Math.PI / 2)
      }
      k.box(0, h, 0, board.width, 0.214, 0.019, '#262a32')
      const lines = [
        'In memory of Chinese poet Xu Zhimo (1897–1931)',
        'who studied at King’s in 1921–1922. Lines from',
        '“A Second Farewell to Cambridge”.',
      ]
      for (const [j, text] of lines.entries()) {
        const w = j === 2 ? 0.422 : 0.627
        k.sign((w - 0.627) / 2, h + (1 - j) * 0.041, 0.012, w, 0.04, text, '#262a32', '#eeefe6', 0, {
          font: 'Georgia,serif',
          weight: 600,
          height: 0.84,
          pixelsPerMetre: 1750,
        })
      }
    })
  })
}

// Engraved strokes can disappear in a mip level before the viewer reaches
// the stone. Estimate their shadow relative to nearby marble before mipmaps
// are built. The five baselines are in the source camera's pixel coordinates.
function carving(ctx: CanvasRenderingContext2D) {
  const { left, top, width, height } = xuAtlas
  const region = ctx.getImageData(0, 0, width, height)
  const p = region.data
  // The exposed grain in the central vein has darkened since the source
  // picture. Follow its irregular contour, leaving the polished lip bare.
  for (let x = 766; x < 1870; x++) {
    const y0 =
      x < 1100 ? 1210 - (x - 766) * 0.24 : x < 1600 ? 1130 + (x - 1100) * 0.19 : 1225 - (x - 1600) * 0.19
    for (let y = Math.floor(y0); y < y0 + 208; y++) {
      const i = ((y - top) * width + x - left) * 4
      const grain = T.MathUtils.smoothstep(225 - p[i + 1], 8, 51)
      const edge = T.MathUtils.smoothstep(y - y0, 0, 31) * T.MathUtils.smoothstep(y0 + 208 - y, 0, 62)
      const d = grain * edge * T.MathUtils.smoothstep(1870 - x, 0, 97)
      p[i] *= 1 - d * 0.385
      p[i + 1] *= 1 - d * 0.338
      p[i + 2] *= 1 - d * 0.43
    }
  }
  const darkness = new Uint8Array(width * height)
  for (const [start, end, y0, slope, h] of [
    [1150, 1798, 842, 0.083, 59],
    [1151, 1970, 1007, 0.112, 68],
    [907, 1596, 1383, 0.234, 66],
    [893, 1641, 1564, 0.231, 71],
    [805, 1637, 1747, 0.307, 56],
  ]) {
    for (let x = start; x < end; x++) {
      const line = Math.round(y0 + slope * (x - start)) - top
      for (let y = line - h; y <= line + h; y++) {
        const at = y * width + x - left
        const i = at * 4 + 1
        const d = width * 32
        const base =
          (p[i - 32] +
            p[i + 32] +
            p[i - d] +
            p[i + d] +
            p[i - d - 24] +
            p[i + d + 24] +
            p[i - d + 24] +
            p[i + d - 24]) /
          8
        const shade = Math.min(235, Math.max(0, (base - p[i] - 9) * 8.7))
        if (!shade) continue
        // Spread narrow cuts into the nearest texels where the carving
        // was lit from one side in the reference photograph.
        darkness[at] = Math.max(darkness[at], shade)
        for (const j of [at - 1, at + 1, at - width, at + width])
          darkness[j] = Math.max(darkness[j], shade * 0.79)
      }
    }
  }
  for (let i = 0; i < darkness.length; i++) {
    if (!darkness[i]) continue
    const light = 1 - darkness[i] / 255
    for (let c = 0; c < 3; c++) p[i * 4 + c] *= light
  }
  ctx.putImageData(region, 0, 0)
}

// Isolate the inscription atlas from the large source image. It only needs
// GPU storage while in this part of the Backs. Render the untextured stone
// immediately, even on a slow connection or if the JPEG is unavailable.
function useMarble() {
  const stone = useMemo(() => {
    const surface = new T.MeshStandardMaterial({ color: 0xc6c3bb, vertexColors: true, roughness: 0.72 })
    const flank = new T.MeshStandardMaterial({ color: 0xaca398, vertexColors: true, roughness: 0.96 })
    // The polished marble was photographed in bright sunlight. Keep the
    // chisel cuts distinct under the game's softer reflected sky light.
    surface.onBeforeCompile = (shader) => {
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
    const mesh = new T.Mesh(xuStoneGeometry(), [surface, flank])
    mesh.name = xuZhimo.name
    mesh.castShadow = mesh.receiveShadow = true
    return mesh
  }, [])
  useEffect(() => {
    let map: T.CanvasTexture | undefined
    let active = true
    new T.ImageLoader().load('/xu-zhimo/stone.jpg', (image) => {
      if (!active) return
      const { left, top, width, height } = xuAtlas
      const atlas = document.createElement('canvas')
      atlas.width = width
      atlas.height = height
      const ctx = atlas.getContext('2d')!
      ctx.drawImage(image, left, top, width, height, 0, 0, width, height)
      carving(ctx)
      map = new T.CanvasTexture(atlas)
      map.colorSpace = T.SRGBColorSpace
      map.anisotropy = 8
      for (const [i, m] of stone.material.entries()) {
        m.map = map
        m.color.set(0xffffff)
        m.bumpMap = map
        m.bumpScale = i === 0 ? 0.0018 : 0.012
        m.needsUpdate = true
      }
    })
    return () => {
      active = false
      map?.dispose()
      stone.geometry.dispose()
      stone.material.forEach((m) => m.dispose())
    }
  }, [stone])
  return stone
}

export function XuMemorial() {
  const stone = useMarble()
  const {
    view: [x, z],
    yaw,
  } = xuZhimo
  return (
    <>
      <Model paint={garden} />
      <primitive object={stone} position={[x, terrainHeight(x, z), z]} rotation-y={yaw} />
    </>
  )
}
