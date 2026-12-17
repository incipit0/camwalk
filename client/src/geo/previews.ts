import { destinations, viewpoints } from './walkingRoute'
import type { Vec2 } from './index'

// Fixed eye-level views, rendered during asset preparation only. The map
// displays the same scene that the player can reach on foot.
type Shot = { name: string; pos: Vec2; view: Vec2; pitch: number }
export const streetViews: Shot[] = [
  ...viewpoints,
  { name: 'King’s Parade', pos: destinations.parade, view: [-3, -124], pitch: 0.14 },
  { name: 'King’s College Chapel', pos: destinations.chapel, view: [-30, -101], pitch: 0.32 },
  { name: 'Pembroke College Old Court', pos: destinations.court, view: [142, 247], pitch: 0.16 },
  { name: 'Market Square', pos: destinations.market, view: [108.7, -152.44], pitch: 0.05 },
  {
    name: 'Scudamore’s Mill Lane Punting Station',
    pos: destinations.dock,
    view: [-107.8, 274.2],
    pitch: -0.02,
  },
  { name: 'King’s College Bridge', pos: destinations.bridge, view: [-93, -13], pitch: 0.13 },
]
export const streetImage = (name: string) =>
  '/atlas/views/' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.webp'
