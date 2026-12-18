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
  return encode(input, (value) => {
    const radiance = value * exposure
    return radiance / (0.82 + radiance)
  })
}

export function encodeSky(input: Uint8Array, knee: number) {
  if (!Number.isFinite(knee) || knee <= 0) throw new RangeError('Expected positive sky knee')
  return encode(input, (value) => value / (value + knee))
}

// Scaling by one constant is linear, so it commutes with the environment
// convolution. Restore the scale with scene.environmentIntensity at runtime.
export function scaleEnvironment(input: Uint8Array, range: number) {
  if (!Number.isFinite(range) || range <= 0) throw new RangeError('Expected positive lighting range')
  return encode(input, (value) => value / range, range)
}

function encode(input: Uint8Array, map: (radiance: number) => number, limit = 65504) {
  const buffer =
    input.buffer instanceof ArrayBuffer && input.byteLength === input.buffer.byteLength
      ? input.buffer
      : Uint8Array.from(input).buffer
  const { width, height, data: rgba } = new RGBELoader().setDataType(HalfFloatType).parse(buffer)
  if (rgba.length !== width * height * 4) throw new Error('Incomplete HDR panorama')

  // RGBELoader yields non-negative finite half floats. Map each possible
  // bit pattern once instead of applying the transfer curve per pixel.
  const srgb = new Uint8Array(0x7c00)
  const max = DataUtils.toHalfFloat(limit)
  for (let i = 0; i <= max; i++) {
    const linear = map(DataUtils.fromHalfFloat(i))
    srgb[i] = Math.round(255 * (linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055))
  }

  // Radiance -Y +X rows are already top-down. Both texture loaders flip on upload.
  const data = Buffer.alloc(width * height * 3)
  for (let i = 0, j = 0; i < rgba.length; i += 4) {
    if (rgba[i] > max || rgba[i + 1] > max || rgba[i + 2] > max)
      throw new RangeError('Increase the lighting range to preserve HDR highlights')
    data[j++] = srgb[rgba[i]]
    data[j++] = srgb[rgba[i + 1]]
    data[j++] = srgb[rgba[i + 2]]
  }
  return { data, width, height }
}
