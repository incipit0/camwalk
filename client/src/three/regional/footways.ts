import type { Feature } from '../../geo'
import gaps from '../../geo/footwayGaps.json'
import { parkMouth } from './parkStreet'
import type { Kit } from '../kit'
import { gateAxis, gatePavement } from '../streetPlan'
import { pavementEdge } from '../pavementEdge'
import { studies } from './streetStudies'
import { clearance, footWidth, profiles, ramp, roadSection } from './roadSection'
export { localFootway, roadSection, streets } from './roadSection'

type Point = [number, number, number]
type Painter = Pick<Kit, 'tri'> & Partial<Pick<Kit, 'groundWall'>>
type Top = (a: Point, b: Point, c: Point, d: Point) => void

// The north approach of the Hills Road deck already carries this entire
// road span and its parallel footway. A second copy at ground level cuts
// across the guided busway and cycle track underneath the bridge.
export function onHillsApproach(f: Feature, index: number) {
  return (f.id === 'w108856417' && index === 1) || (f.id === 'w1558210077' && index === 0)
}

// Extra intersections on skew or divided roads come from the offline
// tools/terrain/footway-gaps.ts projection, in decimetres along each side.
const extra: Record<string, number[][]> = gaps
function stationsAt(cuts: number[], extra: number[] = []) {
  const openings = cuts.map((s) => [s - clearance, s + clearance])
  for (let i = 0; i < extra.length; i += 2) openings.push([extra[i] / 10, extra[i + 1] / 10])
  openings.sort((a, b) => a[0] - b[0])
  const knots: number[] = []
  for (const [a, b] of openings) {
    const n = knots.length
    if (n && a - ramp <= knots[n - 1]) {
      knots[n - 2] = Math.max(b, knots[n - 2])
      knots[n - 1] = knots[n - 2] + ramp
    } else knots.push(a - ramp, a, b, b + ramp)
  }
  return knots
}
const bands = new Map<Feature, number[][]>()
for (const [f, { cuts }] of profiles) {
  const [l, r] = extra[f.id] ?? []
  const left = stationsAt(cuts, l)
  bands.set(f, [left, l?.length || r?.length ? stationsAt(cuts, r) : left])
}

// The surveyed hardstandings in chestertonRoad and shopPaving continue
// under the rear of the public flags. Fall to the apron along the shared
// edge. The first and last indices refer to stations on the mapped way.
const aprons: Record<string, [side: number, first: number, last: number] | undefined> = {
  w3992968: [-1, 0, 2], // Chesterton Road, Boathouse
  w27421490: [-1, 2, 3], // Tivoli and No. 22
  w894616968: [-1, 0, 1], // Hills Road
  w147495430: [1, 1, 2], // Hobson House, both branches of St Andrew's Street
  w3986748: [-1, 0, 3],
  w3987006: [-1, 6, 7], // New Street
  w1113762764: [-1, 0, 1], // Gwydir Street, up to the shops by Dale's Brewery
}

// EastPaving owns the Emmanuel fork, the college turn and the shop side
// up to the Downing Street ramp. Resume the flags and paint together.
export const collegeReturn = 8
export const andrewStart = (side: number) => (side < 0 ? collegeReturn : 57.2)

// Keep the first 4.6 metres at either end low for intersecting lanes and
// service entrances. Carry the ramp through short bends within the way.
export function raisedFootway(
  f: Feature,
  index: number,
  side: number,
  section: ReturnType<typeof roadSection>,
  k?: Painter,
  emit?: Top
) {
  if (f.id === 'w947874751') return true
  const profile = profiles.get(f)
  if (!profile || f.tags.sidewalk === (side < 0 ? 'right' : 'left') || onHillsApproach(f, index)) return false
  const { stations } = profile
  // These two returns end at the adjoining kerb, instead of crossing
  // the third arm and dropping the overlapping portion below its road.
  const turn = side === 1 ? parkMouth(f, index) : undefined
  const knots = turn ? [] : bands.get(f)![side < 0 ? 0 : 1]
  const { point, d, half, gate } = section
  if (d < 0.01) return false
  const start = stations[index],
    stop = stations[index + 1]
  const width = footWidth(f)
  // The street file says that this road has no footway.
  if (!width) return true
  const apron = aprons[f.id]
  const fall = (i: number) => (apron && apron[0] === side && i >= apron[1] && i <= apron[2] ? -0.067 : 0.036)
  const crossA = fall(index),
    crossB = fall(index + 1)
  const rise = (s: number) => {
    for (let i = 0; i < knots.length; i += 4)
      if (s > knots[i] && s < knots[i + 3]) return Math.max(0, knots[i + 1] - s, s - knots[i + 2]) / ramp
    return 1
  }
  function band(a: number, b: number) {
    const u = (a - start) / d,
      v = (b - start) / d
    const l = rise(a),
      r = rise(b)
    if (!k && !(l || r)) return
    // Ordinarily the flags drain to the lip with a 1.9–2.4% fall. At
    // a continuous frontage the back meets the flush paving instead.
    // The kerbstone and flags split the same surface for rendering.
    const pos = (t: number, q: number, h: number) => {
      if (turn && Math.abs(t - turn.end) < 1e-8) {
        // Tie the stone lip and edge course to the two heights in EastPaving.
        if (q === width) return turn.point(turn.back, turn.low)
        return q === 0 ? turn.point(2.902, h ? 0.046 : -0.037) : turn.point(3.055, 0.043)
      }
      if (gate && t === 0) {
        // Match coreRoads' averaged mitre, kerb and Silver Street flags.
        // The regional way runs west, opposite to the gate's axis.
        const rim = (half + gatePavement.widths.get(gateAxis[0])! / 2 + 0.02) / 2
        const back = side < 0 ? gatePavement.right : gatePavement.left
        if (q === width) return point(0, side * (rim + back), 0.032)
        if (q === 0) return point(0, side * (rim - 0.065), h ? 0.046 : -0.037)
        return point(0, side * (rim + 0.135), 0.043)
      }
      return point(t, side * (half + q), -0.037 + h * (0.067 + (crossA + t * (crossB - crossA)) * (q / width)))
    }
    const frontA = pos(u, 0, l),
      frontB = pos(v, 0, r)
    const backA = pos(u, width, l),
      backB = pos(v, width, r)
    // At a widening the two textures no longer share one plane. Split
    // the support there too, without doubling the ordinary footway mesh.
    const split = (gate && a === start) || (turn && (turn.end ? b === stop : a === start))
    if (!split) {
      emit?.(frontA, backA, backB, frontB)
      if (!k) return
    }
    const capA = pos(u, 0.17, l),
      capB = pos(v, 0.17, r)
    if (split) {
      emit?.(frontA, capA, capB, frontB)
      emit?.(capA, backA, backB, capB)
    }
    if (!k) return
    function quad(p: Point, q: Point, r: Point, s: Point, material: string) {
      k!.tri(p, q, r, material)
      k!.tri(p, r, s, material)
    }
    quad(frontA, capA, capB, frontB, 'stone:#b2ada3')
    // The 1.74 m scan has three courses. Its first joint is 2 cm
    // inside the top of the image. Fit two courses on a residential
    // pavement or three on a wider one. Measure along the whole way
    // so the joints meet at bends, dropped kerbs and streaming seams.
    const v0 = -0.021
    const v1 = v0 + (width < 1.7 ? 1.16 : 1.74)
    const phase = side < 0 ? 0.86 : 0
    const finish = 'pavement:#cbc5b9'
    if (studies.get(f.id)?.tarmac) quad(capA, backA, backB, capB, 'asphalt:#aaa6a0')
    else {
      k.tri(capA, backA, backB, finish, [
        [a + phase, v0],
        [a + phase, v1],
        [b + phase, v1],
      ])
      k.tri(capA, backB, capB, finish, [
        [a + phase, v0],
        [b + phase, v1],
        [b + phase, v0],
      ])
    }
    function edge(p: Point, q: Point, r: Point, s: Point, material: string) {
      if (k?.groundWall) k.groundWall(p, q, r, s, material)
      else quad(p, q, r, s, material)
    }
    if (l || r) edge(pos(u, 0, 0), frontA, frontB, pos(v, 0, 0), 'stone:#807a6f')
    pavementEdge(k, backA, backB)
  }
  if (turn) {
    // Reach standard width within twelve metres of the wide return.
    const taper = Math.min(12, d / 2)
    const middle = turn.end ? stop - taper : start + taper
    band(start, middle)
    band(middle, stop)
    return true
  }
  let prev = f.id === 'w43407810' && !index ? andrewStart(side) : start
  if (gate) {
    // Taper back to the regional width over the old junction clearance.
    band(start, clearance)
    prev = clearance
  }
  // Split at the same bend as the asphalt, both entering a tight corner
  // (Ravensworth Gardens) and returning to the usual line (Seymour Street).
  const bends = section.bends
    ? [...knots, ...section.bends.map((t) => start + t * d)].sort((a, b) => a - b)
    : knots
  for (const s of bends)
    if (s > prev && s < stop) {
      band(prev, s)
      prev = s
    }
  band(prev, stop)
  return true
}

export function eachRegionalFootway(emit: Top) {
  for (const [f, { stations }] of profiles)
    for (let i = 0; i < stations.length - 1; i++) {
      const section = roadSection(f, i)
      for (const side of [-1, 1]) raisedFootway(f, i, side, section, undefined, emit)
    }
}
