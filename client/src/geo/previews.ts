import { destinations, exteriorEntrances, viewpoints } from './walkingRoute'
import { regionalCourtViews, regionalStreetViews } from './regionalApproaches'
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
  ...regionalCourtViews,
  ...regionalStreetViews,
]
export const streetImage = (name: string) =>
  '/atlas/views/' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '.webp'

// A room can show the actual entrance the walk uses. Keep the gate's name
// and the exterior label so this never looks like a photograph of the room.
const shots = new Set(streetViews.map((s) => s.name))
export function streetPreview(name: string) {
  const gate = exteriorEntrances.get(name)
  // Court views have their own street-side cameras, even when several
  // look towards the same gate. Indoor rooms share the gate's camera.
  if (shots.has(name))
    return {
      src: streetImage(name),
      subject: gate ?? name,
      label: gate ? 'Exterior preview' : 'Street preview',
    }
  if (gate && shots.has(gate)) return { src: streetImage(gate), subject: gate, label: 'Entrance preview' }
}
