import type { Feature, Vec2 } from '../../geo'
import { plainSash } from '../blocks/sashWindow'
import { region } from '../../geo/region'
import { nearest, roadWidth } from '../streetPlan'
import type { Elevation } from '../blocks/types'
import type { Kit } from '../kit'
import type { StreetElevation } from './groundFloor'
import { entrancePath, type Pavement } from './housing'

// These are elevation estimates. In particular, a stair bay doesn't identify
// an address or a number of dwellings. Keep the survey's height and levels.
// Ceres, four park pavilions (2014), dark frames and glass balcony guards
// https://www.pollardthomasedwards.co.uk/what-we-do/index/ceres-cb1/
// https://www.pollardthomasedwards.co.uk/download/SUPERDENSITY_2015_download.pdf#page=54
// Eddington Lot 2, brick plinth, recessed piers and precast sills
// https://pmwhitlockltd.co.uk/lot-2-north-west-cambridge-development/
// Rubicon, glazed brick and warehouse grids, planning report §8 (2018)
// https://democracy.cambridge.gov.uk/documents/s45583/181195REM%20-%20Committee%20Report.pdf#page=23
// https://alisonbrooksarchitects.com/project/rubicon-eddington-cambridge/
// Petersfield Mansions, 1990s Art Deco revival, Kite appraisal (2014)
// https://www.greatercambridgeplanning.org/media/zjzh4vxb/the-kite-conservation-area-appraisal.pdf#page=41
// Staffordshire Street, Grafton daylight report, photograph 7.18 (2023)
// https://greatercambridgeplanning.org/media/al1b4arq/cd1019a-grafton-centre-redevelopment-daylight-sunlight-report-part-1.pdf#page=45
const ceres = new Set(['w260095384', 'w260097237', 'w260097238', 'w260097239'])
const keyWorker = new Set([
  'w501347103',
  'w1265651365',
  'w501347107',
  'w501347108',
  'w501347109',
  'w501347110',
  'w501347111',
  'w501347112',
])
const rubicon = new Set(['r16554690', 'w1215191861', 'w1215191862', 'w1215191863', 'w1215191864'])
const otherUses = new Set(['w135037199', 'w134799585', 'w1302851209'])
const frame = 'metal:#413f39',
  pale = 'stone:#e2d5bd',
  glass = 'glass:#526571'
const finishes = {
  park: 'brick:#c1947a',
  court: 'stock:#e7dac1',
  warehouse: 'brick:#b58675',
  deco: 'stock:#e4cdae',
  brick: 'brick:#c89c80',
  buff: 'stock:#dfcfb3',
  flats: 'stock:#d6c2aa',
}
// On these estates a separate mapped walk crosses the lawn in front of
// the block. Stop the flags there, not at the more distant carriageway.
// The Eddington cycleways explicitly allow people on foot.
const footways = new Map(
  region.roads
    .filter((f) => f.id === 'w501347183' || f.id === 'w814870694' || f.id === 'w670295261')
    .map((f) => [f.id, f])
)
function approach(id: string) {
  if (id === 'w501347110') return footways.get('w501347183')
  if (rubicon.has(id)) return footways.get('w814870694')
  if (id === 'w134555065') return footways.get('w670295261')
}

function walkEdge(way: Feature, face: Elevation, door: number): Pavement | undefined {
  if (way.tags.highway !== 'footway' && !['yes', 'designated'].includes(way.tags.foot)) return
  const x = face.x + door * Math.cos(face.yaw),
    z = face.z - door * Math.sin(face.yaw)
  let best = Infinity,
    edge: Pavement | undefined
  for (let i = 1; i < way.points.length; i++) {
    const p = way.points[i - 1],
      q = way.points[i],
      d = nearest(x, z, p, q)
    if (d < best) {
      edge = { p, q, edge: roadWidth(way) / 2 }
      best = d
    }
  }
  return edge
}

type Plan = {
  kind: keyof typeof finishes
  floors: number
  wall: string
  roofRise?: number
  walk?: Feature
  limit?: number
}

export function apartmentPlan(b: Feature, h: number, floors: number, front?: Vec2): Plan | undefined {
  const { id, tags: t, points } = b
  if (t.building !== 'apartments' && t.building !== 'residential') return
  if (floors < 2 || h / floors < 2.72 || h / floors > 4.4 || otherUses.has(id)) return
  if (points.length < 4 || (front && !points.includes(front))) return
  let kind: Plan['kind']
  if (ceres.has(id)) kind = 'park'
  else if (keyWorker.has(id)) kind = 'court'
  else if (rubicon.has(id)) kind = 'warehouse'
  else if (id === 'w134555065') kind = 'deco'
  else {
    // "Residential" can also mean a single cottage, hostel or college court.
    // Require an explicit level count and a substantial elevation in that set.
    if (t.building === 'residential') {
      if (Number(t['building:levels'] || 0) < 3 || (t.name && !/^Block [23][A-Z]$/.test(t.name))) return
      if (
        !points.some(([x, z], i) => {
          const [u, v] = points[(i + 1) % points.length]
          return Math.hypot(x - u, z - v) >= 14
        })
      )
        return
    }
    if (t['building:material'] && t['building:material'] !== 'brick') return
    if (t['building:material'] === 'brick' || id === 'w3987110' || id === 'w3987107') kind = 'brick'
    else if (t['roof:shape'] === 'flat' || floors >= 5) kind = 'flats'
    else kind = floors >= 3 ? 'brick' : 'buff'
  }
  const flat = kind === 'court' || kind === 'warehouse' || kind === 'park'
  // The measured gaps at Block 2G and Hilderstone House are 5.44 and
  // 4.89 m. Keep the shorter default for unidentified garden frontages.
  const limit = id === 'w501347110' || id === 'w3987110' ? 5.6 : undefined
  return {
    kind,
    floors,
    wall: finishes[kind],
    walk: approach(id),
    limit,
    roofRise: flat && !t['roof:shape'] ? 0 : undefined,
  }
}

// The shallow side lights, intercom and paired leaves sit behind the
// masonry reveals. Only the high canopy extends beyond the walking radius.
function entrance(k: Kit, x: number, w: number, trim: string) {
  const door = Math.min(1.62, w - 0.28)
  k.box(x, 1.25, 0.044, w, 2.5, 0.12, frame)
  k.box(x, 2.3, 0.11, w - 0.16, 0.24, 0.035, glass)
  for (const s of [-1, 1]) {
    k.box(x + s * (w / 2 + 0.077), 1.28, 0.089, 0.154, 2.56, 0.205, trim)
    const cx = x + (s * door) / 4
    k.box(cx, 1.09, 0.117, door / 2 - 0.032, 2.12, 0.058, 'metal:#384947')
    k.box(cx, 1.26, 0.151, door / 2 - 0.16, 1.59, 0.028, glass)
    k.box(cx, 0.97, 0.173, door / 2 - 0.13, 0.056, 0.031, frame)
    k.box(x + s * 0.105, 1.06, 0.197, 0.031, 0.49, 0.056, 'metal:#ccc0a3')
  }
  k.box(x + w / 2 - 0.088, 1.31, 0.134, 0.144, 0.37, 0.057, 'metal:#ac9e82')
  for (let i = 0; i < 4; i++) k.box(x + w / 2 - 0.088, 1.23 + i * 0.047, 0.17, 0.081, 0.021, 0.022, frame)
  k.box(x, 2.558, 0.33, w + 0.46, 0.148, 0.77, trim)
  k.box(x, 2.634, 0.334, w + 0.495, 0.052, 0.814, frame)
}

// Keep the landing lights aligned across the building. A canopy on the
// uphill side may need the first landing sill raised to clear its top.
function landings(k: Kit, x: number, w: number, pitch: number, floors: number, trim: string, step: number) {
  const span = w * 0.67
  const rise = Math.max(0, step + 2.68 - pitch)
  const panel = (floors - 1) * pitch - 0.1 - rise
  if (panel <= 0) return
  k.box(x, ((floors + 1) * pitch + rise) / 2 - 0.05, 0.027, span + 0.26, panel, 0.09, trim)
  for (let i = 1; i < floors; i++) {
    const lift = i === 1 ? rise : 0
    const y = (i + 0.45) * pitch + lift / 2
    const height = pitch - 0.59 - lift
    if (height < 0.4) continue
    k.box(x, y, 0.083, span, height, 0.062, glass)
    k.box(x, y, 0.124, 0.063, pitch - 0.53 - lift, 0.058, frame)
    k.box(x, y + 0.26, 0.128, span, 0.072, 0.053, frame)
    k.box(x, y - height / 2, 0.097, span + 0.22, 0.104, 0.238, pale)
  }
}

export function paintApartments(
  k: Kit,
  plan: Plan,
  face: StreetElevation,
  facade: boolean,
  pavement?: Pavement
) {
  const { w, h, ground } = face
  const { kind, floors } = plan
  const park = kind === 'park',
    court = kind === 'court',
    warehouse = kind === 'warehouse'
  const tall = park || court || warehouse || kind === 'flats'
  const deco = kind === 'deco'
  const trim = tall ? frame : pale
  const pitch = h / floors,
    bays = Math.max(1, Math.round(w / (tall ? 3.88 : 3.48))),
    bay = w / bays
  const entry = facade ? Math.floor(bays / 2) : -1
  const plinth = ground?.plinth ?? 0
  k.box(0, 0.145 + plinth / 2, 0.024, w, 0.31 - plinth, 0.114, court ? 'stock:#b3a186' : 'stone:#918372')
  k.box(0, h - 0.086, 0.021, w, 0.172, 0.227, trim)
  // Small returns keep the plinth and coping without an isolated sash.
  if (w < 2.41) return true
  if (deco || court) {
    for (let i = 1; i < floors; i++) k.box(0, i * pitch - 0.028, 0.056, w, 0.131, 0.233, pale)
    if (deco) k.box(0, h - 0.39, 0.056, w, 0.114, 0.199, pale)
  }
  for (let j = 0; j < bays; j++) {
    const x = (j + 0.5 - bays / 2) * bay
    if (j === entry) {
      const width = Math.min(2.35, bay - 0.56)
      const step = ground?.threshold(x) ?? 0
      if (step) {
        k.at(0, step, 0, 0, () => entrance(k, x, width, trim))
        k.box(x, step - 0.05, 0.11, width + 0.31, 0.16, 0.258, pale)
      } else entrance(k, x, width, trim)
      landings(k, x, width, pitch, floors, trim, step)
      const edge = plan.walk ? walkEdge(plan.walk, face, x) : pavement
      if (edge) entrancePath(k, edge, face.x, face.z, face.yaw, x, plan.limit)
      continue
    }
    const full = tall && (warehouse || j % 3 !== 1)
    const width = Math.min(full ? 2.58 : 2.05, bay * (full ? 0.7 : 0.56))
    if (court && j) k.box(x - bay / 2, (h + plinth) / 2, 0.05, 0.34, h - 0.32 - plinth, 0.155, 'stock:#e1c9a8')
    for (let level = 0; level < floors; level++) {
      const base = level * pitch + (full ? 0.39 : 0.84)
      const sill = !level && ground ? Math.max(base, ground.sill(x, width)) : base
      const top = (level + 1) * pitch - (tall ? 0.46 : 0.58)
      // Keep a low light above the uphill sill, without a transom below it.
      if (top - sill < 0.18) continue
      const y = (top + sill) / 2
      const detailed = facade || warehouse || park || court || deco
      if (detailed) k.box(x, y, 0.026, width + 0.185, top - sill + 0.175, 0.089, trim)
      if (face.joinery && !detailed && !tall) plainSash(k, x, y, 0.005, width, top - sill)
      else
        k.box(
          x,
          y,
          detailed ? 0.072 : 0.02,
          width,
          top - sill,
          0.046,
          tall || face.joinery ? 'glass:#6e8390' : 'lattice:#eee6d6'
        )
      k.box(x, sill - 0.065, 0.07, width + 0.291, 0.129, 0.227, tall && !court ? frame : pale)
      if (detailed) {
        k.box(x + (j % 2 ? 1 : -1) * width * 0.15, y, 0.113, 0.068, top - sill, 0.052, tall ? frame : '#e5dfd3')
        if ((warehouse || !tall) && top - sill > 0.5)
          k.box(x, top - 0.445, 0.121, width, 0.053, 0.052, warehouse ? frame : '#eee7d8')
        if (warehouse) k.box(x - width * 0.31 * (j % 2 ? 1 : -1), y, 0.113, 0.061, top - sill, 0.052, frame)
      }
      if (park && level && full) {
        const floor = level * pitch + 0.08
        k.box(x, floor, 0.564, width + 0.4, 0.152, 1.24, frame)
        k.box(x, floor + 0.59, 1.155, width + 0.31, 1.03, 0.05, 'glass:#809393')
        k.box(x, floor + 1.128, 1.156, width + 0.37, 0.06, 0.07, frame)
        for (const s of [-1, 1])
          k.box(x + s * (width / 2 + 0.151), floor + 0.61, 0.608, 0.056, 1.074, 1.112, 'glass:#809393')
      }
    }
  }
  return true
}
