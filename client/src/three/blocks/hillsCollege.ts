import type { Vec2 } from '../../geo'
import type { Kit } from '../kit'
import { panel } from '../wallPanel'

// Hills Road Sixth Form College. Both the outside and inner court are ordered
// left to right as seen from the open side. Count edges on the OSM rings.
export function elevation(
  k: Kit,
  ring: Vec2[],
  i: number,
  paint: (width: number) => void,
  end = (i + 1) % ring.length
) {
  const [x, z] = ring[i],
    [u, v] = ring[end]
  k.at((x + u) / 2, 0, (z + v) / 2, Math.atan2(z - v, u - x), () => paint(Math.hypot(u - x, v - z)))
}

export const brick = 'brick:#bc7560'
export const ashlar = 'portland:#e2d4ba'
export const steel = 'metal:#41494f'

// Deep stone head and sill with a thin painted frame. The narrow opening
// lights of the return walls use flush bars to keep down the cost of the quad.
export function casement(
  k: Kit,
  x: number,
  y: number,
  wide: number,
  high: number,
  lights: number,
  dressed = false
) {
  const frame = dressed ? '#e2dfd2' : '#c7c4b5'
  k.box(x, y, 0.021, wide + 0.12, high + 0.14, 0.08, '#53463f')
  panel(k, x, y, 0.068, wide, high, 'glass:#465460')
  for (let i = 0; i <= lights; i++) {
    const u = x + wide * (i / lights - 0.5)
    if (dressed) k.box(u, y, 0.095, 0.065, high + 0.065, 0.078, frame)
    else panel(k, u, y, 0.082, 0.052, high, frame)
  }
  panel(k, x, y + high * 0.19, 0.092, wide, 0.053, frame)
  k.box(x, y - high / 2 - 0.06, 0.072, wide + 0.28, 0.12, 0.235, ashlar)
  if (!dressed) return
  k.box(x, y + high / 2 + 0.075, 0.064, wide + 0.35, 0.15, 0.19, ashlar)
  for (const side of [-1, 1]) k.box(x + side * (wide / 2 + 0.097), y, 0.062, 0.13, high, 0.18, ashlar)
}
