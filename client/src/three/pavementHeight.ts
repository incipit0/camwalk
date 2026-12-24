import { terrainHeight } from '@camwalk/shared'
import {
  anchorSteps,
  bridgeSection,
  camDeckHeight,
  deckSteps,
  silverFlagsEdge,
  silverFootway,
} from './bridgeProfile'
import { coreRoads } from './coreRoads'
import { eastPaving } from './EastPaving'
import type { Kit } from './kit'
import { northPaving } from './NorthPaving'
import { eachRegionalFootway } from './regional/footways'
import { senatePassage } from './SenatePassage'
import { shoppingStreets } from './ShoppingStreets'
import { eachSidneySurface } from './sidneySurface'
import { southPaving } from './SouthPaving'
import { signedArea, surfaceBuilder, surfaceHeight } from './surfaceIndex'
import { drapeTriangle } from './terrainDrape'
import { westPaving } from './WestPaving'

type Vec = [number, number, number]
type Emit = (a: Vec, b: Vec, c: Vec) => void
const silver = bridgeSection({ id: 'w13488289' })
const { centre, half, flags, kerb } = silverFootway
const [stairX, stairZ] = anchorSteps.side(0, 0)

// The two footways follow the deck chords, independently of the ground below.
function eachSilverFootway(emit: Emit) {
  const { point, height, approach } = silver
  const vertex = (t: number, v: number, lift: number): Vec => {
    const [x, z] = point(t, v)
    return [x, height(t) + lift, z]
  }
  for (let i = -approach; i < deckSteps + approach; i++) {
    const t = i / deckSteps,
      u = (i + 1) / deckSteps
    function strip(a: number, b: number, h: number, end = b) {
      const p = vertex(t, Math.min(a, b), h),
        q = vertex(t, Math.max(a, b), h),
        r = vertex(u, Math.max(a, end), h),
        s = vertex(u, Math.min(a, end), h)
      emit(p, q, r)
      emit(p, r, s)
    }
    for (const side of [-1, 1]) {
      const edge = centre + side * half
      strip(edge + side * 0.018, edge + side * 0.182, kerb)
      strip(edge + side * 0.182, silverFlagsEdge(t, side), flags, silverFlagsEdge(u, side))
    }
  }
  // Short stone return between the back of the flags and the top tread.
  const landing = (side: number, inset: number): Vec => {
    const [x, z] = anchorSteps.side(side, -inset / anchorSteps.run)
    return [x, anchorSteps.rise, z]
  }
  emit(landing(-1, 0), landing(-1, 0.09), landing(1, 0.09))
  emit(landing(-1, 0), landing(1, 0.09), landing(1, 0))
}

function indexPavements() {
  const index = surfaceBuilder()
  const { add } = index
  // Reuse authored paving profiles without constructing render geometry or
  // materials. Omit vertical faces, furniture, covers and absolute surfaces like the decks.
  const collector = {
    at() {},
    absolute() {},
    groundWall() {},
    box() {},
    cyl() {},
    ball() {},
    rod() {},
    sign() {},
    convexGround(points: [number, number][], y: number, material: string) {
      const vertex = ([x, z]: [number, number]): Vec => [x, y, z]
      for (let i = 2; i < points.length; i++)
        collector.tri(vertex(points[0]), vertex(points[i - 1]), vertex(points[i]), material)
    },
    tri(a: Vec, b: Vec, c: Vec, material: string) {
      const high = Math.max(a[1], b[1], c[1])
      if (high < 0.012 || high > 0.14 || Math.min(a[1], b[1], c[1]) < -0.01) return
      if (/^(marking|metal|litter):/.test(material)) return
      // A millimetre-wide mortar joint, the sliver on a bevel and a vertical
      // end face do not need independent triangles under a character capsule.
      const area = Math.abs(signedArea(a, b, c))
      if (area < 0.02 || area * area < 0.001 * Math.max(length2(a, b), length2(b, c), length2(c, a))) return
      add(a, b, c)
    },
  } as unknown as Kit
  coreRoads(collector)
  southPaving(collector)
  eastPaving(collector)
  northPaving(collector)
  westPaving(collector)
  shoppingStreets(collector)
  senatePassage(collector)
  eachSidneySurface(add)
  const core = index.length
  eachRegionalFootway(index.quad)
  return { ...index.finish(), core }
}

let pavements: ReturnType<typeof indexPavements> | undefined

/** Local metres above terrain or the Silver Street bridge deck. */
export function pavementLift(x: number, z: number): number {
  const dx = x - silver.x,
    dz = z - silver.z
  if (Math.abs(dx) < 24 && Math.abs(dz) < 24) {
    const across = dx * silver.s + dz * silver.c
    const along = dx * silver.c - dz * silver.s
    const t = (1 + along / silver.half) / 2
    const onSpan = Math.abs(along) <= silver.half * (1 + (2 * silver.approach) / deckSteps) + 1e-8
    if (onSpan) {
      // At the Essex plinth the flags extend beyond the nominal deck. Here
      // walkHeight uses the ground as its base, so add the difference too.
      if (across > silver.w && across <= silverFlagsEdge(t, 1))
        return flags + silver.height(t) - terrainHeight(x, z)
    }
    if (onSpan && Math.abs(across) <= silver.w) {
      if (
        across < -silver.w + 0.09 &&
        Math.abs((x - stairX) * silver.c - (z - stairZ) * silver.s) <= silver.half * 0.1
      )
        return anchorSteps.rise - camDeckHeight(x, z)!
      const edge = Math.abs(across - centre) - half
      if (edge < 0.018 || across > silverFlagsEdge(t, 1) || across < silverFlagsEdge(t, -1)) return 0
      return edge < 0.182 ? kerb : flags
    }
  }
  return surfaceHeight((pavements ??= indexPavements()), x, z, 0)
}

function length2(a: Vec, b: Vec) {
  return (b[0] - a[0]) ** 2 + (b[2] - a[2]) ** 2
}

// Subdivide core slabs at an 18 mm change of grade. Kerbs can cross a
// change of grade obliquely, so check the short edges too. Keep the
// renderer and walking query at full terrain resolution.
const gradeTolerance = 0.018

function deviates(a: Vec, b: Vec, ha: number, hb: number, tolerance = gradeTolerance) {
  return Math.abs(terrainHeight((a[0] + b[0]) / 2, (a[2] + b[2]) / 2) - (ha + hb) / 2) > tolerance
}

function centreError(a: Vec, b: Vec, c: Vec, ha: number, hb: number, hc: number) {
  return Math.abs(terrainHeight((a[0] + b[0] + c[0]) / 3, (a[2] + b[2] + c[2]) / 3) - (ha + hb + hc) / 3)
}

function support(a: Vec, b: Vec, c: Vec, ha: number, hb: number, hc: number, emit: Emit): void {
  const ab = length2(a, b),
    bc = length2(b, c),
    ca = length2(c, a)
  if (bc > ab && bc >= ca) return support(b, c, a, hb, hc, ha, emit)
  if (ca > ab) return support(c, a, b, hc, ha, hb, emit)
  if (ab > 0.25) {
    const x = (a[0] + b[0]) / 2,
      z = (a[2] + b[2]) / 2
    const h = terrainHeight(x, z)
    if (
      // Two 4 m cells can hide a crown from both midpoint and centroid.
      ab > 8 ** 2 ||
      Math.abs(h - (ha + hb) / 2) > gradeTolerance ||
      deviates(a, c, ha, hc) ||
      deviates(b, c, hb, hc) ||
      centreError(a, b, c, ha, hb, hc) > gradeTolerance
    ) {
      const p: Vec = [x, (a[1] + b[1]) / 2, z]
      support(a, p, c, ha, h, hc, emit)
      support(p, b, c, h, hb, hc, emit)
      return
    }
  }
  emit([a[0], ha + a[1], a[2]], [b[0], hb + b[1], b[2]], [c[0], hc + c[1], c[2]])
}

// Split both sides together at a grade change. Regional strips already
// run lengthwise. The shorter and wider town-centre slabs can also need
// a cut across the pavement where the ground falls towards a kerb.
function stripSupport(
  a: Vec,
  b: Vec,
  c: Vec,
  d: Vec,
  emit: Emit,
  slab = false,
  ha = terrainHeight(a[0], a[2]),
  hb = terrainHeight(b[0], b[2]),
  hc = terrainHeight(c[0], c[2]),
  hd = terrainHeight(d[0], d[2])
): void {
  const span = Math.max(length2(a, d), length2(b, c))
  if (slab && Math.max(length2(a, b), length2(c, d)) > span)
    return stripSupport(b, c, d, a, emit, true, hb, hc, hd, ha)
  // On low asphalt paths a 2 cm miss can put the whole surface under
  // the terrain. Retain the coarser threshold on regional strips.
  const limit = !slab ? 0.025 : Math.max(a[1], b[1], c[1], d[1]) <= gradeTolerance ? 0.01 : gradeTolerance
  if (span > (slab ? 0.5 : 1)) {
    // Reuse the midpoint heights in both children of a split.
    const hp = terrainHeight((a[0] + d[0]) / 2, (a[2] + d[2]) / 2)
    const hq = terrainHeight((b[0] + c[0]) / 2, (b[2] + c[2]) / 2)
    if (
      span > (slab ? 10 ** 2 : 48 ** 2) ||
      Math.abs(hp - (ha + hd) / 2) > limit ||
      Math.abs(hq - (hb + hc) / 2) > limit ||
      centreError(a, b, c, ha, hb, hc) > limit ||
      centreError(a, c, d, ha, hc, hd) > limit ||
      (slab &&
        (deviates(a, b, ha, hb, limit) ||
          deviates(c, d, hc, hd, limit) ||
          deviates(a, c, ha, hc, limit) ||
          deviates(b, d, hb, hd, limit)))
    ) {
      const p: Vec = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2, (a[2] + d[2]) / 2]
      const q: Vec = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2, (b[2] + c[2]) / 2]
      stripSupport(a, b, q, p, emit, slab, ha, hb, hq, hp)
      stripSupport(p, q, c, d, emit, slab, hp, hq, hc, hd)
      return
    }
  }
  const p: Vec = [a[0], a[1] + ha, a[2]],
    q: Vec = [b[0], b[1] + hb, b[2]]
  const r: Vec = [c[0], c[1] + hc, c[2]],
    s: Vec = [d[0], d[1] + hd, d[2]]
  emitTop(p, q, r, emit)
  emitTop(p, r, s, emit)
}

function emitTop(a: Vec, b: Vec, c: Vec, emit: Emit) {
  const area = signedArea(a, b, c)
  if (area > 1e-6) emit(a, b, c)
  else if (area < -1e-6) emit(a, c, b)
}

// The long kerbs cross the crown of Pembroke Street obliquely. The
// midpoint test alone can also miss 4 cm of crossfall on the short
// return at the Heycock Wing. Clip these two blocks to the terrain.
function pembrokeStreets([x, , z]: Vec) {
  if (x >= 102 && x <= 148 && z >= 151 && z <= 177) return true
  return x >= 108 && x <= 135 && z >= 165 && z <= 198 && x + z >= 297 && x + z <= 309
}

function exactSupport(a: Vec, b: Vec, c: Vec) {
  if (pembrokeStreets(a) && pembrokeStreets(b) && pembrokeStreets(c)) return true
  // Resolve the 18 cm kerbs opposite Mill Pond where long mitres
  // cross the 1 m bank inset and the Granta Place turn.
  if (a[0] < -235 || a[0] > 42 || a[2] < 165 || a[2] > 334) return false
  const width = a[0] > -101 && a[0] < -70 && a[2] > 268 && a[2] < 330 ? 0.15 : 0.5
  return signedArea(a, b, c) ** 2 > width * width * Math.max(length2(a, b), length2(b, c), length2(c, a))
}

function same(a: Vec, b: Vec) {
  return a[0] === b[0] && a[1] === b[1] && a[2] === b[2]
}

// Two adjacent triangles may share a diagonal even at a folded ramp.
// Only recover a slab if it is convex and D lies on the ABC plane.
function slabSupport(a: Vec, b: Vec, c: Vec, d: Vec, emit: Emit) {
  if (Math.max(length2(a, b), length2(b, c), length2(c, d), length2(d, a)) < 3 ** 2) return false
  const abd = signedArea(a, b, d)
  if (abd <= 0 || signedArea(b, c, d) <= 0) return false
  const height = a[1] + ((b[1] - a[1]) * signedArea(a, d, c) + (c[1] - a[1]) * abd) / signedArea(a, b, c)
  if (Math.abs(d[1] - height) > 0.001) return false
  stripSupport(a, b, c, d, emit, true)
  return true
}

/** Absolute upward faces for the static character collider. */
export function eachPavementTriangle(emit: Emit) {
  const { points, core } = (pavements ??= indexPavements())
  const vertex = (i: number): Vec => [points[i], points[i + 1], points[i + 2]]
  for (let i = 0; i < core; i += 9) {
    const a = vertex(i),
      b = vertex(i + 3),
      c = vertex(i + 6)
    if (exactSupport(a, b, c)) {
      drapeTriangle(a, b, c, emit)
      continue
    }
    // The surface index preserves the first corner and may reverse the
    // other two to keep both faces upwards. Never pair across layers.
    if (i + 9 < core && same(a, vertex(i + 9))) {
      const d = vertex(i + 12),
        e = vertex(i + 15)
      if (
        !exactSupport(a, d, e) &&
        ((same(c, d) && slabSupport(a, b, c, e, emit)) || (same(b, e) && slabSupport(a, d, b, c, emit)))
      ) {
        i += 9
        continue
      }
    }
    support(a, b, c, terrainHeight(a[0], a[2]), terrainHeight(b[0], b[2]), terrainHeight(c[0], c[2]), emit)
  }
  for (let i = core; i < points.length; i += 12)
    stripSupport(vertex(i), vertex(i + 3), vertex(i + 6), vertex(i + 9), emit)
  eachSilverFootway(emit)
}
