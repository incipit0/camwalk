import type { Vec2 } from './index'
import type { Viewpoint } from './walkingRoute'
import { region } from './region'
import regionalBlockViews from './regionalBlockViews.json'

// Address the public approach rather than e.g. a similarly named car park.
// Regional stops have no generated preview, so do not mix them into the
// surveyed camera catalogue.
const regionAliases: Record<string, string[]> = {
  'Cambridge Railway Station': [
    'Cambridge Station',
    'Cambridge train station',
    'railway station',
    'train station',
    'station',
  ],
  'Cambridge University Library': ['University Library', 'Cambridge UL', 'UL'],
  'Cambridge University Botanic Garden': [
    'Cambridge Botanic Garden',
    'Cambridge Botanic Gardens',
    'Cambridge University Botanic Gardens',
    'Botanic Garden',
    'Botanic Gardens',
    'Botanical Garden',
    'Botanical Gardens',
  ],
  'Fitzwilliam Museum': ['Fitzwilliam', 'Fitz'],
  'Cambridge Central Mosque': ['Cambridge Mosque', 'Mill Road Mosque', 'Central Mosque'],
  'The Centre for Computing History': ['Computer museum', 'Computing museum', 'Center for Computing History'],
  'The Grafton': ['Grafton Centre', 'Grafton shopping centre'],
  'West Hub': ['West Cambridge', 'West Cambridge Hub'],
  'University of Cambridge Sports Centre': ['University Sports Centre', 'Cambridge University Sports Centre'],
}
const regionalStops = new Map<string, Viewpoint>(
  region.pois.map(({ tags, point, view, pitch }) => [
    tags.name,
    {
      name: tags.name,
      pos: point,
      view,
      pitch: pitch ?? (tags.amenity || tags.railway || tags.tourism ? 0.075 : 0),
      aliases: regionAliases[tags.name] ?? [],
    },
  ])
)
// An authored block can refine an existing stop, even when the original
// stop was mapped as a separate entrance node. Keep the search aliases.
for (const { name, pos, view, pitch, aliases } of regionalBlockViews) {
  const prior = regionalStops.get(name)?.aliases ?? regionAliases[name] ?? []
  regionalStops.set(name, {
    name,
    pos: [pos[0], pos[1]],
    view: [view[0], view[1]],
    pitch,
    aliases: [...new Set([...prior, ...aliases])],
  })
}
export const regionalApproaches = [...regionalStops.values()]

// The playable side of these streets is the pavement or verge. Their
// centrelines run outside the map or touch it only at a junction. Use
// a clear spot on the inside and look along the mapped carriageway.
function roadside(name: string, pos: Vec2, view: Vec2, ...aliases: string[]): Viewpoint {
  return { name, pos, view, pitch: 0, aliases }
}
export const edgeApproaches = [
  roadside('Tavistock Road', [-620.23, -2170.51], [-606.6, -2166.2]), // w4076114
  roadside('Carisbrooke Road', [-525.34, -2090.04], [-519.3, -2082.5]), // w4076110
  roadside('Gilbert Road', [235.39, -1760.9], [304.8, -1702.1]), // w3994632
  roadside('High Street', [1473.84, -1489.18], [1448.3, -1477.1], 'Chesterton High Street'), // w58535225
  roadside('Camside', [1695.79, -1425.27], [1683.4, -1446.2]), // w4008131
  roadside('Brooks Road', [2692.45, 495.04], [2691.4, 509.9]), // w3752135
  roadside('Perne Road', [2486.47, 1494.34], [2518.9, 1374.5]), // w4040907
  roadside('Cherry Hinton Road', [1831.93, 1766.14], [1787.8, 1761.2]), // w44367572, footway w176821643
  roadside('Brooklands Avenue', [503.2, 1382.89], [516.6, 1389.7]), // w434890578, shared path w87281292
  roadside('Driftway', [-230.74, 921.35], [-263, 911.1]), // w44960948
]
