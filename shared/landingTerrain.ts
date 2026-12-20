import { millPavingHeight, millQuayAt, millStairHeight } from './millStation'
import { dock, millGate, millLanding, southPier, southSlots } from './punts'

// All three hire decks and the Mill Lane floating kiosk are tied to the
// water datum. Only the shore follows the surveyed ground. u follows the
// bank and v runs across it, in the same local axes as the berth layouts.
const mc = Math.cos(millLanding.yaw),
  ms = Math.sin(millLanding.yaw),
  ac = Math.cos(dock.yaw),
  az = Math.sin(dock.yaw),
  sc = Math.cos(southPier.yaw),
  ss = Math.sin(southPier.yaw)

// Return wall of w136330945, projected into the dock axes. The Silver
// Street threshold sits above the quay beside the descending stair.
const anchorWall = (u: number) => -4.69 + 0.277 * u
export const anchorPorch = {
  left: -3.1,
  right: 1.17,
  back: anchorWall,
  front: (u: number) => anchorWall(u) + 0.866,
  height: 3.02,
}
export const anchorTerraces = [
  anchorPorch,
  {
    left: dock.left,
    right: dock.corner,
    back: anchorWall,
    front: () => -dock.edge,
    height: dock.height - 0.017,
  },
  {
    left: dock.corner,
    right: dock.right,
    back: anchorWall,
    front: () => dock.apron,
    height: dock.height - 0.017,
  },
]

// The bevels follow each bow with a 2 cm gap. Truncate the narrow
// tips so the sloping sides leave a clear space beside the next hull.
export const southTreads = southSlots.map((u) => {
  const { angle } = southPier
  const reach = 1.34 * Math.sin(angle),
    offset = 0.67 * Math.cos(angle)
  const tip = u - offset - 0.08
  return { left: tip - reach * Math.tan(angle), tip, corner: u - offset, right: u + offset, depth: reach }
})

function blend(ground: number, grade: number, t: number) {
  if (t >= 1) return ground
  if (t <= 0) return grade
  return grade + (ground - grade) * t * t * (3 - 2 * t)
}

// Apply to the terrain mesh vertices before interpolation. Include a
// margin for the 2 m triangles spanning each quay. A 1 m DTM cannot
// resolve a timber edge or distinguish a bridge from the ground below.
export function settleLanding(x: number, z: number, ground: number) {
  if (x < -145 || x > -73 || z < 220 || z > 342) return ground
  if (z > 236 && z < 286) {
    const u = (x - millLanding.x) * mc - (z - millLanding.z) * ms
    const v = (x - millLanding.x) * ms + (z - millLanding.z) * mc
    // w165371916. The approach at (-108, 268.8) measures 5.54 m ODN
    // against the 5.38 m river. Keep the gangway clear of the bank.
    const d = Math.max(-u - 2, u - millLanding.length - 2, millGate.edge - v - 2, v - 2)
    ground = blend(ground, 0.145, d / 3.5)
    // Mill Lane w762083762. The 1 m survey puts the road between
    // 1.52 m at the kiosk and 1.70 m at the bend, with a sharp drop
    // to the floating quay. Set the dry crossfall first. The upper
    // pavement bridges the last cell to the retaining wall.
    if (z >= 267 && z <= 280 && x >= -111 && x <= -97) {
      if (x <= (z < 271 ? -106 : -105)) return 0.145 // clear the setts under the quay
      const lane = Math.min(1.68, 1.535 + 0.038 * (x + 102))
      // The 7–8 cm sett crown meets the 1.51 m stair apron. Carry
      // the dry level to the south wall of w136330938 at z 267.
      const edge = z <= 274 && x <= (z === 274 ? -104 : -103) ? 1.428 : lane
      ground = blend(ground, edge + Math.max(0, z - 278) * 0.023, (x + 98) / 2)
    }
  }
  if (z < 254) {
    const u = (x - dock.x) * ac - (z - dock.z) * az
    const v = (x - dock.x) * az + (z - dock.z) * ac
    // The Anchor quay sits below the side of the Silver Street approach.
    // Its end abuts Mill Lane, so condition this lower pier last.
    const d = Math.max(
      dock.left - u - 2.8,
      u - dock.right - 2.8,
      v - dock.edge - 2,
      anchorWall(u) - v - 1.45,
      -v - 5.5
    )
    return blend(ground, 0.03, d / 2.5)
  }
  if (z > 273) {
    const u = (x - southPier.x) * sc - (z - southPier.z) * ss
    const v = (x - southPier.x) * ss + (z - southPier.z) * sc
    // The upper reach is impounded in the survey. Keep one navigable
    // water level and ease the difference into the Granta Place bank.
    const d = Math.max(-u - 2.6, u - southPier.length - 2.6, southPier.back - v - 2, v - 4)
    // The dry link w1364617547 runs 7.4 m from cycleway w5236363.
    // Taper along it separately from the bank. The last 2.1 m cover
    // the grid vertices supporting the north end of the pontoon.
    const approach = Math.max(0, -u - 2.1) / 7.5
    // Start 55 cm behind the platform so the bank clears the planks.
    // Keep the far end of the taper fixed, at least 9 m inland.
    const bank = Math.max(0, southPier.back - v - 0.55) / (8.45 + Math.max(0, u) * 0.25)
    // The road w3993079 runs from 8 to 10 m behind the landing.
    // Return to the DTM just inside it, taking the rise across the
    // fenced bank. Merge into the dry link at u = -9 and ease back
    // along the boathouse approach beyond the last floating board.
    const run = 4 + Math.max(-7, Math.min(u, 24)) * 0.08
    const rise = Math.max(0, Math.min(1, (-v - 3) / run, (u + 9) / 6))
    const end = Math.max(0, u - southPier.length - 2.45) / 9.5
    const yard = rise + (1 - rise) * end
    const incline = Math.min(1, Math.max(yard, Math.hypot(approach, bank)))
    ground = Math.max(blend(ground, 0.12, d / 12), 0.12 + (ground - 0.12) * incline)
  }
  return ground
}

// Same top surfaces as the physical quads. Ignore the hulls themselves.
const epsilon = 1e-8
export function landingHeight(x: number, z: number): number | undefined {
  if (x < -137 || x > -95 || z < 228 || z > 320) return
  return (
    millLandingHeight(x, z) ?? millPavingHeight(x, z) ?? anchorLandingHeight(x, z) ?? southLandingHeight(x, z)
  )
}
export function millLandingHeight(x: number, z: number) {
  const m = (x - millLanding.x) * mc - (z - millLanding.z) * ms
  if (m >= -epsilon && m <= millLanding.length + epsilon) {
    const v = (x - millLanding.x) * ms + (z - millLanding.z) * mc
    if (v >= millGate.edge - epsilon && v <= epsilon) return millGate.height
    if (Math.abs(m - millGate.u) <= millGate.halfWidth + epsilon && v >= 0 && v <= millGate.ramp + epsilon)
      return millGate.height
  }
  if (millQuayAt(x, z)) return millGate.height
  return millStairHeight(x, z)
}
export function anchorLandingHeight(x: number, z: number) {
  const a = (x - dock.x) * ac - (z - dock.z) * az
  if (a >= anchorPorch.left - epsilon && a <= dock.right + epsilon) {
    const v = (x - dock.x) * az + (z - dock.z) * ac
    const back = a <= dock.corner + epsilon ? -dock.edge : dock.apron
    if (a >= dock.left - epsilon && v <= dock.edge + epsilon && v >= back - epsilon) return dock.height
    for (const p of anchorTerraces)
      if (
        a >= p.left - epsilon &&
        a <= p.right + epsilon &&
        v >= p.back(a) - epsilon &&
        v <= p.front(a) + epsilon
      )
        return p.height
  }
}
export function southLandingHeight(x: number, z: number) {
  const u = (x - southPier.x) * sc - (z - southPier.z) * ss
  if (u < -epsilon || u > southPier.length + epsilon) return
  const v = (x - southPier.x) * ss + (z - southPier.z) * sc
  if (v >= southPier.back - epsilon && v <= southPier.edge + epsilon) return southPier.height
  if (v > southPier.edge)
    for (const { left, tip, corner, right, depth } of southTreads) {
      const t = (v - southPier.edge) / depth
      if (
        t <= 1 + epsilon &&
        u >= left + (tip - left) * t - epsilon &&
        u <= right + (corner - right) * t + epsilon
      )
        return southPier.height
    }
}
