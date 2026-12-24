import { useEffect } from 'react'
import { useLoader } from '@react-three/fiber'
import {
  CanvasTexture,
  Loader,
  type LoadingManager,
  Texture,
  TextureLoader,
  type BufferGeometry,
  type Material,
} from 'three'
import { configurePhoto, loaderTexture } from './materials'
import { textureURL } from './textureURL'
import { progressiveTextures, startPreview, trackProjection } from './textureDetail'
import { firstUpload } from './firstUpload'

// These decorative maps load behind the same Suspense boundary as the player.
// A stalled response must not lock out controls. Resolve only once, so a late
// image can't trigger another shader compilation in the middle of a walk.
export async function optionalMap<T>(request: Promise<T>, fallback: () => T): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined
  const timeout = new Promise<never>((_, reject) => {
    timer = setTimeout(reject, 15000)
  })
  try {
    return await Promise.race([request, timeout])
  } catch {
    return fallback()
  } finally {
    clearTimeout(timer)
  }
}

// An HTML image's load event can precede pixel decoding. A whole row of
// elevations then decodes synchronously at first draw. Decode off the render
// path and let the browser reclaim decoded pixels between district visits.
export async function loadElevation(file: string, url: string, manager?: LoadingManager) {
  const html = new TextureLoader(manager)
  const projection = configurePhoto(loaderTexture(new Texture()), file, url)
  const preview = startPreview(projection, file, true)
  if (preview) {
    if (!(await preview)) {
      // Leaving the city canceled this projection. Let the next visit
      // request it again instead of fetching the full photo on exit.
      useLoader.clear(ElevationLoader, file)
      return projection
    }
    if (projection.image) {
      projection.userData.prepared = url !== file
      return projection
    }
  }
  for (const path of url === file ? [file] : [url, file]) {
    try {
      const prepared = path !== file && firstUpload(projection, path)
      if (prepared) {
        const map = await prepared
        map.userData.prepared = true
        return map
      }
      const map = await html.loadAsync(path)
      await map.image.decode?.()
      // A missing prepared WebP can be served from the original JPEG. Its
      // UVs are already in the original coordinate system.
      map.userData.prepared = path !== file
      return configurePhoto(loaderTexture(map), file, path)
    } catch {
      // A missing optional photograph must not abort its whole neighbourhood.
    }
  }
  return new Texture()
}

class ElevationLoader extends Loader<Texture> {
  override load(file: string, loaded: (texture: Texture) => void) {
    const ready = loadElevation(file, textureURL(file), this.manager).then(loaded)
    // Offline captures wait for the decoded elevation. TextureLoader's own
    // progress only spans the download, before image.decode() and fallbacks.
    if (!progressiveTextures) {
      this.manager.itemStart(file)
      void ready.finally(() => this.manager.itemEnd(file))
    }
  }
}

// The physics foundation waits on the tree maps. A failed decorative
// download must not keep the whole city behind the loading screen.
export class WoodLoader extends Loader<Texture> {
  override load(file: string, loaded: (map: Texture) => void) {
    const loader = new TextureLoader(this.manager)
    // An ordinary image can wait behind the whole row of shop previews
    // until this map times out. Match Three's request so it consumes the
    // priority hint without downloading the file twice.
    const hint = progressiveTextures ? document.createElement('link') : undefined
    if (hint) {
      hint.rel = 'preload'
      hint.as = 'image'
      hint.crossOrigin = loader.crossOrigin
      hint.fetchPriority = 'high'
      hint.href = file
      document.head.appendChild(hint)
    }
    void optionalMap(loader.loadAsync(file), () => {
      const image = document.createElement('canvas')
      image.width = image.height = 1
      // Leave missing cutout foliage transparent, with the branch geometry
      // intact. Use a flat normal or plain timber for bark and bridge beams.
      if (!file.endsWith('.png')) {
        const ctx = image.getContext('2d')!
        ctx.fillStyle = file.includes('nor_gl') ? '#8080ff' : '#795f48'
        ctx.fillRect(0, 0, 1, 1)
      }
      return new CanvasTexture(image)
    }).then((map) => {
      hint?.remove()
      loaded(loaderTexture(map))
    })
  }
}

export function preloadPhoto(file: string) {
  useLoader.preload(ElevationLoader, file)
}

// R3F cannot release geometry and material passed as mesh props. Each
// projection owns these objects, but its photograph can have other users.
export function useProjectionCleanup(geometry: BufferGeometry, material?: Material) {
  useEffect(() => () => geometry.dispose(), [geometry])
  useEffect(() => () => material?.dispose(), [material])
}

// These projections are in world coordinates, even across district changes.
export function useProjectionRange(map: Texture, geometry: BufferGeometry, level = 0) {
  useEffect(() => trackProjection(map, geometry, level), [map, geometry, level])
}

// Keep each photographed elevation in its own Suspense boundary.
export function usePhoto(file: string) {
  const map = useLoader(ElevationLoader, file)
  useEffect(() => {
    if (!map.image) return () => useLoader.clear(ElevationLoader, file)
  }, [file, map])
  return map
}
