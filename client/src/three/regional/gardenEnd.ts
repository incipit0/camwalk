import type { Vec2 } from '../../geo'
import type { HomeOptions } from './homeTypes'

type Fence = NonNullable<HomeOptions['fences']>[number]
/**
 * Boards from one corner to the next, in metres from the front left corner of the home. The painter
 * picks a weathered colour where none is named.
 */
export const boards =
  (colour?: Fence[4], high = 1.8) =>
  (...corners: Vec2[]): Fence[] =>
    corners.slice(1).map((b, i): Fence => ['fence', corners[i], b, high, colour])
/** Boards along the end of a rear garden, from the viewer's left. */
export const gardenEnd = boards()
