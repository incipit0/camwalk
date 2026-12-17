import type { Feature, Vec2 } from '../geo'

// Two college range outlines in the OSM extract also cover the individual
// Green Street shops. Render only the non-overlapping wings and the Sidney
// Street corner. Retain the full source polygons for collisions and the map.
// All cuts follow existing vertices of the range and retail footprints.
export function blueBoarShells(b: Feature): Feature[] {
  const ring = (points: Vec2[]) => ({ ...b, points })
  const p = b.points
  if (b.id === 'w166139209')
    return [
      // Sidney Street to the party wall at 3 Green Street.
      ring([...p.slice(0, 5), ...p.slice(29)]),
      // Return behind 11–12, meeting the rear wall of w1288644221.
      ring([...p.slice(11, 16), [110.54, -305.66]]),
      // Narrow infill between the backs of 10 and 11.
      ring([p[17], p[18], [116.32, -308.96], [114.48, -307.85]]),
    ]
  if (b.id === 'w166139210')
    return [
      // Behind 14 Trinity Street and behind 14–17 Green Street.
      ring([p[30], ...p.slice(0, 4), [78.63, -290.85], [77.35, -297.16]]),
      ring(p.slice(16, 20)),
    ]
  return [b]
}
