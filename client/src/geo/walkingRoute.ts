import { allTrees } from './trees'
import { xuFence, xuGardenSite, xuZhimo, xuZhimoObstacles } from './xuZhimo'
import { crippsApproach, landmarkObstacles, landmarkSites } from './landmarkSites'
import { rails, channels } from '../three/causeway'
import blockViews from './blockViews.json'
import { greenFronts, greenShops } from './greenStreet'
import { andrewFronts, andrewNodes, andrewShops } from './stAndrews'
import { sidneyFurniture } from '../three/SidneyPaving'
import { streetObstacles } from '../three/fixtures'
import { city, type Vec2 } from './index'
import { cityStops, withinCity } from '@camwalk/shared'
import { bridges, nearest, occupies, roadWidth, streetAxes, streetClear } from '../three/streetPlan'
import { visibleWall, fountain, cafe, chairs, marketFurniture } from '../three/CitySurface'
import { pembrokeRoute } from '../three/pembrokePlan'

const pointOf = ({ x, z }: { x: number; z: number }): Vec2 => [x, z]
// Aim at the pedestrian approach, leaving room for the avatar to stop and
// interact with each doorway, market stall or dock.
export const destinations = {
  parade: pointOf(cityStops.parade),
  court: pembrokeRoute.at(-1)!,
  market: [95, -146],
  chapel: pointOf(cityStops.chapel),
  dock: [-100.6, 277],
  bridge: pointOf(cityStops.backs),
} satisfies Record<string, Vec2>

export type Waypoint = { name: string; pos: Vec2 }
export function inCity([x, z]: Vec2) {
  return withinCity(x, z)
}

// Use the same vocabulary for the map search box, chat and Pip. Only act
// on a travel verb at the beginning so ordinary chat stays conversational.
const request =
  /^(?:\/?pip\b[\s,:!]+)?(?:(?:hey\s+)?pip\b[\s,:!]+)?(?:(?:could|can|would) you\s+)?(?:please\s+)?(teleport(?: me)?(?: to)?|(?:auto[ -]?)?(?:walk|take|guide|navigate|lead|go)(?: me)? to)\b/i
export function travelIntent(query: string): 'walk' | 'teleport' | undefined {
  const verb = query.trim().match(request)?.[1]
  return verb ? (verb.toLowerCase().startsWith('teleport') ? 'teleport' : 'walk') : undefined
}

const normal = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/['’.]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim()
    .replace(/^the /, '')
    .replace(/\bplease$/, '')
    .trim()
    .replace(/\bsaint\b/g, 'st')
    .replace(/\bsydney\b/g, 'sidney')
    .replace(/ st$/, ' street')
    .replace(/ rd$/, ' road')
    .replace(/ ln$/, ' lane')

type Viewpoint = Waypoint & { view: Vec2; pitch: number; aliases: string[] }
// Keep the generated block catalogue separate from search terms. In
// particular, a named OSM node on a wall must use the matching block view.
const extraAliases: Record<string, string[]> = {
  w1288730358: ['TK Maxx Market Street', 'TK Maxx Market Street entrance'],
  w28343062: ['MAA', 'Museum of Archaeology & Anthropology'],
  w164830069: ['Alan Turing', 'Turing', 'Turing plaque', 'Alan Turing memorial', 'Alan Turing blue plaque'],
  r2196957: ['G. David', 'G David Books', 'G David Bookshop'],
  w95406730: ['Michaelhouse Café', 'Michaelhouse Centre'],
  w119881004: ['The Cambridge Satchel Company', 'Cambridge Satchel Co'],
  w149032878: ['Fitzbillies Trumpington', 'Fitzbillies Trumpington Street'],
  w1222243457: ['Fitzbillies King’s Parade'],
  w1222243455: ['Caffe Nero King’s Parade', 'Cafe Nero', 'Cafe Nero King’s Parade'],
  w169783538: ['Scudamore’s boathouse', 'Scudamore’s Granta Place', 'South boathouse'],
}
const buildingViews = (blockViews as (Viewpoint & { id: string; connected: boolean })[]).map((site) => ({
  ...site,
  aliases: [...site.aliases, ...(extraAliases[site.id] ?? [])],
}))
// Use an unobstructed approach to photographed landmarks, rather than
// aiming for the centre of an inaccessible footprint.
export const landmarks = [
  {
    name: 'St Andrew’s Street',
    pos: [352.56, -55.66],
    view: [347.47, -65.41],
    pitch: -0.04,
    aliases: ['St Andrews Street shops'],
  },
  ...andrewShops,
  {
    name: 'Green Street',
    pos: [141.085, -313.335],
    view: [108.2, -293.71],
    pitch: 0.012,
    aliases: ['Green Street shops'],
  },
  ...greenShops,
  {
    name: 'Sidney Street',
    pos: [234.9, -191.2],
    view: [226, -212.5],
    pitch: 0.165,
    aliases: ['sidney street shops', 'sidney'],
  },
  // Start at street level opposite each entrance. On Market Street, a
  // single mapped polygon can contain up to four distinct businesses.
  { name: 'Market Street', pos: [123, -199.5], view: [141, -212], pitch: 0.093, aliases: ['market st shops'] },
  { name: 'Rose Crescent', pos: [96, -224], view: [85, -249.5], pitch: 0.125, aliases: [] },
  { name: 'Petty Cury', pos: [167, -124.4], view: [201, -134.5], pitch: 0.102, aliases: ['petty curry'] },
  {
    name: 'Costa Coffee · Market Hill',
    pos: [120, -195.5],
    view: [116.92, -200.62],
    pitch: 0.236,
    aliases: ['costa', 'costa coffee'],
  },
  {
    name: 'Five Guys',
    pos: [126, -199],
    view: [122.46, -203.4],
    pitch: 0.234,
    aliases: ['five guys market street'],
  },
  { name: 'Tortilla', pos: [132, -203], view: [127.73, -207.59], pitch: 0.209, aliases: ['tortilla burritos'] },
  {
    name: 'iMobile',
    pos: [128, -207],
    view: [133.9, -201.8],
    pitch: 0.196,
    aliases: ['imobile market street'],
  },
  {
    name: 'Ben’s Cookies',
    pos: [135, -210],
    view: [141.65, -205.5],
    pitch: 0.18,
    aliases: ['bens cookies cambridge'],
  },
  {
    name: 'Pret A Manger',
    pos: [139, -213],
    view: [147.93, -208.66],
    pitch: 0.191,
    aliases: ['pret', 'pret market street'],
  },
  {
    name: 'Caffè Nero · Market Street',
    pos: [161, -218.5],
    view: [157.93, -224.74],
    pitch: 0.24,
    aliases: ['caffe nero market st', 'Cafe Nero Market Street'],
  },
  {
    name: 'Taco Bell',
    pos: [165, -220],
    view: [164.72, -228.12],
    pitch: 0.217,
    aliases: ['taco bell market street'],
  },
  {
    name: 'Marks & Spencer',
    pos: [230.8, -191],
    view: [244, -198.5],
    pitch: 0.231,
    aliases: ['marks and spencer', 'm&s'],
  },
  {
    name: 'Holy Trinity Church',
    pos: [222, -217.5],
    view: [207, -215],
    pitch: 0.232,
    aliases: ['holy trinity'],
  },
  {
    name: 'North Sidney Street',
    pos: [196.5, -297.24],
    view: [181, -315.5],
    pitch: 0.159,
    aliases: ['sidney street north'],
  },
  {
    name: 'Sidney Sussex College',
    pos: [163.36, -344.02],
    view: [170.54, -347.95],
    pitch: 0.488,
    aliases: ['sidney sussex', 'sidney college', 'sidney sussex gate'],
  },
  {
    name: 'Montagu House',
    pos: [189.74, -302.27],
    view: [199.8, -306.7],
    pitch: 0.196,
    aliases: ['montagu'],
  },
  {
    name: 'Waterstones',
    pos: [205.7, -260.9],
    view: [214.55, -260.5],
    pitch: 0.246,
    aliases: ['Waterstones Sidney Street', 'Waterstones bookshop'],
  },
  {
    name: 'Sainsbury’s',
    pos: [166.1, -349.7],
    view: [159.9, -348.7],
    pitch: 0.219,
    aliases: ['Sainsbury', 'Sainsburys Sidney Street'],
  },
  {
    name: 'Lloyds Bank',
    pos: [248.6, -161.9],
    view: [261, -169],
    pitch: 0.425,
    aliases: ['lloyds', '3 sidney street'],
  },
  {
    name: 'Joshua Taylor Building',
    pos: [215, -239],
    view: [204, -251],
    pitch: 0.17,
    aliases: ['joshua taylor', '59 sidney street'],
  },
  {
    name: 'Heffers Bookshop',
    pos: [40.65, -335.4],
    view: [49, -336],
    pitch: 0.27,
    aliases: ['heffers', 'heffers books', 'trinity street books'],
  },
  {
    name: 'Trinity Street shops',
    pos: [50.8, -280.5],
    view: [54, -302],
    pitch: 0.21,
    aliases: ['trinity shops'],
  },
  {
    name: 'Free School Lane',
    pos: [48, 6.9],
    view: [60.5, 4.1],
    pitch: 0.19,
    aliases: ['friar house', 'podarok', 'smokeworks', 'smokeworks tap'],
  },
  {
    name: 'Cambridge Chop House',
    pos: [0.4, 20.1],
    view: [10.2, 13.9],
    pitch: 0.24,
    aliases: ['chop house', 'chophouse', '1 kings parade'],
  },
  {
    name: 'Trinity Great Gate',
    pos: [26.5, -348.15],
    view: [6, -349.25],
    pitch: 0.34,
    aliases: [
      'trinity college',
      'trinity college great gate',
      'great gate',
      'trinity great court',
      'trinity college cambridge',
    ],
  },
  {
    name: 'Queens’ College',
    pos: [-145, 229.15],
    view: [-164.5, 199.4],
    pitch: 0.083,
    aliases: ['queens', 'queens college riverside', 'silver street bridge', 'mathematical bridge view'],
  },
  {
    name: 'The Eagle',
    pos: [31.1, 17.01],
    view: [40.9, 6.24],
    pitch: 0.21,
    aliases: ['pub', 'eagle', 'eagle pub', 'the eagle pub'],
  },
  {
    name: 'St Bene’t’s Church',
    pos: [46.85, 6.02],
    view: [49.9, 22.5],
    pitch: 0.26,
    aliases: ['st benets', 'st benet', 'st benet church', 'benets church'],
  },
  {
    name: 'Silver Street',
    pos: [-126.35, 217.13],
    view: [-115, 206],
    pitch: 0.321,
    aliases: ['silver st', 'queens college silver street', 'queens college south range'],
  },
  {
    name: 'Cambridge University Press Bookshop',
    pos: [29.7, -164.1],
    view: [37.4, -175.5],
    pitch: 0.194,
    aliases: ['university press', 'bookshop', 'cambridge university press', '1 trinity street'],
  },
  {
    name: 'King’s Parade shops',
    pos: [6, -26.5],
    view: [14, -18],
    pitch: 0.19,
    aliases: ['inner space', 'nomads', 'parade shops'],
  },
  {
    name: 'Gonville & Caius College',
    pos: [20, -157],
    view: [16, -184],
    pitch: 0.32,
    aliases: [
      'caius',
      'caius college',
      'gonville and caius',
      'gonville and caius college',
      'waterhouse building',
    ],
  },
  {
    name: 'The Old Schools',
    pos: [18, -145],
    view: [-28.8, -143],
    pitch: 0.11,
    aliases: ['old schools', 'old schools site'],
  },
  {
    name: 'King’s College Gate',
    pos: [4, -40.7],
    view: [-17.705, -38.375],
    pitch: 0.42,
    aliases: ['kings gate', 'wilkins gate', 'kings college gatehouse', 'wilkins screen'],
  },
  {
    name: 'Senate House',
    pos: [20, -134],
    view: [-6, -163],
    pitch: 0.17,
    aliases: ['the senate house', 'university senate house'],
  },
  {
    name: 'Cambridge Guildhall',
    pos: [91, -120],
    view: [121, -107],
    pitch: 0.23,
    aliases: ['guildhall', 'guild hall', 'cambridge guild hall'],
  },
  {
    name: '1–3 Market Hill',
    pos: [131, -124],
    view: [139, -138],
    pitch: 0.21,
    aliases: ['market hill shops', 'optical express market hill', 'lululemon'],
  },
  { name: 'Market House', pos: [120, -191.5], view: [129, -192], pitch: 0.31, aliases: ['12 market hill'] },
  {
    name: 'Great St Mary’s',
    pos: [50, -124],
    view: [45, -136],
    pitch: 0.18,
    aliases: [
      'great st marys church',
      'st marys',
      'university church',
      'Great Saint Mary, The University Church',
    ],
  },
  {
    name: 'Corpus Clock',
    pos: [9.64, 23.33],
    view: [12.85, 26.84],
    pitch: 0.04,
    aliases: ['corpus christi clock', 'grasshopper clock', 'chronophage'],
  },
  {
    name: 'Cambridge Wine Merchants',
    pos: [2.4, 3.6],
    view: [9, 3],
    pitch: 0.346,
    aliases: ['wine merchants', '2 kings parade'],
  },
  {
    name: 'The Copper Kettle',
    pos: [2.4, -6],
    view: [9.5, -6.9],
    pitch: 0.363,
    aliases: ['copper kettle', 'agora at the copper kettle', '3 kings parade', '4 kings parade'],
  },
  {
    name: 'Indelibly Cambridge',
    pos: [6, -29.6],
    view: [15.8, -30.6],
    pitch: 0.253,
    aliases: ['indelibly', 'the lawson gallery', '7 kings parade', '8 kings parade'],
  },
  {
    name: '9 King’s Parade',
    pos: [6.6, -36],
    view: [16.3, -38.2],
    pitch: 0.204,
    aliases: ['wilfreds', 'wilfreds of cambridge'],
  },
  {
    name: '10 King’s Parade',
    pos: [7.38, -44.2],
    view: [16.9, -43.9],
    pitch: 0.243,
    aliases: ['primavera', 'primavera gallery'],
  },
  {
    name: 'Fudge Kitchen',
    pos: [8.4, -48.9],
    view: [17.3, -48.8],
    pitch: 0.243,
    aliases: ['fudge', '11 kings parade'],
  },
  {
    name: 'Old Cavendish Laboratory',
    pos: [81.45, 66.15],
    view: [83.42, 57.7],
    pitch: 0.366,
    aliases: ['cavendish', 'old cavendish', 'cavendish laboratory', 'free school lane laboratory'],
  },
  {
    name: 'House of Wizard',
    pos: [132, -150.4],
    view: [138, -154],
    pitch: 0.2,
    aliases: ['5 market hill', 'house of wizard'],
  },
  {
    name: 'The Mill',
    pos: [-101.6, 271.3],
    view: [-96.6, 278.7],
    pitch: 0.198,
    aliases: ['mill pub', 'the mill pub', '14 mill lane'],
  },
  {
    name: 'David Clulow',
    pos: [206.2, -273.35],
    view: [201.14, -273.86],
    pitch: 0.16,
    aliases: [
      'david clulow opticians',
      'opticians',
      'clulow',
      'unit c 59 sidney street',
      'market passage corner',
    ],
  },
  {
    name: 'Superdrug',
    pos: [209.93, -264.23],
    view: [204.22, -263.75],
    pitch: 0.227,
    aliases: ['superdrug sidney street', 'sidney street pharmacy', 'unit b 59 sidney street'],
  },
  {
    name: 'Boots',
    pos: [236.74, -191.6],
    view: [228.224, -191.79],
    pitch: 0.201,
    aliases: ['boots pharmacy', 'boots sidney street', 'boots the chemist', '28 petty cury', 'boots cambridge'],
  },
  {
    name: 'Charles Darwin plaques',
    pos: [235.6, -189.52],
    view: [231.889, -185.512],
    pitch: 0.622,
    aliases: [
      'darwin',
      'darwin plaque',
      'blue plaque',
      'darwin plaques',
      'charles darwin plaque',
      'darwin lodgings',
      'charles darwin',
    ],
  },
  {
    name: 'MODO',
    pos: [229.8, -200.68],
    view: [224.54, -198.49],
    pitch: 0.298,
    aliases: ['modo art', 'modo gallery', '62 sidney street', 'modo art gallery'],
  },
  {
    name: 'Wasabi',
    pos: [253.62, -165.39],
    view: [247.79, -160.38],
    pitch: 0.22,
    aliases: ['wasabi sushi', 'wasabi sushi and bento', '23 petty cury', '23a petty cury'],
  },
  {
    name: 'Le Creuset',
    pos: [95.7, -226.4],
    view: [92.55, -224.93],
    pitch: 0.282,
    aliases: ['15 Rose Crescent'],
  },
  {
    name: 'Freckleface',
    pos: [94.8, -231.5],
    view: [90.4, -231.21],
    pitch: 0.266,
    aliases: ['16 Rose Crescent'],
  },
  ...buildingViews.filter((site) => site.connected),
  // Several businesses share one outline. Route to the opposite pavement,
  // not the POI inside the shop. The last three units are visible from the
  // edge of the walking area, so keep their map labels on the real frontage.
  {
    name: 'Yippee Noodle Bar',
    pos: [343.8, -370.1],
    view: [345.16, -378.88],
    pitch: 0.15,
    aliases: ['Yippee', '7 King Street', '9 King Street', '7–9 King Street'],
  },
  {
    name: 'King Street Post Office',
    pos: [351.4, -369.85],
    view: [354.66, -378.71],
    pitch: 0.16,
    aliases: ['11 King Street', 'Kings Convenience Shop'],
  },
  {
    name: 'Morresi',
    pos: [344.84, -376.1],
    view: [344.53, -367.94],
    pitch: 0.16,
    aliases: ['20 King Street', 'Morresi Hair Stylist'],
  },
  {
    name: 'King’s Dough',
    pos: [356.65, -370.23],
    view: [362.31, -378.57],
    pitch: 0.14,
    aliases: ['13 King Street'],
  },
  {
    name: 'Tindalls Art',
    pos: [357.25, -369.58],
    view: [374.14, -378.36],
    pitch: 0.095,
    aliases: ['Tindalls', '15–21 King Street'],
  },
  {
    name: 'Flannels',
    pos: [357.18, -376.5],
    view: [364.64, -366.59],
    pitch: 0.136,
    aliases: ['24–32 King Street'],
  },
  {
    name: 'Senate House Passage',
    pos: [18.24, -180.85],
    view: [-16, -179.4],
    pitch: 0.046,
    aliases: ['Senate Passage'],
  },
  // Keep the arrival clear of the pedestrian turning point outside the Chop House.
  { name: 'Bene’t Street', pos: [16.68, 20.36], view: [19.91, 11.52], pitch: 0.148, aliases: ['Benet St'] },
  // The Whipple's visitor entrance is the recessed bay beside the Perse
  // plaque, south of the laboratory's other door. See w131111124.
  {
    name: 'Whipple Museum of the History of Science',
    pos: [115.35, 144.15],
    view: [119.31, 142.49],
    pitch: 0.185,
    aliases: ['Whipple', 'Whipple Museum', 'Museum of the History of Science'],
  },
  // Downing Site, facing the main entrance (OSM n1448453500) rather
  // than the separate view of the Sedgwick Building's east elevation.
  {
    name: 'Sedgwick Museum of Earth Sciences',
    pos: [313.35, 123.506],
    view: [307.11, 108.77],
    pitch: 0.305,
    aliases: ['Sedgwick Museum', 'Sedgwick', 'Earth Sciences Museum'],
  },
  {
    name: 'Town and Gown',
    pos: [166.8, -262.8],
    view: [165.94, -266.995],
    pitch: 0.28,
    aliases: ['Town & Gown', 'Town and Gown Theatre', '6–8 Market Passage'],
  },
  xuZhimo,
  xuGardenSite,
  ...landmarkSites.filter((site) => site.connected),
] satisfies Viewpoint[]

// Enclosed college courts have valid landing sites but no path from the
// parade. Keep them available in the map without inventing gate openings.
export const viewpoints: Viewpoint[] = [
  ...landmarks,
  ...landmarkSites.filter((site) => !site.connected),
  ...buildingViews.filter((site) => !site.connected),
  {
    name: 'Nevile’s Court',
    pos: [-147, -328],
    view: [-172.25, -333.72],
    pitch: 0.2827,
    aliases: ['Wren Library courtyard', 'Neviles Court Trinity'],
  },
]

// A useful exterior approach can have a viewing direction without claiming
// there is a model or a preview of the object inside.
export const arrivalViews: Viewpoint[] = [...viewpoints, crippsApproach]

function makeDirectory() {
  const entries: { place: Waypoint; keys: string[] }[] = []
  const indexed = new Set<string>()
  function add(name: string, pos: Vec2, ...aliases: string[]) {
    if (!name || !inCity(pos) || indexed.has(normal(name))) return
    const keys = [name, ...aliases].map(normal)
    for (const k of keys) indexed.add(k)
    entries.push({ place: { name, pos }, keys })
  }
  add('King’s Parade', destinations.parade, 'kings', 'parade', 'king parade', 'start', 'spawn')
  add(
    'Pembroke College Old Court',
    destinations.court,
    'Pembroke Courtyard',
    'pembroke',
    'pembroke college',
    'pembroke court',
    'pembroke old court',
    'old court',
    'courtyard',
    'quad',
    'college courtyard'
  )
  add(
    'Market Square',
    destinations.market,
    'market',
    'fountain',
    'market fountain',
    'market square fountain',
    'cambridge market',
    'cambridge market square'
  )
  add('King’s College Chapel', destinations.chapel, 'chapel', 'kings chapel', 'kings college')
  add(
    'Scudamore’s Mill Lane Punting Station',
    destinations.dock,
    'punting dock',
    'scudamores',
    'Scudamore’s Mill Lane',
    'mill lane punting station',
    'river',
    'river cam',
    'cam',
    'dock',
    'punts',
    'punting',
    'punting station'
  )
  add('King’s College Bridge', destinations.bridge, 'bridge', 'kings bridge', 'backs')
  // Two surveyed elevations can share a building name (for instance
  // Scott’s Building and its Turing plaque). A specific pin takes priority
  // over another site's shorthand, regardless of the order of OSM IDs.
  const names = new Set(arrivalViews.map((site) => normal(site.name)))
  for (const site of arrivalViews)
    add(site.name, site.pos, ...site.aliases.filter((alias) => !names.has(normal(alias))))
  // Streets span multiple OSM ways. Take the midpoint of their longest
  // in-bounds segment, never the centroid of a curve across a city block.
  const roads = new Map<string, { length: number; pos: Vec2 }>()
  for (const {
    tags: { name },
    points,
  } of streetAxes) {
    if (!name) continue
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i]
      const pos: Vec2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
      const length = Math.hypot(a[0] - b[0], a[1] - b[1])
      if (length > (roads.get(name)?.length ?? -1) && inCity(pos)) roads.set(name, { length, pos })
      else if (!roads.has(name) && (inCity(a) || inCity(b)))
        roads.set(name, { length: 0, pos: inCity(a) ? a : b })
    }
  }
  // The centres of these narrow ways are behind gates or too tight for
  // the avatar's capsule. Aim for the accessible junction on the same way.
  const junctions: Record<string, Vec2> = {
    'Hobsons Passage': [261.81, -270.91],
    "Dead Man's Alley": [148.29, -10.47],
    'Kings Lane': [-6.67, 52.07],
    'Mathematical Bridge': [-173.38, 202.6],
    'Kitchen Lane': [23.59, -391.69],
    'Post Office Terrace': [319.44, -98.64],
  }
  for (const [name, { pos }] of roads) add(name, junctions[name] ?? pos)
  // Historic tenant nodes replaced by more recent photographed shopfronts.
  // Retain the original data for future resurvey and geometry comparisons.
  const replaced = new Set(['n9250947559', 'n2379150447', 'n2379150457', 'n2379150442'])
  for (const { id, tags, point } of city.pois) if (!replaced.has(id)) add(tags.name, point)
  for (const { tags, points } of city.buildings) {
    if (!tags.name) continue
    const [x, z] = points.reduce(([x, z], [u, w]) => [x + u, z + w], [0, 0])
    add(tags.name, [x / points.length, z / points.length])
  }
  return entries
}
const directory = makeDirectory()
export const mapDirectory = directory.map(({ place }) => place)
function matches(key: string) {
  const exact: Waypoint[] = [],
    prefix: Waypoint[] = [],
    partial: Waypoint[] = []
  if (key)
    for (const { place, keys } of directory) {
      if (keys.includes(key)) exact.push(place)
      else if (keys.some((k) => k.startsWith(key))) prefix.push(place)
      else if (keys.some((k) => k.includes(key))) partial.push(place)
    }
  return { exact, prefix, partial }
}
const searchKey = (query: string) => normal(query.trim().replace(request, ''))
export function searchWaypoints(query: string) {
  const { exact, prefix, partial } = matches(searchKey(query))
  return [...exact, ...prefix, ...partial]
}
export function resolveWaypoint(query: string): Waypoint | undefined {
  const key = searchKey(query)
  const { exact, prefix, partial } = matches(key)
  if (exact.length) return exact[0]
  if (key.length < 3) return
  return prefix.length === 1 ? prefix[0] : !prefix.length && partial.length === 1 ? partial[0] : undefined
}

// Local grid with a margin around the city boundary. Distances are in metres.
// Sample the actual city collision plan lazily. This allows paths across squares
// and up to doors where the street centre lines don't reach.
const step = 1.2,
  width = 700,
  count = width * 667
const cell = (x: number) => Math.round((x + 450) / step)
const world = (x: number) => x * step - 450
const xAt = (i: number) => world(i % width)
const zAt = (i: number) => world(Math.floor(i / width))
const point = (i: number): Vec2 => [xAt(i), zAt(i)]
export const distance = (a: Vec2, b: Vec2) => Math.hypot(a[0] - b[0], a[1] - b[1])

function grid() {
  const cost = new Uint8Array(count).fill(19)
  const blocked = new Int8Array(count)
  // The 1.2 m grid can miss a narrow diagonal walk entirely if it needs
  // 75 cm to *both* neighbouring cells. Mark only these two known passages.
  const narrow = new Set<number>()
  // Prefer the middle of mapped pavements and lanes over shortcuts on lawns.
  function stroke(points: Vec2[], r: number, obstacle = false, passage = false) {
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i],
        pad = r + 1.3
      const lo = Math.max(0, cell(Math.min(a[0], b[0]) - pad)),
        hi = Math.min(width - 1, cell(Math.max(a[0], b[0]) + pad))
      const top = Math.max(0, cell(Math.min(a[1], b[1]) - pad)),
        bottom = Math.min(count / width - 1, cell(Math.max(a[1], b[1]) + pad))
      for (let z = top; z <= bottom; z++)
        for (let x = lo; x <= hi; x++) {
          const d = Math.sqrt(nearest(world(x), world(z), a, b))
          const id = x + z * width
          if (passage && d < 1.32) narrow.add(id)
          if (obstacle) {
            if (d < r) blocked[id] = -1
          } else if (d < pad) cost[id] = Math.min(cost[id], d <= r ? 10 : 14)
        }
    }
  }
  for (const f of streetAxes)
    stroke(
      f.points,
      Math.max(1, roadWidth(f) * 0.42),
      false,
      ['Hobsons Passage', 'Market Passage', 'Post Office Terrace', 'Kings Lane'].includes(f.tags.name)
    )
  stroke(pembrokeRoute, 1.3)
  for (const f of city.walls.filter(visibleWall)) stroke(f.points, 0.85, true)
  for (const line of rails) stroke(line, 0.66, true)
  stroke(xuFence, 0.75, true)
  for (const line of channels) stroke(line, 1.38, true)
  for (const b of bridges) {
    if (!b.tags.name) continue
    const a = b.points[0],
      c = b.points.at(-1)!
    const angle = Math.atan2(a[1] - c[1], c[0] - a[0])
    for (const s of [-1, 1]) {
      const w = b.tags.name === 'Silver Street' ? s * 4.73 - 0.54 : (s * roadWidth(b)) / 2
      stroke(
        [a, c].map(([x, z]) => [x + w * Math.sin(angle), z + w * Math.cos(angle)]),
        0.84,
        true
      )
    }
  }
  const avoid = (p: Vec2, r: number) => stroke([p, p], r, true)
  for (const t of allTrees) avoid(t.point, 0.92)
  for (const { pos, r } of sidneyFurniture) avoid(pos, r + 0.79)
  for (const { pos, r } of streetObstacles) avoid(pos, r + 0.75)
  for (const p of cafe) avoid(p, 1.24)
  for (const { x, z } of chairs) avoid([x, z], 1)
  avoid(fountain, 2.66)
  for (const { pos, r } of marketFurniture) avoid(pos, r + 0.77)
  const clear = (id: number) => {
    if (id < 0 || id >= count) return false
    if (!blocked[id]) blocked[id] = streetClear(xAt(id), zAt(id), narrow.has(id) ? 0.49 : 0.75) ? 1 : -1
    return blocked[id] === 1
  }
  function snap([x, z]: Vec2, landing = false) {
    if (!inCity([x, z])) return -1
    const col = cell(x),
      row = cell(z)
    let best = -1,
      min = Infinity
    for (let r = 0; r < 96 && r * step < min + step; r++)
      for (let i = -r; i <= r; i++)
        for (let j = -r; j <= r; j += Math.abs(i) === r ? 1 : 2 * r) {
          if (col + i < 0 || col + i >= width) continue
          const id = (row + j) * width + (col + i)
          const d = Math.hypot(xAt(id) - x, zAt(id) - z)
          if (d < min && clear(id) && (!landing || !narrow.has(id) || streetClear(xAt(id), zAt(id), 0.55))) {
            min = d
            best = id
          }
        }
    return best
  }
  function openDiagonal(a: number, b: number) {
    if (!narrow.has(a) || !narrow.has(b)) return false
    const [x, z] = point(a),
      [u, v] = point(b)
    for (let i = 1; i < 9; i++) {
      const X = x + ((u - x) * i) / 9,
        Z = z + ((v - z) * i) / 9
      if (
        !streetClear(X, Z, 0.47) ||
        streetObstacles.some((f) => Math.hypot(X - f.pos[0], Z - f.pos[1]) < f.r + 0.46)
      )
        return false
    }
    return true
  }
  return { cost, clear, snap, openDiagonal, prev: new Int32Array(count), score: new Int32Array(count) }
}
let cache: ReturnType<typeof grid> | undefined
const edges = [1, -1, width, -width, width + 1, width - 1, 1 - width, -1 - width]
const maxScore = 2147483647

// The closest free cell behind a terrace can be an enclosed yard. A pin
// inside a mapped King's Parade shop should take you to its street front.
const frontage = city.buildings
  .filter((b) => b.tags['addr:street'] === "King's Parade" && b.tags['addr:housenumber'])
  .map((b) => {
    const numbers = b.tags['addr:housenumber'].split('-')
    const stops = numbers.flatMap((n) => matches(normal(n + ' Kings Parade')).exact)
    return { b, stops }
  })
  .filter((f) => f.stops.length)
const streetFronts = [...greenFronts, ...andrewFronts]
for (const id of new Set(streetFronts.map((s) => s.id))) {
  // These two shopping centres extend across several streets. Only redirect
  // known shops and frontage pins, never the entire footprint.
  if (id === 'w273015950' || id === 'w4273290') continue
  const b = city.buildings.find((f) => f.id === id)!
  const stops = streetFronts.filter((s) => s.id === id).map((s) => ({ name: s.name, pos: s.pos as Vec2 }))
  frontage.push({ b, stops })
}
// Pins can come from the original OSM feature, a relocated wall anchor or
// a rendered map icon. All three should lead to the same camera.
// Raw OSM names can be shared by different branches, so bind these
// particular nodes to their own entrances instead of taking the first hit.
const branch: Record<string, string> = {
  ...andrewNodes,
  n1448802317: 'Whipple Museum',
  n8687402376: 'Museum of Zoology',
  n497841920: 'Sedgwick Museum',
  n497841913: 'Museum of Archaeology and Anthropology',
  n298291229: 'Fitzbillies King’s Parade',
  n1469982916: 'Fitzbillies Trumpington Street',
  n298291231: 'Caffè Nero King’s Parade',
  n302365445: 'Caffè Nero Market Street',
  n581171315: 'Scudamore’s Mill Lane',
  n470931043: 'Michaelhouse Café',
  n781634625: 'G. David',
  n4510848039: 'The Cambridge Satchel Company',
}
const subjectPins = city.pois.flatMap(({ id, point, tags }) => {
  const key =
    branch[id] ??
    ((['memorial', 'monument'].includes(tags.historic) ||
      tags['addr:street'] === 'Green Street' ||
      greenFronts.some((site) => site.name === tags.name)) &&
      tags.name)
  if (!key) return []
  const destination = resolveWaypoint(key)
  if (!destination) return []
  const view = arrivalViews.find((v) => v.name === destination.name)?.view
  return [{ point, view, pos: destination.pos }]
})
export function publicApproach(pos: Vec2): Vec2 {
  const wall = streetFronts.find((site) => distance(site.view as Vec2, pos) < 0.01)
  if (wall) return wall.pos as Vec2
  const pin = subjectPins.find(
    ({ point, view }) => distance(point, pos) < 0.01 || (view && distance(view, pos) < 0.01)
  )
  if (pin) return pin.pos
  for (const obstacle of landmarkObstacles)
    if (distance(obstacle.pos, pos) <= obstacle.r) return obstacle.approach
  // A dropped pin directly on the stone should face the poem too.
  if (xuZhimoObstacles.some((o) => distance(o.pos, pos) <= o.r)) return xuZhimo.pos
  const match = frontage.find(({ b }) => occupies(...pos, b))
  if (!match) return pos
  return match.stops.reduce((best, stop) => (distance(stop.pos, pos) < distance(best.pos, pos) ? stop : best))
    .pos
}
export function snapDestination(pos: Vec2): Vec2 | undefined {
  const id = (cache ??= grid()).snap(publicApproach(pos), true)
  return id < 0 ? undefined : point(id)
}

export function walkingRoute(start: Vec2, end: Vec2): Vec2[] {
  const { cost, clear, snap, openDiagonal, prev, score } = (cache ??= grid())
  const src = snap(start),
    dest = snap(publicApproach(end))
  if (src < 0 || dest < 0) return []
  // A* with integer distance buckets. Process only unvisited cells of the
  // current lowest estimated cost, breaking ties in favour of straight lines.
  score.fill(maxScore)
  const queue = new Map<number, number[]>()
  let next = maxScore
  function offer(id: number, g: number, parent: number) {
    if (g >= score[id]) return
    prev[id] = parent
    score[id] = g
    const dx = Math.abs((id % width) - (dest % width)),
      dz = Math.abs(Math.floor(id / width) - Math.floor(dest / width))
    const f = g + 10 * Math.max(dx, dz) + 4 * Math.min(dx, dz)
    if (!queue.has(f)) queue.set(f, [])
    queue.get(f)!.push(id)
    next = Math.min(next, f)
  }
  offer(src, 0, -1)
  while (queue.size) {
    while (!queue.has(next)) next++
    const at = queue.get(next)!
    const id = at.pop()!
    if (!at.length) queue.delete(next)
    if (score[id] < 0) continue
    if (id === dest) {
      // Drop intermediate samples on straight runs.
      const route = [point(dest)]
      for (let i = dest; prev[i] !== -1; i = prev[i]) {
        if (prev[prev[i]] !== -1 && i - prev[i] !== prev[i] - prev[prev[i]]) route.push(point(prev[i]))
      }
      if (src !== dest) route.push(point(src))
      route.push(start)
      return route.reverse()
    }
    const g = score[id]
    score[id] = -1
    for (const edge of edges) {
      const to = id + edge
      if (score[to] < 0 || !clear(to)) continue
      const diagonal = Math.abs(edge) !== width && Math.abs(edge) !== 1
      if (diagonal) {
        const dz = Math.sign(edge) * width
        if ((!clear(id + dz) || !clear(to - dz)) && !openDiagonal(id, to)) continue
      }
      offer(to, g + Math.round(cost[to] * (diagonal ? 1.4 : 1)) + (id - prev[id] === edge ? 0 : 2), id)
    }
  }
  return []
}
