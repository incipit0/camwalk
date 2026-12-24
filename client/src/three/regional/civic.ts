import type { Feature, Vec2 } from '../../geo'
import type { Elevation } from '../blocks/types'
import type { Kit } from '../kit'
import type { StreetElevation } from './groundFloor'

// Later additions to the campus profiles. The named studies below follow the
// elevation facing the mapped street, which is sometimes the back of the site.
// For the other ranges, materials, openings and use of individual rooms are
// estimates. Keep uncertain buildings unlabelled and closed to public access.
const civic = new Set([
  'university',
  'school',
  'college',
  'dormitory',
  'hall_of_residence',
  'church',
  'chapel',
  'pavilion',
  'amenity',
  'hospital',
  'civic',
  'public',
  'veterinary',
  'grandstand',
  'hall',
  'sports_centre',
  'social_facility',
  'kindergarten',
  'community_centre',
  'gatehouse',
])
const chalk = 'stone:#e9dfcc',
  gault = 'stock:#dfd0ad',
  brown = 'brick:#bf8c70',
  glazing = 'glass:#63808e',
  ink = 'metal:#363d40',
  zinc = 'metal:#949693',
  timber = '#514136',
  sill = 'stone:#c1b5a1'

const masonry = {
  abbey: 'rubble:#c6b9a0',
  polar: 'stock:#e5cda4',
  richard: 'stock:#f0e3cf',
  judge: 'stock:#ecdbba',
  chapel: 'stone:#d8c8b0',
  romanesque: 'rubble:#d0c2a7',
  meeting: brown,
  library: gault,
  residence: brown,
  college: gault,
  lab: 'stock:#d8cdba',
  school: brown,
  clinic: 'stock:#e0cdae',
  service: 'brick:#b3937d',
  pavilion: '#ad8766',
  hall: gault,
  stadium: 'metal:#7d8283',
  glasshouse: glazing,
  kiosk: brown,
  instrument: 'metal:#c7c5bc',
  drum: 'stock:#cabba3',
}

function profile(b: Feature): keyof typeof masonry {
  const name = b.tags.name ?? '',
    t = b.tags.building
  switch (b.id) {
    case 'w118943804':
      return 'abbey'
    case 'w8115699':
      return 'polar'
    case 'w132558228':
      return 'richard'
    case 'w39640956':
      return 'judge'
    // Round-headed openings in the 12th-century chapels and St Peter's.
    // https://cambridgeppf.org/leper-chapel/
    // https://historicengland.org.uk/listing/the-list/list-entry/1126260
    // https://historicengland.org.uk/listing/the-list/list-entry/1331919
    case 'w44020544':
    case 'w92878394':
    case 'w127812958':
      return 'romanesque'
    case 'w138142299':
      return 'drum'
  }
  if (t === 'grandstand') return 'stadium'
  if (t === 'gatehouse' || /gatehouse|porters?'?s? lodge/i.test(name)) return 'kiosk'
  if (/telescope|observatory dome/i.test(name)) return 'instrument'
  if (/glasshouse|plant growth facility/i.test(name)) return 'glasshouse'
  if (/^chapel$|college chapel|emmanuel college chapel/i.test(name) || t === 'chapel' || t === 'church') {
    if (
      /meeting house|C3 church|mission|baptist|Salvation Army|king's church|adventist|lutheran|hall|Churchill College|St Martin|St Augustine/i.test(
        name
      )
    )
      return 'meeting'
    return 'chapel'
  }
  if (
    t === 'pavilion' ||
    /sports?ground pavilion|cricket pavilion|athletics pavilion|^trinity hall pavilion/i.test(name)
  )
    return 'pavilion'
  if (
    /maintenance|barn|shed|\bstores?\b|yard|stables|garden & grounds|laundry|works$|bunker|spectrograph huts|delivery building|data centre|coach house|warehouse/i.test(
      name
    )
  )
    return 'service'
  if (
    /hospital|medical|clinic|surgery|health centre|equine|therapy centre/i.test(name) ||
    ['veterinary', 'hospital', 'social_facility'].includes(t)
  )
    return 'clinic'
  if (/library|archives|county court|crown court|police station/i.test(name)) return 'library'
  if (
    /sports|pools?|auditorium|theatre|^hall$|assembly hall|dining hall|gym|squash|concert hall|recital room|community centre|music centre/i.test(
      name
    ) ||
    ['sports_centre', 'community_centre', 'hall'].includes(t)
  )
    return 'hall'
  if (
    /lodge|rectory|halls|cottage|burrell's field|villa/i.test(name) ||
    ['dormitory', 'hall_of_residence'].includes(t)
  )
    return 'residence'
  if (
    /lab(oratory)?\b|research|department|science|engineering|faculty|physics|chemistry|institute|genome|unit$|centre for|nanoscience|facility|observatory|mrc|cavendish/i.test(
      name
    )
  )
    return 'lab'
  if (t === 'school' || t === 'kindergarten' || /nursery|school/i.test(name)) return 'school'
  return 'college'
}

// Estimates from the measured front width and dated elevations below. The
// Abbey Church is a single nave, and the Polar Museum has two full storeys.
export function civicEaves(b: Feature) {
  if (b.tags['building:levels'] || b.tags.height) return
  if (b.id === 'w118943804') return 5.45
  if (b.id === 'w8115699') return 9.3
  if (b.id === 'w138142299') return 4.1
}

export function civicPlan(b: Feature, h: number, floors: number, front?: Vec2) {
  if (
    !civic.has(b.tags.building) ||
    !(h >= 1.8) ||
    !Number.isInteger(floors) ||
    floors < 1 ||
    (front && !b.points.includes(front))
  )
    return
  const kind = profile(b)
  const flat = ['richard', 'judge', 'stadium', 'glasshouse'].includes(kind)
  const rise = flat ? 0 : kind === 'abbey' ? 3.2 : kind === 'polar' ? 2.24 : undefined
  return {
    kind,
    // St Peter's north door is blocked. The surveyed Round Church
    // frontage is on Round Church Street, away from its west portal.
    northReturn: b.id === 'w127812958' || b.id === 'w92878394',
    floors: kind === 'polar' ? 2 : floors,
    wall: b.tags['building:material'] === 'brick' ? brown : masonry[kind],
    roofRise: b.tags['roof:shape'] ? undefined : rise,
    roof: b.tags['roof:material']
      ? undefined
      : kind === 'abbey' || kind === 'polar'
        ? 'slate:#ae7457'
        : flat
          ? zinc
          : undefined,
  }
}
type Plan = NonNullable<ReturnType<typeof civicPlan>>

function entrance(k: Kit, x: number, bay: number, head: number, oak = false) {
  const width = Math.min(oak ? 1.55 : 2.05, bay - 0.42),
    frame = oak ? timber : ink
  k.box(x, head / 2, 0.066, width + 0.22, head, 0.138, oak ? chalk : frame)
  for (const side of [-1, 1]) {
    const leaf = x + side * width * 0.25
    k.box(leaf, head * 0.47, 0.147, width / 2 - 0.034, head * 0.94, 0.044, frame)
    if (oak) {
      for (const y of [0.25, 0.69]) k.box(leaf, head * y, 0.171, width / 2 - 0.17, head * 0.33, 0.04, '#74533d')
    } else k.box(leaf, head * 0.52, 0.172, width / 2 - 0.102, head * 0.75, 0.024, glazing)
    k.box(x + side * 0.097, head * 0.435, 0.203, 0.041, 0.42, 0.06, 'metal:#c2ac82')
  }
  k.box(x, 0.035, 0.119, width + 0.3, 0.07, 0.294, sill)
  k.box(x, head + 0.063, 0.1, width + 0.364, 0.126, 0.35, oak ? chalk : zinc)
}

type Point = [number, number, number]
// Each elevation is drawn in its local XY plane. The outer ring around
// the light meets the two jambs at the spring line. Both windings face +Z.
function arch(k: Kit, x: number, base: number, top: number, width: number, pointed: boolean, glass: string) {
  const r = width / 2,
    rise = pointed ? r * 1.39 : r,
    spring = top - rise,
    trim = Math.min(0.165, r * 0.27)
  const height = spring - base
  k.box(x, base + height / 2, 0.025, width, height, 0.076, glass)
  for (const s of [-1, 1]) k.box(x + s * (r + trim / 2), base + height / 2, 0.063, trim, height, 0.146, chalk)
  const profile = (i: number, t: number, z: number): Point => {
    const a = (Math.PI * i) / 10
    return [
      x + (r + t) * Math.cos(a),
      spring + (rise + t) * (pointed ? Math.sqrt(1 - Math.abs(Math.cos(a))) : Math.sin(a)),
      z,
    ]
  }
  for (let i = 0; i < 10; i++) {
    const a = profile(i, 0, 0.064),
      b = profile(i + 1, 0, 0.064)
    k.tri([x, spring, 0.064], a, b, '#485655')
    const u = profile(i, 0, 0.134),
      v = profile(i + 1, 0, 0.134),
      p = profile(i, trim, 0.134),
      q = profile(i + 1, trim, 0.134)
    k.tri(u, p, q, chalk)
    k.tri(u, q, v, chalk)
  }
  k.box(x, Math.max(0.06, base - 0.06), 0.076, width + 2 * trim + 0.08, 0.12, 0.241, sill)
  if (width > 1.26) k.box(x, base + height / 2, 0.084, 0.094, height + 0.04, 0.116, chalk)
  k.box(x, spring, 0.081, width, 0.068, 0.083, ink)
}

// Abbey Church on Newmarket Road. The November 2000 view shows the offset
// porch, lancets and broad chancel light between stepped buttresses.
// https://www.cambridge2000.com/cambridge2000/html/0011/PB062793.html
// https://historicengland.org.uk/listing/the-list/list-entry/1126143
function abbey(k: Kit, w: number, h: number) {
  for (const f of [-0.48, -0.094, 0.216, 0.48]) {
    k.box(w * f, h * 0.412, 0.114, 0.53, h * 0.824, 0.317, 'stone:#b4aa94')
    for (const y of [0.22, 0.545, 0.83]) k.box(w * f, h * y, 0.141, 0.592, 0.163, 0.312, chalk)
  }
  for (const f of [-0.35, -0.027, 0.377]) arch(k, w * f, h * 0.325, h * 0.863, 0.64, true, glazing)
  arch(k, w * 0.269, h * 0.26, h * 0.831, 1.46, true, glazing)
  const x = -0.183 * w
  for (const s of [-1, 1]) k.box(x + s * 1.018, h * 0.31, 0.121, 0.372, h * 0.62, 0.309, 'rubble:#ccbfaa')
  arch(k, x, 0.07, h * 0.55, 1.556, true, timber)
  k.box(x, 1.007, 0.087, 0.034, 1.974, 0.07, ink)
  k.box(x, 3.395, 0.169, 2.731, 0.146, 0.529, chalk)
}

function sanctuary(k: Kit, kind: Plan['kind'], w: number, h: number, street: boolean) {
  const pointed = kind !== 'romanesque',
    bays = Math.max(1, Math.round(w / 4.42)),
    step = w / bays
  const porch = street ? Math.floor(bays / 2) : -1
  for (let j = 0; j < bays; j++) {
    const x = step * (j + 0.5) - w / 2
    if (j === porch) {
      entrance(k, x, step, Math.min(h - 0.24, 2.37), true)
      if (h > 6) arch(k, x, h * 0.48, h * 0.875, Math.min(step * 0.47, 1.84), pointed, glazing)
    } else {
      const width = Math.min(2.02, step * (street ? 0.5 : 0.418), h * 0.23)
      arch(k, x, h * 0.277, h * 0.825, width, pointed, 'glass:#485d68')
      if (street) k.box(x, h * 0.537, 0.088, width, 0.078, 0.1, chalk)
    }
    if (j && w > 7) {
      k.box(x - step / 2, h * 0.413, 0.095, 0.41, h * 0.826, 0.289, 'stone:#b8ac95')
      k.box(x - step / 2, h * 0.831, 0.113, 0.483, 0.164, 0.318, chalk)
    }
  }
}

// 1933–34 Lensfield Road elevation. The two taller arched sashes flank
// the entrance. The circular niche is blank at this scale.
// https://historicengland.org.uk/listing/the-list/list-entry/1268369
function polar(k: Kit, w: number, h: number) {
  k.box(0, h * 0.442, 0.04, w, 0.209, 0.201, chalk)
  k.box(0, h - 0.868, 0.061, w, 0.213, 0.219, chalk)
  for (const side of [-1, 1]) {
    for (const col of [0.259, 0.478]) {
      for (let j = 0; j < 14; j++)
        k.box(
          side * (col * w - 0.087),
          (h * (j + 0.5)) / 15.58,
          0.049,
          j % 2 ? 0.558 : 0.791,
          h / 15.58 - 0.036,
          0.159,
          chalk
        )
    }
    const x = w * side * 0.369
    for (const y of [0.24, 0.666]) {
      k.box(x, h * y, 0.044, 1.85, 2.398, 0.104, 'sash:#f5efd9')
      k.box(x, h * y - 1.236, 0.081, 2.027, 0.145, 0.229, chalk)
      k.box(x, h * y + 1.264, 0.058, 2.011, 0.153, 0.163, chalk)
    }
    arch(k, side * w * 0.147, h * 0.535, h * 0.857, 1.79, false, 'sash:#fff8eb')
    k.box(side * w * 0.147, h * 0.855, 0.143, 0.241, 0.384, 0.169, chalk)
    for (let j = 0; j < 13; j++) k.box(side * (2.898 + j * 0.631), h - 0.488, 0.083, 0.263, 0.702, 0.138, chalk)
  }
  entrance(k, 0, 3.2, 2.983, true)
  for (const [r, colour, z] of [
    [0.71, chalk, 0.074],
    [0.56, 'stone:#766b5d', 0.149],
  ] as const)
    k.cyl(0, h * 0.646, z, r, r, 0.104, colour, 24, Math.PI / 2)
}

// West elevation of the Alison Richard Building. The 2012 opening and
// architect's photographs show pale brick, inset bronze vent panels and
// the coloured stair glazing. Panel counts and the entrance bay are estimates.
// https://www.cam.ac.uk/news/opening-of-alison-richard-building
// https://www.nicholashare.co.uk/projects/view/alison-richard-building-cambridge
function richard(k: Kit, w: number, h: number, floors: number) {
  const bay = w / 11,
    pitch = h / floors,
    bronze = 'metal:#63594e'
  for (let i = 0; i < floors; i++) {
    const y = pitch * (i + 0.47)
    k.box(0, y + pitch * 0.03, 0.042, bay * 1.38, pitch, 0.086, ink)
    if (i) {
      k.box(0, y, 0.093, bay * 1.29, pitch * 0.86, 0.041, glazing)
      k.box(-bay * 0.34, y, 0.126, bay * 0.46, pitch * 0.85, 0.036, '#b88434')
      for (const side of [-1, 1]) k.box(side * bay * 0.168, y, 0.143, 0.072, pitch * 0.89, 0.042, ink)
    } else {
      entrance(k, 0, bay * 1.3, 2.58)
      k.box(0, 3.137, 0.102, bay * 1.31, 0.792, 0.048, glazing)
    }
    for (const side of [-1, 1])
      for (let j = 1; j <= 5; j++) {
        const x = side * bay * (0.28 + 0.934 * j),
          vent = side * (i % 2 ? -1 : 1)
        k.box(x, y, 0.051, bay * 0.693, pitch * 0.743, 0.132, bronze)
        k.box(x - vent * bay * 0.075, y + 0.126, 0.117, bay * 0.464, pitch * 0.617, 0.048, 'glass:#4c6570')
        k.box(x - vent * bay * 0.075, y - pitch * 0.291, 0.128, bay * 0.465, 0.364, 0.055, ink)
        for (let l = 0; l < 3; l++)
          k.box(x + vent * bay * (0.201 + 0.048 * l), y, 0.141, 0.052, pitch * 0.701, 0.077, 'metal:#877663')
        k.box(x, y - pitch * 0.376, 0.114, bay * 0.739, 0.088, 0.241, sill)
      }
  }
}

// The Tennis Court Road edge of Judge is the 2017 Simon Sainsbury Centre.
// The street meets a garden wall with two stretches of screened openings.
// The older hospital range elsewhere in the footprint has smaller windows.
// https://www.riba.org/explore/awards/uk-awards/regional-awards/2019/east/simon-sainsbury-centre-cambridge-judge-business-school/
// https://www.jbs.cam.ac.uk/about/the-business-school/simon-sainsbury-centre/site-expansion/
// https://historicengland.org.uk/listing/the-list/list-entry/1126031
function sainsbury(k: Kit, w: number, h: number) {
  const bay = (w - 1.1) / 28,
    pitch = (h - 0.495) / 3,
    bronze = 'metal:#685c50'
  for (const l of [1, 2]) {
    const y = pitch * (l + 0.51)
    k.box(0, pitch * l, 0.084, w, 0.225, 0.287, chalk)
    for (let j = 0; j < 28; j++) {
      const x = (j - 13.5) * bay
      k.box(x, y, 0.024, bay * 0.745, pitch * 0.897, 0.088, bronze)
      k.box(x - bay * 0.077, y, 0.067, bay * 0.515, pitch * 0.853, 0.064, 'glass:#3d535b')
      k.box(x + bay * 0.248, y, 0.088, bay * 0.139, pitch * 0.846, 0.066, 'metal:#9b896e')
      k.box(x - bay * 0.389, y, 0.111, 0.144, pitch * 0.945, 0.322, chalk)
    }
  }
  for (const side of [-1, 1]) {
    const x = side * w * 0.252
    k.box(x, pitch * 0.618, 0.048, bay * 6, pitch * 0.565, 0.121, glazing)
    for (let j = -12; j <= 12; j++)
      k.box(x + (j * bay) / 4, pitch * 0.619, 0.167, 0.148, pitch * 0.599, 0.273, chalk)
    k.box(x, pitch * 0.313, 0.123, bay * 6.12, 0.159, 0.301, sill)
  }
  k.box(0, h - 0.51, 0.081, w, 0.32, 0.254, chalk)
}

// Approximate teaching and clinical wings. Concrete floor bands and paired
// ventilation lights follow the 1953–60 Lensfield Road laboratory. The
// low classroom sill and divided lights use the Ascham Road precedent.
// https://www.greatercambridgeplanning.org/media/oi2fbcnx/new-town-and-glisson-road-conservation-area-appraisal.pdf#page=58
// https://historicengland.org.uk/listing/the-list/list-entry/1126001
function teaching(k: Kit, kind: Plan['kind'], w: number, pitch: number, floors: number, street: boolean) {
  const classroom = kind === 'school',
    clinic = kind === 'clinic'
  const count = Math.max(1, Math.round(w / (classroom ? 4.55 : 3.83))),
    bay = w / count
  const door = street ? Math.floor(count / 2) : -1,
    frame = clinic ? 'metal:#598484' : classroom ? chalk : ink
  for (let l = 0; l < floors; l++) {
    const y = pitch * (l + (clinic ? 0.595 : 0.54)),
      height = pitch * (clinic ? 0.436 : 0.542)
    if (l) k.box(0, l * pitch, 0.045, w, classroom ? 0.134 : 0.326, 0.192, classroom ? sill : chalk)
    for (let j = 0; j < count; j++) {
      const x = (j + 0.5) * bay - w / 2
      if (!l && j === door) {
        entrance(k, x, bay, Math.min(2.53, pitch - 0.37))
        if (pitch > 2.91) k.box(x, 2.759, 0.179, bay * 0.932, 0.142, 0.607, frame)
        continue
      }
      const width = bay * (classroom ? 0.811 : clinic ? 0.715 : 0.874)
      k.box(x, y, 0.02, width, height, 0.064, glazing)
      k.box(x, y - height / 2, 0.055, width + 0.128, 0.119, 0.171, frame)
      if (!street) continue
      k.box(x, y + height / 2, 0.066, width + 0.144, 0.137, 0.185, chalk)
      k.box(x, y + height * 0.213, 0.068, width, 0.062, 0.071, frame)
      const subdivisions = classroom ? 4 : clinic ? 2 : 3
      for (let m = 1; m < subdivisions; m++)
        k.box(x + width * (m / subdivisions - 0.5), y, 0.073, 0.071, height, 0.092, frame)
      if (clinic && !l) k.box(x, y - height * 0.34, 0.062, width, 0.27 * height, 0.028, '#adc4bf')
    }
  }
}

// A few common forms in the courts and alongside Grange Road. Sash pairs,
// tall library lights and the stone dressings are estimates from local ranges.
// West Cambridge conservation area appraisal (2011) and Scott's 1934 library.
// https://www.greatercambridgeplanning.org/media/qr1e3jq4/west-cambridge-conservation-area-appraisal.pdf
// https://historicengland.org.uk/listing/the-list/list-entry/1126281
function court(
  k: Kit,
  kind: Plan['kind'],
  { w, ground, joinery }: StreetElevation,
  pitch: number,
  floors: number,
  street: boolean
) {
  const stack = kind === 'library',
    single = kind === 'residence' || kind === 'polar'
  const count = Math.max(1, Math.round(w / (stack ? 2.67 : single ? 3.11 : 3.79))),
    bay = w / count
  const door = street ? Math.floor(count / 2) : -1
  const head = Math.min(2.645, pitch - 0.28)
  for (let j = 0; j < count; j++) {
    const x = (j + 0.5) * bay - w / 2
    const step = j === door && ground ? ground.threshold(x) : 0
    if (stack && j && street)
      k.box(x - bay / 2, pitch * floors * 0.47, 0.086, 0.316, pitch * floors * 0.94, 0.265, sill)
    for (let l = 0; l < floors; l++) {
      if (!l && j === door) {
        k.at(0, step, 0, 0, () => entrance(k, x, bay, head, true))
        continue
      }
      const centre = pitch * (l + 0.517),
        width = Math.min(stack ? 1.49 : single ? 1.417 : 2.01, bay * 0.632)
      const full = Math.min(stack ? 3.17 : 2.36, pitch * (stack ? 0.714 : single ? 0.552 : 0.589))
      const bottom = !l && ground ? ground.sill(x, width) : l === 1 && step > 0 ? step + head + 0.26 : 0
      const height = Math.min(full, centre + full / 2 - bottom)
      if (ground && height < 0.4) continue
      const y = centre + (full - height) / 2
      k.box(
        x,
        y,
        0.029,
        width,
        height,
        0.081,
        stack || joinery ? glazing : single ? 'sash:#e6e0d0' : 'lattice:#f1dfc0'
      )
      k.box(x, y - height / 2, 0.052, width + 0.192, 0.11, 0.201, sill)
      // Keep the estimated stone mullion on the short return walls.
      // The street elevations already have a mullion and a transom.
      if (joinery && !stack && (!street || single)) {
        if (single) k.box(x, y, 0.078, width, 0.062, 0.073, chalk)
        else k.box(x, y, 0.081, 0.108, height, 0.08, chalk)
      }
      if (!street) continue
      k.box(x, y + height / 2 + 0.047, 0.044, width + 0.237, 0.163, 0.156, stack ? sill : chalk)
      if (!single) {
        k.box(x, y, 0.081, 0.108, height, 0.08, chalk)
        k.box(x, y + height * 0.211, 0.078, width, 0.094, 0.086, chalk)
      }
    }
  }
}

// Sports halls, meeting rooms and service ranges have a single high space.
// Keep the gallery roof above head level and low at the one-storey pavilions.
function longRoom(k: Kit, kind: Plan['kind'], w: number, h: number, street: boolean) {
  const pavilion = kind === 'pavilion',
    store = kind === 'service',
    low = kind === 'meeting' || kind === 'kiosk'
  const bays = Math.max(1, Math.round(w / (store ? 5.7 : pavilion ? 3.46 : 4.12))),
    step = w / bays
  const post = pavilion ? timber : low ? chalk : zinc
  const y = h * (pavilion ? 0.484 : low ? 0.517 : 0.732),
    height = h * (pavilion ? 0.435 : low ? 0.567 : store ? 0.116 : 0.209)
  for (let j = 0; j < bays; j++) {
    const x = step * (j + 0.5) - w / 2
    if (j) k.box(x - step / 2, h * 0.478, 0.072, 0.169, h * 0.956, 0.225, post)
    if (street && j === Math.floor(bays / 2)) {
      if (store) {
        k.box(x, h * 0.304, 0.046, step * 0.772, h * 0.608, 0.115, ink)
        for (let s = 1; s <= 9; s++) k.box(x, h * 0.06 * s, 0.123, step * 0.735, h * 0.053, 0.058, zinc)
      } else entrance(k, x, step, Math.min(2.49, h - 0.365), pavilion)
      if (low || pavilion || store || h < 4.2) continue
    }
    const width = step * (low ? 0.529 : 0.791)
    k.box(x, y, 0.034, width, height, 0.102, store ? ink : glazing)
    k.box(x, y - height / 2, 0.063, width + 0.132, 0.106, 0.181, post)
    if (street || pavilion) k.box(x, y, 0.093, 0.089, height, 0.08, post)
  }
  if (pavilion) {
    k.box(0, h * 0.838, 0.119, w, 0.281, h > 3.25 ? 0.612 : 0.352, timber)
    k.box(0, h * 0.173, 0.076, w, 0.141, 0.194, '#ded3b7')
  }
}

// All four grandstands in this layer surround the Abbey Stadium pitch.
// Use the inward normal to keep the terraces off Newmarket Road.
function stand(k: Kit, { w, h, x, z, yaw }: Elevation) {
  const pitch = w > 30 && (2507 - x) * Math.sin(yaw) + (-900 - z) * Math.cos(yaw) > 0
  if (pitch) {
    k.box(0, h * 0.432, 0.053, w, h * 0.864, 0.151, '#272a27')
    for (let j = 0; j < 7; j++)
      k.box(0, h * (0.068 + j * 0.064), 0.214 - j * 0.011, w, h * 0.042, 0.114, j % 3 ? '#ca942d' : '#504635')
  }
  const spans = Math.max(1, Math.round(w / (pitch ? 9.14 : 4.66)))
  for (let j = 0; j < spans; j++)
    k.box(w * ((j + 0.5) / spans - 0.5), h * 0.451, 0.167, 0.183, h * 0.902, 0.221, ink)
  k.box(0, h * 0.921, 0.097, w, h * 0.115, 0.268, 'metal:#c0bdac')
}

export function paintCivic(k: Kit, plan: Plan, face: StreetElevation, facade: boolean) {
  const { kind } = plan,
    { w, h } = face
  const floors = Math.max(1, Math.min(plan.floors, Math.floor(h / 2.6)))
  const metal = ['instrument', 'glasshouse', 'stadium', 'lab', 'richard'].includes(kind)
  k.box(0, h - 0.108, 0.057, w, 0.216, 0.193, metal ? zinc : chalk)
  if (facade || w < 2.35 || kind === 'drum') {
    const base = face.ground?.plinth ?? 0
    k.box(0, 0.127 + base / 2, 0.017, w, 0.254 - base, 0.139, sill)
  }
  if (kind === 'instrument' || kind === 'glasshouse' || kind === 'drum') {
    if (w < 0.44) return
    const drum = kind === 'drum',
      house = kind === 'glasshouse'
    const y = h * (house ? 0.501 : 0.69),
      height = h * (house ? 0.811 : drum ? 0.277 : 0.139)
    k.box(0, y, 0.038, w, height, 0.125, house || drum ? glazing : ink)
    k.box(0, y - height / 2, 0.077, w, 0.098, 0.16, zinc)
    const panes = Math.ceil(w / (house ? 1.298 : 3.967))
    for (let j = 0; j < panes; j++) k.box(w * (j / panes - 0.5) + 0.042, y, 0.098, 0.084, height, 0.137, zinc)
    return
  }
  if (w < 2.35) return
  if (facade) {
    if (kind === 'abbey' && w >= 23 && h > 5.2) return abbey(k, w, h)
    if (kind === 'polar' && w >= 21.9 && h > 8) return polar(k, w, h)
    if (kind === 'richard' && w > 20 && h / floors >= 3.74) return richard(k, w, h, floors)
    if (kind === 'judge' && w > 55) return sainsbury(k, w, h)
  }
  const street = facade && h >= 2.46 && !plan.northReturn
  switch (kind) {
    case 'abbey':
    case 'romanesque':
    case 'chapel':
      return sanctuary(k, kind, w, h, street)
    case 'stadium':
      return stand(k, face)
    case 'hall':
    case 'pavilion':
    case 'service':
    case 'kiosk':
    case 'meeting':
      return longRoom(k, kind, w, h, street)
    case 'richard':
    case 'lab':
    case 'clinic':
    case 'school':
      return teaching(k, kind, w, h / floors, floors, street)
    default:
      return court(k, kind, face, h / floors, floors, street)
  }
}
