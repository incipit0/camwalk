// Maximum pane height for each shared backdrop, rounded up from the
// instanced shopfronts. A ray through either edge can shift another
// 1.36 m vertically. The centre of the pane gives the steepest angle.
function band(width: number, paneHeight: number) {
  const height = width / 2
  const span = Math.atan2(paneHeight / 2 + 1.36, 2.75) / Math.PI
  // The horizon is 48% of the way up, so the lower edge limits a
  // symmetric crop. Preserve a gutter and the first six mip alignments.
  const top = Math.floor(((0.48 - span) * height - 64) / 64) * 64
  return { left: 0, top, width, height: height - 2 * top }
}

export const roomBands: Record<string, ReturnType<typeof band>> = {
  '/materials/comfy_cafe.jpg': band(3072, 4.7),
  '/materials/decor_shop.jpg': band(3072, 3.9),
  '/materials/phone_shop.jpg': band(3072, 3.1),
  '/materials/gear_store.hdr': band(2048, 5.8),
  '/materials/warm_restaurant.hdr': band(2048, 3.6),
}
