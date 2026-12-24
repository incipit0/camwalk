import type { Feature, Vec2 } from '../../geo'
import { plainSash } from '../blocks/sashWindow'
import type { Elevation } from '../blocks/types'
import type { Kit } from '../kit'
import type { StreetElevation } from './groundFloor'
import { entrancePath, type Pavement } from './housing'

// Residences outside the regular house and apartment layouts. The local
// precedents inform proportions and finishes. Except where noted, opening
// positions, door colours and bay counts are estimates, not a directory.
// https://www.greatercambridgeplanning.org/media/oi2fbcnx/new-town-and-glisson-road-conservation-area-appraisal.pdf
// https://www.greatercambridgeplanning.org/media/qr1e3jq4/west-cambridge-conservation-area-appraisal.pdf
const uses = new Set([
  'house',
  'terrace',
  'semidetached_house',
  'detached',
  'residential',
  'bungalow',
  'apartments',
])
const chalk = 'stone:#ebdec9',
  iron = 'metal:#393f40',
  sandstone = 'stone:#b9aa94',
  gault = 'stock:#e3d5b9'
const blues = ['#2b474a', '#39465c', '#53443b', '#415849', '#603837']
const swirles = new Set(['w501347168', 'w501347171'])
const park = new Set(['w161131050', 'w172008805'])
// The City Council's review §3.2 records a ten-storey apex, two five-storey
// wings, a three-storey Cherry Hinton Road block and a four-storey inner block.
// https://democracy.cambridge.gov.uk/documents/s28172/Committee%20report_%20Marque%20Review.pdf
const apex = 'w384977572'
const marque = new Map([
  [apex, 10],
  ['w326545377', 5],
  ['w326545378', 3],
  ['w326547682', 4],
])

// The mill's lower two storeys support a three-storey arcade. No change to
// a mapped level count. Bungalows otherwise inherited two or three floors.
// https://capturingcambridge.org/petersfield/station-road/spillers-mill/
export function homeStoreys(b: Feature): number | undefined {
  if (b.tags['building:levels']) return
  if (b.id === 'w52160156') return 5
  if (b.tags.building === 'bungalow') return 1
  return marque.get(b.id)
}

function profile({ id, tags: t, holes }: Feature, floors: number) {
  if (id === 'w52160156') return 'mill'
  if (park.has(id)) return 'park'
  if (id === 'w135037199' || id === 'w134799585') return 'mixed'
  if (swirles.has(id)) return 'swirles'
  if (id === apex) return 'marqueApex'
  if (marque.has(id)) return id === 'w326545377' ? 'marque' : 'modern'
  if (t.building === 'bungalow' || floors === 1) return 'low'
  if (t.building === 'terrace') return 'row'
  if (t.building === 'detached') return 'villa'
  if (t.building === 'residential' || t.building === 'apartments') {
    if (floors >= 4 || t['roof:shape'] === 'flat' || /Swirles|Foundry|Student Living/.test(t.name))
      return 'modern'
    if (holes?.length || /Court|Hostel|Trinity|College/.test(t.name)) return 'court'
    if (/Mews/.test(t.name)) return 'mews'
  }
  return 'house'
}

type Plan = {
  kind: ReturnType<typeof profile>
  wall: string
  floors: number
  paint: string
  bookshop: boolean
  base?: number
  roofRise?: number
  roof?: string
}
const finishes: Partial<Record<Plan['kind'], string>> = {
  mill: 'plaster:#eee9d8',
  swirles: 'stock:#e6dcc8',
  park: 'stock:#ded3bc',
  villa: 'brick:#cb997c',
  low: 'brick:#d2a589',
  modern: 'stock:#d3b699',
  court: 'stock:#dbccb4',
  mews: 'brick:#c7997d',
}
export function otherHomePlan(b: Feature, h: number, floors: number, front?: Vec2): Plan | undefined {
  const t = b.tags
  if (
    (!uses.has(t.building) && b.id !== apex) ||
    !Number.isInteger(floors) ||
    floors < 1 ||
    !(h > 0) ||
    (front && !b.points.includes(front))
  )
    return
  const kind = profile(b, floors)
  const seed = Number.parseInt(b.id.slice(1)) || 0
  let wall = marque.has(b.id) ? 'brick:#bd9277' : (finishes[kind] ?? gault)
  if (t['building:material'] === 'plaster') wall = 'plaster:#eee3d1'
  if (t['building:material'] === 'brick') wall = 'brick:#d2a589'
  const flat = kind === 'swirles' || marque.has(b.id)
  return {
    kind,
    wall,
    floors,
    paint: blues[seed % blues.length],
    bookshop: b.id === 'w135037199',
    // Identical survey edges sit one above the other at the five-storey
    // roof. Keep the glass, the screen and the wall shell above that roof.
    base: kind === 'marqueApex' ? 5 * 3.05 + 0.64 : undefined,
    roofRise: t['roof:shape'] ? undefined : flat ? 0 : kind === 'mill' ? 3.85 : undefined,
    roof: !t['roof:material'] && (kind === 'park' || kind === 'mill') ? 'slate:#858589' : undefined,
  }
}

function fanlight(k: Kit, x: number, paint: string, footing: number) {
  k.box(x, 1.248, 0.043, 1.227, 2.496, 0.12, chalk)
  k.box(x, 1.23, 0.106, 1.056, 2.432, 0.072, '#4e433b')
  k.box(x, 1.055, 0.15, 0.947, 2.085, 0.042, paint)
  k.box(x, 2.294, 0.15, 0.93, 0.273, 0.044, 'glass:#6e7777')
  for (const s of [-1, 1]) {
    k.box(x + s * 0.152, 2.294, 0.177, 0.03, 0.279, 0.035, '#ede3ce')
    for (const y of [0.53, 1.529]) k.box(x + s * 0.219, y, 0.176, 0.344, 0.791, 0.029, paint)
  }
  k.box(x, 1.036, 0.199, 0.288, 0.07, 0.034, 'metal:#bf9e67')
  k.box(x, 2.537, 0.101, 1.443, 0.128, 0.25, chalk)
  k.box(x, 0.048 - footing / 2, 0.088, 1.312, 0.096 + footing, 0.287, sandstone)
}

// Each house in a terrace meets a different part of the street.
// Sink the foot of the frame one course to cover the downhill corner.
function entrance(k: Kit, x: number, paint: string, ground: StreetElevation['ground'], modern = false) {
  function draw() {
    const footing = ground ? 0.075 : 0
    if (!modern) return fanlight(k, x, paint, footing)
    k.box(x, 1.26 - footing / 2, 0.049, 1.854, 2.52 + footing, 0.138, iron)
    k.box(x, 1.252, 0.128, 1.639, 2.242, 0.052, 'glass:#475960')
    k.box(x, 1.246, 0.161, 0.079, 2.301, 0.051, iron)
    for (const s of [-1, 1]) k.box(x + s * 0.103, 1.109, 0.202, 0.035, 0.64, 0.069, 'metal:#c9c1af')
    k.box(x, 2.556, 0.291, 2.213, 0.108, 0.7, iron)
  }
  if (ground) k.at(0, ground.threshold(x), 0, 0, draw)
  else draw()
}

// Both Parker's Piece ranges have six houses, 18 bays, fanlights, a
// continuous first-floor iron veranda and a parapet band. The rail pattern
// and the positions of the six entrance leaves are simplified.
// https://historicengland.org.uk/listing/the-list/list-entry/1366287
// https://historicengland.org.uk/listing/the-list/list-entry/1126129
// https://www.greatercambridgeplanning.org/media/1529/historic-core-appraisal-2016-park-terrace.pdf
function veranda(k: Kit, w: number, h: number) {
  const pitch = h / 3,
    step = w / 18
  k.box(0, h - 0.234, 0.047, w, 0.194, 0.22, chalk)
  k.box(0, h + 0.173, -0.121, w, 0.398, 0.267, 'stock:#ded3bc')
  k.box(0, h + 0.407, -0.086, w, 0.084, 0.399, chalk)
  k.box(0, pitch - 0.09, 0.464, w, 0.159, 1.013, iron)
  k.box(0, pitch + 2.731, 0.504, w, 0.09, 1.119, 'metal:#63706b', 0.13)
  for (const y of [0.085, 0.844, 0.985]) k.box(0, pitch + y, 0.918, w, 0.043, 0.061, iron)
  for (let i = 0; i < 18; i++) {
    const x = (i - 8.5) * step
    k.box(x, pitch - 0.327, 0.423, 0.075, 0.075, 0.864, iron, -0.39)
    for (const s of [-1, 1]) {
      const c = x + (s * step) / 4
      k.box(c, pitch + 0.468, 0.922, 0.039, 0.774, 0.046, iron)
      for (const hand of [-1, 1]) {
        k.box(c + hand * 0.113, pitch + 0.466, 0.925, 0.035, 0.877, 0.04, iron, 0, 0, hand * 0.492)
      }
    }
    k.box(x - step / 2 + 0.071, pitch + 1.292, 0.912, 0.064, 2.635, 0.077, iron)
  }
  k.box(w / 2 - 0.071, pitch + 1.292, 0.912, 0.064, 2.635, 0.077, iron)
}

// The station mill's 1898 pilasters and arched heads were rebuilt during
// conversion in 2010–15. Carry the upper arches over three floors. The
// offset tower belongs on the railway side, not above both long walls.
// https://www.pollardthomasedwards.co.uk/what-we-do/index/spillers-mill/
// https://www.conisbee.co.uk/project/spillers-mill-cambridge/
function mill(k: Kit, { w, h, yaw, ground }: StreetElevation, front: boolean) {
  const long = w > 24,
    count = long ? 12 : 6,
    pitch = h / 5,
    step = (w - 0.58) / count,
    base = 2 * pitch
  const wall = 'plaster:#eee9d8',
    stone = 'portland:#dbd0ba'
  k.box(0, base, 0.039, w, 0.26, 0.266, stone)
  k.box(0, h - 0.253, 0.044, w, 0.209, 0.281, wall)
  for (let j = 0; j < count; j++) {
    const x = (j + 0.5 - count / 2) * step
    for (let row = 0; row < 5; row++) {
      const y = (row + 0.52) * pitch
      if (front && !row && j === Math.floor(count / 2)) {
        entrance(k, x, '#49565d', ground)
        continue
      }
      k.box(x, y, 0.023, 1.55, 1.963, 0.086, '#706b60')
      k.box(x, y, 0.074, 1.421, 1.841, 0.046, 'sash:#ede7d6')
      k.box(x, y - 1.017, 0.078, 1.702, 0.116, 0.213, stone)
      if (row < 2) k.box(x, y + 1.026, 0.05, 1.724, 0.166, 0.156, stone)
    }
    const spring = h - 1.44,
      r = step / 2 - 0.118
    for (let j = -3; j <= 3; j++) {
      const angle = (j * Math.PI) / 7
      k.box(
        x + r * Math.sin(angle),
        spring + r * Math.cos(angle) * 0.68,
        0.076,
        0.568,
        0.192,
        0.198,
        stone,
        0,
        0,
        -angle
      )
    }
    k.box(x, spring + r * 0.68, 0.147, 0.282, 0.339, 0.174, wall)
  }
  for (let j = 0; j <= count; j++) {
    const x = (j - count / 2) * step
    k.box(x, (base + h - 1.476) / 2, 0.053, 0.381, h - 1.476 - base, 0.195, wall)
    k.box(x, h - 1.454, 0.071, 0.547, 0.202, 0.247, stone)
  }
  if (long && Math.sin(yaw) > 0) {
    const x = step
    k.box(x, h + 2.436, -2.491, step * 2.062, 5.072, 5.068, wall)
    k.box(x, h + 4.883, -2.479, step * 2.163, 0.287, 5.273, stone)
    for (let j = -2; j <= 2; j++) {
      const u = x + j * step * 0.369
      k.box(u, h + 5.239, -0.105, 0.536, 0.558, 0.332, wall)
      k.box(u, h + 2.415, 0.073, 0.649, 3.381, 0.137, 'lattice:#5b5b50')
    }
    for (const side of [-1, 1]) k.box(x + side * step, h + 2.69, 0.058, 0.426, 5.571, 0.457, stone)
  }
}

// The reference at 4 Mill Road shows a narrow black frame, high transom,
// book display and door on the right. Leave signage blank at both mixed
// sites. The second shop's display and subdivisions are estimates.
// https://www.amnesty.org.uk/get-involved/ethical-shopping/amnesty-bookshops/the-amnesty-bookshop-cambridge/
function display(k: Kit, w: number, bookshop: boolean) {
  const span = w - 0.58,
    x = span / 2 - 0.84
  k.box(0, 1.482, 0.037, span, 2.954, 0.146, iron)
  k.box(0, 1.286, 0.119, span - 0.139, 2.354, 0.051, bookshop ? 'glass:#474544' : 'glass:#788087')
  k.box(0, 2.798, 0.118, span + 0.14, 0.49, 0.185, iron)
  if (bookshop) {
    k.box(-span / 2 + 0.44, 2.794, 0.216, 0.934, 0.458, 0.046, '#e7bb39')
    const covers = ['#c4543d', '#61938c', '#dbc593', '#47657e', '#e9dfc1']
    for (let j = 0; j < 3; j++) {
      const left = -span / 2 + 0.198,
        right = x - 0.932,
        y = 0.31 + j * 0.505
      k.box((left + right) / 2, y, 0.173, right - left, 0.067, 0.057, iron)
      for (let i = 0; i < 12; i++) {
        k.box(
          left + ((i + 0.5) * (right - left)) / 12,
          y + 0.191,
          0.175,
          0.26,
          0.327,
          0.038,
          covers[(i + j * 3) % 5]
        )
      }
    }
  }
  const bays = Math.round(span / 1.5)
  for (let j = 1; j < bays; j++) k.box(span * (j / bays - 0.5), 1.267, 0.207, 0.065, 2.472, 0.052, iron)
  k.box(0, 2.038, 0.213, span, 0.087, 0.062, iron)
  k.box(x, 1.089, 0.218, 1.178, 2.178, 0.06, iron)
  k.box(x, 1.17, 0.253, 0.986, 1.834, 0.035, 'glass:#445153')
  k.box(x - 0.42, 1.153, 0.287, 0.047, 0.465, 0.055, 'metal:#d5c29f')
}

// Council report 13/0789/NMA §2.1 and the corner photograph show a
// detached pale screen on the two street walls. The rail spacing and
// alternation of tall and single openings are estimates.
// https://democracy.cambridge.gov.uk/documents/s20472/130789NMA%20-%20Report.pdf#page=2
// https://www.onthemarket.com/details/15807703/
function screen(k: Kit, x: number, w: number, bottom: number, h: number, bays: number, storeys: number) {
  const stone = 'portland:#eee5d3',
    step = w / bays,
    pitch = (h - bottom) / storeys
  for (let j = 0; j <= bays; j++) {
    const u = x + (j - bays / 2) * step
    const edge = j === 0 || j === bays
    // Half-width columns at the ends meet the return without crossing it.
    k.box(
      u + (j === 0 ? 0.171 : j === bays ? -0.171 : 0),
      (h + bottom) / 2,
      0.417,
      edge ? 0.342 : 0.516,
      h - bottom,
      0.247,
      stone
    )
  }
  for (let j = 0; j < bays; j++) {
    const u = x + step * (j + 0.5 - bays / 2)
    for (let l = 0; l < storeys; l++) {
      const y = bottom + l * pitch
      const solid = !l || bays === 1 || (l + j) % 3 !== 0
      if (solid) k.box(u, y + 0.233, 0.39, step, 0.466, 0.237, stone)
      else k.box(u, y + 0.05, 0.328, step, 0.1, 0.379, iron)
      k.box(u, y + 0.743, 0.252, step - 0.404, 0.694, 0.051, 'glass:#8b9e9d')
      k.box(u, y + 1.097, 0.299, step - 0.365, 0.048, 0.053, iron)
      k.box(u, y + 0.732, 0.308, 0.048, 0.737, 0.052, iron)
    }
  }
}

// The two 22 m edges face Hills and Cherry Hinton roads. The two short
// returns wrap the junction. The other five walls face the lower roof.
function marqueApex(k: Kit, { w, h }: Elevation, base: number) {
  const street = w > 21 || w < 5,
    bays = Math.max(1, Math.round(w / 3.75))
  const pitch = (h - base) / 5,
    step = w / bays
  k.box(0, h - 0.128, 0.066, w, 0.256, 0.21, iron)
  for (let j = 0; j < bays; j++) {
    const x = step * (j + 0.5 - bays / 2),
      width = Math.min(2.427, step * 0.656)
    for (let l = 0; l < 5; l++) {
      const y = base + (l + 0.476) * pitch
      k.box(x, y, 0.04, width + 0.177, 2.279, 0.106, iron)
      k.box(x, y, 0.104, width, 2.108, 0.064, 'glass:#7b929e')
      k.box(x + width * 0.166, y, 0.157, 0.078, 2.161, 0.053, iron)
      k.box(x, y - 1.14, 0.072, width + 0.212, 0.128, 0.211, iron)
    }
  }
  if (street) {
    screen(k, 0, w, base, h, bays, 5)
    k.box(0, h - 0.159, 0.351, w, 0.318, 0.463, 'portland:#eee5d3')
  }
}

// Compare the college's 2017 courts with the 2018 corner photograph.
// https://rhpartnership.co.uk/projects/swirles-court-eddington
// https://www.cambridge2000.com/cambridge2000/html/2018/P41819699.html
export function paintOtherHome(
  k: Kit,
  plan: Plan,
  face: StreetElevation,
  facade: boolean,
  pavement?: Pavement
) {
  const { kind, floors } = plan,
    { w, h, ground: slope } = face
  if (kind === 'marqueApex' && plan.base !== undefined) return marqueApex(k, face, plan.base)
  const court = kind === 'court',
    modern = kind === 'modern' || kind === 'swirles' || kind === 'marque',
    low = kind === 'low'
  const tall = kind === 'park' && facade && w > 37 && floors === 3
  const shop = kind === 'mixed' && facade && w >= 5
  const hills = kind === 'marque' && w > 85 && Math.sin(face.yaw) < 0
  const cherry = kind === 'marque' && w > 74 && Math.cos(face.yaw) < 0
  const pitch = h / floors
  k.box(0, h - 0.076, 0.019, w, 0.152, 0.143, modern ? iron : chalk)
  if (w < 1.64 || pitch < 1.9) return
  const base = slope?.plinth ?? 0
  k.box(0, 0.157 + base / 2, 0.026, w, 0.329 - base, 0.121, modern ? iron : sandstone)
  if (kind === 'mill' && w > 12 && floors === 5) return mill(k, face, facade)
  if (tall) veranda(k, w, h)
  if (shop) display(k, w, plan.bookshop)
  // Long terrace outlines represent multiple houses. Estimate two windows
  // to a dwelling, with the doorway replacing the first ground-floor light.
  const row = kind === 'row' && facade && w > 8.4
  const bays = tall
    ? 18
    : row
      ? 2 * Math.round(w / 5.2)
      : Math.max(1, Math.round(w / (low || modern ? 3.75 : court ? 2.72 : 3.18)))
  const bay = w / bays
  const corner = kind === 'marque' && w < 5
  if ((hills || cherry || corner) && floors === 5) {
    const span = corner ? w : 6 * bay
    screen(k, corner ? 0 : ((hills ? -1 : 1) * (w - span)) / 2, span, pitch, h, corner ? 1 : 6, 4)
  }
  const door = kind === 'row' || kind === 'mews' ? 0 : Math.floor(bays / 2)
  const ground = facade && !shop && w >= 2.41 && pitch >= 2.61
  if (court || kind === 'mews' || kind === 'swirles' || kind === 'villa')
    k.box(0, pitch - 0.066, 0.043, w, 0.14, 0.155, chalk)
  if (facade && !shop && !tall && w > 4.2)
    k.box(0.19 - w / 2, (h + base) / 2 - 0.148, 0.096, 0.086, h - base - 0.296, 0.106, iron)
  for (let i = 0; i < bays; i++) {
    const x = bay * (i + 0.5 - bays / 2)
    const entry = ground && (tall ? i % 3 === 0 : row ? i % 2 === 0 : i === door)
    const retail = !entry && (corner || hills || (cherry && i >= bays - 6))
    if (retail) {
      k.box(x, 1.5, 0.047, bay - 0.09, 2.93, 0.128, iron)
      k.box(x, 1.383, 0.118, bay - 0.29, 2.344, 0.052, 'shopWindow:#887d72')
      k.box(x, 1.394, 0.151, 0.079, 2.419, 0.064, iron)
    }
    if (entry) {
      const paint = row ? blues[(i / 2) % blues.length] : plan.paint
      entrance(k, x, paint, slope, modern)
      if (pavement) entrancePath(k, pavement, face.x, face.z, face.yaw, x)
    }
    for (let l = entry || shop || retail ? 1 : 0; l < floors; l++) {
      const full = Math.min(pitch - 0.83, tall && l === 1 ? 2.63 : modern ? 2.12 : low ? 1.52 : 1.737)
      const width = Math.min(bay * 0.62, modern || low ? 2.37 : court ? 1.19 : 1.409)
      const centre = l * pitch + pitch * (tall && l === 1 ? 0.45 : 0.521)
      const height = !l && slope ? Math.min(full, centre + full / 2 - slope.sill(x, width)) : full
      if (slope && height < 0.4) continue
      const y = centre + (full - height) / 2
      const detail = facade || kind === 'swirles' || court || kind === 'mews' || kind === 'marque'
      if (detail) k.box(x, y, 0.036, width + 0.186, height + 0.174, 0.109, modern ? iron : '#887c6c')
      if (face.joinery && !modern) plainSash(k, x, y, detail ? 0.09 : 0.005, width, height)
      else
        k.box(
          x,
          y,
          detail ? 0.103 : 0.024,
          width,
          height,
          0.069,
          modern ? 'glass:#7b929e' : low ? 'lattice:#e9e1d0' : 'sash:#efe5d0'
        )
      k.box(x, y - height / 2 - 0.064, 0.076, width + 0.315, 0.128, 0.218, modern ? iron : chalk)
      if (!detail && l === 0)
        k.box(x, y + height / 2 + 0.08, 0.044, width + 0.207, 0.142, 0.167, modern ? iron : 'brick:#cfa487')
      if (detail) {
        k.box(x, y + height / 2 + 0.076, 0.067, width + 0.263, 0.146, 0.181, modern ? chalk : plan.wall)
        if (modern || low) k.box(x + width * 0.166, y, 0.153, 0.086, height, 0.062, modern ? iron : '#ebe1cd')
        if (kind === 'swirles') k.box(x - width * 0.308, y, 0.156, width * 0.34, height, 0.052, 'metal:#c2bba9')
      }
    }
  }
}
