import { MathUtils } from 'three'

// From Charles01's photograph on Wikimedia Commons (CC BY-SA 3.0).
// Keep UVs, the prepared texture and the original JPEG fallback in sync.
export const xuPhoto = '/xu-zhimo/stone.jpg'
export const xuAtlas = { left: 720, top: 620, width: 1800, height: 1640 }

// Engraved strokes can disappear in a mip level before the viewer reaches
// the stone. Estimate their shadow relative to nearby marble before mipmaps
// are built. The five baselines are in the source camera's pixel coordinates.
export function carveMarble(p: Uint8ClampedArray) {
  const { left, top, width, height } = xuAtlas
  // The exposed grain in the central vein has darkened since the source
  // picture. Follow its irregular contour, leaving the polished lip bare.
  for (let x = 766; x < 1870; x++) {
    const y0 =
      x < 1100 ? 1210 - (x - 766) * 0.24 : x < 1600 ? 1130 + (x - 1100) * 0.19 : 1225 - (x - 1600) * 0.19
    for (let y = Math.floor(y0); y < y0 + 208; y++) {
      const i = ((y - top) * width + x - left) * 4
      const grain = MathUtils.smoothstep(225 - p[i + 1], 8, 51)
      const edge = MathUtils.smoothstep(y - y0, 0, 31) * MathUtils.smoothstep(y0 + 208 - y, 0, 62)
      const d = grain * edge * MathUtils.smoothstep(1870 - x, 0, 97)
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
}
