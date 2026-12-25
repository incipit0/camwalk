import type { Opening } from '../blocks/botolphMasonry'
import { panel } from '../blocks/botolphMasonry'
import type { Kit } from '../kit'

// Shared finishes and joinery of Kettle’s Yard. OpenStreetMap swaps two of
// the names: w146626435 is the Castle Street wing and w146626438 is the
// House. Jamie Fobert’s 2018 work has bronze frames and pale new brick.
// https://jamiefobertarchitects.com/work/kettles-yard/
export const stock = 'stock:#f7f0e0'
export const newBrick = 'stock:#fff9ea'
export const bronze = 'metal:#2f2b28'
export const board = 'matte:#292724'
export const zinc = 'metal:#a5abad'
export const white = '#ece8dc'
export const sill = 'stone:#ddd7c8'
export const tile = 'slate:#cdb398'
export const ridgeTile = 'slate:#b98f74'
const sides = [-1, 1]

// One-over-one sash in a real opening. The upper sash stands forward.
export function oneOverOne(k: Kit, o: Opening) {
  const { x, w, sill: a, head: b, depth } = o,
    y = (a + b) / 2,
    z = -depth
  for (const s of sides) {
    k.box(x + s * (w / 2 - 0.035), y, z + 0.05, 0.07, b - a, 0.1, white)
    k.box(x + s * (w / 2 - 0.09), (y + b) / 2, z + 0.055, 0.045, b - y, 0.05, white)
    k.box(x + s * (w / 2 - 0.09), (y + a) / 2, z + 0.02, 0.045, y - a, 0.04, white)
  }
  k.box(x, b - 0.05, z + 0.055, w - 0.1, 0.1, 0.09, white)
  k.box(x, a + 0.055, z + 0.03, w - 0.1, 0.11, 0.07, white)
  k.box(x, y, z + 0.05, w - 0.1, 0.055, 0.075, white)
  k.box(x, (y + b) / 2, z + 0.035, w - 0.2, b - y - 0.1, 0.012, 'glass:#46545c')
  k.box(x, (y + a) / 2, z + 0.008, w - 0.2, y - a - 0.1, 0.012, 'glass:#3f4b54')
  k.box(x, a - 0.045, 0.05 - depth / 2, w + 0.2, 0.09, 0.14 + depth, white)
}

// White casement with small panes. Bars are thin and stand on the glass.
export function smallPanes(
  k: Kit,
  x: number,
  y: number,
  z: number,
  w: number,
  h: number,
  lights: number,
  columns: number,
  rows: number
) {
  k.box(x, y, z, w - 0.04, h - 0.04, 0.03, 'glass:#4d5a60')
  for (const s of sides) {
    k.box(x + s * (w / 2 - 0.03), y, z + 0.03, 0.06, h, 0.09, white)
    k.box(x, y + s * (h / 2 - 0.03), z + 0.03, w, 0.06, 0.09, white)
  }
  for (let i = 1; i < lights; i++) k.box(x + (i / lights - 0.5) * w, y, z + 0.03, 0.075, h, 0.085, white)
  const n = lights * columns
  for (let i = 1; i < n; i++) if (i % columns) k.box(x + (i / n - 0.5) * w, y, z + 0.024, 0.024, h, 0.03, white)
  for (let j = 1; j < rows; j++) k.box(x, y + (j / rows - 0.5) * h, z + 0.024, w, 0.024, 0.03, white)
}

// Black-stained weatherboards. Each board tilts out over the one below.
export function boarding(k: Kit, w: number, low: number, high: number, lean = 0) {
  const n = Math.round((high - low) / 0.165),
    h = (high - low) / n
  for (let i = 0; i < n; i++) {
    const y = low + (i + 0.5) * h
    k.box(0, y, (-lean * (y - low)) / (high - low), w, h + 0.02, 0.05, board, -0.12 - lean * 0.2)
  }
}

// Full-height bronze glazing. Deep fins divide the panes and a pale wall
// behind the glass gives the view in some depth without a painted room.
export function glazing(
  k: Kit,
  w: number,
  low: number,
  high: number,
  divisions: number[],
  back = 0.7,
  tone = '#c6c3b6',
  pane = 'plateGlass:#8fa3a4'
) {
  const h = high - low,
    y = (low + high) / 2
  k.box(0, high - 0.08, -0.1, w, 0.16, 0.24, bronze)
  k.box(0, low + 0.05, -0.1, w, 0.1, 0.24, bronze)
  k.box(0, y, -0.14, w - 0.1, h - 0.2, 0.012, pane)
  panel(k, 0, y, -back, w, h, tone, 0.62, 0.95)
  k.box(0, low + 0.05, -back / 2 - 0.1, w, 0.06, back - 0.1, '#6f6455')
  for (const x of [-w / 2 + 0.05, ...divisions, w / 2 - 0.05]) k.box(x, y, -0.09, 0.11, h, 0.26, bronze)
}
