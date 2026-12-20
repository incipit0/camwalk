import { millGate, millPoint } from './punts'

type Vec2 = [number, number]

// Mill Lane, w165371914. The mapped way goes from the middle of the road
// to the landing. Leave turning room at each end. Allow a small offset on
// the straight flight for the north-east corner of the ticket office.
const road: Vec2 = [-102.21, 274.77]
const end: Vec2 = [-107.78, 271.78]
const dx = end[0] - road[0],
  dz = end[1] - road[1]
const len = Math.hypot(dx, dz),
  ux = dx / len,
  uz = dz / len
const centre = 0.44
const half = 0.8

// The road and freeboard constrain the total rise. The individual treads
// are estimates. See tools/terrain/README.md for measurements and dates.
const rise = 0.16
const tread = 0.3
const count = 8
const top = 2.75
const approach = 0.81
const bottom = top + count * tread

export function millStairPoint(s: number, t = 0): Vec2 {
  return [road[0] + s * ux - (centre + t) * uz, road[1] + s * uz + (centre + t) * ux]
}
const apron = millGate.height + count * rise
export const millStair = {
  road,
  end,
  half,
  top,
  bottom,
  rise,
  tread,
  count,
  apron,
  approach,
  entrance: millStairPoint(top - approach),
  turn: millStairPoint(bottom + 1.08),
}

export function millStairHeight(x: number, z: number, lead = 0) {
  const s = (x - road[0]) * ux + (z - road[1]) * uz
  if (s < top - lead - 1e-8 || s > bottom + 1e-8) return
  const t = (z - road[1]) * ux - (x - road[0]) * uz - centre
  if (Math.abs(t) > half + 1e-8) return
  return apron - (Math.max(0, s - top) * rise) / tread
}

// The landing and the counter share the new pontoons' freeboard. Keep
// the short crossing to the hire walk between its two side rails.
const foot = millStairPoint(bottom, -half)
const north = millStairPoint(bottom, half)
const east: Vec2 = [-106.92, 267.95]
const right = millGate.u + millGate.halfWidth
const left = millGate.u - millGate.halfWidth
const shore = millPoint(right, 2.35)
const endRail = millPoint(0, 0)
const corner: Vec2 = [-110.36, 273.82]
const hatch: Vec2 = [-108.94, corner[1]]
const back: Vec2 = [foot[0], corner[1]]
export const millQuay: Vec2[] = [
  foot,
  north,
  east,
  shore,
  millPoint(right, millGate.ramp),
  millPoint(left, millGate.ramp),
  millPoint(left, 0),
  endRail,
  corner,
  hatch,
  back,
]
export const millQueue: Vec2[] = [corner, [corner[0], 279.95], [hatch[0], 279.95], hatch]

// Keep the same fan for rendering, floor queries and collision. Each edge
// faces out from the turning space. The polygon is concave at the gate.
type Face = [Vec2, Vec2, Vec2]
function fan(points: Vec2[], centre: Vec2): Face[] {
  return points.map((a, i) => [a, points[(i + 1) % points.length], centre])
}
function side(x: number, z: number, a: Vec2, b: Vec2) {
  return (b[0] - a[0]) * (z - a[1]) - (b[1] - a[1]) * (x - a[0])
}
function onSurface(x: number, z: number, faces: Face[]) {
  for (const [a, b, c] of faces)
    if (side(x, z, a, b) <= 1e-8 && side(x, z, b, c) <= 1e-8 && side(x, z, c, a) <= 1e-8) return true
  return false
}
export const millQuayFaces = fan(millQuay, millStair.turn)
export function millQuayAt(x: number, z: number) {
  if (x < corner[0] || x > north[0] || z < shore[1] || z > millQueue[1][1]) return
  if (z >= corner[1] && x <= hatch[0]) return 'queue'
  if (onSurface(x, z, millQuayFaces)) return 'quay'
}

// The sett pavement spans the final metre of the grid above the bank.
// Keep the upper corners on dry survey lines. Follow the mitres at the
// road bend and the rise to cycle path w5236363 past the office.
const first = millStairPoint(top, half)
const last = millStairPoint(top, -half)
export const millOffice = { x: -107.02, z: 276.89, roofWidth: 3.048, roofDepth: 4.849, top: 2.967 }
export const millParapet = { width: 0.216, coping: 0.256, height: 0.57 }
const kiosk: Vec2 = [-105.32, corner[1]]
const rear: Vec2 = [kiosk[0], millQueue[1][1]]
const pond: Vec2 = [-107.42, 281]
export const millCheeks = [
  [shore, east, north, first],
  [last, foot, back],
]
const front: Vec2 = [-103.36, 267.24]
const forecourt: Vec2[] = [east, north, first, [-104, first[1]], [-104, 271], [-104, 269], front]
const spine: Vec2[] = [first, last, kiosk, [kiosk[0], 274], [kiosk[0], 275], [kiosk[0], 278], rear, pond]
export const millOfficeWall = [back, ...spine.slice(2)]
const roadEdge = ([, z]: Vec2): Vec2 => [-104, z]
export const millPavingEdge: Vec2[] = [front, [-104, 269], [-104, 271], ...spine.map(roadEdge), pond]
export const millPavement: Face[] = [
  [shore, east, front],
  [shore, front, [-108, front[1]]],
  ...fan(forecourt, [-105.53, 270]),
  [foot, back, kiosk],
  [foot, kiosk, last],
]
for (let i = 1; i < spine.length; i++) {
  const a = spine[i - 1],
    b = spine[i]
  millPavement.push([a, b, roadEdge(b)], [a, roadEdge(b), roadEdge(a)])
}

export function millPavingLevel(z: number) {
  // Match the raised verge at the back of the kerb. Its lift eases
  // from 8 to 4 cm towards Granta Place. Keep the joint just above it.
  if (z <= 274) return apron
  if (z < 275) return apron + (z - 274) * 0.024
  if (z < 278) return apron + (278 - z) * 0.008
  return apron + (z - 278) * 0.028 + Math.max(0, z - rear[1]) * 0.031
}
export function millPavingHeight(x: number, z: number) {
  if (x < -108 || x > front[0] || z < front[1] || z > pond[1]) return
  if (onSurface(x, z, millPavement)) return millPavingLevel(z)
}
