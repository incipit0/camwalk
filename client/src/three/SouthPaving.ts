import { ShapeUtils, Vector2 } from 'three'
import { city, type Vec2, type Feature } from '../geo'
import universityCentre, { centrePiers, centreProjection, riverFacing } from './blocks/w27411570'
import { museumFlags } from './regional/fitzBoundary'
import { foundationLevel } from './foundations'
import { serviceGate, serviceYaw, gateSpan } from './blocks/dokettGate'
import { sections, type Row } from './MarketLanes'
import { benetPost } from './Wayfinding'
import { anchorSteps, bridgeSection, deckSteps, silverFlagsEdge, silverFootway } from './bridgeProfile'
import { absolute, rigid, type Kit } from './kit'
import { bicycle } from './furniture'
import {
  anchorPorch,
  anchorTerraces,
  dock,
  southPier,
  southPoint,
  southTreads,
  terrainHeight,
} from '@camwalk/shared'
import { facadeRing, gateAxis, gatePavement, length, yawOf } from './streetPlan'
import { grantaPlinth, southApron } from './southLanding'
import { chapelFlags, downingFurniture, downingStreet, sedgwickMargin } from './DowningStreet'
import { pembrokeStreet, pembrokeStreetFurniture } from './PembrokeStreet'

// Cross sections measured against mapped walls. Surface types, crossovers and
// side of the carriageway follow the street photographs in tools/streets/south.json.
// Street furniture below shares its placement with collision and walking
// route geometry via southFurniture.
type V = [number, number, number]
type Edge = (offset: number, y: number) => V
type Street = {
  width?: number
  widths?: ReadonlyMap<Vec2, number>
  left: number
  right: number
  asphalt?: string
  paving?: string
  treatment?:
    | 'mill'
    | 'benet'
    | 'conduit'
    | 'cycle'
    | 'place'
    | 'silver'
    | 'wheeler'
    | 'mary'
    | 'granta'
    | 'bull'
    | 'terrace'
  unlined?: boolean
}

const york = 'flags:#e2d4be',
  grey = 'flags:#c8c4b8',
  setts = 'setts:#af9d90',
  granite = 'stone:#b5aea5'
const roadPoints = (id: string) => city.roads.find((f) => f.id === id)!.points

// Bene't Street, between Spalding Hostel (w134519982) and w1095395396.
// The original bend puts both yellow lines under the hostel. Estimate a
// single lane with about 0.83 m for each footway at the pinch, widening
// back to the normal section by the service entrance. Keep both joins.
const benetBend: Vec2 = [96.2, -18.34]
const benetWidths = new Map<Vec2, number>([
  [roadPoints('w3993043')[0], 3.4],
  [benetBend, 3.4],
])

const silver: Street = {
  left: 2.25,
  right: 2.18,
  treatment: 'silver',
  paving: 'york:#d7cbb6',
  asphalt: 'asphalt:#a7a49e',
}

// Pembroke Street, west of Free School Lane. The 2016 appraisal (pp. 1–2)
// shows flags on both sides and a white cycle line along the college.
// The mapped centre passes within 2.3 m of 13 Pembroke Street (w149032864). Fit the
// bend between Botolph Court (r919869) and the college (w136601297,
// r1840656). Estimate 4.4 m between stones at the tightest point,
// with about a metre to each wall. Share the flared lane mouth so the
// kerb, markings and walking surface turn on the same mitres.
const freeSchoolTurn: Vec2 = [133.58, 171.82]
const pembrokeWidths = new Map<Vec2, number>([
  [[97.19, 201.4], 5.98],
  [[102.17, 197.88], 5.75],
  [[110.8, 192.15], 5.61],
  [[118.61, 186.22], 4.86],
  [[123.94, 181.82], 4.46],
  [freeSchoolTurn, 5.24],
])

const cycle: Street = { left: 3.64, right: 4.7, treatment: 'cycle', paving: grey }
// 17 Botolph Lane (also w149032864) faces the garage (w59609430) across
// just 4.43 m. Around its corner the Heycock Wing comes within 4.13 m.
// Taper the vehicle lane at both walls. Keep the mapped route through
// the junction and let the flagstones follow the same kerb as the feet.
const schoolBend: Vec2 = [125.96, 160.96]
const schoolPinch: Vec2 = [129.34, 166.16]
const workshop: V = [116.14, -0.008, 159.62]
const school: Street = {
  width: 3.44,
  left: 1.64,
  right: 2.23,
  paving: 'flags:#d2cdc4',
  asphalt: 'asphalt:#999792',
}
const botolph: Street = {
  width: 4.45,
  left: 2.77,
  right: 0.69,
  unlined: true,
  paving: grey,
  asphalt: 'asphalt:#b5a8a1',
}
// Inside Granta Place the library (w107708973) and substation (w1124327032)
// leave 3.47 m between walls. Estimate a taper from the wider entrance to
// a single 2.4 m lane at the cycle link. Shift only the rendered centre.
const [maryEntrance, maryLink] = roadPoints('w143722827')
const maryBend: Vec2 = [-68.88, 338.38]
const maryWest: Vec2 = [-61.48, 335.61]
const maryEast: Vec2 = [-54.97, 333.89]
const maryWidths = new Map<Vec2, number>([
  [maryEntrance, 4.12],
  [maryBend, 3.4],
  [maryWest, 3.4],
  [maryEast, 2.4],
])
// Granta Place w3993079. The kerbs of the full-width street pass inside
// w27411570 and behind rail w169783539. Estimate the narrower lane between
// them and follow the boat shed (w169783538) back to the mapped junction.
// Only the paving uses these centre points and widths. See s06 for the
// unlined approach at The Mill and the 2016 appraisal for the shed end.
// https://www.greatercambridgeplanning.org/media/s2poqswe/granta-place.pdf#page=1
const grantaWidths = new Map<Vec2, number>([
  [[-99.136, 287.602], 3.82],
  [[-97.323, 293.445], 2.98],
  [[-93.54, 303.22], 2.35],
  [[-89.19, 313.87], 2.18],
  [[-86.49, 322.47], 2.28],
  [[-84, 328.59], 2.48],
  [[-81.56, 334.4], 2.54],
])
const granta: Street = {
  width: 4.12,
  widths: grantaWidths,
  left: 3.06,
  right: 1.58,
  paving: york,
  treatment: 'granta',
  asphalt: 'asphalt:#999792',
}
const tennis: Street = {
  width: 5.25,
  left: 3.66,
  right: 2.35,
  paving: grey,
  asphalt: 'asphalt:#acaba8',
  unlined: true,
}
export const southRoad: Record<string, Street> = {
  w147493262: {
    width: 3.2,
    left: 3.2,
    right: 4.5,
    asphalt: 'flags:#cfc0ae',
    unlined: true,
    paving: 'flags:#ddd0b9',
  },
  w3993043: {
    width: 4.65,
    widths: benetWidths,
    left: 2.65,
    right: 2.75,
    asphalt: 'asphalt:#c0afa2',
    treatment: 'benet',
    unlined: true,
  },
  w3993059: { left: 2.37, right: 2.3, paving: york, treatment: 'wheeler' },
  // South Peas Hill. The mapped 14.4 m loading area would put the west
  // kerb against the Arts Theatre (w165500554). Estimate the flare from
  // the hostel corner and carry the Bene't and Wheeler returns around it.
  // The Guildhall side widens at St Edward's Passage (w5094872).
  w908373409: { left: 6.55, right: 2.75, paving: york },
  w55216749: { width: 9.4, left: 2.3, right: 2.75, paving: york },
  w3993063: {
    ...school,
    widths: new Map([
      [freeSchoolTurn, 4.42],
      [schoolPinch, 2.72],
      [schoolBend, 2.46],
    ]),
    unlined: true,
    asphalt: 'asphalt:#a7a8a7',
  },
  w365877271: school,
  freeSchoolParking: {
    width: 5.79,
    widths: new Map([[schoolBend, 2.86]]),
    left: 1.35,
    right: 2.64,
    unlined: true,
    paving: 'flags:#bdb8aa',
    asphalt: 'asphalt:#a7a8a7',
  },
  w40801389: botolph,
  schoolMouth: { ...botolph, width: 3.04, asphalt: 'asphalt:#a7a8a7' },
  w3993065: {
    widths: pembrokeWidths,
    left: 2.32,
    right: 4.45,
    paving: york,
    asphalt: 'asphalt:#bcb5ab',
    treatment: 'cycle',
  },
  w3993066: { ...cycle, treatment: undefined, asphalt: 'asphalt:#ababa9', unlined: true },
  w55217185: cycle,
  w1567465499: cycle,
  w147495405: { width: 4.54, left: 7.36, right: 2.79, paving: grey, treatment: 'place' },
  w143724342: { ...silver, width: 4.58 },
  w762083761: silver,
  w143469263: silver,
  w53662295: { ...silver, ...gatePavement },
  w143476477: {
    width: 4.61,
    left: 2.62,
    right: 2.19,
    paving: grey,
    asphalt: 'asphalt:#b7aca0',
    treatment: 'mill',
  },
  w762083762: { width: 4.46, left: 2.21, right: 2.77, paving: setts, treatment: 'mill' },
  w3993079: { ...granta, left: 1.69, asphalt: 'aggregate:#c7b69e', unlined: true },
  grantaCentre: { ...granta, unlined: true },
  grantaShed: granta,
  grantaBend: { ...granta, left: 2.26, right: 3.16 },
  w3993082: { left: 2.17, right: 0.44, treatment: 'mary', paving: grey },
  w143722827: {
    width: 2.4,
    widths: maryWidths,
    left: 1.44,
    right: 0.76,
    paving: grey,
    // Thin paired lines run to the bollards on both sides of the cycle link.
    treatment: 'mary',
  },
  w3993098: tennis,
  w1463083908: tennis,
  w157556181: {
    width: 5.05,
    left: 1.16,
    right: 3.88,
    unlined: true,
    paving: 'flags:#c8c1b3',
    asphalt: 'asphalt:#cdc3b4',
    treatment: 'terrace',
  },
  w3993069: {
    width: 6.55,
    left: 4.68,
    right: 5.86,
    paving: york,
    asphalt: 'asphalt:#a4abb1',
    treatment: 'bull',
    unlined: true,
  },
  w24448524: { left: 4.72, right: 4.42, paving: york, unlined: true, asphalt: 'asphalt:#adafae' },
  w3993100: { left: 3.08, right: 3.19, paving: york, asphalt: 'asphalt:#bab6ad', treatment: 'conduit' },
  w148215554: { width: 3.04, left: 1.45, right: 4.25, paving: grey, asphalt: 'asphalt:#afaca7' },
  w148215570: { width: 4.15, left: 1.81, right: 1.83, paving: grey },
}

// The south end has space for a row of parked cars beside the laboratories.
// Split the rendering profile only. Keep the original IDs and coordinates
// for route planning and the street atlas.
// https://www.geograph.org.uk/photo/3895492
// https://democracy.cambridge.gov.uk/documents/s17757/C%20CCC%20Cycle%20Parking%20Project%20Prelim%20Design%20FINAL.pdf#page=20
export function southSegments(f: Feature): Feature[] {
  if (f.id === 'w53662295') return [{ ...f, points: gateAxis }]
  if (f.id === 'w53662296') return []
  if (f.id === 'w3993079') {
    // The paired lines turn by the shed. Estimate their northern limit
    // at the end of the railing, leaving the approach from The Mill clear.
    const [pub, corner, bays, opening, shed, doors, bend] = grantaWidths.keys()
    return [
      { ...f, points: [...f.points.slice(0, 2), pub, corner] },
      { ...f, id: 'grantaCentre', points: [corner, bays, opening] },
      { ...f, id: 'grantaShed', points: [opening, shed, doors, bend] },
      { ...f, id: 'grantaBend', points: [bend, ...f.points.slice(3)] },
    ]
  }
  if (f.id === 'w143722827') return [{ ...f, points: [maryEntrance, maryBend, maryWest, maryEast, maryLink] }]
  const junction = schoolBend
  // Three open ends meet the measured, curved Corn Exchange junction.
  if (f.id === 'w3993059') return [{ ...f, points: f.points.slice(1) }]
  if (f.id === 'w42038439') return [{ ...f, points: [f.points[0], [158.67, -45.28]] }]
  if (f.id === 'w147493262') return [{ ...f, points: f.points.slice(0, 3) }]
  if (f.id === 'w3993065')
    return [{ ...f, points: [...f.points.slice(0, 2), ...pembrokeWidths.keys(), ...f.points.slice(4)] }]
  if (f.id === 'w3993063') return [{ ...f, points: [freeSchoolTurn, schoolPinch, junction] }]
  if (f.id === 'w365877271') {
    return [
      {
        ...f,
        id: 'freeSchoolParking',
        points: [
          junction,
          [120.8, 157.54],
          [117.82, 153.54],
          [116.25, 148.36],
          [113.36, 138.78],
          [108.91, 120.73],
          f.points[4],
        ],
      },
      { ...f, points: f.points.slice(4) },
    ]
  }
  const aligned = southAlignment(f, junction)
  if (f.id === 'w40801389')
    return [
      { ...aligned, id: 'schoolMouth', points: aligned.points.slice(0, 2) },
      { ...aligned, points: aligned.points.slice(1) },
    ]
  return [aligned]
}

// October 2024, looking east along the Webb's Court wall. The paired
// lines sweep into the pedestrian passage as the vehicle lane narrows.
const webbBend: Vec2 = [-86.67, 61.72],
  kingsEnd: Vec2 = [-73.27, 59.82]

function southAlignment(f: Feature, junction: Vec2): Feature {
  if (f.id === 'w3993043') return { ...f, points: [f.points[0], benetBend, ...f.points.slice(2)] }
  if (f.id === 'w148215554') return { ...f, points: [f.points[0], [-88.66, 64.05], webbBend, kingsEnd] }
  // The way hugs the churchyard wall. Offset only the middle of the run,
  // leaving the two cross streets on their shared survey nodes.
  if (f.id === 'w40801389')
    return {
      ...f,
      points: [junction, f.points[1], [85.23, 177.47], [54.44, 186.41], [42.39, 189.88], f.points[2]],
    }
  if (f.id !== 'w3993098') return f
  return {
    ...f,
    points: f.points.flatMap(([x, z], i): Vec2[] => {
      if (i === 0 || z >= 280) return [[x, z]]
      if (z <= 167.2) return [[x + 1.16, z]]
      if (z <= 209) return [[x, z]]
      if (z === 246.81)
        return [
          [247.54, 217.1],
          [248.73, 221.55],
          [x + 1.98, z],
        ]
      return [[x + (z > 270 ? 1.56 : 1.98), z]]
    }),
  }
}

export const southWays = new Set([
  'w3993062', // Yorkstone approach at Bene't Street
  'w670071389',
  'w670071390',
  'w3993080', // Laundress Lane
  'w225253273',
  'w225253274',
  'w225253275',
  'w225253276',
  'w148215553', // Kings Lane
  'w1221429603', // Both bridge footways follow the raised Silver Street deck.
  'w1488651185',
])

function panel(k: Kit, a: V, b: V, c: V, d: V, mat: string, u: number, v: number, w: number, h: number) {
  const l: Vec2 = [u, v],
    r: Vec2 = [u + w, v],
    p: Vec2 = [u + w, v + h],
    q: Vec2 = [u, v + h]
  k.tri(a, b, c, mat, [l, r, p])
  k.tri(a, c, d, mat, [l, p, q])
}

// Neighbouring arms share the same corner function. Hold only the first
// trimmed end until its adjoining street supplies the other tangent.
const kerbReturns = new WeakMap<Edge, Edge>()
function roundCorner(k: Kit, corner: Edge, from: Edge, to: Edge, radius: number, lane: boolean) {
  const point =
    (i: number): Edge =>
    (n, y) => {
      const a = from(n, y),
        c = corner(n, y),
        b = to(n, y)
      const t = i / 10,
        s = 1 - t
      return [a[0] * s * s + 2 * c[0] * t * s + b[0] * t * t, y, a[2] * s * s + 2 * c[2] * t * s + b[2] * t * t]
    }
  for (let i = 0; i < 10; i++) {
    const a = point(i),
      b = point(i + 1)
    const strip = (lo: number, hi: number, y: number, m: string, z = y) =>
      panel(k, a(lo, y), a(hi, z), b(hi, z), b(lo, y), m, lo, i * 0.22, hi - lo, 0.22)
    k.tri(corner(0, -0.008), a(0, -0.008), b(0, -0.008), lane ? 'asphalt:#a7a8a7' : 'asphalt:#bab6ad')
    strip(-0.21, -0.065, -0.003, '#57534d')
    strip(-0.065, -0.065, -0.009, granite, 0.029)
    strip(-0.065, -0.048, 0.029, granite, 0.046)
    strip(-0.048, 0.135, 0.046, granite)
    strip(0.135, 0.135, 0.046, granite, -0.086)
    k.tri(
      a(0.135, 0.043),
      b(0.135, 0.043),
      corner(radius, lane ? 0.032 : 0.039),
      lane ? 'aggregate:#b6aea3' : york
    )
    if (lane) for (const v of [0.24, 0.395]) strip(-v - 0.032, -v + 0.032, 0.001, 'marking:#caad74')
    else for (const v of [0.31, 0.445]) strip(-v - 0.025, -v + 0.025, 0.001, 'marking:#d7b653')
  }
}

export function southKerb(k: Kit, id: string, a: Edge, b: Edge, side: 1 | -1): [Edge, Edge] | null {
  if (id === 'w147495405' && side === 1 && a(0, 0)[2] < 90) {
    sedgwickMargin(k, a, b)
    return null
  }
  if (id === 'freeSchoolParking' && side === -1 && Math.min(a(0, 0)[2], b(0, 0)[2]) > 149) {
    // The black workshop shutter opens directly onto the lane. There is
    // no raised pavement or kerb between it and the shallow channel.
    const p = a(0, -0.008),
      q = b(0, -0.008)
    k.tri(p, workshop, q, 'asphalt:#a7a8a7', [
      [p[0], p[2]],
      [workshop[0], workshop[2]],
      [q[0], q[2]],
    ])
    if (p[2] < 157) {
      k.tri(p, a(0.38, -0.008), workshop, 'asphalt:#a7a8a7')
      // Keep the channel along the wall of the workshop where the road
      // swings away to the east. Stop the lines before the shutter.
      const foot: Edge = (n, y) => [117.62 - 0.958 * n, y, 162.62 + 0.288 * n]
      panel(
        k,
        a(-0.136, -0.001),
        a(0.084, -0.001),
        foot(0.084, -0.001),
        foot(-0.136, -0.001),
        'asphalt:#75746f',
        0,
        0,
        0.22,
        8.1
      )
      const end: Edge = (n, y) => {
        const l = a(n, y),
          r = foot(n, y)
        return [l[0] + (r[0] - l[0]) * 0.39, y, l[2] + (r[2] - l[2]) * 0.39]
      }
      for (const v of [0.31, 0.445]) {
        const l = -v - 0.025,
          r = -v + 0.025
        panel(k, a(l, 0.001), a(r, 0.001), end(r, 0.001), end(l, 0.001), 'marking:#cbaa65', 0, 0, 0.05, 3.16)
      }
    }
    return null
  }
  if (id === 'w143722827' && side === 1 && a(0, 0)[0] < -70) {
    // Lower the return to the Granta Place apron. Cut the two paint
    // strokes square to the kerb so they stop at the same end as the flags.
    const [x, , z] = a(0, 0),
      [u, , v] = b(0, 0)
    const d = Math.hypot(u - x, v - z)
    const end: Edge = (s, y) =>
      s < -0.21 ? [x + (s * (z - v)) / d, y, z + (s * (u - x)) / d] : a(s, y > 0 ? y * 0.08 : y)
    return [end, b]
  }
  if (id === 'schoolMouth' && side === 1) {
    // End the north kerb against the corner of the workshop. Carry
    // the lowered asphalt from Free School Lane right up to its shutter.
    const [x, , z] = a(0, 0),
      [u, , v] = b(0, 0)
    const d = Math.hypot(u - x, v - z)
    const along = (117.95 - x) / (u - x)
    const end: Edge = (n, y) => [117.95 - (n * (v - z)) / d, y, z + along * (v - z) + (n * (u - x)) / d]
    panel(k, a(0, -0.008), end(0, -0.008), [117.21, -0.008, 163.18], workshop, 'asphalt:#a7a8a7', 0, 0, 5.7, 4)
    return [end, b]
  }
  // Round the corner at No. 17 and the four returns at Mill Lane.
  // Taper each cut into the flags to leave the building line unchanged.
  const lane = side === -1 && (id === 'schoolMouth' || id === 'w3993063')
  if (!lane && !['w3993100', 'w24448524', 'w143476477', 'w3993065'].includes(id)) return [a, b]
  const trim = (corner: Edge, other: Edge) => {
    const [x, , z] = corner(0, 0)
    if (lane ? length([x, z], schoolBend) > 2.4 : Math.hypot(x - 38.6, z - 231.39) > 5.4) return corner
    const radius = lane ? 1.84 : x < 38.6 ? 1.69 : 1.52
    const cut: Edge = (n, y) => {
      // The two walks have different widths. Land both back edges at
      // the same fan point inside the house to avoid a triangular hole.
      if (lane && n >= school.left) return corner(radius, y)
      const p = corner(n, y),
        q = other(n, y)
      const dx = q[0] - p[0],
        dz = q[2] - p[2]
      const f = Math.min(lane ? 0.48 : 0.35, Math.max(0, radius - n) / Math.hypot(dx, dz))
      return [p[0] + dx * f, y, p[2] + dz * f]
    }
    const adjacent = kerbReturns.get(corner)
    if (adjacent) {
      roundCorner(k, corner, adjacent, cut, radius, lane)
      kerbReturns.delete(corner)
    } else kerbReturns.set(corner, cut)
    return cut
  }
  return [trim(a, b), trim(b, a)]
}

// Across Hobson's Conduit at the museum the flags bridge the runnel.
// Project the covers onto both kerb sections at a mitre. Widths estimated
// from the 17 July 2024 panorama in client/public/panoramas/fitzwilliam.jpg.
function museumCovers(k: Kit, a: Edge, b: Edge, [x, z]: Vec2, [u, v]: Vec2, d: number) {
  function section(s: number) {
    const at: Edge = (n, h) => {
      const p = a(n, h),
        q = b(n, h)
      return [p[0] + ((q[0] - p[0]) * s) / d, h, p[2] + ((q[2] - p[2]) * s) / d]
    }
    return [at(0.135, 0.046), at(0.169, -0.038), at(0.497, -0.038), at(0.53, 0.045)] as const
  }
  for (const [cx, cz, half] of [
    [136.55, 376.09, 1.12],
    [161.17, 403.3, 1.25],
    [221.75, 468.8, 1.32],
  ]) {
    const centre = ((cx - x) * (u - x) + (cz - z) * (v - z)) / d
    const lo = Math.max(0, centre - half),
      hi = Math.min(d, centre + half)
    if (hi <= lo) continue
    const l = section(lo),
      r = section(hi)
    panel(k, l[0], l[3], r[3], r[0], grey, 0.135, lo - centre, 0.395, hi - lo)
    if (lo > 0) panel(k, ...l, granite, 0, 0, 0.084, 0.395)
    if (hi < d) panel(k, r[0], r[3], r[2], r[1], granite, 0, 0, 0.395, 0.084)
  }
}

// Apply verge profiles to the actual mitres of the road mesh. Independent
// rectangles at a side road would put paving on the driving lane.
// A single course wraps the south side of Botolph Lane and turns
// onto Free School Lane. Share the mitres and crossfall with the
// walking surface. The fine mortar joint only affects the colour.
function schoolFlags(k: Kit, a: Edge, b: Edge, far: number, d: number) {
  const count = Math.ceil(d / 0.73)
  function edge(t: number, back: boolean, rise: number): V {
    const offset = back ? far : 0.135
    const y = (back ? 0.032 : 0.043) + rise
    const p = a(offset, y),
      q = b(offset, y)
    return [p[0] + t * (q[0] - p[0]), y, p[2] + t * (q[2] - p[2])]
  }
  function stone(l: number, r: number, finish: string, rise = 0) {
    panel(
      k,
      edge(l, false, rise),
      edge(l, true, rise),
      edge(r, true, rise),
      edge(r, false, rise),
      finish,
      0,
      l * d,
      far - 0.135,
      (r - l) * d
    )
  }
  const fills = [
    'aggregate:#bdb5a9',
    'aggregate:#c7bdb1',
    'aggregate:#b2aca3',
    'aggregate:#c0b8ad',
    'aggregate:#b9b3ab',
  ]
  let prev = 0
  for (let i = 1; i <= count; i++) {
    const t = i === count ? 1 : (i + 0.11 * Math.sin(i * 3.81)) / count
    stone(prev, t, fills[i % fills.length])
    if (i < count) stone(t - 0.006 / d, t + 0.006 / d, '#3b352f', 0.0012)
    prev = t
  }
}

export function southVerge(k: Kit, road: Street, a: Edge, b: Edge, side: 1 | -1, liftA = 0, liftB = 0) {
  const start = a(0.135, 0),
    end = b(0.135, 0)
  const from: Vec2 = [start[0], start[2]],
    to: Vec2 = [end[0], end[2]]
  const d = length(from, to)
  if (d < 0.04) return
  // At Queens' the western footway opens across the front of the Lodge.
  // Carry the same flag courses up to the curved brick wall and hedge.
  const forecourt = road.treatment === 'silver' && side === -1 && start[0] < -156 && start[0] > -213
  const bullApron = road.treatment === 'bull' && side === 1 && Math.min(from[1], to[1]) < 80
  // Carry both sets of flags across the recess at the Heycock Wing (w131662301).
  const heycock =
    (road === southRoad.w3993063 && side === 1) ||
    (road === southRoad.w3993065 && side === -1 && length(to, freeSchoolTurn) < 4.5)
  const width = forecourt ? 6.12 : bullApron ? 8.32 : heycock ? 3.7 : side === 1 ? road.right : road.left
  const yaw = yawOf(from, to)
  const { treatment } = road
  // Limit flared paving at a tight turn and at very short kerb returns.
  const outside = (edge: Edge) => {
    const o = edge(0.135, 0),
      p = edge(width, 0)
    return 0.135 + (width - 0.135) * Math.min(1, (d * 0.8 + 0.3) / Math.hypot(p[0] - o[0], p[2] - o[2]))
  }
  const far = heycock ? width : Math.min(outside(a), outside(b))
  function band(i: number, j: number, y: number, material: string, y2 = y, s = 1) {
    panel(k, a(i, y), a(j, y2), b(j, y2), b(i, y), material, i * s, 0, (j - i) * s, d * s)
  }
  const level = 0.043
  let inner = 0.135
  if (road === tennis) {
    for (const v of [0.237, 0.349]) band(-v - 0.019, -v + 0.019, 0.001, 'marking:#cdb46b')
  }
  // Looking north at the St Catharine’s range, the east edge has a
  // shallow flint gutter below the raised flags. The west edge is plain.
  if (road === southRoad.w148215570 && side === 1 && from[1] > 107 && to[1] < 167 && far > 0.856) {
    band(inner, 0.704, 0.044, 'cobble:#817868', 0.041, 1.29)
    band(0.704, 0.723, 0.041, 'stone:#756a58', 0.093)
    band(0.723, 0.856, 0.093, 'stone:#c6baaa')
    band(0.856, far, 0.093, grey, 0.076)
    return
  }
  if (road === southRoad.w3993063 && side === 1) {
    for (const v of [0.31, 0.445]) band(-v - 0.025, -v + 0.025, 0.001, 'marking:#cbaa65')
  }
  if (road === southRoad.w24448524 && Math.max(from[1], to[1]) > 222) {
    // The pairs turn onto Trumpington, then end at the first white zigzag.
    const near = side > 0 ? a : b,
      far = side > 0 ? b : a
    const end: Edge = (n, y) => {
      const p = near(n, y),
        q = far(n, y)
      const t = Math.max(0, (p[2] - 227.23) / (p[2] - q[2]))
      return [p[0] + t * (q[0] - p[0]), y, p[2] + t * (q[2] - p[2])]
    }
    for (const v of [0.31, 0.445]) {
      const l = -v - 0.025,
        r = -v + 0.025
      panel(k, near(l, 0.001), near(r, 0.001), end(r, 0.001), end(l, 0.001), 'marking:#d7b653', 0, 0, 0.05, 1)
    }
  }
  if (treatment === 'benet' && Math.max(from[0], to[0]) > 21) {
    // The yellow restriction stops before the Corpus Clock junction.
    // On the north it turns slightly toward the bike stands outside No. 8.
    const chop = side > 0 && Math.min(from[0], to[0]) < 21
    for (const inset of [0.31, 0.445]) {
      if (!chop) {
        band(-inset - 0.024, -inset + 0.024, 0.001, 'marking:#d5b356')
        continue
      }
      const point = (t: number, edge: number): V => {
        const f = 0.89 * t,
          l = -inset + edge + 0.194 * Math.pow(Math.max(0, (t - 0.67) / 0.33), 2)
        const p = a(l, 0),
          q = b(l, 0)
        return [p[0] + f * (q[0] - p[0]), 0.001, p[2] + f * (q[2] - p[2])]
      }
      for (let i = 0; i < 10; i++) {
        const s = i / 10,
          t = (i + 1) / 10
        panel(
          k,
          point(s, -0.024),
          point(s, 0.024),
          point(t, 0.024),
          point(t, -0.024),
          'marking:#d5b356',
          0,
          s * d,
          0.048,
          d / 10
        )
      }
    }
  }
  if (road === southRoad.w148215554 && Math.max(from[0], to[0]) > -77) {
    if (side === 1) {
      // The low sandstone wall sits on a raised brown cobble margin.
      band(inner, 0.605, 0.046, 'cobble:#bc9f87', 0.06, 1.54)
      band(0.605, far, 0.06, grey)
      return
    }
    // A single flat course of ash-grey stone beneath the window sills.
    band(inner, 0.677, 0.044, 'aggregate:#aaa9a3')
    const count = Math.ceil(d / 0.784)
    for (let i = 1; i < count; i++)
      k.at(from[0], 0.046, from[1], yaw, () => k.box((i * d) / count, 0, 0.113, 0.008, 0.003, 0.225, '#625f5a'))
    return
  }
  if (road === southRoad.freeSchoolParking) {
    if (side === -1 || Math.max(from[1], to[1]) > 151) {
      for (const v of [0.31, 0.445]) band(-v - 0.025, -v + 0.025, 0.001, 'marking:#cbaa65')
    } else {
      // Dashed white line on the parking side, opposite the yellow pairs.
      const repeat = Math.max(1, Math.floor(d / 1.51))
      const point = (v: number, t: number): V => {
        const p = a(v, 0.001),
          q = b(v, 0.001)
        return [p[0] + (q[0] - p[0]) * t, 0.001, p[2] + (q[2] - p[2]) * t]
      }
      for (let i = 0; i < repeat; i++) {
        const l = i / repeat,
          r = (i + 0.36) / repeat
        panel(
          k,
          point(-1.951, l),
          point(-1.885, l),
          point(-1.885, r),
          point(-1.951, r),
          'marking:#d5cfbe',
          0,
          0,
          0.066,
          0.551
        )
      }
      if (from[1] > 144)
        panel(
          k,
          point(-1.95, 0),
          point(-0.246, 0),
          point(-0.246, 0.005),
          point(-1.95, 0.005),
          'marking:#d5cfbe',
          0,
          0,
          1.704,
          0.075
        )
    }
  }
  if (road === botolph || road === southRoad.schoolMouth || (road === southRoad.w3993063 && side < 0)) {
    if (road === southRoad.schoolMouth && side > 0) {
      // At the garage apron the kerb and lines end before the dropped edge.
      panel(k, a(-0.065, -0.008), a(-0.065, 0.046), a(far, 0.034), a(far, -0.008), granite, 0, 0, 0.05, far)
      const start: Edge = (u, y) => {
        const p = a(u, y),
          q = b(u, y)
        return [p[0] + (q[0] - p[0]) * 0.092, y, p[2] + (q[2] - p[2]) * 0.092]
      }
      for (const v of [0.24, 0.395]) {
        const l = -v - 0.032,
          r = -v + 0.032
        panel(k, start(l, 0.001), start(r, 0.001), b(r, 0.001), b(l, 0.001), 'marking:#caad74', 0, 0, 0.064, d)
      }
    } else for (const v of [0.24, 0.395]) band(-v - 0.032, -v + 0.032, 0.001, 'marking:#caad74')
    if (side < 0 && road !== botolph) {
      schoolFlags(k, a, b, far, d)
      return
    }
    // At Nos 5–7a each slab spans the narrow cottage pavement in one
    // piece. Clip each cross-joint to the actual surveyed kerb mitres.
    if (side === -1 && from[0] >= 52 && to[0] <= 87) {
      const boundary = (v: number, station: number): V => {
        const p = a(v, level),
          q = b(v, level)
        return [p[0] + (q[0] - p[0]) * station, level, p[2] + (q[2] - p[2]) * station]
      }
      const n = Math.ceil(d / 0.58),
        back = Math.min(1.61, far)
      band(inner, far, 0.035, 'aggregate:#837970')
      for (let i = 0; i < n; i++) {
        const start = (i + 0.008) / n,
          end = (i + 0.992) / n
        panel(
          k,
          boundary(inner, start),
          boundary(back, start),
          boundary(back, end),
          boundary(inner, end),
          ['aggregate:#cbbcad', 'aggregate:#bbafa5', 'aggregate:#bdb6ac'][i % 3],
          0,
          i * 0.58,
          1.45,
          0.58
        )
      }
      inner = far
    }
  }
  if (treatment === 'bull') {
    // The fine surface dressing continues from the Corpus Clock corner,
    // with a narrow worn inset. Stronger parking lines resume southwards.
    const parade = Math.min(from[1], to[1]) < 90
    if (bullApron) {
      // Widen the road only on the west side in front of the former
      // hotel. Keep the opposite college kerb fixed. The two shoulders
      // taper to the shared junctions, including the change in edge paint.
      // https://www.cambridge2000.com/cambridge2000/html/2011/P31949116e.html
      const inset = (z: number) => (z < 35 || z > 82 ? 0 : z < 64 ? 3.61 : 2.78)
      const west = inset(from[1]),
        east = inset(to[1])
      const along = (l: number, r: number, y: number, material: string, y2 = y) =>
        panel(k, a(west + l, y), a(west + r, y2), b(east + r, y2), b(east + l, y), material, l, 0, r - l, d)
      const surface = road.asphalt ?? 'asphalt:#a4abb1'
      // A shallow crown covers the standard inset. The shared edges are
      // evaluated at the same offset on adjoining mitres.
      band(-1.54, -0.31, -0.008, surface, 0.052)
      panel(
        k,
        a(-0.31, 0.052),
        a(west - 0.21, 0.052),
        b(east - 0.21, 0.052),
        b(-0.31, 0.052),
        surface,
        0,
        0,
        (west + east) / 2 + 0.1,
        d
      )
      along(-0.21, -0.065, 0.052, 'asphalt:#848481')
      along(-0.065, -0.047, 0.052, granite, 0.093)
      along(-0.047, 0.135, 0.093, granite)
      if (Math.max(from[1], to[1]) < 64) {
        for (const v of [0.31, 0.445]) along(-v - 0.023, -v + 0.023, 0.055, 'marking:#c5ae75')
      }
      panel(
        k,
        a(0.135 + west, 0.093),
        a(far, 0.054),
        b(far, 0.054),
        b(0.135 + east, 0.093),
        york,
        0,
        0,
        far - (west + east) / 2,
        d
      )
      return
    }
    if (parade) {
      // A single row of granite setts separates the Corpus Christi
      // kerb from the worn buff paint. The west side is plain asphalt.
      band(-0.264, -0.066, -0.002, 'asphalt:#676662')
      const count = Math.ceil(d / 0.231)
      const sett = (offset: number, t: number): V => {
        const p = a(offset, 0),
          q = b(offset, 0)
        return [p[0] + t * (q[0] - p[0]), 0, p[2] + t * (q[2] - p[2])]
      }
      for (let i = 0; i < count; i++) {
        const l = (i + 0.014) / count,
          r = (i + 0.986) / count
        const tint = ['#acaca8', '#c1bfb8', '#a6a7a5', '#b0aba8', '#b1b1b2'][(i * 3) % 5]
        panel(
          k,
          sett(-0.257, l),
          sett(-0.071, l),
          sett(-0.071, r),
          sett(-0.257, r),
          'aggregate:' + tint,
          i * 0.186,
          l * d,
          0.186,
          d / count
        )
      }
    }
    for (const inset of [0.31, 0.445]) {
      const paint = parade ? 'marking:#d3bf92' : 'marking:#d7b653'
      band(-inset - 0.023, -inset + 0.023, 0.001, paint)
    }
  }
  if (treatment === 'conduit') {
    // Hobson's Conduit runs south from the Mill Lane/Pembroke Street junction.
    // https://historicengland.org.uk/listing/the-list/list-entry/1408939
    const museum = side === -1 && from[1] > 374 && from[1] < 478
    band(0.135, 0.169, 0.046, granite, -0.038)
    band(0.169, 0.497, -0.038, museum ? 'stone:#64756e' : 'metal:#36413b')
    band(0.497, 0.53, -0.038, museum ? granite : 'stone:#78746b', 0.045)
    band(0.53, 0.645, 0.045, 'stone:#ada798', museum ? level : 0.045)
    inner = 0.645
    if (museum) museumCovers(k, a, b, from, to, d)
    else if (d > 4)
      for (let x = 2.54; x < d - 1; x += 6.6) {
        const left = a(0.38, 0),
          right = b(0.38, 0)
        k.box(
          left[0] + ((right[0] - left[0]) * x) / d,
          0.041,
          left[2] + ((right[2] - left[2]) * x) / d,
          0.88,
          0.02,
          0.54,
          'metal:#665f58',
          0,
          yaw
        )
      }
  }
  const base = forecourt ? 'york:#d7cbb6' : (road.paving ?? york)
  if (treatment === 'granta') {
    band(-0.216, -0.067, -0.001, 'asphalt:#766d61')
    if (side === 1) {
      band(0.136, 0.256, 0.043, 'grate:#4c4842')
      band(0.256, far, 0.042, 'setts:#b3a28f', 0.036, 1.287)
      inner = far
    }
  }
  const foot =
    treatment === 'benet' && side === 1
      ? 'pavers:#bd9d87'
      : treatment === 'mill' && side === -1 && from[0] > 18
        ? 'setts:#b5a797'
        : treatment === 'terrace' && side === 1
          ? 'asphalt:#978e82'
          : base
  if (treatment === 'place' && side === -1) {
    chapelFlags(k, a, b, far, foot)
  } else if (treatment === 'place' && side === 1 && far > 1.43) {
    band(inner, 0.44, level, grey)
    band(0.44, 0.61, level, 'stone:#9c907e', 0.13)
    band(0.61, far, 0.13, 'grass:#879056')
  } else if (
    side === -1 &&
    ((road === southRoad.w143476477 && from[0] < -96) ||
      road === southRoad.w762083762 ||
      (road === southRoad.w3993079 && to[1] < 278))
  ) {
    // The Mill w136330946. The short returns would otherwise clip the
    // footway well short of the pub. Match each back edge at the same
    // estimated point just inside its mapped wall. Keep the kerb fixed.
    const back = (p: V, edge: Edge, lift: number): V => {
      const y = 0.032 + lift * 0.73
      if (p[0] > -95 || p[2] > 279) return edge(far, y)
      if (p[2] < 272) return [-94.84, y, 277.02]
      if (p[2] < 273) return [-97.14, y, 277.64]
      if (p[2] < 276) return [-98.49, y, 277.98]
      return [-98.23, y, 278.58]
    }
    const l = back(start, a, liftA),
      r = back(end, b, liftB)
    const i = a(inner, level + liftA),
      j = b(inner, level + liftB)
    // Continue the sett courses parallel to the frontage, as in
    // mill-lane/north.jpg, then resume the pale flags on Granta Place.
    const surface = treatment === 'granta' ? york : setts
    const uv = ([x, , z]: V): Vec2 => [0.963 * x - 0.269 * z, 0.269 * x + 0.963 * z]
    const face = (a: V, b: V, c: V) => k.tri(a, b, c, surface, [uv(a), uv(b), uv(c)])
    face(i, l, r)
    face(i, r, j)
    if (treatment === 'granta') {
      // The long verge rejoins the wall five metres beyond this mitre.
      const corner: V = [-97.94, l[1], 279.54]
      face(l, corner, r)
      face(l, [-96.62, l[1], 284.125], corner)
    }
  } else if (far > inner && (liftA || liftB)) {
    // The upper courses follow the kerb down to each lowered crossing.
    // Keep the back edge closed where the flags run past a garden entrance.
    const backA = a(far, 0.032 + liftA * 0.73),
      backB = b(far, 0.032 + liftB * 0.73)
    const scale = foot === york ? 0.87 : 1
    panel(
      k,
      a(inner, level + liftA),
      backA,
      backB,
      b(inner, level + liftB),
      foot,
      inner * scale,
      0,
      (far - inner) * scale,
      d * scale
    )
    panel(k, backA, a(far, -0.086), b(far, -0.086), backB, granite, 0, 0, 0.15, d)
  } else if (far > inner) band(inner, far, level, foot, 0.032, foot === york ? 0.87 : 1)
  if (treatment === 'conduit' && side === -1) museumFlags(k, a(far, 0.032), b(far, 0.032), far, d, foot)
  if (treatment === 'mill') band(-0.237, -0.068, -0.001, 'flags:#aa9c8d', -0.001, 1.42)
  if (treatment === 'terrace') {
    // Very thin faded pairs visible beside the bins and along the wall.
    for (const v of [0.197, 0.303]) band(-v - 0.016, -v + 0.016, 0.001, 'marking:#cfb787')
    if (side === -1) band(-1.75, -1.717, -0.003, 'asphalt:#9d9386')
  }
  if (treatment === 'cycle' && side === 1 && d > 2) band(-1.34, -1.262, 0.002, 'marking:#eeeade')
  if (road === southRoad.w3993082 && side === 1 && d > 3) band(-1.03, -0.88, -0.004, 'asphalt:#99958d')
  if (treatment === 'silver' && start[0] < -122 && start[0] > -167 && d > 2)
    band(-0.224, -0.164, 0.002, 'marking:#ded9cb')
  // Break long kerb edges into granite lengths, with occasional grated drains.
  if (d < 1.1 || Math.min(from[1], to[1]) > 340) return
  k.at(from[0], 0, from[1], yaw, () => {
    function patch(x: number, y: number, z: number, w: number, h: number, material: string) {
      // Covers and stone joints follow the pavement. Road gullies stay low.
      if (y > 0.04) y += liftA + ((liftB - liftA) * x) / d
      const l = x - w / 2,
        r = x + w / 2,
        t = z - h / 2,
        b = z + h / 2
      panel(k, [l, y, t], [l, y, b], [r, y, b], [r, y, t], material, 0, 0, h, w)
    }
    const span = d / Math.ceil(d / 1.03)
    for (let i = 1; i < Math.ceil(d / 1.03); i++) patch(i * span, 0.048, -0.089, 0.008, 0.165, '#5b544d')
    // The Webb's Court return has a single gully and circular utility
    // covers on the carriageway rather than rectangular footway covers.
    if (road === southRoad.w148215554) return
    if (d > 6)
      for (let x = 2.12; x < d - 2; x += 14.6) {
        patch(x, 0.006, -0.298, 0.412, 0.22, 'metal:#3f3a37')
        patch(x, 0.008, -0.298, 0.358, 0.184, 'grate:#5d5851')
      }
    if (far - inner > 1.05 && d > 9 && treatment !== 'place') {
      // Access covers in the footway. Choose a stable station from the survey.
      const x = d * (0.42 + 0.19 * Math.sin(from[0] + from[1]))
      patch(x, 0.046, inner + 0.46, 0.651, 0.497, 'metal:#494843')
      patch(x, 0.049, inner + 0.46, 0.594, 0.438, 'metal:#706961')
      for (const s of [-1, 1]) patch(x + s * 0.235, 0.052, inner + 0.46, 0.037, 0.084, '#332d29')
    }
  })
}

const silverCrossing = city.bridges.find((f) => f.id === 'w13488289')
const silverSeats = [0.198, 0.402],
  seatInset = 0.662,
  cartStation = 0.717,
  cartInset = 0.829,
  silverBays = 6,
  silverPiers = Array.from({ length: silverBays - 1 }, (_, i) => (i + 1) / silverBays),
  stairReturn = -2 / deckSteps

// Keep the crown of the two-lane Silver Street crossing on exactly the
// twenty physical deck sections. The balusters follow the same camber.
function silverBridge(k: Kit) {
  const f = silverCrossing
  if (!f) return
  const { point, height, w, angle, approach } = bridgeSection(f)
  const span = length(f.points[0], f.points.at(-1)!)
  const { centre, half, kerb, flags } = silverFootway
  const pale = 'portland:#e6dece',
    worn = 'stone:#bfb6a5',
    cement = 'portland:#d8cdbb'
  for (let i = -approach; i < deckSteps + approach; i++) {
    const t = i / deckSteps,
      u = (i + 1) / deckSteps
    const ramp = t < 0 || u > 1
    function at(progress: number, v: number, dy: number): V {
      const [x, z] = point(progress, v)
      return [x, height(progress) + dy, z]
    }
    function band(a: number, b: number, dy: number, m: string, edge = dy, far = b) {
      panel(
        k,
        at(t, a, dy),
        at(t, b, edge),
        at(u, far, edge),
        at(u, a, dy),
        m,
        a,
        t * span,
        b - a,
        (u - t) * span
      )
    }
    // Carry the street's world-space asphalt through both approaches.
    const a = at(t, centre - half, 0.005),
      b = at(t, centre + half, 0.005),
      c = at(u, centre + half, 0.005),
      d = at(u, centre - half, 0.005)
    k.tri(a, b, c, 'asphalt:#a7a49e')
    k.tri(a, c, d, 'asphalt:#a7a49e')
    if (i > 3 && i < 19) band(-1.78, -1.631, 0.007, 'asphalt:#87847c')
    for (const s of [-1, 1]) {
      const x = centre + s * half
      band(x - 0.23 * s, x, 0.008, 'stone:#858079')
      band(x, x + 0.018 * s, 0.007, granite, kerb)
      band(x + 0.018 * s, x + 0.182 * s, kerb, granite)
      band(x + 0.182 * s, silverFlagsEdge(t, s), flags, 'york:#d7cbb6', flags, silverFlagsEdge(u, s))
      if (i < 6 || i >= 17)
        for (const inset of [0.27, 0.383])
          band(x - inset * s, x - (inset + 0.042) * s, 0.012, 'marking:#d7b660')
      // The south parapet continues to the stair rail. This short
      // return guards the otherwise open drop to the Anchor terrace.
      if (ramp && !(s < 0 && t >= stairReturn && u <= 0)) continue
      const [px, pz] = point(t, s * w),
        y = height(t),
        rise = height(u) - y,
        d = (u - t) * span
      k.at(px, y, pz, angle, () => {
        const tilt = Math.atan2(rise, d),
          l = Math.hypot(d, rise)
        for (const [y, h, width] of [
          [0.134, 0.191, 0.413],
          [0.246, 0.063, 0.427],
          [0.966, 0.157, 0.359],
          [1.077, 0.091, 0.433],
        ]) {
          k.box(
            d / 2,
            rise / 2 + y,
            0,
            l + 0.006,
            h,
            width,
            y > 0.99 ? pale : y < 0.22 ? worn : cement,
            0,
            0,
            tilt
          )
        }
      })
    }
    if (ramp) continue
    const zag = (t: number) => Math.abs(((t * 4) % 1) - 0.5) * 2
    // Split paint at both the slope stations and the turning points.
    const points = i % 5 === 2 ? [t, t + 0.025, u] : [t, u]
    for (let j = 1; j < points.length; j++) {
      const a = points[j - 1],
        b = points[j]
      for (const s of [-1, 0, 1]) {
        const q = (t: number) =>
          s ? centre + s * (half - 0.543 - 0.412 * zag(t)) : centre + 0.398 * (zag(t) - 0.5)
        panel(
          k,
          at(a, q(a) - 0.049, 0.016),
          at(a, q(a) + 0.049, 0.016),
          at(b, q(b) + 0.049, 0.016),
          at(b, q(b) - 0.049, 0.016),
          'marking:#e6e1d7',
          0,
          0,
          0.098,
          (b - a) * span
        )
      }
    }
  }
  // Six groups of four, with a half baluster engaged in each pier.
  // https://historicengland.org.uk/listing/the-list/list-entry/1409450
  for (const s of [-1, 1]) {
    for (const t of s < 0 ? [stairReturn, ...silverPiers] : silverPiers) {
      const [x, z] = point(t, s * w)
      k.at(x, height(t), z, angle, () => {
        k.box(0, 0.625, 0, 0.596, 1.161, 0.524, cement)
        k.box(0, 0.216, 0, 0.702, 0.332, 0.575, worn)
        k.box(0, 1.201, 0, 0.693, 0.127, 0.628, pale)
        k.box(0, 1.289, 0, 0.608, 0.078, 0.577, cement)
        k.box(0, 0.714, -s * 0.262, 0.382, 0.562, 0.025, worn)
      })
    }
    for (let j = s < 0 ? -1 : 0; j < silverBays; j++) {
      const start = j < 0 ? stairReturn : j / silverBays,
        end = (j + 1) / silverBays,
        count = j < 0 ? 2 : 4
      for (let n = 0; n <= count + 1; n++) {
        const t = start + 0.298 / span + ((end - start - 0.596 / span) * n) / (count + 1)
        const [x, z] = point(t, s * w),
          y = height(t)
        k.box(x, y + 0.317, z, 0.266, 0.087, 0.26, worn, 0, angle)
        k.cyl(x, y + 0.437, z, 0.138, 0.083, 0.164, cement, 10)
        k.cyl(x, y + 0.559, z, 0.105, 0.138, 0.084, cement, 10)
        k.cyl(x, y + 0.68, z, 0.069, 0.105, 0.164, cement, 10)
        k.cyl(x, y + 0.805, z, 0.123, 0.069, 0.094, cement, 10)
        k.box(x, y + 0.875, z, 0.229, 0.065, 0.255, pale, 0, angle)
      }
    }
  }
  for (const t of silverSeats) {
    const [x, z] = point(t, -w + seatInset)
    k.at(x, height(t) + flags, z, angle, () => {
      for (let j = -2; j <= 2; j++) k.box(0, 0.462, j * 0.095, 1.837, 0.046, 0.087, '#70553f')
      for (let j = 0; j < 4; j++)
        k.box(0, 0.584 + j * 0.096, -0.244 - j * 0.015, 1.837, 0.077, 0.042, '#785d44', -0.119)
      for (const s of [-1, 1]) {
        const u = s * 0.673
        const floor = height(t + u / span) - height(t)
        k.box(u, floor + 0.015, 0, 0.117, 0.042, 0.431, 'metal:#272927')
        for (const v of [-0.156, 0.146]) k.box(u, 0.191, v, 0.063, 0.594, 0.053, 'metal:#343732')
        k.box(u, 0.422, 0, 0.072, 0.082, 0.489, 'metal:#343732')
        k.rod(u, 0.411, -0.197, u, 0.912, -0.29, 0.033, 'metal:#343732')
        k.rod(u, 0.429, 0.162, u, 0.673, 0.162, 0.023, 'metal:#343732')
        k.rod(u, 0.673, 0.162, u, 0.673, -0.245, 0.023, 'metal:#343732')
      }
    })
  }
  const [x, z] = point(cartStation, -w + cartInset)
  k.at(x, height(cartStation) + flags + 0.005, z, angle, silverCart.bind(null, k))

  const { side, rise, run, foot } = anchorSteps
  const [sx, sz] = side(0, 0)
  const stairHalf = length(side(-1, 0), side(0, 0))
  const count = anchorSteps.treads,
    drop = rise - foot
  k.at(sx, foot, sz, angle, () => {
    // A flush landing bridges the parapet recess. Centre each tread on
    // the walkable slope so feet stay within half a riser of the stone.
    k.box(0, drop - 0.067, 0.056, 2 * stairHalf, 0.131, 0.116, worn)
    for (let i = 0; i < count; i++) {
      const y = drop * (1 - (i + 0.5) / count)
      k.box(0, y / 2 - 0.08, -(run * (i + 0.5)) / count, 2 * stairHalf, y + 0.16, run / count, worn)
      k.box(0, y - 0.018, -(run * (i + 1)) / count, 2 * stairHalf, 0.043, anchorSteps.nosing, pale)
    }
    for (const s of [-stairHalf, stairHalf]) {
      const rail = 'metal:#363733'
      for (const t of [0, 0.25, 0.5, 0.75, 1]) {
        const h = drop * (1 - t)
        k.rod(s, h - 0.1, -run * t, s, h + 0.95, -run * t, 0.038, rail)
      }
      k.rod(s, 0.95 + drop, 0, s, 0.95, -run, 0.039, rail)
    }
  })
}

function silverCart(k: Kit) {
  const ivory = '#f0e5ce',
    black = 'metal:#312d29',
    accent = '#a24335'
  k.box(0, 0.656, 0, 1.536, 0.667, 0.734, ivory)
  k.box(0, 0.999, 0, 1.652, 0.07, 0.807, 'metal:#b2aba1')
  for (const s of [-1, 1]) {
    k.cyl(-0.292, 0.327, 0.41 * s, 0.324, 0.324, 0.064, black, 24, Math.PI / 2)
    k.cyl(-0.292, 0.327, 0.445 * s, 0.258, 0.258, 0.034, ivory, 24, Math.PI / 2)
    k.cyl(-0.292, 0.327, 0.473 * s, 0.068, 0.068, 0.033, accent, 12, Math.PI / 2)
    k.box(0.661, 0.234, 0.24 * s, 0.057, 0.49, 0.049, black)
    k.rod(s * 0.694, 1, -0.25, s * 0.694, 2.075, -0.25, 0.022, black)
    k.sign(0, 0.792, 0.389 * s, 1.312, 0.254, 'ICE CREAM', ivory, '#a94034', s === 1 ? 0 : Math.PI, {
      height: 0.81,
      border: false,
      tracking: 0.058,
    })
  }
  for (let i = -5; i <= 5; i++)
    for (const s of [-1, 1]) {
      const tint = i % 2 ? accent : ivory
      k.box(i * 0.16, 2.146, 0.274 * s, 0.16, 0.041, 0.59, tint, s * 0.313)
      k.box(i * 0.16, 2.012, 0.548 * s, 0.16, 0.146, 0.036, tint)
    }
}

function footway(k: Kit, a: Vec2, b: Vec2, left: number, right: number, finish: string, y: number) {
  const d = length(a, b)
  k.at(a[0], y, a[1], yawOf(a, b), () => {
    panel(
      k,
      [-0.05, 0, -left],
      [-0.05, 0, right],
      [d + 0.05, 0, right],
      [d + 0.05, 0, -left],
      finish,
      0,
      0,
      left + right,
      d
    )
  })
}

const crossingCentre: Vec2 = [31.53, 215.08],
  crossingAngle = yawOf([28.87, 208.95], [38.6, 231.39]),
  lampStations = [-7.78, 10.46]
const downingAngle = yawOf([264.15, 109.36], [212.77, 129.98])
const downingCentre = localPoint([264.15, 109.36], downingAngle, 17.21, 0)
const museumWall: Vec2 = [260.75, 118.33]
const museumAngle = yawOf(museumWall, [234.14, 129.74])
const terraceStart: Vec2 = [208.49, 311.33],
  terraceAngle = yawOf(terraceStart, [236.56, 299.44]),
  binStations = [0.69, 1.29, 4.12, 4.76, 7.98, 8.55, 11.17, 15.42, 19.24, 19.88, 23.11]

// The crossing opposite the archaeology museum. Stations run west along
// the actual carriageway axis. The stop line is six metres beyond No. 28.
function downingCrossing(k: Kit) {
  k.at(downingCentre[0], 0, downingCentre[1], downingAngle, () => {
    const white = 'marking:#d2d0c6',
      pole = 'metal:#222629'
    const stripe = (x: number, z: number, u: number, v: number, w: number, mat = white) => {
      const a = w / 2
      panel(k, [x, 0, z - a], [x, 0, z + a], [u, 0, v + a], [u, 0, v - a], mat, 0, x, w, u - x)
    }
    for (const s of [-1, 1]) {
      const stop = 3.34 * s
      stripe(stop - 0.103, 1.4 * s, stop + 0.103, 1.4 * s, 2.77)
      for (let i = -5; i <= 5; i++) stripe(1.61 * s - 0.052, i * 0.5, 1.61 * s + 0.052, i * 0.5, 0.095)
      for (let i = 0; i < 8; i++) {
        const x = stop + 1.96 * s * i
        const shift = i % 2 ? 0.223 : -0.223
        for (const z of [-2.49, 0, 2.49]) stripe(x, z + shift, x + 1.96 * s, z - shift, 0.081)
      }
      // Continue edge and cycle markings only outside the controlled zone.
      for (const [x, u] of [
        [-35.987, -19.02],
        [19.02, 38.155],
      ]) {
        for (const z of [2.525, 2.66]) stripe(x, s * z, u, s * z, 0.049, 'marking:#c6ae6a')
        if (s === -1) stripe(x, -1.669, u, -1.669, 0.078)
      }
      k.at(0, 0, 0, s > 0 ? 0 : Math.PI, () => {
        // Faded red tactile flags and a short return to the push button.
        for (let i = -4; i < 4; i++)
          for (let j = 0; j < (i < 2 ? 2 : 4); j++) {
            const x = (i + 0.5) * 0.4,
              z = 3.31 + j * 0.4
            k.box(x, 0.043, z, 0.394, 0.014, 0.395, (i + j) % 3 ? 'aggregate:#b67f6d' : 'aggregate:#c49276')
            for (let p = -2; p <= 2; p++)
              for (let q = -2; q <= 2; q++)
                k.cyl(x + p * 0.078, 0.052, z + q * 0.078, 0.013, 0.019, 0.008, '#bf846d', 6)
          }
        k.cyl(1.826, 1.789, 3.464, 0.055, 0.072, 3.58, pole)
        k.box(1.826, 2.862, 3.464, 0.237, 1.127, 0.477, pole)
        for (const y of [2.525, 2.862, 3.199]) {
          k.cyl(1.638, y, 3.464, 0.137, 0.137, 0.166, '#171716', 12, 0, 0, Math.PI / 2)
          k.cyl(
            1.551,
            y,
            3.464,
            0.098,
            0.098,
            0.012,
            y < 2.7 ? 'light:#76e0bb' : '#343330',
            12,
            0,
            0,
            Math.PI / 2
          )
        }
        k.box(1.738, 1.236, 3.447, 0.19, 0.357, 0.154, '#ba963e')
        k.box(1.636, 1.236, 3.447, 0.023, 0.321, 0.131, pole)
      })
    }
    k.box(-3.185, 0.508, 3.781, 0.669, 0.957, 0.366, pole)
    k.box(-3.185, 1.003, 3.781, 0.695, 0.054, 0.391, 'metal:#333733')
    for (let j = 0; j < 6; j++) k.box(-3.185, 0.709 + 0.034 * j, 3.591, 0.532, 0.015, 0.018, '#111413')
  })
  // The shorter brick wall by the eastern window bank stops before the
  // museum door. The western length is part of the frontage model.
  k.at(museumWall[0], 0, museumWall[1], museumAngle, () => {
    k.box(12.72, 0.263, 1.154, 24.79, 0.485, 0.315, 'brick:#b69987')
    k.box(12.72, 0.556, 1.154, 24.85, 0.104, 0.394, 'stone:#bea792')
    for (const x of [0.47, 25]) k.box(x, 0.251, 0.521, 0.304, 0.491, 1.025, 'brick:#b69987')
  })
}

// Trumpington Street looking towards Mill Lane, Geograph 6829498.
// The push-button crossing sits just beyond the Pitt Building's arch.
function crossing(k: Kit) {
  const white = 'marking:#e9e6db'
  const pole = 'metal:#222629'
  k.at(crossingCentre[0], 0, crossingCentre[1], crossingAngle, () => {
    // North of the arch the street swings slightly to the east.
    function point(x: number, z: number): V {
      return [x, 0.001, z + Math.min(0, x + 6.68) * 0.09]
    }
    function strip(a: number, b: number, u: number, v: number, width = 0.087) {
      const h = width / 2
      const p = point(a, u - h),
        q = point(a, u + h),
        r = point(b, v + h),
        s = point(b, v - h)
      k.tri(p, q, r, white)
      k.tri(p, r, s, white)
    }
    for (const side of [-1, 1]) {
      const start = 3.34 * side
      for (const z of [-3.48, 0, 3.48]) {
        const offset = (i: number) => z + (i % 2 ? 0.242 : -0.242)
        const count = side === -1 ? 8 : 5
        for (let i = 0; i < count; i++) {
          const a = start + side * 1.96 * i
          strip(a, a + side * 1.96, offset(i), offset(i + 1))
        }
      }
      strip(start - 0.099, start + 0.099, side * 1.84, side * 1.84, 3.46)
      for (let z = -3.65; z < 3.9; z += 0.5) strip(side * 1.65 - 0.057, side * 1.65 + 0.057, z, z, 0.105)
      // Contrast paving and two signal poles set back from the carriageway.
      k.at(0, 0, 0, side === 1 ? 0 : Math.PI, () => {
        k.box(0, 0.041, 4.71, 3.19, 0.021, 1.48, 'pavers:#b88c7c')
        k.cyl(1.14, 1.69, 4.51, 0.057, 0.066, 3.36, pole)
        k.box(1.14, 2.87, 4.51, 0.226, 1.084, 0.448, 'metal:#c9ccc6')
        k.box(1.02, 2.87, 4.51, 0.09, 1.011, 0.391, pole)
        for (const y of [2.56, 2.87, 3.18]) {
          k.cyl(0.921, y, 4.51, 0.136, 0.136, 0.15, '#171716', 12, 0, 0, Math.PI / 2)
          k.cyl(
            0.846,
            y,
            4.51,
            0.091,
            0.091,
            0.012,
            y < 2.7 ? 'light:#87ffd5' : '#262522',
            12,
            0,
            0,
            Math.PI / 2
          )
        }
        k.box(1.14, 1.28, 4.41, 0.165, 0.282, 0.133, '#c49e4e')
        k.box(1.05, 1.28, 4.41, 0.019, 0.235, 0.098, pole)
      })
    }
    // Tall cylindrical streetlights along the stone frontage.
    for (const x of lampStations) {
      k.cyl(x, 2.61, 4.41, 0.093, 0.13, 5.23, 'metal:#76483b')
      k.cyl(x, 5.93, 4.41, 0.175, 0.175, 1.44, 'glass:#e1e5da')
      for (const y of [5.21, 6.65]) k.cyl(x, y, 4.41, 0.202, 0.202, 0.077, pole)
    }
  })
}

// Round off the ends between the two inner lane stations. The island's
// 1.06 m width is an estimate. Keep the same upstand as the outer kerbs.
function gateIsland(k: Kit) {
  const [, a, b] = gateAxis
  const d = length(a, b),
    dx = (b[0] - a[0]) / d,
    dz = (b[1] - a[1]) / d
  const at = (s: number, v: number, y: number): V => [a[0] + s * dx - v * dz, y, a[1] + s * dz + v * dx]
  const top = silverFootway.kerb
  const centre = at(d / 2, 0, top)
  const rim: Edge[] = []
  for (const end of [0, d]) {
    for (let i = 0; i <= 6; i++) {
      const angle = (Math.PI * i) / 6 + (end === 0 ? 0 : Math.PI)
      rim.push((r, y) => at(end - r * Math.sin(angle), -r * Math.cos(angle), y))
    }
  }
  let prev = rim.at(-1)!
  for (const next of rim) {
    function course(r: number, y: number, u: number, h: number) {
      k.tri(prev(r, y), next(r, y), next(u, h), granite)
      k.tri(prev(r, y), next(u, h), prev(u, h), granite)
    }
    course(0.53, -0.01, 0.53, top - 0.017)
    course(0.53, top - 0.017, 0.513, top)
    course(0.513, top, 0.34, top)
    k.tri(centre, prev(0.34, top), next(0.34, top), grey)
    prev = next
  }
}

function silverStreet(k: Kit) {
  gateIsland(k)
  // The broken centre marking on the narrower, eastern approach is quite
  // short. Keep the dash spacing continuous over changes of heading.
  const approach = city.roads.find((f) => f.id === 'w143724342')
  if (!approach) return
  let next = 6.61
  for (let i = 1; i < approach.points.length; i++) {
    const a = approach.points[i - 1],
      b = approach.points[i]
    const d = length(a, b)
    if (a[0] < -84) break
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      while (next < d) {
        const start = Math.max(next, 0),
          stop = Math.min(next + 1.94, d)
        if (stop > start)
          panel(
            k,
            [start, 0, -0.041],
            [start, 0, 0.041],
            [stop, 0, 0.041],
            [stop, 0, -0.041],
            'marking:#d4d3c9',
            0,
            start,
            0.082,
            stop - start
          )
        next += 5.97
      }
    })
    next -= d
    if (next > 5.97 - 1.94) next -= 5.97
  }
}

function laundress(k: Kit) {
  // The pedestrian cut-through has no painted lines. Exposed remnants of the
  // earlier narrow footway hug its western wall. Photo /photo/7362969 on Geograph.
  // Tuck the full lane width under the Silver Street flags at the bend.
  // Extending the rectangle to the kerb projects its west corner across
  // the gutter and both painted lines.
  const a: Vec2 = [-98.25, 266.87],
    b: Vec2 = [-114.32, 214.49]
  footway(k, a, b, 2.34, 2.44, 'asphalt:#baafa1', 0.011)
  k.at(a[0], 0, a[1], yawOf(a, b), () => {
    const d = length(a, b)
    // Carry the surface wall to wall across Mill Lane's sett strip.
    panel(
      k,
      [-0.47, 0.052, -2.44],
      [-0.47, 0.052, 2.31],
      [3.85, 0.05, 2.31],
      [3.85, 0.05, -2.44],
      'asphalt:#baafa1',
      0,
      0,
      3.43,
      3.85
    )
    panel(
      k,
      [3.85, 0.05, -2.44],
      [3.85, 0.05, 2.31],
      [4.9, 0.011, 2.31],
      [4.9, 0.019, -2.44],
      'asphalt:#baafa1',
      0,
      3.85,
      3.43,
      1.05
    )
    panel(
      k,
      [0.14, 0.019, -2.39],
      [0.14, 0.019, -1.114],
      [d, 0.019, -1.114],
      [d, 0.019, -2.39],
      grey,
      0,
      0,
      1.27,
      d
    )
    k.box(d / 2, 0.011, -1.084, d - 0.06, 0.028, 0.067, granite)
    // Dark repaired utility trench, narrow iron access plates.
    k.box(d / 2, 0.011, 0.29, d - 1, 0.008, 0.139, 'asphalt:#867d72')
    for (const x of [3.87, 21.2, 45.46]) k.box(x, 0.015, 0.29, 0.6, 0.013, 0.455, 'grate:#595553')
  })
  // The OSM overhead bridge is absent from building shells at street level.
  // Keep the entire clear width open under the glazed link.
  const start: Vec2 = [-101.4, 263.43],
    end: Vec2 = [-97.7, 262.92],
    span = length(start, end)
  const dark = 'metal:#272928'
  k.at(start[0], 4.48, start[1], yawOf(start, end), () => {
    k.box(span / 2, 0, 0, span + 0.25, 0.178, 1.43, dark)
    k.box(span / 2, 2.51, 0, span + 0.25, 0.18, 1.43, dark)
    k.box(span / 2, 1.27, 0, span + 0.1, 2.48, 1.21, 'glass:#819393')
    for (const s of [-1, 1]) {
      for (let i = 0; i <= 5; i++) k.box((span * i) / 5, 1.26, s * 0.63, 0.056, 2.45, 0.079, dark)
      k.box(span / 2, 0.94, s * 0.632, span, 0.044, 0.084, dark)
      k.rod(0, 0.09, s * 0.66, span, 2.426, s * 0.66, 0.026, dark)
      k.rod(0, 2.426, s * 0.66, span, 0.09, s * 0.66, 0.026, dark)
    }
  })
}

// Three narrow lanes are defined almost entirely by their boundary walls.
// Keep masonry on the surveyed collider lines, out of the walking clearance.
function laneEdges(k: Kit) {
  for (const f of city.walls) {
    if (f.id !== 'w136601348' && f.id !== 'w136601354' && f.id !== 'w149032868') continue
    const high = f.id === 'w149032868'
    const h = high ? 3.93 : 2.23
    for (let i = 1; i < f.points.length; i++) {
      const a = f.points[i - 1],
        b = f.points[i]
      const w = length(a, b)
      k.at(a[0], 0, a[1], yawOf(a, b), () => {
        k.box(w / 2, h / 2, 0, w + 0.12, h, 0.463, 'stock:#dac8a5')
        k.box(w / 2, 0.19, 0, w + 0.12, 0.38, 0.514, 'stock:#ac9980')
        k.box(w / 2, h + 0.038, 0, w + 0.14, 0.076, 0.52, 'stone:#a2977c')
        if (high)
          for (let x = 2.7; x < w - 0.2; x += 4.36) k.box(x, h / 2, 0, 0.41, h - 0.39, 0.676, 'stock:#c1b29a')
      })
    }
  }
  // Bins along the cottage frontage of Tennis Court Terrace.
  k.at(terraceStart[0], 0, terraceStart[1], terraceAngle, () => {
    for (const x of binStations) {
      k.box(x, 0.54, -0.49, 0.468, 0.85, 0.568, '#343734')
      k.box(x, 0.969, -0.496, 0.525, 0.094, 0.625, x % 2 > 1 ? '#303433' : '#314138')
      k.rod(x - 0.246, 0.895, -0.165, x + 0.246, 0.895, -0.165, 0.032, '#242824')
      for (const s of [-1, 1])
        k.cyl(x + s * 0.21, 0.125, -0.292, 0.09, 0.09, 0.05, '#232325', 8, 0, 0, Math.PI / 2)
    }
  })
  // Shrubs inside the two churchyard boundaries.
  function shrubs(a: Vec2, b: Vec2, z: number) {
    const d = length(a, b)
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      for (let x = 0.43; x < d - 0.2; x += 0.84) {
        const h = 1.27 + 0.35 * Math.sin(x / 2) + 0.225 * Math.cos(x * 2.5)
        k.ball(x, h, z, 0.87, h, 0.82, 'grass:#52753b')
        k.ball(x + 0.42, h * 0.98, z * 0.69, 0.64, h * 0.69, 0.55, 'grass:#617a43')
      }
    })
  }
  shrubs([66.99, 290.08], [28.11, 306.61], -1.1)
  shrubs([42.07, 187.64], [76.11, 177.66], -1.26)
  shrubs([197.1, 305.18], [205.36, 301.74], -0.47)
}

function schoolRepairs(k: Kit) {
  // The garage apron meets Botolph Lane at the start of the bend.
  // Irregular pale repairs span the turning area, not the flag footway.
  k.at(124.11, 0, 162.23, yawOf([124.11, 162.23], [119.75, 158.37]), () => {
    const patches = [
      [-2.38, -0.41, 0.84, 0.53],
      [-1.65, -0.29, 0.53, 0.39],
      [-0.71, 0.22, 1.21, 0.36],
      [0.47, 0.29, 0.93, 0.69],
      [0.64, -0.72, 1.06, 0.52],
      [1.19, -0.59, 0.35, 0.33],
      [2.18, -0.61, 0.79, 0.67],
      [3.54, 0.12, 1.86, 0.41],
      [4.98, -0.15, 0.71, 0.58],
    ]
    for (const [i, [x, z, w, d]] of patches.entries()) {
      const pt = (u: number, v: number): V => [x + u * w, -0.006 + i * 0.0004, z + v * d]
      const m = i % 2 ? 'asphalt:#bdbbb2' : 'asphalt:#bab9b6'
      panel(k, pt(-0.53, -0.45), pt(-0.48, 0.36), pt(0.49, 0.48), pt(0.53, -0.51), m, x, z, d, w)
    }
    k.box(1.091, -0.003, 0.074, 0.453, 0.011, 0.453, 'metal:#444445')
    k.box(1.091, 0.003, 0.074, 0.42, 0.005, 0.42, 'metal:#777976')
    for (const s of [-1, 1]) k.box(1.091 + s * 0.155, 0.006, 0.074, 0.025, 0.004, 0.068, '#333338')
    k.box(4.324, -0.004, -0.495, 0.54, 0.011, 0.398, 'metal:#484547')
    k.box(4.324, 0.003, -0.495, 0.495, 0.006, 0.351, 'grate:#6c6a63')
  })
}

function pembrokeSeam(k: Kit) {
  // An unpainted longitudinal repair on the approach to the crossroads.
  const start: Vec2 = [49.37, 250.33]
  k.at(start[0], 0, start[1], yawOf(start, [38.6, 231.39]), () => {
    const joints = [
      [0.17, -0.185, 0.081],
      [6.18, -0.109, 0.115],
      [6.5, -0.042, 0.124],
      [9.22, -0.038, 0.086],
      [12.43, 0.029, 0.107],
      [16.93, 0.017, 0.084],
      [22.2, 0.076, 0.093],
    ]
    for (let i = 1; i < joints.length; i++) {
      const [x, z, d] = joints[i - 1],
        [u, v, w] = joints[i]
      panel(
        k,
        [x, -0.004, z - d],
        [x, -0.004, z + d],
        [u, -0.004, v + w],
        [u, -0.004, v - w],
        'asphalt:#797775',
        0,
        x,
        d * 2,
        u - x
      )
      panel(
        k,
        [x, -0.002, z - d + 0.024],
        [x, -0.002, z + d - 0.018],
        [u, -0.002, v + w - 0.018],
        [u, -0.002, v - w + 0.024],
        'asphalt:#999790',
        0,
        x,
        d * 2,
        u - x
      )
    }
  })
}

// Service patches on the approach to 17 Mill Lane. The council photographs
// establish the sequence, with approximate stations along the road centreline.
// https://www.greatercambridgeplanning.org/media/1522/historic-core-appraisal-2016-mill-lane.pdf#page=3
function millRepairs(k: Kit) {
  // Blue no-through-road plate fixed beside the projecting Pitt pier.
  k.at(29.36, 0, 231.88, 1.97, () => {
    k.cyl(0, 1.51, 0, 0.039, 0.042, 3.006, 'metal:#686663')
    k.box(0, 2.647, 0, 0.613, 0.738, 0.069, 'metal:#c9c3b5')
    k.box(0, 2.647, 0.039, 0.576, 0.701, 0.017, 'enamel:#264077')
    k.box(0, 2.575, 0.053, 0.094, 0.441, 0.016, '#ecdcca')
    k.box(0, 2.829, 0.054, 0.312, 0.104, 0.019, '#cb3535')
  })
  const start: Vec2 = [33.59, 233.67]
  k.at(start[0], 0, start[1], yawOf(start, [19.82, 239.73]), () => {
    function patch(x: number, z: number, w: number, d: number, y: number, mat: string) {
      const l = x - w / 2,
        r = x + w / 2,
        f = z - d / 2,
        b = z + d / 2
      panel(k, [l, y, f], [l, y, b], [r, y, b], [r, y, f], mat, x, z, d, w)
    }
    const tar = 'asphalt:#8b8480'
    for (const [x, z, w, d] of [
      [6.29, 0.546, 10.63, 0.432],
      [15.63, 0.411, 8.11, 0.702],
      [24.63, 0.21, 9.89, 0.42],
    ]) {
      patch(x, z, w, d, -0.005, tar)
      patch(x, z, w - 0.047, d - 0.039, -0.004, 'asphalt:#aca19a')
    }
    for (const [x, z, w, d] of [
      [4.579, -0.361, 0.814, 0.642],
      [12.184, -0.569, 0.629, 0.49],
      [20.931, -0.983, 0.859, 0.59],
    ]) {
      patch(x, z, w + 0.623, d + 0.592, -0.003, 'asphalt:#a09a92')
      patch(x, z, w + 0.039, d + 0.041, -0.002, 'metal:#494849')
      patch(x, z, w, d, 0.001, 'grate:#989594')
      for (const i of [-1, 0, 1]) patch(x, z + d * i * 0.395, w - 0.013, 0.018, 0.003, 'metal:#504f4c')
    }
    patch(8.217, -0.129, 0.92, 1.12, -0.002, 'asphalt:#817b79')
    patch(15.427, -0.413, 0.449, 2.65, -0.001, 'asphalt:#8d8684')
  })
}

// Granta Place, between The Mill, the University Centre and the upper
// punt landing. The iron fence follows OSM way w169783539. See s06.
const [railStart, railEnd] = city.walls.find((w) => w.id === grantaPlinth.id)!.points
const railAngle = yawOf(railStart, railEnd)
const grantaBikes = [1.449, 7.927, 10.127, 16.041].map((x, i) => ({
  x,
  angle: Math.PI / 2 + 0.12 * Math.sin(i),
}))
const board: Vec2 = [-98.337, 283.283],
  boardAngle = -2.57

function grantaPlace(k: Kit) {
  const iron = 'metal:#272d2f',
    navy = '#163460',
    chalk = '#f5eddb'
  const l = length(railStart, railEnd)
  const level = (x: number, z: number) => terrainHeight(...localPoint(railStart, railAngle, x, z))
  function fixture(x: number, y: number, z: number, angle: number, paint: () => void) {
    rigid(k, y, () => k.at(x, 0, z, angle, paint))
  }
  k.at(railStart[0], 0, railStart[1], railAngle, () => {
    // Follow the bend in grade between the weir and the upper reach.
    // The cap, plinth and lower rail share the same end samples.
    const { spacing, width, base, top } = grantaPlinth
    const sill = top - 0.098
    for (let j = 0, n = Math.ceil(l / spacing); j < n; j++) {
      const x = (l * (j + 0.5)) / n
      k.box(x, (base + sill) / 2, 0, l / n, sill - base, width, 'stone:#a49e8f')
      k.box(x, top - 0.056, 0, l / n - 0.008, 0.112, width + 0.05, 'portland:#c7bba6')
      k.box(x, 0.629, 0, l / n, 0.054, 0.048, iron)
    }
    const count = Math.ceil(l / 0.42)
    for (let j = 0; j < count; j++) {
      const x = (j * l) / count
      k.box(x + l / (2 * count), 0.947, 0, 0.026, 0.967, 0.026, iron)
      if (j % 5 === 0) {
        k.box(x, 1, 0, 0.071, 1.084, 0.071, iron)
        k.cyl(x, 1.514, 0, 0.068, 0.056, 0.078, iron, 8)
        k.ball(x, 1.616, 0, 0.072, 0.088, 0.072, iron)
      }
    }
    // The white lettering faces the pub side of the road.
    fixture(4.754, level(4.754, -0.013), -0.013, Math.PI, () => {
      for (const s of [-1, 1]) {
        k.box(s * 1.764, 1.563, 0, 0.098, 2.674, 0.104, iron)
        k.cyl(s * 1.764, 2.983, 0, 0.012, 0.086, 0.243, iron, 8)
        k.rod(s * 1.768, 1.471, 0, s * 1.109, 2.119, 0, 0.027, iron)
      }
      const top = (u: number) => 3.235 - 0.174 * u * u
      for (let i = -12; i < 12; i++) {
        const left = 0.147 * i,
          right = 0.147 * (i + 1)
        k.tri([left, 2.128, 0.034], [right, 2.128, 0.034], [right, top(right), 0.034], navy)
        k.tri([left, 2.128, 0.034], [right, top(right), 0.034], [left, top(left), 0.034], navy)
        k.rod(left, top(left), 0.034, right, top(right), 0.034, 0.032, iron)
      }
      k.box(0, 2.124, 0, 3.542, 0.074, 0.105, iron)
      k.sign(0, 2.688, 0.045, 3.084, 0.346, 'SCUDAMORE’S', navy, chalk, 0, {
        border: false,
        height: 0.838,
        tracking: 0.071,
      })
      k.sign(0, 2.346, 0.045, 2.81, 0.298, 'BOATYARDS', navy, chalk, 0, {
        border: false,
        height: 0.808,
        tracking: 0.133,
      })
    })
    for (const [j, { x, angle }] of grantaBikes.entries())
      fixture(x, level(x, -0.402) + 0.054, -0.402, angle, () =>
        bicycle(k, ['#5d382d', '#2e4542', '#464347', '#2c343a'][j], j === 1)
      )
    // Worn patches on the buff approach and the single lane beyond.
    for (const [x, z, width, depth] of [
      [2.6, -2.135, 3.253, 0.884],
      [7.66, -3.676, 4.136, 0.733],
      [12.1, -2.456, 1.552, 0.644],
      [22.3, -2.064, 5.544, 0.413],
    ]) {
      const u = x - width / 2,
        r = x + width / 2
      panel(
        k,
        [u, 0.001, z],
        [u + 0.094, 0.001, z + depth],
        [r, 0.001, z + depth - 0.052],
        [r - 0.073, 0.001, z - 0.087],
        'asphalt:#a69986',
        u,
        z,
        width,
        depth
      )
    }
    k.box(4.121, 0.006, -3.849, 0.794, 0.014, 0.584, 'metal:#665e52')
    k.box(4.121, 0.017, -3.849, 0.715, 0.014, 0.491, 'grate:#5c554c')
  })
  // Chalk A-frame board on the flagstones at the pub door.
  fixture(board[0], terrainHeight(...board) + 0.044, board[1], boardAngle, () => {
    for (const s of [-1, 1]) {
      k.box(0, 0.623, 0.088 * s, 0.625, 0.894, 0.048, '#805a3c', -0.159 * s)
      for (const x of [-0.31, 0.31]) k.box(x, 0.541, 0.106 * s, 0.049, 1.124, 0.047, '#573820', -0.159 * s)
    }
    k.box(0, 0.59, 0.122, 0.568, 0.788, 0.025, '#263133', -0.159)
    k.sign(0, 0.842, 0.138, 0.523, 0.145, 'THE MILL', '#263133', chalk, 0, { height: 0.804, border: false })
    for (let i = 0; i < 7; i++)
      k.box(
        0,
        0.711 - i * 0.061,
        0.145 + i * 0.01,
        0.334 + 0.09 * Math.sin(4 * i),
        0.014,
        0.018,
        i === 3 ? '#ddc679' : chalk
      )
  })
  // The short link w1364617547 is stone. Continue the asphalt of
  // w1364617546 across the boatyard as far as the fence and shed.
  const tar = 'asphalt:#ada99f'
  const bank = southPoint(0, 0)
  const tail = southPoint(southPier.length, 0)
  const bend: Vec2 = [-101.4, 289.18]
  k.convexGround([[-106.78, 291.03], bank, railEnd, bend], 0.001, tar)
  k.convexGround([bank, tail, railEnd], 0.001, tar)
  // Beyond the tree, the mapped path clips the shed. Carry the
  // hardstanding through the actual gap along river edge w169783540.
  const corner: Vec2 = [-95.92, 324.64]
  const elbow: Vec2 = [-96.97, 328.54]
  const yardEnd: Vec2 = [-95.578, 347.61]
  k.convexGround([tail, corner, [-88.54, 321.91], railEnd], 0.001, tar)
  k.convexGround([tail, elbow, corner], 0.001, tar)
  k.convexGround([elbow, yardEnd, [-87.3, 347.32], corner], 0.001, tar)
  // Turn the exposed asphalt down to the rubble wall in groundBase.
  function quayEdge([x, z]: Vec2, [u, v]: Vec2) {
    k.groundWall([x, 0.001, z], [x, -0.04, z], [u, -0.04, v], [u, 0.001, v], tar)
  }
  quayEdge(tail, elbow)
  quayEdge(elbow, yardEnd)
  absolute(k, () => {
    southApron(([x, z], [u, v], [i, j], [m, n], low, high) => {
      const a: V = [x, low, z]
      const b: V = [u, low, v]
      const c: V = [i, high, j]
      const d: V = [m, high, n]
      k.tri(a, b, c, tar)
      k.tri(a, c, d, tar)
    })
    southStage(k, chalk)
  })
}

// Stone walls supporting the public house entrance and lower terrace.
// Use the same plan as the walkable quads at both ends of the stair.
function anchorTerrace(k: Kit) {
  k.at(dock.x, 0, dock.z, dock.yaw, () => {
    for (const p of anchorTerraces) {
      const { left, right, back, front, height: h } = p
      const a: V = [left, h, back(left)],
        b: V = [left, h, front(left)],
        c: V = [right, h, front(right)],
        d: V = [right, h, back(right)]
      const flags = p === anchorPorch ? 'york:#d7cbb6' : 'york:#b8aa95'
      k.tri(a, b, c, flags)
      k.tri(a, c, d, flags)
      for (const [u, v] of [
        [b, c],
        [c, d],
        [a, b],
      ]) {
        const low: V = [u[0], -0.08, u[2]],
          end: V = [v[0], -0.08, v[2]]
        k.tri(low, end, v, 'stone:#92826e')
        k.tri(low, v, u, 'stone:#92826e')
      }
    }
    const { left, right, back, front, height: h } = anchorPorch
    const iron = 'metal:#363936'
    for (let i = 0; i <= 14; i++) {
      const u = left + ((right - left) * i) / 14
      k.rod(u, h, front(u), u, h + 1, front(u), i % 7 ? 0.012 : 0.032, iron)
    }
    for (const y of [h + 0.14, h + 1]) {
      k.rod(left, y, front(left), right, y, front(right), 0.03, iron)
      k.rod(right, y, front(right), right, y, back(right), 0.03, iron)
    }
  })
}

function southStage(k: Kit, chalk: string) {
  // Keep all eight openings flush with the tarmac behind the timber.
  const { x, z, yaw, length: run, edge, back, height, angle } = southPier
  const timber = '#736253'
  k.at(x, 0, z, yaw, () => {
    k.box(run / 2, 0.048, (back + edge) / 2, run, 0.24, edge - back, timber)
    const plank = (edge - back) / 8
    for (let j = 0; j < 8; j++)
      k.box(run / 2, height - 0.028, back + (j + 0.5) * plank, run, 0.056, plank - 0.009, '#8b7562')
    for (const { left, tip, corner, right, depth } of southTreads) {
      // The steps taper between adjacent boats. Keep the posts in the
      // recesses so passengers can walk directly onto each bow.
      const surface = (a: number, b: number, t: number): V => [a + t * (b - a), height, edge + t * depth]
      const l = (t: number) => surface(left, tip, t)
      const r = (t: number) => surface(right, corner, t)
      for (let i = 0; i < 6; i++) {
        const start = i / 6,
          end = (i + 1) / 6
        const colour = i % 2 ? '#90775d' : '#a38a6b'
        k.tri(l(start), l(end), r(end), colour)
        k.tri(l(start), r(end), r(start), colour)
      }
      for (const [a, b] of [
        [l(0), l(1)],
        [l(1), r(1)],
        [r(1), r(0)],
      ]) {
        const floor: V = [a[0], -0.07, a[2]]
        k.tri(a, floor, b, timber)
        k.tri(b, floor, [b[0], -0.07, b[2]], timber)
      }
      k.box(
        (right + corner) / 2 - 0.046 * Math.sin(angle),
        height,
        edge + depth / 2 - 0.046 * Math.cos(angle),
        1.3,
        0.012,
        0.08,
        '#efbd61',
        0,
        angle
      )
      k.cyl(right + 0.08, 0.313, edge - 0.085, 0.071, 0.078, 0.719, '#51473e', 8)
      k.cyl(right + 0.08, 0.637, edge - 0.085, 0.074, 0.074, 0.113, chalk, 8)
    }
  })
}

// Use the same local X/Z axes as Kit.at. Heights in streetObstacles are
// absolute, including on the curved bridge. Adjacent circles follow long
// fixtures without blocking the pavement between them and the kerb.
function localPoint([x, z]: Vec2, angle: number, u: number, v: number): Vec2 {
  const s = Math.sin(angle),
    c = Math.cos(angle)
  return [x + u * c + v * s, z - u * s + v * c]
}

// October 2024 street views from 8 Bene't Street and 59 Trumpington.
// Follow the two surveyed planes of Taylor Library's stone plinth.
const libraryRails: Vec2[] = [
  [30.537, 19.08],
  [21.565, 22.552],
  [16.457, 24.952],
]
const librarySign: Vec2 = [16.14, 23.91]
const corpusPosts: Vec2[] = [45.294, 48.483, 51.761, 55.094].map((z) => [
  7.668 + (z - 51.44) * (z < 51.44 ? -0.0395 : 0.0151),
  z,
])
const corpusBikes: [number, number, number, string][] = [
  [25.723, 20.602, 1.91, '#314c4e'],
  [22.851, 21.714, -1.239, '#722f27'],
  [10.036, 53.741, 0.057, '#1e3237'],
  [10.001, 55.847, 3.07, '#9e9990'],
  [10.043, 57.718, -0.053, '#762826'],
  [9.981, 63.438, 3.229, '#2d484e'],
  [10.011, 65.681, 0.078, '#282727'],
]
function corpusFurniture(k: Kit) {
  const iron = 'metal:#292929',
    rim = 'metal:#494845'
  for (const [x, z] of corpusPosts) {
    k.cyl(x, 0.331, z, 0.069, 0.101, 0.599, iron, 14)
    for (const [y, r] of [
      [0.082, 0.121],
      [0.13, 0.109],
      [0.515, 0.084],
      [0.574, 0.09],
    ])
      k.cyl(x, y, z, r, r, 0.033, rim, 14)
    k.ball(x, 0.631, z, 0.079, 0.072, 0.079, iron)
  }
  for (let i = 1; i < libraryRails.length; i++) {
    const a = libraryRails[i - 1],
      b = libraryRails[i],
      w = length(a, b)
    k.at(a[0], 0, a[1], yawOf(a, b), () => {
      for (const y of [0.188, 0.913, 1.077]) k.box(w / 2, y, 0, w, 0.031, 0.049, iron)
      const n = Math.ceil(w / 0.135)
      for (let j = 0; j <= n; j++) {
        const x = (j * w) / n
        if (j % 13 === 0 || j === n) {
          k.box(x, 0.563, 0, 0.046, 1.073, 0.046, iron)
          k.ball(x, 1.117, 0, 0.054, 0.063, 0.054, iron)
        } else k.box(x, 0.622, 0, 0.022, 0.912, 0.022, iron)
      }
    })
  }
  for (const [x, z, angle, tint] of corpusBikes) k.at(x, 0.041, z, angle, () => bicycle(k, tint, z === 55.847))
  // The existing no-entry sign on the Chop House side has a separate
  // plate on its reverse. Both restrictions face the westbound approach.
  for (const pos of [benetPost, librarySign])
    k.at(pos[0], 0, pos[1], Math.PI - 1.27, () => {
      if (pos === librarySign) {
        k.cyl(0, 1.475, 0, 0.042, 0.055, 2.889, iron)
        k.cyl(0, 0.317, 0, 0.06, 0.083, 0.584, iron)
        k.box(0, 2.928, 0.092, 0.081, 0.054, 0.341, rim)
        k.cyl(0, 2.884, 0.221, 0.075, 0.103, 0.053, iron)
      }
      const white = '#f7f5e9',
        red = '#c82128',
        ink = '#171817'
      for (const [z, r, c] of [
        [0.074, 0.321, rim],
        [0.085, 0.316, white],
        [0.096, 0.303, red],
        [0.107, 0.235, white],
      ] as const)
        k.cyl(0, 2.46, z, r, r, 0.011, c, 40, Math.PI / 2)
      k.box(-0.085, 2.414, 0.117, 0.063, 0.254, 0.009, ink)
      k.box(-0.006, 2.523, 0.117, 0.219, 0.058, 0.009, ink)
      k.tri([0.053, 2.417, 0.126], [0.185, 2.523, 0.126], [0.053, 2.629, 0.126], ink)
      k.box(0, 2.46, 0.137, 0.5, 0.058, 0.009, red, 0, 0, -Math.PI / 4)
      k.box(0, 1.954, 0.067, 0.724, 0.247, 0.047, rim)
      k.sign(0, 1.954, 0.093, 0.712, 0.236, 'Except cycles', white, ink, 0, {
        font: 'Arial, sans-serif',
        weight: 700,
        border: true,
        pixelsPerMetre: 580,
      })
    })
}

// Several short collinear edges make up the bay opposite the boat shed.
// Match the façade spans for both the piers and the overhanging storeys.
function centreFronts() {
  const centre = city.buildings.find((b) => b.id === universityCentre.id)
  if (!centre) return []
  const floor = foundationLevel(centre)
  const points = facadeRing(centre.points)
  return points.flatMap((a, i) => {
    const b = points[(i + 1) % points.length]
    const mid: Vec2 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]
    const angle = yawOf(a, b)
    const w = length(a, b)
    if (w < 1.7 || !riverFacing(mid[0], angle)) return []
    const { soffit, depth } = centreProjection(w)
    return [
      {
        a,
        b,
        left: localPoint(a, angle, 0, depth),
        right: localPoint(b, angle, 0, depth),
        low: floor + soffit,
        high: floor + universityCentre.eaves,
        piers: centrePiers(w).map((u) => localPoint(mid, angle, u, 0.164)),
      },
    ]
  })
}
export const universityBays = centreFronts()

function furnitureFootprints() {
  const items: { pos: Vec2; r: number; h: number; absolute?: boolean }[] = []
  function add(pos: Vec2, r: number, h: number, absolute?: boolean) {
    items.push({ pos, r, h, absolute })
  }
  for (const s of [-1, 1]) add(localPoint(downingCentre, downingAngle, s * 1.826, s * 3.464), 0.095, 3.58)
  for (const x of [-3.011, -3.359]) add(localPoint(downingCentre, downingAngle, x, 3.781), 0.24, 1.03)
  for (let i = 0; i <= 61; i++)
    add(localPoint(museumWall, museumAngle, 0.47 + (24.53 * i) / 61, 1.154), 0.24, 0.608)
  for (const x of [0.47, 25])
    for (const z of [0.216, 0.56, 0.919]) add(localPoint(museumWall, museumAngle, x, z), 0.207, 0.49)
  for (const pos of corpusPosts) add(pos, 0.113, 0.702)
  add(librarySign, 0.091, 2.968)
  for (let i = 1; i < libraryRails.length; i++) {
    const a = libraryRails[i - 1],
      b = libraryRails[i],
      w = length(a, b),
      n = Math.ceil(w / 0.363)
    for (let j = 0; j <= n; j++) add(localPoint(a, yawOf(a, b), (w * j) / n, 0), 0.114, 1.147)
  }
  for (const [x, z, yaw] of corpusBikes)
    for (const t of [-0.638, -0.319, 0, 0.319, 0.638]) add(localPoint([x, z], yaw, 0, t), 0.225, 1.139)
  if (silverCrossing) {
    const { point, height, w, angle } = bridgeSection(silverCrossing)
    // CitySurface already closes both parapets. Add only the wider piers.
    for (const t of silverPiers) for (const s of [-1, 1]) add(point(t, s * w), 0.312, height(t) + 1.328, true)
    for (let i = 0; i <= 5; i++) {
      const t = (i * stairReturn) / 5
      add(point(t, -w), i === 5 ? 0.312 : 0.213, height(t) + (i === 5 ? 1.328 : 1.123), true)
    }
    for (const t of silverSeats) {
      const seat = point(t, -w + seatInset)
      for (const u of [-0.65, -0.325, 0, 0.325, 0.65])
        add(localPoint(seat, angle, u, -0.03), 0.277, height(t) + silverFootway.flags + 0.948, true)
    }
    const cart = point(cartStation, -w + cartInset)
    for (const u of [-0.42, 0, 0.42])
      add(localPoint(cart, angle, u, 0), 0.431, height(cartStation) + silverFootway.flags + 2.244, true)
  }
  for (const s of [-1, 1]) {
    add(localPoint(crossingCentre, crossingAngle, s * 1.14, s * 4.51), 0.091, 3.41)
    add(localPoint(board, boardAngle, s * 0.158, 0), 0.227, 1.173)
    add(localPoint(railStart, railAngle, 4.754 + s * 1.764, -0.013), 0.073, 3.105)
  }
  for (const x of lampStations) add(localPoint(crossingCentre, crossingAngle, x, 4.41), 0.134, 6.69)
  for (const x of binStations) add(localPoint(terraceStart, terraceAngle, x, -0.49), 0.311, 1.029)
  add([29.36, 231.88], 0.071, 3.02)
  // The Granta rail and water have mapped walls. On the road side the
  // bicycle front and rear wheels run along each bike's local Z axis.
  for (const { x, angle } of grantaBikes) {
    const origin = localPoint(railStart, railAngle, x, -0.402)
    for (const z of [-0.64, -0.32, 0, 0.32, 0.64])
      add(localPoint(origin, railAngle + angle, 0, z), 0.233, 1.131)
  }
  for (const { piers } of universityBays) for (const pos of piers) add(pos, 0.239, 3.236)
  return items
}

export const southFurniture = [...furnitureFootprints(), ...downingFurniture, ...pembrokeStreetFurniture]

// Existing conditions, lower right of page 35 (the later pages show
// proposals). Register the three corners of the former Red Cow on its
// measured footprint. Dimensions digitised at 4542 px, crop (2718,1818).
// https://www.cambridge.gov.uk/media/2g3nfadb/appendix-9-market-square-and-public-realm-designs-and-access-statement-addendum.pdf#page=35
// https://guttedarcades.blogspot.com/2012/07/red-cow-cambridge.html
function wheelerCorner(k: Kit) {
  const map = ([u, v]: Vec2): Vec2 => [
    143.435 - 0.0019514 * u + 0.0308399 * v,
    -47.849 - 0.0308399 * u - 0.0019514 * v,
  ]
  const exchange: Vec2[] = [
    [91, 81],
    [151, 185],
    [169, 222],
    [178, 256],
    [178, 286],
    [172, 309],
    [161, 324],
    [139, 337],
    [0, 418],
    [-167, 407],
  ]
  const redCow: Vec2[] = [
    [-61, 567],
    [5, 548],
    [235, 437],
    [264, 428],
    [303, 423],
    [343, 428],
    [373, 439],
    [394, 455],
    [427, 485],
    [460, 524],
    [645, 739],
    [660, 754],
    [688, 770],
    [719, 781],
    [746, 786],
    [768, 783],
    [813, 760],
  ]
  const guild: Vec2[] = [
    [220, -8],
    [320, 128],
    [366, 195],
    [404, 248],
    [467, 312],
    [534, 368],
    [570, 411],
    [629, 453],
    [671, 475],
    [711, 482],
    [748, 484],
    [775, 492],
  ]
  function surface(outline: Vec2[], y: number, m: string) {
    const points = outline.map(map)
    const point = (i: number): V => [points[i][0], y, points[i][1]]
    for (const [a, b, c] of ShapeUtils.triangulateShape(
      points.map(([x, z]) => new Vector2(x, z)),
      []
    ))
      k.tri(point(a), point(c), point(b), m)
  }
  const flags = 'flags:#d7c9b8'
  surface([...exchange, [-184, 247], [47, 223]], 0.034, flags)
  surface([...redCow, [666, 913], [235, 547], [-32, 659]], 0.034, flags)
  surface([...guild, [748, 307], [441, 153], [286, -63]], 0.034, flags)
  surface([...exchange, ...redCow, [810, 591], ...guild.slice().reverse()], 0.019, 'asphalt:#b2adab')
  surface(
    [
      [775, 492],
      [810, 591],
      [813, 760],
      [929, 733],
      [930, 466],
    ],
    0.017,
    flags
  )
  function edge(path: Vec2[], paintEnd: number) {
    const points = path.map(map)
    for (let i = 1; i < points.length; i++) {
      const a = points[i - 1],
        b = points[i],
        d = length(a, b)
      k.at(a[0], 0, a[1], yawOf(a, b), () => {
        k.box(d / 2, 0.019, 0, d + 0.042, 0.069, 0.154, granite)
        if (i <= paintEnd)
          for (const z of [0.206, 0.323]) k.box(d / 2, 0.021, z, d + 0.052, 0.005, 0.041, 'marking:#c6a859')
      })
    }
  }
  edge([...exchange].reverse(), exchange.length)
  edge(redCow.slice(8).reverse(), 0)
  edge(redCow.slice(0, 9).reverse(), 8)
  edge(guild, guild.length)
  // The taper of the faded cycle lane ends at the give-way dashes
  // alongside the Guildhall, visible from 2 Wheeler Street (October 2024).
  const stripe = (p: Vec2, q: Vec2, weight = 0.071) => {
    const a = map(p),
      b = map(q)
    k.at(a[0], 0.023, a[1], yawOf(a, b), () =>
      k.box(length(a, b) / 2, 0, 0, length(a, b), 0.005, weight, 'marking:#cecabe')
    )
  }
  stripe([186, 18], [304, 198])
  stripe([324, 220], [371, 301])
  stripe([371, 301], [414, 331])
  for (const [u, v] of [
    [416, 334],
    [422, 344],
  ])
    for (let i = 0; i < 4; i++) stripe([u - i * 21, v + i * 12], [u - i * 21 - 15, v + i * 12 + 9], 0.097)
  // Existing single accessible bay, 9.90 by 2.09 m along the north wall.
  const a = map([460, 524]),
    b = map([645, 739])
  k.at(a[0], 0, a[1], yawOf(a, b), () => {
    const run = length(a, b)
    for (const x of [0.06, run - 0.06])
      for (const z of [-0.411, -1.086, -1.824]) k.box(x, 0.022, z, 0.083, 0.005, 0.571, 'marking:#d9d5cd')
    for (let i = 0; i < 10; i++)
      k.box(((i + 0.5) * run) / 10, 0.022, -2.09, 0.589, 0.005, 0.078, 'marking:#d9d5cd')
  })
  // Utility covers vary in size and angle across the swept corner.
  for (const [u, v, w, d, angle] of [
    [298, 240, 0.289, 0.354, 0.64],
    [353, 244, 0.552, 0.59, 0.87],
    [347, 328, 0.597, 0.58, -0.218],
    [272, 314, 0.255, 0.388, -0.678],
  ]) {
    const [x, z] = map([u, v])
    k.box(x, 0.021, z, w, 0.007, d, 'metal:#605e59', 0, angle)
    k.box(x, 0.026, z, w - 0.045, 0.007, d - 0.045, w < 0.4 ? 'metal:#716e69' : 'grate:#777570', 0, angle)
  }
}

// Round the change in kerb direction and in width together. Each pass
// trims only interior nodes, so the straight road and portal still meet.
function roundedKerbs(rows: Row[]): Row[] {
  const points = [rows[0]]
  for (let i = 1; i < rows.length - 1; i++)
    for (const near of [rows[i - 1], rows[i + 1]])
      points.push(rows[i].map((n, j) => n * 0.75 + near[j] * 0.25) as Row)
  points.push(rows[rows.length - 1])
  return points
}

function kingsLane(k: Kit) {
  // The west footway widens to meet the iron gate as the lane turns.
  // Extend the slabs below the existing verge, stopping short of the kerb.
  k.at(serviceGate[0], 0.024, serviceGate[1], serviceYaw, () => {
    const edge = [
      [0, 2.06],
      [3.2, 2.28],
      [6.6, 3.92],
      [gateSpan, 4.95],
    ]
    for (let i = 1; i < edge.length; i++) {
      const [a, u] = edge[i - 1],
        [b, v] = edge[i]
      k.tri([a, 0, 0], [a, 0, u], [b, 0, v], grey)
      k.tri([b, 0, v], [b, 0, 0], [a, 0, 0], grey)
    }
  })
  // October 2024 Street View, looking west onto Webb's Court. Stations
  // are estimated from the lane width, not a utilities survey.
  const angle = yawOf(webbBend, kingsEnd)
  k.at(webbBend[0], 0, webbBend[1], angle, () => {
    for (const [x, z, r] of [
      [5.03, 0.21, 0.322],
      [12.87, -0.294, 0.292],
    ]) {
      k.cyl(x, -0.007, z, r, r, 0.016, 'metal:#343433', 32)
      k.cyl(x, 0.001, z, r - 0.024, r - 0.024, 0.003, 'metal:#686761', 32)
      k.cyl(x, 0.003, z, r - 0.041, r - 0.041, 0.003, 'grate:#797971', 32)
      for (const s of [-1, 1]) k.box(x, 0.006, z + s * (r - 0.084), 0.081, 0.004, 0.034, 'metal:#302f2e')
    }
    k.box(9.374, 0.002, -1.316, 0.321, 0.013, 0.318, 'metal:#393736')
    for (let i = -3; i <= 3; i++) k.box(9.374 + i * 0.039, 0.011, -1.316, 0.018, 0.006, 0.276, 'metal:#62615b')
    k.box(7.136, -0.004, 0.756, 0.577, 0.017, 0.577, 'metal:#3a3934')
    k.box(7.136, 0.005, 0.756, 0.511, 0.008, 0.511, 'grate:#656660')
    for (const side of [-1, 1]) k.box(7.136 + 0.214 * side, 0.011, 0.756, 0.033, 0.006, 0.079, '#2b2a29')
  })
  // Cross sections follow the taper of the low wall into the passage,
  // then carry paint past the portal before changing to plain slabs.
  const throat: Row[] = [
    [...kingsEnd, 1.475, 1.475],
    [-72.66, 59.733, 1.456, 1.415],
    [-71.63, 59.46, 1.342, 1.289],
    [-69.48, 58.835, 1.132, 1.086],
    [-68.05, 58.51, 1.009, 0.964],
    [-66.59, 58.31, 1.026, 0.977],
    [-63.015, 57.9, 1.031, 1.033],
    [-60.14, 57.59, 1.044, 1.046],
  ]
  for (const { a, b, quad, bed } of sections(k, roundedKerbs(roundedKerbs(throat)))) {
    bed(-0.008, southRoad.w148215554.asphalt!)
    for (const sign of [-1, 1]) {
      const first = sign < 0 ? a.left : a.right,
        last = sign < 0 ? b.left : b.right
      function edge(l: number, r: number, y: number, material: string, endY = y) {
        quad(sign * (first + l), sign * (first + r), y, material, endY, sign * (last + l), sign * (last + r))
      }
      for (const d of [0.245, 0.38]) edge(-d - 0.025, -d + 0.025, 0.001, 'marking:#d7b653')
      edge(-0.145, 0, -0.003, '#57534d')
      edge(0, 0.018, -0.008, granite, 0.046)
      edge(0.018, 0.2, 0.046, granite)
      if (sign < 0) edge(0.2, 0.72, 0.044, 'aggregate:#aaa9a3')
      else edge(0.2, 0.76, 0.046, 'cobble:#bc9f87', 0.06)
    }
  }
  footway(k, [-60.14, 57.59], [-6.67, 52.07], 2.25, 2.31, grey, 0.021)
  footway(k, [-6.67, 52.07], [0.61, 51.64], 2.38, 2.47, 'flags:#d3cdc2', 0.023)
}

export function southPaving(k: Kit) {
  downingStreet(k)
  pembrokeStreet(k)
  corpusFurniture(k)
  wheelerCorner(k)
  // Ward Library (w107708973). The western doors open straight onto
  // asphalt. Fill to the left edge of regional way w586117612 below
  // the lane return. The two estimates share the bend in Granta Place.
  // https://www.greatercambridgeplanning.org/media/s2poqswe/granta-place.pdf#page=1
  const turn: Vec2 = [-52.57, 360.76]
  const wall: Vec2 = [-50.84, 359.68]
  const tar = 'asphalt:#c6c1b7'
  k.convexGround([[-71.24, 341.8], turn, wall, [-67.11, 339.79]], -0.002, tar)
  k.convexGround([turn, [-47.08, 367.41], [-45.42, 366.18], wall], -0.002, tar)
  // Estimate the dark edge and the worn lines from the library wall.
  const library = city.buildings.find((f) => f.id === 'w107708973')!
  const a = library.points[10],
    b = library.points[9]
  k.at(a[0], 0, a[1], yawOf(a, b), () => {
    const d = length(a, b)
    k.convexGround(
      [
        [0.12, 0],
        [0.12, 0.23],
        [d, 0.23],
        [d, 0],
      ],
      0.001,
      'asphalt:#817b70'
    )
    for (const v of [0.31, 0.445]) k.box(d / 2, 0, v, d, 0.002, 0.036, 'marking:#baa46e')
  })
  // Behind the kerbs at Peas Hill, carry the service court into the
  // Guildhall recess (w5094872). Tuck its estimated edges 10 mm
  // below the flags on Wheeler Street and the two Peas Hill returns.
  const yard: V[] = [
    [101.75, 0.022, -54.7],
    [102.58, 0.022, -41.74],
    [106.61, 0.022, -34.6],
    [116.21, 0.022, -39.44],
    [109.88, 0.022, -52.3],
  ]
  for (let i = 2; i < yard.length; i++) k.tri(yard[0], yard[i - 1], yard[i], 'asphalt:#a7a49e')
  // Place these covers by the surveyed doors, independently of short
  // kerb returns at the Red Cow and the bend in Botolph Lane.
  k.at(156.87, 0.046, -56.24, -0.648, () => {
    k.box(0, 0, 0, 0.743, 0.017, 0.518, 'metal:#756b5f')
    k.box(0, 0.012, 0, 0.685, 0.011, 0.451, 'grate:#9b8b76')
  })
  k.at(70.65, 0, 182.515, 0.282, () => {
    k.box(0, -0.006, 0, 0.83, 0.016, 0.632, 'metal:#534c44')
    k.box(0, 0.003, 0, 0.765, 0.012, 0.572, 'grate:#867d74')
  })
  millRepairs(k)
  pembrokeSeam(k)
  schoolRepairs(k)
  grantaPlace(k)
  absolute(k, () => {
    silverBridge(k)
    anchorTerrace(k)
  })
  silverStreet(k)
  downingCrossing(k)
  crossing(k)
  laneEdges(k)
  laundress(k)
  footway(k, [65.54, 20.62], [54.84, 5.99], 3.84, 1.65, york, 0.022)
  kingsLane(k)
}
