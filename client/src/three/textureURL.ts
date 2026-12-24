import type { Texture } from 'three'

// Vite supplies content-hashed URLs for the prepared textures. Node
// geometry tools and standalone Vite probes can still use the originals.
declare const __CAMWALK_TEXTURES__: Record<string, string>
declare const __CAMWALK_PREVIEW_URLS__: Record<string, string>
const urls: Record<string, string> = typeof __CAMWALK_TEXTURES__ === 'undefined' ? {} : __CAMWALK_TEXTURES__
const previews = typeof __CAMWALK_PREVIEW_URLS__ === 'undefined' ? {} : __CAMWALK_PREVIEW_URLS__

export function textureURL(source: string) {
  return urls[source] ?? source
}

export function previewURL(source: string): string | undefined {
  // Tone-mapped rooms already load at full detail. Only use their small
  // JPEGs if the prepared WebP fails to download or decode.
  return roomExposures[source] ? undefined : previews[source]
}

export function photoFallbackURL(source: string): string | undefined {
  return roomExposures[source] ? previews[source] : source
}

// These façades are visible down King's Parade before their districts
// have finished building. Only the small images need an early start.
export const skyline = {
  senate: '/senate/south.jpg',
  schools: '/senate/schools.jpg',
  caius: '/senate/caius.jpg',
  stmary: '/market-photo/stmary.jpg',
}

// These fill the opening view. Show a first pass while the city is
// assembled and start the full image as soon as that pass is ready.
// Keep the long south elevation on the full path. Its modelled tracery
// can stand alone briefly, but the first zoom needs the original glass.
export const openingPhotos = new Set([
  '/chapel/porters.jpg',
  '/chapel/east-wall.jpg',
  '/chapel/east.jpg',
  '/chapel/screen.jpg',
  '/parade-photo/4.jpg',
  '/parade-photo/6.jpg',
  '/parade-photo/7.jpg',
])
// Permanent projections with matching previews. Only the opening subset
// has startup priority. The rest first need an actual close view.
export function replayablePhoto(file: string) {
  // Keep the Guildhall and No. 12 out. They also supply individual
  // windows on other buildings outside the projection's bounds.
  return (
    openingPhotos.has(file) ||
    file.startsWith('/parade-photo/') ||
    file.startsWith('/market-hill/') ||
    file === '/market-photo/1-3.webp' ||
    file === '/senate/trinity.jpg' ||
    file === '/senate/shop.jpg'
  )
}

export const foreground = new Set([
  '/materials/asphalt-diff.jpg',
  '/materials/cobble-diff.jpg',
  ...openingPhotos,
])

// Keep only this build's content-addressed textures in the opening cache.
export const preparedTextures = new Set(Object.values(urls))

// Both outdoor maps retain the original angular resolution. The courtyard
// peaks below 4 in linear radiance. The sky needs a wider range for the sun.
export const outdoor = {
  environment: '/materials/cambridge.hdr',
  sky: '/materials/sky.hdr',
  range: 4,
  skyKnee: 2,
}

// Trim only unused borders, in multiples of 64 source pixels. Leave at
// least another 64 before the first UV sample on each trimmed edge for
// anisotropic filtering and mipmaps. See photoCrops.test.ts.
function trim(
  sourceWidth: number,
  sourceHeight: number,
  left: number,
  top: number,
  right: number,
  bottom: number
) {
  const width = sourceWidth - left - right
  const height = sourceHeight - top - bottom
  return { sourceWidth, sourceHeight, rect: { left, top, width, height } }
}
type PhotoCrop = ReturnType<typeof trim>
export const photoCrops: Record<string, PhotoCrop> = {
  '/chapel/south.jpg': trim(3785, 1785, 704, 768, 512, 192),
  '/chapel/east.jpg': trim(3024, 2016, 256, 640, 512, 0),
  '/chapel/west.jpg': trim(1920, 1430, 64, 192, 1344, 0),
  '/chapel/gate.jpg': trim(1920, 1280, 768, 768, 448, 0),
  '/chapel/porters.jpg': trim(1920, 2527, 0, 256, 128, 192),
  '/chapel/screen.jpg': trim(3024, 2016, 448, 0, 64, 832),
  '/chapel/east-wall.jpg': trim(2016, 3024, 192, 832, 768, 640),
  '/market-photo/clock.jpg': trim(2048, 917, 512, 64, 832, 0),
  '/memorials/pitt.jpg': trim(2112, 2816, 384, 0, 448, 448),
  '/memorials/hitcham.jpg': trim(2816, 2112, 320, 0, 320, 384),
  '/parade-photo/4.jpg': trim(1996, 3000, 64, 256, 64, 448),
  '/parade-photo/5.jpg': trim(960, 1276, 0, 192, 576, 192),
  '/parade-photo/6.jpg': trim(1996, 3000, 192, 320, 128, 64),
  '/parade-photo/13.jpg': trim(960, 1443, 128, 256, 64, 0),
  '/queens/lodge.jpg': trim(1920, 1440, 832, 0, 0, 704),
  '/queens/essex.jpg': trim(1920, 1469, 128, 320, 448, 320),
  '/queens/tower.jpg': trim(1920, 2559, 192, 640, 832, 256),
  '/queens/bridge.jpg': trim(1920, 1440, 0, 192, 192, 512),
  // Keep the full books and market-passage photos for the reflection shader.
  '/sidney-north/blue-boar.jpg': trim(1920, 1440, 0, 0, 64, 384),
  '/sidney-north/book-upper.jpg': trim(960, 1446, 0, 320, 576, 512),
  '/sidney-north/fopp.jpg': trim(960, 720, 0, 64, 384, 192),
  '/sidney-north/green.jpg': trim(960, 1200, 448, 128, 0, 320),
  '/sidney-north/grocer.jpg': trim(1920, 1440, 640, 0, 128, 192),
  '/sidney-north/grocer-entrance.jpg': trim(960, 960, 640, 384, 0, 128),
  '/sidney-north/hobbs.jpg': trim(960, 720, 320, 192, 128, 192),
  '/sidney-north/posters.jpg': trim(960, 720, 192, 192, 320, 192),
  '/sidney-north/stationer.jpg': trim(960, 641, 256, 256, 512, 128),
  '/sidney-north/tea.jpg': trim(960, 720, 0, 64, 448, 128),
  '/sidney-north/whewell.jpg': trim(960, 1442, 256, 256, 256, 384),
  '/trinity/10.jpg': trim(960, 1283, 448, 192, 64, 384),
  '/trinity/14.jpg': trim(960, 1440, 64, 192, 0, 448),
  '/trinity/aesop.jpg': trim(960, 1440, 64, 768, 128, 0),
  '/trinity/angel.jpg': trim(960, 1440, 256, 192, 320, 128),
  '/trinity/gate.jpg': trim(1920, 2261, 320, 320, 384, 192),
  '/trinity/pier.jpg': trim(960, 757, 256, 0, 256, 64),
}

// Keep the survey geometry in its original UV system. Texture coordinates
// start at the bottom left, while Sharp measures from the top left.
export function applyPhotoCrop(map: Texture, { sourceWidth, sourceHeight, rect }: PhotoCrop) {
  const { left, top, width, height } = rect
  map.repeat.set(sourceWidth / width, sourceHeight / height)
  map.offset.set(-left / width, (top + height - sourceHeight) / height)
}

// Share the same dimensions and linear exposures between Vite's encoder
// and the original-image path in standalone scene tools.
export const photoSizes: Record<string, [number, number]> = {
  '/materials/comfy_cafe.jpg': [3072, 1536],
  '/materials/decor_shop.jpg': [3072, 1536],
  '/materials/phone_shop.jpg': [3072, 1536],
  '/senate/trinity.jpg': [1152, 1536],
  '/senate/shop.jpg': [2160, 1728],
  '/benet/eagle.jpg': [2304, 1728],
}
export const roomExposures: Record<string, number> = {
  '/materials/warm_restaurant.hdr': 0.84,
  '/materials/gear_store.hdr': 3.12,
}
