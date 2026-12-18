import * as T from 'three'
import { rooms } from '../../three/materials'
import { roomExposures } from '../../three/textureURL'

// Only these CC0 interiors may be carried over from the window shader.
const creators: Record<string, string> = {
  comfy_cafe: 'Sergej Majboroda',
  decor_shop: 'Sergej Majboroda',
  phone_shop: 'Philip Modin',
  warm_restaurant: 'Greg Zaal and Jarod Guest',
  gear_store: 'Dimitrios Savva and Jarod Guest',
}

// Apply the same linear exposure as the shop shader. The standalone
// exporter reads the original HDRs without Vite's prepared scene maps.
function expose(image: { width: number; height: number; data: ArrayBufferView }, exposure: number) {
  if (!(image.data instanceof Uint16Array) || !Number.isFinite(exposure) || exposure <= 0)
    throw new Error('Expected an HDR room with a known exposure')
  const canvas = document.createElement('canvas')
  canvas.width = image.width
  canvas.height = image.height
  const context = canvas.getContext('2d')!
  const pixels = context.createImageData(image.width, image.height)
  const table = new Uint8ClampedArray(0x7c00)
  const color = new T.Color()
  for (let i = 0; i < table.length; i++) {
    const value = T.DataUtils.fromHalfFloat(i) * exposure
    table[i] = 255 * color.setScalar(value / (0.82 + value)).convertLinearToSRGB().r
  }
  for (let i = 0; i < image.data.length; i += 4) {
    for (let j = i; j < i + 3; j++) pixels.data[j] = table[image.data[j]]
    pixels.data[i + 3] = 255
  }
  context.putImageData(pixels, 0, 0)
  return canvas
}

export function backdrop(name: string, map: T.Texture, textures: Map<string, T.Texture>) {
  const path = rooms.get(name)
  const id = path?.match(/^\/materials\/(\w+)\.(?:jpg|hdr)$/)?.[1]
  if (!path || !id || !Object.hasOwn(creators, id) || !map.image?.width) return
  let texture = textures.get(path)
  if (!texture) {
    const image = map instanceof T.DataTexture ? expose(map.image, roomExposures[path]) : map.image
    texture = new T.Texture(image)
    // Photo's ImageBitmapLoader already flips decoded pixels vertically.
    texture.flipY = typeof ImageBitmap === 'undefined' || !(image instanceof ImageBitmap)
    texture.wrapS = T.RepeatWrapping
    texture.name = id
    texture.colorSpace = T.SRGBColorSpace
    texture.userData.mimeType = 'image/jpeg'
    textures.set(path, texture)
  }
  return {
    texture,
    credit: {
      file: path.split('/').at(-1),
      creator: creators[id],
      source: 'https://polyhaven.com/a/' + id,
      license: 'CC0-1.0',
    },
  }
}

// Freeze the head-on view through each pane. Preserve the panorama's
// horizontal seam by leaving the U coordinate free to cross 0 and 1.
export function windowUV(uv: T.Vector2, x: number, y: number, section: number, dx = 0, dy = 0) {
  const u = (x: number) => Math.atan2(x, 2.75) / (2 * Math.PI)
  const v = (y: number) => Math.atan2(y, Math.hypot(x + dx, 2.75)) / Math.PI
  uv.set(section + u(x + dx), 0.48 + v(y + dy))
  // The shallow returns of very wide shopfronts can project to less
  // than a half-float step. Give them at least one 1024px texel across
  // the thickness, leaving the front and back exactly as authored.
  if (dx && Math.abs(u(x + dx) - u(x)) < 1 / 2048) uv.x = section + u(x) + Math.sign(dx) / 2048
  if (dy && Math.abs(v(y + dy) - v(y)) < 1 / 2048) uv.y = 0.48 + v(y) + Math.sign(dy) / 2048
}
