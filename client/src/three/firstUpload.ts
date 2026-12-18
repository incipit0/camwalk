import type { Texture, WebGLRenderer } from 'three'
import { preparedTextures } from './textureURL'

// A fetch for a bitmap cannot reuse the browser's decoded <img> cache.
// Keep the compressed files only, and prune superseded content hashes.
// Storage may be disabled, unavailable on HTTP, or out of quota.
async function openCache() {
  const cache = await caches.open('camwalk-opening-v1')
  for (const key of await cache.keys()) {
    if (!preparedTextures.has(new URL(key.url).pathname)) await cache.delete(key)
  }
  return cache
}

// Large WebPs can decode synchronously in texSubImage2D, even after
// HTMLImageElement.decode(). Decode the encoded bytes on the browser's
// bitmap path while the street is assembled, with a bounded working set.
class Opening {
  private pending = 0
  private queue: (() => void)[] = []
  private cache?: Promise<Cache | undefined>

  constructor(public renderer: WebGLRenderer | null) {}

  async load(map: Texture, url: string, preview: boolean) {
    const cache = await (this.cache ??= openCache().catch(() => undefined))
    const cached = await cache?.match(url).catch(() => undefined)
    if (cached) {
      try {
        return await this.upload(await cached.blob(), map, preview)
      } catch {
        await cache?.delete(url).catch(() => false)
      }
    }
    const response = await fetch(url, { cache: 'force-cache' })
    if (!response.ok) throw new Error('Unavailable texture ' + url)
    const blob = await response.blob()
    await this.upload(blob, map, preview)
    if (cache && !/no-store/i.test(response.headers.get('Cache-Control') ?? '')) {
      void cache.put(url, new Response(blob)).catch(() => {})
    }
    return map
  }

  async upload(blob: Blob, map: Texture, preview: boolean) {
    if (this.pending >= 4) await new Promise<void>((resolve) => this.queue.push(resolve))
    else this.pending++
    try {
      const url = URL.createObjectURL(blob)
      const image = new Image()
      let bitmap: ImageBitmap | undefined
      try {
        // Start both decoders before giving the main thread back to scene
        // construction. The next load callback may follow a long draw.
        const ready = new Promise<boolean>((resolve) => {
          image.onload = () => resolve(true)
          image.onerror = () => resolve(false)
          image.src = url
        })
        if (this.renderer)
          bitmap = await createImageBitmap(blob, {
            imageOrientation: 'flipY',
            colorSpaceConversion: 'none',
            premultiplyAlpha: 'none',
          }).catch(() => undefined)
        if (!(await ready)) {
          bitmap?.close()
          throw new Error('Invalid scene image')
        }
      } finally {
        image.onload = image.onerror = null
        URL.revokeObjectURL(url)
      }
      if (preview) map.dispose()
      map.image = image
      map.needsUpdate = true
      if (bitmap) {
        try {
          if (this.renderer) {
            map.image = bitmap
            this.renderer.initTexture(map)
          }
        } finally {
          // Retain an ordinary, recoverable image for context restoration.
          // Replacing only source.data does not queue another GPU upload.
          map.image = image
          bitmap.close()
        }
      }
      return map
    } finally {
      const next = this.queue.shift()
      if (next) next()
      else this.pending--
    }
  }
}

let opening: Opening | undefined

export function beginUploads(renderer: WebGLRenderer) {
  const batch = new Opening(renderer)
  opening = batch
  return () => {
    if (opening === batch) opening = undefined
    batch.renderer = null
  }
}

export function endUploads(renderer: WebGLRenderer) {
  if (opening?.renderer === renderer) opening = undefined
}

export function firstUpload(map: Texture, url: string, preview = false) {
  const batch = opening
  // Only Vite's content-addressed scene maps are safe for force-cache.
  if (!batch || typeof createImageBitmap !== 'function' || !preparedTextures.has(url)) return
  return batch.load(map, url, preview)
}
