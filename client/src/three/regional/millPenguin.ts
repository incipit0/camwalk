import type { Kit } from '../kit'
import { bar, panel, quad } from './millPanels'
import type { Point } from './millParadeRoof'

// Close the east end of the gutter where the next property steps back
// or rises to a different height. The paired gutters meet through the wall.
export function stopEnd(k: Kit, w: number, eaves: number) {
  k.box(-w / 2, eaves - 0.006, 0.082, 0.016, 0.155, 0.24, 'metal:#47454a')
}

// The three shops and houses opposite the Covent Garden stop have one-over-one
// lights. Keep each pane in its own plane, including the canted cheeks.
// https://www.google.com/maps/@?api=1&map_action=pano&pano=wn-8kzUaTWNFklNt6yzxWQ&heading=220.76&pitch=8&fov=49
// Rebate shadows and a projecting meeting rail keep the white
// casings readable where the two lights share a single broad transom.
export function sashLight(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  glass: string,
  paint: string,
  divide: number,
  curtain = 0
) {
  const middle = y + h * (divide - 0.5)
  panel(k, x, y, z, w + 0.046, h + 0.046, '#463d36')
  k.box(x, y, z - 0.012, w, h, 0.042, paint)
  panel(k, x, y, z + 0.017, w - 0.095, h - 0.108, '#877e6e')
  panel(k, x, y, z + 0.023, w - 0.115, h - 0.135, glass)
  if (curtain) {
    // Fold the fabric behind a second, reflective sheet. Leave a strip of
    // visible dark room on alternate sides of the window.
    const span = (w - 0.138) * Math.abs(curtain),
      left = curtain < 0 ? x - w / 2 + 0.069 : x + w / 2 - 0.069 - span,
      n = Math.max(3, Math.round(span / 0.115)),
      v = h / 2 - 0.073
    let bottom: Point = [left, y - v, z + 0.041],
      top: Point = [left, y + v, z + 0.041]
    for (let i = 1; i <= n; i++) {
      const edge = left + (i * span) / n,
        depth = z + (i % 2 ? 0.035 : 0.041)
      const a: Point = [edge, y - v, depth],
        b: Point = [edge, y + v, depth]
      quad(k, bottom, a, b, top, i % 2 ? '#b6b3ab' : '#aaa89e')
      bottom = a
      top = b
    }
    k.box(x, y, z + 0.047, w - 0.11, h - 0.127, 0.008, 'plateGlass:#b8cad6')
  }
  bar(k, x, middle, z + 0.073, w - 0.072, 0.059, 0.071, paint)
}

// Corbelled stacks and alternating heights of buff and red pots.
export function chimney(
  k: Kit,
  x: number,
  top: number,
  z: number,
  width: number,
  depth: number,
  wall: string,
  pots: string[],
  height = 1.86
) {
  k.box(x, top - height / 2, z, width, height, depth, wall)
  for (const [dy, spread] of [
    [-0.326, 0.045],
    [-0.113, 0.108],
  ])
    k.box(x, top + dy, z, width + spread, 0.097, depth + spread, 'brick:#c38a69')
  k.box(x, top - 0.016, z, width + 0.168, 0.092, depth + 0.168, wall)
  if (!pots.length) return
  const pitch = depth / pots.length
  for (const [i, tint] of pots.entries()) {
    const dz = z + (i - (pots.length - 1) / 2) * pitch
    const h = i % 3 === 0 ? 0.41 : 0.487
    k.cyl(x, top + h / 2 - 0.008, dz, 0.106, 0.106, h + 0.016, tint, 6)
  }
}
