import type { Feature, Vec2 } from '../../geo'
import { plainSash } from '../blocks/sashWindow'
import type { Elevation } from '../blocks/types'
import type { Kit } from '../kit'
import type { StreetElevation } from './groundFloor'
import { shallowDisplay } from '../blocks/shopDisplays'

// The survey fixes the shell. These profiles estimate bays, paint, joinery
// and service elevations. Map names alone are not evidence for shop signs.
// The Hills Road study records the arched first-floor sashes, stone heads
// and dentilled cornice of 55–59 Hills Road and 1–7 Station Road.
// https://greatercambridgeplanning.org/media/3q2l5vvm/suburbs-and-approaches-hills-road.pdf#page=41
// https://www.greatercambridgeplanning.org/media/oi2fbcnx/new-town-and-glisson-road-conservation-area-appraisal.pdf#page=31
const parade = new Set([
  'w134808006',
  'w134808011',
  'w134808010',
  'w134808007',
  'w407494963',
  'w134808009',
  'w134808012',
])
// Some pubs, cafés and motor workshops are mapped as 'commercial' or
// 'retail'. Use the recorded activity for joinery, never for a name board.
const inns = new Set([
  'w126246128',
  'w37800469',
  'w134125339',
  'w134805845',
  'w134385094',
  'w135978066',
  'w136196114',
  'w137326140',
  'w137328263',
  'w151609776',
])
const dining = new Set([
  'w135037196', // 2 Mill Road, https://fin-boys.com/contact
  'w134022602',
  'w165370805',
  'w191541526',
  'w207224825',
  'w172917614',
  'w172917612',
  'w134805841',
  'w134951127',
  'w134951138',
  'w134995428',
  'w135009399',
  'w135028954',
  'w135032815',
  'w135032820',
  'w135032824',
  'w135032827',
  'w135035482',
  'w135037190',
  'w135037197',
  'w135760622',
  'w136023188',
  'w136198501',
  'w136625338',
  'w137328259',
  'w175094997',
  'w194617270',
  'w449838883',
  'w977365162',
])
const workshops = new Set([
  'w128541166',
  'w133142992',
  'w136200505',
  'w137011890',
  'w137328975',
  'w143735539',
  'w136196111',
])
const offices = new Set([
  'w26987566',
  'w45675956',
  'w45675961',
  'w204018375',
  'w1416318379',
  'w45826573',
  'w731796259',
])
const tanks = new Set(['w359146619', 'w359146643', 'w359146651'])
const cream = 'portland:#e9dbc0',
  gault = 'stock:#e7d5b3',
  red = 'brick:#c38972'
const charcoal = 'metal:#353c40',
  bronze = 'metal:#68594b',
  silver = 'metal:#b5b8b3'
const pane = 'glass:#6a8492',
  oak = '#644133',
  lead = 'slate:#999798'

// A road search usually finds the *back* of a boathouse. Identify the
// outside span on the Cam by its survey vertex, with the number of storage
// openings, not public entrances. Counts follow the 2010 inventory where
// the wall is unchanged. Side sheds and later rebuilds are approximations.
// https://greatercambridgeplanning-uat.azurewebsites.net/media/3pfasb3v/cambridge-boathouses.pdf
// The new Combined Colleges building opened in 2016, replacing the double
// gable in the inventory. The upper storey has a long shaded balcony.
// https://rhpartnership.co.uk/projects/combined-colleges-boathouse
// https://www.sel.cam.ac.uk/alumni/supportselwyn/donation-impact/buildings/boathouse
type Boat = { edge: number; bays: number; trim: string; upper?: string }
const boatWalls = new Map<string, Boat>([
  ['w14021989', { edge: 5, bays: 2, trim: '#284473', upper: 'plaster:#f2e8d0' }], // Christ's
  ['w14020329', { edge: 1, bays: 4, trim: '#96382c' }], // Lady Margaret
  ['w14020435', { edge: 3, bays: 5, trim: '#315749' }],
  ['w14021783', { edge: 11, bays: 2, trim: '#516c85' }],
  ['w14021911', { edge: 7, bays: 2, trim: '#282b33', upper: cream }],
  ['w289755907', { edge: 3, bays: 1, trim: '#7a4242' }],
  ['w14019593', { edge: 1, bays: 3, trim: silver }],
  ['w14019614', { edge: 12, bays: 2, trim: '#32495c' }],
  ['w13988679', { edge: 3, bays: 1, trim: '#274878', upper: cream }],
  ['w13988443', { edge: 7, bays: 3, trim: '#6c777c', upper: cream }],
  ['w13988468', { edge: 3, bays: 1, trim: '#823b48', upper: cream }],
  ['w13989043', { edge: 9, bays: 2, trim: '#668a80' }], // Goldie
  ['w13989074', { edge: 5, bays: 3, trim: '#4d3c30', upper: '#735d48' }],
  ['w13989400', { edge: 5, bays: 3, trim: '#393b39' }],
  ['w13989501', { edge: 3, bays: 4, trim: charcoal }],
  ['w1359836567', { edge: 3, bays: 1, trim: '#53736f' }],
  ['w13990294', { edge: 3, bays: 2, trim: oak }],
  ['w13990329', { edge: 0, bays: 2, trim: '#543c2f', upper: cream }],
  ['w13990426', { edge: 0, bays: 4, trim: '#e3dfd2', upper: '#f3e9d0' }],
  ['w13990439', { edge: 0, bays: 3, trim: '#6d3549' }],
  ['w14022162', { edge: 0, bays: 5, trim: charcoal, upper: cream }],
  ['w737399089', { edge: 0, bays: 3, trim: charcoal }],
  ['w14023442', { edge: 0, bays: 2, trim: '#475f67' }],
  ['w135991973', { edge: 0, bays: 2, trim: '#565c54' }],
  ['w135991981', { edge: 0, bays: 1, trim: '#49524e' }],
  ['w169489604', { edge: 1, bays: 3, trim: '#595348' }],
])

export function workplaceStoreys(b: Feature): number | undefined {
  if (b.tags['building:levels']) return
  if (b.tags.building === 'kiosk') return 1
  if (parade.has(b.id) || b.id === 'w191546289') return 3
  if (boatWalls.has(b.id)) return b.id === 'w169489604' ? 1 : 2
}

type Kind =
  | 'shop'
  | 'dining'
  | 'inn'
  | 'hotel'
  | 'office'
  | 'practice'
  | 'curtain'
  | 'works'
  | 'warehouse'
  | 'tank'
  | 'rowing'
  | 'library'
  | 'hobson'
  | 'portland'
  | 'parade'
  | 'showroom'
  | 'fire'
type Plan = {
  kind: Kind
  id: string
  floors: number
  wall: string
  trim: string
  roof?: string
  roofRise?: number
  river?: Vec2
  boat?: Boat
  court?: Vec2
}

function profile(b: Feature): Kind | undefined {
  const { id, tags: t } = b
  if (boatWalls.has(id)) return 'rowing'
  if (parade.has(id)) return 'parade'
  if (tanks.has(id)) return 'tank'
  if (id === 'w166369101') return 'portland'
  if (id === 'w191546289') return 'hobson'
  if (id === 'w137012438') return 'fire'
  if (id === 'w135009397') return 'library'
  if (inns.has(id)) return 'inn'
  if (dining.has(id)) return 'dining'
  if (workshops.has(id)) return 'works'
  if (id === 'w172294635') return 'hotel'
  if (offices.has(id) || id === 'w141329836' || id === 'w116077927') return 'curtain'
  const longerThan = (limit: number) =>
    b.points.some(([x, z], i) => {
      const [u, v] = b.points[(i + 1) % b.points.length]
      return Math.hypot(u - x, v - z) > limit
    })
  switch (t.building) {
    case 'commercial':
      if (/Car Sales|John Banks/.test(t.name)) return 'showroom'
      if (t['roof:shape'] === 'flat' || Number(t['building:levels']) >= 4 || longerThan(29)) return 'office'
      if (
        / House$| Court$| Ltd\.?$| Office$|Accountants|Architects|Therapies|C\.R\.C\.C\.|Britten Sinfonia/.test(
          t.name
        )
      )
        return 'practice'
      return 'shop'
    case 'supermarket':
    case 'retail':
      return longerThan(32) ? 'showroom' : 'shop'
    case 'kiosk':
      return 'shop'
    case 'pub':
    case 'club':
      return 'inn'
    case 'hotel':
      return 'hotel'
    case 'office':
      return longerThan(15) || t['roof:shape'] === 'flat' ? 'office' : 'practice'
    case 'industrial':
      return 'works'
    case 'warehouse':
    case 'disused':
      return 'warehouse'
  }
}

const cladding: Partial<Record<Kind, string>> = {
  library: red,
  portland: red,
  rowing: red,
  hobson: cream,
  fire: cream,
  tank: 'metal:#bdbdb6',
  works: 'metal:#bdbbb0',
  showroom: 'metal:#bdbbb0',
  warehouse: 'brick:#b2826b',
  inn: 'plaster:#edd9b5',
  curtain: 'metal:#656968',
}
const paint = ['#344b57', '#345248', '#643936', '#474443', '#585546', '#473f53']
const joinery: Partial<Record<Kind, string>> = { inn: '#3a4d40', dining: '#763f3a', parade: '#253e46' }

export function workplacePlan(b: Feature, h: number, floors: number, front?: Vec2): Plan | undefined {
  const kind = profile(b)
  if (!kind || h <= 0 || floors < 1 || (front && !b.points.includes(front))) return
  const id = b.id,
    t = b.tags,
    boat = boatWalls.get(id)
  const roofRise = t['roof:shape']
    ? undefined
    : kind === 'curtain' ||
        kind === 'fire' ||
        kind === 'tank' ||
        kind === 'showroom' ||
        id === 'w14019593' ||
        id === 'w13988679'
      ? 0
      : kind === 'parade' || kind === 'library' || kind === 'portland'
        ? 2.15
        : undefined
  const material = t['building:material']
  const wall =
    material === 'plaster' ? 'plaster:#eee0c8' : material === 'brick' ? red : (cladding[kind] ?? gault)
  const trim =
    kind === 'shop' || kind === 'practice'
      ? paint[(Number.parseInt(id.slice(1)) || 0) % paint.length]
      : (joinery[kind] ?? charcoal)
  // Some retail units only face private courts or car parks. Estimate a
  // display wall from the longest panel, keeping it free of street doors.
  let court: Vec2 | undefined
  if (!front && ['shop', 'dining', 'inn', 'showroom'].includes(kind)) {
    let longest = 2.4
    b.points.forEach((a, i) => {
      const v = b.points[(i + 1) % b.points.length]
      const span = Math.hypot(v[0] - a[0], v[1] - a[1])
      if (span > longest) {
        court = a
        longest = span
      }
    })
  }
  return {
    kind,
    wall,
    id,
    floors,
    trim,
    boat,
    river: boat && b.points[boat.edge],
    roofRise,
    court,
    roof:
      kind === 'portland'
        ? 'slate:#97553e'
        : kind === 'parade' || kind === 'hobson' || kind === 'library'
          ? lead
          : undefined,
  }
}

// Segmented fanlight with a solid frame. The two fans share their spring
// line with the top of the opening and have different depths.
function arch(k: Kit, x: number, y: number, r: number, rise: number, trim: string, fill: string) {
  for (const [extra, z, material] of [
    [0.103, 0.135, trim],
    [0, 0.149, fill],
  ] as const) {
    const at = (i: number): [number, number, number] => [
      x + (r + extra) * Math.cos((i * Math.PI) / 12),
      y + (rise + extra) * Math.sin((i * Math.PI) / 12),
      z,
    ]
    for (let i = 0; i < 12; i++) k.tri([x, y, z], at(i), at(i + 1), material)
  }
}

// On a steep uphill frontage shorten the upper glass so the canopy
// still clears the next storey. The door handle stays at reach height.
function entrance(k: Kit, x: number, w: number, trim: string, reveal = 0, step = 0, height = 2.4) {
  k.box(x, step + height / 2, 0.055 + reveal / 2, w, height, 0.136 + reveal, trim)
  const count = w > 1.55 ? 2 : 1,
    leaf = (w - 0.126) / count
  for (let i = 0; i < count; i++) {
    const centre = x + (i + 0.5 - count / 2) * leaf
    k.box(centre, step + height / 2 + 0.19, 0.127 + reveal, leaf - 0.099, height - 0.72, 0.046, 'glass:#474d48')
    k.box(centre, step + 0.323, 0.137 + reveal, leaf - 0.135, 0.327, 0.042, '#433f36')
    k.box(
      centre + (i ? -1 : 1) * (leaf / 2 - 0.109),
      step + 1.097,
      0.189 + reveal,
      0.037,
      0.442,
      0.068,
      'metal:#c9af76'
    )
  }
  const footing = step ? 0.12 : 0
  k.box(x, step + 0.044 - footing / 2, 0.116, w + 0.13, 0.088 + footing, 0.271, 'stone:#aba399')
  k.box(x, step + height - 0.014, 0.112 + reveal, w + 0.094, 0.095, 0.21, trim)
}

function upperWindows(k: Kit, plan: Plan, { w, h, joinery }: StreetElevation, front: boolean, ground: number) {
  const { kind, floors } = plan,
    shopRow = kind === 'parade',
    hotel = kind === 'hotel'
  const n = Math.max(1, Math.round(w / (shopRow ? 2.27 : hotel ? 3.7 : 3.24)))
  const bay = w / n,
    pitch = (h - ground) / (floors - 1)
  for (let j = 0; j < n; j++) {
    const x = (j + 0.5 - n / 2) * bay
    for (let i = 1; i < floors; i++) {
      const width = Math.min(bay * 0.56, hotel ? 1.93 : 1.42),
        sill = ground + (i - 1) * pitch + pitch * 0.217
      const height = pitch * (shopRow && i === 2 ? 0.482 : 0.581),
        y = sill + height / 2
      if (front) k.box(x, y, 0.015, width + 0.176, height + 0.168, 0.109, hotel ? bronze : cream)
      if (joinery && !hotel && !front) plainSash(k, x, y, 0.005, width, height)
      else
        k.box(
          x,
          y,
          front ? 0.073 : 0.021,
          width,
          height,
          0.056,
          hotel || joinery ? 'glass:#7a8e98' : 'sash:#f5eada'
        )
      k.box(x, sill - 0.074, 0.063, width + 0.257, 0.142, 0.234, cream)
      if (!front) continue
      k.box(x, y, 0.111, width, 0.067, 0.069, hotel ? bronze : '#eee9d7')
      if (shopRow && i === 1) arch(k, x, sill + height, width / 2, 0.212, cream, 'glass:#718083')
      else k.box(x, sill + height + 0.064, 0.072, width + 0.261, 0.129, 0.178, hotel ? bronze : cream)
    }
  }
  if (shopRow && front) {
    k.box(0, h - 0.336, 0.062, w, 0.113, 0.24, cream)
    const teeth = Math.max(1, Math.floor(w / 0.367))
    for (let i = 0; i < teeth; i++)
      k.box(((i + 0.5) / teeth - 0.5) * w, h - 0.217, 0.112, 0.126, 0.132, 0.173, cream)
  }
}

// Shop windows and office glazing start three brick courses lower
// than a conventional masonry sill. Retain the original heights on level ground.
function glassSill(ground: StreetElevation['ground'], w: number, x = 0) {
  return ground ? ground.sill(x, w) - 0.225 : 0
}

function display(k: Kit, plan: Plan, face: StreetElevation, height: number, front: boolean) {
  const { w, ground } = face,
    { kind, trim } = plan
  const inn = kind === 'inn',
    hotel = kind === 'hotel'
  const plinth = ground?.plinth ?? 0
  const sill = Math.max(inn ? 0.768 : hotel ? 0.221 : 0.417, glassSill(ground, w)),
    head = height - 0.635
  const n = Math.max(1, Math.round(w / (inn ? 5.21 : 7.19))),
    bay = w / n
  const fill = hotel
    ? pane
    : inn
      ? 'cafeWindow:#a7896e'
      : kind === 'dining'
        ? 'restaurantWindow:#a18667'
        : 'shopWindow:#a39578'
  k.box(0, (sill + plinth) / 2, 0.036, w, sill - plinth, 0.11, trim)
  k.box(0, height - 0.323, 0.041, w, 0.604, 0.119, trim)
  k.box(0, height - 0.065, 0.097, w, 0.107, 0.286, inn ? cream : trim)
  k.box(0, head, 0.102, w, 0.069, 0.201, bronze)
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5 - n / 2) * bay
    if (face.joinery && kind === 'shop') {
      k.at(x, sill, 0, 0, () => shallowDisplay(k, bay - 0.14, head - sill, i))
    } else k.box(x, (sill + head) / 2, 0.044, bay - 0.14, head - sill, 0.127, fill)
    k.box(x, head - 0.414, 0.125, bay - 0.17, 0.068, 0.073, trim)
    const lights = Math.max(2, Math.round(bay / (inn ? 0.926 : 1.594)))
    for (let j = 1; j < lights; j++)
      k.box(x + bay * (j / lights - 0.5), (sill + head) / 2, 0.114, 0.058, head - sill, 0.079, trim)
    k.box(x, sill, 0.111, bay - 0.122, 0.088, 0.209, trim)
    if (inn || kind === 'parade') k.box(x, 0.264, 0.102, bay - 0.38, 0.203, 0.055, inn ? '#263a34' : '#23333e')
  }
  for (let i = 0; i <= n; i++) {
    const x = ((i - n / 2) * (w - 0.179)) / n
    k.box(x, (height + plinth) / 2, 0.111, 0.169, height - plinth, 0.162, trim)
    k.box(x, head + 0.047, 0.153, 0.178, 0.218, 0.211, inn ? cream : bronze)
  }
  if (!front) return
  const wide = hotel || w >= 10,
    width = wide ? 1.97 : 1.08,
    x = wide || inn ? 0 : (w / 2 - 0.321 - width / 2) * (plan.id.charCodeAt(plan.id.length - 1) % 2 ? 1 : -1)
  // Place the entrance in front of the shop screen so its rails do not
  // cut through the door lights.
  const step = ground?.threshold(x) ?? 0
  const door = ground ? Math.max(2.05, Math.min(2.4, head - step - 0.041)) : 2.4
  entrance(k, x, width, trim, 0.096, step, door)
  if (hotel) k.box(0, step + door + 0.267, 0.457, Math.min(w, 4.65), 0.178, 1.054, bronze)
}

// Continuous storey bands keep long glass elevations cheap to instance.
// The curved front at Botanic House is made up of the actual short chords.
// https://www.cambridge2000.com/cambridge2000/html/2013/P50518821.html
// https://grimshaw.global/projects/workplace/50-60-station-road/
function office(k: Kit, plan: Plan, { w, h, ground }: StreetElevation, front: boolean) {
  const open = plan.kind === 'curtain',
    span = w - (open ? 0.12 : 0.525),
    levels = plan.floors,
    rise = h / levels
  const bays = Math.max(1, Math.round(span / (open ? 1.81 : 3.676)))
  const trim = plan.id === 'w731796259' ? bronze : charcoal
  const step = front && ground ? ground.threshold(0) : 0
  const door = step ? Math.max(2.05, Math.min(2.4, rise - step - 0.19)) : 2.4
  const canopy = step ? Math.min(rise + 0.13, step + door + 0.288) : 2.688
  const high = glassSill(ground, span)
  const sections = ground && high - ground.plinth > 1 ? Math.ceil(span / 12) : 1
  for (let i = 0; i < levels; i++) {
    const sill = rise * i + (i === 0 && front ? 0.18 : open ? 0.295 : 0.797),
      top = rise * (i + 1) - (open ? 0.29 : 0.517)
    // Long glass walls can span several metres of relief. Step the low
    // panes at existing mullions, keeping all upper bands continuous.
    const runs = i === 0 ? sections : 1
    let left = -span / 2
    for (let j = 1; j <= runs; j++) {
      const right = j === runs ? span / 2 : (Math.round((j * bays) / runs) / bays - 0.5) * (span - 0.087)
      const x = (left + right) / 2,
        width = right - left
      const base = i === 0 ? Math.max(sill, runs === 1 ? high : glassSill(ground, width, x)) : sill
      k.box(x, (base + top) / 2, 0.018, width, top - base, 0.092, pane)
      k.box(x, base - 0.064, 0.051, width + (runs === 1 ? 0.103 : 0), 0.13, 0.175, trim)
      left = right
    }
    k.box(0, top + 0.06, 0.065, span + 0.11, 0.123, 0.211, open ? trim : cream)
    if (front) k.box(0, top - 0.61, 0.102, span, 0.064, 0.076, trim)
  }
  for (let i = 0; i <= bays; i++) {
    const x = (i / bays - 0.5) * (span - 0.087)
    k.box(x, h / 2, 0.064, open ? 0.084 : 0.306, h - 0.274, 0.127, open ? trim : plan.wall)
    if (!open && i < bays)
      k.box(x + ((span - 0.087) / bays) * 0.46, h / 2, 0.075, 0.066, h - 0.265, 0.098, trim)
    if (open && front && i % 2 === 0) {
      const base = Math.abs(x) < 1.18 ? canopy + 0.068 : 0.138
      k.box(x, (h + base - 0.138) / 2, 0.139, 0.084, h - base - 0.138, 0.238, trim)
    }
  }
  if (front) {
    entrance(k, 0, Math.min(w - 0.4, 2.17), trim, 0.038, step, door)
    k.box(0, canopy, 0.394, Math.min(w, 3.93), 0.152, 0.897, silver)
  }
}

// Storage openings use the same runners but shorter, broader leaf panels
// on the river. No labels, thresholds or pavement steps on loading doors.
function shutter(
  k: Kit,
  x: number,
  w: number,
  head: number,
  trim: string,
  boat: boolean,
  ground: StreetElevation['ground']
) {
  // A wide opening can cross a sloping yard. Carry the runners to the
  // lower side while the lintel stays level with the neighbouring bays.
  const step = ground
    ? Math.min(ground.threshold(x - w / 2), ground.threshold(x), ground.threshold(x + w / 2))
    : 0
  const y = (head + step) / 2,
    h = head - step
  k.box(x, y, 0.047, w, h, 0.139, charcoal)
  k.box(x, y, 0.121, w - 0.19, h - 0.094, 0.05, trim)
  const panels = boat ? 4 : 7
  for (let i = 1; i < panels; i++)
    k.box(x, step + (i * h) / panels, 0.149, w - 0.194, 0.024, 0.021, boat ? bronze : charcoal)
  for (const s of [-1, 1]) k.box(x + s * (w / 2 - 0.058), y, 0.133, 0.093, h, 0.126, silver)
  k.box(x, head + 0.07, 0.117, w, 0.155, 0.217, trim)
  if (boat) k.box(x, y, 0.158, 0.061, h, 0.051, charcoal)
}

// Mackays' yard (w134636570) is by 63 New Street, separate from the shop
// on East Road. Cladding, clerestories and shutter positions are estimates.
// https://democracy.cambridge.gov.uk/documents/g3635/Public%20reports%20pack%2006th-Nov-2019%2010.00%20Planning.pdf?T=10#page=116
function works(k: Kit, plan: Plan, { w, h, ground }: StreetElevation, front: boolean) {
  const warehouse = plan.kind === 'warehouse'
  const stride = warehouse ? 5.45 : 3.85
  const bays = Math.max(1, Math.round(w / stride)),
    bay = w / bays
  const band = 0.773 * h
  k.box(0, band, 0.033, w - 0.621, Math.min(0.873, h * 0.122), 0.104, pane)
  k.box(0, band - h * 0.067, 0.073, w - 0.508, 0.084, 0.177, warehouse ? cream : charcoal)
  const door = front ? Math.min(4.73, w - 0.56) : 0
  const x = front && w >= 9 ? (door - w) / 2 + 0.601 : 0
  for (let i = 0; i <= bays; i++) {
    const u = (i / bays - 0.5) * (w - 0.212)
    const start = front && Math.abs(u - x) < door / 2 + 0.105 ? h * 0.668 : 0.17
    k.box(
      u,
      (h + start) / 2,
      0.075,
      warehouse ? 0.202 : 0.087,
      h - start,
      0.161,
      warehouse ? plan.wall : silver
    )
    if (front && i < bays) k.box(u + bay * 0.491, band, 0.095, 0.055, h * 0.13, 0.079, charcoal)
  }
  if (!front) return
  const lintel = Math.min(h * 0.605, 4.524)
  shutter(k, x, door, lintel, warehouse ? 'metal:#597372' : 'metal:#979b93', false, ground)
  if (w >= 9) {
    const u = x + door / 2 + 0.349,
      step = ground?.threshold(u) ?? 0
    k.box(u, step + 1.42, 0.092, 0.206, 0.349, 0.134, charcoal)
    k.box(u, step + 1.483, 0.151, 0.092, 0.093, 0.079, '#dbaf67')
    k.box(x, lintel + 0.269, 0.157, 0.724, 0.119, 0.252, '#ede1c9')
  }
}

function showroom(k: Kit, plan: Plan, face: StreetElevation, front: boolean) {
  const { w, h, ground } = face
  if (!front && face.a !== plan.court) return works(k, plan, face, false)
  const lintel = Math.min(h - 0.811, 3.851)
  k.box(0, lintel + 0.298, 0.119, w, 0.584, 0.243, charcoal)
  k.box(0, lintel, 0.344, w, 0.121, 0.806, silver)
  const span = Math.min(w - 0.28, 27.6),
    pillars = Math.max(2, Math.round(span / 2.71))
  const sill = Math.max(0.172, glassSill(ground, span))
  k.box(0, (lintel + sill) / 2, 0.031, span, lintel - sill, 0.106, 'shopWindow:#8f988d')
  for (let i = 0; i <= pillars; i++) {
    const x = (i / pillars - 0.5) * span
    if (Math.abs(x) > 1.08) k.box(x, lintel / 2, 0.081, 0.097, lintel, 0.127, charcoal)
  }
  k.box(0, lintel - 0.459, 0.094, span, 0.079, 0.116, charcoal)
  if (front) entrance(k, 0, Math.min(2.118, w - 0.53), charcoal, 0.039, ground?.threshold(0))
  if (w > 32)
    for (const s of [-1, 1])
      k.box((s * (span + w)) / 4, lintel / 2, 0.025, (w - span) / 2 - 0.428, 0.804, 0.096, pane)
}

function rowing(k: Kit, plan: Plan, { a, w, h, ground }: StreetElevation) {
  const boat = plan.boat!,
    river = plan.river === a
  const base = plan.floors === 1 ? h : Math.min(3.68, h * 0.546)
  if (river) {
    const bay = (w - 0.443) / boat.bays
    for (let i = 0; i < boat.bays; i++) {
      const x = (i + 0.5 - boat.bays / 2) * bay
      shutter(k, x, bay - 0.329, base - 0.347, boat.trim, true, ground)
    }
  } else if (w > 4.5) {
    k.box(0, base - 0.727, 0.029, w - 1.17, 0.49, 0.112, pane)
    const n = Math.ceil(w / 4)
    for (let i = 1; i < n; i++) k.box((i / n - 0.5) * w, base - 0.727, 0.074, 0.194, 0.52, 0.092, plan.wall)
  }
  if (plan.floors === 1) return
  if (boat.upper) k.box(0, (base + h) / 2, 0.017, w, h - base - 0.064, 0.059, boat.upper)
  const upper = h - base,
    n = Math.max(1, Math.round(w / (river ? 1.55 : 3.8)))
  if (!river) {
    for (let i = 0; i < n; i++)
      k.box(
        ((i + 0.5) / n - 0.5) * w,
        base + upper * 0.55,
        0.058,
        Math.min(1.64, (w / n) * 0.575),
        upper * 0.486,
        0.049,
        'sash:#f3e4cc'
      )
    return
  }
  const modern = plan.id === 'w14022162'
  const sill = base + upper * (modern ? 0.075 : 0.27),
    head = h - 0.42
  k.box(0, (sill + head) / 2, 0.047, w - 0.832, head - sill, 0.127, pane)
  k.box(0, base, 0.306, w, 0.165, 0.858, cream)
  for (let i = 0; i <= n; i++) {
    const x = (i / n - 0.5) * (w - 0.76)
    k.box(x, (sill + head) / 2, 0.109, 0.093, head - sill, 0.104, modern ? silver : boat.trim)
    k.box(x, base + 0.556, 0.65, 0.068, 1.092, 0.069, charcoal)
  }
  for (const y of [0.316, 0.714, 1.071]) k.box(0, base + y, 0.654, w - 0.33, 0.052, 0.073, charcoal)
  if (modern)
    for (let i = 0; i < 3; i++) k.box(0, h - 0.398 + i * 0.121, 0.263 + i * 0.149, w, 0.082, 0.249, silver)
}

// Red-brick Portland Arms, matching the five bays, three fanlit doors and
// central balcony in the view of Mitcham's Corner, 18 December 2000.
// https://www.cambridge2000.com/cambridge2000/html/0012/PC182940.html
function portland(k: Kit, { w, h }: Elevation) {
  const paint = '#713932'
  for (const i of [-2, -1, 0, 1, 2]) {
    const x = i * w * 0.216,
      door = i % 2 === 0,
      width = door ? 1.14 : 2.253
    const spring = door ? 2.406 : 2.138
    if (door) entrance(k, x, width, paint)
    else {
      k.box(x, 1.459, 0.03, width + 0.204, 1.493, 0.169, cream)
      k.box(x, 1.49, 0.107, width, 1.296, 0.055, 'cafeWindow:#d7b68b')
      for (const s of [-1, 1]) k.box(x + (s * width) / 6, 1.49, 0.145, 0.072, 1.305, 0.056, cream)
      k.box(x, 0.781, 0.114, width + 0.314, 0.144, 0.231, cream)
    }
    arch(k, x, spring, width / 2, door ? 0.556 : 0.884, cream, 'glass:#56463a')
    k.box(x, 3.041, 0.158, 0.191, 0.235, 0.105, cream)
    const upper = Math.abs(i) === 2 ? 0.811 : 1.297
    k.box(x, 4.864, 0.037, upper + 0.181, 1.881, 0.166, cream)
    k.box(x, 4.872, 0.121, upper, 1.723, 0.069, 'sash:#e7dccf')
    k.box(x, 3.975, 0.119, upper + 0.285, 0.145, 0.245, cream)
    arch(k, x, 5.756, upper / 2, 0.153, cream, 'glass:#897971')
  }
  k.box(0, 3.462, 0.072, w, 0.151, 0.242, cream)
  k.box(0, 3.65, 0.265, 2.987, 0.174, 0.703, cream)
  for (let i = -6; i <= 6; i++) k.box(i * 0.206, 4.212, 0.527, 0.059, 0.984, 0.064, cream)
  k.box(0, 4.703, 0.53, 2.782, 0.084, 0.135, cream)
  k.box(0, h - 0.32, 0.094, w, 0.123, 0.251, cream)
}

// Former police and fire station, 42–44 St Andrew's Street. The 1901
// frontage has five bays, Gibbs surrounds, two-light leaded casements
// and an enlarged former appliance opening at the left. The plain glazing
// in the altered opening and colours are estimates.
// https://historicengland.org.uk/listing/the-list/list-entry/1068682 (1967)
// https://doi.org/10.5284/1089677 (2020 building survey)
function hobson(k: Kit, { w, h }: Elevation) {
  const bay = w / 5
  const window = (x: number, y: number, width: number, height: number, lights: number, rails: number) => {
    k.box(x, y, 0.059, width + 0.234, height + 0.221, 0.182, cream)
    const light = width / lights,
      tier = height / (rails + 1)
    for (let i = 0; i < lights; i++)
      for (let j = 0; j <= rails; j++)
        k.box(
          x + (i + 0.5 - lights / 2) * light,
          y + (j - rails / 2) * tier,
          0.13,
          light,
          tier,
          0.083,
          'lattice:#d6d9c6'
        )
    for (let i = 1; i < lights; i++)
      k.box(x + (i / lights - 0.5) * width, y, 0.162, 0.103, height, 0.121, cream)
    for (let i = 1; i <= rails; i++)
      k.box(x, y + (i / (rails + 1) - 0.5) * height, 0.163, width, 0.097, 0.113, cream)
    const stones = height > 3 ? 6 : 3
    for (const s of [-1, 1])
      for (let j = 0; j < stones; j++)
        k.box(
          x + s * (width / 2 + 0.126),
          y + ((j + 0.5) / stones - 0.5) * height,
          0.129,
          0.272,
          0.231,
          0.171,
          cream
        )
    k.box(x, y - height / 2 - 0.069, 0.156, width + 0.43, 0.122, 0.233, cream)
  }
  for (const i of [-2, -1, 1, 2]) {
    const x = i * bay
    window(x, 5.117, bay * 0.563, 1.948, 2, 0)
    window(x, 7.965, bay * 0.438, 1.496, 2, 1)
    if (i > 0) window(x, 1.987, bay * 0.596, 2.227, 2, 1)
  }
  const width = bay * 1.69,
    x = -bay * 1.5
  k.box(x, 1.714, 0.041, width, 3.428, 0.164, bronze)
  k.box(x, 1.683, 0.118, width - 0.439, 3.091, 0.062, pane)
  for (let i = -3; i <= 3; i++) k.box(x + (i * width) / 8, 1.695, 0.15, 0.088, 3.172, 0.091, bronze)
  k.box(x, 2.629, 0.159, width - 0.232, 0.129, 0.096, bronze)
  entrance(k, 0, 2.376, oak)
  for (const s of [-1, 1])
    for (let i = 0; i < 7; i++)
      k.box(s * 1.492, 0.181 + i * 0.389, 0.127, i % 2 ? 0.452 : 0.659, 0.362, 0.296, cream)
  k.box(0, 2.873, 0.151, 3.906, 0.342, 0.284, cream)
  k.box(0, 3.116, 0.182, 4.163, 0.158, 0.312, cream)
  window(0, 5.963, bay * 0.697, 5.038, 5, 3)
  for (const y of [3.663, 6.564])
    for (const sign of [-1, 1]) k.box(sign * bay * 1.5, y, 0.093, 2 * bay, 0.188, 0.294, cream)
  k.box(0, h - 0.435, 0.124, w, 0.252, 0.272, cream)
}

// 1897 former Mill Road Free Library. A single tall reading room with
// mullions, transoms and a central round-headed door on the long face.
// https://historicengland.org.uk/listing/the-list/list-entry/1126141
function library(k: Kit, { w, h }: Elevation, front: boolean) {
  const long = w > 20,
    count = long ? 8 : 2,
    middle = front && long ? 2.467 : 0,
    bay = (w - middle) / count
  k.box(0, h * 0.178, 0.054, w, 0.213, 0.207, cream)
  k.box(0, h * 0.819, 0.062, w, 0.195, 0.263, cream)
  for (let i = 0; i < count; i++) {
    const x = (i + 0.5 - count / 2) * bay + ((i < count / 2 ? -1 : 1) * middle) / 2,
      width = bay * 0.689
    k.box(x, h * 0.454, 0.049, width + 0.214, h * 0.457, 0.143, cream)
    k.box(x, h * 0.454, 0.121, width, h * 0.429, 0.062, pane)
    for (const j of [-1, 0, 1]) k.box(x + (j * width) / 4, h * 0.454, 0.159, 0.099, h * 0.43, 0.068, cream)
    k.box(x, h * 0.506, 0.159, width, 0.147, 0.083, cream)
    k.box(x, h * 0.743, 0.092, width, 0.439, 0.202, cream)
    k.box(x + Math.sign(x) * (bay / 2 - 0.193), h * 0.438, 0.081, 0.369, h * 0.852, 0.242, red)
  }
  if (middle) {
    entrance(k, 0, 1.909, oak)
    arch(k, 0, 2.387, 0.976, 1.036, cream, 'glass:#50453b')
    for (const s of [-1, 1]) k.box(s * 1.252, 1.174, 0.113, 0.376, 2.347, 0.295, cream)
  }
}

// Parkside, opposite Parker's Piece. The 30 June 2010 planning report,
// §3.4, places four appliances across 24 m. The photograph of 5 July 2013
// fixes the lettering, dark bronze screen, paired upper openings and left
// return. Heights are fitted inside the shell inferred from the 3½ levels.
// https://democracy.cambridge.gov.uk/documents/g357/Public%20reports%20pack%2030th-Jun-2010%2009.30%20Planning.pdf?T=10#page=15
// https://www.cambridge2000.com/cambridge2000/html/2013/P70560973e.html
function fireStation(k: Kit, { w, h, a }: Elevation, front: boolean) {
  const dark = 'metal:#453b34',
    glass = 'glass:#394552'
  const parkside = front && a[0] === 887.3 && a[1] === 114.3
  const lobby = a[0] === 901.2 && a[1] === 94.4
  const beam = h * 0.425,
    tier = (h - beam - 0.64) / 2
  if (parkside) {
    const module = (w - 1.461) / 5
    for (let i = -2; i <= 2; i++) {
      const x = i * module
      for (let j = 0; j < 2; j++) {
        const y = beam + (j + 0.5) * tier
        const head = tier - 0.511
        k.box(x - module * 0.333, y, 0.033, module * 0.259, head, 0.131, glass)
        k.box(x + module * 0.167, y, 0.033, module * 0.573, head, 0.131, glass)
        k.box(x + module * 0.167, y - head * 0.257, 0.104, module * 0.575, head * 0.427, 0.058, 'glass:#71818c')
        k.box(x + module * 0.167, y - head * 0.032, 0.129, module * 0.575, 0.073, 0.077, bronze)
        for (const s of [-1, 1]) k.box(x + module * (0.167 + s * 0.225), y, 0.106, 0.079, head, 0.093, dark)
      }
    }
    const centre = w / 2 - 13.074
    const door = beam - 1.219
    k.box(centre - 3.071, beam / 2, 0.057, 30.142, beam, 0.143, dark)
    for (let i = 0; i < 4; i++) {
      const x = centre + (i - 1.5) * 6
      k.box(x, door / 2, 0.124, 4.953, door, 0.073, '#211f1e')
      k.box(x, door / 2, 0.159, 4.687, door - 0.169, 0.042, glass)
      k.box(x, 0.319, 0.179, 4.716, 0.604, 0.058, bronze)
      for (let j = 1; j <= 4; j++) k.box(x, 0.61 + ((door - 0.61) * j) / 5, 0.179, 4.719, 0.071, 0.065, bronze)
      for (const s of [-1, 1]) k.box(x + 1.148 * s, door / 2, 0.19, 0.066, door, 0.073, dark)
      k.box(x, door / 2, 0.199, 0.108, door, 0.08, bronze)
    }
    k.sign(centre, beam - 0.571, 0.164, 23.328, 1.129, 'CAMBRIDGE FIRE STATION', 'transparent', '#d3c9b4', 0, {
      font: 'Arial, sans-serif',
      weight: 400,
      border: false,
      tracking: 0.396,
      height: 0.799,
      raised: true,
    })
    k.box(centre - 15, beam - 1.714, 0.129, 4.953, 2.048, 0.06, glass)
    entrance(k, centre - 13.362, 1.337, dark, 0.049)
  } else {
    // Glazed lobby on the north-west side. No implied entry through the
    // side wall, the courtyard or the adjoining Parkside Terrace tower.
    k.box(0, beam / 2, 0.045, w - 0.556, beam - 0.191, 0.114, lobby ? glass : dark)
    const n = Math.max(1, Math.round(w / (lobby ? 5.74 : 4.33)))
    for (let i = 0; i < n; i++) {
      const x = ((i + 0.5) / n - 0.5) * w
      k.box(x, beam + tier, 0.037, Math.min((w / n) * 0.461, lobby ? 1.243 : 1.991), tier * 1.712, 0.101, glass)
      k.box(x, beam / 2, 0.093, 0.173, beam, 0.145, dark)
    }
  }
  k.box(0, h - 0.216, 0.084, w, 0.123, 0.17, bronze)
}

export function paintWorkplace(k: Kit, plan: Plan, face: StreetElevation, facade: boolean) {
  const { kind, floors } = plan,
    { w, h } = face
  if (kind === 'tank') {
    for (const y of [0.047, 0.341, 0.649, 0.951]) k.box(0, h * y, 0.017, w, 0.098, 0.097, charcoal)
    k.box(0, h / 2, 0.016, 0.046, h, 0.043, silver)
    return
  }
  const metal = kind === 'curtain' || kind === 'warehouse' || kind === 'works' || kind === 'showroom'
  k.box(0, h - 0.081, 0.071, w, 0.162, 0.223, metal ? charcoal : cream)
  const front = facade && w >= 2.41
  const plinth = face.ground?.plinth ?? 0
  if (!front || metal) k.box(0, 0.144 + plinth / 2, 0.022, w, 0.288 - plinth, 0.091, 'stone:#948c80')
  if (w < 1.8 && !(kind === 'curtain' && w > 0.44)) return
  if (kind === 'fire') return fireStation(k, face, front)
  if (kind === 'office' || kind === 'curtain') return office(k, plan, face, front)
  if (kind === 'rowing') return rowing(k, plan, face)
  if (kind === 'warehouse' || kind === 'works') return works(k, plan, face, front)
  if (kind === 'showroom') return showroom(k, plan, face, front)
  if (kind === 'portland' && front && w > 12) return portland(k, face)
  if (kind === 'hobson' && front && w > 24) return hobson(k, face)
  if (kind === 'library') return library(k, face, front)
  const ground = floors > 1 ? Math.min(3.54, h / floors + 0.195) : h
  const endReturn =
    (plan.id === 'w134808006' && face.a[0] === 924.2 && face.a[1] === 956.1) ||
    (plan.id === 'w134808009' && face.a[0] === 947 && face.a[1] === 984.4)
  if (kind === 'practice' && front) {
    const bays = Math.max(1, Math.round(w / 2.87)),
      bay = w / bays,
      door = plan.id.charCodeAt(plan.id.length - 1) % 2 ? 0 : bays - 1
    for (let i = 0; i < bays; i++) {
      const x = (i + 0.5 - bays / 2) * bay
      if (i === door) {
        const step = face.ground?.threshold(x) ?? 0
        entrance(k, x, 1.172, plan.trim, 0, step)
        k.box(x, step + 2.566, 0.123, 1.608, 0.185, 0.307, cream)
        for (const s of [-1, 1]) k.box(x + s * 0.666, step + 1.247, 0.089, 0.142, 2.484, 0.234, cream)
      } else {
        const width = Math.min(1.43, bay * 0.61)
        k.box(x, 1.73, 0.043, width, 1.727, 0.129, 'sash:#eee8d8')
        k.box(x, 0.877, 0.097, width + 0.205, 0.162, 0.228, cream)
        k.box(x, 2.658, 0.076, width + 0.17, 0.154, 0.207, cream)
      }
    }
  } else if (front || endReturn || face.a === plan.court) display(k, plan, face, ground, front)
  else {
    const n = Math.max(1, Math.round(w / 3.51)),
      bay = w / n
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5 - n / 2) * bay,
        width = Math.min(bay * 0.561, 1.427)
      if (face.joinery) plainSash(k, x, ground * 0.53, 0.005, width, ground * 0.527)
      else k.box(x, ground * 0.53, 0.024, width, ground * 0.527, 0.073, 'sash:#e5decd')
      k.box(x, ground * 0.266, 0.048, width + 0.224, 0.117, 0.188, cream)
    }
  }
  if (floors > 1) upperWindows(k, plan, face, front || endReturn, ground)
}
