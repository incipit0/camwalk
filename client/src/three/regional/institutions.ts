import type { Feature, Vec2 } from '../../geo'
import { plainSash } from '../blocks/sashWindow'
import type { StreetElevation } from './groundFloor'
import type { Kit } from '../kit'

// These are elevation studies. The map still supplies every wall, courtyard,
// roof, level count and street side. Bay spacing, colour and door positions
// are estimates, including on the individually identified teaching blocks.
//
// Faculty of English, brown/pink terracotta and anodised shutters (2004)
// https://www.english.cam.ac.uk/alumni/newsletter/9westroad4.pdf
// https://www.alliesandmorrison.com/projects/faculty-of-english
// https://www.cambridge2000.com/cambridge2000/html/2004/PA0116512.html
// Raised Faculty and Austin Robinson, post-war Sidgwick teaching ranges
// https://www.em.admin.cam.ac.uk/what-we-do/developing-our-estate/sidgwick-site/overview
// Hauser Forum, shaded glazing and double-height café (2011)
// https://www.newsteelconstruction.com/wp/ssda-2011-the-hauser-forum-cambridge/
// https://wilkinsoneyre.com/projects/university-of-cambridge-hauser-forum
// James Dyson Building, brick and external solar shading (2016)
// https://www.nicholashare.co.uk/projects/view/james-dyson-building-cambridge
// https://cdn.nicholashare.co.uk/uploads/downloads/The-James-Dyson-Building-Dyson-Centre-for-Engineering-Design_University-of-Cambridge.pdf
const campuses = new Map<string, 'english' | 'dyson' | 'forum' | 'cafe' | 'sidgwick'>([
  ['w26378099', 'english'],
  ['w419502415', 'dyson'],
  ['w164365620', 'forum'],
  ['w116077923', 'cafe'],
  ['w26378136', 'sidgwick'],
  ['w164110937', 'sidgwick'],
  ['w164110938', 'sidgwick'],
  ['w26378137', 'sidgwick'],
  ['w132558143', 'sidgwick'],
  ['w132558227', 'sidgwick'],
])

// For ordinary ranges use local precedents, without attributing a date or
// architect to an unnamed block. Keep named halls, chapels, libraries, sports
// facilities and other specialised buildings on their existing treatment.
// West Cambridge conservation appraisal (2011), college houses on Grange Road
// https://www.greatercambridgeplanning.org/media/qr1e3jq4/west-cambridge-conservation-area-appraisal.pdf
// Ascham Road double classroom, glazed doors and multi-light windows (2016)
// https://historicengland.org.uk/listing/the-list/list-entry/1126001
function profile({ id, tags: t }: Feature) {
  const name = t.name ?? ''
  if (t.building === 'school') {
    if (
      !name ||
      /^(?:classroom|reception|sixth form centre|study centre|art block|music block|C \(Science\))$/i.test(name)
    )
      return 'classroom'
  } else if (t.building === 'university') {
    const site = campuses.get(id)
    if (site) return site
    if (!name) return 'college'
    if (name === 'classroom') return 'classroom'
  } else return
  if (
    /^(?:\d.*\b(?:Road|Street|Lane|Gardens|Place|Brookside)\b|.*\b(?:Hostel|Flats|Maisonettes)\b)/i.test(name)
  )
    return 'residence'
  if (/\bHouse(?: \(.*\))?$/.test(name) && !/\b(?:Coach|Summer|Broers) House/.test(name)) return 'residence'
}

export function institutionPlan(b: Feature, h: number, floors: number, front?: Vec2) {
  const kind = profile(b)
  if (
    !kind ||
    !Number.isInteger(floors) ||
    floors < 1 ||
    floors > 5 ||
    !(h / floors >= 2.8 && h / floors <= 4.6)
  )
    return
  const p = b.points
  if (p.length < 4 || (front && !p.includes(front))) return
  // Avoid turning short, unlabelled service buildings into classrooms.
  const minWidth = b.tags.name ? 4.5 : 7
  if (
    !p.some(([x, z], i) => {
      const [u, v] = p[(i + 1) % p.length]
      return Math.hypot(x - u, z - v) >= minWidth
    })
  )
    return
  const wall = {
    english: '#c49073',
    dyson: 'stock:#efe5d7',
    forum: 'metal:#b6bec0',
    cafe: 'metal:#929b9f',
    sidgwick: 'stone:#d9d4c6',
    college: undefined,
    classroom: 'brick:#d3ac92',
    residence: /Grange Road|West Road|Selwyn Gardens/.test(b.tags.name) ? 'brick:#d4a58c' : 'stock:#e2d1b5',
  }[kind]
  return { kind, floors, wall: b.tags['building:material'] ? undefined : wall }
}
type Plan = NonNullable<ReturnType<typeof institutionPlan>>
const bronze = 'metal:#424947',
  silver = 'metal:#bbbebc',
  light = 'stone:#d9cfbc',
  pane = 'glass:#35494f'

// One flat threshold on the street edge only. Keep ironmongery and the door
// surround inside the player radius, even on alley-facing entrances.
function entrance(k: Kit, x: number, bay: number, domestic: boolean, frame: string) {
  const w = Math.min(domestic ? 1.22 : 2.12, bay - 0.42)
  k.box(x, 1.25, 0.084, w, 2.5, 0.174, frame)
  k.box(x, 2.31, 0.178, w - 0.18, 0.25, 0.028, pane)
  k.box(x, 0.056, 0.104, w + 0.24, 0.112, 0.33, 'stone:#938f86')
  k.box(x, 2.57, 0.106, w + 0.35, 0.14, 0.38, domestic ? light : frame)
  if (domestic) {
    k.box(x, 1.1, 0.18, w - 0.2, 2, 0.04, '#344d4c')
    for (const side of [-1, 1]) {
      for (const y of [0.6, 1.6]) k.box(x + side * w * 0.19, y, 0.206, w * 0.29, 0.79, 0.036, '#405957')
    }
    k.box(x, 1.08, 0.23, 0.29, 0.06, 0.046, 'metal:#b1986a')
  } else {
    for (const side of [-1, 1]) {
      k.box(x + side * w * 0.24, 1.24, 0.172, w * 0.42, 1.72, 0.034, pane)
      k.box(x + side * 0.105, 1.13, 0.222, 0.036, 0.62, 0.068, silver)
    }
    k.box(x, 0.96, 0.193, w - 0.12, 0.07, 0.02, frame)
  }
}

function glazedRange(k: Kit, { kind, floors }: Plan, w: number, h: number, front: boolean) {
  const postwar = kind === 'sidgwick',
    forum = kind === 'forum',
    frame = postwar ? light : forum ? silver : bronze
  // The lower Hauser wing has a single double-height screen over two levels.
  const span = w - 0.48,
    rows = kind === 'cafe' ? 1 : floors,
    pitch = h / rows,
    bays = Math.max(1, Math.round(span / 3.3)),
    bay = span / bays
  for (let i = 0; i < rows; i++) {
    const bottom = i * pitch + (postwar ? 0.84 : 0.26),
      top = (i + 1) * pitch - (postwar ? 0.55 : 0.46)
    k.box(
      0,
      (bottom + top) / 2,
      0.023,
      span,
      top - bottom,
      0.068,
      forum || kind === 'cafe' ? 'glass:#728995' : pane
    )
    k.box(0, bottom, 0.058, span + 0.14, 0.11, 0.21, frame)
    k.box(0, top, 0.075, span + 0.14, 0.18, 0.24, frame)
    k.box(0, top - 0.55, 0.062, span, 0.065, 0.067, bronze)
    // Silver external shades stop at the projecting café. Its dark curtain
    // wall has clear glazing and a lighter soffit beneath the roof edge.
    if (forum) {
      for (let j = 0; j < 4; j++) k.box(0, top + 0.24 - j * 0.33, 0.194, span + 0.08, 0.073, 0.224, silver)
      k.box(0, top - 0.18, 0.081, span, 0.058, 0.08, i === rows - 1 ? '#a4492d' : '#bb873a')
    } else if (kind === 'cafe') {
      k.box(0, h - 0.202, 0.119, w, 0.096, 0.388, '#dedace')
      for (const y of [h * 0.35, h * 0.65]) k.box(0, y, 0.061, span, 0.078, 0.081, bronze)
    }
  }
  for (let i = 0; i <= bays * 2; i++) {
    const wide = i % 2 === 0
    k.box(
      -span / 2 + (i * bay) / 2,
      h / 2,
      wide ? 0.089 : 0.05,
      wide ? (postwar ? 0.23 : 0.11) : 0.052,
      h - 0.21,
      wide ? 0.192 : 0.073,
      wide ? frame : bronze
    )
  }
  if (front) {
    // The café covers the south half of the Forum's east wall.
    const door = Math.floor(bays * (kind === 'forum' ? 0.75 : 0.5))
    entrance(k, -span / 2 + bay * (door + 0.5), bay, false, bronze)
  }
}

export function paintInstitution(
  k: Kit,
  plan: Plan,
  { w, h, yaw, ground, joinery }: StreetElevation,
  facade: boolean
) {
  const { kind, floors } = plan
  const home = kind === 'residence',
    school = kind === 'classroom',
    terracotta = kind === 'english',
    traditional = home || kind === 'college'
  k.box(0, h - 0.095, 0.044, w, 0.19, 0.21, traditional ? light : bronze)
  if (w < 2.8) return true
  // The Fen Causeway end faces the street but is a closed solar screen.
  // The entrance is inside the department, across the opposite forecourt.
  if (kind === 'dyson' && Math.cos(yaw) > 0.9 && w > 12) {
    const span = 0.58 * w,
      x = w * 0.165,
      screen = h - 1.24
    k.box(x, h / 2, 0.03, span, screen, 0.08, pane)
    for (let i = 0; i <= 5; i++) k.box(x + span * (i / 5 - 0.5), h / 2, 0.07, 0.074, screen, 0.115, bronze)
    for (let i = 0; i <= 20; i++)
      k.box(x, 0.62 + (screen * i) / 20, 0.146, span + 0.08, i % 5 ? 0.094 : 0.216, 0.32, bronze)
    return true
  }
  if (!traditional && !school && !terracotta) {
    glazedRange(k, plan, w, h, facade)
    return true
  }
  const slope = traditional ? ground : undefined
  const plinth = slope?.plinth ?? 0
  k.box(0, 0.13 + plinth / 2, 0.028, w, 0.26 - plinth, 0.13, 'stone:#938b80')
  const bays = Math.max(1, Math.round(w / (school ? 4.35 : home ? 3.05 : 3.6))),
    bay = w / bays,
    pitch = h / floors,
    door = Math.floor(bays / 2)
  const step = facade && slope ? slope.threshold((door + 0.5) * bay - w / 2) : 0
  for (let i = 0; i < floors; i++) {
    const base = i * pitch,
      lower = base + (terracotta && !i ? 0.31 : school ? 0.72 : 0.87),
      top = base + pitch - (home && i ? 0.93 : 0.62)
    if (school) k.box(0, top + 0.106, 0.048, w, 0.15, 0.156, light)
    if (terracotta)
      for (let j = 1; j <= 16; j++) k.box(0, base + (pitch * j) / 17, 0.001, w, 0.014, 0.014, '#956c54')
    for (let j = 0; j < bays; j++) {
      const x = (j + 0.5) * bay - w / 2
      if (facade && i === 0 && j === door) {
        k.at(0, step, 0, 0, () =>
          entrance(k, x, bay, traditional, traditional ? light : school ? 'metal:#355953' : silver)
        )
        continue
      }
      const width = Math.min(bay - 0.48, home ? 1.32 : school ? 3.48 : terracotta ? bay * 0.65 : 2.04)
      const sill = Math.max(
        lower,
        !i && slope ? slope.sill(x, width) : i === 1 && j === door && step > 0 ? step + 2.78 : 0
      )
      if (slope && top - sill < 0.4) continue
      if (joinery && !terracotta) plainSash(k, x, (sill + top) / 2, 0.005, width, top - sill)
      else
        k.box(
          x,
          (sill + top) / 2,
          0.028,
          width,
          top - sill,
          0.086,
          home ? 'sash:#f4ecda' : terracotta ? pane : 'lattice:#efe6d0'
        )
      k.box(x, sill, 0.057, width + 0.18, 0.116, 0.234, terracotta ? silver : light)
      if (terracotta) {
        k.box(x + width * 0.4, (sill + top) / 2, 0.084, width * 0.22, top - sill, 0.116, silver)
        k.box(x, top, 0.132, width + 0.04, 0.11, 0.34, silver)
        k.box(x - width * 0.11, sill + 0.44, 0.071, width * 0.78, i ? 0.87 : 0.058, 0.052, silver)
      } else if (school || ((facade || joinery) && !home)) {
        k.box(x, (sill + top) / 2, 0.066, 0.091, top - sill, 0.098, light)
      } else if (facade) k.box(x, top + 0.07, 0.032, width + 0.22, 0.15, 0.148, 'brick:#c19077')
    }
  }
  return true
}
