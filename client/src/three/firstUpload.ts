import type { Texture, WebGLRenderer } from 'three'
import { BitmapDecoder } from './bitmapDecoder'
import { foreground, photoCrops, preparedTextures, previewURL, replayablePhoto } from './textureURL'

// These few permanent elevations can return to their thumbnail while
// away. Retain the compressed response in memory, including uncropped
// originals. Only hashed builds are eligible for persistent storage.
const sources = new WeakMap<Texture, { url: string; blob: Blob; preview: HTMLImageElement }>()

export function savedPreview(map: Texture) {
  return sources.get(map)?.preview
}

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

// A network change can interrupt dozens of queued images together. Spread
// their single retries over a short interval while the connection recovers.
const retryDelay = () => 150 + Math.random() * 200

// Large WebPs can decode synchronously in texSubImage2D, even after
// HTMLImageElement.decode(). Decode the encoded bytes on the browser's
// bitmap path while the street is assembled, with a bounded working set.
class Uploads {
  opening = true
  readonly decoder = new BitmapDecoder()
  private pending = 0
  private urgent: (() => void)[] = []
  private queue: (() => void)[] = []
  private lateOpening = Promise.resolve()
  private cache?: Promise<Cache | undefined>

  constructor(public renderer: WebGLRenderer | null) {}

  // Opening requests can still populate shared images after unmount.
  // Promotions belong to a particular view and must not overwrite a newer one.
  private check(signal?: AbortSignal) {
    if (!signal) return
    signal.throwIfAborted()
    if (active !== this) throw new DOMException('Texture session ended', 'AbortError')
  }

  async load(map: Texture, url: string, replace: boolean, signal?: AbortSignal) {
    this.check(signal)
    if (signal && url === previewURL(map.name)) return this.preview(map, url, signal)
    // Only fingerprinted assets can be shared across visits. The current
    // texture can still replay its own source when it returns to view.
    const prepared = preparedTextures.has(url)
    const source = sources.get(map)
    if (source?.url === url) return this.upload(source.blob, map, replace, signal)
    const sameCrop = prepared || (map.name === url && !photoCrops[map.name])
    const preview = signal && sameCrop && replayablePhoto(map.name) ? map.image : undefined
    const upload = async (blob: Blob, retain = true) => {
      await this.upload(blob, map, replace, signal)
      if (preview && retain && !signal?.aborted) sources.set(map, { url, blob, preview })
      return map
    }
    const cache = prepared ? await (this.cache ??= openCache().catch(() => undefined)) : undefined
    const cached = await cache?.match(url).catch(() => undefined)
    if (cached) {
      try {
        return await upload(await cached.blob())
      } catch {
        this.check(signal)
        await cache?.delete(url).catch(() => false)
      }
    }
    this.check(signal)
    // The connection can drop after the headers, during blob(). A real
    // HTTP miss still takes the original path immediately.
    const download = async () => {
      const response = await fetch(url, { cache: prepared ? 'force-cache' : 'default', signal })
      if (!response.ok) return
      return { blob: await response.blob(), headers: response.headers }
    }
    const result = await download().catch(async (error) => {
      if (!prepared) throw error
      this.check(signal)
      await new Promise((resolve) => setTimeout(resolve, retryDelay()))
      this.check(signal)
      return download()
    })
    if (!result) throw new Error('Unavailable texture ' + url)
    const { blob, headers } = result
    const retain = !/no-store/i.test(headers.get('Cache-Control') ?? '')
    await upload(blob, retain)
    if (cache && retain) {
      void cache.put(url, new Response(blob)).catch(() => {})
    }
    return map
  }

  // Thumbnails fit the browser's image cache. Sending every small image
  // through a second bitmap decoder and initTexture can leave dozens of
  // uploads after controls appear, including for streets behind the player.
  private async preview(map: Texture, url: string, signal: AbortSignal) {
    const image = new Image()
    image.decoding = 'async'
    // These small images provide the first layer of the street. Otherwise
    // Chrome can queue them behind megabytes of full-size photographs.
    image.fetchPriority = 'high'
    await new Promise<void>((resolve, reject) => {
      let retry: ReturnType<typeof setTimeout> | undefined
      // Bound the network wait only. The main thread can still be building
      // the city or decoding other photos after the bytes have arrived.
      const timeout = setTimeout(
        () => {
          if (image.complete && image.naturalWidth) finish()
          else abort()
        },
        foreground.has(map.name) ? 15000 : 60000
      )
      function finish(error?: unknown) {
        clearTimeout(timeout)
        clearTimeout(retry)
        signal.removeEventListener('abort', abort)
        image.onload = image.onerror = null
        if (error) reject(error)
        else resolve()
      }
      function abort() {
        image.removeAttribute('src')
        finish(signal.reason ?? new Error('Timed out loading ' + url))
      }
      image.onload = () => finish()
      // A failed batch of thumbnails would otherwise request full photos
      // across several streets. Retry once within the same deadline.
      image.onerror = () => {
        if (retry !== undefined) return finish(new Error('Unavailable preview ' + url))
        retry = setTimeout(() => {
          image.src = url
        }, retryDelay())
      }
      signal.addEventListener('abort', abort, { once: true })
      image.src = url
    })
    return this.decode(map, signal, async () => {
      await image.decode?.()
      this.check(signal)
      map.dispose()
      map.image = image
      map.needsUpdate = true
    })
  }

  // Only occupy a decoder after the bytes arrive. A slow district download
  // must not block the foreground or the next stop on a walk.
  private async decode(map: Texture, signal: AbortSignal | undefined, update: () => Promise<void>) {
    const queue = foreground.has(map.name) ? this.urgent : this.queue
    if (this.pending >= 4) await new Promise<void>((resolve) => queue.push(resolve))
    else this.pending++
    try {
      this.check(signal)
      await update()
      return map
    } finally {
      const next = this.urgent.shift() ?? this.queue.shift()
      if (next) next()
      else this.pending--
    }
  }

  private upload(blob: Blob, map: Texture, replace: boolean, signal?: AbortSignal) {
    // Large opening responses can arrive together just as walking starts.
    // Feed those stragglers into the decoder one at a time. Requests tied
    // to the current view have a signal and can always go straight through.
    if (this.opening || signal) return this.decodeFull(blob, map, replace, signal)
    const uploaded = this.lateOpening.then(() => this.decodeFull(blob, map, replace))
    // The caller handles fallback. Neither an error nor the texture itself
    // should be carried into the next upload.
    this.lateOpening = uploaded.then(
      () => {},
      () => {}
    )
    return uploaded
  }

  private decodeFull(blob: Blob, map: Texture, replace: boolean, signal?: AbortSignal) {
    return this.decode(map, signal, async () => {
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
        if (this.renderer && typeof createImageBitmap === 'function') {
          try {
            const options: ImageBitmapOptions = {
              imageOrientation: 'flipY',
              colorSpaceConversion: 'none',
              premultiplyAlpha: 'none',
            }
            // A worker download must never gate the opening. After controls
            // are ready, keep the heavy decodes off the animation thread.
            if (!this.opening) bitmap = await this.decoder.decode(blob, options)
            if (!bitmap && this.renderer) {
              this.check(signal)
              bitmap = await createImageBitmap(blob, options)
            }
          } catch {
            // The browser may reject the bitmap options for this image.
          }
        }
        if (!(await ready)) throw new Error('Invalid scene image')
        if (!bitmap) await image.decode?.()
        this.check(signal)
        if (replace) map.dispose()
        map.image = image
        map.needsUpdate = true
        if (bitmap && this.renderer && !this.renderer.getContext?.().isContextLost()) {
          try {
            map.image = bitmap
            this.renderer.initTexture(map)
          } finally {
            // Retain an ordinary, recoverable image for context restoration.
            // Replacing only source.data does not queue another GPU upload.
            map.image = image
          }
        }
      } finally {
        bitmap?.close()
        image.onload = image.onerror = null
        URL.revokeObjectURL(url)
      }
    })
  }
}

let active: Uploads | undefined

export function beginUploads(renderer: WebGLRenderer) {
  const batch = new Uploads(renderer)
  active = batch
  return () => {
    if (active === batch) active = undefined
    batch.renderer = null
    batch.decoder.close()
  }
}

export function endUploads(renderer: WebGLRenderer) {
  if (active?.renderer === renderer) active.opening = false
}

export function openingUploads() {
  return active?.opening
}

export function firstUpload(map: Texture, url: string, replace = false) {
  const batch = active
  if (!batch?.opening || typeof createImageBitmap !== 'function' || !url.endsWith('.webp')) return
  return batch.load(map, url, replace)
}

export async function detailUpload(map: Texture, url: string, signal: AbortSignal): Promise<Texture> {
  if (!active) throw new DOMException('Texture session ended', 'AbortError')
  return active.load(map, url, true, signal)
}
