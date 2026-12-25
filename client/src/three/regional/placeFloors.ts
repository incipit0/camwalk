import type { Vec2 } from '../../geo'

type Point = [x: number, y: number, z: number]
/**
 * One level or sloping piece of a raised floor in a place: a deck, a ramp or a
 * flight, which slopes through the middle of its treads. Heights are absolute.
 */
export type Floor = {
  /** The mapped way that shows it until the painter loads, or a name for steps outside the map. */
  way: string
  /** Anticlockwise from above. */
  corners: [Point, Point, Point, Point]
  /** Bits 1, 2 and 4 close the edges a–d, b–c and a–b, as on the bridges. */
  rails: number
  /** Level of the underside. Without one the floor stands on solid ground. */
  soffit?: number
  /** Clear height below a storey overhead. Its closed edges are walls of this height. */
  cover?: number
}

/** Sides of a piece in a plan with U to the north and V to the west. */
type Sides =
  | ''
  | 'e'
  | 'n'
  | 'w'
  | 's'
  | 'en'
  | 'nw'
  | 'ws'
  | 'es'
  | 'ew'
  | 'ns'
  | 'enw'
  | 'nws'
  | 'ews'
  | 'ens'
const order = ['e', 'n', 'w', 's']

/** Cut a rectangle from a plan. The rails need one open side, which becomes the edge c–d. */
export function plot(
  toMap: (p: Vec2) => Vec2,
  way: string,
  [south, north]: Vec2,
  [east, west]: Vec2,
  height: number | ((u: number, v: number) => number),
  closed: Sides,
  rest: Pick<Floor, 'soffit' | 'cover'> = {}
): Floor {
  const ring: Vec2[] = [
    [south, east],
    [north, east],
    [north, west],
    [south, west],
  ]
  const first = order.findIndex((_, i) => !closed.includes(order[(i + 2) % 4]))
  const corners = ring.map((_, i): Point => {
    const [u, v] = ring[(first + i) % 4],
      [x, z] = toMap([u, v])
    return [x, typeof height === 'number' ? height : height(u, v), z]
  }) as Floor['corners']
  const rail = (i: number, bit: number) => (closed.includes(order[(first + i) % 4]) ? bit : 0)
  return { way, corners, rails: rail(0, 4) | rail(1, 2) | rail(3, 1), ...rest }
}
