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
import { drapeTriangle, gridStep, terrainBreaks } from './terrainDrape'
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

// A terrain face and a pavement face are both planes. Their greatest
// separation can only occur at an edge crossing or a terrain vertex
// inside the paving. Place the cut at the largest error.
const gradeTolerance = 0.016
const minSpanSquared = 0.25 ** 2

function gradeCut(a: Vec, b: Vec, ha: number, hb: number, limit = gradeTolerance) {
  const dx = b[0] - a[0],
    dz = b[2] - a[2]
  let cut = 0
  terrainBreaks({ x: a[0], z: a[2] }, { x: b[0], z: b[2] }, (t) => {
    const h = terrainHeight(a[0] + t * dx, a[2] + t * dz)
    const miss = Math.abs(h - (ha + t * (hb - ha)))
    if (miss > limit) {
      limit = miss
      cut = t
    }
  })
  return cut
}

function interiorError(a: Vec, b: Vec, c: Vec, ha: number, hb: number, hc: number, limit = gradeTolerance) {
  const west = Math.min(a[0], b[0], c[0]),
    east = Math.max(a[0], b[0], c[0])
  const north = Math.min(a[2], b[2], c[2]),
    south = Math.max(a[2], b[2], c[2])
  const step = gridStep(west, east, north, south)
  const area = signedArea(a, b, c)
  for (let x = (Math.floor(west / step) + 1) * step; x < east; x += step) {
    for (let z = (Math.floor(north / step) + 1) * step; z < south; z += step) {
      const dx = x - a[0],
        dz = z - a[2]
      const u = (dz * (c[0] - a[0]) - dx * (c[2] - a[2])) / area
      const v = ((b[2] - a[2]) * dx - (b[0] - a[0]) * dz) / area
      if (u <= 0 || v <= 0 || u + v >= 1) continue
      if (Math.abs(terrainHeight(x, z) - (ha + u * (hb - ha) + v * (hc - ha))) > limit) return true
    }
  }
  return false
}

// Bisect if a short edge or the interior triggered the split. Do the
// same near an endpoint to avoid repeatedly cutting off tiny slivers.
function divide(a: Vec, b: Vec, cut: number): Vec {
  const t = cut < 0.125 || cut > 0.875 ? 0.5 : cut
  return [a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1]), a[2] + t * (b[2] - a[2])]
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
  if (ab > minSpanSquared) {
    const cut = ab > 8 ** 2 ? 0.5 : gradeCut(a, b, ha, hb)
    if (cut || gradeCut(a, c, ha, hc) || gradeCut(b, c, hb, hc) || interiorError(a, b, c, ha, hb, hc)) {
      const p = divide(a, b, cut)
      const h = terrainHeight(p[0], p[2])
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
  if (span > (slab ? minSpanSquared : 1)) {
    let cut = 0
    let hp: number | undefined, hq: number | undefined
    if (slab) {
      // On low paths even a small error can put the support underground.
      const limit = Math.max(a[1], b[1], c[1], d[1]) <= 0.018 ? 0.01 : gradeTolerance
      cut = span > 24 ** 2 ? 0.5 : gradeCut(a, d, ha, hd, limit) || gradeCut(b, c, hb, hc, limit)
      // Check both ends and the shared diagonal of the emitted triangles.
      if (
        !cut &&
        (gradeCut(a, b, ha, hb, limit) ||
          gradeCut(c, d, hc, hd, limit) ||
          gradeCut(a, c, ha, hc, limit) ||
          interiorError(a, b, c, ha, hb, hc, limit) ||
          interiorError(a, c, d, ha, hc, hd, limit))
      )
        cut = 0.5
    } else {
      // Keep the regional mesh and reuse its midpoint samples after a split.
      hp = terrainHeight((a[0] + d[0]) / 2, (a[2] + d[2]) / 2)
      hq = terrainHeight((b[0] + c[0]) / 2, (b[2] + c[2]) / 2)
      const limit = 0.025
      if (
        span > 48 ** 2 ||
        Math.abs(hp - (ha + hd) / 2) > limit ||
        Math.abs(hq - (hb + hc) / 2) > limit ||
        centreError(a, b, c, ha, hb, hc) > limit ||
        centreError(a, c, d, ha, hc, hd) > limit
      )
        cut = 0.5
    }
    if (cut) {
      const p = divide(a, d, cut),
        q = divide(b, c, cut)
      hp ??= terrainHeight(p[0], p[2])
      hq ??= terrainHeight(q[0], q[2])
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
