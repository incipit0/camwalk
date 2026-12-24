import type { Feature } from '../../geo'
import type { Elevation } from '../blocks/types'
import type { Kit } from '../kit'
import { paintLibrary } from './rockRoad'
import { entrancePath, type Pavement } from './housing'
import type { StreetElevation } from './groundFloor'

// "yes" gives no building use. Use a named function only when the map
// actually supplies one. These hints select architecture, never destination
// names, tenants or entrances. No change to the shared survey tags.
export function namedUse(b: Feature) {
  const { building, name } = b.tags
  if (building !== 'yes' || !name) return b
  let use: string | undefined
  if (/\b(?:Church of |Greek Orthodox Church|Zion Church|Chapel$)/i.test(name)) use = 'church'
  else if (/\b(?:Dental (?:Care|Practice)|Surgery|Medical Practice|Care Home|Orthodontics)\b/i.test(name))
    use = 'hospital'
  else if (/\b(?:School|Nurseries|Sixth Form College)\b/i.test(name)) use = 'school'
  else if (/\b(?:Student Castle|Hostel|Student Accommodation)\b/i.test(name)) use = 'dormitory'
  else if (/\b(?:Pavilion|Scout and Guide Centre|Indoor Bowls Club)\b/i.test(name)) use = 'pavilion'
  else if (/\b(?:Hotel|Guest House|Hilton)\b/i.test(name)) use = 'hotel'
  else if (/\b(?:Depot|Recycling|Workshop|Self Store|Equipment Store|Storage Limited)\b/i.test(name))
    use = 'warehouse'
  else if (/\b(?:bakery|hairdressers|Londis|Halfords)\b/i.test(name)) use = 'retail'
  return use ? { ...b, tags: { ...b.tags, building: use } } : b
}

const utilities = new Set(['plant', 'service', 'toilets', 'hut', 'shed', 'outbuilding', 'cabin'])
const coping = 'stone:#d1c6af',
  iron = 'metal:#393e3c',
  pale = 'stone:#e5d8bb',
  panes = 'glass:#59727c'

// Use both plan size and thickness. The latter stays small on a long,
// narrow outbuilding even when its total area equals that of a house.
function measurements({ points }: Feature) {
  let twiceArea = 0,
    perimeter = 0,
    longest = 0
  for (const [i, [x, z]] of points.entries()) {
    const [u, v] = points[(i + 1) % points.length]
    const width = Math.hypot(u - x, v - z)
    twiceArea += x * v - z * u
    perimeter += width
    longest = Math.max(longest, width)
  }
  const area = Math.abs(twiceArea) / 2
  return {
    area,
    thickness: (2 * area) / perimeter,
    round: points.length >= 7 && longest < perimeter * 0.22 && 4 * Math.PI * area > 0.87 * perimeter ** 2,
  }
}

// For ordinary street ranges the district appraisals record gault and red
// stock brick, slate, pale dressings and small groups of paired lights.
// The grouping, heights and finishes of anonymous buildings are estimates.
// https://www.greatercambridgeplanning.org/media/wpuf0qxn/mill-road-conservation-area-appraisal.pdf#page=24
// https://www.greatercambridgeplanning.org/media/qr1e3jq4/west-cambridge-conservation-area-appraisal.pdf
function form(b: Feature) {
  const t = b.tags
  if (b.id === 'w171422730') return 'library'
  if (b.id === 'w1064072659') return 'locke'
  if (
    t.building === 'plant' ||
    t.building === 'service' ||
    /\b(?:Substation|Telephone Exchange|Signal Box)\b/i.test(t.name)
  )
    return 'plant'
  if (t.building === 'toilets') return 'toilets'
  if (t.building === 'cabin' || t.building === 'hut') return 'timber'
  if (t.building !== 'yes') return 'store'
  const { area, thickness, round } = measurements(b)
  if (round || t['roof:shape'] === 'cone') return 'drum'
  if (Number(t['building:levels']) >= 4 || t['roof:shape'] === 'flat') return 'frame'
  if (Number(t['building:levels']) <= 1 || !t['building:levels']) {
    if (area < 33 || thickness < 1.78) return 'store'
    if (area < 54 && !t.name) return 'low'
  }
  if (area > 720 && !b.holes?.length && !t['roof:shape']) return 'frame'
  if (area > 210 || b.holes?.length) return 'range'
  return 'street'
}

export function structurePlan(b: Feature) {
  const { tags: t } = b
  if (t.building !== 'yes' && !utilities.has(t.building)) return
  const kind = form(b)
  const [x, z] = b.points[0]
  const red = t['building:material'] === 'brick' || (x > 750 && z > 250 && x < 2450 && z < 1500)
  const single =
    kind === 'store' ||
    kind === 'toilets' ||
    kind === 'plant' ||
    kind === 'low' ||
    kind === 'timber' ||
    kind === 'library'
  const wall =
    kind === 'library'
      ? 'brick:#c4896e'
      : kind === 'locke'
        ? 'metal:#718375'
        : kind === 'timber'
          ? '#78614b'
          : kind === 'plant'
            ? 'brick:#b68b72'
            : red
              ? 'brick:#cd9678'
              : kind === 'range'
                ? 'stock:#d4c4aa'
                : 'stock:#e1d0b0'
  const storeys = single ? 1 : kind === 'range' || kind === 'frame' ? 3 : 2
  const eaves = t['building:levels']
    ? undefined
    : kind === 'library'
      ? 5.05
      : kind === 'store'
        ? 2.43
        : kind === 'plant'
          ? 2.93
          : kind === 'timber'
            ? 2.81
            : undefined
  const flat = kind === 'plant' || kind === 'frame' || kind === 'locke' || kind === 'library'
  const roofRise =
    t['roof:shape'] === 'flat'
      ? 0
      : t['roof:shape'] === 'cone'
        ? 2.24
        : !t['roof:shape'] && flat
          ? 0
          : single
            ? 0.82
            : kind === 'range'
              ? 2.12
              : 1.68
  return { kind, wall, storeys, eaves, roofRise, roof: roofRise === 0 ? 'metal:#7c7e78' : undefined }
}

type Plan = NonNullable<ReturnType<typeof structurePlan>>

function louvre(k: Kit, x: number, y: number, w: number, n: number) {
  k.box(x, y, 0.057, w, n * 0.098 + 0.084, 0.122, iron)
  for (let j = 0; j < n; j++)
    k.box(x, y + (j - (n - 1) / 2) * 0.098, 0.132, w - 0.085, 0.044, 0.06, 'metal:#656962', -0.24)
}

function service(k: Kit, kind: Plan['kind'], { w, h }: Elevation, front: boolean) {
  const plant = kind === 'plant',
    publicWC = kind === 'toilets'
  const dark = plant ? 'metal:#475450' : kind === 'timber' ? '#534638' : '#485850'
  k.box(0, h - 0.173, 0.07, w, 0.114, 0.148, dark)
  if (w < 1.14) return
  const door = front && w >= 1.65 && !publicWC
  if (door) {
    const width = Math.min(w - 0.43, plant ? 2.68 : 1.46),
      top = Math.min(2.33, h - 0.32)
    k.box(0, top / 2, 0.051, width + 0.173, top + 0.042, 0.122, iron)
    for (const side of [-1, 1]) {
      const x = side * width * 0.25
      k.box(x, top / 2, 0.123, width / 2 - 0.026, top - 0.061, 0.054, dark)
      if (plant) {
        for (const y of [top * 0.27, top * 0.74]) k.at(x, y, 0.096, 0, () => louvre(k, 0, 0, width * 0.38, 5))
      } else
        for (let j = -1; j <= 1; j++)
          k.box(x + j * width * 0.145, top / 2, 0.159, 0.021, top - 0.122, 0.027, iron)
      k.box(side * 0.085, top * 0.49, 0.177, 0.032, 0.24, 0.069, 'metal:#b0a692')
    }
    k.box(0, top + 0.08, 0.074, width + 0.32, 0.137, 0.237, coping)
    k.box(0, 0.036, 0.113, width + 0.15, 0.078, 0.225, 'stone:#968a77')
  }
  if (kind === 'timber') {
    for (let i = 1; i < w / 0.39; i++) {
      const x = -w / 2 + i * 0.39
      if (door && Math.abs(x) < 1) continue
      k.box(x, h / 2, 0.022, 0.042, h - 0.35, 0.056, dark)
    }
  }
  const n = Math.max(1, Math.floor(w / (publicWC ? 2.55 : 3.5)))
  for (let i = 0; i < n; i++) {
    const x = w * ((i + 0.5) / n - 0.5)
    if (door && Math.abs(x) < 2.07) continue
    if (publicWC && front && w / n > 1.58 && (i === 0 || i === n - 1)) {
      k.box(x, 1.086, 0.038, 1.21, 2.194, 0.119, iron)
      k.box(x, 1.049, 0.119, 1.072, 2.058, 0.063, dark)
      k.box(x + 0.389, 1.056, 0.18, 0.047, 0.226, 0.084, coping)
    } else if (plant || kind === 'store') louvre(k, x, h - 0.72, Math.min((w / n) * 0.54, 1.23), plant ? 6 : 3)
    else {
      const width = Math.min(1.76, (w / n) * 0.61)
      k.box(x, h - 0.823, 0.059, width, 0.63, 0.141, pale)
      k.box(x, h - 0.814, 0.136, width - 0.132, 0.474, 0.034, panes)
      k.box(x, h - 0.814, 0.165, 0.063, 0.474, 0.049, dark)
    }
  }
}

// Green-toned folded metal cladding, clear corner lights and a deep frame
// follow the 2021 North West Cambridge hotel. Module spacing is estimated.
// https://drmmstudio.com/project/turing-locke-hotel/
function frame(k: Kit, { w, h }: Elevation, floors: number, front: boolean, locke: boolean) {
  if (w < 1.47) return
  const n = Math.max(1, Math.round(w / (locke ? 3.55 : 4.08))),
    step = w / n,
    height = h / floors
  const trim = locke ? 'metal:#435749' : 'metal:#554d42',
    span = step * (locke ? 0.75 : 0.82)
  for (let l = 0; l < floors; l++) {
    const y = (l + 0.52) * height
    k.box(0, (l + 1) * height - 0.216, 0.058, w, 0.153, 0.159, locke ? 'metal:#91a38c' : coping)
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * step - w / 2,
        door = front && !l && i === Math.floor(n / 2) && height > 2.5
      const top = height * 0.846,
        base = door ? 0.048 : height * (locke ? 0.113 : 0.235),
        cy = l * height + (top + base) / 2
      k.box(x, cy, 0.064, span, top - base, 0.152, trim)
      k.box(x, cy, 0.136, span - 0.174, top - base - 0.181, 0.051, panes)
      k.box(x + (door ? 0 : span * 0.113), cy, 0.17, 0.081, top - base, 0.088, trim)
      if (locke || front) {
        k.box(x - span / 2 + 0.075, y, 0.121, 0.146, height * 0.931, 0.236, trim)
        k.box(x, l * height + top - 0.434, 0.189, span - 0.092, 0.054, 0.077, trim)
      }
      if (door) {
        for (const s of [-1, 1]) k.box(x + s * 0.108, 1.09, 0.231, 0.054, 0.681, 0.072, pale)
        k.box(x, top + 0.066, 0.192, span + 0.211, 0.115, 0.398, trim)
      }
    }
  }
}

function street(
  k: Kit,
  plan: Plan,
  face: StreetElevation,
  floors: number,
  front: boolean,
  pavement?: Pavement
) {
  const { w, h, ground } = face
  if (w < 1.82) return
  const range = plan.kind === 'range'
  const n = Math.max(1, Math.round(w / (range ? 3.83 : 3.13))),
    pitch = w / n,
    storey = h / floors
  const joinery = range ? '#4d514c' : '#f0e9d8'
  if (front) {
    k.box(0, h - 0.24, 0.086, w, 0.091, 0.228, iron)
    k.cyl(0.147 - w / 2, h / 2 - 0.116, 0.098, 0.049, 0.049, h - 0.211, iron, 6)
  }
  for (let i = 0; i < n; i++) {
    const x = (i + 0.5) * pitch - w / 2
    if (range && front && !(i % 3) && i) k.box(x - pitch / 2, h / 2, 0.06, 0.297, h - 0.155, 0.162, plan.wall)
    const door = front && i === Math.floor(n / 2) && storey >= 2.65
    const step = door && ground ? ground.threshold(x) : 0
    for (let l = 0; l < floors; l++) {
      const width = Math.min(range ? 2.25 : 1.74, pitch * (range ? 0.624 : 0.524))
      if (!l && door) {
        if (pavement) entrancePath(k, pavement, face.x, face.z, face.yaw, x)
        const dark = range ? '#453d35' : '#2f5049'
        const d = Math.min(range ? 1.652 : 1.107, pitch - 0.61)
        k.at(0, step, 0, 0, () => {
          k.box(x, 1.236, 0.042, d + 0.293, 2.482, 0.121, pale)
          k.box(x, 1.19, 0.127, d + 0.033, 2.39, 0.084, iron)
          k.box(x, 1.033, 0.171, d, 2.022, 0.05, dark)
          k.box(x, 2.209, 0.178, d - 0.091, 0.235, 0.034, panes)
          for (const s of [-1, 1]) {
            k.box(x + s * d * 0.225, 1.452, 0.204, d * 0.377, 0.766, 0.035, panes)
            k.box(x + s * d * 0.225, 0.531, 0.204, d * 0.377, 0.713, 0.033, '#424943')
          }
          k.box(x + d * 0.338, 0.993, 0.228, 0.114, 0.079, 0.081, 'metal:#bca97c')
          k.box(x, 2.493, 0.104, d + 0.452, 0.124, 0.26, coping)
        })
        continue
      }
      const centre = (l + 0.515) * storey,
        full = Math.min(2.01, storey * 0.535)
      const bottom = !l && ground ? ground.sill(x, width) : l === 1 && step > 0 ? step + 2.8 : 0
      const height = Math.min(full, centre + full / 2 - bottom)
      if (ground && height < 0.4) continue
      const y = centre + (full - height) / 2
      k.box(x, y, 0.034, width + 0.123, height + 0.116, 0.122, joinery)
      k.box(x, y, 0.101, width, height, 0.039, front || face.joinery ? panes : 'sash:#d8d4c4')
      k.box(x, y - height / 2 - 0.068, 0.082, width + 0.287, 0.133, 0.226, coping)
      if (!front && !face.joinery) continue
      k.box(x, y + height * 0.19, 0.137, width, 0.052, 0.063, joinery)
      if (!front) continue
      const divisions = range ? 3 : 2
      for (let j = 1; j < divisions; j++)
        k.box(x + (j / divisions - 0.5) * width, y, 0.136, 0.061, height, 0.063, joinery)
      k.box(x, y + height / 2 + 0.097, 0.071, width + 0.265, 0.144, 0.181, pale)
    }
  }
}

export function paintStructure(
  k: Kit,
  plan: Plan,
  face: StreetElevation,
  facade: boolean,
  floors: number,
  pavement?: Pavement
) {
  const { kind } = plan,
    { w, h } = face
  if (kind === 'library') return paintLibrary(k, face)
  const plinth = face.ground?.plinth ?? 0
  k.box(0, 0.143 + plinth / 2, 0.021, w, 0.305 - plinth, 0.12, 'stone:#948978')
  k.box(0, h - 0.061, 0.037, w, 0.152, 0.182, coping)
  switch (kind) {
    case 'store':
    case 'plant':
    case 'timber':
    case 'toilets':
      return service(k, kind, face, facade)
    case 'frame':
    case 'locke':
      return frame(k, face, floors, facade, kind === 'locke')
    case 'drum':
      for (let l = 0; l < floors; l++) {
        k.box(0, ((l + 1) * h) / floors - 0.28, 0.042, w, 0.135, 0.196, 'brick:#a27360')
        if (w > 0.54)
          k.box(
            0,
            ((l + 0.55) * h) / floors,
            0.041,
            Math.min(0.69, w * 0.46),
            Math.min(1.43, (h / floors) * 0.41),
            0.119,
            panes
          )
      }
      return
    default:
      return street(k, plan, face, floors, facade, pavement)
  }
}
