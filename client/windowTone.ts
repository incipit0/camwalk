import { Buffer } from 'node:buffer'
import { DataUtils, HalfFloatType } from 'three'
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js'

// Bake the shop window's fixed exposure in linear light. Only the room
// backdrop is baked. Glazing, reflections and night lighting stay dynamic.
export function toneWindow(
  input: Uint8Array,
  exposure: number
): { data: Buffer; width: number; height: number } {
  if (!Number.isFinite(exposure) || exposure <= 0) throw new RangeError('Expected positive window exposure')
  const buffer =
    input.buffer instanceof ArrayBuffer && input.byteLength === input.buffer.byteLength
      ? input.buffer
      : Uint8Array.from(input).buffer
  const { width, height, data: rgba } = new RGBELoader().setDataType(HalfFloatType).parse(buffer)
  if (rgba.length !== width * height * 4) throw new Error('Incomplete window panorama')

  // RGBELoader yields non-negative finite half floats. Map each possible
  // bit pattern once instead of applying the transfer curve per pixel.
  const srgb = new Uint8Array(0x7c00)
  for (let i = 0; i < srgb.length; i++) {
    const radiance = DataUtils.fromHalfFloat(i) * exposure
    const linear = radiance / (0.82 + radiance)
    srgb[i] = Math.round(255 * (linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055))
  }

  // Radiance -Y +X rows are already top-down. Both texture loaders flip on upload.
  const data = Buffer.alloc(width * height * 3)
  for (let i = 0, j = 0; i < rgba.length; i += 4) {
    data[j++] = srgb[rgba[i]]
    data[j++] = srgb[rgba[i + 1]]
    data[j++] = srgb[rgba[i + 2]]
  }
  return { data, width, height }
}
