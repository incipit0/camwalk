import type { Vec2 } from '../../geo'
import { boundarySpan } from './boundarySpan'

// Walls, railings and hedges around Newnham College that nobody can walk
// through in reality. None is mapped, so these spans are the only record of
// them. They are data only, in the form of sidgwickWall.ts, ready to join
// `regionalFurniture` in streetPlan.ts. No span crosses a mapped way.
const spans: [id: string, a: Vec2, b: Vec2, depth: number, height: number][] = [
  // Library wall on Sidgwick Avenue.
  // https://www.geograph.org.uk/photo/5525372 (20 May 2017)
  ['library-wall', [-632.75, 405.1], [-665.25, 404.42], 0.33, 1.67],
  ['library-return', [-665.25, 404.42], [-665.4, 407.5], 0.33, 1.67],
  // Service gate between the Katharine Stephen Room and the entrance.
  ['yard-gate', [-617.5, 406.2], [-614.4, 406.2], 0.08, 1.9],
  // Railings beside the Garrod Building on Newnham Walk. They stop short
  // of the mapped path along the next building.
  // https://www.geograph.org.uk/photo/6671893 (11 November 2020)
  ['walk-rail', [-554.05, 481.55], [-538.05, 482.2], 0.08, 1.7],
  // Railings between the north range of the arch and the south wing.
  ['court-rail-west', [-601.8, 477.4], [-587.75, 478], 0.08, 1.7],
  // Garden wall from the Principal’s Lodge to the Coach House, on the edge
  // of the mapped garden w160959062.
  // https://www.geograph.org.uk/photo/4055313 (28 May 2014)
  ['walk-wall-east', [-568.48, 493.27], [-572.5, 492.7], 0.3, 2.1],
  ['walk-wall', [-572.5, 492.7], [-588.4, 491.6], 0.3, 2.1],
  ['walk-wall-return', [-588.4, 491.6], [-588.35, 497.3], 0.3, 2.1],
  // Wall from the Lodge to the garage in the same garden edge.
  // https://www.geograph.org.uk/photo/4055311 (28 May 2014)
  ['lodge-wall', [-548.35, 497.35], [-538.55, 497.8], 0.3, 1.75],
  // Clipped yew south of the lawns, with a gap between the two lawns.
  // https://commons.wikimedia.org/wiki/File:Old_Hall.JPG (12 April 2008)
  ['yew-west', [-672.4, 490.25], [-653, 491.35], 1.1, 1.9],
  ['yew-east', [-651, 491.45], [-637, 492.05], 1.1, 1.9],
  // One clipped block at the corner of the lawn, at the end of the border.
  // https://www.geograph.org.uk/photo/787408 (14 April 2008)
  ['yew-block', [-626.9, 470.75], [-623.9, 470.95], 1.2, 1.95],
]
export const newnhamBoundary = spans.map(([id, a, b, depth, height]) => ({
  ...boundarySpan(a, b, depth),
  a,
  b,
  height,
  id: 'newnham-' + id,
}))
/** End points and height of one span, for the painters. */
export function span(id: string) {
  const found = newnhamBoundary.find((s) => s.id === 'newnham-' + id)
  if (!found) throw new Error('Unknown Newnham boundary ' + id)
  return found
}
