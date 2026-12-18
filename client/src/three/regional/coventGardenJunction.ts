import type { Kit } from '../kit'
import { panel as face, quad } from './millPanels'

// A tapered or folded panel set out from two horizontal edges. The
// last three dimensions specify the height, depth and half-span of
// the second edge. Cup rims, cartons and louvres all use this profile.
export function profile(
  k: Kit,
  x: number,
  y: number,
  z: number,
  half: number,
  top: number,
  back: number,
  end: number,
  tint: string
) {
  quad(k, [x - half, y, z], [x + half, y, z], [x + end, top, back], [x - end, top, back], tint)
}

// Slate courses run parallel to the eaves on both shops' dormers.
// Measure up the rake to keep the slates the same size on both pitches.
export function dormerSlope(
  k: Kit,
  run: number,
  eave: number,
  peak: number,
  front: number,
  eaveEnd: number,
  ridgeEnd: number,
  tint: string
) {
  const rake = Math.hypot(run, peak - eave)
  quad(k, [0, peak, front], [run, eave, front], [run, eave, eaveEnd], [0, peak, ridgeEnd], tint, ([x, , z]) => [
    front - z,
    x === 0 ? rake : 0,
  ])
}

// The narrow casements at 38–40 and all five faces of the oriel at
// 42 have the same six-pane overlight and an undivided lower pane.
// https://capturingcambridge.org/mill-road-area/mill-road/38-mill-road-mezereon-cottage/
const white = '#f2efdf'
export function casements(k: Kit, width: number, count: number, head: number, foot: number) {
  const mid = (head + foot) / 2,
    height = head - foot
  const pane = (width - 0.072) / count
  const transom = head - 0.51
  k.box(0, mid, 0.021, width + 0.038, height + 0.058, 0.067, '#625f57')
  k.box(0, mid, 0.056, width, height, 0.071, white)
  for (let i = 0; i < count; i++) {
    const x = (i - (count - 1) / 2) * pane
    const opener = count === 3 && i === 1
    k.box(x, mid, 0.095, pane - 0.065, height - 0.129, 0.036, i === 1 ? 'glass:#85949a' : 'glass:#a5b0b2')
    if (opener) {
      // The central vent sits inside a second frame, slightly proud of
      // the fixed fanlights. The two fine bars stop at its bottom rail.
      for (const s of [-1, 1]) face(k, x + s * (pane / 2 - 0.057), head - 0.265, 0.128, 0.039, 0.434, white)
      face(k, x, head - 0.081, 0.13, pane - 0.072, 0.045, white)
      face(k, x, transom + 0.054, 0.134, pane - 0.072, 0.051, white)
    }
    for (const s of [-1, 1]) face(k, x + (s * (pane - 0.079)) / 6, head - 0.273, 0.12, 0.018, 0.43, white)
    face(k, x, head - 0.27, 0.124, pane - 0.056, 0.021, white)
  }
  k.box(0, transom, 0.114, width - 0.03, 0.064, 0.057, white)
  k.box(0, foot + 0.028, 0.113, width + 0.055, 0.058, 0.091, white)
}

// White replacement units with a single meeting rail. The sash crop
// used on the neighbouring shops would introduce extra glazing bars.
export function twoLights(k: Kit, x: number, y: number, w: number, h: number, frame = white) {
  face(k, x, y, 0.026, w + 0.093, h + 0.09, '#51473b')
  k.box(x, y, 0.029, w, h, 0.068, frame)
  k.box(x, y, 0.074, w - 0.121, h - 0.122, 0.016, 'glass:#939ea1')
  k.box(x, y + 0.016, 0.093, w, 0.063, 0.063, frame)
}
