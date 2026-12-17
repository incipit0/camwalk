import control from '../streets/sample.json'
import { sampleSites } from '../streets/sampleSites.mjs'
import { streetViews } from '../../client/src/geo/previews'
import { length } from '../../client/src/three/streetPlan'
import type { Vec2 } from '../../client/src/geo'

// Never take a score from the development set. Only use the camera positions
// to exclude nearby vantage points, including the hand-picked map previews.
export function heldOutSites(seed: number) {
  if (!Number.isInteger(seed) || seed < 1 || seed > 0xffffffff)
    throw Error('Seed must be an integer from 1 to 4294967295')
  const sites = sampleSites(
    seed,
    (pos) =>
      control.every((site) => length(site.pos as Vec2, pos) >= 14) &&
      streetViews.every((site) => length(site.pos, pos) >= 8)
  )
  // Interleave districts so a short smoke run covers more than one district.
  return sites
    .sort((a, b) => Number(a.id.slice(1)) - Number(b.id.slice(1)))
    .map((site) => ({ ...site, id: 'h-' + site.id }))
}
