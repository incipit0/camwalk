import { streetAxes } from '../three/streetPlan'
import { city, type Vec2 } from './index'
import { xuZhimo } from './xuZhimo'
import { crippsApproach, landmarkSites } from './landmarkSites'
import { greenAddresses } from './greenStreet'
import { andrewAddresses } from './stAndrews'
import { distance, inCity, viewpoints, mapDirectory, type Waypoint } from './walkingRoute'
import { mapPoint, type View } from './atlas'

// Addresses refer to the buildings. The pin itself sits on the walkable approach.
export const addressLabels: Record<string, string> = {
  ...greenAddresses,
  ...andrewAddresses,
  ...Object.fromEntries([...landmarkSites, crippsApproach].map((site) => [site.name, site.address])),
  'Scott’s Building · Alan Turing plaque': 'King’s College · Trumpington Street',
  Michaelhouse: 'Michaelhouse Café · Trinity Street',
  'Scudamore’s Punting Company': 'South boathouse · Granta Place',
  [xuZhimo.name]: '徐志摩诗碑 · King’s College Bridge',
  'Le Creuset': '15 Rose Crescent',
  Freckleface: '16 Rose Crescent · photographed frontage',
  'TK Maxx': '12–13 Market Street',
  'Flat Iron & Butch Annie’s': '23 Market Street',
  'Henry Martyn Hall & size?': '24 Market Street',
  'Five Guys': '18 Market Street',
  Tortilla: '18 Market Street',
  iMobile: '19–20 Market Street',
  'Ben’s Cookies': '21 Market Street',
  'Pret A Manger': '22 Market Street',
  Boots: 'Sidney Street entrance · 28 Petty Cury',
  'Charles Darwin plaques': 'Sidney Street · Boots',
  MODO: '62 Sidney Street',
  Wasabi: '23–23A Petty Cury',
  'David Clulow': 'Unit C, 59 Sidney Street',
  Superdrug: 'Unit B, 59 Sidney Street',
  'Cambridge Wine Merchants': '2 King’s Parade',
  'The Copper Kettle': '3–4 King’s Parade',
  'Indelibly Cambridge': '7–8 King’s Parade',
  '9 King’s Parade': 'Wilfreds in the 2023 photograph',
  '10 King’s Parade': 'Primavera in the 2023 photograph',
  'Fudge Kitchen': '11 King’s Parade',
  'Old Cavendish Laboratory': 'Free School Lane',
  'Whipple Museum of the History of Science': 'Free School Lane · Visitor entrance',
  'Museum of Zoology': 'Pembroke Arch · Exterior only',
  'Sedgwick Museum of Earth Sciences': 'Downing Site · Museum approach',
  'Corpus Playroom': '10 St Edward’s Passage',
  'Town and Gown': '6–8 Market Passage',
  'House of Wizard': '5 Market Hill',
  'The Eagle': '8 Bene’t Street',
  'The Mill': '14 Mill Lane',
  'Scudamore’s Mill Lane Punting Station': 'Granta Place, Mill Lane',
}

export const categories = {
  Food: { color: '#cd5809', symbol: 'M-4 -5v3q0 2 2 2t2 -2v-3M-2 -5v10M4 5v-10q-3 1 -2 5h2' },
  Shops: { color: '#196bbd', symbol: 'M-4 -2h8l1 7h-10ZM-2 -2v-1a2 2 0 0 1 4 0v1' },
  Colleges: { color: '#406c84', symbol: 'M-6 -2l6 -3 6 3 -6 3zM-3 0v3q3 2 6 0v-3M6 -2v5' },
  Sights: { color: '#834cc0', symbol: 'M-5 -2L0 -5 5 -2ZM-3 0v3M0 0v3M3 0v3M-5 5h10' },
  Services: { color: '#537580', symbol: 'M0 -4v.1M-1 0h1v4M-2 4h4' },
}
export type Category = keyof typeof categories
const streetNames = new Set(streetAxes.map((f) => f.tags.name))
const tags = new Map(
  [...city.buildings, ...city.pois].filter(({ tags }) => tags.name).map((f) => [f.tags.name, f.tags])
)
const photographed = new Set(viewpoints.map((s) => s.name))
// Centre labels on the destination facade, even when its usable approach
// lies across the street. Travel continues to use the unobstructed approach.
const facade = new Map(viewpoints.map((site) => [site.name, site.view]))
facade.set('Scudamore’s Mill Lane Punting Station', [-107.2, 277.02])
// Street views look down a lane. Keep the geographic pin at the actual stop.
for (const name of [
  'Sidney Street',
  'North Sidney Street',
  'Silver Street',
  'Free School Lane',
  'Green Street',
  'St Andrew’s Street',
])
  facade.delete(name)
export const physicalPosition = (place: Waypoint) => facade.get(place.name) ?? place.pos
const overrides: Record<string, Category> = {
  Barclays: 'Services',
  'HSBC UK': 'Services',
  Santander: 'Services',
  'Metro Bank': 'Services',
  'Grand Arcade': 'Shops',
  UNIQLO: 'Shops',
  'Wendy’s': 'Food',
  'Rudy’s Pizza Napoletana': 'Food',
  'St Andrew’s House': 'Services',
  'Cambridge Magistrates’ Court': 'Services',
  'The Cambridge Building Society': 'Services',
  'Cambridge Central Post Office': 'Services',
  'TK Maxx Green Street entrance': 'Shops',
  'Oliver Brown': 'Shops',
  'Bill’s': 'Food',
  '40 Green Street': 'Shops',
  OSKA: 'Shops',
  'Cambridge Gin Laboratory': 'Food',
  '25 Green Street': 'Colleges',
  '26–27 Green Street': 'Colleges',
  'Cloud & Co Hairdressers': 'Services',
  CSL: 'Services',
  [crippsApproach.name]: 'Sights',
  'Pembroke College’s War Memorial': 'Sights',
  'G. David Bookseller · 16 St Edward’s Passage': 'Shops',
  'Cambridge Satchel · 2 St Mary’s Passage': 'Shops',
  'Optical Express · 39–41 Petty Cury': 'Shops',
  'King Street Brew House': 'Food',
  'King’s Dough': 'Food',
  'Shops at 7–21 King Street': 'Shops',
  'New Court · King Street shops': 'Shops',
  'King Street Post Office': 'Services',
  'Le Creuset': 'Shops',
  Freckleface: 'Shops',
  'TK Maxx': 'Shops',
  'Flat Iron & Butch Annie’s': 'Food',
  'Henry Martyn Hall & size?': 'Shops',
  'University Museums Shop': 'Shops',
  Troon: 'Shops',
  'Caffè Nero · Market Street': 'Food',
  'Costa Coffee · Market Hill': 'Food',
  'Ben’s Cookies': 'Food',
  Boots: 'Shops',
  'Charles Darwin plaques': 'Sights',
  MODO: 'Sights',
  Wasabi: 'Food',
  Waterstones: 'Shops',
  'Sainsbury’s': 'Shops',
  'Marks & Spencer': 'Shops',
  'Heffers Bookshop': 'Shops',
  'Trinity Street shops': 'Shops',
  'King’s Parade shops': 'Shops',
  'Cambridge Chop House': 'Food',
  'The Eagle': 'Food',
  'The Mill': 'Food',
  'The Copper Kettle': 'Food',
  'Fudge Kitchen': 'Food',
  'Cambridge Wine Merchants': 'Shops',
  'Indelibly Cambridge': 'Shops',
  '9 King’s Parade': 'Shops',
  '10 King’s Parade': 'Shops',
  'Old Cavendish Laboratory': 'Sights',
  'Lloyds Bank': 'Services',
  'Cambridge University Press Bookshop': 'Shops',
  'Sidney Sussex College': 'Colleges',
}
export function kind(name: string): Category {
  const t = tags.get(name)
  if (overrides[name]) return overrides[name]
  if (/Halifax|Nationwide/.test(name)) return 'Services'
  if (/Fitzbillies|Benets|Caffè Nero|Nanna México|Amorino|Héfaure/.test(name)) return 'Food'
  if (/Petty Cury|Rose Crescent|Market Street|King’s Parade/.test(name) && photographed.has(name))
    return 'Shops'
  if (/\b(College|University)\b/.test(name) && !/Chapel|Bridge|Church|Gate|Museum/.test(name)) return 'Colleges'
  if (t) {
    if (
      ['cafe', 'restaurant', 'pub', 'ice_cream', 'fast_food', 'bar', 'biergarten'].includes(t.amenity) ||
      ['bakery', 'coffee', 'tea', 'confectionery'].includes(t.shop)
    )
      return 'Food'
    if (t.shop || t.amenity === 'pharmacy' || t.building === 'retail') return 'Shops'
    if (t.tourism || t.historic || ['arts_centre', 'theatre', 'place_of_worship', 'cinema'].includes(t.amenity))
      return 'Sights'
  }
  return photographed.has(name) ? 'Sights' : 'Services'
}
export const sites = mapDirectory
  .filter(
    ({ name }) =>
      (!streetNames.has(name) || name === 'Grand Arcade') &&
      ![
        'St Andrew’s Street',
        'Sidney Street',
        'North Sidney Street',
        'Trinity Street shops',
        'King’s Parade shops',
      ].includes(name) &&
      (tags.has(name) || photographed.has(name) || name === crippsApproach.name)
  )
  .map((place) => ({ ...place, category: kind(place.name) }))
  .sort((a, b) => Number(photographed.has(b.name)) - Number(photographed.has(a.name)))
export function mapLink([x, z]: Vec2) {
  const { east, north, lat, lon } = city.projection
  return (
    'https://www.google.com/maps/search/?api=1&query=' +
    (lat - z / north).toFixed(6) +
    '%2C' +
    (lon + x / east).toFixed(6)
  )
}

type Road = { name: string; pos: Vec2; angle: number; length: number }
function roadLabels() {
  const candidates: Road[] = []
  for (const { points, tags } of streetAxes) {
    if (!tags.name) continue
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i],
        dx = b[0] - a[0],
        dz = b[1] - a[1]
      const pos: Vec2 = [a[0] + dx / 2, a[1] + dz / 2]
      if (!inCity(pos)) continue
      candidates.push({
        name: tags.name,
        pos,
        angle: Math.atan2(dz, dx) - (dx < 0 ? Math.sign(dz || 1) * Math.PI : 0),
        length: distance(a, b),
      })
    }
  }
  return candidates.sort((a, b) => b.length - a.length)
}
const roads = roadLabels()
const districts: [string, number, number, number][] = [
  ['The Backs', -324, -43, 0.6],
  ['King’s College', -111, -30, 0.62],
  ['Trinity College', -102, -322, 0.6],
  ['Clare College', -137, -139, 0.75],
  ['Queens’ College', -123, 136, 0.81],
  ['Pembroke College', 152, 251, 0.8],
  ['Grand Arcade', 266, -58, 0.77],
  ['St Catharine’s College', -62, 92, 1.58],
  ['Corpus Christi College', 74, 100, 1.7],
  ['Sidney Sussex College', 230, -396, 0.85],
  ['Gonville & Caius', -46, -210, 1.23],
  ['New Museums Site', 155, 76, 1.26],
]
type Box = [number, number, number, number]
export type Hit = { box: Box; place: Waypoint }
export function hitPlace(hits: Hit[], [x, y]: Vec2) {
  return hits.find(({ box: [a, b, c, d] }) => a <= x && x <= c && b <= y && y <= d)?.place
}
const symbols = new Map<Category, Path2D>()
type IconPos = Waypoint & { left: number; top: number; color: string }
export function annotations(
  p: CanvasRenderingContext2D,
  v: View,
  aerial: boolean,
  icons: IconPos[],
  pointers: Vec2[],
  filter?: Category
) {
  const compact = v.width < 640
  const space: Box[] = [
    [0, 0, compact ? v.width : 435, 62],
    [v.width - 112, 0, v.width, 62],
    [0, v.height - 118, 105, v.height],
    [v.width - 71, v.height - (compact ? 188 : 270), v.width, v.height],
    [103, v.height - 73, 208, v.height],
  ]
  const hits: Hit[] = []
  const reserve = (x: number, y: number, w: number, h: number): Box => [
    x - w * 0.5,
    y - h * 0.5,
    x + w * 0.5,
    y + h * 0.5,
  ]
  const clear = ([l, t, r, b]: Box) =>
    l > 3 &&
    r < v.width - 3 &&
    t > 4 &&
    b < v.height - 22 &&
    !space.some(([x, y, u, w]) => x < r && u > l && y < b && w > t)
  for (const { left, top } of icons) space.push(reserve(left, top, 34, 34))
  for (const [x, y] of pointers) space.push(reserve(x, y, 36, 36))
  const names = new Set(icons.map((i) => i.name))
  function text(name: string, x: number, y: number, font: string, color: string, angle = 0, gap = 6) {
    if (x < 0 || x > v.width || y < 0 || y > v.height) return
    p.font = font
    const w = p.measureText(name).width + gap,
      h = 17
    const a = Math.abs(Math.sin(angle)),
      b = Math.abs(Math.cos(angle))
    const box = reserve(x, y, b * w + a * h, a * w + b * h)
    if (!clear(box)) return
    space.push(box)
    p.save()
    p.translate(x, y)
    p.rotate(angle)
    p.lineWidth = aerial ? 3.7 : 3.3
    p.lineJoin = 'round'
    p.textBaseline = 'middle'
    p.textAlign = 'center'
    p.strokeStyle = aerial ? '#13221fdb' : '#ffffffed'
    p.fillStyle = aerial ? '#fff' : color
    p.strokeText(name, 0, 0)
    p.fillText(name, 0, 0)
    p.restore()
    return box
  }
  const font = '600 12px Arial,sans-serif'
  for (const { left: x, top: y, name, color, pos } of icons) {
    if (x < 0 || x > v.width || y < 0 || y > v.height) continue
    p.font = font
    const d = p.measureText(name).width / 2 + 23
    const box =
      text(name, x + d, y, font, color) ||
      text(name, x - d, y, font, color) ||
      text(name, x, y + 28, font, color) ||
      text(name, x, y - 28, font, color)
    if (box) hits.push({ box, place: { name, pos } })
  }
  for (const [name, x, z, scale] of districts) {
    if (v.scale < scale || v.scale > 4) continue
    if (
      text(
        name,
        ...mapPoint(v, [x, z]),
        '600 14px Arial,sans-serif',
        name === 'The Backs' ? '#368550' : '#58636e'
      )
    )
      names.add(name)
  }
  for (const [x, z, degrees] of [
    [-233, -40, 85],
    [-206, 96, 67],
    [-241, -177, 82],
  ]) {
    text('River Cam', ...mapPoint(v, [x, z]), 'italic 13px Georgia', '#12659b', (degrees * Math.PI) / 180)
  }
  const drawn = new Map<string, Vec2>()
  function street(name: string, pos: Vec2, angle: number) {
    const pt = mapPoint(v, pos)
    const last = drawn.get(name)
    if (last && distance(last, pt) < 355) return
    if (text(name, ...pt, '500 12px Arial,sans-serif', '#455366', angle)) drawn.set(name, pt)
  }
  // Long streets made up of many short ways need stable anchors at low zoom.
  const main: [string, number, number, number][] = [
    ['Sidney Street', 234, -201, 65],
    ['Sidney Street', 176, -332, 60],
    ['King’s Parade', 9, -77, -83],
    ['Trinity Street', 41, -247, -79],
    ['Trumpington Street', 11, 102, 81],
    ['Silver Street', -55, 197, -13],
    ['Market Street', 165, -218, -27],
    ['Pembroke Street', 107, 193, -36],
  ]
  if (v.scale > 0.85) for (const [name, x, z, a] of main) street(name, [x, z], (a * Math.PI) / 180)
  for (const { name, pos, angle, length } of roads) {
    if (v.scale * length < Math.min(65, 8 + 3 * name.length)) continue
    street(name, pos, angle)
  }
  const gap = filter ? 25 : v.scale < 2 ? 54 : 32
  const used: Vec2[] = []
  for (const place of sites) {
    const { name, category } = place
    if (names.has(name) || (filter && category !== filter)) continue
    if (!filter && !photographed.has(name) && v.scale < (category === 'Services' ? 2.4 : 1.1)) continue
    const pt = mapPoint(v, physicalPosition(place)),
      [x, y] = pt
    const icon = reserve(x, y, 23, 23)
    if (!clear(icon) || used.some((q) => distance(q, pt) < gap)) continue
    const { color, symbol } = categories[category]
    p.font = font
    const d = p.measureText(name).width / 2 + 17
    const label =
      text(name, x + d, y, font, color) ||
      text(name, x - d, y, font, color) ||
      text(name, x, y + 22, font, color) ||
      text(name, x, y - 22, font, color)
    if (!label && !filter && v.scale < 2.1) continue
    space.push(icon)
    used.push(pt)
    names.add(name)
    hits.push({ box: icon, place })
    if (label) hits.push({ box: label, place })
    p.save()
    p.translate(x, y)
    p.beginPath()
    p.arc(0, 0, 9, 0, Math.PI * 2)
    p.fillStyle = color
    p.fill()
    p.lineWidth = 1.65
    p.strokeStyle = 'white'
    p.stroke()
    p.lineCap = 'round'
    p.lineJoin = 'round'
    if (!symbols.has(category)) symbols.set(category, new Path2D(symbol))
    p.stroke(symbols.get(category)!)
    p.restore()
  }
  if (v.scale >= 6 && !filter) {
    for (const { tags: t, points } of city.buildings) {
      const number = t['addr:housenumber']
      if (!number || number.length > 8) continue
      const centre = points.reduce<Vec2>(
        ([x, z], [u, w]) => [x + u / points.length, z + w / points.length],
        [0, 0]
      )
      if (inCity(centre)) text(number, ...mapPoint(v, centre), '500 11px Arial,sans-serif', '#6b7682')
    }
  }
  return hits
}
