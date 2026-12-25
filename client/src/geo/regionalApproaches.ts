import type { Vec2 } from './index'
import type { Viewpoint } from './walkingRoute'
import { region } from './region'
import regionalBlockViews from './regionalBlockViews.json'

// Address the public approach rather than e.g. a similarly named car park.
// Only the way cameras below have atlas previews.
const regionAliases: Record<string, string[]> = {
  'Cambridge Railway Station': [
    'Cambridge Station',
    'Cambridge train station',
    'railway station',
    'train station',
    'station',
  ],
  'Cambridge University Library': ['University Library', 'Cambridge UL', 'UL'],
  'Homerton College': [
    'Homerton',
    'Homerton College (University of Cambridge)',
    'Homerton College Porters’ Lodge',
    'Homerton Porters’ Lodge',
  ],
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
  // The laboratory moved here from the buildings south of it in 2025.
  'Ray Dolby Centre': ['Cavendish Laboratory', 'Cavendish Lab'],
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
for (const block of regionalBlockViews) {
  // Per-wing developer cameras still select the correct detail packs.
  if ('partOf' in block) continue
  const { name, pos, view, pitch, aliases } = block
  const prior = regionalStops.get(name)?.aliases ?? regionAliases[name] ?? []
  regionalStops.set(name, {
    name,
    pos: [pos[0], pos[1]],
    view: [view[0], view[1]],
    pitch,
    aliases: [...new Set([...prior, ...aliases])],
  })
}
// The office lobby of w455715705 faces Station Road. These five doors
// face Station Square, behind the pillars. Qualify the shop names so
// existing searches for their central branches still land in the centre.
function stationShop(name: string, pos: Vec2, view: Vec2, ...aliases: string[]): Viewpoint {
  return { name: name + ' · Station Square', pos, view, pitch: 0.17, aliases }
}

// These ways have a distinct subject and a public approach. Keep the original
// longest-segment midpoint as the physical pin (view). Search, walking and
// teleporting to that pin all use the street-side camera (pos).
type WayView = Viewpoint & { address: string }
export const regionalCourtViews: WayView[] = [
  // Robinson College. The ramp w106337100 is private and High Court is
  // upstairs. Face the entrance corner from Herschel Road and Grange Road.
  {
    name: 'High Court',
    address: 'Robinson College · Herschel Road',
    pos: [-818.4, -24],
    view: [-833, -174.15], // w143413306
    pitch: 0.1,
    aliases: ['Robinson High Court'],
  },
  {
    name: 'Long Court',
    address: 'Robinson College · Herschel Road',
    pos: [-820.8, -24],
    view: [-826.35, -121.45], // w143413290
    pitch: 0.1,
    aliases: ['Robinson Long Court'],
  },
  {
    name: 'Hershel Court',
    address: 'Robinson College · Grange Road',
    pos: [-810, -48],
    view: [-887.65, -62.15], // w143413326
    pitch: 0.1,
    aliases: ['Herschel Court', 'Robinson Herschel Court'],
  },
  // Trumpington Street, opposite Nos. 33–34. The passage is private.
  {
    name: "Tunwell's Court",
    address: 'Trumpington Street · opposite Nos. 33–34',
    pos: [156, 399.6],
    view: [170.35, 396.75], // w1218908458
    pitch: 0.16,
    aliases: [],
  },
  // The two Old Schools courts lie behind the Trinity Lane arch
  // n1490411025. Stay on the lane, outside private way w135762316.
  {
    name: 'Cobble Court',
    address: 'Old Schools · Trinity Lane',
    pos: [-102, -138],
    view: [-56.5, -140.1], // w135762299
    pitch: 0.16,
    aliases: ['Old Schools Cobble Court'],
  },
  {
    name: 'West Court',
    address: 'Old Schools · Trinity Lane',
    pos: [-102, -136.8],
    view: [-63.1, -141.35], // w135762303
    pitch: 0.16,
    aliases: ['Old Schools West Court'],
  },
  // Trinity visitors meet at Great Gate. Each bearing from the forecourt
  // to the original pin passes through the gate at [6, -349.25].
  {
    name: 'Half-Moon Steps',
    address: 'Trinity Great Gate · Trinity Street',
    pos: [20.4, -355.16],
    view: [-89.45, -310.1], // w681099118
    pitch: 0.38,
    aliases: ['Halfmoon Steps', 'Trinity Half-Moon Steps'],
  },
  {
    name: 'The Cloisters',
    address: 'Trinity Great Gate · Trinity Street',
    pos: [26.4, -348.95],
    view: [-134.35, -351.3], // w681114790
    pitch: 0.34,
    aliases: ['Trinity Cloisters'],
  },
  {
    name: 'Tribunal',
    address: 'Trinity Great Gate · Trinity Street',
    pos: [21.6, -352.76],
    view: [-112.8, -322.55], // w681114787
    pitch: 0.38,
    aliases: ['Trinity Tribunal'],
  },
]

export const regionalCourtNames = new Set(regionalCourtViews.map(({ name }) => name))

export const regionalStreetViews: WayView[] = [
  // The midpoint overlaps water w431162577 west of the tagged bridge.
  // Stand on the level Lammas Land footway w87285855, clear of the kerb.
  {
    name: 'The Fen Causeway',
    address: 'Lammas Land footway',
    pos: [-210, 674.4],
    view: [-198.5, 671.7], // w53456163
    pitch: 0,
    aliases: [],
  },
]

export const regionalApproaches = [
  ...regionalStops.values(),
  ...regionalCourtViews,
  ...regionalStreetViews,
  stationShop('Caffè Nero', [1316.4, 1056], [1308.39, 1052.38], 'Nero Station Square'),
  stationShop('Greggs', [1323.6, 1041.6], [1315.14, 1037.72]),
  stationShop('Wasabi', [1329.6, 1027.2], [1321.88, 1023.06]),
  stationShop('Pret A Manger', [1333.2, 1020], [1325.25, 1015.74], 'Pret Station Square'),
  stationShop('Sainsbury’s Local', [1339.2, 1006.8], [1332, 1001.08], 'Sainsburys Station Square'),
]

// Keep arrivals on the inside pavement where road centrelines leave the map.
// Retain the established approaches on streets now inside the southern edge.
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
  roadside('Hinton Avenue', [2210, 1945], [2189.98, 2038.6]), // w173463226
  roadside('Cavendish Avenue', [1799, 2104.8], [1868.95, 2095.84]), // w3292985
  roadside('Luard Road', [1358, 2236], [1397.2, 2223.76]), // w840595006
  roadside('Brooklands Avenue', [503.2, 1382.89], [516.6, 1389.7]), // w434890578, shared path w87281292
  roadside('Driftway', [-230.74, 921.35], [-263, 911.1]), // w44960948
]
