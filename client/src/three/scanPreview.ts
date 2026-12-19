import { ImageLoader, Texture, TextureLoader } from 'three'
import { firstUpload } from './firstUpload'
import { startPreview } from './textureDetail'

declare const __CAMWALK_SCAN_PREVIEWS__: Record<string, string>
const previews = typeof __CAMWALK_SCAN_PREVIEWS__ === 'undefined' ? {} : __CAMWALK_SCAN_PREVIEWS__

function preview(file: string) {
  if (typeof ImageData === 'undefined') return
  const pixels = previews[file]
  if (pixels)
    return new ImageData(
      Uint8ClampedArray.from(atob(pixels), (c) => c.charCodeAt(0)),
      16,
      16
    )
  // An empty normal map points away from the surface and zero roughness
  // makes paving look like a mirror. Start with a flat, matte surface.
  if (file.endsWith('-normal.jpg')) return new ImageData(new Uint8ClampedArray([128, 128, 255, 255]), 1, 1)
  if (file.endsWith('-rough.jpg')) return new ImageData(new Uint8ClampedArray([204, 204, 204, 255]), 1, 1)
}

export function loadScan(file: string, url: string) {
  const small = preview(file)
  if (!small) return new TextureLoader().load(url)
  const map = new Texture()
  map.image = small
  map.needsUpdate = true
  if (startPreview(map, file)) return map
  const loader = new ImageLoader()
  function replace(image: HTMLImageElement) {
    // WebGL texture storage has immutable dimensions. Release the preview
    // before uploading the full scan, keeping all material references intact.
    map.dispose()
    map.image = image
    map.needsUpdate = true
  }
  // The shared texture can survive an entire session. Give a transient
  // failure of the original JPEG one retry, even for direct normal scans.
  const retry = () => setTimeout(() => loader.load(file, replace), 1200)
  const original = () => loader.load(file, replace, undefined, retry)
  const prepared = firstUpload(map, url, true)
  if (prepared) void prepared.catch(original)
  else if (url === file) original()
  else loader.load(url, replace, undefined, original)
  return map
}
