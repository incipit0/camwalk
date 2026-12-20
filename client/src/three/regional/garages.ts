import type { Feature, Vec2 } from '../../geo'
import type { Elevation } from '../blocks/types'
import { type Kit, terrain } from '../kit'
import { length } from '../streetPlan'
import type { StreetElevation } from './groundFloor'
import { pathDepth, type Pavement } from './housing'

const coping = 'stone:#c7c1b3',
  frame = 'metal:#d6dfd6',
  steel = 'metal:#4c5759',
  glass = 'glass:#94b3ad'
const leaves = ['#465f5a', '#8e9b98', '#49576b', '#7c4540', '#d4d2c3']

// 25 May 2023, FOI 13107 §2. Grafton West's four half levels and
// Grafton East's ten become two and five full-height exterior bands.
// The southern parking wing is shown on Schedule 6, Plan 3. Its height
// is estimated from the adjoining east block. Other decks are estimates.
// https://www.cambridge.gov.uk/media/12401/foi-request-13107-car-park-weight-capacity.pdf#page=2
// https://www.cambridge.gov.uk/media/zsqd0yxl/public-off-street-parking-places-amendment-3.pdf#page=6
export function garagePlan(b: Feature, front?: Vec2) {
  const t = b.tags,
    use = t.building
  const kind = use === 'greenhouse' ? 'glasshouse' : use
  if (kind !== 'garage' && kind !== 'garages' && kind !== 'parking' && kind !== 'glasshouse') return
  const deck = kind === 'parking',
    glazed = kind === 'glasshouse',
    east = b.id === 'r546315' || b.id === 'w93900112'
  const levels = Number(t['building:levels'])
  const storeys = levels > 0 ? Math.max(1, Math.min(14, Math.round(levels))) : deck ? (east ? 5 : 2) : 1
  const eaves = deck ? 2.98 * (storeys - 1) + 1.09 : (glazed ? 2.32 : 2.49) * storeys
  // The Kite appraisal (January 2014, §4.5.2) describes flat garage
  // roofs on Mud Lane. Use this precedent where the roof is unrecorded.
  // https://democracy.cambridge.gov.uk/documents/s22224/Kite%2520Appendix%25202_CAA.pdf
  const flat = t['roof:shape'] === 'flat' || deck
  const roofRise = flat ? 0 : glazed ? 1.04 : t['roof:shape'] === 'gabled' ? 1.07 : 0
  const wall = glazed ? glass : deck || t['building:material'] === 'brick' ? 'brick:#bb8770' : 'stock:#d7c6a8'
  const roof = glazed ? glass : roofRise ? 'slate:#888680' : deck ? 'asphalt:#94908b' : '#8d8981'

  // A road can run down the side of a lock-up. Test the available depth
  // before adding a full vehicle door. Rows open along the long wall.
  const p = b.points
  const i = front ? p.indexOf(front) : -1
  let access = false
  if (front && i >= 0) {
    const end = p[(i + 1) % p.length],
      w = length(front, end)
    if (w >= 2.5) {
      const dx = (end[0] - front[0]) / w,
        dz = (end[1] - front[1]) / w
      const depth = Math.max(...p.map(([x, z]) => Math.abs((z - front[1]) * dx - (x - front[0]) * dz)))
      access = depth >= 3.95 && (kind !== 'garages' || w > depth * 0.79)
    }
  }
  return { kind, wall, roof, roofRise, storeys, eaves, access, seed: Number.parseInt(b.id.slice(1)) || 0 }
}
type Plan = NonNullable<ReturnType<typeof garagePlan>>
type Point = [number, number, number]

// Timber and glass ranges on masonry bases are a local precedent, not an
// identification of the Grove Lane or Northampton Street structures.
// Cambridgeshire Gardens Trust, May 2006, p.14.
// https://cambridgeshiregardenstrust.org.uk/wp-content/uploads/2019/11/cambridgeshire_gardens_trust_newsletter_2006_05.pdf#page=14
export function garageRoof(k: Kit, plan: Plan, b: Feature, h: number): boolean {
  if (plan.kind !== 'glasshouse' || !plan.roofRise || b.holes?.length || b.points.length !== 4) return false
  // Join the measured ends of each eave, preserving the slight taper of the
  // long house. A single ridge over an L or a court would bridge open air.
  const p = b.points
  const i = length(p[0], p[1]) >= length(p[1], p[2]) ? 0 : 1
  const [a, end, far, back] = [0, 1, 2, 3].map((j) => p[(i + j) % 4])
  const span = length(a, end)
  const dx = end[0] - a[0],
    dz = end[1] - a[1]
  const side = (x: Vec2, y: Vec2) => (dx * (y[1] - x[1]) - dz * (y[0] - x[0])) / span
  const left = side(a, back),
    right = side(end, far)
  if (!(span >= 1 && left * right > 0) || Math.min(Math.abs(left), Math.abs(right)) < 1) return false
  const [A, B, C, D] = (left < 0 ? [a, end, far, back] : [end, a, back, far]).map(([x, z]): Point => [x, h, z])
  const lerp = (u: Point, v: Point, t: number): Point => [
    u[0] + t * (v[0] - u[0]),
    u[1] + t * (v[1] - u[1]),
    u[2] + t * (v[2] - u[2]),
  ]
  const L = lerp(A, D, 0.5),
    R = lerp(B, C, 0.5)
  L[1] = R[1] = h + plan.roofRise
  k.tri(A, B, R, glass)
  k.tri(A, R, L, glass)
  k.tri(C, D, L, glass)
  k.tri(C, L, R, glass)
  k.tri(A, L, D, glass)
  k.tri(C, R, B, glass)
  k.rod(...L, ...R, 0.074, frame, 6)
  const bays = Math.max(1, Math.round(span / 1.19))
  for (let j = 0; j <= bays; j++) {
    const t = j / bays
    const apex = lerp(L, R, t)
    k.rod(...lerp(A, B, t), ...apex, 0.038, frame, 5)
    k.rod(...lerp(D, C, t), ...apex, 0.038, frame, 5)
  }
  return true
}

function glassWall(k: Kit, { w, h }: Elevation, facade: boolean) {
  const count = Math.max(1, Math.round(w / 1.19))
  k.box(0, 0.203, 0.019, w, 0.406, 0.128, 'brick:#b8846e')
  k.box(0, h - 0.046, 0.054, w, 0.105, 0.167, frame)
  if (w < 0.25 || h < 1) return
  for (const y of [0.439, h * 0.738]) k.box(0, y, 0.059, w, 0.066, 0.071, frame)
  for (let j = 0; j <= count; j++) k.box((w - 0.069) * (j / count - 0.5), h / 2, 0.056, 0.068, h, 0.099, frame)
  if (facade && w >= 2.25 && h > 2.1) {
    const x = count % 2 ? 0 : w / (2 * count)
    k.box(x, 1.038, 0.121, 1.072, 2.076, 0.074, frame)
    k.box(x, 1.211, 0.163, 0.918, 1.548, 0.041, 'glass:#749690')
    k.box(x + 0.397, 1.075, 0.206, 0.039, 0.219, 0.061, steel)
  }
}

function parking(k: Kit, plan: Plan, { w, h, ground }: StreetElevation, facade: boolean) {
  // The upper deck is open to the sky. End the solid shell at parapet
  // height and run a real guard rail over it. The open slots below use
  // deep shadow behind piers rather than cutting through the solid shell.
  const plinth = ground?.plinth ?? 0
  const count = Math.max(1, Math.round(w / 6.45)),
    bay = w / count,
    pitch = (h - 1.09) / Math.max(1, plan.storeys - 1)
  k.box(0, h - 0.09, 0.044, w, 0.18, 0.225, coping)
  k.box(0, h + 0.181, 0.022, w, 0.064, 0.072, steel)
  if (w < 0.41) return
  for (let j = 0; j <= 2 * count; j++)
    k.box((w - 0.083) * (j / (2 * count) - 0.5), h + 0.087, 0.022, 0.073, 0.231, 0.069, steel)
  if (w < 1.42 || pitch < 2) return
  for (let l = 0; l < plan.storeys - 1; l++) {
    const base = l * pitch
    k.box(0, base + pitch - 0.119, 0.047, w, 0.239, 0.254, coping)
    for (let i = 0; i < count; i++) {
      const x = (i + 0.5 - count / 2) * bay
      const portal = facade && !l && bay > 4.1 && i === Math.floor(count / 2)
      // Grafton West spans a three-metre rise. Keep its decks level,
      // letting uphill sills and downhill piers meet the same street.
      const bottom = portal ? plinth : !l && ground ? Math.max(0.94, ground.sill(x, bay - 0.32)) : 0.94,
        top = pitch - 0.244
      if (top - bottom < 0.4) continue
      k.box(x, base + (top + bottom) / 2, 0.021, bay - 0.32, top - bottom, 0.082, '#394045')
      k.box(x, base + top - 0.112, 0.063, bay - 0.32, 0.212, 0.07, '#262d32')
      if (portal) k.box(x, base + top - 0.084, 0.128, bay - 0.37, 0.102, 0.085, '#cbad62')
      else {
        k.box(x, base + bottom, 0.074, bay - 0.27, 0.139, 0.188, coping)
        k.box(x, base + bottom + 0.273, 0.093, bay - 0.27, 0.068, 0.067, steel)
      }
    }
  }
  for (let i = 0; i <= count; i++)
    k.box(
      (w - 0.227) * (i / count - 0.5),
      (h - 0.179 + plinth) / 2,
      0.087,
      0.227,
      h - 0.179 - plinth,
      0.218,
      plan.wall
    )
}

// Test both edges of each vehicle door. A skew wall needs a trapezoid to
// stop just under the mapped pavement, without covering the kerb or verge.
function apron(k: Kit, { x, z, yaw }: Elevation, pavement: Pavement, centre: number, width: number) {
  const left = centre - width / 2,
    right = centre + width / 2
  const span = (u: number) => pathDepth(pavement, x + u * Math.cos(yaw), z - u * Math.sin(yaw), yaw, 4)
  const near = span(left),
    far = span(right)
  if (!near || !far) return
  const a: Point = [left, -0.041, 0],
    b: Point = [right, -0.041, 0]
  const c: Point = [right, -0.041, far],
    d: Point = [left, -0.041, near]
  terrain(k, () => {
    k.tri(a, d, c, 'aggregate:#b9ad99')
    k.tri(a, c, b, 'aggregate:#b9ad99')
  })
}

export function paintGarage(k: Kit, plan: Plan, face: StreetElevation, facade: boolean, pavement?: Pavement) {
  const { w, h, ground } = face
  if (plan.kind === 'glasshouse') return glassWall(k, face, facade)
  if (plan.kind === 'parking') return parking(k, plan, face, facade && plan.access)
  k.box(0, h - 0.083, 0.044, w, 0.166, 0.189, coping)
  const plinth = ground?.plinth ?? 0
  k.box(0, 0.091 + plinth / 2, 0.022, w, 0.192 - plinth, 0.097, 'stone:#94887b')
  if (w < 1.1) return
  if (!facade || !plan.access || w < 2.5 || h < 2.22) {
    // The street can see a side wall or the back of a whole garage row.
    // Break up blind masonry with airbricks, buttresses and rainwater pipes.
    const count = Math.max(1, Math.round(w / 4.82))
    for (let i = 0; i < count; i++) {
      const x = (w * (i + 0.5)) / count - w / 2
      k.box(x, h - 0.55, 0.043, 0.536, 0.201, 0.089, '#574e44')
      for (const dy of [-0.05, 0.04]) k.box(x, h - 0.55 + dy, 0.089, 0.554, 0.03, 0.041, steel)
      if (i)
        k.box(
          (i * w) / count - w / 2,
          (h + plinth) / 2 - 0.09,
          0.051,
          0.264,
          h - 0.18 - plinth,
          0.21,
          plan.wall
        )
    }
    if (w > 3.2) k.box(0.172 - w / 2, (h + plinth) / 2 - 0.085, 0.102, 0.088, h - 0.17 - plinth, 0.113, steel)
    return
  }
  const count = Math.max(1, Math.floor(w / 2.73)),
    bay = w / count,
    width = Math.min(3.28, bay - 0.312),
    top = Math.min(h - 0.24, 2.17)
  for (let i = 0; i < count; i++) {
    const x = (i + 0.5 - count / 2) * bay
    if (pavement) apron(k, face, pavement, x, width + 0.247)
    const colour = leaves[(plan.seed + i) % leaves.length]
    // A row has one roof but each shutter opens onto its own apron.
    const bottom = ground?.threshold(x) ?? 0
    const height = top - bottom
    k.box(x, (top + plinth) / 2, 0.041, width + 0.162, top - plinth, 0.127, '#504c47')
    k.box(x, (top + bottom) / 2, 0.113, width, height - 0.123, 0.061, colour)
    k.box(x, top + 0.048, 0.093, width + 0.247, 0.105, 0.183, coping)
    for (let j = 1; j < 5; j++) k.box(x, bottom + (height * j) / 5, 0.147, width, 0.031, 0.023, steel)
    k.box(x, bottom + 0.922, 0.163, 0.139, 0.116, 0.044, steel)
    k.box(x, bottom + 0.922, 0.197, 0.238, 0.041, 0.048, frame)
  }
}
