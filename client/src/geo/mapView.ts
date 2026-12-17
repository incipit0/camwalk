import { cityBounds, clamp } from '@camwalk/shared'
import type { View } from './atlas'

const spanX = cityBounds.east - cityBounds.west
const spanZ = cityBounds.south - cityBounds.north

// First open stays at walking scale. Full map always fits the entire
// region, even when the places sheet occupies half a phone's screen.
export function centreView(width: number, height: number): View {
  return {
    x: -43,
    z: width < height ? -32 : 26,
    width,
    height,
    scale: Math.max(0.42, Math.min(2, (width - 74) / 418, (height - 93) / (width < height ? 586 : 480))),
  }
}

export function regionView(width: number, height: number): View {
  const compact = width < 640 || height < 550
  const left = compact ? 12 : 20
  const right = compact ? 54 : 71
  const top = compact ? 56 : 70
  const bottom = compact ? 55 : 61
  const scale = Math.min(Math.max(1, width - left - right) / spanX, Math.max(1, height - top - bottom) / spanZ)
  return {
    x: cityBounds.west + spanX / 2 + Math.max(0, right - (width - spanX * scale) / 2) / scale,
    z: cityBounds.north + spanZ / 2 + (bottom - top) / (2 * scale),
    width,
    height,
    scale,
  }
}

// Leave room for nearby streets when centring the perimeter, without
// letting a pan move the entire walking area off screen.
export function constrainView(next: View): View {
  const marginX = Math.min(spanX * 0.3, (next.width * 0.16) / next.scale)
  const marginZ = Math.min(spanZ * 0.3, (next.height * 0.16) / next.scale)
  return {
    ...next,
    x: clamp(next.x, cityBounds.west + marginX, cityBounds.east - marginX),
    z: clamp(next.z, cityBounds.north + marginZ, cityBounds.south - marginZ),
  }
}
