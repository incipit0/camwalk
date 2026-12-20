import { DataTexture, LinearFilter, SRGBColorSpace } from 'three'
import { Kit } from '../three/kit'

export const shadeFinish = 'matteShade'

// Engines that reserve COLOR_0 can read scalar light from a spare UV instead.
// Only plain Kit paint with an explicit light profile has this representation.
export class MaterialKit extends Kit {
  constructor() {
    super('building')
  }

  override tri(...face: Parameters<Kit['tri']>) {
    const [a, b, c, tint, uv, shade] = face
    if (!shade || uv || !/^#[0-9a-f]{6}$/i.test(tint)) return super.tri(...face)
    const low = Math.min(...shade),
      high = Math.max(...shade)
    if (!(low >= 0 && high <= 1 && high > low)) return super.tri(...face)
    // U stays between texel centres. Put the third vertex on the other
    // identical row so even a jamb with two equal shades has UV area.
    const third = 3 - shade.indexOf(low) - shade.indexOf(high)
    const coords = shade.map<[number, number]>((s, i) => [0.25 + 0.5 * s, i === third ? 0.75 : 0.25])
    super.tri(a, b, c, shadeFinish + ':' + tint, coords)
  }
}

export function shadeRamp() {
  // Filter between black and white in linear light. No lower mip should
  // replace the two columns with a uniform grey at a distance.
  const row = [0, 0, 0, 255, 255, 255, 255, 255]
  const map = new DataTexture(new Uint8Array([...row, ...row]), 2, 2)
  map.colorSpace = SRGBColorSpace
  map.minFilter = map.magFilter = LinearFilter
  map.needsUpdate = true
  return map
}
