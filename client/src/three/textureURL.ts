// Vite supplies content-hashed URLs for the prepared textures. Node
// geometry tools and standalone Vite probes can still use the originals.
declare const __CAMWALK_TEXTURES__: Record<string, string>
const urls: Record<string, string> = typeof __CAMWALK_TEXTURES__ === 'undefined' ? {} : __CAMWALK_TEXTURES__

export function textureURL(source: string) {
  return urls[source] ?? source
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
