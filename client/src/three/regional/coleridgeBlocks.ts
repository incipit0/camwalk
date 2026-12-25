import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { sheet } from './homeFinish'
import { coat, facing, heightAt, soffit, type Bed, type Plane } from './planBlocks'

// Finishes shared by the detached blocks of Coleridge Community College.
export const render = coat('render:#e6e3dc')
export const grey = '#74828d'
export const roofing = '#a4abad'
export const depth = 0.42
/** Wall head under a roof with deep eaves. */
export const under = ([a, b, c]: Plane): Plane => [a, b, c - depth]

const line = (k: Kit, a: Vec2, b: Vec2, z: number, r: number, tint: string) =>
  k.rod(a[0], a[1], z, b[0], b[1], z, r, tint, 10)

/** Deep metal eave with a rounded nose, on the roof edge from P to Q. `over` is the overhang. */
export function brim(bed: Bed, p: Vec2, q: Vec2, plane: Plane, over: number) {
  const { k } = bed
  const [s, e] = [heightAt(plane, p), heightAt(plane, q)]
  facing(bed, p, q, (w) => {
    const quad = (a: number, b: number, z0: number, z1: number, tint: string) => {
      k.tri([0, s - a, z0], [w, e - a, z0], [w, e - b, z1], tint)
      k.tri([0, s - a, z0], [w, e - b, z1], [0, s - b, z1], tint)
    }
    line(k, [0, s - 0.12], [w, e - 0.12], -0.12, 0.125, grey)
    quad(depth, 0.18, -0.08, -0.05, grey)
    // Dark ribbed underside.
    quad(depth - 0.02, depth, -over, -0.08, '#4d565e')
  })
}
/** Flat or gently sloping sheet roof on the ring. */
export function sheetRoof({ k }: Bed, ring: Vec2[], plane: Plane, tint = roofing) {
  const at = (p: Vec2): [number, number, number] => [p[0], heightAt(plane, p), -p[1]]
  for (let i = 2; i < ring.length; i++) k.tri(at(ring[0]), at(ring[i - 1]), at(ring[i]), tint)
}
export { soffit }

/** Metal window in wall space, set back in the render. */
export function metalWindow(
  k: Kit,
  x: number,
  low: number,
  w: number,
  h: number,
  columns = 1,
  rows = 1,
  glass = 'glass:#2c3742'
) {
  const z = -0.08,
    f = 0.055
  sheet(k, x - w / 2, x + w / 2, low, low + h, z, glass)
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 - f / 2), low + h / 2, z + 0.03, f, h, 0.06, grey)
    k.box(x, low + h / 2 + s * (h / 2 - f / 2), z + 0.03, w, f, 0.06, grey)
  }
  for (let i = 1; i < columns; i++) k.box(x + w * (i / columns - 0.5), low + h / 2, z + 0.03, f, h, 0.06, grey)
  for (let i = 1; i < rows; i++) k.box(x, low + (h * i) / rows, z + 0.026, w, f, 0.052, grey)
  k.box(x, low - 0.02, 0.01, w + 0.06, 0.04, 0.14, grey)
}

/** Upright timber boards over a piece of wall, under a sloping or level top. */
export function boards(k: Kit, x0: number, x1: number, low: number, top: (x: number) => number, z: number) {
  const tones = ['#a67f5a', '#9b734f', '#b08a63', '#a37c55', '#93694a']
  const n = Math.round((x1 - x0) / 0.16),
    step = (x1 - x0) / n
  for (let i = 0; i < n; i++) {
    const [l, r] = [x0 + i * step, x0 + (i + 1) * step]
    const tint = tones[(i * 7 + (i >> 1)) % tones.length]
    k.tri([l, low, z], [r - 0.012, low, z], [r - 0.012, top(r), z], tint)
    k.tri([l, low, z], [r - 0.012, top(r), z], [l, top(l), z], tint)
  }
}
