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

// A finely painted kerb may span dozens of terrain facets. Subdivide its
// collider where the grade changes by more than two centimetres. Test
// the short edges too, as a narrow kerb may cross a change in slope at
// an angle. The renderer and walking query retain full terrain resolution.
function deviates(a: Vec, b: Vec, ha: number, hb: number, tolerance = 0.022) {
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
      ab > 24 ** 2 ||
      Math.abs(h - (ha + hb) / 2) > 0.022 ||
      deviates(a, c, ha, hc) ||
      deviates(b, c, hb, hc) ||
      centreError(a, b, c, ha, hb, hc) > 0.022 ||
      // Midpoints and the centroid can all miss a crown across several
      // 4 m cells. Repeating an endpoint samples one third along the edge.
      (ab > 8 ** 2 && (centreError(a, b, a, ha, hb, ha) > 0.032 || centreError(a, b, b, ha, hb, hb) > 0.032))
    ) {
      const p: Vec = [x, (a[1] + b[1]) / 2, z]
      support(a, p, c, ha, h, hc, emit)
      support(p, b, c, h, hb, hc, emit)
      return
    }
  }
  emit([a[0], ha + a[1], a[2]], [b[0], hb + b[1], b[2]], [c[0], hc + c[1], c[2]])
}

// The outer streets use long, narrow, uniform sections. Split both sides
// together at a grade change instead of repeatedly cutting the diagonal.
function stripSupport(a: Vec, b: Vec, c: Vec, d: Vec, emit: Emit) {
  const ha = terrainHeight(a[0], a[2]),
    hb = terrainHeight(b[0], b[2])
  const hc = terrainHeight(c[0], c[2]),
    hd = terrainHeight(d[0], d[2])
  const span = Math.max(length2(a, d), length2(b, c))
  if (
    span > 1 &&
    (span > 48 ** 2 ||
      deviates(a, d, ha, hd, 0.025) ||
      deviates(b, c, hb, hc, 0.025) ||
      centreError(a, b, c, ha, hb, hc) > 0.025 ||
      centreError(a, c, d, ha, hc, hd) > 0.025)
  ) {
    const p: Vec = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2, (a[2] + d[2]) / 2]
    const q: Vec = [(b[0] + c[0]) / 2, (b[1] + c[1]) / 2, (b[2] + c[2]) / 2]
    stripSupport(a, b, q, p, emit)
    stripSupport(p, q, c, d, emit)
    return
  }
  const p: Vec = [a[0], a[1] + ha, a[2]],
    q: Vec = [b[0], b[1] + hb, b[2]]
  const r: Vec = [c[0], c[1] + hc, c[2]],
    s: Vec = [d[0], d[1] + hd, d[2]]
  const top = (a: Vec, b: Vec, c: Vec) => {
    const area = signedArea(a, b, c)
    if (area > 1e-6) emit(a, b, c)
    else if (area < -1e-6) emit(a, c, b)
  }
  top(p, q, r)
  top(p, r, s)
}

// The long kerbs cross the crown of Pembroke Street obliquely. The
// midpoint test alone can also miss 4 cm of crossfall on the short
// return at the Heycock Wing. Clip these two blocks to the terrain.
function pembrokeStreets([x, , z]: Vec) {
  if (x >= 102 && x <= 148 && z >= 151 && z <= 177) return true
  return x >= 108 && x <= 135 && z >= 165 && z <= 198 && x + z >= 297 && x + z <= 309
}

/** Absolute upward faces for the static character collider. */
export function eachPavementTriangle(emit: Emit) {
  const { points, core } = (pavements ??= indexPavements())
  const vertex = (i: number): Vec => [points[i], points[i + 1], points[i + 2]]
  for (let i = 0; i < core; i += 9) {
    const a = vertex(i),
      b = vertex(i + 3),
      c = vertex(i + 6)
    if (pembrokeStreets(a) && pembrokeStreets(b) && pembrokeStreets(c)) {
      drapeTriangle(a, b, c, emit)
      continue
    }
    // Resolve the 18 cm kerbs opposite Mill Pond where long mitres
    // cross the 1 m bank inset and the Granta Place turn.
    const width = a[0] > -101 && a[0] < -70 && a[2] > 268 && a[2] < 330 ? 0.15 : 0.5
    // The quay and bridge approaches change grade abruptly at the bank.
    if (
      a[0] >= -235 &&
      a[0] <= 42 &&
      a[2] >= 165 &&
      a[2] <= 334 &&
      signedArea(a, b, c) ** 2 > width * width * Math.max(length2(a, b), length2(b, c), length2(c, a))
    )
      drapeTriangle(a, b, c, emit)
    else support(a, b, c, terrainHeight(a[0], a[2]), terrainHeight(b[0], b[2]), terrainHeight(c[0], c[2]), emit)
  }
  for (let i = core; i < points.length; i += 12)
    stripSupport(vertex(i), vertex(i + 3), vertex(i + 6), vertex(i + 9), emit)
  eachSilverFootway(emit)
}
