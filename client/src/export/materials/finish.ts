import * as T from 'three'
import { backdrop } from './interior'

// Keep a positive list. Kit also uses photos with their own attribution
// and crop rules. Window panoramas have a separate allowlist.
// Source credits and original scans live in client/public/materials/.
const scans = new Map<string, [string, string]>([
  ['stone', ['sandstone_blocks_08', 'Rob Tuytel']],
  ['brick', ['brick_wall_006', 'Jan Burghardt']],
  ['pavement', ['large_grey_tiles', 'Rob Tuytel']],
  ['asphalt', ['asphalt_04', 'Sergej Majboroda and Jenelle van Heerden']],
  ['slate', ['roof_slates_03', 'Rob Tuytel']],
  ['cobble', ['cobblestone_pavement', 'Charlotte Baglioni']],
  ['grass', ['grass_path_2', 'Poly Haven']],
  ['stock', ['yellow_brick', 'Rob Tuytel']],
  ['plaster', ['white_plaster_02', 'Rob Tuytel']],
  ['flint', ['rock_wall_09', 'Dimitrios Savva']],
  ['rubble', ['stone_brick_wall_001', 'Dimitrios Savva and Rico Cilliers']],
  ['flags', ['granite_tile_03', 'Charlotte Baglioni']],
  ['setts', ['pavement_05', 'Jan Burghardt']],
  ['herringbone', ['herringbone_pavement', 'Charlotte Baglioni']],
  ['pavers', ['herringbone_brick', 'Rob Tuytel']],
  ['pantile', ['roof_09', 'Rob Tuytel']],
  ['foliage', ['https://opengameart.org/content/paramecijs-vegetation-base-texture-pack', 'paramecij']],
])

export type Paint = T.MeshStandardMaterial | T.MeshBasicMaterial

// Several masonry finishes boost the scan above 1 in linear light. glTF
// clamps both baseColorFactor and COLOR_0. Bake that gain into the pixels
// so, for example, pale plaster doesn't turn grey in a neutral render.
function diffuse(image: HTMLImageElement, gain: T.Color) {
  const canvas = document.createElement('canvas')
  const scale = Math.min(1, 1024 / Math.max(image.width, image.height))
  canvas.width = Math.round(image.width * scale)
  canvas.height = Math.round(image.height * scale)
  const context = canvas.getContext('2d')!
  context.drawImage(image, 0, 0, canvas.width, canvas.height)
  if (!gain.equals(new T.Color())) {
    const table = new Uint8ClampedArray(256 * 3)
    for (let i = 0; i < 256; i++) {
      const c = new T.Color()
        .setScalar(i / 255)
        .convertSRGBToLinear()
        .multiply(gain)
        .convertLinearToSRGB()
      c.multiplyScalar(255).toArray(table, 3 * i)
    }
    const pixels = context.getImageData(0, 0, canvas.width, canvas.height)
    const data = pixels.data
    for (let i = 0; i < data.length; i += 4) {
      data[i] = table[data[i] * 3]
      data[i + 1] = table[data[i + 1] * 3 + 1]
      data[i + 2] = table[data[i + 2] * 3 + 2]
    }
    context.putImageData(pixels, 0, 0)
  }
  const texture = new T.CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = T.RepeatWrapping
  texture.colorSpace = T.SRGBColorSpace
  texture.userData.mimeType = 'image/jpeg'
  return texture
}

export function finish(source: Paint, sign: boolean, textures: Map<string, T.Texture>, warnings: Set<string>) {
  const pbr = source instanceof T.MeshStandardMaterial ? source : undefined
  const material = new T.MeshStandardMaterial({
    vertexColors: true,
    roughness: pbr?.roughness ?? 1,
    metalness: pbr?.metalness ?? 0,
    side: source.side === T.DoubleSide ? T.DoubleSide : T.FrontSide,
    transparent: source.transparent,
    opacity: source.opacity,
    alphaTest: source.alphaTest,
  })
  const key = source.customProgramCacheKey()
  const metres = key === 'cambridge-metre-uv' || key === 'flint-true'
  const uvTransform = new T.Matrix3()
  const tint = source.color.clone()
  const map = source.map
  const room = map && backdrop(source.name, map, textures)
  let label = 'paint'
  if (map) {
    if (map.matrixAutoUpdate) map.updateMatrix()
    uvTransform.copy(map.matrix)
  }
  if (sign && map) {
    // Kit signs lazily rasterise in this zero-argument callback. There
    // is deliberately no renderer or WebGL context in the export path.
    if (!map.image) Reflect.apply(source.onBeforeRender, source, [])
    if (!map.image) throw new Error('Kit sign did not produce an image')
    const artwork = new T.CanvasTexture(map.image)
    artwork.colorSpace = T.SRGBColorSpace
    material.map = artwork
    material.emissiveMap = artwork
    if (pbr) material.emissive.copy(pbr.emissive)
    label = 'sign'
  } else if (room) {
    material.map = material.emissiveMap = room.texture
    material.emissive.setScalar(0.26)
    material.userData.credit = room.credit
    warnings.add('Shop windows use a fixed view of a generic interior.')
  } else if (map && pbr?.roughnessMap?.format === T.RedFormat) {
    const src: string = map.image?.src ?? ''
    const name = src.match(/\/(?:scene-)?([a-z]+)-diff(?:-[a-f0-9]+)?\.(?:jpg|webp)$/)?.[1]
    const credit = name && scans.get(name)
    if (name && credit) {
      label = name
      const id = [name, ...tint.toArray()].join('/')
      let texture = textures.get(id)
      if (!texture) {
        texture = diffuse(map.image, tint)
        texture.name = name + '-diff'
        textures.set(id, texture)
      }
      material.map = texture
      material.userData.credit = {
        file: name + '-diff.jpg',
        creator: credit[1],
        source: new URL(credit[0], 'https://polyhaven.com/a/').href,
        license: 'CC0-1.0',
      }
      tint.setScalar(1)
    } else warnings.add('A missing or uncredited diffuse scan was replaced with a flat tint.')
  } else if (map) {
    label = material.roughness < 0.5 ? 'window' : 'facade'
    if (label === 'window') tint.multiply(new T.Color(0x748b9c))
    warnings.add('Photo and shader backdrops were replaced with tinted surfaces.')
  } else if (!pbr) {
    label = 'light'
  } else if (source.transparent) {
    label = 'plate glass'
    // Kit computes this pane's alpha per view, starting at .115 head-on.
    if (source.opacity === 1 && !source.depthWrite) material.opacity = 0.15
  } else if (pbr.roughness < 0.25) label = 'glass'
  else if (pbr.metalness > 0.5) label = 'metal'

  // Preserve the authored finish for Blender. Earth Online's building
  // materials can also recognise glass and metal by these name suffixes.
  const name = source.name || label
  const suffix = name === 'leaded' || name === 'plateGlass' ? ':glass' : ''
  material.name = 'camwalk:' + name + suffix
  return { material, metres, tint, uvTransform, room: !!room }
}
